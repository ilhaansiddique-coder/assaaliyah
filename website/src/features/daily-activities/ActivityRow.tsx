"use client";

import {
  type LocaleCode,
  type PlannedActivity,
  isTargetMet,
  resolveText,
} from "@/domain";

import { CATEGORY_LABEL, UI } from "./strings";

interface Props {
  planned: PlannedActivity;
  locale: LocaleCode;
  /** Report a new progress value; the screen persists & recomputes status. */
  onProgress: (activityId: string, progress: number) => void;
}

export function ActivityRow({ planned, locale, onProgress }: Props) {
  const { definition, completion } = planned;
  const { target } = definition;
  const met = isTargetMet(target, completion.progress);

  function control() {
    if (target.kind === "check") {
      return (
        <button
          type="button"
          className={`btn ${met ? "btn-done" : "btn-primary"}`}
          onClick={() => onProgress(definition.id, met ? 0 : 1)}
        >
          {met ? resolveText(UI.undo, locale) : resolveText(UI.markDone, locale)}
        </button>
      );
    }

    if (target.kind === "count") {
      return (
        <div className="stepper">
          <button
            type="button"
            className="btn btn-step"
            aria-label="decrease"
            onClick={() => onProgress(definition.id, Math.max(0, completion.progress - 1))}
          >
            −
          </button>
          <span className="stepper-value">
            {completion.progress} / {target.amount} {resolveText(target.unit, locale)}
          </span>
          <button
            type="button"
            className="btn btn-step"
            aria-label="increase"
            onClick={() =>
              onProgress(definition.id, Math.min(target.amount, completion.progress + 1))
            }
          >
            +
          </button>
        </div>
      );
    }

    // duration
    return (
      <div className="stepper">
        <span className="stepper-value">
          {completion.progress} / {target.minutes} min
        </span>
        <button
          type="button"
          className="btn btn-step"
          onClick={() =>
            onProgress(definition.id, Math.min(target.minutes, completion.progress + 5))
          }
        >
          +5
        </button>
        <button
          type="button"
          className={`btn ${met ? "btn-done" : "btn-primary"}`}
          onClick={() => onProgress(definition.id, met ? 0 : target.minutes)}
        >
          {met ? resolveText(UI.undo, locale) : resolveText(UI.done, locale)}
        </button>
      </div>
    );
  }

  return (
    <li className={`activity ${met ? "is-done" : ""}`}>
      <div className="activity-main">
        <div className="activity-title">{resolveText(definition.title, locale)}</div>
        {definition.description ? (
          <div className="activity-desc">{resolveText(definition.description, locale)}</div>
        ) : null}
        <div className="activity-chips">
          <span className={`chip chip-${definition.category}`}>
            {resolveText(CATEGORY_LABEL[definition.category], locale)}
          </span>
          <span className="chip chip-source">
            {resolveText(
              definition.source === "preset" ? UI.preset : UI.custom,
              locale,
            )}
          </span>
        </div>
      </div>
      <div className="activity-action">{control()}</div>
    </li>
  );
}
