/* Teams in the new look (plan 8, Task 8): the mode tabs, the index's face
   buttons, and the old look gone. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { rules } from "./css-rules";

const css = rules("app/teams/teams-select.css");
const named = (sel: string, media = "") => css.filter((r) => r.selectors.some((s) => s.endsWith(sel)) && r.media === media);

describe("Teams' sheet", () => {
  it("lays the four modes out two to a row", () => {
    const body = named(".tm-modes")[0].body;
    expect(body).toMatch(/display:\s*grid/);
    expect(body).toMatch(/grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  });

  it("draws a mode as paper with an ink rule, and the selected one ink on paper, as the rail does", () => {
    const tab = named(".tm-mode")[0].body;
    expect(tab).toMatch(/background:\s*var\(--paper\)/);
    expect(tab).toMatch(/color:\s*var\(--ink\)/);
    const on = named('.tm-mode[aria-selected="true"]')[0].body;
    expect(on).toMatch(/background:\s*var\(--ink\)/);
    expect(on).toMatch(/color:\s*var\(--paper\)/);
    expect(named(".tm-mode-name")[0].body).toMatch(/font-family:\s*var\(--font-display\);[\s\S]*font-size:\s*19px/);
  });

  it("keeps the index's face buttons and the switch at 44px or more", () => {
    const ix = named(".tm-ix")[0].body;
    expect(ix).toMatch(/min-width:\s*44px/);
    expect(ix).toMatch(/min-height:\s*44px/);
    expect(named(".tm-switch button")[0].body).toMatch(/min-height:\s*44px/);
  });
});

describe("the old Teams look", () => {
  it("is gone: no teams.css, no og- classes, no PageHero", () => {
    expect(existsSync("app/teams/teams.css")).toBe(false);
    const files = ["components/TeamsExplorer.tsx", ...readdirSync("app/teams").filter((f) => f.endsWith(".tsx")).map((f) => `app/teams/${f}`)];
    for (const f of files) expect(readFileSync(f, "utf8"), f).not.toMatch(/\bog-|PageHero/);
  });
});
