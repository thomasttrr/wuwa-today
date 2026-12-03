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
    // Try again is a button that calls retry, not a link that reloads.
    expect(fs.readFileSync("components/LostPage.tsx", "utf8")).toMatch(/<button type="button"[^>]*onClick=\{\(\) => retry\(\)\}[^>]*>\s*<b>Try again<\/b>/);
    const lost = fs.readFileSync("components/LostPage.tsx", "utf8");
    expect(lost).toMatch(/openSiteSearch\(e\.currentTarget\)/);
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

  // A button may hold only phrasing content, so a row's hint is a span.
  it("put only phrasing content inside a row", () => {
    const lost = fs.readFileSync("components/LostPage.tsx", "utf8");
    expect(lost.match(/<p[\s>]/g)?.length).toBe(1); // the header's sub line only
    expect(lost.match(/<span className="lost-hint">/g)?.length).toBe(3);
    const hint = rules("app/lost.css").filter((r) => r.selectors.includes(".lost .lost-row .lost-hint"));
    expect(hint.map((r) => r.body).join(";")).toMatch(/display:\s*block/);
  });

  it("let the Shell open search from a page", () => {
    expect(fs.readFileSync("components/shell/Shell.tsx", "utf8")).toMatch(/SITE_SEARCH_EVENT/);
  });
});

describe("the 404's Search button", () => {
  // Safari does not focus a button on click, so the Shell can't read the
  // opener from document.activeElement; the button passes itself.
  it("hands the Shell the button that opened search", async () => {
    const { openSiteSearch, SITE_SEARCH_EVENT } = await import("../components/shell/site-search");
    const target = new EventTarget();
    const g = globalThis as { window?: unknown };
    const before = g.window;
    g.window = target;
    let got: unknown;
    target.addEventListener(SITE_SEARCH_EVENT, (e) => (got = (e as CustomEvent).detail?.opener));
    const button = { id: "search-row" };
    try {
      openSiteSearch(button as unknown as HTMLElement);
    } finally {
      g.window = before;
    }
    expect(got).toBe(button);
  });

  it("works the same way for the top bar's search link", () => {
    const bar = fs.readFileSync("components/shell/TopBar.tsx", "utf8");
    expect(bar).toMatch(/onSearch\(e\.currentTarget\)/);
    expect(bar).toMatch(/onSearch\(opener\?: HTMLElement\): void/);
  });

  it("is wired from the row to the Shell's focus return", () => {
    expect(fs.readFileSync("components/LostPage.tsx", "utf8")).toMatch(/openSiteSearch\(e\.currentTarget\)/);
    expect(fs.readFileSync("components/shell/Shell.tsx", "utf8")).toMatch(/\.detail\??\.opener/);
  });
});
