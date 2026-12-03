import {
  ColorPalette,
  ExportResolution,
  WallpaperCategory,
  WallpaperConfig,
} from '../types/wallpaper';

export const EXPORT_RESOLUTIONS: ExportResolution[] = [
  {
    id: 'retina-16',
    label: 'MacBook Pro 16" Retina',
    shortLabel: '3456 × 2234',
    badge: 'MacBook Retina 16:10',
    width: 3456,
    height: 2234,
    aspect: '16:10',
    isRetina: true,
  },
  {
    id: 'retina',
    label: 'MacBook Pro 14" Retina',
    shortLabel: '3024 × 1964',
    badge: 'MacBook Retina 16:10',
    width: 3024,
    height: 1964,
    aspect: '16:10',
    isRetina: true,
  },
  {
    id: '4k',
    label: '4K UHD',
    shortLabel: '3840 × 2160',
    badge: '4K UHD 16:9',
    width: 3840,
    height: 2160,
    aspect: '16:9',
  },
  {
    id: 'ultrawide',
    label: 'Ultrawide QHD',
    shortLabel: '3440 × 1440',
    badge: 'Ultrawide 21:9',
    width: 3440,
    height: 1440,
    aspect: '21:9',
  },
  {
    id: '1080p',
    label: 'Standard HD (1080p)',
    shortLabel: '1920 × 1080',
    badge: 'Standard HD',
    width: 1920,
    height: 1080,
    aspect: '16:9',
  },
];

export const MACBOOK_RETINA_RESOLUTION: ExportResolution = EXPORT_RESOLUTIONS[0]; // 3456x2234 16:10
export const STANDARD_HD_RESOLUTION: ExportResolution = EXPORT_RESOLUTIONS[4]; // 1920x1080 Standard HD

export const ALL_CATEGORIES: WallpaperCategory[] = [
  'mesh',
  'waves',
  'geometric',
  'space',
  'architecture',
  'matte',
  'landscapes',
  'editorial3d',
  'swiss',
  'oled',
  'film',
  'scenery',
  'abstract',
  'fun',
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
  // Original 4 categories (preserved untouched)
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
  // 7 curated editorial designer categories (appended)
  architecture: {
    label: 'Architectural Photo',
    shortLabel: 'Architecture',
    variants: ['Brutalist Sunbeam', 'Glass Curtain', 'Minimalist Arch', 'Concrete Ribbing'],
    accentGradient: 'from-stone-400 via-amber-300 to-orange-400',
    badgeClass: 'text-stone-200 bg-stone-400/20 border-stone-300/35',
    dotColor: '#d6d3d1',
  },
  matte: {
    label: 'Matte Gradients',
    shortLabel: 'Matte',
    variants: ['Ceramic Wash', 'Horizon Mist', 'Linen Fold', 'Chalk Monolith'],
    accentGradient: 'from-teal-300 via-slate-300 to-amber-200',
    badgeClass: 'text-teal-200 bg-teal-400/20 border-teal-300/35',
    dotColor: '#5eead4',
  },
  landscapes: {
    label: 'Moody Landscapes',
    shortLabel: 'Landscapes',
    variants: ['Nordic Fjords', 'Desert Dusk', 'Coastal Fog', 'Alpine Silence'],
    accentGradient: 'from-slate-400 via-cyan-500 to-emerald-500',
    badgeClass: 'text-cyan-200 bg-cyan-500/20 border-cyan-400/35',
    dotColor: '#67e8f9',
  },
  editorial3d: {
    label: 'Editorial 3D',
    shortLabel: 'Editorial 3D',
    variants: ['Matte Monolith', 'Sculpted Torus', 'Glass & Sphere', 'Fluted Column'],
    accentGradient: 'from-indigo-400 via-purple-400 to-stone-300',
    badgeClass: 'text-indigo-200 bg-indigo-400/20 border-indigo-300/35',
    dotColor: '#a5b4fc',
  },
  swiss: {
    label: 'Swiss Grid Posters',
    shortLabel: 'Swiss Grid',
    variants: ['Zurich 01 Grid', 'Helvetica System', 'Modular Matrix', 'Kinetic Bauhaus'],
    accentGradient: 'from-red-500 via-orange-500 to-stone-200',
    badgeClass: 'text-red-200 bg-red-500/20 border-red-400/35',
    dotColor: '#f87171',
  },
  oled: {
    label: 'Dark OLED',
    shortLabel: 'Dark OLED',
    variants: ['Obsidian Silk', 'Carbon Arc', 'Shadow Caustic', 'Noir Monolith'],
    accentGradient: 'from-zinc-400 via-zinc-200 to-sky-300',
    badgeClass: 'text-zinc-200 bg-white/15 border-white/30',
    dotColor: '#e4e4e7',
  },
  film: {
    label: 'Analog Film',
    shortLabel: 'Analog Film',
    variants: ['Portra Light Leak', 'Ilford Silver', 'Kodak Halation', 'Darkroom Wash'],
    accentGradient: 'from-amber-500 via-rose-400 to-stone-400',
    badgeClass: 'text-orange-200 bg-orange-500/20 border-orange-400/35',
    dotColor: '#fb923c',
  },
  // 3 newly appended Scenery, Fresh Abstract & Fun/Playful engines
  scenery: {
    label: 'Scenic Landscapes',
    shortLabel: 'Scenery',
    variants: [
      'Alpine Dawn',
      'Coastal Cliffs',
      'Golden Dunes',
      'Rainy City',
      'Forest Lake',
      'Starry Ridge',
    ],
    accentGradient: 'from-amber-400 via-teal-400 to-sky-500',
    badgeClass: 'text-teal-200 bg-teal-500/20 border-teal-400/35',
    dotColor: '#2dd4bf',
  },
  abstract: {
    label: 'Fresh Abstract',
    shortLabel: 'Abstract',
    variants: [
      'Silk Waves',
      'Frosted Glass',
      'Matte Mesh',
      'Ink Marble',
      'OLED Ribbons',
    ],
    accentGradient: 'from-indigo-400 via-fuchsia-400 to-amber-300',
    badgeClass: 'text-violet-200 bg-violet-500/20 border-violet-400/35',
    dotColor: '#a78bfa',
  },
  fun: {
    label: 'Fun & Playful',
    shortLabel: 'Fun & Playful',
    variants: [
      'Pixel Valley',
      'Synthwave',
      '3D Clay',
      'Cozy Room',
      'Pop Stickers',
    ],
    accentGradient: 'from-pink-500 via-amber-400 to-cyan-400',
    badgeClass: 'text-pink-200 bg-pink-500/20 border-pink-400/35',
    dotColor: '#f472b6',
  },
};

