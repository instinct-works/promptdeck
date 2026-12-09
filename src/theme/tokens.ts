import type { Mode, Palette } from '../core/types';
import { contrastOn } from './color';
import type { ResolvedGlass } from './glass';
import noiseUrl from '../assets/noise.png';

export type Tokens = {
  mode: Mode;
  primary: string;
  onPrimary: string;
  secondary: string;
  accent: string;
  text: string;
  muted: string;
  outline: string;
  glassTint: string;
  glassEdge: string;
};

export function buildTokens(mode: Mode, palette: Palette): Tokens {
  const base = {
    mode,
    primary: palette.primary,
    onPrimary: contrastOn(palette.primary),
    secondary: palette.secondary,
    accent: palette.accent,
  };
  if (mode === 'dark') {
    return {
      ...base,
      text: '#FFFFFF',
      muted: 'rgba(255,255,255,0.72)',
      outline: 'rgba(255,255,255,0.22)',
      glassTint: '12 24 56',
      glassEdge: '255 255 255',
    };
  }
  return {
    ...base,
    text: '#14202B',
    muted: 'rgba(20,32,43,0.68)',
    outline: 'rgba(20,32,43,0.18)',
    glassTint: '255 255 255',
    glassEdge: '20 32 43',
  };
}

export function cssVars(tokens: Tokens, glass: ResolvedGlass): Record<string, string> {
  return {
    '--primary': tokens.primary,
    '--on-primary': tokens.onPrimary,
    '--secondary': tokens.secondary,
    '--accent': tokens.accent,
    '--text': tokens.text,
    '--muted': tokens.muted,
    '--outline': tokens.outline,
    '--glass-tint': glass.tint,
    '--glass-edge': tokens.glassEdge,
    '--glass-blur': `${glass.blur}px`,
    '--glass-opacity': String(glass.opacity),
    '--glass-sat': String(glass.saturation),
    '--glass-border': String(glass.border),
    '--glass-radius': `${glass.radius}px`,
    '--glass-noise': `url(${noiseUrl})`,
    '--glass-grain': String(glass.noise),
  };
}
