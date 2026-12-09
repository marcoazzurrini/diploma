import {
  ask,
  askFormula,
  formula,
  fraction,
  gcdOf,
  lcmOf,
  productOf,
  ramp,
  skill,
  text,
} from "./build.ts";
import type { Block, ProblemSpec, StepSpec, TrapSpec } from "./build.ts";

/**
 * Unit 9: factoring and algebraic fractions. Every polynomial shown is the
 * product of factors chosen in a table, so the numbers asked are the ones the
 * polynomial was built from. A formula check cannot tell a factored answer
 * from the question, so the steps ask the numbers inside the factors.
 */

const UNIT = "Scomposizione e frazioni algebriche";

const RACCOGLIMENTO = "mat.f.raccoglimento";
const PARZIALE = "mat.f.raccoglimento-parziale";
const DIFFERENZA = "mat.f.differenza-quadrati";
const QUADRATO = "mat.f.quadrato-binomio";
const TRINOMIO = "mat.f.trinomio";
const CUBI = "mat.f.cubi";
const COMBINATA = "mat.f.combinata";
const ANNULLAMENTO = "mat.f.annullamento";
const DIVISIONE = "mat.f.divisione-polinomi";
const RUFFINI = "mat.f.ruffini";
const RESTO = "mat.f.resto";
const MCD_POLINOMI = "mat.f.mcd-polinomi";
const CONDIZIONI = "mat.f.condizioni";
const SEMPLIFICARE = "mat.f.semplificare";
const PRODOTTO = "mat.f.prodotto";
const SOMMA = "mat.f.somma";
const ESPRESSIONI = "mat.f.espressioni";
const EQUAZIONI = "mat.f.equazioni-fratte";

const UNO_SPARITO = "mat.f.raccoglimento.uno";
const ESPONENTE_ALTO = "mat.f.raccoglimento.esponente";
const SEGNO_GRUPPO = "mat.f.raccoglimento-parziale.segno";
const STESSO_SEGNO = "mat.f.differenza-quadrati.quadrato";
const RADICE_COEFFICIENTE = "mat.f.differenza-quadrati.coefficiente";
const SEGNO_BINOMIO = "mat.f.quadrato-binomio.segno";
const SENZA_DOPPIO = "mat.f.quadrato-binomio.doppio";
const SEGNI_INVERTITI = "mat.f.trinomio.segni";
const CUBI_SEGNO = "mat.f.cubi.segno";
const CUBI_DOPPIO = "mat.f.cubi.doppio";
const FATTORE_SEGNO = "mat.f.annullamento.segno";
const ZERO_PERSO = "mat.f.annullamento.zero";
const RUFFINI_SEGNO = "mat.f.ruffini.segno";
const RESTO_SEGNO = "mat.f.resto.segno";
const NUMERATORE = "mat.f.condizioni.numeratore";
const TERMINI = "mat.f.semplificare.termini";
const RESTA_ZERO = "mat.f.semplificare.zero";
const MENO_FRAZIONE = "mat.f.somma.meno";
const NON_SCARTA = "mat.f.equazioni-fratte.scarto";

type Problem = Omit<ProblemSpec, "difficulty">;

const same = (problem: Problem): Problem => problem;

/** A polynomial in x as its coefficients, highest power first. */
type Poly = readonly number[];

const TINY = 1e-7;

/** Removes the dust of floating point, and turns -0 into 0. */
const tidy = (value: number): number => Math.round(value * 1e9) / 1e9 + 0;

/** Drops the leading zero coefficients. */
const trim = (poly: Poly): Poly => {
  const first = poly.findIndex((k) => Math.abs(k) > TINY);

  return first === -1 ? [0] : poly.slice(first).map(tidy);
};

const isZero = (poly: Poly): boolean => poly.every((k) => Math.abs(k) <= TINY);

/** Zeros in front, so that the list has `size` coefficients. */
const padded = (poly: Poly, size: number): Poly => [
  ...Array.from({ length: Math.max(0, size - poly.length) }, () => 0),
  ...poly,
];

const plus = (first: Poly, second: Poly): Poly => {
  const size = Math.max(first.length, second.length);
  const left = padded(first, size);
  const right = padded(second, size);

  return trim(left.map((k, index) => k + (right[index] ?? 0)));
};

const scale = (poly: Poly, k: number): Poly =>
  poly.map((value) => tidy(value * k));

const times = (first: Poly, second: Poly): Poly => {
  const totals = Array.from(
    { length: first.length + second.length - 1 },
    () => 0
  );

  for (const [row, left] of first.entries()) {
    for (const [column, right] of second.entries()) {
      totals[row + column] = (totals[row + column] ?? 0) + left * right;
    }
  }

  return trim(totals);
};

const productAll = (polys: readonly Poly[]): Poly => {
  let result: Poly = [1];

  for (const poly of polys) {
    result = times(result, poly);
  }

  return result;
};

const valueAt = (poly: Poly, x: number): number => {
  let total = 0;

  for (const k of poly) {
    total = total * x + k;
  }

  return tidy(total);
};

/** Long division. The quotient keeps its inner zeros; the remainder is trimmed. */
const divideBy = (dividend: Poly, divisor: Poly) => {
  const bottom = trim(divisor);
  const quotient: number[] = [];
  let rest = [...trim(dividend)];

  while (rest.length >= bottom.length) {
    const k = (rest[0] ?? 0) / (bottom[0] ?? 1);

    quotient.push(tidy(k));
    rest = rest.map((value, index) => value - k * (bottom[index] ?? 0));
    rest = rest.slice(1);
  }

  return {
    quotient: quotient.length === 0 ? [0] : quotient,
    remainder: trim(rest),
  };
};

/** The greatest common divisor of two polynomials, with first coefficient 1. */
const sharedFactor = (first: Poly, second: Poly): Poly => {
  let high = trim(first);
  let low = trim(second);

  while (!isZero(low)) {
    const rest = divideBy(high, low).remainder;

    high = low;
    low = rest;
  }

  return scale(high, 1 / (high[0] ?? 1));
};

const sorted = (values: readonly number[]): readonly number[] =>
  [...new Set(values.map(tidy))].toSorted((first, second) => first - second);

/** The real zeros of a polynomial of degree 1 or 2. Any other degree gives none. */
const zerosOf = (poly: Poly): readonly number[] => {
  const clean = trim(poly);

  if (clean.length === 2) {
    return [tidy(-(clean[1] ?? 0) / (clean[0] ?? 1))];
  }

  if (clean.length !== 3) {
    return [];
  }

  const [a = 1, b = 0, c = 0] = clean;
  const delta = b * b - 4 * a * c;

  if (delta < 0) {
    return [];
  }

  return sorted([
    (-b - Math.sqrt(delta)) / (2 * a),
    (-b + Math.sqrt(delta)) / (2 * a),
  ]);
};

const power = (exponent: number, letter = "x"): string => {
  if (exponent === 0) {
    return "";
  }

  return exponent === 1 ? letter : `${letter}^{${exponent}}`;
};

/** One term of a sum: its whole coefficient and its letters, already in TeX. */
type Monomial = readonly [k: number, body: string];

/** A sum as written by hand: no coefficient 1 before a letter, no zero terms. */
const termsTex = (terms: readonly Monomial[]): string => {
  const parts: string[] = [];

  for (const [k, body] of terms) {
    const size = Math.abs(k);
    const core = body !== "" && size === 1 ? body : `${size}${body}`;
    const joint = k < 0 ? " - " : " + ";
    const start = k < 0 ? "-" : "";

    if (k !== 0) {
      parts.push(`${parts.length === 0 ? start : joint}${core}`);
    }
  }

  return parts.length === 0 ? "0" : parts.join("");
};

const polyTex = (poly: Poly): string =>
  termsTex(
    poly.map((k, index): Monomial => [k, power(poly.length - 1 - index)])
  );

/** The same polynomial as the learner types it: `x^2 - 4`. */
const polyPlain = (poly: Poly): string =>
  polyTex(poly).split("{").join("").split("}").join("");

const termCount = (poly: Poly): number => poly.filter((k) => k !== 0).length;

/** x + a */
const lin = (a: number): Poly => [1, a];

const X: Poly = [1, 0];

const repeated = (poly: Poly, count: number): readonly Poly[] =>
  Array.from({ length: Math.max(0, count) }, () => poly);

/** Factors that are multiplied out and printed as one polynomial. */
type Group = readonly Poly[];

/** A numerator or a denominator: groups printed as a product. Empty means 1. */
type Side = readonly Group[];

/** Every factor printed on its own: the side is shown already factored. */
const each = (...factors: readonly Poly[]): Side =>
  factors.map((factor) => [factor]);

/** All factors multiplied out: the learner has to factor the side. */
const whole = (...factors: readonly Poly[]): Side => [factors];

const expand = (side: Side): Poly => productAll(side.flat());

const sideTex = (side: Side): string => {
  const polys = side.map(productAll);
  const [only] = polys;

  if (only === undefined) {
    return "1";
  }

  if (polys.length === 1) {
    return polyTex(only);
  }

  const pieces: { tex: string; count: number }[] = [];

  for (const poly of polys) {
    const tex = termCount(poly) > 1 ? `(${polyTex(poly)})` : polyTex(poly);
    const last = pieces.at(-1);

    if (last !== undefined && last.tex === tex) {
      last.count += 1;
    } else {
      pieces.push({ count: 1, tex });
    }
  }

  return pieces
    .map((piece) =>
      piece.count === 1 ? piece.tex : `${piece.tex}^{${piece.count}}`
    )
    .join("");
};

const keyOf = (poly: Poly): string => poly.join(",");

/** The product of the plain numbers among the factors. */
const numberOf = (factors: readonly Poly[]): number =>
  productOf(
    factors.flatMap((factor) => (factor.length === 1 ? [factor[0] ?? 1] : []))
  );

const countOf = (factors: readonly Poly[], wanted: Poly): number =>
  factors.filter((factor) => keyOf(factor) === keyOf(wanted)).length;

/** The different factors with a letter, in the order they first appear. */
const distinct = (lists: readonly (readonly Poly[])[]): readonly Poly[] => {
  const seen = new Map<string, Poly>();

  for (const factor of lists.flat()) {
    if (factor.length > 1 && !seen.has(keyOf(factor))) {
      seen.set(keyOf(factor), factor);
    }
  }

  return [...seen.values()];
};

/** Joins factor lists: one rule for the numbers, one for how often a factor is taken. */
const merged = (
  lists: readonly (readonly Poly[])[],
  pickNumber: (values: readonly number[]) => number,
  pickCount: (values: readonly number[]) => number
): readonly Poly[] => {
  const k = pickNumber(lists.map(numberOf));

  const rest = distinct(lists).flatMap((factor) =>
    repeated(factor, pickCount(lists.map((list) => countOf(list, factor))))
  );

  return k === 1 ? rest : [[k], ...rest];
};

const lcmFactors = (lists: readonly (readonly Poly[])[]): readonly Poly[] =>
  merged(lists, lcmOf, (values) => Math.max(...values));

const gcdFactors = (lists: readonly (readonly Poly[])[]): readonly Poly[] =>
  merged(lists, gcdOf, (values) => Math.min(...values));

/** What a factor list lacks to reach `all`, multiplied out. */
const cofactor = (all: readonly Poly[], part: readonly Poly[]): Poly =>
  scale(
    productAll(
      distinct([all]).flatMap((factor) =>
        repeated(factor, countOf(all, factor) - countOf(part, factor))
      )
    ),
    numberOf(all) / numberOf(part)
  );

/** A product of factors as the learner types it: `2*(x + 2)^2*(x - 3)`. */
const plainOf = (factors: readonly Poly[]): string => {
  const pieces = distinct([factors]).map((factor) => {
    const body =
      termCount(factor) === 1 ? polyPlain(factor) : `(${polyPlain(factor)})`;

    const count = countOf(factors, factor);

    return count === 1 ? body : `${body}^${count}`;
  });

  const k = numberOf(factors);
  const all = k === 1 ? pieces : [String(k), ...pieces];

  return all.length === 0 ? "1" : all.join("*");
};

type Sign = "+" | "-" | "\\cdot" | "\\div";

interface Quotient {
  readonly tag: "frac";
  readonly top: Side;
  readonly bottom: Side;
}

interface Operation {
  readonly tag: "op";
  readonly sign: Sign;
  readonly left: Expr;
  readonly right: Expr;
}

/** An expression with algebraic fractions, as a tree. */
type Expr = Quotient | Operation;

/** One fraction. Without a denominator it is a whole term such as 1 or x. */
const frac = (top: Side, bottom: Side = []): Expr => ({
  bottom,
  tag: "frac",
  top,
});

const joined =
  (sign: Sign) =>
  (left: Expr, right: Expr): Expr => ({ left, right, sign, tag: "op" });

const sum = joined("+");
const minus = joined("-");
const dot = joined("\\cdot");
const over = joined("\\div");

const isSum = (expr: Expr): boolean => {
  if (expr.tag === "op") {
    return expr.sign === "+" || expr.sign === "-";
  }

  return expr.bottom.length === 0 && termCount(expand(expr.top)) > 1;
};

const round = (inside: string): string => `\\left(${inside}\\right)`;

const exprTex = (expr: Expr): string => {
  if (expr.tag === "frac") {
    return expr.bottom.length === 0
      ? sideTex(expr.top)
      : `\\frac{${sideTex(expr.top)}}{${sideTex(expr.bottom)}}`;
  }

  const tight = expr.sign === "\\cdot" || expr.sign === "\\div";

  const left =
    tight && isSum(expr.left) ? round(exprTex(expr.left)) : exprTex(expr.left);

  const right =
    expr.sign !== "+" && isSum(expr.right)
      ? round(exprTex(expr.right))
      : exprTex(expr.right);

  return `${left} ${expr.sign} ${right}`;
};

/** A fraction of two polynomials, not yet reduced. */
interface Ratio {
  readonly top: Poly;
  readonly bottom: Poly;
}

const ratioOf = (expr: Expr): Ratio => {
  if (expr.tag === "frac") {
    return { bottom: expand(expr.bottom), top: expand(expr.top) };
  }

  const left = ratioOf(expr.left);
  const right = ratioOf(expr.right);

  if (expr.sign === "\\cdot") {
    return {
      bottom: times(left.bottom, right.bottom),
      top: times(left.top, right.top),
    };
  }

  if (expr.sign === "\\div") {
    return {
      bottom: times(left.bottom, right.top),
      top: times(left.top, right.bottom),
    };
  }

  return {
    bottom: times(left.bottom, right.bottom),
    top: plus(
      times(left.top, right.bottom),
      scale(times(right.top, left.bottom), expr.sign === "+" ? 1 : -1)
    ),
  };
};

