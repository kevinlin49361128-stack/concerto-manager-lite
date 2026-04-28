import { createContext, useContext, useState, useCallback, createElement } from 'react';
import en from './en.js';
import zhTW from './zh-TW.js';

const locales = { en, 'zh-TW': zhTW };
const STORAGE_KEY = 'cml-lang';

function getInitialLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && locales[saved]) return saved;
  } catch (e) { /* ignore */ }
  const nav = navigator.language || '';
  if (nav.startsWith('zh')) return 'zh-TW';
  return 'en';
}

const I18nContext = createContext();

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(getInitialLang);

  const setLang = useCallback((newLang) => {
    setLangState(newLang);
    try { localStorage.setItem(STORAGE_KEY, newLang); } catch (e) { /* ignore */ }
  }, []);

  const t = useCallback((key, params) => {
    let str = locales[lang]?.[key] || locales.en[key] || key;
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        str = str.replace(`{${k}}`, v);
      });
    }
    return str;
  }, [lang]);

  return createElement(
    I18nContext.Provider,
    { value: { lang, setLang, t, locales: Object.keys(locales) } },
    children
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
