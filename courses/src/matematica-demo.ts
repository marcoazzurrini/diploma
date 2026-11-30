/**
 * A short demonstration course of the skill kind. Its problems are generated
 * from small tables of numbers, so every answer is computed, never typed in.
 * It exists to exercise the harness; it is not the real Matematica course.
 */

const text = (value: string) => ({ _tag: "Text" as const, text: value });
const formula = (tex: string) => ({ _tag: "Formula" as const, tex });

const numeric = (value: number) => ({
  _tag: "Numeric" as const,
  tolerance: 0.001,
  value,
});

const EQUAZIONI = "md.equazioni";
const PRIMITIVE = "md.primitive";
const DEFINITO = "md.definito";
const AREA = "md.area";

const ORDINE = "md.area.ordine";

interface Step {
  /** A wrong value that gives the "order of the functions" misconception away. */
  readonly trap?: number;
  readonly prompt: string;
  /** The numeric answer. Ignored when the step asks for a formula. */
  readonly value: number;
  /** A formula to compare by value, for a step that asks for one. */
  readonly formula?: string;
  readonly topicId: string;
}

const problem = (
  id: string,
  difficulty: number,
  prompt: readonly (ReturnType<typeof text> | ReturnType<typeof formula>)[],
  steps: readonly Step[]
) => ({
  difficulty,
  id,
  prompt,
  steps: steps.map((step, index) => ({
    check:
      step.formula === undefined
        ? numeric(step.value)
        : { _tag: "Formula" as const, expected: step.formula },
    core: true,
    expected: step.formula ?? String(step.value),
    traps:
      step.trap === undefined
        ? []
        : [{ check: numeric(step.trap), misconceptionId: ORDINE }],
    id: `${id}.s${index + 1}`,
    prompt: step.prompt,
    topicId: step.topicId,
  })),
});

const signed = (value: number) => (value < 0 ? `- ${-value}` : `+ ${value}`);

/** Linear equations, from one move to brackets on both sides. */
const equations = [
  { difficulty: 1, tex: (x: number) => `x + 4 = ${x + 4}`, x: 3 },
  { difficulty: 1.5, tex: (x: number) => `x - 7 = ${x - 7}`, x: 12 },
  { difficulty: 2, tex: (x: number) => `5x = ${5 * x}`, x: 6 },
  { difficulty: 2.5, tex: (x: number) => `3x + 5 = ${3 * x + 5}`, x: 4 },
  { difficulty: 3, tex: (x: number) => `4x - 9 = ${4 * x - 9}`, x: 7 },
  { difficulty: 3.5, tex: (x: number) => `-2x + 3 = ${-2 * x + 3}`, x: 5 },
  {
    difficulty: 4,
    tex: (x: number) => `7x + 2 = 3x ${signed(4 * x + 2)}`,
    x: 3,
  },
  {
    difficulty: 4.5,
    tex: (x: number) => `5x - 8 = 2x ${signed(3 * x - 8)}`,
    x: -4,
  },
  { difficulty: 5, tex: (x: number) => `3(x + 2) = ${3 * (x + 2)}`, x: 5 },
  {
    difficulty: 5.5,
    tex: (x: number) => `4(x - 3) = 2x ${signed(2 * x - 12)}`,
    x: 9,
  },
  {
    difficulty: 6,
    tex: (x: number) => `\\frac{x}{3} + 2 = ${x / 3 + 2}`,
    x: 12,
  },
  {
    difficulty: 6.5,
    tex: (x: number) => `\\frac{2x}{5} - 1 = ${(2 * x) / 5 - 1}`,
    x: 10,
  },
  {
    difficulty: 7,
    tex: (x: number) => `2(3x - 1) = 4(x + 3) ${signed(2 * x - 14)}`,
    x: 6,
  },
  {
    difficulty: 7.5,
    tex: (x: number) =>
      `\\frac{x + 1}{2} = \\frac{x}{3} ${signed(x / 6 + 0.5)}`,
    x: 9,
  },
  {
    difficulty: 8,
    tex: (x: number) => `5(x - 2) - 3(x + 1) = ${2 * x - 13}`,
    x: -3,
  },
].map((entry, index) =>
  problem(
    `${EQUAZIONI}.p${index + 1}`,
    entry.difficulty,
    [text("Risolvi l’equazione."), formula(entry.tex(entry.x))],
    [{ prompt: "x =", topicId: EQUAZIONI, value: entry.x }]
  )
);

