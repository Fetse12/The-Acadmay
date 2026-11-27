export * from './i18n/index';

export const locales = ['en', 'am', 'om', 'ti'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';
