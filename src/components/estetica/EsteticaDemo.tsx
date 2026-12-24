import React, { useEffect, useState } from 'react';
import { ArrowRight, Calendar, MapPin, MessageCircle, X } from 'lucide-react';
import {
  type BeautyAppointment,
  ESTETICA_3D_SLIDES,
  ESTETICA_SPECIALISTS,
  ESTETICA_TREATMENTS,
  MEDIA,
  type TreatmentCategory,
  formatDateIT,
  formatEUR,
  getNextOpenDateISO,
} from '../../data/demoData';
import { SafeImage } from '../shared/SafeImage';
import { Scroll3DShowcase } from '../shared/Scroll3DShowcase';
import { BookingCalendar } from './BookingCalendar';

const STORAGE_KEY = 'atelier_luce_appointments_v1';

const CATEGORIES: TreatmentCategory[] = ['Tutti', 'Viso', 'Corpo', 'Skincare'];

function getSeedAppointments(): BeautyAppointment[] {
  const firstOpen = getNextOpenDateISO(1);
  return [
    {
      id: 'seed-1',
      code: 'AL-1024',
      treatmentId: 'viso-kobido',
      treatmentName: 'Lifting Manuale Kobido',
      specialistName: ESTETICA_SPECIALISTS[0].name,
      dateISO: firstOpen,
      time: '10:30',
      durationMin: 75,
      price: 110,
      clientName: 'Sofia Moretti',
      clientPhone: '+39 347 1122334',
      clientEmail: '',
      notes: '',
      remind24h: true,
      remind2h: true,
      reminderTone: 'cordiale',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'seed-2',
      code: 'AL-1029',
      treatmentId: 'viso-illuminante',
      treatmentName: 'Rituale Viso Luce Botanica',
      specialistName: ESTETICA_SPECIALISTS[0].name,
      dateISO: firstOpen,
      time: '16:30',
      durationMin: 60,
      price: 85,
      clientName: 'Beatrice Galli',
      clientPhone: '+39 349 5566778',
      clientEmail: '',
      notes: '',
      remind24h: true,
      remind2h: false,
      reminderTone: 'essenziale',
      createdAt: new Date().toISOString(),
    },
  ];
}

interface EsteticaDemoProps {
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
  isPhonePreview?: boolean;
  isEmbedded?: boolean;
}

