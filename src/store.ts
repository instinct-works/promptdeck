import { create } from 'zustand';
import { defaultSettings, type Palette, type Preset, type Settings, type Values } from './core/types';
import * as storage from './core/storage';
import { SEED_TITLE, seedPrompt } from './seed/seed';
import { detectLanguage } from './i18n';

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `p-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function seedPreset(text: string): Preset {
  const now = Date.now();
  return {
    id: newId(),
    title: SEED_TITLE,
    icon: 'Gamepad2',
    color: 'primary',
    size: 'wide',
    style: 'glass',
    category: 'Images',
    pinned: true,
    order: 0,
    text,
    optionOverrides: {},
    lastValues: {},
    createdAt: now,
    updatedAt: now,
  };
}

export function ordered(presets: Preset[]): Preset[] {
  return [...presets].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return a.order - b.order;
  });
}

type State = {
  ready: boolean;
  presets: Preset[];
  settings: Settings;
  customSrc: string | null;
  init: () => Promise<void>;
  setSettings: (patch: Partial<Settings>) => void;
  addPreset: (preset: Preset) => void;
  updatePreset: (id: string, patch: Partial<Preset>) => void;
  removePreset: (id: string) => void;
  restorePreset: (preset: Preset) => void;
  duplicatePreset: (id: string) => string | null;
  reorder: (ids: string[]) => void;
  setLastValues: (id: string, values: Values) => void;
  replaceAll: (presets: Preset[], settings: Settings) => Promise<void>;
  resetApp: () => Promise<void>;
  setCustomBackground: (dataUrl: string, palette: Palette) => Promise<void>;
  saveSeedPrompt: (text: string) => void;
};

const persist = (presets: Preset[]): void => {
  void storage.savePresets(presets);
};

export const useStore = create<State>((set, get) => ({
  ready: false,
  presets: [],
  settings: defaultSettings,
  customSrc: null,

  init: async () => {
    const [saved, stored] = await Promise.all([storage.readSettings(), storage.readPresets()]);
    const settings: Settings = { ...defaultSettings, ...saved, language: saved.language ?? detectLanguage() };
    let presets = stored;
    if (presets === null) {
      presets = seedPrompt ? [seedPreset(seedPrompt)] : [];
      await storage.savePresets(presets);
    }
    const customSrc = await storage.readCustomBackground();
    set({ ready: true, presets, settings, customSrc });
  },

  setSettings: (patch) => {
    const settings = { ...get().settings, ...patch };
    set({ settings });
    void storage.saveSettings(settings);
  },

  addPreset: (preset) => {
    const presets = [...get().presets, preset];
    set({ presets });
    persist(presets);
  },

  updatePreset: (id, patch) => {
    const presets = get().presets.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: Date.now() } : p));
    set({ presets });
    persist(presets);
  },

  removePreset: (id) => {
    const presets = get().presets.filter((p) => p.id !== id);
    set({ presets });
    persist(presets);
  },

  restorePreset: (preset) => {
    const presets = [...get().presets, preset];
    set({ presets });
    persist(presets);
  },

  duplicatePreset: (id) => {
    const source = get().presets.find((p) => p.id === id);
    if (!source) return null;
    const now = Date.now();
    const copy: Preset = { ...source, id: newId(), title: `${source.title} 2`, pinned: false, order: now, createdAt: now, updatedAt: now };
    const presets = [...get().presets, copy];
    set({ presets });
    persist(presets);
    return copy.id;
  },

  reorder: (ids) => {
    const presets = get().presets.map((p) => {
      const index = ids.indexOf(p.id);
      return index < 0 ? p : { ...p, order: index };
    });
    set({ presets });
    persist(presets);
  },

  setLastValues: (id, values) => {
    const presets = get().presets.map((p) => (p.id === id ? { ...p, lastValues: values } : p));
    set({ presets });
    persist(presets);
  },

  replaceAll: async (presets, settings) => {
    set({ presets, settings });
    await storage.savePresets(presets);
    await storage.saveSettings(settings);
  },

  resetApp: async () => {
    await storage.resetAll();
    const presets = seedPrompt ? [seedPreset(seedPrompt)] : [];
    const settings = { ...defaultSettings, language: get().settings.language };
    set({ presets, settings, customSrc: null });
    await storage.savePresets(presets);
    await storage.saveSettings(settings);
  },

  setCustomBackground: async (dataUrl, palette) => {
    const src = await storage.saveCustomBackground(dataUrl);
    set({ customSrc: src });
    const settings = { ...get().settings, backgroundId: 'custom', customPalette: palette };
    set({ settings });
    await storage.saveSettings(settings);
  },

  saveSeedPrompt: (text) => {
    const preset = seedPreset(text);
    const presets = [...get().presets, preset];
    set({ presets });
    persist(presets);
  },
}));
