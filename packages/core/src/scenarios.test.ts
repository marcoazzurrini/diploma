import { beforeAll, expect, test } from "bun:test";

import {
  ItemId,
  MisconceptionId,
  ProblemId,
  StepId,
  TopicId,
} from "@diploma/course-format";

import { AnswerId } from "./events.ts";
import type { LearnerEvent } from "./events.ts";
import { createMemoryScheduler, dueAt, lastReview } from "./memory.ts";
import type { MemoryScheduler } from "./memory.ts";
import {
  emptyPlacement,
  nextPlacementTopic,
  placementQuestion,
  recordPlacement,
} from "./placement.ts";
import { replay } from "./replay.ts";
import { buildSession } from "./session.ts";
import {
  dueReviews,
  skillLevel,
  topicReadiness,
  topicStage,
  topicStatus,
} from "./status.ts";
import {
  knowledgeCourse,
  sampleCurriculum,
  simulation,
  skillCourse,
  study,
} from "./testing/student.ts";
import {
  DAY_MS,
  LEARNED_RATING,
  LESSON_PROBLEM_LIMIT,
  PLACEMENT_INTERVAL_DAYS,
} from "./tuning.ts";

let scheduler: MemoryScheduler;

beforeAll(async () => {
  scheduler = await createMemoryScheduler();
});

const T0 = Date.parse("2027-01-11T08:00:00.000Z");
const EQUAZIONI = TopicId.make("ma.equazioni");
const POLINOMI = TopicId.make("ma.polinomi");
const DEFINITO = TopicId.make("ma.definito");
const AREA = TopicId.make("ma.area");
const MATH = skillCourse.id;

let counter = 0;

const nextId = () => {
  counter += 1;

  return AnswerId.make(`a${counter}`);
};

interface StepInput {
  readonly topicId: TopicId;
  readonly correct: boolean;
}

/** A problem answer whose steps are given outright. */
const problem = (
  topicId: TopicId,
  at: number,
  steps: readonly [StepInput, ...StepInput[]],
  mode: "lesson" | "review" = "review",
  difficulty = 5
): LearnerEvent & { readonly _tag: "ProblemAnswered" } => {
  const answerId = nextId();

  const [first, ...rest] = steps.map((step, index) => ({
    core: true,
    correct: step.correct,
    difficulty,
    stepId: StepId.make(`${answerId}.s${index}`),
    topicId: step.topicId,
  }));

  if (first === undefined) {
    throw new Error("a problem needs a step");
  }

  return {
    _tag: "ProblemAnswered",
    answerId,
    at,
    courseId: MATH,
    grader: "code",
    mode,
    problemId: ProblemId.make(`${topicId}.p${counter}`),
    steps: [first, ...rest],
    topicId,
  };
};

const passed = (topicId: TopicId, at: number) =>
  problem(topicId, at, [{ correct: true, topicId }]);

const failed = (topicId: TopicId, at: number) =>
  problem(topicId, at, [{ correct: false, topicId }]);

const placedAll = (at: number, known: readonly TopicId[]): LearnerEvent => ({
  _tag: "PlacementCompleted",
  at,
  courseId: MATH,
  known,
});

const stateAfter = (events: readonly LearnerEvent[]) =>
  replay(sampleCurriculum, scheduler, events);

const skill = (events: readonly LearnerEvent[], topicId: TopicId) => {
  const found = stateAfter(events).skills.get(topicId);

  if (found === undefined) {
    throw new Error(`no state for ${topicId}`);
  }

  return found;
};

const learnedShare = (ability: number, growth: number) => {
  let learned = 0;
  const runs = 200;

  for (let seed = 1; seed <= runs; seed += 1) {
    const { events } = study(
      simulation(scheduler, {
        courseId: MATH,
        days: 1,
        minutes: 15,
        seed,
        student: { ability, growth, recall: 0.9 },
      })
    );

    if (stateAfter(events).skills.get(EQUAZIONI)?.phase === "review") {
      learned += 1;
    }
  }

  return learned / runs;
};

test("a capable student passes a lesson in one run, a weak one does not", () => {
  expect(learnedShare(6.5, 0)).toBeGreaterThan(0.8);
  expect(learnedShare(2.5, 0)).toBeLessThan(0.15);
});

