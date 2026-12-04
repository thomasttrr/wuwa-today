/** One row of a split-screen page's index (components/shell/SplitIndex). */
export interface IndexRow {
  id: string;
  label: string;
  count?: number | null;
}

/** How far under its line a heading counts as reached. */
export const SPY_LINE = 40;

/**
 * The reading line, in window pixels: under the sticky chips, or, on desktop
 * pages whose chips are gone (`deskBar`), under the fixed top bar.
 */
export function spyLine({ chipsBottom, barH, deskBar }: { chipsBottom: number; barH: number; deskBar: boolean }): number {
  return (deskBar ? barH : chipsBottom) + SPY_LINE;
}

type Focusable = { tabIndex: number; hasAttribute(name: string): boolean; setAttribute(name: string, value: string): void };

/**
 * Lets a jump target (a section, a panel) take focus, so keyboard focus can
 * follow a jump to it, without putting it in the tab order. Headings that
 * already take focus, and controls, are left alone.
 */
export function makeFocusable(el: Focusable): void {
  if (el.tabIndex < 0 && !el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
}

type Sized = {
  getBoundingClientRect(): { height: number };
  style: { setProperty(name: string, value: string): void; removeProperty(name: string): void };
};

/**
 * Keeps `--head-h` on a split page's left half at its height, now and on
 * every resize. select.css sticks the half at min(bar, window - --head-h),
 * so a half taller than the window scrolls with the page until its foot
 * shows, then holds. Returns the clean-up.
 */
/** The site footer's height, kept in --ft-h on the root: desktop split
 *  pages make their section that much taller so the left half holds over
 *  the footer (app/select.css, Split screen). Returns a stop function. */
export function watchFooterHeight<T extends Pick<Sized, "getBoundingClientRect">>(
  footer: T,
  root: Pick<Sized, "style">,
  Observer: new (cb: () => void) => { observe(el: T): void; disconnect(): void },
): () => void {
  const write = () => root.style.setProperty("--ft-h", `${Math.ceil(footer.getBoundingClientRect().height)}px`);
  const ro = new Observer(write);
  ro.observe(footer);
  write();
  return () => {
    ro.disconnect();
    root.style.removeProperty("--ft-h");
  };
}

export function watchHeadHeight<T extends Sized>(
  head: T,
  Observer: new (cb: () => void) => { observe(el: T): void; disconnect(): void },
): () => void {
  const write = () => head.style.setProperty("--head-h", `${Math.ceil(head.getBoundingClientRect().height)}px`);
  const ro = new Observer(write);
  ro.observe(head);
  write();
  return () => {
    ro.disconnect();
    head.style.removeProperty("--head-h");
  };
}
