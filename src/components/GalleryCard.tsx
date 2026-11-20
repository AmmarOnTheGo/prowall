import { useEffect, useRef, useState } from 'react';
import { Download, SlidersHorizontal, Loader2 } from 'lucide-react';
import { WallpaperConfig } from '../types/wallpaper';
import { CATEGORY_META } from '../data/presets';
import { getWallpaperEngine } from '../engine/webglEngine';

interface GalleryCardProps {
  wallpaper: WallpaperConfig;
  onSelect: (wallpaper: WallpaperConfig) => void;
  onQuickDownload: (wallpaper: WallpaperConfig) => Promise<void>;
}

export function GalleryCard({
  wallpaper,
  onSelect,
  onQuickDownload,
}: GalleryCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [hovered, setHovered] = useState(false);

  const meta = CATEGORY_META[wallpaper.category];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = getWallpaperEngine();
    // Render crisp high-DPI 16:9 thumbnail directly via WebGL2 GPU
    engine.renderToCanvas(canvas, wallpaper, 800, 450, 0);
  }, [wallpaper]);

  const handleQuickDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (downloading) return;
    setDownloading(true);
    try {
      await onQuickDownload(wallpaper);
    } finally {
      setDownloading(false);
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
        borderColor: hovered ? `${wallpaper.colors.accent}66` : 'rgba(255,255,255,0.09)',
        boxShadow: hovered
          ? `0 22px 54px -18px ${wallpaper.colors.secondary}55, 0 0 0 1px ${wallpaper.colors.accent}35`
          : '0 8px 24px -16px rgba(0,0,0,0.65)',
      }}
      className="group relative flex flex-col rounded-2xl bg-[#141418] border overflow-hidden transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400/60"
    >
      {/* Subtle top chromatic accent bar matching the wallpaper's own palette */}
      <div
        className="h-[2px] w-full opacity-75 group-hover:opacity-100 transition-opacity"
        style={{
          background: `linear-gradient(90deg, ${wallpaper.colors.primary}, ${wallpaper.colors.secondary}, ${wallpaper.colors.accent})`,
        }}
      />

      {/* 16:9 Live Procedural Preview Canvas */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#09090b]">
        <canvas
          ref={canvasRef}
          className="w-full h-full object-cover block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045]"
        />

        {/* Subtle gradient sheen & floating hover controls */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

        {/* Top-left color-coded category pill */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium tracking-wide backdrop-blur-md border ${meta.badgeClass}`}
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: meta.dotColor }}
            />
            {meta.shortLabel}
          </span>
        </div>

        {/* Hover action controls */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
          <button
            type="button"
            onClick={handleQuickDownload}
            title="Instant 4K UHD PNG Download"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-white bg-black/65 hover:bg-indigo-600/85 backdrop-blur-md border border-white/20 transition-colors cursor-pointer"
          >
            {downloading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5 text-cyan-300" />
            )}
            <span>4K PNG</span>
          </button>
        </div>

        <div className="absolute bottom-3 right-3 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 pointer-events-none">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] font-semibold text-white bg-gradient-to-r from-indigo-500/85 via-fuchsia-500/85 to-cyan-500/85 backdrop-blur-md border border-white/25 shadow-lg">
            <SlidersHorizontal className="w-3 h-3" />
            Customize in Pro Studio
          </span>
        </div>
      </div>

      {/* Minimalist Studio Metadata Footer */}
      <div className="px-4 py-3.5 flex items-center justify-between gap-3 bg-gradient-to-b from-[#16161c] to-[#121216]">
        <div className="min-w-0">
          <h3 className="text-[14px] font-semibold text-zinc-100 group-hover:text-white truncate tracking-tight transition-colors">
            {wallpaper.name}
          </h3>
          <p className="text-[12px] text-zinc-400 truncate mt-0.5">
            {wallpaper.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {/* Palette color swatch dots */}
          <div className="flex items-center -space-x-1" aria-label="Color palette">
            {[
              wallpaper.colors.primary,
              wallpaper.colors.secondary,
              wallpaper.colors.accent,
            ].map((color, idx) => (
              <span
                key={`${wallpaper.id}-swatch-${idx}`}
                className="w-3.5 h-3.5 rounded-full ring-2 ring-[#141418] shadow-sm"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>

          <span className="text-[11px] font-mono-tech text-zinc-400 bg-white/[0.04] border border-white/[0.08] px-1.5 py-0.5 rounded">
            #{wallpaper.seed}
          </span>
        </div>
      </div>
    </article>
  );
}
