import type { NextRequest } from "next/server";

import type {
  ActivityAnchor,
  ActivityCategory,
  ActivityTarget,
  LocalizedText,
  Recurrence,
} from "@/domain";
import { fail, ok, requireParam } from "@/lib/api";
import { toActivityDefinition } from "@/lib/activity-mapping";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface CreateCustomActivityInput {
  userId: string;
  slug: string;
  category: ActivityCategory;
  title: LocalizedText;
  description?: LocalizedText;
  recurrence: Recurrence;
  anchor: ActivityAnchor;
  target: ActivityTarget;
  reminderOffsetMinutes?: number;
  enabled?: boolean;
  sortHint?: number;
}

/** GET /api/activities/custom?userId=… — a user's custom activities. */
export async function GET(req: NextRequest) {
  const userId = requireParam(req.nextUrl.searchParams, "userId");
  if (typeof userId !== "string") return userId;

  const rows = await prisma.customActivity.findMany({
    where: { userId },
    orderBy: { sortHint: "asc" },
  });
  return ok(rows.map(toActivityDefinition));
}

/** POST /api/activities/custom — create a custom activity. */
export async function POST(req: NextRequest) {
  let body: CreateCustomActivityInput;
  try {
    body = (await req.json()) as CreateCustomActivityInput;
  } catch {
    return fail("Invalid JSON body");
  }

  const required = ["userId", "slug", "category", "title", "recurrence", "anchor", "target"] as const;
  for (const key of required) {
    if (body[key] === undefined || body[key] === null) {
      return fail(`Missing required field: ${key}`);
    }
  }

  try {
    const row = await prisma.customActivity.create({
      data: {
        userId: body.userId,
        slug: body.slug,
        category: body.category,
        title: body.title,
        description: body.description ?? undefined,
        recurrence: body.recurrence,
        anchor: body.anchor,
        target: body.target,
        reminderOffsetMinutes: body.reminderOffsetMinutes ?? null,
        enabled: body.enabled ?? true,
        sortHint: body.sortHint ?? 10_000,
      },
    });
    return ok(toActivityDefinition(row), { status: 201 });
  } catch {
    return fail("Could not create activity (duplicate slug for this user?)", 409);
  }
}
