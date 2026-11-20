export type WallpaperCategory = 'mesh' | 'waves' | 'geometric' | 'space';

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
  variant: number; // 0..3 sub-styles per engine
  seed: number;
  paletteId: string;
  colors: WallpaperColors;
  complexity: number; // 0.15 .. 1.0
  distortion: number; // 0.0 .. 1.0
  grain: number; // 0.0 .. 1.0
}

export interface ExportResolution {
  id: '1080p' | 'retina' | '4k' | 'ultrawide';
  label: string;
  shortLabel: string;
  width: number;
  height: number;
  aspect: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'info' | 'error';
}
