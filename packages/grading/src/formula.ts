import { Schema } from "effect";
import { isFunctionNode, isSymbolNode, parse } from "mathjs";
import type { MathNode } from "mathjs";

/** Why a typed formula cannot be read. The screen turns each into one short line. */
export type FormulaProblem = "empty" | "bracket" | "unreadable";

export type FormulaReading =
  | { readonly _tag: "Read"; readonly node: MathNode }
  | { readonly _tag: "Unread"; readonly problem: FormulaProblem };

const balanced = (text: string): boolean => {
  let depth = 0;

  for (const char of text) {
    if (char === "(") {
      depth += 1;
    } else if (char === ")") {
      depth -= 1;
    }

    if (depth < 0) {
      return false;
    }
  }

  return depth === 0;
};

/** Names the parser must keep whole: functions and constants a learner may type. */
const KNOWN_NAMES = new Set([
  "abs",
  "acos",
  "asin",
  "atan",
  "cos",
  "e",
  "exp",
  "log",
  "pi",
  "sin",
  "sqrt",
  "tan",
]);

/** Italian and textbook spellings, in the spelling the parser knows. */
const SPELLINGS = new Map([
  ["arctan", "atan"],
  ["arctg", "atan"],
  ["ln", "log"],
  ["sen", "sin"],
  ["tg", "tan"],
]);

const NAMES = [...SPELLINGS.keys(), ...KNOWN_NAMES].toSorted(
  (first, second) => second.length - first.length
);

/**
 * A run of letters in the spelling the parser knows. Letters side by side
 * are a product, as in 3ab, so a run is split into single letters. A name
 * the run ends with stays whole, as in `xsqrt(x)`.
 */
const spelled = (run: string): string => {
  const name = NAMES.find((entry) => run.endsWith(entry) && entry.length > 1);
  const letters = name === undefined ? run : run.slice(0, -name.length);

  return [
    ...letters.split(""),
    ...(name === undefined ? [] : [SPELLINGS.get(name) ?? name]),
  ].join("*");
};

/** Typographic signs a learner may paste or pick, in the spelling the parser knows. */
const plain = (text: string): string =>
  text
    .replaceAll("−", "-")
    .replaceAll("·", "*")
    .replaceAll("×", "*")
    .replaceAll("÷", "/")
    .replaceAll("π", "pi")
    .replaceAll("√", "sqrt")
    .replaceAll("²", "^2")
    .replaceAll("³", "^3")
    .replaceAll(",", ".")
    .replaceAll(/[a-zA-Z]+/gu, spelled)
    // A single letter before a bracket is a variable times the bracket, as in
    // 2x(x+1). Without this the parser would read x(...) as a function call.
    .replaceAll(/(?<![a-zA-Z])(?<name>[a-zA-Z])\(/gu, "$<name>*(");

/** Reads a formula as typed, for example `2x^3 + 4x` or `sqrt(x)/2`. */
export const readFormula = (text: string): FormulaReading => {
  if (text.trim() === "") {
    return { _tag: "Unread", problem: "empty" };
  }

  if (!balanced(text)) {
    return { _tag: "Unread", problem: "bracket" };
  }

  try {
    return { _tag: "Read", node: parse(plain(text)) };
  } catch {
    return { _tag: "Unread", problem: "unreadable" };
  }
};

/** The formula as TeX, for the live preview. Undefined while it cannot be read. */
export const formulaTex = (text: string): string | undefined => {
  const reading = readFormula(text);

  return reading._tag === "Read"
    ? reading.node.toTex({ parenthesis: "auto" })
    : undefined;
};

const CONSTANTS = new Set(["e", "pi"]);

/** The parser can return matrices, units and more. Only a finite number is a value here. */
const isFinite = Schema.is(Schema.Finite);

const variablesOf = (node: MathNode): ReadonlySet<string> => {
  const names = new Set<string>();

  node.traverse((part, _path, parent) => {
    const isFunctionName = isFunctionNode(parent) && parent.fn === part;

    if (isSymbolNode(part) && !isFunctionName && !CONSTANTS.has(part.name)) {
      names.add(part.name);
    }
  });

  return names;
};

/** Points at which two formulas are compared. Fixed, so a verdict never changes on replay. */
const SAMPLES = [0.37, 0.81, 1.23, 1.9, 2.6, 3.4];
const TOLERANCE = 1e-6;

const valueAt = (
  node: MathNode,
  names: ReadonlySet<string>,
  sample: number
): number | undefined => {
  const scope = new Map<string, number>();
  let offset = 0;

  for (const name of names) {
    scope.set(name, sample + offset);
    offset += 0.173;
  }

  try {
    const value: unknown = node.evaluate(scope);

    return isFinite(value) ? value : undefined;
  } catch {
    return undefined;
  }
};

/**
 * Whether two formulas are the same function. They are compared by value at a
 * few points, so `2x(x+1)` and `2x^2 + 2x` count as equal however they are
 * written. Undefined when the expected formula itself cannot be evaluated.
 */
export const sameFormula = (
  expected: string,
  given: string
): boolean | undefined => {
  const wanted = readFormula(expected);
  const answered = readFormula(given);

  if (wanted._tag !== "Read") {
    return undefined;
  }

  if (answered._tag !== "Read") {
    return false;
  }

  const names = new Set([
    ...variablesOf(wanted.node),
    ...variablesOf(answered.node),
  ]);

  let compared = 0;

  for (const sample of SAMPLES) {
    const want = valueAt(wanted.node, names, sample);
    const got = valueAt(answered.node, names, sample);

    if (want !== undefined) {
      if (
        got === undefined ||
        Math.abs(want - got) > TOLERANCE * Math.max(1, Math.abs(want))
      ) {
        return false;
      }

      compared += 1;
    }
  }

  return compared === 0 ? undefined : true;
};
