import type { CourseId, ItemId, Topic, TopicId } from "@diploma/course-format";

import { isExamReadyRating } from "./ability.ts";
import type { Curriculum } from "./curriculum.ts";
import {
  dueAt,
  lastExplicitReview,
  lastReview,
  recallChance,
  stabilityDays,
} from "./memory.ts";
import type { Memory, MemoryScheduler } from "./memory.ts";
import type { LearnerState, SkillState } from "./state.ts";
import {
  DAY_MS,
  FINAL_PASS_DAYS,
  MASTERED_STABILITY_DAYS,
  START_RATING,
} from "./tuning.ts";

/** What the user sees for a topic. */
export type TopicStatus =
  | "locked"
  | "available"
  | "learning"
  | "remediation"
  | "review"
  | "relearning";

/** How far a skill topic has come. Each level includes the ones before it. */
export type SkillLevel = "none" | "learned" | "examReady" | "mastered";

/**
 * What the evidence says about a topic today. Only a passed answer that is not
 * overdue counts as known; credit from other topics is shown apart.
 */
export type Readiness = "unknown" | "credited" | "known";

const hasLearned = (skill: SkillState | undefined): boolean =>
  skill !== undefined &&
  (skill.phase === "review" || skill.phase === "relearning");

/** A key prerequisite holds when it is learned and its latest review passed. */
const prerequisiteHolds = (
  state: LearnerState,
  topic: Topic | undefined
): boolean => {
  if (topic === undefined) {
    return false;
  }

  if (topic.kind === "knowledge") {
    return state.knowledge.get(topic.id)?.studiedAt !== undefined;
  }

  return state.skills.get(topic.id)?.phase === "review";
};

/** Key prerequisites of a topic that do not hold yet. A locked topic waits for these. */
export const missingPrerequisites = (
  curriculum: Curriculum,
  state: LearnerState,
  topicId: TopicId
): readonly TopicId[] => {
  const topic = curriculum.topics.get(topicId);

  if (topic === undefined) {
    return [];
  }

  const gates =
    topic.kind === "skill"
      ? topic.prerequisites.filter((link) => link.key)
      : topic.prerequisites;

  return gates
    .filter((link) => {
      const target = curriculum.topics.get(link.topicId);

      return topic.kind === "skill"
        ? !prerequisiteHolds(state, target)
        : target?.kind === "knowledge" &&
            state.knowledge.get(target.id)?.studiedAt === undefined;
    })
    .map((link) => link.topicId);
};

export const topicStatus = (
  curriculum: Curriculum,
  state: LearnerState,
  topicId: TopicId
): TopicStatus => {
  const topic = curriculum.topics.get(topicId);
  const blocked = missingPrerequisites(curriculum, state, topicId).length > 0;

  if (topic?.kind === "knowledge") {
    if (state.knowledge.get(topicId)?.studiedAt !== undefined) {
      return "review";
    }

    return blocked ? "locked" : "available";
  }

  const skill = state.skills.get(topicId);

  if (skill === undefined || skill.phase === "new") {
    return blocked ? "locked" : "available";
  }

  if (skill.phase === "learning") {
    if (blocked) {
      return "locked";
    }

    return skill.remediationSince === undefined ? "learning" : "remediation";
  }

  return skill.phase;
};

export const skillLevel = (skill: SkillState | undefined): SkillLevel => {
  if (skill === undefined || !hasLearned(skill)) {
    return "none";
  }

  if (!isExamReadyRating(skill.rating)) {
    return "learned";
  }

  const lasting =
    skill.memory !== undefined &&
    stabilityDays(skill.memory) >= MASTERED_STABILITY_DAYS;

  return lasting ? "mastered" : "examReady";
};

export const ratingOf = (state: LearnerState, topicId: TopicId): number =>
  state.skills.get(topicId)?.rating ?? START_RATING;

const memoryReadiness = (
  memory: Memory | undefined,
  now: number
): Readiness => {
  if (memory === undefined) {
    return "unknown";
  }

  if (lastReview(memory)?.source === "implicit") {
    return "credited";
  }

  const passed = lastExplicitReview(memory)?.rating === "good";

  return passed && dueAt(memory) >= now ? "known" : "unknown";
};

/** Readiness of a topic. A knowledge topic is as ready as its weakest item. */
export const topicReadiness = (
  curriculum: Curriculum,
  state: LearnerState,
  topicId: TopicId,
  now: number
): Readiness => {
  const topic = curriculum.topics.get(topicId);

  if (topic === undefined) {
    return "unknown";
  }

  if (topic.kind === "skill") {
    const skill = state.skills.get(topicId);

    return hasLearned(skill) ? memoryReadiness(skill?.memory, now) : "unknown";
  }

  const each = topic.items
    .filter((item) => !state.suspended.has(item.id))
    .map((item) => memoryReadiness(state.items.get(item.id)?.memory, now));

  return each.every((readiness) => readiness === "known") && each.length > 0
    ? "known"
    : "unknown";
};

/** Share of a course's topics that count as known today, from 0 to 1. */
export const courseReadiness = (
  curriculum: Curriculum,
  state: LearnerState,
  courseId: CourseId,
  now: number
): number => {
  const topics = curriculum.courses.get(courseId)?.topics ?? [];

  const known = topics.filter(
    (topic) => topicReadiness(curriculum, state, topic.id, now) === "known"
  );

  return topics.length === 0 ? 0 : known.length / topics.length;
};

