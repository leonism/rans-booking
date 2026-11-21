import React from 'react';
import { FileText, Mail, MapPin, Navigation, Phone } from 'lucide-react';
import { APP_FOOTER_ABOUT, APP_FOOTER_LOGO_SRC, APP_FOOTER_ORG_FALLBACK } from './footerContent';
import { useI18n } from '../../i18n/LanguageContext';
import { Skeleton } from '../ui/skeleton';

interface AppFooterProps {
  organizationName: string;
  location: string;
  contactPhone: string;
  contactEmail: string;
  isLoading?: boolean;
  activeView?: 'public' | 'admin';
  isAuthenticated?: boolean;
}

const SOCIAL_LINKS = [
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/rumahanaksurga',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="w-5 h-5">
        <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.5A4.25 4.25 0 0 0 3.5 7.75v8.5A4.25 4.25 0 0 0 7.75 20.5h8.5a4.25 4.25 0 0 0 4.25-4.25v-8.5A4.25 4.25 0 0 0 16.25 3.5h-8.5Zm8.75 2a1 1 0 1 1 0 2 1 1 0 0 1 0-2ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
      </svg>
    )
  },
  {
    name: 'TikTok',
    href: 'https://www.tiktok.com/@rumahanaksurga',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="w-5 h-5">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z" />
      </svg>
    )
  },
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/@RumahAnakSurga',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="w-5 h-5">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    )
  },
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/rumahanaksurga/?locale=id_ID',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="w-5 h-5">
        <path d="M24 12.073c0-6.627-5.373-12-12-12S0 5.446 0 12.073c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    )
  }
];

export const AppFooter: React.FC<AppFooterProps> = ({
  organizationName,
  location,
  contactPhone,
  contactEmail,
  isLoading = false,
  activeView = 'public',
  isAuthenticated = false
}) => {
  const { language, t } = useI18n();
  const orgName = organizationName || APP_FOOTER_ORG_FALLBACK;
  const about = language === 'en'
    ? 'A caring home for abandoned babies and toddlers in Semarang City. Ensuring protection of the right to life, nutrition, regular medical check-ups, and a warm foster-family environment from day one.'
    : APP_FOOTER_ABOUT;

  const visibilityClass =
    activeView === 'admin'
      ? isAuthenticated
        ? 'hidden md:block'
        : 'hidden'
      : '';

  return (
    <footer className={`bg-white border-t border-slate-200 ${visibilityClass}`}>
      <div className="max-w-8xl mx-auto px-10 sm:px-6 lg:px-30 py-10">
        {isLoading ? (
          <div aria-busy="true" aria-label="Memuat footer">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-16 lg:gap-20 md:mx-auto md:max-w-6xl">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Skeleton className="w-7 h-7 rounded" />
                  <Skeleton className="h-4 w-44" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-5/6" />
                  <Skeleton className="h-3 w-4/6" />
                </div>
                <div className="flex items-center gap-3 mt-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="w-9 h-9 rounded-full" />
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Skeleton className="h-4 w-4 rounded" />
                  <Skeleton className="h-4 w-32" />
                </div>
                <div className="space-y-3">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-4/5" />
                  <Skeleton className="h-3 w-28" />
                  <Skeleton className="h-3 w-40" />
                  <Skeleton className="h-3 w-44" />
                </div>
              </div>

              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Skeleton className="h-4 w-4 rounded" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-5/6" />
                  <Skeleton className="h-3 w-4/5" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            </div>
            <div className="mt-8 pt-4 border-t border-slate-100 flex justify-center">
              <Skeleton className="h-3 w-56" />
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-15 md:gap-30 lg:gap-35 md:mx-auto md:max-w-5xl">
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <img
                    src={APP_FOOTER_LOGO_SRC}
                    alt={orgName}
                    className="h-7 w-7 rounded object-contain"
                  />
                  <h3 className="font-jakarta font-bold leading-snug text-slate-900">{orgName}</h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {about}
                </p>
                <div className="flex items-center gap-3 mt-4">
                  {SOCIAL_LINKS.map(link => (
                    <a
                      key={link.name}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={link.name}
                      title={link.name}
                      className="w-9 h-9 rounded-full bg-slate-100 text-slate-600 hover:bg-brand-light hover:text-brand-dark flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
                    >
                      {link.icon}
                    </a>
                  ))}
                </div>
              </div>

              <div>
<<<<<<< HEAD
                <h3 className="mb-3 flex items-center gap-2">
=======
                <h3 className="mb-3 flex items-center gap-2 font-jakarta font-bold text-slate-900">
>>>>>>> dev
                  <MapPin className="w-4 h-4 text-brand-dark" aria-hidden="true" />
                  <span>{t('footer.addressContact')}</span>
                </h3>
                <div className="space-y-3 text-xs text-slate-600">
                  <p className="leading-relaxed whitespace-pre-line">
                    {location || '-'}
                  </p>
                  <a
                    href="https://maps.google.com/?q=Rumah+Anak+Surga+Semarang+Bangetayu+Wetan"
                    target="_blank"
                    rel="noreferrer"
                    title={t('locationModal.openMaps')}
                    className="flex items-center gap-2 font-medium transition-colors w-fit focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary rounded-sm"
                  >
                    <Navigation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{t('locationModal.openMaps')}</span>
                  </a>
                  <p className="flex items-start gap-2">
                    <Phone className="w-3.5 h-3.5 mt-0.5 text-slate-400 shrink-0" aria-hidden="true" />
                    <span>
                      <span className="font-medium text-slate-700">{t('footer.phoneLabel')}</span>{' '}
                      {contactPhone || '-'}
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <Mail className="w-3.5 h-3.5 mt-0.5 text-slate-400 shrink-0" aria-hidden="true" />
                    <span>
                      <span className="font-medium text-slate-700">{t('footer.emailLabel')}</span>{' '}
                      {contactEmail || '-'}
                    </span>
                  </p>
                </div>
              </div>

              <div>
<<<<<<< HEAD
                <h3 className="mb-3 flex items-center gap-2">
=======
                <h3 className="mb-3 flex items-center gap-2 font-jakarta font-bold text-slate-900">
>>>>>>> dev
                  <FileText className="w-4 h-4 text-brand-dark" aria-hidden="true" />
                  <span>{t('footer.legality')}</span>
                </h3>
                <div className="text-xs text-slate-600 leading-relaxed space-y-1.5">
                  <p>{language === 'en' ? 'Decree of the Minister of Law and Human Rights of the Republic of Indonesia' : 'Keputusan Menteri Hukum dan Hak Asasi Manusia Republik Indonesia'}</p>
                  <p>{language === 'en' ? 'STD LKS Permit: B/8233/400.9.6.1/X/2026' : 'Izin STD LKS : B/8233/400.9.6.1/X/2026'}</p>
                  <p>{language === 'en' ? 'PUB Recommendation: B/222/400/10/4.4/11.2026' : 'Rekomendasi PUB: B/222/400/10/4.4/11.2026'}</p>
                  <p>{language === 'en' ? 'Ministry of Law and Human Rights Decree No.: AHU-0027776.AH.01.12 YEAR 2026' : 'Nomor SK Kemenkumham: AHU-0027776.AH.01.12 TAHUN 2026'}</p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-100 text-center text-xs text-slate-400">
              &copy; {new Date().getFullYear()} {orgName}
            </div>
          </>
        )}
      </div>
    </footer>
  );
};
