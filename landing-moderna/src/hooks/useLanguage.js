import { useState, useEffect, useCallback } from 'react';
import translations from '../i18n/translations.js';

export function useLanguage() {
  const [lang, setLangState] = useState(() => {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem('dtd-lang');
      if (stored === 'nl' || stored === 'en') return stored;
    }
    return 'nl';
  });

  const setLang = useCallback((newLang) => {
    setLangState(newLang);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('dtd-lang', newLang);
    }
  }, []);

  const toggle = useCallback(() => {
    setLang(lang === 'nl' ? 'en' : 'nl');
  }, [lang, setLang]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = translations[lang]._meta.title;
  }, [lang]);

  const t = translations[lang];

  return { lang, setLang, toggle, t };
}
