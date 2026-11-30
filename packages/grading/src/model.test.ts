import { expect, test } from "bun:test";

import { StepId } from "@diploma/course-format";

import { gradingPrompt, readVerdicts } from "./model.ts";
import type { GradingRequest } from "./model.ts";

const request: GradingRequest = {
  asked: [
    {
      answer: "Perche col patto di londra gli promisero trento e trieste",
      question: {
        expected: "Il Patto di Londra promise all'Italia Trento e Trieste.",
        id: "q1",
        long: true,
        prompt: "Spiega perché l'Italia entrò in guerra nel 1915.",
        rubric: [
          {
            core: true,
            id: StepId.make("p1"),
            text: "Nomina il Patto di Londra",
          },
          {
            core: false,
            id: StepId.make("p2"),
            text: "Ricorda la neutralità del 1914",
          },
        ],
      },
    },
    {
      answer: "integro f meno g",
      question: {
        expected: "∫ (g − f) dx",
        id: "q2",
        long: false,
        misconceptions: [
          { description: "Integra sotto meno sopra", id: "ordine" },
        ],
        prompt: "Imposta l'integrale",
      },
    },
  ],
};

test("the prompt lists every item with its rubric and known misconceptions", () => {
  const prompt = gradingPrompt(request);

  expect(prompt).toContain("Item 1");
  expect(prompt).toContain("Rubric point (core): Nomina il Patto di Londra");
  expect(prompt).toContain("Rubric point: Ricorda la neutralità del 1914");
  expect(prompt).toContain(
    "Known misconception [ordine]: Integra sotto meno sopra"
  );
  expect(prompt).toContain("Student's answer: integro f meno g");
});

test("a well-formed reply becomes one model judgement per item", () => {
  const reply = JSON.stringify({
    verdicts: [
      { correct: true, misconceptionId: null, reason: "Giusto." },
      {
        correct: false,
        misconceptionId: "ordine",
        reason: "Hai invertito le funzioni.",
      },
    ],
  });

  expect(readVerdicts(request, reply)).toEqual([
    { correct: true, grader: "model", reason: "Giusto." },
    {
      correct: false,
      grader: "model",
      misconceptionId: "ordine",
      reason: "Hai invertito le funzioni.",
    },
  ]);
});

test("a misconception the item did not list is dropped", () => {
  const reply = JSON.stringify({
    verdicts: [
      {
        correct: false,
        misconceptionId: "inventata",
        reason: "Manca il patto.",
      },
      { correct: true, misconceptionId: "ordine", reason: "Giusto." },
    ],
  });

  const judgements = readVerdicts(request, reply);

  expect(judgements?.[0]).not.toHaveProperty("misconceptionId");
  expect(judgements?.[1]).not.toHaveProperty("misconceptionId");
});

test("a reply with the wrong number of verdicts, or not JSON, is refused", () => {
  const short = JSON.stringify({
    verdicts: [{ correct: true, misconceptionId: null, reason: "" }],
  });

  expect(readVerdicts(request, short)).toBeUndefined();
  expect(readVerdicts(request, "non è JSON")).toBeUndefined();
});
