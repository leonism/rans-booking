import type { Express } from 'express';
import {
  DEFAULT_CONFIG,
  normalizeApprovalWorkflow,
  normalizeAutomationSettings,
  normalizeCalendarEventSettings,
  normalizeNotificationSettings,
  normalizeOperatingDays,
  normalizeOperatingHoursByDay,
  normalizeOperationPolicies,
  normalizePublicContent,
  normalizeRecurringBlockedDates,
  normalizeSecuritySettings,
  normalizeSpecialEventDays,
  normalizeTimeSlotBlockers,
  normalizeVisitPurposes,
  normalizeVisitorFormPolicy
} from '@/src/data/mockDatabase.js';
import { normalizeDateSpecificTimeSlotBlockers } from '@/src/data/dateSpecificTimeSlotBlockers.js';
import { normalizeCapacityThresholds } from '@/src/utils/bookingTransforms/index.js';
import { normalizeDateFormat, normalizeTimeFormat, normalizeTimezone } from '@/src/utils/date.js';
import { generateAppsScriptCode } from '@/src/utils/appsScriptTemplate.server.js';
import { logFromRequest, requirePermission } from '@/server/auth.js';
import { getSystemConfig, normalizeBookingCodePrefix, normalizeConfirmationCodePrefix, queryActivityLogs, setSystemConfig } from '@/server/state.js';

function mergeEmailTemplates(base: any, override: any) {
  const keys = [
    'pendingRegistration',
    'approvalNotification',
    'scheduleChange',
    'rejectionNotification',
    'visitReminder',
    'thankYouNote'
  ] as const;
  const result: any = {};
  const baseTpl = base && typeof base === 'object' ? base : {};
  const overrideTpl = override && typeof override === 'object' ? override : {};
  for (const key of keys) {
    result[key] = {
      ...(baseTpl[key] || {}),
      ...(overrideTpl[key] || {})
    };
  }
  return result;
}

