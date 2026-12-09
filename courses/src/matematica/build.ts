/**
 * Small builders for the Matematica course. A unit file holds lessons and
 * tables of numbers; every answer is computed here, never typed in.
 */

/** One paragraph of a lesson. */
export const text = (value: string) => ({ _tag: "Text" as const, text: value });

/** One displayed formula, written in TeX. */
export const formula = (tex: string) => ({ _tag: "Formula" as const, tex });

export type Block = ReturnType<typeof text> | ReturnType<typeof formula>;

const numeric = (value: number) => ({
  _tag: "Numeric" as const,
  tolerance: 0.001,
  value,
});

/** A wrong value that gives a misconception away. */
export interface TrapSpec {
  readonly value: number;
  readonly misconceptionId: string;
}

/** One answer the learner types. */
export interface StepSpec {
  readonly prompt: string;
  readonly value: number;
  /** A formula to compare by value, for a step that asks for one. */
  readonly formula?: string;
  /** The topic the step exercises, when it is not the topic of the problem. */
  readonly topicId?: string;
  readonly trap?: TrapSpec;
}

/** A step answered with a number. */
export const ask = (
  prompt: string,
  value: number,
  options: { readonly topicId?: string; readonly trap?: TrapSpec } = {}
): StepSpec => ({ prompt, value, ...options });

/**
 * A step answered with a formula such as `2x^3 - 4x`. The answer is compared
 * with `expected` by value, so any equivalent writing passes.
 */
export const askFormula = (
  prompt: string,
  expected: string,
  options: { readonly topicId?: string } = {}
): StepSpec => ({ formula: expected, prompt, value: 0, ...options });

export interface ProblemSpec {
  readonly difficulty: number;
  readonly prompt: readonly Block[];
  readonly steps: readonly StepSpec[];
}

const stepOf = (problemId: string, topicId: string) => {
  const build = (step: StepSpec, index: number) => {
    // A trap that equals the right answer would accuse a correct learner.
    const trap =
      step.trap === undefined || step.trap.value === step.value
        ? []
        : [
            {
              check: numeric(step.trap.value),
              misconceptionId: step.trap.misconceptionId,
            },
          ];

    return {
      check:
        step.formula === undefined
          ? numeric(step.value)
          : { _tag: "Formula" as const, expected: step.formula },
      core: true,
      expected: step.formula ?? String(step.value),
      id: `${problemId}.s${index + 1}`,
      prompt: step.prompt,
      topicId: step.topicId ?? topicId,
      traps: trap,
    };
  };

  return build;
};

/** A wrong idea, the question that confirms it and the topic that cures it. */
export interface MisconceptionSpec {
  readonly id: string;
  readonly description: string;
  readonly question: string;
  readonly answer: number;
  readonly note: string;
  /** The topic to review. Defaults to the topic that lists the misconception. */
  readonly remedyTopicId?: string;
}

export interface WorkedExample {
  readonly prompt: readonly Block[];
  readonly steps: readonly (readonly Block[])[];
}

/** A link to a simpler topic, as `[topicId, weight]`. */
export type Contains = readonly [topicId: string, weight: number];

/**
 * One skill topic: a short lesson, one worked example and problems from easy
 * to exam level. A problem's id comes from its place in the list, and the
 * learner's history is stored under that id. So add new problems at the end
 * and never reorder or remove one.
 */
export const skill = (options: {
  readonly id: string;
  readonly unit: string;
  readonly title: string;
  /** Topics used inside this topic's own steps. They gate it. */
  readonly needs?: readonly string[];
  /** Topics that only come earlier in the order. */
  readonly after?: readonly string[];
  readonly contains?: readonly Contains[];
  readonly lesson: readonly Block[];
  readonly example: WorkedExample;
  readonly misconceptions?: readonly MisconceptionSpec[];
  readonly problems: readonly ProblemSpec[];
}) => ({
  encompasses: (options.contains ?? []).map(([topicId, weight]) => ({
    topicId,
    weight,
  })),
  id: options.id,
  kind: "skill" as const,
  lesson: options.lesson,
  misconceptions: (options.misconceptions ?? []).map((entry) => ({
    description: entry.description,
    diagnostic: {
      answer: String(entry.answer),
      check: numeric(entry.answer),
      prompt: entry.question,
    },
    id: entry.id,
    note: entry.note,
    remedyTopicId: entry.remedyTopicId ?? options.id,
  })),
  prerequisites: [
    ...(options.needs ?? []).map((topicId) => ({ key: true, topicId })),
    ...(options.after ?? []).map((topicId) => ({ key: false, topicId })),
  ],
  problems: options.problems.map((entry, index) => {
    const id = `${options.id}.p${index + 1}`;

    return {
      difficulty: entry.difficulty,
      id,
      prompt: entry.prompt,
      steps: entry.steps.map(stepOf(id, options.id)),
    };
  }),
  title: options.title,
  unit: options.unit,
  workedExample: options.example,
});

/**
 * Turns a table listed from easy to hard into problems. The difficulty rises
 * evenly from 1 to 8, in half points; 5 is a standard problem and 7 an exam one.
 */
