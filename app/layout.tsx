import type { CSSProperties } from "react";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Archivo, Castoro } from "next/font/google";
import ChartNav from "@/components/ChartNav";
import SiteTheme from "@/components/SiteTheme";
import ThemeSwitch from "@/components/ThemeSwitch";
import VersionScale from "@/components/VersionScale";
import { themeBootScript } from "@/lib/theme-mode";
import { countdownBootScript } from "@/lib/countdown-boot";
import { NAV_GROUPS, NAV_ITEMS } from "@/lib/nav";
import { activeBanners, bannerMeta, banners, nextVersion } from "@/lib/data";
import { buildVersionScale } from "@/lib/version-scale";
import "./content.css";
import "./resonance.css";
import "./resonance-shared.css";
import "./guide-kit.css";
import "./tide.css";
import "./tide-shell.css";

/* Tide chart type (DESIGN.md): Castoro Italic for names and titles, the way
   charts letter water; Archivo (variable weight and width) for everything
   you read, use and compare. Castoro is loaded as italic only, so the family
   can never render upright or with a faked weight. */
const castoro = Castoro({
  weight: "400",
  style: "italic",
  subsets: ["latin"],
  variable: "--font-castoro",
  display: "swap",
});
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

/* Chart ink is the house accent (--el). Character pages re-tune it to their
   element while open (<ElementTheme>); "Chart ink only" keeps it ink. */
const SITE_ACCENT = "#e2edf1";

/* The live version for the scale band at the top of every page. */
const liveVersion = activeBanners[0]?.version ?? bannerMeta.version;
const scale = buildVersionScale(banners, liveVersion, liveVersion === bannerMeta.version ? bannerMeta.versionTitle : null, nextVersion);


export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  /* viewport-fit=cover engages the iPhone notch/home-indicator safe-area
     insets so env(safe-area-inset-bottom) on the floating nav is real. */
  viewportFit: "cover",
  /* Tint mobile browser chrome / overscroll to the dark canvas. */
  themeColor: "#0a1721",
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
  return (
    <html lang="en" className={`${castoro.variable} ${archivo.variable}`} suppressHydrationWarning>
      <head>
        {/* Applies the saved Dark appearance before first paint (no flash). */}
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <script dangerouslySetInnerHTML={{ __html: countdownBootScript }} />
      </head>
      <body
        className="og rs"
        data-site-el={SITE_ACCENT}
        style={{ "--el": SITE_ACCENT } as CSSProperties}
      >
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SiteTheme slots={[]} fallback={SITE_ACCENT} />
        <div className="tc">
          <ChartNav />
          <div className="tc-sheet">
            <VersionScale scale={scale} />
            <main id="main">
              <div className="container">{children}</div>
            </main>
            <footer className="site-footer">
                <div className="container">
                  <nav className="site-footer-nav" aria-label="Site">
                    {NAV_GROUPS.map((g) => (
                      <div key={g} className="site-footer-group">
                        <h2>{g}</h2>
                        <ul>
                          {NAV_ITEMS.filter((i) => i.group === g).map((i) => (
                            <li key={i.href}>
                              <Link href={i.href} prefetch={false}>
                                {i.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </nav>
                  <ThemeSwitch />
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
          </div>
        </div>
      </body>
    </html>
  );
}