export function registerAdminConfigRoutes(app: Express) {
  app.put('/api/config', requirePermission('config.edit'), (req, res) => {
    if (!req.body || typeof req.body !== 'object') {
      return res.status(400).json({ success: false, error: 'Payload konfigurasi tidak valid.' });
    }
    const systemConfig = getSystemConfig();
    const timeSlotBlockers = normalizeTimeSlotBlockers(
      req.body.timeSlotBlockers ?? systemConfig.timeSlotBlockers,
      req.body.breakStartTime ?? systemConfig.breakStartTime,
      req.body.breakEndTime ?? systemConfig.breakEndTime
    );
    const primaryBlocker = timeSlotBlockers[0];
    const maxBookingAdvanceDaysRaw = Number(req.body.maxBookingAdvanceDays ?? systemConfig.maxBookingAdvanceDays ?? DEFAULT_CONFIG.maxBookingAdvanceDays ?? 90);
    const maxBookingAdvanceDays = Number.isFinite(maxBookingAdvanceDaysRaw)
      ? Math.min(365, Math.max(1, Math.floor(maxBookingAdvanceDaysRaw)))
      : (Number(DEFAULT_CONFIG.maxBookingAdvanceDays) || 90);
    const normalizeBoundedInt = (value: unknown, fallback: number, min: number, max: number) => {
      const n = Number(value);
      if (!Number.isFinite(n)) return fallback;
      return Math.min(max, Math.max(min, Math.floor(n)));
    };
    const nextConfig = {
      ...systemConfig,
      ...req.body,
      bookingCodePrefix: normalizeBookingCodePrefix(req.body.bookingCodePrefix ?? systemConfig.bookingCodePrefix),
      confirmationCodePrefix: normalizeConfirmationCodePrefix(req.body.confirmationCodePrefix ?? systemConfig.confirmationCodePrefix),
      approvalMode: req.body.approvalMode === 'auto_confirm' ? 'auto_confirm' : systemConfig.approvalMode,
      completionMode: req.body.completionMode === 'manual' ? 'manual' : 'automatic',
      allowPendingScheduleEdit:
        req.body.allowPendingScheduleEdit === true || req.body.allowPendingScheduleEdit === 'true',
      allowApprovedScheduleEdit:
        req.body.allowApprovedScheduleEdit === true || req.body.allowApprovedScheduleEdit === 'true',
      dateFormat: normalizeDateFormat(req.body.dateFormat ?? systemConfig.dateFormat),
      timeFormat: normalizeTimeFormat(req.body.timeFormat ?? systemConfig.timeFormat),
      timezone: normalizeTimezone(req.body.timezone ?? systemConfig.timezone),
      operatingDays: normalizeOperatingDays(req.body.operatingDays ?? systemConfig.operatingDays),
      slotIntervalMinutes: normalizeBoundedInt(req.body.slotIntervalMinutes ?? systemConfig.slotIntervalMinutes, Number(DEFAULT_CONFIG.slotIntervalMinutes) || 60, 15, 240),
      maxVisitorsPerSlot: normalizeBoundedInt(req.body.maxVisitorsPerSlot ?? systemConfig.maxVisitorsPerSlot, Number(DEFAULT_CONFIG.maxVisitorsPerSlot) || 10, 1, 500),
      maxVisitorsPerDay: normalizeBoundedInt(req.body.maxVisitorsPerDay ?? systemConfig.maxVisitorsPerDay, Number(DEFAULT_CONFIG.maxVisitorsPerDay) || 25, 1, 5000),
      leadTimeHours: normalizeBoundedInt(req.body.leadTimeHours ?? systemConfig.leadTimeHours, Number(DEFAULT_CONFIG.leadTimeHours) || 0, 0, 720),
      maxBookingAdvanceDays,
      capacityThresholds: normalizeCapacityThresholds(req.body.capacityThresholds ?? systemConfig.capacityThresholds),
      breakStartTime: primaryBlocker?.startTime || req.body.breakStartTime || systemConfig.breakStartTime || DEFAULT_CONFIG.breakStartTime,
      breakEndTime: primaryBlocker?.endTime || req.body.breakEndTime || systemConfig.breakEndTime || DEFAULT_CONFIG.breakEndTime,
      timeSlotBlockers,
      operatingHoursByDay: normalizeOperatingHoursByDay(req.body.operatingHoursByDay ?? systemConfig.operatingHoursByDay),
      recurringBlockedDates: normalizeRecurringBlockedDates(req.body.recurringBlockedDates ?? systemConfig.recurringBlockedDates),
      specialEventDays: normalizeSpecialEventDays(req.body.specialEventDays ?? systemConfig.specialEventDays),
      dateSpecificTimeSlotBlockers: normalizeDateSpecificTimeSlotBlockers(req.body.dateSpecificTimeSlotBlockers ?? systemConfig.dateSpecificTimeSlotBlockers),
      visitPurposes: normalizeVisitPurposes(req.body.visitPurposes ?? systemConfig.visitPurposes),
      visitorFormPolicy: normalizeVisitorFormPolicy(req.body.visitorFormPolicy ?? systemConfig.visitorFormPolicy),
      approvalWorkflow: normalizeApprovalWorkflow(req.body.approvalWorkflow ?? systemConfig.approvalWorkflow),
      notificationSettings: normalizeNotificationSettings(req.body.notificationSettings ?? systemConfig.notificationSettings, { ...systemConfig, ...req.body }),
      calendarSettings: normalizeCalendarEventSettings(req.body.calendarSettings ?? systemConfig.calendarSettings, { ...systemConfig, ...req.body }),
      publicContent: normalizePublicContent(req.body.publicContent ?? systemConfig.publicContent),
      automationSettings: normalizeAutomationSettings(req.body.automationSettings ?? systemConfig.automationSettings, { ...systemConfig, ...req.body }),
      securitySettings: normalizeSecuritySettings(req.body.securitySettings ?? systemConfig.securitySettings),
      operationPolicies: normalizeOperationPolicies(req.body.operationPolicies ?? systemConfig.operationPolicies),
      emailTemplates: mergeEmailTemplates(systemConfig.emailTemplates, req.body.emailTemplates),
      updatedAt: new Date().toISOString()
    };
    setSystemConfig(nextConfig);
    logFromRequest(res, 'CONFIG_UPDATE', 'Configuration updated via local API', '', 'success', {
      targetType: 'config',
      targetId: 'system',
      newValue: { updatedAt: nextConfig.updatedAt }
    });
    res.json({ success: true, config: nextConfig });
  });

  app.get('/api/logs', requirePermission('audit.view'), (req, res) => {
    const result = queryActivityLogs({
      limit: Number(req.query.limit) || 100,
      offset: Number(req.query.offset) || 0,
      action: typeof req.query.action === 'string' ? req.query.action : '',
      actor: typeof req.query.actor === 'string' ? req.query.actor : '',
      search: typeof req.query.search === 'string' ? req.query.search : '',
      from: typeof req.query.from === 'string' ? req.query.from : '',
      to: typeof req.query.to === 'string' ? req.query.to : '',
      outcome: typeof req.query.outcome === 'string' ? req.query.outcome : '',
      targetType: typeof req.query.targetType === 'string' ? req.query.targetType : ''
    });
    res.json({ success: true, logs: result.logs, total: result.total });
  });

  app.get('/api/apps-script/code', requirePermission('system.view'), (_req, res) => {
    const systemConfig = getSystemConfig();
    res.json({
      success: true,
      code: generateAppsScriptCode(systemConfig.googleSheetId, systemConfig.contactEmail)
    });
  });

  app.post('/api/sheets/test-webhook', requirePermission('config.manage_integrations'), async (req, res) => {
    const systemConfig = getSystemConfig();
    const targetUrl = String(req.body?.webhookUrl || systemConfig.googleSheetWebhookUrl || '').trim();
    if (!targetUrl) {
      return res.status(400).json({ success: false, error: 'URL Webhook Google Apps Script belum dimasukkan.' });
    }

    try {
      const webhookSecret = String(process.env.RANS_BOOKING_WEBHOOK_SECRET || '').trim();
      const payloadBody: Record<string, unknown> = {
        action: 'ping_test',
        timestamp: new Date().toISOString()
      };
      if (webhookSecret) payloadBody.webhookSecret = webhookSecret;
      const response = await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        redirect: 'follow',
        body: JSON.stringify(payloadBody)
      });
      const text = await response.text();
      let data: unknown;
      try {
        data = JSON.parse(text);
      } catch {
        data = { raw: text.slice(0, 300) };
      }

      const payload = data as { success?: boolean; error?: string };
      if (payload && payload.success === false) {
        return res.status(502).json({
          success: false,
          error: payload.error || 'Webhook merespons, tetapi menolak ping test.'
        });
      }

      logFromRequest(res, 'WEBHOOK_TEST', `Tested webhook: ${targetUrl.slice(0, 40)}...`, '', 'success', {
        targetType: 'integration',
        targetId: 'apps-script-webhook'
      });
      res.json({
        success: true,
        statusCode: response.status,
        response: data,
        message: 'Koneksi ke Google Apps Script berhasil diuji!'
      });
    } catch (err: any) {
      res.status(502).json({
        success: false,
        error: 'Gagal terhubung ke Google Apps Script: ' + (err?.message || String(err))
      });
    }
  });

  app.post('/api/admin/email/test', requirePermission('emails.send_test'), (_req, res) => {
    return res.status(501).json({
      success: false,
      error: 'Pengujian email tidak tersedia di mode server lokal/API. Gunakan mode Google Apps Script webhook untuk mengirim email uji coba.'
    });
  });
}
