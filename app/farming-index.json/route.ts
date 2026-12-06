import { buildFarmingIndex } from "@/lib/farming-index";

// Emitted as a static file by `output: "export"`; Home fetches it only when
// the visitor has pinned at least one Resonator to "Currently building".
export const dynamic = "force-static";

export function GET() {
  return Response.json(buildFarmingIndex());
}
