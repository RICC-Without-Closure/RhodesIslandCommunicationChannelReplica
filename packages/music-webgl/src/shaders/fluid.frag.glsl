#version 100
precision highp float;

varying vec2 vUv;
uniform float u_time;
uniform float u_scale;
uniform float u_yStretch;
uniform float u_octaves;
uniform float u_warp;
uniform float u_hueBase;
uniform float u_contentScale;
uniform float u_maskRadius;
uniform float u_maskSoftness;
uniform float u_edgePos;
uniform float u_edgeWidth;
uniform float u_glowIntensity;
uniform float u_speed;
uniform float u_windSpeed;
uniform float u_useBgWhiteOverride;
uniform float u_useShadowGrayOverride;
uniform float u_useAccentGlowOverride;
uniform vec3 u_bgWhite;
uniform vec3 u_shadowGray;
uniform vec3 u_accentGlow;

float permutedIndex(float index) {
  float polynomial = index * (34.0 * index + 1.0);
  return polynomial - 289.0 * floor(polynomial / 289.0);
}

float cornerSignal(vec2 cell, vec2 offset) {
  float index = permutedIndex(permutedIndex(cell.y) + cell.x);
  float direction = 2.0 * fract(index / 41.0) - 1.0;
  vec2 gradient = vec2(direction - floor(direction + 0.5), abs(direction) - 0.5);
  float normalization = 1.79284291400159 - 0.85373472095314 * dot(gradient, gradient);
  float support = max(0.0, 0.5 - dot(offset, offset));
  support *= support;
  return support * support * normalization * dot(gradient, offset);
}

// Skew into a triangular lattice, then sum its three gradient contributions.
float simplexField(vec2 point) {
  const float ROOT_THREE = 1.7320508075688772;
  const float SKEW = (ROOT_THREE - 1.0) * 0.5;
  const float UNSKEW = (3.0 - ROOT_THREE) / 6.0;
  vec2 cell = floor(point + (point.x + point.y) * SKEW);
  vec2 local = point - cell + (cell.x + cell.y) * UNSKEW;
  vec2 middle = local.x > local.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  cell -= 289.0 * floor(cell / 289.0);
  float first = cornerSignal(cell, local);
  float second = cornerSignal(cell + middle, local - middle + UNSKEW);
  float third = cornerSignal(cell + 1.0, local - 1.0 + 2.0 * UNSKEW);
  return 130.0 * (first + second + third);
}

float layeredField(vec2 point) {
  float sum = 0.0;
  float divisor = 0.0;
  for (int layer = 0; layer < 6; layer++) {
    if (float(layer) >= u_octaves) break;
    float frequency = exp2(float(layer));
    float weight = 1.0 / frequency;
    // Each octave advances in the unscaled domain before doubling frequency.
    vec2 samplePoint = point + vec2(float(layer) * u_time * u_speed * 5.0, 0.0);
    sum += weight * simplexField(samplePoint * frequency);
    divisor += weight;
  }
  return sum / max(divisor, 0.001);
}

vec3 paletteColor(float saturation, float lightness) {
  float sector = mod(u_hueBase, 360.0) / 60.0;
  float chroma = saturation * (1.0 - abs(2.0 * lightness - 1.0));
  float secondary = chroma * (1.0 - abs(mod(sector, 2.0) - 1.0));
  vec3 color;
  if (sector < 1.0) color = vec3(chroma, secondary, 0.0);
  else if (sector < 2.0) color = vec3(secondary, chroma, 0.0);
  else if (sector < 3.0) color = vec3(0.0, chroma, secondary);
  else if (sector < 4.0) color = vec3(0.0, secondary, chroma);
  else if (sector < 5.0) color = vec3(secondary, 0.0, chroma);
  else color = vec3(chroma, 0.0, secondary);
  return color + lightness - 0.5 * chroma;
}

void main() {
  vec2 centered = vUv - 0.5;
  vec3 outside = paletteColor(0.45, 0.94);
  float radius = max(0.0, u_maskRadius);
  float feather = max(u_maskSoftness, 0.0001);
  float coverage = 1.0 - smoothstep(radius - feather, radius + feather, length(centered));
  if (coverage <= 0.0) {
    gl_FragColor = vec4(outside, 1.0);
    return;
  }
  vec2 sampleUv = centered / max(0.01, u_contentScale) + 0.5;
  vec2 point = sampleUv * vec2(u_scale, u_yStretch);
  point += u_time * vec2(u_windSpeed * u_scale, -u_speed);
  float displacement = layeredField(point) * u_warp;
  float density = 0.5 + 0.5 * layeredField(point + displacement * vec2(1.0, 0.6));
  float highlight = 1.0 - smoothstep(0.0, max(0.0001, u_edgeWidth), abs(density - u_edgePos));
  vec3 paper = mix(paletteColor(0.16, 0.98), u_bgWhite, u_useBgWhiteOverride);
  vec3 shade = mix(paletteColor(0.16, 0.86), u_shadowGray, u_useShadowGrayOverride);
  vec3 accent = mix(paletteColor(0.78, 0.64), u_accentGlow, u_useAccentGlowOverride);
  vec3 surface = mix(shade, paper, smoothstep(0.3, 0.7, density));
  surface = mix(surface, accent, highlight * u_glowIntensity);
  gl_FragColor = vec4(mix(outside, surface, coverage), 1.0);
}
