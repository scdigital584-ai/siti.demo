import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  type CartEntry,
  type DoughOption,
  type ExtraTopping,
  MEDIA,
  type MenuItem,
  PIZZERIA_3D_SLIDES,
  PIZZERIA_DOUGHS,
  PIZZERIA_EXTRAS,
  PIZZERIA_MENU,
  PIZZERIA_TABLE_SLOTS,
  type PizzaCategory,
  type TableReservation,
  formatDateIT,
  formatEUR,
  getNextOpenDateISO,
} from '../../data/demoData';
import { SafeImage } from '../shared/SafeImage';
import { Scroll3DShowcase } from '../shared/Scroll3DShowcase';

const CART_STORAGE_KEY = 'forno_vivo_cart_v1';
const BOOKINGS_STORAGE_KEY = 'forno_vivo_tables_v1';
const CATEGORIES: PizzaCategory[] = [
  'Tutte',
  'Classiche',
  'Contemporanee',
  'Fritti & Focacce',
  'Bevande',
];
const DELIVERY_FEE = 2.5;
const FREE_DELIVERY_THRESHOLD = 28;

interface PizzeriaDemoProps {
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
  isPhonePreview?: boolean;
  isEmbedded?: boolean;
}

function getEntryUnitPrice(entry: CartEntry): number {
  const extrasSum = entry.extras.reduce((acc, ex) => acc + ex.price, 0);
  return entry.item.price + (entry.dough?.priceDelta || 0) + extrasSum;
}

