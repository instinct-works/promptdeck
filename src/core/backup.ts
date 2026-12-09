import { defaultSettings, type Preset, type Settings } from './types';

export type Backup = {
  app: string;
  schema: number;
  exportedAt: string;
  presets: Preset[];
  settings: Settings;
};

const SCHEMA = 1;

export function buildBackup(presets: Preset[], settings: Settings): string {
  const backup: Backup = {
    app: 'promptdeck',
    schema: SCHEMA,
    exportedAt: new Date().toISOString(),
    presets,
    settings,
  };
  return JSON.stringify(backup, null, 2);
}

function isPreset(value: unknown): value is Preset {
  if (!value || typeof value !== 'object') return false;
  const p = value as Record<string, unknown>;
  return (
    typeof p.id === 'string' &&
    typeof p.title === 'string' &&
    typeof p.text === 'string' &&
    typeof p.icon === 'string' &&
    typeof p.order === 'number'
  );
}

/** Validates an imported backup. Throws a readable error when the file is not one of ours. */
export function parseBackup(json: string): { presets: Preset[]; settings: Settings } {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new Error('not-json');
  }
  if (!data || typeof data !== 'object') throw new Error('not-backup');
  const raw = data as Record<string, unknown>;
  if (!Array.isArray(raw.presets)) throw new Error('not-backup');
  const presets = raw.presets.filter(isPreset).map((p) => ({
    ...p,
    optionOverrides: p.optionOverrides ?? {},
    lastValues: p.lastValues ?? {},
  }));
  const settings = { ...defaultSettings, ...(raw.settings as Partial<Settings> | undefined) };
  return { presets, settings };
}
