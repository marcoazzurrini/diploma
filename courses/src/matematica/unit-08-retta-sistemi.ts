import {
  add,
  ask,
  askFormula,
  divide,
  formula,
  fraction,
  fractionTex,
  gcdOf,
  lcm,
  multiply,
  ramp,
  skill,
  subtract,
  text,
} from "./build.ts";
import type { Fraction, ProblemSpec, StepSpec } from "./build.ts";

/**
 * Unit 8: the Cartesian plane, the straight line and linear systems. There
 * are no pictures, so every point is given by its coordinates and every line
 * by its equation.
 */

const UNIT = "Piano cartesiano, retta, sistemi";

const PUNTI = "mat.r.punti";
const DISTANZA = "mat.r.distanza";
const PUNTO_MEDIO = "mat.r.punto-medio";
const RETTA = "mat.r.retta-grafico";
const PENDENZA = "mat.r.pendenza";
const INTERCETTE = "mat.r.intercette";
const APPARTENENZA = "mat.r.appartenenza";
const PUNTO_PENDENZA = "mat.r.retta-punto-pendenza";
const DUE_PUNTI = "mat.r.retta-due-punti";
const IMPLICITA = "mat.r.forma-implicita";
const PARALLELE = "mat.r.parallele-perpendicolari";
const SOSTITUZIONE = "mat.r.sistemi-sostituzione";
const RIDUZIONE = "mat.r.sistemi-riduzione";
const TIPO = "mat.r.sistemi-tipo";
const INTERSEZIONE = "mat.r.intersezione-rette";
const PROBLEMI = "mat.r.problemi-sistemi";

const COORDINATE_SCAMBIATE = "mat.r.punti.scambio";
const SENZA_RADICE = "mat.r.distanza.senza-radice";
const META_DIFFERENZA = "mat.r.punto-medio.differenza";
const M_Q_SCAMBIATI = "mat.r.retta-grafico.scambio";
const PENDENZA_CAPOVOLTA = "mat.r.pendenza.capovolta";
const INTERCETTA_SEGNO = "mat.r.intercette.segno";
const SOSTITUZIONE_SCAMBIATA = "mat.r.appartenenza.scambio";
const Q_SEGNO = "mat.r.retta-punto-pendenza.segno";
const IMPLICITA_SEGNO = "mat.r.forma-implicita.segno";
const RECIPROCO_SENZA_SEGNO = "mat.r.parallele-perpendicolari.reciproco";
const ZERO_UGUALE_ZERO = "mat.r.sistemi-tipo.zero-uguale-zero";

type Draft = Omit<ProblemSpec, "difficulty">;

/** Problems already listed from easy to hard. */
const inOrder = (drafts: readonly Draft[]) => ramp(drafts, (draft) => draft);

/** A whole number or an exact fraction. Whole numbers only as `number`. */
type Amount = number | Fraction;

const isWhole = (value: Amount): value is number => Number.isInteger(value);

const exact = (value: Amount): Fraction =>
  isWhole(value) ? fraction(value, 1) : value;

const numberOf = (value: Amount): number => {
  const { bottom, top } = exact(value);

  return top / bottom;
};

const sum = (first: Amount, second: Amount) => add(exact(first), exact(second));

const difference = (first: Amount, second: Amount) =>
  subtract(exact(first), exact(second));

const product = (first: Amount, second: Amount) =>
  multiply(exact(first), exact(second));

const quotient = (first: Amount, second: Amount) =>
  divide(exact(first), exact(second));

const opposite = (value: Amount) => difference(0, value);

/** A number inside a formula: whole, or a fraction with the sign in front. */
const numberTex = (value: Amount): string => {
  const { bottom, top } = exact(value);

  return bottom === 1 ? String(top) : fractionTex(top, bottom);
};

/** A number inside a sentence, with the long minus sign. */
const plain = (value: Amount): string => {
  const { bottom, top } = exact(value);
  const written = bottom === 1 ? String(top) : `${top}/${bottom}`;

  return written.replace("-", "−");
};

/** One term of a sum: a coefficient and a letter. No letter for a constant. */
type Term = readonly [coefficient: Amount, letter: string];

/** How a positive coefficient and its letter are written together. */
type TermWriter = (size: Fraction, letter: string) => string;

/** Joins the terms with their signs, skipping the ones that are zero. */
const joinTerms = (terms: readonly Term[], write: TermWriter): string => {
  let result = "";

  for (const [coefficient, letter] of terms) {
    const value = exact(coefficient);

    if (value.top !== 0) {
      const body = write(fraction(Math.abs(value.top), value.bottom), letter);
      const sign = value.top < 0 ? "-" : "+";
      const start = value.top < 0 ? `-${body}` : body;

      result = result === "" ? start : `${result} ${sign} ${body}`;
    }
  }

  return result === "" ? "0" : result;
};

const termTex: TermWriter = (size, letter) =>
  letter !== "" && size.top === 1 && size.bottom === 1
    ? letter
    : `${numberTex(size)}${letter}`;

/** A term as the learner would type it: `2x`, `(3/4)x`, `5/2`. */
const termTyped: TermWriter = (size, letter) => {
  if (size.bottom === 1) {
    return letter !== "" && size.top === 1 ? letter : `${size.top}${letter}`;
  }

  return letter === ""
    ? `${size.top}/${size.bottom}`
    : `(${size.top}/${size.bottom})${letter}`;
};

const sumTex = (terms: readonly Term[]) => joinTerms(terms, termTex);

/** A point as two coordinates, abscissa first. */
type Coordinates = readonly [x: Amount, y: Amount];

const ORIGIN: Coordinates = [0, 0];

const pointTex = (name: string, [x, y]: Coordinates) =>
  `${name}(${numberTex(x)};\\, ${numberTex(y)})`;

const pointText = (name: string, [x, y]: Coordinates) =>
  `${name}(${plain(x)}; ${plain(y)})`;

const pairTex = (first: Coordinates, second: Coordinates) =>
  `${pointTex("A", first)} \\qquad ${pointTex("B", second)}`;

/** The line y = mx + q. */
interface Line {
  readonly m: Fraction;
  readonly q: Fraction;
}

const line = (m: Amount, q: Amount): Line => ({ m: exact(m), q: exact(q) });

const lineTex = ({ m, q }: Line) =>
  `y = ${sumTex([
    [m, "x"],
    [q, ""],
  ])}`;

/** The right side of y = mx + q as the learner would type it. */
const lineTyped = ({ m, q }: Line) =>
  joinTerms(
    [
      [m, "x"],
      [q, ""],
    ],
    termTyped
  );

/** The ordinate of the point of the line with the given abscissa. */
const heightAt = ({ m, q }: Line, x: Amount) => sum(product(m, x), q);

const slopeBetween = ([x1, y1]: Coordinates, [x2, y2]: Coordinates) =>
  quotient(difference(y2, y1), difference(x2, x1));

/** The line with slope m through a point. */
const lineThrough = (m: Amount, [x, y]: Coordinates): Line =>
  line(m, difference(y, product(m, x)));

/**
 * The coefficients of ax + by + c = 0 for a line: whole numbers, a positive,
 * no common factor.
 */
const implicitOf = ({ m, q }: Line): readonly [number, number, number] => {
  const common = lcm(m.bottom, q.bottom);
  const a = (m.top * common) / m.bottom;
  const b = -common;
  const c = (q.top * common) / q.bottom;
  const scale = (a < 0 || (a === 0 && b < 0) ? -1 : 1) * gcdOf([a, b, c]);

  return [a / scale, b / scale, c / scale];
};

const implicitTex = (a: Amount, b: Amount, c: Amount) =>
  `${sumTex([
    [a, "x"],
    [b, "y"],
    [c, ""],
  ])} = 0`;

const implicitLineTex = (entry: Line) => implicitTex(...implicitOf(entry));

/** The equation ax + by = c and the way it is printed. */
interface Equation {
  readonly a: Fraction;
  readonly b: Fraction;
  readonly c: Fraction;
  /** "y" prints it solved for y (needs b = 1), "x" solved for x (needs a = 1). */
  readonly style: "standard" | "x" | "y";
}

const equation = (
  a: Amount,
  b: Amount,
  c: Amount,
  style: Equation["style"] = "standard"
): Equation => ({ a: exact(a), b: exact(b), c: exact(c), style });

/** The equation with the given coefficients that the chosen solution satisfies. */
const passing = (
  [x, y]: Coordinates,
  a: Amount,
  b: Amount,
  style: Equation["style"] = "standard"
) => equation(a, b, sum(product(a, x), product(b, y)), style);

const equationTex = ({ a, b, c, style }: Equation) => {
  if (style === "y") {
    return `y = ${sumTex([
      [opposite(a), "x"],
      [c, ""],
    ])}`;
  }

  if (style === "x") {
    return `x = ${sumTex([
      [opposite(b), "y"],
      [c, ""],
    ])}`;
  }

  return `${sumTex([
    [a, "x"],
    [b, "y"],
  ])} = ${numberTex(c)}`;
};

const casesTex = (first: string, second: string) =>
  `\\begin{cases} ${first} \\\\ ${second} \\end{cases}`;

const systemTex = (first: Equation, second: Equation) =>
  casesTex(equationTex(first), equationTex(second));

const determinant = (first: Equation, second: Equation) =>
  difference(product(first.a, second.b), product(second.a, first.b));

/** The solution of a determined system, by Cramer's rule. */
const solve = (first: Equation, second: Equation) => {
  const bottom = determinant(first, second);

  return {
    x: quotient(
      difference(product(first.c, second.b), product(second.c, first.b)),
      bottom
    ),
    y: quotient(
      difference(product(first.a, second.c), product(second.a, first.c)),
      bottom
    ),
  };
};

const solutionSteps = (
  first: Equation,
  second: Equation
): readonly StepSpec[] => {
  const { x, y } = solve(first, second);

  return [ask("x =", numberOf(x)), ask("y =", numberOf(y))];
};

// Punti e coordinate

const quadrantOf = (x: number, y: number) => {
  if (x > 0) {
    return y > 0 ? 1 : 4;
  }

  return y > 0 ? 2 : 3;
};

const readPoint = (x: number, y: number): Draft => ({
  prompt: [
    text("Leggi le coordinate del punto."),
    formula(pointTex("P", [x, y])),
  ],
  steps: [
    ask("Ascissa", x, {
      trap: { misconceptionId: COORDINATE_SCAMBIATE, value: y },
    }),
    ask("Ordinata", y),
  ],
});

const walk = (start: Coordinates, right: number, up: number): Draft => {
  const from =
    start === ORIGIN ? "dall’origine" : `dal punto ${pointText("A", start)}`;

  const sideways = right > 0 ? "destra" : "sinistra";
  const vertical = up > 0 ? "l’alto" : "il basso";

  return {
    prompt: [
      text(
        `Parti ${from}. Ti sposti di ${Math.abs(right)} unità verso ${sideways} e di ${Math.abs(up)} unità verso ${vertical}. In quale punto arrivi?`
      ),
    ],
    steps: [
      ask("x =", numberOf(start[0]) + right),
      ask("y =", numberOf(start[1]) + up),
    ],
  };
};

const quadrant = (x: number, y: number): Draft => ({
  prompt: [
    text(
      "In quale quadrante sta il punto? Scrivi il numero del quadrante: 1, 2, 3 o 4."
    ),
    formula(pointTex("P", [x, y])),
  ],
  steps: [ask("Quadrante", quadrantOf(x, y))],
});

