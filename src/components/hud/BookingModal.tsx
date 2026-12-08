import { FormEvent, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, CheckCircle2, Sparkles, X } from 'lucide-react';
import { SERVICE_PACKAGES } from '../../data/studioData';

interface BookingModalProps {
  open: boolean;
  initialPackageId?: string;
  onClose: () => void;
}

export function BookingModal({ open, initialPackageId, onClose }: BookingModalProps) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [packageId, setPackageId] = useState(initialPackageId || SERVICE_PACKAGES[1].id);
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (initialPackageId) setPackageId(initialPackageId);
  }, [initialPackageId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={resetAndClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Book Studio Session"
            className="glass-panel relative w-full max-w-lg rounded-3xl p-6 text-slate-100"
          >
            <button
              type="button"
              onClick={resetAndClose}
              aria-label="Close booking dialog"
              className="absolute right-4 top-4 rounded-full border border-white/15 bg-white/5 p-1.5 text-slate-300 hover:border-cyan-300/60 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {submitted ? (
              <div className="flex flex-col items-center py-6 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-cyan-300/50 bg-cyan-400/15 text-cyan-300 shadow-[0_0_24px_rgba(56,232,255,0.4)]">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold text-white">
                  Session Request Received
                </h3>
                <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-300">
                  Thank you, <span className="font-semibold text-cyan-200">{name || 'Guest'}</span>. Our studio producer at{' '}
                  <span className="text-white">Ganga Photo Studio</span> has queued your{' '}
                  <span className="text-cyan-200">
                    {SERVICE_PACKAGES.find((p) => p.id === packageId)?.name}
                  </span>{' '}
                  inquiry{date ? ` for ${date}` : ''}.
                </p>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="glass-pill-active mt-6 rounded-full px-7 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white"
                >
                  Back to Studio
                </button>
              </div>
            ) : (
              <>
                <div className="mb-5">
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-300">
                    <Sparkles className="h-3.5 w-3.5" /> Ganga Photo Studio
                  </div>
                  <h2 className="mt-1 font-display text-xl font-semibold text-white">
                    Book Your Studio Session
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Reserve Stage A (Cyclorama &amp; Neon Rig) or schedule an outdoor editorial shoot.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3.5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-300">Your Name</label>
                      <input
                        required
                        type="text"
                        placeholder="Aarav Sharma"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-slate-900/75 px-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-cyan-300/70"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-300">Phone or Email</label>
                      <input
                        required
                        type="text"
                        placeholder="+91 98XXX XXXXX"
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-slate-900/75 px-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-cyan-300/70"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-300">Session Package</label>
                      <select
                        value={packageId}
                        onChange={(e) => setPackageId(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-slate-900/75 px-3 py-2 text-xs text-cyan-100 outline-none focus:border-cyan-300/70"
                      >
                        {SERVICE_PACKAGES.map((pkg) => (
                          <option key={pkg.id} value={pkg.id} className="bg-slate-900">
                            {pkg.name} ({pkg.price})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-300">Preferred Date</label>
                      <div className="relative">
                        <input
                          type="date"
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                          className="w-full rounded-xl border border-white/15 bg-slate-900/75 px-3 py-2 text-xs text-white outline-none focus:border-cyan-300/70"
                        />
                        <Calendar className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] text-slate-300">
                      Lighting / Creative Notes
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Neon cyberpunk portrait look, outfit changes, or commercial product specs..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-slate-900/75 px-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-cyan-300/70"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={resetAndClose}
                      className="rounded-full border border-white/15 px-4 py-2 text-xs text-slate-300 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="glass-pill-active rounded-full px-6 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:brightness-110"
                    >
                      Confirm Request
                    </button>
                  </div>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