/**
 * A polynomial as `times / over` multiplied by a body with whole
 * coefficients, no common divisor and a positive first coefficient.
 */
const primitive = (poly: Poly) => {
  const clean = trim(poly);
  let bottom = 1;

  while (
    bottom < 720 &&
    clean.some((k) => Math.abs(k * bottom - Math.round(k * bottom)) > TINY)
  ) {
    bottom += 1;
  }

  const rounded = clean.map((k) => Math.round(k * bottom));
  const size = gcdOf(rounded) * ((rounded[0] ?? 1) < 0 ? -1 : 1);

  return { body: rounded.map((k) => k / size + 0), over: bottom, times: size };
};

/** A ratio in lowest terms: `k · top / (m · bottom)` with k/m a reduced fraction. */
const lowest = (ratio: Ratio) => {
  const shared = sharedFactor(ratio.top, ratio.bottom);
  const top = primitive(divideBy(ratio.top, shared).quotient);
  const bottom = primitive(divideBy(ratio.bottom, shared).quotient);
  const number = fraction(top.times * bottom.over, top.over * bottom.times);

  return {
    bottom: bottom.body,
    k: number.top,
    m: number.bottom,
    top: top.body,
  };
};

const LETTERS = ["a", "b", "c", "d", "e"] as const;

/**
 * One side of a result with letters in place of the numbers to find. A
 * plain number is one letter; `x + 3` becomes `x + a`; `2(x + 3)` becomes
 * `a(x + b)`; a first coefficient other than 1 that cannot be taken out, as
 * in `2x + 1`, becomes `ax + b`.
 */
const slotOf = (multiplier: number, body: Poly, names: readonly string[]) => {
  const size = body.length - 1;

  if (size === 0) {
    return { tex: names[0] ?? "", values: [multiplier] };
  }

  if (body[0] !== 1) {
    return {
      tex: body
        .map((_k, index) => `${names[index] ?? ""}${power(size - index)}`)
        .join(" + "),
      values: body.map((k) => k * multiplier),
    };
  }

  const outer = multiplier === 1 ? [] : [multiplier];

  const inner = [
    power(size),
    ...body
      .slice(1)
      .map(
        (_k, index) =>
          `${names[index + outer.length] ?? ""}${power(size - 1 - index)}`
      ),
  ].join(" + ");

  return {
    tex: outer.length === 0 ? inner : `${names[0] ?? ""}(${inner})`,
    values: [...outer, ...body.slice(1)],
  };
};

/** What a problem with a reduced result shows and asks. */
interface Answer {
  readonly pattern: readonly Block[];
  readonly steps: readonly StepSpec[];
}

/** The form of the reduced result and the steps that ask its numbers. */
const answerOf = (ratio: Ratio): Answer => {
  const low = lowest(ratio);
  const noBottom = low.bottom.length === 1 && low.m === 1;

  if (low.bottom.length === 1 && low.top.length === 1) {
    return { pattern: [], steps: [ask("Risultato", tidy(low.k / low.m))] };
  }

  const top = slotOf(low.k, low.top, LETTERS);
  const bottom = slotOf(low.m, low.bottom, LETTERS.slice(top.values.length));
  const values = noBottom ? top.values : [...top.values, ...bottom.values];

  return {
    pattern: [
      text("Forma del risultato."),
      formula(noBottom ? top.tex : `\\frac{${top.tex}}{${bottom.tex}}`),
    ],
    steps: values.map((value, index) =>
      ask(`${LETTERS[index] ?? ""} =`, value)
    ),
  };
};

/** Adds a trap to one step of a list. */
const trapped = (
  steps: readonly StepSpec[],
  at: number,
  trap: TrapSpec
): readonly StepSpec[] =>
  steps.map((step, index) => (index === at ? { ...step, trap } : step));

/** One fraction of a sum, or a whole term when it has no denominator. */
interface Addend {
  readonly sign: 1 | -1;
  readonly top: Poly;
  readonly bottom: Side;
}

const more = (top: Poly, bottom: Side = []): Addend => ({
  bottom,
  sign: 1,
  top,
});

const less = (top: Poly, bottom: Side = []): Addend => ({
  bottom,
  sign: -1,
  top,
});

const sumTex = (addends: readonly Addend[]): string => {
  if (addends.length === 0) {
    return "0";
  }

  return addends
    .map((addend, index) => {
      const body =
        addend.bottom.length === 0
          ? polyTex(addend.top)
          : `\\frac{${polyTex(addend.top)}}{${sideTex(addend.bottom)}}`;

      if (index === 0) {
        return addend.sign === 1 ? body : `-${body}`;
      }

      return addend.sign === 1 ? ` + ${body}` : ` - ${body}`;
    })
    .join("");
};

/** The factors of the least common denominator. */
const commonBottom = (addends: readonly Addend[]): readonly Poly[] =>
  lcmFactors(addends.map((addend) => addend.bottom.flat()));

/**
 * The numerator of the sum over the common denominator. With `slip`, the
 * minus in front of a fraction reaches only the first term of its numerator.
 */
const numeratorOver = (
  addends: readonly Addend[],
  common: readonly Poly[],
  slip = false
): Poly => {
  let total: Poly = [0];

  for (const addend of addends) {
    const top =
      slip && addend.sign === -1
        ? addend.top.map((k, index) => (index === 0 ? k : -k))
        : addend.top;

    total = plus(
      total,
      scale(times(top, cofactor(common, addend.bottom.flat())), addend.sign)
    );
  }

  return total;
};

// ---------------------------------------------------------------------------

/** A common factor `k·x^m·y^n` and the terms left in the bracket, each as `[k, ...exponents]`. */
interface Extraction {
  readonly letters: readonly string[];
  readonly factor: readonly number[];
  readonly inside: readonly (readonly number[])[];
}

const ORDINALS = ["Primo", "Secondo", "Terzo"] as const;

const extraction = (entry: Extraction): Problem => {
  const [k = 1, ...powers] = entry.factor;

  const expanded = entry.inside.map(([coefficient = 1, ...inner]) => ({
    k: k * coefficient,
    powers: entry.letters.map(
      (_letter, index) => (powers[index] ?? 0) + (inner[index] ?? 0)
    ),
  }));

  const exponentSteps = powers.every((value) => value === 0)
    ? []
    : entry.letters.map((letter, index) =>
        ask(`Esponente di ${letter} nel fattore raccolto`, powers[index] ?? 0, {
          trap: {
            misconceptionId: ESPONENTE_ALTO,
            value: Math.max(...expanded.map((term) => term.powers[index] ?? 0)),
          },
        })
      );

  const coefficientSteps = entry.inside.map(
    ([coefficient = 1, ...inner], index) =>
      ask(
        `${ORDINALS[index] ?? ""} coefficiente nella parentesi`,
        coefficient,
        Math.abs(coefficient) === 1 && inner.every((value) => value === 0)
          ? { trap: { misconceptionId: UNO_SPARITO, value: 0 } }
          : {}
      )
  );

  return {
    prompt: [
      text("Raccogli il fattore comune più grande, con coefficiente positivo."),
      formula(
        termsTex(
          expanded.map((term): Monomial => [
            term.k,
            entry.letters
              .map((letter, index) => power(term.powers[index] ?? 0, letter))
              .join(""),
          ])
        )
      ),
    ],
    steps: [
      ask("Coefficiente del fattore raccolto", k),
      ...exponentSteps,
      ...coefficientSteps.slice(exponentSteps.length - 3),
    ],
  };
};

const LX = ["x"] as const;
const LXY = ["x", "y"] as const;

const raccoglimento = skill({
  after: ["mat.l.monomio-per-polinomio"],
  contains: [["mat.l.mcd-monomi", 0.5]],
  example: {
    prompt: [formula("12x^{4} - 18x^{3} + 6x^{2}")],
    steps: [
      [
        text(
          "Il MCD dei coefficienti 12, 18 e 6 è 6. L’esponente più basso di x è 2. Il fattore da raccogliere è 6x²."
        ),
      ],
      [
        text("Dividi ogni termine per 6x²."),
        formula(
          "12x^{4} \\div 6x^{2} = 2x^{2} \\qquad 18x^{3} \\div 6x^{2} = 3x \\qquad 6x^{2} \\div 6x^{2} = 1"
        ),
      ],
      [
        text("Scrivi il fattore davanti e i quozienti nella parentesi."),
        formula("12x^{4} - 18x^{3} + 6x^{2} = 6x^{2}(2x^{2} - 3x + 1)"),
      ],
    ],
  },
  id: RACCOGLIMENTO,
  lesson: [
    text(
      "Scomporre un polinomio vuol dire scriverlo come prodotto di fattori. È il contrario di moltiplicare."
    ),
    text(
      "Il primo metodo è il raccoglimento totale. Serve quando tutti i termini hanno un fattore in comune."
    ),
    formula("6x^{3} + 9x^{2} = 3x^{2}(2x + 3)"),
    text(
      "Il fattore da raccogliere è il MCD dei termini. Come coefficiente ha il MCD dei coefficienti. Ha solo le lettere presenti in tutti i termini, ciascuna con l’esponente più basso."
    ),
    text(
      "Nella parentesi va ogni termine diviso per il fattore raccolto. Qui 6x³ ÷ 3x² = 2x e 9x² ÷ 3x² = 3."
    ),
    text(
      "Errore tipico: quando un termine è uguale al fattore raccolto, nella parentesi resta 1, non 0."
    ),
    formula("5x^{2} + 5x = 5x(x + 1)"),
    text(
      "Controlla sempre moltiplicando: devi ritrovare il polinomio di partenza."
    ),
  ],
  misconceptions: [
    {
      answer: 1,
      description:
        "Quando un termine è uguale al fattore raccolto, nella parentesi scrivi 0 invece di 1",
      id: UNO_SPARITO,
      note: "Un termine diviso per se stesso dà 1. In 7x² + 7x = 7x(x + c) il secondo termine è 7x ÷ 7x = 1.",
      question: "7x² + 7x = 7x(x + c). Quanto vale c?",
    },
    {
      answer: 2,
      description:
        "Raccogli la lettera con l’esponente più alto invece che con il più basso",
      id: ESPONENTE_ALTO,
      note: "Si può raccogliere solo ciò che sta in tutti i termini: l’esponente più basso. In x⁵ + x² si raccoglie x².",
      question:
        "Raccogli il fattore comune in x⁵ + x². Che esponente ha la x nel fattore raccolto?",
    },
  ],
  needs: ["mat.l.mcd-monomi", "mat.l.monomi-divisione"],
  problems: ramp<Extraction>(
    [
      {
        factor: [3, 0],
        inside: [
          [1, 1],
          [2, 0],
        ],
        letters: LX,
      },
      {
        factor: [5, 0],
        inside: [
          [2, 1],
          [-3, 0],
        ],
        letters: LX,
      },
      {
        factor: [1, 1],
        inside: [
          [1, 1],
          [4, 0],
        ],
        letters: LX,
      },
      {
        factor: [2, 1],
        inside: [
          [1, 1],
          [3, 0],
        ],
        letters: LX,
      },
      {
        factor: [3, 2],
        inside: [
          [1, 1],
          [1, 0],
        ],
        letters: LX,
      },
      {
        factor: [4, 2],
        inside: [
          [2, 1],
          [-3, 0],
        ],
        letters: LX,
      },
      {
        factor: [5, 1],
        inside: [
          [1, 2],
          [-2, 1],
          [3, 0],
        ],
        letters: LX,
      },
      {
        factor: [2, 1, 1],
        inside: [
          [1, 1, 0],
          [3, 0, 1],
        ],
        letters: LXY,
      },
      {
        factor: [6, 2],
        inside: [
          [2, 2],
          [-1, 1],
          [1, 0],
        ],
        letters: LX,
      },
      {
        factor: [3, 2, 1],
        inside: [
          [2, 1, 0],
          [-5, 0, 2],
        ],
        letters: LXY,
      },
      {
        factor: [4, 1, 2],
        inside: [
          [3, 2, 0],
          [-2, 1, 1],
          [1, 0, 0],
        ],
        letters: LXY,
      },
      {
        factor: [7, 2, 3],
        inside: [
          [2, 2, 1],
          [3, 1, 0],
          [-1, 0, 2],
        ],
        letters: LXY,
      },
    ],
    extraction
  ),
  title: "Raccoglimento totale",
  unit: UNIT,
});

/**
 * A product of two binomials to rebuild by grouping. `xy` is
 * (c1·x + p)(c2·y + q); `cubic` is (x² + p)(c2·x + q), where c1 is not used.
 * `order` lists the four terms in the order they are printed.
 */
interface Grouping {
  readonly kind: "xy" | "cubic";
  readonly c1: number;
  readonly p: number;
  readonly c2: number;
  readonly q: number;
  readonly order?: readonly number[];
}

const coefficientTex = (k: number): string => (k === 1 ? "" : String(k));

/** The trap for a negative number written as positive. */
const lostSign = (value: number) =>
  value < 0 ? { trap: { misconceptionId: SEGNO_GRUPPO, value: -value } } : {};

const grouping = (entry: Grouping): Problem => {
  const { c1, c2, p, q } = entry;

  const terms: readonly Monomial[] =
    entry.kind === "xy"
      ? [
          [c1 * c2, "xy"],
          [c1 * q, "x"],
          [c2 * p, "y"],
          [p * q, ""],
        ]
      : [
          [c2, "x^{3}"],
          [q, "x^{2}"],
          [c2 * p, "x"],
          [p * q, ""],
        ];

  const pattern =
    entry.kind === "xy"
      ? `(${coefficientTex(c1)}x + p)(${coefficientTex(c2)}y + q)`
      : `(x^{2} + p)(${coefficientTex(c2)}x + q)`;

  const shown = (entry.order ?? [0, 1, 2, 3]).flatMap((index) => {
    const term = terms[index];

    return term === undefined ? [] : [term];
  });

  return {
    prompt: [
      text("Scomponi con il raccoglimento parziale. Trova p e q."),
      formula(`${termsTex(shown)} = ${pattern}`),
    ],
    steps: [ask("p =", p, lostSign(p)), ask("q =", q, lostSign(q))],
  };
};

