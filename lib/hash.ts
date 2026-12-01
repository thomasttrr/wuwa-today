/**
 * The current URL hash as a decoded id, or "" when there is none.
 * A malformed escape (e.g. "#%E0%A4%A" from a mangled shared link) makes
 * decodeURIComponent throw; treat it as no hash instead of crashing the page.
 * Client-only: call from effects and event handlers, never during render.
 */
export function hashId(): string {
  try {
    return decodeURIComponent(location.hash.slice(1));
  } catch {
    return "";
  }
}

const trimSlash = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p);

/**
 * The "#id" of a link to a spot on the page you're already on, or null for a
 * link to another page or one with no "#id". router.push moves to such a hash
 * without a hashchange event, and the pages that open a row or a tab from the
 * hash listen for one, so the menu handles these links itself.
 */
export function samePageHash(href: string, pathname: string): string | null {
  const at = href.indexOf("#");
  if (at < 0 || at === href.length - 1) return null;
  return trimSlash(href.slice(0, at) || pathname) === trimSlash(pathname) ? href.slice(at) : null;
}
