import { useState } from 'react';
import { EsteticaDemo } from './components/estetica/EsteticaDemo';
import { DemoHub, EmbedModal } from './components/hub/DemoHub';
import { type ActiveDemo, DemoToolbar, type PreviewDevice } from './components/hub/DemoToolbar';
import { MateriaDemo } from './components/materia/MateriaDemo';
import { PizzeriaDemo } from './components/pizzeria/PizzeriaDemo';

function getInitialRoute(): { demo: ActiveDemo; embedded: boolean } {
  if (typeof window === 'undefined') return { demo: 'hub', embedded: false };
  const params = new URLSearchParams(window.location.search);
  const demoParam = params.get('demo')?.toLowerCase();
  const embedParam = params.get('embed') === '1';

  if (demoParam === 'estetica' || demoParam === 'estetista') {
    return { demo: 'estetica', embedded: embedParam };
  }
  if (demoParam === 'pizzeria') {
    return { demo: 'pizzeria', embedded: embedParam };
  }
  if (demoParam === 'materia' || demoParam === 'atelier') {
    return { demo: 'materia', embedded: embedParam };
  }
  return { demo: 'hub', embedded: embedParam };
}

export default function App() {
  const initial = getInitialRoute();
  const [activeDemo, setActiveDemo] = useState<ActiveDemo>(initial.demo);
  const [isEmbedded] = useState(initial.embedded);
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [embedOpen, setEmbedOpen] = useState(false);

  const handleSelectDemo = (next: ActiveDemo) => {
    setActiveDemo(next);
    const url = new URL(window.location.href);
    if (next === 'hub') {
      url.searchParams.delete('demo');
    } else {
      url.searchParams.set('demo', next);
    }
    window.history.replaceState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const showPhoneFrame = !isEmbedded && activeDemo !== 'hub' && device === 'mobile';
  const iframeSrc =
    activeDemo !== 'hub' ? `${window.location.pathname}?demo=${activeDemo}&embed=1` : '';

  const pageBg = showPhoneFrame
    ? 'bg-[#E5E3DC]'
    : activeDemo === 'pizzeria'
    ? 'bg-[#121110]'
    : activeDemo === 'materia'
    ? 'bg-[#FAF8F4]'
    : 'bg-[#F7F5F2]';

  const iframeTitle =
    activeDemo === 'estetica'
      ? 'Anteprima mobile Atelier Luce'
      : activeDemo === 'pizzeria'
      ? 'Anteprima mobile Forno Vivo'
      : 'Anteprima mobile Materia Atelier';

  return (
    <div className="min-h-screen w-full">
      {activeDemo === 'hub' ? (
        <DemoHub
          onOpenDemo={(demo) => handleSelectDemo(demo)}
          onOpenEmbed={() => setEmbedOpen(true)}
        />
      ) : (
        <div className={`min-h-screen flex flex-col ${pageBg}`}>
          {!isEmbedded && (
            <DemoToolbar
              activeDemo={activeDemo}
              device={device}
              onSelectDemo={handleSelectDemo}
              onChangeDevice={setDevice}
              onOpenEmbed={() => setEmbedOpen(true)}
            />
          )}

          {showPhoneFrame ? (
            <div className="flex-1 flex flex-col items-center justify-start py-6 px-4">
              <p className="mb-3 text-xs font-medium text-[#57534C]">
                Anteprima smartphone reale (390 px) — scorri e testa i moduli dentro lo schermo
              </p>
              <div className="w-[410px] max-w-full rounded-[42px] border-[10px] border-[#1A1918] bg-[#1A1918] shadow-[0_32px_80px_-24px_rgba(20,20,19,0.5)] overflow-hidden">
                <div className="flex h-6 items-center justify-center bg-[#1A1918]">
                  <span className="h-1.5 w-16 rounded-full bg-white/20" />
                </div>
                <iframe
                  key={iframeSrc}
                  src={iframeSrc}
                  title={iframeTitle}
                  className="block h-[750px] w-full rounded-b-[28px] border-0 bg-white"
                />
              </div>
            </div>
          ) : activeDemo === 'estetica' ? (
            <EsteticaDemo isEmbedded={isEmbedded} />
          ) : activeDemo === 'pizzeria' ? (
            <PizzeriaDemo isEmbedded={isEmbedded} />
          ) : (
            <MateriaDemo isEmbedded={isEmbedded} />
          )}
        </div>
      )}

      <EmbedModal open={embedOpen} onClose={() => setEmbedOpen(false)} />
    </div>
  );
}
