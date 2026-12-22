import { expect, test } from "bun:test";

import { parseCourse } from "@diploma/course-format";
import type { Block, Course, Topic } from "@diploma/course-format";
import { createSandbox, phpEngine } from "@diploma/sandbox";
import { Result } from "effect";
import { PhpBase } from "php-wasm/PhpBase";
import initSqlJs from "sql.js";

import { caseFor, connections, coursePackages, turnsFor } from "./index.ts";
import { databases } from "./informatica/databases.ts";

const sandbox = createSandbox({
  php: async () => {
    const php = new PhpBase(import("php-wasm/php8.4-node.mjs"), {
      version: "8.4",
    });

    await php.binary;

    return phpEngine(php);
  },
  sql: async () => await initSqlJs(),
});

const courses: readonly Course[] = coursePackages.flatMap((raw) => {
  const parsed = parseCourse(raw);

  return Result.isSuccess(parsed) ? [parsed.success] : [];
});

const topics: readonly Topic[] = courses.flatMap((course) => course.topics);

/** Every list of blocks that explains something, with the topic it is in. */
const explanations = topics.flatMap((topic) => [
  { blocks: topic.lesson, id: topic.id },
  ...(topic.kind === "skill"
    ? topic.workedExample.steps.map((blocks) => ({ blocks, id: topic.id }))
    : []),
]);

test("every course package is valid", () => {
  for (const raw of coursePackages) {
    const parsed = parseCourse(raw);
    expect(Result.isFailure(parsed) ? parsed.failure : []).toEqual([]);
  }
});

test("every generated answer is a whole number, a simple fraction or a short decimal", () => {
  for (const topic of topics) {
    for (const problem of topic.kind === "skill" ? topic.problems : []) {
      for (const step of problem.steps) {
        const value = step.check?._tag === "Numeric" ? step.check.value : 0;
        expect(Number.isFinite(value)).toBe(true);
        // Sixths and two decimals both divide 600 evenly.
        expect(Math.abs(value * 600 - Math.round(value * 600))).toBeLessThan(
          1e-6
        );
      }
    }
  }
});

test("every exercise in code accepts its own solution", async () => {
  for (const topic of topics) {
    for (const problem of topic.kind === "skill" ? topic.problems : []) {
      for (const { check, id } of problem.steps) {
        if (check?._tag === "Sql" || check?._tag === "Php") {
          // oxlint-disable-next-line no-await-in-loop -- one engine runs one answer at a time
          const verdict = await sandbox.handle({
            _tag: "Judge",
            answer: check.solution,
            check,
          });

          expect({ id, verdict }).toEqual({ id, verdict: { correct: true } });
        }
      }
    }
  }
});

type ResultBlock = Extract<Block, { _tag: "Table" }>;

/** Whether some database of the course gives this table for this query. */
const isResult = async (
  sql: string,
  { columns, rows }: ResultBlock
): Promise<boolean> => {
  for (const setup of databases) {
    // oxlint-disable-next-line no-await-in-loop -- one engine runs one query at a time
    const trial = await sandbox.handle({ _tag: "TrySql", code: sql, setup });

    if (
      "_tag" in trial &&
      trial._tag === "Rows" &&
      Bun.deepEquals(trial.tables.at(-1), { columns, rows })
    ) {
      return true;
    }
  }

  return false;
};

test("a table right after a query in a lesson is the result of that query", async () => {
  for (const { blocks, id } of explanations) {
    for (const [index, block] of blocks.entries()) {
      const next = blocks[index + 1];

      if (
        block._tag === "Code" &&
        block.language === "sql" &&
        /^SELECT[\s\S]*;$/u.test(block.code) &&
        next?._tag === "Table"
      ) {
        // oxlint-disable-next-line no-await-in-loop -- as above
        const matches = await isResult(block.code, next);
        expect({ code: block.code, id, matches }).toEqual({
          code: block.code,
          id,
          matches: true,
        });
      }
    }
  }
});

test("course packages cannot overwrite each other's global curriculum keys", () => {
  const keys: string[] = [];

  for (const course of courses) {
    keys.push(course.id);

    for (const topic of course.topics) {
      keys.push(topic.id);

      if (topic.kind === "knowledge") {
        keys.push(...topic.items.map((item) => item.id));
      } else {
        keys.push(...topic.problems.map((problem) => problem.id));
      }
    }
  }

  expect(new Set(keys).size).toBe(keys.length);
});

test("guided steps preserve every lesson block and worked step in order", () => {
  for (const course of courses) {
    for (const topic of course.topics) {
      const turns = turnsFor(topic);
      expect(
        turns
          .filter((turn) => turn.example !== true)
          .flatMap((turn) => turn.blocks)
      ).toEqual([...topic.lesson]);

      if (topic.kind === "skill") {
        expect(
          turns
            .filter((turn) => turn.example === true)
            .map((turn) => turn.blocks)
        ).toEqual([...topic.workedExample.steps]);
      }
    }

    expect(
      turnsFor(course.topics[0]).some((turn) => turn.check !== undefined)
    ).toBe(true);
  }
});

test("every topic opens with a distinct short case and keeps its study path", () => {
  const prompts = new Set<string>();

  for (const topic of topics) {
    const entry = caseFor(topic.id);

    if (!entry) {
      throw new Error(topic.id);
    }

    expect(entry.prompt.endsWith("?")).toBe(true);
    expect(entry.answer.trim().split(/\s+/u).length).toBeLessThanOrEqual(50);
    prompts.add(entry.prompt);
    const first = turnsFor(topic).at(0);

    if (topic.kind === "skill" && !first?.check) {
      expect(first?.preview).toBe(true);
      expect(turnsFor(topic).at(1)?.example).toBe(true);
    }
  }

  expect(prompts.size).toBe(topics.length);
});

test("each history unit ends with a connection for the oral exam", () => {
  const history = courses.find((course) => course.id === "storia");

  if (!history) {
    throw new Error("Missing history course");
  }

  const endings = new Map(
    history.topics.map((topic) => [topic.unit, topic.id])
  );

  expect([...connections.keys()]).toEqual([...endings.values()]);

  for (const topic of history.topics) {
    const link = connections.get(topic.id);

    if (link) {
      expect(turnsFor(topic).at(-1)?.recall).toEqual(link);
    }
  }
});
