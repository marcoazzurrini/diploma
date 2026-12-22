import { LESSON_PROBLEM_LIMIT, pickProblem } from "@diploma/core";
import type {
  AnswerId,
  Curriculum,
  LearnerState,
  SessionPlan,
  Task,
} from "@diploma/core";
import type {
  CourseId,
  ItemId,
  MisconceptionId,
  ProblemId,
  TopicId,
} from "@diploma/course-format";
import { Schema } from "effect";

import type { Verdict } from "./answer-flow.ts";

/** One screen flow of a session. */
export type Activity =
  | {
      readonly _tag: "Card";
      readonly courseId: CourseId;
      readonly topicId: TopicId;
      readonly itemId: ItemId;
    }
  | {
      readonly _tag: "Problem";
      readonly courseId: CourseId;
      readonly topicId: TopicId;
      readonly problemId: ProblemId;
      readonly mode: "lesson" | "review";
    }
  /** The lesson text of a knowledge topic. */
  | {
      readonly _tag: "Reading";
      readonly section?: number;
      readonly courseId: CourseId;
      readonly topicId: TopicId;
    }
  /** The explanation and worked example of a skill topic. */
  | {
      readonly _tag: "Example";
      readonly courseId: CourseId;
      readonly topicId: TopicId;
    }
  /** The follow-up question that confirms or drops a suspected misconception. */
  | {
      readonly _tag: "Diagnostic";
      readonly courseId: CourseId;
      readonly topicId: TopicId;
      readonly misconceptionId: MisconceptionId;
    };

/**
 * The practice half of a skill lesson. Its problems are picked one at a time,
 * because each answer changes which problem fits.
 */
interface Practice {
  readonly _tag: "Practice";
  readonly courseId: CourseId;
  readonly topicId: TopicId;
  readonly served: number;
}

type Queued = Activity | Practice;

export interface BlockProgress {
  readonly courseId: CourseId;
  readonly minutes: number;
  readonly total: number;
  readonly done: number;
}

export const RoundResult = Schema.Struct({
  outcome: Schema.Literals(["independent", "assisted", "retry", "postponed"]),
  label: Schema.String,
});

export type RoundResult = typeof RoundResult.Type;

/** Where a running session stands. */
export interface SessionProgress {
  readonly round?: readonly RoundResult[];
  readonly attempt?: {
    readonly id: AnswerId;
    readonly verdict: Verdict;
    readonly problemId?: ProblemId;
  };
  readonly minutes: number;
  readonly startedAt: number;
  readonly queue: readonly Queued[];
  /** One entry per subject, in the order they are studied. */
  readonly blocks: readonly BlockProgress[];
  /** Due reviews that did not fit this session. */
  readonly postponed: number;
}

const expand = (curriculum: Curriculum, task: Task): readonly Queued[] => {
  const { courseId, topicId } = task;

  if (task._tag === "ItemReview") {
    return [{ _tag: "Card", courseId, itemId: task.itemId, topicId }];
  }

  if (task._tag === "ProblemReview") {
    return [
      {
        _tag: "Problem",
        courseId,
        mode: "review",
        problemId: task.problemId,
        topicId,
      },
    ];
  }

  if (task._tag === "Diagnostic") {
    return [
      {
        _tag: "Diagnostic",
        courseId,
        misconceptionId: task.misconceptionId,
        topicId,
      },
    ];
  }

  const topic = curriculum.topics.get(topicId);

  if (topic?.kind === "knowledge") {
    return [
      { _tag: "Reading", courseId, topicId },
      ...topic.items.map((item): Queued => ({
        _tag: "Card",
        courseId,
        itemId: item.id,
        topicId,
      })),
    ];
  }

  return [
    { _tag: "Example", courseId, topicId },
    { _tag: "Practice", courseId, served: 0, topicId },
  ];
};

