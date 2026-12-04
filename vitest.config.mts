import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = path.dirname(fileURLToPath(import.meta.url));

// Unit tests for the pure logic under lib/ and scripts/ (dates, boot-script
// parity, data rules, pull math, search scoring). Node environment: nothing
// here renders React; browser globals a test needs are stubbed in that test.
export default defineConfig({
  resolve: {
    alias: [
      // Tests read a frozen 3.8 schedule, so a version's launch-day data edit
      // can't fail them (tests/frozen-banners.test.ts says why). Before the
      // @/ rule: it must see the specifier as written.
      { find: /^(?:@\/|(?:\.\.\/)+)data\/banners\.json$/, replacement: `${root}/tests/fixtures/banners-3.8.json` },
      { find: /^@\//, replacement: `${root}/` },
    ],
  },
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
  },
});
