import type {
  CourseId,
  ItemId,
  MisconceptionId,
  Problem,
  ProblemId,
  SkillTopic,
  TopicId,
} from "@diploma/course-format";

import { fittingDifficulty } from "./ability.ts";
import type { Curriculum } from "./curriculum.ts";
import { dueAt } from "./memory.ts";
import type { MemoryScheduler } from "./memory.ts";
import type { LearnerState, SkillState } from "./state.ts";
import { dueReviews, topicStatus } from "./status.ts";
import type { DueReview } from "./status.ts";
import {
  DAY_MS,
  MINUTES,
  REVIEW_ONLY_MINUTES,
  START_RATING,
} from "./tuning.ts";

/** One thing to do in a session. Each task fills one screen flow. */
export type Task =
  | {
      readonly _tag: "ItemReview";
      readonly courseId: CourseId;
      readonly topicId: TopicId;
      readonly itemId: ItemId;
      readonly minutes: number;
    }
  | {
      readonly _tag: "ProblemReview";
      readonly courseId: CourseId;
      readonly topicId: TopicId;
      readonly problemId: ProblemId;
      /** Due topics this one problem reviews: its own and those its steps name. */
      readonly covers: readonly TopicId[];
      readonly minutes: number;
    }
  | {
      readonly _tag: "Lesson";
      readonly courseId: CourseId;
      readonly topicId: TopicId;
      readonly minutes: number;
    }
  /** The follow-up question of a suspected or confirmed misconception. */
  | {
      readonly _tag: "Diagnostic";
      readonly courseId: CourseId;
      readonly topicId: TopicId;
      readonly misconceptionId: MisconceptionId;
      readonly minutes: number;
    };

export interface SessionBlock {
  readonly courseId: CourseId;
  readonly tasks: readonly Task[];
}

export interface SessionPlan {
  /** One block per subject. Subjects are never alternated. */
  readonly blocks: readonly SessionBlock[];
  /** Due reviews that did not fit. */
  readonly postponed: number;
}

export interface SessionRequest {
  /** Follow the course sequence and reserve a new topic after one review. */
  readonly guided?: boolean;
  readonly minutes: number;
  readonly now: number;
  /** Study this course only. */
  readonly courseId?: CourseId | undefined;
}

/**
 * Problem for a skill topic at about the target chance of success. It avoids
 * the problems of the last reviews; when the pool is used up it takes the one
 * used longest ago.
 */
export const pickProblem = (
  topic: SkillTopic,
  skill: SkillState | undefined,
  suspended: ReadonlySet<string>
): Problem | undefined => {
  const target = fittingDifficulty(skill?.rating ?? START_RATING);
  const recent = skill?.recentProblems ?? [];
  const usable = topic.problems.filter((problem) => !suspended.has(problem.id));
  const fresh = usable.filter((problem) => !recent.includes(problem.id));

  const pool =
    fresh.length > 0
      ? fresh
      : usable.filter((problem) => problem.id === recent[0]);

  return pool.toSorted(
    (first, second) =>
      Math.abs(first.difficulty - target) - Math.abs(second.difficulty - target)
  )[0];
};

const minutesOf = (curriculum: Curriculum, review: DueReview): number => {
  if (review._tag === "Skill") {
    return MINUTES.problem;
  }

  const topic = curriculum.topics.get(review.topicId);

  const item =
    topic?.kind === "knowledge"
      ? topic.items.find((entry) => entry.id === review.itemId)
      : undefined;

  return item?.kind === "explain" ? MINUTES.explain : MINUTES.recall;
};

interface Inputs {
  readonly curriculum: Curriculum;
  readonly scheduler: MemoryScheduler;
  readonly state: LearnerState;
}

/**
 * Turns the due skill topics into as few problems as possible: each pick is
 * the problem whose steps cover the most topics still owed.
 */
