export const VERTEX_SHADER_SOURCE = `#version 300 es
precision highp float;

const vec2 POS[3] = vec2[3](
  vec2(-1.0, -1.0),
  vec2( 3.0, -1.0),
  vec2(-1.0,  3.0)
);

out vec2 v_uv;

void main() {
  vec2 pos = POS[gl_VertexID];
  v_uv = pos * 0.5 + 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

export const COMMON_GLSL = `
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform vec2 u_resolution;
uniform float u_seed;
uniform int u_variant;
uniform vec3 u_bg;
uniform vec3 u_primary;
uniform vec3 u_secondary;
uniform vec3 u_accent;
uniform float u_complexity;
uniform float u_distortion;
uniform float u_grain;
uniform float u_time;

const float PI = 3.14159265359;
const float TAU = 6.28318530718;

// Sin-free precision hash (artifact-free across Apple Silicon / Metal / Desktop GPUs)
float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

mat2 rot2(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

// Quintic value noise
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// Smooth gradient noise (Simplex-like smoothness)
float gnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

  vec2 ga = hash22(i + vec2(0.0, 0.0)) * 2.0 - 1.0;
  vec2 gb = hash22(i + vec2(1.0, 0.0)) * 2.0 - 1.0;
  vec2 gc = hash22(i + vec2(0.0, 1.0)) * 2.0 - 1.0;
  vec2 gd = hash22(i + vec2(1.0, 1.0)) * 2.0 - 1.0;

  float va = dot(ga, f - vec2(0.0, 0.0));
  float vb = dot(gb, f - vec2(1.0, 0.0));
  float vc = dot(gc, f - vec2(0.0, 1.0));
  float vd = dot(gd, f - vec2(1.0, 1.0));

  return mix(mix(va, vb, u.x), mix(vc, vd, u.x), u.y) * 0.5 + 0.5;
}

float fbm(vec2 p, int octaves) {
  float value = 0.0;
  float amp = 0.5;
  mat2 m = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 6; i++) {
    if (i >= octaves) break;
    value += amp * gnoise(p);
    p = m * p * 2.02 + vec2(17.13, 31.71);
    amp *= 0.5;
  }
  return value;
}

// Filmic tone curve keeping rich dark obsidian tones without clipping highlights
vec3 filmicToneMap(vec3 col) {
  col = max(col, vec3(0.0));
  vec3 a = col * (2.51 * col + 0.03);
  vec3 b = col * (2.43 * col + 0.59) + 0.14;
  return clamp(a / b, 0.0, 1.0);
}

