import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Check, MessageCircle, Minus, Plus, Trash2, X } from 'lucide-react';
import { MEDIA, formatEUR } from '../../data/demoData';
import { SafeImage } from '../shared/SafeImage';
import {
  type CustomConfigQuote,
  MATERIA_SURFACES,
  MateriaConfigurator3D,
} from './MateriaConfigurator3D';

const STORAGE_KEY = 'materia_atelier_cart_v1';

interface MateriaProduct {
  id: string;
  name: string;
  category: string;
  material: string;
  dimensions: string;
  price: number;
  image: string;
}

const MATERIA_COLLECTION: MateriaProduct[] = [
  {
    id: 'tavolino-incrocio',
    name: 'Tavolino Incrocio',
    category: 'Arredi',
    material: 'Marmo verde Alpi levigato',
    dimensions: '110 × 65 × 36 cm',
    price: 1280,
    image: MEDIA.materiaTavolino,
  },
  {
    id: 'lampada-monolite',
    name: 'Lampada Monolite',
    category: 'Luce',
    material: 'Travertino romano & alabastro',
    dimensions: '26 × 18 × 38 cm',
    price: 540,
    image: MEDIA.materiaLampada,
  },
  {
    id: 'vassoio-basalto',
    name: 'Vassoio Basalto & Portacandele',
    category: 'Oggetti',
    material: 'Basalto grigio & travertino chiaro',
    dimensions: '34 × 34 × 12 cm',
    price: 290,
    image: MEDIA.materiaVassoio,
  },
];

interface MateriaCartItem {
  key: string;
  name: string;
  subtitle: string;
  price: number;
  qty: number;
  isCustom?: boolean;
}

interface MateriaDemoProps {
  isEmbedded?: boolean;
}

