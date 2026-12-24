import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SafeImage } from './SafeImage';

export interface Scroll3DSlide {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  meta: string;
  image: string;
}

interface Scroll3DShowcaseProps {
  id?: string;
  kicker: string;
  heading: string;
  description: string;
  slides: Scroll3DSlide[];
  theme: 'light' | 'dark';
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
}

/**
 * Silky 3D scroll-linked image gallery using compositor-only CSS transforms.
 * Works both on standard window scroll and inside scrollable preview frames.
 */
export function Scroll3DShowcase({
  id,
  kicker,
  heading,
  description,
  slides,
  theme,
  scrollContainerRef,
}: Scroll3DShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0); // 0..1 across section scroll runway
  const [manualIndex, setManualIndex] = useState<number | null>(null);
  const [pointerTilt, setPointerTilt] = useState({ rx: 0, ry: 0 });
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    let rafId = 0;

    const measure = () => {
      const el = sectionRef.current;
      if (!el) return;

      const container = scrollContainerRef?.current;
      const viewportH = container ? container.clientHeight : window.innerHeight;
      const rect = el.getBoundingClientRect();
      const containerTop = container ? container.getBoundingClientRect().top : 0;

      const relTop = rect.top - containerTop;
      const scrollable = Math.max(el.offsetHeight - viewportH, 1);
      const raw = -relTop / scrollable;
      const clamped = Math.max(0, Math.min(1, raw));

      setScrollProgress(clamped);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setManualIndex(null);
        measure();
      });
    };

    measure();
    const target: EventTarget = scrollContainerRef?.current || window;
    target.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      target.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [scrollContainerRef]);

  const maxIdx = Math.max(slides.length - 1, 1);
  // Active float position in 0..maxIdx
  const floatIndex = manualIndex !== null ? manualIndex : scrollProgress * maxIdx;
  const activeIndex = Math.round(floatIndex);
  const currentSlide = slides[Math.max(0, Math.min(slides.length - 1, activeIndex))];

  const handleStep = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(slides.length - 1, nextIdx));
    setManualIndex(clamped);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setPointerTilt({
      rx: Math.max(-7, Math.min(7, -ny * 12)),
      ry: Math.max(-9, Math.min(9, nx * 14)),
    });
  };

  const handlePointerLeave = () => {
    setPointerTilt({ rx: 0, ry: 0 });
  };

  const isDark = theme === 'dark';
  const displayFont = isDark ? 'font-pizzeria-display' : 'font-estetica-display';
  const textPrimary = isDark ? 'text-[#F4EFE6]' : 'text-[#1F1D1A]';
  const textMuted = isDark ? 'text-[#B4ACA1]' : 'text-[#5B564F]';
  const borderSubtle = isDark ? 'border-[#2E2924]' : 'border-[#DFDAD1]';
  const surfaceBg = isDark ? 'bg-[#171513]' : 'bg-[#EFECE6]';
  const accentText = isDark ? 'text-[#E36A47]' : 'text-[#4A5D4F]';
  const accentBar = isDark ? 'bg-[#D9532F]' : 'bg-[#4A5D4F]';

  return (
    <section
      id={id}
      ref={sectionRef}
      className={`relative w-full ${isDark ? 'bg-[#121110]' : 'bg-[#F7F5F2]'}`}
      style={{ minHeight: '165vh' }}
    >
      <div className="sticky top-12 lg:top-14 flex min-h-[calc(100vh-3.5rem)] flex-col justify-center py-8 sm:py-12 overflow-x-clip">
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          {/* Header Row */}
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between mb-8 sm:mb-10">
            <div className="max-w-xl">
              <p className={`text-xs font-medium tracking-wide ${accentText} mb-2`}>{kicker}</p>
              <h2
                className={`${displayFont} text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.08] ${textPrimary}`}
              >
                {heading}
              </h2>
            </div>
            <p className={`text-sm sm:text-base max-w-sm leading-relaxed ${textMuted}`}>
              {description}
            </p>
          </div>

          {/* 3D Perspective Stage */}
          <div
            className="perspective-stage relative h-[320px] sm:h-[400px] lg:h-[440px] w-full flex items-center justify-center touch-pan-y"
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
          >
            <div className="preserve-3d relative w-full h-full flex items-center justify-center">
              {slides.map((slide, idx) => {
                const delta = idx - floatIndex; // -2 .. +2
                const absDelta = Math.abs(delta);
                const isActive = absDelta < 0.45;

                const tx = prefersReducedMotion ? delta * 105 : delta * 58; // percentage offset
                const tz = prefersReducedMotion ? 0 : -Math.min(absDelta * 210, 420);
                const ry = prefersReducedMotion ? 0 : Math.max(-34, Math.min(34, -delta * 26));
                const rx = prefersReducedMotion ? 0 : isActive ? pointerTilt.rx : 2.5;
                const extraRy = prefersReducedMotion ? 0 : isActive ? pointerTilt.ry : 0;
                const scale = prefersReducedMotion
                  ? isActive
                    ? 1
                    : 0.9
                  : Math.max(0.74, 1 - absDelta * 0.16);
                const opacity = absDelta > 1.75 ? 0 : Math.max(0.32, 1 - absDelta * 0.42);
                const zIndex = Math.round(30 - absDelta * 10);

                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => handleStep(idx)}
                    aria-label={`Mostra immagine ${slide.step}: ${slide.title}`}
                    className={`backface-hidden group absolute w-[84%] sm:w-[68%] lg:w-[58%] h-full rounded-xl overflow-hidden border text-left focus-visible:outline-none focus-visible:ring-2 ${
                      isDark
                        ? 'border-[#332E29] focus-visible:ring-[#D9532F] shadow-[0_28px_70px_-24px_rgba(0,0,0,0.85)]'
                        : 'border-[#DDD7CD] focus-visible:ring-[#4A5D4F] shadow-[0_26px_60px_-26px_rgba(31,29,26,0.28)]'
                    } ${isActive ? 'cursor-default' : 'cursor-pointer'}`}
                    style={{
                      transform: `translate3d(${tx}%, 0, ${tz}px) rotateY(${ry + extraRy}deg) rotateX(${rx}deg) scale(${scale})`,
                      opacity,
                      zIndex,
                      transition:
                        manualIndex !== null || prefersReducedMotion
                          ? 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1), opacity 320ms ease'
                          : 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms ease',
                      willChange: 'transform, opacity',
                    }}
                  >
                    <SafeImage
                      src={slide.image}
                      alt={slide.title}
                      darkFallback={isDark}
                      fallbackLabel={slide.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    {/* Measured contrast scrim for crisp caption legibility */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 sm:p-7 flex flex-col gap-1">
                      <span className="text-xs font-medium text-white/80 tabular-nums">
                        {slide.step} · {slide.meta}
                      </span>
                      <span className={`${displayFont} text-xl sm:text-2xl lg:text-3xl font-semibold text-white`}>
                        {slide.title}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Caption + Interactive 3D Controls */}
          <div
            className={`mt-8 sm:mt-10 pt-5 border-t ${borderSubtle} flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between`}
          >
            <p className={`text-sm leading-relaxed max-w-xl ${textMuted}`}>{currentSlide.subtitle}</p>

            <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
              {/* Chapter selector tabs */}
              <div className={`flex items-center gap-1 p-1 rounded-lg ${surfaceBg}`} role="tablist" aria-label="Galleria 3D">
                {slides.map((slide, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => handleStep(idx)}
                      className={`px-3 py-1.5 text-xs font-medium tabular-nums rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selected
                          ? isDark
                            ? 'bg-[#D9532F] text-white'
                            : 'bg-[#1F1D1A] text-white'
                          : isDark
                          ? 'text-[#B4ACA1] hover:text-white'
                          : 'text-[#5B564F] hover:text-[#1F1D1A]'
                      }`}
                    >
                      {slide.step}
                    </button>
                  );
                })}
              </div>

              {/* Prev / Next arrows */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleStep(activeIndex - 1)}
                  disabled={activeIndex === 0}
                  aria-label="Immagine precedente"
                  className={`flex h-9 w-9 items-center justify-center rounded-lg border ${borderSubtle} transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                    isDark
                      ? 'text-[#F4EFE6] hover:bg-[#231F1C]'
                      : 'text-[#1F1D1A] hover:bg-[#EAE6DE]'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(activeIndex + 1)}
                  disabled={activeIndex === slides.length - 1}
                  aria-label="Immagine successiva"
                  className={`flex h-9 w-9 items-center justify-center rounded-lg border ${borderSubtle} transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                    isDark
                      ? 'text-[#F4EFE6] hover:bg-[#231F1C]'
                      : 'text-[#1F1D1A] hover:bg-[#EAE6DE]'
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Scroll depth progress bar */}
          <div className={`mt-4 h-[2px] w-full overflow-hidden rounded-full ${surfaceBg}`}>
            <div
              className={`h-full ${accentBar} transition-transform duration-150 origin-left`}
              style={{
                transform: `scaleX(${Math.max(0.08, (floatIndex + 0.01) / maxIdx)})`,
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
