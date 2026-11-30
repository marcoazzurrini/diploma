import type {
  CourseId,
  ItemId,
  MisconceptionId,
  ProblemId,
  TopicId,
} from "@diploma/course-format";

import { isLearnedRating, updatedRating } from "./ability.ts";
import type { Curriculum } from "./curriculum.ts";
import { LearnerEvent } from "./events.ts";
import type { ItemAnswered, ProblemAnswered, StepOutcome } from "./events.ts";
import { lastExplicitReview, placed, reviewed } from "./memory.ts";
import type { Memory, MemoryScheduler, ReviewRating } from "./memory.ts";
import { emptyPlacement, recordPlacement } from "./placement.ts";
import type { PlacementProgress } from "./placement.ts";
import type {
  ItemState,
  KnowledgeState,
  LearnerState,
  MisconceptionState,
  SkillState,
} from "./state.ts";
import {
  AGAINS_BEFORE_RELEARNING_LESSON,
  CREDIT_AUDIT_MIN_CASES,
  CREDIT_AUDIT_MIN_PASS_RATE,
  CREDIT_BLOCKING_AGAINS,
  CREDIT_BLOCKING_WINDOW,
  DAY_MS,
  FAIL_PROPAGATION_WEIGHT,
  LEARNED_RATING,
  LEARNED_STREAK,
  LESSON_PROBLEM_LIMIT,
  LESSON_STOPS_BEFORE_REMEDIATION,
  MAX_IMPLICIT_RUN,
  RECENT_PROBLEMS,
  START_RATING,
} from "./tuning.ts";

/** The state while a log is being replayed. Only this module changes it. */
interface Draft {
  readonly skills: Map<TopicId, SkillState>;
  readonly knowledge: Map<TopicId, KnowledgeState>;
  readonly items: Map<ItemId, ItemState>;
  readonly placements: Map<CourseId, PlacementProgress>;
  readonly placedCourses: Set<CourseId>;
  readonly minutesByDay: Map<number, number>;
  readonly suspended: Set<string>;
  readonly misconceptions: Map<MisconceptionId, MisconceptionState>;
}

interface Context {
  readonly curriculum: Curriculum;
  readonly scheduler: MemoryScheduler;
  readonly draft: Draft;
  /** Latest override per answer and step. An item answer uses the key "". */
  readonly overrides: ReadonlyMap<string, boolean>;
  /** Placement answers that still stand, by course, in the order given. */
  readonly placementAnswers: Map<
    CourseId,
    readonly { readonly topicId: TopicId; readonly passed: boolean }[]
  >;
}

const newSkill = (topicId: TopicId): SkillState => ({
  againRun: 0,
  answers: 0,
  auditCases: 0,
  auditPasses: 0,
  auditPending: false,
  checkDue: false,
  credit: 0,
  implicitRun: 0,
  lessonPaused: false,
  lessonProblems: 0,
  lessonStops: 0,
  memory: undefined,
  phase: "new",
  rating: START_RATING,
  recentProblems: [],
  remediationSince: undefined,
  streak: 0,
  topicId,
});

const skillOf = (draft: Draft, topicId: TopicId): SkillState =>
  draft.skills.get(topicId) ?? newSkill(topicId);

const isSkill = (context: Context, topicId: TopicId): boolean =>
  context.curriculum.topics.get(topicId)?.kind === "skill";

const overrideKey = (answerId: string, stepId = ""): string =>
  `${answerId}\u0000${stepId}`;

/** A topic takes implicit credit only while its own evidence is sound. */
const takesCredit = (skill: SkillState): boolean => {
  if (skill.phase !== "review" || skill.memory === undefined) {
    return false;
  }

  const recent = skill.memory.reviews.slice(-CREDIT_BLOCKING_WINDOW);
  const agains = recent.filter((review) => review.rating === "again").length;

  const failedAudit =
    skill.auditCases >= CREDIT_AUDIT_MIN_CASES &&
    skill.auditPasses / skill.auditCases < CREDIT_AUDIT_MIN_PASS_RATE;

  return (
    lastExplicitReview(skill.memory)?.rating !== "again" &&
    agains < CREDIT_BLOCKING_AGAINS &&
    skill.implicitRun < MAX_IMPLICIT_RUN &&
    !failedAudit
  );
};

