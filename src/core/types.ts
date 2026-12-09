export type PresetSize = 'small' | 'wide' | 'large';
export type PresetStyle = 'glass' | 'solid' | 'outline';
export type OptionKind = 'toggle' | 'choice' | 'text';
export type SubjectGender = 'man' | 'woman' | 'unknown';
export type Values = Record<string, string>;

export type OptionDef = {
  key: string;
  kind: OptionKind;
  label: string;
  hint?: string;
  choices?: string[];
  defaultValue: string;
  allowText?: boolean;
  placeholder?: string;
  required?: boolean;
  showIf?: { key: string; equals: string };
  dependsOn?: string;
  adultOnly?: boolean;
  icon?: string;
  lineIndex: number;
};

export type Preset = {
  id: string;
  title: string;
  description?: string;
  icon: string;
  color: string;
  size: PresetSize;
  style: PresetStyle;
  category: string;
  pinned: boolean;
  order: number;
  text: string;
  optionOverrides: Record<string, Partial<OptionDef>>;
  lastValues: Values;
  createdAt: number;
  updatedAt: number;
};

export type Mode = 'light' | 'dark';
export type ModeSetting = 'auto' | Mode;
export type MotionSetting = 'auto' | 'full' | 'reduced' | 'off';
export type GlassStyleId = 'default' | 'clear' | 'frosted' | 'tinted' | 'smoky';
export type Palette = { primary: string; secondary: string; accent: string };

export type GlassFine = {
  blur: number;
  opacity: number;
  saturation: number;
  border: number;
  noise: number;
  radius: number;
};

export type Settings = {
  language: string;
  mode: ModeSetting;
  backgroundId: string;
  customPalette: Palette | null;
  glassStyleId: GlassStyleId;
  glassFine: GlassFine | null;
  glassButtons: boolean;
  dynamicColors: boolean;
  motion: MotionSetting;
};

export const defaultSettings: Settings = {
  language: 'en',
  mode: 'auto',
  backgroundId: 'starry-swirl',
  customPalette: null,
  glassStyleId: 'default',
  glassFine: null,
  glassButtons: true,
  dynamicColors: false,
  motion: 'auto',
};

export type Face = {
  box: { x: number; y: number; w: number; h: number };
  gender: 'man' | 'woman';
  confidence: number;
  age: number;
};

export type DetectResult = { faces: Face[]; mainIndex: number };
