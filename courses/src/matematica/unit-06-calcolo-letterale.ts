import {
  ask,
  askFormula,
  formula,
  gcdOf,
  lcmOf,
  productOf,
  ramp,
  skill,
  text,
} from "./build.ts";
import type { ProblemSpec, StepSpec, TrapSpec } from "./build.ts";

/**
 * Unit 6: letters in place of numbers. It starts from the idea of a letter
 * as a number not chosen yet and reaches the special products. Monomials and
 * polynomials are kept as lists of coefficients and exponents, so every
 * result, its TeX and its typed formula come from the same numbers.
 */

const UNIT = "Calcolo letterale";

const LETTERE = "mat.l.lettere";
const MONOMI = "mat.l.monomi";
const MONOMI_SIMILI = "mat.l.monomi-simili";
const MONOMI_PRODOTTO = "mat.l.monomi-prodotto";
const MONOMI_POTENZA = "mat.l.monomi-potenza";
const MONOMI_DIVISIONE = "mat.l.monomi-divisione";
const POLINOMI = "mat.l.polinomi";
const POLINOMI_SOMMA = "mat.l.polinomi-somma";
const MONOMIO_PER_POLINOMIO = "mat.l.monomio-per-polinomio";
const POLINOMIO_PER_POLINOMIO = "mat.l.polinomio-per-polinomio";
const QUADRATO_BINOMIO = "mat.l.quadrato-binomio";
const SOMMA_PER_DIFFERENZA = "mat.l.somma-per-differenza";
const CUBO_BINOMIO = "mat.l.cubo-binomio";
const ESPRESSIONI = "mat.l.espressioni";
const MCD_MONOMI = "mat.l.mcd-monomi";

const CIFRE_ACCOSTATE = "mat.l.lettere.cifre";
const MENO_NEL_QUADRATO = "mat.l.lettere.segno";
const ESPONENTE_UNO = "mat.l.monomi.esponente-uno";
const SIMILI_ESPONENTI = "mat.l.monomi-simili.esponenti";
const PRODOTTO_COEFFICIENTI = "mat.l.monomi-prodotto.coefficienti";
const PRODOTTO_ESPONENTI = "mat.l.monomi-prodotto.esponenti";
const POTENZA_COEFFICIENTE = "mat.l.monomi-potenza.coefficiente";
const POTENZA_ESPONENTI = "mat.l.monomi-potenza.esponenti";
const DIVISIONE_ESPONENTI = "mat.l.monomi-divisione.esponenti";
const GRADO_NON_RIDOTTO = "mat.l.polinomi.non-ridotto";
const GRADO_ESPONENTE = "mat.l.polinomi.esponente";
const MENO_SOLO_PRIMO = "mat.l.polinomi-somma.segno";
const DISTRIBUTIVA_PRIMO = "mat.l.monomio-per-polinomio.primo";
const DISTRIBUTIVA_SEGNO = "mat.l.monomio-per-polinomio.segno";
const SOLO_ESTREMI = "mat.l.polinomio-per-polinomio.estremi";
const SENZA_DOPPIO = "mat.l.quadrato-binomio.doppio-prodotto";
const QUADRATO_NEGATIVO = "mat.l.quadrato-binomio.segno";
const DIFFERENZA_PIU = "mat.l.somma-per-differenza.segno";
const SOLO_CUBI = "mat.l.cubo-binomio.cubi";
const CUBO_SEGNI = "mat.l.cubo-binomio.segni";
const MENO_SUL_PRODOTTO = "mat.l.espressioni.segno";
const MCD_SCAMBIO = "mat.l.mcd-monomi.scambio";

type Problem = Omit<ProblemSpec, "difficulty">;

/** The letters of an expression, in the order of a monomial's exponents. */
type Letters = readonly string[];

const A: Letters = ["a"];
const X: Letters = ["x"];
const AB: Letters = ["a", "b"];
const XY: Letters = ["x", "y"];
const ABX: Letters = ["a", "b", "x"];

/** One monomial: a coefficient and one exponent per letter. A missing exponent is 0. */
interface Mono {
  readonly k: number;
  readonly powers: readonly number[];
}

type Poly = readonly Mono[];

const m = (k: number, ...powers: readonly number[]): Mono => ({ k, powers });

const ONE = m(1);
const MINUS = m(-1);

/** A polynomial in one letter from its coefficients, highest power first. */
const row = (...coefficients: readonly number[]): Poly =>
  coefficients.flatMap((k, index) =>
    k === 0 ? [] : [m(k, coefficients.length - 1 - index)]
  );

const WIDTH = 3;
const TINY = 1e-9;

const pad = (powers: readonly number[]): readonly number[] =>
  Array.from({ length: WIDTH }, (_unused, index) => powers[index] ?? 0);

/** Removes the dust that fractions leave in floating point, as in 0.30000000000000004. */
const tidy = (value: number): number => Math.round(value * 1e9) / 1e9;

const sumOf = (values: readonly number[]): number => {
  let total = 0;

  for (const value of values) {
    total += value;
  }

  return total;
};

const degreeOf = (term: Mono): number => sumOf(term.powers);

/** Highest degree first; among equal degrees, the higher power of the first letter first. */
const byPowers = (first: Mono, second: Mono): number => {
  const gap = degreeOf(second) - degreeOf(first);

  if (gap !== 0) {
    return gap;
  }

  for (let index = 0; index < WIDTH; index += 1) {
    const step = (second.powers[index] ?? 0) - (first.powers[index] ?? 0);

    if (step !== 0) {
      return step;
    }
  }

  return 0;
};

/** Adds up like terms, drops the ones that cancel and puts the rest in order. */
const collect = (terms: Poly): Poly => {
  const totals = new Map<string, Mono>();

  for (const term of terms) {
    const powers = pad(term.powers);
    const key = powers.join(",");

    totals.set(key, { k: (totals.get(key)?.k ?? 0) + term.k, powers });
  }

  return [...totals.values()]
    .flatMap((term) =>
      Math.abs(term.k) > TINY ? [{ k: tidy(term.k), powers: term.powers }] : []
    )
    .toSorted(byPowers);
};

const timesMono = (first: Mono, second: Mono): Mono => ({
  k: tidy(first.k * second.k),
  powers: pad(first.powers).map(
    (power, index) => power + (second.powers[index] ?? 0)
  ),
});

const product = (first: Poly, second: Poly): Poly =>
  collect(
    first.flatMap((left) => second.map((right) => timesMono(left, right)))
  );

const power = (poly: Poly, exponent: number): Poly => {
  let result: Poly = [ONE];

  for (let count = 0; count < exponent; count += 1) {
    result = product(result, poly);
  }

  return result;
};

const coefficientOf = (poly: Poly, powers: readonly number[]): number => {
  const key = pad(powers).join(",");

  return poly.find((term) => pad(term.powers).join(",") === key)?.k ?? 0;
};

/** A positive number as a fraction in lowest terms: the first denominator that fits. */
const rational = (value: number): readonly [number, number] => {
  for (let bottom = 1; bottom <= 64; bottom += 1) {
    const top = value * bottom;

    if (Math.abs(top - Math.round(top)) < 1e-7) {
      return [Math.round(top), bottom];
    }
  }

  return [Math.round(value), 1];
};

const numberTex = (value: number): string => {
  const [top, bottom] = rational(Math.abs(value));

  return bottom === 1 ? String(top) : `\\frac{${top}}{${bottom}}`;
};

const signedTex = (value: number): string =>
  `${value < 0 ? "-" : ""}${numberTex(value)}`;

const lettersTex = (powers: readonly number[], letters: Letters): string =>
  letters
    .map((letter, index) => {
      const exponent = powers[index] ?? 0;

      if (exponent === 0) {
        return "";
      }

      return exponent === 1 ? letter : `${letter}^{${exponent}}`;
    })
    .join("");

/** A monomial without its sign: the coefficient 1 is not written before a letter. */
const bodyTex = (term: Mono, letters: Letters): string => {
  const literal = lettersTex(term.powers, letters);
  const size = Math.abs(term.k);

  return literal !== "" && size === 1
    ? literal
    : `${numberTex(size)}${literal}`;
};

const monoTex = (term: Mono, letters: Letters): string =>
  `${term.k < 0 ? "-" : ""}${bodyTex(term, letters)}`;

/** Round brackets, tall ones when a fraction sits inside. */
const wrapped = (inside: string): string =>
  inside.includes("\\frac") ? `\\left(${inside}\\right)` : `(${inside})`;

/** A piece of a sum: its sign and what follows the sign. */
interface Signed {
  readonly negative: boolean;
  readonly body: string;
}

const sumTex = (parts: readonly Signed[]): string =>
  parts
    .map((part, index) => {
      if (index === 0) {
        return `${part.negative ? "-" : ""}${part.body}`;
      }

      return `${part.negative ? " - " : " + "}${part.body}`;
    })
    .join("");

/** A polynomial as written by hand, with its terms in the order given. */
const polyTex = (poly: Poly, letters: Letters): string =>
  poly.length === 0
    ? "0"
    : sumTex(
        poly.map((term) => ({
          body: bodyTex(term, letters),
          negative: term.k < 0,
        }))
      );

const monoPlain = (term: Mono, letters: Letters): string => {
  const [top, bottom] = rational(Math.abs(term.k));

  const factors = letters.flatMap((letter, index) => {
    const exponent = term.powers[index] ?? 0;

    if (exponent === 0) {
      return [];
    }

    return [exponent === 1 ? letter : `${letter}^${exponent}`];
  });

  return [bottom === 1 ? String(top) : `(${top}/${bottom})`, ...factors].join(
    "*"
  );
};

/** A polynomial as the formula check reads it, with `*` in every product. */
const polyPlain = (poly: Poly, letters: Letters): string =>
  poly.length === 0
    ? "0"
    : sumTex(
        poly.map((term) => ({
          body: monoPlain(term, letters),
          negative: term.k < 0,
        }))
      );

/** One bracket of a product, with the power it is raised to. */
interface Factor {
  readonly poly: Poly;
  readonly exponent: number;
}

/** One addend of an expression: a monomial in front of brackets multiplied together. */
interface Piece {
  readonly front: Mono;
  readonly factors: readonly Factor[];
}

const piece = (front: Mono, ...polys: readonly Poly[]): Piece => ({
  factors: polys.map((poly) => ({ exponent: 1, poly })),
  front,
});

const raised = (front: Mono, poly: Poly, exponent: number): Piece => ({
  factors: [{ exponent, poly }],
  front,
});

const expandPiece = (entry: Piece): Poly => {
  let result: Poly = [entry.front];

  for (const factor of entry.factors) {
    result = product(result, power(factor.poly, factor.exponent));
  }

  return result;
};

const expand = (pieces: readonly Piece[]): Poly =>
  collect(pieces.flatMap(expandPiece));

const pieceBody = (entry: Piece, letters: Letters): string => {
  const brackets = entry.factors
    .map((factor) => {
      const inside = wrapped(polyTex(factor.poly, letters));

      return factor.exponent === 1 ? inside : `${inside}^{${factor.exponent}}`;
    })
    .join("");

  const front = bodyTex(entry.front, letters);

  return front === "1" && brackets !== "" ? brackets : `${front}${brackets}`;
};

const piecesTex = (pieces: readonly Piece[], letters: Letters): string =>
  sumTex(
    pieces.map((entry) => ({
      body: pieceBody(entry, letters),
      negative: entry.front.k < 0,
    }))
  );

/**
 * What a learner gets from a piece with a minus in front when the minus
 * reaches only the first term of the expansion.
 */
const minusOnFirst = (entry: Piece): Poly => {
  if (entry.front.k > 0) {
    return expandPiece(entry);
  }

  const [first, ...rest] = expandPiece({
    factors: entry.factors,
    front: { k: -entry.front.k, powers: entry.front.powers },
  });

  return first === undefined
    ? []
    : [{ k: -first.k, powers: first.powers }, ...rest];
};

const SUPERSCRIPTS = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"];

