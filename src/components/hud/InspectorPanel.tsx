import { Camera, ChevronDown, Sliders, Sparkles } from 'lucide-react';
import { LIGHTING_PRESETS } from '../../data/studioData';
import { LightingPreset, LightingPresetId, RenderQualityMode } from '../../types/studio';

interface InspectorPanelProps {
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
  onContactClick: (e?: React.MouseEvent) => void;
}

export function InspectorPanel({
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
  onContactClick,
}: InspectorPanelProps) {
  const preset: LightingPreset = LIGHTING_PRESETS[presetId];
  const presetList = Object.values(LIGHTING_PRESETS);

  const scaleFactor = 0.55 + (exposureSlider / 1000) * 0.5;
  const pts = preset.histogramCurve.map((val, idx) => {
    const x = (idx / (preset.histogramCurve.length - 1)) * 140;
    const y = 38 - Math.min(34, val * 0.34 * scaleFactor);
    return `${x},${y.toFixed(1)}`;
  });
  const areaPath = `M 0,38 L ${pts.join(' L ')} L 140,38 Z`;
  const linePath = `M ${pts.join(' L ')}`;

  return (
    <div className="glass-panel hidden xl:flex w-[212px] shrink-0 flex-col justify-between rounded-2xl p-3.5 text-slate-200">
      <div className="space-y-3">
        {/* Tone / Lighting Preset */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            <span>OCTANE LIGHTING</span>
            <Sliders className="h-3 w-3 text-cyan-300/80" />
          </div>
          <div className="relative">
            <select
              aria-label="Studio Lighting Preset"
              value={presetId}
              onChange={(e) => onChangePreset(e.target.value as LightingPresetId)}
              className="w-full appearance-none rounded-lg border border-white/15 bg-slate-900/80 px-2.5 py-1.5 pr-7 text-[11px] font-medium text-cyan-100 outline-none transition focus:border-cyan-300/70"
            >
              {presetList.map((p) => (
                <option key={p.id} value={p.id} className="bg-slate-900 text-slate-100">
                  {p.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cyan-300/80" />
          </div>
        </div>

        {/* Intensity / Exposure Slider */}
        <div>
          <div className="mb-1 flex items-center justify-between text-[10px] tracking-wider">
            <span className="text-slate-400">GI &amp; Rim Gain</span>
            <span className="font-mono text-[11px] font-medium text-cyan-200">{exposureSlider}</span>
          </div>
          <input
            type="range"
            aria-label="Lighting Intensity"
            min={150}
            max={1000}
            step={10}
            value={exposureSlider}
            onChange={(e) => onChangeExposure(Number(e.target.value))}
            className="cyber-slider w-full"
          />
        </div>

        {/* Live Tone Curve / Histogram Preview */}
        <div>
          <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-slate-400">
            <span>AGX CURVE</span>
            <span className="font-mono text-[9px] text-cyan-300/80">{preset.kelvin}</span>
          </div>
          <div className="overflow-hidden rounded-lg border border-white/10 bg-slate-950/75 p-2">
            <svg viewBox="0 0 140 40" className="h-9 w-full overflow-visible">
              <defs>
                <linearGradient id="histFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={preset.rimColor} stopOpacity="0.48" />
                  <stop offset="100%" stopColor={preset.rimColor} stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <path d={areaPath} fill="url(#histFill)" />
              <path
                d={linePath}
                fill="none"
                stroke={preset.rimColor}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* Cinema 4D / Octane Render Pipeline Toggles */}
        <div className="space-y-1.5 border-t border-white/10 pt-2.5">
          <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            <span>RENDER ENGINE</span>
            <Sparkles className="h-3 w-3 text-cyan-300/80" />
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onChangeRenderQuality('octane-ultra')}
              className={`rounded-lg px-2 py-1 text-[10px] font-medium transition ${
                renderQuality === 'octane-ultra'
                  ? 'border border-cyan-300/70 bg-cyan-400/20 text-white'
                  : 'border border-white/10 bg-slate-900/60 text-slate-400 hover:text-white'
              }`}
            >
              Octane Ultra
            </button>
            <button
              type="button"
              onClick={() => onChangeRenderQuality('interactive')}
              className={`rounded-lg px-2 py-1 text-[10px] font-medium transition ${
                renderQuality === 'interactive'
                  ? 'border border-cyan-300/70 bg-cyan-400/20 text-white'
                  : 'border border-white/10 bg-slate-900/60 text-slate-400 hover:text-white'
              }`}
            >
              Live 60fps
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleDof}
            className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-slate-900/60 px-2.5 py-1.5 text-[10px] text-slate-200 transition hover:border-cyan-300/45"
          >
            <span>Subtle Depth of Field</span>
            <span
              className={`rounded-full px-1.5 py-0.5 font-mono text-[9px] font-semibold ${
                dofEnabled ? 'bg-cyan-400/25 text-cyan-200' : 'bg-white/10 text-slate-400'
              }`}
            >
              {dofEnabled ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={onExport4K}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-cyan-300/45 bg-cyan-400/15 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-cyan-100 transition hover:bg-cyan-400/25 hover:text-white"
          >
            <Camera className="h-3 w-3 text-cyan-300" />
            <span>{exportStatus || 'Export 4K PNG'}</span>
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={onContactClick}
        className="glass-pill mt-3 w-full rounded-full py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-200 transition hover:border-cyan-300/70 hover:text-white"
      >
        CONTACT
      </button>
    </div>
  );
}
