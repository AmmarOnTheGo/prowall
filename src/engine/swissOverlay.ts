import { WallpaperConfig } from '../types/wallpaper';

function seededRand(seed: number): () => number {
  let s = Math.floor(seed * 7919 + 104729) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(255,255,255,${alpha})`;
  return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
}

/**
 * Resolution-independent vector & Swiss International Typographic Style overlay.
 * Renders razor-sharp hairline grids, Bauhaus geometric forms, and crisp modernist
 * typography at any export resolution (1080p, MacBook Retina 3456x2234, 4K UHD).
 */
export function renderSwissPosterOverlay(
  ctx: CanvasRenderingContext2D,
  config: WallpaperConfig,
  width: number,
  height: number
): void {
  const rand = seededRand(config.seed + config.variant * 131);
  const unit = Math.min(width, height) / 1000;
  const marginX = width * 0.068;
  const marginY = height * 0.082;
  const innerW = width - marginX * 2;
  const innerH = height - marginY * 2;
  const { primary, secondary, accent } = config.colors;

  ctx.save();

  // Shared 12-column Swiss hairline grid (subtle & architectural)
  const cols = config.variant === 2 ? 16 : 12;
  const rows = config.variant === 2 ? 10 : 6;
  const colW = innerW / cols;
  const rowH = innerH / rows;

  ctx.strokeStyle = hexToRgba(secondary, 0.14);
  ctx.lineWidth = Math.max(1, unit * 1.15);

  for (let c = 0; c <= cols; c++) {
    const x = Math.round(marginX + c * colW) + 0.5;
    ctx.beginPath();
    ctx.moveTo(x, marginY);
    ctx.lineTo(x, height - marginY);
    ctx.stroke();
  }
  for (let r = 0; r <= rows; r++) {
    const y = Math.round(marginY + r * rowH) + 0.5;
    ctx.beginPath();
    ctx.moveTo(marginX, y);
    ctx.lineTo(width - marginX, y);
    ctx.stroke();
  }

  // Outer editorial border hairlines
  ctx.strokeStyle = hexToRgba(secondary, 0.28);
  ctx.lineWidth = Math.max(1, unit * 1.4);
  ctx.strokeRect(marginX, marginY, innerW, innerH);

  // Subtle registration crosshairs at 4 corners
  const cross = unit * 10;
  ctx.strokeStyle = hexToRgba(accent, 0.65);
  ctx.lineWidth = Math.max(1, unit * 1.5);
  const corners = [
    [marginX, marginY],
    [width - marginX, marginY],
    [marginX, height - marginY],
    [width - marginX, height - marginY],
  ];
  corners.forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.moveTo(cx - cross, cy);
    ctx.lineTo(cx + cross, cy);
    ctx.moveTo(cx, cy - cross);
    ctx.lineTo(cx, cy + cross);
    ctx.stroke();
  });

  const monoFont = `${Math.round(unit * 17)}px "JetBrains Mono", ui-monospace, monospace`;
  const sansDisplay = `700 ${Math.round(unit * 124)}px "Plus Jakarta Sans", "Inter", "Helvetica Neue", Helvetica, Arial, sans-serif`;
  const sansSub = `500 ${Math.round(unit * 22)}px "Inter", "Helvetica Neue", Helvetica, Arial, sans-serif`;

  if (config.variant === 0) {
    // Variant 0: Zurich 01 Grid — Asymmetric Bauhaus arcs on right, quiet icon space on left
    const gridRadius = Math.min(colW * 3, rowH * 2) * (0.85 + config.complexity * 0.25);
    const anchorX = marginX + colW * 8;
    const anchorY = marginY + rowH * 3;

    // Large architectural quarter-circle & concentric ring
    ctx.fillStyle = hexToRgba(primary, 0.85);
    ctx.beginPath();
    ctx.moveTo(anchorX, anchorY);
    ctx.arc(anchorX, anchorY, gridRadius, Math.PI, Math.PI * 1.5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = hexToRgba(accent, 0.92);
    ctx.beginPath();
    ctx.moveTo(anchorX, anchorY);
    ctx.arc(anchorX, anchorY, gridRadius * 0.72, 0, Math.PI * 0.5);
    ctx.closePath();
    ctx.fill();

    // Precision geometric circle outline
    ctx.strokeStyle = hexToRgba(secondary, 0.72);
    ctx.lineWidth = Math.max(1.5, unit * 2.4);
    ctx.beginPath();
    ctx.arc(anchorX, anchorY, gridRadius * (0.46 + config.distortion * 0.25), 0, Math.PI * 2);
    ctx.stroke();

    // Solid rectangular Swiss bar accent
    ctx.fillStyle = hexToRgba(secondary, 0.88);
    ctx.fillRect(
      marginX + colW * 5,
      marginY + rowH * 4,
      colW * 3,
      rowH * 0.22
    );

    // Crisp modernist typography (bottom-right & top-right index)
    ctx.fillStyle = hexToRgba(secondary, 0.92);
    ctx.font = sansDisplay;
    ctx.textBaseline = 'top';
    const num = String((config.seed % 89) + 10);
    ctx.fillText(num, marginX + colW * 0.2, marginY + rowH * 4.25);

    ctx.font = monoFont;
    ctx.fillStyle = hexToRgba(secondary, 0.62);
    ctx.fillText(`ZURICH / GRID SYSTEM ${num}`, marginX + colW * 0.22, marginY + rowH * 0.24);
    ctx.textAlign = 'right';
    ctx.fillText(
      `RATIO 16:10 · SERIES #${config.seed}`,
      width - marginX - colW * 0.2,
      height - marginY - rowH * 0.36
    );
  } else if (config.variant === 1) {
    // Variant 1: Helvetica System — Clean International Typographic Poster
    const barCount = Math.floor(3 + config.complexity * 5);
    for (let i = 0; i < barCount; i++) {
      const colIdx = Math.floor(6 + (i % 5));
      const rowIdx = Math.floor(1 + rand() * 3.5);
      const wCols = 1 + Math.floor(rand() * 2);
      ctx.fillStyle =
        i === 0
          ? hexToRgba(accent, 0.92)
          : hexToRgba(i % 2 === 0 ? primary : secondary, 0.28 + rand() * 0.38);
      ctx.fillRect(
        marginX + colIdx * colW,
        marginY + rowIdx * rowH,
        Math.min(wCols * colW, width - marginX - (marginX + colIdx * colW)),
        rowH * (0.35 + config.distortion * 0.45)
      );
    }

    // Crisp Swiss headline aligned precisely to column 1
    ctx.fillStyle = hexToRgba(secondary, 0.94);
    ctx.font = `700 ${Math.round(unit * 84)}px "Plus Jakarta Sans", "Inter", "Helvetica Neue", sans-serif`;
    ctx.textBaseline = 'alphabetic';
    const words = ['FORM', 'RAUM', 'GRID', 'NULL', 'TONE', 'AXIS'];
    const word = words[config.seed % words.length];
    ctx.fillText(word, marginX + colW * 0.25, marginY + rowH * 4.95);

    // Accent vermilion/chroma dot
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(
      marginX + colW * 10.5,
      marginY + rowH * 1.5,
      unit * (38 + config.complexity * 28),
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Minimal editorial metadata
    ctx.font = sansSub;
    ctx.fillStyle = hexToRgba(secondary, 0.72);
    ctx.fillText('International Typographic Composition', marginX + colW * 0.28, marginY + rowH * 5.38);

    ctx.font = monoFont;
    ctx.fillStyle = hexToRgba(secondary, 0.55);
    ctx.fillText(`EDITION // ${config.seed}`, marginX + colW * 0.28, marginY + rowH * 0.42);
    ctx.textAlign = 'right';
    ctx.fillText('ARCHIVAL MATTE 16:10', width - marginX - colW * 0.25, marginY + rowH * 0.42);
  } else if (config.variant === 2) {
    // Variant 2: Modular Matrix — Braun / Dieter Rams rhythmic geometric precision
    const dotCols = 12;
    const dotRows = 6;
    const startX = marginX + colW * 5;
    const endX = width - marginX - colW * 0.5;
    const startY = marginY + rowH * 1.4;
    const endY = height - marginY - rowH * 1.4;
    const stepX = (endX - startX) / (dotCols - 1);
    const stepY = (endY - startY) / (dotRows - 1);

    for (let r = 0; r < dotRows; r++) {
      for (let c = 0; c < dotCols; c++) {
        const cx = startX + c * stepX;
        const cy = startY + r * stepY;
        const v = rand();
        const wave = Math.sin((c * 0.55 + r * 0.7) * (1 + config.distortion) + config.seed);
        const radius = unit * (6 + Math.max(0, wave) * 14 * (0.5 + config.complexity * 0.7));

        if (v > 0.86) {
          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.arc(cx, cy, radius * 1.15, 0, Math.PI * 2);
          ctx.fill();
        } else if (v > 0.35) {
          ctx.fillStyle = hexToRgba(secondary, 0.25 + Math.max(0, wave) * 0.58);
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = hexToRgba(secondary, 0.35);
          ctx.lineWidth = Math.max(1, unit * 1.4);
          ctx.beginPath();
          ctx.arc(cx, cy, radius * 0.9, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    // Precision instrument rule on lower-left
    ctx.fillStyle = accent;
    ctx.fillRect(marginX + colW * 0.4, height - marginY - rowH * 1.15, colW * 2.2, unit * 4.5);
    ctx.font = monoFont;
    ctx.fillStyle = hexToRgba(secondary, 0.78);
    ctx.fillText(`MODULAR MATRIX // ${config.seed}`, marginX + colW * 0.4, height - marginY - rowH * 0.65);
    ctx.fillStyle = hexToRgba(secondary, 0.48);
    ctx.fillText('SYSTEM 16:10 · RETINA SPEC', marginX + colW * 0.4, height - marginY - rowH * 0.32);
  } else {
    // Variant 3: Kinetic Bauhaus — Overlapping translucent modernist rings & diagonal rule
    const count = Math.floor(3 + config.complexity * 3);
    const centerY = height * 0.5;
    const baseX = width * 0.54;
    const spread = innerW * (0.06 + config.distortion * 0.08);
    const baseR = Math.min(innerW, innerH) * 0.29;

    for (let i = 0; i < count; i++) {
      const fi = i / Math.max(count - 1, 1);
      const cx = baseX + (fi - 0.35) * spread * count * 0.65;
      const r = baseR * (1.0 - fi * 0.14);

      ctx.fillStyle =
        i === count - 1
          ? hexToRgba(accent, 0.85)
          : hexToRgba(i % 2 === 0 ? primary : secondary, 0.22 + fi * 0.25);
      ctx.beginPath();
      ctx.arc(cx, centerY, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = hexToRgba(secondary, 0.42);
      ctx.lineWidth = Math.max(1, unit * 1.6);
      ctx.stroke();
    }

    // Crisp architectural diagonal datum line
    ctx.strokeStyle = hexToRgba(accent, 0.75);
    ctx.lineWidth = Math.max(1.5, unit * 2.0);
    ctx.beginPath();
    ctx.moveTo(marginX + colW * 1.0, height - marginY - rowH * 0.8);
    ctx.lineTo(marginX + colW * 4.5, marginY + rowH * 0.8);
    ctx.stroke();

    ctx.font = monoFont;
    ctx.fillStyle = hexToRgba(secondary, 0.78);
    ctx.fillText(`BAUHAUS STUDY 0${(config.seed % 9) + 1}`, marginX + colW * 0.3, marginY + rowH * 0.45);
    ctx.fillStyle = hexToRgba(secondary, 0.5);
    ctx.fillText(`SEED #${config.seed} · 16:10`, marginX + colW * 0.3, height - marginY - rowH * 0.35);
  }

  ctx.restore();
}
