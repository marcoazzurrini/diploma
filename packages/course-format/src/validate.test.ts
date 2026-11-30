import { expect, test } from "bun:test";

import { Result } from "effect";

import { sampleKnowledgeCourse, sampleSkillCourse } from "./testing/sample.ts";
import { parseCourse } from "./validate.ts";

const issueTags = (parsed: ReturnType<typeof parseCourse>) =>
  Result.isFailure(parsed) ? parsed.failure.map((issue) => issue._tag) : [];

type SampleTopics = (typeof sampleSkillCourse)["topics"];

const withTopics = (change: (topics: SampleTopics) => void) => {
  const course = structuredClone(sampleSkillCourse);

  change(course.topics);

  return course;
};

test("both sample courses load", () => {
  expect(Result.isSuccess(parseCourse(sampleKnowledgeCourse))).toBe(true);
  expect(Result.isSuccess(parseCourse(sampleSkillCourse))).toBe(true);
});

test("data of the wrong shape is refused", () => {
  const empty = withTopics((topics) => {
    topics.length = 0;
  });

  expect(issueTags(parseCourse({ title: "Storia" }))).toEqual(["Malformed"]);
  expect(issueTags(parseCourse(empty))).toEqual(["Malformed"]);
});

test("a link to a topic that does not exist is refused", () => {
  const course = withTopics((topics) => {
    const [, second] = topics;

    if (second !== undefined) {
      second.prerequisites = [{ key: true, topicId: "ma.nessuno" }];
    }
  });

  expect(issueTags(parseCourse(course))).toContain("UnknownTopic");
});

test("a prerequisite cycle is refused", () => {
  const course = withTopics((topics) => {
    const [first] = topics;

    if (first !== undefined) {
      first.prerequisites = [{ key: true, topicId: "ma.area" }];
    }
  });

  expect(issueTags(parseCourse(course))).toContain("Cycle");
});

test("an encompassing cycle is refused", () => {
  const course = withTopics((topics) => {
    const [, second] = topics;

    if (second !== undefined) {
      second.encompasses = [{ topicId: "ma.area", weight: 0.5 }];
    }
  });

  expect(issueTags(parseCourse(course))).toContain("Cycle");
});

test("a repeated id is refused", () => {
  const course = withTopics((topics) => {
    const [first] = topics;

    if (first !== undefined) {
      topics.push({ ...first });
    }
  });

  expect(issueTags(parseCourse(course))).toContain("DuplicateId");
});

test("a knowledge topic cannot be gated by a key prerequisite", () => {
  const course = structuredClone(sampleKnowledgeCourse);
  const [, second] = course.topics;

  if (second !== undefined) {
    second.prerequisites = [{ key: true, topicId: "st.giolitti" }];
  }

  expect(issueTags(parseCourse(course))).toContain(
    "KnowledgeHasKeyPrerequisite"
  );
});
