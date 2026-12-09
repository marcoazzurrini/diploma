import { ask, formula, ramp, skill, text } from "./build.ts";
import type { Block, StepSpec } from "./build.ts";

/**
 * Unit 11: second degree. Equations, the parabola, the sign of a trinomial
 * and every kind of inequality that rests on it. Each equation is built from
 * chosen solutions, and each answer is computed from the coefficients.
 */

const UNIT = "Secondo grado";

const PURE = "mat.s.pure";
const SPURIE = "mat.s.spurie";
const FORMULA = "mat.s.formula";
const DISCRIMINANTE = "mat.s.discriminante";
const SOMMA_PRODOTTO = "mat.s.somma-prodotto";
const SCOMPOSIZIONE = "mat.s.scomposizione";
const PROBLEMI = "mat.s.problemi";
const PARABOLA = "mat.s.parabola";
const VERTICE = "mat.s.vertice";
const INTERSEZIONI = "mat.s.parabola-intersezioni";
const PARABOLA_RETTA = "mat.s.parabola-retta";
const SEGNO = "mat.s.segno-trinomio";
const DISEQUAZIONI = "mat.s.disequazioni";
const CASI = "mat.s.disequazioni-casi";
const PRODOTTO = "mat.s.disequazioni-prodotto";
const FRATTE = "mat.s.disequazioni-fratte";
const SISTEMI = "mat.s.sistemi-disequazioni";
const GRADO_SUPERIORE = "mat.s.grado-superiore";
const IRRAZIONALI = "mat.s.irrazionali";
const VALORE_ASSOLUTO = "mat.s.valore-assoluto";

const SOLO_POSITIVA = "mat.s.pure.solo-positiva";
const DIVIDE_PER_X = "mat.s.spurie.divide-per-x";
const SEGNO_B = "mat.s.formula.segno-b";
const SEGNO_DELTA = "mat.s.discriminante.segno";
const SEGNO_SOMMA = "mat.s.somma-prodotto.segno";
const MENO_QUADRATO = "mat.s.parabola.meno-quadrato";
const SEGNO_VERTICE = "mat.s.vertice.segno";
const DELTA_NEGATIVO = "mat.s.disequazioni-casi.delta-negativo";
const FATTORE_NEGATIVO = "mat.s.disequazioni-prodotto.fattore-negativo";
const MOLTIPLICA = "mat.s.disequazioni-fratte.moltiplica";
const FERMO_A_T = "mat.s.grado-superiore.fermo-a-t";
const SENZA_VERIFICA = "mat.s.irrazionali.senza-verifica";
const SCARTA_NEGATIVE = "mat.s.irrazionali.scarta-negative";

/** The coefficients of a polynomial, from the highest power down. */
type Poly = readonly number[];

/** The coefficients a, b, c of ax² + bx + c. */
type Trinomial = readonly [number, number, number];

type Pair = readonly [number, number];

interface Exercise {
  readonly prompt: readonly Block[];
  readonly steps: readonly StepSpec[];
}

/** Problems already listed from easy to hard. */
const graded = (exercises: readonly Exercise[]) =>
  ramp(exercises, (entry) => entry);

/**
 * Removes the rounding noise a square root leaves, and the sign of −0. A
 * value next to a multiple of 1/6 becomes exactly that multiple.
 */
const clean = (value: number): number => {
  const sixths = Math.round(value * 6) / 6;

  return Math.abs(sixths - value) < 1e-9
    ? sixths + 0
    : Math.round(value * 1e9) / 1e9 + 0;
};

const ascending = (values: readonly number[]): readonly number[] =>
  [...new Set(values.map(clean))].toSorted((first, second) => first - second);

/** A whole number as it is printed in a sentence, with a real minus sign. */
const signed = (value: number): string => String(value).replace("-", "−");

const trapped = (misconceptionId: string, value: number | undefined) =>
  value === undefined ? {} : { trap: { misconceptionId, value } };

const termTex = (
  coefficient: number,
  degree: number,
  variable: string
): string => {
  const size = Math.abs(coefficient);

  if (degree === 0) {
    return String(size);
  }

  const power = degree === 1 ? variable : `${variable}^{${degree}}`;

  return size === 1 ? power : `${size}${power}`;
};

/** A polynomial with whole coefficients as it is written by hand. */
const polyTex = (poly: Poly, variable = "x"): string => {
  let result = "";

  for (const [index, coefficient] of poly.entries()) {
    if (coefficient !== 0) {
      const body = termTex(coefficient, poly.length - 1 - index, variable);
      const joined = coefficient < 0 ? ` - ${body}` : ` + ${body}`;
      const opening = coefficient < 0 ? `-${body}` : body;

      result = result === "" ? opening : result + joined;
    }
  }

  return result === "" ? "0" : result;
};

/**
 * A two-term polynomial such as −x + 3 is written 3 − x, as textbooks do.
 * Every other polynomial is written in the usual order.
 */
const tidyTex = (poly: Poly): string => {
  const lead = poly[0] ?? 0;
  const last = poly.at(-1) ?? 0;
  const middle = poly.slice(1, -1);

  if (
    poly.length > 1 &&
    lead < 0 &&
    last > 0 &&
    middle.every((coefficient) => coefficient === 0)
  ) {
    return `${last} - ${termTex(lead, poly.length - 1, "x")}`;
  }

  return polyTex(poly);
};

const valueAt = (poly: Poly, x: number): number => {
  let result = 0;

  for (const coefficient of poly) {
    result = result * x + coefficient;
  }

  return result;
};

const scale = (poly: Poly, factor: number): Poly =>
  poly.map((coefficient) => coefficient * factor);

/** Sum of two polynomials of any lengths. */
const addPolys = (first: Poly, second: Poly): Poly => {
  const length = Math.max(first.length, second.length);

  const pad = (poly: Poly) => [
    ...Array.from({ length: length - poly.length }, () => 0),
    ...poly,
  ];

  const padded = pad(second);

  return pad(first).map(
    (coefficient, index) => coefficient + (padded[index] ?? 0)
  );
};

const subtractPolys = (first: Poly, second: Poly): Poly =>
  addPolys(first, scale(second, -1));

const multiplyPolys = (first: Poly, second: Poly): Poly => {
  const result = Array.from(
    { length: first.length + second.length - 1 },
    () => 0
  );

  for (const [row, left] of first.entries()) {
    for (const [column, right] of second.entries()) {
      result[row + column] = (result[row + column] ?? 0) + left * right;
    }
  }

  return result;
};

const expand = (factors: readonly Poly[]): Poly => {
  let result: Poly = [1];

  for (const factor of factors) {
    result = multiplyPolys(result, factor);
  }

  return result;
};

const trinomialOf = (poly: Poly): Trinomial => {
  const [a = 0, b = 0, c = 0] = poly;

  return [a, b, c];
};

/** k(x − m)(x − n): a trinomial with the whole solutions m and n. */
const whole = (k: number, m: number, n: number): Trinomial => [
  k,
  -k * (m + n),
  k * m * n,
];

/** k(q₁x − p₁)(q₂x − p₂): a trinomial with the solutions p₁/q₁ and p₂/q₂. */
const rational = (k: number, first: Pair, second: Pair): Trinomial => [
  k * first[1] * second[1],
  -k * (first[0] * second[1] + second[0] * first[1]),
  k * first[0] * second[0],
];

const discriminant = ([a, b, c]: Trinomial): number => b * b - 4 * a * c;

/** The real solutions of ax² + bx + c = 0, from the smallest. */
const solve = (trinomial: Trinomial): readonly number[] => {
  const [a, b] = trinomial;
  const delta = discriminant(trinomial);

  if (delta < 0) {
    return [];
  }

  const root = Math.sqrt(delta);

  return ascending([(-b - root) / (2 * a), (-b + root) / (2 * a)]);
};

/** The real solutions of axⁿ + c = 0, the only shape of degree above 2 used here. */
const powerRoots = (poly: Poly): readonly number[] => {
  const degree = poly.length - 1;
  const target = -(poly.at(-1) ?? 0) / (poly[0] ?? 1);
  const size = Math.abs(target) ** (1 / degree);

  if (degree % 2 === 1) {
    return [clean(Math.sign(target) * size)];
  }

  return target < 0 ? [] : ascending([-size, size]);
};

/** The real zeros of a factor: first degree, second degree or axⁿ + c. */
const realRoots = (poly: Poly): readonly number[] => {
  if (poly.length > 1 && poly[0] === 0) {
    return realRoots(poly.slice(1));
  }

  if (poly.length < 2) {
    return [];
  }

  if (poly.length === 2) {
    return [clean(-(poly[1] ?? 0) / (poly[0] ?? 1))];
  }

  return poly.length === 3 ? solve(trinomialOf(poly)) : powerRoots(poly);
};

const rootsOf = (factors: readonly Poly[]): readonly number[] =>
  ascending(factors.flatMap(realRoots));

type Relation = "lt" | "le" | "gt" | "ge";

const RELATION_TEX = { ge: "\\ge", gt: ">", le: "\\le", lt: "<" } as const;

const holds = (value: number, relation: Relation, bound = 0): boolean => {
  if (relation === "lt") {
    return value < bound;
  }

  if (relation === "le") {
    return value <= bound;
  }

  return relation === "gt" ? value > bound : value >= bound;
};

const integers = (from: number, to: number): readonly number[] =>
  Array.from({ length: to - from + 1 }, (_unused, index) => from + index);

/** Wide enough to hold every whole solution of a bounded solution set here. */
const EVERY_INTEGER = integers(-60, 60);

/** The whole numbers the learner counts in a sign scheme. */
const WINDOW = integers(-6, 6);

const countOf = (
  values: readonly number[],
  test: (x: number) => boolean
): number => values.filter(test).length;

const smallestPositive = (test: (x: number) => boolean): number =>
  integers(1, 60).find(test) ?? 0;

const BOUNDARY_LABELS: readonly (readonly string[])[] = [
  [],
  ["Punto di confine"],
  ["Punto di confine più piccolo", "Punto di confine più grande"],
  [
    "Punto di confine più piccolo",
    "Punto di confine in mezzo",
    "Punto di confine più grande",
  ],
];

const boundarySteps = (points: readonly number[]): readonly StepSpec[] =>
  points.map((point, index) =>
    ask(BOUNDARY_LABELS[points.length]?.[index] ?? "Punto di confine", point)
  );

/** An equation or inequality whose right side still has to be moved left. */
const sidesTex = (standard: Poly, right: Poly, sign: string): string =>
  `${polyTex(addPolys(standard, right))} ${sign} ${polyTex(right)}`;

/* ------------------------------------------------------------------ pure */

/** ax² + c on each side, as `[a, c]`; `surd` asks the solutions as ± m√surd. */
interface PureEntry {
  readonly left: Pair;
  readonly right: Pair;
  readonly surd?: number;
}

const pureEntries: readonly PureEntry[] = [
  { left: [1, 0], right: [0, 9] },
  { left: [1, -25], right: [0, 0] },
  { left: [2, 0], right: [0, 32] },
  { left: [3, -75], right: [0, 0] },
  { left: [1, 16], right: [0, 0] },
  { left: [4, 0], right: [0, 9] },
  { left: [9, -4], right: [0, 0] },
  { left: [5, 0], right: [0, 0] },
  { left: [25, -36], right: [0, 0] },
  { left: [5, -7], right: [2, 20] },
  { left: [2, -36], right: [0, 0], surd: 2 },
  { left: [2, 9], right: [5, -39] },
  { left: [3, 10], right: [5, 28] },
  { left: [3, 0], right: [0, 60], surd: 5 },
];

const pureSideTex = ([square, constant]: Pair): string =>
  polyTex([square, 0, constant]);

const pureSteps = (roots: readonly number[]): readonly StepSpec[] => {
  const count = ask("Quante soluzioni reali ha?", roots.length);
  const low = roots[0] ?? 0;
  const high = roots.at(-1) ?? 0;

  if (roots.length === 2) {
    return [
      count,
      ask("Soluzione più piccola", low, trapped(SOLO_POSITIVA, high)),
      ask("Soluzione più grande", high),
    ];
  }

  return roots.length === 1 ? [count, ask("x =", low)] : [count];
};

const pureExercise = (entry: PureEntry): Exercise => {
  const a = entry.left[0] - entry.right[0];
  const c = entry.left[1] - entry.right[1];

  const equation = formula(
    `${pureSideTex(entry.left)} = ${pureSideTex(entry.right)}`
  );

  if (entry.surd !== undefined) {
    return {
      prompt: [
        text(
          "Risolvi l’equazione. Le soluzioni non sono razionali: scrivile nella forma indicata."
        ),
        equation,
        formula(`x = \\pm\\, m\\sqrt{${entry.surd}}`),
      ],
      steps: [ask("m =", Math.sqrt(-c / a / entry.surd))],
    };
  }

  return {
    prompt: [text("Risolvi l’equazione."), equation],
    steps: pureSteps(solve([a, 0, c])),
  };
};

const pure = skill({
  after: ["mat.k.portare-fuori"],
  example: {
    prompt: [formula("4x^{2} - 25 = 0")],
    steps: [
      [text("Porta il termine noto a destra."), formula("4x^{2} = 25")],
      [text("Dividi per 4."), formula("x^{2} = \\frac{25}{4}")],
      [
        text(
          "Cerca i numeri che al quadrato danno 25/4. Sono due, uno positivo e uno negativo."
        ),
        formula("x = \\pm\\frac{5}{2}"),
      ],
    ],
  },
  id: PURE,
  lesson: [
    text(
      "Un’equazione di secondo grado contiene l’incognita al quadrato. La sua forma normale ha tre termini e 0 a destra. Il numero a non può essere 0."
    ),
    formula("ax^{2} + bx + c = 0 \\qquad a \\neq 0"),
    text(
      "Se manca il termine con x, cioè b = 0, l’equazione si chiama pura. Si risolve isolando x²."
    ),
    formula("2x^{2} - 18 = 0 \\quad\\rightarrow\\quad x^{2} = 9"),
    text(
      "Ora cerca i numeri che al quadrato danno 9. Sono due: 3 e −3, perché anche (−3)² = 9."
    ),
    formula("x = \\pm 3"),
    text(
      "In generale x² = k ha due soluzioni opposte se k > 0. Ha la sola soluzione 0 se k = 0. Non ha soluzioni reali se k < 0, perché un quadrato non è mai negativo."
    ),
    text(
      "L’errore tipico è scrivere solo la soluzione positiva. Se k non è un quadrato perfetto lascia la radice: x² = 12 dà x = ±2√3."
    ),
  ],
  misconceptions: [
    {
      answer: -6,
      description:
        "Di x² = k scrivi solo la soluzione positiva e dimentichi quella negativa",
      id: SOLO_POSITIVA,
      note: "Anche un numero negativo, elevato al quadrato, dà un risultato positivo. x² = 36 ha due soluzioni: 6 e −6.",
      question: "Qual è la soluzione più piccola di x² = 36?",
    },
  ],
  needs: ["mat.p.radice-quadrata", "mat.e.due-passi"],
  problems: graded(pureEntries.map(pureExercise)),
  title: "Equazioni pure",
  unit: UNIT,
});