const compress = (
  inputs: Inputs,
  due: readonly DueReview[]
): readonly Task[] => {
  const { curriculum, state } = inputs;
  const owed = new Set(due.map((review) => review.topicId));
  const tasks: Task[] = [];

  for (const review of due) {
    const topic = curriculum.topics.get(review.topicId);

    if (owed.has(review.topicId) && topic?.kind === "skill") {
      let best:
        | {
            readonly owner: TopicId;
            readonly problem: Problem;
            readonly covers: readonly TopicId[];
          }
        | undefined;

      for (const candidate of due.filter((entry) => owed.has(entry.topicId))) {
        const from = curriculum.topics.get(candidate.topicId);

        const problem =
          from?.kind === "skill"
            ? pickProblem(from, state.skills.get(from.id), state.suspended)
            : undefined;

        if (problem !== undefined && from !== undefined) {
          const named = new Set([
            from.id,
            ...problem.steps.map((step) => step.topicId),
          ]);

          const covers = [...named].filter((topicId) => owed.has(topicId));

          if (
            covers.includes(review.topicId) &&
            covers.length > (best?.covers.length ?? 0)
          ) {
            best = { covers, owner: from.id, problem };
          }
        }
      }

      if (best !== undefined) {
        tasks.push({
          _tag: "ProblemReview",
          courseId: review.courseId,
          covers: best.covers,
          minutes: MINUTES.problem,
          problemId: best.problem.id,
          topicId: best.owner,
        });

        for (const topicId of best.covers) {
          owed.delete(topicId);
        }
      }
    }
  }

  return tasks;
};

const reviewTasks = (
  inputs: Inputs,
  due: readonly DueReview[]
): readonly Task[] => {
  const skills = due.filter((review) => review._tag === "Skill");

  const relearning = skills.filter(
    (review) => inputs.state.skills.get(review.topicId)?.phase === "relearning"
  );

  const others = skills.filter((review) => !relearning.includes(review));

  const items: readonly Task[] = due.flatMap((review) =>
    review._tag === "Item"
      ? [
          {
            _tag: "ItemReview" as const,
            courseId: review.courseId,
            itemId: review.itemId,
            minutes: minutesOf(inputs.curriculum, review),
            topicId: review.topicId,
          },
        ]
      : []
  );

  return [...compress(inputs, [...relearning, ...others]), ...items];
};

/** Topics whose lesson can be served now, most depended-on first. */
const lessonTopics = (
  inputs: Inputs,
  courseId: CourseId,
  guided = false
): readonly TopicId[] => {
  const { curriculum, state } = inputs;
  const topics = curriculum.courses.get(courseId)?.topics ?? [];

  const open = topics.filter((topic) => {
    const status = topicStatus(curriculum, state, topic.id);
    const paused = state.skills.get(topic.id)?.lessonPaused === true;

    return (status === "available" || status === "learning") && !paused;
  });

  const started = open.filter(
    (topic) => state.skills.get(topic.id)?.phase === "learning"
  );

  // Guided study follows the authored sequence across skills and knowledge.
  // Resume a partially practised skill before opening another topic.
  if (guided) {
    const next = started.at(0) ?? open.at(0);

    return next ? [next.id] : [];
  }

  const firstKnowledge = open.find((topic) => topic.kind === "knowledge");

  const fresh = open
    .filter((topic) => topic.kind === "skill" && !started.includes(topic))
    .toSorted(
      (first, second) =>
        (curriculum.dependents.get(second.id)?.length ?? 0) -
        (curriculum.dependents.get(first.id)?.length ?? 0)
    );

  return [
    ...started,
    ...fresh,
    ...(firstKnowledge === undefined ? [] : [firstKnowledge]),
  ].map((topic) => topic.id);
};

/** Reviews of the key prerequisites of topics whose lesson failed twice. */
const remediationTasks = (
  inputs: Inputs,
  courseId: CourseId
): readonly Task[] => {
  const { curriculum, state } = inputs;
  const tasks: Task[] = [];
  const queued = new Set<TopicId>();

  for (const topic of curriculum.courses.get(courseId)?.topics ?? []) {
    const since = state.skills.get(topic.id)?.remediationSince;

    if (since !== undefined) {
      for (const link of topic.prerequisites.filter((entry) => entry.key)) {
        const target = curriculum.topics.get(link.topicId);
        const skill = state.skills.get(link.topicId);

        const last = skill?.memory?.reviews.findLast(
          (review) => review.source === "explicit"
        );

        const waits = skill?.memory !== undefined && (last?.at ?? 0) <= since;

        if (target?.kind === "skill" && waits && !queued.has(target.id)) {
          const problem = pickProblem(target, skill, state.suspended);

          if (problem !== undefined) {
            queued.add(target.id);
            tasks.push({
              _tag: "ProblemReview",
              courseId,
              covers: [target.id],
              minutes: MINUTES.problem,
              problemId: problem.id,
              topicId: target.id,
            });
          }
        }
      }
    }
  }

  return tasks;
};

const linked = (
  curriculum: Curriculum,
  first: TopicId,
  second: TopicId
): boolean => {
  const touches = (from: TopicId, to: TopicId) => {
    const topic = curriculum.topics.get(from);

    return (
      topic !== undefined &&
      (topic.prerequisites.some((link) => link.topicId === to) ||
        topic.encompasses.some((edge) => edge.topicId === to))
    );
  };

  return first !== second && (touches(first, second) || touches(second, first));
};

