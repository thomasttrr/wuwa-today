/** Opens the menu with its search box, from anywhere on a page. Shell listens. */
export const SITE_SEARCH_EVENT = "wt:site-search";

export function openSiteSearch(): void {
  window.dispatchEvent(new Event(SITE_SEARCH_EVENT));
}