/* ---------------------------------------------------------------- spurie */

/** ax² + bx on each side, as `[a, b]`. */
const spurieEntries: readonly (readonly [Pair, Pair])[] = [
  [
    [1, -5],
    [0, 0],
  ],
  [
    [1, 3],
    [0, 0],
  ],
  [
    [2, -8],
    [0, 0],
  ],
  [
    [3, 12],
    [0, 0],
  ],
  [
    [1, 0],
    [0, 7],
  ],
  [
    [2, -3],
    [0, 0],
  ],
  [
    [4, 10],
    [0, 0],
  ],
  [
    [3, 0],
    [0, -2],
  ],
  [
    [6, -5],
    [0, 0],
  ],
  [
    [3, -4],
    [1, 6],
  ],
  [
    [5, 2],
    [2, -7],
  ],
  [
    [1, 1],
    [4, -5],
  ],
  [
    [2, 3],
    [6, -7],
  ],
];

const spurieSideTex = ([square, linear]: Pair): string =>
  polyTex([square, linear, 0]);

const spurie = skill({
  after: [PURE],
  example: {
    prompt: [formula("2x^{2} + 7x = 0")],
    steps: [
      [text("Raccogli x."), formula("x(2x + 7) = 0")],
      [
        text("Un prodotto è 0 quando un fattore è 0. Primo fattore."),
        formula("x = 0"),
      ],
      [
        text("Secondo fattore."),
        formula("2x + 7 = 0 \\quad\\rightarrow\\quad x = -\\frac{7}{2}"),
      ],
    ],
  },
  id: SPURIE,
  lesson: [
    text(
      "Se manca il termine noto, cioè c = 0, l’equazione di secondo grado si chiama spuria."
    ),
    formula("ax^{2} + bx = 0"),
    text(
      "Si risolve raccogliendo x. Poi si usa la legge di annullamento del prodotto: un prodotto è 0 quando almeno un fattore è 0."
    ),
    formula("x^{2} - 6x = 0 \\quad\\rightarrow\\quad x(x - 6) = 0"),
    formula("x = 0 \\qquad \\text{oppure} \\qquad x - 6 = 0,\\ x = 6"),
    text(
      "Un’equazione spuria ha sempre due soluzioni, e una delle due è sempre 0."
    ),
    text(
      "L’errore tipico è dividere tutto per x. Così x² − 6x = 0 diventa x − 6 = 0 e la soluzione 0 sparisce. Non si divide mai per l’incognita."
    ),
    text("Se ci sono termini a destra, prima porta tutto a sinistra."),
  ],
  misconceptions: [
    {
      answer: 0,
      description: "Dividi l’equazione per x e perdi la soluzione x = 0",
      id: DIVIDE_PER_X,
      note: "Dividere per x cancella la soluzione 0. Raccogli invece x: x² − 4x = x(x − 4), quindi x = 0 oppure x = 4.",
      question: "Qual è la soluzione più piccola di x² − 4x = 0?",
    },
  ],
  needs: ["mat.f.raccoglimento", "mat.f.annullamento"],
  problems: ramp(spurieEntries, ([left, right]) => {
    const roots = solve([left[0] - right[0], left[1] - right[1], 0]);
    const low = roots[0] ?? 0;
    const high = roots.at(-1) ?? 0;

    return {
      prompt: [
        text("Risolvi l’equazione."),
        formula(`${spurieSideTex(left)} = ${spurieSideTex(right)}`),
      ],
      steps: [
        ask(
          "Soluzione più piccola",
          low,
          trapped(DIVIDE_PER_X, low === 0 ? high : undefined)
        ),
        ask(
          "Soluzione più grande",
          high,
          trapped(DIVIDE_PER_X, high === 0 ? low : undefined)
        ),
      ],
    };
  }),
  title: "Equazioni spurie",
  unit: UNIT,
});

/* --------------------------------------------------------------- formula */

/**
 * `right` is what the learner first has to move to the left side. `surd`
 * marks an equation with irrational solutions, asked as (p ± √d)/q.
 */
interface FormulaEntry {
  readonly trinomial: Trinomial;
  readonly right?: Trinomial;
  readonly surd?: true;
}

const formulaEntries: readonly FormulaEntry[] = [
  { trinomial: whole(1, 1, 5) },
  { trinomial: whole(1, -2, 3) },
  { trinomial: whole(1, -5, -1) },
  { trinomial: whole(1, -4, 6) },
  { trinomial: rational(1, [1, 2], [3, 1]) },
  { trinomial: rational(1, [-1, 2], [2, 1]) },
  { trinomial: rational(1, [1, 3], [2, 1]) },
  { trinomial: whole(-1, -3, 4) },
  { trinomial: rational(1, [-3, 2], [1, 2]) },
  { surd: true, trinomial: [1, -3, 1] },
  { right: [0, 13, 10], trinomial: rational(1, [-2, 3], [5, 1]) },
  { right: [0, -5, 0], trinomial: rational(1, [3, 4], [-2, 1]) },
  { trinomial: rational(1, [2, 3], [3, 2]) },
  { surd: true, trinomial: [2, -3, -1] },
];

const formulaExercise = (entry: FormulaEntry): Exercise => {
  const [a, b] = entry.trinomial;
  const equation = formula(sidesTex(entry.trinomial, entry.right ?? [0], "="));

  if (entry.surd === true) {
    return {
      prompt: [
        text(
          "Risolvi l’equazione. Le soluzioni non sono razionali: scrivile nella forma indicata, con q positivo."
        ),
        equation,
        formula("x = \\frac{p \\pm \\sqrt{d}}{q}"),
      ],
      steps: [
        ask("p =", -b, trapped(SEGNO_B, b)),
        ask("d =", discriminant(entry.trinomial)),
        ask("q =", 2 * a),
      ],
    };
  }

  const roots = solve(entry.trinomial);
  const low = roots[0] ?? 0;
  const high = roots.at(-1) ?? 0;

  return {
    prompt: [text("Risolvi l’equazione con la formula."), equation],
    steps: [
      ask("Δ =", discriminant(entry.trinomial)),
      ask("Soluzione più piccola", low, trapped(SEGNO_B, -high)),
      ask("Soluzione più grande", high, trapped(SEGNO_B, -low)),
    ],
  };
};

const formulaRisolutiva = skill({
  after: [SPURIE],
  example: {
    prompt: [formula("2x^{2} + x - 6 = 0")],
    steps: [
      [
        text("Leggi i coefficienti: a = 2, b = 1, c = −6. Calcola Δ."),
        formula("\\Delta = 1^{2} - 4 \\cdot 2 \\cdot (-6) = 1 + 48 = 49"),
      ],
      [
        text("Δ è positivo: due soluzioni. La radice di 49 è 7."),
        formula("x = \\frac{-1 \\pm 7}{4}"),
      ],
      [
        text("Calcola una volta con il più e una volta con il meno."),
        formula(
          "x_{1} = \\frac{-1 - 7}{4} = -2 \\qquad x_{2} = \\frac{-1 + 7}{4} = \\frac{3}{2}"
        ),
      ],
    ],
  },
  id: FORMULA,
  lesson: [
    text(
      "Un’equazione completa ha tutti e tre i termini: ax² + bx + c = 0. Per risolverla c’è una formula che funziona sempre."
    ),
    text(
      "Prima calcola il discriminante. Si indica con la lettera greca Δ, che si legge «delta»."
    ),
    formula("\\Delta = b^{2} - 4ac"),
    text("Se Δ è positivo, le soluzioni sono due."),
    formula("x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}"),
    text("Esempio: x² − 5x + 6 = 0. Qui a = 1, b = −5, c = 6."),
    formula(
      "\\Delta = (-5)^{2} - 4 \\cdot 1 \\cdot 6 = 1 \\qquad x = \\frac{5 \\pm 1}{2} \\qquad x_{1} = 2,\\ x_{2} = 3"
    ),
    text(
      "Attenzione ai segni. Nella formula c’è −b: se b = −5, allora −b = +5. E b² è sempre positivo: (−5)² = 25."
    ),
    text(
      "Prima di usare la formula porta l’equazione in forma normale, con 0 a destra. Se Δ non è un quadrato perfetto, lascia la radice nella soluzione."
    ),
  ],
  misconceptions: [
    {
      answer: 4,
      description:
        "Nella formula usi b al posto di −b, e le soluzioni escono con il segno sbagliato",
      id: SEGNO_B,
      note: "La formula comincia con −b. In x² − 3x − 4 = 0 è b = −3, quindi −b = 3: x = (3 ± 5)/2, cioè 4 e −1.",
      question: "Qual è la soluzione più grande di x² − 3x − 4 = 0?",
    },
  ],
  needs: ["mat.p.radice-quadrata", "mat.z.espressioni"],
  problems: graded(formulaEntries.map(formulaExercise)),
  title: "La formula risolutiva",
  unit: UNIT,
});

/* --------------------------------------------------------- discriminante */

const discriminanteTrinomials: readonly Trinomial[] = [
  [1, -4, 3],
  [1, 2, 5],
  [1, -6, 9],
  [1, 3, -10],
  [2, -3, 4],
  [4, 4, 1],
  [1, -1, -1],
  [3, -5, -2],
  [9, -12, 4],
  [3, 2, 1],
  [-2, 3, 5],
];

/** ax² + bx + k = 0, as `[a, b]`: the k that makes the two solutions coincide. */
const parameterEntries: readonly Pair[] = [
  [1, -8],
  [2, 12],
  [3, -6],
];

const discriminanteExercise = (trinomial: Trinomial): Exercise => {
  const [a, b, c] = trinomial;
  const roots = solve(trinomial);

  return {
    prompt: [
      text("Calcola il discriminante e di’ quante soluzioni reali ci sono."),
      formula(`${polyTex(trinomial)} = 0`),
    ],
    steps: [
      ask(
        "Δ =",
        discriminant(trinomial),
        trapped(SEGNO_DELTA, a * c < 0 ? b * b + 4 * a * c : undefined)
      ),
      ask("Numero di soluzioni reali", roots.length),
      ...(roots.length === 1 ? [ask("x =", roots[0] ?? 0)] : []),
    ],
  };
};

const parameterExercise = ([a, b]: Pair): Exercise => ({
  prompt: [
    text(
      "Trova il valore di k per cui l’equazione ha due soluzioni coincidenti."
    ),
    formula(`${polyTex([a, b, 0])} + k = 0`),
  ],
  steps: [ask("k =", (b * b) / (4 * a))],
});

const discriminante = skill({
  contains: [[FORMULA, 0.4]],
  example: {
    prompt: [
      text("Quante soluzioni reali ha l’equazione?"),
      formula("4x^{2} - 20x + 25 = 0"),
    ],
    steps: [
      [
        text("a = 4, b = −20, c = 25. Calcola Δ."),
        formula("\\Delta = (-20)^{2} - 4 \\cdot 4 \\cdot 25 = 400 - 400 = 0"),
      ],
      [
        text(
          "Δ = 0: una sola soluzione, doppia. Nella formula la radice vale 0."
        ),
        formula("x = -\\frac{b}{2a} = \\frac{20}{8} = \\frac{5}{2}"),
      ],
    ],
  },
  id: DISCRIMINANTE,
  lesson: [
    text(
      "Il discriminante Δ = b² − 4ac dice quante soluzioni reali ha l’equazione, prima ancora di risolverla."
    ),
    text("Se Δ > 0 ci sono due soluzioni reali distinte."),
    text(
      "Se Δ = 0 c’è una sola soluzione. Si dice anche che le due soluzioni coincidono, o che la soluzione è doppia."
    ),
    formula("\\Delta = 0 \\quad\\rightarrow\\quad x = -\\frac{b}{2a}"),
    text(
      "Se Δ < 0 non ci sono soluzioni reali, perché la radice quadrata di un numero negativo non esiste tra i numeri reali."
    ),
    formula(
      "x^{2} - 4x + 4 = 0:\\ \\Delta = 0 \\qquad x^{2} + x + 1 = 0:\\ \\Delta = -3"
    ),
    text(
      "Attenzione al segno quando a e c sono discordi: il prodotto −4ac diventa positivo. In x² + 3x − 4 = 0 si ha Δ = 9 + 16 = 25."
    ),
    text(
      "Con un parametro: x² − 6x + k = 0 ha soluzioni coincidenti quando Δ = 0. Cioè 36 − 4k = 0, quindi k = 9."
    ),
  ],
  misconceptions: [
    {
      answer: 9,
      description:
        "Calcoli Δ come b² meno 4ac anche quando a e c sono discordi, senza cambiare il segno",
      id: SEGNO_DELTA,
      note: "Con c negativo il termine −4ac è positivo. In x² + x − 2 = 0: Δ = 1 − 4 · 1 · (−2) = 1 + 8 = 9.",
      question: "Quanto vale Δ per l’equazione x² + x − 2 = 0?",
    },
  ],
  needs: [FORMULA],
  problems: graded([
    ...discriminanteTrinomials.map(discriminanteExercise),
    ...parameterEntries.map(parameterExercise),
  ]),
  title: "Il discriminante e il numero di soluzioni",
  unit: UNIT,
});

/* -------------------------------------------------------- somma-prodotto */

const sumOf = ([a, b]: Trinomial): number => clean(-b / a);

const sumProductTrinomials: readonly Trinomial[] = [
  [1, -7, 12],
  [1, 3, -10],
  [2, -8, 6],
  [2, -3, 1],
  [4, 2, -1],
];

const sumProductExercise = (trinomial: Trinomial): Exercise => {
  const [a, b, c] = trinomial;

  return {
    prompt: [
      text(
        "Senza risolvere l’equazione, trova la somma e il prodotto delle sue soluzioni."
      ),
      formula(`${polyTex(trinomial)} = 0`),
    ],
    steps: [
      ask(
        "Somma delle soluzioni",
        sumOf(trinomial),
        trapped(SEGNO_SOMMA, b / a)
      ),
      ask("Prodotto delle soluzioni", c / a),
    ],
  };
};

/** An equation and the solution the learner is told. */
const otherRootEntries: readonly (readonly [Trinomial, number])[] = [
  [whole(1, 2, 5), 2],
  [whole(1, -3, 4), -3],
  [rational(1, [1, 2], [3, 1]), 3],
];

const otherRootExercise = ([trinomial, known]: readonly [
  Trinomial,
  number,
]): Exercise => {
  const [a, b] = trinomial;

  return {
    prompt: [
      text(
        `L’equazione ha la soluzione x = ${signed(known)}. Trova l’altra senza risolvere, usando la somma delle soluzioni.`
      ),
      formula(`${polyTex(trinomial)} = 0`),
    ],
    steps: [
      ask(
        "Somma delle soluzioni",
        sumOf(trinomial),
        trapped(SEGNO_SOMMA, b / a)
      ),
      ask("Altra soluzione", clean(sumOf(trinomial) - known)),
    ],
  };
};

