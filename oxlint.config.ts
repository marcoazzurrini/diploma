import { defineConfig } from "oxlint";
import antiSlop from "ultracite/oxlint/anti-slop";
import core from "ultracite/oxlint/core";
import react from "ultracite/oxlint/react";
import tanstack from "ultracite/oxlint/tanstack";

export default defineConfig({
  env: core.env,
  extends: [core, react, tanstack, antiSlop],
  ignorePatterns: [
    ...(core.ignorePatterns ?? []),
    ".penna/**",
    "**/routeTree.gen.ts",
    "**/worker-configuration.d.ts",
  ],
  options: { typeAware: true },
  rules: {
    // A schema and its type share one name (`const Topic` and `type Topic`).
    // TypeScript already rejects real redeclarations.
    "no-redeclare": "off",
    // Effect services and tagged errors are small classes that belong
    // together, and `Effect.gen` takes an anonymous generator by convention.
    "max-classes-per-file": "off",
    "func-names": "off",
  },
  overrides: [
    {
      // Effect services expose `.use(...)`, which the React hook rule
      // mistakes for a hook. Only the app and the UI package hold React code.
      files: ["packages/{core,flows,log,grading,course-format,db,auth}/**"],
      rules: { "react-hooks/rules-of-hooks": "off" },
    },
  ],
});
