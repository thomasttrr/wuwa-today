import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { hashId, samePageHash } from "@/lib/hash";
import { getCharacter, getCharacterByName } from "@/lib/characters";
import { banners } from "@/lib/data";
import { farmHrefs, getPrefarmGuide, prefarmGuides, prefarmHref } from "@/lib/prefarm";
import { isHttpsUrl, isSafeSitePath } from "@/lib/url";

describe("hashId", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });
  it("decodes the fragment without the #", () => {
    vi.stubGlobal("location", { hash: "#ev-card-tower%20reset" });
    expect(hashId()).toBe("ev-card-tower reset");
  });
  it("is empty for no fragment", () => {
    vi.stubGlobal("location", { hash: "" });
    expect(hashId()).toBe("");
  });
  it("is empty instead of throwing on a malformed escape", () => {
    vi.stubGlobal("location", { hash: "#%E0%A4%A" });
    expect(hashId()).toBe("");
  });
});

describe("samePageHash", () => {
  it("gives the #id of a link to a spot on the page you're on", () => {
    expect(samePageHash("/events#lollo-campaign-groundwork", "/events")).toBe("#lollo-campaign-groundwork");
    expect(samePageHash("/events#lollo-campaign-groundwork", "/events/")).toBe("#lollo-campaign-groundwork");
    expect(samePageHash("/#codes", "/")).toBe("#codes");
  });
  it("is null for a link to another page, or one with no #id", () => {
    expect(samePageHash("/news#lollo-campaign-groundwork", "/events")).toBeNull();
    expect(samePageHash("/characters/lily#build", "/characters")).toBeNull();
    expect(samePageHash("/events", "/events")).toBeNull();
    expect(samePageHash("/events#", "/events")).toBeNull();
  });
});

describe("prefarmHref", () => {
  // data/prefarm.json is empty between versions; the loop covers whatever it holds.
  it("points every pre-farm guide at its character page, at #farming when the page has that section", () => {
    for (const g of prefarmGuides) {
      const slug = g.character_slug ?? g.slug;
      const href = prefarmHref(g.slug);
      expect(getCharacter(slug), `${g.slug} → character ${slug}`).toBeDefined();
      expect(href).toBe(getCharacter(slug)!.materials ? `/characters/${slug}#farming` : `/characters/${slug}`);
    }
  });
  it("links to #farming only when the character page renders a Farming section", () => {
    expect(getCharacter("lily")?.materials).toBeTruthy();
    expect(prefarmHref("lily")).toBe("/characters/lily#farming");
    // Anna gained her Farming section at the Dec 11, 2026 broadcast, when
    // Kuro published her material list; before that she linked to the plain page.
    expect(getCharacter("anna")?.materials).toBeTruthy();
    expect(prefarmHref("anna")).toBe("/characters/anna#farming");
  });
  it("maps each cast slug to its farming link and skips unknown slugs", () => {
    const slugs = ["hiyuki", "suisui", "nobody"];
    expect(farmHrefs(slugs)).toEqual({ hiyuki: prefarmHref("hiyuki"), suisui: prefarmHref("suisui") });
  });
  it("gives no \"What to farm\" link to a slug with nothing to farm", () => {
    expect(farmHrefs(["nobody", "lily"])).toEqual({ lily: "/characters/lily#farming" });
  });
  it("falls back to the plain character page for a slug with no guide", () => {
    expect(getPrefarmGuide("no-such-character")).toBeUndefined();
    expect(prefarmHref("no-such-character")).toBe("/characters/no-such-character");
  });
});

describe("banner names resolve to characters", () => {
  // The pull planner's phase track draws a portrait per 5-star (audit M8).
  it("every 5-star on a banner maps to a character record", () => {
    for (const b of banners) {
      for (const c of b.characters.filter((x) => x.rarity === 5)) {
        expect(getCharacterByName(c.name), `${b.id}: ${c.name}`).toBeDefined();
      }
    }
  });
});

describe("home 4.0 takeover gate", () => {
  it("shows only for a pending, dated 4.0", async () => {
    const { hasV4Takeover, V4_VERSION } = await import("@/lib/v4-cast");
    expect(V4_VERSION).toBe("4.0");
    expect(hasV4Takeover({ version: "4.0", launchLabel: "Dec 22, 2026" }, true)).toBe(true);
    expect(hasV4Takeover({ version: "4.0", launchLabel: "Dec 22, 2026" }, false)).toBe(false);
    expect(hasV4Takeover({ version: "4.0" }, true)).toBe(false);
    expect(hasV4Takeover({ version: "4.1", launchLabel: "Feb 2, 2027" }, true)).toBe(false);
    expect(hasV4Takeover(null, true)).toBe(false);
  });
});

describe("URL validation and external link hygiene", () => {
  it("isHttpsUrl allows only https URLs", () => {
    expect(isHttpsUrl("https://wutheringwaves.kurogames.com/en/main")).toBe(true);
    expect(isHttpsUrl("http://example.com")).toBe(false);
    expect(isHttpsUrl("javascript:alert(1)")).toBe(false);
    expect(isHttpsUrl("//example.com")).toBe(false);
    expect(isHttpsUrl(null)).toBe(false);
  });

  it("isSafeSitePath allows only single-slash same-origin paths", () => {
    expect(isSafeSitePath("/")).toBe(true);
    expect(isSafeSitePath("/events#tower")).toBe(true);
    expect(isSafeSitePath("//evil.example")).toBe(false);
    expect(isSafeSitePath("/\\evil.example")).toBe(false);
    expect(isSafeSitePath("https://evil.example")).toBe(false);
    expect(isSafeSitePath("javascript:alert(1)")).toBe(false);
    expect(isSafeSitePath("/a\nb")).toBe(false);
  });

  it("gives every target=_blank link in app/ and components/ rel=noopener noreferrer", () => {
    const walk = (dir: string, acc: string[] = []): string[] => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walk(p, acc);
        else if (/\.(tsx|ts)$/.test(e.name)) acc.push(p);
      }
      return acc;
    };
    for (const file of [...walk("app"), ...walk("components")]) {
      const src = fs.readFileSync(file, "utf8");
      for (const m of src.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) {
        expect(m[0], file).toMatch(/\brel="noopener noreferrer"/);
      }
    }
  });
});