const buildEntries: readonly Pair[] = [
  [2, 6],
  [-3, 5],
  [-4, -1],
];

const buildExercise = ([m, n]: Pair): Exercise => ({
  prompt: [
    text(
      `Scrivi l’equazione che ha per soluzioni ${signed(m)} e ${signed(n)}, nella forma indicata.`
    ),
    formula("x^{2} + bx + c = 0"),
  ],
  steps: [ask("b =", -(m + n), trapped(SEGNO_SOMMA, m + n)), ask("c =", m * n)],
});

const twoNumberEntries: readonly Pair[] = [
  [3, 7],
  [-4, 6],
  [-5, -4],
];

const twoNumberExercise = ([m, n]: Pair): Exercise => {
  const roots = solve([1, -(m + n), m * n]);

  return {
    prompt: [
      text(
        `Due numeri hanno somma ${signed(m + n)} e prodotto ${signed(m * n)}. Trovali.`
      ),
    ],
    steps: [
      ask("Numero più piccolo", roots[0] ?? 0),
      ask("Numero più grande", roots.at(-1) ?? 0),
    ],
  };
};

const sommaProdotto = skill({
  after: ["mat.f.trinomio"],
  contains: [[FORMULA, 0.4]],
  example: {
    prompt: [text("Due numeri hanno somma 3 e prodotto −28. Trovali.")],
    steps: [
      [
        text(
          "I due numeri sono le soluzioni di x² − sx + p = 0, con s = 3 e p = −28."
        ),
        formula("x^{2} - 3x - 28 = 0"),
      ],
      [
        text("Risolvi con la formula."),
        formula("\\Delta = 9 + 112 = 121 \\qquad x = \\frac{3 \\pm 11}{2}"),
      ],
      [
        text("I numeri sono −4 e 7. Controllo: −4 + 7 = 3 e −4 · 7 = −28."),
        formula("x_{1} = -4 \\qquad x_{2} = 7"),
      ],
    ],
  },
  id: SOMMA_PRODOTTO,
  lesson: [
    text(
      "Chiama x₁ e x₂ le soluzioni di ax² + bx + c = 0, con Δ ≥ 0. La loro somma e il loro prodotto si leggono dai coefficienti, senza risolvere."
    ),
    formula(
      "x_{1} + x_{2} = -\\frac{b}{a} \\qquad x_{1} \\cdot x_{2} = \\frac{c}{a}"
    ),
    text(
      "Esempio: x² − 5x + 6 = 0 ha soluzioni 2 e 3. La somma è 5, cioè −(−5)/1. Il prodotto è 6, cioè 6/1."
    ),
    text(
      "Primo uso. Se conosci una soluzione, trovi l’altra con la somma: l’altra è la somma meno quella che conosci."
    ),
    text(
      "Secondo uso. Se di due numeri conosci la somma s e il prodotto p, quei numeri sono le soluzioni di questa equazione."
    ),
    formula("x^{2} - sx + p = 0"),
    text(
      "Attenzione al segno: la somma è −b/a, con il meno. Il coefficiente di x nell’equazione è l’opposto della somma."
    ),
    text(
      "Controllo veloce: dopo aver risolto un’equazione, verifica che somma e prodotto delle soluzioni tornino."
    ),
  ],
  misconceptions: [
    {
      answer: 8,
      description:
        "Prendi come somma delle soluzioni b/a, senza cambiare il segno",
      id: SEGNO_SOMMA,
      note: "La somma delle soluzioni è −b/a. In x² − 8x + 15 = 0 è −(−8)/1 = 8: infatti le soluzioni sono 3 e 5.",
      question: "Quanto vale la somma delle soluzioni di x² − 8x + 15 = 0?",
    },
  ],
  needs: [FORMULA],
  problems: graded([
    ...sumProductTrinomials.map(sumProductExercise),
    ...otherRootEntries.map(otherRootExercise),
    ...buildEntries.map(buildExercise),
    ...twoNumberEntries.map(twoNumberExercise),
  ]),
  title: "Somma e prodotto delle soluzioni",
  unit: UNIT,
});

/* --------------------------------------------------------- scomposizione */

const factorTrinomials: readonly Trinomial[] = [
  whole(1, 2, 7),
  whole(1, -3, 5),
  whole(1, -6, -2),
  whole(2, 1, 4),
  whole(3, -2, 1),
  whole(-1, 2, 5),
  rational(1, [1, 2], [5, 1]),
  rational(1, [-1, 3], [2, 1]),
  rational(1, [-3, 2], [1, 2]),
  rational(-1, [2, 3], [1, 1]),
  rational(1, [2, 3], [3, 2]),
];

const factorExercise = (trinomial: Trinomial): Exercise => {
  const roots = solve(trinomial);

  return {
    prompt: [
      text("Scomponi il trinomio nella forma indicata, con x₁ minore di x₂."),
      formula(`${polyTex(trinomial)} = a(x - x_{1})(x - x_{2})`),
    ],
    steps: [
      ask("a =", trinomial[0]),
      ask("x₁ =", roots[0] ?? 0),
      ask("x₂ =", roots.at(-1) ?? 0),
    ],
  };
};

/**
 * A fraction to simplify, as `[shared, top, bottom]`: the numerator has the
 * zeros `shared` and `top`, the denominator the zeros `shared` and `bottom`.
 */
const reducibleEntries: readonly (readonly [number, number, number])[] = [
  [2, 3, -2],
  [-1, 4, -5],
  [3, -2, 5],
];

const reducibleExercise = ([shared, top, bottom]: readonly [
  number,
  number,
  number,
]): Exercise => {
  const numerator = whole(1, shared, top);
  const denominator = whole(1, shared, bottom);
  const above = solve(numerator);
  const below = solve(denominator);

  return {
    prompt: [
      text(
        "Scomponi numeratore e denominatore, poi semplifica. Scrivi il risultato nella forma indicata. Ricorda che x + 2 è x − (−2)."
      ),
      formula(
        `\\frac{${polyTex(numerator)}}{${polyTex(denominator)}} = \\frac{x - m}{x - n}`
      ),
    ],
    steps: [
      ask("m =", above.find((root) => !below.includes(root)) ?? 0),
      ask("n =", below.find((root) => !above.includes(root)) ?? 0),
    ],
  };
};

const scomposizione = skill({
  after: ["mat.f.trinomio", "mat.f.semplificare"],
  contains: [[FORMULA, 0.8]],
  example: {
    prompt: [text("Scomponi il trinomio."), formula("3x^{2} + 3x - 18")],
    steps: [
      [
        text("Risolvi l’equazione 3x² + 3x − 18 = 0."),
        formula(
          "\\Delta = 9 + 216 = 225 \\qquad x = \\frac{-3 \\pm 15}{6} \\qquad x_{1} = -3,\\ x_{2} = 2"
        ),
      ],
      [
        text(
          "Scrivi a davanti e un fattore per ogni soluzione: x meno la soluzione."
        ),
        formula("3\\,(x - (-3))(x - 2)"),
      ],
      [text("Sistema i segni."), formula("3x^{2} + 3x - 18 = 3(x + 3)(x - 2)")],
    ],
  },
  id: SCOMPOSIZIONE,
  lesson: [
    text(
      "Gli zeri di un trinomio sono i valori di x che lo rendono 0: le soluzioni di ax² + bx + c = 0. Se gli zeri sono x₁ e x₂, il trinomio si scompone così."
    ),
    formula("ax^{2} + bx + c = a(x - x_{1})(x - x_{2})"),
    text(
      "Esempio: l’equazione 2x² − 10x + 12 = 0 ha soluzioni 2 e 3. Quindi il trinomio diventa un prodotto."
    ),
    formula("2x^{2} - 10x + 12 = 2(x - 2)(x - 3)"),
    text(
      "Non dimenticare il fattore a davanti. Senza il 2, il prodotto (x − 2)(x − 3) dà x² − 5x + 6, che è un altro trinomio."
    ),
    text(
      "Attenzione ai segni: nella parentesi c’è x meno la soluzione. Se la soluzione è −4, il fattore è x − (−4), cioè x + 4."
    ),
    text(
      "Se Δ = 0 le due soluzioni coincidono e il trinomio è a(x − x₁)². Se Δ < 0 il trinomio non si scompone tra i numeri reali: si dice irriducibile."
    ),
    text(
      "Con una soluzione frazionaria puoi portare il denominatore dentro la parentesi."
    ),
    formula(
      "2x^{2} - 7x + 3 = 2\\left(x - \\tfrac{1}{2}\\right)(x - 3) = (2x - 1)(x - 3)"
    ),
  ],
  needs: [FORMULA],
  problems: graded([
    ...factorTrinomials.map(factorExercise),
    ...reducibleEntries.map(reducibleExercise),
  ]),
  title: "Scomporre il trinomio di secondo grado",
  unit: UNIT,
});

/* -------------------------------------------------------------- problemi */

/**
 * A word problem, the equation it leads to and the questions. Each question
 * picks its answer from the two solutions of the equation.
 */
interface Story {
  readonly story: string;
  readonly trinomial: Trinomial;
  readonly questions: readonly (readonly [
    string,
    (low: number, high: number) => number,
  ])[];
}

const stories: readonly Story[] = [
  {
    questions: [["Numero più piccolo", (_low, high) => high]],
    story:
      "Il prodotto di due numeri interi positivi consecutivi è 56. Trova il più piccolo dei due.",
    trinomial: [1, 1, -56],
  },
  {
    questions: [["Il numero", (_low, high) => high]],
    story:
      "Un numero positivo, sommato al suo quadrato, dà 42. Trova il numero.",
    trinomial: [1, 1, -42],
  },
  {
    questions: [
      ["Altezza in cm", (_low, high) => high],
      ["Base in cm", (_low, high) => high + 3],
    ],
    story:
      "Un rettangolo ha la base 3 cm più lunga dell’altezza. La sua area è 40 cm².",
    trinomial: [1, 3, -40],
  },
  {
    questions: [["Il numero", (low) => low]],
    story:
      "Il quadrato di un numero negativo supera di 12 il numero stesso. Trova il numero.",
    trinomial: [1, -1, -12],
  },
  {
    questions: [
      ["Numero più piccolo", (_low, high) => high],
      ["Numero più grande", (_low, high) => high + 4],
    ],
    story: "Due numeri positivi differiscono di 4 e il loro prodotto è 96.",
    trinomial: [1, 4, -96],
  },
  {
    questions: [
      ["Lato più corto in cm", (low) => low],
      ["Lato più lungo in cm", (_low, high) => high],
    ],
    story: "Un rettangolo ha perimetro 26 cm e area 40 cm².",
    trinomial: [1, -13, 40],
  },
  {
    questions: [
      ["Primo istante, in secondi", (low) => low],
      ["Secondo istante, in secondi", (_low, high) => high],
    ],
    story:
      "Un sasso lanciato verso l’alto si trova, dopo t secondi, all’altezza di 20t − 5t² metri. In quali istanti è a 15 metri di altezza?",
    trinomial: [5, -20, 15],
  },
  {
    questions: [
      ["Cateto minore in cm", (_low, high) => high],
      ["Cateto maggiore in cm", (_low, high) => high + 7],
    ],
    story:
      "In un triangolo rettangolo i cateti differiscono di 7 cm e l’ipotenusa misura 13 cm. Per il teorema di Pitagora la somma dei quadrati dei cateti è il quadrato dell’ipotenusa.",
    trinomial: [2, 14, -120],
  },
  {
    questions: [["Il numero", (_low, high) => high]],
    story:
      "La somma di un numero e del suo reciproco è 5/2. Il numero è maggiore di 1. Trova il numero.",
    trinomial: [2, -5, 2],
  },
  {
    questions: [["Numero di lati", (_low, high) => high]],
    story:
      "Un poligono con n lati ha n(n − 3)/2 diagonali. Quanti lati ha un poligono con 35 diagonali?",
    trinomial: [1, -3, -70],
  },
  {
    questions: [["Larghezza della cornice in cm", (_low, high) => high]],
    story:
      "Una foto di 20 cm per 30 cm ha intorno una cornice di larghezza costante. Foto e cornice insieme occupano 936 cm².",
    trinomial: [4, 100, -336],
  },
  {
    questions: [
      ["Numero di amici", (_low, high) => high],
      ["Quota di ciascuno in euro", (_low, high) => 120 / high],
    ],
    story:
      "Un gruppo di amici divide in parti uguali un conto di 120 euro. Con 2 amici in più, ciascuno pagherebbe 5 euro in meno.",
    trinomial: [1, 2, -48],
  },
  {
    questions: [["Velocità in km/h", (_low, high) => high]],
    story:
      "Un treno percorre 300 km a velocità costante. Con 10 km/h in più impiegherebbe 1 ora in meno. Trova la velocità del treno.",
    trinomial: [1, 10, -3000],
  },
];

const problemi = skill({
  after: ["mat.e.problemi", SPURIE],
  contains: [[FORMULA, 0.8]],
  example: {
    prompt: [
      text(
        "La somma dei quadrati di due numeri interi positivi consecutivi è 61. Trova i due numeri."
      ),
    ],
    steps: [
      [
        text("Chiama x il più piccolo. L’altro è x + 1. Traduci il testo."),
        formula("x^{2} + (x + 1)^{2} = 61"),
      ],
      [
        text("Sviluppa il quadrato, porta tutto a sinistra e dividi per 2."),
        formula(
          "2x^{2} + 2x - 60 = 0 \\quad\\rightarrow\\quad x^{2} + x - 30 = 0"
        ),
      ],
      [
        text("Risolvi."),
        formula(
          "\\Delta = 121 \\qquad x = \\frac{-1 \\pm 11}{2} \\qquad x = 5,\\ x = -6"
        ),
      ],
      [
        text(
          "Il numero deve essere positivo: −6 si scarta. I numeri sono 5 e 6. Controllo: 25 + 36 = 61."
        ),
      ],
    ],
  },
  id: PROBLEMI,
  lesson: [
    text(
      "Molti problemi portano a un’equazione di secondo grado. I passi sono sempre quattro."
    ),
    text(
      "1. Scegli l’incognita x e scrivi che cosa rappresenta. 2. Traduci il testo in un’equazione. 3. Porta in forma normale e risolvi. 4. Controlla le soluzioni con il testo."
    ),
    text(
      "Il passo 4 conta. L’equazione ha spesso due soluzioni, ma il problema può accettarne una sola. Una lunghezza non è negativa. Un numero di persone è intero e positivo."
    ),
    text(
      "Esempio: un rettangolo ha la base 2 cm più lunga dell’altezza e area 15 cm². Chiama x l’altezza: la base è x + 2."
    ),
    formula(
      "x(x + 2) = 15 \\quad\\rightarrow\\quad x^{2} + 2x - 15 = 0 \\quad\\rightarrow\\quad x = 3,\\ x = -5"
    ),
    text(
      "L’altezza non può essere −5. Quindi l’altezza è 3 cm e la base 5 cm."
    ),
    text(
      "Se nel testo c’è una divisione per l’incognita, moltiplica tutto per il denominatore comune, come nelle equazioni fratte."
    ),
  ],
  needs: [FORMULA],
  problems: ramp(stories, (entry) => {
    const roots = solve(entry.trinomial);
    const low = roots[0] ?? 0;
    const high = roots.at(-1) ?? 0;

    return {
      prompt: [text(entry.story)],
      steps: entry.questions.map(([prompt, pick]) =>
        ask(prompt, pick(low, high))
      ),
    };
  }),
  title: "Problemi di secondo grado",
  unit: UNIT,
});

