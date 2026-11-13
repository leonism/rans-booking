import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { BookingWizard } from './components/wizard/BookingWizard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { GuidelinesModal } from './components/GuidelinesModal';
import { LocationModal } from './components/LocationModal';
import { Booking, BookingStatus, SystemConfig } from './types/booking';
import { DEFAULT_CONFIG, INITIAL_BOOKINGS } from './data/mockDatabase';
import { Heart, MapPin, Phone, ShieldCheck, Sparkles, HelpCircle } from 'lucide-react';

// Helper to check if current URL points to admin portal /buna/
const isBunaRoute = () => {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  return path === '/buna' || path.startsWith('/buna/');
};

export default function App() {
  const [activeView, setActiveView] = useState<'public' | 'admin'>(() => {
    return isBunaRoute() ? 'admin' : 'public';
  });
  const [isGuidelinesOpen, setIsGuidelinesOpen] = useState<boolean>(false);
  const [isLocationOpen, setIsLocationOpen] = useState<boolean>(false);

  // Sync state with browser URL popstate
  useEffect(() => {
    const handlePopState = () => {
      setActiveView(isBunaRoute() ? 'admin' : 'public');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Safe navigation that updates the address bar
  const handleNavigate = (view: 'public' | 'admin') => {
    setActiveView(view);
    if (typeof window !== 'undefined') {
      if (view === 'admin') {
        if (!isBunaRoute()) {
          window.history.pushState({}, '', '/buna/');
        }
      } else {
        if (isBunaRoute()) {
          window.history.pushState({}, '', '/');
        }
      }
    }
  };

// Helpers to safely normalize config & bookings from localStorage / API / Google Sheets
const normalizeConfig = (raw: any): SystemConfig => {
  const safe = raw && typeof raw === 'object' ? raw : {};
  const rawTpl = safe.emailTemplates && typeof safe.emailTemplates === 'object' ? safe.emailTemplates : {};
  const defTpl = DEFAULT_CONFIG.emailTemplates!;
  return {
    ...DEFAULT_CONFIG,
    ...safe,
    operatingHoursStart: safe.operatingHoursStart || DEFAULT_CONFIG.operatingHoursStart,
    operatingHoursEnd: safe.operatingHoursEnd || DEFAULT_CONFIG.operatingHoursEnd,
    breakStartTime: safe.breakStartTime || DEFAULT_CONFIG.breakStartTime,
    breakEndTime: safe.breakEndTime || DEFAULT_CONFIG.breakEndTime,
    operatingDays: Array.isArray(safe.operatingDays) ? safe.operatingDays : DEFAULT_CONFIG.operatingDays,
    blockedDates: Array.isArray(safe.blockedDates) ? safe.blockedDates : DEFAULT_CONFIG.blockedDates,
    googleSheetWebhookUrl: safe.googleSheetWebhookUrl ?? DEFAULT_CONFIG.googleSheetWebhookUrl,
    emailTemplates: {
      pendingRegistration: { ...defTpl.pendingRegistration, ...(rawTpl.pendingRegistration || {}) },
      approvalNotification: { ...defTpl.approvalNotification, ...(rawTpl.approvalNotification || {}) },
      thankYouNote: { ...defTpl.thankYouNote, ...(rawTpl.thankYouNote || {}) }
    }
  };
};

const normalizeBooking = (raw: any, existing?: Partial<Booking>): Booking => {
  const b = raw && typeof raw === 'object' ? raw : {};
  return {
    id: String(b.id || existing?.id || `RANS-${Date.now()}`),
    createdAt: String(b.createdAt || existing?.createdAt || new Date().toISOString()),
    visitorName: String(b.visitorName || existing?.visitorName || 'Pengunjung'),
    email: String(b.email ?? existing?.email ?? ''),
    whatsapp: String(b.whatsapp ?? existing?.whatsapp ?? ''),
    organization: b.organization ?? existing?.organization ?? '',
    visitDate: String(b.visitDate || existing?.visitDate || ''),
    timeSlotStart: String(b.timeSlotStart || existing?.timeSlotStart || ''),
    timeSlotEnd: String(b.timeSlotEnd || existing?.timeSlotEnd || ''),
    visitorCount: Number(b.visitorCount) || existing?.visitorCount || 1,
    purpose: (b.purpose || existing?.purpose || 'silaturahmi') as Booking['purpose'],
    donationNotes: String(b.donationNotes ?? existing?.donationNotes ?? ''),
    status: (b.status || existing?.status || 'pending') as BookingStatus,
    adminNotes: String(b.adminNotes ?? existing?.adminNotes ?? ''),
    reminderSent: Boolean(b.reminderSent ?? existing?.reminderSent),
    thankYouSent: Boolean(b.thankYouSent ?? existing?.thankYouSent),
    confirmationCode: String(b.confirmationCode ?? existing?.confirmationCode ?? '')
  };
};

  // System config state
  const [config, setConfig] = useState<SystemConfig>(() => {
    const saved = localStorage.getItem('rans_system_config');
    if (saved) {
      try {
        return normalizeConfig(JSON.parse(saved));
      } catch (e) {}
    }
    return DEFAULT_CONFIG;
  });

  // Bookings list state
  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem('rans_bookings_db');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map(item => normalizeBooking(item));
        }
      } catch (e) {}
    }
    return INITIAL_BOOKINGS;
  });

  // Fetch initial data from server API & Google Sheets
  useEffect(() => {
    // 1. Fetch from local Node API if available
    fetch('/api/config')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.config) {
          const normalized = normalizeConfig(data.config);
          setConfig(normalized);
          localStorage.setItem('rans_system_config', JSON.stringify(normalized));
        }
      })
      .catch(() => {});

    fetch('/api/bookings')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.bookings)) {
          const normalized = data.bookings.map((b: any) => normalizeBooking(b));
          setBookings(normalized);
          localStorage.setItem('rans_bookings_db', JSON.stringify(normalized));
        }
      })
      .catch(() => {});

    // 2. Fetch directly from Google Sheets Webhook to sync latest config and bookings across devices
    let webhookUrl = DEFAULT_CONFIG.googleSheetWebhookUrl || '';
    const savedConfigStr = localStorage.getItem('rans_system_config');
    if (savedConfigStr) {
      try {
        const parsed = JSON.parse(savedConfigStr);
        if (parsed.googleSheetWebhookUrl) {
          webhookUrl = parsed.googleSheetWebhookUrl;
        }
      } catch (e) {}
    }

    if (webhookUrl) {
      fetch(webhookUrl)
        .then(res => res.json())
        .then(data => {
          if (data && data.success) {
            if (data.config) {
              setConfig(prev => {
                const merged = normalizeConfig({ ...prev, ...data.config });
                localStorage.setItem('rans_system_config', JSON.stringify(merged));
                return merged;
              });
            }
            if (data.bookings && Array.isArray(data.bookings) && data.bookings.length > 0) {
              setBookings(prev => {
                const map = new Map<string, Booking>();
                prev.forEach(b => map.set(b.id, normalizeBooking(b)));
                data.bookings.forEach((b: any) => {
                  const existing = map.get(b.id);
                  map.set(b.id, normalizeBooking(b, existing));
                });
                const combined = Array.from(map.values());
                localStorage.setItem('rans_bookings_db', JSON.stringify(combined));
                return combined;
              });
            }
          }
        })
        .catch(() => {});
    }
  }, []);

  // Save to local storage on changes
  useEffect(() => {
    localStorage.setItem('rans_system_config', JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    localStorage.setItem('rans_bookings_db', JSON.stringify(bookings));
  }, [bookings]);

  // Handler: Update Config (Saves to state, localStorage, server, and Google Sheets)
  const handleUpdateConfig = async (newConfig: SystemConfig) => {
    setConfig(newConfig);
    localStorage.setItem('rans_system_config', JSON.stringify(newConfig));

    // 1. Save to Node.js backend if available
    try {
      await fetch('/api/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newConfig)
      });
    } catch (e) {}

    // 2. Direct client-side push to Google Sheets Webhook (essential for Cloudflare Pages)
    if (newConfig.googleSheetWebhookUrl) {
      try {
        await fetch(newConfig.googleSheetWebhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain' },
          redirect: 'follow',
          body: JSON.stringify({
            action: 'save_config',
            config: newConfig
          })
        });
      } catch (err) {
        console.warn('Direct Google Sheet config sync notice:', err);
      }
    }
  };

  // Handler: Create Booking
  const handleBookingCreated = (newBooking: Booking) => {
    setBookings(prev => [newBooking, ...prev]);
  };

  // Handler: Update Booking Status
  const handleUpdateBookingStatus = async (id: string, status: BookingStatus, adminNotes?: string) => {
    setBookings(prev =>
      prev.map(b => (b.id === id ? { ...b, status, adminNotes: adminNotes ?? b.adminNotes } : b))
    );

    try {
      await fetch(`/api/bookings/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, adminNotes })
      });
    } catch (e) {}
  };

  const pendingCount = bookings.filter(b => b.status === 'pending').length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-rose-100 selection:text-[#C2185B]">
      {/* Top Navbar */}
      <Navbar
        activeView={activeView}
        setActiveView={handleNavigate}
        onOpenGuidelines={() => setIsGuidelinesOpen(true)}
        onOpenLocation={() => setIsLocationOpen(true)}
        pendingCount={pendingCount}
      />

      {/* Main Content Viewport */}
      <main className="flex-1">
        {activeView === 'public' ? (
          <div>
            <BookingWizard
              config={config}
              existingBookings={bookings}
              onBookingCreated={handleBookingCreated}
              onOpenGuidelines={() => setIsGuidelinesOpen(true)}
            />

            {/* Quick Public Information Cards */}
            <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-12 mt-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div
                  onClick={() => setIsLocationOpen(true)}
                  className="p-4 bg-white rounded-2xl border border-slate-200 hover:border-slate-300 transition-all cursor-pointer shadow-2xs group"
                >
                  <div className="w-8 h-8 rounded-xl bg-rose-50 text-[#C2185B] flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 mb-1">
                    Lokasi di Genuk, Semarang
                  </h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Jl. Gangin RT.4/RW.4, Bangetayu Wetan, Genuk, Semarang 50115.
                  </p>
                </div>

                <div
                  onClick={() => setIsGuidelinesOpen(true)}
                  className="p-4 bg-white rounded-2xl border border-slate-200 hover:border-slate-300 transition-all cursor-pointer shadow-2xs group"
                >
                  <div className="w-8 h-8 rounded-xl bg-rose-50 text-[#C2185B] flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                    <HelpCircle className="w-4 h-4" />
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 mb-1">
                    Donasi Susu & Pampers
                  </h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Prioritas kebutuhan popok size S/M, susu formula 0-6 bln, serta perlengkapan mandi balita.
                  </p>
                </div>

                <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs">
                  <div className="w-8 h-8 rounded-xl bg-rose-50 text-[#C2185B] flex items-center justify-center mb-2.5">
                    <Phone className="w-4 h-4" />
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 mb-1">
                    WhatsApp Kunjungan Resmi
                  </h4>
                  <a
                    href="https://wa.me/6281226057151"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] font-mono text-emerald-700 hover:underline block font-semibold"
                  >
                    0812-2605-7151
                  </a>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    Konfirmasi cepat jadwal mendesak
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <AdminDashboard
            config={config}
            onUpdateConfig={handleUpdateConfig}
            bookings={bookings}
            onUpdateBookingStatus={handleUpdateBookingStatus}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500">
          <div className="flex items-center justify-center gap-2 mb-1.5 text-slate-700 font-medium">
            <img
              src="/assets/aistudio/rumahanaksurga_09862866.jpg"
              alt="Logo"
              className="w-5 h-5 object-contain rounded"
            />
            <span>Yayasan Rumah Anak Surga Semarang (RAnS)</span>
          </div>
          <p className="text-[11px] text-slate-400 max-w-md mx-auto">
            Panti asuhan dan tempat tinggal khusus bayi & balita terlantar di Kota Semarang, Jawa Tengah.
          </p>
        </div>
      </footer>

      {/* Modals */}
      <GuidelinesModal
        isOpen={isGuidelinesOpen}
        onClose={() => setIsGuidelinesOpen(false)}
      />
      <LocationModal
        isOpen={isLocationOpen}
        onClose={() => setIsLocationOpen(false)}
      />
    </div>
  );
}