const axisPoint = (axis: "x" | "y", offset: number): Draft => {
  const side = offset > 0 ? "a destra dell’origine" : "a sinistra dell’origine";
  const level = offset > 0 ? "sopra l’origine" : "sotto l’origine";
  const where = axis === "x" ? side : level;

  return {
    prompt: [
      text(
        `Un punto sta sull’asse ${axis}, ${Math.abs(offset)} unità ${where}. Scrivi le sue coordinate.`
      ),
    ],
    steps: [
      ask("x =", axis === "x" ? offset : 0),
      ask("y =", axis === "y" ? offset : 0),
    ],
  };
};

const MIRRORS = {
  origin: { flipX: -1, flipY: -1, name: "all’origine" },
  x: { flipX: 1, flipY: -1, name: "all’asse x" },
  y: { flipX: -1, flipY: 1, name: "all’asse y" },
} as const;

const mirror = (kind: keyof typeof MIRRORS, x: number, y: number): Draft => ({
  prompt: [
    text(`Trova il simmetrico del punto P rispetto ${MIRRORS[kind].name}.`),
    formula(pointTex("P", [x, y])),
  ],
  steps: [
    ask("x =", MIRRORS[kind].flipX * x),
    ask("y =", MIRRORS[kind].flipY * y),
  ],
});

const fourthVertex = (
  left: number,
  bottom: number,
  right: number,
  top: number
): Draft => ({
  prompt: [
    text(
      "Un rettangolo ha i lati paralleli agli assi. Tre vertici, in ordine, sono A, B e C. Trova il quarto vertice D."
    ),
    formula(
      `${pointTex("A", [left, bottom])} \\qquad ${pointTex("B", [right, bottom])} \\qquad ${pointTex("C", [right, top])}`
    ),
  ],
  steps: [ask("x di D", left), ask("y di D", top)],
});

const punti = skill({
  example: {
    prompt: [
      text(
        "Parti dal punto A(−1; 4). Ti sposti di 3 unità verso destra e di 6 verso il basso. Dove arrivi, e in quale quadrante?"
      ),
    ],
    steps: [
      [text("Verso destra l’ascissa aumenta."), formula("x = -1 + 3 = 2")],
      [
        text("Verso il basso l’ordinata diminuisce."),
        formula("y = 4 - 6 = -2"),
      ],
      [
        text(
          "Arrivi in (2; −2). Ascissa positiva e ordinata negativa: è il quarto quadrante."
        ),
      ],
    ],
  },
  id: PUNTI,
  lesson: [
    text(
      "Prendi due rette dei numeri. Una è orizzontale: è l’asse x. L’altra è verticale: è l’asse y. Si incrociano nel loro zero. Quel punto è l’origine, O."
    ),
    text(
      "Sull’asse x i numeri positivi stanno a destra dell’origine, i negativi a sinistra. Sull’asse y i positivi stanno in alto, i negativi in basso."
    ),
    text(
      "Ogni punto del piano ha due numeri, le coordinate. Il primo è l’ascissa x: dice quanto il punto sta a destra o a sinistra. Il secondo è l’ordinata y: dice quanto sta in alto o in basso."
    ),
    formula("P(3;\\, -2)"),
    text(
      "Per arrivare in P parti dall’origine, fai 3 passi a destra e 2 passi in basso. L’origine è il punto (0; 0)."
    ),
    text(
      "L’ordine conta: prima x, poi y. I punti (3; −2) e (−2; 3) sono diversi. Scambiare le coordinate è l’errore più comune."
    ),
    text(
      "Gli assi dividono il piano in quattro quadranti. Primo: x e y positive, in alto a destra. Secondo: x negativa, y positiva. Terzo: tutte e due negative. Quarto: x positiva, y negativa."
    ),
    text(
      "Un punto sull’asse x ha ordinata 0. Un punto sull’asse y ha ascissa 0."
    ),
    text(
      "Il simmetrico di un punto è il suo riflesso. Rispetto all’asse x cambia segno l’ordinata. Rispetto all’asse y cambia segno l’ascissa. Rispetto all’origine cambiano segno tutte e due."
    ),
  ],
  misconceptions: [
    {
      answer: 4,
      description: "Scambi l’ascissa con l’ordinata",
      id: COORDINATE_SCAMBIATE,
      note: "La prima coordinata è sempre l’ascissa x, la seconda è l’ordinata y. In P(4; −7) l’ascissa è 4.",
      question: "Qual è l’ascissa del punto P(4; −7)?",
    },
  ],
  needs: ["mat.z.retta"],
  problems: inOrder([
    readPoint(3, 2),
    readPoint(-4, 5),
    walk(ORIGIN, 2, 5),
    quadrant(-2, 3),
    walk(ORIGIN, -3, -4),
    axisPoint("y", -3),
    quadrant(5, -1),
    axisPoint("x", -6),
    walk([2, -1], -5, 3),
    quadrant(-6, -2),
    mirror("x", 4, -3),
    mirror("y", -2, -5),
    mirror("origin", 3, -7),
    fourthVertex(-2, 1, 5, 4),
  ]),
  title: "Punti e coordinate",
  unit: UNIT,
});

// Distanza tra due punti

const squaredDistance = ([x1, y1]: Coordinates, [x2, y2]: Coordinates) =>
  numberOf(difference(x2, x1)) ** 2 + numberOf(difference(y2, y1)) ** 2;

const distanceBetween = (first: Coordinates, second: Coordinates) =>
  Math.sqrt(squaredDistance(first, second));

const distanceStep = (first: Coordinates, second: Coordinates) =>
  ask("d =", distanceBetween(first, second), {
    trap: {
      misconceptionId: SENZA_RADICE,
      value: squaredDistance(first, second),
    },
  });

const DISTANCE_TASK = "Calcola la distanza d tra i due punti.";

const distance = (first: Coordinates, second: Coordinates): Draft => ({
  prompt: [text(DISTANCE_TASK), formula(pairTex(first, second))],
  steps: [distanceStep(first, second)],
});

const guidedDistance = (first: Coordinates, second: Coordinates): Draft => ({
  prompt: [text(DISTANCE_TASK), formula(pairTex(first, second))],
  steps: [
    ask(
      "Differenza delle ascisse (B meno A)",
      numberOf(difference(second[0], first[0]))
    ),
    ask(
      "Differenza delle ordinate (B meno A)",
      numberOf(difference(second[1], first[1]))
    ),
    distanceStep(first, second),
  ],
});

const distanceSquare = (first: Coordinates, second: Coordinates): Draft => ({
  prompt: [
    text(
      "Qui la distanza d non è un numero intero. Calcola il suo quadrato, cioè il numero sotto la radice."
    ),
    formula(pairTex(first, second)),
  ],
  steps: [ask("d² =", squaredDistance(first, second))],
});

const perimeter = (
  first: Coordinates,
  second: Coordinates,
  third: Coordinates
): Draft => {
  const sides = [
    distanceBetween(first, second),
    distanceBetween(second, third),
    distanceBetween(first, third),
  ] as const;

  return {
    prompt: [
      text("Calcola i tre lati e il perimetro del triangolo ABC."),
      formula(
        `${pointTex("A", first)} \\qquad ${pointTex("B", second)} \\qquad ${pointTex("C", third)}`
      ),
    ],
    steps: [
      ask("Lato AB", sides[0]),
      ask("Lato BC", sides[1]),
      ask("Lato AC", sides[2]),
      ask("Perimetro", sides[0] + sides[1] + sides[2]),
    ],
  };
};

const distanza = skill({
  example: {
    prompt: [text(DISTANCE_TASK), formula("A(-2;\\, 1) \\qquad B(4;\\, 9)")],
    steps: [
      [
        text("Differenza delle ascisse e differenza delle ordinate."),
        formula("4 - (-2) = 6 \\qquad 9 - 1 = 8"),
      ],
      [
        text("Eleva al quadrato e somma."),
        formula("6^{2} + 8^{2} = 36 + 64 = 100"),
      ],
      [text("Fai la radice quadrata."), formula("d = \\sqrt{100} = 10")],
    ],
  },
  id: DISTANZA,
  lesson: [
    text(
      "Sulla retta dei numeri la distanza tra due punti è il più grande meno il più piccolo. Nel piano vale lo stesso se i due punti sono allineati in orizzontale o in verticale."
    ),
    text(
      "Stessa ordinata: conta solo la differenza delle ascisse. Tra A(2; 4) e B(9; 4) la distanza è 9 − 2 = 7. Stessa ascissa: conta solo la differenza delle ordinate."
    ),
    text(
      "Negli altri casi lo spostamento orizzontale e quello verticale sono i due lati corti di un triangolo rettangolo. La distanza è il lato lungo."
    ),
    text(
      "Teorema di Pitagora: in un triangolo rettangolo il quadrato del lato lungo è la somma dei quadrati dei due lati corti. Da qui viene la formula."
    ),
    formula("d = \\sqrt{(x_B - x_A)^{2} + (y_B - y_A)^{2}}"),
    text("Per A(1; 2) e B(4; 6) le differenze sono 3 e 4."),
    formula("d = \\sqrt{3^{2} + 4^{2}} = \\sqrt{25} = 5"),
    text(
      "Il segno delle differenze non conta, perché un quadrato non è mai negativo. Non dimenticare la radice alla fine: 25 è il quadrato della distanza, non la distanza."
    ),
  ],
  misconceptions: [
    {
      answer: 5,
      description:
        "Sommi i quadrati delle differenze e ti fermi, senza fare la radice",
      id: SENZA_RADICE,
      note: "La somma dei quadrati è il quadrato della distanza. Manca l’ultimo passo: 3² + 4² = 25, e la distanza è √25 = 5.",
      question: "Quanto dista il punto P(3; 4) dall’origine?",
    },
  ],
  needs: [PUNTI, "mat.z.sottrazione", "mat.p.radice-quadrata"],
  problems: inOrder([
    distance([1, 3], [6, 3]),
    distance([2, -3], [2, 4]),
    distance([-4, 2], [3, 2]),
    guidedDistance(ORIGIN, [3, 4]),
    guidedDistance([1, 2], [7, 10]),
    distance(ORIGIN, [-5, 12]),
    guidedDistance([-1, 3], [8, -9]),
    distanceSquare([1, 1], [3, 4]),
    distance([2, -1], [-5, 23]),
    distance([-3, -2], [5, 13]),
    distanceSquare([-2, 3], [2, -2]),
    distance([-7, 4], [13, -17]),
    perimeter([-2, -1], [6, -1], [6, 14]),
  ]),
  title: "Distanza tra due punti",
  unit: UNIT,
});

// Il punto medio

const half = (first: Amount, second: Amount) =>
  numberOf(quotient(sum(first, second), 2));

const midpoint = (first: Coordinates, second: Coordinates): Draft => ({
  prompt: [
    text("Trova il punto medio M del segmento AB."),
    formula(pairTex(first, second)),
  ],
  steps: [
    ask("Ascissa di M", half(first[0], second[0]), {
      trap: {
        misconceptionId: META_DIFFERENZA,
        value: numberOf(quotient(difference(second[0], first[0]), 2)),
      },
    }),
    ask("Ordinata di M", half(first[1], second[1])),
  ],
});

const otherEnd = (first: Coordinates, middle: Coordinates): Draft => ({
  prompt: [
    text(
      "M è il punto medio del segmento AB. Conosci A e M. Trova l’altro estremo B."
    ),
    formula(`${pointTex("A", first)} \\qquad ${pointTex("M", middle)}`),
  ],
  steps: [
    ask("Ascissa di B", numberOf(difference(product(2, middle[0]), first[0]))),
    ask("Ordinata di B", numberOf(difference(product(2, middle[1]), first[1]))),
  ],
});

