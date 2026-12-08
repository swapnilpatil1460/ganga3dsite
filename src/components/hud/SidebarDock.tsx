import { Box, Home, Images, Layers, Mail } from 'lucide-react';
import { StudioView } from '../../types/studio';

interface SidebarDockProps {
  activeView: StudioView;
  onSelectView: (view: StudioView, e?: React.MouseEvent) => void;
  onBookNow: (e?: React.MouseEvent) => void;
}

const NAV_ITEMS: Array<{
  id: StudioView;
  label: string;
  sublabel?: string;
  icon: typeof Home;
}> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'gallery', label: 'Portfolio', sublabel: '3D Gallery', icon: Images },
  { id: 'services', label: 'Services', icon: Layers },
  { id: 'tour', label: '3D Tour', icon: Box },
  { id: 'contact', label: 'Contact', icon: Mail },
];

export function SidebarDock({ activeView, onSelectView, onBookNow }: SidebarDockProps) {
  return (
    <aside
      aria-label="Studio navigation"
      className="glass-panel hidden lg:flex w-[168px] shrink-0 flex-col justify-between rounded-[26px] p-3.5 transition-transform duration-500"
      style={{
        transform: 'rotateY(10deg) translateZ(24px)',
      }}
    >
      <div className="space-y-1.5 pt-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={(e) => onSelectView(item.id, e)}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-400/25 via-cyan-500/15 to-transparent border border-cyan-300/45 text-white shadow-[0_0_18px_rgba(56,232,255,0.22)]'
                  : 'border border-transparent text-slate-300/85 hover:border-white/10 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-lg transition-colors ${
                  isActive
                    ? 'bg-cyan-400/25 text-cyan-200'
                    : 'bg-white/5 text-slate-400 group-hover:text-cyan-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
              <div className="leading-tight">
                <div className="text-xs font-medium tracking-wide">{item.label}</div>
                {item.sublabel && (
                  <div className="text-[9px] tracking-wider text-cyan-300/75">{item.sublabel}</div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="pt-4 pb-1">
        <button
          type="button"
          onClick={onBookNow}
          className="glass-pill w-full rounded-full py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan-100 transition hover:border-cyan-300/70 hover:shadow-[0_0_20px_rgba(56,232,255,0.4)] hover:text-white"
        >
          BOOK NOW
        </button>
      </div>
    </aside>
  );
}
