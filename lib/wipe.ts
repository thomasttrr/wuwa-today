/* Which link clicks get the colour wipe. A plain left click on another page
   of this site does; new-tab clicks, downloads, other sites, files and the
   page you're already on navigate the normal way. Client-safe. */

export interface WipeClick {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}

export interface WipeLink {
  /** The resolved, absolute href (HTMLAnchorElement.href). */
  href: string;
  target: string;
  download: boolean;
  /** The link handles its own navigation (data-no-wipe). */
  noWipe: boolean;
}

/** The path to push behind the wipe, or null to leave the click alone. */
export function wipeTarget(click: WipeClick, link: WipeLink, here: string): string | null {
  if (click.button !== 0 || click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) return null;
  if ((link.target && link.target !== "_self") || link.download || link.noWipe) return null;
  let to: URL;
  let from: URL;
  try {
    to = new URL(link.href, here);
    from = new URL(here);
  } catch {
    return null;
  }
  if (to.origin !== from.origin) return null;
  if (to.pathname === from.pathname) return null;
  if (/\.[a-z0-9]+$/i.test(to.pathname)) return null; // a file, not a page
  return to.pathname + to.search + to.hash;
}