/** Reorders so that two directly linked topics are not served back to back. */
const spread = (
  curriculum: Curriculum,
  tasks: readonly Task[]
): readonly Task[] => {
  const ordered = [...tasks];

  for (let index = 0; index + 1 < ordered.length; index += 1) {
    const current = ordered[index];
    const next = ordered[index + 1];

    if (
      current !== undefined &&
      next !== undefined &&
      linked(curriculum, current.topicId, next.topicId)
    ) {
      const swap = ordered.findIndex(
        (task, at) =>
          at > index + 1 && !linked(curriculum, current.topicId, task.topicId)
      );

      const other = ordered[swap];

      if (other !== undefined) {
        ordered[index + 1] = other;
        ordered[swap] = next;
      }
    }
  }

  return ordered;
};

const total = (tasks: readonly Task[]): number =>
  tasks.reduce((sum, task) => sum + task.minutes, 0);

/** Takes tasks in order while they fit the minutes. */
const fit = (tasks: readonly Task[], minutes: number): readonly Task[] => {
  const taken: Task[] = [];
  let used = 0;

  for (const task of tasks) {
    if (used + task.minutes <= minutes) {
      taken.push(task);
      used += task.minutes;
    }
  }

  return taken;
};

const subjectLimit = (minutes: number): number => {
  if (minutes <= 15) {
    return 1;
  }

  return minutes <= 30 ? 2 : 3;
};

/**
 * New lessons pause while the reviews forecast for the next 7 days exceed half
 * of the time studied over the last 7 days. A session applies the pause only
 * when it has reviews to offer in their place.
 */
export const lessonsPaused = (inputs: Inputs, now: number): boolean => {
  const { curriculum, scheduler, state } = inputs;
  const today = Math.floor(now / DAY_MS);
  let studied = 0;

  for (let day = today - 6; day <= today; day += 1) {
    studied += state.minutesByDay.get(day) ?? 0;
  }

  if (studied === 0) {
    return false;
  }

  let forecast = 0;

  for (const courseId of curriculum.courses.keys()) {
    for (const review of dueReviews(
      curriculum,
      scheduler,
      state,
      courseId,
      now + 7 * DAY_MS
    )) {
      forecast += minutesOf(curriculum, review);
    }
  }

  return forecast > studied / 2;
};

interface Subject {
  readonly courseId: CourseId;
  readonly reviews: readonly Task[];
  readonly dueCount: number;
  readonly lessons: readonly TopicId[];
}

/**
 * Follow-up questions owed in a course: every suspected misconception, and
 * every confirmed one not yet asked today.
 */
const diagnosticTasks = (
  inputs: Inputs,
  courseId: CourseId,
  now: number
): readonly Task[] => {
  const { curriculum, state } = inputs;
  const today = Math.floor(now / DAY_MS);
  const tasks: Task[] = [];

  for (const entry of state.misconceptions.values()) {
    const askedToday =
      entry.askedAt !== undefined &&
      Math.floor(entry.askedAt / DAY_MS) === today;

    const owed =
      entry.status === "suspected" ||
      (entry.status === "confirmed" && !askedToday);

    if (owed && curriculum.courseOf.get(entry.topicId) === courseId) {
      tasks.push({
        _tag: "Diagnostic",
        courseId,
        minutes: MINUTES.recall,
        misconceptionId: entry.misconceptionId,
        topicId: entry.topicId,
      });
    }
  }

  return tasks;
};

const subjectOf = (
  inputs: Inputs,
  request: SessionRequest,
  courseId: CourseId
): Subject => {
  const { curriculum, scheduler, state } = inputs;
  const due = dueReviews(curriculum, scheduler, state, courseId, request.now);
  const owed = reviewTasks(inputs, due);

  const covered = new Set(
    owed.flatMap((task) => (task._tag === "ProblemReview" ? task.covers : []))
  );

  const remediation = remediationTasks(inputs, courseId).filter(
    (task) => !covered.has(task.topicId)
  );

  return {
    courseId,
    dueCount: due.length,
    lessons: [],
    reviews: [
      ...diagnosticTasks(inputs, courseId, request.now),
      ...remediation,
      ...owed,
    ],
  };
};