test("a skill topic stays locked until its key prerequisite is learned", () => {
  expect(topicStatus(sampleCurriculum, stateAfter([]), EQUAZIONI)).toBe(
    "available"
  );
  expect(topicStatus(sampleCurriculum, stateAfter([]), POLINOMI)).toBe(
    "locked"
  );
  const learned = [placedAll(T0, [EQUAZIONI])];
  expect(topicStatus(sampleCurriculum, stateAfter(learned), POLINOMI)).toBe(
    "available"
  );
});

test("a failed review of a prerequisite locks the topic built on it until it passes", () => {
  const events = [placedAll(T0, [EQUAZIONI]), failed(EQUAZIONI, T0 + DAY_MS)];
  expect(topicStatus(sampleCurriculum, stateAfter(events), EQUAZIONI)).toBe(
    "relearning"
  );
  expect(topicStatus(sampleCurriculum, stateAfter(events), POLINOMI)).toBe(
    "locked"
  );
  const recovered = [...events, passed(EQUAZIONI, T0 + 2 * DAY_MS)];
  expect(topicStatus(sampleCurriculum, stateAfter(recovered), POLINOMI)).toBe(
    "available"
  );
});

test("two failed reviews in a row send the topic back to its lesson", () => {
  const events = [
    placedAll(T0, [EQUAZIONI]),
    failed(EQUAZIONI, T0 + DAY_MS),
    failed(EQUAZIONI, T0 + 2 * DAY_MS),
  ];

  expect(skill(events, EQUAZIONI).phase).toBe("learning");
});

test("a lesson pauses after the problem limit and resumes after another task", () => {
  const wrong = Array.from({ length: LESSON_PROBLEM_LIMIT }, (_unused, index) =>
    problem(
      EQUAZIONI,
      T0 + index,
      [{ correct: false, topicId: EQUAZIONI }],
      "lesson"
    )
  );

  expect(skill(wrong, EQUAZIONI).lessonPaused).toBe(true);

  const other: LearnerEvent = {
    _tag: "LessonRead",
    at: T0 + 100,
    courseId: knowledgeCourse.id,
    topicId: TopicId.make("st.giolitti"),
  };

  const item: LearnerEvent = {
    _tag: "ItemAnswered",
    answerId: nextId(),
    at: T0 + 101,
    correct: true,
    courseId: knowledgeCourse.id,
    grader: "code",
    itemId: ItemId.make("st.giolitti.i1"),
    topicId: TopicId.make("st.giolitti"),
  };

  expect(skill([...wrong, other, item], EQUAZIONI).lessonPaused).toBe(false);
});

test("a second failed lesson run asks for the key prerequisites first", () => {
  const start = [placedAll(T0, [EQUAZIONI])];

  const wrong = Array.from(
    { length: 2 * LESSON_PROBLEM_LIMIT },
    (_unused, index) =>
      problem(
        POLINOMI,
        T0 + 1 + index,
        [{ correct: false, topicId: POLINOMI }],
        "lesson"
      )
  );

  const stuck = [...start, ...wrong];
  expect(topicStatus(sampleCurriculum, stateAfter(stuck), POLINOMI)).toBe(
    "remediation"
  );
  const remedied = [...stuck, passed(EQUAZIONI, T0 + DAY_MS)];
  expect(topicStatus(sampleCurriculum, stateAfter(remedied), POLINOMI)).toBe(
    "learning"
  );
});

test("credit builds up to a whole implicit review, never a fraction of one", () => {
  const start = [placedAll(T0, [EQUAZIONI, POLINOMI, DEFINITO])];
  const once = [...start, passed(DEFINITO, T0 + 4 * DAY_MS)];
  expect(skill(once, POLINOMI).credit).toBeCloseTo(0.8);
  expect(skill(once, POLINOMI).memory?.reviews.length).toBe(1);
  const twice = [...once, passed(DEFINITO, T0 + 9 * DAY_MS)];
  const credited = skill(twice, POLINOMI);
  expect(credited.credit).toBeCloseTo(0.6);
  expect(credited.memory?.reviews.at(-1)?.source).toBe("implicit");
  expect(
    topicReadiness(
      sampleCurriculum,
      stateAfter(twice),
      POLINOMI,
      T0 + 9 * DAY_MS
    )
  ).toBe("credited");
});

