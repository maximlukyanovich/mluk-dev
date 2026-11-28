import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // The developer's gitignored notes and scratch tooling; a clone has none.
    "docs/local/**",
    // Agent worktrees: other branches' trees, each with its own `.next/` build
    // output; their own gate lints them.
    ".claude/worktrees/**",
  ]),
]);

export default eslintConfig;
