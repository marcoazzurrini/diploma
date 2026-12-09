import {
  ask,
  askFormula,
  explain,
  formula,
  fraction,
  ramp,
  recall,
  skill,
  text,
  theory,
} from "./build.ts";
import type { Block, StepSpec } from "./build.ts";

/**
 * Unit 12: functions. Value, domain, zeros, sign, symmetries, monotonicity,
 * inverse, composition and transformations of the graph. Only polynomial,
 * rational and irrational functions and the absolute value are used. Every
 * function is built from coefficients, and every answer is computed from them.
 */

const UNIT = "Funzioni";

const CONCETTO = "mat.fn.concetto";
const CLASSIFICAZIONE = "mat.fn.classificazione";
const DOMINIO_FRATTE = "mat.fn.dominio-fratte";
const DOMINIO_IRRAZIONALI = "mat.fn.dominio-irrazionali";
const DOMINIO_MISTO = "mat.fn.dominio-misto";
const ZERI = "mat.fn.zeri";
const SEGNO = "mat.fn.segno";
const IMMAGINE = "mat.fn.immagine";
const SIMMETRIE = "mat.fn.simmetrie";
const MONOTONIA = "mat.fn.monotonia";
const INIETTIVE = "mat.fn.iniettive";
const INVERSA = "mat.fn.inversa";
const COMPOSTA = "mat.fn.composta";
const TRASFORMAZIONI = "mat.fn.trasformazioni";
const A_TRATTI = "mat.fn.a-tratti";

const MENO_QUADRATO = "mat.fn.concetto.meno-quadrato";
const SEMPLIFICA_PRIMA = "mat.fn.dominio-fratte.semplifica-prima";
const ZERO_ESCLUSO = "mat.fn.dominio-irrazionali.zero-escluso";
const FUORI_DOMINIO = "mat.fn.zeri.fuori-dominio";
const SOLO_ESTREMI = "mat.fn.monotonia.solo-estremi";
const RECIPROCO = "mat.fn.inversa.reciproco";
const ORDINE = "mat.fn.composta.ordine";
const VERSO = "mat.fn.trasformazioni.verso";
const CONFINE = "mat.fn.a-tratti.confine";
const FUORI_ZONA = "mat.fn.a-tratti.fuori-zona";

/** The coefficients of a polynomial, from the highest power down. */
type Poly = readonly number[];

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

/** A value so close to 0 that only rounding keeps it away becomes 0. */
const snap = (value: number): number => (Math.abs(value) < 1e-9 ? 0 : value);

const ascending = (values: readonly number[]): readonly number[] =>
  [...new Set(values.map(clean))].toSorted((first, second) => first - second);

/** A number as it is printed in a sentence: a real minus sign, halves as 1/2. */
const signed = (value: number): string => {
  if (Number.isInteger(value)) {
    return String(value).replace("-", "−");
  }

  const { bottom, top } = fraction(Math.round(value * 6), 6);

  return `${String(top).replace("-", "−")}/${bottom}`;
};

const trapped = (misconceptionId: string, value: number | undefined) =>
  value === undefined ? {} : { trap: { misconceptionId, value } };

const integers = (from: number, to: number): readonly number[] =>
  Array.from({ length: to - from + 1 }, (_unused, index) => from + index);

/** The whole numbers the learner counts to show a domain or a sign. */
const WINDOW = integers(-5, 5);

const countOf = (
  values: readonly number[],
  test: (x: number) => boolean
): number => values.filter(test).length;

/* ----------------------------------------------------------- polynomials */

type TermWriter = (size: number, degree: number) => string;

const termWriter =
  (variable: string, raise: (degree: number) => string): TermWriter =>
  (size, degree) => {
    if (degree === 0) {
      return String(size);
    }

    const power = degree === 1 ? variable : `${variable}${raise(degree)}`;

    return size === 1 ? power : `${size}${power}`;
  };

/** Joins the terms of a polynomial with their signs, skipping the zero ones. */
const joinTerms = (coefficients: Poly, write: TermWriter): string => {
  let result = "";

  for (const [index, coefficient] of coefficients.entries()) {
    if (coefficient !== 0) {
      const body = write(
        Math.abs(coefficient),
        coefficients.length - 1 - index
      );

      const joined = coefficient < 0 ? ` - ${body}` : ` + ${body}`;
      const opening = coefficient < 0 ? `-${body}` : body;

      result = result === "" ? opening : result + joined;
    }
  }

  return result === "" ? "0" : result;
};

const polyTex = (coefficients: Poly): string =>
  joinTerms(
    coefficients,
    termWriter("x", (degree) => `^{${degree}}`)
  );

/** A polynomial as the learner types it, such as `2x^2 - 3x + 1`. */
const polyPlain = (coefficients: Poly, variable = "x"): string =>
  joinTerms(
    coefficients,
    termWriter(variable, (degree) => `^${degree}`)
  );

/**
 * A polynomial such as −x + 3 or −x² + 4 is written 3 − x or 4 − x², as
 * textbooks do. Every other polynomial is written in the usual order.
 */
const tidyTex = (coefficients: Poly): string => {
  const lead = coefficients[0] ?? 0;
  const last = coefficients.at(-1) ?? 0;
  const middle = coefficients.slice(1, -1);

  if (
    coefficients.length > 1 &&
    lead < 0 &&
    last > 0 &&
    middle.every((coefficient) => coefficient === 0)
  ) {
    return `${last} - ${polyTex([-lead, ...middle.map(() => 0), 0])}`;
  }

  return polyTex(coefficients);
};

const valueAt = (coefficients: Poly, x: number): number => {
  let result = 0;

  for (const coefficient of coefficients) {
    result = result * x + coefficient;
  }

  return result;
};

const scale = (coefficients: Poly, factor: number): Poly =>
  coefficients.map((coefficient) => coefficient * factor + 0);

/** Sum of two polynomials of any lengths. */
const addPolys = (first: Poly, second: Poly): Poly => {
  const length = Math.max(first.length, second.length);

  const pad = (coefficients: Poly) => [
    ...Array.from({ length: length - coefficients.length }, () => 0),
    ...coefficients,
  ];

  const padded = pad(second);

  return pad(first).map(
    (coefficient, index) => coefficient + (padded[index] ?? 0)
  );
};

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

/** The polynomial outer(inner(x)), with Horner’s scheme. */
const composePolys = (outer: Poly, inner: Poly): Poly => {
  let result: Poly = [0];

  for (const coefficient of outer) {
    result = addPolys(multiplyPolys(result, inner), [coefficient]);
  }

  const start = result.findIndex((coefficient) => coefficient !== 0);

  return start === -1 ? [0] : result.slice(start);
};

/** The real zeros of a factor of first or second degree. */
const realRoots = (coefficients: Poly): readonly number[] => {
  if (coefficients.length === 2) {
    return [clean(-(coefficients[1] ?? 0) / (coefficients[0] ?? 1))];
  }

  if (coefficients.length !== 3) {
    return [];
  }

  const [a = 1, b = 0, c = 0] = coefficients;
  const delta = b * b - 4 * a * c;

  if (delta < 0) {
    return [];
  }

  const root = Math.sqrt(delta);

  return ascending([(-b - root) / (2 * a), (-b + root) / (2 * a)]);
};

/* ------------------------------------------------------------- functions */

/**
 * A function of x built from polynomials. `at` gives NaN or an infinite value
 * outside the domain, so the domain is read from the values themselves.
 */
interface Expr {
  readonly tex: string;
  /** The function as the learner types it. */
  readonly plain: string;
  readonly at: (x: number) => number;
  /** Where the expression may vanish, before the domain is checked. */
  readonly roots: readonly number[];
  /** Where the domain may begin, end or have a hole. */
  readonly marks: readonly number[];
  /** The coefficients, when the function is a polynomial. */
  readonly coefficients?: Poly;
  /** This function applied to the result of another one. */
  readonly after: (inner: Expr) => Expr;
}

const bracketedPlain = (plain: string): string =>
  /[ /]/u.test(plain) ? `(${plain})` : plain;

/** A composite that is only typed and evaluated, never studied further. */
const typed = (plain: string, at: (x: number) => number): Expr => ({
  after: (inner) =>
    typed(plain.replaceAll("x", `(${inner.plain})`), (x) => at(inner.at(x))),
  at,
  marks: [],
  plain,
  roots: [],
  tex: plain,
});

/** A polynomial, given as the factors whose product it is. */
const poly = (...factors: readonly Poly[]): Expr => {
  const coefficients = expand(factors);

  return {
    after: (inner) =>
      inner.coefficients === undefined
        ? typed(polyPlain(coefficients, bracketedPlain(inner.plain)), (x) =>
            snap(valueAt(coefficients, inner.at(x)))
          )
        : poly(composePolys(coefficients, inner.coefficients)),
    at: (x) => snap(valueAt(coefficients, x)),
    coefficients,
    marks: [],
    plain: polyPlain(coefficients),
    roots: ascending(factors.flatMap(realRoots)),
    tex: tidyTex(coefficients),
  };
};

const ratio = (top: Expr, bottom: Expr): Expr => ({
  after: (inner) => ratio(top.after(inner), bottom.after(inner)),
  at: (x) => (bottom.at(x) === 0 ? Number.NaN : snap(top.at(x) / bottom.at(x))),
  marks: [...top.marks, ...bottom.marks, ...bottom.roots],
  plain: `${bracketedPlain(top.plain)}/${bracketedPlain(bottom.plain)}`,
  roots: top.roots,
  tex: `\\frac{${top.tex}}{${bottom.tex}}`,
});

const root = (inner: Expr): Expr => ({
  after: (other) => root(inner.after(other)),
  at: (x) => Math.sqrt(inner.at(x)),
  marks: [...inner.marks, ...inner.roots],
  plain: `sqrt(${inner.plain})`,
  roots: inner.roots,
  tex: `\\sqrt{${inner.tex}}`,
});

const cubeRoot = (inner: Expr): Expr => ({
  after: (other) => cubeRoot(inner.after(other)),
  at: (x) => Math.cbrt(inner.at(x)),
  marks: inner.marks,
  plain: `(${inner.plain})^(1/3)`,
  roots: inner.roots,
  tex: `\\sqrt[3]{${inner.tex}}`,
});

const absolute = (inner: Expr): Expr => ({
  after: (other) => absolute(inner.after(other)),
  at: (x) => Math.abs(inner.at(x)),
  marks: inner.marks,
  plain: `abs(${inner.plain})`,
  roots: inner.roots,
  tex: `|${inner.tex}|`,
});

/** A sum. A second part that is a negative number is written as a subtraction. */
const plus = (first: Expr, second: Expr): Expr => ({
  after: (inner) => plus(first.after(inner), second.after(inner)),
  at: (x) => snap(first.at(x) + second.at(x)),
  marks: [...first.marks, ...second.marks],
  plain: `${first.plain} + ${bracketedPlain(second.plain)}`,
  roots: [],
  tex: second.tex.startsWith("-")
    ? `${first.tex} - ${second.tex.slice(1)}`
    : `${first.tex} + ${second.tex}`,
});

const times = (first: Expr, second: Expr): Expr => ({
  after: (inner) => times(first.after(inner), second.after(inner)),
  at: (x) => snap(first.at(x) * second.at(x)),
  marks: [...first.marks, ...second.marks],
  plain: `${bracketedPlain(first.plain)}*${bracketedPlain(second.plain)}`,
  roots: [...first.roots, ...second.roots],
  tex: `${first.tex} \\cdot ${second.tex}`,
});

/** The function plus a number; nothing is written when the number is 0. */
const lifted = (fn: Expr, constant: number): Expr =>
  constant === 0 ? fn : plus(fn, poly([constant]));

const X = poly([1, 0]);
const ONE = poly([1]);

const inDomain = (fn: Expr, x: number): boolean => Number.isFinite(fn.at(x));

/** The marks around which the domain really changes: a start, an end or a hole. */
const domainEdges = (fn: Expr): readonly number[] =>
  ascending(fn.marks).filter((mark) => {
    const states = [mark - 1e-3, mark, mark + 1e-3].map((x) => inDomain(fn, x));

    return states.some(Boolean) && !states.every(Boolean);
  });

const zerosOf = (fn: Expr): readonly number[] =>
  ascending(fn.roots).filter((x) => inDomain(fn, x) && fn.at(x) === 0);

const functionTex = (fn: Expr, name = "f"): string => `${name}(x) = ${fn.tex}`;

const EDGE_LABELS: readonly (readonly string[])[] = [
  [],
  ["Punto di confine"],
  ["Punto di confine più piccolo", "Punto di confine più grande"],
  [
    "Punto di confine più piccolo",
    "Punto di confine in mezzo",
    "Punto di confine più grande",
  ],
];

const edgeSteps = (points: readonly number[]): readonly StepSpec[] =>
  points.map((point, index) =>
    ask(EDGE_LABELS[points.length]?.[index] ?? "Punto di confine", point)
  );

/** How a set of numbers is asked: the only one, or the smallest and the largest. */
interface ExtremeLabels {
  readonly only: string;
  readonly low: string;
  readonly high: string;
}

