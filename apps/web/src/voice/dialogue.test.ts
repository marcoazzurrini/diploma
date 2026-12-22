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

test("Default telemetry cannot carry words. Opt-in is per launch and limited to dialogue events", () => {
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
