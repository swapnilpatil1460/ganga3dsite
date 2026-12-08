import { Check, Sparkles } from 'lucide-react';
import { SERVICE_PACKAGES } from '../../data/studioData';

interface ServicesOverlayProps {
  onBookPackage: (packageId: string, e?: React.MouseEvent) => void;
}

export function ServicesOverlay({ onBookPackage }: ServicesOverlayProps) {
  return (
    <div className="pointer-events-auto w-full max-w-4xl overflow-y-auto px-1 py-2 max-h-[360px] sm:max-h-none">
      <div className="mb-4 text-center">
        <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cyan-300">
          Studio Production Packages
        </span>
        <h2 className="mt-1 font-display text-lg font-semibold text-white sm:text-2xl">
          Crafted for Portraits, Brands &amp; Cinema
        </h2>
      </div>

      <div className="grid gap-3.5 md:grid-cols-3">
        {SERVICE_PACKAGES.map((pkg) => (
          <div
            key={pkg.id}
            className={`relative flex flex-col justify-between rounded-2xl border p-4 backdrop-blur-sm transition duration-300 hover:-translate-y-0.5 ${
              pkg.featured
                ? 'border-cyan-300/70 bg-gradient-to-b from-cyan-950/60 to-slate-950/85 shadow-[0_0_30px_rgba(56,232,255,0.2)]'
                : 'border-white/15 bg-slate-900/65 hover:border-cyan-300/45'
            }`}
          >
            {pkg.featured && (
              <div className="mb-2 inline-flex w-fit items-center gap-1 rounded-full bg-cyan-400/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-200 border border-cyan-300/40">
                <Sparkles className="h-3 w-3" /> Most Popular
              </div>
            )}

            <div>
              <h3 className="font-display text-sm font-semibold text-white sm:text-base">{pkg.name}</h3>
              <p className="mt-1 text-[11px] leading-snug text-slate-400">{pkg.tagline}</p>

              <div className="mt-3 flex items-baseline gap-2 border-y border-white/10 py-2">
                <span className="font-display text-xl font-bold text-cyan-200">{pkg.price}</span>
                <span className="text-[10px] uppercase tracking-wider text-slate-400">{pkg.duration}</span>
              </div>

              <ul className="mt-3 space-y-1.5">
                {pkg.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[11px] text-slate-200">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={(e) => onBookPackage(pkg.id, e)}
              className={`mt-4 w-full rounded-full py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition ${
                pkg.featured
                  ? 'glass-pill-active text-white hover:brightness-110'
                  : 'glass-pill text-cyan-100 hover:border-cyan-300/70 hover:text-white'
              }`}
            >
              Book Package
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
