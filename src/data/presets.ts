import {
  ColorPalette,
  ExportResolution,
  WallpaperCategory,
  WallpaperConfig,
} from '../types/wallpaper';

export const EXPORT_RESOLUTIONS: ExportResolution[] = [
  {
    id: '4k',
    label: '4K UHD',
    shortLabel: '3840 × 2160',
    width: 3840,
    height: 2160,
    aspect: '16:9',
  },
  {
    id: 'retina',
    label: 'MacBook Retina',
    shortLabel: '3024 × 1964',
    width: 3024,
    height: 1964,
    aspect: '16:10',
  },
  {
    id: 'ultrawide',
    label: 'Ultrawide QHD',
    shortLabel: '3440 × 1440',
    width: 3440,
    height: 1440,
    aspect: '21:9',
  },
  {
    id: '1080p',
    label: '1080p Full HD',
    shortLabel: '1920 × 1080',
    width: 1920,
    height: 1080,
    aspect: '16:9',
  },
];

export const CATEGORY_META: Record<
  WallpaperCategory,
  {
    label: string;
    shortLabel: string;
    variants: string[];
    accentGradient: string;
    badgeClass: string;
    dotColor: string;
  }
> = {
  mesh: {
    label: 'Mesh Gradients',
    shortLabel: 'Mesh',
    variants: ['Silk Aurora', 'Obsidian Fluid', 'Chromatic Fold', 'Solar Melt'],
    accentGradient: 'from-violet-500 via-fuchsia-500 to-pink-500',
    badgeClass: 'text-fuchsia-200 bg-fuchsia-500/20 border-fuchsia-400/35',
    dotColor: '#d946ef',
  },
  waves: {
    label: 'Abstract Waves',
    shortLabel: 'Waves',
    variants: ['Contour Elevation', 'Silk Ribbons', 'Acoustic Ridges', 'Tidal Layers'],
    accentGradient: 'from-emerald-400 via-teal-400 to-cyan-500',
    badgeClass: 'text-emerald-200 bg-emerald-500/20 border-emerald-400/35',
    dotColor: '#10b981',
  },
  geometric: {
    label: 'Geometric',
    shortLabel: 'Geometric',
    variants: ['Neon Horizon', 'Isometric Prisms', 'Glassmorphic Rings', 'Crystal Facets'],
    accentGradient: 'from-rose-500 via-orange-500 to-amber-400',
    badgeClass: 'text-amber-200 bg-amber-500/20 border-amber-400/35',
    dotColor: '#f59e0b',
  },
  space: {
    label: 'Space',
    shortLabel: 'Space',
    variants: ['Planetary Horizon', 'Deep Nebula', 'Solar Eclipse', 'Event Horizon'],
    accentGradient: 'from-sky-400 via-blue-500 to-indigo-500',
    badgeClass: 'text-sky-200 bg-sky-500/20 border-sky-400/35',
    dotColor: '#38bdf8',
  },
};

export const CURATED_PALETTES: ColorPalette[] = [
  {
    id: 'midnight-obsidian',
    name: 'Midnight Obsidian',
    colors: {
      background: '#06070c',
      primary: '#1d4ed8',
      secondary: '#6366f1',
      accent: '#38bdf8',
    },
  },
  {
    id: 'sunset-vapor',
    name: 'Sunset Vapor',
    colors: {
      background: '#0c0612',
      primary: '#9d174d',
      secondary: '#f43f5e',
      accent: '#fb923c',
    },
  },
  {
    id: 'emerald-aurora',
    name: 'Emerald Aurora',
    colors: {
      background: '#050b0a',
      primary: '#047857',
      secondary: '#10b981',
      accent: '#6ee7b7',
    },
  },
  {
    id: 'arctic-minimal',
    name: 'Arctic Minimal',
    colors: {
      background: '#090d14',
      primary: '#334155',
      secondary: '#94a3b8',
      accent: '#e2e8f0',
    },
  },
  {
    id: 'ultraviolet-prism',
    name: 'Ultraviolet Prism',
    colors: {
      background: '#080510',
      primary: '#5b21b6',
      secondary: '#c026d3',
      accent: '#22d3ee',
    },
  },
  {
    id: 'cyber-neon',
    name: 'Cyber Neon',
    colors: {
      background: '#070412',
      primary: '#db2777',
      secondary: '#7c3aed',
      accent: '#00f5d4',
    },
  },
  {
    id: 'amber-dusk',
    name: 'Amber Dusk',
    colors: {
      background: '#0b0806',
      primary: '#92400e',
      secondary: '#ea580c',
      accent: '#fde047',
    },
  },
  {
    id: 'sakura-bloom',
    name: 'Sakura Bloom',
    colors: {
      background: '#0d060c',
      primary: '#be185d',
      secondary: '#f472b6',
      accent: '#fde68a',
    },
  },
  {
    id: 'tropical-reef',
    name: 'Tropical Reef',
    colors: {
      background: '#040c10',
      primary: '#0284c7',
      secondary: '#14b8a6',
      accent: '#facc15',
    },
  },
  {
    id: 'crimson-velvet',
    name: 'Crimson Velvet',
    colors: {
      background: '#0a0507',
      primary: '#881337',
      secondary: '#e11d48',
      accent: '#fda4af',
    },
  },
  {
    id: 'cobalt-zenith',
    name: 'Cobalt Zenith',
    colors: {
      background: '#040812',
      primary: '#0f766e',
      secondary: '#0284c7',
      accent: '#a5f3fc',
    },
  },
];