/** A polynomial as a learner would type it, for example `2x^3 - 4x`. */
const polynomialText = (
  parts: readonly { readonly coefficient: number; readonly power: number }[]
): string => {
  let written = "";

  for (const { coefficient, power } of parts) {
    if (coefficient !== 0) {
      const size = Math.abs(coefficient);
      const variable = power === 1 ? "x" : `x^${power}`;
      const body = size === 1 ? variable : `${size}${variable}`;
      const sign = coefficient < 0 ? "-" : "+";

      written +=
        written === ""
          ? `${coefficient < 0 ? "-" : ""}${body}`
          : ` ${sign} ${body}`;
    }
  }

  return written;
};

/** A term a·xⁿ and the value of its antiderivative at k. */
const term = (a: number, n: number) => ({
  primitive: { coefficient: a / (n + 1), power: n + 1 },
  primitiveAt: (k: number) => (a * k ** (n + 1)) / (n + 1),
  tex: n === 1 ? `${a}x` : `${a}x^{${n}}`,
});

const polynomials = [
  { constant: 0, difficulty: 1, k: 2, terms: [term(2, 1)] },
  { constant: 0, difficulty: 2, k: 3, terms: [term(3, 2)] },
  { constant: 4, difficulty: 2.5, k: 2, terms: [term(6, 1)] },
  { constant: 0, difficulty: 3, k: 2, terms: [term(4, 3)] },
  { constant: 1, difficulty: 3.5, k: 3, terms: [term(3, 2)] },
  { constant: 0, difficulty: 4, k: 2, terms: [term(3, 2), term(4, 1)] },
  { constant: -5, difficulty: 4.5, k: 4, terms: [term(6, 2)] },
  { constant: 2, difficulty: 5, k: 2, terms: [term(8, 3), term(6, 1)] },
  { constant: 0, difficulty: 5.5, k: 3, terms: [term(5, 4)] },
  { constant: -3, difficulty: 6, k: 2, terms: [term(6, 2), term(-4, 1)] },
  { constant: 7, difficulty: 6.5, k: 3, terms: [term(4, 3), term(-6, 2)] },
  { constant: 1, difficulty: 7, k: 2, terms: [term(10, 4), term(-9, 2)] },
  {
    constant: -2,
    difficulty: 7.5,
    k: 4,
    terms: [term(8, 3), term(3, 2), term(-2, 1)],
  },
  {
    constant: 5,
    difficulty: 8,
    k: 2,
    terms: [term(12, 5), term(-10, 4), term(6, 2)],
  },
];

const texOf = (entry: (typeof polynomials)[number]) => {
  const parts = entry.terms.map((part, index) => {
    if (index === 0) {
      return part.tex;
    }

    return part.tex.startsWith("-")
      ? `- ${part.tex.slice(1)}`
      : `+ ${part.tex}`;
  });

  const constant = entry.constant === 0 ? "" : ` ${signed(entry.constant)}`;

  return `${parts.join(" ")}${constant}`;
};

const primitiveAt = (entry: (typeof polynomials)[number], k: number) =>
  entry.terms.reduce(
    (sum, part) => sum + part.primitiveAt(k),
    entry.constant * k
  );

