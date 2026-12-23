import type { Metadata } from "next";

/** The production origin; `metadataBase` in app/layout.tsx uses the same. */
export const SITE_URL = "https://wuwa-today.vercel.app";
export const SITE_NAME = "WuWa Today";

/** Share card when a page has no art of its own (from public/, 1200 wide). */
export const DEFAULT_OG_IMAGE = "/images/hsin-splash-1200.webp";

type PageMetaInput = {
  path: string;
  title: string;
  description: string;
  /** A public/ path for the share card. */
  image?: string;
  /** What the share card shows, when the caller knows. */
  imageAlt?: string;
  /** Skip the "%s | WuWa Today" template (Home). */
  absolute?: boolean;
};

/** A page's title, description, canonical and share tags in one go.
 *  Next merges openGraph/twitter shallowly, so each page sets them whole. */
export function pageMeta({ path, title, description, image = DEFAULT_OG_IMAGE, imageAlt, absolute }: PageMetaInput): Metadata {
  const full = absolute ? title : `${title} | ${SITE_NAME}`;
  /* Dims only where they are known: the default card is a 1200px square and
     every Resonator icon in public/images/chars is a 500px square. Anything
     else ships without dims rather than guessed ones. */
  const dims =
    image === DEFAULT_OG_IMAGE
      ? { width: 1200, height: 1200, alt: "Hsin splash art" }
      : image.startsWith("/images/chars/")
        ? { width: 500, height: 500, ...(imageAlt ? { alt: imageAlt } : {}) }
        : imageAlt
          ? { alt: imageAlt }
          : {};
  const images = [{ url: image, ...dims }];
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, siteName: SITE_NAME, locale: "en_US", title: full, description, images },
    twitter: { card: "summary_large_image", title: full, description, images },
  };
}

const abs = (p: string) => (p === "/" ? SITE_URL : SITE_URL + p);

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: "Wuthering Waves Today",
    url: SITE_URL,
    description: "Daily Wuthering Waves dashboard: banners, redeem codes, events, characters and guides.",
    inLanguage: "en",
  };
}

/** Home, then each crumb given. */
export function breadcrumbLd(crumbs: { name: string; path: string }[]) {
  const all = [{ name: "Home", path: "/" }, ...crumbs];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(c.path) })),
  };
}
