import type { Palette } from '../core/types';

export type Background = {
  id: string;
  kind: 'canvas' | 'svg' | 'image';
  file?: string;
  palette: Palette;
};

/** Add one line per artwork you drop into src/assets/backgrounds/ (1080x2340 WebP). */
export const backgrounds: Background[] = [
  { id: 'starry-swirl', kind: 'canvas', palette: { primary: '#3E73B1', secondary: '#F4D35E', accent: '#E9962B' } },
  { id: 'starry-still', kind: 'svg', palette: { primary: '#3E73B1', secondary: '#F4D35E', accent: '#E9962B' } },
  { id: 'boreas-wind', kind: 'svg', palette: { primary: '#5B7285', secondary: '#E6A9B8', accent: '#E9C46A' } },
  { id: 'le-reve-shapes', kind: 'svg', palette: { primary: '#7B4B94', secondary: '#F2C230', accent: '#C8372D' } },
];

export const CUSTOM_BACKGROUND_ID = 'custom';

export const FALLBACK_PALETTE: Palette = { primary: '#3E73B1', secondary: '#F4D35E', accent: '#E9962B' };

export function paletteFor(id: string, customPalette: Palette | null): Palette {
  if (id === CUSTOM_BACKGROUND_ID) return customPalette ?? FALLBACK_PALETTE;
  return backgrounds.find((b) => b.id === id)?.palette ?? FALLBACK_PALETTE;
}
