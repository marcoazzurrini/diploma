import { expect, test } from "bun:test";

import {
  buildCurriculum,
  buildSession,
  createMemoryScheduler,
  replay,
} from "@diploma/core";
import type { LearnerEvent } from "@diploma/core";
import { parseCourse } from "@diploma/course-format";
import {
  sampleKnowledgeCourse,
  sampleSkillCourse,
} from "@diploma/course-format/testing";
import { Result } from "effect";

import {
  currentActivity,
  finishActivity,
  startSession,
} from "./session-progress.ts";

const courses = [sampleKnowledgeCourse, sampleSkillCourse].flatMap((raw) => {
  const parsed = parseCourse(raw);

  return Result.isSuccess(parsed) ? [parsed.success] : [];
});

const curriculum = buildCurriculum(courses);
const NOW = Date.parse("2027-01-11T08:00:00.000Z");

const begin = async (events: readonly LearnerEvent[] = []) => {
  const scheduler = await createMemoryScheduler();
  const state = replay(curriculum, scheduler, events);

  const plan = buildSession(
    { curriculum, scheduler, state },
    { minutes: 60, now: NOW }
  );

  return {
    progress: startSession(curriculum, plan, 60, NOW),
    scheduler,
    state,
  };
};

test("a first session opens each lesson with its text or example", async () => {
  const { progress, state } = await begin();
  const first = currentActivity(curriculum, state, progress).activity;
  expect(["Reading", "Example"]).toContain(first?._tag ?? "");
});

test("a skill lesson serves practice problems after its example", async () => {
  const { progress, state } = await begin();
  let current = progress;
  let seen = currentActivity(curriculum, state, current);

  while (seen.activity !== undefined && seen.activity._tag !== "Example") {
    current = finishActivity(seen.progress);
    seen = currentActivity(curriculum, state, current);
  }

  expect(seen.activity?._tag).toBe("Example");

  const practice = currentActivity(
    curriculum,
    state,
    finishActivity(seen.progress)
  );

  expect(practice.activity).toMatchObject({ _tag: "Problem", mode: "lesson" });
});

test("finishing every activity ends the session and fills every block", async () => {
  const { progress, state } = await begin();
  let seen = currentActivity(curriculum, state, progress);
  let guard = 0;

  while (seen.activity !== undefined && guard < 200) {
    guard += 1;
    seen = currentActivity(curriculum, state, finishActivity(seen.progress));
  }

  expect(seen.activity).toBeUndefined();
  expect(
    seen.progress.blocks.every((block) => block.done === block.total)
  ).toBe(true);
});
