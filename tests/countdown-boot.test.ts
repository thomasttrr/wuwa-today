/**
 * The inline boot script (lib/countdown-boot.ts) paints countdowns before
 * hydration with its own minified copy of the date math. React then takes
 * over with lib/dates.ts. If the two disagree, every countdown visibly jumps
 * on hydration. These tests run the real script string against a tiny fake
 * DOM and compare it with the library functions.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { countdownBootScript } from "@/lib/countdown-boot";
import { nextDailyReset, nextWeeklyReset, relSpan, SERVER_OPTIONS } from "@/lib/dates";

class FakeEl {
  attrs: Record<string, string>;
  children: FakeEl[];
  classes: Set<string>;
  style: Record<string, string> = {};
  constructor(attrs: Record<string, string> = {}, children: FakeEl[] = [], classes: string[] = []) {
    this.attrs = { ...attrs };
    this.children = children;
    this.classes = new Set(classes);
  }
  getAttribute(n: string) {
    return n in this.attrs ? this.attrs[n] : null;
  }
  setAttribute(n: string, v: string) {
    this.attrs[n] = String(v);
  }
  matches(q: string): boolean {
    return q.split(",").some((sel) => {
      const s = sel.trim();
      if (s.startsWith("[")) return s.slice(1, -1) in this.attrs;
      if (s.startsWith(".")) return this.classes.has(s.slice(1));
      return false;
    });
  }
  querySelectorAll(q: string): FakeEl[] {
    const out: FakeEl[] = [];
    const walk = (e: FakeEl) => {
      for (const c of e.children) {
        if (c.matches(q)) out.push(c);
        walk(c);
      }
    };
    walk(this);
    return out;
  }
  get classList() {
    return { remove: (c: string) => void this.classes.delete(c) };
  }
}

const win: { __cd?: (r: FakeEl) => void } = {};
new Function("window", countdownBootScript)(win);
const boot = (root: FakeEl) => win.__cd!(root);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
});
afterEach(() => {
  vi.useRealTimers();
});

/** Instants spread over two weeks, with odd steps so minutes and seconds vary. */
function* instants() {
  for (let t = Date.parse("2026-11-28T00:00:07Z"); t < Date.parse("2026-12-12T00:00:00Z"); t += 3 * 3_600_000 + 17 * 60_000 + 13_000) {
    yield t;
  }
}

/** Minutes left as the boot script shows a daily reset: "H:MM" or a relSpan. */
function minutesShown(v: string): number {
  const clock = /^(\d+):(\d\d)$/.exec(v);
  if (clock) return Number(clock[1]) * 60 + Number(clock[2]);
  const span = /^(?:(\d+)d (\d+)h|(\d+)h (\d+)m|(\d+)m)$/.exec(v);
  if (!span) throw new Error(`unrecognised daily value "${v}"`);
  if (span[1]) return Number(span[1]) * 1440 + Number(span[2]) * 60;
  if (span[3]) return Number(span[3]) * 60 + Number(span[4]);
  return Number(span[5]);
}

describe("countdown boot script parity with lib/dates.ts", () => {
  it("relative spans match relSpan for a future target", () => {
    const target = Date.parse("2026-12-22T00:00:00+08:00");
    for (const now of instants()) {
      vi.setSystemTime(now);
      const el = new FakeEl({ "data-cd": new Date(target).toISOString(), "data-cd-u": "rel", "data-cd-v": "–" }, [], ["cd-pending"]);
      boot(el);
      expect(el.getAttribute("data-cd-v")).toBe(relSpan(target - now));
      expect(el.classes.has("cd-pending")).toBe(false);
    }
  });

  it("d/h/m/s cells match the hero countdown's two-digit cells", () => {
    const target = Date.parse("2026-12-22T00:00:00+08:00");
    const pad = (n: number) => String(n).padStart(2, "0");
    for (const now of instants()) {
      vi.setSystemTime(now);
      const left = target - now;
      const cells = ["d", "h", "m", "s"].map((u) => new FakeEl({ "data-cd-u": u, "data-cd-v": "–" }));
      const root = new FakeEl({ "data-cd": new Date(target).toISOString() }, cells, ["cd-pending"]);
      boot(root);
      expect(cells.map((c) => c.getAttribute("data-cd-v"))).toEqual([
        pad(Math.floor(left / 86_400_000)),
        pad(Math.floor((left % 86_400_000) / 3_600_000)),
        pad(Math.floor((left % 3_600_000) / 60_000)),
        pad(Math.floor((left % 60_000) / 1000)),
      ]);
    }
  });

  it("weekly resets match nextWeeklyReset for every server", () => {
    for (const now of instants()) {
      vi.setSystemTime(now);
      for (const s of SERVER_OPTIONS) {
        const el = new FakeEl({ "data-cd-reset": "weekly", "data-cd-off": String(s.offsetHours), "data-cd-v": "–" });
        boot(el);
        expect(el.getAttribute("data-cd-v")).toBe(relSpan(nextWeeklyReset(s.offsetHours, new Date(now)).getTime() - now));
      }
    }
  });

  it("daily resets land on the same minute as nextDailyReset for every server", () => {
    for (const now of instants()) {
      vi.setSystemTime(now);
      for (const s of SERVER_OPTIONS) {
        const el = new FakeEl({ "data-cd-reset": "daily", "data-cd-off": String(s.offsetHours), "data-cd-v": "–" });
        boot(el);
        const expected = Math.floor((nextDailyReset(s.offsetHours, new Date(now)).getTime() - now) / 60_000);
        expect(minutesShown(el.getAttribute("data-cd-v")!)).toBe(expected);
      }
    }
  });

  it("leaves a countdown whose target has passed for React to mark as ended", () => {
    vi.setSystemTime(Date.parse("2026-12-23T00:00:00Z"));
    const el = new FakeEl({ "data-cd": "2026-12-22T00:00:00+08:00", "data-cd-u": "rel", "data-cd-v": "–" }, [], ["cd-pending"]);
    boot(el);
    expect(el.getAttribute("data-cd-v")).toBe("–");
    expect(el.classes.has("cd-pending")).toBe(true);
  });

  it("never throws on a malformed target", () => {
    vi.setSystemTime(Date.parse("2026-11-29T00:00:00Z"));
    const el = new FakeEl({ "data-cd": "not a date", "data-cd-u": "rel", "data-cd-v": "–" });
    expect(() => boot(el)).not.toThrow();
    expect(el.getAttribute("data-cd-v")).toBe("–");
  });
});
