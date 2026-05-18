import assert from "node:assert/strict";
import { test } from "node:test";

import { PRESET_ACTIVITIES, findPreset } from "./presets";
import {
  buildDailyPlan,
  isDueOn,
  isTargetMet,
  newCompletion,
  weekdayOf,
} from "./schedule";
import type { ActivityCompletion } from "./types";

// 2024-01-01 is a Monday (UTC); 2024-01-05 is the following Friday.
test("weekdayOf is UTC-stable", () => {
  assert.equal(weekdayOf("2024-01-01"), 1);
  assert.equal(weekdayOf("2024-01-05"), 5);
});

test("daily presets are due every day", () => {
  const fajr = findPreset("salah-fajr");
  assert.ok(fajr);
  assert.equal(isDueOn(fajr, "2024-01-01"), true);
  assert.equal(isDueOn(fajr, "2024-06-15"), true);
});

test("weekly Surah Al-Kahf is due only on Friday", () => {
  const kahf = findPreset("surah-kahf");
  assert.ok(kahf);
  assert.equal(isDueOn(kahf, "2024-01-05"), true); // Friday
  assert.equal(isDueOn(kahf, "2024-01-01"), false); // Monday
});

test("ramadan presets require ramadan context", () => {
  const sahri = findPreset("sahri");
  assert.ok(sahri);
  assert.equal(isDueOn(sahri, "2024-03-15"), false);
  assert.equal(isDueOn(sahri, "2024-03-15", { isRamadan: true }), true);
});

test("disabled presets are never due", () => {
  const tahajjud = findPreset("salah-tahajjud"); // shipped disabled
  assert.ok(tahajjud);
  assert.equal(tahajjud.enabled, false);
  assert.equal(isDueOn(tahajjud, "2024-01-01"), false);
});

test("isTargetMet honours each target kind", () => {
  assert.equal(isTargetMet({ kind: "check" }, 0), false);
  assert.equal(isTargetMet({ kind: "check" }, 1), true);
  assert.equal(isTargetMet({ kind: "count", amount: 100, unit: { bn: "", en: "x", ar: "" } }, 99), false);
  assert.equal(isTargetMet({ kind: "count", amount: 100, unit: { bn: "", en: "x", ar: "" } }, 100), true);
  assert.equal(isTargetMet({ kind: "duration", minutes: 15 }, 15), true);
});

test("buildDailyPlan joins completions and orders by anchor", () => {
  const date = "2024-01-01"; // Monday, not Ramadan
  const done: ActivityCompletion = {
    ...newCompletion("salah-fajr", date),
    status: "done",
    progress: 1,
  };

  const plan = buildDailyPlan(PRESET_ACTIVITIES, date, [done]);

  // No Ramadan-only or disabled or Friday-only items leak in.
  const slugs = plan.entries.map((e) => e.definition.slug);
  assert.ok(slugs.includes("salah-fajr"));
  assert.ok(!slugs.includes("sahri"));
  assert.ok(!slugs.includes("surah-kahf"));
  assert.ok(!slugs.includes("salah-tahajjud"));

  // Fajr precedes Dhuhr precedes Isha (anchor ordering).
  const iFajr = slugs.indexOf("salah-fajr");
  const iDhuhr = slugs.indexOf("salah-dhuhr");
  const iIsha = slugs.indexOf("salah-isha");
  assert.ok(iFajr < iDhuhr && iDhuhr < iIsha);

  // The supplied completion is attached, not a fresh pending one.
  const fajrEntry = plan.entries.find((e) => e.definition.slug === "salah-fajr");
  assert.equal(fajrEntry?.completion.status, "done");
});
