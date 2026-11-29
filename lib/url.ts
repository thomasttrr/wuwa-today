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
