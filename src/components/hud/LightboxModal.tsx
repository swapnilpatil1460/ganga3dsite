import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Aperture, Camera, ChevronLeft, ChevronRight, MapPin, X } from 'lucide-react';
import { GALLERY_ITEMS } from '../../data/studioData';
import { GalleryItem } from '../../types/studio';

interface LightboxModalProps {
  item: GalleryItem | null;
  onClose: () => void;
  onSelect: (item: GalleryItem) => void;
  onBookLook: () => void;
}

export function LightboxModal({ item, onClose, onSelect, onBookLook }: LightboxModalProps) {
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        const idx = GALLERY_ITEMS.findIndex((g) => g.id === item.id);
        onSelect(GALLERY_ITEMS[(idx + 1) % GALLERY_ITEMS.length]);
      }
      if (e.key === 'ArrowLeft') {
        const idx = GALLERY_ITEMS.findIndex((g) => g.id === item.id);
        onSelect(GALLERY_ITEMS[(idx - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose, onSelect]);

  const currentIdx = item ? GALLERY_ITEMS.findIndex((g) => g.id === item.id) : -1;

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={item.title}
            className="glass-panel relative grid w-full max-w-4xl overflow-hidden rounded-3xl md:grid-cols-[1.45fr_1fr]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close photo preview"
              className="absolute right-3 top-3 z-20 rounded-full border border-white/20 bg-slate-950/75 p-1.5 text-slate-200 hover:border-cyan-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Photo Showcase Side */}
            <div className="relative flex min-h-[280px] sm:min-h-[380px] items-center justify-center bg-slate-950">
              <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() =>
                  onSelect(GALLERY_ITEMS[(currentIdx - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length])
                }
                className="glass-pill absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-white hover:border-cyan-300"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => onSelect(GALLERY_ITEMS[(currentIdx + 1) % GALLERY_ITEMS.length])}
                className="glass-pill absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-white hover:border-cyan-300"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Metadata & EXIF Side */}
            <div className="flex flex-col justify-between p-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/35 bg-cyan-400/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-cyan-200">
                  <Aperture className="h-3 w-3" /> {item.category}
                </span>
                <h2 className="mt-3 font-display text-2xl font-semibold text-white">{item.title}</h2>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{item.description}</p>

                <div className="mt-5 space-y-2.5 rounded-2xl border border-white/10 bg-slate-900/60 p-3.5 text-xs">
                  <div className="flex items-center gap-2 text-cyan-100">
                    <Camera className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                    <span>{item.cameraSpecs}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-300">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                    <span>{item.location}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <button
                  type="button"
                  onClick={onBookLook}
                  className="glass-pill-active flex-1 rounded-full py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:brightness-110"
                >
                  Book This Look
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
