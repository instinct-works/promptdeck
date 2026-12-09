import { describe, expect, it } from 'vitest';
import fixture from '../seed/__fixtures__/game_cover_sample.txt?raw';
import { compile } from './compile';
import { parseOptions } from './optionParser';
import type { Values } from './types';

const options = parseOptions(fixture);

function changedLines(before: string, after: string): number[] {
  const a = before.split('\n');
  const b = after.split('\n');
  const out: number[] = [];
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i += 1) if (a[i] !== b[i]) out.push(i);
  return out;
}

describe('compile', () => {
  it('rewrites only the lines the user changed', () => {
    const values: Values = { GAME: 'Hearthstone', ALLURING_EXPRESSION: 'ON', BODY_NOTES: '' };
    const out = compile(fixture, options, values, { gender: 'unknown', adultConfirmed: true });
    expect(out).toContain('GAME: Hearthstone');
    expect(out).toContain('ALLURING_EXPRESSION: ON');
    expect(out).toContain('BODY_NOTES: none');
    expect(changedLines(fixture, out)).toHaveLength(3);
  });

  it('keeps hints and body text exactly as written', () => {
    const out = compile(fixture, options, { GAME: 'Hearthstone' }, { gender: 'unknown', adultConfirmed: false });
    expect(out).toContain("OUTFIT: KEEP  (GAME = the game's own cast in their outfits | KEEP = the original characters keep their outfits)");
    expect(out).toContain('CHARACTER_BODY_PHYSICS = OFF: characters keep their own natural proportions');
  });

  it('forces an option off when its dependency is off', () => {
    const values: Values = { CHARACTER_BODY_PHYSICS: 'ON', GAME_CHARACTERS: 'OFF' };
    const out = compile(fixture, options, values, { gender: 'unknown', adultConfirmed: true });
    expect(out).toContain('CHARACTER_BODY_PHYSICS: OFF');
  });

  it('keeps an option on when its dependency is on', () => {
    const values: Values = { CHARACTER_BODY_PHYSICS: 'ON', GAME_CHARACTERS: 'ON' };
    const out = compile(fixture, options, values, { gender: 'unknown', adultConfirmed: true });
    expect(out).toContain('CHARACTER_BODY_PHYSICS: ON');
  });

  it('forces adults-only options off until the gate is satisfied', () => {
    const values: Values = { ALLURING_EXPRESSION: 'ON' };
    const locked = compile(fixture, options, values, { gender: 'woman', adultConfirmed: false });
    expect(locked).toContain('ALLURING_EXPRESSION: OFF');
    const open = compile(fixture, options, values, { gender: 'woman', adultConfirmed: true });
    expect(open).toContain('ALLURING_EXPRESSION: ON');
  });

  it('writes a typed value into an option that also takes text', () => {
    const values: Values = { GAME_CHARACTERS: 'Jaina, Thrall and Sylvanas' };
    const out = compile(fixture, options, values, { gender: 'unknown', adultConfirmed: true });
    expect(out).toContain('GAME_CHARACTERS: Jaina, Thrall and Sylvanas');
  });

  it('adds the confirmed subject as the last control line', () => {
    const out = compile(fixture, options, {}, { gender: 'woman', adultConfirmed: true });
    expect(out).toContain('SUBJECT: WOMAN  (confirmed by the user; do not re-guess from the photo)');
    const lines = out.split('\n');
    expect(lines[8].startsWith('SUBJECT:')).toBe(true);
    expect(lines[9].trim()).toBe('');
  });

  it('adds a male subject line', () => {
    const out = compile(fixture, options, {}, { gender: 'man', adultConfirmed: true });
    expect(out).toContain('SUBJECT: MAN');
  });

  it('does not add a subject line when the prompt already has one', () => {
    const withSubject = fixture.replace('GAME: [game name]', 'SUBJECT: MAN\nGAME: [game name]');
    const opts = parseOptions(withSubject);
    const out = compile(withSubject, opts, {}, { gender: 'woman', adultConfirmed: true });
    expect(out.match(/^SUBJECT:/gm)).toHaveLength(1);
  });

  it('fills template tags and leaves unknown ones alone', () => {
    const text = 'A {{GAME}} cover.\n{{#if ALLURING_EXPRESSION}}Alluring.{{/if}}{{#unless ALLURING_EXPRESSION}}Plain.{{/unless}}\n{{#if OUTFIT=KEEP}}Keep outfits.{{/if}}\n{{UNKNOWN_TAG}}';
    const out = compile(text, options, { GAME: 'Hearthstone', ALLURING_EXPRESSION: 'ON', OUTFIT: 'KEEP' }, { gender: 'unknown', adultConfirmed: true });
    expect(out).toContain('A Hearthstone cover.');
    expect(out).toContain('Alluring.');
    expect(out).not.toContain('Plain.');
    expect(out).toContain('Keep outfits.');
    expect(out).toContain('{{UNKNOWN_TAG}}');
  });
});
