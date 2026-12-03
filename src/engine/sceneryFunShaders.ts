import { COMMON_GLSL } from './shaders';

// ============================================================================
// 12. SCENIC LANDSCAPES (6 Atmospheric Natural Scenery Variants)
// ============================================================================
export const SCENERY_FRAGMENT_SHADER = `#version 300 es
${COMMON_GLSL}

float ridgedFbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  float freq = 1.0;
  for (int i = 0; i < 5; i++) {
    float n = gnoise(p * freq);
    float r = 1.0 - abs(n * 2.0 - 1.0);
    sum += r * r * amp;
    freq *= 2.08;
    amp *= 0.48;
  }
  return sum;
}

// Procedural spruce/pine tree silhouette profile along x
float pineCanopy(float x, float seed) {
  float col = floor(x);
  float fx = fract(x) - 0.5;
  float h = mix(0.35, 1.0, hash11(col * 1.73 + seed));
  float w = mix(0.26, 0.48, hash11(col * 3.17 + seed + 7.1));
  float cone = max(0.0, 1.0 - abs(fx) / w) * h;
  // Tiny jagged branches along cone edge
  float jagged = sin(abs(fx) * 34.0 + col * 2.1) * 0.045 * step(0.05, cone);
  return max(0.0, cone + jagged);
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  vec2 seedOff = vec2(
    hash11(u_seed * 0.19) * 36.0,
    hash11(u_seed * 0.41 + 3.9) * 36.0
  );
  float t = u_time * 0.06;
  vec3 col = u_bg;

  if (u_variant == 0) {
    // Alpine Dawn Peaks: misty alpine peaks catching warm rose-gold dawn light
    float sunX = mix(-0.38, 0.38, hash11(u_seed * 0.29));
    vec2 sunPos = vec2(sunX, 0.08);
    float skyT = smoothstep(-0.18, 0.52, p.y);
    float dawnGlow = exp(-length((p - sunPos) * vec2(0.85, 1.65)) * 2.4);

    vec3 sky = mix(u_secondary, u_primary, smoothstep(0.0, 0.72, skyT));
    sky = mix(sky, u_bg * 0.8 + u_primary * 0.25, smoothstep(0.55, 1.0, skyT));
    sky += u_accent * dawnGlow * 0.62;

    // Wispy high-altitude dawn cirrus clouds
    float clouds = fbm(vec2(p.x * 1.6 + seedOff.x + t, p.y * 4.5 + seedOff.y), 4);
    sky = mix(sky, mix(u_secondary, u_accent, 0.65), smoothstep(0.48, 0.85, clouds) * 0.28 * smoothstep(-0.05, 0.35, p.y));
    col = sky;

    float px = 2.0 / max(u_resolution.y, 1.0);
    for (int i = 0; i < 4; i++) {
      float fi = float(i) / 3.0;
      float freq = mix(1.1, 2.2, fi) * mix(0.8, 1.3, u_complexity);
      float amp = mix(0.24, 0.34, 1.0 - fi * 0.3) * mix(0.7, 1.25, u_distortion);
      float baseH = mix(0.02, -0.32, fi);

      float r1 = ridgedFbm(vec2(p.x * freq + seedOff.x + float(i) * 6.3, seedOff.y + float(i) * 2.9));
      float r2 = ridgedFbm(vec2((p.x + 0.014) * freq + seedOff.x + float(i) * 6.3, seedOff.y + float(i) * 2.9));
      float mtnY = baseH + r1 * amp - amp * 0.35;
      float mask = smoothstep(px, -px, p.y - mtnY);

      // Smooth diagonal sunlit snow-slope & alpine rock shading (organic 2D face variation)
      float ridgeSlope = clamp((r2 - r1) * (sunX >= 0.0 ? 16.0 : -16.0) + 0.45, 0.0, 1.0);
      float belowCrest = max(mtnY - p.y, 0.0);
      float faceTex = fbm(vec2(p.x * freq * 3.2 + belowCrest * 5.5 + seedOff.x + float(i) * 4.0,
                               p.y * 8.5 + seedOff.y), 4);
      // Softly blend sunlit ridge crest downward into shadowed alpine slope & valley mist
      float crestLight = exp(-belowCrest * mix(10.0, 18.0, fi));
      float litFactor = clamp(mix(faceTex * 0.45, ridgeSlope, crestLight * 0.85 + 0.15), 0.0, 1.0);
      float snowCap = smoothstep(0.45, 0.82, litFactor) * exp(-belowCrest * 7.5);

      vec3 shadowRock = mix(u_bg, u_primary, 0.42 - fi * 0.12);
      vec3 midRock = mix(u_primary, u_secondary, 0.55);
      vec3 litRock = mix(u_secondary, u_accent, 0.72);
      vec3 mtnCol = mix(shadowRock, midRock, litFactor * 0.65);
      mtnCol = mix(mtnCol, litRock, snowCap * (0.78 - fi * 0.14));
      // Soft rose-gold valley mist softening the base of distant ranges
      float valleyFog = exp(-belowCrest * mix(5.5, 11.0, fi));
      mtnCol = mix(mtnCol, mix(u_secondary, u_accent, 0.55), (1.0 - fi) * 0.46 + (1.0 - valleyFog) * 0.18 * (1.0 - fi * 0.4));

      col = mix(col, mtnCol, mask);
    }
  } else if (u_variant == 1) {
    // Coastal Cliffs: calm dramatic sea headlands above misty ocean swells
    float horizon = -0.02;
    float px = 2.0 / max(u_resolution.y, 1.0);
    float skyH = smoothstep(horizon, 0.52, p.y);
    float cloudBank = fbm(vec2(p.x * 1.35 + seedOff.x + t, p.y * 3.1 + seedOff.y), 5);

    if (p.y >= horizon) {
      col = mix(u_accent, u_secondary, smoothstep(0.0, 0.5, skyH));
      col = mix(col, u_primary, smoothstep(0.35, 1.0, skyH) * 0.85);
      col = mix(col, u_accent, smoothstep(0.45, 0.86, cloudBank) * 0.22);
    } else {
      float depth = clamp((horizon - p.y) / 0.52, 0.0, 1.0);
      float swell = fbm(vec2(p.x * mix(2.2, 5.2, u_complexity) + seedOff.x, depth * 22.0 - t * 1.5), 4);
      col = mix(mix(u_secondary, u_accent, 0.35), u_bg * 0.85 + u_primary * 0.22, smoothstep(0.0, 0.85, depth));
      col += (u_accent - u_primary) * (swell - 0.5) * 0.16 * (1.0 - depth * 0.4);
      // Soft foamy shoreline mist near cliff base
      float surf = smoothstep(0.55, 0.88, fbm(vec2(p.x * 8.0 + seedOff.x, depth * 40.0), 3));
      col += u_accent * surf * exp(-depth * 7.5) * 0.25;
    }

    // Dramatic stepped coastal cliff headland jutting from right or left
    float side = hash11(u_seed * 0.37) > 0.5 ? 1.0 : -1.0;
    float cx = p.x * side;
    float cliffEdge = mix(-0.08, 0.22, hash11(u_seed * 0.61));
    float slopeProfile = smoothstep(cliffEdge - 0.16, cliffEdge + 0.32, cx);
    float crag = fbm(vec2(p.x * 4.5 + seedOff.x, seedOff.y), 4) * mix(0.08, 0.18, u_distortion);
    float cliffY = horizon - 0.14 + slopeProfile * (0.28 + crag);
    float cliffMask = smoothstep(px, -px, p.y - cliffY) * smoothstep(cliffEdge - 0.18, cliffEdge - 0.08, cx);

    float strata = fbm(vec2(p.x * 6.0 + seedOff.x, p.y * 18.0 + seedOff.y), 4);
    vec3 cliffCol = mix(u_bg * 0.85, u_primary, 0.32 + strata * 0.28);
    cliffCol = mix(cliffCol, u_secondary, smoothstep(cliffY - 0.06, cliffY, p.y) * 0.28);
    col = mix(col, cliffCol, cliffMask);

    // Subtle warm distant lighthouse beacon perched on the headland crest
    vec2 beaconPos = vec2((cliffEdge + 0.28) * side, cliffY + 0.025);
    float beaconDist = length(p - beaconPos);
    col += vec3(1.0, 0.88, 0.62) * (exp(-beaconDist * 95.0) * 0.95 + exp(-beaconDist * 18.0) * 0.22);

    // Soft coastal fog hugging the horizon
    col = mix(col, mix(u_secondary, u_accent, 0.55), exp(-abs(p.y - horizon) * 20.0) * 0.32);
  } else if (u_variant == 2) {
    // Golden Hour Dunes: sweeping Saharan dunes with low golden sun haze
    float sunX = mix(-0.35, 0.35, hash11(u_seed * 0.53));
    vec2 sunPos = vec2(sunX, 0.09);
    float skyGrad = smoothstep(-0.15, 0.52, p.y);
    float sunHalo = exp(-length((p - sunPos) * vec2(0.9, 1.35)) * 2.6);
    float sunDisc = 1.0 - smoothstep(0.048, 0.055, length(p - sunPos));

    col = mix(u_secondary, u_primary, smoothstep(0.0, 0.7, skyGrad));
    col = mix(col, u_bg * 0.8 + u_primary * 0.25, smoothstep(0.55, 1.0, skyGrad));
    col += u_accent * (sunHalo * 0.68 + sunDisc * 0.95);

    float px = 2.0 / max(u_resolution.y, 1.0);
    for (int i = 0; i < 4; i++) {
      float fi = float(i) / 3.0;
      float baseH = mix(0.02, -0.35, fi);
      float freq = mix(1.3, 2.3, fi) * mix(0.8, 1.25, u_complexity);
      float phase = hash11(u_seed * 0.7 + float(i) * 4.3) * TAU;
      float curve = sin(p.x * freq + phase) * mix(0.06, 0.13, u_distortion) +
                    cos(p.x * freq * 0.6 - phase) * 0.045;
      float duneY = baseH + curve;
      float mask = smoothstep(px, -px, p.y - duneY);

      float crestX = sin((p.y - duneY) * 8.0 + phase) * 0.15 + (hash11(u_seed + float(i) * 7.7) - 0.5) * 0.6;
      float shadowSide = smoothstep(-0.012, 0.018, (p.x - crestX) * (sunX >= 0.0 ? -1.0 : 1.0));
      float ripples = sin((p.x * 28.0 + p.y * 62.0) + fbm(p * 5.0 + seedOff, 3) * 2.5) * 0.015;

      vec3 lit = mix(u_secondary, u_accent, 0.48 - fi * 0.16) + ripples;
      vec3 dark = mix(u_bg, u_primary, 0.52 - fi * 0.2) + ripples * 0.4;
      vec3 duneCol = mix(lit, dark, shadowSide * (0.76 + fi * 0.18));
      duneCol = mix(duneCol, mix(u_secondary, u_accent, 0.55), (1.0 - fi) * 0.36);

      col = mix(col, duneCol, mask);
    }
  } else if (u_variant == 3) {
    // Rainy City Night: cozy rain-streaked night street with warm bokeh & wet asphalt reflections
    float streetY = -0.14;
    bool isRoad = p.y < streetY;
    vec2 sp = p;

    if (isRoad) {
      float depth = streetY - p.y;
      float puddle = (fbm(vec2(p.x * 14.0 + seedOff.x, depth * 45.0), 3) - 0.5) * 0.03;
      sp = vec2(p.x + puddle, streetY + depth * 1.05);
    }

    // Moody rainy night sky
    float skyT = smoothstep(streetY, 0.52, sp.y);
    col = mix(u_primary * 0.55, u_bg * 0.82, smoothstep(0.0, 0.85, skyT));
    // Distant warm city haze along horizon
    col += u_secondary * exp(-max(sp.y - streetY, 0.0) * 6.5) * 0.28;

    // Layered dark architectural city skyline with tiny warm lit windows
    for (int layer = 0; layer < 2; layer++) {
      float fl = float(layer);
      float bScale = mix(10.0, 17.0, u_complexity) * (1.0 - fl * 0.25);
      float bx = (sp.x + 1.2) * bScale + fl * 5.3;
      float bid = floor(bx);
      float bf = fract(bx);
      float bh = mix(0.08, 0.34, hash11(bid * 2.71 + u_seed * 0.13 + fl * 19.0)) * (1.0 - fl * 0.22);
      // Leave calm open breathing zone near center-left sky
      bh *= mix(0.65, 1.05, smoothstep(-0.55, 0.25, sp.x));
      float bTop = streetY + bh;
      float isBldg = step(sp.y, bTop);

      vec3 bCol = mix(u_bg * 0.72, u_primary * 0.24, 1.0 - fl * 0.55);

      // Crisp warm lit apartment / office windows grid inside building
      if (isBldg > 0.5) {
        vec2 winGrid = vec2(bf * 4.0, (sp.y - streetY) * 46.0);
        vec2 wid = floor(winGrid) + vec2(bid * 13.0, fl * 71.0);
        vec2 wf = fract(winGrid);
        float litProb = hash12(wid + u_seed * 0.17);
        float isWin = step(0.24, wf.x) * step(wf.x, 0.76) * step(0.28, wf.y) * step(wf.y, 0.72) *
                      step(0.12, bf) * step(bf, 0.88) * step(sp.y, bTop - 0.015);
        float winLit = step(mix(0.84, 0.68, u_complexity), litProb) * isWin;
        vec3 winCol = mix(u_accent, u_secondary, hash12(wid + 9.3));
        bCol += winCol * winLit * (0.65 - fl * 0.2);
      }

      col = mix(col, bCol, isBldg);
    }

    // Cozy blurred bokeh streetlamps & warm shop glow along the avenue
    int lights = int(mix(6.0, 12.0, u_complexity));
    for (int i = 0; i < 12; i++) {
      if (i >= lights) break;
      float fi = float(i);
      float lx = mix(-0.78, 0.78, hash11(fi * 4.13 + u_seed * 0.23));
      float ly = streetY + mix(0.025, 0.14, hash11(fi * 7.31 + u_seed * 0.37));
      float r = mix(0.012, 0.028, hash11(fi * 9.7 + u_seed * 0.11));
      float d = length(sp - vec2(lx, ly));
      vec3 lCol = hash11(fi * 5.9 + u_seed) > 0.42 ? u_accent : u_secondary;
      float bokeh = smoothstep(r * 1.4, r * 0.4, d) * 0.55 + exp(-d * 18.0) * 0.38;
      col += lCol * bokeh * (isRoad ? 0.82 : 0.75);
    }

    if (isRoad) {
      float depth = clamp((streetY - p.y) / 0.42, 0.0, 1.0);
      // Vertically smeared wet-asphalt reflection shimmer
      float wetGrain = fbm(vec2(p.x * 28.0 + seedOff.x, depth * 12.0), 3);
      col = mix(col * (0.72 + 0.35 * wetGrain), u_bg * 0.68, 0.38 + depth * 0.45);
      // Subtle horizon curb line
      col += u_secondary * exp(-(streetY - p.y) * 90.0) * 0.18;
    }

    // Subtle delicate diagonal rain streaks catching ambient light
    vec2 rainP = rot2(-0.14) * p;
    vec2 rg = vec2(rainP.x * 68.0, rainP.y * 9.0 + t * 18.0);
    vec2 rid = floor(rg);
    vec2 rf = fract(rg);
    float drop = step(0.86, hash12(rid + u_seed * 0.13)) *
                 smoothstep(0.18, 0.0, abs(rf.x - 0.5)) *
                 smoothstep(0.0, 0.35, rf.y) * smoothstep(1.0, 0.65, rf.y);
    col += mix(vec3(0.75, 0.85, 1.0), u_accent, 0.35) * drop * mix(0.05, 0.18, u_distortion);
  } else if (u_variant == 4) {
    // Serene Forest Lake: pine treeline silhouette + glass-still mirror lake + shore mist
    float lakeY = -0.06;
    bool isLake = p.y < lakeY;
    vec2 sp = p;

    if (isLake) {
      float d = lakeY - p.y;
      float ripple = (fbm(vec2(p.x * 18.0 + seedOff.x, d * 58.0 - t * 1.5), 3) - 0.5) * (0.008 + d * 0.045);
      sp = vec2(p.x + ripple, lakeY + d * 0.96);
    }

    // Serene twilight sky
    float skyT = smoothstep(lakeY, 0.52, sp.y);
    vec3 sky = mix(u_accent, u_secondary, smoothstep(0.0, 0.46, skyT));
    sky = mix(sky, u_primary, smoothstep(0.35, 0.95, skyT));
    sky = mix(sky, u_bg, smoothstep(0.7, 1.0, skyT) * 0.65);
    col = sky;

    float px = 2.0 / max(u_resolution.y, 1.0);
    // Distant soft hazy mountain silhouette behind forest
    float distMtn = lakeY + 0.08 + fbm(vec2(sp.x * 1.4 + seedOff.x, seedOff.y), 4) * 0.2;
    col = mix(col, mix(u_primary, u_secondary, 0.52), smoothstep(px, -px, sp.y - distMtn) * 0.82);

    // Midground misty pine treeline
    float treeScale = mix(22.0, 42.0, u_complexity);
    float farTrees = lakeY + 0.015 + pineCanopy(sp.x * treeScale + seedOff.x, u_seed * 0.31) * 0.13;
    col = mix(col, mix(u_bg, u_primary, 0.55), smoothstep(px, -px, sp.y - farTrees));

    // Closer framing dark pine silhouette along left & right edges (keeps center tranquil!)
    float edgeWeight = smoothstep(0.15, 0.68, abs(sp.x));
    float nearTrees = lakeY + pineCanopy(sp.x * (treeScale * 0.68) + seedOff.x + 12.7, u_seed * 0.73) * (0.09 + 0.18 * edgeWeight);
    col = mix(col, u_bg * 0.82 + u_primary * 0.12, smoothstep(px, -px, sp.y - nearTrees));

    // Delicate drifting lake shore mist
    float mist = fbm(vec2(sp.x * 2.2 + seedOff.x + t, (sp.y - lakeY) * 8.0), 4);
    col = mix(col, mix(u_secondary, u_accent, 0.62), exp(-abs(sp.y - lakeY) * 16.0) * (0.22 + 0.25 * mist));

    if (isLake) {
      float depth = clamp((lakeY - p.y) / 0.48, 0.0, 1.0);
      col = mix(col * 0.78, u_bg * 0.8 + u_primary * 0.16, 0.24 + depth * 0.44);
    }
  } else {
    // Starry Night Over Ridge: natural Milky Way band, crisp starfield, minimalist dark ridge
    float skyT = smoothstep(-0.35, 0.52, p.y);
    col = mix(u_primary * 0.48, u_bg * 0.82, smoothstep(0.0, 0.85, skyT));

    // Subtle diagonal Milky Way galactic core glow & dark dust rift
    vec2 mwP = rot2(mix(-0.55, 0.55, hash11(u_seed * 0.31))) * (p - vec2(0.05, 0.1));
    float band = exp(-mwP.x * mwP.x * mix(5.5, 11.0, 1.0 - u_distortion * 0.4));
    float mwCloud = fbm(mwP * vec2(2.6, 1.8) + seedOff, 5);
    float dustRift = fbm(mwP * vec2(4.2, 2.4) + seedOff + vec2(3.7, 8.1), 4);
    float milky = band * smoothstep(0.28, 0.82, mwCloud) * mix(1.0, 0.28, smoothstep(0.45, 0.78, dustRift));

    col += mix(u_primary, u_secondary, 0.58) * milky * 0.55;
    col += u_accent * pow(milky, 1.8) * 0.42;

    // Crisp multi-layer pinpoint night sky starfield
    float px = 1.0 / max(u_resolution.y, 1.0);
    for (int layer = 0; layer < 3; layer++) {
      float fl = float(layer);
      float sc = mix(40.0, 88.0, u_complexity) * (1.0 + fl * 0.75);
      vec2 gv = fract(p * sc) - 0.5;
      vec2 id = floor(p * sc) + vec2(fl * 59.3 + u_seed * 0.17);
      float prob = hash12(id + vec2(17.1, 31.7));
      float thresh = mix(0.95, 0.86, u_complexity) + fl * 0.025 - band * 0.04;
      if (prob > thresh) {
        vec2 sp = (hash22(id) - 0.5) * 0.7;
        float d = length(gv - sp);
        float br = smoothstep(thresh, 1.0, prob);
        float sz = mix(0.03, 0.075, br) / (1.0 + fl * 0.3);
        float star = exp(-d * d / max(sz * sz * 0.32, px * 0.002));
        vec3 sCol = mix(vec3(0.8, 0.88, 1.0), vec3(1.0, 0.92, 0.8), hash12(id + 4.2));
        col += sCol * star * (0.42 + 0.72 * br);
      }
    }

    // Minimalist dark silhouetted mountain ridge along bottom quarter (leaves huge quiet starry sky)
    float ridgeY = -0.3 + ridgedFbm(vec2(p.x * mix(1.4, 2.6, u_complexity) + seedOff.x, seedOff.y)) * mix(0.14, 0.24, u_distortion);
    float ridgeMask = smoothstep(px * 2.0, -px * 2.0, p.y - ridgeY);
    vec3 ridgeCol = u_bg * 0.65 + u_primary * 0.08 * exp(-max(ridgeY - p.y, 0.0) * 18.0);
    col = mix(col, ridgeCol, ridgeMask);
  }

  outColor = vec4(applyStudioFinish(col, uv), 1.0);
}
`;

