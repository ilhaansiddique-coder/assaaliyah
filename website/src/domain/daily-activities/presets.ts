import { localized } from "../i18n/text";
import type {
  ActivityAnchor,
  ActivityCategory,
  ActivityDefinition,
  ActivityTarget,
  Recurrence,
} from "./types";

/**
 * The curated activity catalogue shipped with the app.
 *
 * These are `source: "preset"` — installed for every user, toggleable but not
 * editable. The user's own `source: "custom"` activities live only in storage.
 * Slugs are stable and double as ids; never rename one (analytics & sync key).
 */

/** Frozen timestamp for presets — they are not "created" per user. */
const PRESET_TS = "2026-01-01T00:00:00.000Z";

const after = (
  prayer: "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha",
  offsetMinutes: number,
): ActivityAnchor => ({ kind: "prayer", prayer, offsetMinutes });

const at = (prayer: "fajr" | "dhuhr" | "asr" | "maghrib" | "isha"): ActivityAnchor =>
  ({ kind: "prayer", prayer, offsetMinutes: 0 });

const CHECK: ActivityTarget = { kind: "check" };
const minutes = (n: number): ActivityTarget => ({ kind: "duration", minutes: n });
const times = (n: number, bn: string, en: string, ar: string): ActivityTarget => ({
  kind: "count",
  amount: n,
  unit: localized(bn, en, ar),
});

let order = 0;
function preset(
  slug: string,
  category: ActivityCategory,
  title: readonly [bn: string, en: string, ar: string],
  recurrence: Recurrence,
  anchor: ActivityAnchor,
  target: ActivityTarget,
  opts: { enabled?: boolean; reminderOffsetMinutes?: number; description?: readonly [string, string, string] } = {},
): ActivityDefinition {
  return {
    id: slug,
    slug,
    source: "preset",
    category,
    title: localized(title[0], title[1], title[2]),
    ...(opts.description
      ? { description: localized(opts.description[0], opts.description[1], opts.description[2]) }
      : {}),
    recurrence,
    anchor,
    target,
    ...(opts.reminderOffsetMinutes !== undefined
      ? { reminderOffsetMinutes: opts.reminderOffsetMinutes }
      : {}),
    enabled: opts.enabled ?? true,
    sortHint: order++,
    createdAt: PRESET_TS,
    updatedAt: PRESET_TS,
  };
}

const DAILY: Recurrence = { kind: "daily" };
const RAMADAN: Recurrence = { kind: "ramadan" };

