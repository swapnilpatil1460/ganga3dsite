import { ChevronLeft, ChevronRight } from 'lucide-react';
import { StudioView } from '../../types/studio';

interface BottomNavDockProps {
  activeView: StudioView;
  onSelectView: (view: StudioView, e?: React.MouseEvent) => void;
}

const DOCK_TABS: Array<{ id: StudioView; label: string }> = [
  { id: 'gallery', label: 'PORTFOLIO' },
  { id: 'services', label: 'SERVICES' },
  { id: 'tour', label: '3D VIRTUAL TOUR' },
  { id: 'contact', label: 'CONTACT' },
];

export function BottomNavDock({ activeView, onSelectView }: BottomNavDockProps) {
  const currentIdx = DOCK_TABS.findIndex((t) => t.id === activeView);

  const handleStep = (dir: -1 | 1, e: React.MouseEvent) => {
    const startIdx = currentIdx === -1 ? 0 : currentIdx;
    const nextIdx = (startIdx + dir + DOCK_TABS.length) % DOCK_TABS.length;
    onSelectView(DOCK_TABS[nextIdx].id, e);
  };

  return (
    <nav
      aria-label="Bottom showcase modes"
      className="pointer-events-auto relative z-30 flex items-center justify-center gap-2 pb-3 pt-1 sm:gap-3 sm:pb-5"
    >
      <button
        type="button"
        aria-label="Previous studio mode"
        onClick={(e) => handleStep(-1, e)}
        className="glass-pill flex h-8 w-8 items-center justify-center rounded-full text-slate-300 transition hover:border-cyan-300/60 hover:text-white sm:h-9 sm:w-9"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5">
        {DOCK_TABS.map((tab) => {
          const isActive = activeView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={(e) => onSelectView(tab.id, e)}
              className={`rounded-full px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] transition-all duration-300 sm:px-5 sm:text-xs ${
                isActive
                  ? 'glass-pill-active text-white scale-[1.03]'
                  : 'glass-pill text-slate-300 hover:border-cyan-300/45 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        aria-label="Next studio mode"
        onClick={(e) => handleStep(1, e)}
        className="glass-pill flex h-8 w-8 items-center justify-center rounded-full text-slate-300 transition hover:border-cyan-300/60 hover:text-white sm:h-9 sm:w-9"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