const ZERO_LABELS: ExtremeLabels = {
  high: "Zero più grande",
  low: "Zero più piccolo",
  only: "Zero: x =",
};

const SOLUTION_LABELS: ExtremeLabels = {
  high: "Soluzione più grande",
  low: "Soluzione più piccola",
  only: "x =",
};

const EXCLUDED_LABELS: ExtremeLabels = {
  high: "Valore escluso più grande",
  low: "Valore escluso più piccolo",
  only: "Valore escluso: x =",
};

const extremeSteps = (
  values: readonly number[],
  labels: ExtremeLabels
): readonly StepSpec[] => {
  if (values.length === 0) {
    return [];
  }

  if (values.length === 1) {
    return [ask(labels.only, values[0] ?? 0)];
  }

  return [
    ask(labels.low, values[0] ?? 0),
    ask(labels.high, values.at(-1) ?? 0),
  ];
};

/* -------------------------------------------------------------- concetto */

/** What the learner gets by writing −3² = −9 inside a polynomial. */
const squareSlip = (coefficients: Poly, x: number): number | undefined => {
  if (x >= 0) {
    return undefined;
  }

  let result = 0;

  for (const [index, coefficient] of coefficients.entries()) {
    const degree = coefficients.length - 1 - index;
    const power = x ** degree;

    result += coefficient * (degree > 0 && degree % 2 === 0 ? -power : power);
  }

  return result;
};

const valueExercise = (fn: Expr, points: readonly number[]): Exercise => ({
  prompt: [text("Calcola il valore della funzione."), formula(functionTex(fn))],
  steps: points.map((x) =>
    ask(
      `f(${signed(x)}) =`,
      fn.at(x),
      trapped(
        MENO_QUADRATO,
        fn.coefficients === undefined
          ? undefined
          : squareSlip(fn.coefficients, x)
      )
    )
  ),
});

/** The question read backwards: for which x does the polynomial take the target value? */
const reverseExercise = (coefficients: Poly, target: number): Exercise => ({
  prompt: [
    text(
      `Per quale x la funzione vale ${signed(target)}? Risolvi l’equazione f(x) = ${signed(target)}.`
    ),
    formula(functionTex(poly(coefficients))),
  ],
  steps: extremeSteps(
    realRoots(addPolys(coefficients, [-target])),
    SOLUTION_LABELS
  ),
});

const concetto = skill({
  after: ["mat.r.retta-grafico", "mat.s.parabola"],
  contains: [["mat.l.lettere", 0.5]],
  example: {
    prompt: [formula("f(x) = x^{2} - 3x + 2 \\qquad f(-2) = \\ ?")],
    steps: [
      [
        text("Scrivi −2 tra parentesi al posto di ogni x."),
        formula("f(-2) = (-2)^{2} - 3 \\cdot (-2) + 2"),
      ],
      [
        text("Calcola la potenza e il prodotto. Il quadrato di −2 è +4."),
        formula("f(-2) = 4 + 6 + 2"),
      ],
      [
        text("Somma. Il grafico passa per il punto (−2; 12)."),
        formula("f(-2) = 12"),
      ],
    ],
  },
  id: CONCETTO,
  lesson: [
    text(
      "Una funzione è una regola che a ogni numero x fa corrispondere un solo numero y. È come una funzione in un programma: un ingresso, un’uscita."
    ),
    text(
      "Si scrive y = f(x) e si legge «f di x». La x è la variabile indipendente: la scegli tu. La y è la variabile dipendente: il suo valore dipende dalla x."
    ),
    formula("f(x) = 2x + 3"),
    text(
      "Calcolare f(4) vuol dire scrivere 4 al posto di ogni x e fare i conti."
    ),
    formula("f(4) = 2 \\cdot 4 + 3 = 11"),
    text(
      "Il numero f(4) si chiama immagine di 4. Il grafico della funzione è l’insieme dei punti (x; f(x)). Qui il grafico contiene il punto (4; 11)."
    ),
    text(
      "Un numero negativo va sempre tra parentesi. Se f(x) = x² + 2x, allora f(−3) = (−3)² + 2 · (−3) = 9 − 6 = 3. L’errore tipico è scrivere −3² = −9."
    ),
    text(
      "A volte la domanda è al contrario: per quale x si ha f(x) = 11? Allora risolvi l’equazione 2x + 3 = 11, che dà x = 4."
    ),
  ],
  misconceptions: [
    {
      answer: 12,
      description:
        "Sostituisci un numero negativo senza parentesi: il suo quadrato resta negativo",
      id: MENO_QUADRATO,
      note: "Il numero negativo va tra parentesi: (−4)² = +16. Quindi f(−4) = 16 − 4 = 12, non −16 − 4.",
      question: "Se f(x) = x² + x, quanto vale f(−4)?",
    },
  ],
  needs: ["mat.l.lettere"],
  problems: graded([
    valueExercise(poly([2, 3]), [5]),
    valueExercise(poly([1, 0, -1]), [3]),
    valueExercise(poly([-3, 5]), [-2]),
    valueExercise(poly([1, 2, 0]), [-5]),
    valueExercise(poly([1, -4, 1]), [2, -1]),
    valueExercise(ratio(poly([1, 1]), poly([1, -2])), [5]),
    valueExercise(root(poly([1, 5])), [4, -1]),
    reverseExercise([3, -5], 10),
    valueExercise(poly([4, 0, -1]), [0.5, -1.5]),
    valueExercise(poly([1, 0, -2, 0]), [-2, 3]),
    valueExercise(ratio(poly([2, -1]), poly([1, 3])), [-1, 2]),
    valueExercise(root(poly([2, 1])), [12, 4]),
    reverseExercise([1, 0, -4], 5),
    reverseExercise([1, -2, 0], 8),
  ]),
  title: "Che cos’è una funzione: calcolare f(x)",
  unit: UNIT,
});

/* -------------------------------------------------------- classificazione */

const classificazione = theory({
  after: [CONCETTO, "mat.f.condizioni", "mat.k.definizione"],
  id: CLASSIFICAZIONE,
  items: [
    recall(
      `${CLASSIFICAZIONE}.irrazionale`,
      "Come si chiama una funzione algebrica in cui la x compare sotto il segno di radice?",
      "irrazionale",
      [
        "funzione irrazionale",
        "algebrica irrazionale",
        "funzione algebrica irrazionale",
        "irrazionali",
      ]
    ),
    recall(
      `${CLASSIFICAZIONE}.fratta`,
      "Come si chiama una funzione razionale in cui la x compare al denominatore?",
      "fratta",
      [
        "razionale fratta",
        "funzione fratta",
        "funzione razionale fratta",
        "frazionaria",
        "razionale frazionaria",
        "fratte",
      ]
    ),
    recall(
      `${CLASSIFICAZIONE}.trascendente`,
      "Come si chiama una funzione che non è algebrica?",
      "trascendente",
      ["funzione trascendente", "trascendenti"]
    ),
    recall(
      `${CLASSIFICAZIONE}.intera`,
      "Un polinomio è una funzione razionale intera oppure fratta?",
      "intera",
      ["razionale intera", "funzione razionale intera", "funzione intera"]
    ),
    recall(
      `${CLASSIFICAZIONE}.retta`,
      "Quale curva è il grafico di una funzione razionale intera di primo grado?",
      "una retta",
      ["retta", "la retta"]
    ),
    explain(
      `${CLASSIFICAZIONE}.schema`,
      "Come si classificano le funzioni reali di variabile reale?",
      "Le funzioni si dividono in algebriche e trascendenti. Una funzione è algebrica se nella sua espressione la x è sottoposta solo a un numero finito di addizioni, sottrazioni, moltiplicazioni, divisioni, potenze e radici. Le algebriche sono razionali se la x non compare sotto radice, irrazionali se compare sotto radice. Le razionali sono intere se sono polinomi, fratte se la x compare al denominatore. Le funzioni non algebriche si dicono trascendenti: sono le esponenziali, le logaritmiche e le goniometriche.",
      [
        [
          "algebriche",
          "Distingue le funzioni algebriche (solo le quattro operazioni, potenze e radici sulla x) dalle trascendenti",
        ],
        [
          "razionali",
          "Le algebriche sono razionali se la x non è sotto radice, irrazionali se lo è",
        ],
        [
          "intere-fratte",
          "Le razionali sono intere se sono polinomi, fratte se la x è al denominatore",
        ],
      ],
      [
        [
          "trascendenti",
          "Nomina le trascendenti: esponenziali, logaritmiche, goniometriche",
        ],
        ["esempi", "Dà un esempio corretto per almeno due tipi"],
      ]
    ),
    explain(
      `${CLASSIFICAZIONE}.esempi`,
      "Classifica f(x) = (x² − 1)/(x + 3) e g(x) = √(x + 1). Che cosa cambia per il dominio?",
      "La funzione f è algebrica razionale fratta, perché è un quoziente di polinomi con la x al denominatore. La funzione g è algebrica irrazionale, perché la x compare sotto radice. Per f il dominio si trova chiedendo che il denominatore sia diverso da 0, quindi x ≠ −3. Per g la radice ha indice pari, quindi il radicando deve essere maggiore o uguale a 0, cioè x ≥ −1.",
      [
        ["fratta", "f è razionale fratta perché la x compare al denominatore"],
        ["irrazionale", "g è irrazionale perché la x compare sotto radice"],
        [
          "condizioni",
          "Per la fratta il denominatore deve essere diverso da 0, per la radice di indice pari il radicando deve essere maggiore o uguale a 0",
        ],
      ],
      [["domini", "Trova i due domini: x ≠ −3 e x ≥ −1"]]
    ),
  ],
  lesson: [
    text(
      "Una funzione si classifica guardando quali operazioni si fanno sulla x nella sua espressione."
    ),
    text(
      "Una funzione è algebrica se sulla x si fanno solo addizioni, sottrazioni, moltiplicazioni, divisioni, potenze e radici, un numero finito di volte. Una funzione che non è algebrica si dice trascendente."
    ),
    text(
      "Le funzioni algebriche si dividono in due gruppi. Razionale: la x non compare sotto radice. Irrazionale: la x compare sotto il segno di radice."
    ),
    text(
      "Le funzioni razionali si dividono ancora. Razionale intera: è un polinomio, la x non sta al denominatore. Razionale fratta: è un quoziente di polinomi, con la x al denominatore."
    ),
    formula(
      "\\underbrace{x^{3} - 2x + 1}_{\\text{razionale intera}} \\qquad \\underbrace{\\frac{x + 1}{x - 2}}_{\\text{razionale fratta}} \\qquad \\underbrace{\\sqrt{x - 3}}_{\\text{irrazionale}}"
    ),
    text(
      "Tra le razionali intere, quella di primo grado y = mx + q si dice lineare: il suo grafico è una retta. Quella di secondo grado si dice quadratica: il suo grafico è una parabola."
    ),
    text(
      "Le funzioni trascendenti sono le esponenziali, le logaritmiche e le goniometriche. Le studierai nelle prossime due unità."
    ),
    text(
      "Conta dove sta la x, non i numeri. La funzione √2 · x + 1 è razionale intera: sotto radice c’è solo un numero. La funzione x/3 è intera: al denominatore non c’è la x."
    ),
    text(
      "La classificazione serve subito: dice quale condizione imporre per trovare il dominio. Intera: nessuna. Fratta: denominatore diverso da 0. Irrazionale con indice pari: radicando maggiore o uguale a 0."
    ),
  ],
  title: "La classificazione delle funzioni",
  unit: UNIT,
});

/* --------------------------------------------------------- dominio-fratte */

/** A rational function: the numerator and the factors of the denominator. */
type FractionEntry = readonly [top: Poly, bottom: readonly Poly[]];

const fractionEntries: readonly FractionEntry[] = [
  [[1], [[1, -3]]],
  [[1, 0], [[1, 2]]],
  [[1, 1], [[2, -6]]],
  [[2, 0], [[1, 0, -4]]],
  [[1, 0, 3], [[1, 0]]],
  [[1, 0, 1], [[2, 3]]],
  [[1, -1], [[1, 0, 1]]],
  [[3], [[1, -5, 6]]],
  [[1, 4], [[1, -6, 9]]],
  [[1, -2], [[1, 0, -4]]],
  [[5], [[1, -3, 0]]],
  [[1, 3], [[2, -5, -3]]],
  [
    [1, 0, -1],
    [
      [1, 0],
      [1, 0, -4],
    ],
  ],
  [[1, 0, -9], [[1, -1, -12]]],
];

