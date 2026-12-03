import { COMMON_GLSL } from './shaders';

// ============================================================================
// 5. ARCHITECTURAL PHOTOGRAPHY
// ============================================================================
export const ARCHITECTURE_FRAGMENT_SHADER = `#version 300 es
${COMMON_GLSL}

// Subtle board-formed concrete / travertine plaster micro-texture
float plasterTexture(vec2 p, vec2 seedOff) {
  float fine = vnoise(p * 42.0 + seedOff) * 0.5 + vnoise(p * 110.0 - seedOff) * 0.5;
  float pits = smoothstep(0.78, 0.96, vnoise(p * 26.0 + seedOff * 1.7));
  float broad = fbm(p * 3.5 + seedOff, 4);
  return broad * 0.62 + fine * 0.28 - pits * 0.14;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  vec2 seedOff = vec2(
    hash11(u_seed * 0.17) * 28.0,
    hash11(u_seed * 0.33 + 5.1) * 28.0
  );
  float t = u_time * 0.06;
  vec3 col = u_bg;

  if (u_variant == 0) {
    // Brutalist Sunbeam: board-formed concrete wall with crisp diagonal window shaft
    float tex = plasterTexture(p * 1.2, seedOff);

    // Subtle horizontal formwork seams & vertical panel joints
    float rows = mix(4.0, 9.0, u_complexity);
    float seamY = abs(fract((p.y + 0.5) * rows) - 0.5);
    float fwY = max(fwidth((p.y + 0.5) * rows), 0.002);
    float hSeam = 1.0 - smoothstep(0.0, fwY * 1.8 + 0.006, 0.5 - seamY);

    float cols = mix(2.0, 5.0, u_complexity);
    float seamX = abs(fract((p.x + 0.8) * cols) - 0.5);
    float fwX = max(fwidth((p.x + 0.8) * cols), 0.002);
    float vSeam = 1.0 - smoothstep(0.0, fwX * 1.6 + 0.004, 0.5 - seamX);

    // Architectural tie-rod dimples inside each panel
    vec2 tileUv = fract(vec2((p.x + 0.8) * cols, (p.y + 0.5) * rows)) - 0.5;
    float tieHole = 1.0 - smoothstep(0.02, 0.045, length(vec2(abs(tileUv.x) - 0.28, tileUv.y)));

    // Crisp diagonal afternoon sunbeam + soft penumbra shadow
    float sunAngle = mix(-0.42, -0.78, hash11(u_seed * 0.41)) + sin(t) * 0.03;
    vec2 sp = rot2(sunAngle) * (p - vec2(mix(-0.18, 0.22, hash11(u_seed * 0.61)), 0.06));
    float beamWidth = mix(0.22, 0.46, 1.0 - u_distortion * 0.5);
    float penumbra = mix(0.015, 0.085, u_distortion);
    float beam = (1.0 - smoothstep(beamWidth - penumbra, beamWidth + penumbra, abs(sp.x))) *
                 smoothstep(-0.65, 0.45, sp.y + 0.35);

    // Window mullion shadow cutting cleanly across the sunbeam
    float mullion = 1.0 - smoothstep(0.008, 0.025, abs(sp.x - beamWidth * 0.12));
    float mullionH = 1.0 - smoothstep(0.008, 0.025, abs(sp.y + 0.08));
    beam *= (1.0 - max(mullion, mullionH) * 0.72);

    // Natural bounce illumination
    float bounce = smoothstep(-0.6, 0.6, -p.y + p.x * 0.25) * 0.35;

    vec3 shadowWall = mix(u_bg, u_primary, 0.45 + 0.35 * tex);
    vec3 litWall = mix(u_secondary, u_accent, 0.52 + 0.28 * tex);

    col = mix(shadowWall, litWall, clamp(beam * 0.88 + bounce * 0.25, 0.0, 1.0));
    col *= 1.0 - (hSeam * 0.22 + vSeam * 0.14 + tieHole * 0.26);
    // Subtle sunlit dust falloff near top-left
    col += u_accent * beam * smoothstep(0.45, -0.35, sp.y) * 0.08;
  } else if (u_variant == 1) {
    // Glass Curtain Facade: modern architectural skyscraper glass grid with realistic sky reflection
    float tilt = mix(-0.18, 0.18, hash11(u_seed * 0.27));
    vec2 rp = rot2(tilt) * p;
    // Slight upward architectural perspective convergence
    float persp = 1.0 / max(1.0 - rp.y * mix(0.28, 0.55, u_distortion), 0.35);
    vec2 gp = vec2(rp.x * persp, rp.y * persp);

    float cols = mix(5.0, 12.0, u_complexity);
    float rows = mix(3.0, 7.0, u_complexity);
    vec2 cell = vec2(gp.x * cols, gp.y * rows);
    vec2 id = floor(cell);
    vec2 f = fract(cell);

    // Crisp anti-aliased steel mullions
    vec2 fw = max(fwidth(cell), vec2(0.002));
    float mullionX = 1.0 - smoothstep(0.0, fw.x * 2.4 + 0.022, min(f.x, 1.0 - f.x));
    float mullionY = 1.0 - smoothstep(0.0, fw.y * 2.4 + 0.032, min(f.y, 1.0 - f.y));
    float frame = max(mullionX, mullionY);

    // Subtle pane-to-pane glass tilt variation (makes reflections look authentically photographed!)
    vec2 paneJitter = (hash22(id + u_seed * 0.11) - 0.5) * 0.08;
    float skyGrad = smoothstep(-0.65, 0.72, uv.y + paneJitter.y + uv.x * 0.25);
    float clouds = fbm((rp + paneJitter) * 2.2 + seedOff + vec2(t * 0.5, 0.0), 5);
    float interiorDepth = hash12(id + vec2(17.3, 41.9));

    vec3 glassReflect = mix(u_primary, u_secondary, skyGrad);
    glassReflect = mix(glassReflect, u_accent, smoothstep(0.45, 0.85, clouds) * 0.65);
    // Subtle warm/cool architectural floor slab behind glass
    float slab = smoothstep(0.18, 0.26, f.y) * (1.0 - smoothstep(0.28, 0.36, f.y));
    vec3 paneCol = mix(u_bg * 0.85, glassReflect, 0.68 + 0.22 * interiorDepth);
    paneCol *= 1.0 - slab * 0.18;

    // Anodized dark steel mullion color with subtle edge highlight
    vec3 steelCol = u_bg * 0.65 + u_primary * 0.12;
    col = mix(paneCol, steelCol, frame);
  } else if (u_variant == 2) {
    // Minimalist Archway: sunlit limestone colonnade with serene architectural geometry
    float tex = plasterTexture(p * 1.4, seedOff);
    vec2 center = vec2(mix(-0.22, 0.22, hash11(u_seed * 0.37)), -0.06);
    vec2 ap = p - center;

    float archW = mix(0.28, 0.44, 1.0 - u_complexity * 0.4);
    float archTop = 0.08;
    // Signed distance to rounded architectural arch opening
    vec2 q = vec2(abs(ap.x), ap.y - archTop);
    float dArch = (ap.y > archTop)
      ? length(q) - archW
      : abs(ap.x) - archW;

    float fw = max(fwidth(dArch), 0.002);
    float inside = 1.0 - smoothstep(-fw, fw, dArch);

    // Recessed inner arch soffit depth (shifted offset arch shadow)
    vec2 apInner = ap - vec2(mix(0.06, 0.12, u_distortion), -0.02);
    float dInner = (apInner.y > archTop)
      ? length(vec2(abs(apInner.x), apInner.y - archTop)) - archW
      : abs(apInner.x) - archW;
    float deepVoid = 1.0 - smoothstep(-fw, fw, dInner);

    // Outer sunlit plaster facade
    float facadeGrad = smoothstep(-0.7, 0.7, p.x * 0.6 + p.y * 0.5);
    vec3 facadeCol = mix(u_primary, u_secondary, facadeGrad * 0.75 + tex * 0.22);
    facadeCol = mix(facadeCol, u_accent, smoothstep(0.2, 0.9, facadeGrad) * 0.38);

    // Shaded inner reveal wall
    vec3 soffitCol = mix(u_bg, u_primary, 0.52 + 0.18 * tex);

    // Calm distant sky / interior gallery visible through the arch
    float voidGrad = smoothstep(-0.5, 0.5, uv.y);
    vec3 voidCol = mix(u_bg, mix(u_primary, u_accent, 0.35), voidGrad * 0.55);

    col = facadeCol;
    col = mix(col, soffitCol, inside);
    col = mix(col, voidCol, inside * deepVoid);

    // Architectural crisp floor horizon plane at bottom
    float floorLine = smoothstep(-0.34, -0.35, p.y);
    vec3 floorCol = mix(u_bg, u_primary, 0.32 + 0.15 * tex);
    col = mix(col, floorCol, floorLine * 0.85);
  } else {
    // Concrete Ribbing: fluted architectural colonnade fins bathed in directional raking light
    float tex = plasterTexture(p * 1.6, seedOff);
    float ribs = mix(8.0, 22.0, u_complexity);
    float angle = (hash11(u_seed * 0.53) - 0.5) * 0.28;
    vec2 rp = rot2(angle) * p;

    float phase = rp.x * ribs + seedOff.x;
    float f = fract(phase);
    float flute = sin(f * PI);
    float slope = cos(f * PI);

    // Directional studio/sun raking light across curved/beveled concrete flutes
    float lightDir = mix(0.35, 0.85, u_distortion);
    float diff = clamp(slope * lightDir + flute * 0.45 + 0.25, 0.0, 1.0);
    float shadow = smoothstep(0.02, 0.22, f) * smoothstep(1.0, 0.86, f);

    // Subtle vertical light falloff from top architectural skylight
    float skyFalloff = smoothstep(-0.65, 0.55, rp.y);
    vec3 darkConcrete = mix(u_bg, u_primary, 0.38 + 0.18 * tex);
    vec3 litConcrete = mix(u_secondary, u_accent, 0.48 * skyFalloff + 0.16 * tex);

    col = mix(darkConcrete, litConcrete, diff * shadow * (0.45 + 0.55 * skyFalloff));
    // Crisp groove shadow line between ribs
    float groove = 1.0 - smoothstep(0.0, max(fwidth(phase) * 1.8, 0.02), min(f, 1.0 - f));
    col *= 1.0 - groove * 0.45;
  }

  outColor = vec4(applyStudioFinish(col, uv), 1.0);
}
`;

