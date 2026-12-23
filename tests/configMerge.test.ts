import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG } from '@/src/data/mockDatabase';
import { mergeRemoteConfig, normalizeConfig } from '@/src/utils/bookingTransforms';
import type { EmailTemplates, SystemConfig } from '@/src/types/booking';

/**
 * Regression tests for the "config/templates do not show up after logging in
 * from another browser" bug.
 *
 * The stored Settings row is the source of truth. The sanitized public GET and
 * the authenticated `get_admin_data` both report the same `updatedAt`, but only
 * the admin payload carries `emailTemplates`. Treating an equal version as
 * stale silently dropped the saved templates on every new device.
 */

const SERVER_TIME = '2026-11-17T04:00:00.000Z';

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

const CUSTOM_TEMPLATES: EmailTemplates = clone(DEFAULT_CONFIG.emailTemplates!);
CUSTOM_TEMPLATES.pendingRegistration = {
  ...CUSTOM_TEMPLATES.pendingRegistration,
  subject: 'Template tersimpan dari Google Sheets'
};
CUSTOM_TEMPLATES.visitReminder = {
  ...CUSTOM_TEMPLATES.visitReminder,
  subject: 'Pengingat tersimpan dari Google Sheets'
};

/** Shape returned by `doGet` (public config): no templates, no deployment keys. */
function publicPayload(): Record<string, unknown> {
  const { emailTemplates, googleSheetId, googleSheetWebhookUrl, ...rest } = clone(DEFAULT_CONFIG);
  void emailTemplates;
  void googleSheetId;
  void googleSheetWebhookUrl;
  return {
    ...rest,
    organizationName: 'Rumah Anak Surga (dari Sheet)',
    contactEmail: 'sheet@example.com',
    updatedAt: SERVER_TIME
  };
}

/** Shape returned by `get_admin_data`: full config including the templates. */
function adminPayload(): Record<string, unknown> {
  return {
    ...publicPayload(),
    googleSheetId: 'sheet-id',
    googleSheetWebhookUrl: '',
    emailTemplates: clone(CUSTOM_TEMPLATES)
  };
}

test('admin snapshot with the same updatedAt still delivers the saved templates', () => {
  // New browser: the public GET lands first, so the templates are defaults.
  const afterPublicGet = normalizeConfig(publicPayload());
  assert.equal(
    afterPublicGet.emailTemplates!.pendingRegistration.subject,
    DEFAULT_CONFIG.emailTemplates!.pendingRegistration.subject
  );

  // Then login returns the full config with the SAME updatedAt.
  const afterLogin = mergeRemoteConfig(afterPublicGet, adminPayload(), { authoritative: true });

  assert.equal(
    afterLogin.emailTemplates!.pendingRegistration.subject,
    'Template tersimpan dari Google Sheets'
  );
  assert.equal(afterLogin.organizationName, 'Rumah Anak Surga (dari Sheet)');
});

test('equal updatedAt is applied by background refreshes too (not treated as stale)', () => {
  const afterPublicGet = normalizeConfig(publicPayload());
  const afterRefresh = mergeRemoteConfig(afterPublicGet, adminPayload());

  assert.equal(
    afterRefresh.emailTemplates!.pendingRegistration.subject,
    'Template tersimpan dari Google Sheets'
  );
});

test('authoritative admin snapshot wins over a bogus newer local timestamp', () => {
  // Older builds stamped `updatedAt` locally when the webhook URL was saved.
  const legacyLocal: SystemConfig = normalizeConfig({
    ...DEFAULT_CONFIG,
    contactEmail: 'lama@example.com',
    updatedAt: '2027-01-01T00:00:00.000Z'
  });

  // Background refresh keeps ignoring a strictly older payload...
  assert.equal(mergeRemoteConfig(legacyLocal, adminPayload()).contactEmail, 'lama@example.com');

  // ...but login/session restore must adopt the stored Settings row.
  const afterLogin = mergeRemoteConfig(legacyLocal, adminPayload(), { authoritative: true });
  assert.equal(afterLogin.contactEmail, 'sheet@example.com');
  assert.equal(afterLogin.updatedAt, SERVER_TIME);
});

test('public refresh never wipes templates or the webhook URL it does not contain', () => {
  const previous = normalizeConfig({
    ...DEFAULT_CONFIG,
    googleSheetWebhookUrl: 'https://script.google.com/macros/s/demo/exec',
    emailTemplates: clone(CUSTOM_TEMPLATES),
    updatedAt: '2026-01-01T00:00:00.000Z'
  });

  const merged = mergeRemoteConfig(previous, publicPayload());

  assert.equal(
    merged.emailTemplates!.pendingRegistration.subject,
    'Template tersimpan dari Google Sheets'
  );
  assert.equal(merged.googleSheetWebhookUrl, 'https://script.google.com/macros/s/demo/exec');
  // Values that ARE in the public payload still update.
  assert.equal(merged.contactEmail, 'sheet@example.com');
});