// Photographic analog film grain + triangular dithering to eliminate 8-bit PNG banding
vec3 applyStudioFinish(vec3 col, vec2 uv) {
  // Subtle studio vignette
  vec2 vc = uv - 0.5;
  float vig = 1.0 - dot(vc, vc) * 0.32;
  col *= mix(0.86, 1.02, clamp(vig, 0.0, 1.0));

  // Filmic tone mapping blended gently with linear beauty
  vec3 mapped = filmicToneMap(col * 1.08);
  col = mix(clamp(col, 0.0, 1.0), mapped, 0.65);

  // Per-pixel organic film grain (scaled so 4K has ultra-fine photographic grain)
  vec2 px = gl_FragCoord.xy;
  float g1 = hash12(px + fract(u_seed * 0.017) * 137.0);
  float g2 = hash12(px * 0.5 + vec2(41.3, 89.7) + fract(u_seed * 0.031) * 97.0);
  float grainVal = ((g1 + g2) - 1.0);
  // Protect deep shadows slightly while letting midtones catch subtle texture
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  float grainMask = mix(0.65, 1.15, smoothstep(0.02, 0.45, lum));
  col += grainVal * u_grain * 0.085 * grainMask;

  // Anti-banding triangular dither (1/255 LSB)
  float dither = (hash12(px + vec2(11.7, 5.3)) - hash12(px + vec2(3.1, 19.9))) / 255.0;
  col += dither;

  return clamp(col, 0.0, 1.0);
}
`;

// ============================================================================
// 1. LIQUID MESH GRADIENTS
// ============================================================================
export const MESH_FRAGMENT_SHADER = `#version 300 es
${COMMON_GLSL}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  vec2 seedOff = vec2(
    hash11(u_seed * 0.13) * 40.0 - 20.0,
    hash11(u_seed * 0.29 + 7.3) * 40.0 - 20.0
  );
  float angle = hash11(u_seed * 0.41 + 3.1) * TAU;
  vec2 rp = rot2(angle * 0.35) * p;

  float scale = mix(0.85, 2.35, u_complexity);
  float warpAmt = mix(0.35, 1.65, u_distortion);
  float t = u_time * 0.14;

  vec3 col = u_bg;

  if (u_variant == 0) {
    // Silk Aurora: double domain-warped organic velvet ribbons with specular fold glow
    vec2 q = rp * scale + seedOff;
    vec2 w1 = vec2(
      fbm(q + vec2(t, -t * 0.7), 5),
      fbm(q + vec2(5.2, 1.3) + vec2(-t * 0.6, t), 5)
    );
    vec2 w2 = vec2(
      fbm(q + warpAmt * 2.1 * w1 + vec2(1.7, 9.2), 5),
      fbm(q + warpAmt * 2.1 * w1 + vec2(8.3, 2.8), 5)
    );
    float f = fbm(q + warpAmt * 1.8 * w2, 5);

    // Directional light gradient across silk folds
    float ridge = clamp((w2.x - w1.y) * 1.8 + 0.5, 0.0, 1.0);
    float sheen = pow(smoothstep(0.45, 0.92, f), 2.2);

    col = mix(u_bg, u_primary, smoothstep(0.18, 0.68, f));
    col = mix(col, u_secondary, smoothstep(0.28, 0.82, length(w1 - 0.5) * 2.1 + f * 0.35));
    col = mix(col, u_accent, smoothstep(0.55, 0.96, ridge * 0.65 + sheen * 0.55) * 0.88);

    // Velvety specular highlight along fold crests
    float grad = abs(f - fbm(q + warpAmt * 1.8 * w2 + vec2(0.03, 0.02), 4));
    col += u_accent * smoothstep(0.012, 0.055, grad) * 0.32;
  } else if (u_variant == 1) {
    // Obsidian Fluid: sculptural liquid glass sweeps with luminous caustic rims
    vec2 q = rp * (scale * 0.9) + seedOff;
    float n1 = fbm(q + vec2(t * 0.8, 0.0), 5);
    float n2 = fbm(q * 1.4 + vec2(n1 * warpAmt * 2.4) + vec2(4.1, -2.7), 5);
    float ribbon = sin((rp.x * 2.2 + rp.y * 1.4 + n2 * (2.5 + warpAmt * 3.0)) * PI);
    float silk = smoothstep(-0.3, 0.85, ribbon);
    float rim = pow(1.0 - abs(ribbon), 5.0);

    col = mix(u_bg * 0.85, u_primary, smoothstep(0.15, 0.85, n1) * 0.78);
    col = mix(col, u_secondary, silk * smoothstep(0.25, 0.8, n2) * 0.82);
    col += u_accent * rim * (0.45 + 0.45 * n2);
    col += mix(u_secondary, u_accent, 0.6) * pow(smoothstep(0.62, 0.95, n2), 3.0) * 0.55;
  } else if (u_variant == 2) {
    // Chromatic Fold: lush multi-stop ambient mesh blobs (Apple/Linear style)
    vec2 wp = p + (vec2(fbm(p * scale + seedOff + t, 4), fbm(p * scale + seedOff + 7.7 - t, 4)) - 0.5) * warpAmt * 0.85;

    vec2 c1 = rot2(angle) * vec2(-0.48, 0.24);
    vec2 c2 = rot2(angle + 2.1) * vec2(0.45, -0.18);
    vec2 c3 = rot2(angle + 4.2) * vec2(0.12, 0.36);
    vec2 c4 = rot2(angle + 1.1) * vec2(-0.22, -0.34);

    float b1 = exp(-dot(wp - c1, wp - c1) * (2.1 + u_complexity * 1.2));
    float b2 = exp(-dot(wp - c2, wp - c2) * (1.9 + u_complexity * 1.3));
    float b3 = exp(-dot(wp - c3, wp - c3) * (2.7 + u_complexity * 1.6));
    float b4 = exp(-dot(wp - c4, wp - c4) * (2.4 + u_complexity * 1.1));

    col = u_bg;
    col = mix(col, u_primary, clamp(b1 * 1.15, 0.0, 1.0));
    col = mix(col, u_secondary, clamp(b2 * 1.05, 0.0, 1.0));
    col += u_accent * b3 * 0.85;
    col += mix(u_primary, u_accent, 0.5) * b4 * 0.45;
  } else {
    // Solar Melt: sweeping arched chromatic curtains with glowing core caustics
    vec2 q = rp * vec2(0.75, 1.35) * scale + seedOff;
    float w = fbm(q + vec2(t * 0.5, -t * 0.3), 5);
    float arch = rp.y + 0.18 * sin(rp.x * (2.2 + u_complexity * 1.8) + angle) + (w - 0.5) * warpAmt * 0.95;

    float core = exp(-arch * arch * (5.5 + u_complexity * 4.5));
    float halo = exp(-abs(arch) * 2.2);
    float lower = smoothstep(0.45, -0.45, arch);

    col = mix(u_bg, u_primary * 0.9, lower * 0.72);
    col = mix(col, u_secondary, halo * 0.82);
    col += u_accent * pow(core, 1.35) * 1.15;
    float shimmer = fbm(q * 2.2 + vec2(w * 2.0), 4);
    col += mix(u_secondary, u_accent, 0.5) * core * shimmer * 0.42;
  }

  outColor = vec4(applyStudioFinish(col, uv), 1.0);
}
`;

// ============================================================================
// 2. TOPOGRAPHIC & ABSTRACT WAVES
// ============================================================================
export const WAVES_FRAGMENT_SHADER = `#version 300 es
${COMMON_GLSL}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  vec2 seedOff = vec2(
    hash11(u_seed * 0.19) * 35.0,
    hash11(u_seed * 0.37 + 4.2) * 35.0
  );
  float angle = (hash11(u_seed * 0.53) - 0.5) * 1.2;
  float t = u_time * 0.18;

  vec3 col = u_bg;

  if (u_variant == 0) {
    // Contour Elevation: razor-sharp anti-aliased topographic isolines
    vec2 q = rot2(angle) * p * mix(1.4, 3.2, u_complexity) + seedOff;
    vec2 warp = vec2(
      fbm(q * 0.7 + vec2(t * 0.4, 0.0), 4),
      fbm(q * 0.7 + vec2(5.1, 2.7) - vec2(0.0, t * 0.4), 4)
    );
    float elev = fbm(q + (warp - 0.5) * u_distortion * 1.9, 5);

    // Subtle hypsometric glow field underneath contours
    vec3 terrain = mix(u_bg, u_primary * 0.65, smoothstep(0.2, 0.72, elev));
    terrain = mix(terrain, u_secondary * 0.55, smoothstep(0.55, 0.92, elev));

    // Analytical fwidth anti-aliased contour lines (ultra crisp at 4K)
    float levels = mix(10.0, 28.0, u_complexity);
    float scaled = elev * levels;
    float fw = max(fwidth(scaled), 0.0005);
    float distLine = abs(fract(scaled - 0.5) - 0.5) / fw;
    float minorLine = 1.0 - smoothstep(0.6, 1.55, distLine);

    // Every 4th contour is a luminous major index contour
    float majorScaled = elev * (levels * 0.25);
    float majorFw = max(fwidth(majorScaled), 0.0005);
    float majorDist = abs(fract(majorScaled - 0.5) - 0.5) / majorFw;
    float majorLine = 1.0 - smoothstep(0.75, 1.85, majorDist);

    // Soft glow around major ridges
    float ridgeGlow = exp(-abs(fract(majorScaled - 0.5) - 0.5) * 10.0) * 0.22;

    col = terrain;
    col += mix(u_primary, u_secondary, elev) * minorLine * 0.52;
    col += mix(u_secondary, u_accent, smoothstep(0.35, 0.85, elev)) * majorLine * 0.92;
    col += u_accent * ridgeGlow * smoothstep(0.3, 0.9, elev);
  } else if (u_variant == 1) {
    // Silk Ribbons: stacked translucent harmonic wave bands with glowing crests
    vec2 rp = rot2(angle * 0.35) * p;
    col = mix(u_bg, u_primary * 0.32, smoothstep(-0.6, 0.65, rp.y));

    int count = int(mix(8.0, 18.0, u_complexity));
    float px = 1.5 / max(u_resolution.y, 1.0);

    for (int i = 0; i < 18; i++) {
      if (i >= count) break;
      float fi = float(i) / max(float(count - 1), 1.0);
      float baseY = mix(0.46, -0.48, fi);
      float freq = mix(1.4, 3.1, hash11(u_seed + float(i) * 1.7));
      float phase = hash11(u_seed * 0.7 + float(i) * 3.1) * TAU + t * (0.6 + fi * 0.5);
      float amp = mix(0.05, 0.16, u_distortion) * (0.65 + 0.5 * sin(fi * PI));

      float wave =
        sin(rp.x * freq + phase) * amp +
        sin(rp.x * freq * 2.1 - phase * 0.7) * amp * 0.38 +
        (gnoise(vec2(rp.x * 1.6 + seedOff.x, fi * 3.2 + seedOff.y)) - 0.5) * amp * 1.25;

      float d = rp.y - (baseY + wave);

      // Layer body shading below each wave crest
      float body = smoothstep(px * 2.0, -px * 2.0, d);
      float fade = exp(-max(-d, 0.0) * 6.5);
      vec3 bandCol = mix(u_primary, u_secondary, fi);
      bandCol = mix(bandCol, u_accent, pow(fi, 2.2) * 0.65);

      vec3 fill = mix(u_bg * 0.95, bandCol * 0.52, fade * 0.85);
      col = mix(col, fill, body * 0.78);

      // Razor-sharp glowing crest edge
      float crest = exp(-abs(d) * mix(90.0, 145.0, u_complexity));
      float crispLine = 1.0 - smoothstep(0.0, px * 2.2, abs(d));
      col += mix(bandCol, u_accent, 0.45 + 0.4 * fi) * (crest * 0.48 + crispLine * 0.55);
    }
  } else if (u_variant == 2) {
    // Acoustic Ridges: minimalist luminous wave filaments with central energy swell
    vec2 rp = rot2(angle * 0.25) * p;
    float lines = mix(18.0, 44.0, u_complexity);
    col = mix(u_bg, u_primary * 0.24, exp(-dot(rp, rp) * 1.6));

    float envelope = exp(-rp.x * rp.x * 1.85);
    float row = (rp.y + 0.58) * lines;
    float idx = floor(row);
    float localY = fract(row) - 0.5;

    // Evaluate nearest 3 lines to avoid clipping on high-amplitude peaks
    float pxScale = lines / max(u_resolution.y, 1.0);
    for (int k = -1; k <= 1; k++) {
      float id = idx + float(k);
      float normId = clamp(id / lines, 0.0, 1.0);
      float n = fbm(vec2(rp.x * (1.8 + u_distortion * 1.5) + seedOff.x, id * 0.28 + seedOff.y + t * 0.2), 4);
      float disp = (n - 0.5) * (0.4 + u_distortion * 2.6) * envelope;
      float d = abs((localY - float(k)) - disp);

      float lineW = max(pxScale * 1.45, 0.025);
      float core = 1.0 - smoothstep(lineW * 0.4, lineW * 1.8, d);
      float glow = exp(-d * 10.0) * 0.22;

      vec3 lineCol = mix(u_primary, u_secondary, normId);
      lineCol = mix(lineCol, u_accent, smoothstep(0.45, 0.95, envelope) * 0.72);
      col += lineCol * (core * 0.9 + glow) * smoothstep(0.0, 0.12, normId) * smoothstep(1.0, 0.88, normId);
    }
  } else {
    // Tidal Layers: sweeping diagonal liquid glass strata
    vec2 rp = rot2(angle * 0.5 + 0.35) * p;
    float n = fbm(rp * mix(1.2, 2.8, u_complexity) + seedOff + vec2(t * 0.3, -t * 0.2), 5);
    float strata = rp.y * mix(4.0, 9.5, u_complexity) + (n - 0.5) * mix(1.0, 3.6, u_distortion);
    float f = fract(strata);
    float id = floor(strata);
    float h = hash11(id * 1.37 + u_seed * 0.11);

    float fw = max(fwidth(strata), 0.001);
    float edge = 1.0 - smoothstep(0.0, fw * 2.2, min(f, 1.0 - f));
    float bevel = smoothstep(0.0, 0.28, f) * smoothstep(1.0, 0.65, f);

    vec3 baseLayer = mix(u_bg, u_primary, 0.25 + 0.55 * h);
    baseLayer = mix(baseLayer, u_secondary, smoothstep(0.3, 0.9, n) * 0.72);
    col = baseLayer * (0.55 + 0.55 * bevel);
    col += mix(u_secondary, u_accent, h) * pow(1.0 - f, 4.0) * 0.42;
    col += u_accent * edge * 0.65;
  }

  outColor = vec4(applyStudioFinish(col, uv), 1.0);
}
`;

// ============================================================================
// 3. CYBER & GEOMETRIC GRIDS
// ============================================================================
export const GEOMETRIC_FRAGMENT_SHADER = `#version 300 es
${COMMON_GLSL}

