import { beforeAll, expect, test } from "bun:test";

import { Arbitrary, Effect, Schema } from "effect";

import {
  createMemoryScheduler,
  lastReview,
  MAX_INTERVAL_DAYS,
} from "./memory.ts";
import type { Memory, MemoryScheduler } from "./memory.ts";
import { replay } from "./replay.ts";
import { buildSession } from "./session.ts";
import type { LearnerState } from "./state.ts";
import { topicReadiness, topicStatus } from "./status.ts";
import { sampleCurriculum, simulation, study } from "./testing/student.ts";
import { REVIEW_ONLY_MINUTES, SESSION_LENGTHS } from "./tuning.ts";

let scheduler: MemoryScheduler;

beforeAll(async () => {
  scheduler = await createMemoryScheduler();
});

/** A random student and study habit. Effect derives the generator from the schema. */
const Case = Schema.Struct({
  ability: Schema.Finite.pipe(
    Schema.check(Schema.isBetween({ maximum: 9, minimum: 1 }))
  ),
  growth: Schema.Finite.pipe(
    Schema.check(Schema.isBetween({ maximum: 0.6, minimum: 0 }))
  ),
  minutes: Schema.Literals(SESSION_LENGTHS),
  recall: Schema.Finite.pipe(
    Schema.check(Schema.isBetween({ maximum: 1, minimum: 0.3 }))
  ),
  seed: Schema.Int.pipe(
    Schema.check(Schema.isBetween({ maximum: 1_000_000, minimum: 1 }))
  ),
});

type Case = typeof Case.Type;

const studied = (input: Case) =>
  study(
    simulation(scheduler, {
      days: 25,
      minutes: input.minutes,
      seed: input.seed,
      student: {
        ability: input.ability,
        growth: input.growth,
        recall: input.recall,
      },
    })
  );

/** Checks a law against many random students and reports the smallest failure. */
const holdsForEveryStudent = async (law: (input: Case) => boolean) => {
  const result = await Effect.runPromise(
    Arbitrary.checkEffect(Arbitrary.schema(Case), law, { runs: 40 })
  );

  expect(Arbitrary.formatCheckFailure(result)).toBeUndefined();
};

const memoriesOf = (state: LearnerState): readonly Memory[] =>
  [
    ...[...state.skills.values()].map((skill) => skill.memory),
    ...[...state.items.values()].map((item) => item.memory),
  ].filter((memory) => memory !== undefined);

const snapshot = (state: LearnerState) =>
  JSON.stringify({
    items: [...state.items],
    knowledge: [...state.knowledge],
    skills: [...state.skills],
  });

test("replaying the same log always gives the same state", async () => {
  await holdsForEveryStudent((input) => {
    const { events } = studied(input);
    const first = replay(sampleCurriculum, scheduler, events);
    const second = replay(sampleCurriculum, scheduler, events);

    return snapshot(first) === snapshot(second);
  });
});

test("ratings stay between 0 and 10", async () => {
  await holdsForEveryStudent((input) => {
    const state = replay(sampleCurriculum, scheduler, studied(input).events);

    return [...state.skills.values()].every(
      (skill) => skill.rating >= 0 && skill.rating <= 10
    );
  });
});

test("no review is scheduled further away than the interval cap", async () => {
  await holdsForEveryStudent((input) => {
    const state = replay(sampleCurriculum, scheduler, studied(input).events);

    return memoriesOf(state).every(
      (memory) => memory.card.scheduledDays <= MAX_INTERVAL_DAYS
    );
  });
});

test("credit from another topic never counts as knowing a topic", async () => {
  await holdsForEveryStudent((input) => {
    const { events } = studied(input);
    const state = replay(sampleCurriculum, scheduler, events);
    const now = events.at(-1)?.at ?? 0;

    return [...state.skills.values()].every(
      (skill) =>
        skill.memory === undefined ||
        lastReview(skill.memory)?.source !== "implicit" ||
        topicReadiness(sampleCurriculum, state, skill.topicId, now) !== "known"
    );
  });
});

test("a session never runs over its minutes", async () => {
  await holdsForEveryStudent((input) =>
    studied(input).plans.every(
      (plan) =>
        plan.tasks.reduce((sum, task) => sum + task.minutes, 0) <= input.minutes
    )
  );
});

test("a session works through one subject, then the next", async () => {
  await holdsForEveryStudent((input) =>
    studied(input).plans.every((plan) => {
      const order = plan.tasks.map((task) => task.courseId);

      const blocks = order.filter(
        (courseId, index) => courseId !== order[index - 1]
      );

      return new Set(blocks).size === blocks.length;
    })
  );
});

test("the shortest session holds reviews only", async () => {
  await holdsForEveryStudent((input) =>
    studied({ ...input, minutes: REVIEW_ONLY_MINUTES }).plans.every((plan) =>
      plan.tasks.every((task) => task._tag !== "Lesson")
    )
  );
});

test("a lesson is never served for a locked topic", async () => {
  await holdsForEveryStudent((input) => {
    const { events, plans } = studied(input);

    return plans.every((plan) => {
      const before = events.filter((event) => event.at <= plan.now);
      const state = replay(sampleCurriculum, scheduler, before);

      return plan.tasks.every(
        (task) =>
          task._tag !== "Lesson" ||
          topicStatus(sampleCurriculum, state, task.topicId) !== "locked"
      );
    });
  });
});

test("a plan never asks for the same review twice", async () => {
  await holdsForEveryStudent((input) =>
    studied(input).plans.every((plan) => {
      const keys = plan.tasks.flatMap((task): readonly string[] => {
        if (task._tag === "ItemReview") {
          return [task.itemId];
        }

        return task._tag === "ProblemReview" ? task.covers : [];
      });

      return new Set(keys).size === keys.length;
    })
  );
});

test("an empty log gives a first session with lessons only", () => {
  const state = replay(sampleCurriculum, scheduler, []);

  const plan = buildSession(
    { curriculum: sampleCurriculum, scheduler, state },
    { minutes: 60, now: Date.parse("2027-01-11T08:00:00.000Z") }
  );

  const tasks = plan.blocks.flatMap((block) => block.tasks);
  expect(tasks.length).toBeGreaterThan(0);
  expect(tasks.every((task) => task._tag === "Lesson")).toBe(true);
  expect(plan.postponed).toBe(0);
});
