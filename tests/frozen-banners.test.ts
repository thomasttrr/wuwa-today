import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { bannerMeta, banners } from "@/lib/data";

/* The 4.0 rehearsal (Dec 2026): moving banners.json to 4.0, the launch-day
   data edit, failed 11 tests written against the live 3.8 schedule. Whoever
   enters launch data would have met a red verify. So the tests read a frozen
   3.8 copy (tests/fixtures/banners-3.8.json, swapped in by vitest.config.mts),
   and check-data, which reads the real file from disk, keeps the real data
   honest. Refresh the copy on purpose, never as part of a data update. */

describe("the banners the tests see", () => {
  it("are the frozen 3.8 copy, not the live file", () => {
    const frozen = JSON.parse(fs.readFileSync("tests/fixtures/banners-3.8.json", "utf8"));
    expect(bannerMeta.version).toBe("3.8");
    expect(banners.map((b) => b.id)).toEqual(frozen.banners.map((b: { id: string }) => b.id));
    expect(frozen._meta.frozen).toMatch(/frozen/i);
    expect((bannerMeta as { frozen?: string }).frozen).toBe(frozen._meta.frozen);
  });
});
