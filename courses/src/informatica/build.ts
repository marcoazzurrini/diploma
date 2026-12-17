import type {
  AnswerForm,
  Cell,
  Diagram,
  PageRequest,
  Probe,
} from "@diploma/course-format";

import type { explain, Point, recall } from "../build.ts";
import { text } from "../build.ts";

/**
 * Small builders for the Informatica course. A unit file holds short lessons,
 * code and tables. The right answer to an exercise in SQL or PHP is the code
 * that solves it: the app runs both answers and compares what they do.
 */

export { explain, recall, text } from "../build.ts";

export type CodeLanguage = "html" | "php" | "sql";

/** A piece of code in a lesson. */
export const code = (language: CodeLanguage, source: string) => ({
  _tag: "Code" as const,
  code: source,
  language,
});

/**
 * A table of data. Right after a piece of SQL it is the result of that query,
 * and the tests run the query to check it.
 */
export const table = (
  columns: readonly [string, ...string[]],
  rows: readonly (readonly Cell[])[],
  caption?: string
) => {
  const block = { _tag: "Table" as const, columns, rows };

  return caption === undefined ? block : { ...block, caption };
};

/** An E/R diagram in a lesson. */
export const schema = (diagram: Diagram) => ({
  _tag: "Diagram" as const,
  diagram,
});

export type Block =
  | ReturnType<typeof code>
  | ReturnType<typeof schema>
  | ReturnType<typeof table>
  | ReturnType<typeof text>;

/** What a step asks and how its answer is judged. Its ids come later. */
interface StepSpec {
  readonly expected: string;
  readonly prompt: string;
  readonly check?: object;
  readonly form?: AnswerForm;
  readonly rubric?: {
    readonly core: readonly Point[];
    readonly extra: readonly Point[];
  };
  readonly trap?: { readonly answers: readonly string[]; readonly id: string };
}

/** A step answered with a whole number. */
export const askNumber = (prompt: string, value: number): StepSpec => ({
  check: { _tag: "Numeric", tolerance: 0.001, value },
  expected: String(value),
  prompt,
});

/**
 * A step answered with a word or a few. The check is strict, so `accept`
 * lists every other reasonable writing. `trap` lists the wrong answers that
 * give a misconception away.
 */
export const askWord = (
  prompt: string,
  answer: string,
  accept: readonly string[] = [],
  trap?: StepSpec["trap"]
): StepSpec => ({
  check: { _tag: "Exact", accept: [answer, ...accept] },
  expected: answer,
  prompt,
  ...(trap && { trap }),
});

/**
 * A step answered with a query. Its rows must be those of the solution, in
 * any order unless `ordered` is set. Column names do not count.
 */
export const askQuery = (
  prompt: string,
  setup: string,
  solution: string,
  options: { readonly ordered?: boolean } = {}
): StepSpec => ({
  check: {
    _tag: "Sql",
    ordered: options.ordered ?? false,
    probes: [],
    setup,
    solution,
  },
  expected: solution,
  prompt,
});

/**
 * A step answered with SQL that changes the database. Each probe runs on the
 * database the answer leaves and on the one the solution leaves, and both
 * must reply alike. `says` tells the learner what is wrong when they do not.
 */
export const askChange = (
  prompt: string,
  setup: string,
  solution: string,
  probes: readonly [Probe, ...Probe[]]
): StepSpec => ({
  check: { _tag: "Sql", ordered: false, probes, setup, solution },
  expected: solution,
  prompt,
});

/** A step answered with a PHP page, which is sent every request in turn. */
export const askPage = (
  prompt: string,
  page: {
    readonly probes?: readonly Probe[];
    readonly requests: readonly [PageRequest, ...PageRequest[]];
    readonly setup?: string;
    readonly solution: string;
  }
): StepSpec => ({
  check: {
    _tag: "Php",
    probes: page.probes ?? [],
    requests: page.requests,
    setup: page.setup ?? "",
    solution: page.solution,
  },
  expected: page.solution,
  prompt,
});

/** A step answered by drawing an E/R diagram. */
export const askDiagram = (prompt: string, expected: Diagram): StepSpec => ({
  check: { _tag: "Diagram", expected },
  expected: [...expected.entities, ...expected.relationships]
    .map((entry) => entry.name)
    .join(", "),
  prompt,
});

/**
 * A step no code can check, such as a page in HTML. A language model judges
 * it against the points: the core ones decide pass or fail.
 */
export const askJudged = (
  prompt: string,
  form: AnswerForm,
  expected: string,
  core: readonly [Point, ...Point[]],
  extra: readonly Point[] = []
): StepSpec => ({ expected, form, prompt, rubric: { core, extra } });

/** A step answered in a sentence or two, judged against the points. */
export const askReason = (
  prompt: string,
  expected: string,
  core: readonly [Point, ...Point[]]
): StepSpec => ({ expected, prompt, rubric: { core, extra: [] } });

