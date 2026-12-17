/**
 * Small builders for the Storia course. They keep each unit file close to
 * plain content: a lesson, recall questions and explanation prompts.
 */

import type { explain, recall } from "../build.ts";
import { text } from "../build.ts";

export { explain, recall, text } from "../build.ts";

type Item = ReturnType<typeof recall> | ReturnType<typeof explain>;

/**
 * One topic: a question the oral exam can ask, answerable in two or three
 * minutes. `after` names the topics that should be studied first.
 */
export const topic = (options: {
  readonly id: string;
  readonly unit: string;
  readonly title: string;
  readonly after?: readonly string[];
  readonly lesson: readonly [string, ...string[]];
  readonly items: readonly [Item, ...Item[]];
}) => ({
  encompasses: [],
  id: options.id,
  items: options.items,
  kind: "knowledge" as const,
  lesson: options.lesson.map(text),
  prerequisites: (options.after ?? []).map((topicId) => ({
    key: false,
    topicId,
  })),
  title: options.title,
  unit: options.unit,
});
