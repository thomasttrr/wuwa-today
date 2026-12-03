/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export keeps hosting cheap and portable (Vercel, Netlify, any static host).
  // Note: with `output: "export"`, dynamic routes like /characters/[slug] are
  // pre-rendered at build time from the data files — exactly what we want.
  output: "export",
  images: { unoptimized: true },
  // React <ViewTransition> shared-element morphs on client navigation
  // (character tile -> character hero) need no config in Next 16:
  // view transitions work in the App Router out of the box with
  // React 19.3. The old experimental.viewTransition flag was removed
  // in Nov 2026 — Next 16.4.5 no longer recognises the key and warned
  // about it on every build.
  // The old /guides model is retired. Every legacy guide URL (and the /guides
  // index itself) permanently redirects to its replacement in the character hub.
  // The /codes index is also retired (active codes live on the homepage now)
  // and redirects to the homepage.
  // Note: static export cannot apply redirects at runtime, so the production
  // static host (Vercel) applies the same mapping via vercel.json. This config
  // stays the canonical, single-source-of-truth list and applies in `next dev`
  // and any non-export build.
  async redirects() {
    return [
      // Retired /codes index -> homepage (codes live on the Today section now).
      { source: "/codes", destination: "/", permanent: true },
      // The Pull planner folded into Banners (who to pull, can you afford it).
      { source: "/pull-planner", destination: "/banners#afford", permanent: true },
      // The Tier list folded into Characters (faces by tier).
      { source: "/tier-list", destination: "/characters#tiers", permanent: true },
      // The 4.0 page folded into Version as its preview tab.
      { source: "/version-4-0", destination: "/version#4-0", permanent: true },
      // The four Beginner pages folded into one Beginner guide.
      { source: "/beginner/start-here", destination: "/beginner#first-week", permanent: true },
      { source: "/beginner/convene-guide", destination: "/beginner#convene", permanent: true },
      { source: "/beginner/first-teams", destination: "/beginner#first-teams", permanent: true },
      { source: "/beginner/mistakes", destination: "/beginner#mistakes", permanent: true },
      // The Plan pages folded into Banners: the phase rail, the calculator, the farm links.
      { source: "/phase-2", destination: "/banners#phase-2", permanent: true },
      { source: "/save-for-40", destination: "/banners#afford", permanent: true },
      { source: "/pre-farm", destination: "/banners", permanent: true },
      // Retired /guides index -> character hub.
      { source: "/guides", destination: "/characters", permanent: true },
      // Pull guides -> character pages.
      { source: "/guides/is-hsin-worth-pulling", destination: "/characters/hsin", permanent: true },
      { source: "/guides/is-iuno-worth-pulling", destination: "/characters/iuno", permanent: true },
      { source: "/guides/is-chisa-worth-pulling", destination: "/characters/chisa", permanent: true },
      { source: "/guides/is-suoming-worth-pulling", destination: "/characters/suoming", permanent: true },
      { source: "/guides/is-lynae-worth-pulling", destination: "/characters/lynae", permanent: true },
      { source: "/guides/is-lucilla-worth-pulling", destination: "/characters/lucilla", permanent: true },
      { source: "/guides/is-lily-worth-pulling", destination: "/characters/lily", permanent: true },
      // Build guides -> character pages.
      { source: "/guides/hsin-build-guide", destination: "/characters/hsin", permanent: true },
      { source: "/guides/iuno-build-guide", destination: "/characters/iuno", permanent: true },
      { source: "/guides/chisa-build-guide", destination: "/characters/chisa", permanent: true },
      { source: "/guides/suoming-build-guide", destination: "/characters/suoming", permanent: true },
      { source: "/guides/lynae-build-guide", destination: "/characters/lynae", permanent: true },
      { source: "/guides/lucilla-build-guide", destination: "/characters/lucilla", permanent: true },
      // Team guides -> character pages.
      { source: "/guides/hsin-team-guide", destination: "/characters/hsin", permanent: true },
      { source: "/guides/best-iuno-teams", destination: "/characters/iuno", permanent: true },
      { source: "/guides/best-chisa-teams", destination: "/characters/chisa", permanent: true },
      { source: "/guides/best-suoming-teams", destination: "/characters/suoming", permanent: true },
      { source: "/guides/best-lynae-teams", destination: "/characters/lynae", permanent: true },
      { source: "/guides/best-lucilla-teams", destination: "/characters/lucilla", permanent: true },
      // Retired pre-farm guides (mirror of vercel.json; these three were
      // missing here, so dev/non-export builds disagreed with production).
      { source: "/pre-farm/suoming", destination: "/characters/suoming", permanent: true },
      { source: "/pre-farm/lynae", destination: "/characters/lynae", permanent: true },
      { source: "/pre-farm/lucilla", destination: "/characters/lucilla", permanent: true },
      { source: "/pre-farm/lily", destination: "/characters/lily", permanent: true },
      // Selector guide (not character-specific) -> character hub.
      { source: "/guides/moonlit-path-selector", destination: "/characters", permanent: true },
      // Echo sets guide -> the echo sets page.
      { source: "/guides/echo-sets-3-7-guide", destination: "/echo-sets", permanent: true },
    ];
  },
};

module.exports = nextConfig;