export const CURATED_PALETTES: ColorPalette[] = [
  // Original 11 palettes (preserved untouched)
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
  // 8 editorial non-AI natural color-graded designer palettes (appended)
  {
    id: 'travertine-stone',
    name: 'Travertine Stone',
    colors: {
      background: '#171513',
      primary: '#4a433c',
      secondary: '#a89b8c',
      accent: '#e8dfd5',
    },
  },
  {
    id: 'nordic-fog',
    name: 'Nordic Fog',
    colors: {
      background: '#0f1419',
      primary: '#2c3a47',
      secondary: '#6b7d8c',
      accent: '#cdd8df',
    },
  },
  {
    id: 'kyoto-clay',
    name: 'Kyoto Clay',
    colors: {
      background: '#181210',
      primary: '#5c3c31',
      secondary: '#a8725d',
      accent: '#e2c5b4',
    },
  },
  {
    id: 'swiss-vermilion',
    name: 'Swiss Vermilion',
    colors: {
      background: '#111110',
      primary: '#302f2d',
      secondary: '#e5e2dc',
      accent: '#d9381e',
    },
  },
  {
    id: 'pure-oled-ink',
    name: 'Pure OLED Ink',
    colors: {
      background: '#000000',
      primary: '#27272a',
      secondary: '#71717a',
      accent: '#f4f4f5',
    },
  },
  {
    id: 'kodak-portra',
    name: 'Kodak Portra',
    colors: {
      background: '#141110',
      primary: '#573d32',
      secondary: '#b86843',
      accent: '#e8c499',
    },
  },
  {
    id: 'sage-linen',
    name: 'Sage Linen',
    colors: {
      background: '#111513',
      primary: '#32423a',
      secondary: '#6c8276',
      accent: '#c7d4cc',
    },
  },
  {
    id: 'slate-concrete',
    name: 'Slate Concrete',
    colors: {
      background: '#121316',
      primary: '#343840',
      secondary: '#777e8a',
      accent: '#d4d8df',
    },
  },
  // 6 tailored palettes for Scenic, Fresh Abstract & Fun/Playful themes (appended)
  {
    id: 'alpine-dawn',
    name: 'Alpine Dawn',
    colors: {
      background: '#131622',
      primary: '#35425e',
      secondary: '#b87d76',
      accent: '#f5cda7',
    },
  },
  {
    id: 'rainy-tokyo',
    name: 'Rainy Night',
    colors: {
      background: '#090d16',
      primary: '#1d2d44',
      secondary: '#38bdf8',
      accent: '#fb923c',
    },
  },
  {
    id: 'forest-twilight',
    name: 'Forest Twilight',
    colors: {
      background: '#0b1412',
      primary: '#1e3a34',
      secondary: '#52796f',
      accent: '#cad2c5',
    },
  },
  {
    id: 'clay-pastel',
    name: 'Clay Pastel',
    colors: {
      background: '#1d2432',
      primary: '#64748b',
      secondary: '#f9a8d4',
      accent: '#fde68a',
    },
  },
  {
    id: 'cozy-amber',
    name: 'Cozy Amber',
    colors: {
      background: '#110f1a',
      primary: '#3b3355',
      secondary: '#c084fc',
      accent: '#fbbf24',
    },
  },
  {
    id: 'pop-vinyl',
    name: 'Pop Vinyl',
    colors: {
      background: '#13121c',
      primary: '#312e81',
      secondary: '#f43f5e',
      accent: '#facc15',
    },
  },
];

