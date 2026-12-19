import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { Metadata } from "next";
import { characterSlugs } from "@/lib/characters";
import { SITE_URL, breadcrumbLd, websiteLd } from "@/lib/seo";
import { serializeJsonLd } from "@/components/JsonLd";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { UTILITY_ROUTES } from "./resolves";

/* SEO pins: every page's title, description, canonical, Open Graph and
   Twitter tags; the sitemap lists exactly the real pages; error pages
   stay out of the index. */

const root = path.resolve(__dirname, "..");
const SUFFIX = " | WuWa Today";
const BANNED = /[—·←-⇿]/; // em dash, middle dot, arrows

/** Every app/**\/page.tsx as its route ("/banners", "/characters/[slug]"). */
function pageRoutes(): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name === "page.tsx") {
        const rel = path.relative(path.join(root, "app"), dir).split(path.sep).join("/");
        out.push(rel ? `/${rel}` : "/");
      }
    }
  };
  walk(path.join(root, "app"));
  // Not pages people browse (/offline): noindex, pinned in tests/offline.test.ts.
  return out.filter((r) => !UTILITY_ROUTES.has(r)).sort();
}

type PageModule = {
  metadata?: Metadata;
  generateMetadata?: (props?: { params: Promise<{ slug: string }> }) => Metadata | Promise<Metadata>;
};
const PAGE_MODULES = import.meta.glob("../app/**/page.tsx");

type Resolved = { route: string; path: string; meta: Metadata };

async function resolveAll(): Promise<Resolved[]> {
  const all: Resolved[] = [];
  for (const route of pageRoutes()) {
    const mod = (await PAGE_MODULES[`../app${route === "/" ? "" : route}/page.tsx`]()) as PageModule;
    if (route.includes("[slug]")) {
      for (const slug of characterSlugs()) {
        const meta = await mod.generateMetadata!({ params: Promise.resolve({ slug }) });
        all.push({ route, path: route.replace("[slug]", slug), meta });
      }
    } else {
      const meta = mod.metadata ?? (await mod.generateMetadata!());
      all.push({ route, path: route, meta });
    }
  }
  return all;
}

const fullTitle = (m: Metadata): string => {
  const t = m.title;
  if (typeof t === "string") return t + SUFFIX;
  if (t && typeof t === "object" && "absolute" in t) return t.absolute as string;
  throw new Error("page title missing");
};

describe("page metadata", async () => {
  const pages = await resolveAll();

  it("finds every page", () => {
    expect(pages.length).toBeGreaterThan(20);
  });

  it.each(pages.map((p) => [p.path, p] as const))("%s has a good title and description", (_, { meta }) => {
    const title = fullTitle(meta);
    expect(title.length, title).toBeLessThanOrEqual(60);
    expect(title).not.toMatch(BANNED);
    const d = meta.description ?? "";
    expect(d.length, d).toBeGreaterThanOrEqual(70);
    expect(d.length, d).toBeLessThanOrEqual(160);
    expect(d).not.toMatch(BANNED);
  });

  it.each(pages.map((p) => [p.path, p] as const))("%s has canonical, Open Graph and Twitter tags", (p, { meta }) => {
    expect(meta.alternates?.canonical).toBe(p);
    const og = meta.openGraph as Record<string, unknown>;
    expect(og?.url).toBe(p);
    expect(og?.title).toBe(fullTitle(meta));
    expect(og?.description).toBe(meta.description);
    expect(og?.siteName).toBe("WuWa Today");
    const images = og?.images as { url: string }[];
    expect(images?.length).toBeGreaterThan(0);
    for (const img of images) expect(fs.existsSync(path.join(root, "public", img.url)), img.url).toBe(true);
    const tw = meta.twitter as Record<string, unknown>;
    expect(tw?.card).toBe("summary_large_image");
    expect(tw?.title).toBe(fullTitle(meta));
  });

  it("titles and descriptions are unique", () => {
    const titles = pages.map((p) => fullTitle(p.meta));
    const descs = pages.map((p) => p.meta.description);
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(descs).size).toBe(descs.length);
  });

  it("the sitemap lists every page and nothing else", () => {
    const urls = sitemap().map((e) => e.url);
    const expected = pages.map((p) => SITE_URL + (p.path === "/" ? "" : p.path));
    expect([...urls].sort()).toEqual([...expected].sort());
  });
});