/** The literal part in plain text, for a step label: a²b. */
const termName = (powers: readonly number[], letters: Letters): string =>
  letters
    .map((letter, index) => {
      const exponent = powers[index] ?? 0;

      if (exponent === 0) {
        return "";
      }

      return exponent === 1
        ? letter
        : `${letter}${SUPERSCRIPTS[exponent] ?? ""}`;
    })
    .join("");

const coefficientPrompt = (
  powers: readonly number[],
  letters: Letters
): string => {
  const name = termName(powers, letters);

  return name === "" ? "Termine noto" : `Coefficiente di ${name}`;
};

/** The first wrong value that differs from the right one becomes the step's trap. */
const trapAmong = (value: number, candidates: readonly TrapSpec[]) => {
  const found = candidates.find(
    (candidate) => Math.abs(candidate.value - value) > TINY
  );

  return found === undefined ? {} : { trap: found };
};

/** A wrong polynomial and the misconception that produces it. */
interface WrongPoly {
  readonly poly: Poly;
  readonly misconceptionId: string;
}

/** One step per term of `asked`: the coefficient that term has in `result`. */
const coefficientSteps = (
  asked: Poly,
  result: Poly,
  letters: Letters,
  wrongs: readonly WrongPoly[] = []
): readonly StepSpec[] =>
  asked.map((term) =>
    ask(
      coefficientPrompt(term.powers, letters),
      coefficientOf(result, term.powers),
      trapAmong(
        coefficientOf(result, term.powers),
        wrongs.map((wrong) => ({
          misconceptionId: wrong.misconceptionId,
          value: coefficientOf(wrong.poly, term.powers),
        }))
      )
    )
  );

/** A wrong monomial and the misconception that produces it. */
interface WrongMono {
  readonly mono: Mono;
  readonly misconceptionId: string;
}

const EXPONENT_NAMES = ["m", "n", "p"];

/** The form a monomial result is asked in: k, then each letter with a named exponent. */
const patternTex = (letters: Letters): string =>
  `k\\,${letters
    .map((letter, index) => `${letter}^{${EXPONENT_NAMES[index] ?? "q"}}`)
    .join("")}`;

/** The steps that ask for a monomial as numbers: k, then one exponent per letter. */
const monomialSteps = (
  result: Mono,
  letters: Letters,
  wrongs: readonly WrongMono[] = []
): readonly StepSpec[] => [
  ask(
    "k =",
    result.k,
    trapAmong(
      result.k,
      wrongs.map((wrong) => ({
        misconceptionId: wrong.misconceptionId,
        value: wrong.mono.k,
      }))
    )
  ),
  ...letters.map((_letter, index) =>
    ask(
      `${EXPONENT_NAMES[index] ?? "q"} =`,
      result.powers[index] ?? 0,
      trapAmong(
        result.powers[index] ?? 0,
        wrongs.map((wrong) => ({
          misconceptionId: wrong.misconceptionId,
          value: wrong.mono.powers[index] ?? 0,
        }))
      )
    )
  ),
];

/** How to type a result with powers. */
const typingHint = (letters: Letters): string => {
  const [first, second] = letters;

  return `Scrivi le potenze con ^, come in 3${first ?? "x"}^2${second ?? ""}.`;
};

/** Marks the harder half of a table: there the whole result is typed as a formula. */
const withTyped = <Entry>(entries: readonly Entry[]) =>
  entries.map((entry, index) => ({
    entry,
    typed: index >= Math.ceil(entries.length / 2),
  }));

/** A problem whose result is one monomial: numbers when easy, the monomial itself when hard. */
const monomialProblem = (options: {
  readonly task: string;
  readonly tex: string;
  readonly result: Mono;
  readonly letters: Letters;
  readonly typed: boolean;
  readonly wrongs?: readonly WrongMono[];
}): Problem =>
  options.typed
    ? {
        prompt: [
          text(`${options.task} ${typingHint(options.letters)}`),
          formula(options.tex),
        ],
        steps: [
          askFormula("Risultato", polyPlain([options.result], options.letters)),
        ],
      }
    : {
        prompt: [
          text(
            `${options.task} Il risultato ha la forma indicata: trova i numeri.`
          ),
          formula(`${options.tex} = ${patternTex(options.letters)}`),
        ],
        steps: monomialSteps(options.result, options.letters, options.wrongs),
      };

/** A problem whose result is a polynomial: coefficients when easy, the polynomial when hard. */
const polynomialProblem = (options: {
  readonly task: string;
  readonly tex: string;
  readonly result: Poly;
  readonly letters: Letters;
  readonly typed: boolean;
  readonly wrongs?: readonly WrongPoly[];
}): Problem =>
  options.typed
    ? {
        prompt: [
          text(`${options.task} ${typingHint(options.letters)}`),
          formula(options.tex),
        ],
        steps: [
          askFormula("Risultato", polyPlain(options.result, options.letters)),
        ],
      }
    : {
        prompt: [
          text(`${options.task} Scrivi i coefficienti del risultato ridotto.`),
          formula(options.tex),
        ],
        steps: coefficientSteps(
          options.result,
          options.result,
          options.letters,
          options.wrongs
        ),
      };

/** An expression, the numbers put in place of its letters and how to compute it. */
interface Substitution {
  readonly tex: string;
  readonly names: readonly string[];
  readonly values: readonly number[];
  readonly of: (first: number, second: number) => number;
  readonly slip?: TrapSpec;
}

const substitutions: readonly Substitution[] = [
  {
    names: ["a"],
    of: (a) => 3 * a,
    slip: { misconceptionId: CIFRE_ACCOSTATE, value: 30 + 4 },
    tex: "3a",
    values: [4],
  },
  { names: ["a"], of: (a) => a + 7, tex: "a + 7", values: [5] },
  {
    names: ["a"],
    of: (a) => 2 * a + 1,
    slip: { misconceptionId: CIFRE_ACCOSTATE, value: 20 + 6 + 1 },
    tex: "2a + 1",
    values: [6],
  },
  {
    names: ["x"],
    of: (x) => 5 * x - 3,
    slip: { misconceptionId: CIFRE_ACCOSTATE, value: 50 + 2 - 3 },
    tex: "5x - 3",
    values: [2],
  },
  {
    names: ["a", "b"],
    of: (a, b) => a * b,
    slip: { misconceptionId: CIFRE_ACCOSTATE, value: 30 + 4 },
    tex: "ab",
    values: [3, 4],
  },
  {
    names: ["a"],
    of: (a) => a ** 2,
    slip: { misconceptionId: MENO_NEL_QUADRATO, value: -(3 ** 2) },
    tex: "a^{2}",
    values: [-3],
  },
  {
    names: ["a", "b"],
    of: (a, b) => 2 * a + 3 * b,
    tex: "2a + 3b",
    values: [5, -2],
  },
  {
    names: ["x"],
    of: (x) => x ** 2 - 4 * x,
    slip: { misconceptionId: MENO_NEL_QUADRATO, value: -(2 ** 2) - 4 * -2 },
    tex: "x^{2} - 4x",
    values: [-2],
  },
  {
    names: ["a", "b"],
    of: (a, b) => 3 * (a - b),
    tex: "3(a - b)",
    values: [2, 7],
  },
  {
    names: ["a", "b"],
    of: (a, b) => a ** 2 * b - b,
    slip: { misconceptionId: MENO_NEL_QUADRATO, value: -(2 ** 2) * 3 - 3 },
    tex: "a^{2}b - b",
    values: [-2, 3],
  },
  {
    names: ["x"],
    of: (x) => 2 * x ** 2 - 3 * x + 1,
    slip: {
      misconceptionId: MENO_NEL_QUADRATO,
      value: 2 * -(3 ** 2) - 3 * -3 + 1,
    },
    tex: "2x^{2} - 3x + 1",
    values: [-3],
  },
  {
    names: ["a", "b"],
    of: (a, b) => (a + b) ** 2 - a * b,
    tex: "(a + b)^{2} - ab",
    values: [-4, 1],
  },
  {
    names: ["x"],
    of: (x) => 4 * x ** 2 - 6 * x + 1,
    tex: "4x^{2} - 6x + 1",
    values: [1 / 2],
  },
  {
    names: ["a", "b"],
    of: (a, b) => a ** 3 - 2 * a * b + b ** 2,
    tex: "a^{3} - 2ab + b^{2}",
    values: [-1, -2],
  },
];

const lettere = skill({
  after: ["mat.q.espressioni"],
  example: {
    prompt: [
      text("Calcola il valore dell’espressione per a = −2 e b = 5."),
      formula("a^{2} - 3ab"),
    ],
    steps: [
      [
        text(
          "Scrivi i numeri al posto delle lettere. Il numero negativo va tra parentesi."
        ),
        formula("(-2)^{2} - 3 \\cdot (-2) \\cdot 5"),
      ],
      [text("Prima la potenza, poi il prodotto."), formula("4 - (-30)")],
      [text("Sottrarre −30 vuol dire sommare 30."), formula("4 + 30 = 34")],
    ],
  },
  id: LETTERE,
  lesson: [
    text(
      "Finora hai calcolato solo con numeri scritti. Ora compaiono le lettere. Una lettera sta al posto di un numero che non abbiamo ancora scelto."
    ),
    text(
      "Un’espressione letterale è un’espressione che contiene numeri e lettere. Esempio: «il doppio di un numero, più 1» si scrive così."
    ),
    formula("2 \\cdot a + 1"),
    text(
      "Tra un numero e una lettera, o tra due lettere, il segno di moltiplicazione non si scrive. 3a significa 3 · a. ab significa a · b."
    ),
    formula(
      "3a = 3 \\cdot a \\qquad ab = a \\cdot b \\qquad a^{2} = a \\cdot a"
    ),
    text(
      "Quando scegli il numero, l’espressione diventa un calcolo normale. Sostituire vuol dire scrivere il numero al posto della lettera. Il risultato è il valore numerico dell’espressione."
    ),
    formula("a = 4: \\quad 3a + 2 = 3 \\cdot 4 + 2 = 14"),
    text(
      "La stessa lettera vale lo stesso numero in tutta l’espressione. Un numero negativo si sostituisce tra parentesi: con a = −3, a² diventa (−3)² = 9."
    ),
    text(
      "Errori tipici. Con a = 4, 3a non è 34: è 3 · 4 = 12. Con a = −3, a² non è −9: senza parentesi il meno resta fuori dal quadrato."
    ),
  ],
  misconceptions: [
    {
      answer: 10,
      description:
        "Leggi numero e lettera accostati come cifre di un numero, invece che come un prodotto",
      id: CIFRE_ACCOSTATE,
      note: "Tra numero e lettera c’è una moltiplicazione nascosta. Con a = 5, 2a significa 2 · 5 = 10, non 25.",
      question: "Se a = 5, quanto vale 2a?",
    },
    {
      answer: 16,
      description:
        "Sostituisci un numero negativo senza parentesi, e il meno resta fuori dalla potenza",
      id: MENO_NEL_QUADRATO,
      note: "Il numero negativo va tra parentesi. Con x = −4, x² significa (−4)² = 16, non −16.",
      question: "Se x = −4, quanto vale x²?",
      remedyTopicId: "mat.z.potenze",
    },
  ],
  needs: ["mat.z.espressioni"],
  problems: ramp(substitutions, (entry) => ({
    prompt: [
      text("Calcola il valore dell’espressione per i valori indicati."),
      formula(entry.tex),
      formula(
        entry.names
          .map(
            (name, index) => `${name} = ${signedTex(entry.values[index] ?? 0)}`
          )
          .join(" \\qquad ")
      ),
    ],
    steps: [
      ask(
        "Valore",
        entry.of(entry.values[0] ?? 0, entry.values[1] ?? 0),
        entry.slip === undefined ? {} : { trap: entry.slip }
      ),
    ],
  })),
  title: "Espressioni letterali e valore numerico",
  unit: UNIT,
});

