export type SupportedLanguage = 'en' | 'am' | 'om' | 'ti';

export interface LanguageConfig {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  isRtl?: boolean;
  status: 'active' | 'beta';
}

export const SUPPORTED_LANGUAGES: Record<SupportedLanguage, LanguageConfig> = {
  en: {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    status: 'active',
  },
  am: {
    code: 'am',
    name: 'Amharic',
    nativeName: 'አማርኛ',
    status: 'active',
  },
  om: {
    code: 'om',
    name: 'Afaan Oromoo',
    nativeName: 'Afaan Oromoo',
    status: 'beta',
  },
  ti: {
    code: 'ti',
    name: 'Tigrinya',
    nativeName: 'ትግርኛ',
    status: 'beta',
  },
};

export const DEFAULT_LANGUAGE: SupportedLanguage = 'en';

export function isSupportedLanguage(lang: string): lang is SupportedLanguage {
  return lang in SUPPORTED_LANGUAGES;
}
