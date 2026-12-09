import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Mode, Palette, Settings } from '../core/types';
import { buildTokens, cssVars, type Tokens } from './tokens';
import { resolveGlass, type ResolvedGlass } from './glass';
import { paletteFor } from './backgrounds';

export type MotionLevel = 'full' | 'reduced' | 'off';

export type ThemeValue = {
  tokens: Tokens;
  glass: ResolvedGlass;
  palette: Palette;
  mode: Mode;
  motion: MotionLevel;
};

const ThemeContext = createContext<ThemeValue | null>(null);

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme outside ThemeProvider');
  return value;
}

export function useMedia(query: string, fallback: boolean): boolean {
  const [matches, setMatches] = useState(() => (typeof window === 'undefined' || !window.matchMedia ? fallback : window.matchMedia(query).matches));
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const list = window.matchMedia(query);
    const onChange = () => setMatches(list.matches);
    onChange();
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

export function ThemeProvider({ settings, children }: { settings: Settings; children: ReactNode }) {
  const systemDark = useMedia('(prefers-color-scheme: dark)', true);
  const systemReduced = useMedia('(prefers-reduced-motion: reduce)', false);
  const mode: Mode = settings.mode === 'auto' ? (systemDark ? 'dark' : 'light') : settings.mode;
  const motion: MotionLevel = settings.motion === 'auto' ? (systemReduced ? 'reduced' : 'full') : settings.motion;
  const palette = useMemo(() => paletteFor(settings.backgroundId, settings.customPalette), [settings.backgroundId, settings.customPalette]);
  const tokens = useMemo(() => buildTokens(mode, palette), [mode, palette]);
  const glass = useMemo(
    () => resolveGlass(settings.glassStyleId, settings.glassFine, settings.glassButtons, tokens),
    [settings.glassStyleId, settings.glassFine, settings.glassButtons, tokens],
  );

  useEffect(() => {
    const root = document.documentElement;
    const vars = cssVars(tokens, glass);
    for (const [key, value] of Object.entries(vars)) root.style.setProperty(key, value);
    root.dataset.mode = mode;
    root.style.colorScheme = mode;
  }, [tokens, glass, mode]);

  const value = useMemo<ThemeValue>(() => ({ tokens, glass, palette, mode, motion }), [tokens, glass, palette, mode, motion]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
