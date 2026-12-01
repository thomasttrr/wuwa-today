import { describe, expect, it } from "vitest";
import { formatServerDate, formatServerDay, formatServerWeekday, formatSpan, nextDailyReset, nextWeeklyReset, relSpan, SERVER_OPTIONS } from "@/lib/dates";

const at = (iso: string) => new Date(iso);
const offset = (id: string) => SERVER_OPTIONS.find((s) => s.id === id)!.offsetHours;

describe("nextDailyReset (04:00 server time)", () => {
  it("America (UTC-5): 04:00 server is 09:00 UTC", () => {
    expect(nextDailyReset(offset("america"), at("2026-11-29T08:59:00Z")).toISOString()).toBe("2026-11-29T09:00:00.000Z");
  });
  it("is strictly in the future: exactly at reset rolls to tomorrow", () => {
    expect(nextDailyReset(offset("america"), at("2026-11-29T09:00:00Z")).toISOString()).toBe("2026-11-30T09:00:00.000Z");
  });
  it("Asia (UTC+8): 04:00 server is 20:00 UTC the day before", () => {
    expect(nextDailyReset(offset("asia"), at("2026-11-29T19:59:00Z")).toISOString()).toBe("2026-11-29T20:00:00.000Z");
    expect(nextDailyReset(offset("asia"), at("2026-11-29T20:00:00Z")).toISOString()).toBe("2026-11-30T20:00:00.000Z");
  });
  it("Europe (UTC+1) across a month end", () => {
    expect(nextDailyReset(offset("europe"), at("2026-11-30T03:30:00Z")).toISOString()).toBe("2026-12-01T03:00:00.000Z");
  });
  it("is always within the next 24 hours", () => {
    for (let t = Date.parse("2026-11-01T00:00:00Z"); t < Date.parse("2026-11-03T00:00:00Z"); t += 7 * 60_000) {
      for (const s of SERVER_OPTIONS) {
        const left = nextDailyReset(s.offsetHours, new Date(t)).getTime() - t;
        expect(left).toBeGreaterThan(0);
        expect(left).toBeLessThanOrEqual(86_400_000);
      }
    }
  });
});

describe("nextWeeklyReset (Monday 04:00 server time)", () => {
  // 2026-11-29 is a Sunday.
  it("America: Sunday afternoon UTC → Monday 09:00 UTC", () => {
    expect(nextWeeklyReset(offset("america"), at("2026-11-29T12:00:00Z")).toISOString()).toBe("2026-11-30T09:00:00.000Z");
  });
  it("exactly at the reset rolls a full week", () => {
    expect(nextWeeklyReset(offset("america"), at("2026-11-30T09:00:00Z")).toISOString()).toBe("2026-12-07T09:00:00.000Z");
  });
  it("Asia: the reset lands on Sunday 20:00 UTC", () => {
    expect(nextWeeklyReset(offset("asia"), at("2026-11-29T19:59:00Z")).toISOString()).toBe("2026-11-29T20:00:00.000Z");
    expect(nextWeeklyReset(offset("asia"), at("2026-11-29T20:00:00Z")).toISOString()).toBe("2026-12-06T20:00:00.000Z");
  });
  it("is always a Monday 04:00 in server time, within the next 7 days", () => {
    for (let t = Date.parse("2026-11-01T00:00:00Z"); t < Date.parse("2026-11-16T00:00:00Z"); t += 53 * 60_000) {
      for (const s of SERVER_OPTIONS) {
        const r = nextWeeklyReset(s.offsetHours, new Date(t));
        const server = new Date(r.getTime() + s.offsetHours * 3_600_000);
        expect(server.getUTCDay()).toBe(1);
        expect(server.getUTCHours()).toBe(4);
        expect(r.getTime() - t).toBeGreaterThan(0);
        expect(r.getTime() - t).toBeLessThanOrEqual(7 * 86_400_000);
      }
    }
  });
});

describe("span formatters", () => {
  it("relSpan keeps the zero part and floors to 0m", () => {
    expect(relSpan(0)).toBe("0m");
    expect(relSpan(-5_000)).toBe("0m");
    expect(relSpan(59_999)).toBe("0m");
    expect(relSpan(86_400_000)).toBe("1d 0h");
    expect(relSpan(5 * 3_600_000 + 12 * 60_000)).toBe("5h 12m");
    expect(relSpan(14 * 86_400_000 + 6 * 3_600_000 + 59 * 60_000)).toBe("14d 6h");
  });
  it("formatSpan drops zero parts and never shows less than 1m", () => {
    expect(formatSpan(0)).toBe("1m");
    expect(formatSpan(-1)).toBe("1m");
    expect(formatSpan(3_600_000)).toBe("1h");
    expect(formatSpan(90 * 60_000)).toBe("1h 30m");
    expect(formatSpan(86_400_000)).toBe("1d");
    expect(formatSpan(25 * 3_600_000)).toBe("1d 1h");
  });
});

describe("server-time formatting is pinned to UTC+8", () => {
  it("a just-after-midnight server time stays on its server day in any viewer zone", () => {
    expect(formatServerDate("2026-12-03T00:30:00+08:00")).toBe("Dec 3, 2026");
    expect(formatServerDay("2026-12-03T00:30:00+08:00")).toBe("Dec 3");
  });
  it("null means no announced expiry", () => {
    expect(formatServerDate(null)).toBe("No expiry announced");
  });
});

describe("formatServerWeekday", () => {
  it("names the server day with its weekday", () => {
    expect(formatServerWeekday("2026-12-03T10:00:00+08:00")).toBe("Thu Dec 3");
    expect(formatServerWeekday("2026-12-02T20:00:00Z")).toBe("Thu Dec 3");
  });
});