// ============================================================================
// 13. FRESH ABSTRACT DESIGNS (5 Modern Editorial Abstract Variants)
// ============================================================================
export const ABSTRACT_FRAGMENT_SHADER = `#version 300 es
${COMMON_GLSL}

float sdRoundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  vec2 seedOff = vec2(
    hash11(u_seed * 0.23) * 30.0,
    hash11(u_seed * 0.47 + 2.7) * 30.0
  );
  float angle = (hash11(u_seed * 0.61) - 0.5) * 1.1;
  float t = u_time * 0.1;
  vec3 col = u_bg;

  if (u_variant == 0) {
    // Layered Silk Waves: smooth editorial satin ribbons with delicate specular crests
    vec2 rp = rot2(angle * 0.4) * p;
    col = mix(u_bg, u_primary * 0.38, smoothstep(-0.6, 0.6, rp.y));

    int bands = int(mix(5.0, 11.0, u_complexity));
    float px = 1.8 / max(u_resolution.y, 1.0);
    for (int i = 0; i < 11; i++) {
      if (i >= bands) break;
      float fi = float(i) / max(float(bands - 1), 1.0);
      float y0 = mix(0.38, -0.44, fi);
      float phase = hash11(u_seed + float(i) * 2.9) * TAU + t;
      float wave = sin(rp.x * mix(1.4, 2.6, fi) + phase) * mix(0.06, 0.16, u_distortion) +
                   (gnoise(vec2(rp.x * 1.5 + seedOff.x, fi * 2.5 + seedOff.y)) - 0.5) * 0.12;
      float d = rp.y - (y0 + wave);
      float body = smoothstep(px * 2.0, -px * 2.0, d);
      float shade = exp(-max(-d, 0.0) * 5.2);

      vec3 silkCol = mix(u_primary, u_secondary, fi);
      silkCol = mix(silkCol, u_accent, pow(fi, 1.8) * 0.58);
      vec3 fill = mix(u_bg * 0.9, silkCol * 0.72, 0.35 + 0.65 * shade);
      col = mix(col, fill, body * 0.88);
      // Satin sheen right along upper curve
      col += mix(silkCol, u_accent, 0.6) * exp(-abs(d) * 55.0) * 0.42;
    }
  } else if (u_variant == 1) {
    // Frosted Glass Shapes: crisp glassmorphism cards & lenses over calm ambient wash
    float bgN = fbm(p * 1.3 + seedOff + t * 0.5, 4);
    col = mix(u_bg, u_primary * 0.85, smoothstep(0.2, 0.85, bgN));
    col = mix(col, u_secondary * 0.72, exp(-dot(p - vec2(0.28, -0.1), p - vec2(0.28, -0.1)) * 2.0));
    col += u_accent * exp(-dot(p + vec2(0.22, -0.18), p + vec2(0.22, -0.18)) * 2.6) * 0.52;

    int cards = int(mix(3.0, 6.0, u_complexity));
    for (int i = 0; i < 6; i++) {
      if (i >= cards) break;
      float fi = float(i);
      vec2 pos = (hash22(vec2(fi * 4.7 + u_seed * 0.17, fi * 8.3)) - 0.5) * vec2(aspect * 0.76, 0.56);
      vec2 sz = vec2(mix(0.18, 0.36, hash11(fi * 5.1 + u_seed)), mix(0.14, 0.28, hash11(fi * 7.9 + u_seed)));
      float rot = (hash11(fi * 3.3 + u_seed * 0.29) - 0.5) * mix(0.25, 0.85, u_distortion);
      vec2 lp = rot2(rot) * (p - pos);
      float d = sdRoundedBox(lp, sz, 0.045);
      float fw = max(fwidth(d), 0.0015);

      // Soft ambient drop shadow behind frosted pane
      float shadow = exp(-max(d, 0.0) * 18.0) * 0.28;
      col *= (1.0 - shadow * (1.0 - smoothstep(-fw, fw, d) * 0.0));

      float mask = 1.0 - smoothstep(-fw, fw, d);
      float rim = 1.0 - smoothstep(0.0, fw * 2.4, abs(d));

      // Frosted diffused backdrop sampling + subtle glass reflection sheen
      float frostN = fbm((p + lp * 0.15) * 2.2 + seedOff, 3);
      float glassGrad = smoothstep(-sz.y, sz.y, lp.y - lp.x * 0.4);
      vec3 glassFill = mix(col * 0.72 + vec3(0.06), mix(u_secondary, u_accent, frostN) * 0.45 + vec3(0.12), 0.45);
      glassFill += vec3(0.12) * pow(glassGrad, 2.2);

      col = mix(col, glassFill, mask * 0.84);
      col += mix(vec3(0.82), u_accent, 0.4) * rim * (0.28 + 0.45 * glassGrad);
    }
  } else if (u_variant == 2) {
    // Matte Grain Mesh: tactile archival matte mesh gradient (zero banding)
    vec2 wp = p + (vec2(fbm(p * mix(1.0, 2.2, u_complexity) + seedOff + t, 4),
                        fbm(p * mix(1.0, 2.2, u_complexity) + seedOff + 6.3 - t, 4)) - 0.5) * mix(0.2, 0.75, u_distortion);
    vec2 c1 = rot2(angle) * vec2(-0.42, 0.22);
    vec2 c2 = rot2(angle + 2.1) * vec2(0.42, -0.18);
    vec2 c3 = rot2(angle + 4.2) * vec2(0.08, 0.3);

    float w1 = exp(-dot(wp - c1, wp - c1) * 2.0);
    float w2 = exp(-dot(wp - c2, wp - c2) * 1.9);
    float w3 = exp(-dot(wp - c3, wp - c3) * 2.6);

    col = u_bg;
    col = mix(col, u_primary, clamp(w1 * 1.05, 0.0, 1.0));
    col = mix(col, u_secondary, clamp(w2 * 0.95, 0.0, 1.0));
    col = mix(col, u_accent, clamp(w3 * 0.65, 0.0, 1.0));

    // Tactile matte paper micro-tooth
    float tooth = (vnoise(uv * vec2(220.0, 65.0) + seedOff) - 0.5) * 0.025;
    col += tooth;
  } else if (u_variant == 3) {
    // Fluid Ink & Marble: calligraphic domain-warped fluid ink with fine mineral veins
    vec2 q = rot2(angle * 0.5) * p * mix(1.1, 2.4, u_complexity) + seedOff;
    vec2 w1 = vec2(fbm(q + vec2(t * 0.5, 0.0), 5), fbm(q + vec2(4.7, 2.3) - vec2(0.0, t * 0.4), 5));
    vec2 w2 = vec2(
      fbm(q + w1 * mix(1.2, 3.0, u_distortion) + vec2(1.9, 8.4), 5),
      fbm(q + w1 * mix(1.2, 3.0, u_distortion) + vec2(7.1, 3.2), 5)
    );
    float flow = fbm(q + w2 * 1.9, 5);

    // Crisp marble/gold mineral vein ridges
    float veinCoord = sin((q.x * 1.8 + q.y * 1.2 + flow * 6.5) * PI);
    float vein = pow(max(1.0 - abs(veinCoord), 0.0), mix(10.0, 22.0, u_complexity));
    float fineVein = pow(max(1.0 - abs(sin((w2.x - w2.y) * 9.0)), 0.0), 18.0);

    col = mix(u_bg, u_primary, smoothstep(0.18, 0.72, flow));
    col = mix(col, u_secondary, smoothstep(0.42, 0.88, w2.x) * 0.72);
    col += u_accent * (vein * 0.75 + fineVein * 0.42);
  } else {
    // OLED Geometric Ribbons: true #000000 OLED black with crisp folded architectural ribbons
    col = vec3(0.0);
    vec2 rp = rot2(angle * 0.45 - 0.25) * p;
    int ribbons = int(mix(3.0, 6.0, u_complexity));

    for (int i = 0; i < 6; i++) {
      if (i >= ribbons) break;
      float fi = float(i) / max(float(ribbons - 1), 1.0);
      float offset = mix(-0.24, 0.34, fi);
      float fold = abs(rp.x - mix(-0.15, 0.25, fi)) * mix(0.25, 0.62, u_distortion);
      float y = rp.y - (offset - fold + 0.08 * sin(rp.x * 2.2 + fi * 2.0 + t));
      float halfW = mix(0.022, 0.045, 1.0 - fi * 0.35);

      float d = abs(y) - halfW;
      float fw = max(fwidth(d), 0.0015);
      float body = 1.0 - smoothstep(-fw, fw, d);
      float edge = 1.0 - smoothstep(0.0, fw * 2.2, abs(d));

      float grad = smoothstep(-halfW, halfW, y);
      vec3 ribCol = mix(u_primary * 0.45, mix(u_secondary, u_accent, fi), grad * 0.75);
      // Clean dark mask along upper-left icon area
      float iconFade = smoothstep(-0.75, 0.15, p.x - p.y * 0.55);

      col = mix(col, ribCol * (0.35 + 0.65 * iconFade), body * 0.92);
      col += mix(u_secondary, u_accent, fi) * edge * (0.45 + 0.55 * iconFade);
    }

    // Preserve true #000000 OLED blacks with anti-banding dither only on lit pixels
    float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
    float g = (hash12(gl_FragCoord.xy + fract(u_seed * 0.019) * 87.0) - 0.5) * u_grain * 0.05 * smoothstep(0.006, 0.12, lum);
    col = filmicToneMap(max(col + g, vec3(0.0)));
    col *= smoothstep(0.002, 0.012, max(col.r, max(col.g, col.b)));
    outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    return;
  }

  outColor = vec4(applyStudioFinish(col, uv), 1.0);
}
`;

