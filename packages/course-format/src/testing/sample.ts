/**
 * Two tiny courses as raw data, one of each kind. They exist to test the
 * harness and are not study material.
 */

const text = (value: string) => ({ _tag: "Text", text: value });

const recall = (id: string, prompt: string, answer: string) => ({
  answer,
  check: { _tag: "Exact", accept: [answer] },
  id,
  kind: "recall",
  prompt,
});

const knowledgeTopic = (
  id: string,
  title: string,
  previous: string | undefined,
  facts: number
) => ({
  encompasses: [],
  id,
  items: Array.from({ length: facts }, (_unused, index) =>
    recall(
      `${id}.i${index + 1}`,
      `${title}: domanda ${index + 1}`,
      `risposta ${index + 1}`
    )
  ),
  kind: "knowledge",
  lesson: [text(`Lezione su ${title}.`)],
  prerequisites:
    previous === undefined ? [] : [{ key: false, topicId: previous }],
  title,
});

export const sampleKnowledgeCourse = {
  color: "brown",
  icon: "landmark",
  exams: [
    {
      date: "2027-05-17",
      id: "storia.preliminare",
      title: "Esame preliminare",
    },
  ],
  id: "storia-sample",
  title: "Storia",
  topics: [
    knowledgeTopic("st.giolitti", "L'età giolittiana", undefined, 3),
    knowledgeTopic("st.guerra", "La prima guerra mondiale", "st.giolitti", 3),
    knowledgeTopic("st.dopoguerra", "Il primo dopoguerra", "st.guerra", 2),
  ],
  version: 1,
};

const problem = (
  topicId: string,
  index: number,
  difficulty: number,
  extraSteps: readonly string[]
) => ({
  difficulty,
  id: `${topicId}.p${index}`,
  prompt: [text(`Problema ${index} di livello ${difficulty}`)],
  steps: [
    ...extraSteps.map((stepTopic, stepIndex) => ({
      check: { _tag: "Numeric", tolerance: 0, value: stepIndex },
      core: true,
      expected: String(stepIndex),
      id: `${topicId}.p${index}.s${stepIndex}`,
      prompt: `Passo su ${stepTopic}`,
      topicId: stepTopic,
    })),
    {
      check: { _tag: "Numeric", tolerance: 0, value: 42 },
      core: true,
      expected: "42",
      id: `${topicId}.p${index}.final`,
      prompt: "Risultato",
      topicId,
    },
  ],
});

/** Difficulties from basic to above exam level, so every rating has a fitting problem. */
const LEVELS = [1, 2, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8];

const skillTopic = (
  id: string,
  title: string,
  prerequisites: readonly { key: boolean; topicId: string }[],
  encompasses: readonly { topicId: string; weight: number }[],
  stepTopics: readonly string[]
) => ({
  encompasses,
  id,
  kind: "skill",
  lesson: [text(`Spiegazione: ${title}.`)],
  misconceptions: [],
  prerequisites,
  problems: LEVELS.map((difficulty, index) =>
    problem(id, index + 1, difficulty, stepTopics)
  ),
  title,
  workedExample: {
    prompt: [text("Esempio svolto")],
    steps: [[text("Primo passo")]],
  },
});

export const sampleSkillCourse = {
  color: "blue",
  icon: "sigma",
  exams: [
    { date: "2027-05-18", id: "mate.preliminare", title: "Esame preliminare" },
  ],
  id: "matematica-sample",
  title: "Matematica",
  topics: [
    skillTopic("ma.equazioni", "Equazioni di primo grado", [], [], []),
    skillTopic(
      "ma.polinomi",
      "Integrale di un polinomio",
      [{ key: true, topicId: "ma.equazioni" }],
      [],
      []
    ),
    skillTopic(
      "ma.definito",
      "Integrale definito",
      [{ key: true, topicId: "ma.polinomi" }],
      [{ topicId: "ma.polinomi", weight: 0.8 }],
      []
    ),
    skillTopic(
      "ma.area",
      "Area tra due curve",
      [
        { key: true, topicId: "ma.definito" },
        { key: false, topicId: "ma.equazioni" },
      ],
      [
        { topicId: "ma.definito", weight: 1 },
        { topicId: "ma.equazioni", weight: 0.5 },
      ],
      ["ma.equazioni", "ma.definito"]
    ),
  ],
  version: 1,
};
