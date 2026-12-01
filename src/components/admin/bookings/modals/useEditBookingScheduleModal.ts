import { useEffect, useMemo, useState } from 'react';
import type { Booking, SystemConfig, TimeSlotOption } from '@/src/types/booking';
import { generateTimeSlots } from '@/src/data/mockDatabase';

interface Args {
  booking: Booking;
  config: SystemConfig;
  bookings: Booking[];
  onSave: (visitDate: string, timeSlotStart: string) => Promise<{ ok: boolean; error?: string }>;
  onDismiss: () => void;
}

export function useEditBookingScheduleModal({ booking, config, bookings, onSave, onDismiss }: Args) {
  const [visitDate, setVisitDate] = useState<string>(booking.visitDate);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlotOption | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const bookingsExcludingTarget = useMemo(() => bookings.filter(b => b.id !== booking.id), [bookings, booking.id]);
  const slots = useMemo(
    () => (visitDate ? generateTimeSlots(visitDate, config, bookingsExcludingTarget, new Date(), { actor: 'admin', purpose: booking.purpose }) : []),
    [visitDate, config, bookingsExcludingTarget, booking.purpose]
  );

  useEffect(() => {
    const matching = slots.find(s => s.start === booking.timeSlotStart && s.end === booking.timeSlotEnd);
    setSelectedSlot(matching ?? null);
  }, [slots, booking.timeSlotStart, booking.timeSlotEnd]);

  const isUnchanged = visitDate === booking.visitDate && selectedSlot?.start === booking.timeSlotStart && selectedSlot?.end === booking.timeSlotEnd;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const errs: Record<string, string> = {};
    if (!visitDate) errs.visitDate = 'Tanggal kunjungan wajib dipilih.';
    if (!selectedSlot) errs.selectedSlot = 'Pilih slot waktu yang tersedia.';
    if (visitDate && selectedSlot && isUnchanged) errs.selectedSlot = 'Jadwal belum berubah. Pilih tanggal atau jam yang berbeda.';
    setErrors(errs);
    if (Object.keys(errs).length > 0 || !selectedSlot) return;

    setIsSubmitting(true);
    try {
      const result = await onSave(visitDate, selectedSlot.start);
      if (result.ok) onDismiss();
      else setSubmitError(result.error || 'Gagal memperbarui jadwal. Silakan coba lagi.');
    } catch {
      setSubmitError('Gagal memperbarui jadwal. Periksa koneksi lalu coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return { visitDate, setVisitDate, selectedSlot, setSelectedSlot, errors, submitError, isSubmitting, slots, isUnchanged, handleSubmit };
}