// Smooth signed distance for rounded box
float sdBox(vec2 p, vec2 b) {
  vec2 d = abs(p) - b;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  vec2 seedOff = vec2(
    hash11(u_seed * 0.23) * 30.0,
    hash11(u_seed * 0.47 + 2.1) * 30.0
  );
  float t = u_time * 0.25;
  vec3 col = u_bg;

  if (u_variant == 0) {
    // Neon Horizon Grid: analytical perspective cyber floor + minimalist halo portal
    float horizonY = mix(-0.08, 0.14, hash11(u_seed * 0.17));
    float skyH = p.y - horizonY;

    // Atmospheric twilight sky
    vec3 sky = mix(u_primary * 0.55, u_bg, smoothstep(-0.05, 0.62, skyH));
    sky += u_secondary * exp(-abs(skyH) * 5.2) * 0.48;

    // Minimalist luminous sun / portal ring above horizon
    vec2 sunPos = vec2((hash11(u_seed * 0.31) - 0.5) * 0.38, horizonY + 0.19);
    float sunDist = length(p - sunPos);
    float sunRadius = mix(0.14, 0.23, u_complexity);
    float sunGlow = exp(-sunDist * 4.5) * 0.72;
    float sunDisc = 1.0 - smoothstep(sunRadius - 0.004, sunRadius + 0.004, sunDist);
    float scanlines = smoothstep(-0.2, 0.2, sin((p.y - sunPos.y) * 95.0)) * smoothstep(sunPos.y + 0.02, sunPos.y - sunRadius, p.y);
    vec3 sunCol = mix(u_secondary, u_accent, smoothstep(sunPos.y - sunRadius, sunPos.y + sunRadius, p.y));
    sky += mix(u_secondary, u_accent, 0.5) * sunGlow;
    sky = mix(sky, sunCol * 1.15, sunDisc * (1.0 - scanlines * 0.42));

    // Distant procedural mountain silhouette along horizon
    float ridge = fbm(vec2(p.x * 2.4 + seedOff.x, seedOff.y), 4) * mix(0.04, 0.16, u_distortion);
    float isMountain = smoothstep(0.004, -0.004, skyH - ridge) * step(0.0, skyH);
    sky = mix(sky, u_bg * 0.8 + u_primary * 0.12, isMountain * 0.92);

    if (skyH < 0.0) {
      // Perspective floor plane
      float depth = 0.28 / max(-skyH, 0.004);
      vec2 gridUV = vec2(p.x * depth, depth - t * 1.5);
      // Subtle terrain wave warp on the grid
      float wave = (fbm(gridUV * 0.25 + seedOff, 3) - 0.5) * u_distortion * 0.85;
      gridUV.x += wave;

      float density = mix(1.4, 3.6, u_complexity);
      vec2 g = gridUV * density;
      vec2 fw = max(fwidth(g), vec2(0.001));
      vec2 dist = abs(fract(g - 0.5) - 0.5) / fw;
      float line = 1.0 - min(min(dist.x, dist.y), 1.0);

      // Major cross-grid glow
      vec2 distMajor = abs(fract(g * 0.25 - 0.5) - 0.5) / max(fw * 0.25, vec2(0.001));
      float major = 1.0 - min(min(distMajor.x, distMajor.y), 1.0);

      float fog = exp(-depth * 0.14);
      vec3 floorCol = mix(u_bg, u_primary * 0.28, fog * 0.7);
      floorCol += u_secondary * line * fog * 0.75;
      floorCol += u_accent * major * fog * 0.9;
      // Reflection of sun on the dark floor
      floorCol += sunCol * exp(-abs(p.x - sunPos.x) * 4.5) * exp(-depth * 0.1) * 0.32;

      // Horizon atmospheric blend
      col = mix(sky, floorCol, smoothstep(0.0, -0.025, skyH));
    } else {
      col = sky;
    }
    // Crisp horizon beam
    col += u_accent * exp(-abs(skyH) * 90.0) * 0.55;
  } else if (u_variant == 1) {
    // Isometric Prisms: architectural 3D shaded hexagonal cube lattice
    float scale = mix(3.2, 8.5, u_complexity);
    vec2 q = rot2((hash11(u_seed * 0.19) - 0.5) * 0.35) * p * scale;

    // Hexagonal / Isometric coordinate tiling
    const vec2 s = vec2(1.0, 1.7320508);
    vec2 a = mod(q, s) - s * 0.5;
    vec2 b = mod(q - s * 0.5, s) - s * 0.5;
    vec2 gv = dot(a, a) < dot(b, b) ? a : b;
    vec2 id = q - gv;

    float h = fbm(id * 0.28 + seedOff + vec2(t * 0.12), 4);
    float pulse = sin(h * TAU * (1.0 + u_distortion * 1.5) + u_seed) * 0.5 + 0.5;

    // Split hexagon into 3 isometric cube faces (top, left, right)
    float ang = atan(gv.y, gv.x); // -PI..PI
    float isTop = step(0.523598, ang) * step(ang, 2.61799); // 30deg to 150deg
    float isRight = step(-1.570796, ang) * step(ang, 0.523598);

    // Architectural studio shading per face
    vec3 baseCol = mix(u_bg * 1.4 + u_primary * 0.35, u_secondary, smoothstep(0.32, 0.85, h));
    vec3 topFace = mix(baseCol * 1.25, u_accent, pulse * 0.45);
    vec3 leftFace = baseCol * 0.58;
    vec3 rightFace = mix(u_bg, baseCol * 0.34, 0.85);

    col = mix(mix(leftFace, rightFace, isRight), topFace, isTop);

    // Crisp anti-aliased isometric edges (outer hex + inner Y cube seams)
    vec2 agv = abs(gv);
    float hexDist = max(agv.x * 0.866025 + agv.y * 0.5, agv.y);
    float edgeOuter = abs(hexDist - 0.5);
    float downSeam = gv.y <= 0.0 ? abs(gv.x) : 1.0;
    float upperSeam = gv.y >= 0.0 ? abs(gv.y - agv.x * 0.5773503) * 0.866025 : 1.0;
    float innerEdge = min(downSeam, upperSeam);
    float fw = max(fwidth(hexDist), 0.002);
    float wire = 1.0 - smoothstep(fw * 0.5, fw * 1.8, min(edgeOuter, innerEdge));

    col += mix(u_secondary, u_accent, pulse) * wire * (0.28 + 0.62 * pulse);
    // Subtle center radial lighting
    col *= mix(0.65, 1.15, exp(-dot(p, p) * 0.85));
  } else if (u_variant == 2) {
    // Glassmorphic Rings: frosted translucent refracting geometric rings over soft aurora backdrop
    vec2 bgUv = p * 1.2 + seedOff;
    float bgN = fbm(bgUv + vec2(t * 0.15), 4);
    col = mix(u_bg, u_primary * 0.85, smoothstep(0.2, 0.8, bgN));
    col = mix(col, u_secondary * 0.7, exp(-dot(p - vec2(0.3, 0.15), p - vec2(0.3, 0.15)) * 2.2));
    col += u_accent * exp(-dot(p + vec2(0.35, 0.2), p + vec2(0.35, 0.2)) * 3.0) * 0.55;

    // Subtle precision micro-grid in background
    vec2 mg = p * mix(10.0, 22.0, u_complexity);
    vec2 mfw = max(fwidth(mg), vec2(0.001));
    vec2 md = abs(fract(mg - 0.5) - 0.5) / mfw;
    float mgrid = 1.0 - min(min(md.x, md.y), 1.0);
    col += vec3(1.0) * mgrid * 0.045;

    // Layer glassmorphic rings & frosted monoliths
    int shapes = int(mix(4.0, 9.0, u_complexity));
    for (int i = 0; i < 9; i++) {
      if (i >= shapes) break;
      float fi = float(i);
      vec2 center = (hash22(vec2(fi * 3.7 + u_seed * 0.13, fi * 7.1)) - 0.5) * vec2(aspect * 0.88, 0.72);
      float radius = mix(0.14, 0.34, hash11(fi * 5.3 + u_seed * 0.29));
      float thickness = mix(0.025, 0.075, hash11(fi * 9.1 + u_seed * 0.41));

      float d = abs(length(p - center) - radius) - thickness;
      float fw = max(fwidth(d), 0.0015);
      float mask = 1.0 - smoothstep(-fw, fw, d);
      float rim = 1.0 - smoothstep(0.0, fw * 2.6, abs(d));

      // Simulated frosted glass refraction + directional specular highlight
      vec2 normal = normalize(p - center + vec2(0.0001));
      float spec = pow(max(dot(normal, normalize(vec2(-0.6, 0.8))), 0.0), 3.0);
      vec2 refractP = p + normal * (0.04 + u_distortion * 0.08);
      float refrN = fbm(refractP * 1.8 + seedOff, 4);

      vec3 glassCol = mix(u_primary, u_secondary, refrN) * 0.55 + vec3(0.12);
      glassCol = mix(glassCol, u_accent, spec * 0.55);

      col = mix(col, mix(col * 0.55, glassCol, 0.62), mask * 0.85);
      col += mix(vec3(0.85), u_accent, 0.5) * rim * (0.35 + 0.55 * spec);
    }
  } else {
    // Architectural Crystal Facets: Voronoi polygonal obsidian shards with glowing seams
    float scale = mix(3.0, 7.5, u_complexity);
    vec2 q = p * scale + seedOff;
    vec2 n = floor(q);
    vec2 f = fract(q);

    float md = 8.0;
    float md2 = 8.0;
    vec2 bestVec = vec2(0.0);
    vec2 bestId = vec2(0.0);

    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(float(i), float(j));
        vec2 o = hash22(n + g);
        o = 0.5 + mix(0.2, 0.46, u_distortion) * sin(o * TAU + t * 0.5);
        vec2 r = g + o - f;
        float d = dot(r, r);
        if (d < md) {
          md2 = md;
          md = d;
          bestVec = r;
          bestId = n + g;
        } else if (d < md2) {
          md2 = d;
        }
      }
    }

    float edgeDist = sqrt(md2) - sqrt(md);
    float fw = max(fwidth(edgeDist), 0.002);
    float seam = 1.0 - smoothstep(0.0, fw * 2.2 + 0.015, edgeDist);
    float seamGlow = exp(-edgeDist * 14.0);

    // Facet surface normal lighting
    vec2 facetDir = normalize(hash22(bestId + 19.3) * 2.0 - 1.0);
    float light = dot(facetDir, normalize(vec2(-0.5, 0.85))) * 0.5 + 0.5;
    float cellTone = hash12(bestId + 4.7);

    vec3 facet = mix(u_bg, u_primary * 0.72, light * 0.85);
    facet = mix(facet, u_secondary * 0.65, pow(cellTone, 2.0) * 0.65);
    facet += vec3(0.06) * dot(bestVec, vec2(-0.5, 0.7));

    col = facet;
    col += mix(u_secondary, u_accent, cellTone) * seamGlow * 0.42;
    col += u_accent * seam * (0.45 + 0.55 * light);
  }

  outColor = vec4(applyStudioFinish(col, uv), 1.0);
}
`;

// ============================================================================
// 4. DEEP SPACE & STARFIELDS
// ============================================================================
export const SPACE_FRAGMENT_SHADER = `#version 300 es
${COMMON_GLSL}

