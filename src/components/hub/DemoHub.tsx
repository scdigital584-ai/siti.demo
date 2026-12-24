import { ArrowUpRight, Check, Code2, Copy, X } from 'lucide-react';
import { useState } from 'react';
import { MEDIA } from '../../data/demoData';
import { SafeImage } from '../shared/SafeImage';
import type { ActiveDemo } from './DemoToolbar';

interface DemoHubProps {
  onOpenDemo: (demo: Exclude<ActiveDemo, 'hub'>) => void;
  onOpenEmbed: () => void;
}

export function DemoHub({ onOpenDemo, onOpenEmbed }: DemoHubProps) {
  return (
    <div className="min-h-screen bg-[#F5F4F1] text-[#141413] flex flex-col">
      {/* Three-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-[#E2DFD9] bg-[#F5F4F1]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-5 sm:px-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="text-lg font-semibold tracking-tight text-[#141413] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sezione Demo
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534C]">
            <a href="#progetti" className="hover:text-[#141413] transition-colors whitespace-nowrap shrink-0">
              Progetti
            </a>
            <button
              type="button"
              onClick={() => onOpenDemo('estetica')}
              className="hover:text-[#141413] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Estetista
            </button>
            <button
              type="button"
              onClick={() => onOpenDemo('pizzeria')}
              className="hover:text-[#141413] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Pizzeria
            </button>
            <button
              type="button"
              onClick={() => onOpenDemo('materia')}
              className="hover:text-[#141413] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Materia
            </button>
          </nav>

          <button
            type="button"
            onClick={onOpenEmbed}
            className="inline-flex items-center gap-2 rounded-lg bg-[#141413] px-4 py-2 text-xs sm:text-sm font-medium text-[#F5F4F1] hover:bg-[#2C2A27] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Code2 className="w-4 h-4" />
            <span>Codice embed</span>
          </button>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-7xl px-5 sm:px-8 pt-12 pb-10 sm:pt-16 sm:pb-14">
          <div className="max-w-3xl">
            <p className="text-sm font-medium text-[#4A5D4F] mb-3">
              Anteprime interattive pronte per i tuoi clienti
            </p>
            <h1 className="text-[clamp(2.2rem,4.5vw,3.5rem)] font-semibold tracking-tight leading-[1.06] text-[#141413] mb-5">
              Tre siti demo completi, fluidi su desktop e smartphone
            </h1>
            <p className="text-base sm:text-lg text-[#57534C] leading-relaxed max-w-2xl">
              Esplora tre esperienze reali: centro estetico con calendario e WhatsApp, pizzeria contemporanea con menu ordinabile e scorrimento 3D, atelier di design con configuratore 3D interattivo.
            </p>
          </div>
        </section>

        {/* Showcase Grid — Balanced 3-Column Layout */}
        <section id="progetti" className="mx-auto max-w-7xl px-5 sm:px-8 pb-20">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 items-stretch">
            {/* Demo 01: Estetista */}
            <article className="group flex flex-col rounded-2xl border border-[#DFDBD3] bg-white overflow-hidden transition-shadow duration-300 hover:shadow-[0_24px_50px_-28px_rgba(20,20,19,0.22)]">
              <button
                type="button"
                onClick={() => onOpenDemo('estetica')}
                className="relative aspect-[16/10] w-full overflow-hidden bg-[#EAE6DE] cursor-pointer text-left"
              >
                <SafeImage
                  src={MEDIA.esteticaHero}
                  alt="Interno del centro estetico Atelier Luce"
                  fallbackLabel="Atelier Luce"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/65 to-transparent" />
                <span className="absolute bottom-3.5 left-4 text-xs font-medium text-white/90">
                  Demo 01 · Estetista
                </span>
              </button>

              <div className="flex flex-1 flex-col p-6">
                <h2 className="font-estetica-display text-3xl font-semibold text-[#1F1D1A] leading-tight mb-2">
                  Atelier Luce
                </h2>
                <p className="text-sm text-[#57534C] leading-relaxed mb-5">
                  Centro estetico con galleria 3D a scorrimento, listino trattamenti filtrabile, calendario prenotazioni live e reminder WhatsApp.
                </p>

                <div className="text-xs text-[#5B564F] border-t border-[#ECE9E2] pt-3.5 mb-5">
                  Calendario live · Reminder WhatsApp · Galleria 3D
                </div>

                <div className="mt-auto">
                  <button
                    type="button"
                    onClick={() => onOpenDemo('estetica')}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#4A5D4F] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#3D4D41] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Apri demo Estetista</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>

            {/* Demo 02: Pizzeria */}
            <article className="group flex flex-col rounded-2xl border border-[#2A2622] bg-[#141311] text-[#F4EFE6] overflow-hidden transition-shadow duration-300 hover:shadow-[0_24px_50px_-28px_rgba(20,20,19,0.45)]">
              <button
                type="button"
                onClick={() => onOpenDemo('pizzeria')}
                className="relative aspect-[16/10] w-full overflow-hidden bg-[#1D1B18] cursor-pointer text-left"
              >
                <SafeImage
                  src={MEDIA.pizzeriaHero}
                  alt="Forno a legna contemporaneo di Forno Vivo"
                  darkFallback
                  fallbackLabel="Forno Vivo"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/75 to-transparent" />
                <span className="absolute bottom-3.5 left-4 text-xs font-medium text-white/90">
                  Demo 02 · Pizzeria
                </span>
              </button>

              <div className="flex flex-1 flex-col p-6">
                <h2 className="font-pizzeria-display text-3xl font-semibold text-[#F4EFE6] leading-tight mb-2">
                  Forno Vivo
                </h2>
                <p className="text-sm text-[#C2B9AC] leading-relaxed mb-5">
                  Pizzeria contemporanea con scorrimento 3D, menu personalizzabile (impasto ed extra), carrello ordini e prenotazione tavolo.
                </p>

                <div className="text-xs text-[#A89F93] border-t border-[#2A2622] pt-3.5 mb-5">
                  Scorrimento 3D · Menu &amp; carrello · Tavoli
                </div>

                <div className="mt-auto">
                  <button
                    type="button"
                    onClick={() => onOpenDemo('pizzeria')}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#D9532F] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#C24726] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Apri demo Pizzeria</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>

            {/* Demo 03: Materia Atelier */}
            <article className="group flex flex-col rounded-2xl border border-[#DDD7CD] bg-[#FAF8F4] text-[#1D1C19] overflow-hidden transition-shadow duration-300 hover:shadow-[0_24px_50px_-28px_rgba(20,20,19,0.22)] md:col-span-2 lg:col-span-1">
              <button
                type="button"
                onClick={() => onOpenDemo('materia')}
                className="relative aspect-[16/10] w-full overflow-hidden bg-[#EAE5DC] cursor-pointer text-left"
              >
                <SafeImage
                  src={MEDIA.materiaHero}
                  alt="Vaso scultoreo in marmo di Materia Atelier"
                  fallbackLabel="Materia Atelier"
                  className="h-full w-full object-cover object-right transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/60 to-transparent" />
                <span className="absolute bottom-3.5 left-4 text-xs font-medium text-white/90">
                  Demo 03 · Atelier Design
                </span>
              </button>

              <div className="flex flex-1 flex-col p-6">
                <h2 className="font-estetica-display text-3xl font-semibold text-[#1D1C19] leading-tight mb-2">
                  Materia Atelier
                </h2>
                <p className="text-sm text-[#57534C] leading-relaxed mb-5">
                  Atelier di oggetti in pietra recuperata con configuratore 3D interattivo (materiali, misure, vista esplosa) e preventivo rapido.
                </p>

                <div className="text-xs text-[#5B564F] border-t border-[#E5E0D7] pt-3.5 mb-5">
                  Configuratore 3D · Vista esplosa · Preventivo
                </div>

                <div className="mt-auto">
                  <button
                    type="button"
                    onClick={() => onOpenDemo('materia')}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1D1C19] px-4 py-2.5 text-sm font-medium text-[#FAF8F4] hover:bg-[#32302B] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Apri demo Materia</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E2DFD9] py-6">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6B665E]">
          <span>Ogni demo supporta l’anteprima telefono integrata e l’embed diretto via iframe.</span>
          <span>3 demo pronte per i tuoi clienti</span>
        </div>
      </footer>
    </div>
  );
}

