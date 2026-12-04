/* Vercel Web Analytics (improvement #9, Tom, Dec 2026): cookieless visit
   counts. app/layout.tsx loads the script; the Shell reports each page. */

/** The route a page is counted under: every Resonator page as one, so the
    dashboard groups them (the path still names which). */
export function analyticsRoute(pathname: string): string {
  return /^\/characters\/[^/]+$/.test(pathname) ? "/characters/[slug]" : pathname;
}

declare global {
  interface Window {
    va?: (event: "pageview", props: { route: string; path: string }) => void;
  }
}
