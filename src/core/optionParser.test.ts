import { describe, expect, it } from 'vitest';
import fixture from '../seed/__fixtures__/game_cover_sample.txt?raw';
import { controlZone, parseOptions, defaultValues, mergeOptions } from './optionParser';

const realModules = import.meta.glob('../seed/game_cover.txt', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const realSeed = Object.values(realModules)[0] ?? null;

const byKey = (text: string, key: string) => parseOptions(text).find((o) => o.key === key);

describe('control zone', () => {
  it('starts after the header and ends at the first blank line', () => {
    const lines = fixture.split('\n');
    const zone = controlZone(lines);
    expect(lines[zone.start - 1].trim().toUpperCase()).toBe('CONTROL PANEL');
    expect(lines[zone.end].trim()).toBe('');
  });

  it('falls back to the first 40 lines without a header', () => {
    const lines = Array.from({ length: 60 }, (_, i) => (i === 0 ? 'GAME: [game name]' : `line ${i}`));
    const zone = controlZone(lines);
    expect(zone.start).toBe(0);
    expect(zone.end).toBe(40);
  });
});

describe('option detection', () => {
  const options = parseOptions(fixture);
  const keys = options.map((o) => o.key);

  it('finds the seven control lines in order', () => {
    expect(keys).toEqual([
      'GAME',
      'OUTFIT',
      'GAME_CHARACTERS',
      'ALLURING_EXPRESSION',
      'CHARACTER_BODY_PHYSICS',
      'COVER_ELEMENTS',
      'BODY_NOTES',
    ]);
  });

  it('classifies a required placeholder as text', () => {
    const game = byKey(fixture, 'GAME');
    expect(game?.kind).toBe('text');
    expect(game?.required).toBe(true);
    expect(game?.placeholder).toBe('game name');
  });

  it('classifies an optional placeholder as text and not required', () => {
    const notes = byKey(fixture, 'BODY_NOTES');
    expect(notes?.kind).toBe('text');
    expect(notes?.required).toBe(false);
  });

  it('classifies a hint of word pairs as a choice', () => {
    const outfit = byKey(fixture, 'OUTFIT');
    expect(outfit?.kind).toBe('choice');
    expect(outfit?.choices).toEqual(['GAME', 'KEEP']);
    expect(outfit?.defaultValue).toBe('KEEP');
  });

  it('flags an alluring option as adults only and women only', () => {
    const alluring = byKey(fixture, 'ALLURING_EXPRESSION');
    expect(alluring?.kind).toBe('toggle');
    expect(alluring?.adultOnly).toBe(true);
    expect(alluring?.showIf).toEqual({ key: 'SUBJECT_GENDER', equals: 'woman' });
  });

  it('reads "or write" as an option that also takes text', () => {
    expect(byKey(fixture, 'GAME_CHARACTERS')?.allowText).toBe(true);
    expect(byKey(fixture, 'COVER_ELEMENTS')?.allowText).toBe(true);
    expect(byKey(fixture, 'ALLURING_EXPRESSION')?.allowText).toBe(false);
  });

  it('reads "works only when" as a dependency', () => {
    const physics = byKey(fixture, 'CHARACTER_BODY_PHYSICS');
    expect(physics?.dependsOn).toBe('GAME_CHARACTERS');
    expect(physics?.adultOnly).toBe(true);
  });

  it('ignores body text outside the control zone', () => {
    expect(keys).not.toContain('CHARACTER_BODY_PHYSICS = OFF');
    const loose = 'CHARACTER_BODY_PHYSICS = OFF: characters keep their own proportions.\nNothing else.';
    expect(parseOptions(loose)).toHaveLength(0);
  });

  it('ignores a control-looking line that is not a control value', () => {
    const text = 'CONTROL PANEL\nSOMETHING: just prose here\n\nbody';
    expect(parseOptions(text)).toHaveLength(0);
  });

  it('parses the real seed file when it is bundled', () => {
    if (!realSeed) return;
    expect(parseOptions(realSeed).length).toBeGreaterThan(0);
  });
});

describe('overrides', () => {
  it('lets the editor rename and relabel an option', () => {
    const merged = mergeOptions(parseOptions(fixture), { GAME: { label: 'Game', adultOnly: true } });
    expect(merged.find((o) => o.key === 'GAME')?.label).toBe('Game');
    expect(merged.find((o) => o.key === 'GAME')?.adultOnly).toBe(true);
  });

  it('builds default values', () => {
    const values = defaultValues(parseOptions(fixture));
    expect(values.OUTFIT).toBe('KEEP');
    expect(values.GAME).toBe('');
  });
});
