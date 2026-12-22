import { expect, test } from "bun:test";

import type { LearnerEvent } from "@diploma/core";
import { CourseId, ItemId, TopicId } from "@diploma/course-format";

import { curriculum } from "../app/courses.ts";
import { Conversation } from "./conversation.ts";
import { commandFor, lessonFor, resolveTurn } from "./lesson.ts";
import type { Decision, RequestData } from "./lesson.ts";

const reading = {
  _tag: "Reading",
  topicId: TopicId.make("s00.borghesia"),
  courseId: CourseId.make("storia"),
} as const;

const card = {
  ...reading,
  _tag: "Card",
  itemId: ItemId.make("s00.borghesia.proletariato"),
} as const;

const verdict: Decision = {
  kind: "correct",
  speech: "Esatto.",
  quote: "industriale",
  points: [],
};

test("Every Storia step can be spoken and only owned items can be reviewed", () => {
  const history = curriculum.courses.get(reading.courseId);

  if (!history) {
    throw new Error("Missing history");
  }

  for (const topic of history.topics) {
    const first = lessonFor({ topicId: topic.id, step: 0 });

    if (!first || topic.kind !== "knowledge") {
      throw new Error(topic.id);
    }

    for (let step = 0; step < first.total; step += 1) {
      const line = lessonFor({ topicId: topic.id, step })?.opening ?? "";
      expect(line.length).toBeGreaterThan(10);
      expect(line.length).toBeLessThan(3000);
    }

    for (const item of topic.items) {
      expect(
        lessonFor({ topicId: topic.id, step: 0, itemId: item.id })?.opening
      ).toBe(item.prompt);
    }
  }

  expect(lessonFor({ ...card, step: 1 })).toBeNull();
  expect(
    lessonFor({ ...card, step: 0, itemId: ItemId.make("other") })
  ).toBeNull();
  expect(
    lessonFor({ topicId: TopicId.make("inf.db.dati"), step: 0 })
  ).toBeNull();
});

test("No success on invented quotes, missing core points or assisted answers", () => {
  const lesson = lessonFor({
    ...card,
    step: 0,
    itemId: ItemId.make("s00.borghesia.societa"),
  });

  if (!lesson) {
    throw new Error("Missing rubric");
  }

  const text = "Un industriale";
  expect(resolveTurn(lesson, text, verdict, false).advance).toBe(false);

  const complete = {
    ...verdict,
    points: lesson.item?.rubric?.map((point) => point.id) ?? [],
  };

  expect(resolveTurn(lesson, "Non ricordo", complete, false).advance).toBe(
    false
  );
  expect(resolveTurn(lesson, text, complete, true).correct).toBeUndefined();
  expect(resolveTurn(lesson, text, complete, false).correct).toBe(true);
});

test("Commands are whole utterances, not keywords in a historical answer", () => {
  expect(commandFor("OK, devo andare.")).toBe("stop");
  expect(commandFor("Più lentamente!")).toBe("slow");
  expect(commandFor("Una pausa durante lo sciopero")).toBe("talk");
  expect(commandFor("Aspetta…")).toBe("wait");
});

const setup = (ask: (data: RequestData) => Decision | Promise<Decision>) => {
  const memory = new Map<string, string>();
  const events: LearnerEvent[] = [];
  const spoken: string[] = [];
  const states: string[] = [];

  const controller = new Conversation({
    key: (name) => name,
    storage: {
      getItem: (name) => memory.get(name) ?? null,
      setItem: (name, value) => {
        memory.set(name, value);
      },
      removeItem: (name) => {
        memory.delete(name);
      },
    },
    update: (status) => {
      states.push(status);
    },
    stop: () => {
      controller.close();
    },
    finish: (batch) => {
      events.push(...batch);
    },
    hear: async (blob) => await blob.text(),
    ask: async (data) => await ask(data),
    say: async (text) => {
      spoken.push(text);

      await Promise.resolve();
    },
  });

  const send = async (text: string) => {
    controller.interrupt();
    controller.heard(new Blob([text]));
    await Bun.sleep(0);
  };

  return { controller, events, memory, send, spoken, states };
};

test("A short independent spoken recall writes one existing FSRS event without calling the model", async () => {
  const { controller, events, send } = setup(() => {
    throw new Error("unexpected model");
  });

  controller.begin(card);
  await send("Il proletariato.");
  await send("Il proletariato.");
  controller.close();
  expect(events).toHaveLength(1);
  expect(events[0]).toMatchObject({
    _tag: "ItemAnswered",
    itemId: card.itemId,
    correct: true,
    grader: "code",
  });
});

test("Hints survive resume and cannot yield independent credit", async () => {
  const { controller, events, send, memory } = setup(() => ({
    ...verdict,
    kind: "hint",
    speech: "Pensa al salario.",
  }));

  controller.begin(card);
  await send("Dammi un indizio.");
  expect(memory.size).toBe(1);
  controller.begin(card);
  await send("Proletariato.");
  controller.close();
  expect(events).toHaveLength(0);
  expect(memory.size).toBe(0);
});

test("An interrupted request cannot advance, and the next fragment completes the thought", async () => {
  const deferred = Promise.withResolvers<Decision>();
  const prompts: string[] = [];

  const { controller, events, send, memory, spoken } = setup(async (data) => {
    prompts.push(data.text);

    return prompts.length === 1
      ? await deferred.promise
      : await Promise.resolve(verdict);
  });

  controller.begin(reading);
  await send("Un");
  await send("industriale");
  deferred.resolve(verdict);
  await Bun.sleep(0);
  expect(prompts).toEqual(["Un", "Un industriale"]);
  expect(spoken.filter((line) => line === "Esatto.")).toHaveLength(1);
  expect(memory.get("guide.v2:s00.borghesia")).toBe("1");
  await send("Pausa");
  await send("Avanti");
  expect(memory.get("guide.v2:s00.borghesia")).toBe("1");
  expect(events).toHaveLength(0);
});

test("Discussion, thinking and repetition stay on the same step. Only a completed reading logs exposure", async () => {
  const { controller, events, send, memory } = setup(() => ({
    ...verdict,
    kind: "discuss",
    speech: "Ripensiamo al voto.",
  }));

  controller.begin(reading);
  await send("Perché?");
  await send("Fammi pensare");
  await send("Ripeti");
  expect(memory.size).toBe(0);
  memory.set("guide.v2:s00.borghesia", "5");
  controller.begin(reading);
  await send("Avanti");
  controller.close();
  expect(events).toHaveLength(1);
  expect(events[0]?._tag).toBe("LessonRead");
});

test("A completed wrong answer schedules review, but an acknowledgement never does", async () => {
  const { controller, events, send } = setup((data) => ({
    ...verdict,
    kind: "incorrect",
    quote: data.text,
    speech: "Era il proletariato.",
  }));

  controller.begin(card);
  await send("Ah sì");
  expect(events).toHaveLength(0);
  await send("La borghesia");
  controller.close();
  expect(events).toHaveLength(1);
  expect(events[0]).toMatchObject({
    _tag: "ItemAnswered",
    correct: false,
    grader: "model",
  });
});

test("An unfinished thought gets more time and no premature feedback", async () => {
  const { controller, send, events, spoken, states } = setup((data) =>
    data.text === "Un"
      ? { ...verdict, kind: "unfinished", speech: "" }
      : verdict
  );

  controller.begin(reading);
  await send("Un");
  expect(states.at(-1)).toBe("Ti ascolto…");
  expect(spoken).toHaveLength(1);
  await send("industriale");
  controller.close();
  expect(spoken).toContain("Esatto.");
  expect(events).toHaveLength(0);
});