const monomi = skill({
  example: {
    prompt: [
      text("Trova coefficiente, parte letterale e grado del monomio."),
      formula("-3x^{2}y"),
    ],
    steps: [
      [text("Il coefficiente è il numero davanti, con il suo segno: −3.")],
      [text("La parte letterale è tutto il resto."), formula("x^{2}y")],
      [
        text("Per il grado somma gli esponenti. La y ha esponente 1."),
        formula("2 + 1 = 3"),
      ],
    ],
  },
  id: MONOMI,
  lesson: [
    text(
      "Un monomio è un prodotto tra un numero e una o più lettere. Le lettere possono avere un esponente, che è un numero naturale."
    ),
    text(
      "Il numero davanti è il coefficiente. Le lettere con i loro esponenti formano la parte letterale."
    ),
    formula(
      "5a^{2}b: \\quad \\text{coefficiente } 5 \\qquad \\text{parte letterale } a^{2}b"
    ),
    text(
      "Se non vedi nessun numero, il coefficiente è 1. Se vedi solo il segno meno, il coefficiente è −1."
    ),
    formula("x^{3} = 1 \\cdot x^{3} \\qquad -ab = -1 \\cdot ab"),
    text(
      "Il grado di un monomio è la somma degli esponenti delle sue lettere. Una lettera senza esponente ha esponente 1."
    ),
    formula("5a^{2}b = 5a^{2}b^{1} \\qquad \\text{grado } 2 + 1 = 3"),
    text(
      "Il grado rispetto a una lettera è l’esponente di quella lettera: 5a²b ha grado 2 rispetto ad a. Anche un numero da solo è un monomio: non ha lettere e ha grado 0."
    ),
    text(
      "L’errore tipico è dimenticare le lettere senza esponente. Il grado di 4xy² è 1 + 2 = 3, non 2."
    ),
  ],
  misconceptions: [
    {
      answer: 4,
      description:
        "Nel grado non conti le lettere scritte senza esponente, che valgono 1",
      id: ESPONENTE_UNO,
      note: "Una lettera senza esponente ha esponente 1. In 2ab³ gli esponenti sono 1 e 3: il grado è 4.",
      question: "Qual è il grado del monomio 2ab³?",
    },
  ],
  needs: [LETTERE],
  problems: ramp(
    [
      { letters: A, term: m(5, 2) },
      { letters: X, term: m(3, 1) },
      { letters: AB, term: m(7, 1, 1) },
      { letters: X, term: m(-4, 3) },
      { letters: AB, term: m(1, 2, 1) },
      { letters: X, term: m(-1, 1) },
      { letters: AB, term: m(2, 3, 2), versus: 1 },
      { letters: XY, term: m(-1, 1, 4), versus: 0 },
      { letters: X, term: m(9) },
      { letters: ABX, term: m(-6, 2, 1, 1), versus: 2 },
      { letters: XY, term: m(12, 5, 1), versus: 1 },
      { letters: ABX, term: m(-1, 4, 3, 2), versus: 0 },
    ],
    ({ letters, term, versus }) => ({
      prompt: [text("Considera il monomio."), formula(monoTex(term, letters))],
      steps: [
        ask("Coefficiente", term.k),
        ask("Grado", degreeOf(term), {
          trap: {
            misconceptionId: ESPONENTE_UNO,
            value: sumOf(term.powers.filter((exponent) => exponent > 1)),
          },
        }),
        ...(versus === undefined
          ? []
          : [
              ask(
                `Grado rispetto alla lettera ${letters[versus] ?? ""}`,
                term.powers[versus] ?? 0
              ),
            ]),
      ],
    })
  ),
  title: "I monomi: coefficiente, parte letterale, grado",
  unit: UNIT,
});

/** Like monomials to add: their coefficients and the literal part they share. */
interface LikeSum {
  readonly coefficients: readonly number[];
  readonly powers: readonly number[];
  readonly letters: Letters;
}

const likeSums: readonly LikeSum[] = [
  { coefficients: [3, 2], letters: A, powers: [1] },
  { coefficients: [7, -4], letters: X, powers: [1] },
  { coefficients: [3, 2], letters: A, powers: [2] },
  { coefficients: [5, 1], letters: AB, powers: [1, 1] },
  { coefficients: [2, -9], letters: X, powers: [3] },
  { coefficients: [-4, -3], letters: AB, powers: [2, 1] },
  { coefficients: [1, 1], letters: X, powers: [2] },
  { coefficients: [6, -1, 2], letters: XY, powers: [1, 2] },
  { coefficients: [-1, 5, -6], letters: A, powers: [3] },
  { coefficients: [8, -10, 1], letters: AB, powers: [2, 3] },
  { coefficients: [1 / 2, 1 / 3], letters: X, powers: [2] },
  { coefficients: [3 / 4, -1, 1 / 2], letters: AB, powers: [1, 1] },
  { coefficients: [2, -2 / 3, -5 / 6], letters: X, powers: [4] },
];

const monomiSimili = skill({
  after: ["mat.q.somma"],
  contains: [["mat.z.somma-algebrica", 0.3]],
  example: {
    prompt: [formula("4xy^{2} - 7xy^{2} + xy^{2}")],
    steps: [
      [
        text(
          "I tre monomi hanno la stessa parte letterale: sono simili e si possono sommare."
        ),
      ],
      [
        text("Somma i coefficienti. L’ultimo monomio ha coefficiente 1."),
        formula("4 - 7 + 1 = -2"),
      ],
      [text("Ricopia la parte letterale."), formula("-2xy^{2}")],
    ],
  },
  id: MONOMI_SIMILI,
  lesson: [
    text(
      "Due monomi sono simili se hanno la stessa parte letterale: stesse lettere con gli stessi esponenti. Il coefficiente può essere diverso."
    ),
    formula(
      "3a^{2}b \\text{ e } -5a^{2}b \\text{ sono simili} \\qquad 3a^{2}b \\text{ e } 3ab^{2} \\text{ no}"
    ),
    text(
      "Per sommare monomi simili sommi i coefficienti. La parte letterale resta uguale. Pensa a 3a come «tre volte a»: tre volte a più due volte a fa cinque volte a."
    ),
    formula("3a + 2a = (3 + 2)a = 5a"),
    text(
      "Con la sottrazione è lo stesso: lavori sui coefficienti, come con i numeri relativi."
    ),
    formula("2x^{3} - 9x^{3} = (2 - 9)x^{3} = -7x^{3}"),
    text(
      "Gli esponenti non cambiano mai in una somma. L’errore tipico è sommare anche quelli."
    ),
    formula("a^{2} + a^{2} = 2a^{2} \\qquad \\text{non } 2a^{4}"),
    text(
      "Monomi non simili non si possono unire in un solo monomio: 3a + 2b resta così."
    ),
  ],
  misconceptions: [
    {
      answer: 2,
      description:
        "Nella somma di monomi simili sommi anche gli esponenti, come se fosse un prodotto",
      id: SIMILI_ESPONENTI,
      note: "In una somma la parte letterale non cambia. 3x² + 4x² = 7x²: l’esponente resta 2.",
      question: "3x² + 4x² = 7x elevato a quale esponente?",
    },
  ],
  needs: [MONOMI, "mat.z.somma-algebrica"],
  problems: ramp(likeSums, ({ coefficients, letters, powers }) => {
    const result = m(tidy(sumOf(coefficients)), ...powers);

    return {
      prompt: [
        text(
          "Somma i monomi simili. Il risultato ha la forma indicata: trova i numeri."
        ),
        formula(
          `${polyTex(
            coefficients.map((k) => m(k, ...powers)),
            letters
          )} = ${patternTex(letters)}`
        ),
      ],
      steps: monomialSteps(result, letters, [
        {
          misconceptionId: SIMILI_ESPONENTI,
          mono: m(
            result.k,
            ...powers.map((exponent) => exponent * coefficients.length)
          ),
        },
      ]),
    };
  }),
  title: "Somma di monomi simili",
  unit: UNIT,
});

const productOfMonos = (factors: readonly Mono[]): Mono => {
  let result = ONE;

  for (const factor of factors) {
    result = timesMono(result, factor);
  }

  return result;
};

/** Operands joined by a sign of operation; a negative one after the first takes brackets. */
const chainTex = (
  operands: readonly Mono[],
  letters: Letters,
  sign: string
): string =>
  operands
    .map((operand, index) => {
      const written = monoTex(operand, letters);

      return index > 0 && operand.k < 0 ? wrapped(written) : written;
    })
    .join(` ${sign} `);

/** Monomials to multiply, with the letters they are written in. */
interface MonoProduct {
  readonly factors: readonly Mono[];
  readonly letters: Letters;
}

const monoProducts: readonly MonoProduct[] = [
  { factors: [m(2, 1), m(3, 1)], letters: A },
  { factors: [m(4, 2), m(2, 3)], letters: X },
  { factors: [m(3, 1), m(5, 0, 1)], letters: AB },
  { factors: [m(-2, 1), m(6, 4)], letters: X },
  { factors: [m(1, 2, 1), m(1, 1, 3)], letters: AB },
  { factors: [m(-3, 2, 1), m(-4, 1, 2)], letters: AB },
  { factors: [m(5, 2, 1), m(-2, 1, 3)], letters: XY },
  { factors: [m(-1, 3), m(7, 1, 2)], letters: AB },
  { factors: [m(2, 1, 1), m(3, 2, 1), m(-1, 0, 2)], letters: AB },
  { factors: [m(1 / 2, 2, 1), m(6, 1, 2)], letters: XY },
  { factors: [m(-4, 3, 2), m(-3 / 4, 1, 4)], letters: AB },
  {
    factors: [m(2 / 3, 2, 1), m(-3 / 5, 1, 2), m(10, 0, 1)],
    letters: XY,
  },
];

const monomiProdotto = skill({
  contains: [["mat.p.prodotto-stessa-base", 0.5]],
  example: {
    prompt: [formula("-2a^{2}b \\cdot 5ab^{3}")],
    steps: [
      [text("Moltiplica i coefficienti."), formula("-2 \\cdot 5 = -10")],
      [
        text("Lettera a: somma gli esponenti 2 e 1. Lettera b: somma 1 e 3."),
        formula("a^{2+1} = a^{3} \\qquad b^{1+3} = b^{4}"),
      ],
      [text("Metti insieme."), formula("-10a^{3}b^{4}")],
    ],
  },
  id: MONOMI_PRODOTTO,
  lesson: [
    text(
      "Per moltiplicare due monomi usi due cose che sai già. In un prodotto puoi cambiare l’ordine dei fattori. Potenze con la stessa base si moltiplicano sommando gli esponenti."
    ),
    formula("a^{2} \\cdot a^{3} = a^{2+3} = a^{5}"),
    text(
      "Regola. Moltiplica i coefficienti tra loro. Poi, lettera per lettera, somma gli esponenti."
    ),
    formula("3a^{2} \\cdot 2a^{3} = (3 \\cdot 2)\\,a^{2+3} = 6a^{5}"),
    text(
      "Una lettera senza esponente ha esponente 1. Una lettera che compare in un solo monomio si ricopia."
    ),
    formula("2ab \\cdot 5a = 10a^{2}b"),
    text("Il segno si decide sui coefficienti, con la regola dei segni."),
    formula("-3x \\cdot 4x^{2} = -12x^{3}"),
    text(
      "Due monomi si possono sempre moltiplicare, anche se non sono simili. Errori tipici: sommare i coefficienti invece di moltiplicarli, oppure moltiplicare gli esponenti invece di sommarli."
    ),
  ],
  misconceptions: [
    {
      answer: 12,
      description:
        "Nel prodotto di monomi sommi i coefficienti invece di moltiplicarli",
      id: PRODOTTO_COEFFICIENTI,
      note: "Nel prodotto i coefficienti si moltiplicano. 3a · 4a = 12a², non 7a².",
      question: "Qual è il coefficiente del prodotto 3a · 4a?",
    },
    {
      answer: 5,
      description:
        "Nel prodotto di monomi moltiplichi gli esponenti invece di sommarli",
      id: PRODOTTO_ESPONENTI,
      note: "Nel prodotto di potenze con la stessa base gli esponenti si sommano: 2 + 3 = 5. Non si moltiplicano.",
      question: "x² · x³ = x elevato a quale esponente?",
      remedyTopicId: "mat.p.prodotto-stessa-base",
    },
  ],
  needs: [MONOMI, "mat.p.prodotto-stessa-base", "mat.z.prodotto"],
  problems: ramp(withTyped(monoProducts), ({ entry, typed }) => {
    const result = productOfMonos(entry.factors);

    const exponentsMultiplied = entry.letters.map((_letter, index) => {
      const present = entry.factors.flatMap((factor) => {
        const exponent = factor.powers[index] ?? 0;

        return exponent > 0 ? [exponent] : [];
      });

      return present.length < 2
        ? (result.powers[index] ?? 0)
        : productOf(present);
    });

    return monomialProblem({
      letters: entry.letters,
      result,
      task: "Calcola il prodotto.",
      tex: chainTex(entry.factors, entry.letters, "\\cdot"),
      typed,
      wrongs: [
        {
          misconceptionId: PRODOTTO_COEFFICIENTI,
          mono: {
            k: sumOf(entry.factors.map((factor) => factor.k)),
            powers: result.powers,
          },
        },
        {
          misconceptionId: PRODOTTO_ESPONENTI,
          mono: { k: result.k, powers: exponentsMultiplied },
        },
      ],
    });
  }),
  title: "Prodotto di monomi",
  unit: UNIT,
});

