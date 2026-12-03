const BASE = "#62DBD2";
const BASE_HUE = 175.53719008264463;
const BASE_SAT = 62.6943005181347;
const BASE_LIGHT = 62.15686274509804;

function channel(value: number): string {
  return Math.round(value * 255)
    .toString(16)
    .padStart(2, "0");
}

function hue2rgb(p: number, q: number, t: number): number {
  let shifted = t;
  if (shifted < 0) shifted += 1;
  if (shifted > 1) shifted -= 1;
  if (shifted < 1 / 6) return p + (q - p) * 6 * shifted;
  if (shifted < 1 / 2) return q;
  if (shifted < 2 / 3) return p + (q - p) * (2 / 3 - shifted) * 6;
  return p;
}

export function hslToHex(h: number, s: number, l: number): string {
  const saturation = s / 100;
  const lightness = l / 100;
  if (saturation === 0) {
    const gray = channel(lightness);
    return `#${gray}${gray}${gray}`.toUpperCase();
  }
  const q =
    lightness < 0.5
      ? lightness * (1 + saturation)
      : lightness + saturation - lightness * saturation;
  const p = 2 * lightness - q;
  const hue = (((h % 360) + 360) % 360) / 360;
  return `#${channel(hue2rgb(p, q, hue + 1 / 3))}${channel(
    hue2rgb(p, q, hue),
  )}${channel(hue2rgb(p, q, hue - 1 / 3))}`.toUpperCase();
}

// Replicates the official rule: a hue of 170 (the default) or a missing value
// keeps the base cyan; any other hue rotates the base color in HSL space.
export function progressFill(hue: number | undefined): string {
  if (!Number.isFinite(hue) || hue === 170) return BASE;
  const normalized = ((hue! % 360) + 360) % 360;
  return hslToHex(BASE_HUE + normalized - 170, BASE_SAT, BASE_LIGHT);
}

export function musicMaskColor(hue: number | undefined): string {
  const value = Number.isFinite(hue) ? hue! : 0;
  return `hsl(${value}, 45%, 94%)`;
}
