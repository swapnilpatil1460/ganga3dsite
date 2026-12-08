import { Aperture, Download, Eye, EyeOff, Volume2, VolumeX } from 'lucide-react';

interface TopHeaderProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onReplayIntro: () => void;
  introActive: boolean;
  cleanRenderMode: boolean;
  onToggleCleanRender: () => void;
  onExport4K: () => void;
  exportStatus: string | null;
  isLightBackdrop?: boolean;
}

export function TopHeader({
  soundEnabled,
  onToggleSound,
  onReplayIntro,
  introActive,
  cleanRenderMode,
  onToggleCleanRender,
  onExport4K,
  exportStatus,
  isLightBackdrop = false,
}: TopHeaderProps) {
  return (
    <header className="pointer-events-none relative z-30 flex w-full items-start justify-center pt-3 sm:pt-5 px-4">
      {/* Studio masthead framed by viewfinder corner reticles */}
      <div
        className={`relative flex flex-col items-center px-8 py-1.5 sm:px-14 transition-opacity duration-500 ${
          cleanRenderMode ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <span
          aria-hidden="true"
          className={`absolute left-0 top-0 h-3.5 w-3.5 border-l-2 border-t-2 ${
            isLightBackdrop
              ? 'border-slate-700/70'
              : 'border-cyan-300/80 shadow-[0_0_8px_rgba(56,232,255,0.65)]'
          }`}
        />
        <span
          aria-hidden="true"
          className={`absolute right-0 top-0 h-3.5 w-3.5 border-r-2 border-t-2 ${
            isLightBackdrop
              ? 'border-slate-700/70'
              : 'border-cyan-300/80 shadow-[0_0_8px_rgba(56,232,255,0.65)]'
          }`}
        />

        <h1
          className={`font-display text-center text-lg font-semibold uppercase tracking-[0.14em] sm:text-2xl md:text-[30px] ${
            isLightBackdrop ? 'text-slate-900' : 'text-slate-100 cyber-text-glow'
          }`}
        >
          GANGA PHOTO STUDIO
        </h1>
        <p
          className={`mt-0.5 text-center text-[10px] font-semibold uppercase tracking-[0.26em] sm:text-xs ${
            isLightBackdrop ? 'text-sky-700' : 'text-cyan-300'
          }`}
        >
          U KNOW PHOTOGRAPHY
        </p>
      </div>

      {/* Top-right Render & Studio Controls */}
      <div className="pointer-events-auto absolute right-4 top-3 flex items-center gap-2 sm:right-6 sm:top-5">
        {!introActive && (
          <>
            <button
              type="button"
              onClick={onExport4K}
              title="Render and download 3840×2160 4K PNG"
              className="glass-pill flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-wider text-cyan-200 transition hover:border-cyan-300/75 hover:text-white"
            >
              <Download className="h-3.5 w-3.5 text-cyan-300" />
              <span className="hidden sm:inline">{exportStatus || '4K Render'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleCleanRender}
              title={cleanRenderMode ? 'Show Studio HUD' : 'Pure 3D Render View (Hide HUD)'}
              className={`glass-pill flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium tracking-wider transition ${
                cleanRenderMode
                  ? 'glass-pill-active text-white'
                  : 'text-cyan-100/90 hover:border-cyan-300/65 hover:text-white'
              }`}
            >
              {cleanRenderMode ? (
                <Eye className="h-3.5 w-3.5 text-cyan-200" />
              ) : (
                <EyeOff className="h-3.5 w-3.5 text-cyan-300" />
              )}
              <span className="hidden md:inline">{cleanRenderMode ? 'Show HUD' : 'Pure 3D'}</span>
            </button>

            {!cleanRenderMode && (
              <button
                type="button"
                onClick={onReplayIntro}
                title="Replay 3D Lens Aperture Intro"
                className="glass-pill flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium tracking-wider text-cyan-100/90 transition hover:border-cyan-300/65 hover:text-white"
              >
                <Aperture className="h-3.5 w-3.5 text-cyan-300" />
                <span className="hidden lg:inline">Replay Lens</span>
              </button>
            )}
          </>
        )}

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute spatial sound effects' : 'Enable spatial sound effects'}
          title={soundEnabled ? 'Sound On' : 'Sound Off'}
          className="glass-pill flex h-8 w-8 items-center justify-center rounded-full text-cyan-200 transition hover:border-cyan-300/65 hover:text-white"
        >
          {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5 text-slate-400" />}
        </button>
      </div>
    </header>
  );
}