const monoPowers = [
  [m(1, 2), 3, A],
  [m(2, 1), 2, A],
  [m(3, 2), 2, X],
  [m(1, 1, 2), 3, AB],
  [m(-2, 1), 2, X],
  [m(-1, 3), 3, A],
  [m(2, 2, 1), 3, AB],
  [m(-3, 1, 2), 2, XY],
  [m(-2, 3, 1), 3, AB],
  [m(1 / 2, 2), 3, X],
  [m(-1, 2, 3), 4, XY],
  [m(-2 / 3, 1, 2), 3, AB],
] as const;

const monomiPotenza = skill({
  contains: [
    ["mat.p.potenza-di-potenza", 0.5],
    ["mat.p.stesso-esponente", 0.5],
  ],
  example: {
    prompt: [formula("\\left(-3a^{2}b\\right)^{3}")],
    steps: [
      [
        text("Eleva il coefficiente. Esponente dispari: il segno resta meno."),
        formula("(-3)^{3} = -27"),
      ],
      [
        text(
          "Moltiplica per 3 gli esponenti delle lettere. La b ha esponente 1."
        ),
        formula("a^{2 \\cdot 3} = a^{6} \\qquad b^{1 \\cdot 3} = b^{3}"),
      ],
      [text("Metti insieme."), formula("-27a^{6}b^{3}")],
    ],
  },
  id: MONOMI_POTENZA,
  lesson: [
    text(
      "La potenza di un monomio si calcola con due proprietà che conosci: la potenza di un prodotto e la potenza di potenza."
    ),
    formula(
      "(a \\cdot b)^{n} = a^{n} \\cdot b^{n} \\qquad (a^{m})^{n} = a^{m \\cdot n}"
    ),
    text(
      "Regola. Eleva il coefficiente all’esponente. Poi moltiplica per l’esponente gli esponenti di tutte le lettere."
    ),
    formula("(3a^{2})^{2} = 3^{2} \\cdot a^{2 \\cdot 2} = 9a^{4}"),
    text(
      "Ogni fattore dentro la parentesi prende l’esponente, anche le lettere scritte senza esponente."
    ),
    formula("(2ab^{3})^{2} = 4a^{2}b^{6}"),
    text(
      "Coefficiente negativo: con esponente pari il risultato è positivo, con esponente dispari è negativo."
    ),
    formula("(-2x)^{2} = 4x^{2} \\qquad (-2x)^{3} = -8x^{3}"),
    text(
      "Errori tipici: lasciare il coefficiente com’è, oppure sommare gli esponenti invece di moltiplicarli."
    ),
  ],
  misconceptions: [
    {
      answer: 9,
      description: "Elevi solo le lettere e lasci il coefficiente com’è",
      id: POTENZA_COEFFICIENTE,
      note: "L’esponente vale per ogni fattore nella parentesi, anche per il numero. (3a)² = 3² · a² = 9a².",
      question: "Qual è il coefficiente di (3a)²?",
    },
    {
      answer: 6,
      description:
        "Nella potenza di un monomio sommi gli esponenti invece di moltiplicarli",
      id: POTENZA_ESPONENTI,
      note: "Nella potenza di potenza gli esponenti si moltiplicano: 2 · 3 = 6. Non si sommano.",
      question: "(a²)³ = a elevato a quale esponente?",
      remedyTopicId: "mat.p.potenza-di-potenza",
    },
  ],
  needs: [
    MONOMI_PRODOTTO,
    "mat.p.potenza-di-potenza",
    "mat.p.stesso-esponente",
  ],
  problems: ramp(withTyped(monoPowers), ({ entry, typed }) => {
    const [base, exponent, letters] = entry;

    const result: Mono = {
      k: tidy(base.k ** exponent),
      powers: base.powers.map((value) => value * exponent),
    };

    return monomialProblem({
      letters,
      result,
      task: "Calcola la potenza.",
      tex: `${wrapped(monoTex(base, letters))}^{${exponent}}`,
      typed,
      wrongs: [
        {
          misconceptionId: POTENZA_COEFFICIENTE,
          mono: { k: base.k, powers: result.powers },
        },
        {
          misconceptionId: POTENZA_ESPONENTI,
          mono: {
            k: result.k,
            powers: base.powers.map((value) =>
              value === 0 ? 0 : value + exponent
            ),
          },
        },
      ],
    });
  }),
  title: "Potenza di un monomio",
  unit: UNIT,
});

const quotient = (dividend: Mono, divisors: readonly Mono[]): Mono => {
  let result: Mono = { k: dividend.k, powers: pad(dividend.powers) };

  for (const divisor of divisors) {
    result = {
      k: tidy(result.k / divisor.k),
      powers: result.powers.map(
        (exponent, index) => exponent - (divisor.powers[index] ?? 0)
      ),
    };
  }

  return result;
};

/** A dividend and the monomials it is divided by, one after the other. */
interface MonoDivision {
  readonly dividend: Mono;
  readonly divisors: readonly Mono[];
  readonly letters: Letters;
}

const monoDivisions: readonly MonoDivision[] = [
  { dividend: m(6, 3), divisors: [m(2, 1)], letters: A },
  { dividend: m(10, 5), divisors: [m(5, 2)], letters: X },
  { dividend: m(8, 6), divisors: [m(4, 2)], letters: A },
  { dividend: m(-12, 4), divisors: [m(3, 1)], letters: X },
  { dividend: m(1, 5, 3), divisors: [m(1, 2, 1)], letters: AB },
  { dividend: m(15, 4, 2), divisors: [m(-5, 2, 2)], letters: AB },
  { dividend: m(-18, 6, 4), divisors: [m(-6, 2, 1)], letters: XY },
  { dividend: m(7, 3, 1), divisors: [m(7, 3)], letters: AB },
  { dividend: m(4, 5, 2), divisors: [m(8, 2, 1)], letters: XY },
  { dividend: m(-9, 8, 6), divisors: [m(6, 4, 3)], letters: AB },
  { dividend: m(2 / 3, 6, 3), divisors: [m(-4 / 9, 2, 3)], letters: XY },
  {
    dividend: m(20, 6, 4),
    divisors: [m(-4, 2, 1), m(-5, 1, 3)],
    letters: AB,
  },
];

const monomiDivisione = skill({
  after: ["mat.p.esponente-zero"],
  contains: [["mat.p.quoziente-stessa-base", 0.5]],
  example: {
    prompt: [formula("(-12x^{5}y^{3}) \\div (4x^{2}y^{3})")],
    steps: [
      [text("Dividi i coefficienti."), formula("-12 \\div 4 = -3")],
      [text("Lettera x: sottrai gli esponenti."), formula("x^{5-2} = x^{3}")],
      [
        text("Lettera y: 3 − 3 = 0. La y sparisce, perché vale 1."),
        formula("y^{3-3} = y^{0} = 1"),
      ],
      [text("Metti insieme."), formula("-3x^{3}")],
    ],
  },
  id: MONOMI_DIVISIONE,
  lesson: [
    text(
      "La divisione tra monomi usa il quoziente di potenze con la stessa base: gli esponenti si sottraggono. Il divisore non può essere zero."
    ),
    text(
      "Regola. Dividi i coefficienti tra loro. Poi, lettera per lettera, sottrai gli esponenti: quello del dividendo meno quello del divisore."
    ),
    formula("(6a^{3}) \\div (2a) = (6 \\div 2)\\,a^{3-1} = 3a^{2}"),
    text(
      "Se una lettera ha lo stesso esponente nei due monomi, sparisce. L’esponente diventa 0 e una potenza con esponente 0 vale 1."
    ),
    formula("(8a^{2}b) \\div (4b) = 2a^{2}b^{0} = 2a^{2}"),
    text(
      "Il risultato è un monomio solo se ogni lettera del divisore sta nel dividendo con esponente uguale o più grande. Qui trovi solo divisioni di questo tipo."
    ),
    text(
      "Se i coefficienti non si dividono esattamente, il coefficiente del risultato è una frazione. Esempio: in 3x² ÷ 6x il coefficiente è 3 ÷ 6 = 1/2."
    ),
    text("L’errore tipico è dividere gli esponenti invece di sottrarli."),
    formula("a^{6} \\div a^{2} = a^{4} \\qquad \\text{non } a^{3}"),
  ],
  misconceptions: [
    {
      answer: 4,
      description:
        "Nella divisione di monomi dividi gli esponenti invece di sottrarli",
      id: DIVISIONE_ESPONENTI,
      note: "Nel quoziente di potenze con la stessa base gli esponenti si sottraggono: 6 − 2 = 4. Non si dividono.",
      question:
        "Dividi x alla sesta per x al quadrato. Qual è l’esponente di x nel risultato?",
      remedyTopicId: "mat.p.quoziente-stessa-base",
    },
  ],
  needs: [MONOMI_PRODOTTO, "mat.p.quoziente-stessa-base"],
  problems: ramp(withTyped(monoDivisions), ({ entry, typed }) => {
    const result = quotient(entry.dividend, entry.divisors);
    const [divisor] = entry.divisors;

    const exponentsDivided = result.powers.map((right, index) => {
      const top = entry.dividend.powers[index] ?? 0;
      const bottom = divisor?.powers[index] ?? 0;

      return bottom > 0 && top % bottom === 0 ? top / bottom : right;
    });

    return monomialProblem({
      letters: entry.letters,
      result,
      task: "Calcola la divisione.",
      tex: [entry.dividend, ...entry.divisors]
        .map((operand) => wrapped(monoTex(operand, entry.letters)))
        .join(" \\div "),
      typed,
      wrongs: [
        {
          misconceptionId: DIVISIONE_ESPONENTI,
          mono: { k: result.k, powers: exponentsDivided },
        },
      ],
    });
  }),
  title: "Divisione di monomi",
  unit: UNIT,
});

/** A polynomial as given, not yet reduced, and the terms whose coefficient is asked. */
interface Reduction {
  readonly terms: Poly;
  readonly letters: Letters;
  readonly wanted: Poly;
}

