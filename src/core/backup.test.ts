import { describe, expect, it } from 'vitest';
import { buildBackup, parseBackup } from './backup';
import { defaultSettings, type Preset } from './types';

const preset: Preset = {
  id: 'p1',
  title: 'Universal Game Cover',
  icon: 'Gamepad2',
  color: 'primary',
  size: 'wide',
  style: 'glass',
  category: 'Images',
  pinned: true,
  order: 0,
  text: 'GAME: [game name]',
  optionOverrides: {},
  lastValues: { GAME: 'Hearthstone' },
  createdAt: 1,
  updatedAt: 2,
};

describe('backup', () => {
  it('round-trips presets and settings', () => {
    const settings = { ...defaultSettings, language: 'ar-EG', glassStyleId: 'frosted' as const };
    const json = buildBackup([preset], settings);
    const back = parseBackup(json);
    expect(back.presets).toEqual([preset]);
    expect(back.settings).toEqual(settings);
  });

  it('rejects a file that is not a backup', () => {
    expect(() => parseBackup('hello')).toThrow();
    expect(() => parseBackup('{"presets":"nope"}')).toThrow();
  });

  it('drops entries that are not presets', () => {
    const json = JSON.stringify({ presets: [preset, { nope: true }], settings: {} });
    const back = parseBackup(json);
    expect(back.presets).toHaveLength(1);
  });
});