test("a topic takes at most two implicit reviews before an explicit one", () => {
  const events: LearnerEvent[] = [
    placedAll(T0, [EQUAZIONI, POLINOMI, DEFINITO]),
  ];

  for (let review = 1; review <= 8; review += 1) {
    events.push(passed(DEFINITO, T0 + review * 4 * DAY_MS));
  }

  const reviews = skill(events, POLINOMI).memory?.reviews ?? [];
  expect(reviews.filter((entry) => entry.source === "implicit").length).toBe(2);
  const explicit = [...events, passed(POLINOMI, T0 + 40 * DAY_MS)];
  expect(skill(explicit, POLINOMI).implicitRun).toBe(0);
});

test("a struggling topic takes no implicit credit", () => {
  const events = [
    placedAll(T0, [EQUAZIONI, POLINOMI, DEFINITO]),
    failed(POLINOMI, T0 + DAY_MS),
    passed(DEFINITO, T0 + 4 * DAY_MS),
    passed(DEFINITO, T0 + 9 * DAY_MS),
  ];

  expect(skill(events, POLINOMI).credit).toBe(0);
});

test("graded steps count as explicit reviews of the topics they name", () => {
  const events = [
    placedAll(T0, [EQUAZIONI, POLINOMI, DEFINITO, AREA]),
    problem(AREA, T0 + 4 * DAY_MS, [
      { correct: true, topicId: EQUAZIONI },
      { correct: false, topicId: DEFINITO },
      { correct: true, topicId: AREA },
    ]),
  ];

  expect(lastReview(skill(events, EQUAZIONI).memory ?? never())).toMatchObject({
    rating: "good",
    source: "explicit",
  });
  expect(skill(events, DEFINITO).phase).toBe("relearning");
  expect(skill(events, AREA).phase).toBe("relearning");
});

const never = (): never => {
  throw new Error("expected a memory");
};

test("a failed topic makes the topic that contains it due at once", () => {
  const start = [placedAll(T0, [EQUAZIONI, POLINOMI, DEFINITO, AREA])];
  const now = T0 + DAY_MS;

  const dueBefore = dueReviews(
    sampleCurriculum,
    scheduler,
    stateAfter(start),
    MATH,
    now
  );

  expect(dueBefore.map((review) => review.topicId)).not.toContain(AREA);
  const events = [...start, failed(DEFINITO, now)];

  const dueAfter = dueReviews(
    sampleCurriculum,
    scheduler,
    stateAfter(events),
    MATH,
    now
  );

  expect(dueAfter.map((review) => review.topicId)).toContain(AREA);
});

test("overruling a verdict gives the state the right verdict would have given", () => {
  const start = [placedAll(T0, [EQUAZIONI])];
  const wrong = failed(EQUAZIONI, T0 + DAY_MS);
  const [step] = wrong.steps;

  const overruled: LearnerEvent = {
    _tag: "VerdictOverruled",
    answerId: wrong.answerId,
    at: T0 + DAY_MS + 1,
    correct: true,
    courseId: MATH,
    stepId: step.stepId,
  };

  const right = { ...wrong, steps: [{ ...step, correct: true }] as const };
  expect(skill([...start, wrong, overruled], EQUAZIONI)).toEqual(
    skill([...start, right], EQUAZIONI)
  );
});

test("answers to a reported item stop counting", () => {
  const itemId = ItemId.make("st.giolitti.i1");
  const topicId = TopicId.make("st.giolitti");
  const courseId = knowledgeCourse.id;

  const events: LearnerEvent[] = [
    { _tag: "LessonRead", at: T0, courseId, topicId },
    {
      _tag: "ItemAnswered",
      answerId: nextId(),
      at: T0 + 1,
      correct: true,
      courseId,
      grader: "code",
      itemId,
      topicId,
    },
  ];

  expect(stateAfter(events).items.get(itemId)?.memory).toBeDefined();

  const reported: LearnerEvent = {
    _tag: "ContentSuspended",
    at: T0 + 2,
    contentId: itemId,
    courseId,
  };

  const state = stateAfter([...events, reported]);
  expect(state.items.get(itemId)).toBeUndefined();
  const due = dueReviews(sampleCurriculum, scheduler, state, courseId, T0 + 3);
  expect(
    due.map((review) => (review._tag === "Item" ? review.itemId : ""))
  ).not.toContain(itemId);
});

