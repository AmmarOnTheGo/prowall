import { useState, useMemo, useCallback } from 'react';
import {
  Laptop,
  Monitor,
  Mountain,
  Palette,
  Gamepad2,
  Square,
  Moon,
  LayoutGrid,
} from 'lucide-react';
import {
  CategoryFilter,
  CollectionGroup,
  ExportResolution,
  ToastMessage,
  WallpaperCategory,
  WallpaperConfig,
} from './types/wallpaper';
import {
  ALL_CATEGORIES,
  CATEGORY_META,
  MACBOOK_RETINA_RESOLUTION,
  STANDARD_HD_RESOLUTION,
  createInitialWallpapers,
  createRandomWallpaper,
  generateRandomBatch,
} from './data/presets';
import { getWallpaperEngine } from './engine/webglEngine';
import { downloadWallpaperPng } from './utils/exportWallpaper';
import { Navbar } from './components/Navbar';
import { GalleryCard } from './components/GalleryCard';
import { StudioModal } from './components/StudioModal';
import { ToastContainer } from './components/ToastContainer';

interface CollectionTabDef {
  id: CollectionGroup;
  label: string;
  gradient: string;
  categories?: WallpaperCategory[];
  matches?: (w: WallpaperConfig) => boolean;
}

const COLLECTION_TABS: CollectionTabDef[] = [
  {
    id: 'all',
    label: 'All',
    gradient: 'from-indigo-500 via-fuchsia-500 to-cyan-500',
  },
  {
    id: 'scenery',
    label: 'Scenery',
    gradient: 'from-amber-400 via-teal-400 to-sky-500',
    categories: ['scenery', 'landscapes', 'space'],
  },
  {
    id: 'abstract',
    label: 'Abstract',
    gradient: 'from-violet-500 via-fuchsia-500 to-cyan-400',
    categories: ['abstract', 'mesh', 'waves', 'geometric'],
  },
  {
    id: 'fun',
    label: 'Fun & Playful',
    gradient: 'from-pink-500 via-amber-400 to-cyan-400',
    categories: ['fun'],
  },
  {
    id: 'minimal',
    label: 'Minimal',
    gradient: 'from-stone-400 via-teal-300 to-amber-200',
    categories: ['matte', 'architecture', 'editorial3d', 'swiss'],
  },
  {
    id: 'dark',
    label: 'Dark',
    gradient: 'from-zinc-500 via-indigo-500 to-sky-400',
    categories: ['oled', 'film', 'space'],
    matches: (w) =>
      w.category === 'oled' ||
      w.category === 'film' ||
      w.category === 'space' ||
      w.colors.background.toLowerCase() === '#000000' ||
      (w.category === 'scenery' && (w.variant === 3 || w.variant === 5)),
  },
];

function CollectionIcon({ id }: { id: CollectionGroup }) {
  switch (id) {
    case 'all':
      return <LayoutGrid className="w-3.5 h-3.5" />;
    case 'scenery':
      return <Mountain className="w-3.5 h-3.5" />;
    case 'abstract':
      return <Palette className="w-3.5 h-3.5" />;
    case 'fun':
      return <Gamepad2 className="w-3.5 h-3.5" />;
    case 'minimal':
      return <Square className="w-3.5 h-3.5" />;
    case 'dark':
      return <Moon className="w-3.5 h-3.5" />;
  }
}