export function MateriaDemo({ isEmbedded = false }: MateriaDemoProps) {
  const [cart, setCart] = useState<MateriaCartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [quoteModalConfig, setQuoteModalConfig] = useState<CustomConfigQuote | null>(null);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientNote, setClientNote] = useState('');
  const [quoteConfirmed, setQuoteConfirmed] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  const totalCount = useMemo(() => cart.reduce((acc, i) => acc + i.qty, 0), [cart]);
  const subtotal = useMemo(() => cart.reduce((acc, i) => acc + i.price * i.qty, 0), [cart]);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const addProduct = (p: MateriaProduct) => {
    setCart((prev) => {
      const found = prev.find((i) => i.key === p.id);
      if (found) return prev.map((i) => (i.key === p.id ? { ...i, qty: i.qty + 1 } : i));
      return [
        ...prev,
        {
          key: p.id,
          name: p.name,
          subtitle: `${p.material} · ${p.dimensions}`,
          price: p.price,
          qty: 1,
        },
      ];
    });
    setCartOpen(true);
  };

  const updateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const handleOpenQuote = (config: CustomConfigQuote) => {
    setQuoteModalConfig(config);
    setQuoteConfirmed(false);
    setQuoteError(null);
  };

  const handleSubmitQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteModalConfig) return;
    setQuoteError(null);
    if (clientName.trim().length < 2) {
      setQuoteError('Inserisci il tuo nome per inviare la richiesta.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail.trim())) {
      setQuoteError('Inserisci un indirizzo email valido.');
      return;
    }

    const customKey = `custom-${Date.now()}`;
    setCart((prev) => [
      ...prev,
      {
        key: customKey,
        name: quoteModalConfig.creationLabel.replace('Forma · ', '') + ' su misura',
        subtitle: `${quoteModalConfig.surfaceLabel} · ${quoteModalConfig.finishLabel} · ${quoteModalConfig.widthCm}×${quoteModalConfig.heightCm}×${quoteModalConfig.depthCm} cm`,
        price: quoteModalConfig.estimatedPrice,
        qty: 1,
        isCustom: true,
      },
    ]);
    setQuoteConfirmed(true);
  };

  const stickyTopClass = isEmbedded ? 'top-0' : 'top-10 lg:top-11';

  const quoteWaMessage = quoteModalConfig
    ? `Ciao Materia Atelier, vorrei un preventivo per:\n${quoteModalConfig.creationLabel}\nSuperficie: ${quoteModalConfig.surfaceLabel} (${quoteModalConfig.variantLabel})\nFinitura: ${quoteModalConfig.finishLabel}\nMisure indicative: ${quoteModalConfig.widthCm}×${quoteModalConfig.heightCm}×${quoteModalConfig.depthCm} cm\nStima: da ${formatEUR(quoteModalConfig.estimatedPrice)}${
        clientName ? `\nNome: ${clientName}` : ''
      }${clientNote ? `\nNote: ${clientNote}` : ''}`
    : '';

  return (
    <div className="font-estetica-body min-h-full bg-[#FAF8F4] text-[#1D1C19]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header
        className={`sticky ${stickyTopClass} z-40 border-b border-[#E5E0D7] bg-[#FAF8F4]/95 backdrop-blur-sm`}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
          <button
            type="button"
            onClick={() => scrollTo('materia-top')}
            className="font-estetica-display text-2xl font-semibold tracking-tight text-[#1D1C19] whitespace-nowrap shrink-0 cursor-pointer"
          >
            materia
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C574F]">
            <button
              type="button"
              onClick={() => scrollTo('materia-filosofia')}
              className="hover:text-[#1D1C19] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Filosofia
            </button>
            <button
              type="button"
              onClick={() => scrollTo('materia-configuratore')}
              className="hover:text-[#1D1C19] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Su misura
            </button>
            <button
              type="button"
              onClick={() => scrollTo('materia-collezione')}
              className="hover:text-[#1D1C19] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Collezione
            </button>
            <button
              type="button"
              onClick={() => scrollTo('materia-materiali')}
              className="hover:text-[#1D1C19] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Materiali
            </button>
          </nav>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="text-xs sm:text-sm font-medium text-[#1D1C19] border-b border-[#1D1C19]/40 hover:border-[#1D1C19] pb-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            Carrello ({totalCount})
          </button>
        </div>
      </header>

      {/* HERO — Matches Screenshot 1 */}
      <section id="materia-top" className="relative overflow-hidden bg-[#EAE5DC]">
        <div className="relative min-h-[540px] sm:min-h-[640px] lg:min-h-[700px] w-full flex items-center">
          <SafeImage
            src={MEDIA.materiaHero}
            alt="Vaso scultoreo in marmo grigio venato su basamento in travertino"
            fallbackLabel="Materia Atelier"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          {/* Gentle left scrim so editorial dark serif stays ultra-crisp on phone & desktop */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#FAF8F4]/88 via-[#FAF8F4]/52 to-transparent sm:from-[#FAF8F4]/72 sm:via-[#FAF8F4]/25 sm:to-transparent" />

          <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8 py-16 sm:py-24">
            <div className="max-w-lg">
              <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#4B463F] mb-5">
                Atelier di oggetti e design
              </p>
              <h1 className="font-estetica-display text-[clamp(3.2rem,6.6vw,5.4rem)] font-medium leading-[0.94] tracking-[-0.02em] text-[#1D1C19] mb-6">
                La forma della materia.
              </h1>
              <p className="text-sm sm:text-base text-[#3F3B35] mb-8">
                Superfici recuperate. Oggetti da vivere.
              </p>

              <div className="flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={() => scrollTo('materia-collezione')}
                  className="inline-flex items-center gap-2 border-b border-[#1D1C19] pb-1 text-xs sm:text-sm font-medium text-[#1D1C19] hover:opacity-70 transition-opacity cursor-pointer whitespace-nowrap"
                >
                  <span>Esplora la collezione</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTo('materia-filosofia')}
                  className="inline-flex items-center gap-2 border-b border-[#1D1C19]/50 pb-1 text-xs sm:text-sm font-medium text-[#1D1C19] hover:border-[#1D1C19] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Scopri l’atelier</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => scrollTo('materia-configuratore')}
            className="absolute bottom-6 right-5 sm:right-8 z-10 inline-flex items-center gap-2 bg-[#FAF8F4] px-5 py-3 text-xs sm:text-sm font-medium text-[#1D1C19] border border-[#DDD7CD] hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Esplora in 3D</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* FILOSOFIA SPLIT — Matches Screenshot 2 */}
      <section id="materia-filosofia" className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 bg-[#E4DED4]">
          <div className="aspect-[4/3] lg:aspect-auto lg:h-full min-h-[320px] sm:min-h-[460px] w-full overflow-hidden">
            <SafeImage
              src={MEDIA.materiaAtelier}
              alt="Lastre di marmo e travertino recuperate nel laboratorio Materia Atelier"
              fallbackLabel="Laboratorio Materia"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#EFECE5] flex flex-col justify-center px-6 py-14 sm:px-12 lg:px-14">
          <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#666159] mb-4">
            Filosofia
          </p>
          <h2 className="font-estetica-display text-4xl sm:text-5xl font-medium leading-[1.04] tracking-tight text-[#1D1C19] mb-6">
            Il valore di ciò che resta.
          </h2>
          <p className="text-sm sm:text-base text-[#4D4942] leading-relaxed mb-8 max-w-md">
            Ogni creazione nasce dalla possibilità di dare una nuova forma a materiali che altrimenti verrebbero scartati. Superfici, frammenti e lastre recuperate vengono selezionati e lavorati a mano, trasformandosi in oggetti di design.
          </p>
          <div>
            <button
              type="button"
              onClick={() => scrollTo('materia-configuratore')}
              className="inline-flex items-center gap-2 border-b border-[#1D1C19] pb-1 text-xs sm:text-sm font-medium text-[#1D1C19] hover:opacity-70 transition-opacity cursor-pointer"
            >
              <span>Progetta un pezzo su misura</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* CONFIGURATORE 3D INTERATTIVO — Matches Screenshot 3 */}
      <section
        id="materia-configuratore"
        className="mx-auto max-w-6xl px-5 sm:px-8 py-16 sm:py-24"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between mb-10">
          <div>
            <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#666159] mb-3">
              Atelier interattivo
            </p>
            <h2 className="font-estetica-display text-4xl sm:text-5xl lg:text-6xl font-medium leading-[1.02] tracking-tight text-[#1D1C19]">
              Immagina la tua creazione.
            </h2>
          </div>
          <p className="text-sm text-[#5C574F] max-w-xs leading-relaxed">
            Esplora le possibilità di forma e superficie. Ruota il modello 3D e valuta misure e varianti insieme all’artigiano.
          </p>
        </div>

        <MateriaConfigurator3D onRequestQuote={handleOpenQuote} />
      </section>

      {/* COLLEZIONE — 3 completely unique bespoke cards */}
      <section
        id="materia-collezione"
        className="border-t border-[#E5E0D7] bg-[#F4F1EB] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mb-10">
            <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#666159] mb-3">
              Collezione permanente
            </p>
            <h2 className="font-estetica-display text-4xl sm:text-5xl font-medium tracking-tight text-[#1D1C19]">
              Pezzi pronti in atelier
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {MATERIA_COLLECTION.map((item) => (
              <article key={item.id} className="group flex flex-col">
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#E5E0D7] mb-4">
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    fallbackLabel={item.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <p className="text-xs text-[#6B665D] mb-1">
                  {item.category} · {item.dimensions}
                </p>
                <h3 className="font-estetica-display text-2xl font-medium text-[#1D1C19] mb-1">
                  {item.name}
                </h3>
                <p className="text-sm text-[#5C574F] mb-4">{item.material}</p>
                <div className="mt-auto pt-3 border-t border-[#DDD7CD] flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold tabular-nums text-[#1D1C19]">
                    {formatEUR(item.price)}
                  </span>
                  <button
                    type="button"
                    onClick={() => addProduct(item)}
                    className="inline-flex items-center gap-1.5 border-b border-[#1D1C19] pb-0.5 text-xs font-medium text-[#1D1C19] hover:opacity-70 transition-opacity cursor-pointer"
                  >
                    <span>Aggiungi</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* MATERIALI ARCHIVIO */}
      <section id="materia-materiali" className="mx-auto max-w-6xl px-5 sm:px-8 py-16 sm:py-20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-8">
          <div>
            <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#666159] mb-2">
              Superfici disponibili
            </p>
            <h2 className="font-estetica-display text-3xl sm:text-4xl font-medium text-[#1D1C19]">
              Archivio lastre recuperate
            </h2>
          </div>
          <p className="text-xs text-[#6B665D]">
            Ogni lastra è un pezzo unico con venature non replicabili.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {MATERIA_SURFACES.map((surface) => (
            <div key={surface.id} className="space-y-2">
              <div
                className="h-20 w-full border border-[#DDD7CD]"
                style={{ backgroundImage: surface.previewGradient }}
              />
              <p className="text-xs font-medium text-[#1D1C19]">{surface.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E5E0D7] bg-[#FAF8F4] py-12">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-estetica-display text-2xl font-semibold text-[#1D1C19]">materia</p>
            <p className="mt-1 text-xs text-[#6B665D]">
              Atelier di superfici recuperate e oggetti su misura · Su appuntamento
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-[#5C574F]">
            <button type="button" onClick={() => scrollTo('materia-filosofia')} className="hover:text-[#1D1C19] cursor-pointer">
              Filosofia
            </button>
            <button type="button" onClick={() => scrollTo('materia-configuratore')} className="hover:text-[#1D1C19] cursor-pointer">
              Configuratore 3D
            </button>
            <button type="button" onClick={() => scrollTo('materia-collezione')} className="hover:text-[#1D1C19] cursor-pointer">
              Collezione
            </button>
          </div>
        </div>
      </footer>

      {/* Quote Request Modal */}
      {quoteModalConfig && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Richiesta preventivo su misura"
          onClick={() => setQuoteModalConfig(null)}
        >
          <div
            className="w-full max-w-lg bg-[#FAF8F4] border border-[#DDD7CD] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5E0D7] px-6 py-4">
              <h3 className="font-estetica-display text-2xl font-medium text-[#1D1C19]">
                Preventivo su misura
              </h3>
              <button
                type="button"
                onClick={() => setQuoteModalConfig(null)}
                aria-label="Chiudi preventivo"
                className="flex h-9 w-9 items-center justify-center text-[#5C574F] hover:bg-[#EFECE5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="border border-[#E2DCD2] bg-[#F4F1EB] p-4 text-xs text-[#3F3B35] space-y-1">
                <p className="font-semibold text-[#1D1C19]">{quoteModalConfig.creationLabel}</p>
                <p>
                  Superficie: {quoteModalConfig.surfaceLabel} ({quoteModalConfig.variantLabel})
                </p>
                <p>Finitura: {quoteModalConfig.finishLabel}</p>
                <p className="tabular-nums">
                  Misure: {quoteModalConfig.widthCm} × {quoteModalConfig.heightCm} ×{' '}
                  {quoteModalConfig.depthCm} cm · Stima da {formatEUR(quoteModalConfig.estimatedPrice)}
                </p>
              </div>

              {quoteConfirmed ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5 text-[#2E5A40]">
                    <Check className="w-5 h-5" />
                    <span className="text-sm font-medium">
                      Configurazione aggiunta al carrello e pronta per l’invio
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href={`https://wa.me/390212345678?text=${encodeURIComponent(quoteWaMessage)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-[#256D49] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#1E593B]"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Invia su WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setQuoteModalConfig(null);
                        setCartOpen(true);
                      }}
                      className="border border-[#1D1C19] px-4 py-2.5 text-xs font-medium text-[#1D1C19] cursor-pointer"
                    >
                      Apri carrello
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitQuote} className="space-y-3.5" noValidate>
                  <div>
                    <label htmlFor="mq-name" className="block text-xs text-[#5C574F] mb-1">
                      Nome e cognome *
                    </label>
                    <input
                      id="mq-name"
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="es. Matteo Rinaldi"
                      className="w-full border border-[#D4CFC5] bg-white px-3.5 py-2.5 text-sm focus:border-[#1D1C19] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="mq-email" className="block text-xs text-[#5C574F] mb-1">
                      Email *
                    </label>
                    <input
                      id="mq-email"
                      type="email"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="nome@email.it"
                      className="w-full border border-[#D4CFC5] bg-white px-3.5 py-2.5 text-sm focus:border-[#1D1C19] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="mq-note" className="block text-xs text-[#5C574F] mb-1">
                      Note per l’atelier (facoltative)
                    </label>
                    <input
                      id="mq-note"
                      type="text"
                      value={clientNote}
                      onChange={(e) => setClientNote(e.target.value)}
                      placeholder="Ambiente, scadenza o preferenze di venatura"
                      className="w-full border border-[#D4CFC5] bg-white px-3.5 py-2.5 text-sm focus:border-[#1D1C19] focus:outline-none"
                    />
                  </div>
                  {quoteError && (
                    <p role="alert" className="text-xs text-[#8F3527]">
                      {quoteError}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="w-full bg-[#1D1C19] py-3 text-sm font-medium text-[#FAF8F4] hover:bg-[#32302B] cursor-pointer"
                  >
                    Invia richiesta e salva nel carrello
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Cart Slide-over Drawer */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-[95] flex justify-end bg-black/45"
          role="dialog"
          aria-modal="true"
          aria-label="Carrello Materia Atelier"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-md flex-col border-l border-[#DDD7CD] bg-[#FAF8F4] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5E0D7] px-6 py-4">
              <h3 className="font-estetica-display text-2xl font-medium">
                Carrello ({totalCount})
              </h3>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Chiudi carrello"
                className="flex h-9 w-9 items-center justify-center text-[#5C574F] hover:bg-[#EFECE5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 divide-y divide-[#E5E0D7]">
              {cart.length === 0 ? (
                <p className="py-10 text-sm text-[#6B665D]">
                  Il carrello è vuoto. Aggiungi un oggetto dalla collezione oppure configura un pezzo su misura in 3D.
                </p>
              ) : (
                cart.map((item) => (
                  <div key={item.key} className="py-4 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-[#1D1C19]">{item.name}</p>
                        <p className="text-xs text-[#6B665D]">{item.subtitle}</p>
                      </div>
                      <span className="text-sm font-semibold tabular-nums">
                        {formatEUR(item.price * item.qty)}
                      </span>
                    </div>
                    <div className="inline-flex items-center gap-2 border border-[#D4CFC5] bg-white">
                      <button
                        type="button"
                        onClick={() => updateQty(item.key, -1)}
                        aria-label="Rimuovi quantità"
                        className="flex h-7 w-7 items-center justify-center hover:bg-[#EFECE5] cursor-pointer"
                      >
                        {item.qty === 1 ? (
                          <Trash2 className="w-3.5 h-3.5" />
                        ) : (
                          <Minus className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <span className="w-5 text-center text-xs tabular-nums">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.key, 1)}
                        aria-label="Aggiungi quantità"
                        className="flex h-7 w-7 items-center justify-center hover:bg-[#EFECE5] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-[#E5E0D7] bg-[#F4F1EB] px-6 py-4 space-y-3">
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span>Stima totale</span>
                  <span className="tabular-nums">{formatEUR(subtotal)}</span>
                </div>
                <a
                  href={`https://wa.me/390212345678?text=${encodeURIComponent(
                    `Richiesta Materia Atelier:\n${cart
                      .map((i) => `${i.qty}x ${i.name} (${i.subtitle}) — ${formatEUR(i.price * i.qty)}`)
                      .join('\n')}\nTotale indicativo: ${formatEUR(subtotal)}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 bg-[#1D1C19] py-3 text-sm font-medium text-[#FAF8F4] hover:bg-[#32302B]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Invia riepilogo su WhatsApp</span>
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