const dominioFratte = skill({
  after: [CLASSIFICAZIONE],
  contains: [["mat.f.condizioni", 0.6]],
  example: {
    prompt: [formula("f(x) = \\frac{x + 5}{x^{2} - 2x - 8}")],
    steps: [
      [text("Poni il denominatore uguale a 0."), formula("x^{2} - 2x - 8 = 0")],
      [
        text("Risolvi con la formula: il discriminante è 4 + 32 = 36."),
        formula(
          "x = \\frac{2 \\pm 6}{2} \\quad\\rightarrow\\quad x = -2 \\ \\text{ oppure } \\ x = 4"
        ),
      ],
      [
        text("I valori esclusi sono due. Il dominio è R senza −2 e senza 4."),
        formula("D = (-\\infty; -2) \\cup (-2; 4) \\cup (4; +\\infty)"),
      ],
    ],
  },
  id: DOMINIO_FRATTE,
  lesson: [
    text(
      "Il dominio di una funzione è l’insieme dei numeri x per cui f(x) si può calcolare. Si chiama anche campo di esistenza e si indica con D."
    ),
    text(
      "Una funzione razionale intera, cioè un polinomio, si calcola per ogni x. Il suo dominio è tutto R."
    ),
    text(
      "In una funzione razionale fratta c’è una divisione, e per 0 non si divide. La condizione è una sola: denominatore diverso da 0."
    ),
    formula(
      "f(x) = \\frac{x + 1}{x - 3} \\qquad x - 3 \\ne 0 \\quad\\rightarrow\\quad x \\ne 3"
    ),
    text(
      "Metodo. Poni il denominatore uguale a 0 e risolvi l’equazione. Le soluzioni sono i valori esclusi. Il dominio è R senza quei valori: si scrive «R meno 3» oppure come unione di intervalli."
    ),
    formula(
      "D = \\mathbb{R} \\setminus \\{3\\} = (-\\infty; 3) \\cup (3; +\\infty)"
    ),
    text(
      "Con un denominatore di secondo grado i valori esclusi possono essere due, uno o nessuno. Il denominatore x² + 1 non vale mai 0: nessun valore escluso, il dominio è R."
    ),
    text(
      "Il numeratore non conta per il dominio. E non semplificare prima: in (x − 2)/(x² − 4) sono esclusi sia 2 sia −2, anche se il fattore x − 2 si semplifica."
    ),
  ],
  misconceptions: [
    {
      answer: 2,
      description:
        "Semplifichi la frazione prima di cercare il dominio e perdi un valore escluso",
      id: SEMPLIFICA_PRIMA,
      note: "Il dominio si trova sulla funzione così come è scritta. x² − 1 vale 0 per x = 1 e per x = −1: i valori esclusi sono due, anche se x − 1 si semplifica.",
      question:
        "Quanti valori sono esclusi dal dominio di f(x) = (x − 1)/(x² − 1)?",
    },
  ],
  needs: ["mat.f.condizioni", "mat.s.formula"],
  problems: ramp(fractionEntries, ([top, bottom]) => {
    const numerator = poly(top);
    const excluded = poly(...bottom).roots;

    const shared = excluded.filter((value) => numerator.at(value) === 0);

    return {
      prompt: [
        text("Trova i valori di x esclusi dal dominio della funzione."),
        formula(functionTex(ratio(numerator, poly(...bottom)))),
      ],
      steps: [
        ask(
          "Quanti valori sono esclusi dal dominio?",
          excluded.length,
          trapped(SEMPLIFICA_PRIMA, excluded.length - shared.length)
        ),
        ...extremeSteps(excluded, EXCLUDED_LABELS),
      ],
    };
  }),
  title: "Dominio delle funzioni razionali fratte",
  unit: UNIT,
});

/* ---------------------------------------------------- dominio-irrazionali */

const DOMAIN_COUNT = "Quanti numeri interi da −5 a 5 appartengono al dominio?";

/**
 * A domain question: the points where the domain begins, ends or has a hole,
 * then the whole numbers of the window that lie in it. The count tells an
 * open end from a closed one, and one side from the other.
 */
const domainExercise =
  (instruction: string, misconceptionId?: string) =>
  (fn: Expr): Exercise => {
    const inside = (x: number) => inDomain(fn, x);
    const edges = domainEdges(fn);
    const total = countOf(WINDOW, inside);

    const closedEnds = countOf(
      edges,
      (edge) => WINDOW.includes(edge) && inside(edge)
    );

    return {
      prompt: [text(instruction), formula(functionTex(fn))],
      steps: [
        ...edgeSteps(edges),
        ask(
          DOMAIN_COUNT,
          total,
          misconceptionId === undefined
            ? {}
            : trapped(misconceptionId, total - closedEnds)
        ),
      ],
    };
  };

const irrationalEntries: readonly Expr[] = [
  root(poly([1, -3])),
  root(poly([1, 2])),
  root(poly([-1, 4])),
  root(poly([2, -6])),
  cubeRoot(poly([1, -2])),
  root(poly([1, 0, -9])),
  root(poly([-1, 0, 4])),
  root(poly([1, 0, 1])),
  root(poly([-2, 5])),
  root(poly([1, -5, 4])),
  root(poly([-1, 2, 8])),
  root(poly([1, -4, 4])),
  root(poly([1, 0], [1, 0, -4])),
  root(ratio(poly([1, -1]), poly([1, 3]))),
];

const dominioIrrazionali = skill({
  after: [DOMINIO_FRATTE],
  contains: [["mat.s.disequazioni", 0.5]],
  example: {
    prompt: [formula("f(x) = \\sqrt{6 + x - x^{2}}")],
    steps: [
      [
        text(
          "Radice quadrata: il radicando deve essere maggiore o uguale a 0."
        ),
        formula("6 + x - x^{2} \\ge 0"),
      ],
      [
        text("Cambia i segni e il verso. Poi trova gli zeri del trinomio."),
        formula(
          "x^{2} - x - 6 \\le 0 \\qquad x = \\frac{1 \\pm 5}{2} \\quad\\rightarrow\\quad x = -2,\\ x = 3"
        ),
      ],
      [
        text(
          "Parabola verso l’alto, serve la parte negativa o nulla: i valori interni, estremi compresi."
        ),
        formula("-2 \\le x \\le 3 \\qquad D = [-2; 3]"),
      ],
      [
        text(
          "Punti di confine: −2 e 3. Gli interi del dominio sono −2, −1, 0, 1, 2, 3: sono sei."
        ),
      ],
    ],
  },
  id: DOMINIO_IRRAZIONALI,
  lesson: [
    text(
      "Una funzione irrazionale ha la x sotto radice. Il dominio dipende dall’indice della radice."
    ),
    text(
      "Indice pari, come la radice quadrata: il radicando deve essere maggiore o uguale a 0. Un numero negativo non ha radice quadrata reale."
    ),
    formula(
      "f(x) = \\sqrt{x - 3} \\qquad x - 3 \\ge 0 \\quad\\rightarrow\\quad x \\ge 3 \\qquad D = [3; +\\infty)"
    ),
    text(
      "Lo 0 è ammesso, perché √0 = 0. Quindi la condizione è ≥ e non >. Il 3 appartiene al dominio: nell’intervallo ha la parentesi quadra."
    ),
    text(
      "Indice dispari, come la radice cubica: nessuna condizione. La radice cubica esiste anche per i numeri negativi. Il dominio è quello del radicando."
    ),
    formula("f(x) = \\sqrt[3]{x - 3} \\qquad D = \\mathbb{R}"),
    text(
      "Se il radicando è di secondo grado, la condizione è una disequazione di secondo grado. La risolvi come sai, con la parabola."
    ),
    formula(
      "f(x) = \\sqrt{x^{2} - 9} \\qquad x^{2} - 9 \\ge 0 \\qquad D = (-\\infty; -3] \\cup [3; +\\infty)"
    ),
    text(
      "Negli esercizi scrivi i punti di confine, cioè i numeri in cui il dominio comincia o finisce. Poi conti i numeri interi che stanno nel dominio: così si vede se hai preso la parte giusta."
    ),
  ],
  misconceptions: [
    {
      answer: 4,
      description:
        "Escludi dal dominio il punto in cui il radicando vale 0, come se servisse il maggiore stretto",
      id: ZERO_ESCLUSO,
      note: "La radice quadrata di 0 esiste e vale 0. La condizione è x − 2 ≥ 0, cioè x ≥ 2. Gli interi sono 2, 3, 4, 5: quattro.",
      question:
        "Quanti numeri interi da 0 a 5 appartengono al dominio di f(x) = √(x − 2)?",
    },
  ],
  needs: ["mat.k.definizione", "mat.s.disequazioni"],
  problems: graded(
    irrationalEntries.map(
      domainExercise(
        "Trova il dominio. Scrivi i punti in cui comincia o finisce, poi conta gli interi che gli appartengono.",
        ZERO_ESCLUSO
      )
    )
  ),
  title: "Dominio delle funzioni irrazionali",
  unit: UNIT,
});

/* ---------------------------------------------------------- dominio-misto */

const mixedEntries: readonly Expr[] = [
  ratio(root(poly([1, 2])), poly([1, -1])),
  ratio(ONE, root(poly([1, -3]))),
  plus(root(poly([1, 3])), root(poly([-1, 5]))),
  plus(root(poly([1, 4])), ratio(ONE, X)),
  ratio(X, root(poly([-1, 0, 4]))),
  ratio(root(poly([1, -1])), poly([1, 0, -9])),
  plus(root(poly([1, 1])), root(poly([1, -2]))),
  ratio(root(poly([1, 0, -4])), poly([1, -3])),
  ratio(poly([1, 1]), root(poly([1, -1, -6]))),
  plus(root(poly([-1, 0, 9])), ratio(ONE, poly([1, -1]))),
  ratio(root(poly([1, 5])), poly([1, -1, -2])),
  plus(root(poly([2, -1])), ratio(X, root(poly([-1, 4])))),
  ratio(root(poly([-1, 3, 0])), poly([1, -2])),
];

const dominioMisto = skill({
  contains: [
    [DOMINIO_FRATTE, 0.6],
    [DOMINIO_IRRAZIONALI, 0.8],
  ],
  example: {
    prompt: [formula("f(x) = \\frac{\\sqrt{x + 1}}{x^{2} - 4}")],
    steps: [
      [
        text("Scrivi una condizione per la radice e una per il denominatore."),
        formula(
          "\\begin{cases} x + 1 \\ge 0 \\\\ x^{2} - 4 \\ne 0 \\end{cases}"
        ),
      ],
      [
        text("Risolvi ciascuna."),
        formula(
          "\\begin{cases} x \\ge -1 \\\\ x \\ne -2 \\ \\text{ e } \\ x \\ne 2 \\end{cases}"
        ),
      ],
      [
        text(
          "Metti insieme. Il −2 è già fuori, perché è più piccolo di −1. Resta da togliere solo il 2."
        ),
        formula("D = [-1; 2) \\cup (2; +\\infty)"),
      ],
      [
        text(
          "Punti di confine: −1 e 2. Interi da −5 a 5 nel dominio: −1, 0, 1, 3, 4, 5. Sono sei."
        ),
      ],
    ],
  },
  id: DOMINIO_MISTO,
  lesson: [
    text(
      "Quando in una funzione ci sono più operazioni «a rischio», ognuna dà la sua condizione. Il dominio è fatto dalle x che le rispettano tutte insieme: è un sistema."
    ),
    text(
      "Le condizioni sono tre. Denominatore: diverso da 0. Radicando di una radice di indice pari: maggiore o uguale a 0. Radice di indice pari al denominatore: radicando maggiore di 0, senza l’uguale."
    ),
    formula(
      "f(x) = \\frac{\\sqrt{x + 2}}{x - 1} \\qquad \\begin{cases} x + 2 \\ge 0 \\\\ x - 1 \\ne 0 \\end{cases} \\qquad D = [-2; 1) \\cup (1; +\\infty)"
    ),
    text(
      "Radice al denominatore: lo 0 è vietato dal denominatore, i negativi dalla radice. Resta solo il maggiore stretto."
    ),
    formula(
      "f(x) = \\frac{1}{\\sqrt{x - 3}} \\qquad x - 3 > 0 \\qquad D = (3; +\\infty)"
    ),
    text(
      "Due radici: servono tutte e due le condizioni. Per √(x + 3) + √(5 − x) servono x ≥ −3 e x ≤ 5. Il dominio è l’intervallo [−3; 5]."
    ),
    text(
      "Disegna una retta dei numeri con una riga per ogni condizione, come nei sistemi di disequazioni. Tieni solo la parte dove valgono tutte."
    ),
    text(
      "Può succedere che una condizione sia già contenuta in un’altra. Con x ≥ 1 e x ≠ −3 la seconda non toglie niente, perché −3 è già fuori."
    ),
    text(
      "Errore tipico: trovare le condizioni giuste e poi dimenticarne una nella risposta. Alla fine ricontrolla ogni radice e ogni denominatore."
    ),
  ],
  needs: [DOMINIO_FRATTE, DOMINIO_IRRAZIONALI, "mat.e.sistemi-disequazioni"],
  problems: graded(
    mixedEntries.map(
      domainExercise(
        "Scrivi tutte le condizioni e trova il dominio. Indica i punti in cui comincia, finisce o ha un buco, poi conta gli interi che gli appartengono."
      )
    )
  ),
  title: "Dominio con più condizioni",
  unit: UNIT,
});

/* ------------------------------------------------------------------ zeri */