/** The subjects of this session, the one owing the most review time first. */
const subjectsOf = (
  inputs: Inputs,
  request: SessionRequest
): readonly Subject[] => {
  const asked = [...inputs.curriculum.courses.keys()].filter(
    (courseId) =>
      request.courseId === undefined || request.courseId === courseId
  );

  const reviewing = asked.map((courseId) =>
    subjectOf(inputs, request, courseId)
  );

  // The pause holds lessons back only while there is something to review
  // instead. With nothing owed now, a paused session would be empty and the
  // learner could never study enough to lift the pause.
  const owing = reviewing.some((subject) => subject.reviews.length > 0);

  const withLessons =
    request.minutes > REVIEW_ONLY_MINUTES &&
    !(owing && lessonsPaused(inputs, request.now));

  const subjects = reviewing.flatMap((subject) => {
    const lessons = withLessons
      ? lessonTopics(inputs, subject.courseId, request.guided)
      : subject.lessons;

    return subject.reviews.length > 0 || lessons.length > 0
      ? [{ ...subject, lessons }]
      : [];
  });

  return subjects
    .toSorted((first, second) => total(second.reviews) - total(first.reviews))
    .slice(0, request.guided === true ? 1 : subjectLimit(request.minutes));
};

/**
 * Fills the chosen minutes. Reviews come first, split between subjects by how
 * much each owes; lessons take the time that is left. A session works through
 * one subject, then the next.
 */
export const buildSession = (
  inputs: Inputs,
  request: SessionRequest
): SessionPlan => {
  const subjects = subjectsOf(inputs, request);

  const owed = subjects.reduce(
    (sum, subject) => sum + total(subject.reviews),
    0
  );

  const scale = owed > request.minutes ? request.minutes / owed : 1;

  const reviewed = subjects.map((subject) =>
    request.guided === true
      ? subject.reviews.slice(0, 1)
      : fit(subject.reviews, total(subject.reviews) * scale)
  );

  let left =
    request.minutes - reviewed.reduce((sum, tasks) => sum + total(tasks), 0);

  const blocks = subjects.map((subject, index): SessionBlock => {
    const reviews = reviewed[index] ?? [];

    const extra =
      request.guided === true
        ? []
        : fit(
            subject.reviews.filter((task) => !reviews.includes(task)),
            left
          );

    left -= total(extra);
    const lessons: Task[] = [];

    for (const topicId of subject.lessons) {
      if (request.guided === true || MINUTES.lesson <= left) {
        lessons.push({
          _tag: "Lesson",
          courseId: subject.courseId,
          minutes: MINUTES.lesson,
          topicId,
        });
        left -= MINUTES.lesson;

        if (request.guided === true) {
          break;
        }
      }
    }

    return {
      courseId: subject.courseId,
      tasks: [...spread(inputs.curriculum, [...reviews, ...extra]), ...lessons],
    };
  });

  let placed = 0;

  for (const task of blocks.flatMap((block) => block.tasks)) {
    if (task._tag === "ItemReview") {
      placed += 1;
    } else if (task._tag === "ProblemReview") {
      placed += task.covers.length;
    }
  }

  const due = subjects.reduce((sum, subject) => sum + subject.dueCount, 0);

  return {
    blocks: blocks.filter((block) => block.tasks.length > 0),
    postponed: Math.max(0, due - placed),
  };
};

/** What one course asks of the learner today. */
export interface CourseLoad {
  /** Reviews owed now. */
  readonly dueCount: number;
  /** Time those reviews take, after compression. */
  readonly dueMinutes: number;
  /** Topic whose lesson comes next, if one is open. */
  readonly nextLesson: TopicId | undefined;
  /** False until the course has any progress. */
  readonly started: boolean;
}

export const courseLoad = (
  inputs: Inputs,
  courseId: CourseId,
  now: number
): CourseLoad => {
  const { curriculum, scheduler, state } = inputs;
  const due = dueReviews(curriculum, scheduler, state, courseId, now);
  const topics = curriculum.courses.get(courseId)?.topics ?? [];

  const started = topics.some(
    (topic) =>
      state.skills.has(topic.id) ||
      state.knowledge.get(topic.id)?.studiedAt !== undefined
  );

  return {
    dueCount: due.length,
    dueMinutes: total(reviewTasks(inputs, due)),
    nextLesson: lessonTopics(inputs, courseId, true)[0],
    started: started || state.placedCourses.has(courseId),
  };
};

/** Earliest moment at which a review comes due, across every course. */
export const nextDueAt = (state: LearnerState): number | undefined => {
  const times = [
    ...[...state.skills.values()].map((skill) => skill.memory),
    ...[...state.items.values()].map((item) => item.memory),
  ].flatMap((memory) => (memory === undefined ? [] : [dueAt(memory)]));

  return times.length === 0 ? undefined : Math.min(...times);
};