const circle = (first: Coordinates, second: Coordinates): Draft => ({
  prompt: [
    text(
      "Il segmento AB è un diametro di una circonferenza. Il centro C è il punto medio di AB e il raggio è metà del diametro. Trova centro e raggio."
    ),
    formula(pairTex(first, second)),
  ],
  steps: [
    ask("Ascissa di C", half(first[0], second[0])),
    ask("Ordinata di C", half(first[1], second[1])),
    ask("Raggio", distanceBetween(first, second) / 2, { topicId: DISTANZA }),
  ],
});

const puntoMedio = skill({
  after: [DISTANZA],
  example: {
    prompt: [
      text("Trova il punto medio M del segmento AB."),
      formula("A(-3;\\, 5) \\qquad B(7;\\, -1)"),
    ],
    steps: [
      [
        text("Somma le ascisse e dividi per 2."),
        formula("x_M = \\frac{-3 + 7}{2} = \\frac{4}{2} = 2"),
      ],
      [
        text("Somma le ordinate e dividi per 2."),
        formula("y_M = \\frac{5 + (-1)}{2} = \\frac{4}{2} = 2"),
      ],
      [text("Il punto medio è M(2; 2).")],
    ],
  },
  id: PUNTO_MEDIO,
  lesson: [
    text(
      "Un segmento è il tratto dritto tra due punti, i suoi estremi. Il punto medio è il punto del segmento che sta esattamente a metà."
    ),
    text(
      "Sulla retta dei numeri il punto a metà tra 2 e 8 è 5. È la media dei due numeri: la somma divisa per 2."
    ),
    text(
      "Nel piano fai la media due volte: una per le ascisse, una per le ordinate."
    ),
    formula("x_M = \\frac{x_A + x_B}{2} \\qquad y_M = \\frac{y_A + y_B}{2}"),
    text("Per A(1; 2) e B(5; 8):"),
    formula("x_M = \\frac{1 + 5}{2} = 3 \\qquad y_M = \\frac{2 + 8}{2} = 5"),
    text(
      "L’errore tipico è fare la differenza al posto della somma. La metà della differenza è metà della lunghezza, non la posizione del punto."
    ),
    text(
      "Problema inverso: conosci l’estremo A e il punto medio M. La media per 2 dà la somma, quindi l’altro estremo si trova così."
    ),
    formula("x_B = 2 x_M - x_A \\qquad y_B = 2 y_M - y_A"),
  ],
  misconceptions: [
    {
      answer: 5,
      description:
        "Dividi per 2 la differenza delle coordinate invece della somma",
      id: META_DIFFERENZA,
      note: "Il punto medio è la media: somma diviso 2. Tra 2 e 8 è (2 + 8) ÷ 2 = 5. Il numero (8 − 2) ÷ 2 = 3 è solo metà della lunghezza.",
      question: "Qual è l’ascissa del punto medio tra A(2; 0) e B(8; 0)?",
    },
  ],
  needs: [PUNTI, "mat.z.somma"],
  problems: inOrder([
    midpoint(ORIGIN, [4, 6]),
    midpoint([2, 1], [6, 5]),
    midpoint([-2, 4], [6, 4]),
    midpoint([-4, 2], [2, 8]),
    midpoint([-3, -5], [5, 1]),
    midpoint([1, 2], [4, 7]),
    otherEnd([1, 2], [4, 5]),
    midpoint([-6, 3], [-1, -4]),
    otherEnd([-3, 4], [1, -1]),
    midpoint([7, -9], [-7, 2]),
    otherEnd([2, -7], [fraction(-1, 2), fraction(3, 2)]),
    circle([-4, -1], [8, 4]),
  ]),
  title: "Il punto medio",
  unit: UNIT,
});

// La retta y = mx + q

/** The line printed with the constant first, as in y = 5 - 2x. */
const reversedTex = ({ m, q }: Line) =>
  `y = ${sumTex([
    [q, ""],
    [m, "x"],
  ])}`;

const coefficientSteps = ({ m, q }: Line): readonly StepSpec[] => [
  ask("m =", numberOf(m), {
    trap: { misconceptionId: M_Q_SCAMBIATI, value: numberOf(q) },
  }),
  ask("q =", numberOf(q)),
];

const evaluate = (entry: Line, x: number): Draft => ({
  prompt: [
    text(`Calcola la y del punto della retta che ha x = ${plain(x)}.`),
    formula(lineTex(entry)),
  ],
  steps: [ask("y =", numberOf(heightAt(entry, x)))],
});

const coefficients = (entry: Line, tex = lineTex(entry)): Draft => ({
  prompt: [
    text("Leggi il coefficiente angolare m e il termine noto q."),
    formula(tex),
  ],
  steps: coefficientSteps(entry),
});

const change = (entry: Line, run: number): Draft => ({
  prompt: [
    text(
      `Di quanto cambia y quando x aumenta di 1? E quando x aumenta di ${run}? Scrivi un numero negativo se y diminuisce.`
    ),
    formula(lineTex(entry)),
  ],
  steps: [
    ask("Con x che aumenta di 1", numberOf(entry.m)),
    ask(`Con x che aumenta di ${run}`, numberOf(product(entry.m, run))),
  ],
});

const describe = (entry: Line): Draft => {
  const verb = entry.m.top > 0 ? "aumenta" : "diminuisce";

  return {
    prompt: [
      text(
        `Una retta taglia l’asse y nel punto (0; ${plain(entry.q)}). Ogni volta che x aumenta di ${entry.m.bottom}, y ${verb} di ${Math.abs(entry.m.top)}. Scrivi la sua equazione.`
      ),
    ],
    steps: [askFormula("y =", lineTyped(entry))],
  };
};

const fromTwoValues = (entry: Line): Draft => ({
  prompt: [
    text(
      "Una retta passa per questi due punti. Trova m e q, poi scrivi l’equazione."
    ),
    formula(
      `(0;\\, ${numberTex(entry.q)}) \\qquad (1;\\, ${numberTex(heightAt(entry, 1))})`
    ),
  ],
  steps: [...coefficientSteps(entry), askFormula("y =", lineTyped(entry))],
});

const readThenEvaluate = (entry: Line, x: number): Draft => ({
  prompt: [
    text(`Leggi m e q. Poi calcola y per x = ${plain(x)}.`),
    formula(reversedTex(entry)),
  ],
  steps: [...coefficientSteps(entry), ask("y =", numberOf(heightAt(entry, x)))],
});

const rettaGrafico = skill({
  example: {
    prompt: [
      text("Leggi m e q, poi trova il punto della retta con x = 4."),
      formula("y = -2x + 3"),
    ],
    steps: [
      [
        text(
          "m è il numero che moltiplica x. È negativo: la retta scende di 2 a ogni passo verso destra."
        ),
        formula("m = -2"),
      ],
      [
        text("q è il termine senza x. La retta taglia l’asse y in (0; 3)."),
        formula("q = 3"),
      ],
      [
        text("Metti 4 al posto di x. Il punto è (4; −5)."),
        formula("y = -2 \\cdot 4 + 3 = -8 + 3 = -5"),
      ],
    ],
  },
  id: RETTA,
  lesson: [
    text(
      "Un’equazione come y = 2x + 1 lega le due coordinate di un punto. Scegli una x, calcoli la y e ottieni un punto."
    ),
    formula("x = 0,\\ y = 1 \\qquad x = 1,\\ y = 3 \\qquad x = 2,\\ y = 5"),
    text(
      "Tutti i punti trovati così stanno in fila su una linea dritta: una retta. La forma generale dell’equazione è questa."
    ),
    formula("y = mx + q"),
    text(
      "q è il termine noto. È la y che ottieni con x = 0: dice in quale punto la retta taglia l’asse y."
    ),
    text(
      "m è il coefficiente angolare, detto anche pendenza. Dice di quanto cambia y quando x aumenta di 1. Nell’esempio y sale di 2 a ogni passo."
    ),
    text(
      "Con m positivo la retta sale andando verso destra. Con m negativo scende. Con m = 0 è orizzontale: y vale sempre q."
    ),
    text(
      "m è il numero che moltiplica x, anche quando è scritto per secondo. In y = 5 − 2x hai m = −2 e q = 5. In y = x − 6 hai m = 1."
    ),
  ],
  misconceptions: [
    {
      answer: -2,
      description:
        "Prendi come m il primo numero che leggi, anche se non moltiplica x",
      id: M_Q_SCAMBIATI,
      note: "m è il coefficiente di x, dovunque sia scritto. In y = 5 − 2x il numero che moltiplica x è −2, mentre 5 è q.",
      question: "Qual è il coefficiente angolare della retta y = 5 − 2x?",
    },
  ],
  needs: [PUNTI, "mat.l.lettere"],
  problems: inOrder([
    evaluate(line(3, 1), 2),
    coefficients(line(3, 2)),
    evaluate(line(-1, 4), 6),
    coefficients(line(-2, -5)),
    coefficients(line(1, -8)),
    coefficients(line(-3, 4), reversedTex(line(-3, 4))),
    change(line(-3, 7), 4),
    coefficients(line(-1, 0)),
    coefficients(line(0, 7)),
    describe(line(2, -3)),
    fromTwoValues(line(-2, 5)),
    readThenEvaluate(line(fraction(3, 4), -1), 8),
    describe(line(fraction(-3, 2), 4)),
  ]),
  title: "La retta y = mx + q",
  unit: UNIT,
});

// Il coefficiente angolare da due punti

const SLOPE_TASK =
  "Calcola il coefficiente angolare m della retta che passa per i due punti.";

const slopeStep = (first: Coordinates, second: Coordinates) => {
  const rise = difference(second[1], first[1]);
  const run = difference(second[0], first[0]);
  const value = numberOf(quotient(rise, run));

  return ask(
    "m =",
    value,
    rise.top === 0
      ? {}
      : {
          trap: {
            misconceptionId: PENDENZA_CAPOVOLTA,
            value: numberOf(quotient(run, rise)),
          },
        }
  );
};

const slope = (first: Coordinates, second: Coordinates): Draft => ({
  prompt: [text(SLOPE_TASK), formula(pairTex(first, second))],
  steps: [slopeStep(first, second)],
});

const guidedSlope = (first: Coordinates, second: Coordinates): Draft => ({
  prompt: [text(SLOPE_TASK), formula(pairTex(first, second))],
  steps: [
    ask(
      "Differenza delle ordinate (B meno A)",
      numberOf(difference(second[1], first[1]))
    ),
    ask(
      "Differenza delle ascisse (B meno A)",
      numberOf(difference(second[0], first[0]))
    ),
    slopeStep(first, second),
  ],
});

const missingOrdinate = (first: Coordinates, x: number, m: Amount): Draft => ({
  prompt: [
    text(
      `La retta che passa per A e B ha coefficiente angolare m = ${plain(m)}. Trova k.`
    ),
    formula(`${pointTex("A", first)} \\qquad B(${x};\\, k)`),
  ],
  steps: [
    ask("k =", numberOf(sum(first[1], product(m, difference(x, first[0]))))),
  ],
});

const aligned = (
  first: Coordinates,
  second: Coordinates,
  third: Coordinates
): Draft => {
  const left = numberOf(slopeBetween(first, second));
  const right = numberOf(slopeBetween(second, third));

  return {
    prompt: [
      text(
        "Calcola la pendenza tra A e B e quella tra B e C. I tre punti sono allineati?"
      ),
      formula(
        `${pointTex("A", first)} \\qquad ${pointTex("B", second)} \\qquad ${pointTex("C", third)}`
      ),
    ],
    steps: [
      ask("m tra A e B", left),
      ask("m tra B e C", right),
      ask("Scrivi 1 se sono allineati, 0 se no", left === right ? 1 : 0),
    ],
  };
};