/** Lifts the remediation of topics whose key prerequisites were all reviewed. */
const settleRemediation = (context: Context, reviewedTopic: TopicId) => {
  const { curriculum, draft } = context;

  for (const dependentId of curriculum.dependents.get(reviewedTopic) ?? []) {
    const dependent = draft.skills.get(dependentId);
    const since = dependent?.remediationSince;

    if (dependent !== undefined && since !== undefined) {
      const keys = (
        curriculum.topics.get(dependentId)?.prerequisites ?? []
      ).filter((link) => link.key);

      const allReviewed = keys.every((link) => {
        const memory = draft.skills.get(link.topicId)?.memory;

        const last =
          memory === undefined ? undefined : lastExplicitReview(memory);

        return last !== undefined && last.at > since;
      });

      if (allReviewed) {
        draft.skills.set(dependentId, {
          ...dependent,
          lessonStops: 0,
          remediationSince: undefined,
        });
      }
    }
  }
};

/** A failed topic makes the topics that contain it due for an early check. */
const flagContainers = (context: Context, failedTopic: TopicId) => {
  const { curriculum, draft } = context;

  for (const [containerId, weight] of curriculum.containers.get(failedTopic) ??
    []) {
    const container = draft.skills.get(containerId);

    if (container?.memory !== undefined && weight >= FAIL_PROPAGATION_WEIGHT) {
      draft.skills.set(containerId, { ...container, checkDue: true });
    }
  }
};

/** Records an answer as a review of a skill topic that already has a card. */
const explicitReview = (
  context: Context,
  topicId: TopicId,
  rating: ReviewRating,
  at: number
) => {
  const { draft, scheduler } = context;
  const skill = skillOf(draft, topicId);

  const memory = reviewed(scheduler, skill.memory, {
    at,
    rating,
    source: "explicit",
  });

  const audited = skill.auditPending ? 1 : 0;
  const againRun = rating === "good" ? 0 : skill.againRun + 1;
  const backToLesson = againRun >= AGAINS_BEFORE_RELEARNING_LESSON;
  const failedPhase = backToLesson ? "learning" : "relearning";
  draft.skills.set(topicId, {
    ...skill,
    againRun: backToLesson ? 0 : againRun,
    auditCases: skill.auditCases + audited,
    auditPasses: skill.auditPasses + (rating === "good" ? audited : 0),
    auditPending: false,
    checkDue: rating === "good" ? false : skill.checkDue,
    implicitRun: 0,
    lessonProblems: backToLesson ? 0 : skill.lessonProblems,
    memory,
    phase: rating === "good" ? "review" : failedPhase,
    streak: backToLesson ? 0 : skill.streak,
  });

  if (rating === "again") {
    flagContainers(context, topicId);
  }

  settleRemediation(context, topicId);
};

/** Gives the topics contained in a passed topic their share of credit. */
const spreadCredit = (
  context: Context,
  passedTopic: TopicId,
  at: number,
  alreadyReviewed: ReadonlySet<TopicId>
) => {
  const { curriculum, draft, scheduler } = context;

  for (const [topicId, weight] of curriculum.contained.get(passedTopic) ?? []) {
    const skill = draft.skills.get(topicId);

    if (
      skill !== undefined &&
      !alreadyReviewed.has(topicId) &&
      takesCredit(skill)
    ) {
      const credit = skill.credit + weight;

      if (credit >= 1) {
        draft.skills.set(topicId, {
          ...skill,
          auditPending: true,
          credit: credit - 1,
          implicitRun: skill.implicitRun + 1,
          memory: reviewed(scheduler, skill.memory, {
            at,
            rating: "good",
            source: "implicit",
          }),
        });
      } else {
        draft.skills.set(topicId, { ...skill, credit });
      }
    }
  }
};

