import type { GlassFine, GlassStyleId } from '../core/types';
import { triplet } from './color';
import type { Tokens } from './tokens';

export type GlassStyle = {
  id: GlassStyleId;
  blur: number;
  opacity: number;
  saturation: number;
  border: number;
  noise: number;
  radius: number;
  tint: 'mode' | 'white' | 'primary' | 'black';
};

export const GLASS_STYLES: GlassStyle[] = [
  { id: 'default', blur: 20, opacity: 0.22, saturation: 1.3, border: 0.14, noise: 0.02, radius: 28, tint: 'mode' },
  { id: 'clear', blur: 8, opacity: 0.08, saturation: 1.1, border: 0.22, noise: 0, radius: 28, tint: 'mode' },
  { id: 'frosted', blur: 30, opacity: 0.32, saturation: 1.2, border: 0.18, noise: 0.03, radius: 28, tint: 'white' },
  { id: 'tinted', blur: 22, opacity: 0.32, saturation: 1.4, border: 0.18, noise: 0.02, radius: 28, tint: 'primary' },
  { id: 'smoky', blur: 24, opacity: 0.5, saturation: 1.0, border: 0.1, noise: 0.02, radius: 28, tint: 'black' },
];

export type ResolvedGlass = GlassStyle & { tintTriplet: string };

export function resolveGlass(
  id: GlassStyleId,
  fine: GlassFine | null,
  glassButtons: boolean,
  tokens: Tokens,
): ResolvedGlass {
  const base = GLASS_STYLES.find((s) => s.id === id) ?? GLASS_STYLES[0];
  const style: GlassStyle = { ...base, ...(fine ?? {}) };
  const tint =
    style.tint === 'white'
      ? '255 255 255'
      : style.tint === 'primary'
        ? triplet(tokens.primary)
        : style.tint === 'black'
          ? '8 10 14'
          : tokens.glassTint;
  if (!glassButtons) {
    return { ...style, blur: 0, opacity: 0.94, tintTriplet: tint };
  }
  return { ...style, tintTriplet: tint };
}
