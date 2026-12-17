import { Result, Schema } from "effect";

import type { TopicId } from "./ids.ts";
import { Course } from "./schema.ts";
import type { Block, Diagram, Topic } from "./schema.ts";

/** Why a course package was refused. Each issue names the place it was found. */
export type CourseIssue =
  | { readonly _tag: "Malformed"; readonly message: string }
  | { readonly _tag: "DuplicateId"; readonly id: string }
  | {
      readonly _tag: "UnknownTopic";
      readonly from: string;
      readonly topicId: string;
    }
  | { readonly _tag: "SelfReference"; readonly topicId: string }
  | {
      readonly _tag: "Cycle";
      readonly link: "prerequisite" | "encompassing";
      readonly topicId: string;
    }
  | { readonly _tag: "ExplainWithoutRubric"; readonly itemId: string }
  | {
      readonly _tag: "DiagramEndUnknown";
      readonly entity: string;
      readonly topicId: string;
    }
  | { readonly _tag: "KnowledgeHasKeyPrerequisite"; readonly topicId: string };

const duplicates = (ids: readonly string[]): readonly string[] => {
  const seen = new Set<string>();
  const repeated = new Set<string>();

  for (const id of ids) {
    if (seen.has(id)) {
      repeated.add(id);
    }

    seen.add(id);
  }

  return [...repeated];
};

const idsOf = (topic: Topic): readonly string[] =>
  topic.kind === "knowledge"
    ? topic.items.flatMap((item) => [
        item.id,
        ...(item.rubric ?? []).map((point) => point.id),
      ])
    : [
        ...topic.problems.flatMap((problem) => [
          problem.id,
          ...problem.steps.flatMap((step) => [
            step.id,
            ...(step.rubric ?? []).map((point) => point.id),
          ]),
        ]),
        ...topic.misconceptions.map((misconception) => misconception.id),
      ];

/** Topics that `topic` points at through steps and misconception remedies. */
const referencedBy = (topic: Topic): readonly string[] =>
  topic.kind === "knowledge"
    ? []
    : [
        ...topic.problems.flatMap((problem) =>
          problem.steps.map((step) => step.topicId)
        ),
        ...topic.misconceptions.map(
          (misconception) => misconception.remedyTopicId
        ),
      ];

/** First topic found on a cycle of the given links, if any. */
const findCycle = (
  topics: readonly Topic[],
  targetsOf: (topic: Topic) => readonly TopicId[]
): TopicId | undefined => {
  const byId = new Map(topics.map((topic) => [topic.id, topic]));
  const done = new Set<TopicId>();
  const open = new Set<TopicId>();

  const visit = (topicId: TopicId): TopicId | undefined => {
    if (done.has(topicId)) {
      return undefined;
    }

    if (open.has(topicId)) {
      return topicId;
    }

    open.add(topicId);
    const topic = byId.get(topicId);

    for (const target of topic === undefined ? [] : targetsOf(topic)) {
      const found = visit(target);

      if (found !== undefined) {
        return found;
      }
    }

    open.delete(topicId);
    done.add(topicId);

    return undefined;
  };

  for (const topic of topics) {
    const found = visit(topic.id);

    if (found !== undefined) {
      return found;
    }
  }

  return undefined;
};

const linkIssues = (course: Course): readonly CourseIssue[] => {
  const known = new Set<string>(course.topics.map((topic) => topic.id));
  const issues: CourseIssue[] = [];

  for (const topic of course.topics) {
    const targets = [
      ...topic.prerequisites.map((link) => link.topicId),
      ...topic.encompasses.map((link) => link.topicId),
    ];

    if (targets.includes(topic.id)) {
      issues.push({ _tag: "SelfReference", topicId: topic.id });
    }

    for (const topicId of [...targets, ...referencedBy(topic)]) {
      if (!known.has(topicId)) {
        issues.push({ _tag: "UnknownTopic", from: topic.id, topicId });
      }
    }

    if (
      topic.kind === "knowledge" &&
      topic.prerequisites.some((link) => link.key)
    ) {
      issues.push({ _tag: "KnowledgeHasKeyPrerequisite", topicId: topic.id });
    }
  }

  return issues;
};

