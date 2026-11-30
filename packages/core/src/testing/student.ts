import { parseCourse } from "@diploma/course-format";
import type {
  Course,
  CourseId,
  Problem,
  TopicId,
} from "@diploma/course-format";
import {
  sampleKnowledgeCourse,
  sampleSkillCourse,
} from "@diploma/course-format/testing";
import { Result } from "effect";

import { predictedSuccess } from "../ability.ts";
import { buildCurriculum } from "../curriculum.ts";
import type { Curriculum } from "../curriculum.ts";
import { AnswerId } from "../events.ts";
import type { LearnerEvent } from "../events.ts";
import type { MemoryScheduler } from "../memory.ts";
import { replay } from "../replay.ts";
import { buildSession, pickProblem } from "../session.ts";
import type { Task } from "../session.ts";
import { DAY_MS, LESSON_PROBLEM_LIMIT } from "../tuning.ts";

type RawCourse = typeof sampleKnowledgeCourse | typeof sampleSkillCourse;

const load = (raw: RawCourse): Course => {
  const parsed = parseCourse(raw);

  if (Result.isFailure(parsed)) {
    throw new Error(
      `sample course is invalid: ${JSON.stringify(parsed.failure)}`
    );
  }

  return parsed.success;
};

export const knowledgeCourse = load(sampleKnowledgeCourse);
export const skillCourse = load(sampleSkillCourse);
export const sampleCurriculum = buildCurriculum([knowledgeCourse, skillCourse]);

/** Repeatable random numbers from 0 to 1, so a failing run can be replayed. */
export const seededRandom = (seed: number) => {
  // Park-Miller generator: the state stays a whole number below the modulus.
  const modulus = 2_147_483_647;
  let state = (Math.abs(Math.trunc(seed)) % (modulus - 1)) + 1;

  return () => {
    state = (state * 48_271) % modulus;

    return state / modulus;
  };
};

/** A made-up learner: a true ability per topic, and how fast lessons raise it. */
export interface Student {
  /** True ability on every skill topic before any lesson. */
  readonly ability: number;
  /** Ability gained per lesson problem. */
  readonly growth: number;
  /** Chance of recalling a knowledge item. */
  readonly recall: number;
}

export interface Simulation {
  readonly curriculum: Curriculum;
  readonly scheduler: MemoryScheduler;
  readonly student: Student;
  readonly seed: number;
  readonly days: number;
  readonly minutes: number;
  readonly startAt: number;
  readonly courseId?: CourseId | undefined;
}

const START = Date.parse("2027-01-11T08:00:00.000Z");

export const simulation = (
  scheduler: MemoryScheduler,
  overrides: Partial<Omit<Simulation, "scheduler">> = {}
): Simulation => ({
  curriculum: sampleCurriculum,
  days: 20,
  minutes: 30,
  scheduler,
  seed: 1,
  startAt: START,
  student: { ability: 6.5, growth: 0, recall: 0.9 },
  ...overrides,
});

interface Run {
  readonly config: Simulation;
  readonly events: LearnerEvent[];
  readonly random: () => number;
  readonly gained: Map<TopicId, number>;
  clock: number;
}

const tick = (run: Run): number => {
  run.clock += 60_000;

  return run.clock;
};

const nextAnswerId = (run: Run) =>
  AnswerId.make(`answer-${run.events.length + 1}`);

const abilityOn = (run: Run, topicId: TopicId): number =>
  run.config.student.ability + (run.gained.get(topicId) ?? 0);

const answerProblem = (
  run: Run,
  courseId: CourseId,
  topicId: TopicId,
  problem: Problem,
  mode: "lesson" | "review"
) => {
  const steps = problem.steps.map((step) => ({
    core: step.core,
    correct:
      run.random() <
      predictedSuccess(
        abilityOn(run, step.topicId),
        step.difficulty ?? problem.difficulty
      ),
    difficulty: step.difficulty ?? problem.difficulty,
    stepId: step.id,
    topicId: step.topicId,
  }));

  const [first, ...rest] = steps;

  if (first === undefined) {
    return;
  }

  run.events.push({
    _tag: "ProblemAnswered",
    answerId: nextAnswerId(run),
    at: tick(run),
    courseId,
    grader: "code",
    mode,
    problemId: problem.id,
    steps: [first, ...rest],
    topicId,
  });
};

