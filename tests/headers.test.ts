import fs from "node:fs";
import { describe, expect, it } from "vitest";

/* Hardened response headers on every path in vercel.json: enforce CSP,
   anti-clickjacking, origin isolation, explicit CORS origin, and restricted
   Permissions-Policy while preserving mobile tilt (accelerometer/gyroscope)
   and YouTube privacy-enhanced embeds on /version. */

type HeaderEntry = { key: string; value: string };
type HeaderRule = { source: string; headers: HeaderEntry[] };

describe("the host's safety headers", () => {
  const v = JSON.parse(fs.readFileSync("vercel.json", "utf8")) as { headers: HeaderRule[] };
  const rule = v.headers.find((h) => h.source === "/(.*)");
  const get = (key: string) => rule?.headers.find((h) => h.key.toLowerCase() === key.toLowerCase())?.value;

  it("sets core browser security and origin isolation headers on every path", () => {
    expect(get("X-Content-Type-Options")).toBe("nosniff");
    expect(get("X-Frame-Options")).toBe("DENY");
    expect(get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(get("Cross-Origin-Opener-Policy")).toBe("same-origin");
    expect(get("Cross-Origin-Resource-Policy")).toBe("same-origin");
    expect(get("Access-Control-Allow-Origin")).toBe("https://wuwa-today.vercel.app");
  });

  it("never sets wildcard CORS or embed-breaking COEP", () => {
    for (const h of v.headers) {
      for (const entry of h.headers) {
        if (entry.key.toLowerCase() === "access-control-allow-origin") expect(entry.value).not.toBe("*");
        if (entry.key.toLowerCase() === "cross-origin-embedder-policy") expect(entry.value).not.toContain("require-corp");
      }
    }
  });

  it("enforces Content-Security-Policy with strict defaults and youtube-nocookie frames only", () => {
    const csp = get("Content-Security-Policy") ?? "";
    for (const directive of [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self'",
      "connect-src 'self'",
      "frame-src https://www.youtube-nocookie.com",
      "worker-src 'self'",
      "manifest-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "upgrade-insecure-requests",
    ]) {
      expect(csp).toContain(directive);
    }
    expect(csp).not.toContain("'unsafe-eval'");
  });

  it("restricts unused browser features while keeping Hero tilt and YouTube embeds working", () => {
    const pp = get("Permissions-Policy") ?? "";
    for (const disabled of [
      "camera=()",
      "microphone=()",
      "geolocation=()",
      "payment=()",
      "usb=()",
      "bluetooth=()",
      "serial=()",
      "hid=()",
      "midi=()",
      "display-capture=()",
      "browsing-topics=()",
    ]) {
      expect(pp).toContain(disabled);
    }
    expect(pp).toContain('accelerometer=(self "https://www.youtube-nocookie.com")');
    expect(pp).toContain('gyroscope=(self "https://www.youtube-nocookie.com")');
    expect(pp).toContain('picture-in-picture=(self "https://www.youtube-nocookie.com")');
  });
});