const primitives = polynomials.map((entry, index) =>
  problem(
    `${PRIMITIVE}.p${index + 1}`,
    entry.difficulty,
    [
      text("F è la primitiva di f con F(0) = 0."),
      formula(`f(x) = ${texOf(entry)}`),
      text(`Calcola F(${entry.k}).`),
    ],
    [
      {
        prompt: "F(x) =",
        topicId: PRIMITIVE,
        value: 0,
        formula: polynomialText([
          ...entry.terms.map((part) => part.primitive),
          { coefficient: entry.constant, power: 1 },
        ]),
      },
      {
        prompt: `F(${entry.k}) =`,
        topicId: PRIMITIVE,
        value: primitiveAt(entry, entry.k),
      },
    ]
  )
);

const definite = polynomials.map((entry, index) => {
  const from = index % 2 === 0 ? 0 : 1;
  const to = entry.k + (index % 3 === 0 ? 1 : 0);

  return problem(
    `${DEFINITO}.p${index + 1}`,
    entry.difficulty,
    [
      text("Calcola l’integrale."),
      formula(`\\int_{${from}}^{${to}} \\left(${texOf(entry)}\\right)\\,dx`),
    ],
    [
      {
        prompt: "Valore dell’integrale",
        topicId: DEFINITO,
        value: primitiveAt(entry, to) - primitiveAt(entry, from),
      },
    ]
  );
});

/** f(x) = a·x² + c and g(x) = a·m·x + c meet at 0 and m; the area is a·m³ ÷ 6. */
const regions = [
  { a: 6, c: 0, difficulty: 3, m: 1 },
  { a: 3, c: 0, difficulty: 3.5, m: 2 },
  { a: 6, c: 0, difficulty: 4, m: 2 },
  { a: 6, c: 1, difficulty: 4.5, m: 2 },
  { a: 3, c: 2, difficulty: 5, m: 4 },
  { a: 6, c: -1, difficulty: 5.5, m: 3 },
  { a: 12, c: 3, difficulty: 6, m: 2 },
  { a: 3, c: -4, difficulty: 6.5, m: 6 },
  { a: 6, c: 5, difficulty: 7, m: 4 },
  { a: 12, c: -2, difficulty: 7.5, m: 3 },
  { a: 6, c: 7, difficulty: 8, m: 5 },
  { a: 18, c: -3, difficulty: 8.5, m: 4 },
];

const areas = regions.map(({ a, c, difficulty, m }, index) => {
  const constant = c === 0 ? "" : ` ${signed(c)}`;

  return problem(
    `${AREA}.p${index + 1}`,
    difficulty,
    [
      text("Calcola l’area della regione compresa tra le due curve."),
      formula(`f(x) = ${a}x^{2}${constant}`),
      formula(`g(x) = ${a * m}x${constant}`),
    ],
    [
      {
        prompt: "Le curve si incontrano in x = 0 e in x =",
        topicId: EQUAZIONI,
        value: m,
      },
      {
        prompt: `Valore dell’integrale di g(x) − f(x) tra 0 e ${m}`,
        topicId: DEFINITO,
        trap: -(a * m ** 3) / 6,
        value: (a * m ** 3) / 6,
      },
      {
        prompt: "Area",
        topicId: AREA,
        trap: -(a * m ** 3) / 6,
        value: (a * m ** 3) / 6,
      },
    ]
  );
});

