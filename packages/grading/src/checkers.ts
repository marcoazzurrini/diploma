import type { Check } from "@diploma/course-format";

import { sameFormula } from "./formula.ts";

/**
 * What a code check concluded. `undecided` means code cannot judge the
 * answer, so a language model or the learner has to.
 */
export type CheckResult = "right" | "wrong" | "undecided";

/** Lower case, no accents, no punctuation, single spaces. Spelling slips of case or accent never fail an answer. */
export const normalizeText = (value: string): string =>
  value
    .normalize("NFD")
    .replaceAll(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replaceAll(/[^\p{Letter}\p{Number}]+/gu, " ")
    .trim();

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

/**
 * Runs the code check a course named for an answer. An empty answer is always
 * wrong. A missing check, or one this build cannot run, is undecided.
 */
export const runCheck = (
  check: Check | undefined,
  answer: string
): CheckResult => {
  if (answer.trim() === "") {
    return "wrong";
  }

  if (check === undefined) {
    return "undecided";
  }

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

    default: {
      return check satisfies never;
    }
  }
};
