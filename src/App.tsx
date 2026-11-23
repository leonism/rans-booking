import React, { Suspense, lazy } from 'react';
import { GuidelinesModal } from '@/src/components/GuidelinesModal';
import { LocationModal } from '@/src/components/LocationModal';
import { Navbar } from '@/src/components/Navbar';
import { AppFooter } from '@/src/components/layout/AppFooter';
import { PublicInfoStrip } from '@/src/components/public/PublicInfoStrip';
import { BookingWizard } from '@/src/components/wizard/BookingWizard';
import { Skeleton } from '@/src/components/ui/skeleton';
import { useRansApp } from '@/src/hooks/useRansApp';
import { useI18n } from '@/src/i18n/LanguageContext';

const AdminDashboard = lazy(() =>
  import('@/src/components/admin/AdminDashboard').then(module => ({ default: module.AdminDashboard }))
);

function PublicLoadingSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat halaman">
      <div className="max-w-3xl mx-auto py-6 px-4 sm:px-6">
        <div className="text-center mb-6 sm:mb-8 space-y-3">
          <Skeleton className="mx-auto h-10 w-72 max-w-full sm:h-12 sm:w-[28rem]" />
          <Skeleton className="mx-auto h-4 w-full max-w-xl" />
          <Skeleton className="mx-auto h-4 w-4/5 max-w-lg" />
        </div>

        <div className="mb-6 flex items-center justify-center gap-2 sm:gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <React.Fragment key={i}>
              <Skeleton className="h-9 w-9 rounded-full" />
              {i < 3 && <Skeleton className="h-1 w-10 rounded-full sm:w-16" />}
            </React.Fragment>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
          <Skeleton className="h-6 w-48" />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-11 w-full rounded-xl" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-11 w-full rounded-xl" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-11 w-full rounded-xl" />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <Skeleton className="h-11 w-32 rounded-xl" />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 pb-10 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
              <Skeleton className="h-10 w-10 rounded-xl" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-5/6" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 32 32"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M19.11 17.205c-.372 0-1.088 1.39-1.518 1.39a.63.63 0 0 1-.315-.1c-.802-.402-1.504-.817-2.163-1.447-.545-.516-1.146-1.29-1.46-1.963a.426.426 0 0 1-.073-.215c0-.33.99-.945.99-1.49 0-.143-.73-2.09-.832-2.335-.143-.372-.214-.487-.6-.487-.187 0-.36-.043-.53-.043-.302 0-.53.115-.746.315-.688.645-1.032 1.318-1.06 2.264v.114c-.015.99.472 1.977 1.017 2.78 1.23 1.82 2.506 3.41 4.554 4.34.616.287 2.035.888 2.722.888.817 0 2.15-.515 2.478-1.318.13-.33.244-.73.244-1.088 0-.058 0-.144-.03-.215-.1-.172-2.434-1.39-2.678-1.39zm-2.908 7.593c-1.747 0-3.48-.53-4.942-1.49L7.793 24.41l1.132-3.337a8.955 8.955 0 0 1-1.72-5.272c0-4.955 4.04-8.995 8.997-8.995S25.2 10.845 25.2 15.8c0 4.958-4.04 8.998-8.998 8.998zm0-19.798c-5.96 0-10.8 4.842-10.8 10.8 0 1.964.53 3.898 1.546 5.574L5 27.176l5.974-1.92a10.807 10.807 0 0 0 16.03-9.455c0-5.958-4.842-10.8-10.802-10.8z" />
  </svg>
);