const POETIC_PREFIXES: Record<WallpaperCategory, string[]> = {
  mesh: ['Velvet', 'Luminous', 'Liquid', 'Chromatic', 'Silk', 'Ethereal', 'Aether', 'Opalescent'],
  waves: ['Alpine', 'Harmonic', 'Tidal', 'Stratified', 'Canyon', 'Kinetic', 'Sonar', 'Meridian'],
  geometric: ['Monolith', 'Vector', 'Refracted', 'Hyperion', 'Lattice', 'Isometric', 'Obsidian', 'Prism'],
  space: ['Kepler', 'Solstice', 'Apogee', 'Nebula', 'Corona', 'Zenith', 'Orbital', 'Singularity'],
};

const POETIC_SUFFIXES: Record<WallpaperCategory, string[]> = {
  mesh: ['Drift', 'Veil', 'Bloom', 'Flow', 'Current', 'Aura', 'Mirage', 'Fold'],
  waves: ['Contours', 'Ribbons', 'Ridges', 'Strata', 'Swell', 'Echo', 'Topography', 'Crest'],
  geometric: ['Grid', 'Matrix', 'Rings', 'Shards', 'Horizon', 'Cubes', 'Axis', 'Vault'],
  space: ['Horizon', 'Veil', 'Eclipse', 'Drift', 'Halo', 'Expanse', 'Rim', 'Core'],
};

function paletteColors(id: string) {
  const found = CURATED_PALETTES.find((p) => p.id === id) ?? CURATED_PALETTES[0];
  return { ...found.colors };
}

