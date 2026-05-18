"use client";

import {
  type ActivityCompletion,
  type ActivityDefinition,
  DEFAULT_LOCALE,
  type LocaleCode,
} from "@/domain";

/**
 * Local-first persistence for the MVP.
 *
 * Everything lives in `localStorage` so the Daily Activities module works
 * fully offline with zero backend. The function surface here is intentionally
 * the same shape a future API/Firestore adapter would expose, so swapping the
 * storage layer later does not touch the UI.
 */

const KEYS = {
  prefs: "assaaliyah.prefs.v1",
  custom: "assaaliyah.custom-activities.v1",
  overrides: "assaaliyah.preset-overrides.v1",
  completions: "assaaliyah.completions.v1",
} as const;

export interface Prefs {
  locale: LocaleCode;
  /** Manual until the Hijri calendar is wired in — then derived from date. */
  isRamadan: boolean;
}

const DEFAULT_PREFS: Prefs = { locale: DEFAULT_LOCALE, isRamadan: false };

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota / privacy mode — ignore, MVP best-effort */
  }
}

export function getPrefs(): Prefs {
  return { ...DEFAULT_PREFS, ...read<Partial<Prefs>>(KEYS.prefs, {}) };
}
export function setPrefs(prefs: Prefs): void {
  write(KEYS.prefs, prefs);
}

export function getCustomActivities(): ActivityDefinition[] {
  return read<ActivityDefinition[]>(KEYS.custom, []);
}
export function saveCustomActivities(list: ActivityDefinition[]): void {
  write(KEYS.custom, list);
}

/** slug → enabled. Lets the user toggle shipped presets on/off. */
export function getPresetOverrides(): Record<string, boolean> {
  return read<Record<string, boolean>>(KEYS.overrides, {});
}
export function setPresetOverride(slug: string, enabled: boolean): void {
  write(KEYS.overrides, { ...getPresetOverrides(), [slug]: enabled });
}

function completionKey(activityId: string, date: string): string {
  return `${activityId}__${date}`;
}

export function getCompletions(): Record<string, ActivityCompletion> {
  return read<Record<string, ActivityCompletion>>(KEYS.completions, {});
}

export function getCompletionsForDate(date: string): ActivityCompletion[] {
  return Object.values(getCompletions()).filter((c) => c.date === date);
}

export function upsertCompletion(c: ActivityCompletion): void {
  const all = getCompletions();
  all[completionKey(c.activityId, c.date)] = c;
  write(KEYS.completions, all);
}
