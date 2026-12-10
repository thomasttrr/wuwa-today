import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
      // Agent worktrees and plan workspaces: other checkouts, not this one's code.
      ".claude/**",
      ".superpowers/**",
      // Third-party code, kept byte for byte as published (vendor/rigby2d/SOURCE.md).
      "vendor/**",
      // Local game asset dump (gitignored, ~55k non-code files).
      "3d-stuff/**",
    ],
  },
];

export default eslintConfig;