// ============================================================================
// 6. MINIMALIST MATTE GRADIENTS
// ============================================================================
export const MATTE_FRAGMENT_SHADER = `#version 300 es
${COMMON_GLSL}

// Fine matte archival paper / ceramic surface tooth
float matteTooth(vec2 px, vec2 uv, vec2 seedOff) {
  float micro = hash12(px * 0.75 + seedOff * 13.0);
  float fiber = vnoise(uv * vec2(180.0, 42.0) + seedOff) * 0.5 +
                vnoise(uv * vec2(42.0, 180.0) - seedOff) * 0.5;
  return (micro - 0.5) * 0.025 + (fiber - 0.5) * 0.022;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  vec2 seedOff = vec2(
    hash11(u_seed * 0.21) * 24.0,
    hash11(u_seed * 0.43 + 3.7) * 24.0
  );
  float angle = (hash11(u_seed * 0.67) - 0.5) * PI;
  float t = u_time * 0.08;
  vec3 col = u_bg;

  if (u_variant == 0) {
    // Ceramic Wash: quiet off-center matte glaze gradient with ample icon space
    vec2 focus = rot2(angle) * vec2(0.32, -0.14);
    float d = length((p - focus) * vec2(0.75, 1.05));
    float softNoise = (fbm(p * mix(0.8, 1.8, u_complexity) + seedOff + t, 4) - 0.5) * u_distortion * 0.35;
    float w1 = smoothstep(1.35, 0.05, d + softNoise);
    float w2 = smoothstep(0.85, 0.0, length(p + focus * 0.8) + softNoise * 0.6);

    col = mix(u_bg, u_primary, w1 * 0.85);
    col = mix(col, u_secondary, pow(w1, 1.8) * 0.72);
    col = mix(col, u_accent, w2 * 0.32);
  } else if (u_variant == 1) {
    // Horizon Mist: calm minimalist stationery two-tone matte horizon
    float split = mix(-0.18, 0.14, hash11(u_seed * 0.31));
    float softness = mix(0.18, 0.52, 0.35 + u_distortion * 0.65);
    float gentleCurve = sin(p.x * 1.4 + seedOff.x) * 0.04 * u_complexity;
    float blend = smoothstep(split - softness, split + softness, p.y + gentleCurve);

    vec3 lower = mix(u_bg, u_primary, smoothstep(-0.55, split + 0.1, p.y));
    vec3 upper = mix(u_secondary, u_accent, smoothstep(split, 0.65, p.y) * 0.52);
    col = mix(lower, upper, blend);
  } else if (u_variant == 2) {
    // Linen Fold: architectural soft diagonal shadow veil over matte linen
    vec2 rp = rot2(angle * 0.55 + 0.4) * p;
    float fold1 = smoothstep(-0.35 - u_distortion * 0.25, 0.38 + u_distortion * 0.25, rp.x);
    float fold2 = smoothstep(-0.22, 0.45, rp.y - rp.x * 0.35);

    col = mix(u_bg, u_primary, 0.35 + 0.65 * fold1);
    col = mix(col, u_secondary, fold1 * fold2 * 0.78);
    col = mix(col, u_accent, pow(fold2 * (1.0 - abs(rp.x) * 0.6), 2.0) * 0.35);
  } else {
    // Chalk Monolith: restrained centered matte tonal halo fading into deep archival stone
    vec2 lp = p * vec2(0.82, 1.08);
    float warp = (fbm(p * mix(1.0, 2.2, u_complexity) + seedOff, 4) - 0.5) * u_distortion * 0.22;
    float halo = exp(-dot(lp + warp, lp + warp) * mix(1.3, 2.8, u_complexity));

    col = mix(u_bg, u_primary, smoothstep(0.05, 0.75, halo));
    col = mix(col, u_secondary, smoothstep(0.32, 0.92, halo) * 0.78);
    col = mix(col, u_accent, smoothstep(0.65, 1.0, halo) * 0.42);
  }

  // Subtle matte paper tooth (never shiny/plastic)
  col += matteTooth(gl_FragCoord.xy, uv, seedOff) * (0.6 + u_grain * 0.8);

  // Soft low-contrast matte finish (bypass harsh contrast curves)
  vec2 vc = uv - 0.5;
  col *= mix(0.92, 1.02, clamp(1.0 - dot(vc, vc) * 0.24, 0.0, 1.0));
  float g = (hash12(gl_FragCoord.xy + fract(u_seed * 0.017) * 91.0) - 0.5) * u_grain * 0.065;
  float dither = (hash12(gl_FragCoord.xy + vec2(7.3, 13.1)) - hash12(gl_FragCoord.xy + vec2(19.1, 2.7))) / 255.0;
  col = clamp(col + g + dither, 0.0, 1.0);

  outColor = vec4(col, 1.0);
}
`;