const parziale = skill({
  contains: [[RACCOGLIMENTO, 0.5]],
  example: {
    prompt: [formula("2xy - 6x + 5y - 15")],
    steps: [
      [
        text(
          "Fai due gruppi: i primi due termini e gli ultimi due. Raccogli 2x nel primo gruppo e 5 nel secondo."
        ),
        formula("2x(y - 3) + 5(y - 3)"),
      ],
      [
        text(
          "Le due parentesi sono uguali. Raccogli la parentesi y − 3 come fattore comune."
        ),
        formula("(y - 3)(2x + 5)"),
      ],
      [
        text("Controlla moltiplicando."),
        formula("(y - 3)(2x + 5) = 2xy + 5y - 6x - 15"),
      ],
    ],
  },
  id: PARZIALE,
  lesson: [
    text(
      "Il raccoglimento parziale serve quando non c’è un fattore comune a tutti i termini. Di solito i termini sono quattro."
    ),
    text(
      "Passo 1. Dividi i termini in due gruppi e fai un raccoglimento in ciascun gruppo."
    ),
    formula("xy + 3x + 2y + 6 = x(y + 3) + 2(y + 3)"),
    text(
      "Passo 2. Se le due parentesi sono uguali, la parentesi è un fattore comune. Raccoglila."
    ),
    formula("x(y + 3) + 2(y + 3) = (y + 3)(x + 2)"),
    text(
      "Se le due parentesi non sono uguali, prova a raggruppare i termini in un altro modo."
    ),
    text(
      "Attenzione ai segni. Se nel secondo gruppo raccogli un numero negativo, dentro la parentesi tutti i segni cambiano."
    ),
    formula("xy + 3x - 2y - 6 = x(y + 3) - 2(y + 3) = (y + 3)(x - 2)"),
  ],
  misconceptions: [
    {
      answer: -2,
      description:
        "Raccogli un numero negativo ma poi lo scrivi positivo nel fattore finale",
      id: SEGNO_GRUPPO,
      note: "Nel secondo gruppo −2y − 10 raccogli −2: resta −2(y + 5). Il fattore finale è x − 2, quindi p = −2.",
      question: "xy + 5x − 2y − 10 = (x + p)(y + 5). Quanto vale p?",
    },
  ],
  needs: [RACCOGLIMENTO],
  problems: ramp<Grouping>(
    [
      { c1: 1, c2: 1, kind: "xy", p: 4, q: 2 },
      { c1: 1, c2: 1, kind: "xy", p: 5, q: 1 },
      { c1: 1, c2: 1, kind: "xy", p: -5, q: 2 },
      { c1: 1, c2: 1, kind: "cubic", p: 3, q: 2 },
      { c1: 1, c2: 1, kind: "xy", p: 3, q: -4 },
      { c1: 2, c2: 1, kind: "xy", p: 3, q: 5 },
      { c1: 1, c2: 1, kind: "cubic", p: 5, q: -3 },
      { c1: 1, c2: 1, kind: "xy", p: -3, q: -6 },
      { c1: 3, c2: 2, kind: "xy", p: 2, q: 5 },
      { c1: 1, c2: 2, kind: "cubic", p: 7, q: -1 },
      { c1: 2, c2: 3, kind: "xy", order: [0, 2, 1, 3], p: -5, q: 4 },
      { c1: 4, c2: 5, kind: "xy", order: [3, 1, 0, 2], p: -3, q: -2 },
    ],
    grouping
  ),
  title: "Raccoglimento parziale",
  unit: UNIT,
});

/** (m·x^half)² − (n·y)²: `half` is the exponent of x in the base, `second` adds the letter y. */
interface Squares {
  readonly m: number;
  readonly n: number;
  readonly half?: number;
  readonly second?: boolean;
}

const squares = ({ m, n, half = 1, second = false }: Squares): Problem => {
  const y = second ? "y" : "";
  const lead = m === 1 ? "" : "a";
  const base = half === 1 ? "x" : "x^{n}";

  const left = termsTex([
    [m * m, power(2 * half)],
    [-n * n, second ? "y^{2}" : ""],
  ]);

  return {
    prompt: [
      text(
        `Scomponi e trova i numeri, con ${m === 1 ? "b > 0" : "a > 0 e b > 0"}.`
      ),
      formula(`${left} = (${lead}${base} - b${y})(${lead}${base} + c${y})`),
    ],
    steps: [
      ...(m === 1
        ? []
        : [
            ask("a =", m, {
              trap: { misconceptionId: RADICE_COEFFICIENTE, value: m * m },
            }),
          ]),
      ...(half === 1 ? [] : [ask("n =", half)]),
      ask("b =", n),
      ask("c =", n, { trap: { misconceptionId: STESSO_SEGNO, value: -n } }),
    ],
  };
};

const differenza = skill({
  example: {
    prompt: [formula("36x^{2} - 25")],
    steps: [
      [
        text(
          "Sono due quadrati con il meno in mezzo. Trova le basi: 36x² è il quadrato di 6x, 25 è il quadrato di 5."
        ),
        formula("36x^{2} - 25 = (6x)^{2} - 5^{2}"),
      ],
      [
        text("Scrivi la somma delle basi per la loro differenza."),
        formula("(6x + 5)(6x - 5)"),
      ],
    ],
  },
  id: DIFFERENZA,
  lesson: [
    text("Conosci già il prodotto notevole «somma per differenza»."),
    formula("(a + b)(a - b) = a^{2} - b^{2}"),
    text(
      "Letto da destra a sinistra è una regola per scomporre. Una differenza di due quadrati è uguale alla somma delle basi per la loro differenza."
    ),
    formula("a^{2} - b^{2} = (a + b)(a - b)"),
    text(
      "Per trovare le basi fai la radice quadrata di ogni termine. Per una potenza di x l’esponente si dimezza: la base di x⁶ è x³."
    ),
    formula("4x^{2} - 9 = (2x)^{2} - 3^{2} = (2x + 3)(2x - 3)"),
    text(
      "Errore tipico: scrivere (a − b)². È sbagliato, perché (a − b)² contiene anche il doppio prodotto. I due fattori hanno segni opposti: uno con il più, uno con il meno."
    ),
    text(
      "La somma di due quadrati, come x² + 9, non si scompone con i numeri reali."
    ),
  ],
  misconceptions: [
    {
      answer: 5,
      description:
        "Scrivi a² − b² come (a − b)², con lo stesso segno nei due fattori",
      id: STESSO_SEGNO,
      note: "I due fattori sono la somma e la differenza delle basi: x² − 25 = (x − 5)(x + 5). Invece (x − 5)² = x² − 10x + 25.",
      question: "x² − 25 = (x − 5)(x + c). Quanto vale c?",
    },
    {
      answer: 3,
      description:
        "Nella base lasci il coefficiente com’è, senza farne la radice quadrata",
      id: RADICE_COEFFICIENTE,
      note: "La base di 9x² è 3x, perché (3x)² = 9x². Anche del coefficiente si fa la radice.",
      question: "9x² − 4 = (ax − 2)(ax + 2), con a positivo. Quanto vale a?",
    },
  ],
  needs: ["mat.l.somma-per-differenza", "mat.p.radice-quadrata"],
  problems: ramp<Squares>(
    [
      { m: 1, n: 3 },
      { m: 1, n: 5 },
      { m: 1, n: 1 },
      { m: 1, n: 10 },
      { m: 2, n: 3 },
      { m: 3, n: 1 },
      { m: 5, n: 4 },
      { m: 1, n: 7, second: true },
      { half: 2, m: 1, n: 6 },
      { m: 4, n: 9, second: true },
      { m: 7, n: 12 },
      { half: 3, m: 3, n: 8 },
    ],
    squares
  ),
  title: "Differenza di quadrati",
  unit: UNIT,
});

/** The expansion of (m·x + n)² or (m·x + n·y)², to be recognised. */
const binomialSquare = (m: number, n: number, second = false): Problem => {
  const y = second ? "y" : "";

  const left = termsTex([
    [m * m, "x^{2}"],
    [2 * m * n, `x${y}`],
    [n * n, second ? "y^{2}" : ""],
  ]);

  const slip =
    n < 0 ? { trap: { misconceptionId: SEGNO_BINOMIO, value: -n } } : {};

  if (m === 1 && !second) {
    return {
      prompt: [
        text("Il trinomio è il quadrato di un binomio. Trova a."),
        formula(`${left} = (x + a)^{2}`),
      ],
      steps: [ask("a =", n, slip)],
    };
  }

  return {
    prompt: [
      text(
        "Il trinomio è il quadrato di un binomio. Trova i numeri, con a > 0."
      ),
      formula(`${left} = (ax + b${y})^{2}`),
    ],
    steps: [ask("a =", m), ask("b =", n, slip)],
  };
};

/** x² + 2n·x + c: the learner finds the square that is missing. */
const missingSquare = (n: number): Problem => ({
  prompt: [
    text("Quale numero c rende il trinomio il quadrato di un binomio?"),
    formula(
      termsTex([
        [1, "x^{2}"],
        [2 * n, "x"],
        [1, "c"],
      ])
    ),
  ],
  steps: [ask("c =", n * n)],
});

/** m²x² + k·x + n²: the learner finds the double product that is missing. */
const missingDouble = (m: number, n: number): Problem => ({
  prompt: [
    text(
      "Quale numero positivo k rende il trinomio il quadrato di un binomio?"
    ),
    formula(
      termsTex([
        [m * m, "x^{2}"],
        [1, "kx"],
        [n * n, ""],
      ])
    ),
  ],
  steps: [
    ask("k =", 2 * m * n, {
      trap: { misconceptionId: SENZA_DOPPIO, value: m * n },
    }),
  ],
});

const quadrato = skill({
  example: {
    prompt: [formula("4x^{2} - 28x + 49")],
    steps: [
      [
        text(
          "Cerca i due quadrati: 4x² è il quadrato di 2x, 49 è il quadrato di 7. Le basi sono 2x e 7."
        ),
      ],
      [
        text("Calcola il doppio prodotto delle basi."),
        formula("2 \\cdot 2x \\cdot 7 = 28x"),
      ],
      [
        text(
          "È il termine rimasto, a parte il segno. Il segno è meno, quindi il binomio è una differenza."
        ),
        formula("4x^{2} - 28x + 49 = (2x - 7)^{2}"),
      ],
    ],
  },
  id: QUADRATO,
  lesson: [
    text("Conosci già il quadrato di un binomio."),
    formula("(a + b)^{2} = a^{2} + 2ab + b^{2}"),
    text(
      "Letta da destra a sinistra, la formula scompone un trinomio. Prima però devi riconoscerlo: due termini sono quadrati, il terzo è il doppio prodotto delle basi."
    ),
    formula(
      "x^{2} + 6x + 9 = x^{2} + 2 \\cdot x \\cdot 3 + 3^{2} = (x + 3)^{2}"
    ),
    text(
      "Controllo in tre passi. 1: trova le due basi, con la radice dei due quadrati. 2: calcola il doppio prodotto delle basi. 3: confrontalo con il termine rimasto."
    ),
    text(
      "I due quadrati hanno sempre il segno più. Se il doppio prodotto ha il segno meno, il binomio è una differenza."
    ),
    formula("x^{2} - 10x + 25 = (x - 5)^{2}"),
    text(
      "Se il termine rimasto non è il doppio prodotto, il trinomio non è un quadrato. Esempio: x² + 5x + 9 non lo è, perché 2 · x · 3 = 6x."
    ),
  ],
  misconceptions: [
    {
      answer: -4,
      description:
        "Non guardi il segno del doppio prodotto e scrivi sempre una somma",
      id: SEGNO_BINOMIO,
      note: "Il termine −8x è negativo, quindi il binomio è una differenza: x² − 8x + 16 = (x − 4)², cioè a = −4.",
      question: "x² − 8x + 16 = (x + a)². Quanto vale a?",
    },
    {
      answer: 12,
      description: "Dimentichi il 2 del doppio prodotto",
      id: SENZA_DOPPIO,
      note: "Il termine di mezzo è il doppio prodotto delle basi. Le basi sono x e 6: 2 · x · 6 = 12x.",
      question:
        "Per quale numero positivo k il trinomio x² + kx + 36 è il quadrato di un binomio?",
    },
  ],
  needs: ["mat.l.quadrato-binomio", "mat.p.radice-quadrata"],
  problems: ramp(
    [
      binomialSquare(1, 3),
      binomialSquare(1, 5),
      binomialSquare(1, -2),
      missingDouble(1, 4),
      binomialSquare(1, -7),
      missingSquare(5),
      binomialSquare(2, 3),
      binomialSquare(3, -1),
      missingDouble(3, 2),
      missingSquare(-6),
      binomialSquare(5, -2),
      binomialSquare(3, 4, true),
      binomialSquare(4, -5, true),
    ],
    same
  ),
  title: "Riconoscere il quadrato di un binomio",
  unit: UNIT,
});

