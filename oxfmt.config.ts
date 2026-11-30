import { defineConfig } from "oxfmt";
import ultracite from "ultracite/oxfmt";

export default defineConfig({
  ...ultracite,
  ignorePatterns: [
    ...(ultracite.ignorePatterns ?? []),
    ".penna/**",
    "design/**",
    "research/**",
    "REQUIREMENTS.md",
    "**/routeTree.gen.ts",
    "**/worker-configuration.d.ts",
  ],
});