/* -------------------------------------------------------------- parabola */

/** A parabola and the abscissa where its ordinate is asked. */
const pointEntries: readonly (readonly [Trinomial, number])[] = [
  [[1, 0, 0], 3],
  [[1, 0, 0], -4],
  [[1, -2, 0], 3],
  [[-1, 0, 0], 3],
  [[-1, 0, 4], -2],
  [[1, 3, -4], -2],
  [[-2, 4, 1], -1],
];

const pointExercise = ([parabola, x]: readonly [
  Trinomial,
  number,
]): Exercise => {
  const [a, b, c] = parabola;

  return {
    prompt: [
      text(
        `Trova l’ordinata del punto della parabola che ha ascissa ${signed(x)}.`
      ),
      formula(`y = ${polyTex(parabola)}`),
    ],
    steps: [
      ask(
        "y =",
        valueAt(parabola, x),
        trapped(
          MENO_QUADRATO,
          a < 0 ? valueAt([Math.abs(a), b, c], x) : undefined
        )
      ),
    ],
  };
};

const directionTrinomials: readonly Trinomial[] = [
  [2, -3, 5],
  [-1, 4, -2],
  [-3, 0, 7],
];

const directionExercise = (parabola: Trinomial): Exercise => ({
  prompt: [
    text(
      "Guarda i coefficienti della parabola. Per il primo passo scrivi 1 se è rivolta verso l’alto, −1 se è rivolta verso il basso."
    ),
    formula(`y = ${polyTex(parabola)}`),
  ],
  steps: [
    ask("Verso della parabola", Math.sign(parabola[0])),
    ask("Ordinata del punto in cui taglia l’asse y", parabola[2]),
  ],
});

/** y = ax² through the point `[x, y]`. */
const openingEntries: readonly Pair[] = [
  [2, 12],
  [-3, -18],
];

const openingExercise = ([x, y]: Pair): Exercise => ({
  prompt: [
    text(
      `La parabola passa per il punto (${signed(x)}; ${signed(y)}). Trova a.`
    ),
    formula("y = ax^{2}"),
  ],
  steps: [ask("a =", y / (x * x))],
});

/** y = ax² + bx + c with b unknown, as `[a, c]`, through the point `[x, y]`. */
const missingEntries: readonly (readonly [Pair, Pair])[] = [
  [
    [1, 3],
    [1, 6],
  ],
  [
    [-1, -1],
    [2, 5],
  ],
];

const missingExercise = ([[a, c], [x, y]]: readonly [
  Pair,
  Pair,
]): Exercise => ({
  prompt: [
    text(
      `La parabola passa per il punto (${signed(x)}; ${signed(y)}). Trova b.`
    ),
    formula(
      `y = ${polyTex([a, 0, 0])} + bx ${c < 0 ? "-" : "+"} ${Math.abs(c)}`
    ),
  ],
  steps: [ask("b =", (y - a * x * x - c) / x)],
});

const parabolaBase = skill({
  after: ["mat.r.retta-grafico"],
  example: {
    prompt: [
      text(
        "La parabola passa per il punto (2; 5). Trova a, poi l’ordinata del punto di ascissa −1."
      ),
      formula("y = ax^{2} - 3"),
    ],
    steps: [
      [
        text("Sostituisci le coordinate del punto: x = 2 e y = 5."),
        formula(
          "5 = a \\cdot 2^{2} - 3 \\quad\\rightarrow\\quad 4a = 8 \\quad\\rightarrow\\quad a = 2"
        ),
      ],
      [text("La parabola è questa."), formula("y = 2x^{2} - 3")],
      [
        text("Ora metti x = −1. Prima il quadrato, poi il resto."),
        formula("y = 2 \\cdot (-1)^{2} - 3 = 2 - 3 = -1"),
      ],
    ],
  },
  id: PARABOLA,
  lesson: [
    text(
      "L’equazione y = ax² + bx + c, con a diverso da 0, ha come grafico una curva chiamata parabola. Una retta va sempre dritta; la parabola piega."
    ),
    text(
      "Per trovare un punto scegli x e calcola y. Con y = x²: per x = −2, −1, 0, 1, 2 ottieni y = 4, 1, 0, 1, 4."
    ),
    text(
      "La parabola y = x² scende fino al punto (0; 0) e poi risale. Quel punto di svolta si chiama vertice. La curva è simmetrica: x = 2 e x = −2 danno la stessa y."
    ),
    text(
      "Il segno di a decide il verso. Se a > 0 la parabola è rivolta verso l’alto e il vertice è il punto più basso. Se a < 0 è rivolta verso il basso e il vertice è il punto più alto."
    ),
    text(
      "Si dice anche concavità: verso l’alto se a > 0, verso il basso se a < 0."
    ),
    text(
      "Il numero c è l’ordinata del punto in cui la parabola taglia l’asse y, perché per x = 0 resta y = c."
    ),
    text(
      "Attenzione al calcolo: −x² vuol dire «l’opposto di x²». Per x = 3 vale −9. Anche per x = −3 vale −9, perché prima si fa il quadrato."
    ),
    text(
      "Un punto sta sulla parabola se le sue coordinate soddisfano l’equazione. Così puoi trovare un coefficiente che manca."
    ),
  ],
  misconceptions: [
    {
      answer: -16,
      description: "Calcoli −x² come (−x)², e il risultato viene positivo",
      id: MENO_QUADRATO,
      note: "In −x² il meno resta fuori dal quadrato. Per x = 4: prima 4² = 16, poi il meno: −16.",
      question: "Quanto vale −x² per x = 4?",
    },
  ],
  needs: ["mat.r.punti", "mat.l.lettere"],
  problems: graded([
    ...pointEntries.map(pointExercise),
    ...directionTrinomials.map(directionExercise),
    ...openingEntries.map(openingExercise),
    ...missingEntries.map(missingExercise),
  ]),
  title: "La parabola y = ax² + bx + c",
  unit: UNIT,
});

/* --------------------------------------------------------------- vertice */

const vertexX = ([a, b]: Trinomial): number => clean(-b / (2 * a));

const vertexTrinomials: readonly Trinomial[] = [
  [1, -6, 8],
  [1, 6, 5],
  [1, -2, -8],
  [-1, 4, 0],
  [2, -8, 5],
  [1, -3, 2],
  [-2, -4, 1],
  [-1, 5, -4],
  [4, -4, 3],
];

const vertexSteps = (
  parabola: Trinomial,
  first: string,
  second: string
): readonly StepSpec[] => [
  ask(first, vertexX(parabola), trapped(SEGNO_VERTICE, -vertexX(parabola))),
  ask(second, clean(valueAt(parabola, vertexX(parabola)))),
];

const vertexExercise = (parabola: Trinomial): Exercise => ({
  prompt: [
    text("Trova il vertice della parabola."),
    formula(`y = ${polyTex(parabola)}`),
  ],
  steps: vertexSteps(parabola, "Ascissa del vertice", "Ordinata del vertice"),
});

/** A parabola and the abscissa of one of its points. */
const mirrorEntries: readonly (readonly [Trinomial, number])[] = [
  [[1, -4, 1], 5],
  [[-1, -6, 2], 1],
];

const mirrorExercise = ([parabola, x]: readonly [
  Trinomial,
  number,
]): Exercise => ({
  prompt: [
    text(
      `Un punto della parabola ha ascissa ${signed(x)}. Trova l’asse di simmetria, poi l’ascissa dell’altro punto che ha la stessa ordinata.`
    ),
    formula(`y = ${polyTex(parabola)}`),
  ],
  steps: [
    ask(
      "Asse di simmetria: x =",
      vertexX(parabola),
      trapped(SEGNO_VERTICE, -vertexX(parabola))
    ),
    ask("Ascissa dell’altro punto", clean(2 * vertexX(parabola) - x)),
  ],
});

/** A quantity to make as large as possible, as a formula in one letter. */
interface Optimum {
  readonly story: string;
  readonly name: string;
  readonly variable: string;
  readonly trinomial: Trinomial;
  readonly questions: readonly [string, string];
}

const optimumEntries: readonly Optimum[] = [
  {
    name: "A",
    questions: ["Lato x che dà l’area massima, in metri", "Area massima in m²"],
    story:
      "Con 20 metri di rete recinti un rettangolo. Se un lato misura x metri, l’altro misura 10 − x e l’area è questa.",
    trinomial: [-1, 10, 0],
    variable: "x",
  },
  {
    name: "h",
    questions: [
      "Istante t in cui la palla è più in alto",
      "Altezza massima in metri",
    ],
    story:
      "Una palla lanciata verso l’alto ha, dopo t secondi, questa altezza in metri.",
    trinomial: [-5, 20, 1],
    variable: "t",
  },
  {
    name: "G",
    questions: [
      "Prezzo p che dà il guadagno massimo, in euro",
      "Guadagno massimo in euro",
    ],
    story:
      "Un negozio vende un prodotto al prezzo di p euro. Il guadagno di una giornata, in euro, è questo.",
    trinomial: [-2, 80, -500],
    variable: "p",
  },
];

const optimumExercise = (entry: Optimum): Exercise => ({
  prompt: [
    text(entry.story),
    formula(`${entry.name} = ${polyTex(entry.trinomial, entry.variable)}`),
  ],
  steps: vertexSteps(entry.trinomial, entry.questions[0], entry.questions[1]),
});

const vertice = skill({
  contains: [[PARABOLA, 0.6]],
  example: {
    prompt: [
      text("Trova il vertice della parabola."),
      formula("y = -2x^{2} + 12x - 10"),
    ],
    steps: [
      [
        text("a = −2 e b = 12. Usa la formula dell’ascissa."),
        formula("x_{V} = -\\frac{12}{2 \\cdot (-2)} = -\\frac{12}{-4} = 3"),
      ],
      [
        text("Sostituisci x = 3 nell’equazione."),
        formula("y_{V} = -2 \\cdot 9 + 12 \\cdot 3 - 10 = -18 + 36 - 10 = 8"),
      ],
      [
        text(
          "Il vertice è (3; 8). Poiché a è negativo, è il punto più alto: 8 è il valore massimo di y."
        ),
      ],
    ],
  },
  id: VERTICE,
  lesson: [
    text(
      "Il vertice V è il punto di svolta della parabola y = ax² + bx + c. La sua ascissa si calcola con una formula."
    ),
    formula("x_{V} = -\\frac{b}{2a}"),
    text(
      "L’ordinata si trova sostituendo quel valore di x nell’equazione. Esiste anche una formula diretta con il discriminante."
    ),
    formula("y_{V} = a\\,x_{V}^{2} + b\\,x_{V} + c = -\\frac{\\Delta}{4a}"),
    text("Esempio: y = x² − 4x + 3."),
    formula(
      "x_{V} = -\\frac{-4}{2} = 2 \\qquad y_{V} = 2^{2} - 4 \\cdot 2 + 3 = -1"
    ),
    text(
      "L’asse di simmetria è la retta verticale che passa per il vertice: x = −b/(2a). Due punti della parabola con la stessa ordinata stanno alla stessa distanza dall’asse."
    ),
    text(
      "Se a > 0 l’ordinata del vertice è il valore minimo di y. Se a < 0 è il valore massimo. Per questo il vertice risolve i problemi di massimo e di minimo."
    ),
    text(
      "Errore tipico: dimenticare il meno nella formula. Con b = −4 e a = 1 l’ascissa è +2, non −2."
    ),
  ],
  misconceptions: [
    {
      answer: 3,
      description:
        "Calcoli l’ascissa del vertice come b/(2a), senza il meno davanti",
      id: SEGNO_VERTICE,
      note: "La formula è −b/(2a). Per y = x² − 6x + 1 è b = −6, quindi l’ascissa è −(−6)/2 = 3.",
      question: "Qual è l’ascissa del vertice di y = x² − 6x + 1?",
    },
  ],
  needs: [PARABOLA],
  problems: graded([
    ...vertexTrinomials.map(vertexExercise),
    ...mirrorEntries.map(mirrorExercise),
    ...optimumEntries.map(optimumExercise),
  ]),
  title: "Vertice e asse della parabola",
  unit: UNIT,
});

/* ---------------------------------------------------- parabola: zeri, assi */

const crossingTrinomials: readonly Trinomial[] = [
  whole(1, 2, 6),
  whole(1, -2, 4),
  whole(1, -5, -1),
  [1, -4, 4],
  [1, 2, 5],
  whole(-1, -1, 3),
  rational(1, [-1, 2], [2, 1]),
  whole(2, -3, 1),
  [-1, 6, -9],
  rational(1, [-2, 3], [1, 2]),
  [-2, 4, -5],
];

const zeroSteps = (zeros: readonly number[]): readonly StepSpec[] => {
  if (zeros.length === 2) {
    return [
      ask("Zero più piccolo", zeros[0] ?? 0),
      ask("Zero più grande", zeros.at(-1) ?? 0),
    ];
  }

  return zeros.map((zero) => ask("Zero", zero));
};

const crossingExercise = (parabola: Trinomial): Exercise => {
  const zeros = solve(parabola);

  return {
    prompt: [
      text("Trova le intersezioni della parabola con gli assi."),
      formula(`y = ${polyTex(parabola)}`),
    ],
    steps: [
      ask("Numero di punti in comune con l’asse x", zeros.length),
      ...zeroSteps(zeros),
      ask("Ordinata dell’intersezione con l’asse y", parabola[2]),
    ],
  };
};

/** The two zeros of a parabola and one more point `[x, y]` on it. */
const fromZerosEntries: readonly (readonly [Pair, Pair])[] = [
  [
    [1, 3],
    [4, 6],
  ],
  [
    [-2, 4],
    [1, 9],
  ],
  [
    [-1, 5],
    [3, -16],
  ],
];

const fromZerosExercise = ([[first, second], [x, y]]: readonly [
  Pair,
  Pair,
]): Exercise => {
  const a = y / ((x - first) * (x - second));

  return {
    prompt: [
      text(
        `Una parabola ha zeri ${signed(first)} e ${signed(second)} e passa per il punto (${signed(x)}; ${signed(y)}). Scrivila nella forma indicata.`
      ),
      formula("y = a(x - x_{1})(x - x_{2})"),
    ],
    steps: [
      ask("a =", a),
      ask("Ascissa del vertice", (first + second) / 2),
      ask("Ordinata dell’intersezione con l’asse y", a * first * second),
    ],
  };
};