/** A lesson that paused may resume once a task on another topic was done. */
const resumeOtherLessons = (draft: Draft, answeredTopic: TopicId) => {
  for (const [topicId, skill] of draft.skills) {
    if (skill.lessonPaused && topicId !== answeredTopic) {
      draft.skills.set(topicId, { ...skill, lessonPaused: false });
    }
  }
};

const withOverrides = (
  context: Context,
  event: ProblemAnswered
): readonly StepOutcome[] =>
  event.steps.map((step) => ({
    ...step,
    correct:
      context.overrides.get(overrideKey(event.answerId, step.stepId)) ??
      step.correct,
  }));

const mean = (values: readonly number[]): number =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

/** Moves the rating of every skill topic the steps exercised, once per topic. */
const rateSteps = (context: Context, steps: readonly StepOutcome[]) => {
  const byTopic = Map.groupBy(steps, (step) => step.topicId);

  for (const [topicId, topicSteps] of byTopic) {
    if (isSkill(context, topicId)) {
      const skill = skillOf(context.draft, topicId);
      const score = mean(topicSteps.map((step) => (step.correct ? 1 : 0)));
      const difficulty = mean(topicSteps.map((step) => step.difficulty));
      context.draft.skills.set(topicId, {
        ...skill,
        answers: skill.answers + 1,
        rating: updatedRating(skill.rating, skill.answers, difficulty, score),
      });
    }
  }

  return byTopic;
};

/** One more problem of a lesson: it may pass the lesson or pause it. */
const lessonAnswer = (
  context: Context,
  topicId: TopicId,
  passed: boolean,
  at: number
) => {
  const { draft, scheduler } = context;
  const skill = skillOf(draft, topicId);
  const streak = passed ? skill.streak + 1 : 0;
  const lessonProblems = skill.lessonProblems + 1;

  if (isLearnedRating(skill.rating) && streak >= LEARNED_STREAK) {
    draft.skills.set(topicId, {
      ...skill,
      againRun: 0,
      lessonPaused: false,
      lessonProblems: 0,
      lessonStops: 0,
      memory: reviewed(scheduler, skill.memory, {
        at,
        rating: "good",
        source: "explicit",
      }),
      phase: "review",
      streak,
    });
    settleRemediation(context, topicId);

    return;
  }

  const stopped = lessonProblems >= LESSON_PROBLEM_LIMIT;
  const lessonStops = skill.lessonStops + (stopped ? 1 : 0);

  const startsRemediation =
    stopped &&
    lessonStops >= LESSON_STOPS_BEFORE_REMEDIATION &&
    skill.remediationSince === undefined;

  draft.skills.set(topicId, {
    ...skill,
    lessonPaused: stopped,
    lessonProblems: stopped ? 0 : lessonProblems,
    lessonStops,
    phase: "learning",
    remediationSince: startsRemediation ? at : skill.remediationSince,
    streak: stopped ? 0 : streak,
  });
};

const remember = (recent: readonly ProblemId[], problemId: ProblemId) =>
  [...recent, problemId].slice(-RECENT_PROBLEMS);

const applyProblem = (context: Context, event: ProblemAnswered) => {
  const { draft } = context;

  if (
    draft.suspended.has(event.problemId) ||
    !isSkill(context, event.topicId)
  ) {
    return;
  }

  const steps = withOverrides(context, event);
  const byTopic = rateSteps(context, steps);

  const passed = steps
    .filter((step) => step.core)
    .every((step) => step.correct);

  const reviewedTopics = new Set<TopicId>([event.topicId]);

  for (const [topicId, topicSteps] of byTopic) {
    if (
      topicId !== event.topicId &&
      draft.skills.get(topicId)?.memory !== undefined
    ) {
      const rating = topicSteps.every((step) => step.correct)
        ? "good"
        : "again";

      explicitReview(context, topicId, rating, event.at);
      reviewedTopics.add(topicId);
    }
  }

  const own = skillOf(draft, event.topicId);

  if (own.phase === "new" || own.phase === "learning") {
    lessonAnswer(context, event.topicId, passed, event.at);
  } else {
    explicitReview(context, event.topicId, passed ? "good" : "again", event.at);

    if (passed) {
      spreadCredit(context, event.topicId, event.at, reviewedTopics);
    }
  }

  const after = skillOf(draft, event.topicId);
  draft.skills.set(event.topicId, {
    ...after,
    recentProblems: remember(after.recentProblems, event.problemId),
  });
  resumeOtherLessons(draft, event.topicId);
};

