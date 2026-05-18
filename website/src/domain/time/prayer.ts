/**
 * Prayer-time vocabulary shared by scheduling, reminders, and the timing screens.
 *
 * The actual astronomical calculation (latitude/longitude, calculation method,
 * madhab for Asr) is done in the app layer with the `adhan` library and handed
 * to this module as a {@link PrayerTimes} snapshot. Keeping the math out of core
 * keeps core dependency-free and unit-testable with fixed inputs.
 */
export type PrayerName = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha";

export const PRAYER_ORDER: readonly PrayerName[] = [
  "fajr",
  "sunrise",
  "dhuhr",
  "asr",
  "maghrib",
  "isha",
];

/** The five obligatory prayers (excludes `sunrise`, which is a time marker). */
export const FARD_PRAYERS: readonly PrayerName[] = [
  "fajr",
  "dhuhr",
  "asr",
  "maghrib",
  "isha",
];

/**
 * Absolute instants for a single day at one location, in UTC epoch ms.
 * Produced by the app layer; consumed by activity scheduling and reminders.
 */
export interface PrayerTimes {
  readonly date: string; // YYYY-MM-DD in the location's local calendar
  readonly fajr: number;
  readonly sunrise: number;
  readonly dhuhr: number;
  readonly asr: number;
  readonly maghrib: number;
  readonly isha: number;
}

/**
 * Sahri (suhoor) ends at Fajr; Iftaar is at Maghrib. These helpers exist so the
 * fasting module and the timing screen agree on a single definition. An optional
 * safety margin (minutes) lets users end Sahri a few minutes before Fajr.
 */
export function sahriEnd(times: PrayerTimes, safetyMarginMinutes = 0): number {
  return times.fajr - safetyMarginMinutes * 60_000;
}

export function iftaarTime(times: PrayerTimes): number {
  return times.maghrib;
}

/** Epoch ms of a named prayer, for resolving prayer-anchored activities. */
export function prayerInstant(times: PrayerTimes, prayer: PrayerName): number {
  return times[prayer];
}