const POETIC_PREFIXES: Record<WallpaperCategory, string[]> = {
  mesh: ['Velvet', 'Luminous', 'Liquid', 'Chromatic', 'Silk', 'Ethereal', 'Aether', 'Opalescent'],
  waves: ['Alpine', 'Harmonic', 'Tidal', 'Stratified', 'Canyon', 'Kinetic', 'Sonar', 'Meridian'],
  geometric: ['Monolith', 'Vector', 'Refracted', 'Hyperion', 'Lattice', 'Isometric', 'Obsidian', 'Prism'],
  space: ['Kepler', 'Solstice', 'Apogee', 'Nebula', 'Corona', 'Zenith', 'Orbital', 'Singularity'],
  architecture: ['Ando', 'Brutalist', 'Travertine', 'Pavilion', 'Bauhaus', 'Atrium', 'Monolith', 'Gallery'],
  matte: ['Ceramic', 'Archival', 'Mineral', 'Kyoto', 'Alabaster', 'Chalk', 'Linen', 'Velvet'],
  landscapes: ['Faroe', 'Atacama', 'Lofoten', 'Hebrides', 'Dolomite', 'Skye', 'Sahara', 'Reynisfjara'],
  editorial3d: ['Studio', 'Sculpted', 'Anodized', 'Plinth', 'Fluted', 'Tactile', 'Gallery', 'Form'],
  swiss: ['Zurich', 'Basel', 'Helvetica', 'Braun', 'Neue', 'System', 'Vignelli', 'Modulo'],
  oled: ['Pitch', 'Carbon', 'Noir', 'Obsidian', 'Shadow', 'Titanium', 'Eclipse', 'Matte'],
  film: ['Portra', 'Ilford', 'Leica', 'Medium', 'Kodak', 'Silver', 'Darkroom', 'Halation'],
  scenery: ['Matterhorn', 'Big Sur', 'Namib', 'Shibuya', 'Banff', 'Sierra', 'Cascadia', 'Dolomites'],
  abstract: ['Satin', 'Frosted', 'Velvet', 'Carrara', 'Obsidian', 'Liquid', 'Opal', 'Prism'],
  fun: ['Pixel', 'Miami', 'Pastel', 'Midnight', 'Vinyl', 'Arcade', 'Cozy', 'Pop'],
};

