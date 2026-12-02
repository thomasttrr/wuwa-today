import type { CSSProperties } from "react";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Cormorant, Geist_Mono, Jost } from "next/font/google";
import localFont from "next/font/local";
import Shell from "@/components/shell/Shell";
import { countdownBootScript } from "@/lib/countdown-boot";
import { NAV_GROUPS, NAV_ITEMS, navLabel } from "@/lib/nav";
import { BUILD_NOW, versionNow } from "@/lib/data";
import { defaultPick, staleHeroScript } from "@/lib/hero";
import { buildHero } from "@/lib/hero-data";
import "./content.css";
import "./resonance.css";
import "./resonance-shared.css";
import "./guide-kit.css";
import "./theme-dark.css";
import "./aftermath.css";
import "./select.css";

/* Aftermath type system (app/aftermath.css): Cormorant for display, Jost
   for reading and every number, Geist Mono for record-style details. */
const cormorant = Cormorant({
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-cormorant",
  display: "swap",
});
const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  display: "swap",
});
const geistMono = Geist_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

/* Option A type (app/select.css): Dela Gothic One for display, Zen Kaku
   Gothic New for everything else. The three above stay until plan 7
   retires the old pages. Dela and Zen are self-hosted latin subsets
   (next/font/local): loaded through next/font/google, their full
   Japanese unicode-range sets put ~450 KB of @font-face CSS on every
   page for glyphs this English site never renders. */
const dela = localFont({
  src: "./fonts/dela-latin.woff2",
  weight: "400",
  variable: "--font-dela",
  display: "swap",
});
const zen = localFont({
  src: [
    { path: "./fonts/zen-400-latin.woff2", weight: "400" },
    { path: "./fonts/zen-500-latin.woff2", weight: "500" },
    { path: "./fonts/zen-700-latin.woff2", weight: "700" },
    { path: "./fonts/zen-900-latin.woff2", weight: "900" },
  ],
  variable: "--font-zen",
  display: "swap",
});


export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  /* viewport-fit=cover engages the iPhone notch/home-indicator safe-area
     insets so env(safe-area-inset-bottom) on the floating nav is real. */
  viewportFit: "cover",
  /* Tint mobile browser chrome / overscroll to the ink. */
  themeColor: "#0e1319",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://wuwa-today.vercel.app"),
  title: {
    default: "WuWa Today — Wuthering Waves Banners, Codes & Events",
    template: "%s | WuWa Today",
  },
  description:
    "Your daily Wuthering Waves dashboard: current banners with countdowns, working redeem codes, active events, reset timers, and pull guides — updated every day.",
  keywords: ["Wuthering Waves", "WuWa", "banners", "redeem codes", "events", "pull guide", "countdown"],
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const version = versionNow().version;
  /* The site colour is the hero character's (--el on <html>). The build
     paints the live phase's first; the Shell switches to the saved pick.
     Character pages still re-tune it to their element while open. */
  const hero = buildHero();
  const first = hero.cast[defaultPick(hero.cast, hero.phases, BUILD_NOW)];
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jost.variable} ${geistMono.variable} ${dela.variable} ${zen.variable}`}
      style={first ? ({ "--el": first.color } as CSSProperties) : undefined}
      /* The old pages scroll smoothly; this tells Next.js to jump to the top
         of a new page instead of gliding there. */
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: countdownBootScript }} />
        {/* Before first paint: a build older than the last phase change
            would show Home's hero the wrong character until it mounts. */}
        <script dangerouslySetInnerHTML={{ __html: staleHeroScript(hero.phases, BUILD_NOW) }} />
      </head>
      <body className="og rs">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Shell version={version} hero={hero} />
        <main id="main">
          <div className="container">{children}</div>
        </main>
        <footer className="site-footer">
          <div className="container">
            {/* The Menu link's target without JavaScript. */}
            <nav className="site-footer-nav" aria-label="Site" id="site-index">
              {NAV_GROUPS.map((g) => (
                <div key={g} className="site-footer-group">
                  <h2>{g}</h2>
                  <ul>
                    {NAV_ITEMS.filter((i) => i.group === g).map((i) => (
                      <li key={i.href}>
                        <Link href={i.href} prefetch={false}>
                          {navLabel(i, version)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
            <p>
              <strong>WuWa Today</strong> is an unofficial fan project. Wuthering
              Waves is a trademark of Kuro Games. This site is not affiliated
              with or endorsed by Kuro Games.
            </p>
            <p>
              Banner dates marked &quot;estimated&quot; come from community trackers —
              always confirm in-game. Banner and event dates are shown in
              server time (UTC+8); times marked &quot;your time&quot; are converted
              to your device&apos;s time zone. Codes are verified against
              multiple sources before publishing.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
