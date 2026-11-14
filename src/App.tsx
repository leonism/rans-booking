import React from 'react';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { GuidelinesModal } from './components/GuidelinesModal';
import { LocationModal } from './components/LocationModal';
import { Navbar } from './components/Navbar';
import { AppFooter } from './components/layout/AppFooter';
import { PublicInfoStrip } from './components/public/PublicInfoStrip';
import { BookingWizard } from './components/wizard/BookingWizard';
import { useRansApp } from './hooks/useRansApp';

export default function App() {
  const app = useRansApp();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-rose-100 selection:text-[#C2185B]">
      <Navbar
        activeView={app.activeView}
        setActiveView={app.handleNavigate}
        onOpenGuidelines={() => app.setIsGuidelinesOpen(true)}
        onOpenLocation={() => app.setIsLocationOpen(true)}
        pendingCount={app.pendingCount}
      />

      <main className="flex-1">
        {app.activeView === 'public' ? (
          <div>
            <BookingWizard
              config={app.config}
              existingBookings={app.capacityBookings}
              onSubmitBooking={app.handleSubmitBooking}
              onOpenGuidelines={() => app.setIsGuidelinesOpen(true)}
            />

            <PublicInfoStrip
              location={app.config.location}
              contactPhone={app.config.contactPhone}
              whatsappNumber={app.whatsappNumber}
              onOpenLocation={() => app.setIsLocationOpen(true)}
              onOpenGuidelines={() => app.setIsGuidelinesOpen(true)}
            />
          </div>
        ) : (
          <AdminDashboard
            config={app.config}
            bookings={app.bookings}
            dataMode={app.dataMode}
            onUpdateConfig={app.handleUpdateConfig}
            onUpdateBookingStatus={app.handleUpdateBookingStatus}
            onCreateBooking={app.handleSubmitBooking}
            isAuthenticated={app.isAuthenticated}
            onLogin={app.handleAdminLogin}
            onLogout={app.handleAdminLogout}
            onSetWebhookUrl={app.handleSetWebhookUrl}
            onRefresh={app.refreshAdmin}
            syncError={app.syncError}
            onClearSyncError={() => app.setSyncError('')}
          />
        )}
      </main>

      <AppFooter organizationName={app.config.organizationName} />

      <GuidelinesModal
        isOpen={app.isGuidelinesOpen}
        onClose={() => app.setIsGuidelinesOpen(false)}
      />
      <LocationModal
        isOpen={app.isLocationOpen}
        onClose={() => app.setIsLocationOpen(false)}
      />
    </div>
  );
}
