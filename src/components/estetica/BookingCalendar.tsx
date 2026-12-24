import { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  MessageCircle,
  Trash2,
} from 'lucide-react';
import {
  type BeautyAppointment,
  ESTETICA_SPECIALISTS,
  ESTETICA_TIME_SLOTS,
  ESTETICA_TREATMENTS,
  formatDateIT,
  formatEUR,
  getNextOpenDateISO,
  toISODate,
} from '../../data/demoData';

interface BookingCalendarProps {
  selectedTreatmentId: string;
  onChangeTreatmentId: (id: string) => void;
  appointments: BeautyAppointment[];
  onCreateAppointment: (apt: BeautyAppointment) => void;
  onCancelAppointment: (id: string) => void;
}

const WEEKDAYS_IT = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];

function buildWhatsAppMessage(params: {
  clientName: string;
  treatmentName: string;
  specialistName: string;
  dateISO: string;
  time: string;
  code: string;
  remind24h: boolean;
  remind2h: boolean;
  tone: 'cordiale' | 'essenziale';
}): string {
  const name = params.clientName.trim() || 'Cliente';
  const dateLabel = formatDateIT(params.dateISO);
  const reminders: string[] = [];
  if (params.remind24h) reminders.push('24 ore prima');
  if (params.remind2h) reminders.push('2 ore prima');
  const reminderLine =
    reminders.length > 0
      ? `\nReminder automatici attivi: ${reminders.join(' e ')}.`
      : '\nNessun reminder automatico selezionato.';

  if (params.tone === 'essenziale') {
    return `Conferma Atelier Luce — Codice ${params.code}\n${params.treatmentName} con ${params.specialistName}\nData: ${dateLabel}, ore ${params.time}\nIndirizzo: Via Brera 28, Milano${reminderLine}\nRispondi CONFERMA o MODIFICA.`;
  }

  return `Ciao ${name}, ti confermiamo il tuo appuntamento da Atelier Luce!\n\nTrattamento: ${params.treatmentName}\nOperatrice: ${params.specialistName}\nQuando: ${dateLabel} alle ${params.time}\nDove: Via Brera 28, Milano\nCodice prenotazione: ${params.code}${reminderLine}\n\nRispondi con "OK" per confermare oppure scrivici se desideri spostare l’orario. Ti aspettiamo!`;
}

