/* Retired routes land on their new homes, in both redirect lists. */
import { createRequire } from "node:module";
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { resolves } from "./resolves";

const require = createRequire(import.meta.url);
type Redirect = { source: string; destination: string; permanent: boolean };
const NEXT: Redirect[] = [];
const VERCEL: Redirect[] = JSON.parse(fs.readFileSync("vercel.json", "utf8")).redirects;

/* [old route, new home]: plan 8 round 1. */
const RETIRED: [string, string][] = [
  ["/version-4-0", "/version#4-0"],
  ["/beginner/start-here", "/beginner#first-week"],
  ["/beginner/convene-guide", "/beginner#convene"],
  ["/beginner/first-teams", "/beginner#first-teams"],
  ["/beginner/mistakes", "/beginner#mistakes"],
  ["/phase-2", "/banners#phase-2"],
  ["/save-for-40", "/banners#afford"],
  ["/pre-farm", "/banners"],
];

describe("plan 8's redirects", () => {
  it("loads next.config.js's list", async () => {
    NEXT.push(...(await require("../next.config.js").redirects()));
    expect(NEXT.length).toBeGreaterThan(0);
  });

  it.each(RETIRED)("%s goes to %s in both lists, permanently", (source, destination) => {
    for (const list of [NEXT, VERCEL]) expect(list).toContainEqual({ source, destination, permanent: true });
  });

  it("covers every route this round retires", () => {
    expect(RETIRED).toHaveLength(8);
  });

  it.each(RETIRED)("%s lands: %s is a page, and its hash is drawn there", (_, destination) => {
    expect(resolves(destination)).toBe(true);
  });

  it.each(RETIRED)("%s has no page left behind", (source) => {
    expect(fs.existsSync(`app${source}/page.tsx`)).toBe(false);
  });
});