const stepOf =
  (problemId: string, topicId: string) =>
  ({ rubric, trap, ...step }: StepSpec, index: number) => {
    const id = `${problemId}.s${index + 1}`;

    const points = (core: boolean, entries: readonly Point[]) =>
      entries.map(([key, value]) => ({
        core,
        id: `${id}.${key}`,
        text: value,
      }));

    return {
      ...step,
      core: true,
      id,
      topicId,
      ...(rubric && {
        rubric: [...points(true, rubric.core), ...points(false, rubric.extra)],
      }),
      ...(trap && {
        traps: [
          {
            check: { _tag: "Exact", accept: trap.answers },
            misconceptionId: trap.id,
          },
        ],
      }),
    };
  };

/** One exercise: what it tells first, and one to four questions. */
export interface Exercise {
  readonly prompt: readonly [Block, ...Block[]];
  readonly steps: readonly [StepSpec, ...StepSpec[]];
}

/** An exercise that asks for one query: a request in words, then the code. */
export const queryExercise = (
  request: string,
  setup: string,
  solution: string,
  options: { readonly ordered?: boolean } = {}
): Exercise => ({
  prompt: [text(request)],
  steps: [askQuery("Scrivi la query", setup, solution, options)],
});

/** A wrong idea, the question that confirms it and the note that corrects it. */
export interface MisconceptionSpec {
  readonly id: string;
  readonly description: string;
  readonly question: string;
  readonly answer: string;
  readonly accept?: readonly string[];
  readonly note: string;
}

/**
 * One skill topic: a short lesson, one worked example and exercises listed
 * from easy to hard. The difficulty rises evenly from 1 to 8; 5 is a standard
 * exercise and 7 an exam one. An exercise's id comes from its place in the
 * list, and the learner's history is stored under it. So add new exercises at
 * the end and never reorder or remove one.
 */
export const skill = (options: {
  readonly id: string;
  readonly unit: string;
  readonly title: string;
  /** Topics used inside this topic's own exercises. They gate it. */
  readonly needs?: readonly string[];
  /** Topics that only come earlier in the order. */
  readonly after?: readonly string[];
  /** Simpler topics these exercises also practise, as `[topicId, weight]`. */
  readonly contains?: readonly (readonly [topicId: string, weight: number])[];
  readonly lesson: readonly [Block, ...Block[]];
  readonly example: {
    readonly prompt: readonly [Block, ...Block[]];
    readonly steps: readonly (readonly [Block, ...Block[]])[];
  };
  readonly misconceptions?: readonly MisconceptionSpec[];
  readonly exercises: readonly Exercise[];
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
      answer: entry.answer,
      check: {
        _tag: "Exact" as const,
        accept: [entry.answer, ...(entry.accept ?? [])],
      },
      prompt: entry.question,
    },
    id: entry.id,
    note: entry.note,
    remedyTopicId: options.id,
  })),
  prerequisites: [
    ...(options.needs ?? []).map((topicId) => ({ key: true, topicId })),
    ...(options.after ?? []).map((topicId) => ({ key: false, topicId })),
  ],
  problems: options.exercises.map((entry, index, all) => {
    const id = `${options.id}.p${index + 1}`;

    return {
      difficulty:
        all.length === 1
          ? 5
          : Math.round((1 + (7 * index) / (all.length - 1)) * 2) / 2,
      id,
      prompt: entry.prompt,
      steps: entry.steps.map(stepOf(id, options.id)),
    };
  }),
  title: options.title,
  unit: options.unit,
  workedExample: options.example,
});

/** One theory topic: a question the oral exam can ask, in two minutes at most. */
export const theory = (options: {
  readonly id: string;
  readonly unit: string;
  readonly title: string;
  readonly after?: readonly string[];
  readonly lesson: readonly [Block, ...Block[]];
  readonly items: readonly (
    | ReturnType<typeof explain>
    | ReturnType<typeof recall>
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

const PARAGRAPH_LENGTH = 170;

/** A long request cut into short paragraphs, always between two sentences. */
export const paragraphs = (source: string): [Block, ...Block[]] => {
  const [first = "", ...sentences] = source.split(/(?<=[.?:]) (?=[A-ZÈ])/u);
  const done: [Block, ...Block[]] = [text(first)];
  let current = first;

  for (const sentence of sentences) {
    if (current.length + sentence.length < PARAGRAPH_LENGTH) {
      current = `${current} ${sentence}`;
      done[done.length - 1] = text(current);
    } else {
      current = sentence;
      done.push(text(current));
    }
  }

  return done;
};

const orders = (names: readonly string[]): readonly (readonly string[])[] =>
  names.length === 0
    ? [[]]
    : names.flatMap((name, at) =>
        orders(names.toSpliced(at, 1)).map((rest) => [name, ...rest])
      );

/**
 * A step answered with one table of the logical schema, written as
 * `Name(key, column, column)`. The key comes first. Beyond that the columns
 * can be in any order, up to four of them.
 */
export const askRelation = (
  name: string,
  keys: readonly [string, ...string[]],
  others: readonly string[] = []
): StepSpec => {
  const tails = others.length > 4 ? [others] : orders(others);

  const [answer = "", ...accept] = orders(keys).flatMap((head) =>
    tails.map((tail) => `${name}(${[...head, ...tail].join(", ")})`)
  );

  return askWord(`Scrivi la tabella ${name}`, answer, accept);
};
