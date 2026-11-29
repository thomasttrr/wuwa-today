import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = path.dirname(fileURLToPath(import.meta.url));

// Unit tests for the pure logic under lib/ and scripts/ (dates, boot-script
// parity, data rules, pull math, search scoring). Node environment: nothing
// here renders React; browser globals a test needs are stubbed in that test.
export default defineConfig({
  resolve: {
    alias: [{ find: /^@\//, replacement: `${root}/` }],
  },
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
  },
});