// ============================================================================
// 7. MOODY LANDSCAPES
// ============================================================================
export const LANDSCAPES_FRAGMENT_SHADER = `#version 300 es
${COMMON_GLSL}

float ridgeNoise(vec2 p) {
  float n = fbm(p, 5);
  return 1.0 - abs(n * 2.0 - 1.0);
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  vec2 seedOff = vec2(
    hash11(u_seed * 0.13) * 32.0,
    hash11(u_seed * 0.31 + 8.3) * 32.0
  );
  float t = u_time * 0.05;
  vec3 col = u_bg;

  if (u_variant == 0) {
    // Nordic Fjords: layered misty mountains + calm dark mirror lake reflection
    float waterLine = -0.14;
    bool isWater = p.y < waterLine;
    vec2 sp = p;
    if (isWater) {
      float depth = waterLine - p.y;
      float ripple = (fbm(vec2(p.x * 16.0 + seedOff.x, depth * 52.0 - t * 2.0), 3) - 0.5) * (0.012 + depth * 0.06);
      sp = vec2(p.x + ripple, waterLine + depth * 0.92);
    }

    // Quiet overcast Nordic sky with generous upper breathing space
    float skyT = smoothstep(waterLine, 0.52, sp.y);
    float mistCloud = fbm(vec2(sp.x * 1.4 + seedOff.x + t, sp.y * 2.4 + seedOff.y), 4);
    vec3 sky = mix(u_accent, u_secondary, smoothstep(0.0, 0.55, skyT));
    sky = mix(sky, u_primary, smoothstep(0.45, 1.0, skyT) * 0.72);
    sky = mix(sky, u_accent, smoothstep(0.45, 0.85, mistCloud) * 0.16 * (1.0 - skyT));

    col = sky;

    // 5 atmospheric mountain ranges from far to near
    int layers = 5;
    for (int i = 0; i < 5; i++) {
      float fi = float(i) / float(layers - 1);
      float freq = mix(1.05, 2.35, fi) * mix(0.75, 1.35, u_complexity);
      float amp = mix(0.14, 0.24, 1.0 - fi * 0.35) * mix(0.65, 1.35, u_distortion);
      float baseH = mix(0.12, -0.11, fi);

      float h = fbm(vec2(sp.x * freq + seedOff.x + float(i) * 7.3, seedOff.y + float(i) * 2.1), 5) * amp;
      float ridge = ridgeNoise(vec2(sp.x * freq * 1.4 + seedOff.x + float(i) * 4.1, float(i) * 5.7)) * amp * 0.35;
      float mountainY = baseH + h + ridge - amp * 0.55;

      float px = 2.0 / max(u_resolution.y, 1.0);
      float mask = smoothstep(px, -px, sp.y - mountainY);

      // Exponential aerial perspective fog (distant peaks blend into mist)
      vec3 rockCol = mix(u_secondary, u_primary, 0.35 + fi * 0.55);
      rockCol = mix(rockCol, u_bg, pow(fi, 1.4) * 0.72);
      // Valley mist hugging the base of each range
      float valleyFog = exp(-max(mountainY - sp.y, 0.0) * mix(10.0, 18.0, fi));
      vec3 layerCol = mix(rockCol, mix(u_accent, u_secondary, 0.55), (1.0 - fi) * 0.52 + valleyFog * 0.14 * (1.0 - fi * 0.5));

      col = mix(col, layerCol, mask);
    }

    if (isWater) {
      float waterDepth = clamp((waterLine - p.y) / 0.42, 0.0, 1.0);
      col = mix(col * 0.72, u_bg * 0.85 + u_primary * 0.14, 0.32 + waterDepth * 0.45);
      // Soft horizon shoreline sheen
      col += u_accent * exp(-(waterLine - p.y) * 90.0) * 0.18;
    }
  } else if (u_variant == 1) {
    // Desert Dusk: minimalist wind-carved sand dunes with crisp sunlit/shadow ridge split
    float skyGrad = smoothstep(-0.15, 0.52, p.y);
    col = mix(u_accent, u_secondary, smoothstep(0.0, 0.48, skyGrad));
    col = mix(col, u_bg * 0.7 + u_primary * 0.5, smoothstep(0.35, 1.0, skyGrad));

    // 4 sculpted minimalist dune waves
    for (int i = 0; i < 4; i++) {
      float fi = float(i) / 3.0;
      float baseH = mix(0.04, -0.34, fi);
      float freq = mix(1.2, 2.2, fi) * mix(0.75, 1.25, u_complexity);
      float phase = hash11(u_seed + float(i) * 3.7) * TAU;
      float curve = sin(p.x * freq + phase) * mix(0.07, 0.14, u_distortion) +
                    cos(p.x * freq * 0.55 - phase) * 0.05;
      float duneY = baseH + curve;

      float px = 2.0 / max(u_resolution.y, 1.0);
      float mask = smoothstep(px, -px, p.y - duneY);

      // Sharp wind-carved S-crest splitting lit slope vs shadow slope
      float crestX = sin((p.y - duneY) * 7.5 + phase) * 0.14 + (hash11(u_seed + float(i) * 9.1) - 0.5) * 0.65;
      float slopeShadow = smoothstep(-0.015, 0.02, p.x - crestX);

      // Fine wind-blown sand ripples
      float sandGrain = sin((p.x * 26.0 + p.y * 65.0) + fbm(p * 6.0 + seedOff, 3) * 3.0) * 0.018;

      vec3 litSand = mix(u_secondary, u_accent, 0.38 - fi * 0.18) + sandGrain;
      vec3 shadowSand = mix(u_bg, u_primary, 0.55 - fi * 0.25) + sandGrain * 0.5;
      vec3 duneCol = mix(litSand, shadowSand, slopeShadow * (0.72 + fi * 0.22));
      // Atmospheric haze on distant dunes
      duneCol = mix(duneCol, mix(u_secondary, u_accent, 0.45), (1.0 - fi) * 0.38);

      col = mix(col, duneCol, mask);
    }
  } else if (u_variant == 2) {
    // Coastal Fog: long-exposure moody minimalist ocean horizon with subtle basalt sea stack
    float horizon = mix(-0.08, 0.04, hash11(u_seed * 0.29));
    float mist = fbm(vec2(p.x * 1.2 + seedOff.x + t, p.y * 3.2 + seedOff.y), 5);

    if (p.y >= horizon) {
      float h = smoothstep(horizon, 0.52, p.y);
      col = mix(u_accent, u_secondary, smoothstep(0.0, 0.45, h));
      col = mix(col, u_primary, smoothstep(0.35, 1.0, h) * 0.8);
      col = mix(col, u_accent, smoothstep(0.4, 0.85, mist) * 0.22 * (1.0 - h));

      // Quiet minimalist basalt sea stack emerging from fog on one side
      float stackX = mix(0.28, 0.52, hash11(u_seed * 0.57)) * (hash11(u_seed * 0.71) > 0.5 ? 1.0 : -1.0);
      float dx = (p.x - stackX) * 6.8;
      float rockProfile = exp(-dx * dx) * mix(0.11, 0.21, u_complexity) *
                          (0.75 + 0.35 * fbm(vec2(p.x * 12.0 + seedOff.x, seedOff.y), 3));
      float rockMask = smoothstep(0.004, -0.004, (p.y - horizon) - rockProfile);
      vec3 rockCol = mix(u_bg, u_primary, 0.42);
      col = mix(col, mix(rockCol, u_secondary, 0.35), rockMask * 0.85);
    } else {
      // Silky long-exposure water plane
      float depth = clamp((horizon - p.y) / 0.55, 0.0, 1.0);
      float streaks = fbm(vec2(p.x * mix(2.0, 5.0, u_complexity) + seedOff.x, depth * mix(18.0, 38.0, u_distortion) - t), 4);
      col = mix(mix(u_accent, u_secondary, 0.45), u_bg * 0.85 + u_primary * 0.25, smoothstep(0.0, 0.85, depth));
      col += (u_accent - u_primary) * (streaks - 0.5) * 0.14 * (1.0 - depth * 0.5);
    }

    // Soft coastal fog seam dissolving the horizon
    col = mix(col, mix(u_secondary, u_accent, 0.6), exp(-abs(p.y - horizon) * mix(12.0, 24.0, 1.0 - u_distortion)) * 0.42);
  } else {
    // Alpine Silence: snow-dusted minimalist crest rising through low valley mist
    float skyGrad = smoothstep(-0.2, 0.52, p.y);
    col = mix(u_secondary, u_primary, smoothstep(0.0, 0.65, skyGrad));
    col = mix(col, u_bg, smoothstep(0.45, 1.0, skyGrad) * 0.72);

    float peakOffset = (hash11(u_seed * 0.47) - 0.5) * 0.35;
    float mainRidge = -0.1 + ridgeNoise(vec2(p.x * mix(1.3, 2.4, u_complexity) + seedOff.x, seedOff.y)) * mix(0.24, 0.4, u_distortion) - abs(p.x - peakOffset) * 0.22;
    float px = 2.0 / max(u_resolution.y, 1.0);
    float mask = smoothstep(px, -px, p.y - mainRidge);

    // Light vs shadow slope shading via finite difference
    float ridgeNext = -0.1 + ridgeNoise(vec2((p.x + 0.015) * mix(1.3, 2.4, u_complexity) + seedOff.x, seedOff.y)) * mix(0.24, 0.4, u_distortion) - abs((p.x + 0.015) - peakOffset) * 0.22;
    float slope = clamp((ridgeNext - mainRidge) * 28.0 + 0.5, 0.0, 1.0);
    float snow = smoothstep(0.32, 0.72, slope) * smoothstep(mainRidge - 0.14, mainRidge - 0.01, p.y);

    vec3 mtnCol = mix(u_bg * 0.85 + u_primary * 0.25, u_secondary, slope * 0.65);
    mtnCol = mix(mtnCol, u_accent, snow * 0.78);
    col = mix(col, mtnCol, mask);

    // Low-lying valley fog blanket in foreground
    float fogNoise = fbm(vec2(p.x * 2.2 + seedOff.x + t, p.y * 3.5 + seedOff.y), 4);
    float lowFog = smoothstep(-0.04, -0.45, p.y + (fogNoise - 0.5) * 0.14);
    col = mix(col, mix(u_primary, u_accent, 0.45) * 0.75, lowFog * 0.65);
  }

  outColor = vec4(applyStudioFinish(col, uv), 1.0);
}
`;