const trinomio = skill({
  after: [QUADRATO],
  example: {
    prompt: [formula("x^{2} - 2x - 24")],
    steps: [
      [
        text(
          "Cerca due numeri con prodotto −24 e somma −2. Il prodotto è negativo: i due numeri hanno segni opposti."
        ),
      ],
      [
        text(
          "Coppie con prodotto 24: 1 e 24, 2 e 12, 3 e 8, 4 e 6. Solo 4 e 6 hanno differenza 2."
        ),
      ],
      [
        text(
          "La somma è negativa, quindi il più grande prende il meno: i numeri sono 4 e −6."
        ),
        formula("4 + (-6) = -2 \\qquad 4 \\cdot (-6) = -24"),
      ],
      [
        text("Scrivi i due fattori."),
        formula("x^{2} - 2x - 24 = (x + 4)(x - 6)"),
      ],
    ],
  },
  id: TRINOMIO,
  lesson: [
    text("Moltiplica due binomi che cominciano con x."),
    formula("(x + a)(x + b) = x^{2} + (a + b)x + ab"),
    text(
      "Il coefficiente di x è la somma dei due numeri. Il termine noto è il loro prodotto."
    ),
    text(
      "Per scomporre x² + sx + p cerca quindi due numeri con somma s e prodotto p."
    ),
    formula(
      "x^{2} + 7x + 10 = (x + 2)(x + 5) \\qquad 2 + 5 = 7 \\quad 2 \\cdot 5 = 10"
    ),
    text(
      "Parti dal prodotto. Se p è positivo i due numeri hanno lo stesso segno, quello di s. Se p è negativo hanno segni opposti, e il più grande in valore assoluto ha il segno di s."
    ),
    formula(
      "x^{2} - 7x + 12 = (x - 3)(x - 4) \\qquad x^{2} + 2x - 15 = (x - 3)(x + 5)"
    ),
    text(
      "Errore tipico: invertire i segni. I due numeri trovati entrano nei fattori così come sono, con il loro segno."
    ),
  ],
  misconceptions: [
    {
      answer: 4,
      description:
        "Trovi i due numeri giusti ma li scrivi nei fattori con il segno cambiato",
      id: SEGNI_INVERTITI,
      note: "I numeri con somma 9 e prodotto 20 sono 4 e 5. Entrano nei fattori senza cambiare segno: (x + 4)(x + 5).",
      question: "x² + 9x + 20 = (x + a)(x + b), con a ≤ b. Quanto vale a?",
    },
  ],
  needs: ["mat.l.polinomio-per-polinomio"],
  problems: ramp(
    [
      [1, 2],
      [2, 3],
      [1, 5],
      [2, 6],
      [-3, -2],
      [-5, -1],
      [-2, 5],
      [-6, 1],
      [-4, 7],
      [-8, -3],
      [-9, 4],
      [-12, 5],
      [-9, 8],
    ] as const,
    ([a, b]) => ({
      prompt: [
        text("Scomponi il trinomio. Trova a e b, con a ≤ b."),
        formula(`${polyTex(times(lin(a), lin(b)))} = (x + a)(x + b)`),
      ],
      steps: [
        ask("a =", a, {
          trap: { misconceptionId: SEGNI_INVERTITI, value: -b },
        }),
        ask("b =", b, {
          trap: { misconceptionId: SEGNI_INVERTITI, value: -a },
        }),
      ],
    })
  ),
  title: "Il trinomio con somma e prodotto",
  unit: UNIT,
});

const cubi = skill({
  after: ["mat.l.cubo-binomio", DIFFERENZA],
  example: {
    prompt: [formula("8x^{3} - 125")],
    steps: [
      [
        text(
          "Trova le basi con la radice cubica: 8x³ è il cubo di 2x, 125 è il cubo di 5."
        ),
        formula("8x^{3} - 125 = (2x)^{3} - 5^{3}"),
      ],
      [
        text("Primo fattore: la differenza delle basi, come nel polinomio."),
        formula("2x - 5"),
      ],
      [
        text(
          "Secondo fattore: quadrato della prima base, prodotto delle basi con il segno opposto, quadrato della seconda base."
        ),
        formula("(2x)^{2} + 2x \\cdot 5 + 5^{2} = 4x^{2} + 10x + 25"),
      ],
      [
        text("Scrivi il prodotto."),
        formula("8x^{3} - 125 = (2x - 5)(4x^{2} + 10x + 25)"),
      ],
    ],
  },
  id: CUBI,
  lesson: [
    text(
      "La somma e la differenza di due cubi si scompongono con due formule."
    ),
    formula("a^{3} + b^{3} = (a + b)(a^{2} - ab + b^{2})"),
    formula("a^{3} - b^{3} = (a - b)(a^{2} + ab + b^{2})"),
    text(
      "Il primo fattore ha lo stesso segno del polinomio. Nel secondo fattore il prodotto ab ha il segno opposto. I due quadrati hanno sempre il più."
    ),
    formula("x^{3} + 8 = x^{3} + 2^{3} = (x + 2)(x^{2} - 2x + 4)"),
    text(
      "Le basi si trovano con la radice cubica. Per una potenza di x l’esponente si divide per 3."
    ),
    text(
      "Il secondo fattore si chiama falso quadrato. Somiglia al quadrato di un binomio, ma il prodotto delle basi non è doppio. Non si scompone più."
    ),
    text(
      "Errori tipici: sbagliare il segno del prodotto ab, oppure scrivere 2ab come nel quadrato di un binomio."
    ),
  ],
  misconceptions: [
    {
      answer: -3,
      description:
        "Nel secondo fattore dai al prodotto delle basi lo stesso segno del primo fattore",
      id: CUBI_SEGNO,
      note: "Nel falso quadrato il prodotto delle basi ha il segno opposto a quello del primo fattore: x³ + 27 = (x + 3)(x² − 3x + 9).",
      question: "x³ + 27 = (x + 3)(x² + bx + 9). Quanto vale b?",
    },
    {
      answer: 2,
      description:
        "Nel secondo fattore scrivi il doppio prodotto, come nel quadrato di un binomio",
      id: CUBI_DOPPIO,
      note: "Nel falso quadrato il prodotto delle basi è semplice, non doppio: x³ − 8 = (x − 2)(x² + 2x + 4).",
      question: "x³ − 8 = (x − 2)(x² + bx + 4). Quanto vale b?",
    },
  ],
  needs: ["mat.p.radice-cubica"],
  problems: ramp(
    [
      [1, 1, "sign"],
      [1, -1, "double"],
      [1, -2, "sign"],
      [1, 3, "double"],
      [1, -4, "sign"],
      [1, 5, "double"],
      [2, 1, "sign"],
      [2, -3, "double"],
      [3, 2, "sign"],
      [1, -10, "double"],
      [4, -5, "sign"],
      [5, 2, "double"],
      [3, -4, "sign"],
    ] as const,
    ([k, n, slip]) => ({
      prompt: [
        text(
          k === 1
            ? "Scomponi e trova i numeri."
            : "Scomponi e trova i numeri, con k > 0."
        ),
        formula(
          `${termsTex([
            [k ** 3, "x^{3}"],
            [n ** 3, ""],
          ])} = ${k === 1 ? "(x + a)(x^{2} + bx + c)" : "(kx + a)(k^{2}x^{2} + bx + c)"}`
        ),
      ],
      steps: [
        ...(k === 1 ? [] : [ask("k =", k)]),
        ask("a =", n),
        ask("b =", -k * n, {
          trap:
            slip === "sign"
              ? { misconceptionId: CUBI_SEGNO, value: k * n }
              : { misconceptionId: CUBI_DOPPIO, value: -2 * k * n },
        }),
        ask("c =", n * n),
      ],
    })
  ),
  title: "Somma e differenza di cubi",
  unit: UNIT,
});

/** The part of a factoring that is left after the common factor: its factors, its printed form and its numbers. */
interface Core {
  readonly factors: readonly Poly[];
  readonly pattern: string;
  readonly note: string;
  readonly asks: readonly (readonly [letter: string, value: number])[];
}

/** A common factor k·x^exponent taken out first, then the core. */
interface Combined extends Core {
  readonly k?: number;
  readonly exponent?: number;
}

const difference = (b: number): Core => ({
  asks: [["b", b]],
  factors: [lin(-b), lin(b)],
  note: ", con b > 0",
  pattern: "(x - b)(x + b)",
});

const square = (a: number): Core => ({
  asks: [["a", a]],
  factors: [lin(a), lin(a)],
  note: "",
  pattern: "(x + a)^{2}",
});

const pair = (a: number, b: number): Core => ({
  asks: [
    ["a", a],
    ["b", b],
  ],
  factors: [lin(a), lin(b)],
  note: ", con a ≤ b",
  pattern: "(x + a)(x + b)",
});

const fourth = (b: number): Core => ({
  asks: [
    ["a", b * b],
    ["b", b],
  ],
  factors: [[1, 0, b * b], lin(-b), lin(b)],
  note: ", con b > 0",
  pattern: "(x^{2} + a)(x - b)(x + b)",
});

const biquadratic = (a: number, b: number): Core => ({
  asks: [
    ["a", a],
    ["b", b],
  ],
  factors: [lin(-a), lin(a), lin(-b), lin(b)],
  note: ", con 0 < a < b",
  pattern: "(x - a)(x + a)(x - b)(x + b)",
});

const grouped = (a: number, b: number): Core => ({
  asks: [
    ["a", a],
    ["b", b],
  ],
  factors: [lin(a), lin(-b), lin(b)],
  note: ", con b > 0",
  pattern: "(x + a)(x - b)(x + b)",
});

const combined = ({ k = 1, exponent = 0, ...core }: Combined): Problem => {
  const poly = productAll([[k], ...repeated(X, exponent), ...core.factors]);
  const outer = `${k === 1 ? "" : "k"}${exponent === 0 ? "" : "x^{n}"}`;

  return {
    prompt: [
      text(`Scomponi fino in fondo e trova i numeri${core.note}.`),
      formula(`${polyTex(poly)} = ${outer}${core.pattern}`),
    ],
    steps: [
      ...(k === 1 ? [] : [ask("k =", k)]),
      ...(exponent === 0 ? [] : [ask("n =", exponent)]),
      ...core.asks.map(([letter, value]) => ask(`${letter} =`, value)),
    ],
  };
};

const combinata = skill({
  after: [CUBI],
  contains: [
    [RACCOGLIMENTO, 0.5],
    [DIFFERENZA, 0.5],
    [TRINOMIO, 0.4],
  ],
  example: {
    prompt: [formula("3x^{3} + 6x^{2} - 24x")],
    steps: [
      [
        text("Primo passo: raccoglimento totale. Tutti i termini hanno 3x."),
        formula("3x(x^{2} + 2x - 8)"),
      ],
      [
        text(
          "Nella parentesi restano tre termini. Non è un quadrato: prova con somma e prodotto. Somma 2, prodotto −8: i numeri sono 4 e −2."
        ),
        formula("x^{2} + 2x - 8 = (x + 4)(x - 2)"),
      ],
      [
        text("Nessun fattore si scompone ancora. Scrivi il risultato."),
        formula("3x^{3} + 6x^{2} - 24x = 3x(x + 4)(x - 2)"),
      ],
    ],
  },
  id: COMBINATA,
  lesson: [
    text(
      "Spesso una sola regola non basta. Scomporre fino in fondo vuol dire continuare finché nessun fattore si scompone più."
    ),
    text(
      "Passo 1. Fai sempre per primo il raccoglimento totale, se c’è un fattore comune."
    ),
    text(
      "Passo 2. Conta i termini di ciò che resta. Due termini: differenza di quadrati, somma o differenza di cubi. Tre termini: quadrato di binomio, oppure somma e prodotto. Quattro termini: raccoglimento parziale."
    ),
    text(
      "Passo 3. Riguarda ogni fattore trovato. Se si scompone ancora, ripeti."
    ),
    formula("2x^{3} - 8x = 2x(x^{2} - 4) = 2x(x - 2)(x + 2)"),
    formula("x^{4} - 1 = (x^{2} + 1)(x^{2} - 1) = (x^{2} + 1)(x - 1)(x + 1)"),
    text(
      "Errore tipico: fermarsi troppo presto. In x⁴ − 1 il fattore x² − 1 è ancora una differenza di quadrati. Invece x² + 1 è una somma di quadrati e non si scompone."
    ),
  ],
  needs: [RACCOGLIMENTO, PARZIALE, DIFFERENZA, QUADRATO, TRINOMIO],
  problems: ramp<Combined>(
    [
      { ...difference(3), k: 2 },
      { ...square(2), k: 3 },
      { ...difference(2), exponent: 1 },
      { ...pair(2, 3), k: 2 },
      { ...difference(5), exponent: 1, k: 3 },
      { ...pair(-4, 1), exponent: 2 },
      { ...square(-3), exponent: 1, k: 5 },
      fourth(2),
      grouped(2, 3),
      { ...pair(-6, 2), k: -2 },
      biquadratic(2, 3),
      { ...fourth(3), exponent: 1, k: 2 },
    ],
    combined
  ),
  title: "Scomposizioni in più passi",
  unit: UNIT,
});

/** An equation «product = 0». `open` prints the product multiplied out. */
interface Zeroed {
  readonly factors: readonly Poly[];
  readonly open?: boolean;
}

const zeroed = ({ factors, open = false }: Zeroed): Problem => {
  const roots = sorted(factors.flatMap(zerosOf));
  const first = roots[0] ?? 0;
  const last = roots.at(-1) ?? 0;
  const lost = open && roots.includes(0);

  const smallest = ask("Soluzione più piccola", first, {
    trap:
      lost && first === 0
        ? { misconceptionId: ZERO_PERSO, value: roots[1] ?? 0 }
        : { misconceptionId: FATTORE_SEGNO, value: -last },
  });

  const largest = ask("Soluzione più grande", last, {
    trap:
      lost && last === 0
        ? { misconceptionId: ZERO_PERSO, value: roots.at(-2) ?? 0 }
        : { misconceptionId: FATTORE_SEGNO, value: -first },
  });

  const count = ask(
    "Quante soluzioni diverse ha?",
    roots.length,
    lost
      ? { trap: { misconceptionId: ZERO_PERSO, value: roots.length - 1 } }
      : {}
  );

  const steps =
    roots.length === 2 ? [smallest, largest] : [count, smallest, largest];

  return {
    prompt: [
      text(
        open
          ? "Scomponi il primo membro, poi risolvi con la legge di annullamento del prodotto."
          : "Risolvi con la legge di annullamento del prodotto."
      ),
      formula(
        `${open ? polyTex(productAll(factors)) : sideTex(each(...factors))} = 0`
      ),
    ],
    steps:
      roots.length === 1
        ? [
            count,
            ask("x =", first, {
              trap: { misconceptionId: FATTORE_SEGNO, value: -first },
            }),
          ]
        : steps,
  };
};

