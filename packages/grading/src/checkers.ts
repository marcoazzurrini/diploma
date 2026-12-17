import type { Check } from "@diploma/course-format";

import { diagramFaults, readDrawing } from "./diagram.ts";
import { sameFormula } from "./formula.ts";
import { normalizeText } from "./text.ts";

/**
 * What a code check concluded. `undecided` means code cannot judge the
 * answer, so a language model or the learner has to.
 */
export type CheckResult = "right" | "wrong" | "undecided";

/** A conclusion, with the reason when the check can tell what is wrong. */
export interface Inspection {
  readonly reason?: string;
  readonly result: CheckResult;
}

/** Reasons shown at once. More than this is a list to read, not a hint. */
const MAX_REASONS = 3;

/**
 * Reads a number as a learner types it: a comma or a point for decimals, a
 * fraction such as 4/3, a typographic minus. Undefined when it is not a number.
 */
export const parseNumber = (value: string): number | undefined => {
  const cleaned = value
    .trim()
    .replaceAll("−", "-")
    .replaceAll(",", ".")
    .replaceAll(/\s+/gu, "");

  const fraction =
    /^(?<top>-?\d+(?:\.\d+)?)\/(?<bottom>-?\d+(?:\.\d+)?)$/u.exec(cleaned);

  if (fraction?.groups !== undefined) {
    const bottom = Number(fraction.groups.bottom);

    return bottom === 0 ? undefined : Number(fraction.groups.top) / bottom;
  }

  if (!/^-?\d+(?:\.\d+)?$/u.test(cleaned)) {
    return undefined;
  }

  return Number(cleaned);
};

/** A check written as a function. Each one is a plug-in named by a course. */
type Checker<C extends Check> = (check: C, answer: string) => CheckResult;

const exact: Checker<Extract<Check, { _tag: "Exact" }>> = (check, answer) => {
  const given = normalizeText(answer);

  return check.accept.some((accepted) => normalizeText(accepted) === given)
    ? "right"
    : "wrong";
};

const numeric: Checker<Extract<Check, { _tag: "Numeric" }>> = (
  check,
  answer
) => {
  const given = parseNumber(answer);

  if (given === undefined) {
    return "wrong";
  }

  return Math.abs(given - check.value) <= check.tolerance ? "right" : "wrong";
};

const diagram = (
  check: Extract<Check, { _tag: "Diagram" }>,
  answer: string
): Inspection => {
  const drawing = readDrawing(answer);

  if (drawing === undefined) {
    return { result: "wrong" };
  }

  const faults = diagramFaults(drawing, check.expected);

  return faults.length === 0
    ? { result: "right" }
    : { reason: faults.slice(0, MAX_REASONS).join(" "), result: "wrong" };
};

const concluded = (
  check: Exclude<Check, { _tag: "Diagram" }>,
  answer: string
): CheckResult => {
  switch (check._tag) {
    case "Exact": {
      return exact(check, answer);
    }

    case "Numeric": {
      return numeric(check, answer);
    }

    case "Formula": {
      const same = sameFormula(check.expected, answer);

      if (same === undefined) {
        return "undecided";
      }

      return same ? "right" : "wrong";
    }

    // Code has to be run to be judged, which a `CodeRunner` does.
    case "Php":
    case "Sql": {
      return "undecided";
    }

    default: {
      return check satisfies never;
    }
  }
};

/**
 * Checks an answer and says what is wrong with it where the check can tell. An
 * empty answer is always wrong. A missing check is undecided.
 */
export const inspect = (
  check: Check | undefined,
  answer: string
): Inspection => {
  if (answer.trim() === "") {
    return { result: "wrong" };
  }

  if (check === undefined) {
    return { result: "undecided" };
  }

  return check._tag === "Diagram"
    ? diagram(check, answer)
    : { result: concluded(check, answer) };
};

/** Only the conclusion of `inspect`. */
export const runCheck = (
  check: Check | undefined,
  answer: string
): CheckResult => inspect(check, answer).result;
