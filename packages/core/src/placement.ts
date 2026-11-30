import type {
  CourseId,
  Item,
  Problem,
  Topic,
  TopicId,
} from "@diploma/course-format";

import type { Curriculum } from "./curriculum.ts";
import { LEARNED_RATING } from "./tuning.ts";

/** What a placement test has decided so far. Every other topic is undecided. */
export interface PlacementProgress {
  readonly known: ReadonlySet<TopicId>;
  readonly unknown: ReadonlySet<TopicId>;
}

export const emptyPlacement: PlacementProgress = {
  known: new Set(),
  unknown: new Set(),
};

const reach = (
  start: TopicId,
  neighbours: (topicId: TopicId) => readonly TopicId[]
) => {
  const found = new Set<TopicId>();

  const walk = (topicId: TopicId) => {
    for (const target of neighbours(topicId)) {
      if (!found.has(target)) {
        found.add(target);
        walk(target);
      }
    }
  };

  walk(start);

  return found;
};

/** Every topic the given one builds on, directly or through others. */
const below = (curriculum: Curriculum, topicId: TopicId) =>
  reach(topicId, (id) =>
    (curriculum.topics.get(id)?.prerequisites ?? []).map((link) => link.topicId)
  );

/** Every topic built on the given one, directly or through others. */
const above = (curriculum: Curriculum, topicId: TopicId) =>
  reach(topicId, (id) => curriculum.dependents.get(id) ?? []);

/**
 * Records one answer. Passing a topic shows that the topics below it are
 * known; failing it shows that the topics above it are not.
 */
export const recordPlacement = (
  curriculum: Curriculum,
  progress: PlacementProgress,
  topicId: TopicId,
  passed: boolean
): PlacementProgress =>
  passed
    ? {
        known: new Set([
          ...progress.known,
          topicId,
          ...below(curriculum, topicId),
        ]),
        unknown: progress.unknown,
      }
    : {
        known: progress.known,
        unknown: new Set([
          ...progress.unknown,
          topicId,
          ...above(curriculum, topicId),
        ]),
      };

const undecidedIn = (
  curriculum: Curriculum,
  courseId: CourseId,
  progress: PlacementProgress
) =>
  (curriculum.courses.get(courseId)?.topics ?? [])
    .map((topic) => topic.id)
    .filter(
      (topicId) =>
        !progress.known.has(topicId) && !progress.unknown.has(topicId)
    );

/**
 * The next topic to ask about: the one whose answer settles the most topics
 * whichever way it goes. Undefined when every topic is decided.
 */
export const nextPlacementTopic = (
  curriculum: Curriculum,
  courseId: CourseId,
  progress: PlacementProgress
): TopicId | undefined => {
  const undecided = undecidedIn(curriculum, courseId, progress);
  const open = new Set(undecided);

  const settledBy = (reached: ReadonlySet<TopicId>) =>
    1 + [...reached].filter((topicId) => open.has(topicId)).length;

  let best: { readonly topicId: TopicId; readonly worth: number } | undefined;

  for (const topicId of undecided) {
    const worth = Math.min(
      settledBy(below(curriculum, topicId)),
      settledBy(above(curriculum, topicId))
    );

    if (best === undefined || worth > best.worth) {
      best = { topicId, worth };
    }
  }

  return best?.topicId;
};

/** Share of the course's topics already decided, from 0 to 1. */
export const placementShare = (
  curriculum: Curriculum,
  courseId: CourseId,
  progress: PlacementProgress
): number => {
  const total = curriculum.courses.get(courseId)?.topics.length ?? 0;

  return total === 0
    ? 1
    : 1 - undecidedIn(curriculum, courseId, progress).length / total;
};

/** The one question that stands for a topic in a placement test. */
export type PlacementQuestion =
  | { readonly _tag: "Item"; readonly item: Item }
  | { readonly _tag: "Problem"; readonly problem: Problem };

/**
 * Picks the placement question of a topic: an item, or the problem closest to
 * standard level. Only questions code can check qualify, because a placement
 * test gives no feedback and so has no room for self-marking. Undefined when
 * the topic has none; such a topic counts as not known.
 */
export const placementQuestion = (
  topic: Topic
): PlacementQuestion | undefined => {
  if (topic.kind === "knowledge") {
    const item = topic.items.find((entry) => entry.check !== undefined);

    return item === undefined ? undefined : { _tag: "Item", item };
  }

  const [problem] = topic.problems
    .filter((entry) => entry.steps.every((step) => step.check !== undefined))
    .toSorted(
      (first, second) =>
        Math.abs(first.difficulty - LEARNED_RATING) -
        Math.abs(second.difficulty - LEARNED_RATING)
    );

  return problem === undefined ? undefined : { _tag: "Problem", problem };
};
