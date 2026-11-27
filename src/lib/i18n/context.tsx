'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { SupportedLanguage, DEFAULT_LANGUAGE, isSupportedLanguage } from './languages';
import { getDictionary, TranslationDictionary } from './dictionaries';

interface I18nContextValue {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  dict: TranslationDictionary;
}

const I18nContext = createContext<I18nContextValue>({
  language: DEFAULT_LANGUAGE,
  setLanguage: () => {},
  dict: getDictionary(DEFAULT_LANGUAGE),
});

const STORAGE_KEY = 'timhirt_preferred_lang';

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<SupportedLanguage>(DEFAULT_LANGUAGE);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored && isSupportedLanguage(stored)) {
        setLanguageState(stored);
      }
    } catch {
      // Fallback
    }
  }, []);

  const setLanguage = (lang: SupportedLanguage) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
      document.cookie = `NEXT_LOCALE=${lang}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Ignore
    }
  };

  const dict = getDictionary(language);

  return (
    <I18nContext.Provider value={{ language, setLanguage, dict }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