const zeroEntries: readonly Expr[] = [
  poly([2, -6]),
  poly([1, 0, -16]),
  poly([1, -5, 6]),
  poly([1, 0, 4]),
  ratio(poly([1, -2]), poly([1, 1])),
  root(poly([1, 4])),
  poly([1, 0], [1, 0, -4]),
  ratio(poly([1, 0, -4]), poly([1, -2])),
  ratio(poly([1, 0, -4]), poly([1, 0, 1])),
  root(poly([1, 0, -9])),
  ratio(poly([1, -1, -6]), poly([1, 0, -4])),
  ratio(poly([2, -1, -1]), X),
  poly([1, 0, -1], [1, 0, -4]),
  ratio(poly([1, -3], [1, 0, -1]), poly([1, -4, 3])),
];

const zeri = skill({
  after: [DOMINIO_MISTO, "mat.s.parabola-intersezioni"],
  contains: [["mat.s.parabola-intersezioni", 0.5]],
  example: {
    prompt: [formula("f(x) = \\frac{x^{2} + x - 2}{x - 1}")],
    steps: [
      [
        text("Prima il dominio."),
        formula("x - 1 \\ne 0 \\quad\\rightarrow\\quad x \\ne 1"),
      ],
      [
        text("Zeri: poni il numeratore uguale a 0."),
        formula(
          "x^{2} + x - 2 = 0 \\quad\\rightarrow\\quad x = -2 \\ \\text{ oppure } \\ x = 1"
        ),
      ],
      [
        text(
          "x = 1 è fuori dal dominio: si scarta. Resta un solo zero, x = −2. Il grafico taglia l’asse x in (−2; 0)."
        ),
      ],
      [
        text("Asse y: calcola f(0). Il grafico taglia l’asse y in (0; 2)."),
        formula("f(0) = \\frac{-2}{-1} = 2"),
      ],
    ],
  },
  id: ZERI,
  lesson: [
    text(
      "Uno zero di una funzione è un numero x del dominio in cui la funzione vale 0. Si trova risolvendo l’equazione f(x) = 0."
    ),
    text(
      "Sul grafico gli zeri sono le ascisse dei punti in cui la curva incontra l’asse x. Quei punti hanno coordinate (x; 0)."
    ),
    formula(
      "f(x) = x^{2} - 4 \\qquad x^{2} - 4 = 0 \\quad\\rightarrow\\quad x = -2 \\ \\text{ oppure } \\ x = 2"
    ),
    text(
      "L’intersezione con l’asse y si trova mettendo x = 0: è il punto (0; f(0)). Ce n’è al massimo una, e c’è solo se 0 appartiene al dominio."
    ),
    formula("f(0) = -4 \\quad\\rightarrow\\quad (0; -4)"),
    text(
      "Funzione fratta: una frazione vale 0 quando il numeratore vale 0 e il denominatore no. Risolvi numeratore = 0 e scarta le soluzioni escluse dal dominio."
    ),
    formula(
      "f(x) = \\frac{x^{2} - 9}{x - 3} \\qquad x^{2} - 9 = 0 \\ \\rightarrow\\ x = \\pm 3 \\qquad x \\ne 3 \\ \\rightarrow\\ \\text{unico zero: } x = -3"
    ),
    text(
      "Funzione con radice: la radice di A vale 0 solo quando A vale 0. Quindi poni il radicando uguale a 0."
    ),
    text(
      "Ordine di lavoro: prima il dominio, poi gli zeri. Una soluzione fuori dal dominio non è uno zero."
    ),
  ],
  misconceptions: [
    {
      answer: 1,
      description:
        "Conti come zero una soluzione del numeratore che è esclusa dal dominio",
      id: FUORI_DOMINIO,
      note: "Il numeratore si annulla per x = 1 e x = −1. Ma x = 1 annulla anche il denominatore: è fuori dal dominio. Lo zero è uno solo, x = −1.",
      question: "Quanti zeri ha la funzione f(x) = (x² − 1)/(x − 1)?",
    },
  ],
  needs: [DOMINIO_FRATTE, "mat.f.annullamento", "mat.s.formula"],
  problems: ramp(zeroEntries, (fn) => {
    const zeros = zerosOf(fn);

    return {
      prompt: [
        text(
          "Trova il dominio, poi gli zeri e l’intersezione del grafico con l’asse y."
        ),
        formula(functionTex(fn)),
      ],
      steps: [
        ask(
          "Quanti zeri ha la funzione?",
          zeros.length,
          trapped(FUORI_DOMINIO, ascending(fn.roots).length)
        ),
        ...extremeSteps(zeros, ZERO_LABELS),
        inDomain(fn, 0)
          ? ask("Ordinata dell’intersezione con l’asse y", fn.at(0))
          : ask("Quante intersezioni ha il grafico con l’asse y?", 0),
      ],
    };
  }),
  title: "Zeri e intersezioni con gli assi",
  unit: UNIT,
});

/* ----------------------------------------------------------------- segno */

const signEntries: readonly Expr[] = [
  poly([2, -6]),
  poly([-1, 2]),
  poly([1, 0, -4]),
  poly([-1, 0, 9]),
  poly([1, -4, 3]),
  ratio(poly([1, -1]), poly([1, 2])),
  poly([1, 0, 1]),
  root(poly([1, -1])),
  poly([1, -6, 9]),
  ratio(poly([-1, 3]), poly([1, 1])),
  ratio(poly([1, 0, -4]), X),
  poly([1, 0], [1, 0, -9]),
  ratio(poly([1, -2]), poly([1, -2, 1])),
  ratio(poly([1, -1, -2]), poly([1, 3])),
];

const POSITIVE_COUNT = "Quanti numeri interi da −5 a 5 rendono f(x) > 0?";
const NEGATIVE_COUNT = "Quanti numeri interi da −5 a 5 rendono f(x) < 0?";

const segno = skill({
  contains: [
    ["mat.s.disequazioni-fratte", 0.6],
    [ZERI, 0.4],
  ],
  example: {
    prompt: [formula("f(x) = \\frac{x^{2} - 1}{x - 3}")],
    steps: [
      [
        text(
          "Punti di confine: gli zeri del numeratore, −1 e 1, e il valore escluso 3."
        ),
      ],
      [
        text(
          "Segni: x² − 1 è positivo fuori da −1 e 1. Il denominatore x − 3 è positivo per x > 3."
        ),
        formula(
          "\\begin{array}{c|cccc} & x<-1 & -1<x<1 & 1<x<3 & x>3 \\\\ \\hline x^{2}-1 & + & - & + & + \\\\ x-3 & - & - & - & + \\\\ \\hline f(x) & - & + & - & + \\end{array}"
        ),
      ],
      [
        text("Leggi l’ultima riga."),
        formula(
          "f(x) > 0 \\ \\text{ per } \\ -1 < x < 1 \\ \\text{ oppure } \\ x > 3"
        ),
      ],
      [
        text(
          "Interi da −5 a 5 con f(x) > 0: sono 0, 4 e 5. In −1 e in 1 la funzione vale 0, in 3 non esiste."
        ),
      ],
    ],
  },
  id: SEGNO,
  lesson: [
    text(
      "Studiare il segno di una funzione vuol dire trovare per quali x è positiva, per quali è negativa e dove vale 0. Sul grafico: dove la curva sta sopra l’asse x e dove sta sotto."
    ),
    text(
      "Si risolve la disequazione f(x) > 0. Dove è vera, la funzione è positiva. Nel resto del dominio, tolti gli zeri, è negativa."
    ),
    formula("f(x) = 2x - 6 \\qquad 2x - 6 > 0 \\quad\\rightarrow\\quad x > 3"),
    text(
      "Quindi 2x − 6 è positiva per x > 3, negativa per x < 3 e vale 0 in x = 3."
    ),
    text(
      "Per una funzione fratta studia il segno di numeratore e denominatore, poi fai lo schema dei segni, come nelle disequazioni fratte."
    ),
    formula(
      "f(x) = \\frac{x - 1}{x + 2} \\qquad \\begin{array}{c|ccc} & x<-2 & -2<x<1 & x>1 \\\\ \\hline x-1 & - & - & + \\\\ x+2 & - & + & + \\\\ \\hline f(x) & + & - & + \\end{array}"
    ),
    text(
      "Il segno può cambiare solo in uno zero o in un punto dove il dominio si interrompe. Questi numeri sono i punti di confine dello schema."
    ),
    text(
      "Una radice quadrata non è mai negativa. Quindi √(x − 1) è positiva in tutto il dominio, tranne nello zero x = 1. Lo stesso vale per un quadrato: (x − 3)² è positivo per ogni x diverso da 3."
    ),
    text(
      "Nel grafico il segno dice quali zone del piano restano vuote. È il terzo passo dello studio di funzione, dopo il dominio e gli zeri."
    ),
  ],
  needs: [ZERI, "mat.s.disequazioni-fratte"],
  problems: ramp(signEntries, (fn) => {
    const edges = ascending([...zerosOf(fn), ...domainEdges(fn)]);

    const positive = ask(
      POSITIVE_COUNT,
      countOf(WINDOW, (x) => inDomain(fn, x) && fn.at(x) > 0)
    );

    const negative = ask(
      NEGATIVE_COUNT,
      countOf(WINDOW, (x) => inDomain(fn, x) && fn.at(x) < 0)
    );

    return {
      prompt: [
        text(
          "Studia il segno della funzione. Scrivi i punti di confine, cioè gli zeri e i punti dove il dominio si interrompe. Poi conta."
        ),
        formula(functionTex(fn)),
      ],
      steps:
        edges.length > 2
          ? [...edgeSteps(edges), positive]
          : [...edgeSteps(edges), positive, negative],
    };
  }),
  title: "Il segno di una funzione",
  unit: UNIT,
});

/* -------------------------------------------------------------- immagine */

const immagine = theory({
  after: [CONCETTO, SEGNO, "mat.p.numeri-reali"],
  id: IMMAGINE,
  items: [
    recall(
      `${IMMAGINE}.dominio`,
      "Come si chiama l’insieme di partenza di una funzione?",
      "dominio",
      ["il dominio", "insieme di definizione", "campo di esistenza"]
    ),
    recall(
      `${IMMAGINE}.codominio`,
      "Come si chiama l’insieme di arrivo di una funzione?",
      "codominio",
      ["il codominio"]
    ),
    recall(
      `${IMMAGINE}.immagine`,
      "Come si chiama l’insieme dei valori che la funzione assume davvero?",
      "immagine",
      [
        "l’immagine",
        "l'immagine",
        "insieme immagine",
        "immagine della funzione",
        "insieme delle immagini",
      ]
    ),
    recall(
      `${IMMAGINE}.una`,
      "Quante immagini ha ogni elemento del dominio di una funzione?",
      "una",
      ["1", "una sola", "uno", "una e una sola", "solo una", "esattamente una"]
    ),
    recall(
      `${IMMAGINE}.controimmagini`,
      "Per f(x) = x² da R a R, quante controimmagini ha il numero 9?",
      "due",
      ["2"]
    ),
    explain(
      `${IMMAGINE}.definizioni`,
      "Dai la definizione di funzione, di dominio, di codominio e di immagine.",
      "Dati due insiemi A e B, una funzione da A a B è una legge che a ogni elemento di A associa uno e un solo elemento di B. L’insieme A si chiama dominio, l’insieme B si chiama codominio. Se y = f(x), y è l’immagine di x. L’immagine della funzione è l’insieme degli elementi di B che sono immagine di almeno un elemento di A: è un sottoinsieme del codominio.",
      [
        [
          "funzione",
          "Una funzione da A a B associa a ogni elemento di A uno e un solo elemento di B",
        ],
        [
          "insiemi",
          "A è il dominio (insieme di partenza), B è il codominio (insieme di arrivo)",
        ],
        [
          "immagine",
          "L’immagine è l’insieme dei valori effettivamente assunti, cioè degli y che sono f(x) per qualche x del dominio",
        ],
      ],
      [
        ["sottoinsieme", "L’immagine è un sottoinsieme del codominio"],
        [
          "reale",
          "Se A e B sono insiemi di numeri reali si parla di funzione reale di variabile reale",
        ],
      ]
    ),
    explain(
      `${IMMAGINE}.differenza`,
      "Che differenza c’è tra codominio e immagine? Fai un esempio.",
      "Il codominio è l’insieme di arrivo scelto nella definizione della funzione. L’immagine è l’insieme dei valori che la funzione assume davvero, e può essere più piccola del codominio. Ad esempio f(x) = x² da R a R ha codominio R, ma la sua immagine è l’insieme dei numeri maggiori o uguali a 0, perché un quadrato non è mai negativo. Il numero −4 sta nel codominio ma non nell’immagine: non ha controimmagini.",
      [
        ["codominio", "Il codominio è l’insieme di arrivo fissato"],
        [
          "immagine",
          "L’immagine contiene solo i valori assunti e può essere più piccola del codominio",
        ],
        [
          "esempio",
          "Dà un esempio corretto, come x² da R a R con immagine [0; +∞)",
        ],
      ],
      [
        [
          "controimmagine",
          "Un elemento del codominio fuori dall’immagine non ha controimmagini",
        ],
      ]
    ),
  ],
  lesson: [
    text(
      "Definizione. Dati due insiemi A e B, una funzione da A a B è una legge che a ogni elemento di A associa uno e un solo elemento di B."
    ),
    formula("f : A \\to B \\qquad x \\mapsto y = f(x)"),
    text(
      "A si chiama dominio: è l’insieme di partenza. B si chiama codominio: è l’insieme di arrivo. Se A e B sono insiemi di numeri reali, f è una funzione reale di variabile reale."
    ),
    text(
      "Se y = f(x), y è l’immagine di x e x è una controimmagine di y. Ogni x del dominio ha una sola immagine. Un y del codominio può avere più controimmagini, una sola, oppure nessuna."
    ),
    text(
      "L’immagine della funzione è l’insieme dei valori che la funzione assume davvero. È un sottoinsieme del codominio e può essere più piccola. Alcuni libri chiamano codominio proprio l’immagine: all’orale di’ quale definizione usi."
    ),
    formula(
      "\\text{Im}(f) = \\{\\, y \\in B : y = f(x) \\text{ per almeno un } x \\in A \\,\\}"
    ),
    text(
      "Esempio: f(x) = x² da R a R. Il dominio è R, il codominio è R. L’immagine è l’insieme dei numeri y ≥ 0, perché un quadrato non è mai negativo."
    ),
    formula("\\text{Im}(f) = [0; +\\infty)"),
    text(
      "In questo esempio 9 ha due controimmagini, 3 e −3. Il numero −4 non ne ha nessuna: sta nel codominio ma non nell’immagine."
    ),
    text(
      "Se una funzione è data solo con la formula, il dominio è il dominio naturale: il più grande insieme di numeri reali in cui la formula si può calcolare. Sul grafico il dominio si legge sull’asse x, l’immagine sull’asse y."
    ),
  ],
  title: "Dominio, codominio, immagine",
  unit: UNIT,
});

