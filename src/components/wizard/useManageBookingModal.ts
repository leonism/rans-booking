import { useCallback, useMemo, useState } from 'react';
import type { Booking, SystemConfig, TimeSlotOption } from '@/src/types/booking';
import { generateTimeSlots } from '@/src/data/mockDatabase';
import type { PublicBookingPermissions, PublicManagedBooking } from '@/src/hooks/rans/usePublicBookingActions';

type LookupStatus = 'idle' | 'loading' | 'slow' | 'not_found' | 'error' | 'offline' | 'success';

interface Args {
  config: SystemConfig;
  existingBookings: Booking[];
  onLookup: (bookingId: string, confirmationCode: string) => Promise<{ ok: boolean; booking?: PublicManagedBooking; permissions?: PublicBookingPermissions; error?: string }>;
  onCancel: (bookingId: string, confirmationCode: string, reason?: string) => Promise<{ ok: boolean; booking?: PublicManagedBooking; error?: string; message?: string }>;
  onReschedule: (bookingId: string, confirmationCode: string, visitDate: string, timeSlotStart: string) => Promise<{ ok: boolean; booking?: PublicManagedBooking; error?: string; message?: string }>;
  t: (key: string) => string;
}

export function useManageBookingModal({ config, existingBookings, onLookup, onCancel, onReschedule, t }: Args) {
  const [bookingId, setBookingId] = useState('');
  const [confirmationCode, setConfirmationCode] = useState('');
  const [lookupBusy, setLookupBusy] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [managedBooking, setManagedBooking] = useState<PublicManagedBooking | null>(null);
  const [permissions, setPermissions] = useState<PublicBookingPermissions | null>(null);
  const [rescheduleMode, setRescheduleMode] = useState(false);
  const [visitDate, setVisitDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<TimeSlotOption | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [lookupStatus, setLookupStatus] = useState<LookupStatus>('idle');
  const requireCancelReason = config.approvalWorkflow?.requireCancelReason === true;

  const bookingsExcludingTarget = useMemo(
    () => managedBooking ? existingBookings.filter(b => b.id !== managedBooking.id) : existingBookings,
    [existingBookings, managedBooking]
  );
  const slots = useMemo(() => {
    if (!rescheduleMode || !visitDate) return [];
    return generateTimeSlots(visitDate, config, bookingsExcludingTarget, new Date(), { actor: 'public', purpose: managedBooking?.purpose });
  }, [rescheduleMode, visitDate, config, bookingsExcludingTarget, managedBooking?.purpose]);

  const handleLookup = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setMessage('');
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setManagedBooking(null); setPermissions(null);
      setLookupStatus('offline');
      setError(t('wizard.lookupOffline') || 'Tidak ada koneksi internet. Periksa koneksi lalu coba lagi.');
      return;
    }
    setLookupBusy(true);
    setLookupStatus('loading');
    const slow = window.setTimeout(() => setLookupStatus((s) => (s === 'loading' ? 'slow' : s)), 2500);
    try {
      const result = await onLookup(bookingId.trim(), confirmationCode.trim());
      if (!result.ok || !result.booking) {
        setManagedBooking(null); setPermissions(null);
        const msg = result.error || t('wizard.lookupNotFound');
        setError(msg);
        // Heuristic: not-found message/code => no_results; network-ish => error.
        const lower = msg.toLowerCase();
        const networkish = /network|offline|gagal terhubung|timeout|timed out|fetch/.test(lower);
        setLookupStatus(networkish ? 'error' : 'not_found');
        return;
      }
      setManagedBooking(result.booking);
      setPermissions(result.permissions || null);
      setVisitDate(result.booking.visitDate || '');
      setSelectedSlot(null); setRescheduleMode(false); setCancelReason('');
      setLookupStatus('success');
    } catch (err) {
      setManagedBooking(null); setPermissions(null);
      const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
      setLookupStatus(offline ? 'offline' : 'error');
      setError(offline ? (t('wizard.lookupOffline') || 'Tidak ada koneksi internet. Periksa koneksi lalu coba lagi.') : (err instanceof Error ? err.message : t('wizard.lookupNotFound')));
    } finally {
      window.clearTimeout(slow);
      setLookupBusy(false);
    }
  }, [bookingId, confirmationCode, onLookup, t]);

  const handleCancel = useCallback(async () => {
    if (!managedBooking) return;
    const reason = cancelReason.trim();
    if (requireCancelReason && !reason) { setError(t('wizard.cancelReasonRequired')); return; }
    setError(''); setMessage(''); setActionBusy(true);
    try {
      const result = await onCancel(managedBooking.id, confirmationCode.trim(), reason);
      if (!result.ok) { setError(result.error || t('wizard.cancelBookingFailed')); return; }
      if (result.booking) setManagedBooking(result.booking);
      setPermissions(prev => prev ? { ...prev, canCancel: false, canReschedule: false } : prev);
      setMessage(result.message || t('wizard.cancelBookingSuccess'));
      setCancelReason('');
    } finally { setActionBusy(false); }
  }, [managedBooking, cancelReason, requireCancelReason, confirmationCode, onCancel, t]);

  const handleReschedule = useCallback(async () => {
    if (!managedBooking || !selectedSlot) { setError(t('wizard.rescheduleSelectSlot')); return; }
    setError(''); setMessage(''); setActionBusy(true);
    try {
      const result = await onReschedule(managedBooking.id, confirmationCode.trim(), visitDate, selectedSlot.start);
      if (!result.ok) { setError(result.error || t('wizard.rescheduleFailed')); return; }
      if (result.booking) setManagedBooking(result.booking);
      setRescheduleMode(false); setSelectedSlot(null);
      setMessage(result.message || t('wizard.rescheduleSuccess'));
    } finally { setActionBusy(false); }
  }, [managedBooking, selectedSlot, confirmationCode, visitDate, onReschedule, t]);

  return {
    bookingId, setBookingId, confirmationCode, setConfirmationCode,
    lookupBusy, actionBusy, error, setError, message, setMessage,
    managedBooking, permissions, rescheduleMode, setRescheduleMode,
    visitDate, setVisitDate, selectedSlot, setSelectedSlot,
    cancelReason, setCancelReason, requireCancelReason, slots,
    lookupStatus,
    handleLookup, handleCancel, handleReschedule
  };
}