describe("sitemap and robots", () => {
  it("lists no redirected route", () => {
    const vercel = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));
    const sources = new Set(vercel.redirects.map((r: { source: string }) => SITE_URL + r.source));
    for (const e of sitemap()) expect(sources.has(e.url), e.url).toBe(false);
  });

  it("robots points at the sitemap", () => {
    expect(robots().sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});

describe("site-wide tags", () => {
  const layout = fs.readFileSync(path.join(root, "app/layout.tsx"), "utf8");

  it("the root layout's default title and description use plain words", () => {
    const meta = layout.slice(layout.indexOf("export const metadata"), layout.indexOf("export default"));
    expect(meta).not.toMatch(BANNED);
    expect(meta).toContain("metadataBase");
  });

  it("the 404 is noindex", async () => {
    const { metadata } = await import("@/app/not-found");
    expect((metadata.robots as { index: boolean }).index).toBe(false);
  });

  it("the error page is noindex", () => {
    const src = fs.readFileSync(path.join(root, "app/error.tsx"), "utf8");
    expect(src).toMatch(/<meta name="robots" content="noindex"/);
  });
});

describe("JSON-LD", () => {
  it("Home describes the WebSite", () => {
    const ld = websiteLd();
    expect(ld["@type"]).toBe("WebSite");
    expect(ld.url).toBe(SITE_URL);
    expect(ld.alternateName).toBe("Wuthering Waves Today");
  });

  // Home used to carry a second, hand-written WebSite block beside this one.
  it("Home describes the WebSite once", () => {
    const home = fs.readFileSync(path.join(root, "app/page.tsx"), "utf8");
    expect(home.match(/websiteLd\(\)/g)?.length).toBe(1);
    expect(home).not.toMatch(/"WebSite"/);
  });

  it("breadcrumbs run Home then the page", () => {
    const ld = breadcrumbLd([{ name: "Characters", path: "/characters" }, { name: "Chisa", path: "/characters/chisa" }]);
    expect(ld["@type"]).toBe("BreadcrumbList");
    expect(ld.itemListElement.map((i) => i.item)).toEqual([SITE_URL, `${SITE_URL}/characters`, `${SITE_URL}/characters/chisa`]);
    expect(ld.itemListElement.map((i) => i.position)).toEqual([1, 2, 3]);
  });

  it("Home and every guide page render JSON-LD", () => {
    const home = fs.readFileSync(path.join(root, "app/page.tsx"), "utf8");
    expect(home).toContain("websiteLd()");
    for (const route of pageRoutes().filter((r) => r !== "/")) {
      const src = fs.readFileSync(path.join(root, "app", route, "page.tsx"), "utf8");
      expect(src, route).toContain("breadcrumbLd(");
    }
  });

  it("serializeJsonLd escapes HTML-significant characters and line separators", () => {
    const payload = { name: "</script><script>alert(1)</script>&\u2028\u2029" };
    const out = serializeJsonLd(payload);
    expect(out).not.toContain("<");
    expect(out).not.toContain(">");
    expect(out).not.toContain("&");
    expect(out).not.toContain("\u2028");
    expect(out).not.toContain("\u2029");
    expect(out).toContain("\\u003c/script\\u003e");
    expect(JSON.parse(out)).toEqual(payload);
  });
});

describe("heading order", () => {
  it("guide team names drop to h3 when no group head sits above them", () => {
    const src = fs.readFileSync(path.join(root, "components/guide/GuideSections.tsx"), "utf8");
    expect(src).toContain('const Name = g.head ? "h4" : "h3";');
    expect(src).not.toContain("<h4>{t.name}</h4>");
  });
});
