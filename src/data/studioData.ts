import {
  GalleryItem,
  LightingPreset,
  LightingPresetId,
  ServicePackage,
  StudioHotspot,
} from '../types/studio';

export const LIGHTING_PRESETS: Record<LightingPresetId, LightingPreset> = {
  'cyber-studio': {
    id: 'cyber-studio',
    name: 'Octane Studio Rim 6500K',
    kelvin: '6500K',
    keyColor: '#eef8ff',
    rimColor: '#22e6ff',
    accentColor: '#e45cff',
    backdropColor: '#0b1019',
    floorColor: '#121926',
    envIntensity: 1.05,
    ambientIntensity: 0.42,
    bloomIntensity: 0.44,
    histogramCurve: [16, 28, 52, 76, 68, 90, 95, 58, 38, 22],
  },
  'daylight-pro': {
    id: 'daylight-pro',
    name: 'Minimalist Porcelain 5400K',
    kelvin: '5400K',
    keyColor: '#f8fafc',
    rimColor: '#38bdf8',
    accentColor: '#ec4899',
    backdropColor: '#aeb9c8',
    floorColor: '#9eaab9',
    envIntensity: 0.72,
    ambientIntensity: 0.34,
    bloomIntensity: 0.18,
    isLightBackdrop: true,
    histogramCurve: [24, 46, 72, 88, 94, 86, 74, 60, 42, 28],
  },
  'golden-cinematic': {
    id: 'golden-cinematic',
    name: 'Golden Sculpt 3800K',
    kelvin: '3800K',
    keyColor: '#fff1d6',
    rimColor: '#ff9248',
    accentColor: '#22e6ff',
    backdropColor: '#121015',
    floorColor: '#19151e',
    envIntensity: 1.0,
    ambientIntensity: 0.46,
    bloomIntensity: 0.42,
    histogramCurve: [20, 38, 58, 82, 92, 76, 60, 46, 30, 18],
  },
  'neon-noir': {
    id: 'neon-noir',
    name: 'Dual Gel Rim 4800K',
    kelvin: '4800K',
    keyColor: '#f4e8ff',
    rimColor: '#00f0ff',
    accentColor: '#ff3dc8',
    backdropColor: '#080912',
    floorColor: '#0d101d',
    envIntensity: 1.12,
    ambientIntensity: 0.36,
    bloomIntensity: 0.5,
    histogramCurve: [12, 22, 38, 70, 52, 88, 96, 72, 38, 20],
  },
};

const BASE = import.meta.env.BASE_URL;

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'milky-way',
    title: 'Alpine Milky Way',
    category: 'Astrophotography',
    image: `${BASE}images/gallery-milkyway.jpg`,
    durationLabel: '25s Exp',
    progress: 0.42,
    cameraSpecs: 'Sony A1 II • 14mm f/1.8 GM • ISO 3200',
    location: 'High Alpine Ridge',
    description:
      'Dual-exposure tracked night sky stacked cleanly against twilight mountain peaks with zero noise floor.',
    accentGlow: '#38e8ff',
  },
  {
    id: 'basalt-falls',
    title: 'Basalt Waterfall',
    category: 'Landscape',
    image: `${BASE}images/gallery-waterfall.jpg`,
    durationLabel: '0.4s ND',
    progress: 0.56,
    cameraSpecs: 'Nikon Z9 • 24-70mm f/2.8 S • f/11',
    location: 'Skogafoss Canyon',
    description:
      'Silky water motion frozen in dynamic contrast against mossy emerald cliffs and rising mist.',
    accentGlow: '#7dd3fc',
  },
  {
    id: 'neon-portrait',
    title: 'Chroma Neon Profile',
    category: 'Portrait',
    image: `${BASE}images/gallery-neon-portrait.jpg`,
    durationLabel: '1/250s Sync',
    progress: 0.68,
    cameraSpecs: 'Hasselblad X2D 100C • 90mm f/2.5V',
    location: 'Ganga Stage A — Studio',
    description:
      'Sculpted dual-gel cyan and magenta rim lighting capturing razor-sharp skin iridescence in our main studio bay.',
    accentGlow: '#d946ef',
  },
  {
    id: 'alpine-river',
    title: 'Golden Valley Rapids',
    category: 'Landscape',
    image: `${BASE}images/gallery-alpine-river.jpg`,
    durationLabel: 'HDR RAW',
    progress: 0.74,
    cameraSpecs: 'Canon EOS R5 • 28-70mm f/2 L • ISO 100',
    location: 'Sunrise Pine Valley',
    description:
      'Rich golden sunrise warmth balanced against glacial blue currents and subtle mist drifting off river stones.',
    accentGlow: '#fbbf24',
  },
  {
    id: 'misty-forest',
    title: 'Misty Timberline',
    category: 'Fine Art',
    image: `${BASE}images/gallery-misty-forest.jpg`,
    durationLabel: '16-Bit TIFF',
    progress: 0.35,
    cameraSpecs: 'Leica SL3 • 50mm Summilux f/1.4',
    location: 'Cloudline Reserve',
    description:
      'Atmospheric cool teal forest layers separated by slow-moving dawn fog and soft directional canopy light.',
    accentGlow: '#2dd4bf',
  },
  {
    id: 'city-night',
    title: 'Twilight Boulevard',
    category: 'Architecture',
    image: `${BASE}images/gallery-city-night.jpg`,
    durationLabel: '2.5s Trail',
    progress: 0.81,
    cameraSpecs: 'Sony A7R V • 35mm f/1.4 GM • f/8',
    location: 'Heritage District',
    description:
      'Long-exposure urban light ribbons threading beneath cobalt twilight skies and illuminated historic facades.',
    accentGlow: '#f59e0b',
  },
];

