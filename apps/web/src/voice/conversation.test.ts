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
    log: (name) => {
      states.push(name);
    },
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
    await Bun.sleep(0);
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
  await send("Direi un");
  await send("industriale");
  deferred.resolve(verdict);
  await Bun.sleep(0);
  expect(prompts).toEqual(["Direi un", "Direi un industriale"]);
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
    data.text === "Direi un"
      ? { ...verdict, kind: "unfinished", speech: "" }
      : verdict
  );

  controller.begin(reading);
  await send("Direi un");
  expect(states.at(-1)).toBe("Ti ascolto…");
  expect(spoken).toHaveLength(1);
  await send("industriale");
  controller.close();
  expect(spoken).toContain("Esatto.");
  expect(events).toHaveLength(0);
});

test("English and Italian back commands restore the actual guided step without grading", async () => {
  const { controller, events, send, memory, spoken } = setup(() => {
    throw new Error("Unexpected tutor call");
  });

  controller.begin(reading);
  await send("L’industriale.");
  expect(memory.get("guide.v2:s00.borghesia")).toBe("1");
  await send("No, go back!");
  expect(memory.get("guide.v2:s00.borghesia")).toBe("0");
  expect(spoken.at(-1)).toBe(spoken[0]);
  await send("Avanti");
  await send("Puoi tornare indietro, per favore?");
  expect(memory.get("guide.v2:s00.borghesia")).toBe("0");
  controller.close();
  expect(events).toHaveLength(0);
});

test("Empty noise, acknowledgments and throat clearing cannot advance a lesson", async () => {
  const { controller, events, send, memory, spoken } = setup(() => {
    throw new Error("Unexpected tutor call");
  });

  controller.begin(reading);

  for (const line of [
    "",
    "Hmm.",
    "Ok.",
    "Tosse",
    "Ah",
    "Yes",
    "Ehm",
    "va bene",
  ]) {
    // oxlint-disable-next-line no-await-in-loop -- each utterance follows a completed turn
    await send(line);
  }

  controller.close();
  expect(spoken).toHaveLength(1);
  expect(memory.size).toBe(0);
  expect(events).toHaveLength(0);
});

test("A teacher clarification stays anchored and 'repeat the question' recovers the original", async () => {
  const { controller, events, send, spoken } = setup(() => ({
    ...verdict,
    kind: "discuss",
    speech: "Il voto dipendeva dal reddito.",
  }));

  controller.begin(reading);
  await send("Can you explain why?");
  await send("Repeat the question.");
  controller.close();
  expect(spoken.at(-1)).toBe(lessonFor({ ...reading, step: 0 })?.question);
  expect(spoken.at(-1)).not.toBe(spoken[0]);
  expect(events).toHaveLength(0);
});

test("A committed realtime transcript bypasses the WAV fallback and an interrupted opening resumes on noise", async () => {
  const { controller, states, events } = setup(() => {
    throw new Error("Unexpected tutor call");
  });

  controller.begin(card);
  controller.interrupt();
  controller.heard(new Blob(["Proletariato"]), Promise.resolve(""));
  await Bun.sleep(0);
  expect(states).toContain("resume");
  expect(states).not.toContain("fallback");
  expect(events).toHaveLength(0);
  controller.interrupt();
  controller.heard(new Blob(["wrong"]), Promise.resolve("Il proletariato"));
  await Bun.sleep(0);
  controller.close();
  expect(events[0]).toMatchObject({ correct: true });
});

test("PCM audio survives odd network packet boundaries", async () => {
  const { pcmDecoder } = await import("./playback.ts");
  const decode = pcmDecoder();
  expect([...decode(new Uint8Array([0, 128, 0]))]).toEqual([-1]);
  expect([...decode(new Uint8Array([64, 0, 0]))]).toEqual([0.5, 0]);
});

test("remote voice diagnostics strip extra text and reject arbitrary event names", async () => {
  const { Schema } = await import("effect");
  const { Batch } = await import("./trace.ts");
  const decode = Schema.decodeUnknownSync(Batch);

  const event = {
    seq: 1,
    ms: 10,
    turn: 1,
    name: "talk",
    value: 30,
    ref: 4,
  } as const;

  const id = crypto.randomUUID();
  expect(decode({ id, events: [{ ...event, text: "private" }] })).toEqual({
    id,
    events: [event],
  });
  expect(() =>
    decode({ id, events: [{ ...event, name: "private" }] })
  ).toThrow();
});

test("when a live commit fails, the same turn is recovered from the clip", async () => {
  const { controller, states, events } = setup(() => {
    throw new Error("Unexpected tutor call");
  });

  controller.begin(card);
  controller.interrupt();
  controller.heard(new Blob(["Il proletariato"]), Promise.resolve(undefined));
  await Bun.sleep(0);
  controller.close();
  expect(states).toContain("fallback");
  expect(events).toHaveLength(1);
  expect(events[0]).toMatchObject({ correct: true });
});

test("the doctor's question accepts the name of the movement in either language without a model call", async () => {
  const { controller, memory, send, states } = setup(() => {
    throw new Error("Unexpected tutor call");
  });

  for (const answer of [
    "Positivismo.",
    "Il positivismo",
    "Positivism",
    "Fiducia nel progresso",
  ]) {
    memory.set("guide.v2:s00.borghesia", "2");
    controller.begin(reading);
    // oxlint-disable-next-line no-await-in-loop -- reset the checkpoint between attempts
    await send(answer);
    expect(memory.get("guide.v2:s00.borghesia")).toBe("3");
  }

  controller.close();
  expect(states.filter((name) => name === "correct")).toHaveLength(4);
});

test("a Cyrillic result retries the original audio and grades only the recovered answer", async () => {
  const { controller, memory, states } = setup(() => {
    throw new Error("Unexpected tutor call");
  });

  memory.set("guide.v2:s00.borghesia", "2");
  controller.begin(reading);
  await Bun.sleep(0);
  controller.interrupt();
  controller.heard(
    new Blob(["Il positivismo."]),
    Promise.resolve("Позитивізм.")
  );
  await Bun.sleep(0);
  controller.close();
  expect(states).toContain("script-mismatch");
  expect(states).toContain("fallback");
  expect(states).toContain("direct");
  expect(memory.get("guide.v2:s00.borghesia")).toBe("3");
});

test("a second script mismatch cannot submit a grade or advance the lesson", async () => {
  const { controller, memory, states, events } = setup(() => {
    throw new Error("Unexpected tutor call");
  });

  memory.set("guide.v2:s00.borghesia", "2");
  controller.begin(reading);
  await Bun.sleep(0);
  controller.interrupt();
  controller.heard(new Blob(["Позитивізм."]), Promise.resolve("Позитивізм."));
  await Bun.sleep(0);
  controller.close();
  expect(states.filter((name) => name === "script-mismatch")).toHaveLength(2);
  expect(states).not.toContain("error");
  expect(memory.get("guide.v2:s00.borghesia")).toBe("2");
  expect(events).toHaveLength(0);
});
