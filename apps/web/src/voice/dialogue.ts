import { normalizeText } from "@diploma/grading";
import { Schema } from "effect";

import type { Lesson, RequestData } from "./lesson.ts";

const moves = [
  "ask",
  "probe",
  "explore",
  "hint",
  "clarify",
  "wait",
  "wrap",
  "park",
] as const;

const outcomes = ["correct", "incorrect", "uncertain"] as const;

export const Reply = Schema.Struct({
  move: Schema.Literals(moves),
  speech: Schema.String,
});

export type Reply = typeof Reply.Type;

export const Assessment = Schema.Struct({
  kind: Schema.Literals(outcomes),
  quote: Schema.String,
  points: Schema.Array(Schema.String),
});

export type Assessment = typeof Assessment.Type;

export const replyFormat = {
  type: "object",
  additionalProperties: false,
  properties: {
    move: { type: "string", enum: [...moves] },
    speech: { type: "string" },
  },
  required: ["move", "speech"],
};

export const assessmentFormat = {
  type: "object",
  additionalProperties: false,
  properties: {
    kind: { type: "string", enum: [...outcomes] },
    quote: { type: "string" },
    points: { type: "array", items: { type: "string" } },
  },
  required: ["kind", "quote", "points"],
};

// A review can be declined independently of what the tutor said or did.
export const evidenceFor = (
  lesson: Lesson,
  text: string,
  review: Assessment
) => {
  const quote = normalizeText(review.quote);

  if (!lesson.item || review.kind === "uncertain") {
    return "no-credit";
  }

  if (!quote || !` ${normalizeText(text)} `.includes(` ${quote} `)) {
    return "evidence";
  }

  if (
    review.kind === "correct" &&
    lesson.item.rubric?.some(
      (point) => point.core && !review.points.includes(point.id)
    ) === true
  ) {
    return "rubric";
  }

  return review.kind;
};

const speakable = (line: string) =>
  line.trim().length > 0 &&
  line.length <= 340 &&
  line.trim().split(/\s+/u).length <= 50 &&
  line.split("?").length <= 2 &&
  !/(?:\b(?:studente|studentessa|utente|discente|learner|student)\b|\[|\]|\*\*|^(?:tutor|analisi|risposta|assistant):)/iu.test(
    line.trim()
  );

export const assessmentInput = (lesson: Lesson, data: RequestData) => ({
  question: lesson.question,
  spoken: data.last,
  expected: lesson.expected,
  rubric: lesson.item?.rubric,
  answer: data.text,
});

export const validReply = (reply: Reply, last: string) =>
  speakable(reply.speech) &&
  reply.speech.trim() !== last.trim() &&
  (reply.move !== "wrap" || !reply.speech.includes("?"));
