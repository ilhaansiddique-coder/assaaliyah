import { PRAYER_ORDER, type PrayerName } from "../time/prayer";
import type {
  ActivityAnchor,
  ActivityCompletion,
  ActivityDefinition,
  ActivityTarget,
  DailyPlan,
  PlannedActivity,
  Weekday,
} from "./types";

/** Context the app supplies because core does not compute the Hijri calendar. */
export interface ScheduleContext {
  /** True if `date` falls within Ramadan. Drives `recurrence.kind === "ramadan"`. */
  readonly isRamadan?: boolean;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function assertDate(date: string): void {
  if (!DATE_RE.test(date)) {
    throw new RangeError(`Expected a YYYY-MM-DD date, received: ${date}`);
  }
}

/** Weekday of a `YYYY-MM-DD` string, computed in UTC to avoid TZ drift. */
export function weekdayOf(date: string): Weekday {
  assertDate(date);
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay() as Weekday;
}

function dayOfMonth(date: string): number {
  assertDate(date);
  return Number(date.slice(8, 10));
}

/**
 * Is this activity scheduled for `date`? Disabled activities are never due.
 * Pure and deterministic given `ctx`.
 */
export function isDueOn(
  definition: ActivityDefinition,
  date: string,
  ctx: ScheduleContext = {},
): boolean {
  if (!definition.enabled) return false;

  const r = definition.recurrence;
  switch (r.kind) {
    case "daily":
      return true;
    case "weekly":
      return r.weekdays.includes(weekdayOf(date));
    case "monthly":
      return r.daysOfMonth.includes(dayOfMonth(date));
    case "ramadan":
      return ctx.isRamadan === true;
    case "dates":
      return r.dates.includes(date);
  }
}

/** A fresh, untouched completion for an activity on a day. */
export function newCompletion(activityId: string, date: string): ActivityCompletion {
  assertDate(date);
  return {
    activityId,
    date,
    status: "pending",
    progress: 0,
    updatedAt: new Date().toISOString(),
  };
}

/** Has the measurable target been met (independent of explicit skip/done)? */
export function isTargetMet(target: ActivityTarget, progress: number): boolean {
  switch (target.kind) {
    case "check":
      return progress >= 1;
    case "count":
      return progress >= target.amount;
    case "duration":
      return progress >= target.minutes;
  }
}

/**
 * Canonical minute-of-day for an anchor, used only for *default* ordering when
 * real prayer times are not available. The app re-sorts with a live
 * {@link import("../time/prayer").PrayerTimes} snapshot for exact order.
 */
const NOMINAL_PRAYER_MINUTES: Readonly<Record<PrayerName, number>> = {
  fajr: 300, // ~05:00
  sunrise: 330,
  dhuhr: 750, // ~12:30
  asr: 960, // ~16:00
  maghrib: 1080, // ~18:00
  isha: 1140, // ~19:00
};

export function anchorRank(anchor: ActivityAnchor): number {
  switch (anchor.kind) {
    case "sahri":
      return 270; // pre-dawn, before Fajr
    case "iftaar":
      return NOMINAL_PRAYER_MINUTES.maghrib;
    case "prayer": {
      // Keep prayers in canonical order even with negative offsets.
      const base = NOMINAL_PRAYER_MINUTES[anchor.prayer];
      const orderBias = PRAYER_ORDER.indexOf(anchor.prayer);
      return base + anchor.offsetMinutes + orderBias / 100;
    }
    case "clock": {
      const [h, m] = anchor.time.split(":").map(Number) as [number, number];
      return h * 60 + m;
    }
    case "none":
      return Number.MAX_SAFE_INTEGER; // unscheduled items sink to the bottom
  }
}

function comparePlanned(a: PlannedActivity, b: PlannedActivity): number {
  const byAnchor = anchorRank(a.definition.anchor) - anchorRank(b.definition.anchor);
  if (byAnchor !== 0) return byAnchor;
  const byHint = a.definition.sortHint - b.definition.sortHint;
  if (byHint !== 0) return byHint;
  return a.definition.slug.localeCompare(b.definition.slug);
}

/**
 * Resolve the ordered checklist for `date`: every due, enabled activity joined
 * with its stored completion (or a fresh pending one), sorted for display.
 */
export function buildDailyPlan(
  definitions: readonly ActivityDefinition[],
  date: string,
  completions: readonly ActivityCompletion[],
  ctx: ScheduleContext = {},
): DailyPlan {
  assertDate(date);

  const byActivity = new Map<string, ActivityCompletion>();
  for (const c of completions) {
    if (c.date === date) byActivity.set(c.activityId, c);
  }

  const entries: PlannedActivity[] = [];
  for (const definition of definitions) {
    if (!isDueOn(definition, date, ctx)) continue;
    entries.push({
      definition,
      completion: byActivity.get(definition.id) ?? newCompletion(definition.id, date),
    });
  }

  entries.sort(comparePlanned);
  return { date, entries };
}
