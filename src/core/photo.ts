import type { Palette } from './types';
import { extractPalette } from '../theme/color';

async function draw(file: File, maxSide: number): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
}

/** Downscale to 1440 px on the long side and read a palette from a 64 px copy. */
export async function backgroundFromFile(file: File): Promise<{ dataUrl: string; palette: Palette }> {
  const big = await draw(file, 1440);
  const dataUrl = big.toDataURL('image/jpeg', 0.85);
  const small = await draw(file, 64);
  const ctx = small.getContext('2d');
  if (!ctx) return { dataUrl, palette: { primary: '#5B7285', secondary: '#E6A9B8', accent: '#E9C46A' } };
  const data = ctx.getImageData(0, 0, small.width, small.height).data;
  return { dataUrl, palette: extractPalette(data) };
}
