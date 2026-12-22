import { Result, Schema } from "effect";

import { drawingText, readDrawing } from "./diagram.ts";
import { formOf, Question } from "./question.ts";
import type { Judgement } from "./question.ts";

/** What the browser sends to be graded: every answer of one task that code could not judge. */
export const GradingRequest = Schema.Struct({
  asked: Schema.NonEmptyArray(
    Schema.Struct({ answer: Schema.String, question: Question })
  ),
});

export type GradingRequest = typeof GradingRequest.Type;

/** Longest answer the grader accepts, in characters. */
export const MAX_ANSWER_LENGTH = 1500;

/** Longest answer in code or drawn as a diagram. */
export const MAX_CODE_LENGTH = 8000;

export const GRADER_SYSTEM = `You grade answers written by one adult student preparing the Italian Maturità exam. The student wrote each answer from memory, and you are the only correction they get, so a wrong verdict in either direction costs them: a false pass hides a gap, a false fail sends them back over what they know.

For each numbered item you receive the question, the expected answer, sometimes a rubric, and the student's answer.

Judge the content, never the form. Spelling, typing slips, missing accents, word order and style do not matter. Read through such slips to what was meant. An answer in different words that says the same thing is correct. An answer that is vague where the expected answer is specific is wrong.

Some answers are code or an E/R diagram written out in words. Judge whether they do what the question asks. Another correct solution is as good as the expected one, and small syntax slips do not matter unless the question is about syntax. In a diagram, (min,max) beside an entity says how many times one instance of it takes part in the relationship.

When a rubric is given, the answer is correct only if it makes every point marked "core". Points not marked core are welcome but never decide the verdict.

Write each reason in Italian, in one or two short plain sentences addressed to the student. For a partial explanation, acknowledge one point the learner got right and ask one short follow-up question about the first missing core point. For a misconception, explain the specific error. For a correct answer, a few words are enough.

Some items list known misconceptions with an id. If a wrong answer clearly shows one of them, give its id. Give an id only from that item's list, and only when the answer itself shows the misconception. Otherwise give null.

Return exactly one verdict per item, in the order given.`;

/** The shape the model must answer in. */
export const VERDICTS_JSON_SCHEMA = {
  additionalProperties: false,
  properties: {
    verdicts: {
      items: {
        additionalProperties: false,
        properties: {
          correct: { type: "boolean" },
          misconceptionId: { type: ["string", "null"] },
          reason: { type: "string" },
        },
        required: ["correct", "reason", "misconceptionId"],
        type: "object",
      },
      type: "array",
    },
  },
  required: ["verdicts"],
  type: "object",
} as const;

const Verdicts = Schema.Struct({
  verdicts: Schema.Array(
    Schema.Struct({
      correct: Schema.Boolean,
      misconceptionId: Schema.NullOr(Schema.String),
      reason: Schema.String,
    })
  ),
});

/** The answer as the model should read it. A diagram is put into words. */
const answerText = (question: Question, answer: string): string => {
  const form = formOf(question);

  if (form === "diagram") {
    const drawing = readDrawing(answer);

    return drawing === undefined ? "" : `\n${drawingText(drawing)}`;
  }

  return form === "text" || form === "formula"
    ? answer.slice(0, MAX_ANSWER_LENGTH)
    : `\n${answer.slice(0, MAX_CODE_LENGTH)}`;
};

const itemText = (
  item: GradingRequest["asked"][number],
  index: number
): string => {
  const { answer, question } = item;

  const lines = [
    `Item ${index + 1}`,
    `Question: ${question.prompt}`,
    `Expected answer: ${question.expected}`,
  ];

  for (const point of question.rubric ?? []) {
    lines.push(`Rubric point${point.core ? " (core)" : ""}: ${point.text}`);
  }

  for (const misconception of question.misconceptions ?? []) {
    lines.push(
      `Known misconception [${misconception.id}]: ${misconception.description}`
    );
  }

  lines.push(`Student's answer: ${answerText(question, answer)}`);

  return lines.join("\n");
};

/** The user message for one grading request. */
export const gradingPrompt = (request: GradingRequest): string =>
  request.asked.map((item, index) => itemText(item, index)).join("\n\n");

const decodeVerdicts = Schema.decodeUnknownResult(
  Schema.fromJsonString(Verdicts)
);

/**
 * Turns the model's reply into judgements. The reply is refused unless it has
 * one verdict per item. A misconception id the item did not list is dropped.
 */
export const readVerdicts = (
  request: GradingRequest,
  reply: string
): readonly Judgement[] | undefined => {
  const decoded = decodeVerdicts(reply);

  if (
    Result.isFailure(decoded) ||
    decoded.success.verdicts.length !== request.asked.length
  ) {
    return undefined;
  }

  return decoded.success.verdicts.map((verdict, index): Judgement => {
    const known = request.asked[index]?.question.misconceptions ?? [];
    const named = known.some((entry) => entry.id === verdict.misconceptionId);

    const base = {
      correct: verdict.correct,
      grader: "model" as const,
      reason: verdict.reason,
    };

    return !verdict.correct && named && verdict.misconceptionId !== null
      ? { ...base, misconceptionId: verdict.misconceptionId }
      : base;
  });
};