const annullamento = skill({
  contains: [[TRINOMIO, 0.4]],
  example: {
    prompt: [formula("x^{3} - 2x^{2} - 15x = 0")],
    steps: [
      [
        text(
          "Il secondo membro è già 0. Scomponi il primo membro: raccogli x. Non dividere per x."
        ),
        formula("x(x^{2} - 2x - 15) = 0"),
      ],
      [
        text(
          "Scomponi il trinomio: somma −2, prodotto −15. I numeri sono 3 e −5."
        ),
        formula("x(x + 3)(x - 5) = 0"),
      ],
      [
        text("Poni ogni fattore uguale a zero."),
        formula("x = 0 \\qquad x + 3 = 0 \\qquad x - 5 = 0"),
      ],
      [
        text("Le soluzioni sono tre."),
        formula("x = 0 \\qquad x = -3 \\qquad x = 5"),
      ],
    ],
  },
  id: ANNULLAMENTO,
  lesson: [
    text(
      "Un prodotto vale zero solo quando almeno uno dei fattori vale zero. Questa è la legge di annullamento del prodotto."
    ),
    formula(
      "A \\cdot B = 0 \\quad \\text{solo se} \\quad A = 0 \\ \\text{oppure} \\ B = 0"
    ),
    text(
      "Serve per risolvere equazioni di grado superiore al primo. Il secondo membro deve essere 0 e il primo membro deve essere un prodotto."
    ),
    formula("(x - 2)(x + 5) = 0"),
    text(
      "Poni ogni fattore uguale a zero e risolvi. Da x − 2 = 0 ottieni x = 2. Da x + 5 = 0 ottieni x = −5. Le soluzioni sono due."
    ),
    text(
      "Attenzione al segno: la soluzione è il numero che annulla il fattore. Il fattore x + 5 si annulla per x = −5, non per x = 5."
    ),
    text("Se il primo membro non è un prodotto, prima scomponilo."),
    formula(
      "x^{2} - 3x = 0 \\qquad x(x - 3) = 0 \\qquad x = 0 \\ \\text{oppure} \\ x = 3"
    ),
    text(
      "Errore tipico: dividere tutto per x. Così perdi la soluzione x = 0. Non dividere mai per un’espressione che contiene x: raccogli."
    ),
  ],
  misconceptions: [
    {
      answer: -8,
      description:
        "Leggi la soluzione dal fattore senza cambiare il segno: da x + 8 prendi 8",
      id: FATTORE_SEGNO,
      note: "Ogni fattore va posto uguale a zero: x − 3 = 0 dà x = 3, x + 8 = 0 dà x = −8. La più piccola è −8.",
      question: "Qual è la soluzione più piccola di (x − 3)(x + 8) = 0?",
    },
    {
      answer: 2,
      description: "Dividi per x e perdi la soluzione x = 0",
      id: ZERO_PERSO,
      note: "Raccogli: x(x − 7) = 0. I fattori sono due e ognuno dà una soluzione: x = 0 e x = 7.",
      question: "Quante soluzioni ha l’equazione x² − 7x = 0?",
    },
  ],
  needs: [RACCOGLIMENTO, DIFFERENZA, TRINOMIO, "mat.e.due-passi"],
  problems: ramp<Zeroed>(
    [
      { factors: [lin(-2), lin(-5)] },
      { factors: [lin(1), lin(-4)] },
      { factors: [X, lin(-6)] },
      { factors: [lin(3), lin(7)] },
      { factors: [[2, -1], lin(3)] },
      { factors: [X, lin(-5)], open: true },
      { factors: [lin(-4), lin(4)], open: true },
      { factors: [lin(-3), lin(-4)], open: true },
      { factors: [lin(-1), lin(2), lin(-5)] },
      { factors: [lin(4), lin(4)], open: true },
      { factors: [[3], X, lin(4)], open: true },
      { factors: [X, lin(-3), lin(3)], open: true },
      { factors: [[2], lin(-4), lin(3)], open: true },
      { factors: [lin(1), lin(-2), lin(2)], open: true },
    ],
    zeroed
  ),
  title: "La legge di annullamento del prodotto",
  unit: UNIT,
});

const COEFFICIENTS = ["a", "b", "c", "d"] as const;

/** A quotient with letters for the coefficients to find. The first `shown` coefficients are printed. */
const quotientTex = (quotient: Poly, shown: number): string => {
  const size = quotient.length - 1;

  return quotient
    .map((k, index) =>
      index < shown
        ? `${coefficientTex(k)}${power(size - index)}`
        : `${COEFFICIENTS[index - shown] ?? ""}${power(size - index)}`
    )
    .join(" + ");
};

const quotientSteps = (quotient: Poly, shown: number): readonly StepSpec[] =>
  quotient
    .slice(shown)
    .map((k, index) => ask(`${COEFFICIENTS[index] ?? ""} =`, k));

/** A division built backwards: dividend = divisor · quotient + remainder. */
interface Division {
  readonly divisor: Poly;
  readonly quotient: Poly;
  readonly remainder: Poly;
}

const division = (entry: Division): Problem => {
  const dividend = plus(times(entry.divisor, entry.quotient), entry.remainder);
  const result = divideBy(dividend, entry.divisor);
  const [r = 0, s = 0] = padded(result.remainder, entry.divisor.length - 1);
  const flat = entry.divisor.length === 2;

  return {
    prompt: [
      text(
        "Esegui la divisione. Trova i coefficienti del quoziente e il resto."
      ),
      formula(`(${polyTex(dividend)}) \\div (${polyTex(entry.divisor)})`),
      formula(
        `Q(x) = ${quotientTex(result.quotient, 0)} \\qquad ${flat ? "R = r" : "R(x) = rx + s"}`
      ),
    ],
    steps: [
      ...quotientSteps(result.quotient, 0),
      ask("r =", r),
      ...(flat ? [] : [ask("s =", s)]),
    ],
  };
};

const divisione = skill({
  after: ["mat.n.divisione-resto"],
  example: {
    prompt: [formula("(2x^{3} - 3x^{2} + 4x - 5) \\div (x - 2)")],
    steps: [
      [
        text(
          "Dividi i primi termini: 2x³ ÷ x = 2x². Moltiplica 2x² per il divisore e sottrai dal dividendo."
        ),
        formula(
          "(2x^{3} - 3x^{2} + 4x - 5) - (2x^{3} - 4x^{2}) = x^{2} + 4x - 5"
        ),
      ],
      [
        text("Ripeti: x² ÷ x = x. Moltiplica x per il divisore e sottrai."),
        formula("(x^{2} + 4x - 5) - (x^{2} - 2x) = 6x - 5"),
      ],
      [
        text("Ripeti: 6x ÷ x = 6. Moltiplica 6 per il divisore e sottrai."),
        formula("(6x - 5) - (6x - 12) = 7"),
      ],
      [
        text(
          "Il 7 ha grado 0, minore del grado del divisore: è il resto. I termini trovati formano il quoziente."
        ),
        formula("Q(x) = 2x^{2} + x + 6 \\qquad R = 7"),
      ],
    ],
  },
  id: DIVISIONE,
  lesson: [
    text(
      "Dividere due numeri dà un quoziente e un resto: 17 = 5 · 3 + 2. Con i polinomi è lo stesso."
    ),
    formula("A(x) = B(x) \\cdot Q(x) + R(x)"),
    text(
      "A è il dividendo, B il divisore, Q il quoziente, R il resto. Il resto ha grado minore del divisore. Se il resto è 0, A è divisibile per B."
    ),
    text(
      "Prima ordina i due polinomi dalla potenza più alta alla più bassa. Se nel dividendo manca una potenza, scrivila con coefficiente 0."
    ),
    text(
      "Il ciclo ha tre mosse. 1: dividi il primo termine del dividendo per il primo termine del divisore. È un termine del quoziente. 2: moltiplicalo per tutto il divisore. 3: sottrai il risultato dal dividendo."
    ),
    text(
      "Quello che rimane è il nuovo dividendo. Ripeti il ciclo finché il suo grado è minore del grado del divisore: a quel punto è il resto."
    ),
    text(
      "Il grado del quoziente è il grado del dividendo meno il grado del divisore."
    ),
    text(
      "Errore tipico: sbagliare i segni nella sottrazione. Cambia il segno a tutti i termini del prodotto, poi somma."
    ),
    text(
      "Verifica: divisore per quoziente, più il resto, deve ridare il dividendo."
    ),
  ],
  needs: [
    "mat.l.polinomio-per-polinomio",
    "mat.l.monomi-divisione",
    "mat.l.polinomi-somma",
  ],
  problems: ramp<Division>(
    [
      { divisor: [1, 1], quotient: [1, 2], remainder: [0] },
      { divisor: [1, -2], quotient: [1, 5], remainder: [3] },
      { divisor: [1, 3], quotient: [2, -1], remainder: [4] },
      { divisor: [1, -1], quotient: [1, 2, 3], remainder: [0] },
      { divisor: [1, 2], quotient: [1, -3, 1], remainder: [-5] },
      { divisor: [2, 1], quotient: [1, -3], remainder: [2] },
      { divisor: [1, -2], quotient: [1, 2, 4], remainder: [5] },
      { divisor: [1, 0, 1], quotient: [1, 2], remainder: [3] },
      { divisor: [2, -3], quotient: [1, 1, -2], remainder: [1] },
      { divisor: [1, -1, 2], quotient: [2, 1], remainder: [1, -4] },
      { divisor: [3, 2], quotient: [2, -1, 4], remainder: [-3] },
      { divisor: [1, 2, -1], quotient: [3, -2], remainder: [-1, 5] },
    ],
    division
  ),
  title: "Divisione tra polinomi",
  unit: UNIT,
});

/** A division by x − c built backwards. `shown` prints the first coefficient of the quotient. */
interface Synthetic {
  readonly c: number;
  readonly quotient: Poly;
  readonly remainder: number;
  readonly shown?: number;
}

const synthetic = ({
  c,
  quotient,
  remainder,
  shown = 0,
}: Synthetic): Problem => {
  const divisor = lin(-c);
  const dividend = plus(times(divisor, quotient), [remainder]);
  const result = divideBy(dividend, divisor);

  return {
    prompt: [
      text("Dividi con la regola di Ruffini. Trova il quoziente e il resto."),
      formula(`(${polyTex(dividend)}) \\div (${polyTex(divisor)})`),
      formula(`Q(x) = ${quotientTex(result.quotient, shown)} \\qquad R = r`),
    ],
    steps: [
      ...quotientSteps(result.quotient, shown),
      ask("r =", result.remainder[0] ?? 0, {
        trap: { misconceptionId: RUFFINI_SEGNO, value: valueAt(dividend, -c) },
      }),
    ],
  };
};

const ruffini = skill({
  example: {
    prompt: [formula("(2x^{3} + 5x^{2} - 7) \\div (x + 3)")],
    steps: [
      [
        text(
          "Manca il termine in x: il suo coefficiente è 0. I coefficienti sono 2, 5, 0, −7. Il divisore è x + 3, quindi a sinistra va −3."
        ),
      ],
      [
        text(
          "Abbassa il 2. Poi: 2 · (−3) = −6 e 5 − 6 = −1. Poi: −1 · (−3) = 3 e 0 + 3 = 3. Poi: 3 · (−3) = −9 e −7 − 9 = −16."
        ),
        formula(
          "\\begin{array}{r|rrr|r} & 2 & 5 & 0 & -7 \\\\ -3 & & -6 & 3 & -9 \\\\ \\hline & 2 & -1 & 3 & -16 \\end{array}"
        ),
      ],
      [
        text(
          "L’ultimo numero è il resto. Gli altri sono i coefficienti del quoziente, che ha grado 2."
        ),
        formula("Q(x) = 2x^{2} - x + 3 \\qquad R = -16"),
      ],
    ],
  },
  id: RUFFINI,
  lesson: [
    text(
      "La regola di Ruffini è una scorciatoia per dividere un polinomio per un binomio del tipo x − c. Si lavora solo con i coefficienti."
    ),
    text(
      "Passo 1. Scrivi in riga i coefficienti del dividendo ordinato. Per ogni potenza che manca scrivi 0. A sinistra scrivi c, il numero che annulla il divisore."
    ),
    text(
      "Attenzione al segno. Se dividi per x − 2 scrivi 2. Se dividi per x + 2 scrivi −2."
    ),
    text(
      "Passo 2. Abbassa il primo coefficiente. Poi ripeti: moltiplica per c l’ultimo numero scritto sotto, metti il prodotto nella colonna successiva e somma la colonna."
    ),
    text("Esempio: dividi x³ − 4x² + x + 10 per x − 2. Qui c = 2."),
    formula(
      "\\begin{array}{r|rrr|r} & 1 & -4 & 1 & 10 \\\\ 2 & & 2 & -4 & -6 \\\\ \\hline & 1 & -2 & -3 & 4 \\end{array}"
    ),
    text(
      "L’ultimo numero della riga in basso è il resto. Gli altri sono i coefficienti del quoziente, che ha un grado in meno del dividendo."
    ),
    formula("Q(x) = x^{2} - 2x - 3 \\qquad R = 4"),
  ],
  misconceptions: [
    {
      answer: -4,
      description:
        "A sinistra scrivi il numero del divisore senza cambiare segno",
      id: RUFFINI_SEGNO,
      note: "A sinistra va il numero che annulla il divisore. x + 4 si annulla per x = −4, quindi si scrive −4.",
      question: "Dividi con Ruffini per x + 4. Quale numero scrivi a sinistra?",
    },
  ],
  needs: [DIVISIONE],
  problems: ramp<Synthetic>(
    [
      { c: 1, quotient: [1, 3], remainder: 0 },
      { c: 2, quotient: [1, 4], remainder: 1 },
      { c: -1, quotient: [1, -2], remainder: 3 },
      { c: 2, quotient: [1, 1, 3], remainder: 0 },
      { c: -3, quotient: [1, -2, 4], remainder: -1 },
      { c: 1, quotient: [2, -1, 5], remainder: 2 },
      { c: 5, quotient: [1, -4, 2], remainder: -9 },
      { c: -2, quotient: [3, 0, -4], remainder: 6 },
      { c: 3, quotient: [1, 3, 9], remainder: 0 },
      { c: -1, quotient: [2, -2, 1], remainder: -4 },
      { c: 4, quotient: [1, -3, 0, 2], remainder: -7, shown: 1 },
      { c: -2, quotient: [2, 1, -5, 3], remainder: 10, shown: 1 },
      { c: -3, quotient: [1, -3, 9, -27], remainder: 0, shown: 1 },
    ],
    synthetic
  ),
  title: "La regola di Ruffini",
  unit: UNIT,
});

/** The remainder of a division by x − c, read as the value of the polynomial in c. */
const remainderOf = (poly: Poly, c: number): Problem => ({
  prompt: [
    text("Calcola il resto senza eseguire la divisione."),
    formula(`(${polyTex(poly)}) \\div (${polyTex(lin(-c))})`),
  ],
  steps: [
    ask("Resto", valueAt(poly, c), {
      trap: { misconceptionId: RESTO_SEGNO, value: valueAt(poly, -c) },
    }),
  ],
});

/** (x − c) · quotient with one coefficient hidden as k. `at` counts from the highest power. */
const parameter = (c: number, quotient: Poly, at: number): Problem => {
  const poly = times(lin(-c), quotient);
  const size = poly.length - 1;

  return {
    prompt: [
      text(
        `Per quale valore di k il polinomio è divisibile per ${polyPlain(lin(-c)).replace("-", "−")}?`
      ),
      formula(
        termsTex(
          poly.map((k, index): Monomial =>
            index === at
              ? [1, `k${power(size - index)}`]
              : [k, power(size - index)]
          )
        )
      ),
    ],
    steps: [ask("k =", poly[at] ?? 0)],
  };
};

