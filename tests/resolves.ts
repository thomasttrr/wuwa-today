/* Whether a site link lands: its path is an app route (or a character page)
   and its hash names something that page draws. Shared by the search and
   redirect tests. */
import fs from "node:fs";
import path from "node:path";
import { guide as beginner } from "@/app/beginner/guide";
import { PREVIEW_40_INDEX } from "@/app/version/preview-40-data";
import { characters } from "@/lib/characters";
import { bannerMeta, events, outfits } from "@/lib/data";
import { ECHO_SETS } from "@/lib/echo-sets";
import { GLOSSARY, termSlug } from "@/lib/glossary";
import { tabHash } from "@/lib/version-page";

/** Every static route under app/ with a page.tsx. */
export const appRoutes = new Set<string>();
(function walk(dir: string, route: string) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!ent.isDirectory()) {
      if (ent.name === "page.tsx") appRoutes.add(route || "/");
      continue;
    }
    if (ent.name.startsWith("[") || ent.name.startsWith("(") || ent.name.startsWith("_")) continue;
    walk(path.join(dir, ent.name), `${route}/${ent.name}`);
  }
})(path.resolve("app"), "");

const slugs = new Set(characters.map((c) => c.slug));
// Only quest events have a row on /events to land on.
const questIds = new Set(events.filter((e) => e.quest).map((e) => e.id));
const outfitIds = new Set(outfits.map((o) => o.id));
const setIds = new Set(ECHO_SETS.map((s) => s.id));
const termIds = new Set(GLOSSARY.flatMap((g) => g.terms.map(([t]) => termSlug(t))));
// Version: its tabs, the live sections (and their old vo- ids), the 4.0 preview's sections.
const LIVE = ["launch", "new", "banners", "changes", "events", "codes", "cosmetics"];
const VERSION_ANCHORS = new Set([tabHash(bannerMeta.version), "4-0", ...LIVE, ...LIVE.map((id) => `vo-${id}`), ...PREVIEW_40_INDEX.map((r) => r.id)]);
const BEGINNER_ANCHORS = new Set(beginner.sections.flatMap((s) => [s.id, ...(s.aliases ?? [])]));

/** False when the href points at a page or anchor that doesn't exist. */
export function resolves(href: string): boolean {
  const [p, hash] = href.split("#");
  const char = /^\/characters\/([^/]+)$/.exec(p);
  if (char) return slugs.has(char[1]) && (!hash || ["build", "teams", "farming", "pull-verdict"].includes(hash));
  if (!appRoutes.has(p)) return false;
  if (!hash) return true;
  if (p === "/echo-sets") return setIds.has(hash.replace(/^set-/, ""));
  if (p === "/glossary") return termIds.has(hash.replace(/^term-/, ""));
  if (p === "/events") return questIds.has(hash);
  if (p === "/outfits") return outfitIds.has(hash);
  if (p === "/banners") return hash === "afford" || hash === "who" || /^phase-\d+$/.test(hash);
  if (p === "/characters") return hash === "tiers";
  if (p === "/version") return VERSION_ANCHORS.has(hash);
  if (p === "/beginner") return BEGINNER_ANCHORS.has(hash);
  return false;
}
