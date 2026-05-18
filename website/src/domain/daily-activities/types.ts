import type { LocalizedText } from "../i18n/text";
import type { PrayerName } from "../time/prayer";

/**
 * Domain model for the Daily Islamic Activities module — the MVP core.
 *
 * Two kinds of activities exist, as the product requires:
 *  - `preset`  : curated, shipped with the app (see presets.ts). Users may
 *                enable/disable them but the definition is owned by us.
 *  - `custom`  : created by the user. Same shape, fully editable.
 *
 * Everything here is framework-agnostic and serialisable, so the web app, the
 * mobile app, and the backend all share one source of truth.
 */

export type ActivitySource = "preset" | "custom";

export type ActivityCategory =
  | "salah" // obligatory & voluntary prayers
  | "quran" // tilawah (recitation) & hifz revision
  | "hadith" // hadith reading / study
  | "dhikr" // adhkar, tasbih, istighfar, salawat
  | "dua" // supplications
  | "fasting" // siam: sahri, iftaar, fast intention
  | "learning" // Arabic language, tafsir, AI-guided lessons
  | "charity" // sadaqah
  | "custom"; // user-defined, uncategorised

/** 0 = Sunday … 6 = Saturday (matches `Date.prototype.getUTCDay`). */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/**
 * When an activity repeats. Discriminated by `kind` so adding a frequency is a
 * compile-time-checked change everywhere it is consumed.
 */
export type Recurrence =
  | { kind: "daily" }
  | { kind: "weekly"; weekdays: readonly Weekday[] }
  | { kind: "monthly"; daysOfMonth: readonly number[] }
  /** Only on days that fall in Ramadan (the app supplies the Hijri context). */
  | { kind: "ramadan" }
  /** Explicit calendar dates, `YYYY-MM-DD`. Good for one-off or seasonal acts. */
  | { kind: "dates"; dates: readonly string[] };

/**
 * What time of day the activity is anchored to — drives ordering and reminders.
 * Prayer/sahri/iftaar anchors resolve against a daily PrayerTimes snapshot.
 */
export type ActivityAnchor =
  | { kind: "none" }
  | { kind: "clock"; time: string } // "HH:mm", 24h, location-local
  | { kind: "prayer"; prayer: PrayerName; offsetMinutes: number }
  | { kind: "sahri" } // pre-dawn, ends at Fajr
  | { kind: "iftaar" }; // at Maghrib

/** How completion is measured. */
export type ActivityTarget =
  | { kind: "check" } // simply done / not done
  | { kind: "count"; amount: number; unit: LocalizedText } // e.g. 100× istighfar
  | { kind: "duration"; minutes: number }; // e.g. 15 min tilawah

export interface ActivityDefinition {
  /** Stable unique id. For presets this equals `slug`. */
  readonly id: string;
  /** Human-stable key, never localised, safe for analytics & deep links. */
  readonly slug: string;
  readonly source: ActivitySource;
  readonly category: ActivityCategory;
  readonly title: LocalizedText;
  readonly description?: LocalizedText;
  readonly recurrence: Recurrence;
  readonly anchor: ActivityAnchor;
  readonly target: ActivityTarget;
  /** Minutes before the anchor to fire a reminder; omitted = no reminder. */
  readonly reminderOffsetMinutes?: number;
  /** User toggle. Disabled presets stay installed but are not scheduled. */
  readonly enabled: boolean;
  /** Tie-breaker for ordering within the same anchor (lower = earlier). */
  readonly sortHint: number;
  readonly createdAt: string; // ISO 8601
  readonly updatedAt: string; // ISO 8601
}

export type CompletionStatus = "pending" | "done" | "skipped";

/** One day's record for one activity. Keyed by (activityId, date). */
export interface ActivityCompletion {
  readonly activityId: string;
  readonly date: string; // YYYY-MM-DD, location-local
  readonly status: CompletionStatus;
  /**
   * Progress so far: count done for `count`, minutes done for `duration`,
   * 0/1 for `check`. Lets a partially-finished activity persist.
   */
  readonly progress: number;
  readonly updatedAt: string; // ISO 8601
}

/** An activity joined with its completion for a specific day. */
export interface PlannedActivity {
  readonly definition: ActivityDefinition;
  readonly completion: ActivityCompletion;
}

/** The fully resolved checklist for one day, ordered for display. */
export interface DailyPlan {
  readonly date: string; // YYYY-MM-DD
  readonly entries: readonly PlannedActivity[];
}
