import type { NextRequest } from "next/server";

import type { CompletionStatus } from "@/domain";
import { fail, ok, requireParam } from "@/lib/api";
import { toActivityCompletion } from "@/lib/activity-mapping";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface UpsertCompletionInput {
  userId: string;
  activityId: string;
  date: string; // YYYY-MM-DD
  status: CompletionStatus;
  progress: number;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** GET /api/completions?userId=…&date=YYYY-MM-DD (date optional). */
export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const userId = requireParam(params, "userId");
  if (typeof userId !== "string") return userId;

  const date = params.get("date") ?? undefined;
  if (date && !DATE_RE.test(date)) return fail("date must be YYYY-MM-DD");

  const rows = await prisma.completion.findMany({
    where: { userId, ...(date ? { date } : {}) },
  });
  return ok(rows.map(toActivityCompletion));
}

/** POST /api/completions — upsert one (userId, activityId, date) record. */
export async function POST(req: NextRequest) {
  let body: UpsertCompletionInput;
  try {
    body = (await req.json()) as UpsertCompletionInput;
  } catch {
    return fail("Invalid JSON body");
  }

  if (!body.userId || !body.activityId || !body.date) {
    return fail("userId, activityId and date are required");
  }
  if (!DATE_RE.test(body.date)) return fail("date must be YYYY-MM-DD");

  const status: CompletionStatus = body.status ?? "pending";
  const progress = Number.isFinite(body.progress) ? body.progress : 0;

  const row = await prisma.completion.upsert({
    where: {
      userId_activityId_date: {
        userId: body.userId,
        activityId: body.activityId,
        date: body.date,
      },
    },
    create: {
      userId: body.userId,
      activityId: body.activityId,
      date: body.date,
      status,
      progress,
    },
    update: { status, progress },
  });
  return ok(toActivityCompletion(row));
}
