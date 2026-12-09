import { describe, expect, it } from 'vitest';
import arEG from './locales/ar-EG.json';
import en from './locales/en.json';
import de from './locales/de.json';
import fr from './locales/fr.json';
import ja from './locales/ja.json';
import zhHans from './locales/zh-Hans.json';
import ru from './locales/ru.json';

const locales: Record<string, Record<string, string>> = { 'ar-EG': arEG, en, de, fr, ja, 'zh-Hans': zhHans, ru };
const englishKeys = Object.keys(en).sort();

describe('locales', () => {
  it('every language has exactly the English keys', () => {
    for (const [code, table] of Object.entries(locales)) {
      expect(Object.keys(table).sort(), code).toEqual(englishKeys);
    }
  });

  it('has no empty strings', () => {
    for (const [code, table] of Object.entries(locales)) {
      for (const [key, value] of Object.entries(table)) expect(value.trim(), `${code}.${key}`).not.toBe('');
    }
  });

  it('uses Western digits in Egyptian Arabic', () => {
    for (const value of Object.values(arEG)) expect(value).not.toMatch(/[٠-٩]/);
  });

  it('keeps the interpolation placeholder in every language', () => {
    for (const table of Object.values(locales)) expect(table.needs_option).toContain('{{option}}');
  });
});