export function createInitialWallpapers(): WallpaperConfig[] {
  return [
    {
      id: 'preset-mesh-0',
      name: 'Velvet Aurora',
      subtitle: 'Silk Aurora',
      category: 'mesh',
      variant: 0,
      seed: 1042,
      paletteId: 'cyber-neon',
      colors: paletteColors('cyber-neon'),
      complexity: 0.56,
      distortion: 0.52,
      grain: 0.22,
    },
    {
      id: 'preset-waves-0',
      name: 'Meridian Contours',
      subtitle: 'Contour Elevation',
      category: 'waves',
      variant: 0,
      seed: 2817,
      paletteId: 'emerald-aurora',
      colors: paletteColors('emerald-aurora'),
      complexity: 0.62,
      distortion: 0.45,
      grain: 0.18,
    },
    {
      id: 'preset-space-0',
      name: 'Kepler Horizon',
      subtitle: 'Planetary Horizon',
      category: 'space',
      variant: 0,
      seed: 4096,
      paletteId: 'tropical-reef',
      colors: paletteColors('tropical-reef'),
      complexity: 0.55,
      distortion: 0.4,
      grain: 0.16,
    },
    {
      id: 'preset-geo-0',
      name: 'Hyperion Grid',
      subtitle: 'Neon Horizon',
      category: 'geometric',
      variant: 0,
      seed: 3319,
      paletteId: 'sunset-vapor',
      colors: paletteColors('sunset-vapor'),
      complexity: 0.58,
      distortion: 0.38,
      grain: 0.2,
    },
    {
      id: 'preset-mesh-1',
      name: 'Obsidian Fluid',
      subtitle: 'Obsidian Fluid',
      category: 'mesh',
      variant: 1,
      seed: 5512,
      paletteId: 'ultraviolet-prism',
      colors: paletteColors('ultraviolet-prism'),
      complexity: 0.64,
      distortion: 0.6,
      grain: 0.24,
    },
    {
      id: 'preset-waves-1',
      name: 'Harmonic Ribbons',
      subtitle: 'Silk Ribbons',
      category: 'waves',
      variant: 1,
      seed: 6724,
      paletteId: 'sakura-bloom',
      colors: paletteColors('sakura-bloom'),
      complexity: 0.52,
      distortion: 0.48,
      grain: 0.18,
    },
    {
      id: 'preset-geo-2',
      name: 'Refracted Rings',
      subtitle: 'Glassmorphic Rings',
      category: 'geometric',
      variant: 2,
      seed: 7190,
      paletteId: 'cobalt-zenith',
      colors: paletteColors('cobalt-zenith'),
      complexity: 0.5,
      distortion: 0.42,
      grain: 0.22,
    },
    {
      id: 'preset-space-2',
      name: 'Solstice Eclipse',
      subtitle: 'Solar Eclipse',
      category: 'space',
      variant: 2,
      seed: 8421,
      paletteId: 'amber-dusk',
      colors: paletteColors('amber-dusk'),
      complexity: 0.54,
      distortion: 0.46,
      grain: 0.18,
    },
    {
      id: 'preset-geo-1',
      name: 'Isometric Vault',
      subtitle: 'Isometric Prisms',
      category: 'geometric',
      variant: 1,
      seed: 9104,
      paletteId: 'midnight-obsidian',
      colors: paletteColors('midnight-obsidian'),
      complexity: 0.56,
      distortion: 0.44,
      grain: 0.16,
    },
    {
      id: 'preset-mesh-3',
      name: 'Solar Mirage',
      subtitle: 'Solar Melt',
      category: 'mesh',
      variant: 3,
      seed: 1937,
      paletteId: 'crimson-velvet',
      colors: paletteColors('crimson-velvet'),
      complexity: 0.5,
      distortion: 0.58,
      grain: 0.24,
    },
    {
      id: 'preset-waves-2',
      name: 'Sonar Ridges',
      subtitle: 'Acoustic Ridges',
      category: 'waves',
      variant: 2,
      seed: 4478,
      paletteId: 'ultraviolet-prism',
      colors: paletteColors('ultraviolet-prism'),
      complexity: 0.6,
      distortion: 0.5,
      grain: 0.18,
    },
    {
      id: 'preset-space-3',
      name: 'Singularity Rim',
      subtitle: 'Event Horizon',
      category: 'space',
      variant: 3,
      seed: 7742,
      paletteId: 'sunset-vapor',
      colors: paletteColors('sunset-vapor'),
      complexity: 0.58,
      distortion: 0.48,
      grain: 0.2,
    },
  ];
}

let uniqueCounter = 100;

export function generateRandomSeed(): number {
  return Math.floor(1000 + Math.random() * 89999);
}

export function createRandomWallpaper(
  forcedCategory?: WallpaperCategory,
  forcedVariant?: number
): WallpaperConfig {
  const categories: WallpaperCategory[] = ['mesh', 'waves', 'geometric', 'space'];
  const category =
    forcedCategory ?? categories[Math.floor(Math.random() * categories.length)];
  const variants = CATEGORY_META[category].variants;
  const variant =
    forcedVariant !== undefined
      ? forcedVariant % variants.length
      : Math.floor(Math.random() * variants.length);

  const palette =
    CURATED_PALETTES[Math.floor(Math.random() * CURATED_PALETTES.length)];
  const prefixes = POETIC_PREFIXES[category];
  const suffixes = POETIC_SUFFIXES[category];
  const name = `${prefixes[Math.floor(Math.random() * prefixes.length)]} ${
    suffixes[Math.floor(Math.random() * suffixes.length)]
  }`;

  uniqueCounter += 1;

  return {
    id: `gen-${category}-${Date.now()}-${uniqueCounter}`,
    name,
    subtitle: variants[variant],
    category,
    variant,
    seed: generateRandomSeed(),
    paletteId: palette.id,
    colors: { ...palette.colors },
    complexity: Number((0.38 + Math.random() * 0.42).toFixed(2)),
    distortion: Number((0.28 + Math.random() * 0.48).toFixed(2)),
    grain: Number((0.12 + Math.random() * 0.22).toFixed(2)),
  };
}

export function generateRandomBatch(
  count: number,
  category?: WallpaperCategory
): WallpaperConfig[] {
  const categories: WallpaperCategory[] = ['mesh', 'waves', 'geometric', 'space'];
  return Array.from({ length: count }, (_, idx) => {
    const cat = category ?? categories[idx % categories.length];
    const variant = Math.floor(idx / (category ? 1 : categories.length)) % 4;
    return createRandomWallpaper(cat, variant);
  });
}