const intersezioni = skill({
  after: [VERTICE],
  contains: [
    [FORMULA, 0.6],
    [DISCRIMINANTE, 0.4],
  ],
  example: {
    prompt: [
      text("Trova le intersezioni con gli assi."),
      formula("y = -x^{2} + 2x + 8"),
    ],
    steps: [
      [
        text("Asse x: poni y = 0. Cambia i segni per avere a positivo."),
        formula(
          "-x^{2} + 2x + 8 = 0 \\quad\\rightarrow\\quad x^{2} - 2x - 8 = 0"
        ),
      ],
      [
        text("Risolvi."),
        formula(
          "\\Delta = 4 + 32 = 36 \\qquad x = \\frac{2 \\pm 6}{2} \\qquad x = -2,\\ x = 4"
        ),
      ],
      [text("Asse y: poni x = 0. Resta il termine noto."), formula("y = 8")],
      [text("I punti sono (−2; 0), (4; 0) e (0; 8).")],
    ],
  },
  id: INTERSEZIONI,
  lesson: [
    text(
      "Gli zeri della parabola sono le ascisse dei punti in cui taglia l’asse x. Su quell’asse y = 0, quindi gli zeri sono le soluzioni di ax² + bx + c = 0."
    ),
    text(
      "Il discriminante dice quanti sono. Δ > 0: due punti. Δ = 0: un solo punto, il vertice, e la parabola si dice tangente all’asse x. Δ < 0: nessun punto."
    ),
    text(
      "Con Δ < 0 la parabola sta tutta sopra l’asse x se a > 0, tutta sotto se a < 0."
    ),
    text("Esempio: y = x² − 4x + 3."),
    formula("x^{2} - 4x + 3 = 0 \\quad\\rightarrow\\quad x = 1,\\ x = 3"),
    text(
      "La parabola taglia l’asse x in (1; 0) e (3; 0). L’intersezione con l’asse y si trova ponendo x = 0: è il punto (0; c), qui (0; 3)."
    ),
    text(
      "Il vertice sta a metà tra i due zeri: la sua ascissa è la media degli zeri. Qui (1 + 3)/2 = 2."
    ),
    text(
      "Se conosci gli zeri x₁ e x₂, la parabola si scrive y = a(x − x₁)(x − x₂). Un altro punto basta per trovare a."
    ),
  ],
  needs: [PARABOLA, FORMULA, DISCRIMINANTE],
  problems: graded([
    ...crossingTrinomials.map(crossingExercise),
    ...fromZerosEntries.map(fromZerosExercise),
  ]),
  title: "Parabola: zeri e intersezioni con gli assi",
  unit: UNIT,
});

/* -------------------------------------------------------- parabola-retta */

/**
 * A parabola and a line. The line is either given as `[m, q]` or built to
 * meet the parabola at the two abscissas in `through` (equal for a tangent).
 */
interface Meeting {
  readonly parabola: Trinomial;
  readonly through?: Pair;
  readonly line?: Pair;
}

const meetingEntries: readonly Meeting[] = [
  { parabola: [1, 0, 0], through: [-2, 1] },
  { parabola: [1, 0, 0], through: [0, 3] },
  { parabola: [1, -2, 0], through: [1, 4] },
  { parabola: [1, 0, -4], through: [-2, 3] },
  { parabola: [1, 0, 0], through: [1, 1] },
  { line: [1, -1], parabola: [1, 0, 0] },
  { parabola: [-1, 0, 4], through: [-1, 2] },
  { parabola: [1, -4, 3], through: [0, 5] },
  { parabola: [1, -2, -3], through: [-2, 4] },
  { parabola: [1, -2, 3], through: [2, 2] },
  { parabola: [2, -3, 1], through: [-1, 2] },
  { line: [2, -1], parabola: [1, -2, 5] },
  { parabola: [-1, 4, 0], through: [1, 1] },
  { parabola: [2, 0, -1], through: [-1 / 2, 2] },
];

const lineOf = (entry: Meeting): Pair => {
  const [a, b, c] = entry.parabola;
  const [first, second] = entry.through ?? [0, 0];

  return entry.line ?? [a * (first + second) + b, c - a * first * second];
};

const meetingSteps = (
  resolvent: Trinomial,
  line: Pair
): readonly StepSpec[] => {
  const xs = solve(resolvent);
  const yOf = (x: number) => clean(valueAt(line, x));
  const left = xs[0] ?? 0;
  const right = xs.at(-1) ?? 0;

  if (xs.length === 2) {
    return [
      ask("Ascissa del punto più a sinistra", left),
      ask("Ordinata del punto più a sinistra", yOf(left)),
      ask("Ascissa del punto più a destra", right),
      ask("Ordinata del punto più a destra", yOf(right)),
    ];
  }

  if (xs.length === 1) {
    return [
      ask("Numero di punti in comune", 1),
      ask("Ascissa del punto", left),
      ask("Ordinata del punto", yOf(left)),
    ];
  }

  return [
    ask("Δ dell’equazione risolvente", discriminant(resolvent)),
    ask("Numero di punti in comune", 0),
  ];
};

const parabolaRetta = skill({
  after: ["mat.r.sistemi-sostituzione", INTERSEZIONI],
  contains: [[FORMULA, 0.6]],
  example: {
    prompt: [
      text("Trova i punti comuni alla parabola e alla retta."),
      formula("y = x^{2} - 2x - 3 \\qquad y = 2x - 6"),
    ],
    steps: [
      [
        text("Uguaglia le due espressioni di y e porta tutto a sinistra."),
        formula(
          "x^{2} - 2x - 3 = 2x - 6 \\quad\\rightarrow\\quad x^{2} - 4x + 3 = 0"
        ),
      ],
      [
        text("Risolvi l’equazione risolvente."),
        formula(
          "\\Delta = 16 - 12 = 4 \\qquad x = \\frac{4 \\pm 2}{2} \\qquad x = 1,\\ x = 3"
        ),
      ],
      [
        text("Trova le y con la retta."),
        formula("y = 2 \\cdot 1 - 6 = -4 \\qquad y = 2 \\cdot 3 - 6 = 0"),
      ],
      [text("I punti comuni sono (1; −4) e (3; 0). La retta è secante.")],
    ],
  },
  id: PARABOLA_RETTA,
  lesson: [
    text(
      "I punti comuni a una parabola e a una retta soddisfano tutte e due le equazioni. Si trovano con un sistema, per sostituzione."
    ),
    formula("\\begin{cases} y = x^{2} \\\\ y = x + 2 \\end{cases}"),
    text(
      "Uguaglia le due espressioni di y e porta tutto a sinistra. Ottieni un’equazione di secondo grado, detta equazione risolvente."
    ),
    formula(
      "x^{2} = x + 2 \\quad\\rightarrow\\quad x^{2} - x - 2 = 0 \\quad\\rightarrow\\quad x = -1,\\ x = 2"
    ),
    text(
      "Per ogni x trovi y sostituendo nella retta, che è più comoda. Qui i punti sono (−1; 1) e (2; 4)."
    ),
    text(
      "Il discriminante dell’equazione risolvente dice la posizione della retta. Δ > 0: due punti, retta secante. Δ = 0: un punto, retta tangente. Δ < 0: nessun punto, retta esterna."
    ),
    text(
      "Errore tipico: fermarsi alle x. Un punto ha due coordinate: serve anche la y."
    ),
  ],
  needs: [PARABOLA, FORMULA, "mat.r.intersezione-rette"],
  problems: ramp(meetingEntries, (entry) => {
    const [a, b, c] = entry.parabola;
    const line = lineOf(entry);

    return {
      prompt: [
        text("Trova i punti comuni alla parabola e alla retta."),
        formula(`y = ${polyTex(entry.parabola)} \\qquad y = ${polyTex(line)}`),
      ],
      steps: meetingSteps([a, b - line[0], c - line[1]], line),
    };
  }),
  title: "Intersezioni tra retta e parabola",
  unit: UNIT,
});

/* -------------------------------------------------------- segno-trinomio */

/**
 * What is asked after the zeros. `inside`: how many whole numbers lie between
 * the zeros. `outside`: the first positive whole number beyond them.
 * `window`: no two zeros, so the whole numbers from −5 to 5 are counted.
 */
type SignMode = "inside" | "outside" | "window";

const signEntries: readonly (readonly [Trinomial, SignMode])[] = [
  [whole(1, 1, 5), "inside"],
  [whole(1, -3, 2), "inside"],
  [whole(1, -2, 3), "outside"],
  [whole(1, 2, 6), "outside"],
  [whole(-1, 0, 4), "inside"],
  [[1, -6, 9], "window"],
  [[1, 2, 5], "window"],
  [whole(-1, -1, 4), "outside"],
  [rational(1, [1, 2], [4, 1]), "inside"],
  [whole(3, 1, 2), "outside"],
  [[-1, 2, -3], "window"],
  [rational(1, [-1, 2], [7, 2]), "outside"],
  [rational(-1, [-3, 2], [5, 2]), "inside"],
  [[-1, -4, -4], "window"],
];

const SIGN_WORD = { gt: "positivo", lt: "negativo" } as const;

const signSteps = (
  trinomial: Trinomial,
  mode: SignMode
): readonly StepSpec[] => {
  const zeros = solve(trinomial);
  const positive = trinomial[0] > 0;
  const inner = positive ? "lt" : "gt";
  const outer = positive ? "gt" : "lt";

  if (mode === "window") {
    return [
      ask("Δ =", discriminant(trinomial)),
      ask(
        "Quanti numeri interi da −5 a 5 rendono il trinomio positivo?",
        countOf(integers(-5, 5), (x) => valueAt(trinomial, x) > 0)
      ),
    ];
  }

  const witness =
    mode === "inside"
      ? ask(
          `Quanti numeri interi rendono il trinomio ${SIGN_WORD[inner]}?`,
          countOf(EVERY_INTEGER, (x) => holds(valueAt(trinomial, x), inner))
        )
      : ask(
          `Il più piccolo intero positivo che rende il trinomio ${SIGN_WORD[outer]}`,
          smallestPositive((x) => holds(valueAt(trinomial, x), outer))
        );

  return [
    ask("Zero più piccolo", zeros[0] ?? 0),
    ask("Zero più grande", zeros.at(-1) ?? 0),
    witness,
  ];
};

const segnoTrinomio = skill({
  after: [INTERSEZIONI],
  contains: [[FORMULA, 0.5]],
  example: {
    prompt: [
      text("Studia il segno del trinomio."),
      formula("-2x^{2} + 5x + 3"),
    ],
    steps: [
      [
        text("Trova gli zeri. Cambia i segni dell’equazione per comodità."),
        formula(
          "2x^{2} - 5x - 3 = 0 \\qquad \\Delta = 49 \\qquad x = \\frac{5 \\pm 7}{4}"
        ),
      ],
      [text("Gli zeri."), formula("x_{1} = -\\frac{1}{2} \\qquad x_{2} = 3")],
      [
        text(
          "Nel trinomio di partenza a = −2 è negativo. Fuori dagli zeri il trinomio ha il segno di a: negativo. Tra gli zeri ha il segno opposto: positivo."
        ),
        formula("-\\frac{1}{2} < x < 3:\\ \\text{positivo}"),
      ],
      [
        text(
          "I numeri interi che lo rendono positivo sono 0, 1 e 2. Sono tre."
        ),
      ],
    ],
  },
  id: SEGNO,
  lesson: [
    text(
      "Studiare il segno di un trinomio vuol dire trovare per quali x è positivo, nullo o negativo. Pensa alla parabola y = ax² + bx + c: sopra l’asse x il trinomio è positivo, sotto è negativo."
    ),
    text(
      "Caso Δ > 0, con zeri x₁ minore di x₂. Il trinomio ha il segno di a all’esterno degli zeri. Ha il segno opposto all’interno, cioè tra x₁ e x₂."
    ),
    text(
      "Esempio: x² − 4x + 3 ha zeri 1 e 3, e a = 1 è positivo. Fuori dagli zeri è positivo, tra gli zeri è negativo, in 1 e in 3 vale 0."
    ),
    formula("x < 1:\\ + \\qquad 1 < x < 3:\\ - \\qquad x > 3:\\ +"),
    text(
      "Caso Δ = 0. Il trinomio ha il segno di a per ogni x, tranne nello zero, dove vale 0. Esempio: x² − 2x + 1 = (x − 1)² è positivo per ogni x diverso da 1."
    ),
    text(
      "Caso Δ < 0. Il trinomio ha il segno di a per ogni x e non si annulla mai. Esempio: x² + 1 è sempre positivo."
    ),
    text(
      "Regola unica: il trinomio ha sempre il segno di a, tranne tra gli zeri, quando ci sono."
    ),
    text(
      "Con a negativo tutto si ribalta: −x² + 4 è positivo tra −2 e 2 e negativo fuori."
    ),
  ],
  needs: [FORMULA, DISCRIMINANTE, "mat.e.intervalli"],
  problems: ramp(signEntries, ([trinomial, mode]) => ({
    prompt: [
      text("Studia il segno del trinomio."),
      formula(polyTex(trinomial)),
    ],
    steps: signSteps(trinomial, mode),
  })),
  title: "Il segno del trinomio",
  unit: UNIT,
});

/* ---------------------------------------------------------- disequazioni */

/** `right` is what the learner first has to move to the left side. */
interface Inequality {
  readonly trinomial: Trinomial;
  readonly relation: Relation;
  readonly right?: Trinomial;
}

const inequalityEntries: readonly Inequality[] = [
  { relation: "lt", trinomial: whole(1, 1, 4) },
  { relation: "gt", trinomial: whole(1, -2, 3) },
  { relation: "le", trinomial: whole(1, -4, 0) },
  { relation: "ge", trinomial: whole(1, 2, 5) },
  { relation: "lt", trinomial: whole(1, -3, 3) },
  { relation: "gt", trinomial: whole(1, -1, 6) },
  { relation: "gt", trinomial: whole(-1, 1, 5) },
  { relation: "le", trinomial: whole(-1, -2, 2) },
  { relation: "le", trinomial: rational(1, [1, 2], [3, 1]) },
  { relation: "gt", trinomial: rational(1, [-3, 2], [2, 1]) },
  { relation: "gt", right: [0, 0, 10], trinomial: whole(1, -2, 5) },
  { relation: "ge", trinomial: whole(-2, -1, 3) },
  { relation: "le", right: [0, 2, 15], trinomial: whole(1, -3, 5) },
  { relation: "lt", right: [0, 11, 0], trinomial: rational(1, [1, 2], [5, 1]) },
];