/* ------------------------------------------------------------- simmetrie */

const near = (first: number, second: number): boolean =>
  Math.abs(first - second) < 1e-9;

/** 1 for an even function, −1 for an odd one, 0 for neither. */
const parityOf = (fn: Expr): number => {
  const samples = [0.5, 1.3, 2, 3.1, 4.7];

  if (samples.some((x) => inDomain(fn, x) !== inDomain(fn, -x))) {
    return 0;
  }

  const defined = samples.filter((x) => inDomain(fn, x));

  if (defined.every((x) => near(fn.at(-x), fn.at(x)))) {
    return 1;
  }

  return defined.every((x) => near(fn.at(-x), -fn.at(x))) ? -1 : 0;
};

type ParityEntry = readonly [fn: Expr, point: number];

const parityEntries: readonly ParityEntry[] = [
  [poly([1, 0, 0]), 3],
  [poly([1, 0, 0, 0]), 2],
  [poly([1, 0, 1]), 2],
  [poly([1, 1, 0]), 3],
  [poly([1, 0, -1, 0]), 2],
  [poly([1, 0, -3, 0, 0]), 2],
  [ratio(ONE, X), 2],
  [poly([1, 0, 0, 1]), 2],
  [plus(absolute(X), poly([-3])), 4],
  [ratio(X, poly([1, 0, 1])), 2],
  [ratio(poly([1, 0, -1]), poly([1, 0, 4])), 4],
  [poly([1, -2, 1]), 3],
  [root(poly([1, 0, 9])), 4],
  [times(X, absolute(X)), 3],
];

const simmetrie = skill({
  after: [IMMAGINE],
  contains: [[CONCETTO, 0.5]],
  example: {
    prompt: [formula("f(x) = \\frac{x^{3}}{x^{2} + 1}")],
    steps: [
      [
        text("Prova con un numero: calcola f(2) e f(−2)."),
        formula(
          "f(2) = \\frac{8}{5} \\qquad f(-2) = \\frac{-8}{5} = -\\frac{8}{5}"
        ),
      ],
      [
        text(
          "I due valori sono opposti: forse è dispari. Per esserne sicuro scrivi −x al posto di x."
        ),
        formula(
          "f(-x) = \\frac{(-x)^{3}}{(-x)^{2} + 1} = \\frac{-x^{3}}{x^{2} + 1}"
        ),
      ],
      [
        text(
          "Il risultato è l’opposto di f(x), per ogni x. La funzione è dispari: il codice da scrivere è −1."
        ),
        formula("f(-x) = -f(x)"),
      ],
    ],
  },
  id: SIMMETRIE,
  lesson: [
    text(
      "Alcune funzioni hanno un grafico simmetrico. Lo scopri confrontando f(−x) con f(x)."
    ),
    text(
      "Una funzione è pari se f(−x) = f(x) per ogni x del dominio. Il grafico è simmetrico rispetto all’asse y: la parte sinistra è lo specchio della destra."
    ),
    formula("f(x) = x^{2} - 1 \\qquad f(-x) = (-x)^{2} - 1 = x^{2} - 1 = f(x)"),
    text(
      "Una funzione è dispari se f(−x) = −f(x) per ogni x del dominio. Il grafico è simmetrico rispetto all’origine."
    ),
    formula(
      "f(x) = x^{3} - x \\qquad f(-x) = (-x)^{3} - (-x) = -x^{3} + x = -f(x)"
    ),
    text(
      "Molte funzioni non sono né pari né dispari. Esempio: f(x) = x² + x. Qui f(2) = 6 e f(−2) = 2: i due valori non sono né uguali né opposti."
    ),
    text(
      "Metodo. Scrivi −x al posto di x e semplifica. Una potenza pari cancella il meno, una potenza dispari lo conserva. Serve anche un dominio simmetrico rispetto allo 0."
    ),
    text(
      "Una prova con un numero, come f(2) e f(−2), basta per dire di no. Per dire di sì serve il calcolo con −x, che vale per ogni x."
    ),
    text(
      "Per un polinomio: solo potenze pari di x, più il termine noto, danno una funzione pari. Solo potenze dispari danno una funzione dispari. Potenze miste: nessuna delle due."
    ),
  ],
  needs: [CONCETTO],
  problems: ramp(parityEntries, ([fn, point]) => ({
    prompt: [
      text(
        "Calcola i due valori. Poi stabilisci con f(−x) se la funzione è pari, dispari o nessuna delle due."
      ),
      formula(functionTex(fn)),
    ],
    steps: [
      ask(`f(${signed(point)}) =`, fn.at(point)),
      ask(`f(${signed(-point)}) =`, fn.at(-point)),
      ask(
        "Scrivi 1 se è pari, −1 se è dispari, 0 se non è né pari né dispari",
        parityOf(fn)
      ),
    ],
  })),
  title: "Funzioni pari e dispari",
  unit: UNIT,
});

/* ------------------------------------------------------------- monotonia */

const vertexX = (coefficients: Poly): number =>
  clean(-(coefficients[1] ?? 0) / (2 * (coefficients[0] ?? 1)));

const lineExercise = ([coefficients, first, second]: readonly [
  Poly,
  number,
  number,
]): Exercise => ({
  prompt: [
    text(
      "Calcola i due valori e confrontali. Poi di’ se la funzione è crescente o decrescente."
    ),
    formula(functionTex(poly(coefficients))),
  ],
  steps: [
    ask(`f(${signed(first)}) =`, valueAt(coefficients, first)),
    ask(`f(${signed(second)}) =`, valueAt(coefficients, second)),
    ask(
      "Scrivi 1 se la funzione è crescente, −1 se è decrescente",
      Math.sign(coefficients[0] ?? 0)
    ),
  ],
});

const turnExercise = (coefficients: Poly): Exercise => {
  const turn = vertexX(coefficients);
  const opensUp = (coefficients[0] ?? 0) > 0;

  return {
    prompt: [
      text(
        "Il grafico è una parabola. Trova dove la funzione cambia andamento e il suo valore minimo o massimo."
      ),
      formula(functionTex(poly(coefficients))),
    ],
    steps: [
      ask("La funzione cambia andamento in x =", turn),
      ask(
        "Scrivi 1 se a destra di quel punto è crescente, −1 se è decrescente",
        opensUp ? 1 : -1
      ),
      ask(
        opensUp
          ? "Valore minimo della funzione"
          : "Valore massimo della funzione",
        valueAt(coefficients, turn)
      ),
    ],
  };
};

const rangeExercise = ([coefficients, low, high]: readonly [
  Poly,
  number,
  number,
]): Exercise => {
  const ends = [valueAt(coefficients, low), valueAt(coefficients, high)];
  const turn = vertexX(coefficients);

  const inner =
    coefficients.length === 3 && turn > low && turn < high
      ? [valueAt(coefficients, turn)]
      : [];

  const smallest = Math.min(...ends, ...inner);
  const largest = Math.max(...ends, ...inner);

  return {
    prompt: [
      text(
        `Considera la funzione solo nell’intervallo chiuso da ${signed(low)} a ${signed(high)}. Trova il valore più piccolo e il valore più grande che assume.`
      ),
      formula(
        `${functionTex(poly(coefficients))} \\qquad x \\in [${low}; ${high}]`
      ),
    ],
    steps: [
      ask(
        "Valore minimo nell’intervallo",
        smallest,
        trapped(SOLO_ESTREMI, Math.min(...ends))
      ),
      ask(
        "Valore massimo nell’intervallo",
        largest,
        trapped(SOLO_ESTREMI, Math.max(...ends))
      ),
    ],
  };
};

const monotonia = skill({
  after: [SIMMETRIE, "mat.r.retta-grafico"],
  contains: [["mat.s.vertice", 0.6]],
  example: {
    prompt: [
      formula("f(x) = -x^{2} + 6x - 5 \\qquad x \\in [0; 4]"),
      text(
        "Dove cresce, dove decresce, e quali sono il valore massimo e il valore minimo nell’intervallo?"
      ),
    ],
    steps: [
      [
        text("Il grafico è una parabola. Trova l’ascissa del vertice."),
        formula("x_{V} = -\\frac{b}{2a} = -\\frac{6}{-2} = 3"),
      ],
      [
        text(
          "Il coefficiente di x² è negativo: la parabola sale fino al vertice e poi scende. La funzione è crescente per x < 3 e decrescente per x > 3."
        ),
      ],
      [
        text(
          "Il 3 sta nell’intervallo. Calcola f nel vertice e nei due estremi."
        ),
        formula("f(3) = 4 \\qquad f(0) = -5 \\qquad f(4) = 3"),
      ],
      [text("Confronta i tre valori: il massimo è 4, il minimo è −5.")],
    ],
  },
  id: MONOTONIA,
  lesson: [
    text(
      "Una funzione è crescente in un intervallo se, quando x aumenta, aumenta anche f(x). Leggendo il grafico da sinistra a destra, la curva sale."
    ),
    formula("x_{1} < x_{2} \\quad\\Rightarrow\\quad f(x_{1}) < f(x_{2})"),
    text(
      "È decrescente se, quando x aumenta, f(x) diminuisce: la curva scende."
    ),
    formula("x_{1} < x_{2} \\quad\\Rightarrow\\quad f(x_{1}) > f(x_{2})"),
    text(
      "Retta y = mx + q: è crescente su tutto R se m > 0, decrescente se m < 0. Con m = 0 è costante."
    ),
    text(
      "Parabola: cambia andamento nel vertice. Con a > 0 scende fino al vertice e poi sale: il vertice dà il valore minimo. Con a < 0 sale e poi scende: il vertice dà il valore massimo."
    ),
    formula(
      "f(x) = x^{2} - 4x + 1 \\qquad x_{V} = -\\frac{b}{2a} = 2 \\qquad f(2) = -3"
    ),
    text(
      "Questa funzione è decrescente per x < 2 e crescente per x > 2. Il suo valore minimo è −3. Su tutto R non è né crescente né decrescente: lo è a tratti."
    ),
    text(
      "Su un intervallo chiuso una parabola prende il valore più grande e il più piccolo nel vertice, se sta nell’intervallo, oppure negli estremi. Calcola f in quei punti e confronta."
    ),
  ],
  misconceptions: [
    {
      answer: -1,
      description:
        "Su un intervallo calcoli la funzione solo negli estremi e dimentichi il vertice",
      id: SOLO_ESTREMI,
      note: "Il vertice ha ascissa 1, che sta nell’intervallo. Lì la funzione vale 1 − 2 = −1, meno che negli estremi, dove vale 0 e 3.",
      question:
        "Qual è il valore minimo di f(x) = x² − 2x nell’intervallo chiuso da 0 a 3?",
    },
  ],
  needs: ["mat.s.vertice", CONCETTO],
  problems: graded([
    ...(
      [
        [[2, -1], 1, 3],
        [[-3, 4], 0, 2],
        [[-1, 6], 2, 5],
      ] as const
    ).map(lineExercise),
    ...(
      [
        [1, -6, 5],
        [-1, 2, 3],
        [1, 4, 0],
        [-1, -6, -5],
        [-2, 6, 1],
      ] as const
    ).map(turnExercise),
    ...(
      [
        [[-2, 5], 1, 4],
        [[1, -4, 3], 0, 5],
        [[1, -2, -3], 2, 5],
        [[-1, 4, 0], 1, 5],
        [[-1, 2, 8], -3, 0],
        [[2, -6, 1], 0, 2],
      ] as const
    ).map(rangeExercise),
  ]),
  title: "Funzioni crescenti e decrescenti",
  unit: UNIT,
});

