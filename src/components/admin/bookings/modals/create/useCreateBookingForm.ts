import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { Booking, BookingPurpose, NewBookingInput, SubmitBookingResult, SystemConfig, TimeSlotOption } from '@/src/types/booking';
import { findSpecialEventDay, generateTimeSlots, getDefaultVisitPurposeId, normalizeVisitPurposes } from '@/src/data/mockDatabase';
import { addDays, todayString } from '@/src/utils/date';

export const CREATE_BOOKING_STEPS = [
  { id: 'contact', labelKey: 'admin.bookings.stepContact' },
  { id: 'details', labelKey: 'admin.bookings.stepDetails' },
  { id: 'slot', labelKey: 'admin.bookings.stepSlot' }
] as const;

export const CREATE_BOOKING_INPUT_CLASS =
  'h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15';

interface UseCreateBookingFormArgs {
  config: SystemConfig;
  bookings: Booking[];
  onCreate: (data: NewBookingInput) => Promise<SubmitBookingResult>;
  onSuccess: () => void;
}

/**
 * State, slot derivation, validation and submission for the admin's manual
 * "Tambah Reservasi" modal.
 */
export function useCreateBookingForm({ config, bookings, onCreate, onSuccess }: UseCreateBookingFormArgs) {
  const formScrollRef = useRef<HTMLFormElement | null>(null);

  const purposeOptions = useMemo(() => normalizeVisitPurposes(config.visitPurposes), [config.visitPurposes]);

  const [step, setStep] = useState(0);
  const [visitorName, setVisitorName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [organization, setOrganization] = useState('');
  const [purpose, setPurpose] = useState<BookingPurpose>(() => getDefaultVisitPurposeId(config.visitPurposes));
  const [visitorCount, setVisitorCount] = useState(() => String(Math.max(1, Number(config.maxVisitorsPerSlot) || 1)));
  const [donationNotes, setDonationNotes] = useState('');
  const [visitDate, setVisitDate] = useState<string>(() => addDays(todayString(), 1));
  const [selectedSlot, setSelectedSlot] = useState<TimeSlotOption | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const visitorCountNum = Number.parseInt(visitorCount, 10);
  const isLastStep = step === CREATE_BOOKING_STEPS.length - 1;

  const selectedEventDay = useMemo(() => {
    const eventDay = findSpecialEventDay(visitDate, config.specialEventDays);
    return eventDay && eventDay.isPublished !== false ? eventDay : null;
  }, [visitDate, config.specialEventDays]);
  const isFullDayEvent = !!selectedEventDay && selectedEventDay.coverage !== 'time_window';
  const isPurposeLocked = isFullDayEvent;

  const selectedPurpose = useMemo(() => {
    const inOptions = purposeOptions.find((opt) => opt.id === purpose);
    if (inOptions) return inOptions;
    if (selectedEventDay) {
      const all = normalizeVisitPurposes(config.visitPurposes);
      const eventPurpose = all.find((p) => p.id === selectedEventDay.purposeId);
      if (eventPurpose) return eventPurpose;
    }
    return purposeOptions[0];
  }, [purposeOptions, purpose, selectedEventDay, config.visitPurposes]);

  const eventPurposeSelected = !!selectedEventDay && purpose === selectedEventDay.purposeId;
  const slotMax = Math.max(
    1,
    Number((eventPurposeSelected ? selectedEventDay?.maxVisitorsPerSlot : undefined) ?? config.maxVisitorsPerSlot) || 1
  );
  const purposeMinVisitors = Math.max(1, Number(selectedPurpose?.minVisitors) || 1);
  const purposeMaxVisitors = Number.isFinite(Number(selectedPurpose?.maxVisitors)) && Number(selectedPurpose?.maxVisitors) > 0
    ? Math.floor(Number(selectedPurpose?.maxVisitors))
    : slotMax;
  const effectiveVisitorMax = Math.min(slotMax, Math.max(1, purposeMaxVisitors));
  const effectiveVisitorMin = Math.min(effectiveVisitorMax, purposeMinVisitors);
  const organizationRequiredByPurpose = selectedPurpose?.requiresOrganization === true;
  const donationNotesRequiredByPurpose = selectedPurpose?.requiresDonationNotes === true;

  const slots = useMemo(
    () => (visitDate ? generateTimeSlots(visitDate, config, bookings, new Date(), { actor: 'admin', purpose }) : []),
    [visitDate, config, bookings, purpose]
  );

  useEffect(() => {
    setSelectedSlot(null);
  }, [visitDate, purpose, selectedEventDay?.id]);

  useEffect(() => {
    if (isFullDayEvent && selectedEventDay) {
      if (purpose !== selectedEventDay.purposeId) {
        setPurpose(selectedEventDay.purposeId);
      }
      return;
    }
    if (!purposeOptions.some((p) => p.id === purpose)) {
      setPurpose(purposeOptions[0]?.id || 'silaturahmi');
    }
  }, [purpose, purposeOptions, selectedEventDay, isFullDayEvent]);

  useEffect(() => {
    setVisitorCount((prev) => {
      const n = Number.parseInt(prev, 10);
      const base = Number.isFinite(n) ? n : effectiveVisitorMin;
      const next = Math.min(effectiveVisitorMax, Math.max(effectiveVisitorMin, base));
      return String(next);
    });
  }, [effectiveVisitorMin, effectiveVisitorMax]);

  useEffect(() => {
    const el = formScrollRef.current;
    if (!el) return;
    el.scrollTo({ top: 0, behavior: 'auto' });
  }, [step]);

  const validateStep = (s: number) => {
    const errs: Record<string, string> = {};

    if (s === 0) {
      if (!visitorName.trim() || visitorName.trim().length < 2) {
        errs.visitorName = 'Nama pengunjung wajib diisi (min. 2 karakter).';
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!email.trim() || !emailRegex.test(email.trim())) {
        errs.email = 'Email tidak valid.';
      }
      const phoneClean = whatsapp.replace(/\D/g, '');
      if (!phoneClean || phoneClean.length < 9 || phoneClean.length > 15) {
        errs.whatsapp = 'Nomor WhatsApp tidak valid.';
      }
      if (organizationRequiredByPurpose && !organization.trim()) {
        errs.organization = 'Nama organisasi/komunitas wajib diisi untuk tujuan ini.';
      }
    }

    if (s === 1) {
      if (!visitDate) {
        errs.visitDate = 'Tanggal kunjungan wajib dipilih.';
      }
      if (!Number.isFinite(visitorCountNum) || visitorCountNum < 1) {
        errs.visitorCount = 'Jumlah pengunjung minimal 1 orang.';
      } else if (visitorCountNum < effectiveVisitorMin) {
        errs.visitorCount = `Jumlah pengunjung minimal ${effectiveVisitorMin} orang untuk tujuan ini.`;
      } else if (visitorCountNum > effectiveVisitorMax) {
        errs.visitorCount = effectiveVisitorMin === effectiveVisitorMax
          ? `Jumlah pengunjung untuk tujuan ini harus ${effectiveVisitorMax} orang.`
          : `Jumlah pengunjung untuk tujuan ini harus ${effectiveVisitorMin}-${effectiveVisitorMax} orang.`;
      }
      if (donationNotesRequiredByPurpose && !donationNotes.trim()) {
        errs.donationNotes = 'Catatan/donasi wajib diisi untuk tujuan ini.';
      }
    }

    if (s === 2) {
      if (!visitDate) {
        errs.visitDate = 'Tanggal kunjungan wajib dipilih.';
      }
      if (!selectedSlot) {
        errs.selectedSlot = 'Pilih slot waktu yang tersedia.';
      }
      if (!Number.isFinite(visitorCountNum) || visitorCountNum < 1) {
        errs.visitorCount = 'Jumlah pengunjung minimal 1 orang.';
      } else if (visitorCountNum < effectiveVisitorMin || visitorCountNum > effectiveVisitorMax) {
        errs.visitorCount = `Jumlah pengunjung untuk tujuan ini harus ${effectiveVisitorMin}-${effectiveVisitorMax} orang.`;
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!isLastStep) {
      if (validateStep(step)) {
        setStep(step + 1);
      }
      return;
    }

    if (!validateStep(2) || !selectedSlot) return;

    setIsSubmitting(true);
    try {
      const result = await onCreate({
        visitorName: visitorName.trim(),
        email: email.trim(),
        whatsapp: whatsapp.trim(),
        organization: organization.trim() || undefined,
        visitDate,
        timeSlotStart: selectedSlot.start,
        timeSlotEnd: selectedSlot.end,
        visitorCount: visitorCountNum,
        purpose,
        donationNotes: donationNotes.trim()
      });

      if (result.ok) {
        onSuccess();
      } else {
        setSubmitError(result.error || 'Gagal membuat reservasi. Silakan coba lagi.');
      }
    } catch {
      setSubmitError('Gagal membuat reservasi. Periksa koneksi lalu coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = useCallback(() => {
    setSubmitError('');
    setStep((prev) => Math.max(0, prev - 1));
  }, []);

  const purposeLabel = selectedPurpose?.label || purposeOptions.find((opt) => opt.id === purpose)?.label || purpose;

  return {
    formScrollRef,
    step,
    purposeOptions,
    purposeLabel,
    selectedPurpose,
    selectedEventDay,
    isPurposeLocked,
    effectiveVisitorMin,
    effectiveVisitorMax,
    organizationRequiredByPurpose,
    donationNotesRequiredByPurpose,
    visitorName,
    setVisitorName,
    email,
    setEmail,
    whatsapp,
    setWhatsapp,
    organization,
    setOrganization,
    purpose,
    setPurpose,
    visitorCount,
    setVisitorCount,
    visitorCountNum,
    donationNotes,
    setDonationNotes,
    visitDate,
    setVisitDate,
    selectedSlot,
    setSelectedSlot,
    slots,
    errors,
    submitError,
    isSubmitting,
    isLastStep,
    handleSubmit,
    handleBack
  };
}

export type CreateBookingForm = ReturnType<typeof useCreateBookingForm>;