export function PizzeriaDemo({
  scrollContainerRef,
  isPhonePreview = false,
  isEmbedded = false,
}: PizzeriaDemoProps) {
  const [category, setCategory] = useState<PizzaCategory>('Tutte');
  const [cart, setCart] = useState<CartEntry[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return [];
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [orderMode, setOrderMode] = useState<'asporto' | 'consegna'>('asporto');
  const [pickupSlot, setPickupSlot] = useState('20:15');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('+39 ');
  const [customerAddress, setCustomerAddress] = useState('');
  const [orderError, setOrderError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    code: string;
    total: number;
    mode: 'asporto' | 'consegna';
    slot: string;
    waHref: string;
  } | null>(null);

  // Customization modal state
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [selectedDough, setSelectedDough] = useState<DoughOption>(PIZZERIA_DOUGHS[0]);
  const [selectedExtras, setSelectedExtras] = useState<ExtraTopping[]>([]);

  // Added feedback toast
  const [toastText, setToastText] = useState<string | null>(null);

  // Table reservation state
  const [tableDate, setTableDate] = useState(() => getNextOpenDateISO(1)); // Closed Monday
  const [tableTime, setTableTime] = useState(PIZZERIA_TABLE_SLOTS[2]);
  const [tableGuests, setTableGuests] = useState(2);
  const [tableArea, setTableArea] = useState<'Sala forno' | 'Dehor'>('Sala forno');
  const [tableName, setTableName] = useState('');
  const [tablePhone, setTablePhone] = useState('+39 ');
  const [tableNotes, setTableNotes] = useState('');
  const [tableError, setTableError] = useState<string | null>(null);
  const [confirmedTable, setConfirmedTable] = useState<TableReservation | null>(null);

  const [tableReservations, setTableReservations] = useState<TableReservation[]>(() => {
    try {
      const saved = localStorage.getItem(BOOKINGS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage error
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(tableReservations));
    } catch {
      // Ignore storage error
    }
  }, [tableReservations]);

  const showToast = (msg: string) => {
    setToastText(msg);
    setTimeout(() => setToastText((prev) => (prev === msg ? null : prev)), 2200);
  };

  const filteredMenu =
    category === 'Tutte'
      ? PIZZERIA_MENU
      : PIZZERIA_MENU.filter((m) => m.category === category);

  const totalItems = useMemo(() => cart.reduce((acc, e) => acc + e.qty, 0), [cart]);
  const subtotal = useMemo(
    () => cart.reduce((acc, e) => acc + getEntryUnitPrice(e) * e.qty, 0),
    [cart]
  );
  const deliveryCost =
    orderMode === 'consegna' && subtotal > 0 && subtotal < FREE_DELIVERY_THRESHOLD
      ? DELIVERY_FEE
      : 0;
  const grandTotal = subtotal + deliveryCost;

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const addToCart = (item: MenuItem, dough?: DoughOption, extras: ExtraTopping[] = []) => {
    const extraKey = extras
      .map((x) => x.id)
      .sort()
      .join(',');
    const key = `${item.id}::${dough?.id || 'std'}::${extraKey}`;
    setConfirmedOrder(null);
    setCart((prev) => {
      const existing = prev.find((e) => e.key === key);
      if (existing) {
        return prev.map((e) => (e.key === key ? { ...e, qty: e.qty + 1 } : e));
      }
      return [...prev, { key, item, qty: 1, dough, extras }];
    });
    showToast(`${item.name} aggiunta al carrello`);
  };

  const openCustomize = (item: MenuItem) => {
    if (!item.customizable) {
      addToCart(item);
      return;
    }
    setCustomizingItem(item);
    setSelectedDough(PIZZERIA_DOUGHS[0]);
    setSelectedExtras([]);
  };

  const toggleExtra = (extra: ExtraTopping) => {
    setSelectedExtras((prev) =>
      prev.some((e) => e.id === extra.id)
        ? prev.filter((e) => e.id !== extra.id)
        : [...prev, extra]
    );
  };

  const updateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) => (entry.key === key ? { ...entry, qty: entry.qty + delta } : entry))
        .filter((entry) => entry.qty > 0)
    );
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError(null);

    if (cart.length === 0) {
      setOrderError('Il carrello è vuoto.');
      return;
    }
    if (customerName.trim().length < 2) {
      setOrderError('Inserisci il tuo nome per confermare l’ordine.');
      return;
    }
    if (customerPhone.replace(/\D/g, '').length < 9) {
      setOrderError('Inserisci un numero di telefono valido.');
      return;
    }
    if (orderMode === 'consegna' && customerAddress.trim().length < 5) {
      setOrderError('Inserisci l’indirizzo completo per la consegna.');
      return;
    }

    const code = `FV-${Math.floor(1000 + Math.random() * 9000)}`;
    const lines = cart.map((entry) => {
      const details = [
        entry.dough && entry.dough.id !== 'classico' ? entry.dough.label : '',
        entry.extras.length > 0 ? `+ ${entry.extras.map((x) => x.label).join(', ')}` : '',
      ]
        .filter(Boolean)
        .join(' ');
      return `${entry.qty}x ${entry.item.name}${details ? ` (${details})` : ''} — ${formatEUR(
        getEntryUnitPrice(entry) * entry.qty
      )}`;
    });

    const msg = `Ordine Forno Vivo (${code})\nModalità: ${
      orderMode === 'asporto' ? 'Asporto' : `Consegna (${customerAddress.trim()})`
    }\nOrario richiesto: ${pickupSlot}\nCliente: ${customerName.trim()} (${customerPhone.trim()})\n\n${lines.join(
      '\n'
    )}\nTotale: ${formatEUR(grandTotal)}`;

    const waHref = `https://wa.me/390119876543?text=${encodeURIComponent(msg)}`;

    setConfirmedOrder({
      code,
      total: grandTotal,
      mode: orderMode,
      slot: pickupSlot,
      waHref,
    });
    setCart([]);
  };

  const handleBookTable = (e: React.FormEvent) => {
    e.preventDefault();
    setTableError(null);
    if (tableName.trim().length < 2) {
      setTableError('Inserisci un nome per la prenotazione.');
      return;
    }
    if (tablePhone.replace(/\D/g, '').length < 9) {
      setTableError('Inserisci un recapito telefonico valido.');
      return;
    }

    const reservation: TableReservation = {
      id: `tbl-${Date.now()}`,
      code: `TB-${Math.floor(1000 + Math.random() * 9000)}`,
      dateISO: tableDate,
      time: tableTime,
      guests: tableGuests,
      area: tableArea,
      name: tableName.trim(),
      phone: tablePhone.trim(),
      notes: tableNotes.trim(),
      createdAt: new Date().toISOString(),
    };

    setTableReservations((prev) => [reservation, ...prev]);
    setConfirmedTable(reservation);
  };

  const stickyTopClass = isEmbedded ? 'top-0' : isPhonePreview ? 'top-0' : 'top-10 lg:top-11';

  return (
    <div className="font-pizzeria-body min-h-full bg-[#121110] text-[#F4EFE6]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header
        className={`sticky ${stickyTopClass} z-40 border-b border-[#282420] bg-[#121110]/95 backdrop-blur-sm`}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
          <button
            type="button"
            onClick={() => scrollToSection('pizzeria-top')}
            className="font-pizzeria-display text-xl sm:text-2xl font-semibold tracking-tight text-[#F4EFE6] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Forno Vivo
          </button>

          {!isPhonePreview && (
            <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#BDB4A7]">
              <button
                type="button"
                onClick={() => scrollToSection('pizzeria-galleria')}
                className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Galleria 3D
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('pizzeria-menu')}
                className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Menu
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('pizzeria-tavoli')}
                className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Tavoli
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('pizzeria-footer')}
                className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Contatti
              </button>
            </nav>
          )}

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#D9532F] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#C24726] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="tabular-nums">Ordina ({totalItems})</span>
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section id="pizzeria-top" className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 pt-8 pb-12 sm:pt-12 sm:pb-16">
          <div className="relative min-h-[420px] sm:min-h-[500px] lg:min-h-[540px] w-full overflow-hidden rounded-2xl border border-[#2B2622]">
            <SafeImage
              src={MEDIA.pizzeriaHero}
              alt="Forno a legna acceso di Forno Vivo a Torino"
              darkFallback
              fallbackLabel="Forno Vivo — Torino"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/20" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

            <div className="relative z-10 flex h-full min-h-[420px] sm:min-h-[500px] lg:min-h-[540px] flex-col justify-end p-6 sm:p-10 lg:p-14 max-w-2xl">
              <p className="text-xs sm:text-sm font-medium text-[#F18F73] mb-3">
                Pizzeria contemporanea · Via Po 44, Torino
              </p>
              <h1 className="font-pizzeria-display text-[clamp(2.4rem,5vw,4.1rem)] font-semibold leading-[1.04] tracking-tight text-white mb-4">
                Impasto vivo, 72 ore di calma e fuoco di faggio
              </h1>
              <p className="text-sm sm:text-base text-[#DED7CC] leading-relaxed mb-7 max-w-lg">
                Pizze contemporanee dal cornicione leggero, ordinabili online per asporto o consegna con personalizzazione impasto, oppure da gustare al bancone vista forno.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection('pizzeria-menu')}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#D9532F] px-5 py-3 text-sm font-medium text-white hover:bg-[#C24726] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Sfoglia il menu</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('pizzeria-tavoli')}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-black/35 px-5 py-3 text-sm font-medium text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap backdrop-blur-xs"
                >
                  <span>Prenota un tavolo</span>
                </button>
              </div>
            </div>
          </div>

          {/* Clean horizontal craft strip */}
          <div className="mt-8 pt-6 border-t border-[#2A2622] grid grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
            <div>
              <p className="font-semibold text-[#F4EFE6]">72h maturazione</p>
              <p className="text-xs text-[#A89F93] mt-0.5">Farina Tipo 1 e lievito madre</p>
            </div>
            <div>
              <p className="font-semibold text-[#F4EFE6]">Forno a 485°C</p>
              <p className="text-xs text-[#A89F93] mt-0.5">Cottura espressa da 70 secondi</p>
            </div>
            <div>
              <p className="font-semibold text-[#F4EFE6]">Consegna gratuita</p>
              <p className="text-xs text-[#A89F93] mt-0.5 tabular-nums">
                Per ordini sopra {formatEUR(FREE_DELIVERY_THRESHOLD)}
              </p>
            </div>
            <div>
              <p className="font-semibold text-[#F4EFE6]">Mar–Dom 18:30–23:30</p>
              <p className="text-xs text-[#A89F93] mt-0.5">Asporto, domicilio e sala</p>
            </div>
          </div>
        </div>
      </section>

      {/* Flagship 3D Scroll Gallery */}
      <Scroll3DShowcase
        id="pizzeria-galleria"
        kicker="Scorrimento 3D"
        heading="Dal forno alla tavola in prospettiva"
        description="Immagini in profondità guidate dallo scorrimento per raccontare la lievitazione, la crosta e le materie prime a crudo."
        slides={PIZZERIA_3D_SLIDES}
        theme="dark"
        scrollContainerRef={scrollContainerRef}
      />

      {/* Interactive Filterable Menu */}
      <section id="pizzeria-menu" className="mx-auto max-w-6xl px-5 sm:px-8 py-16 sm:py-24">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between mb-10">
          <div>
            <p className="text-xs font-medium text-[#E36A47] mb-2">Menu serale</p>
            <h2 className="font-pizzeria-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#F4EFE6]">
              Scegli e personalizza
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#1D1B18] border border-[#2C2824] overflow-x-auto max-w-full">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#D9532F] text-white'
                      : 'text-[#BDB4A7] hover:text-white'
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
            isPhonePreview ? '' : 'md:grid-cols-2 lg:grid-cols-3'
          } gap-7`}
        >
          {filteredMenu.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col rounded-xl border border-[#2B2622] bg-[#181614] overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#211E1B]">
                <SafeImage
                  src={item.image}
                  alt={item.name}
                  darkFallback
                  fallbackLabel={item.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="text-xs text-[#A89F93] mb-1.5">
                  <span>{item.category}</span>
                  {item.note && (
                    <>
                      <span aria-hidden="true"> · </span>
                      <span className="text-[#E38B70]">{item.note}</span>
                    </>
                  )}
                </div>

                <h3 className="font-pizzeria-display text-2xl font-semibold text-[#F4EFE6] leading-snug mb-2">
                  {item.name}
                </h3>

                <p className="text-sm text-[#B7AEA2] leading-relaxed mb-5">{item.ingredients}</p>

                <div className="mt-auto pt-4 border-t border-[#292520] flex items-center justify-between gap-3">
                  <span className="text-base font-semibold text-[#F4EFE6] tabular-nums">
                    {formatEUR(item.price)}
                  </span>
                  <div className="flex items-center gap-2">
                    {item.customizable && (
                      <button
                        type="button"
                        onClick={() => openCustomize(item)}
                        className="px-3 py-2 text-xs font-medium text-[#CFC7BB] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Personalizza
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => addToCart(item)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#D9532F] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#C24726] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Aggiungi</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Table Reservation Section */}
      <section
        id="pizzeria-tavoli"
        className="border-t border-[#26221E] bg-[#161412] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-[#E36A47] mb-2">Sala &amp; dehor</p>
              <h2 className="font-pizzeria-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#F4EFE6] mb-4">
                Prenota il tuo tavolo
              </h2>
              <p className="text-sm sm:text-base text-[#B7AEA2] leading-relaxed mb-6">
                Scegli se sederti davanti al forno a legna oppure nel dehor riscaldato su Via Po. Per gruppi oltre 8 persone puoi inviarci una richiesta diretta su WhatsApp.
              </p>

              {tableReservations.length > 0 && (
                <div className="border-t border-[#2A2622] pt-5 space-y-2">
                  <p className="text-xs font-medium text-[#A89F93]">
                    Prenotazioni salvate in questa demo ({tableReservations.length})
                  </p>
                  {tableReservations.slice(0, 3).map((r) => (
                    <div
                      key={r.id}
                      className="text-xs text-[#DED7CC] flex items-center justify-between gap-2 py-1"
                    >
                      <span className="capitalize">
                        {formatDateIT(r.dateISO)} · {r.time} ({r.guests} ospiti)
                      </span>
                      <span className="tabular-nums text-[#E38B70]">{r.code}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-[#2C2723] bg-[#1C1A17] p-6 sm:p-8">
              {confirmedTable ? (
                <div className="space-y-5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D9532F] text-white">
                      <Check className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-[#E38B70] tabular-nums">
                        Tavolo confermato · Codice {confirmedTable.code}
                      </p>
                      <h3 className="font-pizzeria-display text-3xl font-semibold text-white">
                        A presto, {confirmedTable.name}
                      </h3>
                    </div>
                  </div>
                  <p className="text-sm text-[#CFC7BB] capitalize">
                    {formatDateIT(confirmedTable.dateISO)} alle {confirmedTable.time} ·{' '}
                    {confirmedTable.guests} ospiti · {confirmedTable.area}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <a
                      href={`https://wa.me/390119876543?text=${encodeURIComponent(
                        `Conferma tavolo Forno Vivo ${confirmedTable.code}: ${confirmedTable.guests} ospiti il ${formatDateIT(confirmedTable.dateISO)} alle ${confirmedTable.time} (${confirmedTable.area}) — ${confirmedTable.name}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#256D49] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1E593B] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Ricevi promemoria WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setConfirmedTable(null)}
                      className="rounded-lg border border-[#3B352F] px-4 py-2.5 text-sm font-medium text-[#DED7CC] hover:bg-white/5 cursor-pointer"
                    >
                      Altra prenotazione
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleBookTable} className="space-y-5" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="pz-date" className="block text-xs text-[#B7AEA2] mb-1.5">
                        Data
                      </label>
                      <input
                        id="pz-date"
                        type="date"
                        value={tableDate}
                        onChange={(e) => setTableDate(e.target.value)}
                        className="w-full rounded-lg border border-[#38332E] bg-[#141210] px-3 py-2.5 text-sm text-[#F4EFE6] focus:border-[#D9532F] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="pz-guests" className="block text-xs text-[#B7AEA2] mb-1.5">
                        Ospiti
                      </label>
                      <select
                        id="pz-guests"
                        value={tableGuests}
                        onChange={(e) => setTableGuests(Number(e.target.value))}
                        className="w-full rounded-lg border border-[#38332E] bg-[#141210] px-3 py-2.5 text-sm text-[#F4EFE6] focus:border-[#D9532F] focus:outline-none"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? 'persona' : 'persone'}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <span className="block text-xs text-[#B7AEA2] mb-1.5">Zona</span>
                      <div className="flex rounded-lg bg-[#141210] p-1 border border-[#38332E]">
                        {(['Sala forno', 'Dehor'] as const).map((area) => (
                          <button
                            key={area}
                            type="button"
                            onClick={() => setTableArea(area)}
                            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                              tableArea === area
                                ? 'bg-[#D9532F] text-white'
                                : 'text-[#B7AEA2] hover:text-white'
                            }`}
                          >
                            {area}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs text-[#B7AEA2] mb-2">Orario</span>
                    <div className="flex flex-wrap gap-2">
                      {PIZZERIA_TABLE_SLOTS.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setTableTime(slot)}
                          className={`rounded-lg border px-4 py-2 text-sm font-medium tabular-nums transition-colors cursor-pointer ${
                            tableTime === slot
                              ? 'border-[#D9532F] bg-[#D9532F] text-white'
                              : 'border-[#38332E] bg-[#141210] text-[#DED7CC] hover:border-[#D9532F]'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="pz-name" className="block text-xs text-[#B7AEA2] mb-1.5">
                        Nome *
                      </label>
                      <input
                        id="pz-name"
                        type="text"
                        placeholder="es. Luca Bellini"
                        value={tableName}
                        onChange={(e) => setTableName(e.target.value)}
                        className="w-full rounded-lg border border-[#38332E] bg-[#141210] px-3.5 py-2.5 text-sm text-[#F4EFE6] placeholder:text-[#6E675F] focus:border-[#D9532F] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="pz-phone" className="block text-xs text-[#B7AEA2] mb-1.5">
                        Telefono *
                      </label>
                      <input
                        id="pz-phone"
                        type="tel"
                        value={tablePhone}
                        onChange={(e) => setTablePhone(e.target.value)}
                        className="w-full rounded-lg border border-[#38332E] bg-[#141210] px-3.5 py-2.5 text-sm text-[#F4EFE6] tabular-nums focus:border-[#D9532F] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="pz-notes" className="block text-xs text-[#B7AEA2] mb-1.5">
                      Note (intolleranze, seggiolone, compleanno)
                    </label>
                    <input
                      id="pz-notes"
                      type="text"
                      value={tableNotes}
                      onChange={(e) => setTableNotes(e.target.value)}
                      placeholder="Facoltativo"
                      className="w-full rounded-lg border border-[#38332E] bg-[#141210] px-3.5 py-2.5 text-sm text-[#F4EFE6] placeholder:text-[#6E675F] focus:border-[#D9532F] focus:outline-none"
                    />
                  </div>

                  {tableError && (
                    <p role="alert" className="text-sm text-[#F29C85]">
                      {tableError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full sm:w-auto rounded-lg bg-[#D9532F] px-6 py-3 text-sm font-medium text-white hover:bg-[#C24726] transition-colors cursor-pointer"
                  >
                    Conferma tavolo
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer id="pizzeria-footer" className="border-t border-[#26221E] bg-[#121110] py-12">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-pizzeria-display text-2xl font-semibold text-[#F4EFE6]">Forno Vivo</p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#A89F93]">
              <MapPin className="w-3.5 h-3.5" />
              <span>Via Po 44, Torino · Mar–Dom 18:30–23:30</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs text-[#B7AEA2]">
            <button
              type="button"
              onClick={() => scrollToSection('pizzeria-menu')}
              className="hover:text-white cursor-pointer"
            >
              Menu
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('pizzeria-tavoli')}
              className="hover:text-white cursor-pointer"
            >
              Tavoli
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="hover:text-white cursor-pointer"
            >
              Carrello ({totalItems})
            </button>
          </div>
        </div>
      </footer>

      {/* Toast Feedback */}
      {toastText && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-[95] -translate-x-1/2 rounded-lg bg-[#F4EFE6] px-4 py-2.5 text-xs sm:text-sm font-medium text-[#141210] shadow-xl whitespace-nowrap"
        >
          {toastText}
        </div>
      )}

      {/* Customization Modal */}
      {customizingItem && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`Personalizza ${customizingItem.name}`}
          onClick={() => setCustomizingItem(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#332D28] bg-[#1A1816] text-[#F4EFE6] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#2C2723] px-6 py-4">
              <div>
                <h3 className="font-pizzeria-display text-2xl font-semibold">
                  {customizingItem.name}
                </h3>
                <p className="text-xs text-[#A89F93] tabular-nums">
                  Base {formatEUR(customizingItem.price)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCustomizingItem(null)}
                aria-label="Chiudi personalizzazione"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#B7AEA2] hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <p className="text-xs font-medium text-[#E38B70] mb-3">Scegli l’impasto</p>
                <div className="space-y-2">
                  {PIZZERIA_DOUGHS.map((d) => {
                    const selected = selectedDough.id === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setSelectedDough(d)}
                        className={`flex w-full items-center justify-between rounded-lg border px-4 py-2.5 text-sm transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#D9532F] bg-[#D9532F]/15 text-white'
                            : 'border-[#302B26] bg-[#141210] text-[#CFC7BB] hover:border-[#4A433C]'
                        }`}
                      >
                        <span>{d.label}</span>
                        <span className="tabular-nums text-xs">
                          {d.priceDelta > 0 ? `+${formatEUR(d.priceDelta)}` : 'Incluso'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-[#E38B70] mb-3">Ingredienti extra</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PIZZERIA_EXTRAS.map((extra) => {
                    const active = selectedExtras.some((e) => e.id === extra.id);
                    return (
                      <button
                        key={extra.id}
                        type="button"
                        onClick={() => toggleExtra(extra)}
                        className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-xs sm:text-sm transition-colors cursor-pointer ${
                          active
                            ? 'border-[#D9532F] bg-[#D9532F]/15 text-white'
                            : 'border-[#302B26] bg-[#141210] text-[#CFC7BB] hover:border-[#4A433C]'
                        }`}
                      >
                        <span className="truncate pr-2">{extra.label}</span>
                        <span className="tabular-nums shrink-0">+{formatEUR(extra.price)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  addToCart(customizingItem, selectedDough, selectedExtras);
                  setCustomizingItem(null);
                }}
                className="w-full rounded-lg bg-[#D9532F] py-3 text-sm font-medium text-white hover:bg-[#C24726] transition-colors cursor-pointer tabular-nums"
              >
                Aggiungi al carrello ·{' '}
                {formatEUR(
                  customizingItem.price +
                    selectedDough.priceDelta +
                    selectedExtras.reduce((sum, x) => sum + x.price, 0)
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cart & Checkout Slide-over Drawer */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-[95] flex justify-end bg-black/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Carrello ordine"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-md flex-col border-l border-[#2C2723] bg-[#161412] text-[#F4EFE6] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#2C2723] px-6 py-4">
              <h3 className="font-pizzeria-display text-2xl font-semibold">
                Il tuo ordine ({totalItems})
              </h3>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Chiudi carrello"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#B7AEA2] hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {confirmedOrder ? (
                <div className="space-y-4 py-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#D9532F] text-white">
                    <Check className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-medium text-[#E38B70] tabular-nums">
                    Ordine confermato · {confirmedOrder.code}
                  </p>
                  <h4 className="font-pizzeria-display text-3xl font-semibold">
                    Il forno è già caldo
                  </h4>
                  <p className="text-sm text-[#CFC7BB] leading-relaxed tabular-nums">
                    Totale {formatEUR(confirmedOrder.total)} ·{' '}
                    {confirmedOrder.mode === 'asporto' ? 'Asporto' : 'Consegna'} prevista per le{' '}
                    {confirmedOrder.slot}.
                  </p>
                  <a
                    href={confirmedOrder.waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#256D49] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1E593B] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Invia riepilogo su WhatsApp</span>
                  </a>
                </div>
              ) : cart.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <p className="text-sm text-[#B7AEA2]">Il carrello è ancora vuoto.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      scrollToSection('pizzeria-menu');
                    }}
                    className="rounded-lg bg-[#D9532F] px-4 py-2 text-xs font-medium text-white hover:bg-[#C24726] cursor-pointer"
                  >
                    Scegli dal menu
                  </button>
                </div>
              ) : (
                <>
                  {/* Mode switch */}
                  <div className="flex rounded-lg bg-[#211E1B] p-1">
                    {(['asporto', 'consegna'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setOrderMode(m)}
                        className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer capitalize ${
                          orderMode === m ? 'bg-[#D9532F] text-white' : 'text-[#BDB4A7]'
                        }`}
                      >
                        {m === 'asporto' ? 'Asporto' : 'Consegna'}
                      </button>
                    ))}
                  </div>

                  {/* Items list */}
                  <div className="divide-y divide-[#282420]">
                    {cart.map((entry) => {
                      const unit = getEntryUnitPrice(entry);
                      return (
                        <div key={entry.key} className="py-3.5 space-y-2">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-medium text-white">{entry.item.name}</p>
                              {entry.dough && entry.dough.id !== 'classico' && (
                                <p className="text-xs text-[#A89F93]">{entry.dough.label}</p>
                              )}
                              {entry.extras.length > 0 && (
                                <p className="text-xs text-[#A89F93]">
                                  + {entry.extras.map((x) => x.label).join(', ')}
                                </p>
                              )}
                            </div>
                            <span className="text-sm font-semibold tabular-nums text-white">
                              {formatEUR(unit * entry.qty)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="inline-flex items-center gap-2 rounded-md border border-[#322D28] bg-[#1C1A17]">
                              <button
                                type="button"
                                onClick={() => updateQty(entry.key, -1)}
                                aria-label="Rimuovi una unità"
                                className="flex h-7 w-7 items-center justify-center text-[#DED7CC] hover:text-white cursor-pointer"
                              >
                                {entry.qty === 1 ? (
                                  <Trash2 className="w-3.5 h-3.5" />
                                ) : (
                                  <Minus className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <span className="text-xs font-medium tabular-nums w-5 text-center">
                                {entry.qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQty(entry.key, 1)}
                                aria-label="Aggiungi una unità"
                                className="flex h-7 w-7 items-center justify-center text-[#DED7CC] hover:text-white cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Checkout Form */}
                  <form id="pz-checkout-form" onSubmit={handleCheckout} className="space-y-3 pt-3 border-t border-[#282420]" noValidate>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="ord-slot" className="block text-[11px] text-[#A89F93] mb-1">
                          Orario
                        </label>
                        <select
                          id="ord-slot"
                          value={pickupSlot}
                          onChange={(e) => setPickupSlot(e.target.value)}
                          className="w-full rounded-lg border border-[#342F2A] bg-[#11100F] px-3 py-2 text-xs text-white focus:border-[#D9532F] focus:outline-none"
                        >
                          {['19:15', '19:45', '20:15', '20:45', '21:15', '21:45'].map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="ord-phone" className="block text-[11px] text-[#A89F93] mb-1">
                          Telefono *
                        </label>
                        <input
                          id="ord-phone"
                          type="tel"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          className="w-full rounded-lg border border-[#342F2A] bg-[#11100F] px-3 py-2 text-xs text-white tabular-nums focus:border-[#D9532F] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="ord-name" className="block text-[11px] text-[#A89F93] mb-1">
                        Nome e cognome *
                      </label>
                      <input
                        id="ord-name"
                        type="text"
                        placeholder="es. Giulia Verdi"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full rounded-lg border border-[#342F2A] bg-[#11100F] px-3 py-2 text-xs text-white placeholder:text-[#6E675F] focus:border-[#D9532F] focus:outline-none"
                      />
                    </div>

                    {orderMode === 'consegna' && (
                      <div>
                        <label htmlFor="ord-addr" className="block text-[11px] text-[#A89F93] mb-1">
                          Indirizzo di consegna *
                        </label>
                        <input
                          id="ord-addr"
                          type="text"
                          placeholder="Via Roma 12, Torino"
                          value={customerAddress}
                          onChange={(e) => setCustomerAddress(e.target.value)}
                          className="w-full rounded-lg border border-[#342F2A] bg-[#11100F] px-3 py-2 text-xs text-white placeholder:text-[#6E675F] focus:border-[#D9532F] focus:outline-none"
                        />
                      </div>
                    )}

                    {orderError && (
                      <p role="alert" className="text-xs text-[#F29C85]">
                        {orderError}
                      </p>
                    )}
                  </form>
                </>
              )}
            </div>

            {cart.length > 0 && !confirmedOrder && (
              <div className="border-t border-[#2C2723] bg-[#141210] px-6 py-4 space-y-3">
                <div className="space-y-1 text-xs text-[#B7AEA2]">
                  <div className="flex justify-between">
                    <span>Subtotale</span>
                    <span className="tabular-nums">{formatEUR(subtotal)}</span>
                  </div>
                  {orderMode === 'consegna' && (
                    <div className="flex justify-between">
                      <span>Consegna</span>
                      <span className="tabular-nums">
                        {deliveryCost === 0 ? 'Gratuita' : formatEUR(deliveryCost)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-semibold text-white pt-1.5 border-t border-[#26221E]">
                    <span>Totale</span>
                    <span className="tabular-nums">{formatEUR(grandTotal)}</span>
                  </div>
                </div>
                <button
                  type="submit"
                  form="pz-checkout-form"
                  className="w-full rounded-lg bg-[#D9532F] py-3 text-sm font-medium text-white hover:bg-[#C24726] transition-colors cursor-pointer"
                >
                  Conferma ordine · {formatEUR(grandTotal)}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
