import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import type { Preset, Settings } from './types';

const SETTINGS_KEY = 'promptdeck.settings';
const PRESETS_KEY = 'promptdeck.presets';
const PRESETS_FILE = 'presets.json';
const PRESETS_TMP = 'presets.tmp.json';
const BG_FILE = 'bg-custom.jpg';

const native = (): boolean => Capacitor.isNativePlatform();

export async function readSettings(): Promise<Partial<Settings>> {
  try {
    if (native()) {
      const { value } = await Preferences.get({ key: SETTINGS_KEY });
      return value ? (JSON.parse(value) as Partial<Settings>) : {};
    }
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? (JSON.parse(raw) as Partial<Settings>) : {};
  } catch {
    return {};
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  const value = JSON.stringify(settings);
  if (native()) await Preferences.set({ key: SETTINGS_KEY, value });
  else localStorage.setItem(SETTINGS_KEY, value);
}

export async function readPresets(): Promise<Preset[] | null> {
  try {
    if (native()) {
      const res = await Filesystem.readFile({ path: PRESETS_FILE, directory: Directory.Data, encoding: Encoding.UTF8 });
      return JSON.parse(String(res.data)) as Preset[];
    }
    const raw = localStorage.getItem(PRESETS_KEY);
    return raw ? (JSON.parse(raw) as Preset[]) : null;
  } catch {
    return null;
  }
}

export async function savePresets(presets: Preset[]): Promise<void> {
  const data = JSON.stringify(presets);
  if (!native()) {
    localStorage.setItem(PRESETS_KEY, data);
    return;
  }
  await Filesystem.writeFile({ path: PRESETS_TMP, data, directory: Directory.Data, encoding: Encoding.UTF8 });
  try {
    await Filesystem.deleteFile({ path: PRESETS_FILE, directory: Directory.Data });
  } catch {
    /* first save */
  }
  await Filesystem.rename({
    from: PRESETS_TMP,
    to: PRESETS_FILE,
    directory: Directory.Data,
    toDirectory: Directory.Data,
  });
}

/** Saves the picked photo as the custom background and returns a src usable in an <img>. */
export async function saveCustomBackground(dataUrl: string): Promise<string> {
  if (!native()) {
    localStorage.setItem('promptdeck.bg', dataUrl);
    return dataUrl;
  }
  const base64 = dataUrl.split(',')[1] ?? '';
  await Filesystem.writeFile({ path: BG_FILE, data: base64, directory: Directory.Data, recursive: true });
  const { uri } = await Filesystem.getUri({ path: BG_FILE, directory: Directory.Data });
  return Capacitor.convertFileSrc(uri);
}

export async function readCustomBackground(): Promise<string | null> {
  if (!native()) return localStorage.getItem('promptdeck.bg');
  try {
    const { uri } = await Filesystem.getUri({ path: BG_FILE, directory: Directory.Data });
    return Capacitor.convertFileSrc(uri);
  } catch {
    return null;
  }
}

export async function writeCacheFile(name: string, data: string): Promise<string> {
  const res = await Filesystem.writeFile({ path: name, data, directory: Directory.Cache, encoding: Encoding.UTF8 });
  return res.uri;
}

export async function deleteCacheFile(name: string): Promise<void> {
  try {
    await Filesystem.deleteFile({ path: name, directory: Directory.Cache });
  } catch {
    /* already gone */
  }
}

export async function resetAll(): Promise<void> {
  if (native()) {
    for (const path of [PRESETS_FILE, PRESETS_TMP, BG_FILE]) {
      try {
        await Filesystem.deleteFile({ path, directory: Directory.Data });
      } catch {
        /* not there */
      }
    }
    await Preferences.remove({ key: SETTINGS_KEY });
    return;
  }
  localStorage.removeItem(PRESETS_KEY);
  localStorage.removeItem(SETTINGS_KEY);
  localStorage.removeItem('promptdeck.bg');
}
