import { expect, test } from "bun:test";

import { TopicId, ItemId } from "@diploma/course-format";

import { dialogueRequest } from "../server/dialogue.ts";
import { lessonFor } from "./lesson.ts";
import { decodeTrace, voiceTrace } from "./trace.ts";

test("Worker builds separate prompts and never forwards earlier answers to the assessor", () => {
  const data = {
    topicId: TopicId.make("s00.borghesia"),
    itemId: ItemId.make("s00.borghesia.liberismo"),
    step: 0,
    text: "il liberismo",
    last: "Quale dottrina?",
    history: [{ teacher: "prima", learner: "il proletariato" }],
  };

  const lesson = lessonFor(data);

  if (!lesson) {
    throw new Error("missing question");
  }

  const silent = dialogueRequest(lesson, {
    ...data,
    mode: "assess",
    followUp: "vecchia risposta",
  });

  expect(JSON.stringify(silent.input)).not.toContain("proletariato");
  expect(JSON.stringify(silent.input)).not.toContain("vecchia risposta");
  expect(silent.schema.required).not.toContain("speech");
  const tutor = dialogueRequest(lesson, { ...data, mode: "dialogue" });
  expect(tutor.schema.required).toEqual(["move", "speech"]);
  expect(
    tutor.decode('{"move":"explore","speech":"Ripartiamo dal commercio."}')
  ).toMatchObject({ move: "explore" });
  expect(() => silent.decode('{"move":"wrap","speech":"Sì"}')).toThrow();
});

test("Only designated account diagnostics carry words and only for dialogue events", () => {
  const event = {
    seq: 1,
    turn: 1,
    ms: 40,
    name: "recognized",
    value: 1,
    ref: 0,
    text: "il liberismo",
  };

  const batch = (name: string, text: string) =>
    JSON.stringify({
      id: crypto.randomUUID(),
      events: [{ ...event, name, text }],
    });

  expect(
    decodeTrace(batch("recognized", event.text), false)?.events[0]?.text
  ).toBeUndefined();
  expect(
    decodeTrace(batch("recognized", event.text), true)?.events[0]?.text
  ).toBe(event.text);
  expect(decodeTrace(batch("failed", "secret"), true)).toBeNull();
  expect(decodeTrace(batch("speak", "x".repeat(3501)), true)).toBeNull();
  const normal = voiceTrace();
  const shared = voiceTrace("owner");
  expect(normal.shared).toBe(false);
  expect(shared.shared).toBe(true);
  normal.close();
  shared.close();
});

test("Opus can return thinking blocks before the only speakable text", async () => {
  const { responseText, tutorModel } = await import("../server/dialogue.ts");
  expect(tutorModel).toBe("claude-opus-5-6");
  expect(
    responseText([{ type: "thinking" }, { type: "text", text: "ciao" }])
  ).toBe("ciao");
  expect(responseText([{ type: "thinking" }])).toBeUndefined();
});

test("A deferred card returns once after two other activities, including across automatically planned blocks", async () => {
  const { VoicePlan, needsAnswer } = await import("./teaching.ts");
  const { CourseId } = await import("@diploma/course-format");
  const courseId = CourseId.make("storia");

  const card = {
    _tag: "Card",
    courseId,
    topicId: TopicId.make("s00.borghesia"),
    itemId: ItemId.make("s00.borghesia.societa"),
  } as const;

  const other = { ...card, itemId: ItemId.make("s00.borghesia.movimento") };
  const last = { ...card, itemId: ItemId.make("s00.borghesia.sindacati") };

  const block = {
    queue: [card, other, last],
    blocks: [{ courseId, total: 3, done: 0, minutes: 15 }],
    minutes: 15,
    startedAt: 0,
    postponed: 0,
  };

  const plan = new VoicePlan();
  plan.complete(card, true);
  expect(plan.arrange(block, true).queue).toEqual([other, last]);
  plan.complete(other, false);
  expect(plan.arrange(block, true).queue).toEqual([last]);
  plan.complete(last, false);
  expect(plan.arrange(block, true).queue).toEqual([card]);
  plan.complete(card, true);
  expect(plan.arrange(block, true).queue).toHaveLength(0);
  expect(needsAnswer("Non so se fosse un sindacato")).toBe(false);
  expect(needsAnswer("Non lo so, puoi darmi un indizio?")).toBe(false);
});
