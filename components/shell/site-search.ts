/** Opens the menu with its search box, from anywhere on a page. Shell listens. */
export const SITE_SEARCH_EVENT = "wt:site-search";

/** `opener` gets focus back when the menu closes. Pass it: Safari doesn't
    focus a button on click, so document.activeElement can't tell. */
export function openSiteSearch(opener?: HTMLElement): void {
  window.dispatchEvent(new CustomEvent(SITE_SEARCH_EVENT, { detail: { opener } }));
}
