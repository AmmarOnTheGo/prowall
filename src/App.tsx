import { useState, useMemo, useCallback } from 'react';
import { Plus, Shuffle, Layers, Sparkles } from 'lucide-react';
import {
  CategoryFilter,
  ExportResolution,
  ToastMessage,
  WallpaperCategory,
  WallpaperConfig,
} from './types/wallpaper';
import {
  CATEGORY_META,
  EXPORT_RESOLUTIONS,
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

const FILTER_OPTIONS: {
  id: CategoryFilter;
  label: string;
  activeGradient: string;
  dotColor?: string;
}[] = [
  {
    id: 'all',
    label: 'All',
    activeGradient: 'from-indigo-500 via-fuchsia-500 to-cyan-500',
  },
  {
    id: 'mesh',
    label: 'Mesh Gradients',
    activeGradient: CATEGORY_META.mesh.accentGradient,
    dotColor: CATEGORY_META.mesh.dotColor,
  },
  {
    id: 'waves',
    label: 'Abstract Waves',
    activeGradient: CATEGORY_META.waves.accentGradient,
    dotColor: CATEGORY_META.waves.dotColor,
  },
  {
    id: 'geometric',
    label: 'Geometric',
    activeGradient: CATEGORY_META.geometric.accentGradient,
    dotColor: CATEGORY_META.geometric.dotColor,
  },
  {
    id: 'space',
    label: 'Space',
    activeGradient: CATEGORY_META.space.accentGradient,
    dotColor: CATEGORY_META.space.dotColor,
  },
];

export default function App() {
  const [wallpapers, setWallpapers] = useState<WallpaperConfig[]>(() =>
    createInitialWallpapers()
  );
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>('all');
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

  const filteredWallpapers = useMemo(() => {
    if (activeFilter === 'all') return wallpapers;
    return wallpapers.filter((w) => w.category === activeFilter);
  }, [wallpapers, activeFilter]);

  const activeWallpaper = useMemo(
    () => wallpapers.find((w) => w.id === selectedId) ?? null,
    [wallpapers, selectedId]
  );

  const handleRandomizeAll = useCallback(() => {
    setIsShuffling(true);
    const category = activeFilter === 'all' ? undefined : activeFilter;
    const freshBatch = generateRandomBatch(12, category);

    setWallpapers((prev) => {
      if (!category) return freshBatch;
      const others = prev.filter((w) => w.category !== category);
      return [...freshBatch, ...others];
    });

    pushToast(
      'Generated fresh procedural seeds',
      category
        ? `12 new ${CATEGORY_META[category].label} designs rendered on GPU`
        : '12 unique WebGL2 designs across all 4 engines',
      'info'
    );
    setTimeout(() => setIsShuffling(false), 320);
  }, [activeFilter, pushToast]);

  const handleLoadMore = useCallback(() => {
    const category: WallpaperCategory | undefined =
      activeFilter === 'all' ? undefined : activeFilter;
    const more = generateRandomBatch(6, category);
    setWallpapers((prev) => [...prev, ...more]);
  }, [activeFilter]);

  const handleOpenStudioNew = useCallback(() => {
    const category = activeFilter === 'all' ? undefined : activeFilter;
    const fresh = createRandomWallpaper(category);
    setWallpapers((prev) => [fresh, ...prev]);
    setSelectedId(fresh.id);
  }, [activeFilter]);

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
          `${resolution.shortLabel} · ${result.fileSize} · ${result.renderMs}ms`,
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

  const handleQuickDownload4K = useCallback(
    async (wallpaper: WallpaperConfig) => {
      const res4k = EXPORT_RESOLUTIONS[0];
      await handleExport(wallpaper, res4k, 0);
    },
    [handleExport]
  );

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col relative overflow-x-clip">
      {/* Lush multi-color ambient studio aurora orbs */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute -top-36 -left-24 w-[620px] h-[520px] rounded-full blur-[130px] opacity-35"
          style={{
            background:
              'radial-gradient(circle, rgba(99,102,241,0.55) 0%, rgba(217,70,239,0.28) 45%, transparent 72%)',
          }}
        />
        <div
          className="absolute -top-28 right-[-8%] w-[580px] h-[480px] rounded-full blur-[130px] opacity-30"
          style={{
            background:
              'radial-gradient(circle, rgba(6,182,212,0.52) 0%, rgba(16,185,129,0.22) 50%, transparent 72%)',
          }}
        />
        <div
          className="absolute top-[42%] left-1/2 -translate-x-1/2 w-[780px] h-[340px] rounded-full blur-[150px] opacity-15"
          style={{
            background:
              'radial-gradient(circle, rgba(244,63,94,0.45) 0%, rgba(245,158,11,0.3) 45%, transparent 72%)',
          }}
        />
      </div>

      <Navbar
        isWebGL2={isWebGL2}
        onRandomizeAll={handleRandomizeAll}
        onOpenStudioNew={handleOpenStudioNew}
        isShuffling={isShuffling}
      />

      <main className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-5 sm:px-8 pt-10 pb-20">
        {/* Vibrant Studio Header */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-9">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11.5px] font-medium text-fuchsia-100 bg-gradient-to-r from-indigo-500/20 via-fuchsia-500/20 to-cyan-500/20 border border-fuchsia-400/30 mb-4 shadow-[0_0_24px_rgba(217,70,239,0.16)]">
              <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
              <span>ProWall GPU Engine · Real-Time WebGL2 Shaders</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-white leading-[1.1]">
              Infinite 4K{' '}
              <span className="text-pro-gradient">Procedural Wallpapers.</span>
            </h1>
            <p className="text-[15px] text-zinc-300/85 mt-3.5 leading-relaxed">
              Every frame is synthesized mathematically on your GPU with zero static images.
              Click any artwork to customize vibrant palettes, complexity, and analog grain —
              then export native{' '}
              <span className="text-cyan-300 font-mono-tech text-[13.5px] bg-cyan-500/10 border border-cyan-400/25 px-1.5 py-0.5 rounded">
                3840×2160
              </span>{' '}
              PNGs instantly.
            </p>
          </div>

          {/* Colorful live engine metrics card */}
          <div className="flex items-center gap-3 text-[12px] text-zinc-300 font-mono-tech shrink-0">
            <div className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500/12 via-fuchsia-500/10 to-cyan-500/12 border border-white/[0.12] flex items-center gap-3 shadow-[0_8px_30px_rgba(99,102,241,0.12)]">
              <Layers className="w-3.5 h-3.5 text-fuchsia-300" />
              <span>4 Shader Engines</span>
              <span className="text-zinc-600">·</span>
              <span className="text-cyan-200 font-semibold">16 Pro Styles</span>
              <span className="hidden sm:flex items-center gap-1 ml-1">
                <span className="w-2 h-2 rounded-full bg-fuchsia-400" />
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span className="w-2 h-2 rounded-full bg-sky-400" />
              </span>
            </div>
          </div>
        </section>

        {/* Color-Coded Category Filter Bar + Shuffle */}
        <section
          aria-label="Wallpaper filters"
          className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-7 border-b border-white/[0.08]"
        >
          <div className="flex items-center gap-2 flex-wrap">
            {FILTER_OPTIONS.map((filter) => {
              const active = activeFilter === filter.id;
              const count =
                filter.id === 'all'
                  ? wallpapers.length
                  : wallpapers.filter((w) => w.category === filter.id).length;

              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setActiveFilter(filter.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-[13px] font-medium transition-all cursor-pointer border ${
                    active
                      ? `bg-gradient-to-r ${filter.activeGradient} text-white border-white/25 shadow-[0_0_24px_rgba(217,70,239,0.28)]`
                      : 'bg-[#15151a] text-zinc-300 border-white/[0.09] hover:text-white hover:border-white/[0.2] hover:bg-white/[0.06]'
                  }`}
                >
                  {filter.dotColor && !active && (
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: filter.dotColor }}
                    />
                  )}
                  <span>{filter.label}</span>
                  <span
                    className={`text-[11px] font-mono-tech ${
                      active ? 'text-white/85' : 'text-zinc-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleRandomizeAll}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-[12.5px] font-medium text-fuchsia-100 hover:text-white bg-gradient-to-r from-indigo-500/15 via-fuchsia-500/15 to-cyan-500/15 hover:from-indigo-500/25 hover:via-fuchsia-500/25 hover:to-cyan-500/25 border border-fuchsia-400/25 transition-all cursor-pointer active:scale-[0.98]"
          >
            <Shuffle
              className={`w-3.5 h-3.5 text-cyan-300 transition-transform duration-300 ${
                isShuffling ? 'rotate-180' : ''
              }`}
            />
            <span>Shuffle Seeds</span>
          </button>
        </section>

        {/* Responsive 3-Column Desktop Procedural Gallery Grid */}
        <section aria-label="Generative wallpaper gallery">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWallpapers.map((wallpaper) => (
              <GalleryCard
                key={wallpaper.id}
                wallpaper={wallpaper}
                onSelect={(item) => setSelectedId(item.id)}
                onQuickDownload={handleQuickDownload4K}
              />
            ))}
          </div>

          {/* Infinite Gallery Expansion */}
          <div className="mt-12 flex flex-col items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleLoadMore}
              className="group relative inline-flex items-center gap-2.5 px-6 py-3 rounded-xl text-[13.5px] font-semibold text-white bg-gradient-to-r from-indigo-500/20 via-fuchsia-500/20 to-cyan-500/20 hover:from-indigo-500/35 hover:via-fuchsia-500/35 hover:to-cyan-500/35 border border-fuchsia-400/35 hover:border-cyan-300/50 transition-all cursor-pointer active:scale-[0.98] shadow-[0_0_32px_rgba(99,102,241,0.18)]"
            >
              <Plus className="w-4 h-4 text-cyan-300 group-hover:rotate-90 transition-transform duration-300" />
              <span>Generate 6 More Wallpapers</span>
            </button>
            <p className="text-[12px] text-zinc-400 font-mono-tech">
              Infinite client-side procedural seeds · No API quotas
            </p>
          </div>
        </section>
      </main>

      {/* Vibrant Minimalist Studio Footer */}
      <footer className="relative z-10 bg-[#09090b]/90">
        <div className="h-[1px] w-full pro-hairline" />
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-zinc-400">
          <div className="flex items-center gap-2.5">
            <span className="font-display font-bold text-[14px]">
              <span className="text-pro-gradient">Pro</span>
              <span className="text-white">Wall</span>
            </span>
            <span className="text-zinc-600">·</span>
            <span>Interactive 4K Procedural Wallpaper Studio</span>
          </div>
          <div className="flex items-center gap-3 font-mono-tech text-[11px]">
            <span className="text-zinc-500">Studio Shortcuts:</span>
            <kbd className="px-1.5 py-0.5 rounded bg-indigo-500/15 border border-indigo-400/30 text-indigo-200">
              R
            </kbd>
            <span>New Seed</span>
            <kbd className="px-1.5 py-0.5 rounded bg-fuchsia-500/15 border border-fuchsia-400/30 text-fuchsia-200">
              L
            </kbd>
            <span>Laptop Frame</span>
            <kbd className="px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/30 text-cyan-200">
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

      {/* Instant 4K Render Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
