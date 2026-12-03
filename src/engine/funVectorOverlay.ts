import { WallpaperConfig } from '../types/wallpaper';

function seededRand(seed: number): () => number {
  let s = Math.floor(seed * 48271 + 9973) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [16, 16, 24];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function mixColor(a: string, b: string, t: number): string {
  const [r1, g1, b1] = parseHex(a);
  const [r2, g2, b2] = parseHex(b);
  const k = Math.max(0, Math.min(1, t));
  const r = Math.round(r1 + (r2 - r1) * k);
  const g = Math.round(g1 + (g2 - g1) * k);
  const bl = Math.round(b1 + (b2 - b1) * k);
  return `rgb(${r}, ${g}, ${bl})`;
}

function hexAlpha(hex: string, alpha: number): string {
  const [r, g, b] = parseHex(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// ============================================================================
// VARIANT 0: RETRO PIXEL-ART LANDSCAPE (Crisp Nearest-Neighbor 16-bit Vista)
// ============================================================================
function renderRetroPixelLandscape(
  ctx: CanvasRenderingContext2D,
  config: WallpaperConfig,
  width: number,
  height: number
): void {
  const rand = seededRand(config.seed + 31);
  // Crisp 16:10 pixel grid (density responsive to complexity)
  const gridW = Math.round(140 + config.complexity * 56);
  const gridH = Math.max(75, Math.round((gridW * height) / Math.max(width, 1)));

  const pxCanvas = document.createElement('canvas');
  pxCanvas.width = gridW;
  pxCanvas.height = gridH;
  const pctx = pxCanvas.getContext('2d');
  if (!pctx) return;

  const { background, primary, secondary, accent } = config.colors;
  const horizonY = Math.round(gridH * 0.64);

  // 1. Classic Bayer-dithered twilight sky bands
  const skyBands = [
    background,
    mixColor(background, primary, 0.55),
    primary,
    mixColor(primary, secondary, 0.55),
    secondary,
    mixColor(secondary, accent, 0.6),
  ];

  for (let y = 0; y < horizonY; y++) {
    const t = y / horizonY;
    const bandPos = t * (skyBands.length - 1);
    const idx = Math.min(skyBands.length - 2, Math.floor(bandPos));
    const frac = bandPos - idx;
    for (let x = 0; x < gridW; x++) {
      // Ordered 2x2 retro dither between sky color bands
      const bayer = ((x & 1) * 2 + (y & 1)) / 4;
      const useNext = frac > 0.35 && frac - 0.35 > bayer * 0.55;
      pctx.fillStyle = skyBands[useNext ? idx + 1 : idx];
      pctx.fillRect(x, y, 1, 1);
    }
  }

  // 2. Crisp pixel stars in upper sky
  const starCount = Math.round(28 + config.complexity * 42);
  for (let i = 0; i < starCount; i++) {
    const sx = Math.floor(rand() * gridW);
    const sy = Math.floor(rand() * (horizonY * 0.62));
    pctx.fillStyle = rand() > 0.25 ? '#ffffff' : accent;
    pctx.fillRect(sx, sy, 1, 1);
    if (rand() > 0.86) {
      // Tiny cross sparkle star
      pctx.fillStyle = hexAlpha(accent, 0.65);
      pctx.fillRect(sx - 1, sy, 1, 1);
      pctx.fillRect(sx + 1, sy, 1, 1);
      pctx.fillRect(sx, sy - 1, 1, 1);
      pctx.fillRect(sx, sy + 1, 1, 1);
    }
  }

  // 3. Pixel moon / retro sun + pixel clouds
  const moonX = Math.round(gridW * (0.24 + rand() * 0.52));
  const moonY = Math.round(horizonY * (0.34 + rand() * 0.2));
  const moonR = Math.round(gridH * 0.11);

  for (let dy = -moonR - 4; dy <= moonR + 4; dy++) {
    for (let dx = -moonR - 4; dx <= moonR + 4; dx++) {
      const dist = Math.hypot(dx, dy);
      if (dist <= moonR) {
        pctx.fillStyle = dist < moonR * 0.72 ? '#fff8eb' : accent;
        pctx.fillRect(moonX + dx, moonY + dy, 1, 1);
      } else if (dist <= moonR + 3 && ((dx + dy) & 1) === 0) {
        pctx.fillStyle = hexAlpha(accent, 0.45);
        pctx.fillRect(moonX + dx, moonY + dy, 1, 1);
      }
    }
  }

  // Soft flat-bottom pixel clouds
  const clouds = 3 + Math.floor(rand() * 3);
  for (let c = 0; c < clouds; c++) {
    const cx = Math.floor(rand() * gridW);
    const cy = Math.floor(horizonY * (0.28 + rand() * 0.42));
    const cw = 12 + Math.floor(rand() * 18);
    pctx.fillStyle = mixColor(secondary, accent, 0.5);
    pctx.fillRect(cx - cw, cy, cw * 2, 2);
    pctx.fillRect(cx - Math.floor(cw * 0.7), cy - 2, Math.floor(cw * 1.4), 2);
    pctx.fillStyle = mixColor(primary, secondary, 0.45);
    pctx.fillRect(cx - cw + 2, cy + 2, cw * 2 - 4, 1);
  }

  // 4. Layered pixel mountain ranges
  const layerColors = [
    mixColor(primary, secondary, 0.35),
    mixColor(background, primary, 0.65),
    mixColor(background, primary, 0.32),
  ];

  for (let layer = 0; layer < 3; layer++) {
    const baseH = horizonY - Math.round(gridH * (0.22 - layer * 0.065));
    const amp = Math.round(gridH * (0.14 - layer * 0.025) * (0.7 + config.distortion * 0.6));
    const freq = 0.045 + layer * 0.028;
    const phase = rand() * Math.PI * 2;
    pctx.fillStyle = layerColors[layer];

    for (let x = 0; x < gridW; x++) {
      const h =
        Math.sin(x * freq + phase) * amp * 0.65 +
        Math.sin(x * freq * 2.1 - phase) * amp * 0.35;
      const topY = Math.min(horizonY, Math.round(baseH + h));
      pctx.fillRect(x, topY, 1, horizonY - topY);

      // Sunlit pixel ridge highlight on mountain slope
      if (layer < 2 && Math.cos(x * freq + phase) > 0.25) {
        pctx.fillStyle = mixColor(layerColors[layer], accent, 0.28);
        pctx.fillRect(x, topY, 1, 2);
        pctx.fillStyle = layerColors[layer];
      }
    }
  }

  // 5. Silhouetted pixel pine treeline along left/right shoreline
  pctx.fillStyle = mixColor(background, '#050508', 0.65);
  for (let x = 0; x < gridW; x += 3) {
    const edgeFactor = Math.abs(x / gridW - 0.5) * 2;
    if (edgeFactor < 0.28 && rand() > 0.25) continue;
    const treeH = 5 + Math.floor(rand() * (8 + edgeFactor * 8));
    for (let row = 0; row < treeH; row++) {
      const halfW = Math.floor((row / treeH) * 2.6);
      pctx.fillRect(x - halfW, horizonY - treeH + row, halfW * 2 + 1, 1);
    }
  }

  // Tiny cozy glowing pixel cabin light on the shoreline
  const cabinX = Math.round(gridW * 0.78);
  pctx.fillStyle = '#09090d';
  pctx.fillRect(cabinX - 3, horizonY - 4, 7, 4);
  pctx.fillRect(cabinX - 2, horizonY - 6, 5, 2);
  pctx.fillStyle = '#fde047';
  pctx.fillRect(cabinX - 1, horizonY - 2, 2, 1);

  // 6. Shimmering pixel lake reflection below horizon
  for (let y = horizonY; y < gridH; y++) {
    const depth = (y - horizonY) / Math.max(1, gridH - horizonY);
    const srcY = Math.max(0, horizonY - 1 - Math.round((y - horizonY) * 1.15));
    const waveShift = Math.round(Math.sin(y * 1.3 + config.seed) * (1 + depth * 2));
    pctx.fillStyle = mixColor(
      mixColor(primary, secondary, 0.35),
      background,
      0.32 + depth * 0.58
    );
    pctx.fillRect(0, y, gridW, 1);

    // Moon shimmer reflection bars across pixel water
    const shimmerW = Math.max(2, Math.round((moonR + 3) * (1 - depth * 0.45)));
    if ((y & 1) === 0 || rand() > 0.35) {
      pctx.fillStyle = mixColor(accent, secondary, depth * 0.55);
      pctx.fillRect(moonX - shimmerW + waveShift, y, shimmerW * 2, 1);
    }
    // Cabin reflection pixel glint
    if (y < horizonY + 12 && (y & 1) === 0) {
      pctx.fillStyle = hexAlpha('#fde047', 0.65 - depth * 0.5);
      pctx.fillRect(cabinX - 1 + (waveShift % 2), y, 2, 1);
    }
    void srcY;
  }

  // Blit with crisp nearest-neighbor pixel sharpness onto native 4K/Retina canvas
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(pxCanvas, 0, 0, width, height);
  ctx.restore();
}

// ============================================================================
// VARIANT 3: ISOMETRIC COZY STUDIO ROOM (Floating Miniature Diorama)
// ============================================================================
function renderIsometricCozyRoom(
  ctx: CanvasRenderingContext2D,
  config: WallpaperConfig,
  width: number,
  height: number
): void {
  const { primary, secondary, accent } = config.colors;
  const s = Math.min(width, height) / 1000;
  // Position diorama cleanly in center-right so left side stays tranquil for desktop icons
  const ox = width * 0.58;
  const oy = height * 0.56;

  // Isometric projection helper (u = right-down, v = left-down, z = up)
  const iso = (u: number, v: number, z: number): [number, number] => [
    ox + (u - v) * 0.866 * s,
    oy + (u + v) * 0.5 * s - z * s,
  ];

  const poly = (pts: [number, number][], fill: string, stroke?: string, lw = 1.2) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw * s;
      ctx.stroke();
    }
  };

  // Draw an extruded isometric box from (u0,v0,z0) with size (du,dv,dz)
  const isoBox = (
    u: number,
    v: number,
    z: number,
    du: number,
    dv: number,
    dz: number,
    topCol: string,
    leftCol: string,
    rightCol: string
  ) => {
    // Left face (facing +v)
    poly(
      [iso(u, v + dv, z), iso(u + du, v + dv, z), iso(u + du, v + dv, z + dz), iso(u, v + dv, z + dz)],
      leftCol
    );
    // Right face (facing +u)
    poly(
      [iso(u + du, v, z), iso(u + du, v + dv, z), iso(u + du, v + dv, z + dz), iso(u + du, v, z + dz)],
      rightCol
    );
    // Top face (+z)
    poly(
      [iso(u, v, z + dz), iso(u + du, v, z + dz), iso(u + du, v + dv, z + dz), iso(u, v + dv, z + dz)],
      topCol
    );
  };

  ctx.save();

  // Soft ambient shadow under floating cozy room diorama
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(ox, oy + 205 * s, 275 * s, 96 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  const W = 250;
  const H = 210;
  const wallT = 16;

  // Room cutaway base slab & warm wood floor
  isoBox(-W / 2, -W / 2, -18, W, W, 18, '#3b2b25', '#1d161a', '#141016');

  // Subtle floor planks
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 1.2 * s;
  for (let i = -W / 2 + 25; i < W / 2; i += 25) {
    const [x1, y1] = iso(i, -W / 2, 0);
    const [x2, y2] = iso(i, W / 2, 0);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Left back wall (-u side) & Right back wall (-v side)
  isoBox(-W / 2 - wallT, -W / 2 - wallT, -18, wallT, W + wallT, H + 18, '#353142', '#262333', '#2e2a3c');
  isoBox(-W / 2, -W / 2 - wallT, -18, W, wallT, H + 18, '#3b364a', '#242131', '#1a1724');

  // Cozy woven floor rug
  poly(
    [iso(-55, -20, 1), iso(85, -20, 1), iso(85, 95, 1), iso(-55, 95, 1)],
    mixColor(primary, secondary, 0.45),
    hexAlpha(accent, 0.4),
    1.5
  );
  poly(
    [iso(-42, -8, 1.5), iso(72, -8, 1.5), iso(72, 82, 1.5), iso(-42, 82, 1.5)],
    mixColor(primary, '#1c1926', 0.4)
  );

  // Night Window on Left Back Wall showing starry sky & crescent moon
  poly(
    [iso(-W / 2 + 0.5, -55, 65), iso(-W / 2 + 0.5, 55, 65), iso(-W / 2 + 0.5, 55, 165), iso(-W / 2 + 0.5, -55, 165)],
    '#141b36',
    '#4c455f',
    4
  );
  // Crescent moon inside window
  const [mx, my] = iso(-W / 2 + 1, -18, 132);
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(mx, my, 12 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#141b36';
  ctx.beginPath();
  ctx.arc(mx + 4.5 * s, my - 2.5 * s, 10.5 * s, 0, Math.PI * 2);
  ctx.fill();
  // Window mullions
  const [wx1, wy1] = iso(-W / 2 + 1, 0, 65);
  const [wx2, wy2] = iso(-W / 2 + 1, 0, 165);
  const [wx3, wy3] = iso(-W / 2 + 1, -55, 115);
  const [wx4, wy4] = iso(-W / 2 + 1, 55, 115);
  ctx.strokeStyle = '#3b354d';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(wx1, wy1);
  ctx.lineTo(wx2, wy2);
  ctx.moveTo(wx3, wy3);
  ctx.lineTo(wx4, wy4);
  ctx.stroke();

  // Soft moonlight polygon cast across the floor
  poly(
    [iso(-W / 2 + 2, -52, 2), iso(-W / 2 + 2, 52, 2), iso(-20, 62, 2), iso(-20, -42, 2)],
    hexAlpha(accent, 0.11)
  );

  // Floating Wall Shelf on Right Wall with Books & Vinyl
  isoBox(-65, -W / 2 + 2, 128, 135, 22, 7, '#6d4c3d', '#4a3228', '#3a261e');
  const bookCols = [accent, secondary, '#38bdf8', '#f472b6', '#facc15', '#34d399'];
  for (let i = 0; i < 6; i++) {
    isoBox(-54 + i * 16, -W / 2 + 5, 135, 12, 16, 22 + (i % 3) * 6, bookCols[i], mixColor(bookCols[i], '#000', 0.3), mixColor(bookCols[i], '#000', 0.45));
  }

  // Minimalist Walnut Desk against Right Wall
  const deskZ = 56;
  // Desk legs
  isoBox(-85, -W / 2 + 8, 0, 8, 8, deskZ, '#27272a', '#18181b', '#121215');
  isoBox(65, -W / 2 + 8, 0, 8, 8, deskZ, '#27272a', '#18181b', '#121215');
  isoBox(-85, -W / 2 + 64, 0, 8, 8, deskZ, '#27272a', '#18181b', '#121215');
  isoBox(65, -W / 2 + 64, 0, 8, 8, deskZ, '#27272a', '#18181b', '#121215');
  // Desk tabletop
  isoBox(-90, -W / 2 + 4, deskZ, 168, 72, 9, '#855844', '#5c3c2e', '#462c22');

  // Sleek Glowing Laptop on Desk
  isoBox(-22, -W / 2 + 28, deskZ + 9, 46, 30, 3, '#cbd5e1', '#64748b', '#475569');
  // Open backlit screen
  poly(
    [
      iso(-22, -W / 2 + 28, deskZ + 12),
      iso(24, -W / 2 + 28, deskZ + 12),
      iso(24, -W / 2 + 20, deskZ + 44),
      iso(-22, -W / 2 + 20, deskZ + 44),
    ],
    '#0f172a',
    '#94a3b8',
    1.8
  );
  poly(
    [
      iso(-19, -W / 2 + 27, deskZ + 15),
      iso(21, -W / 2 + 27, deskZ + 15),
      iso(21, -W / 2 + 21, deskZ + 41),
      iso(-19, -W / 2 + 21, deskZ + 41),
    ],
    mixColor(secondary, accent, 0.55)
  );

  // Cozy Glowing Warm Amber Desk Lamp
  const [lampX, lampY] = iso(52, -W / 2 + 26, deskZ + 46);
  const lampGlow = ctx.createRadialGradient(lampX, lampY + 14 * s, 2 * s, lampX, lampY + 18 * s, 125 * s);
  lampGlow.addColorStop(0, hexAlpha('#fde68a', 0.46));
  lampGlow.addColorStop(0.45, hexAlpha(accent, 0.16));
  lampGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath();
  ctx.arc(lampX, lampY + 18 * s, 125 * s, 0, Math.PI * 2);
  ctx.fill();

  // Lamp base, stem & glowing shade
  isoBox(44, -W / 2 + 20, deskZ + 9, 16, 16, 4, '#27272a', '#18181b', '#09090b');
  const [ls1x, ls1y] = iso(52, -W / 2 + 28, deskZ + 13);
  const [ls2x, ls2y] = iso(52, -W / 2 + 28, deskZ + 44);
  ctx.strokeStyle = '#d4d4d8';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(ls1x, ls1y);
  ctx.lineTo(ls2x, ls2y);
  ctx.stroke();

  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.ellipse(lampX, lampY, 16 * s, 10 * s, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = mixColor(secondary, accent, 0.4);
  ctx.beginPath();
  ctx.ellipse(lampX, lampY - 5 * s, 15 * s, 8 * s, -0.25, Math.PI, Math.PI * 2);
  ctx.fill();

  // Warm Ceramic Mug on Desk
  isoBox(-62, -W / 2 + 34, deskZ + 9, 12, 12, 13, '#f4f4f5', accent, mixColor(accent, '#000', 0.25));

  // Cozy Studio Chair in front of Desk
  isoBox(-18, -W / 2 + 88, 32, 42, 40, 8, secondary, mixColor(secondary, '#000', 0.28), mixColor(secondary, '#000', 0.45));
  isoBox(-18, -W / 2 + 122, 36, 42, 8, 40, mixColor(secondary, '#fff', 0.12), mixColor(secondary, '#000', 0.25), mixColor(secondary, '#000', 0.42));
  isoBox(0, -W / 2 + 104, 0, 8, 8, 32, '#27272a', '#18181b', '#09090b');

  // Lush Potted Monstera Plant in Foreground Corner
  isoBox(78, 52, 0, 32, 32, 34, '#3a261c', '#c26d4a', '#9c5134');
  const [px, py] = iso(94, 68, 44);
  const leaves = [
    [-22, -26, -0.5, 22, 12, '#10b981'],
    [20, -28, 0.45, 24, 13, '#059669'],
    [-8, -42, -0.1, 20, 12, '#34d399'],
    [12, -12, 0.7, 18, 10, '#047857'],
    [-20, -8, -0.75, 17, 10, '#10b981'],
  ] as const;
  leaves.forEach(([dx, dy, rot, rx, ry, col]) => {
    ctx.save();
    ctx.translate(px + dx * s, py + dy * s);
    ctx.rotate(rot);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * s, ry * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  ctx.restore();
}

// ============================================================================
// VARIANT 4: POP-ART / VINYL STICKER PATTERN (Crisp Die-Cut Vector Stickers)
// ============================================================================
function renderPopArtStickers(
  ctx: CanvasRenderingContext2D,
  config: WallpaperConfig,
  width: number,
  height: number
): void {
  const rand = seededRand(config.seed + 701);
  const s = Math.min(width, height) / 1000;
  const { primary, secondary, accent } = config.colors;
  const palette = [
    accent,
    secondary,
    '#facc15',
    '#fb7185',
    '#38bdf8',
    '#34d399',
    '#c084fc',
    primary,
  ];

  // Draw helper wrapping any path in a crisp white vinyl die-cut sticker border + comic outline
  const drawDieCut = (
    cx: number,
    cy: number,
    rot: number,
    drawShape: () => void,
    fill: string
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    // Subtle sticker drop shadow
    ctx.save();
    ctx.translate(6 * s, 9 * s);
    drawShape();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(0,0,0,0.34)';
    ctx.lineWidth = 22 * s;
    ctx.stroke();
    ctx.restore();

    // Crisp white vinyl die-cut margin
    drawShape();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 20 * s;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    // Bold pop-art colored fill + crisp dark ink outline
    drawShape();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = '#111116';
    ctx.lineWidth = 4.2 * s;
    ctx.stroke();
    ctx.restore();
  };

  // Curated balanced sticker anchor slots framing a calm open center-left icon area
  const slots: [number, number, number][] = [
    [0.78, 0.22, 1.15],
    [0.88, 0.44, 0.92],
    [0.72, 0.48, 1.05],
    [0.84, 0.74, 1.18],
    [0.64, 0.78, 0.96],
    [0.54, 0.22, 0.88],
    [0.92, 0.16, 0.76],
    [0.44, 0.82, 0.85],
    [0.62, 0.34, 0.72],
    [0.74, 0.64, 0.78],
    [0.14, 0.82, 0.82],
    [0.28, 0.86, 0.74],
    [0.91, 0.6, 0.7],
    [0.48, 0.64, 0.68],
  ];

  const count = Math.min(slots.length, Math.round(7 + config.complexity * 7));

  for (let i = 0; i < count; i++) {
    const [nx, ny, sc] = slots[i];
    const jitterX = (rand() - 0.5) * 0.04 * config.distortion;
    const jitterY = (rand() - 0.5) * 0.04 * config.distortion;
    const cx = (nx + jitterX) * width;
    const cy = (ny + jitterY) * height;
    const rot = (rand() - 0.5) * 0.65;
    const r = 56 * s * sc;
    const col = palette[(i + config.seed) % palette.length];
    const kind = (i + config.seed) % 5;

    if (kind === 0) {
      // 5-Point Pop Star Sticker
      drawDieCut(
        cx,
        cy,
        rot,
        () => {
          ctx.beginPath();
          for (let k = 0; k < 10; k++) {
            const ang = (k * Math.PI) / 5 - Math.PI / 2;
            const rad = k % 2 === 0 ? r : r * 0.46;
            const px = Math.cos(ang) * rad;
            const py = Math.sin(ang) * rad;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
        },
        col
      );
    } else if (kind === 1) {
      // Cheerful Retro Smiley Badge Sticker
      drawDieCut(
        cx,
        cy,
        rot,
        () => {
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2);
        },
        col
      );
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.fillStyle = '#111116';
      ctx.beginPath();
      ctx.ellipse(-r * 0.26, -r * 0.16, r * 0.09, r * 0.14, 0, 0, Math.PI * 2);
      ctx.ellipse(r * 0.26, -r * 0.16, r * 0.09, r * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#111116';
      ctx.lineWidth = 5 * s * sc;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, r * 0.05, r * 0.4, 0.22, Math.PI - 0.22);
      ctx.stroke();
      ctx.restore();
    } else if (kind === 2) {
      // Bold Lightning Bolt Sticker
      drawDieCut(
        cx,
        cy,
        rot,
        () => {
          ctx.beginPath();
          ctx.moveTo(r * 0.12, -r);
          ctx.lineTo(-r * 0.56, r * 0.08);
          ctx.lineTo(-r * 0.04, r * 0.08);
          ctx.lineTo(-r * 0.22, r);
          ctx.lineTo(r * 0.56, -r * 0.1);
          ctx.lineTo(r * 0.04, -r * 0.1);
          ctx.closePath();
        },
        col
      );
    } else if (kind === 3) {
      // Glossy 4-Point Sparkle Gem Sticker
      drawDieCut(
        cx,
        cy,
        rot,
        () => {
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0);
          ctx.quadraticCurveTo(r * 0.16, r * 0.16, 0, r);
          ctx.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0);
          ctx.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r);
          ctx.closePath();
        },
        col
      );
    } else {
      // Retro Studio Pill Tag Sticker ("PRO", "4K", "PLAY", "POP")
      const labels = ['PRO', '4K', 'PLAY', 'VIBE', 'COOL'];
      const label = labels[(i + config.seed) % labels.length];
      const pw = r * 1.3;
      const ph = r * 0.62;
      drawDieCut(
        cx,
        cy,
        rot,
        () => {
          ctx.beginPath();
          ctx.roundRect(-pw, -ph, pw * 2, ph * 2, ph);
        },
        col
      );
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.fillStyle = '#111116';
      ctx.font = `800 ${Math.round(r * 0.68)}px "Plus Jakarta Sans", "Inter", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, 2 * s);
      ctx.restore();
    }
  }
}

/**
 * Resolution-independent Canvas overlay for illustrated Fun & Playful themes:
 * - Variant 0: Retro Pixel Landscape (crisp nearest-neighbor 16-bit art)
 * - Variant 3: Isometric Cozy Room (miniature warm twilight workspace)
 * - Variant 4: Pop-Art Sticker Pattern (die-cut vinyl stickers)
 */
export function renderFunOverlay(
  ctx: CanvasRenderingContext2D,
  config: WallpaperConfig,
  width: number,
  height: number
): void {
  if (config.variant === 0) {
    renderRetroPixelLandscape(ctx, config, width, height);
  } else if (config.variant === 3) {
    renderIsometricCozyRoom(ctx, config, width, height);
  } else if (config.variant === 4) {
    renderPopArtStickers(ctx, config, width, height);
  }
}