const pendenza = skill({
  example: {
    prompt: [text(SLOPE_TASK), formula("A(-2;\\, 5) \\qquad B(4;\\, -4)")],
    steps: [
      [text("Differenza delle ordinate, B meno A."), formula("-4 - 5 = -9")],
      [
        text("Differenza delle ascisse, nello stesso ordine."),
        formula("4 - (-2) = 6"),
      ],
      [
        text("Dividi e riduci. La retta scende: m è negativo."),
        formula("m = \\frac{-9}{6} = -\\frac{3}{2}"),
      ],
    ],
  },
  id: PENDENZA,
  lesson: [
    text(
      "Il coefficiente angolare m dice di quanto cambia y quando x aumenta di 1. Se conosci due punti della retta lo puoi calcolare."
    ),
    text(
      "Fai la differenza delle ordinate e dividila per la differenza delle ascisse."
    ),
    formula("m = \\frac{y_B - y_A}{x_B - x_A}"),
    text("Per A(1; 2) e B(3; 8):"),
    formula("m = \\frac{8 - 2}{3 - 1} = \\frac{6}{2} = 3"),
    text(
      "Usa lo stesso ordine sopra e sotto: se sopra parti da B, anche sotto parti da B. Se mescoli l’ordine, il segno viene sbagliato."
    ),
    text(
      "L’errore tipico è capovolgere la frazione. Le ordinate stanno sopra, le ascisse sotto."
    ),
    text(
      "Se i due punti hanno la stessa ascissa, sotto viene 0 e non si può dividere. La retta è verticale e non ha coefficiente angolare."
    ),
    text(
      "Tre punti sono allineati quando la pendenza tra il primo e il secondo è uguale a quella tra il secondo e il terzo."
    ),
  ],
  misconceptions: [
    {
      answer: 3,
      description:
        "Dividi la differenza delle ascisse per quella delle ordinate, cioè capovolgi la frazione",
      id: PENDENZA_CAPOVOLTA,
      note: "La pendenza è quanto sale y per ogni passo di x: differenza delle ordinate sopra, differenza delle ascisse sotto. Tra (0; 0) e (2; 6) è 6 ÷ 2 = 3.",
      question:
        "Quanto vale il coefficiente angolare della retta per O(0; 0) e A(2; 6)?",
    },
  ],
  needs: [RETTA, "mat.z.sottrazione", "mat.q.semplificare"],
  problems: inOrder([
    guidedSlope(ORIGIN, [2, 6]),
    guidedSlope([1, 1], [4, 7]),
    guidedSlope([2, 5], [4, 1]),
    slope([-1, -2], [3, 10]),
    slope([0, 4], [6, 7]),
    slope([2, 5], [9, 5]),
    slope([-3, 1], [3, -3]),
    slope([-4, -1], [-1, -5]),
    slope([5, -2], [-3, 4]),
    missingOrdinate([1, 2], 3, 4),
    aligned([0, 1], [2, 5], [5, 11]),
    missingOrdinate([4, 1], -2, fraction(-1, 2)),
    aligned([-2, 3], [1, 1], [4, -2]),
  ]),
  title: "Il coefficiente angolare da due punti",
  unit: UNIT,
});

// Intersezioni con gli assi

/** The abscissa of the point where the line meets the x axis. */
const zeroOf = ({ m, q }: Line) => quotient(opposite(q), m);

const axisSteps = (entry: Line): readonly StepSpec[] => [
  ask("Ordinata del punto sull’asse y", numberOf(entry.q)),
  ask("Ascissa del punto sull’asse x", numberOf(zeroOf(entry)), {
    trap: {
      misconceptionId: INTERCETTA_SEGNO,
      value: numberOf(quotient(entry.q, entry.m)),
    },
  }),
];

const axes = (entry: Line): Draft => ({
  prompt: [
    text("Trova i punti in cui la retta taglia i due assi."),
    formula(lineTex(entry)),
  ],
  steps: axisSteps(entry),
});

const triangleWithAxes = (entry: Line): Draft => ({
  prompt: [
    text(
      "La retta forma un triangolo con i due assi. Trova i punti sugli assi e l’area del triangolo."
    ),
    formula(lineTex(entry)),
  ],
  steps: [
    ...axisSteps(entry),
    ask("Area", Math.abs(numberOf(product(entry.q, zeroOf(entry)))) / 2),
  ],
});

const knownZero = (m: number, zero: number): Draft => ({
  prompt: [
    text(
      `La retta taglia l’asse x nel punto di ascissa ${plain(zero)}. Trova q.`
    ),
    formula(`y = ${sumTex([[m, "x"]])} + q`),
  ],
  steps: [ask("q =", -m * zero)],
});

const intercette = skill({
  example: {
    prompt: [
      text("Trova i punti in cui la retta taglia i due assi."),
      formula("y = -\\frac{3}{2}x + 6"),
    ],
    steps: [
      [text("Asse y: metti x = 0. Il punto è (0; 6)."), formula("y = 6")],
      [
        text("Asse x: metti y = 0 e porta il termine con x a sinistra."),
        formula("0 = -\\frac{3}{2}x + 6 \\qquad \\frac{3}{2}x = 6"),
      ],
      [
        text("Dividi per 3/2, cioè moltiplica per 2/3. Il punto è (4; 0)."),
        formula("x = 6 \\cdot \\frac{2}{3} = 4"),
      ],
    ],
  },
  id: INTERCETTE,
  lesson: [
    text(
      "Una retta che non è orizzontale né verticale taglia tutti e due gli assi. Trovi i due punti con due conti brevi."
    ),
    text(
      "Asse y. I punti dell’asse y hanno x = 0. Metti 0 al posto di x: resta y = q. Il punto è (0; q)."
    ),
    text(
      "Asse x. I punti dell’asse x hanno y = 0. Metti 0 al posto di y e risolvi l’equazione in x."
    ),
    formula("y = 2x - 6 \\qquad 0 = 2x - 6 \\qquad 2x = 6 \\qquad x = 3"),
    text(
      "La retta y = 2x − 6 taglia l’asse y in (0; −6) e l’asse x in (3; 0)."
    ),
    text(
      "In generale l’ascissa del punto sull’asse x è questa. Attento al segno meno: è l’errore tipico."
    ),
    formula("x = -\\frac{q}{m}"),
    text(
      "Con i due assi la retta forma un triangolo rettangolo. I lati corti sono le distanze dei due punti dall’origine. L’area è il loro prodotto diviso 2."
    ),
  ],
  misconceptions: [
    {
      answer: -3,
      description: "Calcoli q diviso m e dimentichi di cambiare il segno",
      id: INTERCETTA_SEGNO,
      note: "Da 0 = 2x + 6 il termine noto passa dall’altra parte e cambia segno: 2x = −6, quindi x = −3.",
      question: "In quale x la retta y = 2x + 6 taglia l’asse x?",
    },
  ],
  needs: [RETTA, "mat.e.due-passi"],
  problems: inOrder([
    axes(line(1, 3)),
    axes(line(2, -4)),
    axes(line(-1, 5)),
    axes(line(3, 6)),
    axes(line(-2, 8)),
    axes(line(4, -2)),
    axes(line(-3, -9)),
    axes(line(fraction(1, 2), 3)),
    axes(line(fraction(-2, 3), 4)),
    knownZero(3, 2),
    axes(line(fraction(3, 4), -6)),
    triangleWithAxes(line(2, -8)),
    axes(line(fraction(-3, 2), -6)),
    triangleWithAxes(line(fraction(-3, 4), 6)),
  ]),
  title: "Intersezioni con gli assi",
  unit: UNIT,
});

// Un punto appartiene alla retta?

const belongs = (entry: Line, point: Coordinates): Draft => {
  const height = numberOf(heightAt(entry, point[0]));

  return {
    prompt: [
      text("Il punto P appartiene alla retta?"),
      formula(`${lineTex(entry)} \\qquad ${pointTex("P", point)}`),
    ],
    steps: [
      ask(`Valore di y sulla retta per x = ${plain(point[0])}`, height, {
        trap: {
          misconceptionId: SOSTITUZIONE_SCAMBIATA,
          value: numberOf(heightAt(entry, point[1])),
        },
      }),
      ask(
        "Scrivi 1 se P appartiene alla retta, 0 se no",
        height === numberOf(point[1]) ? 1 : 0
      ),
    ],
  };
};

const BELONGS_TASK = "Il punto P appartiene alla retta. Trova k.";

const ordinateOn = (entry: Line, x: number): Draft => ({
  prompt: [
    text(BELONGS_TASK),
    formula(`${lineTex(entry)} \\qquad P(${x};\\, k)`),
  ],
  steps: [ask("k =", numberOf(heightAt(entry, x)))],
});

const abscissaOn = (entry: Line, y: number): Draft => ({
  prompt: [
    text(BELONGS_TASK),
    formula(`${lineTex(entry)} \\qquad P(k;\\, ${y})`),
  ],
  steps: [ask("k =", numberOf(quotient(difference(y, entry.q), entry.m)))],
});

const constantFor = (m: number, point: Coordinates): Draft => ({
  prompt: [
    text("La retta passa per il punto P. Trova q."),
    formula(`y = ${sumTex([[m, "x"]])} + q \\qquad ${pointTex("P", point)}`),
  ],
  steps: [ask("q =", numberOf(lineThrough(m, point).q))],
});

const slopeFor = (q: number, point: Coordinates): Draft => ({
  prompt: [
    text("La retta passa per il punto P. Trova m."),
    formula(
      `y = mx ${q < 0 ? "-" : "+"} ${Math.abs(q)} \\qquad ${pointTex("P", point)}`
    ),
  ],
  steps: [ask("m =", numberOf(quotient(difference(point[1], q), point[0])))],
});

const appartenenza = skill({
  example: {
    prompt: [
      text(
        "Il punto A(4; 3) appartiene alla retta? Poi trova k in modo che anche B(k; 9) le appartenga."
      ),
      formula("y = 2x - 5"),
    ],
    steps: [
      [
        text(
          "Metti l’ascissa di A al posto di x. Ottieni 3, che è l’ordinata di A: il punto appartiene alla retta."
        ),
        formula("2 \\cdot 4 - 5 = 3"),
      ],
      [
        text("Per B metti k al posto di x e 9 al posto di y."),
        formula("9 = 2k - 5"),
      ],
      [text("Risolvi l’equazione."), formula("2k = 14 \\qquad k = 7")],
    ],
  },
  id: APPARTENENZA,
  lesson: [
    text(
      "Un punto appartiene a una retta se le sue coordinate rendono vera l’equazione della retta."
    ),
    text(
      "Metodo: metti l’ascissa del punto al posto di x e calcola. Se il risultato è l’ordinata del punto, il punto sta sulla retta."
    ),
    formula("y = 2x + 1 \\qquad P(3;\\, 7) \\qquad 2 \\cdot 3 + 1 = 7"),
    text(
      "P sta sulla retta. Il punto Q(2; 6) invece no: con x = 2 la retta dà y = 5, non 6."
    ),
    text(
      "La stessa idea trova una coordinata che manca. Se P(5; k) sta sulla retta y = 3x − 4, allora k = 3 · 5 − 4 = 11."
    ),
    text(
      "Se manca l’ascissa, metti l’ordinata al posto di y e risolvi l’equazione in x."
    ),
    text(
      "Attento a non scambiare: il primo numero del punto va al posto di x, il secondo al posto di y."
    ),
  ],
  misconceptions: [
    {
      answer: 7,
      description:
        "Metti l’ordinata del punto al posto di x, cioè scambi le coordinate",
      id: SOSTITUZIONE_SCAMBIATA,
      note: "Al posto di x va la prima coordinata del punto. Per P(3; 10) e y = 2x + 1 si calcola 2 · 3 + 1 = 7.",
      question:
        "Per controllare se P(3; 10) sta sulla retta y = 2x + 1 metti l’ascissa al posto di x. Che valore di y ottieni?",
      remedyTopicId: PUNTI,
    },
  ],
  needs: [RETTA, "mat.e.due-passi"],
  problems: inOrder([
    belongs(line(2, 3), [2, 7]),
    belongs(line(3, -2), [2, 5]),
    belongs(line(-1, 6), [4, 2]),
    belongs(line(-2, 3), [-1, 1]),
    ordinateOn(line(4, -3), 3),
    belongs(line(4, -5), [-2, -13]),
    belongs(line(fraction(1, 2), 1), [6, 4]),
    abscissaOn(line(2, 3), 11),
    ordinateOn(line(fraction(-2, 3), 1), -6),
    abscissaOn(line(-3, 2), -10),
    constantFor(-2, [3, 1]),
    slopeFor(4, [2, -6]),
    abscissaOn(line(fraction(3, 4), -2), 4),
  ]),
  title: "Un punto appartiene alla retta?",
  unit: UNIT,
});

