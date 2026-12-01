/* Which story spoilers have been revealed. One store per page load, so a
   spoiler revealed on Home stays revealed on /news (and back) until the
   page reloads. Never saved: a reload covers them again. */

export interface RevealStore {
  has(id: string): boolean;
  add(id: string): void;
  subscribe(fn: () => void): () => void;
}

export function createRevealStore(): RevealStore {
  const shown = new Set<string>();
  const subs = new Set<() => void>();
  return {
    has: (id) => shown.has(id),
    add(id) {
      if (shown.has(id)) return;
      shown.add(id);
      for (const fn of subs) fn();
    },
    subscribe(fn) {
      subs.add(fn);
      return () => {
        subs.delete(fn);
      };
    },
  };
}