const applyItem = (context: Context, event: ItemAnswered) => {
  const { draft, scheduler } = context;

  if (draft.suspended.has(event.itemId)) {
    return;
  }

  const correct =
    context.overrides.get(overrideKey(event.answerId)) ?? event.correct;

  const item = draft.items.get(event.itemId);
  draft.items.set(event.itemId, {
    itemId: event.itemId,
    memory: reviewed(scheduler, item?.memory, {
      at: event.at,
      rating: correct ? "good" : "again",
      source: "explicit",
    }),
    topicId: event.topicId,
  });
  resumeOtherLessons(draft, event.topicId);
};

const placeTopic = (context: Context, topicId: TopicId, at: number) => {
  const { curriculum, draft, scheduler } = context;
  const topic = curriculum.topics.get(topicId);

  if (topic === undefined) {
    return;
  }

  const memory: Memory = placed(scheduler, at);

  if (topic.kind === "skill") {
    const skill = skillOf(draft, topicId);

    if (skill.memory === undefined) {
      draft.skills.set(topicId, {
        ...skill,
        memory,
        phase: "review",
        rating: Math.max(skill.rating, LEARNED_RATING),
      });
    }

    return;
  }

  if (draft.knowledge.get(topicId)?.studiedAt === undefined) {
    draft.knowledge.set(topicId, { studiedAt: at, topicId });
  }

  for (const item of topic.items) {
    if (draft.items.get(item.id)?.memory === undefined) {
      draft.items.set(item.id, { itemId: item.id, memory, topicId });
    }
  }
};

/** Days with a right follow-up answer that resolve a confirmed misconception. */
const RIGHT_DAYS_TO_RESOLVE = 2;

/** A topic that is the remedy of a confirmed misconception is reviewed at once. */
const queueRemedy = (context: Context, misconceptionId: MisconceptionId) => {
  const { curriculum, draft } = context;

  for (const topic of curriculum.topics.values()) {
    const found =
      topic.kind === "skill"
        ? topic.misconceptions.find((entry) => entry.id === misconceptionId)
        : undefined;

    const remedy =
      found === undefined ? undefined : draft.skills.get(found.remedyTopicId);

    if (remedy?.memory !== undefined) {
      draft.skills.set(remedy.topicId, { ...remedy, checkDue: true });
    }
  }
};

/**
 * A follow-up answer settles a suspicion: wrong confirms the misconception,
 * right drops it. A confirmed one is resolved by right answers on two days.
 */
const applyDiagnostic = (
  context: Context,
  answer: Extract<LearnerEvent, { _tag: "DiagnosticAnswered" }>
) => {
  const { draft } = context;
  const { at, correct, misconceptionId, topicId } = answer;
  const known = draft.misconceptions.get(misconceptionId);
  const day = Math.floor(at / DAY_MS);

  if (known === undefined || known.status === "suspected") {
    if (correct) {
      draft.misconceptions.delete(misconceptionId);
    } else {
      draft.misconceptions.set(misconceptionId, {
        askedAt: at,
        misconceptionId,
        rightDays: [],
        status: "confirmed",
        topicId,
      });
      queueRemedy(context, misconceptionId);
    }

    return;
  }

  const rightDays = correct ? [...new Set([...known.rightDays, day])] : [];

  draft.misconceptions.set(misconceptionId, {
    ...known,
    askedAt: at,
    rightDays,
    status:
      rightDays.length >= RIGHT_DAYS_TO_RESOLVE ? "resolved" : "confirmed",
  });
};

