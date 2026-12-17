/** Builders that every course uses: lesson text and oral-exam questions. */

/** One paragraph of a lesson. */
export const text = (value: string) => ({ _tag: "Text" as const, text: value });

/**
 * A question with one short answer. The check is strict, so `accept` lists
 * every other way a learner may reasonably write the same answer.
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
 * A question answered in a few sentences, as in the oral exam. Core points
 * decide pass or fail; the other points make the answer complete.
 */
export const explain = (
  id: string,
  prompt: string,
  answer: string,
  core: readonly [Point, ...Point[]],
  extra: readonly Point[] = []
) => ({
  answer,
  id,
  kind: "explain" as const,
  prompt,
  rubric: [...pointsOf(id, true, core), ...pointsOf(id, false, extra)],
});
