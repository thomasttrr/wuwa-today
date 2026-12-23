import fs from "node:fs";
import { describe, expect, it } from "vitest";

/* Improvement #8, the Dec 2026 tier recheck: the list matched Game8's Dec 3
   update, and Game8, Prydwen and wuthering.gg split only on these three
   (both other sites lower). Tom: "Go with Prydwen" (T3 = B, T4 = C). */

const list = JSON.parse(fs.readFileSync("data/tier-list.json", "utf8"));
const tierOf = (slug: string) => list.tiers.find((t: { members: { slug: string }[] }) => t.members.some((m) => m.slug === slug))?.tier;
const badge = (slug: string) => JSON.parse(fs.readFileSync(`data/characters/${slug}.json`, "utf8")).tier_badge;

describe("the December tier recheck", () => {
  it.each([
    ["baizhi", "B"],
    ["calcharo", "C"],
    ["havoc-rover", "C"],
  ])("puts %s in %s, on the list and on the character's badge", (slug, tier) => {
    expect(tierOf(slug)).toBe(tier);
    expect(badge(slug).tier).toBe(tier);
    expect(badge(slug).note).toMatch(/Prydwen/);
  });

  it("is stamped as re-checked in December", () => {
    expect(list.updatedAt).toBe("2026-12-22");
    expect(list.note).toMatch(/December 22, 2026/);
  });
});
