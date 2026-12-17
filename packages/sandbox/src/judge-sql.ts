import type { Cell, Probe, SqlCheck } from "@diploma/course-format";
import type { SqlJsStatic } from "sql.js";

import { openSql } from "./sql-engine.ts";
import type { ResultTable, SqlOutcome, SqlSession } from "./sql-engine.ts";

/** Whether an answer is right, and if not, one plain sentence on why. */
export type Verdict =
  | { readonly correct: true }
  | { readonly correct: false; readonly reason: string };

const RIGHT: Verdict = { correct: true };

const wrong = (reason: string): Verdict => ({ correct: false, reason });

/** Numbers equal to the cent are the same number. */
const sameCell = (given: Cell | undefined, expected: Cell | undefined) => {
  const left = Number(given);
  const right = Number(expected);

  return Number.isFinite(expected) && given !== null && given !== ""
    ? Math.abs(left - right) < 0.005
    : given === expected;
};

const sameRow = (given: readonly Cell[], expected: readonly Cell[]): boolean =>
  given.length === expected.length &&
  expected.every((value, at) => sameCell(given[at], value));

const sameInOrder = (given: ResultTable, expected: ResultTable): boolean =>
  given.rows.length === expected.rows.length &&
  expected.rows.every((row, at) => sameRow(given.rows[at] ?? [], row));

/** Whether both hold the same rows, each the same number of times, in any order. */
const sameInAnyOrder = (given: ResultTable, expected: ResultTable): boolean => {
  const left = [...given.rows];

  return (
    left.length === expected.rows.length &&
    expected.rows.every((row) => {
      const at = left.findIndex((entry) => sameRow(entry, row));

      if (at === -1) {
        return false;
      }

      left.splice(at, 1);

      return true;
    })
  );
};

const orders = (size: number): readonly (readonly number[])[] =>
  size === 0
    ? [[]]
    : orders(size - 1).flatMap((order) =>
        Array.from({ length: size }, (_unused, at) =>
          order.toSpliced(at, 0, size - 1)
        )
      );

/** Every way to reorder the columns. Wide tables keep the order they have. */
const arrangements = (table: ResultTable): readonly ResultTable[] =>
  table.columns.length > 5
    ? [table]
    : orders(table.columns.length).map((order) => ({
        columns: order.map((at) => table.columns[at] ?? ""),
        rows: table.rows.map((row) => order.map((at) => row[at] ?? null)),
      }));

const counted = (count: number, one: string, many: string): string =>
  `${count} ${count === 1 ? one : many}`;

const rows = (count: number) => counted(count, "riga", "righe");

/** The result of an answer against the one of the solution. */
const compareResults = (
  given: ResultTable,
  expected: ResultTable,
  ordered: boolean
): Verdict => {
  if (given.columns.length !== expected.columns.length) {
    return wrong(
      `Il risultato giusto ha ${counted(expected.columns.length, "colonna", "colonne")}, il tuo ne ha ${given.columns.length}.`
    );
  }

  const same = arrangements(given).filter((table) =>
    sameInAnyOrder(table, expected)
  );

  if (same.length === 0) {
    return wrong(
      given.rows.length === expected.rows.length
        ? "Il numero di righe è giusto, ma alcuni valori sono diversi."
        : `Il risultato giusto ha ${rows(expected.rows.length)}, il tuo ne ha ${given.rows.length}.`
    );
  }

  return ordered && !same.some((table) => sameInOrder(table, expected))
    ? wrong("Le righe sono giuste, ma l’ordine è diverso. Controlla ORDER BY.")
    : RIGHT;
};

const lastTable = (outcome: SqlOutcome): ResultTable | undefined =>
  outcome._tag === "Done" ? outcome.tables.at(-1) : undefined;

/** Whether two databases answer one probe in the same way. */
const sameOutcome = (given: SqlOutcome, expected: SqlOutcome): boolean => {
  if (given._tag === "Failed" || expected._tag === "Failed") {
    return given._tag === expected._tag;
  }

  const left = lastTable(given);
  const right = lastTable(expected);

  return left === undefined || right === undefined
    ? left === right
    : sameInAnyOrder(left, right);
};

/** Asks both databases every probe and stops at the first difference. */
export const compareStates = (
  given: SqlSession,
  expected: SqlSession,
  probes: readonly Probe[]
): Verdict => {
  for (const probe of probes) {
    if (!sameOutcome(given.run(probe.sql), expected.run(probe.sql))) {
      return wrong(probe.says);
    }
  }

  return RIGHT;
};

/**
 * Runs the answer and the solution on two copies of the same database and
 * compares what they give. The answer is right if its effect is right, however
 * it is written.
 */
export const judgeSql = (
  engine: SqlJsStatic,
  check: SqlCheck,
  answer: string
): Verdict => {
  const mine = openSql(engine, check.setup);
  const theirs = openSql(engine, check.setup);
  const reversed = openSql(engine, check.setup);

  try {
    const given = mine.run(answer);

    if (given._tag === "Failed") {
      return wrong(given.message);
    }

    const expected = theirs.run(check.solution);

    if (check.probes.length > 0) {
      return compareStates(mine, theirs, check.probes);
    }

    const table = lastTable(given);
    const wanted = lastTable(expected);

    if (table === undefined || wanted === undefined) {
      return wrong("La risposta non dà nessun risultato. Serve una SELECT.");
    }

    const verdict = compareResults(table, wanted, check.ordered);

    if (!verdict.correct) {
      return verdict;
    }

    // Read the tables backwards. A result that changes was right by luck: it
    // took any row of a group, or the first row of an unsorted table.
    reversed.reverseScans();
    const again = lastTable(reversed.run(answer));

    return again !== undefined &&
      compareResults(again, wanted, check.ordered).correct
      ? RIGHT
      : wrong(
          "Il risultato dipende dall’ordine in cui si leggono le righe. Controlla GROUP BY e ORDER BY."
        );
  } finally {
    mine.close();
    theirs.close();
    reversed.close();
  }
};
