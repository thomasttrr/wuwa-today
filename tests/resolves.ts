/* Whether a site link lands: its path is an app route (or a character page)
   and its hash names something that page draws. Shared by the search and
   redirect tests. */
import fs from "node:fs";
import path from "node:path";
import { guide as beginner } from "@/app/beginner/guide";
import { guide as effigy } from "@/app/calamity-effigy/guide";
import { guide as echoSets } from "@/app/echo-sets/guide";
import { guide as matrix } from "@/app/endstate-matrix/guide";
import { guide as glossary } from "@/app/glossary/guide";
import { guide as graphics } from "@/app/graphics-settings/guide";
import { guide as lahai } from "@/app/lahai-roi-blocks/guide";
import { guide as leaks } from "@/app/leaks/guide";
import { guide as solaris } from "@/app/solaris-endings/guide";
import { guide as wastes } from "@/app/whimpering-wastes/guide";
import { LIVE_INDEX } from "@/app/version/live-data";
import { PREVIEW_40_INDEX } from "@/app/version/preview-40-data";
import { characters } from "@/lib/characters";
import { bannerMeta, events, outfits } from "@/lib/data";
import { ECHO_SETS } from "@/lib/echo-sets";
import { GLOSSARY, termSlug } from "@/lib/glossary";
import { footerId, type Guide } from "@/lib/guide";
import { buildTeamsModel } from "@/lib/teams";
import { modeForHash, teamsAnchor } from "@/lib/teams-page";
import { tabHash } from "@/lib/version-page";

/** Routes with a page.tsx that aren't pages people browse: /offline is what
    public/sw.js serves with no signal (noindex, out of the sitemap, nav and
    search; tests/offline.test.ts pins it). The SEO and search checks skip them. */
export const UTILITY_ROUTES: ReadonlySet<string> = new Set(["/offline"]);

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
// Version: its tabs, the live sections the page draws today (and their old
// vo- ids), the 4.0 preview's sections.
const LIVE = LIVE_INDEX.map((r) => r.id);
const VERSION_ANCHORS = new Set([tabHash(bannerMeta.version), "4-0", ...LIVE, ...LIVE.map((id) => `vo-${id}`), ...PREVIEW_40_INDEX.map((r) => r.id)]);
const teams = buildTeamsModel();
/** A guide page's anchors: its sections, their old ids, and the footer. */
const guideAnchors = (g: Guide) => new Set([...g.sections.flatMap((s) => [s.id, ...(s.aliases ?? [])]), footerId(g) ?? "sources"]);
const BEGINNER_ANCHORS = guideAnchors(beginner);
const GUIDE_ANCHORS = new Map(
  Object.entries({
    "/calamity-effigy": effigy,
    "/endstate-matrix": matrix,
    "/graphics-settings": graphics,
    "/lahai-roi-blocks": lahai,
    "/leaks": leaks,
    "/solaris-endings": solaris,
    "/whimpering-wastes": wastes,
  }).map(([route, g]) => [route, guideAnchors(g)]),
);

/** False when the href points at a page or anchor that doesn't exist. */
export function resolves(href: string): boolean {
  const [p, hash] = href.split("#");
  const char = /^\/characters\/([^/]+)$/.exec(p);
  if (char) return slugs.has(char[1]) && (!hash || ["build", "teams", "farming", "pull-verdict"].includes(hash));
  if (!appRoutes.has(p)) return false;
  if (!hash) return true;
  if (p === "/echo-sets") return setIds.has(hash.replace(/^set-/, "")) || guideAnchors(echoSets).has(hash);
  if (p === "/glossary") return termIds.has(hash.replace(/^term-/, "")) || guideAnchors(glossary).has(hash);
  if (p === "/events") return questIds.has(hash);
  if (p === "/outfits") return outfitIds.has(hash);
  if (p === "/banners") return hash === "afford" || hash === "who" || /^phase-\d+$/.test(hash);
  if (p === "/characters") return hash === "tiers";
  if (p === "/version") return VERSION_ANCHORS.has(hash);
  if (p === "/beginner") return BEGINNER_ANCHORS.has(hash);
  if (p === "/teams") return hash === "index" || modeForHash(teamsAnchor(hash), teams) !== null;
  return GUIDE_ANCHORS.get(p)?.has(hash) ?? false;
}