const reductions: readonly Reduction[] = [
  { letters: X, terms: row(3, 5, -2), wanted: [] },
  { letters: A, terms: row(1, 4), wanted: [] },
  { letters: X, terms: [m(1, 3), m(-1, 1)], wanted: [] },
  { letters: X, terms: [m(2, 1), m(3, 1), m(1)], wanted: [m(1, 1)] },
  {
    letters: A,
    terms: [m(4, 2), m(-1, 1), m(3, 2), m(6)],
    wanted: [m(1, 2)],
  },
  {
    letters: X,
    terms: [m(1, 2), m(5, 1), m(-1, 2), m(2)],
    wanted: [m(1, 1)],
  },
  {
    letters: AB,
    terms: [m(3, 1, 1), m(2, 1), m(-1, 1, 1), m(5, 1)],
    wanted: [m(1, 1, 1), m(1, 1)],
  },
  { letters: XY, terms: [m(1, 2, 3), m(1, 4), m(-2)], wanted: [] },
  {
    letters: X,
    terms: [m(2, 3), m(-4, 1), m(1, 2), m(-2, 3), m(7, 1), m(-1)],
    wanted: [m(1, 1)],
  },
  {
    letters: AB,
    terms: [m(1, 2, 1), m(-3, 1, 2), m(2, 2, 1), m(3, 1, 2), m(-5)],
    wanted: [m(1, 2, 1)],
  },
  {
    letters: XY,
    terms: [m(5, 4, 1), m(-1, 2, 2), m(2, 1, 1), m(-5, 4, 1), m(3, 2, 2)],
    wanted: [m(1, 2, 2)],
  },
  {
    letters: AB,
    terms: [
      m(1 / 2, 2),
      m(-2 / 3, 1, 1),
      m(3 / 2, 2),
      m(1 / 6, 1, 1),
      m(-1, 0, 2),
    ],
    wanted: [m(1, 1, 1)],
  },
];

const polinomi = skill({
  contains: [
    [MONOMI_SIMILI, 0.8],
    [MONOMI, 0.5],
  ],
  example: {
    prompt: [
      text("Riduci il polinomio. Quanti termini restano? Qual è il grado?"),
      formula("5a^{2} + 3ab - 2a^{2} - 3ab + b"),
    ],
    steps: [
      [
        text("Cerca i termini simili e sommali."),
        formula("5a^{2} - 2a^{2} = 3a^{2} \\qquad 3ab - 3ab = 0"),
      ],
      [text("Il polinomio ridotto ha due termini."), formula("3a^{2} + b")],
      [
        text(
          "I gradi dei termini sono 2 e 1. Il grado del polinomio è il più alto: 2."
        ),
      ],
    ],
  },
  id: POLINOMI,
  lesson: [
    text(
      "Un polinomio è una somma di monomi. I monomi che lo formano si chiamano termini."
    ),
    formula("3x^{2} - 5x + 2"),
    text(
      "Qui i termini sono tre: 3x², −5x e 2. Il segno fa parte del termine. Il termine senza lettere si chiama termine noto."
    ),
    text(
      "Un polinomio con due termini è un binomio, con tre è un trinomio. Anche un monomio da solo conta come polinomio."
    ),
    text(
      "Ridurre un polinomio vuol dire sommare tra loro i termini simili. Si fa sempre, prima di ogni altra cosa."
    ),
    formula("4a^{2} - a + 3a^{2} + 6 = 7a^{2} - a + 6"),
    text(
      "Il grado di un polinomio ridotto è il grado più alto tra quelli dei suoi termini. Non è la somma dei gradi, e non è l’esponente più grande che vedi."
    ),
    formula(
      "x^{2}y^{3} + x^{4} - 2: \\quad \\text{gradi dei termini } 5,\\ 4,\\ 0 \\qquad \\text{grado } 5"
    ),
    text(
      "Il grado si legge dopo aver ridotto. Se i termini di grado più alto si annullano, il grado scende."
    ),
  ],
  misconceptions: [
    {
      answer: 1,
      description:
        "Leggi il grado prima di ridurre, anche quando i termini di grado più alto si annullano",
      id: GRADO_NON_RIDOTTO,
      note: "Prima si riduce. In x² + 3x − x² i due termini con x² si annullano: resta 3x, di grado 1.",
      question:
        "Qual è il grado del polinomio x² + 3x − x², dopo averlo ridotto?",
    },
    {
      answer: 3,
      description:
        "Prendi come grado l’esponente più grande, invece del grado più alto tra i termini",
      id: GRADO_ESPONENTE,
      note: "Il grado di un termine è la somma dei suoi esponenti. In a²b + a il termine a²b ha grado 2 + 1 = 3.",
      question: "Qual è il grado del polinomio a²b + a?",
      remedyTopicId: MONOMI,
    },
  ],
  needs: [MONOMI_SIMILI],
  problems: ramp(reductions, ({ letters, terms, wanted }) => {
    const reduced = collect(terms);
    const degree = Math.max(...reduced.map(degreeOf));

    return {
      prompt: [
        text("Riduci i termini simili, se ce ne sono. Poi rispondi."),
        formula(polyTex(terms, letters)),
      ],
      steps: [
        ask("Quanti termini ha il polinomio ridotto?", reduced.length),
        ask(
          "Grado del polinomio ridotto",
          degree,
          trapAmong(degree, [
            {
              misconceptionId: GRADO_NON_RIDOTTO,
              value: Math.max(...terms.map(degreeOf)),
            },
            {
              misconceptionId: GRADO_ESPONENTE,
              value: Math.max(...reduced.flatMap((term) => term.powers)),
            },
          ])
        ),
        ...coefficientSteps(wanted, reduced, letters),
      ],
    };
  }),
  title: "I polinomi: grado e termini simili",
  unit: UNIT,
});

/** An expression made of pieces, with the letters it is written in. */
interface Expression {
  readonly pieces: readonly Piece[];
  readonly letters: Letters;
}

const bracketSums: readonly Expression[] = [
  { letters: X, pieces: [piece(ONE, row(3, 2)), piece(ONE, row(1, 5))] },
  { letters: A, pieces: [piece(ONE, row(5, 4)), piece(ONE, row(2, -1))] },
  { letters: X, pieces: [piece(ONE, row(6, 5)), piece(MINUS, row(2, 1))] },
  { letters: X, pieces: [piece(ONE, row(3, 2)), piece(MINUS, row(1, -5))] },
  {
    letters: X,
    pieces: [piece(ONE, row(1, 3, 0)), piece(ONE, row(2, -5, 1))],
  },
  {
    letters: A,
    pieces: [piece(ONE, row(4, -1, 3)), piece(MINUS, row(1, 2, -6))],
  },
  {
    letters: AB,
    pieces: [
      piece(ONE, [m(2, 1), m(3, 0, 1)]),
      piece(MINUS, [m(5, 1), m(-1, 0, 1)]),
    ],
  },
  {
    letters: X,
    pieces: [
      piece(ONE, row(1, 0, -4)),
      piece(MINUS, row(3, -2, 1)),
      piece(ONE, row(1, -5)),
    ],
  },
  {
    letters: AB,
    pieces: [
      piece(ONE, [m(3, 2), m(-2, 1, 1), m(1, 0, 2)]),
      piece(MINUS, [m(1, 2), m(-5, 1, 1), m(-1, 0, 2)]),
    ],
  },
  {
    letters: X,
    pieces: [
      piece(MINUS, row(1, 0, -2, 0)),
      piece(ONE, row(4, 1, -1, 0)),
      piece(MINUS, row(1, 0, -6)),
    ],
  },
  {
    letters: XY,
    pieces: [
      piece(ONE, [m(2, 2, 1), m(-1, 1, 1), m(3)]),
      piece(MINUS, [m(5, 2, 1), m(2, 1, 1), m(-1)]),
      piece(MINUS, [m(-1, 2, 1), m(4)]),
    ],
  },
  {
    letters: X,
    pieces: [
      piece(ONE, row(1 / 2, -1, 1 / 3)),
      piece(MINUS, row(3 / 2, -1 / 2, -2 / 3)),
    ],
  },
];

/** Every kind of term that appears in the brackets, even one that cancels in the result. */
const kindsOfTerm = (pieces: readonly Piece[]): Poly =>
  collect(
    pieces.flatMap((entry) =>
      entry.factors.flatMap((factor) =>
        factor.poly.map((term) => ({ k: 1, powers: term.powers }))
      )
    )
  );

const polinomiSomma = skill({
  after: ["mat.z.somma-algebrica"],
  contains: [
    [POLINOMI, 0.5],
    [MONOMI_SIMILI, 0.8],
  ],
  example: {
    prompt: [formula("(2x^{2} - 3x + 1) - (x^{2} - 5x + 4)")],
    steps: [
      [
        text(
          "La prima parentesi si toglie e basta. La seconda ha il meno davanti: cambia tutti e tre i segni."
        ),
        formula("2x^{2} - 3x + 1 - x^{2} + 5x - 4"),
      ],
      [
        text("Somma i termini simili."),
        formula(
          "2x^{2} - x^{2} = x^{2} \\qquad -3x + 5x = 2x \\qquad 1 - 4 = -3"
        ),
      ],
      [text("Scrivi il risultato."), formula("x^{2} + 2x - 3")],
    ],
  },
  id: POLINOMI_SOMMA,
  lesson: [
    text(
      "Per sommare due polinomi scrivi tutti i termini uno dopo l’altro e riduci i termini simili."
    ),
    text(
      "Parentesi preceduta dal segno più: togli la parentesi e ricopia i termini con i loro segni."
    ),
    formula("(3x + 2) + (x - 5) = 3x + 2 + x - 5 = 4x - 3"),
    text(
      "Parentesi preceduta dal segno meno: togli la parentesi e cambia il segno a tutti i termini dentro. Sottrarre un polinomio vuol dire sommare il suo opposto."
    ),
    formula("(3x + 2) - (x - 5) = 3x + 2 - x + 5 = 2x + 7"),
    text(
      "L’errore tipico è cambiare il segno solo al primo termine della parentesi. Il meno davanti vale per ogni termine."
    ),
    text(
      "Dopo aver tolto le parentesi, raggruppa i termini simili e somma i coefficienti. Se un termine si annulla, il suo coefficiente è 0."
    ),
  ],
  misconceptions: [
    {
      answer: 14,
      description:
        "Davanti a una parentesi con il meno cambi il segno solo al primo termine",
      id: MENO_SOLO_PRIMO,
      note: "Il meno davanti alla parentesi cambia tutti i segni. 10 − (x − 4) = 10 − x + 4 = 14 − x.",
      question:
        "Togli la parentesi in 10 − (x − 4) e riduci. Qual è il termine noto?",
    },
  ],
  needs: [POLINOMI],
  problems: ramp(bracketSums, ({ letters, pieces }) => ({
    prompt: [
      text(
        "Togli le parentesi e riduci i termini simili. Scrivi i coefficienti del risultato."
      ),
      formula(piecesTex(pieces, letters)),
    ],
    steps: coefficientSteps(kindsOfTerm(pieces), expand(pieces), letters, [
      {
        misconceptionId: MENO_SOLO_PRIMO,
        poly: collect(pieces.flatMap(minusOnFirst)),
      },
    ]),
  })),
  title: "Somma e sottrazione di polinomi",
  unit: UNIT,
});

const distributions: readonly Expression[] = [
  { letters: X, pieces: [piece(m(2), row(1, 3))] },
  { letters: A, pieces: [piece(m(5), row(2, -1))] },
  { letters: X, pieces: [piece(m(-3), row(1, -4))] },
  { letters: X, pieces: [piece(m(1, 1), row(1, 5))] },
  { letters: A, pieces: [piece(m(3, 1), row(2, -5))] },
  { letters: X, pieces: [piece(m(-2, 1), row(1, -3, 4))] },
  {
    letters: X,
    pieces: [piece(m(3), row(2, -1)), piece(m(-2), row(1, -4))],
  },
  { letters: AB, pieces: [piece(m(4, 1, 1), [m(1, 1), m(-2, 0, 1)])] },
  { letters: X, pieces: [piece(m(-1, 2), row(3, -1, 2))] },
  {
    letters: AB,
    pieces: [piece(m(2, 2, 1), [m(3, 1), m(-1, 1, 1), m(4, 0, 2)])],
  },
  {
    letters: XY,
    pieces: [piece(m(-3, 1, 1), [m(2, 2), m(-5, 1, 1), m(-1, 0, 2)])],
  },
  {
    letters: AB,
    pieces: [piece(m(1 / 2, 1), [m(4, 2), m(-6, 1, 1), m(2, 0, 1)])],
  },
  {
    letters: AB,
    pieces: [
      piece(m(2, 1), [m(1, 1), m(-3, 0, 1)]),
      piece(m(-3, 0, 1), [m(2, 1), m(-1, 0, 1)]),
    ],
  },
  {
    letters: XY,
    pieces: [piece(m(-2 / 3, 2, 1), [m(9, 1), m(-6, 0, 1), m(3 / 2, 1, 1)])],
  },
];

