import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { metadata as offlineMeta } from "@/app/offline/page";
import InstallRow from "@/components/shell/InstallRow";
import OfflineStrip from "@/components/shell/OfflineStrip";
import { installMode, isIos, offlineStripText, savedPageList } from "@/lib/offline";
import { DESK, find, rules } from "./css-rules";

/* Improvement #10 (Tom, Dec 2026): pages you've visited open offline, a
   strip under the bar says the page may be out of date, and the Menu has
   an "Add to home screen" row. */

describe("savedPageList", () => {
  const origin = "https://wuwa-today.vercel.app";
  it("names each saved page, Home first, and leaves out /offline", () => {
    const urls = ["/news", "/offline", "/", "/characters/havoc-rover", "/banners"].map((p) => origin + p);
    expect(savedPageList(urls, "3.8")).toEqual([
      { href: "/", label: "Home" },
      { href: "/banners", label: "Banners" },
      { href: "/characters/havoc-rover", label: "Havoc Rover" },
      { href: "/news", label: "News" },
    ]);
  });

  it("drops unsafe or protocol-relative paths", () => {
    const urls = [origin + "/news", origin + "//evil.example", origin + "/\\evil.example", "not a url"];
    expect(savedPageList(urls, "3.8")).toEqual([{ href: "/news", label: "News" }]);
  });
});

describe("offlineStripText", () => {
  it("says the page is as of its build", () => {
    expect(offlineStripText(Date.parse("2026-12-03T06:20:00Z"), "UTC")).toBe("Offline. This page is as of Thu, Dec 3, 6:20 AM UTC.");
  });
});

describe("the install row", () => {
  it("offers the browser's prompt when there is one", () => {
    expect(installMode({ standalone: false, canPrompt: true, ios: false })).toBe("prompt");
  });
  it("gives the iPhone steps on iOS, which has no prompt", () => {
    expect(installMode({ standalone: false, canPrompt: false, ios: true })).toBe("ios");
  });
  it("hides once installed, and where neither works", () => {
    expect(installMode({ standalone: true, canPrompt: true, ios: true })).toBeNull();
    expect(installMode({ standalone: false, canPrompt: false, ios: false })).toBeNull();
  });
  it("knows iPhones and iPads (an iPad says it's a Mac with touch)", () => {
    expect(isIos("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)", 5)).toBe(true);
    expect(isIos("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 5)).toBe(true);
    expect(isIos("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 0)).toBe(false);
    expect(isIos("Mozilla/5.0 (Linux; Android 15)", 5)).toBe(false);
  });
  it("renders nothing in the static HTML (it's decided on the phone)", () => {
    expect(renderToStaticMarkup(createElement(InstallRow))).toBe("");
  });
  it("sits in the Menu under the page groups", () => {
    const menu = fs.readFileSync("components/shell/PauseMenu.tsx", "utf8");
    expect(menu).toMatch(/<InstallRow\b/);
  });
});

describe("the offline strip", () => {
  it("renders nothing in the static HTML", () => {
    expect(renderToStaticMarkup(createElement(OfflineStrip, { builtAt: 0 }))).toBe("");
  });
  it("gets the build time from the layout", () => {
    expect(fs.readFileSync("app/layout.tsx", "utf8")).toMatch(/builtAt=\{BUILD_NOW\}/);
  });
  /* A strip between the bar and the titles overlapped them (the gap is
     18px on phones, 21px on desktop), so the strip takes the top 28px and
     the bar and the page move down by that much. */
  it("takes the top 28px, and the bar and the page move down by that", () => {
    const rs = rules("app/select.css");
    expect(find(rs, ":root[data-offline]")[0]?.body).toMatch(/--bar-h:\s*92px/);
    const strip = find(rs, ".sh-off")[0]?.body ?? "";
    expect(strip).toMatch(/position:\s*fixed/);
    expect(strip).toMatch(/top:\s*0/);
    expect(strip).toMatch(/height:\s*28px/);
    expect(strip).toMatch(/z-index:\s*61/); // over the bar (60), which hides upward on scroll
    expect(strip).not.toMatch(/gradient|blur\(/);
    // Phones: the floating bar 12px -> 40px; pages whose coloured header runs under it drop 28px.
    expect(find(rs, ":root[data-offline] .sh-bar")[0]?.body).toMatch(/top:\s*40px/);
    // rules() splits selectors at commas, :has() lists included, so match it whole.
    const under = rs.find((r) => r.media === "" && r.selectors.join(", ") === ":root[data-offline] body.rs main:has(.home, .nw, .bn, .ev, .gd, .cr, .rp)");
    expect(under?.body).toMatch(/margin-top:\s*28px/);
    // Desktop: the bar keeps its 64px under the strip; every page drops 28px.
    const desk = find(rs, ":root[data-offline] .sh-desk", DESK)[0]?.body ?? "";
    expect(desk).toMatch(/top:\s*28px/);
    expect(desk).toMatch(/height:\s*64px/);
    expect(find(rs, ":root[data-offline] body.rs main", DESK)[0]?.body).toMatch(/margin-top:\s*28px/);
  });
});

describe("the service worker", () => {
  it("is registered from the Shell, in production builds only", () => {
    const shell = fs.readFileSync("components/shell/Shell.tsx", "utf8");
    expect(shell).toMatch(/serviceWorker\.register\("\/sw\.js"\)/);
    expect(shell).toMatch(/process\.env\.NODE_ENV === "production"/);
  });
  it("is never cached by the host, so a new one reaches phones", () => {
    const v = JSON.parse(fs.readFileSync("vercel.json", "utf8"));
    const h = v.headers.find((x: { source: string }) => x.source === "/sw.js");
    expect(h?.headers).toContainEqual({ key: "Cache-Control", value: "no-cache" });
  });
});

describe("the offline page", () => {
  it("stays out of search engines and the sitemap", () => {
    expect(offlineMeta.robots).toMatchObject({ index: false });
    expect(fs.readFileSync("app/sitemap.ts", "utf8")).not.toContain("/offline");
  });
});