export const matematicaDemo = {
  color: "blue",
  exams: [
    {
      date: "2027-05-18",
      id: "matematica-demo.preliminare",
      title: "Preliminare",
    },
  ],
  icon: "sigma",
  id: "matematica-demo",
  title: "Matematica",
  topics: [
    {
      encompasses: [],
      id: EQUAZIONI,
      kind: "skill",
      lesson: [
        text(
          "Risolvere un’equazione significa trovare il valore di x che la rende vera."
        ),
        text("Fai la stessa operazione sui due lati finché x resta sola."),
      ],
      misconceptions: [],
      prerequisites: [],
      problems: equations,
      title: "Equazioni di primo grado",
      unit: "Algebra",
      workedExample: {
        prompt: [formula("3x + 5 = 17")],
        steps: [
          [text("Togli 5 dai due lati."), formula("3x = 12")],
          [text("Dividi i due lati per 3."), formula("x = 4")],
        ],
      },
    },
    {
      encompasses: [],
      id: PRIMITIVE,
      kind: "skill",
      lesson: [
        text("Una primitiva di f è una funzione F la cui derivata è f."),
        formula("\\int x^{n}\\,dx = \\frac{x^{n+1}}{n+1} + c"),
        text("Per una somma, integra un termine alla volta."),
      ],
      misconceptions: [],
      prerequisites: [],
      problems: primitives,
      title: "Primitiva di un polinomio",
      unit: "Integrali",
      workedExample: {
        prompt: [
          formula("f(x) = 6x^{2} + 4"),
          text("Trova F con F(0) = 0 e calcola F(2)."),
        ],
        steps: [
          [text("Integra ogni termine."), formula("F(x) = 2x^{3} + 4x + c")],
          [text("F(0) = 0 dà c = 0."), formula("F(x) = 2x^{3} + 4x")],
          [text("Sostituisci x = 2."), formula("F(2) = 16 + 8 = 24")],
        ],
      },
    },
    {
      encompasses: [{ topicId: PRIMITIVE, weight: 0.8 }],
      id: DEFINITO,
      kind: "skill",
      lesson: [
        text(
          "L’integrale definito tra a e b è la differenza della primitiva nei due estremi."
        ),
        formula("\\int_{a}^{b} f(x)\\,dx = F(b) - F(a)"),
      ],
      misconceptions: [],
      prerequisites: [{ key: true, topicId: PRIMITIVE }],
      problems: definite,
      title: "Integrale definito",
      unit: "Integrali",
      workedExample: {
        prompt: [formula("\\int_{1}^{3} 2x\\,dx")],
        steps: [
          [text("Trova una primitiva."), formula("F(x) = x^{2}")],
          [
            text("Calcola F nei due estremi."),
            formula("F(3) = 9 \\qquad F(1) = 1"),
          ],
          [text("Sottrai."), formula("9 - 1 = 8")],
        ],
      },
    },
    {
      encompasses: [
        { topicId: DEFINITO, weight: 1 },
        { topicId: EQUAZIONI, weight: 0.5 },
      ],
      id: AREA,
      kind: "skill",
      lesson: [
        text(
          "L’area tra due curve è l’integrale della curva sopra meno la curva sotto."
        ),
        formula("A = \\int_{a}^{b} \\left(g(x) - f(x)\\right)dx"),
        text("Gli estremi a e b sono i punti in cui le curve si incontrano."),
      ],
      misconceptions: [
        {
          description:
            "Ordine delle funzioni: integri la curva sotto meno quella sopra",
          diagnostic: {
            answer: "g",
            check: { _tag: "Exact", accept: ["g", "g(x)"] },
            prompt:
              "Tra 0 e 2, quale curva sta sopra: f(x) = x² oppure g(x) = 2x? Scrivi f o g.",
          },
          id: ORDINE,
          note: "Si integra sempre la curva sopra meno quella sotto. Un’area non è mai negativa.",
          remedyTopicId: DEFINITO,
        },
      ],
      prerequisites: [
        { key: true, topicId: DEFINITO },
        { key: false, topicId: EQUAZIONI },
      ],
      problems: areas,
      title: "Area tra due curve",
      unit: "Integrali",
      workedExample: {
        prompt: [formula("f(x) = x^{2} \\qquad g(x) = 2x")],
        steps: [
          [
            text("Trova dove si incontrano."),
            formula("x^{2} = 2x \\quad\\Rightarrow\\quad x = 0,\\ x = 2"),
          ],
          [
            text("Tra 0 e 2 sta sopra g. Integra g − f."),
            formula("\\int_{0}^{2} (2x - x^{2})\\,dx"),
          ],
          [
            text("Calcola."),
            formula(
              "\\left[x^{2} - \\frac{x^{3}}{3}\\right]_{0}^{2} = \\frac{4}{3}"
            ),
          ],
        ],
      },
    },
  ],
  version: 1,
};