test('the reminder template survives every merge path', () => {
  // Regression: hardcoded 4-key template merges dropped `visitReminder`, so the
  // email editor silently reverted it to the default on the next refresh.
  const afterPublicGet = normalizeConfig(publicPayload());
  const afterLogin = mergeRemoteConfig(afterPublicGet, adminPayload(), { authoritative: true });

  assert.equal(
    afterLogin.emailTemplates!.visitReminder.subject,
    'Pengingat tersimpan dari Google Sheets'
  );

  const afterRefresh = mergeRemoteConfig(afterLogin, adminPayload());
  assert.equal(
    afterRefresh.emailTemplates!.visitReminder.subject,
    'Pengingat tersimpan dari Google Sheets'
  );

  // The public payload carries no templates, so the reminder must be preserved.
  const afterPublicRefresh = mergeRemoteConfig(afterRefresh, publicPayload());
  assert.equal(
    afterPublicRefresh.emailTemplates!.visitReminder.subject,
    'Pengingat tersimpan dari Google Sheets'
  );

  // Every other template key is still present after all of the above.
  assert.deepEqual(
    Object.keys(afterPublicRefresh.emailTemplates!).sort(),
    ['approvalNotification', 'cancellation', 'pendingRegistration', 'rejectionNotification', 'scheduleChange', 'thankYouNote', 'visitReminder']
  );
});

test('a genuinely newer server config replaces older local values', () => {
  const local = normalizeConfig({
    ...DEFAULT_CONFIG,
    contactEmail: 'lama@example.com',
    updatedAt: '2026-01-01T00:00:00.000Z'
  });

  const merged = mergeRemoteConfig(local, publicPayload());

  assert.equal(merged.contactEmail, 'sheet@example.com');
  assert.equal(merged.updatedAt, SERVER_TIME);
});

test('public/partial refresh preserves new nested config settings when omitted', () => {
  const previous = normalizeConfig({
    ...DEFAULT_CONFIG,
    notificationSettings: {
      visitorEnabled: false,
      adminEnabled: true,
      visitorEvents: { pendingRegistration: false, approval: true, scheduleChange: true, rejection: true, reminder: false, thankYou: true },
      adminEvents: { newBooking: false, pendingSla: true, dailyDigest: true },
      adminRecipients: ['ops@example.com']
    },
    calendarSettings: {
      enabled: false,
      titleTemplate: 'Custom {{bookingId}}',
      descriptionTemplate: 'Desc {{bookingId}}',
      location: 'Custom Loc',
      reminderMinutes: 30,
      calendarId: 'rans-calendar@group.calendar.google.com'
    },
    publicContent: {
      maintenanceBannerEnabled: true,
      maintenanceBannerMessage: 'Banner',
      heroTitle: 'Hero kustom',
      heroSubtitle: 'Subjudul kustom',
      guidelinesText: 'G',
      faqText: 'F',
      donationWishlistText: 'W',
      visitEtiquetteText: 'E',
      mapUrl: 'https://map.test',
      contactHoursText: '09-17',
      successMessage: 'Thanks!',
      donationLinkUrl: 'https://donate.test',
      whatsappShareTemplate: 'Halo {{orgName}}, reservasi {{bookingId}}'
    },
    automationSettings: {
      autoCompleteGraceHours: 7,
      reminderEnabled: false,
      thankYouEnabled: false,
      thankYouDisabledStatuses: ['cancelled']
    },
    securitySettings: { sessionTimeoutHours: 12, consentVersion: 'v9', auditRetentionDays: 90 },
    updatedAt: '2026-01-01T00:00:00.000Z'
  } as any);

  const remote = publicPayload() as Record<string, unknown>;
  delete remote.notificationSettings;
  delete remote.calendarSettings;
  delete remote.publicContent;
  delete remote.automationSettings;
  delete remote.securitySettings;
  const merged = mergeRemoteConfig(previous, remote);

  assert.equal(merged.notificationSettings?.visitorEnabled, false);
  assert.deepEqual(merged.notificationSettings?.adminRecipients, ['ops@example.com']);
  assert.equal(merged.notificationSettings?.adminEvents.dailyDigest, true);
  assert.equal(merged.calendarSettings?.enabled, false);
  assert.equal(merged.calendarSettings?.titleTemplate, 'Custom {{bookingId}}');
  assert.equal(merged.calendarSettings?.calendarId, 'rans-calendar@group.calendar.google.com');
  assert.equal(merged.publicContent?.maintenanceBannerMessage, 'Banner');
  assert.equal(merged.publicContent?.successMessage, 'Thanks!');
  assert.equal(merged.publicContent?.heroTitle, 'Hero kustom');
  assert.equal(merged.publicContent?.heroSubtitle, 'Subjudul kustom');
  assert.equal(
    merged.publicContent?.whatsappShareTemplate,
    'Halo {{orgName}}, reservasi {{bookingId}}'
  );
  assert.equal(merged.automationSettings?.autoCompleteGraceHours, 7);
  assert.equal(merged.automationSettings?.thankYouEnabled, false);
  assert.equal(merged.securitySettings?.sessionTimeoutHours, 12);
  assert.equal(merged.securitySettings?.consentVersion, 'v9');
  assert.equal(merged.securitySettings?.auditRetentionDays, 90);
});

