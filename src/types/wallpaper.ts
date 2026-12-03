export type WallpaperCategory =
  | 'mesh'
  | 'waves'
  | 'geometric'
  | 'space'
  | 'architecture'
  | 'matte'
  | 'landscapes'
  | 'editorial3d'
  | 'swiss'
  | 'oled'
  | 'film'
  | 'scenery'
  | 'abstract'
  | 'fun';

export type CollectionGroup = 'all' | 'scenery' | 'abstract' | 'fun' | 'minimal' | 'dark';

export type CategoryFilter = 'all' | WallpaperCategory;

export interface WallpaperColors {
  background: string;
  primary: string;
  secondary: string;
  accent: string;
}

export interface ColorPalette {
  id: string;
  name: string;
  colors: WallpaperColors;
}

export interface WallpaperConfig {
  id: string;
  name: string;
  subtitle: string;
  category: WallpaperCategory;
  variant: number; // 0..5 sub-styles per engine
  seed: number;
  paletteId: string;
  colors: WallpaperColors;
  complexity: number; // 0.15 .. 1.0
  distortion: number; // 0.0 .. 1.0
  grain: number; // 0.0 .. 1.0
}

export interface ExportResolution {
  id: 'retina-16' | 'retina' | '4k' | 'ultrawide' | '1080p';
  label: string;
  shortLabel: string;
  badge: string;
  width: number;
  height: number;
  aspect: string;
  isRetina?: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'info' | 'error';
}
