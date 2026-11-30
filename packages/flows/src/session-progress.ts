import { LESSON_PROBLEM_LIMIT, pickProblem } from "@diploma/core";
import type {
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

/** Where a running session stands. */
export interface SessionProgress {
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

  const problem =
    topic?.kind === "skill" && !lessonIsOver(state, head)
      ? pickProblem(topic, state.skills.get(head.topicId), state.suspended)
      : undefined;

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
export const finishActivity = (progress: SessionProgress): SessionProgress => {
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
