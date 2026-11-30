import type {
  Course,
  CourseId,
  ItemId,
  Topic,
  TopicId,
} from "@diploma/course-format";

import { MIN_CREDIT_WEIGHT } from "./tuning.ts";

/** The loaded courses, indexed for the questions the learner model asks. */
export interface Curriculum {
  readonly courses: ReadonlyMap<CourseId, Course>;
  readonly topics: ReadonlyMap<TopicId, Topic>;
  readonly courseOf: ReadonlyMap<TopicId, CourseId>;
  readonly topicOfItem: ReadonlyMap<ItemId, TopicId>;
  /** Topics a topic contains, directly or through others, with the path weight. */
  readonly contained: ReadonlyMap<TopicId, ReadonlyMap<TopicId, number>>;
  /** Topics that directly contain a topic, with the edge weight. */
  readonly containers: ReadonlyMap<TopicId, ReadonlyMap<TopicId, number>>;
  /** Topics that list a topic as a prerequisite. */
  readonly dependents: ReadonlyMap<TopicId, readonly TopicId[]>;
}

const containedBy = (
  topics: ReadonlyMap<TopicId, Topic>,
  start: TopicId
): ReadonlyMap<TopicId, number> => {
  const best = new Map<TopicId, number>();

  const walk = (topicId: TopicId, weight: number) => {
    for (const edge of topics.get(topicId)?.encompasses ?? []) {
      const reached = weight * edge.weight;

      if (
        reached >= MIN_CREDIT_WEIGHT &&
        reached > (best.get(edge.topicId) ?? 0)
      ) {
        best.set(edge.topicId, reached);
        walk(edge.topicId, reached);
      }
    }
  };

  walk(start, 1);

  return best;
};

const push = <K, V>(map: Map<K, V[]>, key: K, value: V) => {
  const list = map.get(key);

  if (list === undefined) {
    map.set(key, [value]);
  } else {
    list.push(value);
  }
};

export const buildCurriculum = (courses: readonly Course[]): Curriculum => {
  const topics = new Map<TopicId, Topic>();
  const courseOf = new Map<TopicId, CourseId>();
  const topicOfItem = new Map<ItemId, TopicId>();
  const dependents = new Map<TopicId, TopicId[]>();
  const containers = new Map<TopicId, Map<TopicId, number>>();

  for (const course of courses) {
    for (const topic of course.topics) {
      topics.set(topic.id, topic);
      courseOf.set(topic.id, course.id);

      if (topic.kind === "knowledge") {
        for (const item of topic.items) {
          topicOfItem.set(item.id, topic.id);
        }
      }

      for (const link of topic.prerequisites) {
        push(dependents, link.topicId, topic.id);
      }

      for (const edge of topic.encompasses) {
        const into = containers.get(edge.topicId) ?? new Map<TopicId, number>();
        into.set(topic.id, edge.weight);
        containers.set(edge.topicId, into);
      }
    }
  }

  const contained = new Map<TopicId, ReadonlyMap<TopicId, number>>();

  for (const topicId of topics.keys()) {
    contained.set(topicId, containedBy(topics, topicId));
  }

  return {
    contained,
    containers,
    courseOf,
    courses: new Map(courses.map((course) => [course.id, course])),
    dependents,
    topicOfItem,
    topics,
  };
};
