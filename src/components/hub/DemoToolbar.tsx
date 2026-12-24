import { ArrowLeft, Code2, Monitor, Smartphone } from 'lucide-react';

export type ActiveDemo = 'hub' | 'estetica' | 'pizzeria';
export type PreviewDevice = 'desktop' | 'mobile';

interface DemoToolbarProps {
  activeDemo: Exclude<ActiveDemo, 'hub'>;
  device: PreviewDevice;
  onSelectDemo: (demo: ActiveDemo) => void;
  onChangeDevice: (device: PreviewDevice) => void;
  onOpenEmbed: () => void;
}

/**
 * Slim showcase bar (40px on mobile, 44px on desktop) designed to sit above
 * each demo when presenting to potential clients inside the agency "Demo" section.
 */
export function DemoToolbar({
  activeDemo,
  device,
  onSelectDemo,
  onChangeDevice,
  onOpenEmbed,
}: DemoToolbarProps) {
  return (
    <div className="sticky top-0 z-50 flex h-10 lg:h-11 w-full items-center justify-between gap-2 bg-[#141413] px-3 sm:px-5 text-[#F5F4F1] border-b border-white/10">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={() => onSelectDemo('hub')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E5E3DC] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Tutte le demo</span>
        </button>

        <span aria-hidden="true" className="hidden sm:inline text-white/25">
          |
        </span>

        <div className="hidden sm:flex items-center gap-1 rounded-md bg-white/10 p-0.5">
          <button
            type="button"
            onClick={() => onSelectDemo('estetica')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeDemo === 'estetica'
                ? 'bg-white text-[#141413]'
                : 'text-white/75 hover:text-white'
            }`}
          >
            Estetista
          </button>
          <button
            type="button"
            onClick={() => onSelectDemo('pizzeria')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeDemo === 'pizzeria'
                ? 'bg-white text-[#141413]'
                : 'text-white/75 hover:text-white'
            }`}
          >
            Pizzeria
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {/* Mobile switch visible on narrow viewports */}
        <button
          type="button"
          onClick={() => onSelectDemo(activeDemo === 'estetica' ? 'pizzeria' : 'estetica')}
          className="sm:hidden px-2.5 py-1 text-xs font-medium rounded bg-white/10 text-white hover:bg-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {activeDemo === 'estetica' ? 'Vedi Pizzeria' : 'Vedi Estetista'}
        </button>

        {/* Desktop/Mobile live frame preview toggle (shown on desktop screens) */}
        <div className="hidden lg:flex items-center gap-0.5 rounded-md bg-white/10 p-0.5" role="group" aria-label="Anteprima dispositivo">
          <button
            type="button"
            onClick={() => onChangeDevice('desktop')}
            aria-label="Vista desktop"
            aria-pressed={device === 'desktop'}
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              device === 'desktop' ? 'bg-white text-[#141413]' : 'text-white/75 hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Desktop</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeDevice('mobile')}
            aria-label="Vista telefono"
            aria-pressed={device === 'mobile'}
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              device === 'mobile' ? 'bg-white text-[#141413]' : 'text-white/75 hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Telefono</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenEmbed}
          className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#E5E3DC] border border-white/20 rounded hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Integra nel sito</span>
        </button>
      </div>
    </div>
  );
}