// ============================================================================
// 8. EDITORIAL 3D SHAPES (True Studio-Lit Raymarched SDF Sculpture)
// ============================================================================
export const EDITORIAL3D_FRAGMENT_SHADER = `#version 300 es
${COMMON_GLSL}

float sdRoundBox(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}

float sdTorus(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xz) - t.x, p.y);
  return length(q) - t.y;
}

float sdCappedCylinder(vec3 p, float h, float r) {
  vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r, h);
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0));
}

// Scene SDF returns vec2(distance, materialId: 0=floor, 1=hero, 2=accentShape)
vec2 mapScene(vec3 p) {
  float floorD = p.y + 0.85;
  vec2 res = vec2(floorD, 0.0);
  float rotA = (hash11(u_seed * 0.23) - 0.5) * 1.4 + u_time * 0.15;

  if (u_variant == 0) {
    // Matte Monolith: architectural chamfered stone plinths
    vec3 q1 = p - vec3(-0.28, -0.05, 0.0);
    q1.xz = rot2(rotA * 0.6 + 0.35) * q1.xz;
    float d1 = sdRoundBox(q1, vec3(0.36, 0.78, 0.22), mix(0.03, 0.09, u_distortion));

    vec3 q2 = p - vec3(0.42, -0.32, -0.25);
    q2.xz = rot2(-rotA * 0.5 - 0.45) * q2.xz;
    float d2 = sdRoundBox(q2, vec3(0.28, 0.50, 0.28), mix(0.03, 0.08, u_distortion));

    if (d1 < res.x) res = vec2(d1, 1.0);
    if (d2 < res.x) res = vec2(d2, 2.0);
  } else if (u_variant == 1) {
    // Sculpted Torus: tilted minimalist ceramic ring floating in gallery studio
    vec3 q = p - vec3(0.05, 0.02, 0.0);
    q.xy = rot2(0.55 + (hash11(u_seed * 0.37) - 0.5) * 0.5) * q.xy;
    q.yz = rot2(0.75 + rotA * 0.35) * q.yz;
    float thick = mix(0.14, 0.24, u_complexity);
    float d = sdTorus(q, vec2(0.58, thick));
    // Subtle sculptural fluting modulation when distortion > 0
    float ang = atan(q.z, q.x);
    d += sin(ang * floor(mix(4.0, 12.0, u_complexity))) * 0.012 * u_distortion;
    if (d < res.x) res = vec2(d, 1.0);
  } else if (u_variant == 2) {
    // Glass & Sphere: matte obsidian sphere balanced next to minimalist plinth
    vec3 qs = p - vec3(-0.22, -0.25, 0.12);
    float dSphere = length(qs) - mix(0.46, 0.58, u_complexity * 0.7);

    vec3 qb = p - vec3(0.42, -0.18, -0.32);
    qb.xz = rot2(0.42 + rotA * 0.4) * qb.xz;
    float dSlab = sdRoundBox(qb, vec3(0.14, 0.68, 0.48), 0.04);

    if (dSphere < res.x) res = vec2(dSphere, 1.0);
    if (dSlab < res.x) res = vec2(dSlab, 2.0);
  } else {
    // Fluted Cylinder: sculptural travertine architectural column
    vec3 qc = p - vec3(mix(-0.25, 0.3, hash11(u_seed * 0.51)), 0.0, 0.0);
    qc.xz = rot2(rotA * 0.5) * qc.xz;
    float ang = atan(qc.z, qc.x);
    float flutes = floor(mix(10.0, 22.0, u_complexity));
    float groove = sin(ang * flutes) * mix(0.01, 0.032, u_distortion);
    float dCol = sdCappedCylinder(qc, 0.92, 0.44) + groove;
    if (dCol < res.x) res = vec2(dCol, 1.0);
  }

  return res;
}

vec3 calcNormal(vec3 p) {
  const float h = 0.0018;
  const vec2 k = vec2(1.0, -1.0);
  return normalize(
    k.xyy * mapScene(p + k.xyy * h).x +
    k.yyx * mapScene(p + k.yyx * h).x +
    k.yxy * mapScene(p + k.yxy * h).x +
    k.xxx * mapScene(p + k.xxx * h).x
  );
}

float calcSoftShadow(vec3 ro, vec3 rd) {
  float res = 1.0;
  float t = 0.03;
  for (int i = 0; i < 24; i++) {
    float h = mapScene(ro + rd * t).x;
    res = min(res, 6.0 * h / t);
    t += clamp(h, 0.02, 0.25);
    if (res < 0.005 || t > 5.0) break;
  }
  return clamp(res, 0.0, 1.0);
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  // Seamless studio cyclorama backdrop
  float bgGrad = smoothstep(-0.55, 0.65, p.y);
  vec3 backdrop = mix(u_bg, mix(u_bg, u_primary, 0.42), 1.0 - bgGrad * 0.65);
  backdrop += u_secondary * exp(-dot(p - vec2(-0.35, 0.28), p - vec2(-0.35, 0.28)) * 1.8) * 0.22;

  // Camera framing with calm architectural negative space
  vec3 ro = vec3(0.0, 0.28, 3.15);
  vec3 rd = normalize(vec3(p, -1.95));

  float t = 0.0;
  float matId = -1.0;
  for (int i = 0; i < 56; i++) {
    vec3 pos = ro + rd * t;
    vec2 h = mapScene(pos);
    if (h.x < 0.0015) {
      matId = h.y;
      break;
    }
    t += h.x;
    if (t > 10.0) break;
  }

  vec3 col = backdrop;

  if (matId >= 0.0) {
    vec3 pos = ro + rd * t;
    vec3 n = calcNormal(pos);

    // Three-point architectural photography softbox lighting
    vec3 keyDir = normalize(vec3(-0.65, 0.82, 0.55));
    vec3 fillDir = normalize(vec3(0.8, 0.25, 0.45));
    vec3 rimDir = normalize(vec3(0.15, 0.55, -0.82));

    float keyDiff = max(dot(n, keyDir), 0.0);
    float fillDiff = max(dot(n, fillDir), 0.0);
    float rimDiff = max(dot(n, rimDir), 0.0);
    float fresnel = pow(1.0 - max(dot(n, -rd), 0.0), 3.2);
    float shadow = calcSoftShadow(pos + n * 0.006, keyDir);

    // Tactile matte ceramic vs satin anodized base albedo
    vec3 albedo = u_primary;
    float specPower = 26.0;
    float specStrength = 0.24;

    if (matId < 0.5) {
      // Studio cyclorama floor blends smoothly into backdrop at distance
      albedo = mix(u_bg, u_primary, 0.28);
      specStrength = 0.08;
    } else if (matId < 1.5) {
      albedo = mix(u_primary, u_secondary, 0.62);
      specPower = 38.0;
      specStrength = 0.32;
    } else {
      albedo = mix(u_secondary, u_accent, 0.55);
      specPower = 22.0;
      specStrength = 0.28;
    }

    // Subtle micro-ceramic texture on sculpture
    float micro = (fbm(pos.xy * 12.0 + pos.z * 8.0, 3) - 0.5) * 0.04;
    albedo = clamp(albedo + micro, 0.0, 1.0);

    vec3 halfVec = normalize(keyDir - rd);
    float spec = pow(max(dot(n, halfVec), 0.0), specPower) * specStrength * shadow;

    vec3 lit = albedo * (0.24 + keyDiff * (0.55 + 0.45 * shadow) * 0.85);
    lit += mix(albedo, u_secondary, 0.35) * fillDiff * 0.26;
    lit += u_accent * (rimDiff * 0.22 + fresnel * 0.34 + spec);

    // Seamless cyclorama distance fog for studio floor
    float fog = smoothstep(3.2, 7.8, t);
    col = mix(lit, backdrop, matId < 0.5 ? clamp(fog * 1.15, 0.0, 1.0) : fog * 0.45);
  }

  outColor = vec4(applyStudioFinish(col, uv), 1.0);
}
`;

