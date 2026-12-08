import { useCallback, useEffect, useRef, useState } from 'react';
import { Aperture, X } from 'lucide-react';
import { GALLERY_ITEMS, LIGHTING_PRESETS } from './data/studioData';
import {
  GalleryItem,
  LightingPresetId,
  RenderQualityMode,
  SparkleBurst,
  StudioHotspot,
  StudioView,
} from './types/studio';
import { soundFx } from './utils/soundFx';
import { StudioCanvas, StudioCanvasHandle } from './components/three/StudioCanvas';
import { TopHeader } from './components/hud/TopHeader';
import { SidebarDock } from './components/hud/SidebarDock';
import { MainGlassFrame } from './components/hud/MainGlassFrame';
import { BottomNavDock } from './components/hud/BottomNavDock';
import { BookingModal } from './components/hud/BookingModal';
import { LightboxModal } from './components/hud/LightboxModal';
import { CustomCursor } from './components/hud/CustomCursor';

export function App() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [introActive, setIntroActive] = useState(true);
  const [activeView, setActiveView] = useState<StudioView>('home');
  const [presetId, setPresetId] = useState<LightingPresetId>('cyber-studio');
  const [exposureSlider, setExposureSlider] = useState(780);
  const [dofEnabled, setDofEnabled] = useState(false);
  const [renderQuality, setRenderQuality] = useState<RenderQualityMode>('interactive');
  const [cleanRenderMode, setCleanRenderMode] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [cursorBursts, setCursorBursts] = useState<SparkleBurst[]>([]);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingPackageId, setBookingPackageId] = useState<string | undefined>(undefined);
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [selectedHotspot, setSelectedHotspot] = useState<StudioHotspot | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const canvasRef = useRef<StudioCanvasHandle | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    if (mq.matches) {
      setIntroActive(false);
    }
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  const triggerBurst = useCallback((e?: React.MouseEvent) => {
    setBurstKey((k) => k + 1);
    if (e) {
      const id = Date.now() + Math.random();
      setCursorBursts((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setCursorBursts((prev) => prev.filter((b) => b.id !== id));
      }, 650);
    }
  }, []);

  const handleSelectView = useCallback(
    (view: StudioView, e?: React.MouseEvent) => {
      soundFx.playGlassClick();
      triggerBurst(e);
      setActiveView(view);
      setMobileNavOpen(false);
      if (view !== 'tour') {
        setSelectedHotspot(null);
      }
    },
    [triggerBurst]
  );

  const handleBookNow = useCallback(
    (pkgId?: string, e?: React.MouseEvent) => {
      soundFx.playGlassClick();
      triggerBurst(e);
      setBookingPackageId(pkgId);
      setBookingOpen(true);
    },
    [triggerBurst]
  );

  const handleIntroComplete = useCallback(() => {
    setIntroActive(false);
    setBurstKey((k) => k + 1);
    soundFx.playShutterSnap();
  }, []);

  const handleReplayIntro = useCallback(() => {
    soundFx.playShutterSnap();
    setCleanRenderMode(false);
    setActiveView('home');
    setIntroActive(true);
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundFx.enabled = next;
      if (next) soundFx.playGlassClick();
      return next;
    });
  }, []);

  const handleExport4K = useCallback(async () => {
    if (!canvasRef.current || exportStatus) return;
    soundFx.playShutterSnap();
    setExportStatus('Rendering 4K...');
    try {
      await new Promise((r) => requestAnimationFrame(r));
      const res = await canvasRef.current.export4KRender();
      setExportStatus(`Saved ${res.width}×${res.height}`);
    } catch {
      setExportStatus('Export Failed');
    } finally {
      setTimeout(() => setExportStatus(null), 2600);
    }
  }, [exportStatus]);

  const activePreset = LIGHTING_PRESETS[presetId];
  const hideHud = introActive || cleanRenderMode;

  return (
    <div
      className={`relative flex h-screen w-screen flex-col justify-between overflow-hidden bg-[#0b1019] text-slate-100 ${
        reducedMotion ? '' : 'use-custom-cursor'
      }`}
    >
      {/* 3D WebGL Cinema 4D / Octane Spatial Scene */}
      <StudioCanvas
        ref={canvasRef}
        introActive={introActive}
        onIntroComplete={handleIntroComplete}
        view={activeView}
        preset={activePreset}
        exposureSlider={exposureSlider}
        burstKey={burstKey}
        selectedHotspot={selectedHotspot}
        onSelectHotspot={(spot) => {
          soundFx.playGlassClick();
          setSelectedHotspot(spot);
        }}
        reducedMotion={reducedMotion}
        dofEnabled={dofEnabled}
        renderQuality={renderQuality}
      />

      {/* Custom Vector Neon Cursor + Click Sparkles */}
      <CustomCursor bursts={cursorBursts} reducedMotion={reducedMotion} />

      {/* Top Masthead + Render Controls */}
      <TopHeader
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onReplayIntro={handleReplayIntro}
        introActive={introActive}
        cleanRenderMode={cleanRenderMode}
        onToggleCleanRender={() => {
          soundFx.playGlassClick();
          setCleanRenderMode((prev) => !prev);
        }}
        onExport4K={handleExport4K}
        exportStatus={exportStatus}
        isLightBackdrop={activePreset.isLightBackdrop}
      />

      {/* Intro Skip Overlay */}
      {introActive && (
        <div className="pointer-events-none fixed inset-0 z-40 flex flex-col items-center justify-end pb-12">
          <button
            type="button"
            onClick={handleIntroComplete}
            className="pointer-events-auto glass-pill flex items-center gap-2 rounded-full px-5 py-2 text-xs font-medium tracking-widest text-cyan-100 uppercase transition hover:border-cyan-300/70 hover:text-white"
          >
            <Aperture className="h-3.5 w-3.5 animate-spin text-cyan-300" />
            Enter 3D Studio
          </button>
        </div>
      )}

      {/* Main 3D Spatial HUD Workspace */}
      <main
        className={`hud-perspective relative z-20 mx-auto flex w-full max-w-[1260px] flex-1 items-center gap-4 px-3 py-2 sm:gap-6 sm:px-8 transition-all duration-500 ${
          hideHud ? 'pointer-events-none opacity-0 scale-95' : 'opacity-100 scale-100'
        }`}
      >
        <SidebarDock
          activeView={activeView}
          onSelectView={handleSelectView}
          onBookNow={(e) => handleBookNow(undefined, e)}
        />

        <MainGlassFrame
          activeView={activeView}
          onSelectView={handleSelectView}
          presetId={presetId}
          onChangePreset={(id) => {
            soundFx.playGlassClick();
            setPresetId(id);
          }}
          exposureSlider={exposureSlider}
          onChangeExposure={setExposureSlider}
          dofEnabled={dofEnabled}
          onToggleDof={() => {
            soundFx.playGlassClick();
            setDofEnabled((v) => !v);
          }}
          renderQuality={renderQuality}
          onChangeRenderQuality={(m) => {
            soundFx.playGlassClick();
            setRenderQuality(m);
          }}
          onExport4K={handleExport4K}
          exportStatus={exportStatus}
          onBookNow={handleBookNow}
          onOpenLightbox={(item) => {
            soundFx.playGlassClick();
            setLightboxItem(item);
          }}
          selectedHotspot={selectedHotspot}
          onSelectHotspot={setSelectedHotspot}
          onToggleMobileNav={() => setMobileNavOpen(true)}
        />
      </main>

      {/* Bottom Pedestal Pill Dock */}
      <div
        className={`transition-all duration-500 ${
          hideHud ? 'pointer-events-none opacity-0 translate-y-4' : 'opacity-100 translate-y-0'
        }`}
      >
        <BottomNavDock activeView={activeView} onSelectView={handleSelectView} />
      </div>

      {/* Mobile / Drawer Navigation Menu */}
      {mobileNavOpen && (
        <div
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-50 flex bg-slate-950/75 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-panel flex h-full w-64 flex-col justify-between p-5"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-bold tracking-wider text-white">
                  GANGA STUDIO
                </span>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Close menu"
                  className="rounded-full p-1 text-slate-300 hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-6 space-y-2">
                {(['home', 'gallery', 'services', 'tour', 'contact'] as StudioView[]).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={(e) => handleSelectView(v, e)}
                    className={`w-full rounded-xl px-3.5 py-2.5 text-left text-xs font-medium uppercase tracking-wider ${
                      activeView === v
                        ? 'glass-pill-active text-white'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {v === 'tour' ? '3D Virtual Tour' : v}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                setMobileNavOpen(false);
                handleBookNow(undefined, e);
              }}
              className="glass-pill-active w-full rounded-full py-2.5 text-xs font-semibold uppercase tracking-widest text-white"
            >
              BOOK NOW
            </button>
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      <LightboxModal
        item={lightboxItem}
        onClose={() => setLightboxItem(null)}
        onSelect={setLightboxItem}
        onBookLook={() => {
          setLightboxItem(null);
          setBookingOpen(true);
        }}
      />

      {/* Booking Modal */}
      <BookingModal
        open={bookingOpen}
        initialPackageId={bookingPackageId}
        onClose={() => setBookingOpen(false)}
      />

      {/* Preload gallery images discreetly */}
      <div className="hidden" aria-hidden="true">
        {GALLERY_ITEMS.map((g) => (
          <img key={g.id} src={g.image} alt="" />
        ))}
      </div>
    </div>
  );
}

export default App;