const POETIC_SUFFIXES: Record<WallpaperCategory, string[]> = {
  mesh: ['Drift', 'Veil', 'Bloom', 'Flow', 'Current', 'Aura', 'Mirage', 'Fold'],
  waves: ['Contours', 'Ribbons', 'Ridges', 'Strata', 'Swell', 'Echo', 'Topography', 'Crest'],
  geometric: ['Grid', 'Matrix', 'Rings', 'Shards', 'Horizon', 'Cubes', 'Axis', 'Vault'],
  space: ['Horizon', 'Veil', 'Eclipse', 'Drift', 'Halo', 'Expanse', 'Rim', 'Core'],
  architecture: ['Sunbeam', 'Facade', 'Colonnade', 'Concrete', 'Archway', 'Shadow', 'Ribs', 'Wall'],
  matte: ['Wash', 'Mist', 'Paper', 'Tone', 'Fold', 'Stone', 'Calm', 'Veil'],
  landscapes: ['Fjords', 'Dunes', 'Fog', 'Silence', 'Ridge', 'Coast', 'Mist', 'Dusk'],
  editorial3d: ['Monolith', 'Torus', 'Sphere', 'Column', 'Object', 'Study', 'Form', 'Relief'],
  swiss: ['Grid 01', 'Poster', 'Matrix', 'System', 'Edition', 'Ratio', 'Index', 'Study'],
  oled: ['Silk', 'Arc', 'Caustic', 'Slit', 'Bevel', 'Edge', 'Void', 'Line'],
  film: ['35mm', 'Leak', 'Silver', 'Emulsion', 'Wash', 'Halation', 'Grain', 'Stock'],
  scenery: ['Dawn', 'Cliffs', 'Dunes', 'Rain', 'Lake', 'Ridge', 'Vista', 'Twilight'],
  abstract: ['Silk', 'Glass', 'Mesh', 'Marble', 'Ribbons', 'Swirl', 'Wash', 'Layers'],
  fun: ['Valley', 'Sunset', 'Clay', 'Studio', 'Stickers', 'Coast', 'Room', 'Vibes'],
};

function paletteColors(id: string) {
  const found = CURATED_PALETTES.find((p) => p.id === id) ?? CURATED_PALETTES[0];
  return { ...found.colors };
}

/**
 * Preserved original 12 wallpapers (untouched IDs, parameters, and order).
 */
