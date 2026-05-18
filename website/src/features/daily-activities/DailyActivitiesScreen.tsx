"use client";

import { useEffect, useMemo, useState } from "react";

import {
  type ActivityCategory,
  type ActivityCompletion,
  type ActivityDefinition,
  LOCALE_ORDER,
  LOCALES,
  type LocaleCode,
  PRESET_ACTIVITIES,
  buildDailyPlan,
  directionOf,
  isTargetMet,
  localized,
  resolveText,
} from "@/domain";

import {
  getCustomActivities,
  getCompletionsForDate,
  getPrefs,
  getPresetOverrides,
  saveCustomActivities,
  setPrefs,
  setPresetOverride,
  upsertCompletion,
} from "@/lib/storage";

import { ActivityRow } from "./ActivityRow";
import { CATEGORY_LABEL, UI } from "./strings";

/** Local calendar date as YYYY-MM-DD (matches how completions are keyed). */
function todayKey(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

const ADDABLE_CATEGORIES: ActivityCategory[] = [
  "quran",
  "hadith",
  "dhikr",
  "dua",
  "learning",
  "charity",
  "custom",
];

export function DailyActivitiesScreen() {
  const date = useMemo(todayKey, []);

  // Render defaults on the server; hydrate from storage after mount so SSR
  // markup matches the first client paint (no hydration mismatch).
  const [ready, setReady] = useState(false);
  const [locale, setLocale] = useState<LocaleCode>("bn");
  const [isRamadan, setIsRamadan] = useState(false);
  const [custom, setCustom] = useState<ActivityDefinition[]>([]);
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const [completions, setCompletions] = useState<Record<string, ActivityCompletion>>({});
  const [showAdd, setShowAdd] = useState(false);
  const [showManage, setShowManage] = useState(false);

  useEffect(() => {
    const prefs = getPrefs();
    setLocale(prefs.locale);
    setIsRamadan(prefs.isRamadan);
    setCustom(getCustomActivities());
    setOverrides(getPresetOverrides());
    const map: Record<string, ActivityCompletion> = {};
    for (const c of getCompletionsForDate(date)) map[c.activityId] = c;
    setCompletions(map);
    setReady(true);
  }, [date]);

  useEffect(() => {
    if (ready) document.documentElement.dir = directionOf(locale);
  }, [locale, ready]);

  const definitions = useMemo<ActivityDefinition[]>(() => {
    const presets = PRESET_ACTIVITIES.map((p) =>
      p.slug in overrides ? { ...p, enabled: overrides[p.slug] as boolean } : p,
    );
    return [...presets, ...custom];
  }, [overrides, custom]);

  const plan = useMemo(
    () => buildDailyPlan(definitions, date, Object.values(completions), { isRamadan }),
    [definitions, date, completions, isRamadan],
  );

  const total = plan.entries.length;
  const completed = plan.entries.filter(
    (e) =>
      e.completion.status === "done" ||
      isTargetMet(e.definition.target, e.completion.progress),
  ).length;

  function persistLocale(next: LocaleCode) {
    setLocale(next);
    setPrefs({ locale: next, isRamadan });
  }
  function persistRamadan(next: boolean) {
    setIsRamadan(next);
    setPrefs({ locale, isRamadan: next });
  }

  function handleProgress(activityId: string, progress: number) {
    const def = definitions.find((d) => d.id === activityId);
    if (!def) return;
    const status = isTargetMet(def.target, progress)
      ? ("done" as const)
      : ("pending" as const);
    const next: ActivityCompletion = {
      activityId,
      date,
      status,
      progress,
      updatedAt: new Date().toISOString(),
    };
    upsertCompletion(next);
    setCompletions((prev) => ({ ...prev, [activityId]: next }));
  }

  function togglePreset(slug: string, enabled: boolean) {
    setPresetOverride(slug, enabled);
    setOverrides((prev) => ({ ...prev, [slug]: enabled }));
  }

  function removeCustom(id: string) {
    const next = custom.filter((c) => c.id !== id);
    setCustom(next);
    saveCustomActivities(next);
  }

  function addCustom(title: string, category: ActivityCategory) {
    const trimmed = title.trim();
    if (!trimmed) return;
    const now = new Date().toISOString();
    const def: ActivityDefinition = {
      id: `custom-${Date.now()}`,
      slug: `custom-${Date.now()}`,
      source: "custom",
      category,
      // MVP: user types one language; mirror it so it always renders.
      title: localized(trimmed, trimmed, trimmed),
      recurrence: { kind: "daily" },
      anchor: { kind: "none" },
      target: { kind: "check" },
      enabled: true,
      sortHint: 10_000,
      createdAt: now,
      updatedAt: now,
    };
    const next = [...custom, def];
    setCustom(next);
    saveCustomActivities(next);
    setShowAdd(false);
  }

  if (!ready) {
    return (
      <main className="container" suppressHydrationWarning>
        <p className="muted">…</p>
      </main>
    );
  }

  return (
    <main className="container" dir={directionOf(locale)}>
      <header className="topbar">
        <div>
          <h1>{resolveText(UI.appName, locale)}</h1>
          <p className="muted">{resolveText(UI.tagline, locale)}</p>
        </div>
        <div className="lang-switch" role="group" aria-label={resolveText(UI.language, locale)}>
          {LOCALE_ORDER.map((code) => (
            <button
              key={code}
              type="button"
              className={`chip ${code === locale ? "chip-active" : ""}`}
              onClick={() => persistLocale(code)}
            >
              {LOCALES[code].nativeName}
            </button>
          ))}
        </div>
      </header>

      <section className="summary">
        <div>
          <strong>{resolveText(UI.today, locale)}</strong> · {date}
        </div>
        <div className="progress">
          {completed} / {total} {resolveText(UI.progressOf, locale)}
        </div>
      </section>

      <div className="toolbar">
        <label className="switch">
          <input
            type="checkbox"
            checked={isRamadan}
            onChange={(e) => persistRamadan(e.target.checked)}
          />
          {resolveText(UI.ramadanMode, locale)}
        </label>
        <div className="toolbar-actions">
          <button type="button" className="btn btn-ghost" onClick={() => setShowManage((v) => !v)}>
            {resolveText(UI.manage, locale)}
          </button>
          <button type="button" className="btn btn-primary" onClick={() => setShowAdd((v) => !v)}>
            {resolveText(UI.addActivity, locale)}
          </button>
        </div>
      </div>

      {showAdd ? <AddForm locale={locale} onAdd={addCustom} onCancel={() => setShowAdd(false)} /> : null}

      {showManage ? (
        <section className="manage card">
          {PRESET_ACTIVITIES.map((p) => {
            const enabled = p.slug in overrides ? (overrides[p.slug] as boolean) : p.enabled;
            return (
              <label key={p.slug} className="manage-row">
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) => togglePreset(p.slug, e.target.checked)}
                />
                <span>{resolveText(p.title, locale)}</span>
                <span className={`chip chip-${p.category}`}>
                  {resolveText(CATEGORY_LABEL[p.category], locale)}
                </span>
              </label>
            );
          })}
          {custom.map((c) => (
            <div key={c.id} className="manage-row">
              <span className="chip chip-source">{resolveText(UI.custom, locale)}</span>
              <span>{resolveText(c.title, locale)}</span>
              <button type="button" className="btn btn-ghost" onClick={() => removeCustom(c.id)}>
                {resolveText(UI.remove, locale)}
              </button>
            </div>
          ))}
        </section>
      ) : null}

      {plan.entries.length === 0 ? (
        <p className="muted empty">{resolveText(UI.noActivities, locale)}</p>
      ) : (
        <ul className="activity-list">
          {plan.entries.map((entry) => (
            <ActivityRow
              key={entry.definition.id}
              planned={entry}
              locale={locale}
              onProgress={handleProgress}
            />
          ))}
        </ul>
      )}
    </main>
  );
}

function AddForm({
  locale,
  onAdd,
  onCancel,
}: {
  locale: LocaleCode;
  onAdd: (title: string, category: ActivityCategory) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ActivityCategory>("custom");

  return (
    <form
      className="card add-form"
      onSubmit={(e) => {
        e.preventDefault();
        onAdd(title, category);
      }}
    >
      <label>
        {resolveText(UI.titleField, locale)}
        <input value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
      </label>
      <label>
        {resolveText(UI.categoryField, locale)}
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as ActivityCategory)}
        >
          {ADDABLE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {resolveText(CATEGORY_LABEL[c], locale)}
            </option>
          ))}
        </select>
      </label>
      <div className="add-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          {resolveText(UI.cancel, locale)}
        </button>
        <button type="submit" className="btn btn-primary">
          {resolveText(UI.save, locale)}
        </button>
      </div>
    </form>
  );
}
