import type { OptionDef, OptionKind, Values } from './types';

const HEADER = /^(CONTROL PANEL|OPTIONS|SWITCHES|SETTINGS)\b/i;
const CONTROL = /^([A-Z][A-Z0-9_]{2,})\s*[:=]\s*(.*?)\s*$/;
const TOGGLE_WORDS = ['ON', 'OFF', 'TRUE', 'FALSE', 'YES', 'NO'];
const ADULT = /ALLURING|SULTRY|BODY_PHYSICS/;

export function sentenceCase(key: string): string {
  const s = key.toLowerCase().split('_').filter(Boolean).join(' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Control zone: after a header line up to the first blank line, else the first 40 lines. */
export function controlZone(lines: string[]): { start: number; end: number } {
  const headerIdx = lines.findIndex((l) => HEADER.test(l.trim()));
  if (headerIdx >= 0) {
    let end = headerIdx + 1;
    while (end < lines.length && lines[end].trim() !== '') end += 1;
    return { start: headerIdx + 1, end };
  }
  return { start: 0, end: Math.min(lines.length, 40) };
}

function choicePairs(hint?: string): string[] {
  if (!hint) return [];
  const words: string[] = [];
  for (const seg of hint.split('|')) {
    const m = /^\s*([A-Za-z][A-Za-z0-9_]*)\s*=\s*.+$/.exec(seg);
    if (m) words.push(m[1].toUpperCase());
  }
  return words;
}

function trailingHint(value: string): { value: string; hint?: string } {
  const m = /\(([^()]*)\)\s*$/.exec(value);
  if (!m) return { value };
  return { value: value.slice(0, m.index).trim(), hint: m[1].trim() };
}

export function parseOptions(text: string): OptionDef[] {
  const lines = text.split(/\r?\n/);
  const zone = controlZone(lines);
  const out: OptionDef[] = [];
  for (let i = zone.start; i < zone.end; i += 1) {
    const m = CONTROL.exec(lines[i].trim());
    if (!m) continue;
    const key = m[1];
    const parsed = trailingHint(m[2]);
    let value = parsed.value;
    let hint = parsed.hint;
    const next = lines[i + 1];
    if (!hint && next && /^\s*\(/.test(next)) {
      const nm = /^\s*\(([\s\S]*)\)\s*$/.exec(next);
      if (nm) hint = nm[1].trim();
    }
    const upper = value.toUpperCase();
    let kind: OptionKind | null = null;
    let choices: string[] | undefined;
    let placeholder: string | undefined;
    let required = false;
    let defaultValue = upper;
    if (TOGGLE_WORDS.includes(upper)) {
      kind = 'toggle';
    } else if (value === '' || /^\[[^\]]*\]$/.test(value)) {
      kind = 'text';
      if (value) placeholder = value.slice(1, -1).trim();
      required = !(placeholder ?? '').toLowerCase().startsWith('optional');
      defaultValue = '';
    } else {
      const words = choicePairs(hint);
      if (words.length >= 2 && words.includes(upper)) {
        kind = 'choice';
        choices = words;
        defaultValue = upper;
      }
    }
    if (!kind) continue;
    const h = hint ?? '';
    const lower = h.toLowerCase();
    const dep = /(?:works only when|only if)\s+([A-Z][A-Z0-9_]{2,})/.exec(h);
    let showIf: OptionDef['showIf'];
    if (/female[\s\S]*only/i.test(h)) showIf = { key: 'SUBJECT_GENDER', equals: 'woman' };
    else if (/\bmale[\s\S]*only/i.test(h)) showIf = { key: 'SUBJECT_GENDER', equals: 'man' };
    out.push({
      key,
      kind,
      label: sentenceCase(key),
      hint: hint || undefined,
      choices,
      defaultValue,
      allowText: kind === 'toggle' && lower.includes('or write'),
      placeholder,
      required,
      showIf,
      dependsOn: dep ? dep[1] : undefined,
      adultOnly: ADULT.test(key) || ADULT.test(h),
      lineIndex: i,
    });
  }
  return out;
}

export function mergeOptions(
  options: OptionDef[],
  overrides: Record<string, Partial<OptionDef>>,
): OptionDef[] {
  return options.map((o) => {
    const patch = overrides[o.key];
    if (!patch) return o;
    const clean: Partial<OptionDef> = {};
    for (const [k, v] of Object.entries(patch)) {
      if (v !== undefined) (clean as Record<string, unknown>)[k] = v;
    }
    return { ...o, ...clean };
  });
}

export function defaultValues(options: OptionDef[]): Values {
  const v: Values = {};
  for (const o of options) v[o.key] = o.defaultValue;
  return v;
}

export function isOn(value: string | undefined): boolean {
  if (value === undefined) return false;
  const u = value.trim().toUpperCase();
  if (u === 'OFF' || u === 'FALSE' || u === 'NO' || u === '') return false;
  return true;
}