// ============================================================================
// 14. FUN & PLAYFUL THEMES (Synthwave, 3D Clay Diorama + Backdrops for Pixel/Cozy/Pop)
// ============================================================================
export const FUN_BG_FRAGMENT_SHADER = `#version 300 es
${COMMON_GLSL}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

float sdTorusClay(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xz) - t.x, p.y);
  return length(q) - t.y;
}

// Playful 3D Pastel Clay World SDF
vec2 mapClayWorld(vec3 p) {
  // Rolling tactile clay hills
  float hill = p.y + 0.62 - 0.16 * sin(p.x * 1.45 + u_seed * 0.1) * cos(p.z * 0.9);
  vec2 res = vec2(hill, 0.0);

  float bounce = sin(u_time * 1.1) * 0.04;

  // Playful pastel clay arch in midground
  vec3 qa = p - vec3(0.38, -0.45, -0.55);
  qa.xz = rot2(-0.35 + (hash11(u_seed * 0.21) - 0.5) * 0.4) * qa.xz;
  float dArch = sdTorusClay(qa.xzy, vec2(0.56, 0.14));
  if (dArch < res.x) res = vec2(dArch, 1.0);

  // Glossy floating clay sphere
  float dSphere = length(p - vec3(-0.38, -0.05 + bounce, -0.15)) - mix(0.28, 0.36, u_complexity * 0.6);
  if (dSphere < res.x) res = vec2(dSphere, 2.0);

  // Playful tilted clay pill / capsule
  vec3 qc = p - vec3(0.18, -0.22 - bounce * 0.6, 0.32);
  qc.xy = rot2(0.55) * qc.xy;
  float dPill = sdCapsule(qc, vec3(-0.18, 0.0, 0.0), vec3(0.18, 0.0, 0.0), 0.12);
  if (dPill < res.x) res = vec2(dPill, 3.0);

  // Fluffy rounded clay cloud floating in upper-right
  vec3 qcl = p - vec3(0.55, 0.56 + bounce * 0.5, -0.7);
  float c1 = length(qcl) - 0.22;
  float c2 = length(qcl - vec3(-0.18, -0.04, 0.02)) - 0.16;
  float c3 = length(qcl - vec3(0.19, -0.05, 0.02)) - 0.15;
  float dCloud = smin(smin(c1, c2, 0.08), c3, 0.08);
  if (dCloud < res.x) res = vec2(dCloud, 4.0);

  return res;
}

vec3 calcClayNormal(vec3 p) {
  const float h = 0.002;
  const vec2 k = vec2(1.0, -1.0);
  return normalize(
    k.xyy * mapClayWorld(p + k.xyy * h).x +
    k.yyx * mapClayWorld(p + k.yyx * h).x +
    k.yxy * mapClayWorld(p + k.yxy * h).x +
    k.xxx * mapClayWorld(p + k.xxx * h).x
  );
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  float t = u_time * 0.2;
  vec3 col = u_bg;

  if (u_variant == 1) {
    // Synthwave Sunset: iconic 80s striped sun, low-poly mountains & neon perspective grid
    float horizon = -0.05;
    float skyH = p.y - horizon;

    // Rich twilight synthwave sky gradient + crisp stars
    vec3 sky = mix(u_secondary * 0.78, u_primary * 0.72, smoothstep(0.0, 0.35, skyH));
    sky = mix(sky, u_bg, smoothstep(0.25, 0.58, skyH));

    // Crisp twilight stars in upper sky
    vec2 sg = fract(p * 52.0) - 0.5;
    vec2 sid = floor(p * 52.0) + u_seed * 0.13;
    if (hash12(sid) > 0.945 && skyH > 0.12) {
      float sd = length(sg - (hash22(sid) - 0.5) * 0.65);
      sky += vec3(0.95, 0.96, 1.0) * exp(-sd * sd * 340.0) * smoothstep(0.12, 0.35, skyH);
    }

    // Iconic striped retro synthwave sun
    vec2 sunPos = vec2(0.0, horizon + 0.17);
    float sunR = mix(0.17, 0.24, u_complexity);
    float dSun = length(p - sunPos);
    float sunMask = 1.0 - smoothstep(sunR - 0.003, sunR + 0.003, dSun);
    float stripePhase = (sunPos.y - p.y) / sunR;
    float stripes = stripePhase > 0.05
      ? smoothstep(-0.08, 0.08, sin(stripePhase * 34.0) - stripePhase * 0.55)
      : 1.0;
    vec3 sunGrad = mix(u_secondary, u_accent, smoothstep(sunPos.y - sunR, sunPos.y + sunR, p.y));
    sky += mix(u_secondary, u_accent, 0.45) * exp(-dSun * 4.2) * 0.55;
    sky = mix(sky, sunGrad * 1.15, sunMask * stripes);

    // Jagged retro mountain silhouette flanking the sun
    float valley = smoothstep(0.08, 0.45, abs(p.x));
    float mtn = (abs(fract(p.x * 3.8 + hash11(u_seed) * 5.0) - 0.5) * 0.22 +
                 fbm(vec2(p.x * 4.5 + u_seed * 0.1, 2.1), 3) * 0.14) * (0.35 + 0.85 * valley) * mix(0.65, 1.25, u_distortion);
    float isMtn = smoothstep(0.003, -0.003, skyH - mtn) * step(0.0, skyH);
    vec3 mtnCol = mix(u_bg * 0.7, u_primary * 0.5, smoothstep(0.0, mtn + 0.02, skyH));
    // Glowing rim edge on retro mountains
    float mtnRim = exp(-abs(skyH - mtn) * 95.0) * step(0.0, skyH);
    sky = mix(sky, mtnCol, isMtn);
    sky += u_secondary * mtnRim * 0.65;

    if (skyH < 0.0) {
      float depth = 0.26 / max(-skyH, 0.005);
      vec2 grid = vec2(p.x * depth, depth - t * 2.2) * mix(1.5, 3.2, u_complexity);
      vec2 fw = max(fwidth(grid), vec2(0.001));
      vec2 dist = abs(fract(grid - 0.5) - 0.5) / fw;
      float line = 1.0 - min(min(dist.x, dist.y), 1.0);
      float fog = exp(-depth * 0.14);

      vec3 ground = mix(u_bg * 0.85, u_primary * 0.35, fog * 0.7);
      ground += mix(u_accent, u_secondary, smoothstep(0.0, 0.6, abs(p.x))) * line * fog * 0.92;
      ground += sunGrad * exp(-abs(p.x) * 4.2) * exp(-depth * 0.12) * 0.26;
      col = mix(sky, ground, smoothstep(0.0, -0.02, skyH));
    } else {
      col = sky;
    }
    col += u_accent * exp(-abs(skyH) * 85.0) * 0.52;
  } else if (u_variant == 2) {
    // Playful 3D Clay World: whimsical tactile pastel clay diorama (raymarched SDF)
    float bgT = smoothstep(-0.5, 0.55, p.y);
    vec3 sky = mix(mix(u_secondary, u_accent, 0.55), mix(u_bg, u_primary, 0.68), bgT);

    vec3 ro = vec3(0.0, 0.22, 2.85);
    vec3 rd = normalize(vec3(p, -1.85));

    float distT = 0.0;
    float matId = -1.0;
    for (int i = 0; i < 48; i++) {
      vec2 h = mapClayWorld(ro + rd * distT);
      if (h.x < 0.002) {
        matId = h.y;
        break;
      }
      distT += h.x;
      if (distT > 8.5) break;
    }

    col = sky;
    if (matId >= 0.0) {
      vec3 pos = ro + rd * distT;
      vec3 n = calcClayNormal(pos);
      vec3 lightDir = normalize(vec3(-0.55, 0.85, 0.62));
      float diff = max(dot(n, lightDir), 0.0);
      float wrapDiff = clamp((dot(n, lightDir) + 0.5) / 1.5, 0.0, 1.0);
      float fresnel = pow(1.0 - max(dot(n, -rd), 0.0), 3.0);
      vec3 halfV = normalize(lightDir - rd);
      float claySpec = pow(max(dot(n, halfV), 0.0), 18.0) * 0.25;

      vec3 albedo = u_primary;
      if (matId < 0.5) albedo = mix(u_bg, u_primary, 0.72);
      else if (matId < 1.5) albedo = mix(u_secondary, u_accent, 0.35);
      else if (matId < 2.5) albedo = u_accent;
      else if (matId < 3.5) albedo = u_secondary;
      else albedo = mix(vec3(0.95, 0.94, 0.97), u_accent, 0.2);

      // Soft matte clay shading with warm subsurface-like wrap lighting
      vec3 lit = albedo * (0.42 + wrapDiff * 0.62 + diff * 0.22);
      lit += vec3(1.0, 0.98, 0.96) * (claySpec + fresnel * 0.18);
      float fog = smoothstep(3.4, 7.6, distT);
      col = mix(lit, sky, matId < 0.5 ? fog : fog * 0.4);
    }
  } else if (u_variant == 3) {
    // Isometric Cozy Room backdrop: deep peaceful twilight studio with warm ambient glow
    vec2 glowCenter = vec2(0.24, -0.05);
    float warmGlow = exp(-dot(p - glowCenter, p - glowCenter) * 2.2);
    col = mix(u_bg, u_primary * 0.55, smoothstep(-0.55, 0.55, -p.y + p.x * 0.3));
    col += mix(u_secondary, u_accent, 0.55) * warmGlow * 0.32;
  } else if (u_variant == 4) {
    // Pop-Art Sticker Pattern backdrop: bold clean studio tint with subtle halftone dots
    float grad = smoothstep(-0.6, 0.65, p.x * 0.5 + p.y * 0.5);
    col = mix(u_bg, mix(u_bg, u_primary, 0.55), grad);
    vec2 dotGrid = fract(p * mix(20.0, 34.0, u_complexity)) - 0.5;
    float dotMask = 1.0 - smoothstep(0.08, 0.14, length(dotGrid));
    col += mix(u_secondary, u_accent, 0.5) * dotMask * 0.08;
  } else {
    // Variant 0 (Retro Pixel Landscape) uses a clean base overlaid by the crisp pixel-art canvas pass
    col = u_bg;
  }

  outColor = vec4(applyStudioFinish(col, uv), 1.0);
}
`;