// ============================================================================
// 9. SWISS TYPOGRAPHY / GRID POSTERS (Matte Archival Paper Base + 2D Vector Pass)
// ============================================================================
export const SWISS_BG_FRAGMENT_SHADER = `#version 300 es
${COMMON_GLSL}

void main() {
  vec2 uv = v_uv;
  vec2 seedOff = vec2(hash11(u_seed * 0.19) * 20.0, hash11(u_seed * 0.37) * 20.0);

  // Subtle archival exhibition poster paper tone
  float lightGrad = smoothstep(0.0, 1.0, uv.y * 0.7 + (1.0 - uv.x) * 0.3);
  vec3 col = mix(u_bg, mix(u_bg, u_primary, 0.16), lightGrad);

  // Fine tactile paper grain (keeps vector typography crisp on top)
  float fiber = (vnoise(uv * vec2(210.0, 60.0) + seedOff) - 0.5) * 0.02;
  float grain = (hash12(gl_FragCoord.xy + fract(u_seed * 0.03) * 77.0) - 0.5) * u_grain * 0.055;
  col = clamp(col + fiber + grain, 0.0, 1.0);

  outColor = vec4(col, 1.0);
}
`;

// ============================================================================
// 10. DARK OLED ABSTRACTS (True #000000 Pixel-Off Deep Black Contrast)
// ============================================================================
export const OLED_FRAGMENT_SHADER = `#version 300 es
${COMMON_GLSL}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  vec2 seedOff = vec2(
    hash11(u_seed * 0.17) * 22.0,
    hash11(u_seed * 0.41 + 4.9) * 22.0
  );
  float t = u_time * 0.12;
  // Pure OLED pixel-off black base
  vec3 col = vec3(0.0);

  if (u_variant == 0) {
    // Obsidian Silk: single graceful sculpted specular fold against pure #000000
    float angle = (hash11(u_seed * 0.29) - 0.5) * 0.9;
    vec2 rp = rot2(angle) * p;
    float n = fbm(rp * mix(1.0, 2.2, u_complexity) + seedOff + vec2(t, -t * 0.5), 5);
    float curve = rp.y + 0.22 * sin(rp.x * 1.9 + seedOff.x) + (n - 0.5) * mix(0.18, 0.55, u_distortion);

    // Razor-sharp anodized rim + velvety one-sided falloff into pure black
    float rim = exp(-abs(curve) * mix(42.0, 88.0, u_complexity));
    float sideFalloff = smoothstep(0.0, -0.35, curve) * exp(-max(-curve, 0.0) * 6.5);
    float spec = pow(rim, 1.8);

    col += u_primary * sideFalloff * 0.55;
    col += u_secondary * rim * 0.72;
    col += u_accent * spec * 0.95;
  } else if (u_variant == 1) {
    // Carbon Arc: precision concentric machined rings catching hairline rim light
    vec2 center = vec2(mix(-0.28, 0.34, hash11(u_seed * 0.33)), mix(-0.22, 0.16, hash11(u_seed * 0.59)));
    vec2 dp = p - center;
    float r = length(dp);
    float ang = atan(dp.y, dp.x);
    float lightAng = hash11(u_seed * 0.71) * TAU + t * 0.3;
    float arcLight = pow(max(cos(ang - lightAng), 0.0), mix(1.8, 4.2, 1.0 - u_distortion * 0.5));

    float rings = mix(5.0, 14.0, u_complexity);
    float ringCoord = r * rings;
    float fw = max(fwidth(ringCoord), 0.002);
    float ringLine = 1.0 - smoothstep(0.0, fw * 1.9 + 0.012, abs(fract(ringCoord) - 0.5));
    float envelope = smoothstep(0.14, 0.28, r) * exp(-max(r - 0.45, 0.0) * 2.8);

    col += mix(u_primary, u_secondary, arcLight) * ringLine * envelope * (0.18 + 0.82 * arcLight);
    col += u_accent * pow(ringLine * arcLight, 2.0) * envelope * 0.85;
  } else if (u_variant == 2) {
    // Shadow Caustic: delicate glass refraction sweep over deep OLED black
    vec2 wp = p * mix(1.2, 2.5, u_complexity) + seedOff;
    float f1 = fbm(wp + vec2(t * 0.6, 0.0), 5);
    float f2 = fbm(wp * 1.3 + vec2(f1 * (1.2 + u_distortion * 1.8)), 5);
    float caustic = pow(max(1.0 - abs(f2 * 2.0 - 1.0), 0.0), mix(7.0, 14.0, u_complexity));

    // Focus mask keeps upper-left icon zone pure #000000
    vec2 focus = vec2(mix(0.1, 0.32, hash11(u_seed * 0.43)), mix(-0.18, 0.05, hash11(u_seed * 0.61)));
    float area = exp(-dot(p - focus, p - focus) * 2.1);

    col += u_primary * caustic * area * 0.65;
    col += u_secondary * pow(caustic, 1.5) * area * 0.85;
    col += u_accent * pow(caustic, 2.6) * area * 1.1;
  } else {
    // Noir Monolith: pure black void bisected by a whisper-thin architectural light slit
    float slitX = mix(-0.22, 0.26, hash11(u_seed * 0.53));
    float tilt = (hash11(u_seed * 0.37) - 0.5) * 0.24;
    vec2 rp = rot2(tilt) * (p - vec2(slitX, 0.0));
    float slitLen = mix(0.28, 0.44, u_complexity);

    float dx = abs(rp.x);
    float dy = max(abs(rp.y) - slitLen, 0.0);
    float d = length(vec2(dx, dy));

    // Directional grazing falloff strictly to one side of the slit
    float graze = smoothstep(-0.02, 0.02, rp.x) * exp(-max(rp.x, 0.0) * mix(3.5, 7.5, 1.0 - u_distortion * 0.5)) *
                  exp(-dy * 9.0);
    float core = exp(-d * 180.0);
    float halo = exp(-d * 22.0) * 0.35;

    col += u_primary * graze * 0.52;
    col += u_secondary * (graze * graze * 0.55 + halo * 0.65);
    col += u_accent * core * 1.35;
  }

  // Preserve true #000000 OLED blacks (only apply grain where pixels are illuminated!)
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  float g = (hash12(gl_FragCoord.xy + fract(u_seed * 0.023) * 101.0) - 0.5) * u_grain * 0.055 * smoothstep(0.008, 0.14, lum);
  col = filmicToneMap(max(col + g, vec3(0.0)));
  // Hard snap near-zero noise floor to exact #000000 for OLED perfection
  col *= smoothstep(0.002, 0.012, max(col.r, max(col.g, col.b)));

  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

// ============================================================================
// 11. ANALOG FILM TEXTURES (35mm / Medium Format Darkroom Studies)
// ============================================================================
export const FILM_FRAGMENT_SHADER = `#version 300 es
${COMMON_GLSL}