test("placement finds the frontier of a chain in few questions", () => {
  const knows = new Set([EQUAZIONI, POLINOMI]);
  let progress = emptyPlacement;
  let asked = 0;

  for (;;) {
    const topicId = nextPlacementTopic(sampleCurriculum, MATH, progress);

    if (topicId === undefined) {
      break;
    }

    asked += 1;
    progress = recordPlacement(
      sampleCurriculum,
      progress,
      topicId,
      knows.has(topicId)
    );
  }

  expect([...progress.known].toSorted()).toEqual([...knows].toSorted());
  expect(asked).toBeLessThan(skillCourse.topics.length);
});

test("a topic passed in placement is known but due again after a short interval", () => {
  const placedSkill = skill([placedAll(T0, [EQUAZIONI])], EQUAZIONI);
  expect(placedSkill.rating).toBe(LEARNED_RATING);
  expect(skillLevel(placedSkill)).toBe("learned");
  expect(dueAt(placedSkill.memory ?? never())).toBe(
    T0 + PLACEMENT_INTERVAL_DAYS * DAY_MS
  );
});

test("a session after placement still teaches when no review is due yet", () => {
  const events: LearnerEvent[] = [
    placedAll(T0, [EQUAZIONI]),
    { _tag: "StudyTimeLogged", at: T0 + 1, courseId: MATH, minutes: 1 },
  ];

  const tasks = buildSession(
    { curriculum: sampleCurriculum, scheduler, state: stateAfter(events) },
    { courseId: MATH, minutes: 15, now: T0 + 2 }
  ).blocks.flatMap((block) => block.tasks);

  expect(tasks.some((task) => task._tag === "Lesson")).toBe(true);
});

test("in the last weeks before an exam every card comes due again", () => {
  const courseId = knowledgeCourse.id;
  const topicId = TopicId.make("st.giolitti");
  const examAt = Date.parse("2027-05-17T00:00:00.000Z");
  const longAgo = examAt - 40 * DAY_MS;

  const events: LearnerEvent[] = [
    { _tag: "LessonRead", at: longAgo - 30 * DAY_MS, courseId, topicId },
  ];

  const topic = sampleCurriculum.topics.get(topicId);
  const items = topic?.kind === "knowledge" ? topic.items : [];

  for (const [index, item] of items.entries()) {
    for (const offset of [30, 25, 10, 0]) {
      events.push({
        _tag: "ItemAnswered",
        answerId: nextId(),
        at: longAgo - offset * DAY_MS + index,
        correct: true,
        courseId,
        grader: "code",
        itemId: item.id,
        topicId,
      });
    }
  }

  const state = stateAfter(events);

  const dueBeforePass = dueReviews(
    sampleCurriculum,
    scheduler,
    state,
    courseId,
    examAt - 22 * DAY_MS
  );

  const dueOnEve = dueReviews(
    sampleCurriculum,
    scheduler,
    state,
    courseId,
    examAt - 1
  );

  expect(dueBeforePass.length).toBe(0);
  expect(dueOnEve.length).toBe(items.length);
});

test("a wrong follow-up confirms a misconception, a right one drops it", () => {
  const misconceptionId = MisconceptionId.make("m1");

  const suspected: LearnerEvent = {
    _tag: "MisconceptionSuspected",
    at: T0,
    courseId: MATH,
    misconceptionId,
    topicId: AREA,
  };

  const follow = (at: number, correct: boolean): LearnerEvent => ({
    _tag: "DiagnosticAnswered",
    at,
    correct,
    courseId: MATH,
    misconceptionId,
    topicId: AREA,
  });

  expect(
    stateAfter([suspected]).misconceptions.get(misconceptionId)?.status
  ).toBe("suspected");
  expect(
    stateAfter([suspected, follow(T0 + 1, true)]).misconceptions.size
  ).toBe(0);

  const confirmed = [suspected, follow(T0 + 1, false)];

  expect(
    stateAfter(confirmed).misconceptions.get(misconceptionId)?.status
  ).toBe("confirmed");
});