export const startSession = (
  curriculum: Curriculum,
  plan: SessionPlan,
  minutes: number,
  startedAt: number
): SessionProgress => {
  const perBlock = plan.blocks.map((block) => ({
    courseId: block.courseId,
    minutes: block.tasks.reduce((sum, task) => sum + task.minutes, 0),
    queue: block.tasks.flatMap((task) => expand(curriculum, task)),
  }));

  return {
    blocks: perBlock.map((block) => ({
      courseId: block.courseId,
      done: 0,
      minutes: block.minutes,
      total: block.queue.length,
    })),
    minutes,
    postponed: plan.postponed,
    queue: perBlock.flatMap((block) => block.queue),
    startedAt,
  };
};

const lessonIsOver = (state: LearnerState, practice: Practice): boolean => {
  const skill = state.skills.get(practice.topicId);

  const inLesson =
    skill === undefined || skill.phase === "new" || skill.phase === "learning";

  return (
    !inLesson ||
    skill?.lessonPaused === true ||
    practice.served >= LESSON_PROBLEM_LIMIT
  );
};

const advanceBlock = (
  blocks: readonly BlockProgress[],
  courseId: CourseId
): readonly BlockProgress[] =>
  blocks.map((block) =>
    block.courseId === courseId ? { ...block, done: block.done + 1 } : block
  );

const dropHead = (progress: SessionProgress): SessionProgress => {
  const [head, ...rest] = progress.queue;

  return head === undefined
    ? progress
    : {
        ...progress,
        blocks: advanceBlock(progress.blocks, head.courseId),
        queue: rest,
      };
};

/** The activity to show, and the progress it was found at. */
export interface CurrentActivity {
  readonly activity: Activity | undefined;
  readonly progress: SessionProgress;
}

/**
 * The activity to show now, or none when the session is over. A finished
 * practice is skipped, so the returned progress may be ahead of the given one.
 */
export const currentActivity = (
  curriculum: Curriculum,
  state: LearnerState,
  progress: SessionProgress
): CurrentActivity => {
  const [head] = progress.queue;

  if (head === undefined) {
    return { activity: undefined, progress };
  }

  if (head._tag !== "Practice") {
    return { activity: head, progress };
  }

  const topic = curriculum.topics.get(head.topicId);

  const pinned = progress.attempt?.problemId;

  let problem;

  if (topic?.kind === "skill") {
    if (pinned !== undefined) {
      problem = topic.problems.find((entry) => entry.id === pinned);
    } else if (!lessonIsOver(state, head)) {
      problem = pickProblem(
        topic,
        state.skills.get(head.topicId),
        state.suspended
      );
    }
  }

  if (problem === undefined) {
    return currentActivity(curriculum, state, dropHead(progress));
  }

  return {
    activity: {
      _tag: "Problem",
      courseId: head.courseId,
      mode: "lesson",
      problemId: problem.id,
      topicId: head.topicId,
    },
    progress,
  };
};

/** Marks the current activity as finished. A practice stays until its lesson is over. */
export const finishActivity = (saved: SessionProgress): SessionProgress => {
  const { attempt, ...progress } = saved;
  const [head, ...rest] = progress.queue;

  if (head?._tag === "Practice") {
    return {
      ...progress,
      queue: [{ ...head, served: head.served + 1 }, ...rest],
    };
  }

  return dropHead(progress);
};

/** Drops every remaining activity of a topic, for example after its question was reported. */
export const skipTopic = (
  progress: SessionProgress,
  topicId: TopicId
): SessionProgress => ({
  ...progress,
  queue: progress.queue.filter((queued) => queued.topicId !== topicId),
});

/**
 * Puts an activity at the front of the queue. A suspected misconception is
 * followed up next, while the answer is still fresh.
 */
export const insertFirst = (
  progress: SessionProgress,
  activity: Activity
): SessionProgress => ({
  ...progress,
  blocks: progress.blocks.map((block) =>
    block.courseId === activity.courseId
      ? { ...block, total: block.total + 1 }
      : block
  ),
  queue: [activity, ...progress.queue],
});

