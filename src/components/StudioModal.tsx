import { useEffect, useRef, useState, useCallback } from 'react';
import {
  X,
  Download,
  Shuffle,
  Laptop,
  Maximize2,
  ChevronDown,
  Loader2,
  Check,
  Play,
  Pause,
  Eye,
  EyeOff,
  Sparkles,
} from 'lucide-react';
import {
  ExportResolution,
  WallpaperCategory,
  WallpaperColors,
  WallpaperConfig,
} from '../types/wallpaper';
import {
  ALL_CATEGORIES,
  CATEGORY_META,
  CURATED_PALETTES,
  EXPORT_RESOLUTIONS,
  MACBOOK_RETINA_RESOLUTION,
  STANDARD_HD_RESOLUTION,
  generateRandomSeed,
} from '../data/presets';
import { getWallpaperEngine } from '../engine/webglEngine';
import { DesktopOverlayStyle, LaptopMockup } from './LaptopMockup';

interface StudioModalProps {
  wallpaper: WallpaperConfig;
  onChange: (updated: WallpaperConfig) => void;
  onClose: () => void;
  onExport: (
    config: WallpaperConfig,
    resolution: ExportResolution,
    time: number
  ) => Promise<void>;
}

export function StudioModal({
  wallpaper,
  onChange,
  onClose,
  onExport,
}: StudioModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [laptopMode, setLaptopMode] = useState(false);
  const [osStyle, setOsStyle] = useState<DesktopOverlayStyle>('macos');
  const [selectedRes, setSelectedRes] = useState<ExportResolution>(
    STANDARD_HD_RESOLUTION // Standard HD (1920x1080) paired alongside dedicated MacBook Retina CTA
  );
  const [resMenuOpen, setResMenuOpen] = useState(false);
  const [engineMenuOpen, setEngineMenuOpen] = useState(false);
  const [exportingTarget, setExportingTarget] = useState<'standard' | 'retina' | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [dockVisible, setDockVisible] = useState(true);
  const [shuffling, setShuffling] = useState(false);

  const timeRef = useRef(0);
  const resMenuRef = useRef<HTMLDivElement | null>(null);
  const engineMenuRef = useRef<HTMLDivElement | null>(null);

  // Lock page scroll on both html and body while modal is open
  useEffect(() => {
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    };
  }, []);

  // Close menus on outside click
  useEffect(() => {
    if (!resMenuOpen && !engineMenuOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (resMenuRef.current && !resMenuRef.current.contains(e.target as Node)) {
        setResMenuOpen(false);
      }
      if (engineMenuRef.current && !engineMenuRef.current.contains(e.target as Node)) {
        setEngineMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClick);
    return () => window.removeEventListener('mousedown', handleClick);
  }, [resMenuOpen, engineMenuOpen]);

  const handleNewVariation = useCallback(() => {
    setShuffling(true);
    onChange({
      ...wallpaper,
      seed: generateRandomSeed(),
    });
    setTimeout(() => setShuffling(false), 260);
  }, [wallpaper, onChange]);

  // Keyboard shortcuts: Esc to close, R for new variation, L for laptop frame toggle
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'Escape') {
        if (resMenuOpen || engineMenuOpen) {
          setResMenuOpen(false);
          setEngineMenuOpen(false);
        } else {
          onClose();
        }
      } else if (e.key.toLowerCase() === 'r') {
        handleNewVariation();
      } else if (e.key.toLowerCase() === 'l') {
        setLaptopMode((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, handleNewVariation, resMenuOpen, engineMenuOpen]);

  // Render live canvas whenever config, view mode, window size, or motion changes
  useEffect(() => {
    const engine = getWallpaperEngine();
    let rafId = 0;
    let lastTs = performance.now();

    const computeRenderDims = (): [number, number] => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (laptopMode) {
        // 16:10 Retina laptop frame ratio
        return [Math.round(1440 * Math.min(dpr, 1.5)), Math.round(900 * Math.min(dpr, 1.5))];
      }
      const w = Math.min(Math.round(window.innerWidth * dpr), 2560);
      const h = Math.min(Math.round(window.innerHeight * dpr), 1600);
      return [Math.max(640, w), Math.max(400, h)];
    };

    const drawFrame = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const [rw, rh] = computeRenderDims();
      engine.renderToCanvas(canvas, wallpaper, rw, rh, timeRef.current);
    };

    drawFrame();

    const onResize = () => drawFrame();
    window.addEventListener('resize', onResize);

    if (isPlaying) {
      const loop = (now: number) => {
        const dt = Math.min((now - lastTs) / 1000, 0.1);
        lastTs = now;
        timeRef.current += dt;
        drawFrame();
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      window.removeEventListener('resize', onResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [wallpaper, laptopMode, isPlaying]);

  const handlePaletteSelect = (paletteId: string, colors: WallpaperColors) => {
    onChange({
      ...wallpaper,
      paletteId,
      colors: { ...colors },
    });
  };

  const handleColorChange = (key: keyof WallpaperColors, value: string) => {
    onChange({
      ...wallpaper,
      paletteId: 'custom',
      colors: {
        ...wallpaper.colors,
        [key]: value,
      },
    });
  };

  const handleCategoryChange = (category: WallpaperCategory) => {
    const variant = wallpaper.variant % CATEGORY_META[category].variants.length;
    onChange({
      ...wallpaper,
      category,
      variant,
      subtitle: CATEGORY_META[category].variants[variant],
    });
    setEngineMenuOpen(false);
  };

  const handleVariantChange = (variant: number) => {
    onChange({
      ...wallpaper,
      variant,
      subtitle: CATEGORY_META[wallpaper.category].variants[variant],
    });
  };

  const handleStandardDownload = async () => {
    if (exportingTarget) return;
    setExportingTarget('standard');
    setResMenuOpen(false);
    await new Promise((r) => setTimeout(r, 30));
    try {
      await onExport(wallpaper, selectedRes, timeRef.current);
    } finally {
      setExportingTarget(null);
    }
  };

  const handleRetinaDownload = async () => {
    if (exportingTarget) return;
    setExportingTarget('retina');
    setResMenuOpen(false);
    await new Promise((r) => setTimeout(r, 30));
    try {
      // If user picked 14" Retina in dropdown, honor it; otherwise export flagship 16" Retina 3456x2234
      const retinaTarget = selectedRes.isRetina ? selectedRes : MACBOOK_RETINA_RESOLUTION;
      await onExport(wallpaper, retinaTarget, timeRef.current);
    } finally {
      setExportingTarget(null);
    }
  };

  const activeRetinaSpec = selectedRes.isRetina ? selectedRes : MACBOOK_RETINA_RESOLUTION;
  const activeCatMeta = CATEGORY_META[wallpaper.category];

  const liveCanvas = (
    <canvas
      ref={canvasRef}
      className="w-full h-full object-cover block"
    />
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-[#050507] flex flex-col animate-modal-in overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={`Customize ${wallpaper.name}`}
    >
      {/* Background stage: either Full-Bleed edge-to-edge or Studio Backdrop + MacBook Mockup */}
      <div className="relative flex-1 w-full h-full overflow-hidden">
        {!laptopMode ? (
          <div className="absolute inset-0">{liveCanvas}</div>
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center px-4 sm:px-8 pt-[78px] pb-[205px] overflow-hidden transition-colors duration-500"
            style={{
              background: `radial-gradient(ellipse 70% 58% at 50% 42%, ${wallpaper.colors.primary}44 0%, ${wallpaper.colors.secondary}22 36%, #07070b 74%, #050507 100%)`,
            }}
          >
            <LaptopMockup osStyle={osStyle}>{liveCanvas}</LaptopMockup>
          </div>
        )}

        {/* Top Floating Glassmorphic Toolbar */}
        <div className="absolute top-4 inset-x-4 z-30 flex items-center justify-between gap-2.5 pointer-events-none flex-wrap lg:flex-nowrap">
          {/* Left: Close + Title + Engine Switcher Dropdown */}
          <div className="pointer-events-auto glass-dock rounded-xl px-2.5 py-2 flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              title="Close Studio (Esc)"
              aria-label="Close Studio"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="h-4 w-px bg-white/10 hidden sm:block" />

            <div className="min-w-0 pr-1">
              <div className="flex items-center gap-2">
                <h2 className="text-[13px] font-semibold text-white truncate max-w-[160px] sm:max-w-[200px]">
                  {wallpaper.name}
                </h2>
                <span className="hidden md:inline text-[11px] font-mono-tech text-zinc-400">
                  #{wallpaper.seed}
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-1.5 mt-0.5">
                <span className="text-[10px] font-mono-tech px-1.5 py-0.2 rounded bg-white/[0.06] text-zinc-300 border border-white/[0.08]">
                  Standard HD
                </span>
                <span className="text-[10px] font-mono-tech px-1.5 py-0.2 rounded bg-cyan-500/15 text-cyan-200 border border-cyan-400/30">
                  MacBook Retina 16:10
                </span>
              </div>
            </div>

            {/* Compact Engine Category Dropdown (All 11 Engines) */}
            <div className="relative pl-1.5 border-l border-white/10" ref={engineMenuRef}>
              <button
                type="button"
                onClick={() => setEngineMenuOpen((o) => !o)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11.5px] font-medium text-white bg-gradient-to-r ${activeCatMeta.accentGradient} shadow-sm cursor-pointer`}
              >
                <span>{activeCatMeta.shortLabel}</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform ${engineMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {engineMenuOpen && (
                <div className="absolute left-0 mt-2.5 w-56 max-h-[65vh] overflow-y-auto rounded-xl glass-dock p-1.5 shadow-2xl z-50">
                  <div className="px-2.5 py-1 text-[10px] font-mono-tech uppercase tracking-wider text-zinc-400">
                    {ALL_CATEGORIES.length} Procedural Engines
                  </div>
                  {ALL_CATEGORIES.map((cat) => {
                    const m = CATEGORY_META[cat];
                    const active = wallpaper.category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => handleCategoryChange(cat)}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-[12px] transition-colors cursor-pointer ${
                          active
                            ? 'bg-white/12 text-white font-medium'
                            : 'text-zinc-300 hover:bg-white/[0.06]'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: m.dotColor }}
                          />
                          <span>{m.label}</span>
                        </span>
                        {active && <Check className="w-3.5 h-3.5 text-cyan-300 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right: Frame Toggle + Motion + Standard & Dedicated MacBook Retina Downloads */}
          <div className="pointer-events-auto flex items-center gap-2 flex-wrap justify-end">
            {/* Laptop Frame Preview Toggle */}
            <div className="glass-dock rounded-xl p-1 flex items-center gap-1">
              <button
                type="button"
                onClick={() => setLaptopMode(false)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium transition-all cursor-pointer ${
                  !laptopMode
                    ? 'bg-gradient-to-r from-indigo-500/30 to-cyan-500/30 text-white border border-indigo-400/35'
                    : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
                }`}
                title="Full-Bleed Canvas View (L)"
              >
                <Maximize2 className="w-3.5 h-3.5 text-cyan-300" />
                <span className="hidden xl:inline">Full Bleed</span>
              </button>
              <button
                type="button"
                onClick={() => setLaptopMode(true)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium transition-all cursor-pointer ${
                  laptopMode
                    ? 'bg-gradient-to-r from-violet-500/30 to-fuchsia-500/30 text-white border border-fuchsia-400/35'
                    : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
                }`}
                title="Laptop Mockup Preview (L)"
              >
                <Laptop className="w-3.5 h-3.5 text-fuchsia-300" />
                <span className="hidden xl:inline">Laptop Frame</span>
              </button>

              {laptopMode && (
                <button
                  type="button"
                  onClick={() =>
                    setOsStyle((prev) => (prev === 'macos' ? 'windows' : 'macos'))
                  }
                  className="ml-0.5 px-2 py-1.5 rounded-lg text-[11px] font-mono-tech text-cyan-200 bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/25 transition-colors cursor-pointer"
                  title="Switch Desktop OS Overlay"
                >
                  {osStyle === 'macos' ? 'macOS' : 'Win 11'}
                </button>
              )}
            </div>

            {/* Ambient Motion & Dock Visibility buttons */}
            <div className="hidden sm:flex glass-dock rounded-xl p-1 items-center gap-1">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                  isPlaying
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'text-zinc-400 hover:text-white hover:bg-white/10'
                }`}
                title={isPlaying ? 'Pause Ambient Drift' : 'Play Ambient Drift'}
                aria-label={isPlaying ? 'Pause Ambient Drift' : 'Play Ambient Drift'}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => setDockVisible((v) => !v)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                title={dockVisible ? 'Hide Studio Dock' : 'Show Studio Dock'}
                aria-label={dockVisible ? 'Hide Studio Dock' : 'Show Studio Dock'}
              >
                {dockVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Dual Quality Export Bar: Resolution Picker + Standard Download + Dedicated MacBook Retina Download */}
            <div className="glass-dock rounded-xl p-1 flex items-center gap-1.5">
              {/* All Resolutions Selector Dropdown */}
              <div className="relative" ref={resMenuRef}>
                <button
                  type="button"
                  onClick={() => setResMenuOpen((o) => !o)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11.5px] font-medium text-zinc-200 hover:bg-white/10 transition-colors cursor-pointer"
                  aria-haspopup="listbox"
                  aria-expanded={resMenuOpen}
                >
                  <span className="font-semibold text-white">{selectedRes.badge}</span>
                  <span className="hidden 2xl:inline font-mono-tech text-[10.5px] text-zinc-400">
                    {selectedRes.shortLabel}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-zinc-400 transition-transform ${
                      resMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {resMenuOpen && (
                  <div
                    role="listbox"
                    className="absolute right-0 mt-2.5 w-72 rounded-xl glass-dock p-1.5 shadow-2xl z-50"
                  >
                    <div className="px-2.5 py-1.5 text-[10px] font-mono-tech uppercase tracking-wider text-zinc-400">
                      Native Pixel Export Targets
                    </div>
                    {EXPORT_RESOLUTIONS.map((res) => {
                      const active = res.id === selectedRes.id;
                      return (
                        <button
                          key={res.id}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => {
                            setSelectedRes(res);
                            setResMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-white/12 text-white'
                              : 'text-zinc-300 hover:bg-white/[0.06]'
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[12.5px] font-medium leading-tight">
                                {res.label}
                              </span>
                              {res.isRetina && (
                                <span className="text-[9.5px] font-mono-tech px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-200 border border-cyan-400/30">
                                  16:10 Retina
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-mono-tech text-zinc-400 mt-0.5">
                              {res.shortLabel} · {res.badge}
                            </div>
                          </div>
                          {active && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Standard / Selected Target Download Button */}
              <button
                type="button"
                onClick={handleStandardDownload}
                disabled={exportingTarget !== null}
                title={`Download ${selectedRes.label} (${selectedRes.shortLabel} PNG)`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium text-zinc-100 bg-white/10 hover:bg-white/18 border border-white/15 disabled:opacity-60 transition-all cursor-pointer active:scale-[0.98]"
              >
                {exportingTarget === 'standard' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5 text-zinc-200" />
                )}
                <span>
                  {exportingTarget === 'standard' ? 'Rendering...' : 'Download'}
                </span>
              </button>

              {/* Dedicated MacBook Retina 16:10 Quality Download CTA */}
              <button
                type="button"
                onClick={handleRetinaDownload}
                disabled={exportingTarget !== null}
                title={`Export native ${activeRetinaSpec.label} (${activeRetinaSpec.shortLabel} 16:10 PNG)`}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[12px] font-semibold text-white bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-cyan-500 hover:brightness-110 disabled:opacity-65 transition-all cursor-pointer active:scale-[0.98] shadow-[0_0_22px_rgba(217,70,239,0.38)]"
              >
                {exportingTarget === 'retina' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>
                  {exportingTarget === 'retina' ? 'Rendering Retina...' : 'MacBook Retina'}
                </span>
                <span className="hidden md:inline font-mono-tech text-[10px] px-1.5 py-0.5 rounded bg-black/30 text-cyan-100 border border-white/20">
                  {activeRetinaSpec.shortLabel}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Floating Glassmorphic Control Dock */}
        {dockVisible ? (
          <div className="absolute bottom-4 inset-x-4 z-30 flex justify-center pointer-events-none">
            <div className="pointer-events-auto glass-dock rounded-2xl w-full max-w-[1160px] px-4 sm:px-5 py-3.5 flex flex-col gap-3">
              {/* Row 1: Curated Aesthetic Themes */}
              <div className="flex items-center justify-between gap-3 flex-wrap xl:flex-nowrap">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full">
                  {CURATED_PALETTES.map((palette) => {
                    const active = wallpaper.paletteId === palette.id;
                    return (
                      <button
                        key={palette.id}
                        type="button"
                        onClick={() =>
                          handlePaletteSelect(palette.id, palette.colors)
                        }
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap border transition-all cursor-pointer shrink-0 ${
                          active
                            ? 'bg-white/12 border-white/30 text-white'
                            : 'bg-white/[0.03] border-white/[0.06] text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.07]'
                        }`}
                      >
                        <span className="flex items-center -space-x-1">
                          <span
                            className="w-2.5 h-2.5 rounded-full ring-1 ring-black/60"
                            style={{ backgroundColor: palette.colors.primary }}
                          />
                          <span
                            className="w-2.5 h-2.5 rounded-full ring-1 ring-black/60"
                            style={{ backgroundColor: palette.colors.secondary }}
                          />
                          <span
                            className="w-2.5 h-2.5 rounded-full ring-1 ring-black/60"
                            style={{ backgroundColor: palette.colors.accent }}
                          />
                        </span>
                        <span>{palette.name}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Custom Color Pickers + Seed Variation Shuffle */}
                <div className="flex items-center gap-2.5 ml-auto shrink-0">
                  <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.07]">
                    {(
                      [
                        ['background', 'Base'],
                        ['primary', 'Primary'],
                        ['secondary', 'Secondary'],
                        ['accent', 'Accent'],
                      ] as const
                    ).map(([key, label]) => (
                      <label
                        key={key}
                        className="flex items-center gap-1 cursor-pointer group"
                        title={`${label}: ${wallpaper.colors[key]}`}
                      >
                        <input
                          type="color"
                          value={wallpaper.colors[key]}
                          onChange={(e) => handleColorChange(key, e.target.value)}
                          className="studio-color w-4 h-4"
                          aria-label={`${label} color`}
                        />
                        <span className="hidden 2xl:inline text-[11px] text-zinc-400 group-hover:text-zinc-200 transition-colors">
                          {label}
                        </span>
                      </label>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleNewVariation}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11.5px] font-medium text-white bg-gradient-to-r from-violet-500/25 via-fuchsia-500/25 to-cyan-500/25 hover:from-violet-500/40 hover:via-fuchsia-500/40 hover:to-cyan-500/40 border border-fuchsia-400/35 transition-all cursor-pointer active:scale-[0.97] shrink-0"
                    title="Generate New Seed Variation (R)"
                  >
                    <Shuffle
                      className={`w-3.5 h-3.5 text-fuchsia-300 transition-transform duration-300 ${
                        shuffling ? 'rotate-180' : ''
                      }`}
                    />
                    <span>New Variation</span>
                  </button>
                </div>
              </div>

              {/* Divider */}
              <div className="h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent" />

              {/* Row 2: Variant Selector + Real-time Complexity / Distortion / Grain Sliders */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                {/* Variant pills */}
                <div className="lg:col-span-7 flex items-center gap-1.5 overflow-x-auto no-scrollbar pr-2">
                  <span className="text-[10.5px] font-mono-tech uppercase tracking-wider text-zinc-400 mr-1 shrink-0">
                    Style
                  </span>
                  {activeCatMeta.variants.map((vName, idx) => {
                    const active = wallpaper.variant === idx;
                    return (
                      <button
                        key={vName}
                        type="button"
                        onClick={() => handleVariantChange(idx)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                          active
                            ? `bg-gradient-to-r ${activeCatMeta.accentGradient} text-white shadow-sm`
                            : 'bg-white/[0.04] text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.08]'
                        }`}
                      >
                        {vName}
                      </button>
                    );
                  })}
                </div>

                {/* Sliders */}
                <div className="lg:col-span-5 grid grid-cols-3 gap-3.5">
                  {/* Complexity */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-zinc-400 font-medium">Complexity</span>
                      <span className="font-mono-tech text-zinc-300">
                        {Math.round(wallpaper.complexity * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.15}
                      max={1}
                      step={0.01}
                      value={wallpaper.complexity}
                      onChange={(e) =>
                        onChange({
                          ...wallpaper,
                          complexity: parseFloat(e.target.value),
                        })
                      }
                      className="studio-slider w-full"
                    />
                  </div>

                  {/* Distortion */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-zinc-400 font-medium">Distortion</span>
                      <span className="font-mono-tech text-zinc-300">
                        {Math.round(wallpaper.distortion * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={wallpaper.distortion}
                      onChange={(e) =>
                        onChange({
                          ...wallpaper,
                          distortion: parseFloat(e.target.value),
                        })
                      }
                      className="studio-slider w-full"
                    />
                  </div>

                  {/* Film Grain */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-zinc-400 font-medium">Film Grain</span>
                      <span className="font-mono-tech text-zinc-300">
                        {Math.round(wallpaper.grain * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={wallpaper.grain}
                      onChange={(e) =>
                        onChange({
                          ...wallpaper,
                          grain: parseFloat(e.target.value),
                        })
                      }
                      className="studio-slider w-full"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30">
            <button
              type="button"
              onClick={() => setDockVisible(true)}
              className="glass-dock px-3.5 py-2 rounded-full text-[12px] font-medium text-zinc-200 hover:text-white inline-flex items-center gap-2 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Show Studio Controls</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
