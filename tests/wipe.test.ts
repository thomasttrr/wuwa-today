import { describe, expect, it } from "vitest";
import { wipeTarget, type WipeClick, type WipeLink } from "@/lib/wipe";

const HERE = "https://wuwa-today.vercel.app/";
const plain: WipeClick = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false };
const link = (href: string, more: Partial<WipeLink> = {}): WipeLink => ({
  href: new URL(href, HERE).href,
  target: "",
  download: false,
  noWipe: false,
  ...more,
});

describe("wipeTarget", () => {
  it("wipes a plain left click on another page of the site", () => {
    expect(wipeTarget(plain, link("/banners"), HERE)).toBe("/banners");
    expect(wipeTarget(plain, link("/events?x=1#top"), HERE)).toBe("/events?x=1#top");
    expect(wipeTarget(plain, link("/", { target: "_self" }), HERE + "news")).toBe("/");
  });

  it("leaves new-tab clicks alone", () => {
    for (const k of ["metaKey", "ctrlKey", "shiftKey", "altKey"] as const) {
      expect(wipeTarget({ ...plain, [k]: true }, link("/banners"), HERE)).toBeNull();
    }
    expect(wipeTarget({ ...plain, button: 1 }, link("/banners"), HERE)).toBeNull();
    expect(wipeTarget(plain, link("/banners", { target: "_blank" }), HERE)).toBeNull();
  });

  it("leaves downloads, opted-out links and other sites alone", () => {
    expect(wipeTarget(plain, link("/banners", { download: true }), HERE)).toBeNull();
    expect(wipeTarget(plain, link("/banners", { noWipe: true }), HERE)).toBeNull();
    expect(wipeTarget(plain, link("https://example.com/banners"), HERE)).toBeNull();
    expect(wipeTarget(plain, link("/search-index.json"), HERE)).toBeNull();
  });

  it("doesn't wipe to the page you're on", () => {
    expect(wipeTarget(plain, link("#site-index"), HERE)).toBeNull();
    expect(wipeTarget(plain, link("/?tab=codes"), HERE)).toBeNull();
    expect(wipeTarget(plain, link("/news"), HERE + "news#top")).toBeNull();
  });
});
