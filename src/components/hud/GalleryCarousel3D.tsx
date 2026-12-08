import { useState } from 'react';
import { motion } from 'framer-motion';
import { Maximize2, MoreHorizontal, Pause, Play, Volume2 } from 'lucide-react';
import { GALLERY_ITEMS } from '../../data/studioData';
import { GalleryItem } from '../../types/studio';

interface GalleryCarousel3DProps {
  mode: 'preview' | 'full';
  onOpenLightbox: (item: GalleryItem) => void;
  onEnterGallery: (e?: React.MouseEvent) => void;
}

const CATEGORIES = ['All', 'Astrophotography', 'Landscape', 'Portrait', 'Architecture', 'Fine Art'] as const;

export function GalleryCarousel3D({
  mode,
  onOpenLightbox,
  onEnterGallery,
}: GalleryCarousel3DProps) {
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [activeIndex, setActiveIndex] = useState(2); // Neon Portrait / center hero default
  const [playingId, setPlayingId] = useState<string | null>(null);

  const filtered =
    selectedCategory === 'All'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === selectedCategory);

  const safeIndex = Math.min(activeIndex, Math.max(0, filtered.length - 1));

  if (mode === 'preview') {
    // Subtle flanking gallery cards positioned at the outer edges so the 3D hero camera stays crisp & unobstructed
    const leftCard = GALLERY_ITEMS[0];
    const rightCard = GALLERY_ITEMS[2];
    return (
      <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-1 sm:px-3">
        {[
          { item: leftCard, tilt: 'rotateY(22deg) translateZ(-60px)' },
          { item: rightCard, tilt: 'rotateY(-22deg) translateZ(-60px)' },
        ].map(({ item, tilt }, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={(e) => onEnterGallery(e)}
            style={{ transform: tilt }}
            className="pointer-events-auto hidden md:flex w-[142px] lg:w-[164px] flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-900/55 p-1.5 opacity-60 backdrop-blur-md transition duration-300 hover:opacity-100 hover:border-cyan-300/60 hover:scale-105"
          >
            <div className="mb-1.5 flex items-center gap-1 px-1">
              <span className="h-1.5 w-1.5 rounded-full bg-white/70" />
              <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
              <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
            </div>
            <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-950">
              <img
                src={item.image}
                alt={item.title}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="mt-2 flex items-center justify-between px-1 text-[10px] text-cyan-100/80">
              <span className="truncate">{item.title}</span>
              <span className="text-[9px] text-cyan-300">{idx === 0 ? 'RAW' : '4K'}</span>
            </div>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="relative z-20 flex h-full w-full flex-col items-center justify-between py-2">
      {/* Category Filters */}
      <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 px-2">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                setActiveIndex(0);
              }}
              className={`rounded-full px-3 py-1 text-[10px] font-medium tracking-wider transition ${
                active
                  ? 'bg-cyan-400/25 border border-cyan-300/70 text-cyan-100 shadow-[0_0_12px_rgba(56,232,255,0.3)]'
                  : 'border border-white/10 bg-slate-900/50 text-slate-300 hover:border-white/25 hover:text-white'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* 3D Tilted Media Player Card Fan */}
      <div className="relative flex w-full flex-1 items-center justify-center overflow-visible py-2">
        <div
          className="relative flex h-[270px] sm:h-[310px] w-full items-center justify-center"
          style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
        >
          {filtered.map((item, idx) => {
            const offset = idx - safeIndex;
            const absOffset = Math.abs(offset);
            if (absOffset > 2) return null;

            const isCenter = offset === 0;
            const translateX = offset * 175;
            const translateZ = isCenter ? 75 : -absOffset * 70;
            const rotateY = offset * -18;
            const scale = isCenter ? 1.06 : Math.max(0.76, 1 - absOffset * 0.12);
            const opacity = isCenter ? 1 : Math.max(0.45, 0.88 - absOffset * 0.22);
            const isPlaying = playingId === item.id;

            return (
              <motion.div
                key={item.id}
                animate={{
                  x: translateX,
                  z: translateZ,
                  rotateY,
                  scale,
                  opacity,
                }}
                transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                onClick={() => {
                  if (isCenter) {
                    onOpenLightbox(item);
                  } else {
                    setActiveIndex(idx);
                  }
                }}
                style={{ zIndex: 20 - absOffset }}
                className={`pointer-events-auto absolute flex w-[210px] sm:w-[255px] cursor-pointer flex-col overflow-hidden rounded-2xl border p-2.5 backdrop-blur-xl transition-shadow ${
                  isCenter
                    ? 'border-cyan-300/75 bg-slate-900/80 shadow-[0_24px_60px_rgba(0,0,0,0.85),0_0_32px_rgba(56,232,255,0.3)]'
                    : 'border-white/20 bg-slate-900/60 shadow-[0_18px_40px_rgba(0,0,0,0.6)] hover:border-cyan-300/45'
                }`}
              >
                {/* Window Chrome Dots matching reference video cards */}
                <div className="mb-2 flex items-center justify-between px-1">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-white/85" />
                    <span className="h-2 w-2 rounded-full bg-white/50" />
                    <span className="h-2 w-2 rounded-full bg-white/30" />
                  </div>
                  <button
                    type="button"
                    aria-label={`Inspect ${item.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenLightbox(item);
                    }}
                    className="rounded p-0.5 text-slate-300 hover:bg-white/10 hover:text-cyan-200"
                  >
                    <Maximize2 className="h-3 w-3" />
                  </button>
                </div>

                {/* Card Photography Viewport */}
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-950">
                  <img
                    src={item.image}
                    alt={item.title}
                    className={`h-full w-full object-cover transition-transform duration-700 ${
                      isPlaying ? 'scale-110' : 'hover:scale-105'
                    }`}
                  />
                  {isCenter && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent p-2.5">
                      <div className="text-xs font-semibold text-white">{item.title}</div>
                      <div className="text-[10px] text-cyan-200/85">{item.cameraSpecs}</div>
                    </div>
                  )}
                </div>

                {/* Media Scrubber Footer matching frame_10 */}
                <div className="mt-2.5 flex items-center gap-2 px-1">
                  <button
                    type="button"
                    aria-label={isPlaying ? 'Pause showcase' : 'Preview motion'}
                    onClick={(e) => {
                      e.stopPropagation();
                      setPlayingId(isPlaying ? null : item.id);
                    }}
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:border-cyan-300/70"
                  >
                    {idx % 2 === 0 && !isCenter ? (
                      <Volume2 className="h-3 w-3 text-cyan-200" />
                    ) : isPlaying ? (
                      <Pause className="h-3 w-3 text-cyan-200" />
                    ) : (
                      <Play className="h-3 w-3 translate-x-[0.5px] text-cyan-200" />
                    )}
                  </button>

                  {/* Glowing progress scrubber */}
                  <div className="relative flex flex-1 items-center">
                    <div className="h-1 w-full rounded-full bg-white/15">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-sky-200 shadow-[0_0_8px_rgba(56,232,255,0.8)]"
                        style={{ width: `${Math.round(item.progress * 100)}%` }}
                      />
                    </div>
                    <span
                      className="absolute h-2.5 w-2.5 -translate-x-1/2 rounded-full border border-cyan-200 bg-white shadow-[0_0_8px_#38e8ff]"
                      style={{ left: `${Math.round(item.progress * 100)}%` }}
                    />
                  </div>

                  <button
                    type="button"
                    aria-label={`Open ${item.title} details`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenLightbox(item);
                    }}
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 hover:text-white"
                  >
                    <MoreHorizontal className="h-3 w-3" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Carousel dots */}
      <div className="pointer-events-auto flex items-center gap-1.5">
        {filtered.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            aria-label={`Focus ${item.title}`}
            onClick={() => setActiveIndex(idx)}
            className={`h-1.5 rounded-full transition-all ${
              idx === safeIndex ? 'w-6 bg-cyan-300 shadow-[0_0_8px_#38e8ff]' : 'w-1.5 bg-white/25 hover:bg-white/50'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
