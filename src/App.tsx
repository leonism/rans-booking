import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { GuidelinesModal } from '@/src/components/GuidelinesModal';
import { LocationModal } from '@/src/components/LocationModal';
import { Navbar } from '@/src/components/Navbar';
import { OpenGraphMeta } from '@/src/components/OpenGraphMeta';
import { AppFooter } from '@/src/components/layout/AppFooter';
import { PublicInfoStrip } from '@/src/components/public/PublicInfoStrip';
import { WhatsAppFloatingButton } from '@/src/components/public/WhatsAppFloatingButton';
import { BookingWizard } from '@/src/components/wizard/BookingWizard';
import { Skeleton } from '@/src/components/ui/skeleton';
import { useRansApp } from '@/src/hooks/useRansApp';
import { ThemeProvider, useTheme } from '@/src/components/theme-provider';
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

function UserPreferenceSync({ sessionUser }: { sessionUser: ReturnType<typeof useRansApp>['sessionUser'] }) {
  const { setTheme } = useTheme();
  const { setLanguage } = useI18n();
  const appliedFor = useRef<string>('');
  useEffect(() => {
    const uid = sessionUser?.id;
    if (!uid) { appliedFor.current = ''; return; }
    if (appliedFor.current === uid) return;
    appliedFor.current = uid;
    const prefs = sessionUser?.preferences;
    if (prefs?.language === 'en' || prefs?.language === 'id') setLanguage(prefs.language);
    else setLanguage('id');
    if (prefs?.theme === 'light' || prefs?.theme === 'dark' || prefs?.theme === 'system') setTheme(prefs.theme);
  }, [sessionUser?.id, sessionUser?.preferences, setLanguage, setTheme]);
  return null;
}

export default function App() {
  const app = useRansApp();
  const isAdmin = app.activeView === 'admin';

  return (
    <ThemeProvider defaultTheme="system" storageKey="rans_theme" enabled={isAdmin}>
    <UserPreferenceSync sessionUser={app.sessionUser} />
    <div className={"min-h-dvh flex flex-col selection:bg-rose-100 selection:text-brand-dark " + (isAdmin ? "bg-app-bg text-app-text dark:selection:bg-brand-primary/30 dark:selection:text-rose-100" : "bg-slate-50")}>
      <OpenGraphMeta activeView={app.activeView} config={app.config} />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-100 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-brand-dark focus:shadow-lg focus:ring-2 focus:ring-brand-primary"
      >
        Lewati ke konten utama
      </a>
      <Navbar
        activeView={app.activeView}
        setActiveView={app.handleNavigate}
        onOpenGuidelines={() => app.setIsGuidelinesOpen(true)}
        onOpenLocation={() => app.setIsLocationOpen(true)}
        onRefresh={app.isAuthenticated ? app.refreshAdmin : undefined}
        onLogout={app.isAuthenticated ? app.handleAdminLogout : undefined}
        isAuthenticated={app.isAuthenticated}
        isLoading={
          (app.activeView === 'public' && !app.publicDataReady) ||
          (app.activeView === 'admin' && app.isAuthenticated && !app.adminDataReady)
        }
        sessionUser={app.sessionUser}
        allowedAdminTabs={(() => {
          const can = (p: string) => (typeof app.hasPermission === 'function' ? app.hasPermission(p) : true);
          const tabs: any[] = [];
          if (can('bookings.view')) tabs.push('bookings');
          if (can('calendar.view')) tabs.push('calendar');
          if (can('config.view')) tabs.push('reservation');
          if (can('config.view') || can('emails.view')) tabs.push('notifications');
          if (can('audit.view')) tabs.push('logs');
          if (can('users.view') || can('roles.view')) tabs.push('access');
          if (can('config.view')) tabs.push('settings');
          tabs.push('profile');
          return tabs;
        })()}
      />

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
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
              sessionUser={app.sessionUser}
              hasPermission={app.hasPermission}
              isDemo={app.isDemo}
              accessApi={app.accessApi}
              onProfileUpdated={app.updateSessionUser}
              onLogin={app.handleAdminLogin}
              onGoogleLogin={app.handleAdminGoogleLogin}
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

      {app.activeView === 'public' && (
        <WhatsAppFloatingButton
          whatsappNumber={app.whatsappNumber}
          isLoading={!app.publicDataReady}
        />
      )}
    </div>
    </ThemeProvider>
  );
}
