import { Schema } from "effect";

import {
  CourseId,
  ExamId,
  ItemId,
  MisconceptionId,
  ProblemId,
  StepId,
  TopicId,
} from "./ids.ts";

/** Difficulty of a problem or step, on the same 0 to 10 scale as the ability rating. */
export const Difficulty = Schema.Finite.pipe(
  Schema.check(Schema.isBetween({ maximum: 10, minimum: 0 }))
);

/** Share of a topic that a containing topic exercises, above 0 and at most 1. */
export const Weight = Schema.Finite.pipe(
  Schema.check(Schema.isGreaterThan(0), Schema.isLessThanOrEqualTo(1))
);

const Text = Schema.NonEmptyString;

/** An attribute of an entity or of a relationship in an E/R diagram. */
export const DiagramAttribute = Schema.Struct({
  /** Other names a learner may reasonably give it. */
  also: Schema.optionalKey(Schema.Array(Text)),
  /** Part of the entity's identifier. */
  key: Schema.optionalKey(Schema.Boolean),
  name: Text,
});

export type DiagramAttribute = typeof DiagramAttribute.Type;

/**
 * One side of a relationship: how many times one instance of the entity takes
 * part in it, as (min, max).
 */
export const DiagramEnd = Schema.Struct({
  entity: Text,
  max: Schema.Literals(["1", "N"]),
  min: Schema.Literals(["0", "1"]),
});

export type DiagramEnd = typeof DiagramEnd.Type;

/** An E/R diagram: entities and the binary relationships between them. */
export const Diagram = Schema.Struct({
  entities: Schema.NonEmptyArray(
    Schema.Struct({
      also: Schema.optionalKey(Schema.Array(Text)),
      attributes: Schema.Array(DiagramAttribute),
      name: Text,
    })
  ),
  relationships: Schema.Array(
    Schema.Struct({
      attributes: Schema.optionalKey(Schema.Array(DiagramAttribute)),
      ends: Schema.Tuple([DiagramEnd, DiagramEnd]),
      name: Text,
    })
  ),
});

export type Diagram = typeof Diagram.Type;

/** One value of a table row. */
export const Cell = Schema.Union([Schema.String, Schema.Finite, Schema.Null]);

export type Cell = typeof Cell.Type;

/** One piece of study content. The harness picks the typeface from the tag. */
export const Block = Schema.Union([
  Schema.TaggedStruct("Text", { text: Text }),
  Schema.TaggedStruct("Formula", { tex: Text }),
  Schema.TaggedStruct("Code", { code: Text, language: Text }),
  Schema.TaggedStruct("Quote", { text: Text }),
  Schema.TaggedStruct("Table", {
    caption: Schema.optionalKey(Text),
    columns: Schema.NonEmptyArray(Text),
    rows: Schema.Array(Schema.Array(Cell)),
  }),
  Schema.TaggedStruct("Diagram", { diagram: Diagram }),
]).pipe(Schema.toTaggedUnion("_tag"));

export type Block = typeof Block.Type;

/**
 * A question put to the database after the learner's code has run. Its result
 * must be the one the solution gives, whether that is rows or a refusal.
 */
export const Probe = Schema.Struct({
  /** What went wrong when the results differ, said to the learner. */
  says: Text,
  sql: Text,
});

export type Probe = typeof Probe.Type;

const Fields = Schema.Record(Schema.String, Schema.String);

/** One request sent to a PHP page, and what must come back. */
export const PageRequest = Schema.Struct({
  get: Schema.optionalKey(Fields),
  /** Text that must not be in the page source, such as an unescaped tag. */
  hides: Schema.optionalKey(Schema.Array(Text)),
  post: Schema.optionalKey(Fields),
  /** The page the answer must redirect to. */
  redirect: Schema.optionalKey(Text),
  /** Session values set by an earlier page. */
  session: Schema.optionalKey(Fields),
  /** Session values that must be set once the page has run. */
  sessionAfter: Schema.optionalKey(Fields),
  /** Session values that must be gone once the page has run. */
  sessionWithout: Schema.optionalKey(Schema.Array(Text)),
  /** Text a reader must see on the page. */
  shows: Schema.optionalKey(Schema.Array(Text)),
});

export type PageRequest = typeof PageRequest.Type;

/**
 * An answer in SQL. With no probes, its last result must equal that of the
 * solution. With probes, the state it leaves in the database is compared.
 */
export const SqlCheck = Schema.TaggedStruct("Sql", {
  /** Whether the order of the rows counts. */
  ordered: Schema.Boolean,
  probes: Schema.Array(Probe),
  /** SQL that builds the database the answer runs on. Empty for none. */
  setup: Schema.String,
  solution: Text,
});

export type SqlCheck = typeof SqlCheck.Type;

/** An answer that is a PHP page. It is asked each request in turn. */
export const PhpCheck = Schema.TaggedStruct("Php", {
  probes: Schema.Array(Probe),
  requests: Schema.NonEmptyArray(PageRequest),
  setup: Schema.String,
  solution: Text,
});

export type PhpCheck = typeof PhpCheck.Type;

/**
 * How code can check an answer before any language model is asked. A course
 * only names a checker; the harness owns the code that runs it.
 */
export const Check = Schema.Union([
  Schema.TaggedStruct("Exact", { accept: Schema.NonEmptyArray(Text) }),
  Schema.TaggedStruct("Numeric", {
    tolerance: Schema.Finite,
    value: Schema.Finite,
  }),
  Schema.TaggedStruct("Formula", { expected: Text }),
  Schema.TaggedStruct("Diagram", { expected: Diagram }),
  SqlCheck,
  PhpCheck,
]).pipe(Schema.toTaggedUnion("_tag"));

