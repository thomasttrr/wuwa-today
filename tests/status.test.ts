import { describe, expect, it } from "vitest";
import { codesLiveAt, liveNewestFirst, newestLiveCode, parseBuildNow, statusAt } from "@/lib/status";

const t = (iso: string) => Date.parse(iso);
const phase1 = { id: "p1", status: "active", startsAt: "2026-11-12T10:00:00+08:00", endsAt: "2026-12-03T09:59:00+08:00" };
const phase2 = { id: "p2", status: "upcoming", startsAt: "2026-12-03T04:00:00+08:00", endsAt: "2026-12-21T11:59:00+08:00" };

describe("parseBuildNow", () => {
  it("uses the fallback when unset or blank", () => {
    expect(parseBuildNow(undefined, 42)).toBe(42);
    expect(parseBuildNow("  ", 42)).toBe(42);
  });
  it("parses an ISO time", () => {
    expect(parseBuildNow("2026-12-22T12:00:00Z", 0)).toBe(t("2026-12-22T12:00:00Z"));
  });
  it("throws on a value that isn't a date instead of building with NaN", () => {
    expect(() => parseBuildNow("tomorrow", 0)).toThrow(/WUWA_BUILD_NOW is not a date: "tomorrow"/);
  });
});

describe("statusAt", () => {
  it("derives status from the dates, ignoring the stored field", () => {
    expect(statusAt(phase2, t("2026-12-01T00:00:00Z"))).toBe("upcoming");
    expect(statusAt(phase2, t("2026-12-10T00:00:00Z"))).toBe("active");
    expect(statusAt(phase1, t("2026-12-10T00:00:00Z"))).toBe("ended");
  });
  it("start is inclusive, end is exclusive", () => {
    expect(statusAt(phase1, t("2026-11-12T10:00:00+08:00"))).toBe("active");
    expect(statusAt(phase1, t("2026-12-03T09:59:00+08:00"))).toBe("ended");
  });
  it("an open-ended item stays active; an unusable start falls back to the stored status", () => {
    expect(statusAt({ status: "x", startsAt: "2026-01-01T00:00:00Z", endsAt: null }, t("2030-01-01T00:00:00Z"))).toBe("active");
    expect(statusAt({ status: "ended", startsAt: "TBA", endsAt: null }, 0)).toBe("ended");
  });
});

describe("liveNewestFirst", () => {
  it("leads with the newer phase while estimated phase times overlap", () => {
    const overlap = t("2026-12-03T06:00:00+08:00");
    expect(liveNewestFirst([phase1, phase2], overlap).map((b) => b.id)).toEqual(["p2", "p1"]);
    expect(liveNewestFirst([phase2, phase1], overlap).map((b) => b.id)).toEqual(["p2", "p1"]);
  });
  it("is just the live phase outside the overlap", () => {
    expect(liveNewestFirst([phase1, phase2], t("2026-11-29T00:00:00Z")).map((b) => b.id)).toEqual(["p1"]);
    expect(liveNewestFirst([phase1, phase2], t("2026-12-25T00:00:00Z"))).toEqual([]);
  });
});

describe("codesLiveAt", () => {
  const codes = [
    { code: "A", expiresAt: null },
    { code: "B", expiresAt: "2026-12-01T23:59:00+08:00" },
    { code: "C", expiresAt: "garbled" },
  ];
  it("drops codes expired at the given instant and keeps codes with no usable expiry", () => {
    expect(codesLiveAt(codes, t("2026-11-29T00:00:00Z")).map((c) => c.code)).toEqual(["A", "B", "C"]);
    expect(codesLiveAt(codes, t("2026-12-02T00:00:00Z")).map((c) => c.code)).toEqual(["A", "C"]);
  });
});

describe("newestLiveCode", () => {
  const now = t("2026-11-30T00:00:00+08:00");

  it("picks the most recently added code that still works", () => {
    const codes = [
      { code: "OLD", expiresAt: null, addedAt: "2026-10-01T00:00:00+08:00" },
      { code: "GONE", expiresAt: "2026-11-01T00:00:00+08:00", addedAt: "2026-11-20T00:00:00+08:00" },
      { code: "NEW", expiresAt: null, addedAt: "2026-11-10T00:00:00+08:00" },
      { code: "UNDATED", expiresAt: null },
    ];
    expect(newestLiveCode(codes, now)?.code).toBe("NEW");
  });

  it("keeps file order when nothing says which is newer, and is null with none", () => {
    expect(newestLiveCode([{ code: "A", expiresAt: null }, { code: "B", expiresAt: null }], now)?.code).toBe("A");
    expect(newestLiveCode([], now)).toBeNull();
  });
});
