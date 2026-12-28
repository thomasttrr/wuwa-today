/* Every guide on disk, derived from the filesystem: a new
   app/<route>/guide.ts joins the checks by existing, with no list to
   update (the Tower guide sat outside the banned-character check and
   the anchor map because both lists were written by hand). */
import fs from "node:fs";
import path from "node:path";
import type { Guide } from "@/lib/guide";

const dirs = fs
  .readdirSync(path.resolve("app"), { withFileTypes: true })
  .filter((e) => e.isDirectory() && fs.existsSync(path.join("app", e.name, "guide.ts")))
  .map((e) => e.name)
  .sort();

/** Route ("/tower-of-adversity") to its guide, for every guide.ts under app/. */
export const GUIDES_BY_ROUTE: ReadonlyMap<string, Guide> = new Map(
  await Promise.all(
    dirs.map(async (dir) => {
      const mod = (await import(`@/app/${dir}/guide`)) as { guide: Guide };
      return [`/${dir}`, mod.guide] as const;
    }),
  ),
);
