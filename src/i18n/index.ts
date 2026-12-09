import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import arEG from './locales/ar-EG.json';
import en from './locales/en.json';
import de from './locales/de.json';
import fr from './locales/fr.json';
import ja from './locales/ja.json';
import zhHans from './locales/zh-Hans.json';
import ru from './locales/ru.json';

export const LANGS = [
  { code: 'ar-EG', label: 'العربية (مصر)' },
  { code: 'en', label: 'English' },
  { code: 'de', label: 'Deutsch' },
  { code: 'fr', label: 'Français' },
  { code: 'ja', label: '日本語' },
  { code: 'zh-Hans', label: '简体中文' },
  { code: 'ru', label: 'Русский' },
] as const;

export type LangCode = (typeof LANGS)[number]['code'];

const SUPPORTED = LANGS.map((l) => l.code) as readonly string[];

export const resources = {
  'ar-EG': { translation: arEG },
  en: { translation: en },
  de: { translation: de },
  fr: { translation: fr },
  ja: { translation: ja },
  'zh-Hans': { translation: zhHans },
  ru: { translation: ru },
};

export function detectLanguage(): LangCode {
  const nav = typeof navigator === 'undefined' ? 'en' : navigator.language || 'en';
  if (SUPPORTED.includes(nav)) return nav as LangCode;
  if (nav.toLowerCase().startsWith('ar')) return 'ar-EG';
  if (nav.toLowerCase().startsWith('zh')) return 'zh-Hans';
  const base = nav.split('-')[0];
  return (SUPPORTED.includes(base) ? base : 'en') as LangCode;
}

export function applyLanguageToDocument(lang: string): void {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar-EG' ? 'rtl' : 'ltr';
}

export async function initI18n(lang: LangCode): Promise<void> {
  if (!i18n.isInitialized) {
    await i18n.use(initReactI18next).init({
      resources,
      lng: lang,
      fallbackLng: 'en',
      interpolation: { escapeValue: false },
      returnNull: false,
    });
  } else {
    await i18n.changeLanguage(lang);
  }
  applyLanguageToDocument(lang);
}

export async function changeLanguage(lang: LangCode): Promise<void> {
  await i18n.changeLanguage(lang);
  applyLanguageToDocument(lang);
}

export default i18n;
