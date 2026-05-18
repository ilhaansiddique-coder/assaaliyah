import type { CustomActivity, Completion } from "@prisma/client";

import type {
  ActivityAnchor,
  ActivityCategory,
  ActivityCompletion,
  ActivityDefinition,
  ActivityTarget,
  CompletionStatus,
  LocalizedText,
  Recurrence,
} from "@/domain";

/**
 * Translate between Prisma rows and the shared domain model.
 *
 * The domain shape is the contract every client (web UI, Flutter app) speaks,
 * so the API always emits domain objects — never raw Prisma rows.
 */

export function toActivityDefinition(row: CustomActivity): ActivityDefinition {
  return {
    id: row.id,
    slug: row.slug,
    source: "custom",
    category: row.category as ActivityCategory,
    title: row.title as unknown as LocalizedText,
    ...(row.description
      ? { description: row.description as unknown as LocalizedText }
      : {}),
    recurrence: row.recurrence as unknown as Recurrence,
    anchor: row.anchor as unknown as ActivityAnchor,
    target: row.target as unknown as ActivityTarget,
    ...(row.reminderOffsetMinutes !== null
      ? { reminderOffsetMinutes: row.reminderOffsetMinutes }
      : {}),
    enabled: row.enabled,
    sortHint: row.sortHint,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function toActivityCompletion(row: Completion): ActivityCompletion {
  return {
    activityId: row.activityId,
    date: row.date,
    status: row.status as CompletionStatus,
    progress: row.progress,
    updatedAt: row.updatedAt.toISOString(),
  };
}
