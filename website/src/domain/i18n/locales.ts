/**
 * The three first-class languages of As-Saaliyah.
 *
 * Arabic is right-to-left and is also the language of Quran/Hadith source text,
 * so every UI surface must handle `direction` and not assume LTR.
 */
export type LocaleCode = "bn" | "en" | "ar";

export type TextDirection = "ltr" | "rtl";

export interface LocaleMeta {
  readonly code: LocaleCode;
  /** English name, for settings screens shown in English. */
  readonly englishName: string;
  /** Endonym — the language's own name, shown in the language picker. */
  readonly nativeName: string;
  readonly direction: TextDirection;
}

export const LOCALES: Readonly<Record<LocaleCode, LocaleMeta>> = {
  bn: { code: "bn", englishName: "Bangla", nativeName: "বাংলা", direction: "ltr" },
  en: { code: "en", englishName: "English", nativeName: "English", direction: "ltr" },
  ar: { code: "ar", englishName: "Arabic", nativeName: "العربية", direction: "rtl" },
};

/** Order languages are offered in the picker. Bangla first — primary audience. */
export const LOCALE_ORDER: readonly LocaleCode[] = ["bn", "en", "ar"];

export const DEFAULT_LOCALE: LocaleCode = "bn";

export function isLocaleCode(value: string): value is LocaleCode {
  return value === "bn" || value === "en" || value === "ar";
}

export function directionOf(locale: LocaleCode): TextDirection {
  return LOCALES[locale].direction;
}

export function isRtl(locale: LocaleCode): boolean {
  return LOCALES[locale].direction === "rtl";
}