const disequazioni = skill({
  after: ["mat.e.disequazioni-verso"],
  contains: [
    [SEGNO, 0.8],
    [FORMULA, 0.5],
  ],
  example: {
    prompt: [formula("2x^{2} - 3x - 2 \\ge 0")],
    steps: [
      [
        text("Trova gli zeri del trinomio."),
        formula(
          "\\Delta = 9 + 16 = 25 \\qquad x = \\frac{3 \\pm 5}{4} \\qquad x_{1} = -\\frac{1}{2},\\ x_{2} = 2"
        ),
      ],
      [
        text(
          "a = 2 è positivo: il trinomio è positivo fuori dagli zeri e negativo dentro. La disequazione chiede la zona positiva."
        ),
      ],
      [
        text("C’è l’uguale, quindi gli zeri sono compresi."),
        formula("x \\le -\\frac{1}{2} \\quad \\text{oppure} \\quad x \\ge 2"),
      ],
    ],
  },
  id: DISEQUAZIONI,
  lesson: [
    text(
      "Una disequazione di secondo grado chiede per quali x un trinomio è maggiore o minore di 0. Si risolve con lo studio del segno."
    ),
    text(
      "Passi. 1. Porta tutto a sinistra, con 0 a destra. 2. Trova gli zeri del trinomio. 3. Usa la regola: segno di a fuori dagli zeri, segno opposto dentro. 4. Scegli la zona che la disequazione chiede."
    ),
    text(
      "Esempio: x² − 4x + 3 < 0. Gli zeri sono 1 e 3, e a è positivo. Il trinomio è negativo tra gli zeri."
    ),
    formula("1 < x < 3"),
    text(
      "Esempio: x² − 4x + 3 > 0. Ora serve la zona positiva, che sta fuori dagli zeri. Le soluzioni sono due semirette."
    ),
    formula("x < 1 \\quad \\text{oppure} \\quad x > 3"),
    text(
      "Con ≤ oppure ≥ anche gli zeri sono soluzioni. Con < oppure > gli zeri sono esclusi."
    ),
    text(
      "Se a è negativo puoi cambiare tutti i segni e il verso: −x² + 4 > 0 diventa x² − 4 < 0. Poi procedi come sempre."
    ),
    text(
      "Errore tipico: trattarla come un’equazione. Da x² > 4 non segue solo x > 2. Le soluzioni sono x < −2 oppure x > 2."
    ),
  ],
  needs: [SEGNO],
  problems: ramp(inequalityEntries, (entry) => {
    const zeros = solve(entry.trinomial);

    const test = (x: number) =>
      holds(valueAt(entry.trinomial, x), entry.relation);

    const bounded = !test(1000);

    return {
      prompt: [
        text("Risolvi la disequazione."),
        formula(
          sidesTex(
            entry.trinomial,
            entry.right ?? [0],
            RELATION_TEX[entry.relation]
          )
        ),
      ],
      steps: [
        ask("Zero più piccolo del trinomio", zeros[0] ?? 0),
        ask("Zero più grande del trinomio", zeros.at(-1) ?? 0),
        bounded
          ? ask(
              "Quanti numeri interi sono soluzioni?",
              countOf(EVERY_INTEGER, test)
            )
          : ask(
              "Il più piccolo intero positivo che è soluzione",
              smallestPositive(test)
            ),
      ],
    };
  }),
  title: "Disequazioni di secondo grado",
  unit: UNIT,
});

/* ----------------------------------------------------- disequazioni-casi */

const flatEntries: readonly (readonly [Trinomial, Relation])[] = [
  [[1, 0, 3], "gt"],
  [[1, 0, 4], "lt"],
  [[1, -4, 4], "gt"],
  [[1, 4, 4], "ge"],
  [[1, -8, 16], "le"],
  [[1, -10, 25], "lt"],
  [[1, 2, 3], "gt"],
  [[1, -4, 5], "le"],
  [[-1, 2, -1], "lt"],
  [[-1, 0, -9], "ge"],
  [[4, -12, 9], "gt"],
  [[-1, 4, -5], "lt"],
  [[9, 6, 1], "le"],
  [[-4, 4, -1], "ge"],
];

/**
 * The code of the answer when the trinomial has no two distinct zeros:
 * 0 no x, 1 one x, 2 every x but one, 3 every x.
 */
const answerCode = (trinomial: Trinomial, relation: Relation): number => {
  const hasZero = discriminant(trinomial) === 0;
  const wantsPositive = relation === "gt" || relation === "ge";
  const agrees = wantsPositive === trinomial[0] > 0;
  const strict = relation === "lt" || relation === "gt";

  if (agrees) {
    return strict && hasZero ? 2 : 3;
  }

  return !strict && hasZero ? 1 : 0;
};

const CODE_FOLLOW_UP: readonly (string | undefined)[] = [
  undefined,
  "L’unica soluzione: x =",
  "Il valore escluso: x =",
  undefined,
];

const flatExercise = ([trinomial, relation]: readonly [
  Trinomial,
  Relation,
]): Exercise => {
  const delta = discriminant(trinomial);
  const code = answerCode(trinomial, relation);
  const followUp = CODE_FOLLOW_UP[code];

  return {
    prompt: [
      text(
        "Risolvi la disequazione. Per il secondo passo scrivi 0 se nessun x è soluzione, 1 se un solo x, 2 se tutti gli x tranne uno, 3 se tutti gli x."
      ),
      formula(`${polyTex(trinomial)} ${RELATION_TEX[relation]} 0`),
    ],
    steps: [
      ask("Δ =", delta),
      ask(
        "Codice della risposta",
        code,
        trapped(DELTA_NEGATIVO, delta < 0 ? 0 : undefined)
      ),
      ...(followUp === undefined
        ? []
        : [ask(followUp, solve(trinomial)[0] ?? 0)]),
    ],
  };
};

const casi = skill({
  contains: [[DISCRIMINANTE, 0.6]],
  example: {
    prompt: [formula("-x^{2} + 6x - 9 \\ge 0")],
    steps: [
      [
        text("Cambia tutti i segni e il verso."),
        formula("x^{2} - 6x + 9 \\le 0"),
      ],
      [
        text("Calcola Δ: è 0. Il trinomio è un quadrato."),
        formula("\\Delta = 36 - 36 = 0 \\qquad x^{2} - 6x + 9 = (x - 3)^{2}"),
      ],
      [
        text(
          "Un quadrato non è mai negativo. Può solo essere uguale a 0, e lo è per x = 3."
        ),
        formula("(x - 3)^{2} \\le 0 \\quad\\rightarrow\\quad x = 3"),
      ],
      [text("C’è un solo x che è soluzione: il codice è 1.")],
    ],
  },
  id: CASI,
  lesson: [
    text(
      "Quando Δ = 0 oppure Δ < 0 non ci sono due zeri distinti. Il trinomio ha il segno di a per ogni x; al massimo si annulla in un punto."
    ),
    text(
      "Caso Δ < 0 con a positivo: il trinomio è sempre positivo. Quindi x² + 1 > 0 vale per ogni x, mentre x² + 1 < 0 non vale mai."
    ),
    text(
      "Caso Δ = 0 con a positivo: il trinomio è un quadrato. È positivo per ogni x, tranne nello zero, dove vale 0. Guarda (x − 1)² con i quattro versi."
    ),
    formula(
      "\\begin{array}{ll} (x - 1)^{2} > 0 & x \\neq 1 \\\\ (x - 1)^{2} \\ge 0 & \\text{ogni } x \\\\ (x - 1)^{2} < 0 & \\text{nessun } x \\\\ (x - 1)^{2} \\le 0 & x = 1 \\end{array}"
    ),
    text(
      "Se a è negativo cambia tutti i segni e il verso, poi ragiona come sopra."
    ),
    text(
      "Errore tipico: pensare che Δ < 0 voglia dire «nessuna soluzione». Vale per l’equazione, non per la disequazione: x² + 1 > 0 è vera per tutti gli x."
    ),
    text(
      "Negli esercizi rispondi con un codice: 0 se nessun x è soluzione, 1 se un solo x, 2 se tutti gli x tranne uno, 3 se tutti gli x."
    ),
  ],
  misconceptions: [
    {
      answer: 10,
      description:
        "Con Δ negativo concludi che la disequazione non ha soluzioni, come per l’equazione",
      id: DELTA_NEGATIVO,
      note: "Δ < 0 dice solo che il trinomio non si annulla mai. Il suo segno è quello di a per ogni x: x² + 1 è sempre positivo, quindi x² + 1 > 0 vale sempre.",
      question: "Quanti numeri interi da 1 a 10 sono soluzioni di x² + 1 > 0?",
    },
  ],
  needs: [DISEQUAZIONI, DISCRIMINANTE],
  problems: ramp(flatEntries, flatExercise),
  title: "Disequazioni con discriminante nullo o negativo",
  unit: UNIT,
});

/* ------------------------------------------------- disequazioni-prodotto */

/** A product of factors compared with 0; `expanded` shows it multiplied out. */
interface ProductEntry {
  readonly factors: readonly Poly[];
  readonly relation: Relation;
  readonly expanded?: true;
}

const productEntries: readonly ProductEntry[] = [
  {
    factors: [
      [1, -1],
      [1, -3],
    ],
    relation: "gt",
  },
  {
    factors: [
      [1, 2],
      [1, -4],
    ],
    relation: "le",
  },
  {
    factors: [
      [1, 0],
      [1, -2],
      [1, 3],
    ],
    relation: "gt",
  },
  {
    factors: [
      [1, 1],
      [-1, 3],
    ],
    relation: "gt",
  },
  {
    factors: [
      [1, -1],
      [1, -2],
      [1, -5],
    ],
    relation: "lt",
  },
  {
    factors: [
      [2, -1],
      [1, 4],
    ],
    relation: "ge",
  },
  {
    factors: [
      [1, 0, 1],
      [1, -2],
    ],
    relation: "gt",
  },
  {
    factors: [
      [1, 0, -4],
      [1, -5],
    ],
    relation: "ge",
  },
  {
    factors: [
      [1, -1],
      [1, -1],
      [1, -4],
    ],
    relation: "lt",
  },
  {
    factors: [
      [-1, 0, 4],
      [1, 1],
    ],
    relation: "gt",
  },
  {
    expanded: true,
    factors: [
      [1, 0],
      [1, -3],
      [1, 3],
    ],
    relation: "gt",
  },
  {
    expanded: true,
    factors: [
      [1, 0],
      [1, -4],
      [1, 2],
    ],
    relation: "le",
  },
  {
    expanded: true,
    factors: [
      [1, -1],
      [1, 0, -4],
    ],
    relation: "gt",
  },
];

const factorTex = (factor: Poly): string =>
  factor.length === 2 && factor[1] === 0 && factor[0] === 1
    ? "x"
    : `(${tidyTex(factor)})`;

/** A product as it is written by hand: equal factors become a power. */
const productTex = (factors: readonly Poly[]): string => {
  const written = factors.map(factorTex);

  return [...new Set(written)]
    .map((entry) => {
      const times = written.filter((other) => other === entry).length;

      return times === 1 ? entry : `${entry}^{${times}}`;
    })
    .join("");
};

const productValue = (factors: readonly Poly[], x: number): number => {
  let result = 1;

  for (const factor of factors) {
    result *= valueAt(factor, x);
  }

  return result;
};

/** Each factor with a negative leading coefficient read as its opposite. */
const misread = (factors: readonly Poly[]): readonly Poly[] =>
  factors.map((factor) => ((factor[0] ?? 0) < 0 ? scale(factor, -1) : factor));

const WINDOW_QUESTION = "Quanti numeri interi da −6 a 6 sono soluzioni?";

const prodotto = skill({
  after: ["mat.f.combinata"],
  contains: [[DISEQUAZIONI, 0.5]],
  example: {
    prompt: [formula("x(x - 3)(x + 1) \\le 0")],
    steps: [
      [
        text(
          "Segno dei fattori: x è positivo per x > 0, x − 3 per x > 3, x + 1 per x > −1. I punti di confine sono −1, 0 e 3."
        ),
      ],
      [
        text("Fai lo schema: in ogni intervallo conta i segni meno."),
        formula(
          "\\begin{array}{c|cccc} & x<-1 & -1<x<0 & 0<x<3 & x>3 \\\\ \\hline x & - & - & + & + \\\\ x-3 & - & - & - & + \\\\ x+1 & - & + & + & + \\\\ \\hline \\text{prodotto} & - & + & - & + \\end{array}"
        ),
      ],
      [
        text(
          "Serve il prodotto negativo o nullo. C’è l’uguale: i punti di confine sono compresi."
        ),
        formula("x \\le -1 \\quad \\text{oppure} \\quad 0 \\le x \\le 3"),
      ],
    ],
  },
  id: PRODOTTO,
  lesson: [
    text(
      "Per il segno di un prodotto non serve moltiplicare. Basta il segno di ogni fattore e la regola dei segni."
    ),
    text(
      "Schema dei segni. 1. Per ogni fattore trova dove si annulla e dove è positivo. 2. Scrivi una riga per ogni fattore. 3. In ogni intervallo conta i segni meno: un numero pari dà più, un numero dispari dà meno."
    ),
    text(
      "Esempio: (x − 1)(x + 2) > 0. Il fattore x − 1 è positivo per x > 1. Il fattore x + 2 è positivo per x > −2. I punti di confine sono −2 e 1."
    ),
    formula(
      "\\begin{array}{c|ccc} & x<-2 & -2<x<1 & x>1 \\\\ \\hline x-1 & - & - & + \\\\ x+2 & - & + & + \\\\ \\hline \\text{prodotto} & + & - & + \\end{array}"
    ),
    text("Il prodotto è positivo per x < −2 oppure per x > 1."),
    text(
      "Un fattore sempre positivo, come x² + 1, non cambia il segno: puoi ignorarlo. Un quadrato come (x − 3)² non cambia il segno ma si annulla in 3: controlla quel punto a parte."
    ),
    text(
      "Attenzione ai fattori con la x negativa: 3 − x è positivo per x < 3, non per x > 3."
    ),
    text(
      "Una disequazione di grado superiore al secondo si risolve allo stesso modo. Prima scomponi il polinomio in fattori, poi fai lo schema. Esempio: x³ − 4x = x(x − 2)(x + 2)."
    ),
  ],
  misconceptions: [
    {
      answer: 2,
      description:
        "Tratti un fattore come 3 − x come se fosse positivo a destra del suo zero",
      id: FATTORE_NEGATIVO,
      note: "3 − x è positivo quando x è minore di 3. Tra i numeri da 1 a 5 lo rendono positivo solo 1 e 2.",
      question: "Quanti numeri interi da 1 a 5 rendono positivo 3 − x?",
    },
  ],
  needs: [DISEQUAZIONI, "mat.e.disequazioni"],
  problems: ramp(productEntries, (entry) => {
    const shown =
      entry.expanded === true
        ? polyTex(expand(entry.factors))
        : productTex(entry.factors);

    const countWith = (factors: readonly Poly[]) =>
      countOf(WINDOW, (x) => holds(productValue(factors, x), entry.relation));

    return {
      prompt: [
        text(
          entry.expanded === true
            ? "Scomponi il polinomio in fattori, poi risolvi la disequazione con lo schema dei segni."
            : "Risolvi la disequazione con lo schema dei segni."
        ),
        formula(`${shown} ${RELATION_TEX[entry.relation]} 0`),
      ],
      steps: [
        ...boundarySteps(rootsOf(entry.factors)),
        ask(
          WINDOW_QUESTION,
          countWith(entry.factors),
          trapped(FATTORE_NEGATIVO, countWith(misread(entry.factors)))
        ),
      ],
    };
  }),
  title: "Segno di un prodotto e grado superiore",
  unit: UNIT,
});

