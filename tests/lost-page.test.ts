import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { lostLinks } from "../lib/nav";
import { rules } from "./css-rules";

describe("the 404 and error pages", () => {
  it("offer the five dock pages with their hints", () => {
    expect(lostLinks().map((l) => l.label)).toEqual(["Home", "Banners", "Events", "News", "Characters"]);
    expect(lostLinks()[0]).toEqual({ href: "/", label: "Home", hint: "Banners, codes, resets" });
  });

  it("use the guide look, not the old one", () => {
    for (const f of ["app/not-found.tsx", "app/error.tsx"]) {
      const src = fs.readFileSync(f, "utf8");
      expect(src, f).toMatch(/<LostPage/);
      expect(src, f).not.toMatch(/className="(nf|lede|nf-links|rs-btn)"/);
      expect(src, f).not.toMatch(/[—·→]/);
    }
    expect(fs.readFileSync("app/error.tsx", "utf8")).toMatch(/retry=\{/);
    const lost = fs.readFileSync("components/LostPage.tsx", "utf8");
    expect(lost).toMatch(/openSiteSearch\(\)/);
    expect(lost).toMatch(/className="lost"/);
    expect(lost).not.toMatch(/[—·→]/);
  });

  // Next bundles a root not-found's CSS into every page, so the 404's sheet
  // must not touch anything else: guide-select.css there reordered the cascade.
  it("keep their styles to themselves", () => {
    for (const f of ["app/not-found.tsx", "app/error.tsx"]) {
      const src = fs.readFileSync(f, "utf8");
      expect(src, f).toMatch(/import "\.\/lost\.css"/);
      expect(src, f).not.toMatch(/guide-select\.css/);
    }
    for (const r of rules("app/lost.css"))
      for (const sel of r.selectors) expect(sel).toMatch(/^(body\.rs |main:has\()?\.lost\b/);
    expect(fs.readFileSync("app/guide-select.css", "utf8")).not.toMatch(/\.lost\b/);
  });

  it("let the Shell open search from a page", () => {
    expect(fs.readFileSync("components/shell/Shell.tsx", "utf8")).toMatch(/SITE_SEARCH_EVENT/);
  });
});