/** A cubic with three whole zeros: (x + a)(x + b)(x + c). */
const threeZeros = (numbers: readonly number[]): Problem => {
  const [a = 0, b = 0, c = 0] = numbers.toSorted(
    (first, second) => first - second
  );

  return {
    prompt: [
      text(
        "Scomponi: cerca uno zero tra i divisori del termine noto, poi dividi con Ruffini. Trova i numeri, con a ≤ b ≤ c."
      ),
      formula(
        `${polyTex(productAll(numbers.map(lin)))} = (x + a)(x + b)(x + c)`
      ),
    ],
    steps: [ask("a =", a), ask("b =", b), ask("c =", c)],
  };
};

/** (x + a) times a quadratic x² + bx + c that has no real zeros. */
const oneZero = (a: number, b: number, c: number): Problem => ({
  prompt: [
    text(
      "Scomponi: cerca uno zero tra i divisori del termine noto, poi dividi con Ruffini. Trova i numeri."
    ),
    formula(`${polyTex(times(lin(a), [1, b, c]))} = (x + a)(x^{2} + bx + c)`),
  ],
  steps: [ask("a =", a), ask("b =", b), ask("c =", c)],
});

/** (x + a)(x + b)(m·x + c): the first coefficient is not 1. */
const leadZeros = (a: number, b: number, m: number, c: number): Problem => ({
  prompt: [
    text(
      "Scomponi: cerca uno zero tra i divisori del termine noto, poi dividi con Ruffini. Trova i numeri, con a ≤ b."
    ),
    formula(
      `${polyTex(productAll([lin(a), lin(b), [m, c]]))} = (x + a)(x + b)(${m}x + c)`
    ),
  ],
  steps: [ask("a =", a), ask("b =", b), ask("c =", c)],
});

const resto = skill({
  contains: [[RUFFINI, 0.6]],
  example: {
    prompt: [formula("x^{3} - 4x^{2} + x + 6")],
    steps: [
      [
        text(
          "Gli zeri interi possibili sono i divisori di 6: 1, −1, 2, −2, 3, −3, 6, −6. Provali uno alla volta."
        ),
        formula("P(1) = 1 - 4 + 1 + 6 = 4 \\qquad P(-1) = -1 - 4 - 1 + 6 = 0"),
      ],
      [
        text(
          "−1 è uno zero: il polinomio è divisibile per x + 1. Dividi con Ruffini, scrivendo −1 a sinistra."
        ),
        formula(
          "\\begin{array}{r|rrr|r} & 1 & -4 & 1 & 6 \\\\ -1 & & -1 & 5 & -6 \\\\ \\hline & 1 & -5 & 6 & 0 \\end{array}"
        ),
      ],
      [
        text("Il quoziente è x² − 5x + 6. Scomponilo con somma e prodotto."),
        formula("x^{2} - 5x + 6 = (x - 2)(x - 3)"),
      ],
      [
        text("Scrivi il prodotto dei tre fattori."),
        formula("x^{3} - 4x^{2} + x + 6 = (x + 1)(x - 2)(x - 3)"),
      ],
    ],
  },
  id: RESTO,
  lesson: [
    text(
      "Teorema del resto. Il resto della divisione di P(x) per x − c è P(c), cioè il valore del polinomio quando al posto di x metti c."
    ),
    formula("R = P(c)"),
    text(
      "Esempio: il resto di x² + 3x + 1 diviso x − 2 è P(2) = 4 + 6 + 1 = 11. Non serve fare la divisione."
    ),
    text(
      "Attenzione al segno: c è il numero che annulla il divisore. Per il divisore x + 2 si calcola P(−2)."
    ),
    text(
      "Conseguenza, detta teorema di Ruffini: P(x) è divisibile per x − c esattamente quando P(c) = 0. In questo caso c si chiama zero del polinomio."
    ),
    text(
      "Questo dà un metodo per scomporre. Trova uno zero c: allora x − c è un fattore. L’altro fattore è il quoziente, che calcoli con Ruffini."
    ),
    text(
      "Dove cercare: se i coefficienti sono interi, gli zeri interi sono divisori del termine noto, positivi o negativi."
    ),
    formula("P(x) = x^{3} - 7x + 6 \\qquad P(1) = 1 - 7 + 6 = 0"),
    formula("x^{3} - 7x + 6 = (x - 1)(x^{2} + x - 6) = (x - 1)(x - 2)(x + 3)"),
  ],
  misconceptions: [
    {
      answer: 6,
      description: "Per il divisore x + c sostituisci c invece di −c",
      id: RESTO_SEGNO,
      note: "Il divisore x + 3 si annulla per x = −3. Il resto è P(−3) = 9 − 3 = 6.",
      question: "Qual è il resto della divisione di x² + x per x + 3?",
    },
  ],
  needs: [RUFFINI, TRINOMIO, "mat.l.lettere"],
  problems: ramp(
    [
      remainderOf([1, 3, -5], 2),
      remainderOf([1, 0, -2, 4], 1),
      remainderOf([2, 1, -3, 1], -1),
      remainderOf([1, -2, 0, 3, -1], -2),
      parameter(2, [1, 3, 1], 2),
      threeZeros([-1, -2, -3]),
      threeZeros([1, -2, 3]),
      oneZero(-2, 1, 3),
      parameter(-3, [2, -1, 4], 3),
      threeZeros([-4, -1, 2]),
      leadZeros(-1, 3, 2, 1),
      oneZero(3, -2, 5),
      threeZeros([-5, 2, 2]),
    ],
    same
  ),
  title: "Teorema del resto e scomposizione con Ruffini",
  unit: UNIT,
});

const NAMES = ["A", "B", "C"] as const;

/** Polynomials given by their factors. `open` prints them multiplied out. */
interface Family {
  readonly polys: readonly (readonly Poly[])[];
  readonly open?: boolean;
}

const family = ({ polys, open = false }: Family): Problem => ({
  prompt: [
    text(
      open
        ? "Scomponi i polinomi, poi calcola MCD e mcm. Scrivili come prodotto di fattori."
        : "Calcola MCD e mcm dei polinomi. Scrivili come prodotto di fattori."
    ),
    formula(
      polys
        .map(
          (factors, index) =>
            `${NAMES[index] ?? ""} = ${open ? polyTex(productAll(factors)) : sideTex(each(...factors))}`
        )
        .join(" \\qquad ")
    ),
  ],
  steps: [
    askFormula("MCD =", plainOf(gcdFactors(polys))),
    askFormula("mcm =", plainOf(lcmFactors(polys))),
  ],
});

const mcdPolinomi = skill({
  after: ["mat.n.mcm"],
  contains: [[COMBINATA, 0.4]],
  example: {
    prompt: [formula("A = 2x^{2} - 2x \\qquad B = 4x^{2} - 8x + 4")],
    steps: [
      [text("Scomponi A: raccogli 2x."), formula("A = 2x(x - 1)")],
      [
        text(
          "Scomponi B: raccogli 4, poi riconosci il quadrato di un binomio."
        ),
        formula("B = 4(x^{2} - 2x + 1) = 4(x - 1)^{2}"),
      ],
      [
        text(
          "MCD: fattori comuni con l’esponente più basso. Tra 2 e 4 il MCD è 2. Il fattore x − 1 è comune, esponente più basso 1. La x sta solo in A."
        ),
        formula("\\text{MCD} = 2(x - 1)"),
      ],
      [
        text(
          "mcm: tutti i fattori con l’esponente più alto. Tra 2 e 4 il mcm è 4."
        ),
        formula("\\text{mcm} = 4x(x - 1)^{2}"),
      ],
    ],
  },
  id: MCD_POLINOMI,
  lesson: [
    text(
      "Per MCD e mcm tra polinomi si fa come con i numeri: prima si scompone tutto in fattori."
    ),
    text(
      "MCD: prendi solo i fattori comuni a tutti i polinomi, ciascuno una volta sola, con l’esponente più basso."
    ),
    text(
      "mcm: prendi tutti i fattori, comuni e non comuni, ciascuno una volta sola, con l’esponente più alto."
    ),
    formula(
      "A = x^{2} - 1 = (x - 1)(x + 1) \\qquad B = x^{2} + 2x + 1 = (x + 1)^{2}"
    ),
    formula("\\text{MCD} = x + 1 \\qquad \\text{mcm} = (x - 1)(x + 1)^{2}"),
    text(
      "Un fattore è una parentesi intera. I fattori x + 1 e x − 1 sono diversi: non hanno niente in comune."
    ),
    text(
      "Per i numeri raccolti vale la regola dei numeri: MCD e mcm dei coefficienti. Se non c’è nessun fattore comune, il MCD è 1."
    ),
    text(
      "Il mcm serve subito: sarà il denominatore comune nella somma di frazioni algebriche."
    ),
  ],
  needs: [COMBINATA, "mat.l.mcd-monomi"],
  problems: ramp<Family>(
    [
      {
        polys: [
          [lin(1), lin(2)],
          [lin(2), lin(3)],
        ],
      },
      {
        polys: [
          [X, lin(-1)],
          [lin(-1), lin(-1)],
        ],
      },
      {
        polys: [
          [[2], lin(3)],
          [[6], lin(3), lin(-1)],
        ],
      },
      {
        polys: [
          [lin(-2), lin(-2), lin(1)],
          [lin(-2), lin(1), lin(1)],
        ],
      },
      {
        open: true,
        polys: [
          [lin(-2), lin(2)],
          [X, lin(2)],
        ],
      },
      {
        open: true,
        polys: [
          [lin(-3), lin(3)],
          [lin(3), lin(3)],
        ],
      },
      {
        open: true,
        polys: [
          [lin(2), lin(3)],
          [lin(2), lin(2)],
        ],
      },
      {
        open: true,
        polys: [
          [[3], lin(-2)],
          [lin(-2), lin(-2)],
        ],
      },
      {
        open: true,
        polys: [
          [lin(-1), lin(1)],
          [lin(-1), lin(-2)],
        ],
      },
      {
        open: true,
        polys: [
          [[2], lin(-2), lin(2)],
          [[4], lin(2)],
        ],
      },
      {
        open: true,
        polys: [
          [X, lin(-1)],
          [lin(-1), lin(-1)],
          [X, lin(-1), lin(1)],
        ],
      },
      {
        open: true,
        polys: [
          [lin(-5), lin(5)],
          [lin(-5), lin(-5)],
          [[2], lin(5)],
        ],
      },
    ],
    family
  ),
  title: "MCD e mcm di polinomi",
  unit: UNIT,
});

/** One or more fractions whose excluded values are asked. `easy` asks only the value. */
interface Existence {
  readonly parts: readonly Addend[];
  readonly easy?: boolean;
}

const existence = ({ parts, easy = false }: Existence): Problem => {
  const excluded = sorted(
    parts.flatMap((part) => part.bottom.flat()).flatMap(zerosOf)
  );

  const harmless = sorted(parts.flatMap((part) => zerosOf(part.top))).filter(
    (value) => !excluded.includes(value)
  );

  const [stray] = harmless;

  const count = ask("Quanti valori di x sono esclusi?", excluded.length, {
    trap: {
      misconceptionId: NUMERATORE,
      value: excluded.length + harmless.length,
    },
  });

  const single = ask(
    "Valore escluso",
    excluded[0] ?? 0,
    stray === undefined
      ? {}
      : { trap: { misconceptionId: NUMERATORE, value: stray } }
  );

  const values =
    excluded.length === 1
      ? [single]
      : [
          ask("Valore escluso più piccolo", excluded[0] ?? 0),
          ask("Valore escluso più grande", excluded.at(-1) ?? 0),
        ];

  return {
    prompt: [text("Trova le condizioni di esistenza."), formula(sumTex(parts))],
    steps: [...(easy ? [] : [count]), ...(excluded.length === 0 ? [] : values)],
  };
};

const condizioni = skill({
  after: ["mat.q.concetto"],
  contains: [[ANNULLAMENTO, 0.5]],
  example: {
    prompt: [formula("\\frac{x + 2}{x^{2} + 3x - 10}")],
    steps: [
      [
        text(
          "Guarda solo il denominatore. Scomponilo: somma 3, prodotto −10. I numeri sono 5 e −2."
        ),
        formula("x^{2} + 3x - 10 = (x + 5)(x - 2)"),
      ],
      [
        text("Ogni fattore deve essere diverso da zero."),
        formula("x + 5 \\neq 0 \\qquad x - 2 \\neq 0"),
      ],
      [
        text("I valori esclusi sono due."),
        formula("\\text{C.E.} \\quad x \\neq -5 \\ \\text{e} \\ x \\neq 2"),
      ],
    ],
  },
  id: CONDIZIONI,
  lesson: [
    text(
      "Una frazione algebrica è una frazione che ha polinomi al numeratore e al denominatore, con almeno una lettera al denominatore."
    ),
    formula("\\frac{x + 1}{x - 3}"),
    text(
      "Una frazione non ha significato quando il denominatore vale 0, perché non si può dividere per zero. Per x = 3 questa frazione non esiste."
    ),
    text(
      "Le condizioni di esistenza, in breve C.E., dicono quali valori sono esclusi. Per trovarle poni il denominatore diverso da zero."
    ),
    formula("x - 3 \\neq 0 \\quad \\text{cioè} \\quad x \\neq 3"),
    text(
      "Se il denominatore ha grado più alto, scomponilo e usa la legge di annullamento: ogni fattore deve essere diverso da zero."
    ),
    formula(
      "x^{2} - 4 = (x - 2)(x + 2) \\neq 0 \\quad \\text{cioè} \\quad x \\neq 2 \\ \\text{e} \\ x \\neq -2"
    ),
    text(
      "Il numeratore non conta: può valere zero senza problemi. Un denominatore come x² + 1 non si annulla mai: nessun valore è escluso."
    ),
    text(
      "Con più frazioni si mettono insieme i valori esclusi da ogni denominatore."
    ),
  ],
  misconceptions: [
    {
      answer: 7,
      description:
        "Escludi i valori che annullano il numeratore, invece di guardare solo il denominatore",
      id: NUMERATORE,
      note: "Conta solo il denominatore: x − 7 ≠ 0, quindi x ≠ 7. Per x = 2 la frazione vale 0 ed esiste.",
      question:
        "Quale valore di x è escluso dalle condizioni di esistenza di (x − 2)/(x − 7)?",
    },
  ],
  needs: [ANNULLAMENTO, COMBINATA],
  problems: ramp<Existence>(
    [
      { easy: true, parts: [more([5], each(lin(-3)))] },
      { easy: true, parts: [more([1, 1], each(lin(4)))] },
      { easy: true, parts: [more([2, -6], each(lin(-5)))] },
      { easy: true, parts: [more([3], each([2, -1]))] },
      { parts: [more([1, -2], each(X, lin(3)))] },
      { parts: [more([1], whole(lin(-3), lin(3)))] },
      { parts: [more([1, 5], each([1, 0, 1]))] },
      { parts: [more([1, -1], whole(lin(-3), lin(-3)))] },
      { parts: [more([1, 0], whole(lin(-2), lin(-3)))] },
      { parts: [more([1], each(lin(-1))), more([2], each(lin(4)))] },
      {
        parts: [
          more([1, 1], whole([3], lin(2))),
          less([5], whole(lin(-2), lin(2))),
        ],
      },
      { parts: [more([7], whole(X, lin(-2), lin(2)))] },
      { parts: [more([1, -4], whole([1, 0, 4], lin(-1)))] },
      {
        parts: [
          more([1], whole([2], X, lin(-4))),
          more([1, 0], whole(lin(-4), lin(4))),
        ],
      },
    ],
    existence
  ),
  title: "Frazioni algebriche e condizioni di esistenza",
  unit: UNIT,
});

