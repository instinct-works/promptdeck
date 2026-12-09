export const spring = {
  ui: { type: 'spring', stiffness: 380, damping: 34 },
  snappy: { type: 'spring', stiffness: 520, damping: 32 },
  soft: { type: 'spring', stiffness: 220, damping: 26 },
} as const;

export const dur = { micro: 0.14, base: 0.28, slow: 0.45 };
export const ease = [0.2, 0, 0, 1] as const;

export function reducedDuration(ms: number): number {
  return Math.min(120, ms);
}