/** A positive number times a bracket, when only the first term gets multiplied. */
const onlyFirstTerm = (entry: Piece): Poly => {
  const [first, ...rest] = entry.factors[0]?.poly ?? [];

  return first === undefined || entry.front.k < 0 || degreeOf(entry.front) > 0
    ? expandPiece(entry)
    : [timesMono(entry.front, first), ...rest];
};

const monomioPerPolinomio = skill({
  contains: [[MONOMI_PRODOTTO, 0.8]],
  example: {
    prompt: [formula("-5a(a^{2} - 2a + 3)")],
    steps: [
      [
        text("Moltiplica −5a per ognuno dei tre termini."),
        formula(
          "-5a \\cdot a^{2} \\qquad -5a \\cdot (-2a) \\qquad -5a \\cdot 3"
        ),
      ],
      [
        text("Calcola i tre prodotti di monomi. Meno per meno fa più."),
        formula("-5a^{3} \\qquad +10a^{2} \\qquad -15a"),
      ],
      [text("Scrivi il polinomio."), formula("-5a^{3} + 10a^{2} - 15a")],
    ],
  },
  id: MONOMIO_PER_POLINOMIO,
  lesson: [
    text(
      "Per moltiplicare un monomio per un polinomio usi la proprietà distributiva: il monomio moltiplica ogni termine del polinomio."
    ),
    formula("a(b + c) = ab + ac"),
    text(
      "Con i numeri puoi controllare: 2 · (3 + 4) = 2 · 7 = 14, e anche 2 · 3 + 2 · 4 = 14."
    ),
    formula("2(x + 3) = 2 \\cdot x + 2 \\cdot 3 = 2x + 6"),
    text(
      "Ogni prodotto è un prodotto di monomi: moltiplica i coefficienti e somma gli esponenti."
    ),
    formula("3a(2a - 5) = 3a \\cdot 2a - 3a \\cdot 5 = 6a^{2} - 15a"),
    text("Se il monomio è negativo, cambia il segno di tutti i termini."),
    formula("-3(x - 4) = -3x + 12"),
    text(
      "Errori tipici: moltiplicare solo il primo termine della parentesi, oppure sbagliare il segno dei termini dopo il primo."
    ),
  ],
  misconceptions: [
    {
      answer: 20,
      description:
        "Moltiplichi solo il primo termine della parentesi e ricopi gli altri",
      id: DISTRIBUTIVA_PRIMO,
      note: "Il fattore davanti moltiplica ogni termine. 4(x + 5) = 4x + 20, non 4x + 5.",
      question: "Sviluppa 4(x + 5). Qual è il termine noto?",
    },
    {
      answer: 6,
      description:
        "Con un fattore negativo cambi il segno solo al primo termine della parentesi",
      id: DISTRIBUTIVA_SEGNO,
      note: "Il fattore negativo moltiplica ogni termine: −2 · (−3) = +6. Quindi −2(x − 3) = −2x + 6.",
      question: "Sviluppa −2(x − 3). Qual è il termine noto?",
      remedyTopicId: "mat.z.prodotto",
    },
  ],
  needs: [MONOMI_PRODOTTO, POLINOMI_SOMMA],
  problems: ramp(withTyped(distributions), ({ entry, typed }) =>
    polynomialProblem({
      letters: entry.letters,
      result: expand(entry.pieces),
      task: "Fai le moltiplicazioni e riduci.",
      tex: piecesTex(entry.pieces, entry.letters),
      typed,
      wrongs: [
        {
          misconceptionId: DISTRIBUTIVA_SEGNO,
          poly: collect(entry.pieces.flatMap(minusOnFirst)),
        },
        {
          misconceptionId: DISTRIBUTIVA_PRIMO,
          poly: collect(entry.pieces.flatMap(onlyFirstTerm)),
        },
      ],
    })
  ),
  title: "Monomio per polinomio",
  unit: UNIT,
});

/** Brackets to multiply together, with the letters they are written in. */
interface BracketProduct {
  readonly factors: readonly Poly[];
  readonly letters: Letters;
}

const bracketProducts: readonly BracketProduct[] = [
  { factors: [row(1, 2), row(1, 3)], letters: X },
  { factors: [row(1, 5), row(1, -1)], letters: X },
  { factors: [row(1, -4), row(1, -2)], letters: A },
  { factors: [row(2, 1), row(1, 3)], letters: X },
  { factors: [row(3, -2), row(2, 5)], letters: A },
  { factors: [row(1, 2), row(1, 3, 1)], letters: X },
  {
    factors: [
      [m(1, 1), m(1, 0, 1)],
      [m(1, 1), m(2, 0, 1)],
    ],
    letters: AB,
  },
  {
    factors: [
      [m(2, 1), m(-3, 0, 1)],
      [m(1, 1), m(4, 0, 1)],
    ],
    letters: XY,
  },
  { factors: [row(1, -1), row(1, 1, 1)], letters: X },
  { factors: [row(1, -2, 3), row(1, -4)], letters: A },
  {
    factors: [
      [m(2, 1), m(-1, 0, 1)],
      [m(1, 2), m(3, 1, 1), m(-1, 0, 2)],
    ],
    letters: AB,
  },
  { factors: [row(1, 2, -1), row(1, -1, 3)], letters: X },
  { factors: [row(1, 1), row(1, -2), row(1, 3)], letters: X },
];

/** Two binomials multiplied first by first and last by last only. */
const outerOnly = (factors: readonly Poly[]): Poly => {
  const [left, right] = factors;

  if (
    factors.length !== 2 ||
    left === undefined ||
    right === undefined ||
    left.length !== 2 ||
    right.length !== 2
  ) {
    return expand([piece(ONE, ...factors)]);
  }

  return collect(
    left.map((term, index) => timesMono(term, right[index] ?? ONE))
  );
};

const polinomioPerPolinomio = skill({
  contains: [
    [MONOMIO_PER_POLINOMIO, 0.8],
    [MONOMI_SIMILI, 0.5],
  ],
  example: {
    prompt: [formula("(2x - 3)(x + 4)")],
    steps: [
      [
        text("Moltiplica 2x per i due termini della seconda parentesi."),
        formula("2x \\cdot x + 2x \\cdot 4 = 2x^{2} + 8x"),
      ],
      [
        text("Moltiplica −3 per gli stessi due termini."),
        formula("-3 \\cdot x - 3 \\cdot 4 = -3x - 12"),
      ],
      [
        text("Metti insieme e riduci i termini simili."),
        formula("2x^{2} + 8x - 3x - 12 = 2x^{2} + 5x - 12"),
      ],
    ],
  },
  id: POLINOMIO_PER_POLINOMIO,
  lesson: [
    text(
      "Per moltiplicare due polinomi moltiplichi ogni termine del primo per ogni termine del secondo. Poi riduci i termini simili."
    ),
    formula("(a + b)(c + d) = ac + ad + bc + bd"),
    text(
      "Controllo con i numeri: (2 + 3) · (4 + 1) = 5 · 5 = 25, e anche 8 + 2 + 12 + 3 = 25."
    ),
    formula("(x + 2)(x + 4) = x^{2} + 4x + 2x + 8 = x^{2} + 6x + 8"),
    text(
      "Conta i prodotti prima di ridurre: due termini per due termini danno quattro prodotti, due per tre ne danno sei."
    ),
    text("Ogni termine porta con sé il suo segno."),
    formula("(x - 4)(x + 1) = x^{2} + x - 4x - 4 = x^{2} - 3x - 4"),
    text(
      "L’errore tipico è moltiplicare solo primo per primo e ultimo per ultimo. Così mancano i due prodotti incrociati, che danno il termine di mezzo."
    ),
    text(
      "Con tre polinomi moltiplica i primi due, riduci, poi moltiplica il risultato per il terzo."
    ),
  ],
  misconceptions: [
    {
      answer: 3,
      description:
        "Moltiplichi solo primo per primo e ultimo per ultimo, senza i prodotti incrociati",
      id: SOLO_ESTREMI,
      note: "Servono tutti e quattro i prodotti. (x + 1)(x + 2) = x² + 2x + x + 2 = x² + 3x + 2.",
      question: "Nel prodotto (x + 1)(x + 2), qual è il coefficiente di x?",
    },
  ],
  needs: [MONOMIO_PER_POLINOMIO, POLINOMI_SOMMA],
  problems: ramp(withTyped(bracketProducts), ({ entry, typed }) =>
    polynomialProblem({
      letters: entry.letters,
      result: expand([piece(ONE, ...entry.factors)]),
      task: "Calcola il prodotto e riduci.",
      tex: piecesTex([piece(ONE, ...entry.factors)], entry.letters),
      typed,
      wrongs: [
        { misconceptionId: SOLO_ESTREMI, poly: outerOnly(entry.factors) },
      ],
    })
  ),
  title: "Polinomio per polinomio",
  unit: UNIT,
});

/** The two terms of a binomial, with the letters they are written in. */
type Binomial = readonly [first: Mono, second: Mono, letters: Letters];

const squares: readonly Binomial[] = [
  [m(1, 1), m(3), X],
  [m(1, 1), m(5), A],
  [m(1, 1), m(-4), X],
  [m(1, 1), m(-1), A],
  [m(2, 1), m(1), X],
  [m(3, 1), m(-2), A],
  [m(1, 1), m(2, 0, 1), AB],
  [m(1, 2), m(4), X],
  [m(5, 1), m(-3, 0, 1), XY],
  [m(-1, 1), m(-5), X],
  [m(-2, 1), m(3, 0, 1), AB],
  [m(1 / 2, 1), m(-4), X],
  [m(3, 2), m(-2, 1, 1), AB],
];

const squareOf = (term: Mono): Mono => timesMono(term, term);

const quadratoBinomio = skill({
  contains: [[MONOMI_POTENZA, 0.3]],
  example: {
    prompt: [formula("(3x - 5)^{2}")],
    steps: [
      [text("Quadrato del primo termine."), formula("(3x)^{2} = 9x^{2}")],
      [
        text("Doppio prodotto dei due termini, con il segno."),
        formula("2 \\cdot 3x \\cdot (-5) = -30x"),
      ],
      [
        text("Quadrato del secondo termine: è positivo."),
        formula("(-5)^{2} = 25"),
      ],
      [text("Somma i tre termini."), formula("9x^{2} - 30x + 25")],
    ],
  },
  id: QUADRATO_BINOMIO,
  lesson: [
    text(
      "Un prodotto notevole è un prodotto tra polinomi così frequente da avere una formula pronta. Il primo è il quadrato di un binomio: il binomio moltiplicato per se stesso."
    ),
    formula("(a + b)^{2} = (a + b)(a + b) = a^{2} + ab + ba + b^{2}"),
    text(
      "I due prodotti incrociati sono uguali. Quindi: quadrato del primo, più doppio prodotto del primo per il secondo, più quadrato del secondo."
    ),
    formula("(a + b)^{2} = a^{2} + 2ab + b^{2}"),
    text(
      "Con il meno cambia solo il segno del doppio prodotto. I due quadrati restano positivi."
    ),
    formula("(a - b)^{2} = a^{2} - 2ab + b^{2}"),
    text(
      "Se un termine ha un coefficiente, va elevato al quadrato anche quello."
    ),
    formula(
      "(2x + 3)^{2} = (2x)^{2} + 2 \\cdot 2x \\cdot 3 + 3^{2} = 4x^{2} + 12x + 9"
    ),
    text(
      "L’errore tipico è scrivere solo i due quadrati e dimenticare il doppio prodotto. Controllo con i numeri: (1 + 2)² = 9, mentre 1² + 2² = 5."
    ),
  ],
  misconceptions: [
    {
      answer: 6,
      description:
        "Scrivi il quadrato di un binomio come somma dei due quadrati, senza il doppio prodotto",
      id: SENZA_DOPPIO,
      note: "Manca il doppio prodotto. (x + 3)² = x² + 2 · x · 3 + 9 = x² + 6x + 9.",
      question: "Sviluppa (x + 3)². Qual è il coefficiente di x?",
    },
    {
      answer: 25,
      description:
        "Nel quadrato di una differenza metti il meno anche davanti al quadrato del secondo termine",
      id: QUADRATO_NEGATIVO,
      note: "Un quadrato non è mai negativo: (−5)² = 25. Quindi (x − 5)² = x² − 10x + 25.",
      question: "Sviluppa (x − 5)². Qual è il termine noto?",
    },
  ],
  needs: [POLINOMIO_PER_POLINOMIO, MONOMI_POTENZA],
  problems: ramp(withTyped(squares), ({ entry, typed }) => {
    const [first, second, letters] = entry;
    const pieces = [raised(ONE, [first, second], 2)];
    const result = expand(pieces);
    const last = squareOf(second);

    return polynomialProblem({
      letters,
      result,
      task: "Sviluppa il quadrato del binomio.",
      tex: piecesTex(pieces, letters),
      typed,
      wrongs: [
        {
          misconceptionId: SENZA_DOPPIO,
          poly: collect([squareOf(first), last]),
        },
        {
          misconceptionId: QUADRATO_NEGATIVO,
          poly:
            first.k * second.k < 0
              ? collect([...result, { k: -2 * last.k, powers: last.powers }])
              : result,
        },
      ],
    });
  }),
  title: "Il quadrato di un binomio",
  unit: UNIT,
});

