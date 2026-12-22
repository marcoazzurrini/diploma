import { expect, test } from "bun:test";

import { createMemoryScheduler, replay } from "@diploma/core";
import { CourseId, ItemId, TopicId } from "@diploma/course-format";
import { sectionsFor } from "@diploma/courses";
import {
  roundSize,
  startSession,
  startRounds,
  stepRound,
  finishActivity,
  currentActivity,
} from "@diploma/flows";

import {
  needsReview,
  checkpoint,
  resultFor,
  previousAnswer,
} from "./attempt.ts";
import { curriculum } from "./courses.ts";

const courseId = CourseId.make("storia");
const topicId = TopicId.make("s00.borghesia");

const plan = (id: string) =>
  startSession(
    curriculum,
    {
      blocks: [
        {
          courseId,
          tasks: [
            {
              courseId,
              topicId: TopicId.make(id),
              minutes: 15,
              _tag: "Lesson",
            },
          ],
        },
      ],
      postponed: 0,
    },
    15,
    123
  );

test("each pilot reading covers every existing card once", () => {
  for (const id of ["s00.borghesia", "s00.marx", "s00.destra"]) {
    const original = plan(id);
    const guided = startRounds(original, sectionsFor);

    const cards = (q: typeof original.queue) =>
      q
        .flatMap((entry) => (entry._tag === "Card" ? [entry.itemId] : []))
        .toSorted();

    expect(cards(guided.queue)).toEqual(cards(original.queue));
    expect(
      guided.queue.filter((entry) => entry._tag === "Reading")
    ).toHaveLength(sectionsFor(id)?.length ?? 0);
    expect(guided.queue[0]).toMatchObject({ _tag: "Reading", section: 0 });
  }
});

test("short rounds stop at each new reading and before the independent synthesis", async () => {
  const state = replay(curriculum, await createMemoryScheduler(), []);
  let p = startRounds(plan(topicId), sectionsFor);
  const boundaries: number[] = [];
  let count = 0;

  while (p.queue.length) {
    const [head] = p.queue;
    expect(roundSize(p)).toBeLessThanOrEqual(2);

    if (head._tag === "Card") {
      count += 1;
    }

    const next = currentActivity(curriculum, state, finishActivity(p));

    const step = stepRound(
      p,
      next,
      head._tag === "Card"
        ? { label: head.itemId, outcome: "independent" }
        : undefined
    );

    if (step.summary) {
      boundaries.push(count);
    }

    p = step.progress;
  }

  expect(boundaries).toEqual([2, 4, 6, 8]);
  expect(count).toBe(9);
});

const itemId = ItemId.make("s00.borghesia.proletariato");
const activity = { _tag: "Card", courseId, topicId, itemId } as const;

const grade = (overruled: boolean) => ({
  reported: false,
  slots: [
    {
      answer: "operai",
      judgement: { correct: false, grader: "code" as const },
      overruled,
      question: {
        id: itemId,
        long: false,
        prompt: "Classe?",
        expected: "Proletariato",
      },
    },
  ],
});

test("resuming, repairing or contesting never creates a second review", () => {
  const initial = checkpoint(activity, undefined, grade(false), 100);

  if (!initial) {
    throw new Error("No checkpoint");
  }

  expect(initial.events).toHaveLength(1);
  expect(previousAnswer(initial.events, itemId)).toBe(false);
  expect(needsReview(initial.events[0], initial.events)).toBe(true);
  expect(
    previousAnswer(initial.events, itemId, initial.attempt.id)
  ).toBeUndefined();
  expect(resultFor(activity, initial.attempt, true)?.outcome).toBe("assisted");
  expect(
    checkpoint(activity, initial.attempt, grade(false), 102)?.events
  ).toEqual([]);
  const override = checkpoint(activity, initial.attempt, grade(true), 104);
  expect(needsReview(initial.events[0], override?.events ?? [])).toBe(false);
  expect(override?.events).toEqual([
    {
      _tag: "VerdictOverruled",
      answerId: initial.attempt.id,
      correct: true,
      courseId,
      at: 104,
    },
  ]);
  expect(
    previousAnswer([...initial.events, ...(override?.events ?? [])], itemId)
  ).toBe(true);
  expect(
    checkpoint(activity, override?.attempt, grade(false), 110)?.events[0]
  ).toMatchObject({ correct: false, answerId: initial.attempt.id });
});