const cycleIssues = (course: Course): readonly CourseIssue[] => {
  const issues: CourseIssue[] = [];

  const prerequisite = findCycle(course.topics, (topic) =>
    topic.prerequisites.map((link) => link.topicId)
  );

  if (prerequisite !== undefined) {
    issues.push({ _tag: "Cycle", link: "prerequisite", topicId: prerequisite });
  }

  const encompassing = findCycle(course.topics, (topic) =>
    topic.encompasses.map((link) => link.topicId)
  );

  if (encompassing !== undefined) {
    issues.push({ _tag: "Cycle", link: "encompassing", topicId: encompassing });
  }

  return issues;
};

/** Every E/R diagram of a topic: those shown and those asked for. */
const diagramsOf = (topic: Topic): readonly Diagram[] => {
  const blocks: readonly Block[] =
    topic.kind === "knowledge"
      ? topic.lesson
      : [
          ...topic.lesson,
          ...topic.workedExample.prompt,
          ...topic.workedExample.steps.flat(),
          ...topic.problems.flatMap((problem) => problem.prompt),
        ];

  const shown = blocks.flatMap((block) =>
    block._tag === "Diagram" ? [block.diagram] : []
  );

  const asked =
    topic.kind === "knowledge"
      ? []
      : topic.problems.flatMap((problem) =>
          problem.steps.flatMap((step) =>
            step.check?._tag === "Diagram" ? [step.check.expected] : []
          )
        );

  return [...shown, ...asked];
};

const diagramIssues = (course: Course): readonly CourseIssue[] =>
  course.topics.flatMap((topic) =>
    diagramsOf(topic).flatMap((diagram) => {
      const names = new Set(diagram.entities.map((entity) => entity.name));

      return diagram.relationships
        .flatMap((relationship) => relationship.ends)
        .filter((end) => !names.has(end.entity))
        .map((end) => ({
          _tag: "DiagramEndUnknown" as const,
          entity: end.entity,
          topicId: topic.id,
        }));
    })
  );

const contentIssues = (course: Course): readonly CourseIssue[] => {
  const ids = [
    course.id,
    ...course.topics.flatMap((topic) => [topic.id, ...idsOf(topic)]),
  ];

  const issues: CourseIssue[] = duplicates(ids).map((id) => ({
    _tag: "DuplicateId",
    id,
  }));

  for (const topic of course.topics) {
    if (topic.kind === "knowledge") {
      for (const item of topic.items) {
        if (item.kind === "explain" && item.rubric === undefined) {
          issues.push({ _tag: "ExplainWithoutRubric", itemId: item.id });
        }
      }
    }
  }

  return issues;
};

/** Checks the rules a schema cannot express: unique ids, real links, no cycles. */
export const checkCourse = (course: Course): readonly CourseIssue[] => [
  ...contentIssues(course),
  ...diagramIssues(course),
  ...linkIssues(course),
  ...cycleIssues(course),
];

const decode = Schema.decodeUnknownResult(Course);

/**
 * Reads a course package from untyped data. The harness loads a course only
 * through this function, so every loaded course is well formed.
 */
export const parseCourse = (
  // oxlint-disable-next-line anti-slop/no-unknown-parameters -- this is the parser that turns untyped data into a Course
  input: unknown
): Result.Result<Course, readonly CourseIssue[]> => {
  const decoded = decode(input);

  if (Result.isFailure(decoded)) {
    return Result.fail([
      { _tag: "Malformed", message: String(decoded.failure) },
    ]);
  }

  const issues = checkCourse(decoded.success);

  return issues.length === 0
    ? Result.succeed(decoded.success)
    : Result.fail(issues);
};