const differences: readonly Expression[] = [
  { letters: X, pieces: [piece(ONE, row(1, 3), row(1, -3))] },
  { letters: A, pieces: [piece(ONE, row(1, -5), row(1, 5))] },
  { letters: X, pieces: [piece(ONE, row(2, 1), row(2, -1))] },
  {
    letters: A,
    pieces: [piece(ONE, [m(4), m(1, 1)], [m(4), m(-1, 1)])],
  },
  {
    letters: AB,
    pieces: [piece(ONE, [m(3, 1), m(2, 0, 1)], [m(3, 1), m(-2, 0, 1)])],
  },
  { letters: X, pieces: [piece(ONE, [m(1, 2), m(3)], [m(1, 2), m(-3)])] },
  {
    letters: XY,
    pieces: [piece(ONE, [m(5, 1), m(-2, 0, 1)], [m(5, 1), m(2, 0, 1)])],
  },
  {
    letters: AB,
    pieces: [piece(ONE, [m(-1, 1), m(4, 0, 1)], [m(1, 1), m(4, 0, 1)])],
  },
  {
    letters: X,
    pieces: [piece(ONE, [m(1 / 2, 1), m(3)], [m(1 / 2, 1), m(-3)])],
  },
  {
    letters: AB,
    pieces: [piece(ONE, [m(2, 2, 1), m(-3)], [m(2, 2, 1), m(3)])],
  },
  {
    letters: X,
    pieces: [piece(ONE, row(1, -1), row(1, 1), row(1, 0, 1))],
  },
  {
    letters: AB,
    pieces: [
      piece(ONE, [m(1, 1), m(1, 0, 1), m(1)], [m(1, 1), m(1, 0, 1), m(-1)]),
    ],
  },
];

/** A product of two near numbers, as [the round number between them, the distance]. */
const nearProducts = [
  [20, 1],
  [50, 2],
] as const;

const differenceProblem = (entry: Expression, typed: boolean): Problem => {
  const result = expand(entry.pieces);

  return polynomialProblem({
    letters: entry.letters,
    result,
    task: "Calcola il prodotto.",
    tex: piecesTex(entry.pieces, entry.letters),
    typed,
    wrongs: [
      {
        misconceptionId: DIFFERENZA_PIU,
        poly: result.map((term) => ({
          k: Math.abs(term.k),
          powers: term.powers,
        })),
      },
    ],
  });
};

const nearProblem = ([middle, distance]: readonly [
  number,
  number,
]): Problem => ({
  prompt: [
    text("Calcola a mente con la somma per differenza."),
    formula(
      `${middle + distance} \\cdot ${middle - distance} = (${middle} + ${distance})(${middle} - ${distance})`
    ),
  ],
  steps: [
    ask("Risultato", middle ** 2 - distance ** 2, {
      trap: {
        misconceptionId: DIFFERENZA_PIU,
        value: middle ** 2 + distance ** 2,
      },
    }),
  ],
});

const sommaPerDifferenza = skill({
  after: [QUADRATO_BINOMIO],
  contains: [[MONOMI_POTENZA, 0.3]],
  example: {
    prompt: [formula("(4x - 3y)(4x + 3y)")],
    steps: [
      [
        text(
          "Le due parentesi hanno gli stessi termini. Cambia solo il segno di 3y: è una somma per differenza."
        ),
      ],
      [
        text("Quadrato del termine che non cambia segno."),
        formula("(4x)^{2} = 16x^{2}"),
      ],
      [
        text("Quadrato del termine che cambia segno."),
        formula("(3y)^{2} = 9y^{2}"),
      ],
      [
        text("Primo quadrato meno secondo quadrato."),
        formula("16x^{2} - 9y^{2}"),
      ],
    ],
  },
  id: SOMMA_PER_DIFFERENZA,
  lesson: [
    text(
      "Il secondo prodotto notevole è la somma di due termini per la loro differenza."
    ),
    text(
      "Fai il prodotto termine per termine: i due prodotti incrociati sono opposti e si annullano."
    ),
    formula("(a + b)(a - b) = a^{2} - ab + ba - b^{2} = a^{2} - b^{2}"),
    text(
      "A parole: quadrato del primo meno quadrato del secondo. Non c’è doppio prodotto."
    ),
    formula("(x + 4)(x - 4) = x^{2} - 16"),
    text(
      "Il termine con lo stesso segno nelle due parentesi dà il quadrato positivo. Il termine che cambia segno dà il quadrato con il meno."
    ),
    formula("(-a + 3)(a + 3) = 3^{2} - a^{2} = 9 - a^{2}"),
    text("La formula serve anche per i calcoli a mente."),
    formula("31 \\cdot 29 = (30 + 1)(30 - 1) = 900 - 1 = 899"),
    text(
      "L’errore tipico è mettere il più tra i due quadrati. Tra i due quadrati c’è sempre il meno."
    ),
  ],
  misconceptions: [
    {
      answer: -9,
      description: "Nella somma per differenza metti il più tra i due quadrati",
      id: DIFFERENZA_PIU,
      note: "I due prodotti incrociati si annullano e resta la differenza dei quadrati. (x + 3)(x − 3) = x² − 9.",
      question: "Sviluppa (x + 3)(x − 3). Qual è il termine noto?",
    },
  ],
  needs: [POLINOMIO_PER_POLINOMIO],
  problems: ramp(
    [
      ...differences
        .slice(0, 4)
        .map((entry) => differenceProblem(entry, false)),
      nearProblem(nearProducts[0]),
      differenceProblem(differences[4] ?? { letters: X, pieces: [] }, false),
      nearProblem(nearProducts[1]),
      ...differences.slice(5).map((entry) => differenceProblem(entry, true)),
    ],
    (entry) => entry
  ),
  title: "Somma per differenza",
  unit: UNIT,
});

const cubes: readonly Binomial[] = [
  [m(1, 1), m(1), X],
  [m(1, 1), m(2), A],
  [m(1, 1), m(-1), X],
  [m(1, 1), m(-2), X],
  [m(2, 1), m(1), X],
  [m(1, 1), m(-3), A],
  [m(1, 1), m(2, 0, 1), AB],
  [m(2, 1), m(-1, 0, 1), XY],
  [m(3, 1), m(2), A],
  [m(1, 2), m(-1), X],
  [m(2, 1), m(-3, 0, 1), AB],
  [m(1 / 2, 1), m(2), X],
];

const cuboBinomio = skill({
  contains: [[MONOMI_POTENZA, 0.3]],
  example: {
    prompt: [formula("(2x - 3)^{3}")],
    steps: [
      [text("Cubo del primo termine."), formula("(2x)^{3} = 8x^{3}")],
      [
        text("Triplo del quadrato del primo per il secondo."),
        formula(
          "3 \\cdot (2x)^{2} \\cdot (-3) = 3 \\cdot 4x^{2} \\cdot (-3) = -36x^{2}"
        ),
      ],
      [
        text("Triplo del primo per il quadrato del secondo."),
        formula("3 \\cdot 2x \\cdot (-3)^{2} = 3 \\cdot 2x \\cdot 9 = 54x"),
      ],
      [
        text("Cubo del secondo termine, poi somma tutto."),
        formula("(-3)^{3} = -27 \\qquad 8x^{3} - 36x^{2} + 54x - 27"),
      ],
    ],
  },
  id: CUBO_BINOMIO,
  lesson: [
    text(
      "Il cubo di un binomio è il binomio moltiplicato tre volte per se stesso. Si ottiene dal quadrato, moltiplicando ancora una volta."
    ),
    formula("(a + b)^{3} = (a + b)^{2}(a + b) = (a^{2} + 2ab + b^{2})(a + b)"),
    text(
      "Facendo il prodotto e riducendo i termini simili arrivi alla formula."
    ),
    formula("(a + b)^{3} = a^{3} + 3a^{2}b + 3ab^{2} + b^{3}"),
    text(
      "A parole: cubo del primo, triplo del quadrato del primo per il secondo, triplo del primo per il quadrato del secondo, cubo del secondo."
    ),
    text("Con il meno i segni si alternano: più, meno, più, meno."),
    formula("(a - b)^{3} = a^{3} - 3a^{2}b + 3ab^{2} - b^{3}"),
    formula(
      "(x + 3)^{3} = x^{3} + 3 \\cdot x^{2} \\cdot 3 + 3 \\cdot x \\cdot 9 + 27 = x^{3} + 9x^{2} + 27x + 27"
    ),
    text(
      "L’errore tipico è scrivere solo i due cubi. I termini sono sempre quattro."
    ),
  ],
  misconceptions: [
    {
      answer: 3,
      description:
        "Scrivi il cubo di un binomio come somma dei due cubi, senza i due tripli prodotti",
      id: SOLO_CUBI,
      note: "Mancano i due termini di mezzo. (x + 1)³ = x³ + 3x² + 3x + 1.",
      question: "Sviluppa (x + 1)³. Qual è il coefficiente di x²?",
    },
    {
      answer: 3,
      description:
        "Nel cubo di una differenza metti il meno a tutti i termini dopo il primo",
      id: CUBO_SEGNI,
      note: "I segni si alternano, perché (−1)² è positivo. (x − 1)³ = x³ − 3x² + 3x − 1.",
      question: "Sviluppa (x − 1)³. Qual è il coefficiente di x?",
    },
  ],
  needs: [QUADRATO_BINOMIO],
  problems: ramp(withTyped(cubes), ({ entry, typed }) => {
    const [first, second, letters] = entry;
    const pieces = [raised(ONE, [first, second], 3)];
    const result = expand(pieces);

    return polynomialProblem({
      letters,
      result,
      task: "Sviluppa il cubo del binomio.",
      tex: piecesTex(pieces, letters),
      typed,
      wrongs: [
        {
          misconceptionId: CUBO_SEGNI,
          poly:
            second.k < 0
              ? result.map((term, index) => ({
                  k: index === 0 ? term.k : -Math.abs(term.k),
                  powers: term.powers,
                }))
              : result,
        },
        {
          misconceptionId: SOLO_CUBI,
          poly: collect([power([first], 3), power([second], 3)].flat()),
        },
      ],
    });
  }),
  title: "Il cubo di un binomio",
  unit: UNIT,
});