export type Check = typeof Check.Type;

/**
 * How an answer is given when no check says it: as code in a language, or as
 * an E/R diagram. A language model judges such an answer.
 */
export const AnswerForm = Schema.Literals(["code", "diagram", "php", "sql"]);

export type AnswerForm = typeof AnswerForm.Type;

/** One point an explanation must make. Core points decide pass or fail. */
export const RubricPoint = Schema.Struct({
  core: Schema.Boolean,
  id: StepId,
  text: Text,
});

export type RubricPoint = typeof RubricPoint.Type;

export const Item = Schema.Struct({
  answer: Text,
  check: Schema.optionalKey(Check),
  choices: Schema.optionalKey(Schema.NonEmptyArray(Text)),
  id: ItemId,
  kind: Schema.Literals(["recall", "explain"]),
  prompt: Text,
  rubric: Schema.optionalKey(Schema.NonEmptyArray(RubricPoint)),
});

export type Item = typeof Item.Type;

/**
 * A wrong answer that gives a misconception away. When an answer passes the
 * trap's check, the misconception is suspected without asking a model.
 */
export const Trap = Schema.Struct({
  check: Check,
  misconceptionId: MisconceptionId,
});

export type Trap = typeof Trap.Type;

/** One graded step of a problem. It names the topic it exercises. */
export const Step = Schema.Struct({
  check: Schema.optionalKey(Check),
  core: Schema.Boolean,
  difficulty: Schema.optionalKey(Difficulty),
  expected: Text,
  form: Schema.optionalKey(AnswerForm),
  id: StepId,
  prompt: Text,
  /** What a step without a check is judged against. */
  rubric: Schema.optionalKey(Schema.NonEmptyArray(RubricPoint)),
  topicId: TopicId,
  traps: Schema.optionalKey(Schema.Array(Trap)),
});

export type Step = typeof Step.Type;

export const Problem = Schema.Struct({
  difficulty: Difficulty,
  id: ProblemId,
  prompt: Schema.NonEmptyArray(Block),
  steps: Schema.NonEmptyArray(Step),
});

export type Problem = typeof Problem.Type;

/** A known wrong idea, with the question that confirms it and its remedy. */
export const Misconception = Schema.Struct({
  description: Text,
  diagnostic: Schema.Struct({
    answer: Text,
    check: Schema.optionalKey(Check),
    prompt: Text,
  }),
  id: MisconceptionId,
  note: Text,
  remedyTopicId: TopicId,
});

export type Misconception = typeof Misconception.Type;

/**
 * A topic this one builds on. A key prerequisite is used in this topic's own
 * steps and gates it; any other prerequisite only sets the order.
 */
export const Prerequisite = Schema.Struct({
  key: Schema.Boolean,
  topicId: TopicId,
});

export type Prerequisite = typeof Prerequisite.Type;

/** A simpler topic that practising this one also exercises. */
export const Encompassed = Schema.Struct({ topicId: TopicId, weight: Weight });

export type Encompassed = typeof Encompassed.Type;

const topicFields = {
  encompasses: Schema.Array(Encompassed),
  id: TopicId,
  lesson: Schema.NonEmptyArray(Block),
  prerequisites: Schema.Array(Prerequisite),
  title: Text,
  /** Name of the chapter the topic belongs to. Topics are listed under it. */
  unit: Schema.optionalKey(Text),
};

export const KnowledgeTopic = Schema.Struct({
  ...topicFields,
  items: Schema.NonEmptyArray(Item),
  kind: Schema.tag("knowledge"),
});

export type KnowledgeTopic = typeof KnowledgeTopic.Type;

export const WorkedExample = Schema.Struct({
  prompt: Schema.NonEmptyArray(Block),
  steps: Schema.NonEmptyArray(Schema.NonEmptyArray(Block)),
});

export type WorkedExample = typeof WorkedExample.Type;

export const SkillTopic = Schema.Struct({
  ...topicFields,
  kind: Schema.tag("skill"),
  misconceptions: Schema.Array(Misconception),
  problems: Schema.NonEmptyArray(Problem),
  workedExample: WorkedExample,
});

export type SkillTopic = typeof SkillTopic.Type;

export const Topic = Schema.Union([KnowledgeTopic, SkillTopic]).pipe(
  Schema.toTaggedUnion("kind")
);

export type Topic = typeof Topic.Type;

export const Exam = Schema.Struct({
  /** Calendar day of the exam, as YYYY-MM-DD. */
  date: Schema.String.pipe(
    Schema.check(Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/u))
  ),
  id: ExamId,
  title: Text,
});

export type Exam = typeof Exam.Type;

/** Tag colours of the design system. A course picks one for its subject. */
export const Color = Schema.Literals([
  "gray",
  "brown",
  "orange",
  "yellow",
  "green",
  "blue",
  "purple",
  "pink",
  "red",
]);

export type Color = typeof Color.Type;

/** Icons the harness can draw. A course picks one for its subject. */
export const Icon = Schema.Literals([
  "book-open",
  "code",
  "database",
  "graduation-cap",
  "heart-pulse",
  "kanban",
  "landmark",
  "languages",
  "network",
  "sigma",
]);

export type Icon = typeof Icon.Type;

/**
 * A course package: everything the harness knows about one subject. Topics are
 * listed in study order.
 */
export const Course = Schema.Struct({
  color: Color,
  exams: Schema.Array(Exam),
  icon: Icon,
  id: CourseId,
  title: Text,
  topics: Schema.NonEmptyArray(Topic),
  version: Schema.Int,
});

export type Course = typeof Course.Type;