// Retta per un punto con pendenza data

const constantStep = (m: Amount, point: Coordinates) =>
  ask("q =", numberOf(lineThrough(m, point).q), {
    trap: {
      misconceptionId: Q_SEGNO,
      value: numberOf(sum(point[1], product(m, point[0]))),
    },
  });

const constantOf = (m: Amount, point: Coordinates): Draft => ({
  prompt: [
    text(
      `Una retta ha coefficiente angolare m = ${plain(m)} e passa per il punto P. Trova q.`
    ),
    formula(pointTex("P", point)),
  ],
  steps: [constantStep(m, point)],
});

const equationOf = (m: Amount, point: Coordinates): Draft => ({
  prompt: [
    text(
      `Una retta ha coefficiente angolare m = ${plain(m)} e passa per il punto P. Trova q e scrivi l’equazione.`
    ),
    formula(pointTex("P", point)),
  ],
  steps: [
    constantStep(m, point),
    askFormula("y =", lineTyped(lineThrough(m, point))),
  ],
});

const rettaPuntoPendenza = skill({
  example: {
    prompt: [
      text(
        "Scrivi l’equazione della retta con coefficiente angolare m = −3 che passa per il punto P."
      ),
      formula("P(-2;\\, 4)"),
    ],
    steps: [
      [
        text("Metti m e le coordinate di P in y = mx + q."),
        formula("4 = -3 \\cdot (-2) + q"),
      ],
      [text("Calcola e isola q."), formula("4 = 6 + q \\qquad q = -2")],
      [
        text("Scrivi la retta e controlla con P: −3 · (−2) − 2 = 4."),
        formula("y = -3x - 2"),
      ],
    ],
  },
  id: PUNTO_PENDENZA,
  lesson: [
    text(
      "Conosci la pendenza m di una retta e un suo punto P. Per scrivere l’equazione manca solo q."
    ),
    text(
      "Il punto sta sulla retta, quindi le sue coordinate rendono vera y = mx + q. Mettile al posto di x e y: resta un’equazione con la sola incognita q."
    ),
    text("Esempio: m = 2 e P(3; 1)."),
    formula("1 = 2 \\cdot 3 + q \\qquad q = 1 - 6 = -5"),
    text("La retta è y = 2x − 5."),
    text(
      "C’è anche una formula pronta. Le coordinate del punto noto si scrivono con uno zero in basso."
    ),
    formula("y - y_0 = m(x - x_0) \\qquad q = y_0 - m \\cdot x_0"),
    text(
      "L’errore tipico è il segno: q è l’ordinata meno m per l’ascissa, non più. Controlla sempre mettendo il punto nell’equazione trovata."
    ),
  ],
  misconceptions: [
    {
      answer: -5,
      description:
        "Calcoli q sommando m per l’ascissa all’ordinata, invece di sottrarre",
      id: Q_SEGNO,
      note: "Da 1 = 2 · 3 + q il 6 passa dall’altra parte e cambia segno: q = 1 − 6 = −5.",
      question: "Una retta ha m = 2 e passa per P(3; 1). Quanto vale q?",
    },
  ],
  needs: [APPARTENENZA],
  problems: inOrder([
    constantOf(2, [1, 5]),
    constantOf(3, [2, 1]),
    constantOf(-1, [4, 2]),
    constantOf(-2, [-1, 3]),
    constantOf(4, [-2, -3]),
    constantOf(fraction(1, 2), [4, 1]),
    equationOf(3, [2, -1]),
    equationOf(-2, [3, 4]),
    equationOf(-1, [-5, 2]),
    equationOf(fraction(1, 2), [-6, 1]),
    equationOf(fraction(-2, 3), [3, -4]),
    equationOf(fraction(3, 4), [-8, 5]),
    equationOf(fraction(-5, 2), [2, 0]),
  ]),
  title: "Retta per un punto con pendenza data",
  unit: UNIT,
});

// Retta per due punti

const lineBetween = (first: Coordinates, second: Coordinates) =>
  lineThrough(slopeBetween(first, second), first);

const coefficientsBetween = (
  first: Coordinates,
  second: Coordinates
): Draft => {
  const { m, q } = lineBetween(first, second);

  return {
    prompt: [
      text("Trova m e q della retta che passa per i due punti."),
      formula(pairTex(first, second)),
    ],
    steps: [
      ask("m =", numberOf(m), { topicId: PENDENZA }),
      ask("q =", numberOf(q)),
    ],
  };
};

const equationBetween = (first: Coordinates, second: Coordinates): Draft => {
  const entry = lineBetween(first, second);

  return {
    prompt: [
      text("Scrivi l’equazione della retta che passa per i due punti."),
      formula(pairTex(first, second)),
    ],
    steps: [
      ask("m =", numberOf(entry.m), { topicId: PENDENZA }),
      askFormula("y =", lineTyped(entry)),
    ],
  };
};

const verticalBetween = (first: Coordinates, second: Coordinates): Draft => ({
  prompt: [
    text(
      "I due punti hanno la stessa ascissa: la retta che li unisce è verticale e ha equazione x = k. Trova k."
    ),
    formula(pairTex(first, second)),
  ],
  steps: [ask("k =", numberOf(first[0]))],
});

const rettaDuePunti = skill({
  contains: [
    [PENDENZA, 0.8],
    [PUNTO_PENDENZA, 0.8],
  ],
  example: {
    prompt: [
      text("Scrivi l’equazione della retta che passa per i due punti."),
      formula("A(-1;\\, 5) \\qquad B(3;\\, -3)"),
    ],
    steps: [
      [
        text("Calcola la pendenza."),
        formula("m = \\frac{-3 - 5}{3 - (-1)} = \\frac{-8}{4} = -2"),
      ],
      [
        text("Trova q mettendo il punto A in y = −2x + q."),
        formula("5 = -2 \\cdot (-1) + q \\qquad q = 5 - 2 = 3"),
      ],
      [
        text("Scrivi la retta e controlla con B: −2 · 3 + 3 = −3."),
        formula("y = -2x + 3"),
      ],
    ],
  },
  id: DUE_PUNTI,
  lesson: [
    text(
      "Per due punti diversi passa una sola retta. La trovi con due passi che conosci già."
    ),
    text(
      "Passo 1. Calcola m: differenza delle ordinate diviso differenza delle ascisse."
    ),
    text(
      "Passo 2. Con m e uno dei due punti trova q. Scegli il punto con i numeri più comodi: il risultato non cambia."
    ),
    formula(
      "A(1;\\, 4) \\quad B(3;\\, 10) \\qquad m = \\frac{10 - 4}{3 - 1} = 3 \\qquad q = 4 - 3 \\cdot 1 = 1"
    ),
    text(
      "La retta è y = 3x + 1. Controllo con l’altro punto: per x = 3 viene 3 · 3 + 1 = 10. Giusto."
    ),
    text(
      "Caso speciale: se i due punti hanno la stessa ordinata, m = 0. La retta è orizzontale e la sua equazione è y = q."
    ),
    text(
      "Caso speciale: se hanno la stessa ascissa, la retta è verticale. Non si può scrivere come y = mx + q. La sua equazione è x = k, dove k è l’ascissa comune."
    ),
  ],
  needs: [PENDENZA, PUNTO_PENDENZA],
  problems: inOrder([
    coefficientsBetween([0, 1], [2, 5]),
    coefficientsBetween([0, -3], [1, 1]),
    coefficientsBetween([1, 2], [3, 8]),
    coefficientsBetween([2, 1], [4, -3]),
    coefficientsBetween([-1, 4], [2, 1]),
    coefficientsBetween([1, -4], [5, -4]),
    verticalBetween([3, 1], [3, 5]),
    coefficientsBetween([-2, -7], [1, 8]),
    equationBetween([2, 3], [6, 5]),
    equationBetween([-3, 5], [3, 1]),
    equationBetween([-4, -5], [4, 1]),
    equationBetween([2, -7], [-2, 3]),
    equationBetween([-6, -1], [-2, 5]),
  ]),
  title: "Retta per due punti",
  unit: UNIT,
});

// Forma implicita e forma esplicita

const toExplicit = (a: number, b: number, c: number): Draft => ({
  prompt: [
    text("Porta la retta in forma esplicita y = mx + q. Trova m e q."),
    formula(implicitTex(a, b, c)),
  ],
  steps: [
    ask("m =", numberOf(fraction(-a, b)), {
      trap: {
        misconceptionId: IMPLICITA_SEGNO,
        value: numberOf(fraction(a, b)),
      },
    }),
    ask("q =", numberOf(fraction(-c, b))),
  ],
});

const toImplicit = (entry: Line): Draft => {
  const [a, b, c] = implicitOf(entry);

  return {
    prompt: [
      text(
        "Porta la retta in forma implicita ax + by + c = 0. Usa a, b, c interi, con a positivo e senza divisori comuni."
      ),
      formula(lineTex(entry)),
    ],
    steps: [ask("a =", a), ask("b =", b), ask("c =", c)],
  };
};

const formaImplicita = skill({
  example: {
    prompt: [
      text("Porta la retta in forma esplicita."),
      formula("3x - 2y + 8 = 0"),
    ],
    steps: [
      [
        text("Lascia a sinistra solo il termine con y."),
        formula("-2y = -3x - 8"),
      ],
      [
        text("Dividi tutti i termini per −2. I segni cambiano."),
        formula("y = \\frac{3}{2}x + 4"),
      ],
      [
        text("Leggi i coefficienti."),
        formula("m = \\frac{3}{2} \\qquad q = 4"),
      ],
    ],
  },
  id: IMPLICITA,
  lesson: [
    text(
      "La scrittura y = mx + q è la forma esplicita: y sta da sola a sinistra. La stessa retta si può scrivere con tutti i termini a sinistra e 0 a destra. È la forma implicita."
    ),
    formula("ax + by + c = 0"),
    text(
      "Da implicita a esplicita: isola y, come in una formula inversa. Poi leggi m e q."
    ),
    formula(
      "2x + 3y - 6 = 0 \\qquad 3y = -2x + 6 \\qquad y = -\\frac{2}{3}x + 2"
    ),
    text(
      "Se b non è 0 valgono queste formule. Attento al segno meno davanti: dimenticarlo è l’errore tipico."
    ),
    formula("m = -\\frac{a}{b} \\qquad q = -\\frac{c}{b}"),
    text(
      "Da esplicita a implicita: porta tutto dalla stessa parte. Se ci sono frazioni, prima moltiplica tutti i termini per il denominatore comune."
    ),
    formula("y = \\frac{1}{2}x + 3 \\qquad 2y = x + 6 \\qquad x - 2y + 6 = 0"),
    text(
      "La forma implicita non è unica: puoi moltiplicare tutto per uno stesso numero diverso da 0. Qui scegliamo sempre a, b, c interi, a positivo, nessun divisore comune."
    ),
  ],
  misconceptions: [
    {
      answer: -2,
      description: "Calcoli m come a diviso b e dimentichi il segno meno",
      id: IMPLICITA_SEGNO,
      note: "Isolando y il termine con x cambia lato e cambia segno: da 2x + y − 3 = 0 viene y = −2x + 3. Quindi m = −2.",
      question:
        "Quanto vale il coefficiente angolare della retta 2x + y − 3 = 0?",
    },
  ],
  needs: [RETTA, "mat.e.formule"],
  problems: inOrder([
    toExplicit(2, 1, -3),
    toExplicit(3, -1, 1),
    toExplicit(1, 1, -5),
    toExplicit(4, 2, -6),
    toExplicit(0, 3, 6),
    toExplicit(1, -2, 4),
    toExplicit(2, 3, -12),
    toImplicit(line(2, -5)),
    toExplicit(3, -4, -12),
    toImplicit(line(-3, 4)),
    toExplicit(5, 2, 3),
    toImplicit(line(fraction(1, 2), -2)),
    toImplicit(line(fraction(-2, 3), 1)),
    toImplicit(line(fraction(3, 4), fraction(-1, 2))),
  ]),
  title: "Forma implicita e forma esplicita",
  unit: UNIT,
});

