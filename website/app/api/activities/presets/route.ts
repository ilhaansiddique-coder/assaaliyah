import { PRESET_ACTIVITIES } from "@/domain";
import { ok } from "@/lib/api";

// Preset catalogue is code-defined and identical for everyone, so it can be
// cached aggressively. The Flutter app fetches this once and caches locally.
export const dynamic = "force-static";

export function GET() {
  return ok(PRESET_ACTIVITIES);
}
