import type { MetadataRoute } from "next";
import { characters } from "../lib/characters";

import { SITE_URL as BASE } from "../lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = ["", "/banners", "/version", "/news", "/events", "/characters", "/teams", "/leaks", "/calamity-effigy", "/endstate-matrix", "/tune-concord", "/is-denia-worth-pulling", "/exploration", "/exploration-saltcoral-springs", "/exploration-lawless-zone", "/exploration-dust-plains", "/exploration-sunken-deep", "/tower-of-adversity", "/whimpering-wastes", "/solaris-endings", "/lahai-roi-blocks", "/beginner", "/echo-sets", "/outfits", "/glossary", "/graphics-settings"].map(
    (p) => ({
      url: `${BASE}${p}`,
      priority: p === "" ? 1 : 0.8,
    })
  );

  // Pre-farm guides have no pages of their own (they live in each character
  // page's Farming section), so they add no sitemap entries.

  const characterPages = characters.map((c) => ({
    url: `${BASE}/characters/${c.slug}`,
    priority: 0.7,
  }));

  return [...staticPages, ...characterPages];
}