// Rette parallele e perpendicolari

const perpendicularTo = (m: Amount) => opposite(quotient(1, m));

const perpendicularStep = (prompt: string, m: Amount) =>
  ask(prompt, numberOf(perpendicularTo(m)), {
    trap: {
      misconceptionId: RECIPROCO_SENZA_SEGNO,
      value: numberOf(quotient(1, m)),
    },
  });

const parallelSlope = (entry: Line): Draft => ({
  prompt: [
    text("Trova il coefficiente angolare di una retta parallela a questa."),
    formula(lineTex(entry)),
  ],
  steps: [ask("m =", numberOf(entry.m))],
});

const perpendicularSlope = (entry: Line): Draft => ({
  prompt: [
    text(
      "Trova il coefficiente angolare di una retta perpendicolare a questa."
    ),
    formula(lineTex(entry)),
  ],
  steps: [perpendicularStep("m =", entry.m)],
});

const slopeProduct = (first: Line, second: Line): Draft => ({
  prompt: [
    text(
      "Trova i coefficienti angolari delle due rette e il loro prodotto. Se il prodotto è −1, le rette sono perpendicolari."
    ),
    formula(`r:\\ ${lineTex(first)} \\qquad s:\\ ${implicitLineTex(second)}`),
  ],
  steps: [
    ask("m di r", numberOf(first.m)),
    ask("m di s", numberOf(second.m), { topicId: IMPLICITA }),
    ask("Prodotto", numberOf(product(first.m, second.m))),
  ],
});

type Writing = "explicit" | "implicit";

const written = (entry: Line, writing: Writing) =>
  writing === "explicit" ? lineTex(entry) : implicitLineTex(entry);

const parallelThrough = (
  entry: Line,
  point: Coordinates,
  writing?: Writing
): Draft => {
  const result = lineThrough(entry.m, point);

  return {
    prompt: [
      text(
        writing === undefined
          ? "Una retta è parallela alla retta r e passa per il punto P. Trova il suo q."
          : "Scrivi l’equazione della retta parallela a r che passa per il punto P."
      ),
      formula(
        `r:\\ ${written(entry, writing ?? "explicit")} \\qquad ${pointTex("P", point)}`
      ),
    ],
    steps: [
      writing === undefined
        ? ask("q =", numberOf(result.q))
        : askFormula("y =", lineTyped(result)),
    ],
  };
};

const perpendicularThrough = (
  entry: Line,
  point: Coordinates,
  writing?: Writing
): Draft => {
  const result = lineThrough(perpendicularTo(entry.m), point);

  return {
    prompt: [
      text(
        writing === undefined
          ? "Una retta è perpendicolare alla retta r e passa per il punto P. Trova il suo m e il suo q."
          : "Scrivi l’equazione della retta perpendicolare a r che passa per il punto P."
      ),
      formula(
        `r:\\ ${written(entry, writing ?? "explicit")} \\qquad ${pointTex("P", point)}`
      ),
    ],
    steps: [
      perpendicularStep("m della perpendicolare", entry.m),
      writing === undefined
        ? ask("q =", numberOf(result.q))
        : askFormula("y =", lineTyped(result)),
    ],
  };
};

const segmentAxis = (first: Coordinates, second: Coordinates): Draft => {
  const middle: Coordinates = [
    quotient(sum(first[0], second[0]), 2),
    quotient(sum(first[1], second[1]), 2),
  ];

  const m = slopeBetween(first, second);

  return {
    prompt: [
      text(
        "L’asse di un segmento è la retta perpendicolare al segmento che passa per il suo punto medio. Trova l’asse del segmento AB."
      ),
      formula(pairTex(first, second)),
    ],
    steps: [
      ask("Ascissa del punto medio", numberOf(middle[0]), {
        topicId: PUNTO_MEDIO,
      }),
      ask("Ordinata del punto medio", numberOf(middle[1]), {
        topicId: PUNTO_MEDIO,
      }),
      perpendicularStep("m dell’asse", m),
      askFormula("y =", lineTyped(lineThrough(perpendicularTo(m), middle))),
    ],
  };
};

const parallelePerpendicolari = skill({
  after: [IMPLICITA],
  contains: [[PUNTO_PENDENZA, 0.5]],
  example: {
    prompt: [
      text(
        "Scrivi l’equazione della retta perpendicolare a r che passa per il punto P."
      ),
      formula("r:\\ y = \\frac{2}{5}x + 1 \\qquad P(2;\\, 1)"),
    ],
    steps: [
      [
        text("La retta r ha m = 2/5. Capovolgi e cambia segno."),
        formula("m' = -\\frac{5}{2}"),
      ],
      [
        text("Controlla: il prodotto deve fare −1."),
        formula("\\frac{2}{5} \\cdot \\left(-\\frac{5}{2}\\right) = -1"),
      ],
      [
        text("Trova q con il punto P."),
        formula("1 = -\\frac{5}{2} \\cdot 2 + q \\qquad q = 1 + 5 = 6"),
      ],
      [text("Scrivi la retta."), formula("y = -\\frac{5}{2}x + 6")],
    ],
  },
  id: PARALLELE,
  lesson: [
    text(
      "Il coefficiente angolare dice quanto è inclinata una retta. Due rette diverse con la stessa inclinazione non si incontrano mai: sono parallele."
    ),
    text(
      "Regola 1. Due rette sono parallele quando hanno lo stesso coefficiente angolare."
    ),
    formula("m' = m"),
    text(
      "Due rette sono perpendicolari quando si incrociano formando quattro angoli retti."
    ),
    text(
      "Regola 2. Due rette sono perpendicolari quando il prodotto dei loro coefficienti angolari è −1."
    ),
    formula("m \\cdot m' = -1 \\qquad m' = -\\frac{1}{m}"),
    text(
      "In pratica: capovolgi m e cambia il segno. Se m = 2, la perpendicolare ha pendenza −1/2. Se m = −3/4, ha pendenza 4/3."
    ),
    text(
      "L’errore tipico è capovolgere senza cambiare segno. La regola 2 vale quando nessuna delle due rette è verticale: una retta orizzontale è perpendicolare alle verticali."
    ),
    text(
      "Per scrivere la parallela o la perpendicolare che passa per un punto: prima trova la pendenza giusta, poi trova q con il punto."
    ),
  ],
  misconceptions: [
    {
      answer: -0.5,
      description: "Per la perpendicolare capovolgi m ma non cambi il segno",
      id: RECIPROCO_SENZA_SEGNO,
      note: "Il prodotto delle due pendenze deve fare −1, quindi una è positiva e l’altra negativa. Per m = 2 la perpendicolare ha pendenza −1/2.",
      question:
        "Quanto vale il coefficiente angolare di una retta perpendicolare a y = 2x + 1?",
    },
  ],
  needs: [PUNTO_PENDENZA, "mat.q.reciproco"],
  problems: inOrder([
    parallelSlope(line(3, -1)),
    perpendicularSlope(line(2, 1)),
    perpendicularSlope(line(fraction(-1, 3), 2)),
    perpendicularSlope(line(-4, 0)),
    perpendicularSlope(line(fraction(2, 3), -1)),
    parallelThrough(line(2, -1), [1, 5]),
    slopeProduct(line(fraction(3, 2), 1), line(fraction(-2, 3), 2)),
    perpendicularThrough(line(2, 3), [4, 1]),
    parallelThrough(line(-3, 2), [-1, 4], "explicit"),
    perpendicularThrough(line(fraction(1, 3), -2), [2, -1], "explicit"),
    parallelThrough(line(-2, 4), [3, 1], "implicit"),
    perpendicularThrough(line(fraction(3, 4), 2), [3, -2], "implicit"),
    segmentAxis([0, 1], [4, 3]),
  ]),
  title: "Rette parallele e perpendicolari",
  unit: UNIT,
});

// Sistemi lineari

const systemProblems = (
  task: string,
  systems: readonly (readonly [Equation, Equation])[]
) =>
  ramp(systems, ([first, second]) => ({
    prompt: [text(task), formula(systemTex(first, second))],
    steps: solutionSteps(first, second),
  }));

const HALF = fraction(1, 2);

const sostituzione = skill({
  after: ["mat.e.frazioni"],
  example: {
    prompt: [
      text("Risolvi il sistema con il metodo di sostituzione."),
      formula(casesTex("x - 2y = 4", "3x + y = 5")),
    ],
    steps: [
      [
        text("Isola x nella prima equazione: ha coefficiente 1."),
        formula("x = 2y + 4"),
      ],
      [
        text("Sostituisci nella seconda, con le parentesi, e risolvi."),
        formula("3(2y + 4) + y = 5 \\qquad 7y + 12 = 5 \\qquad y = -1"),
      ],
      [
        text("Torna all’espressione di x."),
        formula("x = 2 \\cdot (-1) + 4 = 2"),
      ],
      [
        text("Controlla nella seconda equazione."),
        formula("3 \\cdot 2 + (-1) = 5"),
      ],
    ],
  },
  id: SOSTITUZIONE,
  lesson: [
    text(
      "Un sistema è formato da due equazioni con due incognite, x e y, che devono valere insieme. La soluzione è una coppia di numeri che rende vere tutte e due."
    ),
    formula(casesTex("y = 2x", "x + y = 9")),
    text(
      "Metodo di sostituzione. Passo 1: isola un’incognita in una delle due equazioni. Scegli quella con coefficiente 1, se c’è. Qui y è già isolata."
    ),
    text(
      "Passo 2: sostituisci nell’altra equazione. Ottieni un’equazione con una sola incognita e la risolvi."
    ),
    formula("x + 2x = 9 \\qquad 3x = 9 \\qquad x = 3"),
    text(
      "Passo 3: metti il valore trovato nell’espressione del passo 1 e calcola l’altra incognita."
    ),
    formula("y = 2 \\cdot 3 = 6"),
    text(
      "La soluzione è x = 3, y = 6. Controlla in tutte e due le equazioni: 6 = 2 · 3 e 3 + 6 = 9."
    ),
    text(
      "Quando sostituisci un’espressione con più termini, mettila tra parentesi. Così il numero e il segno davanti agiscono su tutti i termini."
    ),
  ],
  needs: ["mat.e.parentesi"],
  problems: systemProblems(
    "Risolvi il sistema con il metodo di sostituzione.",
    [
      [passing([2, 6], -3, 1, "y"), passing([2, 6], 1, 1)],
      [passing([3, 4], -1, 1, "y"), passing([3, 4], 2, 1)],
      [passing([4, 2], 1, -2, "x"), passing([4, 2], 1, 3)],
      [passing([2, 4], -3, 1, "y"), passing([2, 4], 1, 2)],
      [passing([5, 2], 1, -1, "x"), passing([5, 2], 2, -1)],
      [passing([6, 1], 1, 1), passing([6, 1], 1, -1)],
      [passing([2, -3], 2, 1), passing([2, -3], 3, -2)],
      [passing([1, -2], 1, -3), passing([1, -2], 2, 5)],
      [passing([-2, 1], 3, 1), passing([-2, 1], 5, 2)],
      [passing([6, -1], 1, 4), passing([6, -1], 3, -2)],
      [passing([HALF, 3], 2, 1), passing([HALF, 3], 4, -1)],
      [
        passing([fraction(3, 2), fraction(-1, 2)], 1, 1),
        passing([fraction(3, 2), fraction(-1, 2)], 1, -3),
      ],
      [passing([fraction(2, 3), 1], 3, 1), passing([fraction(2, 3), 1], 6, -2)],
    ]
  ),
  title: "Sistemi lineari: sostituzione",
  unit: UNIT,
});

