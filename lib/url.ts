const SAME_ORIGIN_BASE = "https://wuwa-today.vercel.app";

/** True for an absolute https:// URL that `new URL()` accepts. */
export function isHttpsUrl(url: unknown): url is string {
  if (typeof url !== "string") return false;
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * True for a same-site path starting with a single "/" (rejecting "//", "/\\",
 * control chars, or anything that resolves to a different origin).
 */
export function isSafeSitePath(href: unknown): href is string {
  if (typeof href !== "string" || !href.startsWith("/") || href.startsWith("//") || href.startsWith("/\\")) return false;
  if (/[\r\n]/.test(href)) return false;
  try {
    return new URL(href, SAME_ORIGIN_BASE).origin === SAME_ORIGIN_BASE;
  } catch {
    return false;
  }
}

/**
 * Short source label for a link: "youtube.com" for
 * "https://www.youtube.com/watch?v=…". Never throws, so one malformed source
 * URL in the data can't fail a page build; check-data reports it instead.
 */
export function sourceHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "") || url;
  } catch {
    return url;
  }
}