// Crisp multi-scale procedural starfield with realistic color temperatures
vec3 renderStars(vec2 p, float density, float seedOffset) {
  vec3 stars = vec3(0.0);
  float px = 1.0 / max(u_resolution.y, 1.0);

  for (int layer = 0; layer < 3; layer++) {
    float fl = float(layer);
    float scale = mix(34.0, 82.0, density) * (1.0 + fl * 0.85);
    vec2 gv = fract(p * scale) - 0.5;
    vec2 id = floor(p * scale) + vec2(fl * 73.1 + seedOffset);

    vec2 rnd = hash22(id);
    float prob = hash12(id + vec2(19.7, 43.2));
    float threshold = mix(0.94, 0.84, density) + fl * 0.03;

    if (prob > threshold) {
      vec2 starPos = (rnd - 0.5) * 0.72;
      float d = length(gv - starPos);
      float brightness = smoothstep(threshold, 1.0, prob);
      float size = mix(0.035, 0.085, brightness) / (1.0 + fl * 0.35);
      float core = exp(-d * d / max(size * size * 0.35, px * 0.002));
      float halo = exp(-d * 10.0) * 0.25 * brightness;

      // Star spectral color tint (blue-white to warm gold)
      float temp = hash12(id + vec2(5.1, 91.3));
      vec3 starCol = mix(vec3(0.76, 0.88, 1.0), vec3(1.0, 0.91, 0.78), temp);

      // Subtle 4-point diffraction spikes on the brightest hero stars
      float spikes = 0.0;
      if (layer == 0 && brightness > 0.72) {
        vec2 sp = gv - starPos;
        spikes = (exp(-abs(sp.x) * 42.0) * exp(-abs(sp.y) * 5.5) +
                  exp(-abs(sp.y) * 42.0) * exp(-abs(sp.x) * 5.5)) * 0.45 * brightness;
      }

      stars += starCol * (core + halo + spikes) * (0.45 + 0.75 * brightness);
    }
  }
  return stars;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  vec2 seedOff = vec2(
    hash11(u_seed * 0.17) * 45.0,
    hash11(u_seed * 0.31 + 9.2) * 45.0
  );
  float t = u_time * 0.08;
  vec3 col = u_bg * 0.85;

  // Shared ambient cosmic dust & stars
  vec2 nebQ = p * mix(1.1, 2.2, u_complexity) + seedOff;
  vec2 nebW = vec2(fbm(nebQ + t, 5), fbm(nebQ + vec2(4.2, 8.1) - t, 5));
  float neb = fbm(nebQ + (nebW - 0.5) * mix(0.6, 2.2, u_distortion), 5);
  vec3 starLayer = renderStars(p + vec2(hash11(u_seed) * 0.5), u_complexity, u_seed * 0.11);

  if (u_variant == 0) {
    // Planetary Horizon: monumental curved planetary limb with Fresnel atmospheric glow
    vec3 sky = col;
    sky += u_primary * smoothstep(0.28, 0.82, neb) * 0.52;
    sky += u_secondary * smoothstep(0.45, 0.92, nebW.x * neb) * 0.42;
    sky += starLayer;

    float radius = mix(1.35, 1.85, hash11(u_seed * 0.43));
    vec2 planetCenter = vec2((hash11(u_seed * 0.59) - 0.5) * 0.42, -radius - 0.12);
    float d = length(p - planetCenter) - radius;

    // Atmospheric Rayleigh/Mie scattering above horizon
    float atmo = exp(-max(d, 0.0) * mix(11.0, 20.0, u_complexity));
    float outerAtmo = exp(-max(d, 0.0) * 4.2);
    vec2 dir = normalize(p - planetCenter);
    float sunAlign = smoothstep(-0.35, 0.98, dot(dir, normalize(vec2((hash11(u_seed * 0.23) - 0.5) * 1.1, 0.85))));

    sky += mix(u_primary, u_secondary, 0.65) * outerAtmo * (0.45 + 0.55 * sunAlign);
    sky += u_accent * atmo * (0.55 + 0.85 * sunAlign);

    // Planet body (dark obsidian surface with subtle backlit cloud texture near limb)
    float bodyMask = 1.0 - smoothstep(-0.0025, 0.0025, d);
    float limb = exp(-max(-d, 0.0) * 32.0);
    float clouds = fbm(p * 6.0 + seedOff, 4);
    vec3 planetCol = u_bg * 0.55 + u_primary * limb * 0.45 * (0.6 + 0.4 * clouds);
    planetCol += u_accent * pow(limb, 3.0) * sunAlign * 0.85;

    col = mix(sky, planetCol, bodyMask);
    // Razor-thin luminous atmospheric horizon edge
    col += mix(u_secondary, u_accent, 0.7) * exp(-abs(d) * 140.0) * (0.5 + 0.7 * sunAlign);
  } else if (u_variant == 1) {
    // Deep Nebula: lush volumetric ionized gas clouds & dark cosmic dust lanes
    float dust = fbm(nebQ * 1.45 - nebW * (1.2 + u_distortion), 5);
    float core = smoothstep(0.35, 0.88, neb);
    float filament = pow(smoothstep(0.45, 0.92, nebW.y), 2.4);

    col = mix(u_bg * 0.75, u_primary * 0.95, core);
    col = mix(col, u_secondary, smoothstep(0.38, 0.86, neb * nebW.x * 1.45) * 0.85);
    col += u_accent * filament * core * 0.85;

    // Carve dramatic dark dust lanes across nebula
    float dustMask = smoothstep(0.42, 0.76, dust);
    col *= mix(1.0, 0.22, dustMask * 0.78);
    // Add crisp stars shining through & in front of nebula
    col += starLayer * mix(1.0, 0.35, dustMask * 0.65);
  } else if (u_variant == 2) {
    // Solar Eclipse: serene obsidian celestial disc with blazing corona & radial filaments
    col += u_primary * smoothstep(0.35, 0.85, neb) * 0.28;
    col += starLayer * 0.85;

    vec2 center = vec2((hash11(u_seed * 0.67) - 0.5) * 0.25, (hash11(u_seed * 0.71) - 0.5) * 0.08);
    vec2 dp = p - center;
    float r = length(dp);
    float ang = atan(dp.y, dp.x);
    float discR = mix(0.18, 0.26, u_complexity);

    // Radial coronal streamers
    float rays = fbm(vec2(cos(ang) * 2.4 + seedOff.x, sin(ang) * 2.4 + seedOff.y + r * 2.5 - t), 5);
    float corona = exp(-max(r - discR, 0.0) * mix(5.5, 9.5, 1.0 - u_distortion)) * (0.55 + 0.95 * rays);
    float innerRing = exp(-abs(r - discR) * 85.0);

    // Diamond-ring flare on one side
    float flareAng = hash11(u_seed * 0.39) * TAU;
    vec2 flarePos = center + vec2(cos(flareAng), sin(flareAng)) * discR;
    float flare = exp(-length(p - flarePos) * 16.0) * 1.15;

    col += mix(u_primary, u_secondary, 0.6) * corona * 0.92;
    col += u_accent * (innerRing * 1.1 + corona * corona * 0.55 + flare);

    // Crisp eclipsing dark sphere
    float disc = 1.0 - smoothstep(discR - 0.0025, discR + 0.0025, r);
    col = mix(col, u_bg * 0.45, disc);
    // Re-add subtle lens glare over the rim
    col += u_accent * flare * 0.55;
  } else {
    // Event Horizon: minimalist relativistic accretion arc & warped spacetime lensing
    col += u_primary * smoothstep(0.35, 0.9, neb) * 0.25;
    col += starLayer * 0.9;

    float tilt = (hash11(u_seed * 0.47) - 0.5) * 0.65;
    vec2 dp = rot2(tilt) * p;
    float r = length(dp);
    float bhR = mix(0.15, 0.22, u_complexity);

    // Lensed photon sphere halo
    float photon = exp(-abs(r - bhR * 1.06) * 42.0);
    float outerHalo = exp(-max(r - bhR, 0.0) * 7.5);

    // Sweeping horizontal accretion disc with Doppler beaming (brighter on left/right)
    vec2 diskP = vec2(dp.x, dp.y * mix(4.2, 6.2, u_complexity));
    float diskR = length(diskP);
    float swirl = fbm(vec2(atan(diskP.y, diskP.x) * 2.0 + r * 6.0 - t * 2.0, diskR * 4.5 + seedOff.x), 4);
    float diskBand = exp(-abs(diskR - bhR * 1.85) * 8.5) * (0.5 + 0.85 * swirl);
    float doppler = mix(0.55, 1.35, smoothstep(-0.35, 0.35, dp.x));

    // Upper/lower gravitationally bent light arch
    float arch = exp(-abs(r - bhR * 1.35) * 18.0) * smoothstep(-0.05, 0.3, abs(dp.y)) * (0.4 + 0.6 * swirl);

    vec3 glow = mix(u_primary, u_secondary, 0.65) * (outerHalo * 0.55 + arch * 0.85);
    glow += mix(u_secondary, u_accent, 0.72) * (diskBand * doppler * 1.05 + photon * 1.1);

    col += glow;

    // Event horizon shadow (black core, with foreground accretion crossing in front)
    float shadow = 1.0 - smoothstep(bhR - 0.003, bhR + 0.003, r);
    float frontDisk = smoothstep(-0.02, -0.09, dp.y) * diskBand;
    col = mix(col, u_bg * 0.25, shadow * (1.0 - clamp(frontDisk * 1.2, 0.0, 1.0)));
    col += u_accent * frontDisk * doppler * 0.85;
  }

  outColor = vec4(applyStudioFinish(col, uv), 1.0);
}
`;