/* ------------------------------------------------------------- iniettive */

const iniettive = theory({
  after: [IMMAGINE, MONOTONIA],
  id: INIETTIVE,
  items: [
    recall(
      `${INIETTIVE}.iniettiva`,
      "Come si chiama una funzione che a elementi diversi del dominio associa sempre immagini diverse?",
      "iniettiva",
      ["funzione iniettiva", "iniettive", "ingettiva"]
    ),
    recall(
      `${INIETTIVE}.suriettiva`,
      "Come si chiama una funzione la cui immagine coincide con il codominio?",
      "suriettiva",
      ["funzione suriettiva", "surgettiva", "suriettive"]
    ),
    recall(
      `${INIETTIVE}.biiettiva`,
      "Come si chiama una funzione che è sia iniettiva sia suriettiva?",
      "biiettiva",
      [
        "biunivoca",
        "biettiva",
        "bigettiva",
        "funzione biiettiva",
        "funzione biunivoca",
        "corrispondenza biunivoca",
        "biiettiva o biunivoca",
      ]
    ),
    recall(
      `${INIETTIVE}.al-massimo`,
      "In una funzione iniettiva, quante controimmagini ha al massimo ogni elemento del codominio?",
      "una",
      ["1", "uno", "una sola", "al massimo una", "solo una"]
    ),
    explain(
      `${INIETTIVE}.definizioni`,
      "Definisci funzione iniettiva, suriettiva e biiettiva.",
      "Sia f una funzione da A a B. La funzione è iniettiva se a elementi diversi di A corrispondono immagini diverse: da x₁ ≠ x₂ segue f(x₁) ≠ f(x₂). È suriettiva se ogni elemento di B è immagine di almeno un elemento di A, cioè se l’immagine coincide con il codominio. È biiettiva, o biunivoca, se è sia iniettiva sia suriettiva: allora ogni elemento di B ha esattamente una controimmagine.",
      [
        [
          "iniettiva",
          "Iniettiva: elementi diversi del dominio hanno immagini diverse",
        ],
        [
          "suriettiva",
          "Suriettiva: ogni elemento del codominio è immagine di almeno un elemento del dominio",
        ],
        ["biiettiva", "Biiettiva: è sia iniettiva sia suriettiva"],
      ],
      [
        [
          "controimmagini",
          "In termini di controimmagini: al massimo una, almeno una, esattamente una",
        ],
        ["inversa", "Una funzione è invertibile se e solo se è biiettiva"],
      ]
    ),
    explain(
      `${INIETTIVE}.quadrato`,
      "La funzione f(x) = x² da R a R è iniettiva? È suriettiva? Come si può renderla biiettiva?",
      "Non è iniettiva, perché due numeri diversi possono avere la stessa immagine: f(2) = f(−2) = 4. Non è suriettiva, perché i numeri negativi del codominio non sono immagine di nessun x: per esempio −1 non è un quadrato. Diventa biiettiva se si restringono dominio e codominio ai numeri maggiori o uguali a 0: da [0; +∞) a [0; +∞) ogni y ha esattamente una controimmagine, la sua radice quadrata.",
      [
        [
          "non-iniettiva",
          "Non è iniettiva e lo mostra con un controesempio, come f(2) = f(−2)",
        ],
        [
          "non-suriettiva",
          "Non è suriettiva perché i numeri negativi non sono immagine di nessun x",
        ],
        [
          "restrizione",
          "Restringendo dominio e codominio a [0; +∞) diventa biiettiva",
        ],
      ],
      [
        [
          "grafico",
          "Una retta orizzontale sopra l’asse x taglia la parabola in due punti: per questo non è iniettiva",
        ],
      ]
    ),
  ],
  lesson: [
    text(
      "Sia f una funzione da A a B. Le tre definizioni che seguono dicono quante controimmagini può avere un elemento di B."
    ),
    text(
      "f è iniettiva se a elementi diversi di A corrispondono immagini diverse. Quindi ogni y di B ha al massimo una controimmagine."
    ),
    formula("x_{1} \\ne x_{2} \\quad\\Rightarrow\\quad f(x_{1}) \\ne f(x_{2})"),
    text(
      "f è suriettiva se ogni elemento di B è immagine di almeno un elemento di A. Quindi l’immagine coincide con il codominio."
    ),
    text(
      "f è biiettiva, o biunivoca, se è sia iniettiva sia suriettiva. Allora ogni y di B ha esattamente una controimmagine."
    ),
    text(
      "Esempio: f(x) = 2x + 1 da R a R è biiettiva. Ogni y ha la sola controimmagine x = (y − 1)/2."
    ),
    text(
      "Controesempio: f(x) = x² da R a R. Non è iniettiva, perché f(2) = f(−2) = 4. Non è suriettiva, perché −1 non è immagine di nessun x."
    ),
    text(
      "Sul grafico: f è iniettiva se ogni retta orizzontale incontra il grafico al massimo in un punto. Una funzione crescente in tutto il dominio, o decrescente in tutto il dominio, è iniettiva."
    ),
    text(
      "Le tre proprietà dipendono anche da A e B. La stessa legge x², presa da [0; +∞) a [0; +∞), è biiettiva."
    ),
    text(
      "Una funzione ha la funzione inversa se e solo se è biiettiva. È il prossimo argomento."
    ),
  ],
  title: "Funzioni iniettive, suriettive, biiettive",
  unit: UNIT,
});

/* --------------------------------------------------------------- inversa */

const INVERSE_LABEL = "f⁻¹(x) =";

const inverseSteps = (
  expected: string,
  target: number,
  value: number,
  forward: number
): readonly StepSpec[] => [
  askFormula(INVERSE_LABEL, expected),
  ask(
    `f⁻¹(${signed(target)}) =`,
    value,
    trapped(
      RECIPROCO,
      Number.isFinite(forward) && forward !== 0 ? 1 / forward : undefined
    )
  ),
];

/** f(x) = (ax + b)/(cx + d), with the number at which the inverse is asked. */
type Homographic = readonly [
  a: number,
  b: number,
  c: number,
  d: number,
  target: number,
];

const homographicTex = ([a, b, c, d]: Homographic): string => {
  if (c !== 0) {
    return `\\frac{${polyTex([a, b])}}{${polyTex([c, d])}}`;
  }

  return d === 1 ? tidyTex([a, b]) : `\\frac{${polyTex([a, b])}}{${d}}`;
};

/** The inverse of (ax + b)/(cx + d) is (−dx + b)/(cx − a). */
const homographicInverse = ([a, b, c, d]: Homographic): string => {
  if (c !== 0) {
    return `${bracketedPlain(polyPlain([-d, b]))}/${bracketedPlain(polyPlain([c, -a]))}`;
  }

  const top = polyPlain(scale([d, -b], Math.sign(a)));
  const bottom = Math.abs(a);

  return bottom === 1 ? top : `${bracketedPlain(top)}/${bottom}`;
};

const homographicExercise = (entry: Homographic): Exercise => {
  const [a, b, c, d, target] = entry;

  return {
    prompt: [
      text("Trova la funzione inversa. Poi calcola il valore richiesto."),
      formula(`f(x) = ${homographicTex(entry)}`),
    ],
    steps: inverseSteps(
      homographicInverse(entry),
      target,
      (-d * target + b) / (c * target - a),
      (a * target + b) / (c * target + d)
    ),
  };
};

/** f(x) = √(x − h) + k, whose inverse is (x − k)² + h. */
const rootInverseExercise = ([h, k, target]: readonly [
  number,
  number,
  number,
]): Exercise => {
  const inverse = addPolys(
    expand([
      [1, -k],
      [1, -k],
    ]),
    [h]
  );

  return {
    prompt: [
      text("Trova la funzione inversa. Poi calcola il valore richiesto."),
      formula(functionTex(lifted(root(poly([1, -h])), k))),
    ],
    steps: inverseSteps(
      polyPlain(inverse),
      target,
      valueAt(inverse, target),
      Math.sqrt(target - h) + k
    ),
  };
};

/** f(x) = (x − h)² + k for x ≥ h, whose inverse is √(x − k) + h. */
const squareInverseExercise = ([h, k, target]: readonly [
  number,
  number,
  number,
]): Exercise => {
  const forward = addPolys(
    expand([
      [1, -h],
      [1, -h],
    ]),
    [k]
  );

  const inverse = lifted(root(poly([1, -k])), h);

  return {
    prompt: [
      text(
        `La funzione è considerata solo per x ≥ ${signed(h)}, dove è invertibile. Trova la funzione inversa. Poi calcola il valore richiesto.`
      ),
      formula(`${functionTex(poly(forward))} \\qquad x \\ge ${h}`),
    ],
    steps: inverseSteps(
      inverse.plain,
      target,
      inverse.at(target),
      valueAt(forward, target)
    ),
  };
};

const inversa = skill({
  after: [INIETTIVE],
  contains: [["mat.e.formule", 0.6]],
  example: {
    prompt: [formula("f(x) = \\frac{3x - 1}{x + 2}")],
    steps: [
      [
        text("Scrivi y al posto di f(x) e togli il denominatore."),
        formula("y(x + 2) = 3x - 1 \\quad\\rightarrow\\quad xy + 2y = 3x - 1"),
      ],
      [
        text("Porta a sinistra i termini con la x e raccogli la x."),
        formula(
          "xy - 3x = -2y - 1 \\quad\\rightarrow\\quad x(y - 3) = -2y - 1"
        ),
      ],
      [
        text("Dividi per y − 3. Poi cambia i segni sopra e sotto."),
        formula("x = \\frac{-2y - 1}{y - 3} = \\frac{2y + 1}{3 - y}"),
      ],
      [
        text("Scambia i nomi delle variabili."),
        formula("f^{-1}(x) = \\frac{2x + 1}{3 - x}"),
      ],
      [
        text(
          "Controllo con un numero: f(3) = 8/5, e l’inversa riporta 8/5 in 3."
        ),
        formula(
          "f^{-1}\\!\\left(\\frac{8}{5}\\right) = \\frac{\\frac{16}{5} + 1}{3 - \\frac{8}{5}} = \\frac{21}{5} \\cdot \\frac{5}{7} = 3"
        ),
      ],
    ],
  },
  id: INVERSA,
  lesson: [
    text(
      "Una funzione f porta x in y. La funzione inversa fa il percorso al contrario: riporta y in x. Si scrive f⁻¹ e si legge «f alla meno uno»."
    ),
    formula("f(x) = 2x + 3 \\qquad f(2) = 7 \\qquad f^{-1}(7) = 2"),
    text(
      "L’inversa esiste solo se f è biiettiva: ogni y deve avere una sola controimmagine. Altrimenti non sapresti a quale x tornare."
    ),
    text(
      "Metodo. Primo: scrivi y = f(x). Secondo: risolvi l’equazione rispetto a x, come una formula inversa. Terzo: scambia i nomi x e y."
    ),
    formula(
      "y = 2x + 3 \\quad\\rightarrow\\quad x = \\frac{y - 3}{2} \\quad\\rightarrow\\quad f^{-1}(x) = \\frac{x - 3}{2}"
    ),
    text(
      "Controllo: applica f e poi f⁻¹, devi tornare al numero di partenza. Qui f(2) = 7 e f⁻¹(7) = (7 − 3)/2 = 2."
    ),
    text(
      "Attenzione al simbolo: f⁻¹ non è 1/f. L’inversa di 2x + 3 non è 1/(2x + 3)."
    ),
    text(
      "f(x) = x² su tutto R non è invertibile, perché 3 e −3 hanno lo stesso quadrato. Se tieni solo x ≥ 0 diventa invertibile, e la sua inversa è la radice quadrata."
    ),
    text(
      "I grafici di f e di f⁻¹ sono simmetrici rispetto alla retta y = x. Dominio e immagine si scambiano."
    ),
  ],
  misconceptions: [
    {
      answer: 3,
      description: "Leggi f⁻¹ come 1/f, il reciproco della funzione",
      id: RECIPROCO,
      note: "f⁻¹(6) è il numero x che f porta in 6. Da 2x = 6 si ha x = 3. Non è 1/f(6) = 1/12.",
      question: "Se f(x) = 2x, quanto vale f⁻¹(6)?",
    },
  ],
  needs: ["mat.e.formule", CONCETTO],
  problems: graded([
    homographicExercise([1, -5, 0, 1, 2]),
    homographicExercise([3, 0, 0, 1, 12]),
    homographicExercise([2, 3, 0, 1, 11]),
    homographicExercise([-1, 5, 0, 1, 2]),
    homographicExercise([1, 1, 0, 4, 3]),
    homographicExercise([-2, 8, 0, 1, 2]),
    homographicExercise([3, -2, 0, 5, 2]),
    homographicExercise([0, 1, 1, 0, 4]),
    homographicExercise([0, 2, 1, -1, 2]),
    rootInverseExercise([1, 0, 3]),
    homographicExercise([1, 1, 1, -2, 2]),
    squareInverseExercise([0, -4, 5]),
    homographicExercise([2, -1, 1, 3, 1]),
    rootInverseExercise([-3, 2, 5]),
  ]),
  title: "La funzione inversa",
  unit: UNIT,
});