/* --------------------------------------------------- disequazioni-fratte */

/** A fraction of products compared with `bound`, which is 0 when left out. */
interface FractionEntry {
  readonly top: readonly Poly[];
  readonly bottom: readonly Poly[];
  readonly relation: Relation;
  readonly bound?: number;
}

const fractionEntries: readonly FractionEntry[] = [
  { bottom: [[1, 2]], relation: "gt", top: [[1, -3]] },
  { bottom: [[1, -1]], relation: "lt", top: [[1, 3]] },
  { bottom: [[1, 2]], relation: "le", top: [[1, -4]] },
  { bottom: [[1, -3]], relation: "ge", top: [[2, -1]] },
  { bottom: [[-1, 5]], relation: "gt", top: [[1, 1]] },
  { bottom: [[1, 0, -4]], relation: "gt", top: [[1, 0]] },
  { bottom: [[1, -1]], relation: "le", top: [[1, 0, -9]] },
  { bottom: [[1, -2]], relation: "lt", top: [[1, 0, 1]] },
  { bottom: [[1, 2]], relation: "gt", top: [[1, -5, 4]] },
  {
    bottom: [[1, -4]],
    relation: "ge",
    top: [
      [1, -1],
      [1, 2],
    ],
  },
  { bottom: [[1, -1]], bound: 2, relation: "gt", top: [[1, 3]] },
  { bottom: [[1, -2]], bound: 1, relation: "le", top: [[2, 1]] },
  { bottom: [[1, -2]], bound: 1, relation: "lt", top: [[3]] },
];

const partTex = (factors: readonly Poly[]): string =>
  factors.length === 1 ? tidyTex(factors[0] ?? [0]) : productTex(factors);

const fratte = skill({
  after: ["mat.f.somma", "mat.f.equazioni-fratte"],
  contains: [[PRODOTTO, 0.6]],
  example: {
    prompt: [formula("\\frac{x + 4}{x - 1} \\le 2")],
    steps: [
      [
        text("Porta il 2 a sinistra e fai il denominatore comune."),
        formula(
          "\\frac{x + 4 - 2(x - 1)}{x - 1} \\le 0 \\quad\\rightarrow\\quad \\frac{6 - x}{x - 1} \\le 0"
        ),
      ],
      [
        text(
          "Segni: il numeratore 6 − x è positivo per x < 6. Il denominatore x − 1 è positivo per x > 1. Punti di confine: 1 e 6."
        ),
        formula(
          "\\begin{array}{c|ccc} & x<1 & 1<x<6 & x>6 \\\\ \\hline 6-x & + & + & - \\\\ x-1 & - & + & + \\\\ \\hline \\text{frazione} & - & + & - \\end{array}"
        ),
      ],
      [
        text(
          "Serve la frazione negativa o nulla. Il 6 annulla il numeratore: è compreso. L’1 annulla il denominatore: è escluso."
        ),
        formula("x < 1 \\quad \\text{oppure} \\quad x \\ge 6"),
      ],
    ],
  },
  id: FRATTE,
  lesson: [
    text(
      "Una disequazione fratta ha l’incognita al denominatore. Si porta nella forma N(x)/D(x) > 0, o con un altro verso, e si studia il segno della frazione."
    ),
    text(
      "Il segno di un quoziente segue la regola dei segni, come un prodotto. Quindi si fa lo schema: una riga per il numeratore, una per il denominatore."
    ),
    text(
      "Differenza importante: il denominatore non può valere 0. I suoi zeri non sono mai soluzioni, neanche con ≤ o ≥. Gli zeri del numeratore invece sono soluzioni, se c’è l’uguale."
    ),
    text(
      "Esempio: (x − 2)/(x + 1) ≥ 0. Il numeratore è positivo per x > 2, il denominatore per x > −1. La frazione è positiva fuori da −1 e 2."
    ),
    formula("x < -1 \\quad \\text{oppure} \\quad x \\ge 2"),
    text(
      "Errore grave: moltiplicare per il denominatore per toglierlo. Non conosci il suo segno, quindi non sai se il verso cambia. In un’equazione fratta si può fare, in una disequazione no."
    ),
    text(
      "Se a destra non c’è 0, porta tutto a sinistra e fai il denominatore comune. Poi studia il segno."
    ),
    formula(
      "\\frac{1}{x} < 1 \\quad\\rightarrow\\quad \\frac{1 - x}{x} < 0 \\quad\\rightarrow\\quad x < 0 \\ \\text{ oppure } \\ x > 1"
    ),
  ],
  misconceptions: [
    {
      answer: 10,
      description:
        "Moltiplichi la disequazione per il denominatore, senza sapere se è positivo o negativo",
      id: MOLTIPLICA,
      note: "Porta tutto a sinistra: 2/x − 1 < 0, cioè (2 − x)/x < 0. Le soluzioni sono x < 0 oppure x > 2: i sei interi negativi e 3, 4, 5, 6.",
      question: "Quanti numeri interi da −6 a 6 sono soluzioni di 2/x < 1?",
    },
  ],
  needs: [PRODOTTO, "mat.f.condizioni"],
  problems: ramp(fractionEntries, (entry) => {
    const bound = entry.bound ?? 0;
    const top = expand(entry.top);
    const bottom = expand(entry.bottom);
    const numerator = subtractPolys(top, scale(bottom, bound));

    const test = (x: number) =>
      valueAt(bottom, x) !== 0 &&
      holds(valueAt(top, x) / valueAt(bottom, x), entry.relation, bound);

    const naive = (x: number) =>
      holds(valueAt(top, x), entry.relation, bound * valueAt(bottom, x));

    return {
      prompt: [
        text(
          bound === 0
            ? "Risolvi la disequazione fratta con lo schema dei segni."
            : "Porta tutto a sinistra, poi risolvi la disequazione fratta con lo schema dei segni."
        ),
        formula(
          `\\frac{${partTex(entry.top)}}{${partTex(entry.bottom)}} ${RELATION_TEX[entry.relation]} ${bound}`
        ),
      ],
      steps: [
        ...boundarySteps(
          ascending([...realRoots(numerator), ...rootsOf(entry.bottom)])
        ),
        ask(
          WINDOW_QUESTION,
          countOf(WINDOW, test),
          trapped(MOLTIPLICA, bound === 0 ? undefined : countOf(WINDOW, naive))
        ),
      ],
    };
  }),
  title: "Disequazioni fratte",
  unit: UNIT,
});

/* -------------------------------------------------- sistemi-disequazioni */

type Condition = readonly [Poly, Relation];

const systemEntries: readonly (readonly Condition[])[] = [
  [
    [[1, 0, -4], "lt"],
    [[1, 0], "gt"],
  ],
  [
    [[1, 0, -9], "le"],
    [[1, -1], "ge"],
  ],
  [
    [[1, -5, 4], "lt"],
    [[1, -2], "gt"],
  ],
  [
    [[1, 0, -4], "gt"],
    [[1, -1], "gt"],
  ],
  [
    [[1, 0, -1], "lt"],
    [[1, -3], "gt"],
  ],
  [
    [[1, 1, -6], "lt"],
    [[2, 1], "ge"],
  ],
  [
    [[1, 0, -9], "gt"],
    [[1, -1], "lt"],
  ],
  [
    [[1, -6, 5], "lt"],
    [[1, 0, -9], "gt"],
  ],
  [
    [[1, 0, 1], "gt"],
    [[1, -3, 0], "lt"],
  ],
  [
    [[1, -4, 0], "ge"],
    [[1, 0, -25], "lt"],
  ],
  [
    [[1, -4, 4], "gt"],
    [[1, 0, -16], "le"],
  ],
  [
    [[1, -1, -12], "le"],
    [[1, -2, 0], "gt"],
  ],
  [
    [[2, -5, -3], "lt"],
    [[1, 0, -4], "ge"],
  ],
  [
    [[1, -7, 10], "ge"],
    [[1, -1], "gt"],
    [[1, -6], "lt"],
  ],
];

const systemTex = (conditions: readonly Condition[]): string =>
  `\\begin{cases} ${conditions
    .map(([poly, relation]) => `${polyTex(poly)} ${RELATION_TEX[relation]} 0`)
    .join(" \\\\ ")} \\end{cases}`;

const systemSteps = (conditions: readonly Condition[]): readonly StepSpec[] => {
  const test = (x: number) =>
    conditions.every(([poly, relation]) => holds(valueAt(poly, x), relation));

  const points = ascending(conditions.flatMap(([poly]) => realRoots(poly)));
  const first = points[0] ?? 0;
  const last = points.at(-1) ?? 0;
  const solutions = EVERY_INTEGER.filter(test);

  if (test(last + 1)) {
    return [
      ask("Estremo della soluzione", last),
      ask("Il più piccolo intero che è soluzione", solutions[0] ?? 0),
    ];
  }

  if (test(first - 1)) {
    return [
      ask("Estremo della soluzione", first),
      ask("Il più grande intero che è soluzione", solutions.at(-1) ?? 0),
    ];
  }

  // The pieces of the solution lie between neighbouring boundary points.
  const pieces = points
    .slice(1)
    .map((point, index): Pair => [points[index] ?? point, point])
    .filter(([low, high]) => test((low + high) / 2));

  const count = ask("Quanti numeri interi sono soluzioni?", solutions.length);

  if (pieces.length === 0) {
    return [count];
  }

  return [
    ask("Estremo più piccolo della soluzione", pieces[0]?.[0] ?? 0),
    ask("Estremo più grande della soluzione", pieces.at(-1)?.[1] ?? 0),
    count,
  ];
};

const sistemi = skill({
  after: [CASI],
  contains: [[DISEQUAZIONI, 0.8]],
  example: {
    prompt: [
      formula(
        "\\begin{cases} x^{2} - 3x - 4 \\le 0 \\\\ x^{2} - 1 > 0 \\end{cases}"
      ),
    ],
    steps: [
      [
        text(
          "Prima disequazione: zeri −1 e 4, a positivo, serve la zona negativa con gli estremi."
        ),
        formula("-1 \\le x \\le 4"),
      ],
      [
        text("Seconda disequazione: zeri −1 e 1, serve la zona positiva."),
        formula("x < -1 \\quad \\text{oppure} \\quad x > 1"),
      ],
      [
        text(
          "Cerca la zona comune. A sinistra di −1 la prima non vale. Il punto −1 non va bene per la seconda. Resta il tratto da 1 a 4."
        ),
        formula("1 < x \\le 4"),
      ],
    ],
  },
  id: SISTEMI,
  lesson: [
    text(
      "Un sistema di disequazioni chiede gli x che soddisfano tutte le disequazioni insieme. Lo hai già fatto con le disequazioni lineari: ora una o più sono di secondo grado."
    ),
    text(
      "Metodo. 1. Risolvi ogni disequazione per conto suo. 2. Disegna le soluzioni su righe parallele, una per disequazione. 3. Prendi solo le zone in cui tutte le righe sono segnate: è l’intersezione."
    ),
    formula("\\begin{cases} x^{2} - 4 < 0 \\\\ x - 1 > 0 \\end{cases}"),
    text(
      "La prima dà −2 < x < 2. La seconda dà x > 1. La zona comune è 1 < x < 2."
    ),
    text(
      "Non confondere questo schema con lo schema dei segni. Qui non si moltiplicano segni: si cercano le zone comuni."
    ),
    text(
      "Se non c’è nessuna zona comune, il sistema è impossibile. Se la soluzione di una disequazione è fatta di due pezzi, anche l’intersezione può avere due pezzi."
    ),
    text(
      "Attenzione agli estremi: un estremo fa parte della soluzione solo se soddisfa tutte le disequazioni."
    ),
  ],
  needs: [DISEQUAZIONI, "mat.e.sistemi-disequazioni"],
  problems: ramp(systemEntries, (conditions) => ({
    prompt: [text("Risolvi il sistema."), formula(systemTex(conditions))],
    steps: systemSteps(conditions),
  })),
  title: "Sistemi con disequazioni di secondo grado",
  unit: UNIT,
});

/* -------------------------------------------------------- grado-superiore */

/** An equation as a product of factors; `viaSquare` marks a biquadratic one. */
interface HigherEntry {
  readonly factors: readonly Poly[];
  readonly viaSquare?: true;
}

const higherEntries: readonly HigherEntry[] = [
  {
    factors: [
      [1, 0],
      [1, -4],
      [1, 4],
    ],
  },
  {
    factors: [
      [1, 0],
      [1, -2],
      [1, -3],
    ],
  },
  { factors: [[1, 0, 0, -27]] },
  { factors: [[1, 0, 0, 8]] },
  { factors: [[1, 0, 0, 0, -16]] },
  {
    factors: [
      [1, 0, -1],
      [1, 0, -4],
    ],
    viaSquare: true,
  },
  {
    factors: [
      [1, 0, -4],
      [1, 0, -9],
    ],
    viaSquare: true,
  },
  {
    factors: [
      [1, 0, -4],
      [1, 0, 1],
    ],
    viaSquare: true,
  },
  {
    factors: [
      [1, 2],
      [1, 0, -9],
    ],
  },
  {
    factors: [
      [1, 0, 1],
      [1, 0, 4],
    ],
    viaSquare: true,
  },
  {
    factors: [
      [1, -1],
      [1, -2],
      [1, -3],
    ],
  },
  {
    factors: [
      [1, -1],
      [1, -2],
      [1, 3],
    ],
  },
  {
    factors: [
      [2, -1],
      [1, 0, -4],
    ],
  },
  {
    factors: [
      [1, 0, 0, -1],
      [1, 0, 0, -8],
    ],
  },
];

const higherSteps = (entry: HigherEntry): readonly StepSpec[] => {
  const roots = rootsOf(entry.factors);
  const count = ask("Quante soluzioni reali distinte ha?", roots.length);
  const low = roots[0] ?? 0;
  const high = roots.at(-1) ?? 0;

  if (roots.length === 0) {
    return [count];
  }

  if (roots.length === 1) {
    return [count, ask("x =", low)];
  }

  return [
    count,
    ask("Soluzione più piccola", low),
    ask(
      "Soluzione più grande",
      high,
      trapped(FERMO_A_T, entry.viaSquare === true ? high * high : undefined)
    ),
  ];
};