test('public refresh preserves calendarId when calendarSettings omits it', () => {
  const previous = normalizeConfig({
    ...DEFAULT_CONFIG,
    calendarSettings: {
      enabled: true,
      titleTemplate: 'Custom {{bookingId}}',
      descriptionTemplate: 'Desc {{bookingId}}',
      location: 'Custom Loc',
      reminderMinutes: 15,
      calendarId: 'rans-calendar@group.calendar.google.com'
    },
    updatedAt: '2026-01-01T00:00:00.000Z'
  } as any);

  // Simulates the public GET payload after calendarId is stripped from public config.
  const remote = publicPayload() as Record<string, unknown>;
  remote.calendarSettings = {
    enabled: false,
    titleTemplate: 'Public {{bookingId}}',
    descriptionTemplate: 'Public Desc {{bookingId}}',
    location: 'Public Loc',
    reminderMinutes: 5
  };

  const merged = mergeRemoteConfig(previous, remote);
  assert.equal(merged.calendarSettings?.calendarId, 'rans-calendar@group.calendar.google.com');
  assert.equal(merged.calendarSettings?.enabled, false);
  assert.equal(merged.calendarSettings?.titleTemplate, 'Public {{bookingId}}');
});

test('public config refresh keeps admin-only nested settings it does not expose', () => {
  const previous = normalizeConfig({
    ...DEFAULT_CONFIG,
    notificationSettings: {
      visitorEnabled: true,
      adminEnabled: true,
      visitorEvents: { pendingRegistration: true, approval: true, scheduleChange: true, rejection: true, reminder: true, thankYou: true },
      adminEvents: { newBooking: true, pendingSla: true, dailyDigest: true },
      adminRecipients: ['ops@example.com']
    },
    publicContent: {
      ...DEFAULT_CONFIG.publicContent!,
      heroTitle: 'Hero kustom',
      whatsappShareTemplate: 'Halo {{bookingId}}'
    },
    securitySettings: { sessionTimeoutHours: 6, consentVersion: 'v2', auditRetentionDays: 30 },
    updatedAt: '2026-01-01T00:00:00.000Z'
  });

  // Public payloads only expose selected fields; the rest must not be reset.
  const remote = publicPayload() as Record<string, unknown>;
  delete remote.notificationSettings;
  delete remote.publicContent;
  delete remote.securitySettings;

  const merged = mergeRemoteConfig(previous, remote);

  assert.equal(merged.notificationSettings?.adminEvents.dailyDigest, true);
  assert.deepEqual(merged.notificationSettings?.adminRecipients, ['ops@example.com']);
  assert.equal(merged.publicContent?.heroTitle, 'Hero kustom');
  assert.equal(merged.publicContent?.whatsappShareTemplate, 'Halo {{bookingId}}');
  assert.equal(merged.securitySettings?.consentVersion, 'v2');
  assert.equal(merged.securitySettings?.auditRetentionDays, 30);
});

test('public config refresh preserves admin session timeout when remote securitySettings only exposes consentVersion', () => {
  const previous = normalizeConfig({
    ...DEFAULT_CONFIG,
    securitySettings: { sessionTimeoutHours: 6, consentVersion: 'v2', auditRetentionDays: 30 },
    updatedAt: '2026-01-01T00:00:00.000Z'
  });

  const remote = publicPayload() as Record<string, unknown>;
  // Public endpoint strips admin-only security fields but keeps consentVersion.
  remote.securitySettings = { consentVersion: 'v1' };

  const merged = mergeRemoteConfig(previous, remote);

  assert.equal(merged.securitySettings?.sessionTimeoutHours, 6);
  assert.equal(merged.securitySettings?.auditRetentionDays, 30);
  assert.equal(merged.securitySettings?.consentVersion, 'v1');
});

