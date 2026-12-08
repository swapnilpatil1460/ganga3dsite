export type StudioView = 'home' | 'gallery' | 'services' | 'tour' | 'contact';

export type LightingPresetId =
  | 'cyber-studio'
  | 'daylight-pro'
  | 'golden-cinematic'
  | 'neon-noir';

export type RenderQualityMode = 'interactive' | 'octane-ultra';

export interface LightingPreset {
  id: LightingPresetId;
  name: string;
  kelvin: string;
  keyColor: string;
  rimColor: string;
  accentColor: string;
  backdropColor: string;
  floorColor: string;
  envIntensity: number;
  ambientIntensity: number;
  bloomIntensity: number;
  isLightBackdrop?: boolean;
  histogramCurve: number[];
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Astrophotography' | 'Landscape' | 'Portrait' | 'Architecture' | 'Fine Art';
  image: string;
  durationLabel: string;
  progress: number;
  cameraSpecs: string;
  location: string;
  description: string;
  accentGlow: string;
}

export interface StudioHotspot {
  id: string;
  title: string;
  subtitle: string;
  position: [number, number, number];
  description: string;
  specs: string[];
}

export interface ServicePackage {
  id: string;
  name: string;
  tagline: string;
  price: string;
  duration: string;
  deliverables: string[];
  featured?: boolean;
}

export interface SparkleBurst {
  id: number;
  x: number;
  y: number;
}
