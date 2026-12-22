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
  turn.check?.spokenPrompt ??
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
    check: item ? undefined : turn.check,
    opening: item ? question : [passage, question].join("\n\n"),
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
  const words = normalizeText(text)
    .replace(
      /^(?:no |okay |ok |please |per favore |puoi |can you |could you )+/u,
      ""
    )
    .replace(/ (?:per favore|please|grazie)$/u, "");

  if (
    !words ||
    /^(?:eh+|ehm+|hm+|mm+|mh+|ah+|uh+|um+|cough|tosse|rumore|clears throat|si schiarisce la voce|music|musica|silenzio|ok|okay|no|va bene|ho capito|ah si|ah ok|yeah|yes|si|giusto|esatto|capito)$/u.test(
      words
    )
  ) {
    return "noise";
  }

  if (
    /^(?:pausa|pause|stop|basta|fermati|devo andare|facciamo una pausa|metti in pausa|fine sessione|ci fermiamo|chiudi la sessione|i have to go|let s stop)$/u.test(
      words
    )
  ) {
    return "stop";
  }

  if (
    /^(?:go back|back|go back one step|previous(?: step| question)?|torna indietro|torniamo indietro|tornare indietro|vai indietro|indietro|torna alla domanda precedente|passaggio precedente|torna a prima|riprendi da prima)$/u.test(
      words
    )
  ) {
    return "back";
  }

  if (
    /^(?:ripeti la domanda|torniamo alla domanda|repeat the question|what was the question|qual era la domanda)$/u.test(
      words
    )
  ) {
    return "question";
  }

  if (
    /^(?:ripeti|ripetere|di nuovo|ricomincia|non ho sentito|repeat|repeat that|say that again|start over|come again)$/u.test(
      words
    )
  ) {
    return "repeat";
  }

  if (
    /^(?:parla |vai |ripeti )?(?:piu lentamente|piu piano|piu lento|rallenta|slow down|slower|more slowly)$/u.test(
      words
    )
  ) {
    return "slow";
  }

  if (/^(?:velocita normale|piu veloce|normal speed|faster)$/u.test(words)) {
    return "normal";
  }

  if (
    /^(?:passa|passiamo|vai) alla prossima(?: domanda)?$|^(?:salta|passo|skip|next question)$/u.test(
      words
    )
  ) {
    return "skip";
  }

  if (
    /^(?:avanti|continua|prosegui|andiamo avanti|continue|next|go on|keep going|go ahead)$/u.test(
      words
    )
  ) {
    return "next";
  }

  if (
    /^(?:aspetta|un attimo|fammi pensare|allora|sto pensando|wait|hold on|let me think)$/u.test(
      words
    )
  ) {
    return "wait";
  }

  return "talk";
};

const clean = (line: string) =>
  normalizeText(line).replace(
    /^(?:un |una |l |il |la |alla |al |the |an )/u,
    ""
  );

export const quickCheck = (
  lesson: Lesson,
  text: string
): Decision | undefined => {
  const { check } = lesson;

  if (!check) {
    return undefined;
  }

  const answer = clean(text);

  const index =
    check.acceptedAnswers?.some((choice) => clean(choice) === answer) === true
      ? check.correct
      : check.choices.findIndex((choice) => clean(choice) === answer);

  if (index === -1) {
    return undefined;
  }

  const right = index === check.correct;

  return {
    kind: right ? "correct" : "incorrect",
    speech: check.feedback,
    points: [],
    quote: text,
  };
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

const rejectReason = (
  decision: Decision,
  missingCore: boolean,
  unsupported: boolean
) => {
  if (decision.kind === "unclear") {
    return "unclear" as const;
  }

  if (missingCore) {
    return "rubric" as const;
  }

  if (unsupported) {
    return "evidence" as const;
  }

  if (
    (!decision.speech.trim() && decision.kind !== "unfinished") ||
    decision.speech.length > 700
  ) {
    return "invalid" as const;
  }

  return null;
};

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

  const missingCore =
    kind === "correct" &&
    lesson.item?.rubric?.some(
      (point) => point.core && !points.includes(point.id)
    ) === true;

  const unsupported =
    judged &&
    lesson.item !== undefined &&
    (!evidence || !` ${input} `.includes(` ${evidence} `));

  const reason = rejectReason(decision, missingCore, unsupported);

  if (reason) {
    return {
      speech:
        reason === "rubric"
          ? `Resta un punto da chiarire. ${lesson.question}`
          : lesson.question,
      advance: false,
      assisted,
      correct: undefined,
      reason,
    };
  }

  const guided = assisted || kind === "hint" || kind === "discuss";

  return {
    speech: kind === "unfinished" ? "" : speech,
    reason: null,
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