export const ramp = <Entry>(
  entries: readonly Entry[],
  make: (entry: Entry) => Omit<ProblemSpec, "difficulty">
): readonly ProblemSpec[] =>
  entries.map((entry, index) => ({
    ...make(entry),
    difficulty:
      entries.length === 1
        ? 5
        : Math.round((1 + (7 * index) / (entries.length - 1)) * 2) / 2,
  }));

/** Greatest common divisor of two whole numbers. */
export const gcd = (first: number, second: number): number =>
  second === 0 ? Math.abs(first) : gcd(second, first % second);

/** Least common multiple of two whole numbers. */
export const lcm = (first: number, second: number): number =>
  Math.abs(first * second) / gcd(first, second);

const fold = (
  values: readonly number[],
  start: number,
  join: (first: number, second: number) => number
): number => {
  let result = start;

  for (const value of values) {
    result = join(result, value);
  }

  return result;
};

/** Greatest common divisor of a list of whole numbers. */
export const gcdOf = (values: readonly number[]): number =>
  fold(values, 0, gcd);

/** Least common multiple of a list of whole numbers. */
export const lcmOf = (values: readonly number[]): number =>
  fold(values, 1, lcm);

export const productOf = (values: readonly number[]): number =>
  fold(values, 1, (first, second) => first * second);

/** A fraction in lowest terms. The sign always sits on the numerator. */
export interface Fraction {
  readonly top: number;
  readonly bottom: number;
}

export const fraction = (top: number, bottom: number): Fraction => {
  const sign = bottom < 0 ? -1 : 1;
  const common = gcd(top, bottom);

  return { bottom: (sign * bottom) / common, top: (sign * top) / common };
};

export const add = (first: Fraction, second: Fraction): Fraction =>
  fraction(
    first.top * second.bottom + second.top * first.bottom,
    first.bottom * second.bottom
  );

export const subtract = (first: Fraction, second: Fraction): Fraction =>
  add(first, fraction(-second.top, second.bottom));

export const multiply = (first: Fraction, second: Fraction): Fraction =>
  fraction(first.top * second.top, first.bottom * second.bottom);

export const divide = (first: Fraction, second: Fraction): Fraction =>
  multiply(first, fraction(second.bottom, second.top));

/** A fraction as written by hand, with the minus sign in front of the bar. */
export const fractionTex = (top: number, bottom: number): string => {
  const body = `\\frac{${Math.abs(top)}}{${Math.abs(bottom)}}`;

  return top * bottom < 0 ? `-${body}` : body;
};

/** A number inside an expression: a negative one takes brackets. */
export const bracketed = (value: number): string =>
  value < 0 ? `(${value})` : String(value);

/** The two steps that ask for a fraction in lowest terms. */
export const askFraction = (
  result: Fraction,
  trap?: { readonly top: number; readonly misconceptionId: string }
): readonly [StepSpec, StepSpec] => [
  ask(
    "Numeratore del risultato ridotto",
    result.top,
    trap === undefined
      ? {}
      : { trap: { misconceptionId: trap.misconceptionId, value: trap.top } }
  ),
  ask("Denominatore del risultato ridotto", result.bottom),
];

/**
 * A question with one short answer, for a definition or a statement. The
 * check is strict, so `accept` lists every other reasonable writing.
 */
export const recall = (
  id: string,
  prompt: string,
  answer: string,
  accept: readonly string[] = []
) => ({
  answer,
  check: { _tag: "Exact" as const, accept: [answer, ...accept] },
  id,
  kind: "recall" as const,
  prompt,
});

/** One point of a rubric, as `[key, text]`. The key ends the point's id. */
export type Point = readonly [key: string, text: string];

const pointsOf = (id: string, core: boolean, points: readonly Point[]) =>
  points.map(([key, value]) => ({ core, id: `${id}.${key}`, text: value }));

/**
 * A question answered aloud in a few sentences, as in the oral exam: a
 * definition, the statement of a theorem or its proof. Core points decide
 * pass or fail; the other points make the answer complete.
 */
export const explain = (
  id: string,
  prompt: string,
  answer: string,
  core: readonly Point[],
  extra: readonly Point[] = []
) => ({
  answer,
  id,
  kind: "explain" as const,
  prompt,
  rubric: [...pointsOf(id, true, core), ...pointsOf(id, false, extra)],
});

/**
 * One theory topic: what the oral exam can ask about a definition or a
 * theorem. `after` names the topics that should be studied first.
 */
export const theory = (options: {
  readonly id: string;
  readonly unit: string;
  readonly title: string;
  readonly after?: readonly string[];
  readonly lesson: readonly Block[];
  readonly items: readonly (
    | ReturnType<typeof recall>
    | ReturnType<typeof explain>
  )[];
}) => ({
  encompasses: [],
  id: options.id,
  items: options.items,
  kind: "knowledge" as const,
  lesson: options.lesson,
  prerequisites: (options.after ?? []).map((topicId) => ({
    key: false,
    topicId,
  })),
  title: options.title,
  unit: options.unit,
});