export function createOriginalWallpapers(): WallpaperConfig[] {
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

/**
 * 21 newly appended curated designer wallpapers (16:10 editorial collection).
 * Zero generic AI glow — restrained color grading, tactile grain, clean icon space.
 */
export function createDesignerWallpapers(): WallpaperConfig[] {
  return [
    // Architectural Photography (3)
    {
      id: 'preset-arch-0',
      name: 'Ando Sunbeam',
      subtitle: 'Brutalist Sunbeam',
      category: 'architecture',
      variant: 0,
      seed: 1408,
      paletteId: 'travertine-stone',
      colors: paletteColors('travertine-stone'),
      complexity: 0.45,
      distortion: 0.32,
      grain: 0.24,
    },
    {
      id: 'preset-arch-1',
      name: 'Mies Glass Facade',
      subtitle: 'Glass Curtain',
      category: 'architecture',
      variant: 1,
      seed: 2390,
      paletteId: 'nordic-fog',
      colors: paletteColors('nordic-fog'),
      complexity: 0.54,
      distortion: 0.36,
      grain: 0.16,
    },
    {
      id: 'preset-arch-2',
      name: 'Limestone Colonnade',
      subtitle: 'Minimalist Arch',
      category: 'architecture',
      variant: 2,
      seed: 3512,
      paletteId: 'kyoto-clay',
      colors: paletteColors('kyoto-clay'),
      complexity: 0.48,
      distortion: 0.42,
      grain: 0.22,
    },
    // Minimalist Matte Gradients (3)
    {
      id: 'preset-matte-0',
      name: 'Kyoto Ceramic Wash',
      subtitle: 'Ceramic Wash',
      category: 'matte',
      variant: 0,
      seed: 4120,
      paletteId: 'sage-linen',
      colors: paletteColors('sage-linen'),
      complexity: 0.42,
      distortion: 0.34,
      grain: 0.26,
    },
    {
      id: 'preset-matte-1',
      name: 'Archival Horizon',
      subtitle: 'Horizon Mist',
      category: 'matte',
      variant: 1,
      seed: 5188,
      paletteId: 'travertine-stone',
      colors: paletteColors('travertine-stone'),
      complexity: 0.38,
      distortion: 0.46,
      grain: 0.24,
    },
    {
      id: 'preset-matte-2',
      name: 'Linen Shadow Veil',
      subtitle: 'Linen Fold',
      category: 'matte',
      variant: 2,
      seed: 6204,
      paletteId: 'slate-concrete',
      colors: paletteColors('slate-concrete'),
      complexity: 0.44,
      distortion: 0.38,
      grain: 0.25,
    },
    // Moody Landscapes (3)
    {
      id: 'preset-land-0',
      name: 'Faroe Fjord Mist',
      subtitle: 'Nordic Fjords',
      category: 'landscapes',
      variant: 0,
      seed: 7315,
      paletteId: 'nordic-fog',
      colors: paletteColors('nordic-fog'),
      complexity: 0.52,
      distortion: 0.44,
      grain: 0.18,
    },
    {
      id: 'preset-land-1',
      name: 'Atacama Dusk Dunes',
      subtitle: 'Desert Dusk',
      category: 'landscapes',
      variant: 1,
      seed: 8140,
      paletteId: 'kyoto-clay',
      colors: paletteColors('kyoto-clay'),
      complexity: 0.46,
      distortion: 0.4,
      grain: 0.2,
    },
    {
      id: 'preset-land-2',
      name: 'Reynisfjara Fog',
      subtitle: 'Coastal Fog',
      category: 'landscapes',
      variant: 2,
      seed: 9024,
      paletteId: 'slate-concrete',
      colors: paletteColors('slate-concrete'),
      complexity: 0.5,
      distortion: 0.42,
      grain: 0.22,
    },
    // Editorial 3D Shapes (3)
    {
      id: 'preset-3d-0',
      name: 'Gallery Plinths',
      subtitle: 'Matte Monolith',
      category: 'editorial3d',
      variant: 0,
      seed: 1642,
      paletteId: 'travertine-stone',
      colors: paletteColors('travertine-stone'),
      complexity: 0.48,
      distortion: 0.38,
      grain: 0.2,
    },
    {
      id: 'preset-3d-1',
      name: 'Sculpted Ceramic Ring',
      subtitle: 'Sculpted Torus',
      category: 'editorial3d',
      variant: 1,
      seed: 2941,
      paletteId: 'sage-linen',
      colors: paletteColors('sage-linen'),
      complexity: 0.52,
      distortion: 0.28,
      grain: 0.18,
    },
    {
      id: 'preset-3d-2',
      name: 'Fluted Travertine',
      subtitle: 'Fluted Column',
      category: 'editorial3d',
      variant: 3,
      seed: 3876,
      paletteId: 'slate-concrete',
      colors: paletteColors('slate-concrete'),
      complexity: 0.56,
      distortion: 0.42,
      grain: 0.2,
    },
    // Swiss Typography / Grid Posters (3)
    {
      id: 'preset-swiss-0',
      name: 'Zurich Grid 01',
      subtitle: 'Zurich 01 Grid',
      category: 'swiss',
      variant: 0,
      seed: 1964,
      paletteId: 'swiss-vermilion',
      colors: paletteColors('swiss-vermilion'),
      complexity: 0.55,
      distortion: 0.4,
      grain: 0.22,
    },
    {
      id: 'preset-swiss-1',
      name: 'Basel Form Poster',
      subtitle: 'Helvetica System',
      category: 'swiss',
      variant: 1,
      seed: 2048,
      paletteId: 'travertine-stone',
      colors: paletteColors('travertine-stone'),
      complexity: 0.52,
      distortion: 0.45,
      grain: 0.24,
    },
    {
      id: 'preset-swiss-2',
      name: 'Braun Modular Matrix',
      subtitle: 'Modular Matrix',
      category: 'swiss',
      variant: 2,
      seed: 3112,
      paletteId: 'swiss-vermilion',
      colors: paletteColors('swiss-vermilion'),
      complexity: 0.6,
      distortion: 0.38,
      grain: 0.2,
    },
    // Dark OLED Abstracts (3)
    {
      id: 'preset-oled-0',
      name: 'Obsidian Silk Edge',
      subtitle: 'Obsidian Silk',
      category: 'oled',
      variant: 0,
      seed: 4410,
      paletteId: 'pure-oled-ink',
      colors: paletteColors('pure-oled-ink'),
      complexity: 0.52,
      distortion: 0.4,
      grain: 0.14,
    },
    {
      id: 'preset-oled-1',
      name: 'Machined Carbon Arc',
      subtitle: 'Carbon Arc',
      category: 'oled',
      variant: 1,
      seed: 5721,
      paletteId: 'arctic-minimal',
      colors: {
        background: '#000000',
        primary: '#1e293b',
        secondary: '#64748b',
        accent: '#e2e8f0',
      },
      complexity: 0.54,
      distortion: 0.36,
      grain: 0.12,
    },
    {
      id: 'preset-oled-2',
      name: 'Noir Aperture Slit',
      subtitle: 'Noir Monolith',
      category: 'oled',
      variant: 3,
      seed: 6819,
      paletteId: 'pure-oled-ink',
      colors: {
        background: '#000000',
        primary: '#3f3f46',
        secondary: '#a1a1aa',
        accent: '#fafafa',
      },
      complexity: 0.5,
      distortion: 0.35,
      grain: 0.1,
    },
    // Analog Film Textures (3)
    {
      id: 'preset-film-0',
      name: 'Portra 400 Light Leak',
      subtitle: 'Portra Light Leak',
      category: 'film',
      variant: 0,
      seed: 7504,
      paletteId: 'kodak-portra',
      colors: paletteColors('kodak-portra'),
      complexity: 0.48,
      distortion: 0.44,
      grain: 0.46,
    },
    {
      id: 'preset-film-1',
      name: 'Ilford HP5 Silver',
      subtitle: 'Ilford Silver',
      category: 'film',
      variant: 1,
      seed: 8612,
      paletteId: 'slate-concrete',
      colors: paletteColors('slate-concrete'),
      complexity: 0.5,
      distortion: 0.42,
      grain: 0.52,
    },
    {
      id: 'preset-film-2',
      name: 'Selenium Darkroom Wash',
      subtitle: 'Darkroom Wash',
      category: 'film',
      variant: 3,
      seed: 9418,
      paletteId: 'sage-linen',
      colors: paletteColors('sage-linen'),
      complexity: 0.46,
      distortion: 0.4,
      grain: 0.44,
    },
  ];
}

/**
 * 18 newly appended curated 16:10 wallpapers spanning Scenic Landscapes,
 * Fresh Abstract Designs, and Fun & Playful Themes — curated in balanced visual rows.
 */
export function createCuratedExpansionWallpapers(): WallpaperConfig[] {
  return [
    // Row 1: Hero showcase — Scenery, Playful Isometric, Fresh Abstract
    {
      id: 'preset-scenery-0',
      name: 'Alpine Dawn Peaks',
      subtitle: 'Alpine Dawn Peaks',
      category: 'scenery',
      variant: 0,
      seed: 1204,
      paletteId: 'alpine-dawn',
      colors: paletteColors('alpine-dawn'),
      complexity: 0.56,
      distortion: 0.44,
      grain: 0.16,
    },
    {
      id: 'preset-fun-3',
      name: 'Midnight Cozy Studio',
      subtitle: 'Isometric Cozy Room',
      category: 'fun',
      variant: 3,
      seed: 3042,
      paletteId: 'cozy-amber',
      colors: paletteColors('cozy-amber'),
      complexity: 0.55,
      distortion: 0.4,
      grain: 0.14,
    },
    {
      id: 'preset-abstract-3',
      name: 'Obsidian Marble Ink',
      subtitle: 'Fluid Ink & Marble',
      category: 'abstract',
      variant: 3,
      seed: 5106,
      paletteId: 'travertine-stone',
      colors: paletteColors('travertine-stone'),
      complexity: 0.58,
      distortion: 0.52,
      grain: 0.2,
    },
    // Row 2: Rainy Night City, Retro Pixel Art, Frosted Glass
    {
      id: 'preset-scenery-3',
      name: 'Rainy Shibuya Night',
      subtitle: 'Rainy City Night',
      category: 'scenery',
      variant: 3,
      seed: 4820,
      paletteId: 'rainy-tokyo',
      colors: paletteColors('rainy-tokyo'),
      complexity: 0.6,
      distortion: 0.48,
      grain: 0.2,
    },
    {
      id: 'preset-fun-0',
      name: '16-Bit Pixel Valley',
      subtitle: 'Retro Pixel Landscape',
      category: 'fun',
      variant: 0,
      seed: 1989,
      paletteId: 'cozy-amber',
      colors: paletteColors('cozy-amber'),
      complexity: 0.5,
      distortion: 0.44,
      grain: 0.08,
    },
    {
      id: 'preset-abstract-1',
      name: 'Frosted Glass Lenses',
      subtitle: 'Frosted Glass Shapes',
      category: 'abstract',
      variant: 1,
      seed: 2890,
      paletteId: 'cobalt-zenith',
      colors: paletteColors('cobalt-zenith'),
      complexity: 0.5,
      distortion: 0.42,
      grain: 0.2,
    },
    // Row 3: Forest Lake, Synthwave Sunset, OLED Geometric Ribbons
    {
      id: 'preset-scenery-4',
      name: 'Emerald Forest Lake',
      subtitle: 'Serene Forest Lake',
      category: 'scenery',
      variant: 4,
      seed: 5912,
      paletteId: 'forest-twilight',
      colors: paletteColors('forest-twilight'),
      complexity: 0.54,
      distortion: 0.4,
      grain: 0.16,
    },
    {
      id: 'preset-fun-1',
      name: 'Miami Synthwave Sunset',
      subtitle: 'Synthwave Sunset',
      category: 'fun',
      variant: 1,
      seed: 1984,
      paletteId: 'sunset-vapor',
      colors: paletteColors('sunset-vapor'),
      complexity: 0.56,
      distortion: 0.42,
      grain: 0.16,
    },
    {
      id: 'preset-abstract-4',
      name: 'OLED Prism Ribbons',
      subtitle: 'OLED Geometric Ribbons',
      category: 'abstract',
      variant: 4,
      seed: 6248,
      paletteId: 'midnight-obsidian',
      colors: {
        background: '#000000',
        primary: '#312e81',
        secondary: '#818cf8',
        accent: '#38bdf8',
      },
      complexity: 0.54,
      distortion: 0.44,
      grain: 0.12,
    },
    // Row 4: Golden Dunes, 3D Clay World, Layered Silk Waves
    {
      id: 'preset-scenery-2',
      name: 'Namib Golden Dunes',
      subtitle: 'Golden Hour Dunes',
      category: 'scenery',
      variant: 2,
      seed: 3618,
      paletteId: 'kodak-portra',
      colors: paletteColors('kodak-portra'),
      complexity: 0.48,
      distortion: 0.4,
      grain: 0.18,
    },
    {
      id: 'preset-fun-2',
      name: 'Pastel Clay Playground',
      subtitle: 'Playful 3D Clay',
      category: 'fun',
      variant: 2,
      seed: 2026,
      paletteId: 'clay-pastel',
      colors: paletteColors('clay-pastel'),
      complexity: 0.52,
      distortion: 0.4,
      grain: 0.16,
    },
    {
      id: 'preset-abstract-0',
      name: 'Silk Wave Harmony',
      subtitle: 'Layered Silk Waves',
      category: 'abstract',
      variant: 0,
      seed: 1732,
      paletteId: 'alpine-dawn',
      colors: paletteColors('alpine-dawn'),
      complexity: 0.52,
      distortion: 0.44,
      grain: 0.18,
    },
    // Row 5: Coastal Cliffs, Pop-Art Stickers, Matte Grain Velvet
    {
      id: 'preset-scenery-1',
      name: 'Atlantic Coastal Cliffs',
      subtitle: 'Coastal Cliffs',
      category: 'scenery',
      variant: 1,
      seed: 2450,
      paletteId: 'nordic-fog',
      colors: paletteColors('nordic-fog'),
      complexity: 0.52,
      distortion: 0.42,
      grain: 0.18,
    },
    {
      id: 'preset-fun-4',
      name: 'Vinyl Pop Stickers',
      subtitle: 'Pop-Art Stickers',
      category: 'fun',
      variant: 4,
      seed: 4108,
      paletteId: 'pop-vinyl',
      colors: paletteColors('pop-vinyl'),
      complexity: 0.6,
      distortion: 0.42,
      grain: 0.14,
    },
    {
      id: 'preset-abstract-2',
      name: 'Matte Grain Velvet',
      subtitle: 'Matte Grain Mesh',
      category: 'abstract',
      variant: 2,
      seed: 3914,
      paletteId: 'sage-linen',
      colors: paletteColors('sage-linen'),
      complexity: 0.46,
      distortion: 0.4,
      grain: 0.28,
    },
    // Row 6: Starry Night Ridge, Arcade Pixel Dusk, Kyoto Marble Swirl
    {
      id: 'preset-scenery-5',
      name: 'Sierra Starry Ridge',
      subtitle: 'Starry Night Ridge',
      category: 'scenery',
      variant: 5,
      seed: 7044,
      paletteId: 'midnight-obsidian',
      colors: paletteColors('midnight-obsidian'),
      complexity: 0.58,
      distortion: 0.45,
      grain: 0.16,
    },
    {
      id: 'preset-fun-5',
      name: 'Arcade Pixel Dusk',
      subtitle: 'Retro Pixel Landscape',
      category: 'fun',
      variant: 0,
      seed: 8088,
      paletteId: 'rainy-tokyo',
      colors: paletteColors('rainy-tokyo'),
      complexity: 0.58,
      distortion: 0.5,
      grain: 0.08,
    },
    {
      id: 'preset-abstract-5',
      name: 'Kyoto Marble Swirl',
      subtitle: 'Fluid Ink & Marble',
      category: 'abstract',
      variant: 3,
      seed: 7390,
      paletteId: 'kyoto-clay',
      colors: paletteColors('kyoto-clay'),
      complexity: 0.5,
      distortion: 0.46,
      grain: 0.22,
    },
  ];
}

export function createInitialWallpapers(): WallpaperConfig[] {
  // Showcase newest curated additions at the top, preserving all 51 wallpapers intact
  return [
    ...createCuratedExpansionWallpapers(),
    ...createDesignerWallpapers(),
    ...createOriginalWallpapers(),
  ];
}

let uniqueCounter = 100;

export function generateRandomSeed(): number {
  return Math.floor(1000 + Math.random() * 89999);
}

const EDITORIAL_PALETTE_IDS = [
  'travertine-stone',
  'nordic-fog',
  'kyoto-clay',
  'swiss-vermilion',
  'pure-oled-ink',
  'kodak-portra',
  'sage-linen',
  'slate-concrete',
  'arctic-minimal',
];

const EDITORIAL_CATEGORIES = new Set<WallpaperCategory>([
  'architecture',
  'matte',
  'landscapes',
  'editorial3d',
  'swiss',
  'oled',
  'film',
]);

export function createRandomWallpaper(
  forcedCategory?: WallpaperCategory,
  forcedVariant?: number
): WallpaperConfig {
  const category =
    forcedCategory ??
    ALL_CATEGORIES[Math.floor(Math.random() * ALL_CATEGORIES.length)];
  const variants = CATEGORY_META[category].variants;
  const variant =
    forcedVariant !== undefined
      ? forcedVariant % variants.length
      : Math.floor(Math.random() * variants.length);

  // Pair new editorial designer categories with natural editorial color palettes
  const palettePool = EDITORIAL_CATEGORIES.has(category)
    ? CURATED_PALETTES.filter((p) => EDITORIAL_PALETTE_IDS.includes(p.id))
    : CURATED_PALETTES;
  const palette = palettePool[Math.floor(Math.random() * palettePool.length)];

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
    complexity: Number((0.38 + Math.random() * 0.36).toFixed(2)),
    distortion: Number((0.28 + Math.random() * 0.38).toFixed(2)),
    grain: Number(
      (category === 'film' ? 0.38 + Math.random() * 0.25 : 0.14 + Math.random() * 0.18).toFixed(2)
    ),
  };
}

export function generateRandomBatch(
  count: number,
  category?: WallpaperCategory
): WallpaperConfig[] {
  return Array.from({ length: count }, (_, idx) => {
    const cat = category ?? ALL_CATEGORIES[idx % ALL_CATEGORIES.length];
    const variantCount = CATEGORY_META[cat].variants.length;
    const variant = Math.floor(idx / (category ? 1 : ALL_CATEGORIES.length)) % variantCount;
    return createRandomWallpaper(cat, variant);
  });
}