test("a confirmed misconception is resolved by right answers on two different days", () => {
  const misconceptionId = MisconceptionId.make("m1");

  const follow = (at: number, correct: boolean): LearnerEvent => ({
    _tag: "DiagnosticAnswered",
    at,
    correct,
    courseId: MATH,
    misconceptionId,
    topicId: AREA,
  });

  const confirmed = [follow(T0, false)];

  const sameDay = [
    ...confirmed,
    follow(T0 + 1000, true),
    follow(T0 + 2000, true),
  ];

  const twoDays = [
    ...confirmed,
    follow(T0 + 1000, true),
    follow(T0 + DAY_MS, true),
  ];

  const relapse = [
    ...confirmed,
    follow(T0 + 1000, true),
    follow(T0 + DAY_MS, false),
  ];

  expect(stateAfter(sameDay).misconceptions.get(misconceptionId)?.status).toBe(
    "confirmed"
  );
  expect(stateAfter(twoDays).misconceptions.get(misconceptionId)?.status).toBe(
    "resolved"
  );
  expect(
    stateAfter(relapse).misconceptions.get(misconceptionId)?.rightDays
  ).toEqual([]);
});

test("a confirmed misconception is asked again once a day, first in the session", () => {
  const misconceptionId = MisconceptionId.make("m1");

  const events: LearnerEvent[] = [
    placedAll(T0, [EQUAZIONI, POLINOMI, DEFINITO, AREA]),
    {
      _tag: "DiagnosticAnswered",
      at: T0 + 1,
      correct: false,
      courseId: MATH,
      misconceptionId,
      topicId: AREA,
    },
  ];

  const planAt = (now: number) =>
    buildSession(
      { curriculum: sampleCurriculum, scheduler, state: stateAfter(events) },
      { courseId: MATH, minutes: 15, now }
    ).blocks.flatMap((block) => block.tasks);

  expect(planAt(T0 + 2).some((task) => task._tag === "Diagnostic")).toBe(false);
  expect(planAt(T0 + DAY_MS)[0]?._tag).toBe("Diagnostic");
});

test("taking back a placement answer also takes back what it implied", () => {
  const answered = (
    topicId: TopicId,
    knewIt: boolean,
    at: number
  ): LearnerEvent => ({
    _tag: "PlacementAnswered",
    at,
    courseId: MATH,
    passed: knewIt,
    topicId,
  });

  const events: LearnerEvent[] = [answered(DEFINITO, true, T0)];

  const known = (list: readonly LearnerEvent[]) =>
    [...(stateAfter(list).placements.get(MATH)?.known ?? [])].toSorted();

  expect(known(events)).toEqual([DEFINITO, EQUAZIONI, POLINOMI].toSorted());

  const retracted: LearnerEvent = {
    _tag: "PlacementRetracted",
    at: T0 + 1,
    courseId: MATH,
  };

  expect(known([...events, retracted])).toEqual([]);
  expect(
    known([...events, retracted, answered(EQUAZIONI, true, T0 + 2)])
  ).toEqual([EQUAZIONI]);
});

test("a placement question is one that code can check, near standard level", () => {
  const topic = sampleCurriculum.topics.get(EQUAZIONI);
  const question = topic === undefined ? undefined : placementQuestion(topic);

  expect(question?._tag).toBe("Problem");
  expect(question?._tag === "Problem" ? question.problem.difficulty : 0).toBe(
    5
  );
});

test("a topic moves from to-do to learned as its lesson is passed", () => {
  const stage = (events: readonly LearnerEvent[]) =>
    topicStage(sampleCurriculum, stateAfter(events), EQUAZIONI, T0 + DAY_MS);

  expect(stage([])).toBe("todo");
  expect(stage([failed(EQUAZIONI, T0)])).toBe("inProgress");
  expect(stage([placedAll(T0, [EQUAZIONI])])).toBe("learned");
});

test("a guided review leaves room for new learning", () => {
  const state = stateAfter([placedAll(T0, [EQUAZIONI])]);
  const inputs = { curriculum: sampleCurriculum, scheduler, state };

  const request = {
    courseId: MATH,
    minutes: 15,
    now: T0 + (PLACEMENT_INTERVAL_DAYS + 1) * DAY_MS,
  };

  const tasks = buildSession(inputs, {
    ...request,
    guided: true,
  }).blocks.flatMap((block) => block.tasks);

  expect(tasks.map((task) => task._tag)).toEqual(["ProblemReview", "Lesson"]);
});
