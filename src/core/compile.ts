import type { OptionDef, SubjectGender, Values } from './types';
import { controlZone, isOn } from './optionParser';

export type CompileCtx = { gender: SubjectGender; adultConfirmed: boolean };

const TOGGLE_OFF = new Set(['OFF', 'FALSE', 'NO']);
const TOGGLE_WORDS = new Set(['ON', 'TRUE', 'YES', 'OFF', 'FALSE', 'NO']);

function isOnWord(raw: string): boolean {
  return TOGGLE_WORDS.has(raw.trim().toUpperCase());
}

function toggleLine(o: OptionDef, value: string | undefined, forced: boolean): string {
  if (forced) return 'OFF';
  const raw = (value ?? o.defaultValue).trim();
  if (o.allowText && raw && !TOGGLE_OFF.has(raw.toUpperCase()) && !isOnWord(raw)) return raw;
  return isOn(raw) ? 'ON' : 'OFF';
}

function choiceLine(o: OptionDef, value: string | undefined): string {
  const raw = (value ?? o.defaultValue).toUpperCase();
  return o.choices?.includes(raw) ? raw : o.defaultValue;
}

export function compile(text: string, options: OptionDef[], values: Values, ctx: CompileCtx): string {
  const lines = text.split(/\r?\n/);
  const zone = controlZone(lines);
  const byKey = new Map<string, OptionDef>();
  for (const o of options) byKey.set(o.key, o);

  const forced = new Set<string>();
  for (const o of options) {
    if (o.dependsOn && !isOn(values[o.dependsOn] ?? o.defaultValue)) forced.add(o.key);
    if (o.adultOnly && !ctx.adultConfirmed) forced.add(o.key);
  }

  let lastControl = -1;
  const out = lines.slice();
  for (let i = zone.start; i < zone.end; i += 1) {
    const m = /^([A-Z][A-Z0-9_]{2,})\s*[:=]\s*(.*?)\s*$/.exec(lines[i].trim());
    if (!m) continue;
    const o = byKey.get(m[1]);
    if (!o) continue;
    lastControl = i;
    const original = lines[i];
    const trailing = /\(([^()]*)\)\s*$/.exec(original);
    const suffix = trailing ? `  (${trailing[1]})` : '';
    let value: string;
    if (o.kind === 'toggle') value = toggleLine(o, values[o.key], forced.has(o.key));
    else if (o.kind === 'choice') value = choiceLine(o, values[o.key]);
    else {
      const typed = (values[o.key] ?? '').trim();
      if (!typed) {
        if (o.required) continue;
        value = 'none';
      } else value = typed;
    }
    out[i] = `${o.key}: ${value}${suffix}`;
  }

  if (ctx.gender !== 'unknown' && !hasSubjectLine(lines, zone)) {
    const line =
      ctx.gender === 'man'
        ? 'SUBJECT: MAN'
        : 'SUBJECT: WOMAN  (confirmed by the user; do not re-guess from the photo)';
    const at = lastControl >= 0 ? lastControl + 1 : zone.start;
    out.splice(at, 0, line);
  }
  return applyTemplate(out.join('\n'), values, options);
}

function hasSubjectLine(lines: string[], zone: { start: number; end: number }): boolean {
  for (let i = zone.start; i < zone.end; i += 1) {
    if (/^SUBJECT\s*[:=]/i.test(lines[i].trim())) return true;
  }
  return false;
}

export function applyTemplate(text: string, values: Values, options: OptionDef[]): string {
  const known = new Set(options.map((o) => o.key));
  let s = text;
  for (let pass = 0; pass < 6; pass += 1) {
    const before = s;
    s = s.replace(/\{\{#if\s+([A-Z0-9_]+)(?:=([A-Za-z0-9_]+))?\}\}([\s\S]*?)\{\{\/if\}\}/g, (_m, key, eq, body) => {
      if (!known.has(key)) return _m;
      const val = (values[key] ?? '').trim();
      const ok = eq ? val.toUpperCase() === String(eq).toUpperCase() : isOn(val);
      return ok ? body : '';
    });
    s = s.replace(/\{\{#unless\s+([A-Z0-9_]+)\}\}([\s\S]*?)\{\{\/unless\}\}/g, (_m, key, body) => {
      if (!known.has(key)) return _m;
      return isOn(values[key]) ? '' : body;
    });
    s = s.replace(/\{\{([A-Z0-9_]+)\}\}/g, (m, key) => (known.has(key) ? (values[key] ?? '') : m));
    if (s === before) break;
  }
  return s;
}
