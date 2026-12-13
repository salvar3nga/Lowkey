import { createContext, use } from 'react';
import { de } from './de';
import { en } from './en';

export type Messages = typeof en;

const messages = { en, de } satisfies Record<string, Messages>;

export type Locale = keyof typeof messages;
export const locales = Object.keys(messages) as Locale[];

const STORAGE_KEY = 'lowkey.locale';

export function pickLocale(saved: string | null, preferred: readonly string[]): Locale {
  const candidates = saved ? [saved, ...preferred] : preferred;
  const languages = candidates.map((tag) => tag.split('-')[0]!.toLowerCase());
  return languages.find(isLocale) ?? 'en';
}

function isLocale(language: string): language is Locale {
  return Object.hasOwn(messages, language);
}

export function savedLocale() {
  return localStorage.getItem(STORAGE_KEY);
}

export function saveLocale(locale: Locale) {
  localStorage.setItem(STORAGE_KEY, locale);
}

export function messagesFor(locale: Locale): Messages {
  return messages[locale];
}

export const I18nContext = createContext({ locale: 'en' as Locale, text: en });

export function useI18n() {
  return use(I18nContext);
}
