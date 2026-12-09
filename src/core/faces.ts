import type { Face, SubjectGender } from './types';

export const CONFIDENCE_MIN = 0.85;
export const ADULT_AGE = 18;

/** Largest face, weighted toward the centre of the photo. Returns -1 for no faces. */
export function pickMainFace(faces: Face[], width: number, height: number): number {
  if (faces.length === 0) return -1;
  let best = 0;
  let bestScore = -1;
  for (let i = 0; i < faces.length; i += 1) {
    const f = faces[i];
    const area = Math.max(1, f.box.w) * Math.max(1, f.box.h);
    const cx = (f.box.x + f.box.w / 2) / Math.max(1, width);
    const cy = (f.box.y + f.box.h / 2) / Math.max(1, height);
    const dist = Math.min(1, Math.hypot(cx - 0.5, cy - 0.5) / 0.7071);
    const score = area * (1 - 0.45 * dist);
    if (score > bestScore) {
      bestScore = score;
      best = i;
    }
  }
  return best;
}

export type GenderDecision = { gender: SubjectGender; confidence: number; sure: boolean };

/** The user's choice wins; otherwise a detection at or above the threshold; otherwise unknown. */
export function decideGender(face: Face | undefined, override: 'auto' | 'man' | 'woman'): GenderDecision {
  if (override !== 'auto') return { gender: override, confidence: 1, sure: true };
  if (!face) return { gender: 'unknown', confidence: 0, sure: false };
  const sure = face.confidence >= CONFIDENCE_MIN;
  return { gender: sure ? face.gender : 'unknown', confidence: face.confidence, sure };
}

/** The 18+ tick is always required, and an under-18 estimate cannot be unlocked by ticking. */
export function adultAllowed(face: Face | undefined, confirmed: boolean): boolean {
  if (!confirmed) return false;
  if (face && face.age < ADULT_AGE) return false;
  return true;
}