const stateOf = (run: Run) =>
  replay(run.config.curriculum, run.config.scheduler, run.events);

const skillLesson = (run: Run, courseId: CourseId, topicId: TopicId) => {
  const topic = run.config.curriculum.topics.get(topicId);

  if (topic?.kind !== "skill") {
    return;
  }

  for (let served = 0; served < LESSON_PROBLEM_LIMIT; served += 1) {
    const state = stateOf(run);
    const skill = state.skills.get(topicId);

    const inLesson =
      skill === undefined ||
      skill.phase === "new" ||
      skill.phase === "learning";

    if (!inLesson || skill?.lessonPaused === true) {
      return;
    }

    const problem = pickProblem(topic, skill, state.suspended);

    if (problem === undefined) {
      return;
    }

    answerProblem(run, courseId, topicId, problem, "lesson");
    run.gained.set(
      topicId,
      (run.gained.get(topicId) ?? 0) + run.config.student.growth
    );
  }
};

const knowledgeLesson = (run: Run, courseId: CourseId, topicId: TopicId) => {
  const topic = run.config.curriculum.topics.get(topicId);

  if (topic?.kind !== "knowledge") {
    return;
  }

  run.events.push({ _tag: "LessonRead", at: tick(run), courseId, topicId });

  for (const item of topic.items) {
    run.events.push({
      _tag: "ItemAnswered",
      answerId: nextAnswerId(run),
      at: tick(run),
      correct: run.random() < run.config.student.recall,
      courseId,
      grader: "code",
      itemId: item.id,
      topicId,
    });
  }
};

const perform = (run: Run, task: Task) => {
  const { curriculum } = run.config;

  if (task._tag === "ItemReview") {
    run.events.push({
      _tag: "ItemAnswered",
      answerId: nextAnswerId(run),
      at: tick(run),
      correct: run.random() < run.config.student.recall,
      courseId: task.courseId,
      grader: "code",
      itemId: task.itemId,
      topicId: task.topicId,
    });

    return;
  }

  if (task._tag === "Diagnostic") {
    return;
  }

  const topic = curriculum.topics.get(task.topicId);

  if (task._tag === "ProblemReview") {
    const problem =
      topic?.kind === "skill"
        ? topic.problems.find((entry) => entry.id === task.problemId)
        : undefined;

    if (problem !== undefined) {
      answerProblem(run, task.courseId, task.topicId, problem, "review");
    }

    return;
  }

  if (topic?.kind === "skill") {
    skillLesson(run, task.courseId, task.topicId);
  } else {
    knowledgeLesson(run, task.courseId, task.topicId);
  }
};

/** Plans each day's session, as the app would, for the days given. */
export interface Studied {
  readonly events: readonly LearnerEvent[];
  readonly plans: readonly {
    readonly now: number;
    readonly tasks: readonly Task[];
  }[];
}

/** Lets a made-up student study with the app, one session a day. */
export const study = (config: Simulation): Studied => {
  const run: Run = {
    clock: config.startAt,
    config,
    events: [],
    gained: new Map(),
    random: seededRandom(config.seed),
  };

  const plans: { now: number; tasks: readonly Task[] }[] = [];

  for (let day = 0; day < config.days; day += 1) {
    run.clock = config.startAt + day * DAY_MS;
    const now = run.clock;

    const plan = buildSession(
      {
        curriculum: config.curriculum,
        scheduler: config.scheduler,
        state: stateOf(run),
      },
      { courseId: config.courseId, minutes: config.minutes, now }
    );

    const tasks = plan.blocks.flatMap((block) => block.tasks);
    plans.push({ now, tasks });

    for (const task of tasks) {
      perform(run, task);
    }
  }

  return { events: run.events, plans };
};
