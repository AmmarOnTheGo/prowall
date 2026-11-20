import { ExportResolution, WallpaperConfig } from '../types/wallpaper';
import { getWallpaperEngine } from '../engine/webglEngine';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export interface ExportResult {
  filename: string;
  renderMs: number;
  fileSize: string;
  resolution: ExportResolution;
}

/**
 * Renders the wallpaper off-screen at the exact target pixel dimensions
 * (e.g., 3840x2160 4K UHD) and triggers an instant browser PNG download.
 */
export async function downloadWallpaperPng(
  config: WallpaperConfig,
  resolution: ExportResolution,
  time = 0
): Promise<ExportResult> {
  const engine = getWallpaperEngine();
  const { blob, renderMs } = await engine.exportToPngBlob(
    config,
    resolution.width,
    resolution.height,
    time
  );

  const filename = `prowall-${slugify(config.name)}-${resolution.width}x${resolution.height}-s${config.seed}.png`;
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Release object URL after browser initiates download
  setTimeout(() => URL.revokeObjectURL(url), 4000);

  return {
    filename,
    renderMs,
    fileSize: formatBytes(blob.size),
    resolution,
  };
}
