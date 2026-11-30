import type {
  CourseId,
  ItemId,
  ProblemId,
  TopicId,
} from "@diploma/course-format";

import type { Memory } from "./memory.ts";
import type { PlacementProgress } from "./placement.ts";

/**
 * Where a skill topic stands on its own. Whether it is locked or available
 * depends on other topics, so that is computed in `status.ts`, not stored.
 */
export type SkillPhase = "new" | "learning" | "review" | "relearning";

export interface SkillState {
  readonly topicId: TopicId;
  readonly phase: SkillPhase;
  /** Ability rating, 0 to 10, on the scale of problem difficulty. */
  readonly rating: number;
  /** Results that have moved the rating so far. */
  readonly answers: number;
  /** Lesson problems passed in a row. */
  readonly streak: number;
  /** Problems served in the current run of the lesson. */
  readonly lessonProblems: number;
  /** Lesson runs that ended without passing. */
  readonly lessonStops: number;
  /** The lesson paused and waits for a task on another topic. */
  readonly lessonPaused: boolean;
  /** Set when the lesson failed twice: the key prerequisites come first. */
  readonly remediationSince: number | undefined;
  /** Reviews failed in a row. */
  readonly againRun: number;
  readonly memory: Memory | undefined;
  /** Implicit credit gathered since the last implicit review, below 1. */
  readonly credit: number;
  /** Implicit reviews since the last explicit one. */
  readonly implicitRun: number;
  /** An implicit review happened and the next explicit one will audit it. */
  readonly auditPending: boolean;
  readonly auditCases: number;
  readonly auditPasses: number;
  /** A topic built on this one failed, so this one is checked early. */
  readonly checkDue: boolean;
  readonly recentProblems: readonly ProblemId[];
}

export interface KnowledgeState {
  readonly topicId: TopicId;
  /** When the lesson was first read, or passed in placement. */
  readonly studiedAt: number | undefined;
}

export interface ItemState {
  readonly itemId: ItemId;
  readonly topicId: TopicId;
  readonly memory: Memory | undefined;
}

/** Everything the app believes about the learner, rebuilt from the answer log. */
export interface LearnerState {
  readonly skills: ReadonlyMap<TopicId, SkillState>;
  readonly knowledge: ReadonlyMap<TopicId, KnowledgeState>;
  readonly items: ReadonlyMap<ItemId, ItemState>;
  /** Answers given so far in each course's placement test. */
  readonly placements: ReadonlyMap<CourseId, PlacementProgress>;
  /** Courses whose placement test is complete. */
  readonly placedCourses: ReadonlySet<CourseId>;
  /** Minutes studied, by calendar day number. */
  readonly minutesByDay: ReadonlyMap<number, number>;
  /** Items and problems the user reported as wrong. */
  readonly suspended: ReadonlySet<string>;
}
