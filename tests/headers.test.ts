import fs from "node:fs";
import { describe, expect, it } from "vitest";

/* The host sends three safety headers on every response (optimizer,
   Dec 14, 2026): browsers must not guess a file's type, links to other
   sites carry only this site's origin, and no page may ask for the
   camera, microphone or location — nothing here uses them. */

describe("the host's safety headers", () => {
  it("apply to every path", () => {
    const v = JSON.parse(fs.readFileSync("vercel.json", "utf8"));
    const rule = v.headers.find((h: { source: string }) => h.source === "/(.*)");
    expect(rule?.headers).toContainEqual({ key: "X-Content-Type-Options", value: "nosniff" });
    expect(rule?.headers).toContainEqual({
      key: "Referrer-Policy",
      value: "strict-origin-when-cross-origin",
    });
    expect(rule?.headers).toContainEqual({
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=()",
    });
  });
});
