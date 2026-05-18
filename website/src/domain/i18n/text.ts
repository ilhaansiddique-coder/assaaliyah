import { DEFAULT_LOCALE, type LocaleCode } from "./locales";

/**
 * A string authored in all three languages.
 *
 * Activity titles, descriptions, and units are stored this way so the same
 * record renders correctly whether the user reads in Bangla, English, or
 * Arabic — no runtime translation, no network call.
 */
export type LocalizedText = Readonly<Record<LocaleCode, string>>;

/**
 * Resolve the best string for `locale`, degrading gracefully.
 *
 * Falls back: requested → English → default locale → first non-empty value.
 * Never throws and never returns `undefined`, so callers can render it raw.
 */
export function resolveText(text: LocalizedText, locale: LocaleCode): string {
  const preferred = text[locale];
  if (preferred && preferred.trim() !== "") return preferred;

  const english = text.en;
  if (english && english.trim() !== "") return english;

  const fallback = text[DEFAULT_LOCALE];
  if (fallback && fallback.trim() !== "") return fallback;

  for (const value of Object.values(text)) {
    if (value && value.trim() !== "") return value;
  }
  return "";
}

/** Build a {@link LocalizedText}; handy in seed data and tests. */
export function localized(bn: string, en: string, ar: string): LocalizedText {
  return { bn, en, ar };
}
