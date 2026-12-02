import type { PublicContentSettings, SuccessConfettiStyle } from '@/src/types/booking';

const DEFAULT_SUCCESS_CONFETTI_STYLE: SuccessConfettiStyle = 'fireworks';

function normalizeSuccessConfettiStyle(value: unknown): SuccessConfettiStyle {
  const v = String(value ?? '').trim();
  if (v === 'fireworks' || v === 'cannon' || v === 'side') return v;
  return DEFAULT_SUCCESS_CONFETTI_STYLE;
}

export const DEFAULT_PUBLIC_CONTENT: PublicContentSettings = {
  maintenanceBannerEnabled: false,
  maintenanceBannerMessage: '',
  heroTitle: '',
  heroSubtitle: '',
  guidelinesText: '',
  faqText: '',
  donationWishlistText: '',
  visitEtiquetteText: '',
  mapUrl: '',
  contactHoursText: '',
  successMessage: '',
  donationLinkUrl: '',
  bookingUrl: '',
  whatsappShareTemplate: '',
  successConfettiEnabled: true,
  successConfettiStyle: DEFAULT_SUCCESS_CONFETTI_STYLE
};

function str(value: unknown, max: number): string {
  return String(value ?? '').trim().slice(0, max);
}

export function normalizePublicContent(value: unknown): PublicContentSettings {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { ...DEFAULT_PUBLIC_CONTENT };
  const raw = value as any;
  return {
    maintenanceBannerEnabled: raw.maintenanceBannerEnabled === true || raw.maintenanceBannerEnabled === 'true',
    maintenanceBannerMessage: str(raw.maintenanceBannerMessage, 500),
    heroTitle: str(raw.heroTitle, 160),
    heroSubtitle: str(raw.heroSubtitle, 500),
    guidelinesText: str(raw.guidelinesText, 4000),
    faqText: str(raw.faqText, 4000),
    donationWishlistText: str(raw.donationWishlistText, 4000),
    visitEtiquetteText: str(raw.visitEtiquetteText, 4000),
    mapUrl: str(raw.mapUrl, 500),
    contactHoursText: str(raw.contactHoursText, 1000),
    successMessage: str(raw.successMessage, 2000),
    donationLinkUrl: str(raw.donationLinkUrl, 500),
    bookingUrl: str(raw.bookingUrl, 500),
    whatsappShareTemplate: str(raw.whatsappShareTemplate, 1000),
    successConfettiEnabled: raw.successConfettiEnabled === undefined
      ? DEFAULT_PUBLIC_CONTENT.successConfettiEnabled
      : raw.successConfettiEnabled === true || raw.successConfettiEnabled === 'true',
    successConfettiStyle: normalizeSuccessConfettiStyle(raw.successConfettiStyle)
  };
}