// Organic clumped 35mm silver-halide emulsion grain
float silverHalideGrain(vec2 px, float seed) {
  float g1 = hash12(px + fract(seed * 0.019) * 141.0);
  float g2 = hash12(floor(px * 0.5) + vec2(37.1, 83.7) + fract(seed * 0.031) * 89.0);
  float g3 = hash12(floor(px * 0.25) + vec2(11.3, 67.9) + fract(seed * 0.047) * 53.0);
  return (g1 * 0.52 + g2 * 0.33 + g3 * 0.15) - 0.5;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  vec2 seedOff = vec2(
    hash11(u_seed * 0.23) * 26.0,
    hash11(u_seed * 0.47 + 6.4) * 26.0
  );
  float t = u_time * 0.06;
  vec3 col = u_bg;

  if (u_variant == 0) {
    // Portra Light Leak: warm muted 35mm exposure burn along frame edge
    float side = hash11(u_seed * 0.19) > 0.5 ? 1.0 : -1.0;
    float edgeX = side > 0.0 ? (1.0 - uv.x) : uv.x;
    float organic = fbm(vec2(uv.y * mix(1.8, 3.8, u_complexity) + seedOff.y, edgeX * 2.5 + seedOff.x + t), 4);
    float leak = exp(-edgeX * mix(2.2, 4.8, 1.0 - u_distortion * 0.5)) * (0.55 + 0.75 * organic);
    float burnCore = exp(-edgeX * 8.5) * smoothstep(0.15, 0.85, organic);

    col = mix(u_bg, u_primary, smoothstep(0.0, 0.9, organic) * 0.42);
    col = mix(col, u_secondary, clamp(leak * 0.85, 0.0, 1.0));
    col += u_accent * burnCore * 0.72;
  } else if (u_variant == 1) {
    // Ilford Silver: quiet monochrome darkroom photogram shadow forms
    vec2 q = p * mix(0.9, 1.9, u_complexity) + seedOff;
    float form1 = fbm(q + vec2(t * 0.4), 5);
    float form2 = fbm(q * 1.35 + vec2(form1 * mix(0.4, 1.4, u_distortion)) + vec2(3.4, 7.1), 4);
    float exposure = smoothstep(0.22, 0.82, form1 * 0.55 + form2 * 0.45);

    col = mix(u_bg, u_primary, smoothstep(0.15, 0.65, exposure));
    col = mix(col, u_secondary, smoothstep(0.45, 0.88, exposure) * 0.75);
    col = mix(col, u_accent, pow(smoothstep(0.62, 0.96, exposure), 1.8) * 0.48);
  } else if (u_variant == 2) {
    // Kodak Halation: soft optical red-amber emulsion glow around quiet horizon bloom
    vec2 bloomPos = vec2((hash11(u_seed * 0.53) - 0.5) * 0.55, mix(-0.18, 0.16, hash11(u_seed * 0.71)));
    float d = length((p - bloomPos) * vec2(0.72, 1.15));
    float cloud = fbm(p * mix(1.2, 2.4, u_complexity) + seedOff, 4);
    float halation = exp(-d * mix(2.1, 3.8, 1.0 - u_distortion * 0.4)) * (0.72 + 0.35 * cloud);
    float core = exp(-d * 6.5);

    col = mix(u_bg, u_primary, smoothstep(0.2, 0.85, cloud) * 0.38);
    col = mix(col, u_secondary, clamp(halation * 0.82, 0.0, 1.0));
    col += u_accent * core * 0.62;
  } else {
    // Darkroom Wash: subtle cyanotype / selenium toned photographic paper gradient
    float sweep = smoothstep(-0.65, 0.65, p.y * 0.75 + p.x * 0.35);
    float chem = fbm(p * mix(1.4, 3.2, u_complexity) + seedOff, 5);
    float wash = clamp(sweep * 0.65 + (chem - 0.5) * mix(0.25, 0.75, u_distortion), 0.0, 1.0);

    col = mix(u_bg, u_primary, smoothstep(0.1, 0.6, wash));
    col = mix(col, u_secondary, smoothstep(0.45, 0.88, wash) * 0.78);
    col = mix(col, u_accent, smoothstep(0.72, 1.0, wash) * 0.45);
  }

  // Authentic film darkroom edge vignette + lifted analog matte blacks
  vec2 vc = uv - 0.5;
  float vig = clamp(1.0 - dot(vc, vc) * 0.48, 0.0, 1.0);
  col *= mix(0.72, 1.02, vig);
  // Subtle film toe lift (characteristic of real scanned analog film)
  col = mix(u_bg * 0.85 + vec3(0.015), col, 0.94);

  // Tactile clumped silver-halide grain (always subtle & natural, responsive to u_grain)
  float grainAmt = mix(0.035, 0.14, clamp(u_grain + 0.15, 0.0, 1.0));
  col += silverHalideGrain(gl_FragCoord.xy, u_seed) * grainAmt;

  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;
