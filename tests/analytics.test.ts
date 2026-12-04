import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { analyticsRoute } from "@/lib/analytics";

/* Improvement #9 (Tom, Dec 2026: "Yes, set it up"): Vercel Web Analytics,
   cookieless, switched on for the project. No npm package (house rule), so
   the layout loads Vercel's script itself, and the Shell reports each page
   change, as @vercel/analytics/next does: the script's own tracking only
   sees full page loads. */

const layout = fs.readFileSync("app/layout.tsx", "utf8");
const shell = fs.readFileSync("components/shell/Shell.tsx", "utf8");

describe("the analytics script", () => {
  it("queues calls made before it loads, then loads Vercel's script with its own tracking off", () => {
    expect(layout).toContain("window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };");
    expect(layout).toMatch(/<script defer src="\/_vercel\/insights\/script\.js" data-disable-auto-track="1"/);
  });

  it("is told about every page, the first included, from the Shell", () => {
    expect(shell).toMatch(/va\?\.\("pageview", \{ route: analyticsRoute\(pathname\), path: pathname \}\)/);
  });

  it("says so in the footer: counted without cookies", () => {
    expect(layout).toMatch(/without cookies/);
  });
});

describe("analyticsRoute", () => {
  it("groups every Resonator page under one route, and keeps the rest as they are", () => {
    expect(analyticsRoute("/characters/havoc-rover")).toBe("/characters/[slug]");
    expect(analyticsRoute("/characters")).toBe("/characters");
    expect(analyticsRoute("/news")).toBe("/news");
    expect(analyticsRoute("/")).toBe("/");
  });
});
