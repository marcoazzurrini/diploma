import { AnswerId } from "@diploma/core";
import type { LearnerEvent } from "@diploma/core";
import { ItemId, TopicId } from "@diploma/course-format";
import type { Item } from "@diploma/course-format";
import { turnsFor } from "@diploma/courses";
import type { Activity } from "@diploma/flows";
import { normalizeText, runCheck } from "@diploma/grading";
import { Schema } from "effect";

import { curriculum } from "../app/courses.ts";

export const RequestData = Schema.Struct({
  topicId: TopicId,
  itemId: Schema.optionalKey(ItemId),
  step: Schema.Number,
  history: Schema.Array(
    Schema.Struct({ teacher: Schema.String, learner: Schema.String })
  ),
  text: Schema.String,
  followUp: Schema.optionalKey(Schema.String),
});

export type RequestData = typeof RequestData.Type;

const readingQuestion = (turn: ReturnType<typeof turnsFor>[number]) =>
  turn.check?.prompt ??
  turn.recall?.prompt ??
  "Come lo spiegheresti con parole tue?";

export const lessonFor = ({
  topicId,
  itemId,
  step,
}: Pick<RequestData, "topicId" | "itemId" | "step">) => {
  const topic = curriculum.topics.get(topicId);

  if (
    topic?.kind !== "knowledge" ||
    !Number.isSafeInteger(step) ||
    step < 0 ||
    ![...curriculum.courses.values()].some(
      (course) => course.id === "storia" && course.topics.includes(topic)
    )
  ) {
    return null;
  }

  const turns = turnsFor(topic);
  const turn = turns.at(step);

  if (!turn) {
    return null;
  }

  const item = topic.items.find((entry) => entry.id === itemId);

  if (itemId !== undefined && (!item || step !== 0)) {
    return null;
  }

  const passage = turn.blocks
    .flatMap((block) => (block._tag === "Text" ? [block.text] : []))
    .join(" ");

  const question = item?.prompt ?? readingQuestion(turn);

  const expected =
    item?.answer ?? turn.check?.feedback ?? turn.recall?.answer ?? passage;

  return {
    title: topic.title,
    step,
    total: turns.length,
    item,
    question,
    expected,
    opening: item ? question : [passage, question].join(" "),
    source: topic.lesson
      .flatMap((block) => (block._tag === "Text" ? [block.text] : []))
      .join(" "),
  };
};

export type Lesson = NonNullable<ReturnType<typeof lessonFor>>;

const kinds = [
  "correct",
  "incorrect",
  "discuss",
  "hint",
  "unfinished",
  "unclear",
] as const;

export const Decision = Schema.Struct({
  kind: Schema.Literals(kinds),
  speech: Schema.String,
  quote: Schema.String,
  points: Schema.Array(Schema.String),
});

export type Decision = typeof Decision.Type;

export const format = {
  type: "object",
  additionalProperties: false,
  properties: {
    kind: { type: "string", enum: [...kinds] },
    speech: { type: "string" },
    quote: { type: "string" },
    points: { type: "array", items: { type: "string" } },
  },
  required: ["kind", "speech", "quote", "points"],
};

export const commandFor = (text: string) => {
  const words = normalizeText(text);

  if (
    /^(?:ok |va bene )?(?:pausa|stop|basta|fermati|devo andare|facciamo una pausa|metti in pausa|fine sessione|ci fermiamo|chiudi la sessione)$/u.test(
      words
    )
  ) {
    return "stop";
  }

  if (
    /^(?:puoi )?(?:ripeti|ripetere|di nuovo|ripeti la domanda|torniamo indietro|torniamo alla domanda|non ho sentito)(?: per favore)?$/u.test(
      words
    )
  ) {
    return "repeat";
  }

  if (
    /^(?:parla |vai |ripeti )?(?:piu lentamente|piu piano|piu lento|rallenta)$/u.test(
      words
    )
  ) {
    return "slow";
  }

  if (/^(?:velocita normale|piu veloce)$/u.test(words)) {
    return "normal";
  }

  if (
    /^(?:passa|passiamo|vai) alla prossima(?: domanda)?$|^(?:salta|avanti|passo|continua|prosegui|ho capito|ok|va bene|andiamo avanti)$/u.test(
      words
    )
  ) {
    return "next";
  }

  if (
    /^(?:aspetta|un attimo|fammi pensare|ehm|mmm|mh|allora|sto pensando)$/u.test(
      words
    )
  ) {
    return "wait";
  }

  return words ? "talk" : "repeat";
};

export const exactReply = (
  item: Item | undefined,
  text: string
): Decision | undefined =>
  item && runCheck(item.check, text) === "right"
    ? {
        kind: "correct",
        speech: `Esatto, ${item.answer}.`,
        quote: text,
        points: [],
      }
    : undefined;

// Only evidence in this utterance can finish a review. The model cannot select
// a card, change a due date or waive a required rubric point.
export const resolveTurn = (
  lesson: Lesson,
  text: string,
  decision: Decision,
  assisted: boolean
) => {
  const { kind, quote, points, speech } = decision;
  const input = normalizeText(text);
  const evidence = normalizeText(quote);
  const judged = kind === "correct" || kind === "incorrect";

  const unsupported =
    judged &&
    (!evidence ||
      !` ${input} `.includes(` ${evidence} `) ||
      /^(?:si|no|certo|capito|esatto|giusto|ah si|ah ok)$/u.test(input) ||
      (kind === "correct" &&
        lesson.item?.rubric?.some(
          (point) => point.core && !points.includes(point.id)
        ) === true));

  if (
    unsupported ||
    kind === "unclear" ||
    (!speech.trim() && kind !== "unfinished") ||
    speech.length > 700
  ) {
    return {
      speech: "Non sono sicuro di aver capito. Puoi ridirlo?",
      advance: false,
      assisted,
      correct: undefined,
    };
  }

  const guided = assisted || kind === "hint" || kind === "discuss";

  return {
    speech: kind === "unfinished" ? "" : speech,
    advance: judged,
    assisted: guided,
    correct: judged && lesson.item && !guided ? kind === "correct" : undefined,
  };
};

export const hintKey = (itemId: ItemId) => `voice.hint:${itemId}`;

export const voiceEvents = (
  activity: Activity,
  correct: boolean | undefined,
  grader: "code" | "model",
  at: number
): readonly LearnerEvent[] => {
  const base = { at, courseId: activity.courseId, topicId: activity.topicId };

  if (activity._tag === "Reading") {
    return [{ ...base, _tag: "LessonRead" }];
  }

  if (activity._tag !== "Card" || correct === undefined) {
    return [];
  }

  return [
    {
      ...base,
      _tag: "ItemAnswered",
      answerId: AnswerId.make(crypto.randomUUID()),
      itemId: activity.itemId,
      grader,
      correct,
    },
  ];
};
