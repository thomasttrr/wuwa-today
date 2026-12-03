import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

// git check-ignore exits 0 when a path is ignored, 1 when it is not.
const ignored = (p: string) => {
  try {
    execFileSync("git", ["check-ignore", "-q", "--no-index", p]);
    return true;
  } catch {
    return false;
  }
};

describe("local tool output stays out of git", () => {
  it("ignores the snapshot runs and plan workspaces", () => {
    expect(ignored(".superpowers/snaps/base/home@375x812.json")).toBe(true);
    expect(ignored(".superpowers/sdd/plan/progress.md")).toBe(true);
  });

  it("ignores Playwright's console logs", () => {
    expect(ignored(".playwright-mcp/console.log")).toBe(true);
  });
});