export default function App() {
  const [wallpapers, setWallpapers] = useState<WallpaperConfig[]>(() =>
    createInitialWallpapers()
  );
  const [activeCollection, setActiveCollection] = useState<CollectionGroup>('all');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isShuffling, setIsShuffling] = useState(false);

  const isWebGL2 = useMemo(() => getWallpaperEngine().isWebGL2Available(), []);

  const pushToast = useCallback(
    (title: string, description?: string, type: ToastMessage['type'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const matchesCollection = useCallback(
    (w: WallpaperConfig, colId: CollectionGroup): boolean => {
      if (colId === 'all') return true;
      const tab = COLLECTION_TABS.find((t) => t.id === colId);
      if (!tab) return true;
      if (tab.matches) return tab.matches(w);
      return tab.categories ? tab.categories.includes(w.category) : true;
    },
    []
  );

  const visibleSubCategories = useMemo((): WallpaperCategory[] => {
    if (activeCollection === 'all') return [];
    const tab = COLLECTION_TABS.find((t) => t.id === activeCollection);
    const cats = tab?.categories ?? [];
    return cats.length > 1 ? cats : [];
  }, [activeCollection]);

  const filteredWallpapers = useMemo(() => {
    return wallpapers.filter((w) => {
      if (!matchesCollection(w, activeCollection)) return false;
      if (activeCategory !== 'all' && w.category !== activeCategory) return false;
      return true;
    });
  }, [wallpapers, activeCollection, activeCategory, matchesCollection]);

  const activeWallpaper = useMemo(
    () => wallpapers.find((w) => w.id === selectedId) ?? null,
    [wallpapers, selectedId]
  );

  const handleSelectCollection = useCallback((col: CollectionGroup) => {
    setActiveCollection(col);
    setActiveCategory('all');
  }, []);

  const handleRandomizeAll = useCallback(() => {
    setIsShuffling(true);
    const tab = COLLECTION_TABS.find((t) => t.id === activeCollection);
    const targetCategory =
      activeCategory !== 'all'
        ? activeCategory
        : activeCollection !== 'all' && tab?.categories?.length
        ? tab.categories[0]
        : undefined;
    const freshBatch = generateRandomBatch(9, targetCategory);

    // Prepend fresh variations at the top while keeping all existing curated wallpapers intact
    setWallpapers((prev) => [...freshBatch, ...prev]);

    pushToast(
      'Added fresh studio variations',
      targetCategory
        ? `9 new ${CATEGORY_META[targetCategory].label} designs placed at the top`
        : `9 new designs added across ${ALL_CATEGORIES.length} engines`,
      'info'
    );
    setTimeout(() => setIsShuffling(false), 320);
  }, [activeCategory, activeCollection, pushToast]);

  const handleOpenStudioNew = useCallback(() => {
    const category = activeCategory === 'all' ? undefined : activeCategory;
    const fresh = createRandomWallpaper(category);
    setWallpapers((prev) => [fresh, ...prev]);
    setSelectedId(fresh.id);
  }, [activeCategory]);

  const handleUpdateWallpaper = useCallback((updated: WallpaperConfig) => {
    setWallpapers((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  }, []);

  const handleExport = useCallback(
    async (config: WallpaperConfig, resolution: ExportResolution, time = 0) => {
      try {
        const result = await downloadWallpaperPng(config, resolution, time);
        pushToast(
          `${resolution.label} PNG rendered`,
          `${resolution.badge} · ${resolution.shortLabel} · ${result.fileSize} · ${result.renderMs}ms`,
          'success'
        );
      } catch (err) {
        console.error(err);
        pushToast(
          'Export failed',
          'Could not encode procedural frame. Try a lower resolution.',
          'error'
        );
      }
    },
    [pushToast]
  );

  const handleQuickDownloadStandard = useCallback(
    async (wallpaper: WallpaperConfig) => {
      await handleExport(wallpaper, STANDARD_HD_RESOLUTION, 0);
    },
    [handleExport]
  );

  const handleQuickDownloadRetina = useCallback(
    async (wallpaper: WallpaperConfig) => {
      await handleExport(wallpaper, MACBOOK_RETINA_RESOLUTION, 0);
    },
    [handleExport]
  );

  return (
    <div className="min-h-screen bg-[#08080b] text-zinc-100 flex flex-col relative overflow-x-clip">
      {/* Soft, luminous editorial aurora backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute -top-44 left-[8%] w-[640px] h-[520px] rounded-full blur-[150px] opacity-30"
          style={{
            background:
              'radial-gradient(circle, rgba(99,102,241,0.5) 0%, rgba(217,70,239,0.24) 48%, transparent 72%)',
          }}
        />
        <div
          className="absolute -top-36 right-[6%] w-[580px] h-[480px] rounded-full blur-[150px] opacity-25"
          style={{
            background:
              'radial-gradient(circle, rgba(6,182,212,0.48) 0%, rgba(16,185,129,0.18) 50%, transparent 72%)',
          }}
        />
        <div
          className="absolute bottom-[-120px] left-1/2 -translate-x-1/2 w-[820px] h-[360px] rounded-full blur-[160px] opacity-15"
          style={{
            background:
              'radial-gradient(circle, rgba(244,63,94,0.35) 0%, rgba(139,92,246,0.25) 50%, transparent 72%)',
          }}
        />
      </div>

      <Navbar
        isWebGL2={isWebGL2}
        onRandomizeAll={handleRandomizeAll}
        onOpenStudioNew={handleOpenStudioNew}
        isShuffling={isShuffling}
      />

      <main className="relative z-10 flex-1 max-w-[1400px] w-full mx-auto px-5 sm:px-8 pt-14 pb-24">
        {/* Centered Aesthetic Editorial Hero */}
        <section className="text-center max-w-3xl mx-auto mb-11">
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-white leading-[1.08]">
            Precision{' '}
            <span className="text-pro-gradient">4K Wallpapers</span>
            <br className="hidden sm:inline" /> for Laptops &amp; Studio Displays.
          </h1>
          <p className="text-[15.5px] text-zinc-400 mt-4 leading-relaxed max-w-xl mx-auto">
            Native 16:10 MacBook Retina, laptop, and 4K compositions rendered directly on
            your GPU — crafted for visual clarity, balanced icon space, and zero scaling blur.
          </p>

          {/* Subtle frosted resolution quality indicators */}
          <div className="mt-6 flex items-center justify-center gap-2.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-mono-tech text-zinc-300 bg-white/[0.04] border border-white/[0.08]">
              <Monitor className="w-3 h-3 text-zinc-400" />
              <span>Standard HD · 1920×1080</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-mono-tech text-cyan-200 bg-cyan-500/[0.09] border border-cyan-400/25">
              <Laptop className="w-3 h-3 text-cyan-300" />
              <span>MacBook Retina 16:10 · 3456×2234</span>
            </span>
          </div>
        </section>

        {/* Sleek Centered Floating Glass Collection Bar */}
        <section
          aria-label="Wallpaper collections"
          className="flex flex-col items-center gap-3 mb-10"
        >
          <div className="glass-surface rounded-2xl p-1.5 flex items-center justify-center gap-1 flex-wrap shadow-[0_14px_40px_-14px_rgba(0,0,0,0.8)]">
            {COLLECTION_TABS.map((tab) => {
              const active = activeCollection === tab.id;
              const count = wallpapers.filter((w) => matchesCollection(w, tab.id)).length;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectCollection(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-medium transition-all cursor-pointer ${
                    active
                      ? `bg-gradient-to-r ${tab.gradient} text-white shadow-[0_0_22px_rgba(217,70,239,0.28)]`
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.05]'
                  }`}
                >
                  <CollectionIcon id={tab.id} />
                  <span>{tab.label}</span>
                  <span
                    className={`text-[10.5px] font-mono-tech ${
                      active ? 'text-white/85' : 'text-zinc-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Delicate sub-style pills only when exploring a multi-style collection */}
          {visibleSubCategories.length > 0 && (
            <div className="flex items-center justify-center gap-1.5 flex-wrap pt-1">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`px-3 py-1 rounded-full text-[11.5px] font-medium transition-all cursor-pointer border ${
                  activeCategory === 'all'
                    ? 'bg-white/14 text-white border-white/25'
                    : 'bg-white/[0.03] text-zinc-400 border-white/[0.07] hover:text-zinc-200'
                }`}
              >
                All {COLLECTION_TABS.find((t) => t.id === activeCollection)?.label}
              </button>

              {visibleSubCategories.map((cat) => {
                const meta = CATEGORY_META[cat];
                const active = activeCategory === cat;
                const count = wallpapers.filter(
                  (w) => matchesCollection(w, activeCollection) && w.category === cat
                ).length;

                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-medium transition-all cursor-pointer border ${
                      active
                        ? `bg-gradient-to-r ${meta.accentGradient} text-white border-white/25`
                        : 'bg-white/[0.03] text-zinc-400 border-white/[0.07] hover:text-zinc-100 hover:border-white/[0.16]'
                    }`}
                  >
                    {!active && (
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: meta.dotColor }}
                      />
                    )}
                    <span>{meta.label}</span>
                    <span
                      className={`text-[10px] font-mono-tech ${
                        active ? 'text-white/85' : 'text-zinc-500'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Clean 3-Column Widescreen 16:10 Gallery Grid */}
        <section aria-label="Curated wallpaper gallery">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredWallpapers.map((wallpaper) => (
              <GalleryCard
                key={wallpaper.id}
                wallpaper={wallpaper}
                onSelect={(item) => setSelectedId(item.id)}
                onQuickDownloadStandard={handleQuickDownloadStandard}
                onQuickDownloadRetina={handleQuickDownloadRetina}
              />
            ))}
          </div>
        </section>
      </main>

      {/* Quiet Minimalist Studio Footer */}
      <footer className="relative z-10 bg-[#08080b]/90">
        <div className="h-[1px] w-full pro-hairline opacity-70" />
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 py-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-zinc-500">
          <div className="flex items-center gap-2.5">
            <span className="font-display font-bold text-[14px]">
              <span className="text-pro-gradient">Pro</span>
              <span className="text-white">Wall</span>
            </span>
            <span className="text-zinc-700">·</span>
            <span>{wallpapers.length} Curated Wallpapers · Standard HD &amp; MacBook Retina 16:10</span>
          </div>
          <div className="flex items-center gap-3 font-mono-tech text-[11px]">
            <span className="text-zinc-600">Studio:</span>
            <kbd className="px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/[0.08] text-zinc-300">
              R
            </kbd>
            <span>Variation</span>
            <kbd className="px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/[0.08] text-zinc-300">
              L
            </kbd>
            <span>Laptop Frame</span>
            <kbd className="px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/[0.08] text-zinc-300">
              Esc
            </kbd>
            <span>Close</span>
          </div>
        </div>
      </footer>

      {/* Full-Screen Live Wallpaper Customizer Modal */}
      {activeWallpaper && (
        <StudioModal
          wallpaper={activeWallpaper}
          onChange={handleUpdateWallpaper}
          onClose={() => setSelectedId(null)}
          onExport={handleExport}
        />
      )}

      {/* Instant 4K & MacBook Retina Render Toast Notifications */}
      <ToastContainer
        toasts={toasts}
        onDismiss={dismissToast}
        position={activeWallpaper ? 'top-right' : 'bottom-right'}
      />
    </div>
  );
}