export const STUDIO_HOTSPOTS: StudioHotspot[] = [
  {
    id: 'cyclorama',
    title: 'Seamless Cyclorama Bay',
    subtitle: '14ft Motorized Infinity Backdrop',
    position: [0.48, 0.45, -0.55],
    description:
      'Curved seamless white paper & matte cyclorama wall engineered for shadow-free fashion lookbooks, full-body portraits, and commercial product sweeps.',
    specs: ['14ft Seamless Roll Rig', 'Color-neutral 98 CRI Reflectance', 'Motorized Drop Switcher'],
  },
  {
    id: 'softbox-rig',
    title: 'Dual Strobe Softbox Array',
    subtitle: '2400Ws High-Speed Sync Lighting',
    position: [-0.88, 0.52, 0.15],
    description:
      'Twin precision octabox and vertical strip modifiers on heavy C-stands with overhead track spots for split neon, clamshell, or dramatic rim setups.',
    specs: ['Dual 120cm Octaboxes', 'RGBWW Gel Tubes + Track Spots', '1/8000s HSS Radio Sync'],
  },
  {
    id: 'camera-station',
    title: 'Tethered Camera Station',
    subtitle: 'Medium Format & Full-Frame Rigs',
    position: [0.22, 0.32, 0.65],
    description:
      'Live tethered Capture One preview station allowing clients to review framing, color grading, and sharpest focus in real time during every shoot.',
    specs: ['100MP Medium Format + 61MP FF', '4K Color-Calibrated Client Monitor', 'Carbon Geared Tripod Heads'],
  },
  {
    id: 'portrait-wall',
    title: 'Signature Exhibition Wall',
    subtitle: 'Exposed Brick & Framed Prints',
    position: [-1.15, 0.62, -0.45],
    description:
      'Textured acoustic gallery wall displaying archival museum prints alongside an alternate warm brick backdrop for lifestyle and editorial sessions.',
    specs: ['Archival Hahnemuhle Prints', 'Acoustic Matte Concrete & Brick', 'Instant Set Reconfiguration'],
  },
];

export const SERVICE_PACKAGES: ServicePackage[] = [
  {
    id: 'neon-portrait',
    name: 'Studio Portrait & Editorial',
    tagline: 'Sculpted lighting on seamless or neon cyber sets',
    price: '₹14,999',
    duration: '2 Hours • Stage A',
    deliverables: [
      '25 retouched high-res editorial images',
      '3 custom lighting setups (Daylight, Neon, B&W)',
      'Live tethered Capture One client preview',
      '48-hour express digital gallery delivery',
    ],
  },
  {
    id: 'signature-commercial',
    name: '3D Spatial & Brand Shoot',
    tagline: 'Complete studio production for products, artists & brands',
    price: '₹29,999',
    duration: 'Half Day • Full Studio',
    featured: true,
    deliverables: [
      '60 color-graded commercial & lifestyle frames',
      '360° interactive turntable / spatial showcase cuts',
      'Dedicated lighting director + custom gel choreography',
      'Print-ready TIFFs + social vertical crops',
    ],
  },
  {
    id: 'cinema-wedding',
    name: 'Signature Pre-Wedding & Cinema',
    tagline: 'Editorial storytelling across studio & outdoor locations',
    price: '₹54,999',
    duration: 'Full Day • Dual Crew',
    deliverables: [
      '120+ master retouched photographs',
      '4K slow-motion teaser film + color LUT grade',
      'Astrophotography / twilight architectural portraits',
      'Fine-art museum album design included',
    ],
  },
];