export function BookingCalendar({
  selectedTreatmentId,
  onChangeTreatmentId,
  appointments,
  onCreateAppointment,
  onCancelAppointment,
}: BookingCalendarProps) {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const initialDateISO = useMemo(() => getNextOpenDateISO(1), []); // Skip Monday (1)
  const [selectedDateISO, setSelectedDateISO] = useState(initialDateISO);
  const [viewMonth, setViewMonth] = useState(() => {
    const [y, m] = initialDateISO.split('-').map(Number);
    return new Date(y, m - 1, 1);
  });

  const [specialistId, setSpecialistId] = useState(ESTETICA_SPECIALISTS[0].id);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('+39 ');
  const [clientEmail, setClientEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [remind24h, setRemind24h] = useState(true);
  const [remind2h, setRemind2h] = useState(true);
  const [reminderTone, setReminderTone] = useState<'cordiale' | 'essenziale'>('cordiale');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedApt, setConfirmedApt] = useState<BeautyAppointment | null>(null);
  const [copied, setCopied] = useState(false);

  const selectedTreatment =
    ESTETICA_TREATMENTS.find((t) => t.id === selectedTreatmentId) || ESTETICA_TREATMENTS[0];
  const selectedSpecialist =
    ESTETICA_SPECIALISTS.find((s) => s.id === specialistId) || ESTETICA_SPECIALISTS[0];

  // Calendar grid (Monday-first)
  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const offset = (firstDay.getDay() + 6) % 7; // Mon=0..Sun=6
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<{ date: Date | null; iso: string | null; isClosed: boolean; isPast: boolean }> =
      [];

    for (let i = 0; i < offset; i++) {
      cells.push({ date: null, iso: null, isClosed: false, isPast: false });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      date.setHours(0, 0, 0, 0);
      const iso = toISODate(date);
      const isClosed = date.getDay() === 1; // Closed on Monday
      const isPast = date < today;
      cells.push({ date, iso, isClosed, isPast });
    }
    return cells;
  }, [viewMonth, today]);

  const bookedCountByDate = useMemo(() => {
    const map: Record<string, number> = {};
    for (const apt of appointments) {
      map[apt.dateISO] = (map[apt.dateISO] || 0) + 1;
    }
    return map;
  }, [appointments]);

  const occupiedSlots = useMemo(() => {
    return new Set(
      appointments
        .filter((a) => a.dateISO === selectedDateISO && a.specialistName === selectedSpecialist.name)
        .map((a) => a.time)
    );
  }, [appointments, selectedDateISO, selectedSpecialist.name]);

  const effectiveTime =
    selectedTime && !occupiedSlots.has(selectedTime)
      ? selectedTime
      : ESTETICA_TIME_SLOTS.find((slot) => !occupiedSlots.has(slot)) || '';

  const monthTitle = viewMonth.toLocaleDateString('it-IT', {
    month: 'long',
    year: 'numeric',
  });

  const canGoPrevMonth =
    viewMonth.getFullYear() > today.getFullYear() ||
    (viewMonth.getFullYear() === today.getFullYear() && viewMonth.getMonth() > today.getMonth());

  const shiftMonth = (delta: number) => {
    setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  const previewCode = confirmedApt?.code || 'AL-4821';
  const liveWhatsAppMessage = buildWhatsAppMessage({
    clientName: confirmedApt ? confirmedApt.clientName : clientName,
    treatmentName: confirmedApt ? confirmedApt.treatmentName : selectedTreatment.name,
    specialistName: confirmedApt ? confirmedApt.specialistName : selectedSpecialist.name,
    dateISO: confirmedApt ? confirmedApt.dateISO : selectedDateISO,
    time: confirmedApt ? confirmedApt.time : effectiveTime || '10:30',
    code: previewCode,
    remind24h: confirmedApt ? confirmedApt.remind24h : remind24h,
    remind2h: confirmedApt ? confirmedApt.remind2h : remind2h,
    tone: confirmedApt ? confirmedApt.reminderTone : reminderTone,
  });

  const cleanPhone = (confirmedApt?.clientPhone || clientPhone).replace(/[^\d]/g, '');
  const waHref = `https://wa.me/${cleanPhone.length >= 9 ? cleanPhone : '390212345678'}?text=${encodeURIComponent(liveWhatsAppMessage)}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!effectiveTime) {
      setErrorMsg('Seleziona un orario disponibile per procedere.');
      return;
    }
    if (clientName.trim().length < 2) {
      setErrorMsg('Inserisci nome e cognome per la prenotazione.');
      return;
    }
    const digits = clientPhone.replace(/\D/g, '');
    if (digits.length < 9) {
      setErrorMsg('Inserisci un numero WhatsApp valido (almeno 9 cifre).');
      return;
    }
    if (clientEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail.trim())) {
      setErrorMsg('Controlla l’indirizzo email inserito.');
      return;
    }

    const code = `AL-${Math.floor(1000 + Math.random() * 9000)}`;
    const nextApt: BeautyAppointment = {
      id: `apt-${Date.now()}`,
      code,
      treatmentId: selectedTreatment.id,
      treatmentName: selectedTreatment.name,
      specialistName: selectedSpecialist.name,
      dateISO: selectedDateISO,
      time: effectiveTime,
      durationMin: selectedTreatment.durationMin,
      price: selectedTreatment.price,
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
      clientEmail: clientEmail.trim(),
      notes: notes.trim(),
      remind24h,
      remind2h,
      reminderTone,
      createdAt: new Date().toISOString(),
    };

    onCreateAppointment(nextApt);
    setConfirmedApt(nextApt);
    setSelectedTime('');
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(liveWhatsAppMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleNewBooking = () => {
    setConfirmedApt(null);
    setClientName('');
    setNotes('');
    setErrorMsg(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      {/* LEFT: Interactive Calendar & Form */}
      <div className="lg:col-span-7 rounded-2xl border border-[#DFDAD1] bg-white p-5 sm:p-8">
        {confirmedApt ? (
          <div className="space-y-6">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#4A5D4F] text-white">
                <Check className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#4A5D4F] tabular-nums">
                  Prenotazione confermata · Codice {confirmedApt.code}
                </p>
                <h3 className="font-estetica-display text-3xl font-semibold text-[#1F1D1A] mt-0.5">
                  Ti aspettiamo, {confirmedApt.clientName}
                </h3>
              </div>
            </div>

            <div className="border-y border-[#ECE8E1] py-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="block text-xs text-[#6B665E]">Trattamento</span>
                <span className="font-medium text-[#1F1D1A]">{confirmedApt.treatmentName}</span>
              </div>
              <div>
                <span className="block text-xs text-[#6B665E]">Operatrice</span>
                <span className="font-medium text-[#1F1D1A]">{confirmedApt.specialistName}</span>
              </div>
              <div>
                <span className="block text-xs text-[#6B665E]">Data e ora</span>
                <span className="font-medium text-[#1F1D1A] capitalize">
                  {formatDateIT(confirmedApt.dateISO)} · {confirmedApt.time}
                </span>
              </div>
              <div>
                <span className="block text-xs text-[#6B665E]">Prezzo e durata</span>
                <span className="font-medium text-[#1F1D1A] tabular-nums">
                  {formatEUR(confirmedApt.price)} · {confirmedApt.durationMin} min
                </span>
              </div>
            </div>

            <p className="text-sm text-[#5B564F] leading-relaxed">
              Lo slot selezionato è ora bloccato nel calendario in tempo reale. Puoi inviare subito la conferma su WhatsApp oppure copiare il messaggio del reminder.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#256D49] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1E593B] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Invia conferma su WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={handleCopyMessage}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#D4CFC5] px-4 py-2.5 text-sm font-medium text-[#1F1D1A] hover:bg-[#F3F0EA] transition-colors cursor-pointer whitespace-nowrap"
              >
                {copied ? <Check className="w-4 h-4 text-[#256D49]" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Messaggio copiato' : 'Copia testo'}</span>
              </button>
              <button
                type="button"
                onClick={handleNewBooking}
                className="inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium text-[#5B564F] hover:text-[#1F1D1A] transition-colors cursor-pointer whitespace-nowrap"
              >
                Nuova prenotazione
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            {/* Step 1: Service & Specialist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="est-service" className="block text-xs font-medium text-[#5B564F] mb-1.5">
                  Trattamento
                </label>
                <select
                  id="est-service"
                  value={selectedTreatment.id}
                  onChange={(e) => onChangeTreatmentId(e.target.value)}
                  className="w-full rounded-lg border border-[#D8D2C8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1F1D1A] focus:border-[#4A5D4F] focus:outline-none focus:ring-2 focus:ring-[#4A5D4F]/20"
                >
                  {ESTETICA_TREATMENTS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.durationMin} min · {formatEUR(t.price)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="est-specialist" className="block text-xs font-medium text-[#5B564F] mb-1.5">
                  Specialista
                </label>
                <select
                  id="est-specialist"
                  value={specialistId}
                  onChange={(e) => {
                    setSpecialistId(e.target.value);
                    setSelectedTime('');
                  }}
                  className="w-full rounded-lg border border-[#D8D2C8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1F1D1A] focus:border-[#4A5D4F] focus:outline-none focus:ring-2 focus:ring-[#4A5D4F]/20"
                >
                  {ESTETICA_SPECIALISTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} — {s.role}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Step 2: Monthly Interactive Calendar */}
            <div className="border-t border-[#ECE8E1] pt-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#4A5D4F]" />
                  <h3 className="text-sm font-semibold text-[#1F1D1A] capitalize">{monthTitle}</h3>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => shiftMonth(-1)}
                    disabled={!canGoPrevMonth}
                    aria-label="Mese precedente"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDD7CD] text-[#1F1D1A] hover:bg-[#F3F0EA] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => shiftMonth(1)}
                    aria-label="Mese successivo"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDD7CD] text-[#1F1D1A] hover:bg-[#F3F0EA] cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center mb-1">
                {WEEKDAYS_IT.map((wd) => (
                  <span key={wd} className="text-[11px] font-medium text-[#7A746C] py-1">
                    {wd}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((cell, i) => {
                  if (!cell.date || !cell.iso) {
                    return <div key={`empty-${i}`} className="h-10 sm:h-11" />;
                  }
                  const isSelected = cell.iso === selectedDateISO;
                  const disabled = cell.isPast || cell.isClosed;
                  const dayBookings = bookedCountByDate[cell.iso] || 0;

                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        setSelectedDateISO(cell.iso!);
                        setSelectedTime('');
                      }}
                      className={`relative flex h-10 sm:h-11 flex-col items-center justify-center rounded-lg text-sm tabular-nums transition-colors ${
                        isSelected
                          ? 'bg-[#4A5D4F] text-white font-semibold cursor-pointer'
                          : disabled
                          ? 'text-[#C4BEB4] cursor-not-allowed line-through decoration-[#D9D4CB]'
                          : 'text-[#1F1D1A] hover:bg-[#EFECE6] cursor-pointer'
                      }`}
                      title={cell.isClosed ? 'Chiuso il lunedì' : undefined}
                    >
                      <span>{cell.date.getDate()}</span>
                      {dayBookings > 0 && !disabled && (
                        <span
                          className={`mt-0.5 text-[10px] leading-none font-medium ${
                            isSelected ? 'text-white/80' : 'text-[#4A5D4F]'
                          }`}
                        >
                          {dayBookings}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 text-xs text-[#6B665E]">
                Chiuso il lunedì. I numerini indicano gli appuntamenti già presenti in agenda.
              </p>
            </div>

            {/* Step 3: Time Slots */}
            <div className="border-t border-[#ECE8E1] pt-5">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-[#4A5D4F]" />
                <span className="text-sm font-semibold text-[#1F1D1A]">
                  Orari disponibili · <span className="font-normal capitalize text-[#5B564F]">{formatDateIT(selectedDateISO)}</span>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {ESTETICA_TIME_SLOTS.map((slot) => {
                  const occupied = occupiedSlots.has(slot);
                  const active = !occupied && effectiveTime === slot;

                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={occupied}
                      onClick={() => setSelectedTime(slot)}
                      className={`rounded-lg border px-3 py-2 text-sm font-medium tabular-nums transition-colors ${
                        active
                          ? 'border-[#4A5D4F] bg-[#4A5D4F] text-white cursor-pointer'
                          : occupied
                          ? 'border-[#EAE6DE] bg-[#F5F3EF] text-[#ADA79E] cursor-not-allowed'
                          : 'border-[#D8D2C8] bg-white text-[#1F1D1A] hover:border-[#4A5D4F] cursor-pointer'
                      }`}
                    >
                      {occupied ? `${slot} Occ.` : slot}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 4: Client Details */}
            <div className="border-t border-[#ECE8E1] pt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="est-name" className="block text-xs font-medium text-[#5B564F] mb-1.5">
                    Nome e cognome *
                  </label>
                  <input
                    id="est-name"
                    type="text"
                    required
                    placeholder="es. Chiara Ferri"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full rounded-lg border border-[#D8D2C8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1F1D1A] placeholder:text-[#9C968D] focus:border-[#4A5D4F] focus:outline-none focus:ring-2 focus:ring-[#4A5D4F]/20"
                  />
                </div>
                <div>
                  <label htmlFor="est-phone" className="block text-xs font-medium text-[#5B564F] mb-1.5">
                    Numero WhatsApp *
                  </label>
                  <input
                    id="est-phone"
                    type="tel"
                    required
                    placeholder="+39 333 1234567"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    className="w-full rounded-lg border border-[#D8D2C8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1F1D1A] tabular-nums placeholder:text-[#9C968D] focus:border-[#4A5D4F] focus:outline-none focus:ring-2 focus:ring-[#4A5D4F]/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="est-email" className="block text-xs font-medium text-[#5B564F] mb-1.5">
                    Email (facoltativa)
                  </label>
                  <input
                    id="est-email"
                    type="email"
                    placeholder="nome@email.it"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    className="w-full rounded-lg border border-[#D8D2C8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1F1D1A] placeholder:text-[#9C968D] focus:border-[#4A5D4F] focus:outline-none focus:ring-2 focus:ring-[#4A5D4F]/20"
                  />
                </div>
                <div>
                  <label htmlFor="est-notes" className="block text-xs font-medium text-[#5B564F] mb-1.5">
                    Note per la cabina
                  </label>
                  <input
                    id="est-notes"
                    type="text"
                    placeholder="es. Pelle sensibile, preferenza oli"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-lg border border-[#D8D2C8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1F1D1A] placeholder:text-[#9C968D] focus:border-[#4A5D4F] focus:outline-none focus:ring-2 focus:ring-[#4A5D4F]/20"
                  />
                </div>
              </div>
            </div>

            {errorMsg && (
              <p role="alert" className="rounded-lg border border-[#D9B6B0] bg-[#FDF4F2] px-3.5 py-2.5 text-sm text-[#8F3527]">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F1D1A] px-6 py-3 text-sm font-medium text-white hover:bg-[#35322D] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Conferma appuntamento · {formatEUR(selectedTreatment.price)}</span>
            </button>
          </form>
        )}
      </div>

      {/* RIGHT: Automated WhatsApp Reminder Preview */}
      <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
        <div className="rounded-2xl border border-[#DFDAD1] bg-[#EFECE6] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-[#1F1D1A]">Reminder WhatsApp automatico</h3>
              <p className="text-xs text-[#5B564F]">Anteprima live inviata al cliente prima della seduta</p>
            </div>
            <MessageCircle className="w-5 h-5 text-[#256D49] shrink-0" />
          </div>

          {/* Toggle controls */}
          <div className="space-y-2.5 mb-5 text-sm">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-[#2E2B26]">Invia promemoria 24 ore prima</span>
              <input
                type="checkbox"
                checked={remind24h}
                onChange={(e) => setRemind24h(e.target.checked)}
                className="h-4 w-4 accent-[#256D49] rounded cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-[#2E2B26]">Invia conferma rapida 2 ore prima</span>
              <input
                type="checkbox"
                checked={remind2h}
                onChange={(e) => setRemind2h(e.target.checked)}
                className="h-4 w-4 accent-[#256D49] rounded cursor-pointer"
              />
            </label>
            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-[#5B564F] text-xs">Tono del messaggio</span>
              <div className="flex items-center gap-1 rounded-md bg-[#E3DED5] p-0.5">
                <button
                  type="button"
                  onClick={() => setReminderTone('cordiale')}
                  className={`px-2.5 py-1 text-xs font-medium rounded cursor-pointer transition-colors ${
                    reminderTone === 'cordiale' ? 'bg-white text-[#1F1D1A]' : 'text-[#5B564F]'
                  }`}
                >
                  Cordiale
                </button>
                <button
                  type="button"
                  onClick={() => setReminderTone('essenziale')}
                  className={`px-2.5 py-1 text-xs font-medium rounded cursor-pointer transition-colors ${
                    reminderTone === 'essenziale' ? 'bg-white text-[#1F1D1A]' : 'text-[#5B564F]'
                  }`}
                >
                  Essenziale
                </button>
              </div>
            </div>
          </div>

          {/* Authentic WhatsApp Chat Bubble Preview */}
          <div className="rounded-xl overflow-hidden border border-[#CFCAC0] bg-[#ECE5DD]">
            <div className="flex items-center justify-between bg-[#075E54] px-4 py-2.5 text-white">
              <div>
                <p className="text-sm font-medium leading-tight">Atelier Luce Milano</p>
                <p className="text-[11px] text-white/80">Account Business verificato</p>
              </div>
              <span className="text-[11px] text-white/75 tabular-nums">
                {effectiveTime || '10:30'}
              </span>
            </div>

            <div className="p-4">
              <div className="rounded-lg rounded-tl-none bg-white px-3.5 py-3 text-[13px] leading-relaxed text-[#1F1D1A] shadow-sm whitespace-pre-line">
                {liveWhatsAppMessage}
                <div className="mt-1.5 flex items-center justify-end gap-1 text-[10px] text-[#6B7280] tabular-nums">
                  <span>09:30</span>
                  <CheckCheck className="w-3.5 h-3.5 text-[#2563EB]" />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#256D49] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E593B] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Prova link WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={handleCopyMessage}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#CFCAC0] bg-white px-3.5 py-2 text-xs font-medium text-[#1F1D1A] hover:bg-[#F7F5F2] transition-colors cursor-pointer whitespace-nowrap"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#256D49]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copiato' : 'Copia'}</span>
            </button>
          </div>
        </div>

        {/* Saved appointments quick list */}
        {appointments.length > 0 && (
          <div className="rounded-2xl border border-[#DFDAD1] bg-white p-5">
            <h4 className="text-sm font-semibold text-[#1F1D1A] mb-3">
              Agenda demo attiva ({appointments.length})
            </h4>
            <div className="divide-y divide-[#ECE8E1] max-h-60 overflow-y-auto">
              {appointments.map((apt) => (
                <div key={apt.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#1F1D1A] truncate">{apt.treatmentName}</p>
                    <p className="text-xs text-[#6B665E] capitalize tabular-nums">
                      {formatDateIT(apt.dateISO)} · {apt.time} · {apt.clientName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onCancelAppointment(apt.id)}
                    aria-label={`Annulla appuntamento ${apt.code}`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#7A746C] hover:bg-[#FDF4F2] hover:text-[#8F3527] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
