import fr from './fr.js';
import en from './en.js';
import ar from './ar.js';

export const SUPPORTED_LANGS = ['fr', 'en', 'ar'];
const DICTS = { fr, en, ar };

let currentLang = 'fr';

export function isSupportedLang(lang) {
  return SUPPORTED_LANGS.includes(lang);
}

export function getLang() {
  return currentLang;
}

export function getDir(lang = currentLang) {
  return lang === 'ar' ? 'rtl' : 'ltr';
}

export function applyDocumentLocale(lang = currentLang) {
  if (typeof document === 'undefined') return;
  const html = document.documentElement;
  html.setAttribute('lang', lang);
  html.setAttribute('dir', getDir(lang));
}

export function setLang(lang) {
  currentLang = isSupportedLang(lang) ? lang : 'fr';
  applyDocumentLocale(currentLang);
  return currentLang;
}

export function cycleNextLang(lang = currentLang) {
  const idx = SUPPORTED_LANGS.indexOf(lang);
  return SUPPORTED_LANGS[(idx + 1) % SUPPORTED_LANGS.length];
}

export function t(key, params = {}) {
  const dict = DICTS[currentLang] ?? DICTS.fr;
  let template = dict[key] ?? DICTS.fr[key] ?? key;
  for (const [param, val] of Object.entries(params)) {
    template = template.replaceAll(`{${param}}`, String(val));
  }
  return template;
}

export function localizeName(nameObj, fallback = '') {
  if (!nameObj) return fallback;
  return nameObj[currentLang] ?? nameObj.fr ?? nameObj.en ?? fallback;
}
