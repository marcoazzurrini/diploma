import { expect, test } from "bun:test";

import { parseCourse } from "@diploma/course-format";
import { Result } from "effect";

import { coursePackages } from "./index.ts";

test("every course package is valid", () => {
  for (const raw of coursePackages) {
    const parsed = parseCourse(raw);
    expect(Result.isFailure(parsed) ? parsed.failure : []).toEqual([]);
  }
});

test("every generated answer is a whole number, a simple fraction or a short decimal", () => {
  for (const raw of coursePackages) {
    const parsed = parseCourse(raw);
    const topics = Result.isSuccess(parsed) ? parsed.success.topics : [];

    for (const topic of topics) {
      for (const problem of topic.kind === "skill" ? topic.problems : []) {
        for (const step of problem.steps) {
          const value = step.check?._tag === "Numeric" ? step.check.value : 0;
          expect(Number.isFinite(value)).toBe(true);
          // Sixths and two decimals both divide 600 evenly.
          expect(Math.abs(value * 600 - Math.round(value * 600))).toBeLessThan(
            1e-6
          );
        }
      }
    }
  }
});