interface EmbedModalProps {
  open: boolean;
  onClose: () => void;
}

export function EmbedModal({ open, onClose }: EmbedModalProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!open) return null;

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://tuodominio.it';

  const snippets = [
    {
      id: 'estetica',
      title: 'Embed diretto — Demo Estetista (Atelier Luce)',
      note: 'Parametro ?demo=estetica&embed=1 nasconde la barra di navigazione superiore.',
      code: `<iframe src="${baseUrl}/?demo=estetica&embed=1" title="Demo Estetista - Atelier Luce" style="width:100%;height:780px;border:0;border-radius:16px;" loading="lazy"></iframe>`,
    },
    {
      id: 'pizzeria',
      title: 'Embed diretto — Demo Pizzeria (Forno Vivo)',
      note: 'Parametro ?demo=pizzeria&embed=1 mostra direttamente la pizzeria a tutto schermo.',
      code: `<iframe src="${baseUrl}/?demo=pizzeria&embed=1" title="Demo Pizzeria - Forno Vivo" style="width:100%;height:780px;border:0;border-radius:16px;" loading="lazy"></iframe>`,
    },
    {
      id: 'materia',
      title: 'Embed diretto — Demo Design (Materia Atelier)',
      note: 'Parametro ?demo=materia&embed=1 include il configuratore 3D interattivo.',
      code: `<iframe src="${baseUrl}/?demo=materia&embed=1" title="Demo Design - Materia Atelier" style="width:100%;height:780px;border:0;border-radius:16px;" loading="lazy"></iframe>`,
    },
    {
      id: 'hub',
      title: 'Embed intera sezione Demo (tutte e 3)',
      note: 'Include lo switcher tra le tre demo e il tasto anteprima telefono.',
      code: `<iframe src="${baseUrl}/" title="Sezione Demo Interattive" style="width:100%;height:820px;border:0;border-radius:16px;" loading="lazy"></iframe>`,
    },
  ];

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="embed-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[#F5F4F1] text-[#141413] border border-[#DDD8CE] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E2DFD9] px-6 py-4">
          <h2 id="embed-modal-title" className="text-lg font-semibold">
            Integra le demo nel tuo sito aziendale
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi finestra"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#57534C] hover:bg-[#E7E4DC] hover:text-[#141413] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5 space-y-5">
          <p className="text-sm text-[#57534C] leading-relaxed">
            Copia il blocco HTML qui sotto e incollalo nella sezione <strong>Demo</strong> del tuo sito web. Puoi pubblicare le tre anteprime insieme oppure separatamente con il parametro <code className="px-1.5 py-0.5 rounded bg-[#E7E4DC] text-xs font-mono">embed=1</code>.
          </p>

          {snippets.map((item) => {
            const copied = copiedId === item.id;
            return (
              <div key={item.id} className="space-y-2 pb-4 border-b border-[#E6E2DA] last:border-b-0 last:pb-0">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-semibold text-[#141413]">{item.title}</h3>
                    <p className="text-xs text-[#6B665E]">{item.note}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(item.id, item.code)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4CFC5] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] hover:bg-[#EBE8E1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#3F6B4C]" />
                        <span>Copiato</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copia</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-lg bg-[#1A1918] p-3 text-xs font-mono text-[#E8E5DF] leading-relaxed">
                  {item.code}
                </pre>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
