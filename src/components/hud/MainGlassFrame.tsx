import { Menu, Plus, Sparkles, X } from 'lucide-react';
import { GALLERY_ITEMS } from '../../data/studioData';
import {
  GalleryItem,
  LightingPresetId,
  RenderQualityMode,
  StudioHotspot,
  StudioView,
} from '../../types/studio';
import { GalleryCarousel3D } from './GalleryCarousel3D';
import { InspectorPanel } from './InspectorPanel';
import { ServicesOverlay } from './ServicesOverlay';

interface MainGlassFrameProps {
  activeView: StudioView;
  onSelectView: (view: StudioView, e?: React.MouseEvent) => void;
  presetId: LightingPresetId;
  onChangePreset: (id: LightingPresetId) => void;
  exposureSlider: number;
  onChangeExposure: (val: number) => void;
  dofEnabled: boolean;
  onToggleDof: () => void;
  renderQuality: RenderQualityMode;
  onChangeRenderQuality: (mode: RenderQualityMode) => void;
  onExport4K: () => void;
  exportStatus: string | null;
  onBookNow: (packageId?: string, e?: React.MouseEvent) => void;
  onOpenLightbox: (item: GalleryItem) => void;
  selectedHotspot: StudioHotspot | null;
  onSelectHotspot: (spot: StudioHotspot | null) => void;
  onToggleMobileNav: () => void;
}