/** Minutes of the session that no task has been planned for yet. */
export const minutesLeft = (progress: SessionProgress): number =>
  progress.minutes -
  progress.blocks.reduce((sum, block) => sum + block.minutes, 0);

/**
 * Adds a further plan to a session whose queue ran out with time to spare,
 * for example because a lesson just unlocked the next topic. The plan must be
 * for the subject studied last, so that subjects are never alternated.
 */
export const extendSession = (
  curriculum: Curriculum,
  progress: SessionProgress,
  plan: SessionPlan
): SessionProgress => {
  const added = startSession(curriculum, plan, 0, progress.startedAt);
  const last = progress.blocks.at(-1);
  const [more] = added.blocks;

  if (
    last === undefined ||
    more === undefined ||
    more.courseId !== last.courseId
  ) {
    return progress;
  }

  return {
    ...progress,
    blocks: [
      ...progress.blocks.slice(0, -1),
      {
        ...last,
        minutes: last.minutes + more.minutes,
        total: last.total + more.total,
      },
    ],
    queue: [...progress.queue, ...added.queue],
  };
};

type Sections = (
  topicId: TopicId
) => readonly { readonly cards: readonly string[] }[] | undefined;

/** Replace only new lessons. Due reviews keep their place, even in the same topic. */
export const startRounds = (
  progress: SessionProgress,
  sectionsFor: Sections
): SessionProgress => {
  const queue: Queued[] = [];
  let skip = 0;

  for (const [index, entry] of progress.queue.entries()) {
    if (skip > 0) {
      skip -= 1;
      continue;
    }

    const sections =
      entry._tag === "Reading" ? sectionsFor(entry.topicId) : undefined;

    if (sections === undefined || entry._tag !== "Reading") {
      queue.push(entry);
      continue;
    }

    const ids = sections.flatMap((section) =>
      section.cards.map((suffix) => `${entry.topicId}.${suffix}`)
    );

    const cards = progress.queue.slice(index + 1, index + 1 + ids.length);

    const ordered = ids.map((id) =>
      cards.find((card) => card._tag === "Card" && card.itemId === id)
    );

    if (ordered.includes(undefined) || new Set(ids).size !== ids.length) {
      queue.push(entry);
      continue;
    }

    skip = ids.length;

    for (const [section, part] of sections.entries()) {
      queue.push({ ...entry, section });

      for (const card of ordered.splice(0, part.cards.length)) {
        if (card) {
          queue.push(card);
        }
      }
    }
  }

  return {
    ...progress,
    queue,
    blocks: progress.blocks.map((block) => ({
      ...block,
      total: queue.filter((q) => q.courseId === block.courseId).length,
    })),
    round: [],
  };
};

/** Each problem counts once, even when it has several steps. */
export const roundSize = (progress: SessionProgress) => {
  const done = progress.round?.length ?? 0;
  let left = 0;

  for (const item of progress.queue) {
    if (item._tag === "Diagnostic") {
      continue;
    }

    if (item._tag === "Reading" || item._tag === "Example") {
      if (left > 0) {
        break;
      }

      continue;
    }

    left += item._tag === "Practice" ? 2 : 1;

    if (done + left >= 2) {
      break;
    }
  }

  return Math.min(2, done + left);
};

/** A pause is a boundary in the existing plan. Nothing is discarded or replanned. */
export const stepRound = (
  previous: SessionProgress,
  next: CurrentActivity,
  result?: RoundResult
) => {
  const answers = previous.round ?? [];
  const round = result === undefined ? answers : [...answers, result];

  const boundary =
    next.activity !== undefined &&
    next.activity._tag !== "Diagnostic" &&
    round.length > 0 &&
    (round.length >= 2 ||
      next.activity._tag === "Reading" ||
      next.activity._tag === "Example");

  return {
    progress: { ...next.progress, round: boundary ? [] : round },
    summary: boundary ? round : undefined,
  };
};