/**
 * Works out again what a placement test has decided, from the answers that
 * still stand. An answer taken back takes its inferences with it.
 */
const rebuildPlacement = (context: Context, courseId: CourseId) => {
  let progress = emptyPlacement;

  for (const answer of context.placementAnswers.get(courseId) ?? []) {
    progress = recordPlacement(
      context.curriculum,
      progress,
      answer.topicId,
      answer.passed
    );
  }

  context.draft.placements.set(courseId, progress);
};

const readBeforeReplay = (): void => {
  // Overrides and suspensions are collected before the replay starts.
};

const applyEvent = (context: Context, event: LearnerEvent) => {
  const { draft } = context;
  LearnerEvent.match(event, {
    ContentSuspended: readBeforeReplay,
    DiagnosticAnswered: (answer) => {
      applyDiagnostic(context, answer);
    },
    MisconceptionSuspected: ({ misconceptionId, topicId }) => {
      const known = draft.misconceptions.get(misconceptionId);

      if (known === undefined || known.status === "resolved") {
        draft.misconceptions.set(misconceptionId, {
          askedAt: undefined,
          misconceptionId,
          rightDays: [],
          status: "suspected",
          topicId,
        });
      }
    },
    ItemAnswered: (answer) => {
      applyItem(context, answer);
    },
    LessonRead: ({ at, topicId }) => {
      if (draft.knowledge.get(topicId)?.studiedAt === undefined) {
        draft.knowledge.set(topicId, { studiedAt: at, topicId });
      }
    },
    PlacementAnswered: ({ courseId, passed, topicId }) => {
      const answers = context.placementAnswers.get(courseId) ?? [];

      context.placementAnswers.set(courseId, [...answers, { passed, topicId }]);
      rebuildPlacement(context, courseId);
    },
    PlacementRetracted: ({ courseId }) => {
      const answers = context.placementAnswers.get(courseId) ?? [];

      context.placementAnswers.set(courseId, answers.slice(0, -1));
      rebuildPlacement(context, courseId);
    },
    PlacementCompleted: ({ at, courseId, known }) => {
      draft.placedCourses.add(courseId);

      for (const topicId of known) {
        placeTopic(context, topicId, at);
      }
    },
    ProblemAnswered: (answer) => {
      applyProblem(context, answer);
    },
    StudyTimeLogged: ({ at, minutes }) => {
      const day = Math.floor(at / DAY_MS);
      draft.minutesByDay.set(day, (draft.minutesByDay.get(day) ?? 0) + minutes);
    },
    VerdictOverruled: readBeforeReplay,
  });
};

/**
 * Rebuilds the learner state from the answer log. The same log always gives
 * the same state, so thresholds can change without losing any history.
 *
 * Overrides and suspensions are read first: an answer that was corrected or
 * reported later counts, from the start, as it was finally judged.
 */
export const replay = (
  curriculum: Curriculum,
  scheduler: MemoryScheduler,
  events: readonly LearnerEvent[]
): LearnerState => {
  const overrides = new Map<string, boolean>();
  const suspended = new Set<string>();

  for (const event of events) {
    if (event._tag === "VerdictOverruled") {
      overrides.set(overrideKey(event.answerId, event.stepId), event.correct);
    } else if (event._tag === "ContentSuspended") {
      suspended.add(event.contentId);
    }
  }

  const draft: Draft = {
    items: new Map(),
    knowledge: new Map(),
    minutesByDay: new Map(),
    placedCourses: new Set(),
    placements: new Map(),
    skills: new Map(),
    misconceptions: new Map(),
    suspended,
  };

  const context: Context = {
    curriculum,
    draft,
    overrides,
    placementAnswers: new Map(),
    scheduler,
  };

  for (const event of events) {
    applyEvent(context, event);
  }

  return draft;
};
