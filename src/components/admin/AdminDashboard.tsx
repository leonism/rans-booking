import React, { useState } from 'react';
import {
  ShieldCheck,
  Calendar as CalendarIcon,
  Clock,
  Settings,
  Database,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Search,
  Filter,
  Copy,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Save,
  Trash2,
  Plus,
  RefreshCw,
  LogOut,
  Lock,
  Eye,
  EyeOff,
  User,
  Phone,
  Mail,
  Building,
  Check,
  Send,
  CalendarCheck,
  Users,
  FileText,
  RotateCcw,
  ArrowRight,
  Sparkles,
  Code,
  Bold,
  Italic,
  List,
  Heading,
  Link as LinkIcon
} from 'lucide-react';
import { Booking, BookingStatus, SystemConfig, BlockedDate, DailyCapacity, EmailTemplates } from '../../types/booking';
import { generateAppsScriptCode } from '../../utils/appsScriptTemplate';
import { getDailyCapacity, DEFAULT_CONFIG } from '../../data/mockDatabase';

interface AdminDashboardProps {
  config: SystemConfig;
  onUpdateConfig: (newConfig: SystemConfig) => void;
  bookings: Booking[];
  onUpdateBookingStatus: (id: string, status: BookingStatus, adminNotes?: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  config,
  onUpdateConfig,
  bookings,
  onUpdateBookingStatus
}) => {
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('rans_admin_auth') === 'true';
  });
  const [usernameInput, setUsernameInput] = useState<string>('admin');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');

  // Active admin tab (bookings, calendar, emails, config, sheets)
  const [activeTab, setActiveTab] = useState<'bookings' | 'calendar' | 'emails' | 'config' | 'sheets'>('bookings');
  const [selectedEmailTab, setSelectedEmailTab] = useState<'pendingRegistration' | 'approvalNotification' | 'thankYouNote'>('pendingRegistration');

  // Booking filters & search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedBookingDetail, setSelectedBookingDetail] = useState<Booking | null>(null);

  // Decline action modal
  const [declineTarget, setDeclineTarget] = useState<Booking | null>(null);
  const [declineReason, setDeclineReason] = useState<string>('');

  // Config local form state (ensuring emailTemplates exist)
  const [localConfig, setLocalConfig] = useState<SystemConfig>(() => ({
    ...config,
    emailTemplates: config.emailTemplates || DEFAULT_CONFIG.emailTemplates
  }));
  const [configSavedToast, setConfigSavedToast] = useState<boolean>(false);
  const [savedSheetIdToast, setSavedSheetIdToast] = useState<boolean>(false);
  const [emailSavedToast, setEmailSavedToast] = useState<boolean>(false);
  const [copiedEmailToast, setCopiedEmailToast] = useState<boolean>(false);
  const [emailEditorMode, setEmailEditorMode] = useState<'code' | 'preview'>('code');
  const [sheetSyncStatus, setSheetSyncStatus] = useState<{
    syncing: boolean;
    success?: boolean;
    message?: string;
  }>({ syncing: false });

  // New blocked date input
  const [newBlockDate, setNewBlockDate] = useState<string>('');
  const [newBlockReason, setNewBlockReason] = useState<string>('');

  // Apps Script code copy state
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [webhookTestStatus, setWebhookTestStatus] = useState<{
    testing: boolean;
    success?: boolean;
    message?: string;
  }>({ testing: false });

  // Calendar month state
  const [calYear, setCalYear] = useState<number>(new Date().getFullYear());
  const [calMonth, setCalMonth] = useState<number>(new Date().getMonth());
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(null);

  // Handle Login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      (usernameInput === 'admin' || usernameInput === 'pengurus') &&
      (passwordInput === 'rans2026' || passwordInput === 'admin123')
    ) {
      setIsAuthenticated(true);
      sessionStorage.setItem('rans_admin_auth', 'true');
      setAuthError('');
    } else {
      setAuthError('Username atau kata sandi pengurus salah. (Petunjuk: admin / rans2026)');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('rans_admin_auth');
  };

  // KPI Calculations
  const pendingCount = bookings.filter(b => b.status === 'pending').length;
  const approvedCount = bookings.filter(b => b.status === 'approved').length;
  const todayStr = new Date().toISOString().split('T')[0];
  const todayBookings = bookings.filter(b => b.visitDate === todayStr && b.status === 'approved');
  const todayVisitors = todayBookings.reduce((sum, b) => sum + b.visitorCount, 0);

  // Upcoming confirmed visits for dashboard-01 activity column
  const upcomingApprovedBookings = bookings
    .filter(b => b.status === 'approved' && b.visitDate >= todayStr)
    .sort((a, b) => a.visitDate.localeCompare(b.visitDate) || a.timeSlotStart.localeCompare(b.timeSlotStart))
    .slice(0, 5);

  // Filtered bookings
  const filteredBookings = bookings.filter(b => {
    const matchesSearch =
      b.visitorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.whatsapp.includes(searchQuery) ||
      b.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Handle Save Configuration (Syncs to state, localStorage, and Google Sheets)
  const handleSaveConfig = async () => {
    onUpdateConfig(localConfig);
    setConfigSavedToast(true);
    setTimeout(() => setConfigSavedToast(false), 3000);

    if (localConfig.googleSheetWebhookUrl) {
      setSheetSyncStatus({ syncing: true });
      try {
        const res = await fetch(localConfig.googleSheetWebhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain' },
          redirect: 'follow',
          body: JSON.stringify({
            action: 'save_config',
            config: localConfig
          })
        });
        const data = await res.json().catch(() => ({}));
        setSheetSyncStatus({
          syncing: false,
          success: true,
          message: data.message || 'Semua pengaturan sistem berhasil disimpan ke Google Sheets tab Settings!'
        });
      } catch (err: any) {
        setSheetSyncStatus({
          syncing: false,
          success: false,
          message: 'Tersimpan di browser/server. Sinkronisasi Google Sheets: ' + (err.message || 'Pastikan script sudah di-deploy Web App')
        });
      }
    }
  };

  // Dedicated Pull from Google Sheets Settings Tab
  const handlePullConfigFromSheet = async () => {
    if (!localConfig.googleSheetWebhookUrl) {
      alert('Mohon masukkan URL Webhook Google Apps Script terlebih dahulu di tab Google Sheets.');
      return;
    }
    setSheetSyncStatus({ syncing: true });
    try {
      const res = await fetch(`${localConfig.googleSheetWebhookUrl}?action=get_config`);
      const data = await res.json();
      if (data && data.config) {
        const merged = { ...localConfig, ...data.config };
        setLocalConfig(merged);
        onUpdateConfig(merged);
        setSheetSyncStatus({
          syncing: false,
          success: true,
          message: 'Berhasil menarik konfigurasi terbaru dari Google Sheets tab Settings!'
        });
        setConfigSavedToast(true);
        setTimeout(() => setConfigSavedToast(false), 3000);
      } else {
        setSheetSyncStatus({
          syncing: false,
          success: false,
          message: 'Google Sheet tidak mengembalikan objek konfigurasi yang valid.'
        });
      }
    } catch (e: any) {
      setSheetSyncStatus({
        syncing: false,
        success: false,
        message: 'Gagal menarik data dari Google Sheets: ' + e.message
      });
    }
  };

  // Dedicated Save for Spreadsheet ID
  const handleSaveSheetId = async () => {
    onUpdateConfig(localConfig);
    setSavedSheetIdToast(true);
    setTimeout(() => setSavedSheetIdToast(false), 3000);

    if (localConfig.googleSheetWebhookUrl) {
      try {
        await fetch(localConfig.googleSheetWebhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain' },
          redirect: 'follow',
          body: JSON.stringify({
            action: 'save_config',
            config: localConfig
          })
        });
      } catch (e) {}
    }
  };

  // Dedicated Save for Email Templates
  const handleSaveEmailTemplates = async () => {
    onUpdateConfig(localConfig);
    setEmailSavedToast(true);
    setTimeout(() => setEmailSavedToast(false), 3000);

    if (localConfig.googleSheetWebhookUrl) {
      setSheetSyncStatus({ syncing: true });
      try {
        const res = await fetch(localConfig.googleSheetWebhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain' },
          redirect: 'follow',
          body: JSON.stringify({
            action: 'save_config',
            config: localConfig
          })
        });
        const data = await res.json().catch(() => ({}));
        setSheetSyncStatus({
          syncing: false,
          success: true,
          message: data.message || 'Template email berhasil disimpan ke Google Sheets tab Settings!'
        });
      } catch (e: any) {
        setSheetSyncStatus({
          syncing: false,
          success: false,
          message: 'Template email tersimpan lokal. Google Sheets: ' + e.message
        });
      }
    }
  };

  // Reset Email Template to Default
  const handleResetEmailTemplate = (templateKey: 'pendingRegistration' | 'approvalNotification' | 'thankYouNote') => {
    if (!DEFAULT_CONFIG.emailTemplates) return;
    const defaultTpl = DEFAULT_CONFIG.emailTemplates[templateKey];
    const currentTemplates = localConfig.emailTemplates || DEFAULT_CONFIG.emailTemplates;
    const updated = {
      ...localConfig,
      emailTemplates: {
        ...currentTemplates,
        [templateKey]: defaultTpl
      }
    };
    setLocalConfig(updated);
    onUpdateConfig(updated);
    setEmailSavedToast(true);
    setTimeout(() => setEmailSavedToast(false), 3000);

    if (updated.googleSheetWebhookUrl) {
      fetch(updated.googleSheetWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        redirect: 'follow',
        body: JSON.stringify({
          action: 'save_config',
          config: updated
        })
      }).catch(() => {});
    }
  };

  // Add Blocked Date
  const handleAddBlockedDate = () => {
    if (!newBlockDate) return;
    const newBlocked: BlockedDate = {
      id: 'block-' + Date.now(),
      date: newBlockDate,
      reason: newBlockReason || 'Agenda Internal Panti'
    };
    const updated = {
      ...localConfig,
      blockedDates: [...localConfig.blockedDates, newBlocked]
    };
    setLocalConfig(updated);
    onUpdateConfig(updated);
    setNewBlockDate('');
    setNewBlockReason('');

    if (updated.googleSheetWebhookUrl) {
      fetch(updated.googleSheetWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        redirect: 'follow',
        body: JSON.stringify({
          action: 'save_config',
          config: updated
        })
      }).catch(() => {});
    }
  };

  const handleRemoveBlockedDate = (id: string) => {
    const updated = {
      ...localConfig,
      blockedDates: localConfig.blockedDates.filter(b => b.id !== id)
    };
    setLocalConfig(updated);
    onUpdateConfig(updated);

    if (updated.googleSheetWebhookUrl) {
      fetch(updated.googleSheetWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        redirect: 'follow',
        body: JSON.stringify({
          action: 'save_config',
          config: updated
        })
      }).catch(() => {});
    }
  };

  // Test Webhook
  const handleTestWebhook = async () => {
    if (!localConfig.googleSheetWebhookUrl) {
      alert('Mohon masukkan URL Webhook Google Apps Script terlebih dahulu.');
      return;
    }
    setWebhookTestStatus({ testing: true });
    try {
      const res = await fetch('/api/sheets/test-webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webhookUrl: localConfig.googleSheetWebhookUrl })
      });
      const data = await res.json();
      if (data.success) {
        setWebhookTestStatus({
          testing: false,
          success: true,
          message: 'Berhasil terhubung ke Google Apps Script!'
        });
      } else {
        setWebhookTestStatus({
          testing: false,
          success: false,
          message: data.error || 'Gagal tersambung.'
        });
      }
    } catch (e: any) {
      setWebhookTestStatus({
        testing: false,
        success: false,
        message: 'Koneksi gagal atau URL belum dideploy sebagai Web App publik.'
      });
    }
  };

  // Copy Apps Script Code
  const handleCopyAppsScript = () => {
    const code = generateAppsScriptCode(localConfig.googleSheetId, localConfig.contactEmail);
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 3000);
  };

  // LOGIN SCREEN
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto py-12 px-4 sm:px-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center mx-auto mb-4 border border-slate-200 shadow-2xs p-1.5">
            <img
              src="/assets/aistudio/rumahanaksurga_09862866.jpg"
              alt="Rumah Anak Surga Logo"
              className="w-full h-full object-contain rounded-xl"
            />
          </div>

          <h2 className="text-xl font-bold text-center text-slate-900 mb-1">
            Portal Pengurus (Buna)
          </h2>
          <p className="text-xs text-center text-slate-500 mb-6">
            Akses khusus pengurus Rumah Anak Surga Semarang untuk verifikasi dan kelola kunjungan.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Username Pengurus
              </label>
              <input
                type="text"
                value={usernameInput}
                onChange={e => setUsernameInput(e.target.value)}
                placeholder="admin"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={passwordInput}
                  onChange={e => setPasswordInput(e.target.value)}
                  placeholder="rans2026"
                  className="w-full px-3 py-2 pr-9 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <p className="text-xs text-red-500 bg-red-50 p-2.5 rounded-lg border border-red-200">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 text-xs font-bold text-white bg-[#D81B60] hover:bg-[#C2185B] rounded-xl transition-colors shadow-sm"
            >
              Masuk Dashboard Pengurus
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-200 text-center">
            <button
              onClick={() => {
                setUsernameInput('admin');
                setPasswordInput('rans2026');
              }}
              className="text-[11px] text-[#C2185B] hover:underline"
            >
              Gunakan Akun Default (admin / rans2026)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Monthly Calendar Generator Helpers
  const renderCalendarDays = () => {
    const firstDayIndex = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const grid: React.ReactNode[] = [];

    // Empty lead slots
    for (let i = 0; i < firstDayIndex; i++) {
      grid.push(<div key={`empty-${i}`} className="h-20 bg-slate-50/50 rounded-lg border border-transparent" />);
    }

    // Days in current month
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${calYear}-${(calMonth + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
      const dayCapacity = getDailyCapacity(dateStr, config, bookings);
      const isSelected = selectedCalendarDate === dateStr;

      let badgeBg = 'bg-slate-100 text-slate-600';
      if (dayCapacity.status === 'closed') badgeBg = 'bg-slate-200 text-slate-500';
      else if (dayCapacity.status === 'full') badgeBg = 'bg-red-100 text-red-700 font-bold';
      else if (dayCapacity.status === 'moderate') badgeBg = 'bg-amber-100 text-amber-700';
      else if (dayCapacity.status === 'available') badgeBg = 'bg-emerald-50 text-emerald-700';

      grid.push(
        <button
          key={dateStr}
          type="button"
          onClick={() => setSelectedCalendarDate(dateStr)}
          className={`h-20 p-2 text-left rounded-xl border flex flex-col justify-between transition-all relative ${
            isSelected
              ? 'border-[#D81B60] bg-rose-50/50 ring-2 ring-[#D81B60]/30'
              : 'border-slate-200 hover:border-slate-300 bg-white'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 font-mono">{day}</span>
            {dayCapacity.isBlocked && (
              <span className="text-[10px] text-red-500" title="Tanggal Diblokir / Libur">
                ●
              </span>
            )}
          </div>
          <div className="mt-auto">
            {dayCapacity.isClosedDay ? (
              <span className="text-[10px] text-slate-400 block truncate">Tutup</span>
            ) : (
              <span className={`text-[10px] px-1.5 py-0.5 rounded block truncate font-mono ${badgeBg}`}>
                {dayCapacity.totalVisitors} / {config.maxVisitorsPerDay} org
              </span>
            )}
          </div>
        </button>
      );
    }

    return grid;
  };

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      {/* Top Admin Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Dashboard Pengurus · Rumah Anak Surga
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola jadwal kunjungan balita, waktu istirahat, dan integrasi Google Sheets secara fleksibel.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <span className="text-xs font-semibold text-slate-800 block">Admin Bertugas</span>
            <span className="text-[11px] text-slate-400">admin@rumahanaksurga.com</span>
          </div>
          <button
            onClick={handleLogout}
            className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {/* shadcn Dashboard-01 KPI Cards Row */}
      <div className="grid gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-4 my-6">
        <div
          onClick={() => {
            setActiveTab('bookings');
            setStatusFilter('pending');
            setSearchQuery('');
          }}
          className={`rounded-xl border bg-white p-5 shadow-2xs transition-all hover:border-slate-300 cursor-pointer ${
            statusFilter === 'pending' && activeTab === 'bookings'
              ? 'ring-2 ring-[#D81B60]/30 border-[#D81B60]'
              : 'border-slate-200'
          }`}
        >
          <div className="flex flex-row items-center justify-between pb-2">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Perlu Persetujuan</h3>
            <AlertCircle className="h-4 w-4 text-[#D81B60]" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#D81B60]">
              {pendingCount}
            </div>
            <p className="text-xs text-slate-500 mt-1 flex items-center justify-between">
              <span>Menunggu verifikasi admin</span>
              <span className="text-[10px] text-[#C2185B] font-semibold flex items-center gap-0.5">
                Filter <ArrowRight className="w-2.5 h-2.5" />
              </span>
            </p>
          </div>
        </div>

        <div
          onClick={() => {
            setActiveTab('bookings');
            setStatusFilter('approved');
            setSearchQuery('');
          }}
          className={`rounded-xl border bg-white p-5 shadow-2xs transition-all hover:border-slate-300 cursor-pointer ${
            statusFilter === 'approved' && activeTab === 'bookings'
              ? 'ring-2 ring-emerald-500/30 border-emerald-500'
              : 'border-slate-200'
          }`}
        >
          <div className="flex flex-row items-center justify-between pb-2">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Kunjungan Terjadwal</h3>
            <CalendarCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {approvedCount}
            </div>
            <p className="text-xs text-slate-500 mt-1 flex items-center justify-between">
              <span>Telah diverifikasi & disetujui</span>
              <span className="text-[10px] text-emerald-700 font-semibold flex items-center gap-0.5">
                Filter <ArrowRight className="w-2.5 h-2.5" />
              </span>
            </p>
          </div>
        </div>

        <div
          onClick={() => {
            setActiveTab('bookings');
            setStatusFilter('all');
            setSearchQuery(todayStr);
          }}
          className={`rounded-xl border bg-white p-5 shadow-2xs transition-all hover:border-slate-300 cursor-pointer ${
            searchQuery === todayStr && activeTab === 'bookings'
              ? 'ring-2 ring-blue-500/30 border-blue-500'
              : 'border-slate-200'
          }`}
        >
          <div className="flex flex-row items-center justify-between pb-2">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pengunjung Hari Ini</h3>
            <Users className="h-4 w-4 text-blue-600" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {todayVisitors} <span className="text-xs font-normal text-slate-400">/ {config.maxVisitorsPerDay}</span>
            </div>
            <p className="text-xs text-slate-500 mt-1 flex items-center justify-between">
              <span>{todayBookings.length} rombongan hari ini</span>
              <span className="text-[10px] text-blue-700 font-semibold flex items-center gap-0.5">
                Lihat <ArrowRight className="w-2.5 h-2.5" />
              </span>
            </p>
          </div>
        </div>

        <div
          onClick={() => setActiveTab('config')}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition-all hover:border-slate-300 cursor-pointer"
        >
          <div className="flex flex-row items-center justify-between pb-2">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Mode Persetujuan</h3>
            <Settings className="h-4 w-4 text-slate-400" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900 truncate">
              {config.approvalMode === 'manual' ? 'Persetujuan Manual' : 'Konfirmasi Otomatis'}
            </div>
            <p className="text-xs text-slate-500 mt-1 flex items-center justify-between">
              <span>Sesi {config.slotIntervalMinutes}m · Max {config.maxVisitorsPerSlot}/slot</span>
              <span className="text-[10px] text-slate-700 font-semibold flex items-center gap-0.5">
                Ubah <ArrowRight className="w-2.5 h-2.5" />
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Navigation Bar (Responsive & Smooth) */}
      <div className="flex items-center gap-1 border-b border-slate-200 mb-6 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: 'bookings', label: 'Daftar Reservasi', count: bookings.length, badge: pendingCount, icon: CalendarIcon },
          { id: 'calendar', label: 'Kalender & Kepadatan', icon: CalendarCheck },
          { id: 'emails', label: 'Template Email Notifikasi', icon: Mail },
          { id: 'config', label: 'Konfigurasi Sistem', icon: Settings },
          { id: 'sheets', label: 'Google Sheets & Script', icon: Database }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-2.5 text-xs font-semibold rounded-t-xl transition-all whitespace-nowrap flex items-center gap-2 border-b-2 shrink-0 ${
                isActive
                  ? 'border-[#D81B60] text-[#D81B60] bg-rose-50/40'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span className="px-1.5 py-0.2 bg-[#D81B60] text-white rounded-full text-[10px] font-bold">
                  {tab.badge}
                </span>
              )}
              {tab.count !== undefined && tab.badge === 0 && (
                <span className="px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded-full text-[10px]">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ================= TAB 1: DAFTAR RESERVASI (DASHBOARD-01 2-COLUMN LAYOUT) ================= */}
      {activeTab === 'bookings' && (
        <div className="grid gap-4 md:gap-6 lg:grid-cols-2 xl:grid-cols-3">
          {/* Left Column: xl:col-span-2 - Main Bookings Card */}
          <div className="xl:col-span-2 rounded-xl border border-slate-200 bg-white shadow-2xs overflow-hidden flex flex-col">
            {/* Card Header: Title, Description, and Integrated Search/Filter Toolbar */}
            <div className="p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 tracking-tight leading-none">
                  Reservasi Kunjungan
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Daftar permohonan kunjungan masyarakat dan status persetujuan.
                </p>
              </div>

              {/* Search & Filter Toolbar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Cari nama, email, WA..."
                    className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60]"
                  />
                </div>

                <div className="flex items-center gap-1 overflow-x-auto scrollbar-none pb-0.5">
                  {[
                    { id: 'all', label: 'Semua' },
                    { id: 'pending', label: 'Menunggu' },
                    { id: 'approved', label: 'Disetujui' },
                    { id: 'completed', label: 'Selesai' },
                    { id: 'declined', label: 'Ditolak' }
                  ].map(st => (
                    <button
                      key={st.id}
                      onClick={() => setStatusFilter(st.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                        statusFilter === st.id
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Bookings View: Desktop Table & Mobile Cards */}
            {/* 1. Desktop Table */}
            <div className="hidden md:block flex-1 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Kode & Pengunjung</th>
                    <th className="py-3 px-4 font-semibold">Jadwal & Waktu</th>
                    <th className="py-3 px-4 font-semibold">Jumlah & Tujuan</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Aksi Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  {filteredBookings.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-400">
                        Tidak ada data reservasi kunjungan yang sesuai dengan filter.
                      </td>
                    </tr>
                  ) : (
                    filteredBookings.map(b => (
                      <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4">
                          <span className="font-mono text-[11px] font-bold text-[#C2185B] block">
                            {b.id}
                          </span>
                          <span className="font-semibold text-slate-900 block text-xs mt-0.5">
                            {b.visitorName}
                          </span>
                          <span className="text-[11px] text-slate-500 block">
                            {b.whatsapp} · {b.email}
                          </span>
                          {b.organization && (
                            <span className="text-[10px] text-slate-400 block">
                              Org: {b.organization}
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-4">
                          <span className="font-semibold text-slate-900 block font-mono">
                            {b.visitDate}
                          </span>
                          <span className="text-slate-500 block font-mono text-[11px]">
                            {b.timeSlotStart} - {b.timeSlotEnd} WIB
                          </span>
                        </td>

                        <td className="py-3.5 px-4">
                          <span className="font-bold text-slate-800 font-mono block">
                            {b.visitorCount} Orang
                          </span>
                          <span className="text-[11px] uppercase tracking-wider text-slate-500 block">
                            {b.purpose}
                          </span>
                          {b.donationNotes && (
                            <span className="text-[11px] text-slate-400 italic block truncate max-w-xs" title={b.donationNotes}>
                              "{b.donationNotes}"
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-4">
                          {b.status === 'pending' && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                              Menunggu Review
                            </span>
                          )}
                          {b.status === 'approved' && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Disetujui
                            </span>
                          )}
                          {b.status === 'completed' && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                              Selesai
                            </span>
                          )}
                          {b.status === 'declined' && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                              Ditolak
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {b.status === 'pending' && (
                              <>
                                <button
                                  onClick={() => onUpdateBookingStatus(b.id, 'approved')}
                                  title="Setujui Kunjungan"
                                  className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => setDeclineTarget(b)}
                                  title="Tolak Kunjungan"
                                  className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 transition-colors"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                            {b.status === 'approved' && (
                              <button
                                onClick={() => onUpdateBookingStatus(b.id, 'completed')}
                                title="Tandai Selesai Hadir"
                                className="px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-medium border border-blue-200 transition-colors"
                              >
                                Selesai
                              </button>
                            )}
                            <button
                              onClick={() => setSelectedBookingDetail(b)}
                              className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-medium transition-colors"
                            >
                              Detail
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* 2. Mobile Responsive Cards View */}
            <div className="block md:hidden space-y-3 p-4">
              {filteredBookings.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
                Tidak ada data reservasi kunjungan yang sesuai dengan filter.
              </div>
            ) : (
              filteredBookings.map(b => (
                <div
                  key={b.id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4 space-y-3 transition-all hover:border-slate-300"
                >
                  {/* Card Header: ID & Status Badge */}
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                    <span className="font-mono text-xs font-bold text-[#C2185B] bg-rose-50 px-2 py-0.5 rounded-lg border border-rose-100">
                      {b.id}
                    </span>
                    <div>
                      {b.status === 'pending' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                          Menunggu Review
                        </span>
                      )}
                      {b.status === 'approved' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          Disetujui
                        </span>
                      )}
                      {b.status === 'completed' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                          Selesai
                        </span>
                      )}
                      {b.status === 'declined' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                          Ditolak
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Visitor Info */}
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 leading-tight">
                      {b.visitorName}
                    </h3>
                    {b.organization && (
                      <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                        <Building className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{b.organization}</span>
                      </div>
                    )}
                  </div>

                  {/* Schedule & Quantity Info Grid */}
                  <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-medium uppercase tracking-wider">Jadwal</span>
                      <div className="flex items-center gap-1 font-semibold text-slate-800 mt-0.5 font-mono">
                        <CalendarIcon className="w-3.5 h-3.5 text-[#C2185B]" />
                        <span>{b.visitDate}</span>
                      </div>
                      <div className="flex items-center gap-1 text-slate-600 font-mono text-[11px] mt-0.5">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{b.timeSlotStart} - {b.timeSlotEnd}</span>
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-medium uppercase tracking-wider">Rombongan</span>
                      <div className="flex items-center gap-1 font-semibold text-slate-800 mt-0.5 font-mono">
                        <Users className="w-3.5 h-3.5 text-slate-500" />
                        <span>{b.visitorCount} Orang</span>
                      </div>
                      <span className="text-[11px] text-slate-600 capitalize block truncate mt-0.5">
                        Tujuan: {b.purpose}
                      </span>
                    </div>
                  </div>

                  {/* Donation notes preview */}
                  {b.donationNotes && (
                    <div className="text-xs text-slate-600 bg-rose-50/40 border border-rose-100 p-2.5 rounded-xl">
                      <span className="text-[10px] text-[#C2185B] font-bold block mb-0.5">Catatan / Rencana Donasi:</span>
                      <p className="italic text-[11px] leading-relaxed">"{b.donationNotes}"</p>
                    </div>
                  )}

                  {/* Contact Quick Link Buttons */}
                  <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                    <a
                      href={`https://wa.me/${b.whatsapp.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 py-1.5 px-2 rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200/80 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
                    >
                      <Phone className="w-3 h-3 text-emerald-600" />
                      <span>WA: {b.whatsapp}</span>
                    </a>
                    <a
                      href={`mailto:${b.email}`}
                      className="py-1.5 px-3 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
                    >
                      <Mail className="w-3 h-3 text-slate-500" />
                      <span>Email</span>
                    </a>
                  </div>

                  {/* Action Buttons Toolbar */}
                  <div className="flex items-center gap-2 pt-1">
                    {b.status === 'pending' && (
                      <>
                        <button
                          onClick={() => onUpdateBookingStatus(b.id, 'approved')}
                          className="flex-1 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 rounded-xl transition-all shadow-2xs flex items-center justify-center gap-1.5"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Setujui</span>
                        </button>
                        <button
                          onClick={() => setDeclineTarget(b)}
                          className="px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 active:scale-95 rounded-xl border border-red-200 transition-all flex items-center justify-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Tolak</span>
                        </button>
                      </>
                    )}
                    {b.status === 'approved' && (
                      <button
                        onClick={() => onUpdateBookingStatus(b.id, 'completed')}
                        className="flex-1 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 rounded-xl transition-all shadow-2xs flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Tandai Selesai Hadir</span>
                      </button>
                    )}
                    <button
                      onClick={() => setSelectedBookingDetail(b)}
                      className={`py-2 px-3 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all ${
                        b.status !== 'pending' && b.status !== 'approved' ? 'w-full' : ''
                      }`}
                    >
                      Detail
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
          </div>

          {/* Right Column: xl:col-span-1 - Recent Activity / Upcoming Visits Card */}
          <div className="xl:col-span-1 rounded-xl border border-slate-200 bg-white shadow-2xs flex flex-col justify-between">
            <div>
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm leading-none tracking-tight text-slate-900">
                    Jadwal Terdekat
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Kunjungan terkonfirmasi mendatang.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('calendar')}
                  className="text-xs font-semibold text-[#C2185B] hover:text-[#A01349] flex items-center gap-1 transition-colors"
                >
                  <span>Kalender</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              <div className="p-5">
                {upcomingApprovedBookings.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 text-xs">
                    <CalendarCheck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    Belum ada jadwal kunjungan mendatang yang disetujui.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {upcomingApprovedBookings.map(b => (
                      <div
                        key={b.id}
                        className="p-3 rounded-xl bg-slate-50 hover:bg-rose-50/40 border border-slate-200/80 transition-all flex items-start gap-3 group"
                      >
                        <div className="w-9 h-9 rounded-xl bg-rose-100 text-[#C2185B] font-bold text-xs flex items-center justify-center shrink-0 border border-rose-200 shadow-2xs">
                          {b.visitorName.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold text-slate-900 truncate">
                              {b.visitorName}
                            </span>
                            <span className="text-[10px] font-mono font-bold text-[#C2185B] bg-white px-1.5 py-0.5 rounded border border-rose-100 shrink-0">
                              +{b.visitorCount} org
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5 font-mono">
                            <span>{b.visitDate}</span>
                            <span>·</span>
                            <span>{b.timeSlotStart} - {b.timeSlotEnd}</span>
                          </div>
                          {b.organization && (
                            <p className="text-[10px] text-slate-400 truncate mt-0.5">
                              {b.organization}
                            </p>
                          )}
                          <div className="flex items-center gap-2 mt-2 pt-1.5 border-t border-slate-200/60">
                            <a
                              href={`https://wa.me/${b.whatsapp.replace(/\D/g, '')}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[10px] font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
                            >
                              <Phone className="w-2.5 h-2.5" />
                              <span>WhatsApp</span>
                            </a>
                            <button
                              onClick={() => setSelectedBookingDetail(b)}
                              className="text-[10px] font-semibold text-slate-600 hover:text-slate-900 ml-auto"
                            >
                              Detail
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Quick helper tip card at bottom of right column */}
            <div className="p-5 pt-0">
              <div className="p-3.5 rounded-xl bg-gradient-to-br from-rose-50/60 to-pink-50/40 border border-rose-100 text-[11px] text-slate-600">
                <div className="flex items-center gap-1.5 font-bold text-[#C2185B] mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#C2185B]" />
                  <span>Kapasitas Hari Ini</span>
                </div>
                <p className="text-slate-600 leading-relaxed text-[11px]">
                  {todayVisitors} dari {config.maxVisitorsPerDay} pengunjung ({Math.round((todayVisitors / config.maxVisitorsPerDay) * 100)}% kuota). Pastikan jam istirahat balita ({config.breakStartTime} - {config.breakEndTime} WIB) tetap kondusif.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: KALENDER & KEPADATAN ================= */}
      {activeTab === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-2xs p-5">
            {/* Calendar Month Header */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">
                {monthNames[calMonth]} {calYear}
              </h2>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    if (calMonth === 0) {
                      setCalMonth(11);
                      setCalYear(calYear - 1);
                    } else {
                      setCalMonth(calMonth - 1);
                    }
                  }}
                  className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-600" />
                </button>
                <button
                  onClick={() => {
                    if (calMonth === 11) {
                      setCalMonth(0);
                      setCalYear(calYear + 1);
                    } else {
                      setCalMonth(calMonth + 1);
                    }
                  }}
                  className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors"
                >
                  <ChevronRight className="w-4 h-4 text-slate-600" />
                </button>
              </div>
            </div>

            {/* Weekday Names */}
            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-slate-500 mb-2">
              <span>Min</span>
              <span>Sen</span>
              <span>Sel</span>
              <span>Rab</span>
              <span>Kam</span>
              <span>Jum</span>
              <span>Sab</span>
            </div>

            {/* Calendar Days Grid */}
            <div className="grid grid-cols-7 gap-1.5">
              {renderCalendarDays()}
            </div>

            <div className="flex items-center gap-4 text-[11px] text-slate-500 mt-4 pt-3 border-t border-slate-200">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-emerald-100 border border-emerald-300" />
                Tersedia
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-amber-100 border border-amber-300" />
                Mendekati Kuota
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-red-100 border border-red-300" />
                Penuh ({config.maxVisitorsPerDay}+ org)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-slate-200" />
                Tutup / Libur
              </span>
            </div>
          </div>

          {/* Day Detail Sidebar */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5">
            <h3 className="text-sm font-bold text-slate-900 mb-1">
              Rincian Kunjungan Harian
            </h3>
            {selectedCalendarDate ? (
              <div>
                <span className="text-xs font-mono font-semibold text-[#D81B60] block mb-3">
                  Tanggal: {selectedCalendarDate}
                </span>

                {(() => {
                  const dayBookings = bookings.filter(b => b.visitDate === selectedCalendarDate);
                  const isBlocked = config.blockedDates.find(b => b.date === selectedCalendarDate);

                  return (
                    <div className="space-y-3">
                      {isBlocked && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800">
                          <strong>Tanggal Diblokir:</strong> {isBlocked.reason}
                        </div>
                      )}

                      <div className="text-xs text-slate-600">
                        Total Tamu Terjadwal:{' '}
                        <strong className="text-slate-900 font-mono">
                          {dayBookings.filter(b => b.status === 'approved').reduce((s, b) => s + b.visitorCount, 0)}
                        </strong>{' '}
                        orang
                      </div>

                      <div className="space-y-2 mt-3">
                        {dayBookings.length === 0 ? (
                          <p className="text-xs text-slate-400 italic">
                            Belum ada jadwal kunjungan terdaftar pada tanggal ini.
                          </p>
                        ) : (
                          dayBookings.map(b => (
                            <div
                              key={b.id}
                              className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs"
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-bold text-slate-900">{b.visitorName}</span>
                                <span className="font-mono text-[#C2185B]">{b.timeSlotStart} - {b.timeSlotEnd}</span>
                              </div>
                              <div className="flex items-center justify-between text-slate-500">
                                <span>{b.visitorCount} Orang ({b.purpose})</span>
                                <span className="capitalize font-semibold">{b.status}</span>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-8 text-center">
                Klik salah satu tanggal pada kalender untuk melihat rincian pengunjung hari tersebut.
              </p>
            )}
          </div>
        </div>
      )}

      {/* ================= TAB 3: TEMPLATE EMAIL NOTIFIKASI ================= */}
      {activeTab === 'emails' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#C2185B]" />
                  <span>Kustomisasi Template Email Otomatis</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Sesuaikan teks email untuk 3 tahap: saat registrasi masuk (pending), saat disetujui (approval), dan ucapan terima kasih (post-visit).
                </p>
              </div>

              <div className="flex items-center gap-2">
                {emailSavedToast && (
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200 flex items-center gap-1.5 animate-in fade-in duration-200">
                    <Check className="w-3.5 h-3.5" /> Template Disimpan!
                  </span>
                )}
                {copiedEmailToast && (
                  <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-full border border-blue-200 flex items-center gap-1.5 animate-in fade-in duration-200">
                    <Check className="w-3.5 h-3.5" /> Teks Tersalin!
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleSaveEmailTemplates}
                  className="px-4 py-2 text-xs font-bold text-white bg-[#D81B60] hover:bg-[#C2185B] active:scale-95 rounded-xl transition-all shadow-2xs flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan Perubahan Template</span>
                </button>
              </div>
            </div>

            {/* Template Selector Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                {
                  id: 'pendingRegistration',
                  title: '1. Registrasi Masuk (Pending)',
                  desc: 'Notifikasi awal saat pendaftar selesai mengisi form'
                },
                {
                  id: 'approvalNotification',
                  title: '2. Jadwal Disetujui (Approval)',
                  desc: 'Konfirmasi resmi saat admin menyetujui jadwal'
                },
                {
                  id: 'thankYouNote',
                  title: '3. Terima Kasih (Post-Visit)',
                  desc: 'Apresiasi & doa setelah kunjungan selesai'
                }
              ].map(tpl => {
                const isSelected = selectedEmailTab === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedEmailTab(tpl.id as any)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-rose-50/60 border-[#D81B60] ring-2 ring-[#D81B60]/20'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                    }`}
                  >
                    <span className={`text-xs font-bold block ${isSelected ? 'text-[#C2185B]' : 'text-slate-800'}`}>
                      {tpl.title}
                    </span>
                    <span className="text-[11px] text-slate-500 block mt-0.5 leading-snug">
                      {tpl.desc}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Template Editor & Live Preview */}
            {(() => {
              const currentTemplates = localConfig.emailTemplates || DEFAULT_CONFIG.emailTemplates!;
              const activeTemplate = currentTemplates[selectedEmailTab];

              // Simulated live render with mock variables
              const renderPreview = (text: string) => {
                return text
                  .replace(/\{\{visitorName\}\}/g, 'Budi Santoso & Keluarga')
                  .replace(/\{\{bookingId\}\}/g, 'RANS-202611-001')
                  .replace(/\{\{visitDate\}\}/g, '12 November 2026')
                  .replace(/\{\{timeSlot\}\}/g, '10:00 - 11:00')
                  .replace(/\{\{visitorCount\}\}/g, '4')
                  .replace(/\{\{purpose\}\}/g, 'Donasi Popok & Susu Formula')
                  .replace(/\{\{donationNotes\}\}/g, '5 kardus popok size M dan perlengkapan mandi balita')
                  .replace(/\{\{orgAddress\}\}/g, localConfig.location)
                  .replace(/\{\{orgPhone\}\}/g, localConfig.contactPhone);
              };

              const handleUpdateSubject = (newSubject: string) => {
                setLocalConfig({
                  ...localConfig,
                  emailTemplates: {
                    ...currentTemplates,
                    [selectedEmailTab]: {
                      ...activeTemplate,
                      subject: newSubject
                    }
                  }
                });
              };

              const handleUpdateBody = (newBody: string) => {
                setLocalConfig({
                  ...localConfig,
                  emailTemplates: {
                    ...currentTemplates,
                    [selectedEmailTab]: {
                      ...activeTemplate,
                      body: newBody
                    }
                  }
                });
              };

              const handleInsertSnippet = (snippet: string) => {
                handleUpdateBody(activeTemplate.body + '\n' + snippet);
              };

              const handleInsertVariable = (varTag: string) => {
                handleUpdateBody(activeTemplate.body + ' ' + varTag);
              };

              // Check if body contains HTML tags, format accordingly for preview
              const hasHtmlTags = /<[a-z][\s\S]*>/i.test(activeTemplate.body);
              const previewHtml = hasHtmlTags
                ? renderPreview(activeTemplate.body)
                : renderPreview(activeTemplate.body).replace(/\n/g, '<br/>');

              const handleCopyHtml = () => {
                navigator.clipboard.writeText(activeTemplate.body);
                setCopiedEmailToast(true);
                setTimeout(() => setCopiedEmailToast(false), 3000);
              };

              const handleCopyRendered = () => {
                const fullText = `Subject: ${renderPreview(activeTemplate.subject)}\n\n${renderPreview(activeTemplate.body)}`;
                navigator.clipboard.writeText(fullText);
                setCopiedEmailToast(true);
                setTimeout(() => setCopiedEmailToast(false), 3000);
              };

              return (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                  {/* Left Column: Simple HTML Editor */}
                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-bold text-slate-800">
                          Subjek Email
                        </label>
                        <span className="text-[10px] text-slate-400">
                          Variabel didukung: {'{{bookingId}}'}, {'{{visitorName}}'}
                        </span>
                      </div>
                      <input
                        type="text"
                        value={activeTemplate.subject}
                        onChange={e => handleUpdateSubject(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60]"
                      />
                    </div>

                    {/* Simple HTML Formatting Toolbar */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-2 space-y-2">
                      <div className="flex items-center justify-between border-b border-slate-200/80 pb-1.5">
                        <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                          <Code className="w-3.5 h-3.5 text-[#C2185B]" />
                          <span>Toolbar Format HTML Sederhana</span>
                        </span>
                        <div className="flex items-center gap-1 text-[10px]">
                          <button
                            type="button"
                            onClick={() => setEmailEditorMode('code')}
                            className={`px-2 py-0.5 rounded font-semibold transition-colors ${
                              emailEditorMode === 'code'
                                ? 'bg-slate-900 text-white'
                                : 'text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            Kode HTML
                          </button>
                          <button
                            type="button"
                            onClick={() => setEmailEditorMode('preview')}
                            className={`px-2 py-0.5 rounded font-semibold transition-colors ${
                              emailEditorMode === 'preview'
                                ? 'bg-[#D81B60] text-white'
                                : 'text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            Visual
                          </button>
                        </div>
                      </div>

                      {/* Formatting Action Buttons */}
                      <div className="flex flex-wrap items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleInsertSnippet('<strong>Teks Tebal</strong>')}
                          className="px-2 py-1 text-[11px] font-bold bg-white hover:bg-rose-50 hover:text-[#C2185B] border border-slate-200 rounded-lg text-slate-700 transition-colors flex items-center gap-1 shadow-2xs"
                          title="Sisipkan Teks Tebal (strong)"
                        >
                          <Bold className="w-3 h-3" />
                          <span>Tebal</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleInsertSnippet('<em>Teks Miring</em>')}
                          className="px-2 py-1 text-[11px] italic bg-white hover:bg-rose-50 hover:text-[#C2185B] border border-slate-200 rounded-lg text-slate-700 transition-colors flex items-center gap-1 shadow-2xs"
                          title="Sisipkan Teks Miring (em)"
                        >
                          <Italic className="w-3 h-3" />
                          <span>Miring</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleInsertSnippet('<h3 style="color: #C2185B; margin-top: 14px; margin-bottom: 6px; font-weight: bold;">Judul Bagian</h3>')}
                          className="px-2 py-1 text-[11px] font-semibold bg-white hover:bg-rose-50 hover:text-[#C2185B] border border-slate-200 rounded-lg text-slate-700 transition-colors flex items-center gap-1 shadow-2xs"
                          title="Sisipkan Judul Bagian (H3)"
                        >
                          <Heading className="w-3 h-3" />
                          <span>Judul</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleInsertSnippet('<p style="margin-bottom: 12px; line-height: 1.6;">Paragraf penjelasan di sini...</p>')}
                          className="px-2 py-1 text-[11px] font-semibold bg-white hover:bg-rose-50 hover:text-[#C2185B] border border-slate-200 rounded-lg text-slate-700 transition-colors flex items-center gap-1 shadow-2xs"
                          title="Sisipkan Paragraf"
                        >
                          <FileText className="w-3 h-3" />
                          <span>Paragraf</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleInsertSnippet('<ul style="margin: 8px 0; padding-left: 20px; line-height: 1.6;">\n  <li>Poin 1</li>\n  <li>Poin 2</li>\n</ul>')}
                          className="px-2 py-1 text-[11px] font-semibold bg-white hover:bg-rose-50 hover:text-[#C2185B] border border-slate-200 rounded-lg text-slate-700 transition-colors flex items-center gap-1 shadow-2xs"
                          title="Sisipkan Daftar Poin"
                        >
                          <List className="w-3 h-3" />
                          <span>Daftar Poin</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleInsertSnippet('<div style="background-color: #FFF0F5; border-left: 4px solid #D81B60; padding: 12px 16px; border-radius: 6px; margin: 14px 0;">\n  <strong style="color: #C2185B;">Catatan Penting:</strong>\n  <p style="margin: 4px 0 0 0; color: #475569;">Mohon konfirmasi kedatangan minimal 1 jam sebelum sesi.</p>\n</div>')}
                          className="px-2 py-1 text-[11px] font-semibold bg-white hover:bg-rose-50 hover:text-[#C2185B] border border-slate-200 rounded-lg text-slate-700 transition-colors flex items-center gap-1 shadow-2xs"
                          title="Sisipkan Kotak Catatan / Highlight"
                        >
                          <Sparkles className="w-3 h-3 text-[#C2185B]" />
                          <span>Kotak Catatan</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleInsertSnippet('<a href="https://wa.me/{{orgPhone}}" style="display: inline-block; background-color: #D81B60; color: #ffffff; padding: 10px 18px; border-radius: 8px; text-decoration: none; font-weight: bold; margin: 12px 0;">Hubungi Pengurus WhatsApp</a>')}
                          className="px-2 py-1 text-[11px] font-semibold bg-white hover:bg-rose-50 hover:text-[#C2185B] border border-slate-200 rounded-lg text-slate-700 transition-colors flex items-center gap-1 shadow-2xs"
                          title="Sisipkan Tombol Aksi"
                        >
                          <LinkIcon className="w-3 h-3" />
                          <span>Tombol Link</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleInsertSnippet('<hr style="border: none; border-top: 1px solid #e2e8f0; margin: 16px 0;" />')}
                          className="px-2 py-1 text-[11px] font-semibold bg-white hover:bg-rose-50 hover:text-[#C2185B] border border-slate-200 rounded-lg text-slate-700 transition-colors flex items-center gap-1 shadow-2xs"
                          title="Sisipkan Garis Pembatas"
                        >
                          <span>— Garis</span>
                        </button>
                      </div>

                      {/* Quick Variable Chips */}
                      <div className="pt-1.5 border-t border-slate-200/80">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                          Sisipkan Variabel Dinamis:
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {[
                            { tag: '{{visitorName}}', desc: 'Nama' },
                            { tag: '{{bookingId}}', desc: 'ID' },
                            { tag: '{{visitDate}}', desc: 'Tgl' },
                            { tag: '{{timeSlot}}', desc: 'Jam' },
                            { tag: '{{visitorCount}}', desc: 'Jml' },
                            { tag: '{{purpose}}', desc: 'Tujuan' },
                            { tag: '{{donationNotes}}', desc: 'Donasi' },
                            { tag: '{{orgPhone}}', desc: 'WA' },
                            { tag: '{{orgAddress}}', desc: 'Alamat' }
                          ].map(item => (
                            <button
                              key={item.tag}
                              type="button"
                              onClick={() => handleInsertVariable(item.tag)}
                              className="px-1.5 py-0.5 text-[10px] font-mono font-medium rounded bg-white hover:bg-rose-50 hover:text-[#C2185B] text-slate-700 border border-slate-200 transition-colors cursor-pointer"
                              title={`Sisipkan ${item.desc}`}
                            >
                              + {item.tag}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Email Body: Code Editor or In-place Visual Mode */}
                    {emailEditorMode === 'code' ? (
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-bold text-slate-800">
                            Isi Pesan (Kode HTML & Variabel)
                          </label>
                          <span className="text-[10px] text-slate-400">
                            Mendukung tag HTML & variabel {'{{...}}'}
                          </span>
                        </div>
                        <textarea
                          rows={13}
                          value={activeTemplate.body}
                          onChange={e => handleUpdateBody(e.target.value)}
                          className="w-full p-3 text-xs font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60] leading-relaxed text-slate-800"
                          placeholder="Ketik konten email atau gunakan tombol toolbar di atas..."
                        />
                      </div>
                    ) : (
                      <div className="rounded-xl border border-slate-200 p-4 bg-white space-y-2">
                        <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-100">
                          <span className="font-semibold text-slate-700">Editor Visual (Pratinjau Nyata)</span>
                          <span className="text-[10px] text-slate-400">Gunakan toolbar di atas untuk menambah elemen</span>
                        </div>
                        <div
                          className="min-h-[260px] max-h-[340px] overflow-y-auto text-xs text-slate-700 leading-relaxed font-sans"
                          dangerouslySetInnerHTML={{ __html: previewHtml }}
                        />
                      </div>
                    )}

                    {/* Editor Control Buttons */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleResetEmailTemplate(selectedEmailTab)}
                        className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset ke Default</span>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleCopyHtml}
                          className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
                        >
                          <Code className="w-3.5 h-3.5" />
                          <span>Salin Kode HTML</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleCopyRendered}
                          className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Salin Teks Polos</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Authentic Live Inbox Simulation */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#C2185B]" />
                        <span>Simulasi Tampilan Email Penerima (Live HTML Preview)</span>
                      </span>
                      <span className="text-[10px] text-slate-400">Render HTML & CSS nyata</span>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 shadow-2xs space-y-3">
                      {/* Email Header Simulation */}
                      <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-400 w-14 shrink-0 text-[11px]">Dari:</span>
                          <span className="text-slate-800 font-medium truncate">
                            Rumah Anak Surga Semarang &lt;{localConfig.contactEmail}&gt;
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-400 w-14 shrink-0 text-[11px]">Kepada:</span>
                          <span className="text-slate-800 truncate">
                            Budi Santoso & Keluarga &lt;budi.santoso@gmail.com&gt;
                          </span>
                        </div>
                        <div className="flex items-center gap-2 border-t border-slate-100 pt-1.5">
                          <span className="font-semibold text-slate-400 w-14 shrink-0 text-[11px]">Subjek:</span>
                          <span className="text-[#C2185B] font-bold truncate">
                            {renderPreview(activeTemplate.subject)}
                          </span>
                        </div>
                      </div>

                      {/* Email Body Simulation Box (Full HTML Render) */}
                      <div
                        className="bg-white p-4 rounded-xl border border-slate-200 max-h-[380px] overflow-y-auto text-xs text-slate-700 leading-relaxed font-sans"
                        dangerouslySetInnerHTML={{ __html: previewHtml }}
                      />

                      {/* Quick Test Action */}
                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                        <span>Otomatis terhubung dengan Google Apps Script.</span>
                        <a
                          href={`mailto:${localConfig.contactEmail}?subject=${encodeURIComponent(
                            renderPreview(activeTemplate.subject)
                          )}&body=${encodeURIComponent(renderPreview(activeTemplate.body))}`}
                          className="font-semibold text-[#C2185B] hover:underline flex items-center gap-1"
                        >
                          <Send className="w-3 h-3" />
                          <span>Kirim Uji Coba ke Mailbox Saya</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* ================= TAB 4: KONFIGURASI SISTEM ================= */}
      {activeTab === 'config' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">
                  Pengaturan Komponen & Aturan Kunjungan
                </h2>
                {localConfig.googleSheetWebhookUrl ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                    <Database className="w-3 h-3" /> Auto-sync Google Sheets
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                    Penyimpanan Lokal (Isi Webhook Sheet)
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Semua pengaturan (durasi sesi, kuota, jam istirahat, tanggal blokir, dan template email) otomatis disimpan ke Google Sheets tab <code className="text-[#C2185B] font-mono">Settings</code>.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePullConfigFromSheet}
                disabled={sheetSyncStatus.syncing}
                title="Tarik konfigurasi terbaru dari Google Sheets"
                className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center gap-1.5 border border-slate-200"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${sheetSyncStatus.syncing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Tarik dari Sheet</span>
              </button>

              <button
                type="button"
                onClick={handleSaveConfig}
                disabled={sheetSyncStatus.syncing}
                className="px-4 py-2 text-xs font-bold text-white bg-[#D81B60] hover:bg-[#C2185B] rounded-xl transition-all shadow-sm flex items-center gap-1.5 active:scale-95"
              >
                <Save className="w-4 h-4" />
                <span>{sheetSyncStatus.syncing ? 'Menyimpan ke Sheet...' : 'Simpan ke Google Sheets & Sistem'}</span>
              </button>
            </div>
          </div>

          {configSavedToast && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Konfigurasi sistem berhasil disimpan ke memori dan Google Sheets tab Settings!
            </div>
          )}

          {sheetSyncStatus.message && !configSavedToast && (
            <div
              className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
                sheetSyncStatus.success
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              <div className="flex items-center gap-2">
                {sheetSyncStatus.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                )}
                <span>{sheetSyncStatus.message}</span>
              </div>
              <button
                onClick={() => setSheetSyncStatus({ syncing: false })}
                className="text-[10px] text-slate-400 hover:text-slate-600 underline"
              >
                Tutup
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Slot Duration & Approval Mode */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Durasi Interval Slot Waktu Kunjungan
                </label>
                <select
                  value={localConfig.slotIntervalMinutes}
                  onChange={e =>
                    setLocalConfig({ ...localConfig, slotIntervalMinutes: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20"
                >
                  <option value={30}>30 Menit per Sesi Kunjungan</option>
                  <option value={45}>45 Menit per Sesi Kunjungan</option>
                  <option value={60}>60 Menit (1 Jam) per Sesi Kunjungan</option>
                  <option value={90}>90 Menit (1.5 Jam) per Sesi Kunjungan</option>
                </select>
                <p className="text-[11px] text-slate-500 mt-1">
                  Perubahan interval slot otomatis mengubah opsi waktu di formulir booking publik.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Alur Persetujuan Reservasi
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setLocalConfig({ ...localConfig, approvalMode: 'manual' })}
                    className={`p-2.5 text-left rounded-xl border text-xs font-medium transition-all ${
                      localConfig.approvalMode === 'manual'
                        ? 'border-[#D81B60] bg-rose-50/50 text-[#C2185B]'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <span className="font-bold block">Persetujuan Manual</span>
                    <span className="text-[10px] text-slate-500">Admin harus klik Setujui</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocalConfig({ ...localConfig, approvalMode: 'auto_confirm' })}
                    className={`p-2.5 text-left rounded-xl border text-xs font-medium transition-all ${
                      localConfig.approvalMode === 'auto_confirm'
                        ? 'border-[#D81B60] bg-rose-50/50 text-[#C2185B]'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <span className="font-bold block">Konfirmasi Otomatis</span>
                    <span className="text-[10px] text-slate-500">Langsung approved jika kuota ada</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Maks. Pengunjung per Slot
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={localConfig.maxVisitorsPerSlot}
                    onChange={e =>
                      setLocalConfig({ ...localConfig, maxVisitorsPerSlot: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Maks. Pengunjung per Hari
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={localConfig.maxVisitorsPerDay}
                    onChange={e =>
                      setLocalConfig({ ...localConfig, maxVisitorsPerDay: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
            </div>

            {/* Operating Hours & Nap time Break */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Jam Buka Kunjungan
                  </label>
                  <input
                    type="time"
                    value={localConfig.operatingHoursStart}
                    onChange={e =>
                      setLocalConfig({ ...localConfig, operatingHoursStart: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Jam Selesai Kunjungan
                  </label>
                  <input
                    type="time"
                    value={localConfig.operatingHoursEnd}
                    onChange={e =>
                      setLocalConfig({ ...localConfig, operatingHoursEnd: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Mulai Istirahat / Makan Siang Balita
                  </label>
                  <input
                    type="time"
                    value={localConfig.breakStartTime}
                    onChange={e =>
                      setLocalConfig({ ...localConfig, breakStartTime: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Selesai Istirahat Balita
                  </label>
                  <input
                    type="time"
                    value={localConfig.breakEndTime}
                    onChange={e =>
                      setLocalConfig({ ...localConfig, breakEndTime: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                  Hari Buka Kunjungan Publik
                </label>
                <div className="grid grid-cols-7 gap-1">
                  {[
                    { id: 0, label: 'Min' },
                    { id: 1, label: 'Sen' },
                    { id: 2, label: 'Sel' },
                    { id: 3, label: 'Rab' },
                    { id: 4, label: 'Kam' },
                    { id: 5, label: 'Jum' },
                    { id: 6, label: 'Sab' }
                  ].map(day => {
                    const isChecked = localConfig.operatingDays.includes(day.id);
                    return (
                      <button
                        key={day.id}
                        type="button"
                        onClick={() => {
                          const updated = isChecked
                            ? localConfig.operatingDays.filter(d => d !== day.id)
                            : [...localConfig.operatingDays, day.id];
                          setLocalConfig({ ...localConfig, operatingDays: updated });
                        }}
                        className={`py-2 text-xs font-bold rounded-lg border transition-colors ${
                          isChecked
                            ? 'bg-[#D81B60] text-white border-[#D81B60]'
                            : 'bg-slate-100 text-slate-400 border-slate-200'
                        }`}
                      >
                        {day.label}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Hari yang tidak aktif (misal Senin) akan tertutup di formulir publik.
                </p>
              </div>
            </div>
          </div>

          {/* Blocked Dates Section */}
          <div className="pt-4 border-t border-slate-200">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
              Daftar Tanggal Ditutup / Libur Agenda Internal
            </h3>
            <div className="flex flex-col sm:flex-row gap-2 mb-3">
              <input
                type="date"
                value={newBlockDate}
                onChange={e => setNewBlockDate(e.target.value)}
                className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl"
              />
              <input
                type="text"
                value={newBlockReason}
                onChange={e => setNewBlockReason(e.target.value)}
                placeholder="Alasan penutupan (misal: Vaksinasi balita / Renovasi)"
                className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl flex-1"
              />
              <button
                type="button"
                onClick={handleAddBlockedDate}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-900 rounded-xl flex items-center justify-center gap-1 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Blokir
              </button>
            </div>

            <div className="space-y-1.5">
              {localConfig.blockedDates.map(b => (
                <div
                  key={b.id}
                  className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                >
                  <div>
                    <span className="font-mono font-bold text-slate-800 mr-2">{b.date}</span>
                    <span className="text-slate-600">{b.reason}</span>
                  </div>
                  <button
                    onClick={() => handleRemoveBlockedDate(b.id)}
                    className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 5: GOOGLE SHEETS & APPS SCRIPT ================= */}
      {activeTab === 'sheets' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Integrasi Database Google Sheets & Apps Script
              </h2>
              <p className="text-xs text-slate-500">
                Gunakan Google Spreadsheet gratis sebagai basis data permanen dan Google Workspace (Gmail + Calendar) untuk notifikasi otomatis.
              </p>
            </div>

            {/* Google Spreadsheet 3-Tab Structure Explanation & Instant Sync Box */}
            <div className="p-4 bg-gradient-to-br from-rose-50/50 to-pink-50/30 border border-rose-200 rounded-xl space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Database className="w-4 h-4 text-[#C2185B]" />
                    <span>Sinkronisasi Tab Google Spreadsheet (Bookings, Settings & Logs)</span>
                  </h3>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                    Setiap perubahan di Portal Pengurus (kuota, durasi interval sesi, jam operasional, istirahat balita, tanggal blokir agenda internal, hingga template HTML email) disimpan permanen di tab <strong className="text-[#C2185B]">Settings</strong>.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handlePullConfigFromSheet}
                    disabled={sheetSyncStatus.syncing}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-2xs transition-colors flex items-center gap-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${sheetSyncStatus.syncing ? 'animate-spin' : ''}`} />
                    <span>Tarik Data dari Sheet</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveConfig}
                    disabled={sheetSyncStatus.syncing}
                    className="px-3 py-1.5 text-xs font-bold text-white bg-[#D81B60] hover:bg-[#C2185B] rounded-lg shadow-2xs transition-all flex items-center gap-1.5 active:scale-95"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan Seluruh Fitur ke Sheet</span>
                  </button>
                </div>
              </div>

              {/* 3 Sheets Structure Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
                <div className="p-2.5 bg-white border border-slate-200 rounded-lg space-y-1">
                  <span className="font-bold text-slate-900 block text-[11px]">1. Tab "Bookings"</span>
                  <p className="text-[10px] text-slate-500 leading-normal">
                    Menyimpan ID booking, nama, email, WA, tanggal, waktu sesi, jumlah rombongan, tujuan, status persetujuan, dan catatan admin.
                  </p>
                </div>
                <div className="p-2.5 bg-white border border-slate-200 rounded-lg space-y-1">
                  <span className="font-bold text-[#C2185B] block text-[11px]">2. Tab "Settings"</span>
                  <p className="text-[10px] text-slate-500 leading-normal">
                    Menyimpan 15 parameter konfigurasi (durasi slot, kuota per slot & harian, jam operasional, istirahat balita, tanggal blokir, dan template email).
                  </p>
                </div>
                <div className="p-2.5 bg-white border border-slate-200 rounded-lg space-y-1">
                  <span className="font-bold text-slate-900 block text-[11px]">3. Tab "ActivityLogs"</span>
                  <p className="text-[10px] text-slate-500 leading-normal">
                    Audit trail otomatis mencatat setiap booking baru, perubahan status kunjungan, dan pembaruan pengaturan sistem.
                  </p>
                </div>
              </div>
            </div>

            {/* Webhook Configuration */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-slate-800">
                URL Webhook Google Apps Script (Web App Deployment URL)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  value={localConfig.googleSheetWebhookUrl}
                  onChange={e =>
                    setLocalConfig({ ...localConfig, googleSheetWebhookUrl: e.target.value })
                  }
                  placeholder="https://script.google.com/macros/s/AKfycbx.../exec"
                  className="flex-1 px-3 py-2 text-xs font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20"
                />
                <button
                  type="button"
                  onClick={handleTestWebhook}
                  disabled={webhookTestStatus.testing}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition-colors flex items-center justify-center gap-1.5 shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${webhookTestStatus.testing ? 'animate-spin' : ''}`} />
                  <span>Uji Koneksi (Test Ping)</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveConfig}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#D81B60] hover:bg-[#C2185B] rounded-xl transition-colors shrink-0"
                >
                  Simpan URL
                </button>
              </div>

              {webhookTestStatus.message && (
                <p
                  className={`text-xs p-2.5 rounded-lg border ${
                    webhookTestStatus.success
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-red-50 text-red-800 border-red-200'
                  }`}
                >
                  {webhookTestStatus.message}
                </p>
              )}
            </div>

            {/* Spreadsheet ID Configuration (for Standalone scripts) */}
            <div className="space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div>
                  <label className="text-xs font-semibold text-slate-800 block">
                    Google Spreadsheet ID (Opsional jika Script Standalone)
                  </label>
                  <span className="text-[10px] text-slate-500">
                    Wajib diisi jika Anda membuat script dari <code className="text-[#C2185B]">script.google.com</code>. Kosongkan jika dibuat via menu Extensions Sheet (Container-bound).
                  </span>
                </div>
                {savedSheetIdToast && (
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1 self-start sm:self-auto animate-in fade-in duration-200">
                    <Check className="w-3 h-3" /> ID Spreadsheet Tersimpan!
                  </span>
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={localConfig.googleSheetId || ''}
                  onChange={e =>
                    setLocalConfig({ ...localConfig, googleSheetId: e.target.value.trim() })
                  }
                  placeholder="Contoh: 1B720VxQYyT5f8aBcDeFgHiJkLmNoPqRsTuVwXyZ"
                  className="flex-1 px-3 py-2 text-xs font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20"
                />
                <button
                  type="button"
                  onClick={handleSaveSheetId}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#D81B60] hover:bg-[#C2185B] rounded-xl transition-all shadow-2xs flex items-center justify-center gap-1.5 shrink-0 active:scale-95"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan ID Spreadsheet</span>
                </button>
              </div>
            </div>

            {/* Ready to Deploy Code.gs */}
            <div className="pt-2 border-t border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="text-xs font-semibold text-slate-900 block">
                    Kode Sumber Google Apps Script (<code className="text-[#C2185B]">Code.gs</code>)
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Mendukung script di dalam Sheet (Container-bound) maupun script mandiri (Standalone)
                  </span>
                </div>
                <button
                  onClick={handleCopyAppsScript}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-[#D81B60] hover:bg-[#C2185B] rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Tersalin!' : 'Salin Seluruh Kode'}</span>
                </button>
              </div>

              <div className="relative">
                <pre className="p-4 bg-slate-950 text-slate-200 rounded-xl text-[11px] font-mono overflow-x-auto max-h-64 scrollbar-thin">
                  {generateAppsScriptCode(localConfig.googleSheetId, localConfig.contactEmail)}
                </pre>
              </div>
            </div>

            {/* Troubleshooting & Solutions Guide */}
            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Panduan Solusi Masalah Deployment (Troubleshooting)
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {/* Issue 1: GitHub CI/CD */}
                <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1.5 text-amber-900">
                  <span className="font-bold block text-xs flex items-center gap-1.5 text-amber-800">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    1. Kenapa GitHub Actions Tidak Update?
                  </span>
                  <ul className="list-disc list-inside space-y-1 text-[11px] text-amber-800 leading-relaxed">
                    <li>
                      <strong>Google Apps Script API belum ON:</strong> Kunjungi <a href="https://script.google.com/home/usersettings" target="_blank" rel="noreferrer" className="underline font-bold">script.google.com/home/usersettings</a> dan nyalakan Google Apps Script API.
                    </li>
                    <li>
                      <strong>GitHub Secrets belum diisi:</strong> Buka Repo GitHub &rarr; Settings &rarr; Secrets &rarr; Actions. Wajib ada <code>SCRIPT_ID</code> dan <code>CLASPRC_JSON_SECRET</code>.
                    </li>
                    <li>
                      <strong>Branch bukan main:</strong> Jika default branch Anda <code>master</code>, workflow terbaru kami kini mendukung <code>main</code> dan <code>master</code>.
                    </li>
                  </ul>
                </div>

                {/* Issue 2: Google Script Console Error */}
                <div className="p-3.5 bg-rose-50/70 border border-rose-200 rounded-xl space-y-1.5 text-rose-950">
                  <span className="font-bold block text-xs flex items-center gap-1.5 text-[#C2185B]">
                    <AlertCircle className="w-4 h-4 text-[#C2185B] shrink-0" />
                    2. Error di Google Script Console?
                  </span>
                  <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-700 leading-relaxed">
                    <li>
                      <strong>Wajib Tekan Simpan (Ctrl+S / Cmd+S):</strong> Setelah paste <code>Code.gs</code>, Anda <em>harus</em> menekan tombol Simpan sebelum klik Deploy. Jika tidak, Google mendeploy file kosong!
                    </li>
                    <li>
                      <strong>Izin Akses (Authorization Required):</strong> Klik menu Run pada fungsi <code>testRun</code>, lalu klik Review Permissions &rarr; pilih Akun &rarr; Advanced &rarr; Go to... (unsafe) &rarr; Allow.
                    </li>
                    <li>
                      <strong>Deploy Web App:</strong> Klik Deploy &rarr; New deployment &rarr; Pilih jenis <em>Web app</em> &rarr; Siapa saja (Anyone) &rarr; Deploy.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DETAIL MODAL */}
      {selectedBookingDetail && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 relative animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-base font-bold text-slate-900 mb-3">
              Rincian Reservasi Kunjungan
            </h3>
            <div className="space-y-3 text-xs text-slate-700">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-500 block">Kode Registrasi:</span>
                  <span className="font-mono font-bold text-[#C2185B]">{selectedBookingDetail.id}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Status:</span>
                  <span className="font-semibold uppercase">{selectedBookingDetail.status}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Nama Pengunjung:</span>
                  <span className="font-semibold text-slate-900">{selectedBookingDetail.visitorName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">WhatsApp:</span>
                  <a
                    href={`https://wa.me/${selectedBookingDetail.whatsapp.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-emerald-700 hover:underline"
                  >
                    {selectedBookingDetail.whatsapp}
                  </a>
                </div>
                <div>
                  <span className="text-slate-500 block">Tanggal Kunjungan:</span>
                  <span className="font-semibold">{selectedBookingDetail.visitDate}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Jam Sesi:</span>
                  <span className="font-semibold font-mono">{selectedBookingDetail.timeSlotStart} - {selectedBookingDetail.timeSlotEnd} WIB</span>
                </div>
              </div>

              {selectedBookingDetail.donationNotes && (
                <div>
                  <span className="text-slate-500 block mb-1">Catatan Donasi / Kunjungan:</span>
                  <p className="p-3 bg-slate-50 rounded-xl border border-slate-200 italic">
                    "{selectedBookingDetail.donationNotes}"
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setSelectedBookingDetail(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DECLINE ACTION MODAL */}
      {declineTarget && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 relative animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Tolak Reservasi Kunjungan
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Masukkan alasan penolakan. Keterangan ini akan dikirimkan ke email pengunjung ({declineTarget.visitorName}).
            </p>

            <textarea
              rows={3}
              value={declineReason}
              onChange={e => setDeclineReason(e.target.value)}
              placeholder="Contoh: Pada tanggal tersebut sedang berlangsung pemeriksaan medis balita..."
              className="w-full p-3 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 mb-4"
            />

            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setDeclineTarget(null);
                  setDeclineReason('');
                }}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  onUpdateBookingStatus(declineTarget.id, 'declined', declineReason);
                  setDeclineTarget(null);
                  setDeclineReason('');
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
              >
                Konfirmasi Tolak
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