/** When a topic is next reviewed: its card, or the earliest of its items. */
export const topicDueAt = (
  curriculum: Curriculum,
  state: LearnerState,
  topicId: TopicId
): number | undefined => {
  const topic = curriculum.topics.get(topicId);

  if (topic === undefined) {
    return undefined;
  }

  if (topic.kind === "skill") {
    const memory = state.skills.get(topicId)?.memory;

    return memory === undefined ? undefined : dueAt(memory);
  }

  const times = topic.items.flatMap((item) => {
    const memory = state.items.get(item.id)?.memory;

    return memory === undefined ? [] : [dueAt(memory)];
  });

  return times.length === 0 ? undefined : Math.min(...times);
};

/** How far a topic has come, as one word for lists and bars. */
export type TopicStage =
  | "mastered"
  | "examReady"
  | "learned"
  | "inProgress"
  | "todo";

/**
 * The stage of a topic. A knowledge topic has no rating: it is learned once
 * read, and exam-ready when every item is known and not overdue.
 */
export const topicStage = (
  curriculum: Curriculum,
  state: LearnerState,
  topicId: TopicId,
  now: number
): TopicStage => {
  const topic = curriculum.topics.get(topicId);

  if (topic?.kind === "skill") {
    const skill = state.skills.get(topicId);
    const level = skillLevel(skill);

    if (level !== "none") {
      return level;
    }

    return skill?.phase === "learning" ? "inProgress" : "todo";
  }

  if (state.knowledge.get(topicId)?.studiedAt === undefined) {
    return "todo";
  }

  return topicReadiness(curriculum, state, topicId, now) === "known"
    ? "examReady"
    : "learned";
};

/** A review that is owed now. */
export type DueReview =
  | {
      readonly _tag: "Item";
      readonly courseId: CourseId;
      readonly itemId: ItemId;
      readonly topicId: TopicId;
      readonly recall: number;
    }
  | {
      readonly _tag: "Skill";
      readonly courseId: CourseId;
      readonly topicId: TopicId;
      readonly recall: number;
    };

const dayStart = (date: string): number => Date.parse(`${date}T00:00:00.000Z`);

/** Start and end of the final pass before the course's next exam, if it has begun. */
const finalPass = (
  curriculum: Curriculum,
  courseId: CourseId,
  now: number
): { readonly endsAt: number; readonly startsAt: number } | undefined => {
  const exams = (curriculum.courses.get(courseId)?.exams ?? [])
    .map((exam) => dayStart(exam.date))
    .filter((examAt) => examAt > now)
    .toSorted((first, second) => first - second);

  const [examAt] = exams;

  if (examAt === undefined) {
    return undefined;
  }

  const startsAt = examAt - FINAL_PASS_DAYS * DAY_MS;

  return now >= startsAt ? { endsAt: examAt, startsAt } : undefined;
};

interface Candidate {
  readonly review: DueReview;
  /** Missing for an item of a studied topic that was never answered. */
  readonly memory: Memory | undefined;
  readonly forced: boolean;
}

const lastSeen = (candidate: Candidate): number =>
  candidate.memory === undefined ? 0 : (lastReview(candidate.memory)?.at ?? 0);

/**
 * Cards last seen before the final pass began become due one after another,
 * spread evenly over the days that remain, oldest first.
 */
const finalPassDue = (
  candidates: readonly Candidate[],
  pass: { readonly startsAt: number; readonly endsAt: number },
  now: number
): ReadonlySet<Candidate> => {
  const stale = candidates
    .filter((candidate) => lastSeen(candidate) < pass.startsAt)
    .toSorted((first, second) => lastSeen(first) - lastSeen(second));

  const elapsed = (now - pass.startsAt) / (pass.endsAt - pass.startsAt);

  return new Set(stale.slice(0, Math.ceil(elapsed * stale.length)));
};

const candidatesOf = (
  curriculum: Curriculum,
  scheduler: MemoryScheduler,
  state: LearnerState,
  courseId: CourseId,
  now: number
): readonly Candidate[] => {
  const candidates: Candidate[] = [];

  for (const topic of curriculum.courses.get(courseId)?.topics ?? []) {
    if (topic.kind === "skill") {
      const skill = state.skills.get(topic.id);

      if (skill?.memory !== undefined && hasLearned(skill)) {
        candidates.push({
          forced: skill.checkDue,
          memory: skill.memory,
          review: {
            _tag: "Skill",
            courseId,
            recall: recallChance(scheduler, skill.memory, now),
            topicId: topic.id,
          },
        });
      }
    } else {
      const studied = state.knowledge.get(topic.id)?.studiedAt !== undefined;

      for (const item of topic.items) {
        const memory = state.items.get(item.id)?.memory;

        if (studied && !state.suspended.has(item.id)) {
          candidates.push({
            forced: memory === undefined,
            memory,
            review: {
              _tag: "Item",
              courseId,
              itemId: item.id,
              recall:
                memory === undefined ? 0 : recallChance(scheduler, memory, now),
              topicId: topic.id,
            },
          });
        }
      }
    }
  }

  return candidates;
};

/** Every review owed now in one course, lowest chance of recall first. */
export const dueReviews = (
  curriculum: Curriculum,
  scheduler: MemoryScheduler,
  state: LearnerState,
  courseId: CourseId,
  now: number
): readonly DueReview[] => {
  const candidates = candidatesOf(curriculum, scheduler, state, courseId, now);
  const pass = finalPass(curriculum, courseId, now);

  const stale =
    pass === undefined
      ? new Set<Candidate>()
      : finalPassDue(candidates, pass, now);

  return candidates
    .filter(
      (candidate) =>
        candidate.forced ||
        candidate.memory === undefined ||
        dueAt(candidate.memory) <= now ||
        stale.has(candidate)
    )
    .map((candidate) => candidate.review)
    .toSorted((first, second) => first.recall - second.recall);
};
