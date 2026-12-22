import type { ItemId } from "@diploma/course-format";
import { insertFirst } from "@diploma/flows";
import type { Activity, SessionProgress } from "@diploma/flows";
import { normalizeText } from "@diploma/grading";

import type { Lesson } from "./lesson.ts";

type Card = Extract<Activity, { _tag: "Card" }>;

// A delayed retry belongs to this conversation. It never writes a fictional
// failed review to FSRS or changes the written session planner.
export class VoicePlan {
  private readonly seen = new Set<ItemId>();
  private readonly waiting: { card: Card; due: number }[] = [];
  private completed = 0;

  seenCard(card: Card) {
    return this.seen.has(card.itemId);
  }

  complete(activity: Activity, revisit: boolean) {
    this.completed += 1;

    if (activity._tag !== "Card") {
      return;
    }

    if (revisit && !this.seenCard(activity)) {
      this.waiting.push({ card: activity, due: this.completed + 2 });
    }

    this.seen.add(activity.itemId);
  }

  arrange(progress: SessionProgress, refill = false) {
    // A fresh planner block may contain all the same ungraded cards.
    const queue = refill
      ? progress.queue.filter(
          (entry) => entry._tag !== "Card" || !this.seenCard(entry)
        )
      : progress.queue;

    const remaining = refill
      ? {
          ...progress,
          queue,
          blocks: progress.blocks.map((block) => ({
            ...block,
            total: queue.filter((entry) => entry.courseId === block.courseId)
              .length,
          })),
        }
      : progress;

    const first = this.waiting.at(0);

    if (!first || first.due > this.completed) {
      return remaining;
    }

    this.waiting.shift();

    return insertFirst(remaining, { ...first.card });
  }
}

// The first oral unit has examples that cover both parts of the explanation
// prompts, even when the textbook answer spans a whole paragraph.
const examples = new Map<string, string>([
  [
    "s00.borghesia.societa",
    "Nell’Ottocento guidava la società la borghesia. Un industriale possedeva una fabbrica, un medico esercitava una professione. Entrambi davano valore alla proprietà privata e al risparmio.",
  ],
  [
    "s00.borghesia.movimento",
    "Salari bassi e turni estenuanti spinsero gli operai a unirsi. Con i sindacati trattavano sul lavoro e con lo sciopero fermavano insieme la produzione.",
  ],
  [
    "s00.borghesia.liberismo",
    "Il liberismo sostiene il libero scambio. Per esempio, un liberista vuole ridurre i dazi sulle merci importate.",
  ],
  [
    "s00.borghesia.questione-sociale",
    "La questione sociale è l’insieme dei problemi degli operai, come salari bassi, turni lunghi e nessuna tutela per chi si ammala.",
  ],
  [
    "s00.borghesia.sindacati",
    "I sindacati rappresentano i lavoratori. Per esempio, trattano con il proprietario della fabbrica per ottenere turni più brevi.",
  ],
  [
    "s00.borghesia.proletariato",
    "Il proletariato è la classe di chi vive del proprio salario, come gli operai in fabbrica.",
  ],
  [
    "s00.borghesia.mutuo",
    "Nelle società di mutuo soccorso ogni operaio versava una piccola quota. Se si ammalava, la cassa comune lo aiutava.",
  ],
  [
    "s00.borghesia.sciopero",
    "Lo sciopero è una sospensione collettiva del lavoro. Se tutti si fermano insieme, il padrone deve fare i conti con la produzione bloccata.",
  ],
  [
    "s00.borghesia.positivismo",
    "Il positivismo è la fiducia nella scienza e nel progresso. Pensa a un medico convinto di poter migliorare la società grazie alla ricerca.",
  ],
]);

const sentences = (text: string) => text.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ü«])/u);

export const explanationFor = (lesson: Lesson) => {
  const { item, expected } = lesson;

  if (!item) {
    // The spoken prompt may differ from the written multiple-choice
    // question. Its feedback already explains the answer in context.
    return expected;
  }

  const example = examples.get(item.id);

  if (example !== undefined) {
    return example;
  }

  if (item.kind === "recall") {
    const phrase = ` ${normalizeText(expected)} `;

    const words = new Set(
      normalizeText(lesson.question)
        .split(" ")
        .filter((word) => word.length > 3)
    );

    const overlap = (line: string) =>
      normalizeText(line)
        .split(" ")
        .filter((word) => words.has(word)).length;

    const detail = sentences(lesson.source)
      .filter(
        (line) =>
          line.length <= 220 &&
          ` ${normalizeText(line)} `.includes(phrase) &&
          (!/^\d+$/u.test(expected) || overlap(line) > 0)
      )
      .toSorted((a, b) => overlap(b) - overlap(a))
      .at(0);

    return detail ?? `La risposta è ${expected}.`;
  }

  // Prefer complete sentences covering the required concepts, rather than
  // cutting off the course answer before the second half of a question.
  const parts = sentences(expected);
  const selected = new Set([0]);

  for (const point of item.rubric ?? []) {
    if (!point.core) {
      continue;
    }

    const keys = new Set(
      normalizeText(point.text)
        .split(" ")
        .filter((word) => word.length > 4)
    );

    let best = 0;
    let index = 0;

    for (const [i, line] of parts.entries()) {
      const score = [...new Set(normalizeText(line).split(" "))].filter(
        (word) => keys.has(word)
      ).length;

      if (score > best) {
        best = score;
        index = i;
      }
    }

    selected.add(index);
  }

  return parts.filter((_, index) => selected.has(index)).join(" ");
};

export const needsAnswer = (words: string) => {
  const text = normalizeText(words);

  return (
    /\b(?:non (?:lo |la |me lo |me la )?(?:so|saprei|ricordo)(?: rispondere)?|non (?:ho idea|ne ho idea|riesco a rispondere|mi ricordo)|non me l hai mai spiegat[oa]|(?:dimmi|dammi|spiegami) (?:tu )?la (?:risposta|soluzione)|dimmelo tu|mi arrendo|i (?:don t|do not) know|i (?:don t|can t) remember|tell me the answer|no idea)\b/u.test(
      text
    ) &&
    !/\b(?:non solo|non so se|non so perche|don t know if|don t know why|indizio|hint)\b/u.test(
      text
    )
  );
};
