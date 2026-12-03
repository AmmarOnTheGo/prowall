import { useEffect, useRef, useState } from 'react';
import { Download, SlidersHorizontal, Loader2, Laptop } from 'lucide-react';
import { WallpaperConfig } from '../types/wallpaper';
import { CATEGORY_META } from '../data/presets';
import { getWallpaperEngine } from '../engine/webglEngine';

interface GalleryCardProps {
  wallpaper: WallpaperConfig;
  onSelect: (wallpaper: WallpaperConfig) => void;
  onQuickDownloadStandard: (wallpaper: WallpaperConfig) => Promise<void>;
  onQuickDownloadRetina: (wallpaper: WallpaperConfig) => Promise<void>;
}

export function GalleryCard({
  wallpaper,
  onSelect,
  onQuickDownloadStandard,
  onQuickDownloadRetina,
}: GalleryCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [downloadingMode, setDownloadingMode] = useState<'standard' | 'retina' | null>(null);
  const [hovered, setHovered] = useState(false);

  const meta = CATEGORY_META[wallpaper.category];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = getWallpaperEngine();
    // Render crisp high-DPI 16:10 widescreen laptop thumbnail directly via WebGL2 GPU
    engine.renderToCanvas(canvas, wallpaper, 800, 500, 0);
  }, [wallpaper]);

  const handleQuickStandard = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (downloadingMode) return;
    setDownloadingMode('standard');
    try {
      await onQuickDownloadStandard(wallpaper);
    } finally {
      setDownloadingMode(null);
    }
  };

  const handleQuickRetina = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (downloadingMode) return;
    setDownloadingMode('retina');
    try {
      await onQuickDownloadRetina(wallpaper);
    } finally {
      setDownloadingMode(null);
    }
  };

  return (
    <article
      onClick={() => onSelect(wallpaper)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(wallpaper);
        }
      }}
      style={{
        borderColor: hovered ? `${wallpaper.colors.accent}55` : 'rgba(255,255,255,0.075)',
        boxShadow: hovered
          ? `0 26px 60px -20px ${wallpaper.colors.secondary}48, 0 0 0 1px ${wallpaper.colors.accent}28`
          : '0 10px 30px -18px rgba(0,0,0,0.75)',
      }}
      className="group relative flex flex-col rounded-2xl bg-[#121216]/90 border overflow-hidden transition-all duration-300 ease-out hover:-translate-y-1 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400/60"
    >
      {/* 16:10 Widescreen Laptop Live Procedural Preview Canvas */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#09090b]">
        <canvas
          ref={canvasRef}
          className="w-full h-full object-cover block transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045]"
        />

        {/* Delicate editorial hover vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/25 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

        {/* Subtle hover-only category pill so artwork remains pristine at rest */}
        <div className="absolute top-3 left-3 opacity-0 -translate-y-0.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 pointer-events-none">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-medium tracking-wide backdrop-blur-md border ${meta.badgeClass}`}
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: meta.dotColor }}
            />
            {meta.shortLabel}
          </span>
        </div>

        {/* Hover quick download controls: Standard HD & MacBook Retina 16:10 */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-0 -translate-y-0.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
          <button
            type="button"
            onClick={handleQuickStandard}
            title="Download Standard HD (1920 × 1080 PNG)"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10.5px] font-medium text-zinc-100 bg-black/60 hover:bg-zinc-800/95 backdrop-blur-md border border-white/15 transition-colors cursor-pointer"
          >
            {downloadingMode === 'standard' ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Download className="w-3 h-3 text-zinc-300" />
            )}
            <span>HD</span>
          </button>

          <button
            type="button"
            onClick={handleQuickRetina}
            title="Download MacBook Retina 16:10 (3456 × 2234 PNG)"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10.5px] font-semibold text-white bg-gradient-to-r from-indigo-500/90 to-cyan-500/90 hover:brightness-110 backdrop-blur-md border border-white/25 transition-all cursor-pointer shadow-md"
          >
            {downloadingMode === 'retina' ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Laptop className="w-3 h-3 text-white" />
            )}
            <span>Retina 16:10</span>
          </button>
        </div>

        {/* Bottom-right subtle studio customize pill on hover */}
        <div className="absolute bottom-3 right-3 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 pointer-events-none">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium text-white bg-black/55 backdrop-blur-md border border-white/20">
            <SlidersHorizontal className="w-3 h-3 text-fuchsia-300" />
            Customize
          </span>
        </div>
      </div>

      {/* Whisper-Clean Editorial Metadata Footer */}
      <div className="px-4 py-3.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[13.5px] font-medium text-zinc-100 group-hover:text-white truncate tracking-tight transition-colors">
            {wallpaper.name}
          </h3>
          <p className="text-[11.5px] text-zinc-500 truncate mt-0.5">
            {meta.shortLabel} · {wallpaper.subtitle}
          </p>
        </div>

        {/* Restrained palette swatch dots */}
        <div className="flex items-center -space-x-1 shrink-0" aria-label="Color palette">
          {[
            wallpaper.colors.primary,
            wallpaper.colors.secondary,
            wallpaper.colors.accent,
          ].map((color, idx) => (
            <span
              key={`${wallpaper.id}-swatch-${idx}`}
              className="w-3 h-3 rounded-full ring-2 ring-[#121216]"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>
    </article>
  );
}
