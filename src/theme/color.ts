import type { Palette } from '../core/types';

export type RGB = { r: number; g: number; b: number };

export function hexToRgb(hex: string): RGB {
  const h = hex.replace('#', '').trim();
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function rgbToHex({ r, g, b }: RGB): string {
  const to = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`.toUpperCase();
}

/** 'r g b' for rgb(var(--x) / alpha). */
export function triplet(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  return `${r} ${g} ${b}`;
}

export function luminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrastOn(hex: string): string {
  return luminance(hex) > 0.5 ? '#0B1220' : '#FFFFFF';
}

export function mix(a: string, b: string, t: number): string {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  return rgbToHex({ r: x.r + (y.r - x.r) * t, g: x.g + (y.g - x.g) * t, b: x.b + (y.b - x.b) * t });
}

export const lighten = (hex: string, t: number): string => mix(hex, '#FFFFFF', t);
export const darken = (hex: string, t: number): string => mix(hex, '#000000', t);

export function rgbToHsl({ r, g, b }: RGB): { h: number; s: number; l: number } {
  const rr = r / 255;
  const gg = g / 255;
  const bb = b / 255;
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (max === rr) h = ((gg - bb) / d) % 6;
  else if (max === gg) h = (bb - rr) / d + 2;
  else h = (rr - gg) / d + 4;
  return { h: (h * 60 + 360) % 360, s, l };
}

export function hslToHex(h: number, s: number, l: number): string {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = ((h % 360) + 360) % 360 / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  const [r1, g1, b1] =
    hp < 1 ? [c, x, 0] : hp < 2 ? [x, c, 0] : hp < 3 ? [0, c, x] : hp < 4 ? [0, x, c] : hp < 5 ? [x, 0, c] : [c, 0, x];
  const m = l - c / 2;
  return rgbToHex({ r: (r1 + m) * 255, g: (g1 + m) * 255, b: (b1 + m) * 255 });
}

/**
 * A palette from a photo: the most saturated dominant colour (weighted hue histogram),
 * with a lighter and a darker shade. Runs on a downscaled image, fully offline.
 */
export function extractPalette(data: Uint8ClampedArray): Palette {
  const bins = new Array(12).fill(0);
  const acc = Array.from({ length: 12 }, () => ({ r: 0, g: 0, b: 0 }));
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const { h, s, l } = rgbToHsl({ r: data[i], g: data[i + 1], b: data[i + 2] });
    if (l < 0.08 || l > 0.95) continue;
    const weight = s * s * (1 - Math.abs(l - 0.5));
    if (weight <= 0) continue;
    const bin = Math.min(11, Math.floor(h / 30));
    bins[bin] += weight;
    acc[bin].r += data[i] * weight;
    acc[bin].g += data[i + 1] * weight;
    acc[bin].b += data[i + 2] * weight;
  }
  let best = 0;
  for (let i = 1; i < 12; i += 1) if (bins[i] > bins[best]) best = i;
  if (bins[best] === 0) return { primary: '#5B7285', secondary: '#E6A9B8', accent: '#E9C46A' };
  const w = bins[best];
  const primary = rgbToHex({ r: acc[best].r / w, g: acc[best].g / w, b: acc[best].b / w });
  const hsl = rgbToHsl(hexToRgb(primary));
  return {
    primary,
    secondary: hslToHex(hsl.h, Math.min(1, hsl.s * 0.7), Math.min(0.86, hsl.l + 0.32)),
    accent: hslToHex(hsl.h + 24, Math.min(1, hsl.s * 1.15), Math.max(0.34, Math.min(0.6, hsl.l))),
  };
}