/** A fraction, a product or an expression to reduce to the printed form. */
const reduced = (task: string, expr: Expr): Problem => {
  const answer = answerOf(ratioOf(expr));

  return {
    prompt: [text(task), formula(exprTex(expr)), ...answer.pattern],
    steps: answer.steps,
  };
};

const SIMPLIFY = "Semplifica la frazione.";

/** A fraction with nothing to cancel, evaluated at a number. Cancelling the x gives the trap. */
const valueOf = (a: number, b: number, at: number): Problem => ({
  prompt: [
    text(
      `Questa frazione è già ridotta: la x è un termine, non un fattore. Calcola il suo valore per x = ${at}.`
    ),
    formula(exprTex(frac(each(lin(a)), each(lin(b))))),
  ],
  steps: [
    ask("Valore", (at + a) / (at + b), {
      trap: { misconceptionId: TERMINI, value: a / b },
    }),
  ],
});

/** Marks the numerator 1 that is left when the whole numerator cancels. */
const withOne = (problem: Problem): Problem => ({
  prompt: problem.prompt,
  steps: trapped(problem.steps, 0, {
    misconceptionId: RESTA_ZERO,
    value: 0,
  }),
});

const semplificare = skill({
  contains: [[COMBINATA, 0.5]],
  example: {
    prompt: [formula("\\frac{x^{2} - 3x}{x^{2} - 6x + 9}")],
    steps: [
      [
        text("Scomponi il numeratore: raccogli x."),
        formula("x^{2} - 3x = x(x - 3)"),
      ],
      [
        text("Scomponi il denominatore: è il quadrato di un binomio."),
        formula("x^{2} - 6x + 9 = (x - 3)^{2}"),
      ],
      [
        text(
          "Il fattore x − 3 sta sopra una volta e sotto due volte. Cancellalo una volta sopra e una volta sotto."
        ),
        formula("\\frac{x(x - 3)}{(x - 3)^{2}} = \\frac{x}{x - 3}"),
      ],
    ],
  },
  id: SEMPLIFICARE,
  lesson: [
    text(
      "Una frazione numerica si semplifica dividendo sopra e sotto per un fattore comune. Per le frazioni algebriche vale la stessa regola."
    ),
    text(
      "Metodo: scomponi il numeratore e il denominatore in fattori. Poi cancella i fattori uguali, uno sopra con uno sotto."
    ),
    formula(
      "\\frac{x^{2} - 1}{x^{2} + 3x + 2} = \\frac{(x - 1)(x + 1)}{(x + 1)(x + 2)} = \\frac{x - 1}{x + 2}"
    ),
    text(
      "Si semplificano solo i fattori, cioè i pezzi che moltiplicano tutto il resto. Non si semplificano mai i termini di una somma."
    ),
    formula("\\frac{x + 6}{x + 3} \\neq \\frac{6}{3}"),
    text(
      "Prova con un numero: per x = 1 questa frazione vale 7/4, non 2. Qui la x è un termine, non un fattore: la frazione è già ridotta."
    ),
    text("Se si cancella tutto il numeratore, al suo posto resta 1, non 0."),
    formula("\\frac{x + 2}{(x + 2)(x - 5)} = \\frac{1}{x - 5}"),
    text(
      "Le condizioni di esistenza si calcolano sul denominatore di partenza, prima di semplificare."
    ),
  ],
  misconceptions: [
    {
      answer: 1.5,
      description:
        "Cancelli la x sopra e sotto anche se è un termine di una somma, e semplifichi i numeri rimasti",
      id: TERMINI,
      note: "Si cancellano solo i fattori. Sostituisci: (4 + 8)/(4 + 4) = 12/8 = 1,5. Cancellando la x avresti 8/4 = 2, che è sbagliato.",
      question: "Quanto vale (x + 8)/(x + 4) per x = 4?",
    },
    {
      answer: 1,
      description:
        "Quando tutto il numeratore si cancella scrivi 0 invece di 1",
      id: RESTA_ZERO,
      note: "Cancellare vuol dire dividere: (x + 3) ÷ (x + 3) = 1. Al numeratore resta 1.",
      question: "(x + 3)/((x + 3)(x + 1)) = a/(x + 1). Quanto vale a?",
    },
  ],
  needs: [COMBINATA, CONDIZIONI, "mat.q.semplificare"],
  problems: ramp(
    [
      reduced(SIMPLIFY, frac(whole([2], lin(3)), each(lin(3)))),
      valueOf(6, 2, 2),
      reduced(SIMPLIFY, frac(whole(X, lin(3)), each(X))),
      valueOf(10, 5, 5),
      reduced(SIMPLIFY, frac(each(lin(1), lin(2)), each(lin(1), lin(5)))),
      withOne(reduced(SIMPLIFY, frac(each(lin(4)), each(lin(4), lin(-1))))),
      reduced(SIMPLIFY, frac(whole(lin(-2), lin(2)), whole(lin(2), lin(3)))),
      reduced(SIMPLIFY, frac(whole(lin(-3), lin(3)), whole(lin(-3), lin(-3)))),
      reduced(SIMPLIFY, frac(whole([3], lin(-4)), whole(lin(-4), lin(4)))),
      reduced(SIMPLIFY, frac(whole(lin(5), lin(-3)), whole(lin(-5), lin(5)))),
      reduced(
        SIMPLIFY,
        frac(whole([2], lin(-2), lin(2)), whole(lin(3), lin(-2)))
      ),
      reduced(SIMPLIFY, frac(whole([-1], lin(-3)), whole(lin(-3), lin(3)))),
      reduced(
        SIMPLIFY,
        frac(whole(lin(-2), [1, 2, 4]), whole(lin(-2), lin(2)))
      ),
      reduced(
        SIMPLIFY,
        frac(whole(lin(-1), lin(-2), lin(2)), whole(lin(-1), lin(-2)))
      ),
    ],
    same
  ),
  title: "Semplificare una frazione algebrica",
  unit: UNIT,
});

const MULTIPLY = "Calcola e semplifica.";

const prodotto = skill({
  contains: [[SEMPLIFICARE, 0.7]],
  example: {
    prompt: [
      formula("\\frac{x^{2} - 4}{x^{2} + x} \\div \\frac{x - 2}{x + 1}"),
    ],
    steps: [
      [
        text(
          "Trasforma la divisione in prodotto: capovolgi la seconda frazione."
        ),
        formula("\\frac{x^{2} - 4}{x^{2} + x} \\cdot \\frac{x + 1}{x - 2}"),
      ],
      [
        text("Scomponi tutto in fattori."),
        formula("\\frac{(x - 2)(x + 2)}{x(x + 1)} \\cdot \\frac{x + 1}{x - 2}"),
      ],
      [
        text(
          "Semplifica in croce: x − 2 con x − 2, x + 1 con x + 1. Moltiplica ciò che resta."
        ),
        formula("\\frac{x + 2}{x}"),
      ],
    ],
  },
  id: PRODOTTO,
  lesson: [
    text(
      "Il prodotto di due frazioni algebriche si fa come con i numeri: numeratore per numeratore, denominatore per denominatore."
    ),
    formula(
      "\\frac{A}{B} \\cdot \\frac{C}{D} = \\frac{A \\cdot C}{B \\cdot D}"
    ),
    text(
      "Non moltiplicare subito. Prima scomponi tutto in fattori. Poi semplifica in croce: un fattore di un numeratore con un fattore uguale di un denominatore."
    ),
    formula(
      "\\frac{x^{2} - 1}{x + 2} \\cdot \\frac{x + 2}{x - 1} = \\frac{(x - 1)(x + 1)}{x + 2} \\cdot \\frac{x + 2}{x - 1} = x + 1"
    ),
    text(
      "Divisione: moltiplica la prima frazione per il reciproco della seconda. Il reciproco si ottiene scambiando numeratore e denominatore."
    ),
    formula(
      "\\frac{A}{B} \\div \\frac{C}{D} = \\frac{A}{B} \\cdot \\frac{D}{C}"
    ),
    text(
      "Si capovolge solo la seconda frazione, e lo si fa prima di semplificare. Errore tipico: semplificare in croce senza aver capovolto."
    ),
    text(
      "Nella divisione le C.E. escludono anche i valori che annullano il numeratore della seconda frazione: capovolta, quel numeratore va al denominatore."
    ),
  ],
  needs: [SEMPLIFICARE, "mat.q.divisione"],
  problems: ramp(
    [
      dot(frac(each(lin(1)), each(lin(2))), frac(each(lin(2)), each(lin(3)))),
      dot(frac(each([3]), each(lin(-1))), frac(each(lin(-1)), each(lin(4)))),
      dot(frac(each(lin(2)), each(X)), frac(each(X), each(lin(-5)))),
      over(frac(each(lin(3)), each(lin(-2))), frac(each(lin(3)), each(lin(1)))),
      dot(
        frac(whole(lin(-1), lin(1)), each(lin(3))),
        frac(each(lin(3)), each(lin(1)))
      ),
      dot(
        frac(whole([2], lin(2)), each(lin(-3))),
        frac(each(lin(-3)), each(lin(2)))
      ),
      dot(
        frac(whole(lin(-2), lin(2)), whole(lin(-3), lin(3))),
        frac(each(lin(3)), each(lin(2)))
      ),
      over(
        frac(each(lin(5)), each(lin(-1))),
        frac(whole(lin(-5), lin(5)), each(lin(-1)))
      ),
      dot(
        frac(whole(lin(1), lin(2)), whole(lin(-2), lin(2))),
        frac(each(lin(-2)), each(lin(4)))
      ),
      over(
        frac(whole(lin(-3), lin(-3)), whole(X, lin(2))),
        frac(each(lin(-3)), whole([3], X))
      ),
      dot(
        frac(whole([2, -1], [2, 1]), each(lin(3))),
        frac(each(lin(3)), each([2, 1]))
      ),
      over(
        frac(whole(lin(-3), lin(2)), whole(lin(2), lin(2))),
        frac(whole(lin(-3), lin(3)), whole(lin(2), lin(3)))
      ),
      over(
        dot(
          frac(whole(lin(-1), lin(1)), whole(X, lin(2))),
          frac(each(lin(2)), each(lin(-1)))
        ),
        frac(each(lin(1)), whole(X, lin(-3)))
      ),
    ],
    (expr) => reduced(MULTIPLY, expr)
  ),
  title: "Prodotto e divisione di frazioni algebriche",
  unit: UNIT,
});

const NUMERATOR = ["a", "b", "c"] as const;

/** A sum to write over the printed common denominator, or, with `simplify`, to reduce as well. */
const addition = (addends: readonly Addend[], simplify = false): Problem => {
  const common = commonBottom(addends);
  const top = numeratorOver(addends, common);

  if (simplify) {
    const answer = answerOf({ bottom: productAll(common), top });

    return {
      prompt: [
        text("Calcola la somma, poi semplifica il risultato."),
        formula(sumTex(addends)),
        ...answer.pattern,
      ],
      steps: answer.steps,
    };
  }

  const size = Math.max(
    ...addends.map(
      (addend) =>
        addend.top.length +
        productAll(common).length -
        expand(addend.bottom).length
    )
  );

  const right = padded(top, size);
  const wrong = padded(numeratorOver(addends, common, true), size);

  const pattern = right
    .map((_k, index) => `${NUMERATOR[index] ?? ""}${power(size - 1 - index)}`)
    .join(" + ");

  return {
    prompt: [
      text(
        "Calcola. Scrivi il risultato come una sola frazione con questo denominatore."
      ),
      formula(sumTex(addends)),
      text("Forma del risultato."),
      formula(`\\frac{${pattern}}{${sideTex(each(...common))}}`),
    ],
    steps: right.map((k, index) =>
      ask(
        `${NUMERATOR[index] ?? ""} =`,
        k,
        index === size - 1
          ? {
              trap: {
                misconceptionId: MENO_FRAZIONE,
                value: wrong[index] ?? 0,
              },
            }
          : {}
      )
    ),
  };
};

