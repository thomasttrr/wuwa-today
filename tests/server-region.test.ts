import { describe, expect, it } from "vitest";
import { inferServerRegion, nextServerRegion, parseServerRegion, serverOption } from "@/lib/server-region";

describe("server-region", () => {
  it("parses valid server ids case-insensitively and rejects unknown values", () => {
    expect(parseServerRegion("america")).toBe("america");
    expect(parseServerRegion(" EUROPE ")).toBe("europe");
    expect(parseServerRegion("asia")).toBe("asia");
    expect(parseServerRegion("sea")).toBeNull();
    expect(parseServerRegion("")).toBeNull();
    expect(parseServerRegion(null)).toBeNull();
  });

  it("infers a sensible first-visit default from IANA timezones", () => {
    expect(inferServerRegion("America/New_York")).toBe("america");
    expect(inferServerRegion("America/Los_Angeles")).toBe("america");
    expect(inferServerRegion("Europe/London")).toBe("europe");
    expect(inferServerRegion("Africa/Johannesburg")).toBe("europe");
    expect(inferServerRegion("Asia/Singapore")).toBe("asia");
    expect(inferServerRegion("Australia/Sydney")).toBe("asia");
    expect(inferServerRegion("")).toBe("asia");
  });

  it("cycles america -> europe -> asia -> america", () => {
    expect(nextServerRegion("america")).toBe("europe");
    expect(nextServerRegion("europe")).toBe("asia");
    expect(nextServerRegion("asia")).toBe("america");
  });

  it("exposes fixed non-DST offsets and short labels", () => {
    expect(serverOption("america")).toMatchObject({ short: "NA", offsetHours: -5 });
    expect(serverOption("europe")).toMatchObject({ short: "EU", offsetHours: 1 });
    expect(serverOption("asia")).toMatchObject({
      short: "Asia",
      label: "Asia / SEA / TW / HK / MO",
      offsetHours: 8,
    });
  });
});