const mixed: readonly Expression[] = [
  { letters: X, pieces: [raised(ONE, row(1, 1), 2), piece(m(-1, 2))] },
  {
    letters: A,
    pieces: [raised(ONE, row(1, 2), 2), raised(ONE, row(1, -2), 2)],
  },
  {
    letters: X,
    pieces: [raised(ONE, row(1, 2), 2), piece(MINUS, row(1, 1), row(1, -1))],
  },
  {
    letters: A,
    pieces: [raised(ONE, row(1, 3), 2), raised(MINUS, row(1, -3), 2)],
  },
  {
    letters: X,
    pieces: [raised(ONE, row(2, -1), 2), piece(m(-4, 1), row(1, -2))],
  },
  {
    letters: X,
    pieces: [piece(ONE, row(1, -5), row(1, 5)), raised(MINUS, row(1, -5), 2)],
  },
  {
    letters: X,
    pieces: [
      raised(ONE, row(1, 1), 2),
      piece(ONE, row(1, -2), row(1, 2)),
      piece(m(-2, 1), row(1, 1)),
    ],
  },
  {
    letters: AB,
    pieces: [
      raised(ONE, [m(1, 1), m(1, 0, 1)], 2),
      raised(MINUS, [m(1, 1), m(-1, 0, 1)], 2),
    ],
  },
  {
    letters: AB,
    pieces: [
      piece(ONE, [m(2, 1), m(1, 0, 1)], [m(2, 1), m(-1, 0, 1)]),
      raised(MINUS, [m(2, 1), m(-1, 0, 1)], 2),
    ],
  },
  {
    letters: X,
    pieces: [raised(ONE, row(1, 1), 3), raised(MINUS, row(1, -1), 3)],
  },
  {
    letters: X,
    pieces: [raised(ONE, row(1, 2), 3), raised(m(-1, 1), row(1, 3), 2)],
  },
  {
    letters: AB,
    pieces: [
      raised(ONE, [m(1, 1), m(-2, 0, 1)], 2),
      piece(MINUS, [m(1, 1), m(1, 0, 1)], [m(1, 1), m(-1, 0, 1)]),
      piece(m(2, 0, 1), [m(2, 1), m(-1, 0, 1)]),
    ],
  },
  {
    letters: X,
    pieces: [
      raised(ONE, row(1, 0, 1), 2),
      raised(MINUS, row(1, 0, -1), 2),
      raised(MINUS, row(2, -1), 2),
    ],
  },
  {
    letters: X,
    pieces: [
      raised(m(3), row(1, -2), 2),
      piece(m(-2), row(1, 1), row(1, -1)),
      raised(MINUS, row(1, -4), 2),
    ],
  },
];

const espressioni = skill({
  contains: [
    [QUADRATO_BINOMIO, 0.8],
    [SOMMA_PER_DIFFERENZA, 0.8],
    [CUBO_BINOMIO, 0.5],
    [POLINOMI_SOMMA, 0.5],
  ],
  example: {
    prompt: [formula("(2x + 1)^{2} - (x - 3)(x + 3) - 3x(x + 1)")],
    steps: [
      [
        text("Sviluppa ogni pezzo e lascialo dentro una parentesi."),
        formula("(4x^{2} + 4x + 1) - (x^{2} - 9) - (3x^{2} + 3x)"),
      ],
      [
        text("Togli le parentesi. Dopo ogni meno cambiano tutti i segni."),
        formula("4x^{2} + 4x + 1 - x^{2} + 9 - 3x^{2} - 3x"),
      ],
      [text("Riduci: i termini con x² si annullano."), formula("x + 10")],
    ],
  },
  id: ESPRESSIONI,
  lesson: [
    text(
      "In un’espressione con prodotti notevoli l’ordine è quello solito: prima le potenze, poi i prodotti, alla fine le somme."
    ),
    text(
      "Passo 1. Sviluppa ogni quadrato, ogni cubo e ogni prodotto con le formule che conosci. Scrivi ogni sviluppo dentro una parentesi."
    ),
    formula("(x + 3)^{2} - (x + 2)(x - 2) = (x^{2} + 6x + 9) - (x^{2} - 4)"),
    text(
      "Passo 2. Togli le parentesi. Se davanti c’è il meno, cambia il segno a tutti i termini dello sviluppo."
    ),
    formula("x^{2} + 6x + 9 - x^{2} + 4"),
    text("Passo 3. Riduci i termini simili."),
    formula("6x + 13"),
    text(
      "L’errore tipico è togliere la parentesi troppo presto. Il meno davanti a un prodotto vale per tutto lo sviluppo, non solo per il primo termine."
    ),
    text(
      "Spesso molti termini si annullano e il risultato è corto. È normale, non è il segno di un errore."
    ),
  ],
  misconceptions: [
    {
      answer: 5,
      description:
        "Quando un prodotto ha il meno davanti, cambi il segno solo al primo termine dello sviluppo",
      id: MENO_SUL_PRODOTTO,
      note: "Tieni lo sviluppo tra parentesi: x² − (x² − 5) = x² − x² + 5 = 5. Il meno cambia tutti i segni.",
      question: "Riduci x² − (x² − 5). Quanto vale il risultato?",
      remedyTopicId: POLINOMI_SOMMA,
    },
  ],
  needs: [
    QUADRATO_BINOMIO,
    SOMMA_PER_DIFFERENZA,
    CUBO_BINOMIO,
    POLINOMI_SOMMA,
    MONOMIO_PER_POLINOMIO,
  ],
  problems: ramp(withTyped(mixed), ({ entry, typed }) =>
    polynomialProblem({
      letters: entry.letters,
      result: expand(entry.pieces),
      task: "Sviluppa e riduci l’espressione.",
      tex: piecesTex(entry.pieces, entry.letters),
      typed,
      wrongs: [
        {
          misconceptionId: MENO_SUL_PRODOTTO,
          poly: collect(entry.pieces.flatMap(minusOnFirst)),
        },
      ],
    })
  ),
  title: "Espressioni con i prodotti notevoli",
  unit: UNIT,
});

/** Monomials whose common divisor, common multiple or both are asked. */
interface CommonCase {
  readonly asked: "mcd" | "mcm" | "both";
  readonly terms: readonly Mono[];
  readonly letters: Letters;
}

const commonCases: readonly CommonCase[] = [
  { asked: "mcd", letters: A, terms: [m(6, 2), m(4, 1)] },
  { asked: "mcm", letters: X, terms: [m(3, 2), m(5, 3)] },
  { asked: "mcd", letters: X, terms: [m(1, 3), m(1, 5)] },
  { asked: "mcm", letters: A, terms: [m(4, 3), m(6, 1)] },
  { asked: "mcd", letters: AB, terms: [m(12, 3, 1), m(18, 2, 2)] },
  { asked: "mcm", letters: AB, terms: [m(4, 1, 2), m(6, 2, 1)] },
  {
    asked: "both",
    letters: XY,
    terms: [m(8, 2, 3), m(12, 4, 1), m(20, 3, 2)],
  },
  { asked: "both", letters: AB, terms: [m(10, 3), m(15, 0, 2)] },
  {
    asked: "both",
    letters: XY,
    terms: [m(9, 2, 1), m(6, 1, 3), m(3, 0, 2)],
  },
  { asked: "both", letters: AB, terms: [m(14, 4, 2), m(21, 2, 5)] },
  {
    asked: "both",
    letters: XY,
    terms: [m(16, 3), m(24, 2, 2), m(36, 1, 4)],
  },
  {
    asked: "both",
    letters: AB,
    terms: [m(-12, 2, 3), m(30, 5, 1), m(18, 3, 2)],
  },
];

/** The monomial built from the coefficients with `join` and from each letter's exponents with `pick`. */
const common = (
  terms: readonly Mono[],
  join: (values: readonly number[]) => number,
  pick: (...values: number[]) => number
): Mono => ({
  k: join(terms.map((term) => Math.abs(term.k))),
  powers: Array.from({ length: WIDTH }, (_unused, index) =>
    pick(...terms.map((term) => term.powers[index] ?? 0))
  ),
});

const mcdMonomi = skill({
  after: [MONOMI_DIVISIONE],
  contains: [
    ["mat.n.mcd", 0.3],
    ["mat.n.mcm", 0.3],
  ],
  example: {
    prompt: [
      text("Calcola MCD e mcm dei due monomi."),
      formula("6x^{3}y^{2} \\qquad 9x^{2}y^{4}"),
    ],
    steps: [
      [
        text("Coefficienti."),
        formula("\\text{MCD}(6, 9) = 3 \\qquad \\text{mcm}(6, 9) = 18"),
      ],
      [
        text(
          "Lettera x: esponenti 3 e 2. Lettera y: esponenti 2 e 4. Per il MCD prendi il più piccolo, per il mcm il più grande."
        ),
      ],
      [
        text("Scrivi i due risultati."),
        formula("\\text{MCD} = 3x^{2}y^{2} \\qquad \\text{mcm} = 18x^{3}y^{4}"),
      ],
    ],
  },
  id: MCD_MONOMI,
  lesson: [
    text(
      "MCD e mcm si calcolano anche tra monomi. Le regole sono quelle dei numeri scomposti in fattori primi: qui le lettere fanno la parte dei fattori."
    ),
    text(
      "MCD. Coefficiente: il MCD dei coefficienti. Lettere: solo quelle comuni a tutti i monomi, ciascuna con l’esponente più piccolo."
    ),
    formula("\\text{MCD}(8a^{3}b^{2},\\ 12a^{2}b) = 4a^{2}b"),
    text(
      "mcm. Coefficiente: il mcm dei coefficienti. Lettere: tutte, comuni e non comuni, ciascuna con l’esponente più grande."
    ),
    formula("\\text{mcm}(8a^{3}b^{2},\\ 12a^{2}b) = 24a^{3}b^{2}"),
    text(
      "Controllo: il MCD divide tutti i monomi dati. Il mcm è divisibile per tutti i monomi dati."
    ),
    text(
      "Se un coefficiente è negativo, si usa il suo valore assoluto: MCD e mcm si scrivono con coefficiente positivo. Se i monomi non hanno lettere in comune, il MCD è solo un numero."
    ),
    formula(
      "\\text{MCD}(4a^{2},\\ 6b) = 2 \\qquad \\text{mcm}(4a^{2},\\ 6b) = 12a^{2}b"
    ),
    text(
      "L’errore tipico è scambiare le due regole. Ricorda: nel MCD l’esponente più piccolo, nel mcm l’esponente più grande."
    ),
  ],
  misconceptions: [
    {
      answer: 2,
      description:
        "Scambi le due regole: esponente più grande nel MCD, più piccolo nel mcm",
      id: MCD_SCAMBIO,
      note: "Il MCD deve dividere tutti i monomi, quindi prende l’esponente più piccolo. Tra a² e a³ il MCD è a².",
      question: "Qual è l’esponente di a nel MCD tra a² e a³?",
    },
  ],
  needs: [MONOMI, "mat.n.mcd", "mat.n.mcm"],
  problems: ramp(commonCases, ({ asked, letters, terms }) => {
    const divisor = common(terms, gcdOf, Math.min);
    const multiple = common(terms, lcmOf, Math.max);
    const listed = terms.map((term) => monoTex(term, letters)).join(",\\ ");

    if (asked === "both") {
      return {
        prompt: [
          text(`Calcola MCD e mcm dei monomi. ${typingHint(letters)}`),
          formula(listed.replaceAll(",\\ ", " \\qquad ")),
        ],
        steps: [
          askFormula("MCD", polyPlain([divisor], letters)),
          askFormula("mcm", polyPlain([multiple], letters)),
        ],
      };
    }

    const name = asked === "mcd" ? "MCD" : "mcm";

    return {
      prompt: [
        text(
          `Calcola il ${name} dei monomi. Il risultato ha la forma indicata: trova i numeri.`
        ),
        formula(`\\text{${name}}(${listed}) = ${patternTex(letters)}`),
      ],
      steps: monomialSteps(asked === "mcd" ? divisor : multiple, letters, [
        {
          misconceptionId: MCD_SCAMBIO,
          mono: asked === "mcd" ? multiple : divisor,
        },
      ]),
    };
  }),
  title: "MCD e mcm di monomi",
  unit: UNIT,
});

export const calcoloLetterale = [
  lettere,
  monomi,
  monomiSimili,
  monomiProdotto,
  monomiPotenza,
  monomiDivisione,
  polinomi,
  polinomiSomma,
  monomioPerPolinomio,
  polinomioPerPolinomio,
  quadratoBinomio,
  sommaPerDifferenza,
  cuboBinomio,
  espressioni,
  mcdMonomi,
];