const somma = skill({
  contains: [[MCD_POLINOMI, 0.5]],
  example: {
    prompt: [formula("\\frac{x}{x^{2} - 4} - \\frac{1}{x - 2}")],
    steps: [
      [text("Scomponi i denominatori."), formula("x^{2} - 4 = (x - 2)(x + 2)")],
      [
        text(
          "Il mcm dei denominatori è (x − 2)(x + 2). Alla seconda frazione manca il fattore x + 2: moltiplica per x + 2 il suo numeratore."
        ),
        formula("\\frac{x - (x + 2)}{(x - 2)(x + 2)}"),
      ],
      [
        text(
          "Togli la parentesi: il meno cambia il segno di tutti e due i termini."
        ),
        formula(
          "\\frac{x - x - 2}{(x - 2)(x + 2)} = \\frac{-2}{(x - 2)(x + 2)}"
        ),
      ],
    ],
  },
  id: SOMMA,
  lesson: [
    text(
      "Con lo stesso denominatore si sommano i numeratori. Il denominatore resta uguale."
    ),
    formula("\\frac{2}{x + 1} + \\frac{x}{x + 1} = \\frac{x + 2}{x + 1}"),
    text(
      "Con denominatori diversi i passi sono quattro. 1: scomponi i denominatori. 2: trova il loro mcm, che è il denominatore comune."
    ),
    text(
      "3: per ogni frazione dividi il mcm per il suo denominatore e moltiplica il risultato per il suo numeratore. 4: somma i numeratori e riduci i termini simili."
    ),
    formula(
      "\\frac{1}{x} + \\frac{2}{x - 1} = \\frac{(x - 1) + 2x}{x(x - 1)} = \\frac{3x - 1}{x(x - 1)}"
    ),
    text(
      "Errore tipico con il meno: il meno davanti a una frazione cambia il segno di tutto il suo numeratore. Metti il numeratore tra parentesi."
    ),
    formula(
      "\\frac{5}{x} - \\frac{x - 2}{x} = \\frac{5 - (x - 2)}{x} = \\frac{7 - x}{x}"
    ),
    text(
      "Alla fine controlla se il risultato si semplifica: scomponi il numeratore e cerca un fattore in comune con il denominatore."
    ),
    text("I denominatori non si sommano mai tra loro."),
  ],
  misconceptions: [
    {
      answer: 4,
      description:
        "Il meno davanti a una frazione lo applichi solo al primo termine del numeratore",
      id: MENO_FRAZIONE,
      note: "Il meno vale per tutto il numeratore: 2x + 1 − (x − 3) = 2x + 1 − x + 3 = x + 4.",
      question: "(2x + 1)/x − (x − 3)/x = (x + b)/x. Quanto vale b?",
    },
  ],
  needs: [MCD_POLINOMI, SEMPLIFICARE, "mat.q.somma", "mat.l.polinomi-somma"],
  problems: ramp(
    [
      addition([more([2], each(lin(1))), more([3], each(lin(1)))]),
      addition([more([1, 0], each(lin(-2))), more([3], each(lin(-2)))]),
      addition([more([2, 1], each(lin(3))), less([1, -4], each(lin(3)))]),
      addition([more([1], whole([2], X)), more([1], whole([3], X))]),
      addition([more([1], each(X)), more([1], each(lin(1)))]),
      addition([more([2], each(lin(-1))), more([3], each(lin(2)))]),
      addition([more([1, 0], each(lin(2))), less([1], each(lin(-2)))]),
      addition([more([1], each(lin(-1))), less([1], each(lin(1)))]),
      addition([more([3], whole(lin(-2), lin(2))), more([1], each(lin(2)))]),
      addition([more([2], whole(X, lin(3))), less([1], each(lin(3)))]),
      addition([
        more([1, 1], whole(lin(-1), lin(-1))),
        more([2], each(lin(-1))),
      ]),
      addition([
        more([1, 0], whole(lin(-3), lin(3))),
        less([1, -1], whole(lin(3), lin(3))),
      ]),
      addition(
        [
          more([1], each(X)),
          more([1], each(lin(2))),
          less([2], whole(X, lin(2))),
        ],
        true
      ),
      addition(
        [more([1], each(lin(-1))), less([2], whole(lin(-1), lin(1)))],
        true
      ),
    ],
    same
  ),
  title: "Somma di frazioni algebriche",
  unit: UNIT,
});

const ONE = frac(each([1]));
const EX = frac(each(X));

/** k over x + a. */
const simple = (k: number, a: number): Expr => frac(each([k]), each(lin(a)));

const espressioni = skill({
  after: ["mat.q.espressioni"],
  contains: [
    [SOMMA, 0.7],
    [PRODOTTO, 0.7],
  ],
  example: {
    prompt: [
      formula(
        "\\left(\\frac{1}{x - 2} + \\frac{1}{x + 2}\\right) \\div \\frac{x}{x + 2}"
      ),
    ],
    steps: [
      [
        text("Prima la parentesi. Il mcm è (x − 2)(x + 2)."),
        formula(
          "\\frac{(x + 2) + (x - 2)}{(x - 2)(x + 2)} = \\frac{2x}{(x - 2)(x + 2)}"
        ),
      ],
      [
        text(
          "Trasforma la divisione in prodotto capovolgendo la seconda frazione."
        ),
        formula("\\frac{2x}{(x - 2)(x + 2)} \\cdot \\frac{x + 2}{x}"),
      ],
      [
        text("Semplifica in croce: x + 2 con x + 2, x con x."),
        formula("\\frac{2}{x - 2}"),
      ],
    ],
  },
  id: ESPRESSIONI,
  lesson: [
    text(
      "In un’espressione con frazioni algebriche l’ordine è quello solito: prima le parentesi, poi prodotti e divisioni, infine somme e sottrazioni."
    ),
    text(
      "Metodo. 1: scomponi tutti i denominatori. 2: calcola le somme dentro le parentesi, ciascuna con il suo mcm."
    ),
    text(
      "3: trasforma le divisioni in prodotti capovolgendo. 4: scomponi i numeratori ottenuti e semplifica in croce."
    ),
    formula(
      "\\left(\\frac{1}{x} + \\frac{1}{2}\\right) \\cdot \\frac{4x}{x + 2} = \\frac{x + 2}{2x} \\cdot \\frac{4x}{x + 2} = 2"
    ),
    text(
      "Un termine intero, come 1 oppure x, è una frazione con denominatore 1."
    ),
    formula("1 + \\frac{1}{x} = \\frac{x + 1}{x}"),
    text(
      "Non semplificare un fattore con un termine di una somma non ancora calcolata. Prima chiudi la somma in una sola frazione, poi semplifica."
    ),
    text(
      "Scrivi un passaggio per riga. Ricopia ogni volta anche le frazioni su cui non stai lavorando."
    ),
  ],
  needs: [SOMMA, PRODOTTO],
  problems: ramp(
    [
      dot(
        sum(frac(each([1]), each(X)), frac(each([1]), each([3]))),
        frac(whole([6], X), each(lin(3)))
      ),
      dot(sum(ONE, frac(each([1]), each(X))), frac(each(X), each(lin(-3)))),
      dot(minus(simple(1, -1), simple(1, 1)), frac(each(lin(1)), each([2]))),
      over(
        sum(frac(each(X), each(lin(1))), ONE),
        frac(each([2, 1]), each(lin(5)))
      ),
      over(
        minus(ONE, frac(each([4]), whole(X, X))),
        frac(each(lin(2)), whole(X, X))
      ),
      dot(
        sum(simple(2, 3), simple(1, -3)),
        frac(whole(lin(-3), lin(3)), each(lin(-1)))
      ),
      over(minus(simple(1, 2), simple(1, 5)), simple(3, 5)),
      over(
        minus(EX, frac(each([9]), each(X))),
        sum(ONE, frac(each([3]), each(X)))
      ),
      over(
        sum(simple(1, -1), simple(2, 1)),
        frac(each([3, -1]), whole(lin(1), lin(2)))
      ),
      dot(
        minus(frac(each(X), each(lin(-2))), frac(each(X), each(lin(2)))),
        frac(whole(lin(-2), lin(2)), whole([8], X))
      ),
      over(
        minus(
          frac(each(lin(1)), each(lin(-1))),
          frac(each(lin(-1)), each(lin(1)))
        ),
        frac(whole([4], X), whole(lin(-1), lin(-1)))
      ),
      sum(
        simple(2, 1),
        dot(frac(each(lin(-1)), each(lin(3))), frac(each(lin(3)), each(lin(1))))
      ),
    ],
    (expr) => reduced("Calcola e semplifica.", expr)
  ),
  title: "Espressioni con le frazioni algebriche",
  unit: UNIT,
});

/** An equation between sums of fractions. `count` always asks how many solutions are acceptable. */
interface Equation {
  readonly left: readonly Addend[];
  readonly right: readonly Addend[];
  readonly count?: boolean;
}

const equation = ({ left, right, count = false }: Equation): Problem => {
  const moved = [
    ...left,
    ...right.map((addend): Addend => ({
      ...addend,
      sign: addend.sign === 1 ? -1 : 1,
    })),
  ];

  const common = commonBottom(moved);
  const excluded = sorted(common.flatMap(zerosOf));
  const candidates = zerosOf(numeratorOver(moved, common));
  const accepted = candidates.filter((value) => !excluded.includes(value));

  const excludedSteps =
    excluded.length === 1
      ? [ask("Valore escluso dalle C.E.", excluded[0] ?? 0)]
      : [
          ask("Valore escluso più piccolo", excluded[0] ?? 0),
          ask("Valore escluso più grande", excluded.at(-1) ?? 0),
        ];

  const countSteps =
    count || accepted.length !== 1 || candidates.length !== 1
      ? [
          ask("Quante soluzioni accettabili ha?", accepted.length, {
            trap: { misconceptionId: NON_SCARTA, value: candidates.length },
          }),
        ]
      : [];

  const solutionSteps =
    accepted.length === 2
      ? [
          ask("Soluzione più piccola", accepted[0] ?? 0),
          ask("Soluzione più grande", accepted[1] ?? 0),
        ]
      : accepted.map((value) => ask("x =", value));

  return {
    prompt: [
      text("Risolvi l’equazione fratta."),
      formula(`${sumTex(left)} = ${sumTex(right)}`),
    ],
    steps: [...excludedSteps, ...countSteps, ...solutionSteps],
  };
};

const equazioniFratte = skill({
  after: ["mat.e.frazioni", "mat.e.impossibili"],
  contains: [
    [CONDIZIONI, 0.6],
    [SOMMA, 0.5],
  ],
  example: {
    prompt: [
      formula("\\frac{3}{x - 2} + \\frac{1}{x + 2} = \\frac{16}{x^{2} - 4}"),
    ],
    steps: [
      [
        text(
          "Scomponi: x² − 4 = (x − 2)(x + 2). Condizioni di esistenza: x ≠ 2 e x ≠ −2."
        ),
      ],
      [
        text(
          "Il mcm è (x − 2)(x + 2). Moltiplica i due membri per il mcm: i denominatori spariscono."
        ),
        formula("3(x + 2) + (x - 2) = 16"),
      ],
      [
        text("Risolvi l’equazione intera."),
        formula("3x + 6 + x - 2 = 16 \\qquad 4x = 12 \\qquad x = 3"),
      ],
      [
        text(
          "Confronta con le C.E.: 3 non è né 2 né −2. La soluzione è accettabile."
        ),
        formula("x = 3"),
      ],
    ],
  },
  id: EQUAZIONI,
  lesson: [
    text(
      "Un’equazione è fratta quando l’incognita compare in almeno un denominatore."
    ),
    formula("\\frac{3}{x - 2} = 1"),
    text(
      "Passo 1. Scomponi i denominatori e scrivi le condizioni di esistenza: i valori che annullano un denominatore sono esclusi."
    ),
    text(
      "Passo 2. Trova il mcm dei denominatori. Passo 3. Moltiplica i due membri per il mcm: i denominatori spariscono. Puoi farlo perché, con le C.E., il mcm è diverso da zero."
    ),
    text(
      "Passo 4. Risolvi l’equazione intera che resta. Passo 5. Confronta ogni soluzione con le C.E.: se è un valore escluso, non è accettabile e si scarta."
    ),
    formula(
      "\\frac{x}{x - 1} = \\frac{1}{x - 1} \\qquad \\text{C.E. } x \\neq 1 \\qquad x = 1 \\ \\text{non accettabile}"
    ),
    text(
      "In questo esempio l’unica soluzione trovata è esclusa. L’equazione è impossibile: ha 0 soluzioni."
    ),
    text(
      "Se, tolti i denominatori, l’equazione è di secondo grado, porta tutto al primo membro, scomponi e usa la legge di annullamento del prodotto."
    ),
    text(
      "Errore tipico: saltare il confronto finale. Un numero che annulla un denominatore non è mai una soluzione."
    ),
  ],
  misconceptions: [
    {
      answer: 0,
      description:
        "Non confronti la soluzione con le condizioni di esistenza e tieni un valore escluso",
      id: NON_SCARTA,
      note: "Tolti i denominatori resta x = 4. Ma le C.E. dicono x ≠ 4: la soluzione si scarta e l’equazione è impossibile.",
      question:
        "Quante soluzioni accettabili ha l’equazione x/(x − 4) = 4/(x − 4)?",
    },
  ],
  needs: [SOMMA, CONDIZIONI, ANNULLAMENTO, "mat.e.parentesi"],
  problems: ramp<Equation>(
    [
      { left: [more([6], each(X))], right: [more([2])] },
      { left: [more([10], each(lin(1)))], right: [more([5])] },
      { left: [more([3], each(lin(-2)))], right: [more([1])] },
      { left: [more([1, 3], each(lin(-1)))], right: [more([2])] },
      {
        left: [more([4], each(lin(2)))],
        right: [more([2], each(lin(-1)))],
      },
      {
        left: [more([1, 0], each(lin(-3)))],
        right: [more([3], each(lin(-3)))],
      },
      { count: true, left: [more([2, 1], each(lin(4)))], right: [more([1])] },
      {
        count: true,
        left: [more([1], each(lin(-2))), more([1])],
        right: [more([3], each(lin(-2)))],
      },
      {
        count: true,
        left: [more([2], each(lin(-1))), more([3], each(lin(1)))],
        right: [more([9], whole(lin(-1), lin(1)))],
      },
      {
        left: [more([1], each(lin(-1))), more([2], each(lin(1)))],
        right: [more([2], whole(lin(-1), lin(1)))],
      },
      {
        count: true,
        left: [more([1, 0], each(lin(2))), less([1])],
        right: [more([2], each(lin(-3)))],
      },
      {
        left: [more([1, 0], each(lin(-2)))],
        right: [more([8], whole(lin(-2), lin(2)))],
      },
      {
        left: [more([1, 0]), more([6], each(X))],
        right: [more([5])],
      },
      {
        left: [more([1, 1], each(lin(-3))), less([2], each(X))],
        right: [more([12], whole(X, lin(-3)))],
      },
    ],
    equation
  ),
  title: "Equazioni fratte",
  unit: UNIT,
});

export const scomposizione = [
  raccoglimento,
  parziale,
  differenza,
  quadrato,
  trinomio,
  cubi,
  combinata,
  annullamento,
  divisione,
  ruffini,
  resto,
  mcdPolinomi,
  condizioni,
  semplificare,
  prodotto,
  somma,
  espressioni,
  equazioniFratte,
];