const riduzione = skill({
  example: {
    prompt: [
      text("Risolvi il sistema con il metodo di riduzione."),
      formula(casesTex("3x + 4y = 10", "5x - 6y = 4")),
    ],
    steps: [
      [
        text(
          "I coefficienti di y sono 4 e −6. Il mcm di 4 e 6 è 12: moltiplica la prima per 3 e la seconda per 2."
        ),
        formula(casesTex("9x + 12y = 30", "10x - 12y = 8")),
      ],
      [
        text("Somma le due equazioni: y sparisce."),
        formula("19x = 38 \\qquad x = 2"),
      ],
      [
        text("Metti x = 2 nella prima equazione di partenza."),
        formula("6 + 4y = 10 \\qquad 4y = 4 \\qquad y = 1"),
      ],
    ],
  },
  id: RIDUZIONE,
  lesson: [
    text(
      "Il metodo di riduzione elimina un’incognita sommando o sottraendo le due equazioni, membro a membro."
    ),
    text(
      "Funziona subito quando un’incognita ha coefficienti opposti: sommando sparisce."
    ),
    formula(
      `${casesTex("x + y = 10", "x - y = 4")} \\qquad 2x = 14 \\qquad x = 7`
    ),
    text(
      "Poi metti x = 7 in una delle due equazioni: 7 + y = 10, quindi y = 3."
    ),
    text(
      "Se i coefficienti sono uguali, sottrai la seconda equazione dalla prima. Attento: si sottraggono tutti i termini, anche il termine noto."
    ),
    text(
      "Se non sono né uguali né opposti, prima moltiplica una o tutte e due le equazioni per renderli tali. Qui moltiplichi la seconda per 2, poi sommi."
    ),
    formula(
      `${casesTex("3x + 2y = 12", "x - y = -1")} \\qquad ${casesTex("3x + 2y = 12", "2x - 2y = -2")} \\qquad 5x = 10`
    ),
    text(
      "Moltiplicare tutti i termini di un’equazione per un numero diverso da 0 non cambia le sue soluzioni: è il secondo principio di equivalenza."
    ),
  ],
  needs: [SOSTITUZIONE, "mat.n.mcm"],
  problems: systemProblems("Risolvi il sistema con il metodo di riduzione.", [
    [passing([5, 3], 1, 1), passing([5, 3], 1, -1)],
    [passing([3, 1], 2, 1), passing([3, 1], 1, -1)],
    [passing([4, 2], 3, 2), passing([4, 2], 5, -2)],
    [passing([2, 3], 1, 3), passing([2, 3], 1, 1)],
    [passing([1, 5], 4, 1), passing([1, 5], 4, -3)],
    [passing([3, 2], 2, 3), passing([3, 2], 1, -1)],
    [passing([1, -2], 3, -2), passing([1, -2], 1, 4)],
    [passing([2, 3], 2, 3), passing([2, 3], 3, 2)],
    [passing([-3, 2], 4, -3), passing([-3, 2], 5, 2)],
    [passing([2, -1], 3, 5), passing([2, -1], 2, 7)],
    [passing([1, HALF], 2, 2), passing([1, HALF], 2, -2)],
    [
      passing([HALF, fraction(-3, 2)], 5, 3),
      passing([HALF, fraction(-3, 2)], 3, -1),
    ],
    [
      passing([fraction(2, 3), fraction(-1, 2)], 3, 2),
      passing([fraction(2, 3), fraction(-1, 2)], 6, -4),
    ],
    [
      passing([4, 3], HALF, fraction(1, 3)),
      passing([4, 3], fraction(1, 4), fraction(-1, 3)),
    ],
  ]),
  title: "Sistemi lineari: riduzione",
  unit: UNIT,
});

// Sistemi determinati, impossibili, indeterminati

const isZero = (value: Fraction) => value.top === 0;

/** 0 for no solution, 1 for one solution, 2 for infinitely many. */
const kindOf = (first: Equation, second: Equation) => {
  if (!isZero(determinant(first, second))) {
    return 1;
  }

  const sameConstants = isZero(
    difference(product(first.a, second.c), product(second.a, first.c))
  );

  return sameConstants ? 2 : 0;
};

type Triple = readonly [a: number, b: number, c: number];

const classify = (first: Triple, second: Triple): Draft => {
  const kind = kindOf(equation(...first), equation(...second));

  return {
    prompt: [
      text(
        "Che tipo di sistema è? Scrivi 0 se è impossibile, 1 se è determinato, 2 se è indeterminato."
      ),
      formula(systemTex(equation(...first), equation(...second))),
    ],
    steps: [
      ask(
        "Tipo",
        kind,
        kind === 2
          ? { trap: { misconceptionId: ZERO_UGUALE_ZERO, value: 0 } }
          : {}
      ),
    ],
  };
};

/** The second equation has an unknown coefficient k in front of y. */
const missingCoefficient = (
  [a, b, c]: Triple,
  secondA: number,
  secondC: number
): Draft => ({
  prompt: [
    text("Per quale valore di k il sistema non è determinato?"),
    formula(
      casesTex(
        equationTex(equation(a, b, c)),
        `${sumTex([[secondA, "x"]])} + ky = ${secondC}`
      )
    ),
  ],
  steps: [ask("k =", numberOf(quotient(product(b, secondA), a)))],
});

/** The second equation has an unknown constant k. */
const missingConstant = (
  [a, b, c]: Triple,
  secondA: number,
  secondB: number
): Draft => ({
  prompt: [
    text("Per quale valore di k il sistema è indeterminato?"),
    formula(
      casesTex(
        equationTex(equation(a, b, c)),
        `${sumTex([
          [secondA, "x"],
          [secondB, "y"],
        ])} = k`
      )
    ),
  ],
  steps: [ask("k =", numberOf(quotient(product(c, secondA), a)))],
});

const sistemiTipo = skill({
  example: {
    prompt: [
      text(
        "Stabilisci se il sistema è determinato, impossibile o indeterminato."
      ),
      formula(casesTex("2x - 3y = 4", "-4x + 6y = 5")),
    ],
    steps: [
      [
        text("Prova la riduzione: moltiplica la prima equazione per 2."),
        formula(casesTex("4x - 6y = 8", "-4x + 6y = 5")),
      ],
      [
        text("Somma le due equazioni. Spariscono tutte e due le incognite."),
        formula("0 = 13"),
      ],
      [
        text(
          "L’uguaglianza è falsa: nessuna coppia di numeri va bene. Il sistema è impossibile."
        ),
      ],
    ],
  },
  id: TIPO,
  lesson: [
    text(
      "Un sistema lineare può avere una sola soluzione, nessuna o infinite. Come per le equazioni, si dice determinato, impossibile o indeterminato."
    ),
    text(
      "Te ne accorgi mentre risolvi. Se le incognite spariscono e resta un’uguaglianza falsa, il sistema è impossibile."
    ),
    formula(
      `${casesTex("x + y = 3", "x + y = 5")} \\qquad \\text{sottraendo: } 0 = -2`
    ),
    text(
      "Se resta un’uguaglianza sempre vera, come 0 = 0, il sistema è indeterminato. Le due equazioni dicono la stessa cosa e le soluzioni sono infinite."
    ),
    text(
      "Puoi capirlo prima di risolvere. Scrivi le equazioni come ax + by = c e confronta i rapporti tra i coefficienti della prima e quelli della seconda, se non sono 0."
    ),
    formula(
      "\\begin{array}{ll} \\frac{a}{a'} \\neq \\frac{b}{b'} & \\text{determinato} \\\\[4pt] \\frac{a}{a'} = \\frac{b}{b'} \\neq \\frac{c}{c'} & \\text{impossibile} \\\\[4pt] \\frac{a}{a'} = \\frac{b}{b'} = \\frac{c}{c'} & \\text{indeterminato} \\end{array}"
    ),
    text(
      "Esempio: in 2x − y = 1 e 4x − 2y = 7 i rapporti sono 2/4, −1/−2 e 1/7. I primi due valgono 1/2, il terzo no: il sistema è impossibile."
    ),
    text(
      "Con le rette: determinato vuol dire due rette che si incrociano in un punto. Impossibile vuol dire rette parallele. Indeterminato vuol dire la stessa retta scritta due volte."
    ),
  ],
  misconceptions: [
    {
      answer: 2,
      description:
        "Quando le incognite spariscono rispondi sempre «impossibile», anche se resta 0 = 0",
      id: ZERO_UGUALE_ZERO,
      note: "0 = 0 è sempre vero: ogni soluzione di un’equazione va bene anche per l’altra. Il sistema è indeterminato. È impossibile solo se resta un’uguaglianza falsa, come 0 = 5.",
      question:
        "Risolvendo un sistema arrivi a 0 = 0. Scrivi 0 se il sistema è impossibile, 2 se è indeterminato.",
    },
  ],
  needs: [RIDUZIONE, "mat.e.impossibili"],
  problems: inOrder([
    classify([1, 1, 2], [1, 1, 6]),
    classify([1, 1, 4], [2, 2, 8]),
    classify([1, 1, 5], [1, -1, 1]),
    classify([2, -1, 3], [6, -3, 4]),
    classify([3, 1, 2], [6, 2, 4]),
    classify([2, 3, 7], [4, -6, 2]),
    missingCoefficient([2, 1, 3], 4, 5),
    classify([1, -2, 3], [-2, 4, -6]),
    classify([6, -9, 3], [4, -6, 5]),
    missingConstant([1, -2, 3], 3, -6),
    classify([-1, 3, 2], [2, -6, 4]),
    classify([4, 6, 10], [6, 9, 15]),
    missingCoefficient([3, -2, 1], -6, 5),
    missingConstant([4, 6, -10], 6, 9),
  ]),
  title: "Sistemi determinati, impossibili, indeterminati",
  unit: UNIT,
});

// Intersezione di due rette

const crossing = (first: Line, second: Line): Coordinates => {
  const x = quotient(
    difference(second.q, first.q),
    difference(first.m, second.m)
  );

  return [x, heightAt(first, x)];
};

const crossingSteps = (first: Line, second: Line): readonly StepSpec[] => {
  const [x, y] = crossing(first, second);

  return [ask("x =", numberOf(x)), ask("y =", numberOf(y))];
};

const twoLinesTex = (first: string, second: string) =>
  `r:\\ ${first} \\qquad s:\\ ${second}`;

