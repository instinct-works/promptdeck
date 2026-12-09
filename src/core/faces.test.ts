import { describe, expect, it } from 'vitest';
import { adultAllowed, decideGender, pickMainFace, CONFIDENCE_MIN } from './faces';
import type { Face } from './types';

const face = (x: number, y: number, w: number, h: number, extra: Partial<Face> = {}): Face => ({
  box: { x, y, w, h },
  gender: 'woman',
  confidence: 0.94,
  age: 27,
  ...extra,
});

describe('main face', () => {
  it('returns -1 when there is no face', () => {
    expect(pickMainFace([], 768, 768)).toBe(-1);
  });

  it('picks the largest face', () => {
    const faces = [face(10, 10, 60, 60), face(300, 300, 220, 220), face(500, 60, 80, 80)];
    expect(pickMainFace(faces, 768, 768)).toBe(1);
  });

  it('prefers a centred face over a slightly larger off-centre one', () => {
    const faces = [face(2, 2, 190, 190), face(290, 290, 170, 170)];
    expect(pickMainFace(faces, 768, 768)).toBe(1);
  });
});

describe('gender decision', () => {
  it('trusts a detection at or above the threshold', () => {
    const d = decideGender(face(0, 0, 10, 10, { gender: 'man', confidence: 0.91 }), 'auto');
    expect(d.gender).toBe('man');
    expect(d.sure).toBe(true);
  });

  it('says not sure below the threshold', () => {
    const d = decideGender(face(0, 0, 10, 10, { confidence: CONFIDENCE_MIN - 0.01 }), 'auto');
    expect(d.gender).toBe('unknown');
    expect(d.sure).toBe(false);
  });

  it('says not sure with no face', () => {
    expect(decideGender(undefined, 'auto').gender).toBe('unknown');
  });

  it('lets the user override the detection', () => {
    const d = decideGender(face(0, 0, 10, 10, { gender: 'woman', confidence: 0.99 }), 'man');
    expect(d.gender).toBe('man');
    expect(d.sure).toBe(true);
  });
});

describe('adult gate', () => {
  it('stays locked until the user ticks 18+', () => {
    expect(adultAllowed(face(0, 0, 10, 10, { age: 30 }), false)).toBe(false);
    expect(adultAllowed(face(0, 0, 10, 10, { age: 30 }), true)).toBe(true);
  });

  it('cannot be unlocked by the tick when the estimate is under 18', () => {
    expect(adultAllowed(face(0, 0, 10, 10, { age: 16 }), true)).toBe(false);
  });

  it('allows the tick when there is no face', () => {
    expect(adultAllowed(undefined, true)).toBe(true);
  });
});