export function MainGlassFrame({
  activeView,
  onSelectView,
  presetId,
  onChangePreset,
  exposureSlider,
  onChangeExposure,
  dofEnabled,
  onToggleDof,
  renderQuality,
  onChangeRenderQuality,
  onExport4K,
  exportStatus,
  onBookNow,
  onOpenLightbox,
  selectedHotspot,
  onSelectHotspot,
  onToggleMobileNav,
}: MainGlassFrameProps) {
  const isTourMode = activeView === 'tour';
  const isClearStage = activeView === 'home' || activeView === 'tour';

  return (
    <div
      className={`relative flex-1 transition-all duration-500 ${
        isTourMode ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Stepped Top-Right 3D Ganga Photo Studio Badge Notch */}
      <div className="pointer-events-auto absolute -top-4 right-3 z-30 flex items-center gap-2.5 rounded-2xl border border-cyan-200/25 bg-slate-900/80 px-3 py-2 shadow-[0_12px_32px_rgba(0,0,0,0.65),0_0_20px_rgba(56,232,255,0.14)] backdrop-blur-xl sm:right-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-fuchsia-500 font-display text-xs font-bold text-white shadow-[0_0_16px_rgba(56,232,255,0.45)]">
          3D
        </div>
        <div className="leading-tight pr-1">
          <div className="text-xs font-semibold text-white">Ganga</div>
          <div className="text-[10px] text-slate-300/85">Octane 4K Studio</div>
        </div>
      </div>

      {/* Main Spatial Viewport Frame (crystal-clear in Home & Tour so 3D PBR textures & DoF remain tack-sharp) */}
      <div
        className={`relative flex h-full min-h-[420px] sm:min-h-[490px] w-full flex-col justify-between overflow-hidden rounded-[28px] p-4 sm:p-6 transition-all duration-500 ${
          isClearStage
            ? 'border border-cyan-200/20 bg-slate-950/5 shadow-[0_24px_60px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)]'
            : 'glass-panel'
        }`}
      >
        {/* Top Window Navigation Strip */}
        <div className="pointer-events-auto relative z-20 flex items-center justify-between pr-36 sm:pr-44">
          <div className="flex items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={onToggleMobileNav}
              aria-label="Open menu"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-200 transition hover:border-cyan-300/60 hover:text-white"
            >
              <Menu className="h-4 w-4" />
            </button>

            <nav aria-label="Top frame tabs" className="flex items-center gap-4 sm:gap-7">
              {[
                { id: 'home' as StudioView, label: 'Home' },
                { id: 'tour' as StudioView, label: 'Photo Studio' },
                { id: 'gallery' as StudioView, label: 'Gallery' },
              ].map((tab) => {
                const active = activeView === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={(e) => onSelectView(tab.id, e)}
                    className={`relative py-1 text-xs sm:text-sm font-medium transition ${
                      active ? 'text-white' : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {tab.label}
                    {active && (
                      <span className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-cyan-300 shadow-[0_0_10px_#38e8ff]" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Center Viewport Area */}
        <div className="relative flex flex-1 items-center justify-between gap-4 py-3">
          {/* Left / Center Dynamic Stage Content */}
          <div className="relative flex h-full flex-1 flex-col items-center justify-center">
            {activeView === 'home' && (
              <>
                <GalleryCarousel3D
                  mode="preview"
                  onOpenLightbox={onOpenLightbox}
                  onEnterGallery={(e) => onSelectView('gallery', e)}
                />
                {/* Center floating prompt placed cleanly beneath the hero camera */}
                <div className="pointer-events-none mt-auto mb-0.5 flex flex-col items-center text-center">
                  <span className="rounded-full border border-cyan-300/25 bg-slate-950/65 px-3 py-1 text-[10px] font-medium tracking-[0.18em] text-cyan-200/90 backdrop-blur-md uppercase">
                    Interactive 3D Stage • Move Pointer to Tilt
                  </span>
                </div>
              </>
            )}

            {activeView === 'gallery' && (
              <GalleryCarousel3D
                mode="full"
                onOpenLightbox={onOpenLightbox}
                onEnterGallery={(e) => onSelectView('gallery', e)}
              />
            )}

            {activeView === 'services' && (
              <ServicesOverlay onBookPackage={(pkgId, e) => onBookNow(pkgId, e)} />
            )}

            {activeView === 'tour' && (
              <div className="pointer-events-none relative flex h-full w-full flex-col justify-between">
                <div className="pointer-events-auto self-start rounded-full border border-cyan-300/35 bg-slate-950/70 px-3.5 py-1.5 text-[11px] font-medium tracking-wider text-cyan-100 backdrop-blur-md">
                  <Sparkles className="mr-1.5 inline h-3.5 w-3.5 text-cyan-300" />
                  Drag to orbit 3D studio • Click glowing nodes to inspect gear
                </div>

                {/* Selected 3D Hotspot Info Card */}
                {selectedHotspot && (
                  <div className="pointer-events-auto max-w-sm self-start rounded-2xl border border-cyan-300/45 bg-slate-950/85 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.85),0_0_24px_rgba(56,232,255,0.2)] backdrop-blur-xl">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-cyan-300">
                          {selectedHotspot.subtitle}
                        </div>
                        <h3 className="font-display text-base font-semibold text-white">
                          {selectedHotspot.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectHotspot(null)}
                        aria-label="Close hotspot details"
                        className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                      {selectedHotspot.description}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {selectedHotspot.specs.map((spec) => (
                        <span
                          key={spec}
                          className="rounded-md border border-cyan-400/25 bg-cyan-400/10 px-2 py-0.5 text-[10px] text-cyan-100"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeView === 'contact' && (
              <div className="pointer-events-auto mx-auto grid w-full max-w-2xl gap-4 rounded-2xl border border-white/15 bg-slate-950/75 p-5 backdrop-blur-xl sm:grid-cols-2">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-300">
                    Visit Our Studio
                  </span>
                  <h2 className="mt-1 font-display text-xl font-semibold text-white">
                    Ganga Photo Studio
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    Bespoke portrait photography, neon editorial sets, commercial product bays, and fine-art printing with tethered live review.
                  </p>
                  <div className="mt-4 space-y-1.5 text-xs text-slate-200">
                    <div>
                      <span className="text-slate-400">Studio Hours:</span> Tue – Sun, 10:00 AM – 8:30 PM
                    </div>
                    <div>
                      <span className="text-slate-400">Email:</span> studio@gangaphotography.in
                    </div>
                    <div>
                      <span className="text-slate-400">Stage A:</span> 2400Ws Cyclorama &amp; Neon Bay
                    </div>
                  </div>
                </div>
                <div className="flex flex-col justify-between rounded-xl border border-cyan-300/20 bg-slate-900/60 p-4">
                  <div>
                    <div className="text-xs font-semibold text-white">Featured Showcase</div>
                    <div className="mt-2 flex items-center gap-3">
                      <img
                        src={GALLERY_ITEMS[2].image}
                        alt={GALLERY_ITEMS[2].title}
                        className="h-14 w-14 rounded-lg object-cover border border-white/20"
                      />
                      <div>
                        <div className="text-xs font-medium text-cyan-100">{GALLERY_ITEMS[2].title}</div>
                        <div className="text-[10px] text-slate-400">Dual-Gel Studio Session</div>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => onBookNow(undefined, e)}
                    className="glass-pill-active mt-4 w-full rounded-full py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:brightness-110"
                  >
                    Schedule a Studio Shoot
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Inspector Panel (Always functional, slides unobtrusively on Home/Tour/Gallery) */}
          {activeView !== 'services' && activeView !== 'contact' && (
            <div className="pointer-events-auto z-20">
              <InspectorPanel
                presetId={presetId}
                onChangePreset={onChangePreset}
                exposureSlider={exposureSlider}
                onChangeExposure={onChangeExposure}
                dofEnabled={dofEnabled}
                onToggleDof={onToggleDof}
                renderQuality={renderQuality}
                onChangeRenderQuality={onChangeRenderQuality}
                onExport4K={onExport4K}
                exportStatus={exportStatus}
                onContactClick={(e) => onSelectView('contact', e)}
              />
            </div>
          )}
        </div>

        {/* Bottom Glass Action Row matching frame_07 ("BOOK NOW" + "+" on left, "3D Interactive Gallery" on right) */}
        <div className="pointer-events-auto relative z-20 flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={(e) => onBookNow(undefined, e)}
              className="rounded-full bg-gradient-to-r from-cyan-400/90 to-sky-400/90 px-5 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-950 shadow-[0_0_22px_rgba(56,232,255,0.5)] transition hover:brightness-110 hover:scale-[1.03]"
            >
              BOOK NOW
            </button>
            <button
              type="button"
              aria-label="Quick custom session inquiry"
              onClick={(e) => onBookNow('signature-commercial', e)}
              className="glass-pill flex h-8 w-8 items-center justify-center rounded-full text-cyan-100 transition hover:border-cyan-300/75 hover:text-white"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={(e) =>
              onSelectView(activeView === 'gallery' ? 'tour' : 'gallery', e)
            }
            className="glass-pill rounded-full border-cyan-200/35 px-5 py-2 text-xs font-medium tracking-wide text-white shadow-[0_0_24px_rgba(56,232,255,0.22)] transition hover:border-cyan-300/80 hover:shadow-[0_0_28px_rgba(56,232,255,0.45)] sm:px-7 sm:text-sm"
          >
            {activeView === 'gallery' ? 'Enter 3D Virtual Tour' : '3D Interactive Gallery'}
          </button>
        </div>
      </div>
    </div>
  );
}