export default function App() {
  const app = useRansApp();
  const { t } = useI18n();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-rose-100 selection:text-brand-dark">
      <Navbar
        activeView={app.activeView}
        setActiveView={app.handleNavigate}
        onOpenGuidelines={() => app.setIsGuidelinesOpen(true)}
        onOpenLocation={() => app.setIsLocationOpen(true)}
        pendingCount={app.pendingCount}
        onRefresh={app.isAuthenticated ? app.refreshAdmin : undefined}
        onLogout={app.isAuthenticated ? app.handleAdminLogout : undefined}
        isAuthenticated={app.isAuthenticated}
        isLoading={
          (app.activeView === 'public' && !app.publicDataReady) ||
          (app.activeView === 'admin' && app.isAuthenticated && !app.adminDataReady)
        }
      />

      <main className="flex-1">
        {app.activeView === 'public' ? (
          app.publicDataReady ? (
            <div>
              {app.config.publicContent?.maintenanceBannerEnabled && app.config.publicContent?.maintenanceBannerMessage ? (
                <div className="mx-auto max-w-3xl px-4 pt-4 sm:px-6">
                  <div
                    role="status"
                    className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 shadow-2xs"
                  >
                    <p className="font-semibold text-amber-900">Informasi</p>
                    <p className="mt-1 whitespace-pre-line text-amber-800 leading-relaxed">
                      {app.config.publicContent.maintenanceBannerMessage}
                    </p>
                  </div>
                </div>
              ) : null}

              <BookingWizard
                config={app.config}
                existingBookings={app.capacityBookings}
                publicAvailability={app.publicAvailability}
                onSubmitBooking={app.handleSubmitBooking}
                onOpenGuidelines={() => app.setIsGuidelinesOpen(true)}
                onLookupPublicBooking={app.lookupPublicBooking}
                onPublicCancelBooking={app.publicCancelBooking}
                onPublicRescheduleBooking={app.publicRescheduleBooking}
              />

              <PublicInfoStrip
                location={app.config.location}
                contactPhone={app.config.contactPhone}
                whatsappNumber={app.whatsappNumber}
                onOpenLocation={() => app.setIsLocationOpen(true)}
                onOpenGuidelines={() => app.setIsGuidelinesOpen(true)}
                mapUrl={app.config.publicContent?.mapUrl}
                donationLinkUrl={app.config.publicContent?.donationLinkUrl}
                contactHoursText={app.config.publicContent?.contactHoursText}
              />
            </div>
          ) : (
            <PublicLoadingSkeleton />
          )
        ) : (
          <Suspense
            fallback={
              <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-busy="true" aria-label="Memuat dashboard admin">
                <div className="space-y-4">
                  <Skeleton className="h-8 w-52" />
                  <Skeleton className="h-5 w-80 max-w-full" />
                  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <Skeleton key={i} className="h-36 rounded-2xl" />
                    ))}
                  </div>
                  <Skeleton className="h-64 rounded-2xl" />
                </div>
              </div>
            }
          >
            <AdminDashboard
              config={app.config}
              bookings={app.bookings}
              dataMode={app.dataMode}
              lastSyncedAt={app.lastSyncedAt}
              adminDataReady={app.adminDataReady}
              onUpdateConfig={app.handleUpdateConfig}
              onUpdateBookingStatus={app.handleUpdateBookingStatus}
              onUpdateBookingSchedule={app.handleUpdateBookingSchedule}
              onCreateBooking={app.handleAdminCreateBooking}
              onSendTestEmail={app.handleSendTestEmail}
              onTestCalendarConnection={app.handleTestCalendarConnection}
              onSyncBookingCalendar={app.handleSyncBookingCalendar}
              onFetchActivityLogs={app.fetchActivityLogs}
              isAuthenticated={app.isAuthenticated}
              adminRole={app.adminRole}
              onLogin={app.handleAdminLogin}
              onSetWebhookUrl={app.handleSetWebhookUrl}
              onRefresh={app.refreshAdmin}
              onLogout={app.handleAdminLogout}
              syncError={app.syncError}
              onClearSyncError={() => app.setSyncError('')}
            />
          </Suspense>
        )}
      </main>

      <AppFooter
        organizationName={app.config.organizationName}
        location={app.config.location}
        contactPhone={app.config.contactPhone}
        contactEmail={app.config.contactEmail}
        activeView={app.activeView}
        isAuthenticated={app.isAuthenticated}
        isLoading={
          (app.activeView === 'public' && !app.publicDataReady) ||
          (app.activeView === 'admin' && app.isAuthenticated && !app.adminDataReady)
        }
      />

      <GuidelinesModal
        isOpen={app.isGuidelinesOpen}
        onClose={() => app.setIsGuidelinesOpen(false)}
        guidelinesText={app.config.publicContent?.guidelinesText}
        donationWishlistText={app.config.publicContent?.donationWishlistText}
        visitEtiquetteText={app.config.publicContent?.visitEtiquetteText}
        faqText={app.config.publicContent?.faqText}
      />
      <LocationModal
        isOpen={app.isLocationOpen}
        onClose={() => app.setIsLocationOpen(false)}
        address={app.config.location}
        contactPhone={app.config.contactPhone}
        contactEmail={app.config.contactEmail}
        mapUrl={app.config.publicContent?.mapUrl}
        contactHoursText={app.config.publicContent?.contactHoursText}
      />

      {app.activeView === 'public' &&
        (!app.publicDataReady ? (
          <Skeleton
            className="fixed bottom-5 right-5 z-40 h-14 w-14 rounded-full"
            aria-label={t('common.whatsappAdmin')}
          />
        ) : (
          app.whatsappNumber && (
            <a
              href={`https://wa.me/${app.whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              className="fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-brand-primary hover:bg-brand-dark text-white shadow-lg flex items-center justify-center transition-[transform,background-color] duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
              aria-label={t('common.whatsappAdmin')}
              title={t('common.whatsappAdmin')}
            >
              <span
                className="pointer-events-none absolute inset-0 rounded-full bg-brand-primary animate-whatsapp-ripple"
                aria-hidden="true"
              />
              <WhatsAppIcon className="relative w-[var(--size-icon-whatsapp)] h-[var(--size-icon-whatsapp)]" />
            </a>
          )
        ))}
    </div>
  );
}
