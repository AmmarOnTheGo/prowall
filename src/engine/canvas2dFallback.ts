import { WallpaperConfig } from '../types/wallpaper';
import { renderSwissPosterOverlay } from './swissOverlay';
import { renderFunOverlay } from './funVectorOverlay';

function seededRandom(seed: number): () => number {
  let s = Math.floor(seed) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Pure HTML5 2D Canvas procedural fallback renderer.
 * Ensures AuraWall renders crisp, multi-resolution procedural wallpapers
 * even on devices or browsers without WebGL2 acceleration.
 */
export function renderCanvas2DFallback(
  ctx: CanvasRenderingContext2D,
  config: WallpaperConfig,
  width: number,
  height: number
): void {
  const rand = seededRandom(config.seed + config.variant * 97);
  const { background, primary, secondary, accent } = config.colors;

  ctx.save();
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  if (config.category === 'mesh') {
    const blobs = 5 + Math.floor(config.complexity * 5);
    const palette = [primary, secondary, accent];
    for (let i = 0; i < blobs; i++) {
      const cx = rand() * width;
      const cy = rand() * height;
      const r = (0.3 + rand() * 0.55) * Math.max(width, height);
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      const col = palette[i % palette.length];
      grad.addColorStop(0, col);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.45 + rand() * 0.35;
      ctx.globalCompositeOperation = i % 2 === 0 ? 'screen' : 'lighter';
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }
  } else if (config.category === 'waves') {
    const lines = 12 + Math.floor(config.complexity * 20);
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < lines; i++) {
      const t = i / Math.max(lines - 1, 1);
      const yBase = height * (0.12 + t * 0.78);
      const amp = height * (0.04 + config.distortion * 0.12);
      const freq = 0.002 + rand() * 0.004;
      const phase = rand() * Math.PI * 2;
      ctx.beginPath();
      for (let x = 0; x <= width; x += Math.max(4, Math.floor(width / 160))) {
        const y =
          yBase +
          Math.sin(x * freq + phase) * amp +
          Math.cos(x * freq * 1.9 - phase) * amp * 0.4;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = i % 4 === 0 ? accent : i % 2 === 0 ? secondary : primary;
      ctx.lineWidth = Math.max(1, (width / 1200) * (i % 4 === 0 ? 2 : 1.1));
      ctx.globalAlpha = 0.35 + t * 0.5;
      ctx.stroke();
    }
  } else if (config.category === 'geometric') {
    const horizon = height * 0.54;
    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, background);
    sky.addColorStop(1, primary);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, horizon);

    ctx.strokeStyle = secondary;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = Math.max(1, width / 1400);
    const cols = 10 + Math.floor(config.complexity * 14);
    for (let i = -cols; i <= cols; i++) {
      ctx.beginPath();
      ctx.moveTo(width * 0.5 + i * (width / cols) * 0.18, horizon);
      ctx.lineTo(width * 0.5 + i * (width / cols) * 1.4, height);
      ctx.stroke();
    }
    const rows = 10 + Math.floor(config.complexity * 12);
    for (let r = 1; r <= rows; r++) {
      const f = Math.pow(r / rows, 1.9);
      const y = horizon + f * (height - horizon);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  } else if (config.category === 'swiss') {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);
    renderSwissPosterOverlay(ctx, config, width, height);
  } else if (config.category === 'fun') {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);
    renderFunOverlay(ctx, config, width, height);
  } else if (config.category === 'oled') {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);
    const grad = ctx.createRadialGradient(
      width * 0.65,
      height * 0.55,
      0,
      width * 0.65,
      height * 0.55,
      width * 0.45
    );
    grad.addColorStop(0, accent);
    grad.addColorStop(0.3, primary);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  } else if (
    config.category === 'matte' ||
    config.category === 'film' ||
    config.category === 'architecture' ||
    config.category === 'landscapes' ||
    config.category === 'editorial3d'
  ) {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, background);
    grad.addColorStop(0.55, primary);
    grad.addColorStop(1, secondary);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  } else {
    // Space fallback
    const nebGrad = ctx.createRadialGradient(
      width * (0.3 + rand() * 0.4),
      height * (0.25 + rand() * 0.35),
      0,
      width * 0.5,
      height * 0.5,
      width * 0.75
    );
    nebGrad.addColorStop(0, secondary);
    nebGrad.addColorStop(0.5, primary);
    nebGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = nebGrad;
    ctx.fillRect(0, 0, width, height);

    ctx.globalAlpha = 1;
    const starCount = 120 + Math.floor(config.complexity * 240);
    for (let i = 0; i < starCount; i++) {
      const x = rand() * width;
      const y = rand() * height;
      const r = (0.5 + rand() * 1.6) * (width / 1600);
      ctx.fillStyle = rand() > 0.85 ? accent : '#ffffff';
      ctx.globalAlpha = 0.35 + rand() * 0.65;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0.6, r), 0, Math.PI * 2);
      ctx.fill();
    }

    // Planetary horizon limb
    const planetR = width * 0.9;
    const cx = width * 0.5;
    const cy = height + planetR * 0.76;
    const glow = ctx.createRadialGradient(cx, cy, planetR * 0.98, cx, cy, planetR * 1.07);
    glow.addColorStop(0, accent);
    glow.addColorStop(0.35, secondary);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    ctx.globalAlpha = 1;
    ctx.fillStyle = background;
    ctx.beginPath();
    ctx.arc(cx, cy, planetR, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
