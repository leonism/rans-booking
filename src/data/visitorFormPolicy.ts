import type { FieldRequirement, VisitorFormPolicy } from '@/src/types/booking';

export const DEFAULT_VISITOR_FORM_POLICY: VisitorFormPolicy = {
  organization: 'optional',
  donationNotes: 'optional',
  preventDuplicateSubmissions: true,
  duplicateSubmissionScope: 'email_date'
};

function normalizeFieldRequirement(value: unknown, fallback: FieldRequirement): FieldRequirement {
  const v = String(value ?? '').trim();
  if (v === 'required' || v === 'optional' || v === 'hidden') return v;
  return fallback;
}

function normalizeDuplicateScope(value: unknown): VisitorFormPolicy['duplicateSubmissionScope'] {
  const v = String(value ?? '').trim();
  if (v === 'email_slot' || v === 'whatsapp_date') return v;
  return 'email_date';
}

export function normalizeVisitorFormPolicy(value: unknown): VisitorFormPolicy {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return { ...DEFAULT_VISITOR_FORM_POLICY };
  }
  const raw = value as any;
  return {
    organization: normalizeFieldRequirement(raw.organization, DEFAULT_VISITOR_FORM_POLICY.organization),
    donationNotes: normalizeFieldRequirement(raw.donationNotes, DEFAULT_VISITOR_FORM_POLICY.donationNotes),
    preventDuplicateSubmissions:
      raw.preventDuplicateSubmissions === undefined
        ? DEFAULT_VISITOR_FORM_POLICY.preventDuplicateSubmissions
        : raw.preventDuplicateSubmissions === true || raw.preventDuplicateSubmissions === 'true',
    duplicateSubmissionScope: normalizeDuplicateScope(raw.duplicateSubmissionScope)
  };
}
