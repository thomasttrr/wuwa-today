/**
 * Page accent overrides (--el), client-side.
 *
 * The site colour lives on <html> (the Shell sets it from the hero pick). A
 * page that wants its own colour while open (a character page, the hub's
 * single-element filter) sets --el on <body> with pushElement() and hands it
 * back with popElement(), which lets the site colour show through again.
 */
export function pushElement(color: string) {
  const body = document.body;
  body.dataset.elOverride = color;
  body.style.setProperty("--el", color);
}

export function popElement() {
  const body = document.body;
  delete body.dataset.elOverride;
  body.style.removeProperty("--el");
}