/* -------------------------------------------------------------- composta */

const pairPrompt = (instruction: string, outer: Expr, inner: Expr) => [
  text(instruction),
  formula(`${functionTex(outer)} \\qquad ${functionTex(inner, "g")}`),
];

type Pairing = readonly [outer: Expr, inner: Expr, point: number];

const valuesExercise = ([outer, inner, point]: Pairing): Exercise => {
  const direct = outer.at(inner.at(point));
  const swapped = inner.at(outer.at(point));

  return {
    prompt: pairPrompt("Calcola i due valori.", outer, inner),
    steps: [
      ask(`f(g(${signed(point)})) =`, direct, trapped(ORDINE, swapped)),
      ask(`g(f(${signed(point)})) =`, swapped, trapped(ORDINE, direct)),
    ],
  };
};

const mixedExercise = ([outer, inner, point]: Pairing): Exercise => ({
  prompt: pairPrompt(
    "Calcola il valore. Poi scrivi la formula della funzione composta.",
    outer,
    inner
  ),
  steps: [
    ask(
      `f(g(${signed(point)})) =`,
      outer.at(inner.at(point)),
      trapped(ORDINE, inner.at(outer.at(point)))
    ),
    askFormula("f(g(x)) =", outer.after(inner).plain),
  ],
});

const formulasExercise = ([outer, inner]: readonly [Expr, Expr]): Exercise => ({
  prompt: pairPrompt(
    "Scrivi le formule delle due funzioni composte.",
    outer,
    inner
  ),
  steps: [
    askFormula("f(g(x)) =", outer.after(inner).plain),
    askFormula("g(f(x)) =", inner.after(outer).plain),
  ],
});

const selfExercise = ([fn, point]: readonly [Expr, number]): Exercise => ({
  prompt: [
    text("Componi la funzione con se stessa."),
    formula(functionTex(fn)),
  ],
  steps: [
    ask(`f(f(${signed(point)})) =`, fn.at(fn.at(point))),
    askFormula("f(f(x)) =", fn.after(fn).plain),
  ],
});

const composta = skill({
  after: [INVERSA],
  contains: [[CONCETTO, 0.6]],
  example: {
    prompt: [formula("f(x) = 2x - 1 \\qquad g(x) = x^{2} + 3")],
    steps: [
      [
        text("f(g(x)): prendi f e al posto della x scrivi tutta la g."),
        formula("f(g(x)) = 2(x^{2} + 3) - 1 = 2x^{2} + 5"),
      ],
      [
        text("g(f(x)): prendi g e al posto della x scrivi tutta la f."),
        formula("g(f(x)) = (2x - 1)^{2} + 3 = 4x^{2} - 4x + 4"),
      ],
      [
        text(
          "Controllo con x = 1. A mano: g(1) = 4 e f(4) = 7. Con la formula: 2 + 5 = 7."
        ),
      ],
    ],
  },
  id: COMPOSTA,
  lesson: [
    text(
      "Comporre due funzioni vuol dire applicarle una dopo l’altra: il risultato della prima è l’ingresso della seconda. Come due chiamate annidate in un programma."
    ),
    formula("(f \\circ g)(x) = f(g(x))"),
    text(
      "Si legge «f composto g». Attenzione all’ordine: si applica prima g, quella più vicina alla x, e poi f."
    ),
    formula("f(x) = x^{2} \\qquad g(x) = x + 3 \\qquad f(g(2)) = f(5) = 25"),
    text(
      "Per la formula: prendi f e al posto della sua x scrivi tutta l’espressione di g, tra parentesi."
    ),
    formula("f(g(x)) = (x + 3)^{2} \\qquad g(f(x)) = x^{2} + 3"),
    text(
      "Le due composizioni sono diverse: l’ordine conta. Con x = 2 la prima dà 25, la seconda dà 7."
    ),
    text(
      "Serve che g(x) stia nel dominio di f. Se f(x) = √x e g(x) = x − 4, allora f(g(x)) = √(x − 4) esiste solo per x ≥ 4."
    ),
    text(
      "Se componi una funzione con la sua inversa torni al punto di partenza: f⁻¹(f(x)) = x."
    ),
  ],
  misconceptions: [
    {
      answer: 9,
      description:
        "Applichi le due funzioni nell’ordine sbagliato: prima f e poi g",
      id: ORDINE,
      note: "In f(g(2)) si parte dall’interno: g(2) = 3, poi f(3) = 9. Il valore 5 è g(f(2)).",
      question: "Se f(x) = x² e g(x) = x + 1, quanto vale f(g(2))?",
    },
  ],
  needs: [CONCETTO, "mat.l.quadrato-binomio"],
  problems: graded([
    valuesExercise([poly([2, 1]), poly([1, 0, 0]), 3]),
    valuesExercise([poly([1, 0, 0]), poly([1, -4]), 6]),
    valuesExercise([poly([3, 0]), poly([1, 2]), 1]),
    valuesExercise([poly([1, 0, 1]), poly([2, 0]), 2]),
    mixedExercise([poly([1, -5]), poly([4, 0]), 3]),
    mixedExercise([poly([1, 0, 0]), poly([3, -1]), 2]),
    mixedExercise([ratio(ONE, X), poly([1, 2]), 2]),
    mixedExercise([root(X), poly([1, 0, 9]), 4]),
    formulasExercise([poly([1, 0, -1]), poly([1, 1])]),
    selfExercise([poly([1, 0, -2]), 3]),
    formulasExercise([poly([2, -3]), poly([1, 1, 0])]),
    formulasExercise([ratio(ONE, X), poly([1, 0, 1])]),
    formulasExercise([root(X), poly([4, 1])]),
    formulasExercise([ratio(ONE, poly([1, -1])), poly([1, 0, 0])]),
  ]),
  title: "La funzione composta",
  unit: UNIT,
});

/* -------------------------------------------------------- trasformazioni */

/** A shift in words, such as «3 unità verso destra e 2 unità verso l’alto». */
const shiftWords = (right: number, up: number): string => {
  const across = `${Math.abs(right)} unità verso ${right > 0 ? "destra" : "sinistra"}`;
  const along = `${Math.abs(up)} unità verso ${up > 0 ? "l’alto" : "il basso"}`;

  if (up === 0) {
    return across;
  }

  return right === 0 ? along : `${across} e ${along}`;
};

/** The polynomial whose graph is the given one moved right and up. */
const shifted = (coefficients: Poly, right: number, up: number): Poly =>
  addPolys(composePolys(coefficients, [1, -right]), [up]);

/** x − a as it is written: x − 3, x + 2 or just x. */
const offsetTex = (right: number): string => tidyTex([1, -right]);

const constantTex = (up: number): string => {
  if (up === 0) {
    return "";
  }

  return up > 0 ? ` + ${up}` : ` - ${-up}`;
};

const readShiftExercise = ([base, right, up]: readonly [
  "square" | "root",
  number,
  number,
]): Exercise => {
  const isSquare = base === "square";

  const moved = isSquare
    ? `(${offsetTex(right)})^{2}`
    : `\\sqrt{${offsetTex(right)}}`;

  return {
    prompt: [
      text(
        `Il grafico della funzione si ottiene da quello di ${isSquare ? "y = x²" : "y = √x"} con una traslazione. Di quanto si sposta? Scrivi un numero positivo per uno spostamento a destra o in alto, negativo a sinistra o in basso.`
      ),
      formula(`y = ${moved}${constantTex(up)}`),
    ],
    steps: [
      ask("Spostamento orizzontale", right, trapped(VERSO, -right)),
      ask("Spostamento verticale", up),
    ],
  };
};

const moveParabolaExercise = ([coefficients, right, up]: readonly [
  Poly,
  number,
  number,
]): Exercise => {
  const turn = vertexX(coefficients);

  return {
    prompt: [
      text(
        `Il grafico di questa parabola viene traslato di ${shiftWords(right, up)}. Trova il nuovo vertice e la nuova funzione.`
      ),
      formula(`y = ${polyTex(coefficients)}`),
    ],
    steps: [
      ask(
        "Ascissa del nuovo vertice",
        turn + right,
        trapped(VERSO, turn - right)
      ),
      ask("Ordinata del nuovo vertice", valueAt(coefficients, turn) + up),
      askFormula(
        "Nuova funzione: y =",
        polyPlain(shifted(coefficients, right, up))
      ),
    ],
  };
};

const moveLineExercise = ([coefficients, right, up]: readonly [
  Poly,
  number,
  number,
]): Exercise => {
  const moved = shifted(coefficients, right, up);

  return {
    prompt: [
      text(
        `Il grafico di questa retta viene traslato di ${shiftWords(right, up)}. Trova la nuova funzione e il suo zero.`
      ),
      formula(`y = ${polyTex(coefficients)}`),
    ],
    steps: [
      askFormula("Nuova funzione: y =", polyPlain(moved)),
      ask(
        "Zero della nuova funzione",
        realRoots(moved)[0] ?? 0,
        trapped(
          VERSO,
          right === 0
            ? undefined
            : realRoots(shifted(coefficients, -right, up))[0]
        )
      ),
    ],
  };
};

type Mirror = "asse x" | "asse y" | "origine";

const MIRROR_WORDS = {
  "asse x": "rispetto all’asse x",
  "asse y": "rispetto all’asse y",
  origine:
    "rispetto all’origine, cioè prima rispetto all’asse x e poi rispetto all’asse y",
} as const;

/** The parabola ax² + bx + c mirrored: −f(x), f(−x) or −f(−x). */
const mirrored = (coefficients: Poly, mirror: Mirror): Poly => {
  const [a = 0, b = 0, c = 0] = coefficients;

  if (mirror === "asse x") {
    return scale(coefficients, -1);
  }

  return mirror === "asse y" ? [a, -b + 0, c] : [-a, b, -c + 0];
};

const mirrorExercise = ([coefficients, mirror]: readonly [
  Poly,
  Mirror,
]): Exercise => {
  const result = mirrored(coefficients, mirror);
  const turn = vertexX(result);

  return {
    prompt: [
      text(
        `Il grafico di questa parabola viene ribaltato con una simmetria ${MIRROR_WORDS[mirror]}. Trova il nuovo vertice e la nuova funzione.`
      ),
      formula(`y = ${polyTex(coefficients)}`),
    ],
    steps: [
      ask("Ascissa del nuovo vertice", turn),
      ask("Ordinata del nuovo vertice", valueAt(result, turn)),
      askFormula("Nuova funzione: y =", polyPlain(result)),
    ],
  };
};

const trasformazioni = skill({
  after: [COMPOSTA, SIMMETRIE],
  contains: [["mat.s.vertice", 0.5]],
  example: {
    prompt: [
      text(
        "Il grafico della parabola viene traslato di 4 unità verso destra e 1 unità verso il basso. Trova il nuovo vertice e la nuova funzione."
      ),
      formula("y = x^{2} + 2x - 3"),
    ],
    steps: [
      [
        text("Trova il vertice di partenza."),
        formula(
          "x_{V} = -\\frac{2}{2} = -1 \\qquad y_{V} = 1 - 2 - 3 = -4 \\qquad V(-1; -4)"
        ),
      ],
      [
        text(
          "Sposta il vertice: aggiungi 4 all’ascissa, togli 1 all’ordinata."
        ),
        formula("V'(3; -5)"),
      ],
      [
        text(
          "Per la formula: scrivi (x − 4) al posto di x, perché vai a destra. Poi togli 1 alla fine."
        ),
        formula("y = (x - 4)^{2} + 2(x - 4) - 3 - 1"),
      ],
      [
        text("Sviluppa. Controllo: per x = 3 viene 9 − 18 + 4 = −5."),
        formula("y = x^{2} - 6x + 4"),
      ],
    ],
  },
  id: TRASFORMAZIONI,
  lesson: [
    text(
      "Da un grafico che conosci puoi ottenerne altri spostandolo o ribaltandolo. La forma non cambia, cambia solo la posizione."
    ),
    text(
      "Traslazione verticale: y = f(x) + b sposta il grafico in alto di b se b è positivo, in basso se b è negativo. A ogni punto si aggiunge b all’ordinata."
    ),
    text(
      "Traslazione orizzontale: y = f(x − a) sposta il grafico a destra di a. Invece y = f(x + a) lo sposta a sinistra di a."
    ),
    formula(
      "y = x^{2} \\quad\\rightarrow\\quad y = (x - 3)^{2} + 2 \\qquad \\text{vertice da } (0; 0) \\text{ a } (3; 2)"
    ),
    text(
      "Qui c’è la trappola: il segno dentro la parentesi è al contrario di come ti aspetti. Con x − 3 il grafico va a destra, perché ora serve x = 3 per avere lo 0 che prima avevi con x = 0."
    ),
    text(
      "Simmetria rispetto all’asse x: y = −f(x). Ogni ordinata cambia segno e il grafico si ribalta tra sopra e sotto."
    ),
    text(
      "Simmetria rispetto all’asse y: y = f(−x). Ogni ascissa cambia segno e il grafico si ribalta tra destra e sinistra."
    ),
    formula(
      "\\begin{array}{l|l} \\text{nuova funzione} & \\text{il punto } (x_{0}; y_{0}) \\text{ va in} \\\\ \\hline y = f(x - a) + b & (x_{0} + a;\\ y_{0} + b) \\\\ y = -f(x) & (x_{0};\\ -y_{0}) \\\\ y = f(-x) & (-x_{0};\\ y_{0}) \\end{array}"
    ),
    text(
      "Per scrivere la nuova formula: per andare a destra di a scrivi (x − a) al posto di ogni x. Per salire di b aggiungi b alla fine."
    ),
  ],
  misconceptions: [
    {
      answer: 4,
      description:
        "Pensi che f(x − a) sposti il grafico a sinistra, seguendo il segno meno",
      id: VERSO,
      note: "Il vertice di y = (x − 4)² sta dove la parentesi vale 0, cioè in x = 4. Il grafico è andato a destra di 4.",
      question:
        "Il grafico di y = (x − 4)² è quello di y = x² spostato in orizzontale. Di quanto? Scrivi un numero positivo se va a destra, negativo se va a sinistra.",
    },
  ],
  needs: ["mat.s.vertice", CONCETTO],
  problems: graded([
    readShiftExercise(["square", 3, 2]),
    readShiftExercise(["square", -1, -5]),
    readShiftExercise(["root", 4, 1]),
    readShiftExercise(["root", -2, -3]),
    moveLineExercise([[2, -4], -3, 0]),
    moveLineExercise([[-1, 3], 0, 2]),
    moveParabolaExercise([[1, -4, 3], 3, 2]),
    moveParabolaExercise([[1, 2, 0], -2, -4]),
    moveParabolaExercise([[-1, 6, -5], -1, 3]),
    moveLineExercise([[3, 6], 4, -3]),
    mirrorExercise([[1, -4, 3], "asse x"]),
    mirrorExercise([[1, -6, 5], "asse y"]),
    moveParabolaExercise([[2, -4, 1], 2, -1]),
    mirrorExercise([[-1, 2, 3], "origine"]),
  ]),
  title: "Traslazioni e simmetrie del grafico",
  unit: UNIT,
});