export const PRESET_ACTIVITIES: readonly ActivityDefinition[] = [
  // ── Salah (the five fard + voluntary) ──────────────────────────────────────
  preset("salah-fajr", "salah", ["ফজরের নামাজ", "Fajr prayer", "صلاة الفجر"], DAILY, at("fajr"), CHECK, { reminderOffsetMinutes: 0 }),
  preset("salah-dhuhr", "salah", ["যোহরের নামাজ", "Dhuhr prayer", "صلاة الظهر"], DAILY, at("dhuhr"), CHECK, { reminderOffsetMinutes: 0 }),
  preset("salah-asr", "salah", ["আসরের নামাজ", "Asr prayer", "صلاة العصر"], DAILY, at("asr"), CHECK, { reminderOffsetMinutes: 0 }),
  preset("salah-maghrib", "salah", ["মাগরিবের নামাজ", "Maghrib prayer", "صلاة المغرب"], DAILY, at("maghrib"), CHECK, { reminderOffsetMinutes: 0 }),
  preset("salah-isha", "salah", ["এশার নামাজ", "Isha prayer", "صلاة العشاء"], DAILY, at("isha"), CHECK, { reminderOffsetMinutes: 0 }),
  preset("salah-tahajjud", "salah", ["তাহাজ্জুদ", "Tahajjud", "صلاة التهجد"], DAILY, after("fajr", -90), CHECK, { enabled: false }),

  // ── Quran: tilawah & hifz ──────────────────────────────────────────────────
  preset(
    "quran-tilawah",
    "quran",
    ["কুরআন তিলাওয়াত", "Quran recitation", "تلاوة القرآن"],
    DAILY,
    after("fajr", 20),
    minutes(15),
    { description: ["প্রতিদিন কুরআন তিলাওয়াত করুন", "Recite the Quran every day", "اقرأ القرآن كل يوم"] },
  ),
  preset("hifz-revise", "quran", ["হিফজ পুনরাবৃত্তি", "Hifz revision", "مراجعة الحفظ"], DAILY, after("fajr", 40), minutes(10)),
  preset("hifz-new", "quran", ["নতুন আয়াত মুখস্থ", "Memorise new verse", "حفظ آية جديدة"], DAILY, after("fajr", 55), times(1, "আয়াত", "verse", "آية")),
  preset("surah-kahf", "quran", ["সূরা কাহাফ (জুমাবার)", "Surah Al-Kahf (Friday)", "سورة الكهف (الجمعة)"], { kind: "weekly", weekdays: [5] }, { kind: "none" }, CHECK),

  // ── Hadith & learning ──────────────────────────────────────────────────────
  preset("hadith-of-day", "hadith", ["আজকের হাদিস", "Hadith of the day", "حديث اليوم"], DAILY, { kind: "none" }, CHECK),
  preset("arabic-lesson", "learning", ["আরবি পাঠ (AI)", "Arabic lesson (AI)", "درس العربية (ذكاء اصطناعي)"], DAILY, { kind: "none" }, minutes(10)),
  preset("tafsir-reading", "learning", ["তাফসির পাঠ", "Tafsir reading", "قراءة التفسير"], DAILY, { kind: "none" }, CHECK, { enabled: false }),

  // ── Dhikr & dua ────────────────────────────────────────────────────────────
  preset("morning-adhkar", "dhikr", ["সকালের জিকির", "Morning adhkar", "أذكار الصباح"], DAILY, after("fajr", 10), CHECK),
  preset("evening-adhkar", "dhikr", ["সন্ধ্যার জিকির", "Evening adhkar", "أذكار المساء"], DAILY, after("asr", 30), CHECK),
  preset("istighfar", "dhikr", ["ইস্তিগফার", "Istighfar", "الاستغفار"], DAILY, { kind: "none" }, times(100, "বার", "times", "مرة")),
  preset("salawat", "dhikr", ["দরুদ শরীফ", "Salawat", "الصلاة على النبي"], DAILY, { kind: "none" }, times(100, "বার", "times", "مرة")),
  preset("dua-before-sleep", "dua", ["ঘুমানোর আগের দোয়া", "Dua before sleep", "دعاء قبل النوم"], DAILY, { kind: "clock", time: "22:00" }, CHECK),

  // ── Charity ────────────────────────────────────────────────────────────────
  preset("sadaqah", "charity", ["সদকা", "Sadaqah", "الصدقة"], DAILY, { kind: "none" }, CHECK, { enabled: false }),

  // ── Fasting (siam) — Ramadan-only by default ───────────────────────────────
  preset("fast-niyyah", "fasting", ["রোজার নিয়ত", "Fast intention (niyyah)", "نية الصيام"], RAMADAN, { kind: "sahri" }, CHECK),
  preset("sahri", "fasting", ["সাহরি", "Sahri (suhoor)", "السحور"], RAMADAN, { kind: "sahri" }, CHECK, { reminderOffsetMinutes: 45 }),
  preset("iftaar", "fasting", ["ইফতার", "Iftaar", "الإفطار"], RAMADAN, { kind: "iftaar" }, CHECK, { reminderOffsetMinutes: 10 }),
  preset("taraweeh", "fasting", ["তারাবিহ", "Taraweeh", "صلاة التراويح"], RAMADAN, after("isha", 20), CHECK),
  preset("mon-thu-fast", "fasting", ["সোম/বৃহস্পতি রোজা", "Mon/Thu voluntary fast", "صيام الإثنين والخميس"], { kind: "weekly", weekdays: [1, 4] }, { kind: "sahri" }, CHECK, { enabled: false }),
];

/** Look up a preset by its stable slug. */
export function findPreset(slug: string): ActivityDefinition | undefined {
  return PRESET_ACTIVITIES.find((a) => a.slug === slug);
}