const gradoSuperiore = skill({
  after: ["mat.f.resto", "mat.f.combinata"],
  contains: [[FORMULA, 0.4]],
  example: {
    prompt: [formula("x^{4} - 7x^{2} - 18 = 0")],
    steps: [
      [text("È biquadratica. Poni t = x²."), formula("t^{2} - 7t - 18 = 0")],
      [
        text("Risolvi in t."),
        formula(
          "\\Delta = 49 + 72 = 121 \\qquad t = \\frac{7 \\pm 11}{2} \\qquad t = 9,\\ t = -2"
        ),
      ],
      [
        text("Torna a x. Da t = 9 hai due soluzioni. Da t = −2 nessuna."),
        formula(
          "x^{2} = 9 \\ \\rightarrow\\ x = \\pm 3 \\qquad x^{2} = -2 \\ \\rightarrow\\ \\text{impossibile}"
        ),
      ],
      [text("L’equazione ha due soluzioni reali: −3 e 3.")],
    ],
  },
  id: GRADO_SUPERIORE,
  lesson: [
    text(
      "Per le equazioni di grado superiore al secondo non c’è una formula comoda. L’idea è riportarle a equazioni di primo e di secondo grado. Ci sono tre strade."
    ),
    text(
      "Strada 1, scomporre. Porta tutto a sinistra, scomponi in fattori e usa la legge di annullamento del prodotto. Per scomporre usa raccoglimento, prodotti notevoli o la regola di Ruffini."
    ),
    formula(
      "x^{3} - 4x = 0 \\quad\\rightarrow\\quad x(x - 2)(x + 2) = 0 \\quad\\rightarrow\\quad x = 0,\\ x = 2,\\ x = -2"
    ),
    text(
      "Strada 2, equazioni binomie: una potenza di x uguale a un numero k. Con esponente dispari c’è una sola soluzione reale. Con esponente pari ci sono due soluzioni opposte se k > 0, nessuna se k < 0."
    ),
    formula(
      "x^{3} = 8 \\ \\rightarrow\\ x = 2 \\qquad x^{4} = 81 \\ \\rightarrow\\ x = \\pm 3 \\qquad x^{4} = -1 \\ \\rightarrow\\ \\text{impossibile}"
    ),
    text(
      "Strada 3, equazioni biquadratiche: hanno solo x⁴, x² e il termine noto. Poni t = x² e risolvi l’equazione di secondo grado in t. Poi risolvi x² = t per ogni valore trovato."
    ),
    formula(
      "x^{4} - 10x^{2} + 9 = 0 \\quad\\rightarrow\\quad t^{2} - 10t + 9 = 0 \\quad\\rightarrow\\quad t = 1,\\ t = 9 \\quad\\rightarrow\\quad x = \\pm 1,\\ x = \\pm 3"
    ),
    text(
      "Non fermarti a t: le soluzioni sono gli x. Un valore negativo di t non dà soluzioni reali, perché x² non è mai negativo."
    ),
    text(
      "La stessa idea vale con x⁶ e x³: poni t = x³. In ogni caso un’equazione di grado n ha al massimo n soluzioni reali."
    ),
  ],
  misconceptions: [
    {
      answer: 4,
      description:
        "In un’equazione biquadratica ti fermi ai valori di t e li dai come soluzioni",
      id: FERMO_A_T,
      note: "t è x², non x. Da t = 1 e t = 16 si ottiene x = ±1 e x = ±4: la soluzione più grande è 4, non 16.",
      question: "Qual è la soluzione più grande di x⁴ − 17x² + 16 = 0?",
    },
  ],
  needs: [FORMULA, PURE, "mat.f.annullamento"],
  problems: ramp(higherEntries, (entry) => ({
    prompt: [
      text("Risolvi l’equazione."),
      formula(`${polyTex(expand(entry.factors))} = 0`),
    ],
    steps: higherSteps(entry),
  })),
  title: "Equazioni di grado superiore al secondo",
  unit: UNIT,
});

/* ----------------------------------------------------------- irrazionali */

/** √radicand = right; with `bothRoots` the right side is under a root too. */
interface RootEntry {
  readonly radicand: Poly;
  readonly right: Poly;
  readonly bothRoots?: true;
}

const rootEntries: readonly RootEntry[] = [
  { radicand: [1, 12], right: [1, 0] },
  { radicand: [2, 3], right: [1, 0] },
  { radicand: [1, 7], right: [1, 1] },
  { radicand: [-1, 5], right: [1, 1] },
  { radicand: [3, 1], right: [1, -1] },
  { radicand: [2, 0, -9], right: [1, 0] },
  { radicand: [1, 3, 0], right: [2] },
  { radicand: [2, -1], right: [1, -2] },
  { radicand: [1, 1], right: [1, -5] },
  { radicand: [6, 1], right: [2, -1] },
  { radicand: [1, 3], right: [-1, -1] },
  { radicand: [-5, 14], right: [1, -4] },
  { bothRoots: true, radicand: [1, 0, -1], right: [1, 5] },
  { bothRoots: true, radicand: [1, 0, -6], right: [1, 0] },
];

const rootSteps = (entry: RootEntry): readonly StepSpec[] => {
  const squared =
    entry.bothRoots === true
      ? entry.right
      : multiplyPolys(entry.right, entry.right);

  const candidates = solve(trinomialOf(subtractPolys(entry.radicand, squared)));

  const accepted = candidates.filter(
    (x) => valueAt(entry.right, x) >= 0 && valueAt(entry.radicand, x) >= 0
  );

  const rejected = candidates.filter((x) => !accepted.includes(x));
  const solution = accepted[0] ?? 0;

  return [
    ask("Candidata più piccola", candidates[0] ?? 0),
    ask("Candidata più grande", candidates.at(-1) ?? 0),
    ask(
      "Quante candidate superano la verifica?",
      accepted.length,
      trapped(SENZA_VERIFICA, candidates.length)
    ),
    ...(accepted.length === 1
      ? [
          ask(
            "Soluzione dell’equazione",
            solution,
            trapped(
              SCARTA_NEGATIVE,
              solution < 0 ? rejected.find((x) => x > 0) : undefined
            )
          ),
        ]
      : []),
  ];
};

const irrazionali = skill({
  after: ["mat.l.quadrato-binomio"],
  contains: [
    ["mat.k.equazioni-irrazionali", 0.6],
    [FORMULA, 0.5],
  ],
  example: {
    prompt: [formula("\\sqrt{2x + 5} = x + 1")],
    steps: [
      [
        text("La radice è già isolata. Eleva al quadrato i due membri."),
        formula("2x + 5 = (x + 1)^{2} = x^{2} + 2x + 1"),
      ],
      [
        text("Porta tutto da una parte e risolvi."),
        formula("x^{2} - 4 = 0 \\quad\\rightarrow\\quad x = 2,\\ x = -2"),
      ],
      [
        text("Verifica x = 2 nell’equazione di partenza."),
        formula("\\sqrt{9} = 3 \\qquad 2 + 1 = 3 \\qquad \\text{accettabile}"),
      ],
      [
        text("Verifica x = −2."),
        formula(
          "\\sqrt{1} = 1 \\qquad -2 + 1 = -1 \\qquad \\text{da scartare}"
        ),
      ],
      [text("L’equazione ha una sola soluzione: x = 2.")],
    ],
  },
  id: IRRAZIONALI,
  lesson: [
    text(
      "Un’equazione irrazionale ha l’incognita sotto radice. Hai già risolto quelle che portano a un’equazione di primo grado. Qui, dopo il quadrato, ne esce una di secondo grado."
    ),
    text(
      "Metodo. 1. Isola la radice da una parte. 2. Eleva al quadrato tutti e due i membri. 3. Risolvi l’equazione ottenuta. 4. Verifica ogni soluzione nell’equazione di partenza."
    ),
    text(
      "La verifica è obbligatoria. Elevare al quadrato può aggiungere soluzioni false, perché due numeri opposti hanno lo stesso quadrato."
    ),
    text(
      "Esempio: √(x + 2) = x. Al quadrato: x + 2 = x², cioè x² − x − 2 = 0, con soluzioni 2 e −1. Ora verifica."
    ),
    formula(
      "x = 2:\\ \\sqrt{4} = 2 \\ \\text{vero} \\qquad x = -1:\\ \\sqrt{1} = -1 \\ \\text{falso}"
    ),
    text(
      "Quindi 2 è accettabile e −1 va scartata. Una radice quadrata non è mai negativa: se il secondo membro viene negativo, la soluzione è falsa."
    ),
    text(
      "Non scartare una soluzione solo perché è negativa. Conta la verifica, non il segno di x."
    ),
    text(
      "Quando elevi al quadrato un binomio usa il prodotto notevole: (x − 1)² = x² − 2x + 1, non x² + 1."
    ),
  ],
  misconceptions: [
    {
      answer: 1,
      description:
        "Dopo aver elevato al quadrato tieni tutte le soluzioni, senza verificarle",
      id: SENZA_VERIFICA,
      note: "Il quadrato porta a x² − x − 2 = 0, con soluzioni 2 e −1. Ma per x = −1 la radice vale 1 e il secondo membro −1: resta solo x = 2.",
      question: "Quante soluzioni ha l’equazione √(x + 2) = x?",
    },
    {
      answer: -2,
      description: "Scarti la soluzione negativa senza fare la verifica",
      id: SCARTA_NEGATIVE,
      note: "Le candidate sono 3 e −2. Per x = −2: √4 = 2 e −x = 2, vero. Per x = 3: √9 = 3 ma −x = −3, falso. La soluzione è −2.",
      question: "Qual è la soluzione di √(x + 6) = −x?",
    },
  ],
  needs: ["mat.k.equazioni-irrazionali", FORMULA],
  problems: ramp(rootEntries, (entry) => ({
    prompt: [
      text(
        "Risolvi l’equazione. Le «candidate» sono le soluzioni dell’equazione che ottieni dopo aver elevato al quadrato."
      ),
      formula(
        entry.bothRoots === true
          ? `\\sqrt{${tidyTex(entry.radicand)}} = \\sqrt{${tidyTex(entry.right)}}`
          : `\\sqrt{${tidyTex(entry.radicand)}} = ${tidyTex(entry.right)}`
      ),
    ],
    steps: rootSteps(entry),
  })),
  title: "Equazioni irrazionali",
  unit: UNIT,
});

/* ------------------------------------------------------- valore-assoluto */

/** |inner| compared with a number. */
const absoluteEntries: readonly (readonly [Poly, Relation, number])[] = [
  [[1, 0], "lt", 3],
  [[1, 0], "ge", 2],
  [[1, -2], "lt", 4],
  [[1, 1], "le", 3],
  [[1, -3], "gt", 2],
  [[2, -1], "lt", 5],
  [[1, -1], "lt", -2],
  [[2, 3], "ge", 7],
  [[3, -2], "le", 4],
  [[1, 2], "gt", -1],
  [[-2, 5], "lt", 3],
  [[1, 0, -5], "le", 4],
  [[1, -3, 0], "le", 4],
  [[1, -5, 0], "lt", 6],
];

const absoluteSteps = (
  inner: Poly,
  relation: Relation,
  bound: number
): readonly StepSpec[] => {
  const test = (x: number) =>
    holds(Math.abs(valueAt(inner, x)), relation, bound);

  if (bound < 0) {
    return [
      ask(
        "Quanti numeri interi da −5 a 5 sono soluzioni?",
        countOf(integers(-5, 5), test)
      ),
    ];
  }

  const ends = ascending([
    ...realRoots(subtractPolys(inner, [bound])),
    ...realRoots(addPolys(inner, [bound])),
  ]);

  const bounded = relation === "lt" || relation === "le";

  return [
    ask("Estremo più piccolo", ends[0] ?? 0),
    ask("Estremo più grande", ends.at(-1) ?? 0),
    bounded
      ? ask(
          "Quanti numeri interi sono soluzioni?",
          countOf(EVERY_INTEGER, test)
        )
      : ask(
          "Il più piccolo intero positivo che è soluzione",
          smallestPositive(test)
        ),
  ];
};

const valoreAssoluto = skill({
  after: [SISTEMI],
  contains: [[DISEQUAZIONI, 0.4]],
  example: {
    prompt: [formula("|2x + 1| \\ge 5")],
    steps: [
      [
        text(
          "È lo schema «maggiore»: il contenuto sta a sinistra di −5 oppure a destra di 5."
        ),
        formula("2x + 1 \\le -5 \\quad \\text{oppure} \\quad 2x + 1 \\ge 5"),
      ],
      [
        text("Risolvi le due disequazioni lineari."),
        formula(
          "2x \\le -6 \\ \\rightarrow\\ x \\le -3 \\qquad 2x \\ge 4 \\ \\rightarrow\\ x \\ge 2"
        ),
      ],
      [
        text("Le soluzioni sono le due semirette, estremi compresi."),
        formula("x \\le -3 \\quad \\text{oppure} \\quad x \\ge 2"),
      ],
    ],
  },
  id: VALORE_ASSOLUTO,
  lesson: [
    text(
      "Il valore assoluto |A| è la distanza di A da 0 sulla retta. Con k positivo, le disequazioni con il valore assoluto seguono due schemi."
    ),
    text(
      "Schema «minore»: |A| < k vuol dire che A dista da 0 meno di k. Quindi A sta tra −k e k."
    ),
    formula("|A| < k \\quad\\Longleftrightarrow\\quad -k < A < k"),
    text(
      "Schema «maggiore»: |A| > k vuol dire che A dista da 0 più di k. Quindi A sta a sinistra di −k oppure a destra di k."
    ),
    formula(
      "|A| > k \\quad\\Longleftrightarrow\\quad A < -k \\ \\text{ oppure } \\ A > k"
    ),
    text(
      "Esempi. |x − 2| < 3 diventa −3 < x − 2 < 3: somma 2 e ottieni −1 < x < 5. Invece |x − 2| > 3 dà x − 2 < −3 oppure x − 2 > 3, cioè x < −1 oppure x > 5."
    ),
    text(
      "La doppia disuguaglianza −k < A < k è un sistema: A > −k e A < k insieme. Se A è di secondo grado, risolvi le due disequazioni e prendi l’intersezione."
    ),
    text(
      "Casi speciali con k negativo. |A| < −2 non ha soluzioni, perché un valore assoluto non è mai negativo. |A| > −2 vale per ogni x."
    ),
    text("Con ≤ e ≥ gli schemi sono gli stessi, con gli estremi compresi."),
  ],
  needs: ["mat.e.valore-assoluto", "mat.e.sistemi-disequazioni", DISEQUAZIONI],
  problems: ramp(absoluteEntries, ([inner, relation, bound]) => ({
    prompt: [
      text("Risolvi la disequazione."),
      formula(`|${tidyTex(inner)}| ${RELATION_TEX[relation]} ${bound}`),
    ],
    steps: absoluteSteps(inner, relation, bound),
  })),
  title: "Disequazioni con il valore assoluto",
  unit: UNIT,
});

export const secondoGrado = [
  pure,
  spurie,
  formulaRisolutiva,
  discriminante,
  sommaProdotto,
  scomposizione,
  problemi,
  parabolaBase,
  vertice,
  intersezioni,
  parabolaRetta,
  segnoTrinomio,
  disequazioni,
  casi,
  prodotto,
  fratte,
  sistemi,
  gradoSuperiore,
  irrazionali,
  valoreAssoluto,
];
