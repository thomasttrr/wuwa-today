import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import framing from "@/data/face-framing.json";

/* Every page crops the 500px icon to one fixed square (36,52 to 336,352), so
   an icon framed differently shows a cut or tiny face (Dec 2026: Lucielle,
   the Rovers, Lily, Xuanling). scripts/frame-faces.mjs re-frames those from
   data/face-framing.json; these checks keep the fix from being lost. */

const CHARS = path.join(process.cwd(), "public", "images", "chars");
const faces = framing.faces as Record<string, { from: string; out: string; why: string; file?: string; base?: string }>;
const sha = (p: string) => createHash("sha256").update(fs.readFileSync(p)).digest("hex");

/** Width and height from a WebP header (VP8X, VP8L or VP8). */
function webpSize(p: string): [number, number] {
  const b = fs.readFileSync(p);
  const kind = b.toString("ascii", 12, 16);
  if (kind === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (kind === "VP8L") {
    const bits = b.readUInt32LE(21);
    return [1 + (bits & 0x3fff), 1 + ((bits >> 14) & 0x3fff)];
  }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}

describe("Character face framing", () => {
  it("keeps every icon 500px square, so the shared crop lands in the same place", () => {
    const off = fs
      .readdirSync(CHARS)
      .filter((f) => f.endsWith(".webp"))
      .filter((f) => webpSize(path.join(CHARS, f)).join("x") !== "500x500");
    expect(off).toEqual([]);
  });

  it("still serves each re-framed icon the script wrote", () => {
    const stale = Object.entries(faces)
      .filter(([slug, f]) => sha(path.join(CHARS, `${slug}.webp`)) !== f.out)
      .map(([slug]) => slug);
    // Replaced an icon on purpose? Re-run scripts/frame-faces.mjs (or drop its entry).
    expect(stale).toEqual([]);
  });

  it("names a real source and a reason for each entry", () => {
    for (const [slug, f] of Object.entries(faces)) {
      expect(f.why, slug).toBeTruthy();
      if (f.from === "render") expect(fs.existsSync(path.join(process.cwd(), f.file ?? "")), slug).toBe(true);
      else expect(f.from === "icon" && /^[0-9a-f]{7,40}$/.test(f.base ?? ""), slug).toBe(true);
    }
  });
});