const meet = (
  first: Line,
  second: Line,
  firstWriting: Writing = "explicit",
  secondWriting: Writing = "explicit"
): Draft => ({
  prompt: [
    text("Trova il punto di intersezione delle due rette."),
    formula(
      twoLinesTex(written(first, firstWriting), written(second, secondWriting))
    ),
  ],
  steps: crossingSteps(first, second),
});

const meetVertical = (entry: Line, k: number): Draft => ({
  prompt: [
    text("Trova il punto di intersezione delle due rette."),
    formula(twoLinesTex(lineTex(entry), `x = ${k}`)),
  ],
  steps: [ask("x =", k), ask("y =", numberOf(heightAt(entry, k)))],
});

const commonPoints = (first: Line, second: Line): Draft => ({
  prompt: [
    text("Quanti punti hanno in comune le due rette?"),
    formula(twoLinesTex(lineTex(first), lineTex(second))),
  ],
  steps: [
    ask(
      "Numero di punti in comune",
      isZero(difference(first.m, second.m)) ? 0 : 1
    ),
  ],
});

const triangleWithAxis = (first: Line, second: Line): Draft => {
  const base = numberOf(difference(zeroOf(first), zeroOf(second)));
  const height = numberOf(crossing(first, second)[1]);

  return {
    prompt: [
      text(
        "Le rette r e s formano un triangolo con l’asse x. Trova il punto P in cui r e s si incontrano e l’area del triangolo."
      ),
      formula(twoLinesTex(lineTex(first), lineTex(second))),
    ],
    steps: [
      ...crossingSteps(first, second),
      ask("Area", Math.abs(base * height) / 2, { topicId: INTERCETTE }),
    ],
  };
};

const intersezioneRette = skill({
  after: [IMPLICITA, TIPO],
  contains: [[SOSTITUZIONE, 0.6]],
  example: {
    prompt: [
      text("Trova il punto di intersezione delle due rette."),
      formula("r:\\ y = 3x - 7 \\qquad s:\\ y = -x + 5"),
    ],
    steps: [
      [
        text("Nel punto comune la y è la stessa: uguaglia i secondi membri."),
        formula("3x - 7 = -x + 5"),
      ],
      [text("Risolvi l’equazione."), formula("4x = 12 \\qquad x = 3")],
      [text("Metti x = 3 in una delle due rette."), formula("y = -3 + 5 = 2")],
      [text("Il punto di intersezione è (3; 2).")],
    ],
  },
  id: INTERSEZIONE,
  lesson: [
    text(
      "Il punto in cui due rette si incontrano sta su tutte e due. Le sue coordinate rendono vere le due equazioni insieme: sono la soluzione del sistema formato dalle due rette."
    ),
    text(
      "Con due rette in forma esplicita il modo più veloce è uguagliare i secondi membri: nel punto comune la y è la stessa."
    ),
    formula(
      `${casesTex("y = 2x - 1", "y = -x + 5")} \\qquad 2x - 1 = -x + 5 \\qquad 3x = 6 \\qquad x = 2`
    ),
    text(
      "Poi metti x = 2 in una delle due rette: y = 2 · 2 − 1 = 3. Il punto di intersezione è (2; 3)."
    ),
    text(
      "Se una retta è in forma implicita, risolvi il sistema con la sostituzione o con la riduzione."
    ),
    text(
      "Se le rette hanno lo stesso m e q diverso sono parallele: nessun punto in comune. Il sistema è impossibile."
    ),
    text(
      "Con una retta verticale x = k il conto è breve: l’ascissa del punto è k. L’ordinata si trova mettendo k nell’altra retta."
    ),
  ],
  needs: [SOSTITUZIONE, RETTA],
  problems: inOrder([
    meet(line(1, 1), line(-1, 5)),
    meet(line(2, 0), line(1, 3)),
    meetVertical(line(3, -1), 2),
    meet(line(3, -4), line(1, 2)),
    meet(line(-2, 9), line(1, -3)),
    meet(line(2, 5), line(-1, -4)),
    meet(line(fraction(1, 2), 1), line(-1, 7)),
    commonPoints(line(2, 1), line(2, -3)),
    meet(line(-2, 7), line(1, -2), "implicit", "implicit"),
    meet(line(3, -5), line(fraction(-1, 2), 2), "explicit", "implicit"),
    meet(line(4, -1), line(2, 0)),
    meet(
      line(fraction(3, 2), HALF),
      line(fraction(-1, 4), fraction(9, 4)),
      "implicit",
      "implicit"
    ),
    meet(line(fraction(2, 3), -1), line(fraction(-1, 3), 2)),
    triangleWithAxis(line(1, 2), line(-2, 8)),
  ]),
  title: "Intersezione di due rette",
  unit: UNIT,
});

// Problemi con i sistemi

/** A word problem: the two equations it leads to and what x and y stand for. */
interface Story {
  readonly story: string;
  readonly first: Triple;
  readonly second: Triple;
  readonly askX: string;
  readonly askY: string;
}

const stories: readonly Story[] = [
  {
    askX: "Numero più grande",
    askY: "Numero più piccolo",
    first: [1, 1, 20],
    second: [1, -1, 4],
    story: "La somma di due numeri è 20. La loro differenza è 4.",
  },
  {
    askX: "Numero più grande",
    askY: "Numero più piccolo",
    first: [1, -2, 0],
    second: [1, 1, 27],
    story: "Un numero è il doppio di un altro. La loro somma è 27.",
  },
  {
    askX: "Base in cm",
    askY: "Altezza in cm",
    first: [2, 2, 34],
    second: [1, -1, 3],
    story:
      "Un rettangolo ha il perimetro di 34 cm. La base supera l’altezza di 3 cm.",
  },
  {
    askX: "Numero di galline",
    askY: "Numero di conigli",
    first: [1, 1, 20],
    second: [2, 4, 56],
    story:
      "In un cortile ci sono galline e conigli. In tutto si contano 20 teste e 56 zampe.",
  },
  {
    askX: "Monete da 1 €",
    askY: "Monete da 2 €",
    first: [1, 1, 30],
    second: [1, 2, 47],
    story:
      "In un salvadanaio ci sono 30 monete, da 1 € e da 2 €. In tutto valgono 47 €.",
  },
  {
    askX: "Prezzo di un panino in €",
    askY: "Prezzo di una bibita in €",
    first: [2, 1, 11],
    second: [1, 2, 10],
    story:
      "Due panini e una bibita costano 11 €. Un panino e due bibite costano 10 €.",
  },
  {
    askX: "Biglietti interi",
    askY: "Biglietti ridotti",
    first: [1, 1, 150],
    second: [12, 8, 1560],
    story:
      "Un teatro vende 150 biglietti. L’intero costa 12 €, il ridotto 8 €. L’incasso è di 1560 €.",
  },
  {
    askX: "Quota fissa in €",
    askY: "Tariffa per ogni ora in €",
    first: [1, 2, 110],
    second: [1, 5, 200],
    story:
      "Un idraulico chiede una quota fissa più una tariffa per ogni ora. Per un lavoro di 2 ore chiede 110 €, per uno di 5 ore chiede 200 €.",
  },
  {
    askX: "Richieste piccole",
    askY: "Richieste grandi",
    first: [1, 1, 400],
    second: [2, 5, 1250],
    story:
      "Un server elabora una richiesta piccola in 2 ms e una grande in 5 ms. Per elaborare 400 richieste, una dopo l’altra, impiega 1250 ms.",
  },
  {
    askX: "Età della madre oggi",
    askY: "Età della figlia oggi",
    first: [1, -3, 0],
    second: [1, -2, 12],
    story:
      "Oggi una madre ha il triplo degli anni della figlia. Fra 12 anni ne avrà il doppio.",
  },
  {
    askX: "Chili del caffè da 8 €",
    askY: "Chili del caffè da 12 €",
    first: [1, 1, 10],
    second: [8, 12, 90],
    story:
      "Mescoli un caffè da 8 € al chilo con uno da 12 € al chilo. Vuoi 10 kg di miscela che valga 9 € al chilo.",
  },
  {
    askX: "Velocità della barca in acqua ferma, in km/h",
    askY: "Velocità della corrente, in km/h",
    first: [1, 1, 12],
    second: [1, -1, 8],
    story:
      "Una barca percorre 24 km lungo un fiume. Con la corrente a favore impiega 2 ore, controcorrente impiega 3 ore. A favore le due velocità si sommano, contro si sottraggono.",
  },
  {
    askX: "Numeratore",
    askY: "Denominatore",
    first: [2, -1, -2],
    second: [3, -1, 1],
    story:
      "Cerchi una frazione. Se aggiungi 1 al numeratore, la frazione vale 1/2. Se invece aggiungi 1 al denominatore, vale 1/3.",
  },
];

const problemiSistemi = skill({
  after: ["mat.e.problemi"],
  contains: [
    [SOSTITUZIONE, 0.7],
    [RIDUZIONE, 0.7],
  ],
  example: {
    prompt: [
      text(
        "Tre quaderni e due penne costano 12 €. Un quaderno e quattro penne costano 9 €. Quanto costa un quaderno? E una penna?"
      ),
    ],
    steps: [
      [
        text(
          "Scegli le incognite: x è il prezzo di un quaderno, y il prezzo di una penna, in euro. Ogni frase diventa un’equazione."
        ),
        formula(casesTex("3x + 2y = 12", "x + 4y = 9")),
      ],
      [
        text("Isola x nella seconda e sostituisci nella prima."),
        formula("x = 9 - 4y \\qquad 3(9 - 4y) + 2y = 12"),
      ],
      [
        text("Risolvi."),
        formula("27 - 10y = 12 \\qquad y = 1{,}5 \\qquad x = 9 - 6 = 3"),
      ],
      [
        text(
          "Un quaderno costa 3 €, una penna 1,50 €. Controllo sul testo: 9 + 3 = 12 e 3 + 6 = 9."
        ),
      ],
    ],
  },
  id: PROBLEMI,
  lesson: [
    text(
      "Molti problemi hanno due quantità sconosciute e due informazioni. Ogni informazione diventa un’equazione: insieme formano un sistema."
    ),
    text(
      "Passo 1. Scegli le incognite e scrivi che cosa indicano, con l’unità di misura. Per esempio: x è il numero di galline, y il numero di conigli."
    ),
    text(
      "Passo 2. Traduci ogni frase in un’equazione. «In tutto» è una somma. «Il doppio di» è 2 per. «Supera di 3» vuol dire che la differenza è 3."
    ),
    text("Passo 3. Risolvi il sistema con il metodo che preferisci."),
    text(
      "Passo 4. Rileggi la domanda e controlla la soluzione sulle frasi del testo, non sulle tue equazioni. Così scopri anche gli errori di traduzione."
    ),
    text(
      "Guarda se la risposta ha senso: un numero di persone o di oggetti non può essere negativo né avere la virgola."
    ),
  ],
  needs: [SOSTITUZIONE, RIDUZIONE],
  problems: ramp(stories, (entry) => {
    const { x, y } = solve(equation(...entry.first), equation(...entry.second));

    return {
      prompt: [text(entry.story)],
      steps: [ask(entry.askX, numberOf(x)), ask(entry.askY, numberOf(y))],
    };
  }),
  title: "Problemi con i sistemi",
  unit: UNIT,
});

export const rettaSistemi = [
  punti,
  distanza,
  puntoMedio,
  rettaGrafico,
  pendenza,
  intercette,
  appartenenza,
  rettaPuntoPendenza,
  rettaDuePunti,
  formaImplicita,
  parallelePerpendicolari,
  sostituzione,
  riduzione,
  sistemiTipo,
  intersezioneRette,
  problemiSistemi,
];