/* -------------------------------------------------------------- a-tratti */

/**
 * A function with a different polynomial on each zone. `ownerRight` says
 * that a cut point belongs to the zone on its right (x ≥ cut).
 */
interface Piecewise {
  readonly pieces: readonly Poly[];
  readonly cuts: readonly number[];
  readonly ownerRight: boolean;
}

const zoneOf = (fn: Piecewise, x: number): number =>
  countOf(fn.cuts, (cut) => (fn.ownerRight ? x >= cut : x > cut));

const pieceValue = (fn: Piecewise, zone: number, x: number): number =>
  valueAt(fn.pieces[zone] ?? [0], x);

const zoneTex = (fn: Piecewise, zone: number): string => {
  const low = fn.cuts[zone - 1];
  const high = fn.cuts[zone];
  const closed = fn.ownerRight ? "\\ge" : ">";
  const lowSign = fn.ownerRight ? "\\le" : "<";
  const highSign = fn.ownerRight ? "<" : "\\le";

  if (low === undefined) {
    return `x ${highSign} ${high ?? 0}`;
  }

  return high === undefined
    ? `x ${closed} ${low}`
    : `${low} ${lowSign} x ${highSign} ${high}`;
};

const piecewiseTex = (fn: Piecewise): string =>
  `f(x) = \\begin{cases} ${fn.pieces
    .map(
      (piece, zone) => `${tidyTex(piece)} & \\text{se } ${zoneTex(fn, zone)}`
    )
    .join(" \\\\ ")} \\end{cases}`;

const piecewiseValues = ([fn, points]: readonly [
  Piecewise,
  readonly number[],
]): Exercise => ({
  prompt: [
    text(
      "Calcola i valori della funzione. Per ogni numero guarda prima in quale zona cade."
    ),
    formula(piecewiseTex(fn)),
  ],
  steps: points.map((x) => {
    const zone = zoneOf(fn, x);
    const neighbour = fn.ownerRight ? zone - 1 : zone + 1;

    return ask(
      `f(${signed(x)}) =`,
      pieceValue(fn, zone, x),
      trapped(
        CONFINE,
        fn.cuts.includes(x) ? pieceValue(fn, neighbour, x) : undefined
      )
    );
  }),
});

const piecewiseZeros = (fn: Piecewise): Exercise => {
  const candidates = fn.pieces.flatMap((piece, zone) =>
    realRoots(piece).map((x) => ({ x, zone }))
  );

  const zeros = ascending(
    candidates
      .filter((candidate) => zoneOf(fn, candidate.x) === candidate.zone)
      .map((candidate) => candidate.x)
  );

  return {
    prompt: [
      text(
        "Trova gli zeri della funzione. Risolvi ogni formula e tieni solo le soluzioni che cadono nella sua zona."
      ),
      formula(piecewiseTex(fn)),
    ],
    steps: [
      ask(
        "Quanti zeri ha la funzione?",
        zeros.length,
        trapped(FUORI_ZONA, candidates.length)
      ),
      ...extremeSteps(zeros, ZERO_LABELS),
    ],
  };
};

/** f(x) = |mx + q| + k, with two points to compute or, when k < 0, the zeros. */
interface AbsoluteEntry {
  readonly inner: readonly [number, number];
  readonly constant: number;
  readonly points?: readonly [number, number];
}

const absoluteExercise = (entry: AbsoluteEntry): Exercise => {
  const [m, q] = entry.inner;
  const fn = lifted(absolute(poly(entry.inner)), entry.constant);
  const change = ask("La formula cambia in x =", clean(-q / m));

  if (entry.points !== undefined) {
    return {
      prompt: [
        text(
          "Scrivi la funzione a tratti, senza valore assoluto. Trova dove cambia formula, poi calcola i due valori."
        ),
        formula(functionTex(fn)),
      ],
      steps: [
        change,
        ...entry.points.map((x) => ask(`f(${signed(x)}) =`, fn.at(x))),
      ],
    };
  }

  return {
    prompt: [
      text(
        "Scrivi la funzione a tratti, senza valore assoluto. Trova dove cambia formula, poi gli zeri."
      ),
      formula(functionTex(fn)),
    ],
    steps: [
      change,
      ...extremeSteps(
        ascending([(-entry.constant - q) / m, (entry.constant - q) / m]),
        ZERO_LABELS
      ),
    ],
  };
};

const aTratti = skill({
  after: [TRASFORMAZIONI, ZERI],
  contains: [[CONCETTO, 0.6]],
  example: {
    prompt: [
      formula(
        "f(x) = \\begin{cases} x^{2} - 9 & \\text{se } x < 1 \\\\ 2x - 8 & \\text{se } x \\ge 1 \\end{cases}"
      ),
      text("Calcola f(−2) e f(1). Poi trova gli zeri."),
    ],
    steps: [
      [
        text("−2 è minore di 1: vale la prima formula."),
        formula("f(-2) = (-2)^{2} - 9 = -5"),
      ],
      [
        text("1 soddisfa x ≥ 1: vale la seconda formula."),
        formula("f(1) = 2 \\cdot 1 - 8 = -6"),
      ],
      [
        text(
          "Zeri della prima formula: x = −3 e x = 3. Solo −3 è minore di 1. Il 3 si scarta."
        ),
        formula("x^{2} - 9 = 0 \\quad\\rightarrow\\quad x = \\pm 3"),
      ],
      [
        text(
          "Zero della seconda formula: x = 4, che soddisfa x ≥ 1. Gli zeri sono due: −3 e 4."
        ),
        formula("2x - 8 = 0 \\quad\\rightarrow\\quad x = 4"),
      ],
    ],
  },
  id: A_TRATTI,
  lesson: [
    text(
      "Una funzione definita a tratti usa formule diverse in zone diverse del dominio. Accanto a ogni formula c’è la condizione che dice quando usarla. È un if-else."
    ),
    formula(
      "f(x) = \\begin{cases} x + 1 & \\text{se } x < 2 \\\\ 6 - x & \\text{se } x \\ge 2 \\end{cases}"
    ),
    text(
      "Per calcolare f(a) fai due passi. Primo: guarda quale condizione è vera per a. Secondo: usa solo quella formula. Qui f(0) = 0 + 1 = 1 e f(4) = 6 − 4 = 2."
    ),
    text(
      "Nel punto di confine conta il simbolo: x ≥ 2 comprende il 2, x < 2 no. Quindi f(2) = 6 − 2 = 4. Usare la prima formula darebbe 3, che è sbagliato."
    ),
    text(
      "Il valore assoluto è una funzione a tratti: lascia come sono i numeri positivi e cambia segno ai negativi."
    ),
    formula(
      "|x| = \\begin{cases} x & \\text{se } x \\ge 0 \\\\ -x & \\text{se } x < 0 \\end{cases}"
    ),
    text(
      "Per |x − 3| la formula cambia dove l’argomento vale 0, cioè in x = 3. Per x ≥ 3 vale x − 3. Per x < 3 vale −(x − 3), cioè 3 − x."
    ),
    text(
      "Il grafico di y = |x| è una V con la punta nell’origine. Quello di y = |x − 3| è la stessa V con la punta in (3; 0)."
    ),
    text(
      "Per trovare gli zeri di una funzione a tratti risolvi ogni formula nella sua zona. Una soluzione che cade fuori dalla zona della sua formula si scarta."
    ),
  ],
  misconceptions: [
    {
      answer: 6,
      description:
        "Nel punto in cui la funzione cambia formula usi la formula della zona sbagliata",
      id: CONFINE,
      note: "La condizione x ≥ 3 comprende il 3. Quindi vale la seconda formula: f(3) = 2 · 3 = 6, non 3 + 1.",
      question:
        "f(x) vale x + 1 se x < 3 e vale 2x se x ≥ 3. Quanto vale f(3)?",
    },
    {
      answer: 1,
      description:
        "Conti come zero una soluzione che cade fuori dalla zona della sua formula",
      id: FUORI_ZONA,
      note: "x − 2 = 0 dà x = 2, ma quella formula vale solo per x < 0: si scarta. x − 5 = 0 dà x = 5, che soddisfa x ≥ 0. Lo zero è uno solo.",
      question:
        "f(x) vale x − 2 se x < 0 e vale x − 5 se x ≥ 0. Quanti zeri ha?",
    },
  ],
  needs: [CONCETTO, "mat.e.valore-assoluto"],
  problems: graded([
    piecewiseValues([
      {
        cuts: [1],
        ownerRight: true,
        pieces: [
          [1, 3],
          [2, 0],
        ],
      },
      [0, 4],
    ]),
    piecewiseValues([
      {
        cuts: [0],
        ownerRight: true,
        pieces: [
          [-1, 0],
          [1, 0, 0],
        ],
      },
      [-3, 2],
    ]),
    piecewiseValues([
      {
        cuts: [2],
        ownerRight: true,
        pieces: [
          [2, 1],
          [-1, 8],
        ],
      },
      [1, 2, 5],
    ]),
    piecewiseValues([
      {
        cuts: [1],
        ownerRight: false,
        pieces: [
          [1, 0, 0],
          [3, -1],
        ],
      },
      [-2, 1, 3],
    ]),
    absoluteExercise({ constant: 0, inner: [1, -4], points: [1, 6] }),
    absoluteExercise({ constant: 0, inner: [2, 6], points: [-5, 0] }),
    piecewiseValues([
      {
        cuts: [0, 3],
        ownerRight: true,
        pieces: [[4], [1, 1], [-1, 10]],
      },
      [-2, 0, 3],
    ]),
    piecewiseValues([
      {
        cuts: [-1],
        ownerRight: true,
        pieces: [
          [1, 0, -1],
          [2, 3],
        ],
      },
      [-3, -1, 2],
    ]),
    piecewiseZeros({
      cuts: [0],
      ownerRight: true,
      pieces: [
        [1, 2],
        [1, -3],
      ],
    }),
    piecewiseZeros({
      cuts: [0],
      ownerRight: true,
      pieces: [
        [1, -1],
        [2, -8],
      ],
    }),
    absoluteExercise({ constant: -2, inner: [-1, 3] }),
    piecewiseZeros({
      cuts: [1],
      ownerRight: true,
      pieces: [
        [1, 0, -4],
        [1, -5],
      ],
    }),
    absoluteExercise({ constant: -5, inner: [2, -1] }),
    piecewiseZeros({
      cuts: [-1, 3],
      ownerRight: true,
      pieces: [
        [-1, -3],
        [1, -2, 0],
        [-1, 2],
      ],
    }),
  ]),
  title: "Funzioni definite a tratti e valore assoluto",
  unit: UNIT,
});

export const funzioni = [
  concetto,
  classificazione,
  dominioFratte,
  dominioIrrazionali,
  dominioMisto,
  zeri,
  segno,
  immagine,
  simmetrie,
  monotonia,
  iniettive,
  inversa,
  composta,
  trasformazioni,
  aTratti,
];