export function EsteticaDemo({ scrollContainerRef, isPhonePreview = false, isEmbedded = false }: EsteticaDemoProps) {
  const [category, setCategory] = useState<TreatmentCategory>('Tutti');
  const [selectedTreatmentId, setSelectedTreatmentId] = useState(ESTETICA_TREATMENTS[0].id);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [appointments, setAppointments] = useState<BeautyAppointment[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return getSeedAppointments();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
    } catch {
      // Ignore storage errors
    }
  }, [appointments]);

  const filteredTreatments =
    category === 'Tutti'
      ? ESTETICA_TREATMENTS
      : ESTETICA_TREATMENTS.filter((t) => t.category === category);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleBookTreatment = (treatmentId: string) => {
    setSelectedTreatmentId(treatmentId);
    scrollToSection('estetica-prenota');
  };

  const handleCreateAppointment = (apt: BeautyAppointment) => {
    setAppointments((prev) => [apt, ...prev]);
  };

  const handleCancelAppointment = (id: string) => {
    setAppointments((prev) => prev.filter((a) => a.id !== id));
  };

  const stickyTopClass = isEmbedded ? 'top-0' : isPhonePreview ? 'top-0' : 'top-10 lg:top-11';

  return (
    <div className="font-estetica-body min-h-full bg-[#F7F5F2] text-[#1F1D1A]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header
        className={`sticky ${stickyTopClass} z-40 border-b border-[#E3DDD3] bg-[#F7F5F2]/95 backdrop-blur-sm`}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
          <button
            type="button"
            onClick={() => scrollToSection('estetica-top')}
            className="font-estetica-display text-2xl font-semibold tracking-tight text-[#1F1D1A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Atelier Luce
          </button>

          {!isPhonePreview && (
            <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5B564F]">
              <button
                type="button"
                onClick={() => scrollToSection('estetica-galleria')}
                className="hover:text-[#1F1D1A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Esperienza 3D
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('estetica-trattamenti')}
                className="hover:text-[#1F1D1A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Trattamenti
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('estetica-prenota')}
                className="hover:text-[#1F1D1A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Calendario
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="hover:text-[#1F1D1A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Appuntamenti ({appointments.length})
              </button>
            </nav>
          )}

          <button
            type="button"
            onClick={() => scrollToSection('estetica-prenota')}
            className="rounded-lg bg-[#4A5D4F] px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#3C4D40] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Prenota ora
          </button>
        </div>
      </header>

      {/* Hero Split */}
      <section id="estetica-top" className="mx-auto max-w-6xl px-5 sm:px-8 pt-8 pb-12 sm:pt-12 sm:pb-16">
        <div
          className={`grid grid-cols-1 ${
            isPhonePreview ? '' : 'lg:grid-cols-12'
          } gap-8 lg:gap-10 items-stretch`}
        >
          <div className={`${isPhonePreview ? '' : 'lg:col-span-5'} flex flex-col justify-center`}>
            <p className="text-xs font-medium text-[#4A5D4F] mb-3">
              Centro estetico &amp; facial spa · Milano Brera
            </p>
            <h1 className="font-estetica-display text-[clamp(2.5rem,5vw,4.1rem)] font-semibold leading-[1.03] tracking-tight text-[#1F1D1A] mb-5">
              Cura botanica su misura, prenotata in trenta secondi
            </h1>
            <p className="text-sm sm:text-base text-[#5B564F] leading-relaxed mb-7 max-w-md">
              Protocolli viso e corpo studiati sulla tua pelle, calendario con disponibilità reale e reminder automatici su WhatsApp per non dimenticare nessuna seduta.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('estetica-prenota')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1F1D1A] px-5 py-3 text-sm font-medium text-white hover:bg-[#35322D] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Calendar className="w-4 h-4" />
                <span>Scegli data e ora</span>
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('estetica-trattamenti')}
                className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-medium text-[#1F1D1A] hover:text-[#4A5D4F] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Vedi listino</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className={`${isPhonePreview ? '' : 'lg:col-span-7'}`}>
            <div className="aspect-[16/10] lg:aspect-auto lg:h-full min-h-[260px] sm:min-h-[380px] w-full overflow-hidden rounded-2xl bg-[#E8E3DB]">
              <SafeImage
                src={MEDIA.esteticaHero}
                alt="Interno luminoso in travertino di Atelier Luce"
                fallbackLabel="Atelier Luce — Studio Brera"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-width concise value strip below hero */}
        <div className="mt-10 pt-6 border-t border-[#E3DDD3] grid grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
          <div>
            <p className="font-semibold text-[#1F1D1A]">Disponibilità live</p>
            <p className="text-xs text-[#6B665E] mt-0.5">Agenda sincronizzata istantaneamente</p>
          </div>
          <div>
            <p className="font-semibold text-[#1F1D1A]">Reminder WhatsApp</p>
            <p className="text-xs text-[#6B665E] mt-0.5">Promemoria 24h e 2h prima della seduta</p>
          </div>
          <div>
            <p className="font-semibold text-[#1F1D1A]">3 specialiste dedicate</p>
            <p className="text-xs text-[#6B665E] mt-0.5">Viso, corpo e consulenza pelle</p>
          </div>
          <div>
            <p className="font-semibold text-[#1F1D1A]">Mar–Sab 09:30–19:30</p>
            <p className="text-xs text-[#6B665E] mt-0.5">Via Brera 28, Milano</p>
          </div>
        </div>
      </section>

      {/* Flagship 3D Scroll Gallery */}
      <Scroll3DShowcase
        id="estetica-galleria"
        kicker="Percorso visivo 3D"
        heading="Scorri lo studio in profondità"
        description="Un’esperienza fotografica tridimensionale pensata per valorizzare ambienti, rituali e cosmetici anche dallo smartphone."
        slides={ESTETICA_3D_SLIDES}
        theme="light"
        scrollContainerRef={scrollContainerRef}
      />

      {/* Filterable Treatments List */}
      <section id="estetica-trattamenti" className="mx-auto max-w-6xl px-5 sm:px-8 py-16 sm:py-24">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between mb-10">
          <div>
            <p className="text-xs font-medium text-[#4A5D4F] mb-2">Trattamenti &amp; prodotti</p>
            <h2 className="font-estetica-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#1F1D1A]">
              Rituali e skincare selezionati
            </h2>
          </div>

          {/* Interactive segmented filter tabs */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#EAE5DC] overflow-x-auto max-w-full">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'bg-white text-[#1F1D1A] shadow-sm' : 'text-[#5B564F] hover:text-[#1F1D1A]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className={`grid grid-cols-1 ${
            isPhonePreview ? '' : 'md:grid-cols-2'
          } gap-8`}
        >
          {filteredTreatments.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col rounded-xl border border-[#E2DCD2] bg-white overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#EAE5DC]">
                <SafeImage
                  src={item.image}
                  alt={item.name}
                  fallbackLabel={item.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="text-xs text-[#6B665E] mb-2">
                  <span>{item.category}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="tabular-nums">{item.durationMin} min</span>
                </div>
                <h3 className="font-estetica-display text-2xl font-semibold text-[#1F1D1A] leading-snug mb-2">
                  {item.name}
                </h3>
                <p className="text-sm text-[#5B564F] leading-relaxed mb-5">{item.description}</p>

                <div className="mt-auto pt-4 border-t border-[#EFEBE3] flex items-center justify-between gap-3">
                  <span className="text-base font-semibold text-[#1F1D1A] tabular-nums">
                    {formatEUR(item.price)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleBookTreatment(item.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#EFECE6] px-3.5 py-2 text-xs font-medium text-[#1F1D1A] hover:bg-[#4A5D4F] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Prenota</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Interactive Booking Calendar & WhatsApp Reminder Section */}
      <section
        id="estetica-prenota"
        className="border-t border-[#E3DDD3] bg-[#F2EFE9] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#4A5D4F] mb-2">Prenotazione online</p>
              <h2 className="font-estetica-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#1F1D1A]">
                Calendario interattivo e conferma WhatsApp
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 text-sm font-medium text-[#4A5D4F] hover:text-[#1F1D1A] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>I miei appuntamenti ({appointments.length})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <BookingCalendar
            selectedTreatmentId={selectedTreatmentId}
            onChangeTreatmentId={setSelectedTreatmentId}
            appointments={appointments}
            onCreateAppointment={handleCreateAppointment}
            onCancelAppointment={handleCancelAppointment}
          />
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E3DDD3] bg-[#F7F5F2] py-12">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-estetica-display text-2xl font-semibold text-[#1F1D1A]">Atelier Luce</p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#6B665E]">
              <MapPin className="w-3.5 h-3.5" />
              <span>Via Brera 28, Milano · Mar–Sab 09:30–19:30</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs text-[#5B564F]">
            <button
              type="button"
              onClick={() => scrollToSection('estetica-trattamenti')}
              className="hover:text-[#1F1D1A] cursor-pointer"
            >
              Trattamenti
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('estetica-prenota')}
              className="hover:text-[#1F1D1A] cursor-pointer"
            >
              Prenota
            </button>
            <a
              href="https://wa.me/390212345678"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#256D49] hover:underline"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp demo</span>
            </a>
          </div>
        </div>
      </footer>

      {/* Saved Appointments Slide-over Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-[90] flex justify-end bg-black/45 backdrop-blur-xs"
          onClick={() => setDrawerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="I miei appuntamenti"
        >
          <div
            className="flex h-full w-full max-w-md flex-col bg-[#F7F5F2] border-l border-[#DFDAD1] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E3DDD3] px-6 py-4">
              <h3 className="font-estetica-display text-2xl font-semibold text-[#1F1D1A]">
                I miei appuntamenti
              </h3>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Chiudi elenco"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5B564F] hover:bg-[#EAE5DC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {appointments.length === 0 ? (
                <p className="text-sm text-[#6B665E]">
                  Nessun appuntamento presente in agenda. Prenota una seduta dal calendario interattivo.
                </p>
              ) : (
                appointments.map((apt) => {
                  const msg = `Ciao ${apt.clientName}, reminder Atelier Luce (${apt.code}): ${apt.treatmentName} il ${formatDateIT(apt.dateISO)} alle ${apt.time}.`;
                  const href = `https://wa.me/${apt.clientPhone.replace(/[^\d]/g, '') || '390212345678'}?text=${encodeURIComponent(msg)}`;
                  return (
                    <div key={apt.id} className="rounded-xl border border-[#DFDAD1] bg-white p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs text-[#4A5D4F] font-medium tabular-nums">
                            {apt.code} · {apt.specialistName}
                          </p>
                          <h4 className="font-semibold text-[#1F1D1A] text-sm mt-0.5">
                            {apt.treatmentName}
                          </h4>
                        </div>
                        <span className="text-sm font-semibold tabular-nums text-[#1F1D1A]">
                          {formatEUR(apt.price)}
                        </span>
                      </div>
                      <p className="text-xs text-[#5B564F] capitalize tabular-nums">
                        {formatDateIT(apt.dateISO)} alle {apt.time} · {apt.clientName}
                      </p>
                      <div className="flex items-center gap-2 pt-2 border-t border-[#F0ECE5]">
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-md bg-[#256D49] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1E593B]"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Reminder WhatsApp</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCancelAppointment(apt.id)}
                          className="px-3 py-1.5 text-xs font-medium text-[#8F3527] hover:bg-[#FDF4F2] rounded-md cursor-pointer"
                        >
                          Annulla
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
