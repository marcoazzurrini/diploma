import {
  ask,
  askFormula,
  explain,
  formula,
  ramp,
  recall,
  skill,
  text,
  theory,
} from "./build.ts";
import type { Block, StepSpec } from "./build.ts";

/**
 * Unit 17: the study of a function. Monotonicity, stationary points, maxima
 * and minima, concavity and inflection points, then the complete study of
 * polynomial, rational, irrational, exponential and logarithmic functions,
 * reading a graph and optimisation problems.
 *
 * A function is written once, as a `Curve` that prints itself and computes
 * its value. Everything that is asked about it (stationary points, inflection
 * points, asymptotes, limits) is found by code on that curve: a scan over
 * friendly numbers, with an error thrown at load time when a result is not a
 * friendly number.
 */

const UNIT = "Studio di funzione";

const MONOTONIA = "mat.sf.monotonia";
const STAZIONARI = "mat.sf.stazionari";
const MASSIMI = "mat.sf.massimi-minimi";
const ASSOLUTI = "mat.sf.assoluti";
const CONCAVITA = "mat.sf.concavita";
const FLESSI = "mat.sf.flessi";
const SCHEMA = "mat.sf.schema";
const POLINOMIALI = "mat.sf.polinomiali";
const RAZIONALI = "mat.sf.razionali-fratte";
const IRRAZIONALI = "mat.sf.irrazionali";
const ESPONENZIALI = "mat.sf.esponenziali";
const LOGARITMICHE = "mat.sf.logaritmiche";
const DA_GRAFICO = "mat.sf.da-grafico";
const OTTIMIZZAZIONE = "mat.sf.ottimizzazione";

const INTERVALLI_UNITI = `${MONOTONIA}.unione`;
const ORDINATA_CON_DERIVATA = `${STAZIONARI}.ordinata`;
const SEMPRE_ESTREMO = `${MASSIMI}.sempre`;
const SOLO_STAZIONARI = `${ASSOLUTI}.estremi`;
const SECONDA_NULLA_BASTA = `${FLESSI}.basta`;

/** A number as it is written in Italian text: real minus sign, decimal comma. */
const shown = (value: number): string =>
  String(value).replace("-", "−").replace(".", ",");

/** A number inside a TeX formula, with the decimal comma. */
const texNumber = (value: number): string => String(value).replace(".", "{,}");

const isFriendly = (value: number): boolean =>
  Number.isFinite(value) &&
  Math.abs(value * 600 - Math.round(value * 600)) < 1e-7;

/**
 * Rounds a computed value to the friendly number it stands for (a whole
 * number, a sixth, two decimals). Fails loudly when there is none, so a badly
 * chosen function never reaches the learner.
 */
const friendly = (value: number, slack = 1e-6): number => {
  const rounded = Math.round(value * 600) / 600;

  if (!Number.isFinite(value) || Math.abs(rounded - value) > slack) {
    throw new Error(`${value} is not a friendly number`);
  }

  return rounded === 0 ? 0 : rounded;
};

/**
 * A value written as factor · e^power with a friendly factor. Since e is
 * transcendental there is at most one such writing with a rational power.
 */
const withE = (value: number) => {
  if (isFriendly(value)) {
    return { factor: friendly(value), power: 0 };
  }

  for (let half = -12; half <= 12; half += 1) {
    const factor = value / Math.exp(half / 2);

    if (half !== 0 && isFriendly(factor)) {
      return { factor: friendly(factor), power: half / 2 };
    }
  }

  throw new Error(`${value} is not a friendly multiple of a power of e`);
};

/** The single item of a list. A question that says «the» maximum needs exactly one. */
const only = <Item>(items: readonly Item[], what: string): Item => {
  const [first] = items;

  if (first === undefined || items.length !== 1) {
    throw new Error(`expected exactly one ${what}, found ${items.length}`);
  }

  return first;
};

const edge = <Item>(
  items: readonly Item[],
  last: boolean,
  what: string
): Item => {
  const found = last ? items.at(-1) : items[0];

  if (found === undefined) {
    throw new Error(`expected at least one ${what}`);
  }

  return found;
};

/** Runs a computation at most once. */
const once = <Value>(compute: () => Value): (() => Value) => {
  let kept: { readonly value: Value } | undefined;

  return () => {
    kept ??= { value: compute() };

    return kept.value;
  };
};

/**
 * A function of x: how it is printed and how it is computed. Outside its
 * domain `at` gives NaN or an infinite value.
 */
interface Curve {
  readonly tex: string;
  readonly at: (x: number) => number;
  /** A sum of terms: it takes brackets inside a product. */
  readonly loose: boolean;
  /** For a polynomial: the coefficients from the highest degree down. */
  readonly coefficients?: readonly number[];
}

const termOf = (size: number, degree: number, tex: boolean): string => {
  if (degree === 0) {
    return String(size);
  }

  const power = tex ? `x^{${degree}}` : `x^${degree}`;
  const letters = degree === 1 ? "x" : power;

  if (size === 1) {
    return letters;
  }

  return tex ? `${size}${letters}` : `${size}*${letters}`;
};

/** A polynomial written out, in TeX or in the typed form of a formula check. */
const polyWrite = (coefficients: readonly number[], tex: boolean): string => {
  const top = coefficients.length - 1;
  let written = "";

  for (const [index, size] of coefficients.entries()) {
    if (size !== 0) {
      const body = termOf(Math.abs(size), top - index, tex);
      const opening = size < 0 ? `-${body}` : body;
      const joined = size < 0 ? ` - ${body}` : ` + ${body}`;

      written = written === "" ? opening : `${written}${joined}`;
    }
  }

  return written === "" ? "0" : written;
};

/** The value of a polynomial, by Horner's rule. */
const polyAt = (coefficients: readonly number[], x: number): number => {
  let result = 0;

  for (const size of coefficients) {
    result = result * x + size;
  }

  return result;
};

const polyDerive = (coefficients: readonly number[]): readonly number[] => {
  const top = coefficients.length - 1;

  return coefficients.slice(0, -1).map((size, index) => size * (top - index));
};

const poly = (...coefficients: readonly number[]): Curve => ({
  at: (x) => polyAt(coefficients, x),
  coefficients,
  loose: coefficients.filter((size) => size !== 0).length > 1,
  tex: polyWrite(coefficients, true),
});

const X = poly(1, 0);

const inBrackets = (tex: string): string => `\\left(${tex}\\right)`;

const factorTex = (part: Curve): string =>
  part.loose ? inBrackets(part.tex) : part.tex;

/** The first factor of a product: a constant is written as a coefficient. */
const leadTex = (part: Curve): string => {
  const [constant] = part.coefficients ?? [];

  if (constant === undefined || part.coefficients?.length !== 1) {
    return `${factorTex(part)} `;
  }

  if (constant === 1) {
    return "";
  }

  return constant === -1 ? "-" : String(constant);
};

const times = (first: Curve, second: Curve): Curve => ({
  at: (x) => first.at(x) * second.at(x),
  loose: false,
  tex: `${leadTex(first)}${factorTex(second)}`,
});

const over = (top: Curve, bottom: Curve): Curve => ({
  at: (x) => top.at(x) / bottom.at(x),
  loose: false,
  tex: `\\frac{${top.tex}}{${bottom.tex}}`,
});

/** A quotient of two polynomials, given by their coefficients. */
const ratio = (top: readonly number[], bottom: readonly number[]): Curve =>
  over(poly(...top), poly(...bottom));

const plus = (first: Curve, second: Curve): Curve => ({
  at: (x) => first.at(x) + second.at(x),
  loose: true,
  tex: second.tex.startsWith("-")
    ? `${first.tex} - ${second.tex.slice(1)}`
    : `${first.tex} + ${second.tex}`,
});

const expOf = (inner: Curve): Curve => ({
  at: (x) => Math.exp(inner.at(x)),
  loose: false,
  tex: `e^{${inner.tex}}`,
});

const lnOf = (inner: Curve): Curve => ({
  at: (x) => Math.log(inner.at(x)),
  loose: false,
  tex: inner.tex === "x" ? "\\ln x" : `\\ln${inBrackets(inner.tex)}`,
});

const rootOf = (inner: Curve): Curve => ({
  at: (x) => Math.sqrt(inner.at(x)),
  loose: false,
  tex: `\\sqrt{${inner.tex}}`,
});

const LN = lnOf(X);
const ROOT = rootOf(X);
const EXP = expOf(X);
const EXP_MINUS = expOf(poly(-1, 0));

const LN_SQUARED: Curve = {
  at: (x) => Math.log(x) ** 2,
  loose: false,
  tex: "\\ln^{2} x",
};

/** The bell curve with inflection points in −1 and 1. */
const BELL: Curve = {
  at: (x) => Math.exp(-(x * x) / 2),
  loose: false,
  tex: "e^{-\\frac{x^{2}}{2}}",
};

/** Friendly numbers are scanned in steps of 1/60: this covers halves, thirds, quarters, fifths and sixths. */
const GRID = 60;
const HALF_STEP = 1 / (2 * GRID);
const NEAR = 0.004;

/** The derivative at a point, by a central difference. */
const slopeAt = (curve: Curve, x: number): number => {
  const step = 1e-5 * Math.max(1, Math.abs(x));

  return (curve.at(x + step) - curve.at(x - step)) / (2 * step);
};

/** The second derivative at a point, as the derivative of the derivative. */
const bendAt = (curve: Curve, x: number): number => {
  const step = 1e-4 * Math.max(1, Math.abs(x));

  return (slopeAt(curve, x + step) - slopeAt(curve, x - step)) / (2 * step);
};

/** A stationary point: 1 for a maximum, −1 for a minimum, 0 for a horizontal inflection. */
interface Turn {
  readonly at: number;
  readonly kind: number;
}

/**
 * A function ready to be studied. With `inE` the notable abscissas are powers
 * of e, so the scan runs over the exponent n of x = e^n and the answers are
 * exponents.
 */
interface Subject {
  readonly curve: Curve;
  readonly inE: boolean;
  /** How far the scan goes, in steps of the grid. */
  readonly reach: number;
  readonly turns: () => readonly Turn[];
  readonly flexes: () => readonly number[];
  readonly zeros: () => readonly number[];
}

/** A quantity scanned along the grid, with the size under which it counts as zero. */
interface Probe {
  readonly value: (t: number) => number;
  readonly quiet: (t: number) => number;
}

const placeOf = (subject: { readonly inE: boolean }, t: number): number =>
  subject.inE ? Math.exp(t) : t;

type Scanned = Pick<Subject, "curve" | "inE" | "reach">;

const heightAt = (subject: Scanned, t: number): number =>
  subject.curve.at(placeOf(subject, t));

const levelOf = (subject: Scanned): Probe => ({
  quiet: () => 1e-9,
  value: (t) => heightAt(subject, t),
});

const slopeOf = (subject: Scanned): Probe => ({
  quiet: (t) => 1e-7 * (1 + Math.abs(heightAt(subject, t))),
  value: (t) => slopeAt(subject.curve, placeOf(subject, t)),
});

const bendOf = (subject: Scanned): Probe => ({
  quiet: (t) => 1e-5 * (1 + Math.abs(heightAt(subject, t))),
  value: (t) => bendAt(subject.curve, placeOf(subject, t)),
});

/** 1, −1, 0 when the value is too small to have a sign, NaN outside the domain. */
const signAt = (probe: Probe, t: number): number => {
  const value = probe.value(t);

  if (!Number.isFinite(value)) {
    return Number.NaN;
  }

  if (Math.abs(value) < probe.quiet(t)) {
    return 0;
  }

  return value > 0 ? 1 : -1;
};

const sizeOrZero = (value: number): number =>
  Number.isFinite(value) ? Math.abs(value) : 0;

/** Whether the function has no value at a grid point, or blows up there. */
const isBreak = (subject: Scanned, t: number): boolean => {
  const here = heightAt(subject, t);

  if (!Number.isFinite(here)) {
    return true;
  }

  const around =
    sizeOrZero(heightAt(subject, t + HALF_STEP)) +
    sizeOrZero(heightAt(subject, t - HALF_STEP));

  return Math.abs(here) > 1e8 * (1 + around);
};

/**
 * Whether the probe vanishes at a grid point. A change of sign around the
 * point that is not explained by a zero there, or by a break, means a root
 * that is not a friendly number: the function was badly chosen.
 */
const isRootAt = (
  subject: Scanned,
  probe: Probe,
  t: number,
  touching: boolean
): boolean => {
  const crossing =
    signAt(probe, t - HALF_STEP) * signAt(probe, t + HALF_STEP) === -1;

  const center = probe.value(t);
  const small = Number.isFinite(center) && Math.abs(center) < probe.quiet(t);

  if (isBreak(subject, t)) {
    return false;
  }

  if (crossing && small) {
    return true;
  }

  if (crossing) {
    throw new Error(`${subject.curve.tex}: unfriendly root near ${t}`);
  }

  if (!touching || !small) {
    return false;
  }

  const near = [probe.value(t - NEAR), probe.value(t + NEAR)].filter((value) =>
    Number.isFinite(value)
  );

  return (
    near.length > 0 &&
    near.every((value) => Math.abs(value) > 1000 * Math.abs(center))
  );
};

const rootsOf = (
  subject: Scanned,
  probe: Probe,
  touching: boolean
): readonly number[] => {
  const found: number[] = [];

  for (let index = -subject.reach; index <= subject.reach; index += 1) {
    if (isRootAt(subject, probe, index / GRID, touching)) {
      found.push(index / GRID);
    }
  }

  return found;
};

const kindAt = (probe: Probe, t: number): number => {
  const before = signAt(probe, t - NEAR);
  const after = signAt(probe, t + NEAR);

  if (before > 0 && after < 0) {
    return 1;
  }

  return before < 0 && after > 0 ? -1 : 0;
};

const study = (
  curve: Curve,
  options: { readonly inE?: boolean; readonly reach?: number } = {}
): Subject => {
  const scanned = {
    curve,
    inE: options.inE ?? false,
    reach: options.reach ?? (options.inE === true ? 3 : 8) * GRID,
  };

  const slope = slopeOf(scanned);

  return {
    ...scanned,
    flexes: once(() => rootsOf(scanned, bendOf(scanned), false)),
    turns: once(() =>
      rootsOf(scanned, slope, true).map((t) => ({
        at: t,
        kind: kindAt(slope, t),
      }))
    ),
    zeros: once(() => rootsOf(scanned, levelOf(scanned), true)),
  };
};

/** In how many separate intervals the probe has the wanted sign. */
const runsOf = (subject: Subject, probe: Probe, wanted: number): number => {
  let count = 0;
  let previous = 0;

  for (let index = -subject.reach; index < subject.reach; index += 1) {
    if (isBreak(subject, index / GRID)) {
      previous = 0;
    }

    const sign = signAt(probe, (index + 0.5) / GRID);

    if (Number.isNaN(sign)) {
      previous = 0;
    } else if (sign !== 0) {
      count += sign === wanted && previous !== wanted ? 1 : 0;
      previous = sign;
    }
  }

  return count;
};

/** A limit: code 1 for +∞, −1 for −∞, 0 for a finite limit, whose value follows. */
interface Limit {
  readonly code: number;
  readonly value: number;
}

/** Reads a limit from two values, the second much closer to the point than the first. */
const limitFrom = (far: number, close: number): Limit | undefined => {
  if (Number.isNaN(far) || Number.isNaN(close)) {
    return undefined;
  }

  const grows =
    !Number.isFinite(close) ||
    (Math.abs(close) > 1.5 * Math.abs(far) && Math.abs(close) > 15);

  if (grows) {
    return { code: close > 0 ? 1 : -1, value: close };
  }

  return { code: 0, value: close };
};

/** The limit at a point from one side: direction 1 is from the right. */
const sideLimit = (
  curve: Curve,
  point: number,
  direction: number
): Limit | undefined =>
  limitFrom(
    curve.at(point + direction * 1e-6),
    curve.at(point + direction * 1e-12)
  );

/** The limit at +∞ (direction 1) or at −∞ (direction −1). */
const endLimit = (curve: Curve, direction: number): Limit => {
  const found = limitFrom(
    curve.at(direction * 1e6),
    curve.at(direction * 1e12)
  );

  if (found === undefined) {
    throw new Error(`${curve.tex}: no limit at infinity on side ${direction}`);
  }

  return found;
};

/** A vertical asymptote with the code of the limit on each side (0: no infinite limit there). */
interface Wall {
  readonly at: number;
  readonly left: number;
  readonly right: number;
}

const wallsOf = (curve: Curve): readonly Wall[] => {
  const found: Wall[] = [];

  for (let index = -8 * GRID; index <= 8 * GRID; index += 1) {
    const point = index / GRID;
    const left = sideLimit(curve, point, -1)?.code ?? 0;
    const right = sideLimit(curve, point, 1)?.code ?? 0;

    if (left !== 0 || right !== 0) {
      found.push({ at: point, left, right });
    }
  }

  return found;
};

/**
 * Where a domain of the kind x > a (direction 1) or x < a (direction −1)
 * begins. Undefined when the function also exists far away on the other side.
 */
const domainEdge = (curve: Curve, direction: number): number | undefined => {
  if (!Number.isNaN(curve.at(-direction * 1e6))) {
    return undefined;
  }

  for (let index = -8 * GRID; index <= 8 * GRID; index += 1) {
    const point = (direction * index) / GRID;

    if (
      Number.isNaN(curve.at(point - direction * 1e-6)) &&
      Number.isFinite(curve.at(point + direction * 1e-6))
    ) {
      return point === 0 ? 0 : point;
    }
  }

  return undefined;
};

const domainStart = (curve: Curve): number => {
  const start = domainEdge(curve, 1);

  if (start === undefined) {
    throw new Error(`${curve.tex}: the domain has no left end`);
  }

  return start;
};

/** 1 for an even function, −1 for an odd one, 0 otherwise. */
const symmetryOf = (curve: Curve): number => {
  let even = true;
  let odd = true;
  let pairs = 0;

  for (let index = 0; index < 12; index += 1) {
    const right = curve.at(0.37 + 0.61 * index);
    const left = curve.at(-0.37 - 0.61 * index);

    if (Number.isFinite(right) !== Number.isFinite(left)) {
      return 0;
    }

    if (Number.isFinite(right)) {
      pairs += 1;
      even &&= Math.abs(left - right) < 1e-9;
      odd &&= Math.abs(left + right) < 1e-9;
    }
  }

  if (pairs === 0 || (!even && !odd)) {
    return 0;
  }

  return even ? 1 : -1;
};

/** The slanted asymptote y = mx + q on one side. */
const slantOf = (curve: Curve, direction: number) => {
  const m = friendly(curve.at(direction * 1e12) / (direction * 1e12), 1e-5);
  const q = friendly(curve.at(direction * 1e6) - m * direction * 1e6, 1e-4);

  return { m, q };
};

/** Friendly real roots of a polynomial, with or without a change of sign. */
const polyRoots = (coefficients: readonly number[]): readonly number[] => {
  const found: number[] = [];

  const size = polyAt(
    coefficients.map((entry) => Math.abs(entry)),
    1
  );

  for (let index = -8 * GRID; index <= 8 * GRID; index += 1) {
    const x = index / GRID;
    const scale = size * Math.max(1, Math.abs(x)) ** (coefficients.length - 1);

    if (Math.abs(polyAt(coefficients, x)) < 1e-10 * scale) {
      found.push(x);
    }
  }

  return found;
};

const coefficientsOf = (subject: Subject): readonly number[] => {
  if (subject.curve.coefficients === undefined) {
    throw new Error(`${subject.curve.tex} is not a polynomial`);
  }

  return subject.curve.coefficients;
};

/** The zeros of f″: all of them for a polynomial, otherwise the ones where it changes sign. */
const bendZeros = (subject: Subject): readonly number[] =>
  subject.curve.coefficients === undefined
    ? subject.flexes()
    : polyRoots(polyDerive(polyDerive(subject.curve.coefficients)));

/** How many times the graph crosses the horizontal line y = level. */
const crossingsOf = (subject: Subject, level: number): number => {
  const touches = subject
    .turns()
    .some((turn) => Math.abs(heightAt(subject, turn.at) - level) < 1e-6);

  if (touches || subject.inE) {
    throw new Error(`${subject.curve.tex}: y = ${level} cannot be counted`);
  }

  const shifted = plus(subject.curve, poly(-level));
  const probe = levelOf({ ...subject, curve: shifted });
  let count = 0;

  for (let index = -60 * GRID; index < 60 * GRID; index += 1) {
    const crossing =
      signAt(probe, (index - 0.5) / GRID) *
        signAt(probe, (index + 0.5) / GRID) ===
      -1;

    count += crossing && !isBreak(subject, index / GRID) ? 1 : 0;
  }

  return count;
};

/** The misconceptions a topic can catch on the steps built from parts. */
interface Traps {
  readonly split?: string;
  readonly ordinate?: string;
  readonly always?: string;
  readonly bendOnly?: string;
}

const trapOf = (misconceptionId: string | undefined, value: number) =>
  misconceptionId === undefined ? {} : { trap: { misconceptionId, value } };

type Maker = (subject: Subject, traps: Traps) => readonly StepSpec[];

const one =
  (make: (subject: Subject, traps: Traps) => StepSpec): Maker =>
  (subject, traps) => [make(subject, traps)];

/** A step that asks an abscissa: the number itself, or the exponent n of x = e^n. */
const xStep = (subject: Subject, label: string, t: number): StepSpec =>
  ask(subject.inE ? `${label}: x = eⁿ con n =` : `${label}: x =`, friendly(t));

/** The steps that ask an ordinate: one number, or k and n of y = k · e^n. */
const ySteps = (
  subject: Subject,
  label: string,
  t: number,
  trapId?: string
): readonly StepSpec[] => {
  const form = withE(heightAt(subject, t));

  if (form.power === 0) {
    return [ask(`${label}: y =`, form.factor, trapOf(trapId, 0))];
  }

  return [
    ask(`${label}: y = k · eⁿ con k =`, form.factor),
    ask(`${label}: y = k · eⁿ con n =`, form.power),
  ];
};

const maximaOf = (subject: Subject): readonly number[] =>
  subject
    .turns()
    .filter((turn) => turn.kind === 1)
    .map((turn) => turn.at);

const minimaOf = (subject: Subject): readonly number[] =>
  subject
    .turns()
    .filter((turn) => turn.kind === -1)
    .map((turn) => turn.at);

const stationaryOf = (subject: Subject): readonly number[] =>
  subject.turns().map((turn) => turn.at);

const KIND_CODE =
  "scrivi 1 se è un massimo relativo, −1 se è un minimo relativo, 0 se è un flesso a tangente orizzontale";

const INFINITY_CODE = "scrivi 1 se è +∞, −1 se è −∞";
const LIMIT_CODE = "scrivi 1 se è +∞, −1 se è −∞, 0 se è finito";

const wallOf = (subject: Subject): Wall =>
  only(wallsOf(subject.curve), "vertical asymptote");

const startLimit = (subject: Subject): Limit => {
  const found = sideLimit(subject.curve, domainStart(subject.curve), 1);

  if (found === undefined) {
    throw new Error(
      `${subject.curve.tex}: no limit at the start of the domain`
    );
  }

  return found;
};

/**
 * Everything a problem can ask about a function. A problem is a function and
 * a short list of these names; each name becomes one step (two for an
 * ordinate that contains a power of e).
 */
const simple = {
  bendFormula: one((subject) =>
    askFormula(
      "f″(x) =",
      polyWrite(polyDerive(polyDerive(coefficientsOf(subject))), false)
    )
  ),
  bendZero: one((subject) =>
    xStep(subject, "Zero di f″(x)", only(bendZeros(subject), "zero of f″"))
  ),
  bendZeroCount: one((subject) =>
    ask("Quanti zeri ha f″(x)?", bendZeros(subject).length)
  ),
  bendZeroMax: one((subject) =>
    xStep(
      subject,
      "Zero più grande di f″(x)",
      edge(bendZeros(subject), true, "zero of f″")
    )
  ),
  bendZeroMin: one((subject) =>
    xStep(
      subject,
      "Zero più piccolo di f″(x)",
      edge(bendZeros(subject), false, "zero of f″")
    )
  ),
  domEnd: one((subject) => {
    const end = domainEdge(subject.curve, -1);

    if (end === undefined) {
      throw new Error(`${subject.curve.tex}: the domain has no right end`);
    }

    return ask("Il dominio è x < a oppure x ≤ a: a =", friendly(end));
  }),
  domStart: one((subject) =>
    ask(
      "Il dominio è x > a oppure x ≥ a: a =",
      friendly(domainStart(subject.curve))
    )
  ),
  downRuns: one((subject) =>
    ask(
      "In quanti intervalli la concavità è verso il basso?",
      runsOf(subject, bendOf(subject), -1)
    )
  ),
  extCount: one((subject, traps) =>
    ask(
      "Quanti sono massimi o minimi relativi?",
      subject.turns().filter((turn) => turn.kind !== 0).length,
      trapOf(traps.always, subject.turns().length)
    )
  ),
  fallingRuns: one((subject) =>
    ask(
      "In quanti intervalli separati f è decrescente?",
      runsOf(subject, slopeOf(subject), -1)
    )
  ),
  fallingRunsSplit: one((subject, traps) => {
    const count = runsOf(subject, slopeOf(subject), -1);

    return ask(
      "In quanti intervalli separati f è decrescente?",
      count,
      trapOf(traps.split, count - 1)
    );
  }),
  flexCount: one((subject, traps) =>
    ask(
      "Quanti punti di flesso ha?",
      subject.flexes().length,
      trapOf(traps.bendOnly, bendZeros(subject).length)
    )
  ),
  flexMaxX: one((subject) =>
    xStep(
      subject,
      "Flesso più a destra",
      edge(subject.flexes(), true, "inflection")
    )
  ),
  flexMaxY: (subject) =>
    ySteps(
      subject,
      "Ordinata del flesso più a destra",
      edge(subject.flexes(), true, "inflection")
    ),
  flexMinX: one((subject) =>
    xStep(
      subject,
      "Flesso più a sinistra",
      edge(subject.flexes(), false, "inflection")
    )
  ),
  flexSlope: one((subject) =>
    ask(
      "Pendenza della tangente nel flesso: m =",
      friendly(
        slopeAt(
          subject.curve,
          placeOf(subject, only(subject.flexes(), "inflection"))
        )
      )
    )
  ),
  flexX: one((subject) =>
    xStep(subject, "Punto di flesso", only(subject.flexes(), "inflection"))
  ),
  flexY: (subject) =>
    ySteps(
      subject,
      "Ordinata del flesso",
      only(subject.flexes(), "inflection")
    ),
  horizMinus: one((subject) =>
    ask(
      "Asintoto orizzontale per x che tende a −∞: y =",
      friendly(endLimit(subject.curve, -1).value, 1e-5)
    )
  ),
  horizPlus: one((subject) =>
    ask(
      "Asintoto orizzontale per x che tende a +∞: y =",
      friendly(endLimit(subject.curve, 1).value, 1e-5)
    )
  ),
  kindFirst: one((subject) =>
    ask(
      `Punto stazionario più a sinistra: ${KIND_CODE}`,
      edge(subject.turns(), false, "stationary point").kind
    )
  ),
  kindLast: one((subject) =>
    ask(
      `Punto stazionario più a destra: ${KIND_CODE}`,
      edge(subject.turns(), true, "stationary point").kind
    )
  ),
  limMinus: one((subject) =>
    ask(
      `Limite per x che tende a −∞: ${LIMIT_CODE}`,
      endLimit(subject.curve, -1).code
    )
  ),
  limPlus: one((subject) =>
    ask(
      `Limite per x che tende a +∞: ${LIMIT_CODE}`,
      endLimit(subject.curve, 1).code
    )
  ),
  limStart: one((subject) =>
    ask(
      `Limite per x che tende a ${shown(domainStart(subject.curve))} da destra: ${LIMIT_CODE}`,
      startLimit(subject).code
    )
  ),
  limStartValue: one((subject) =>
    ask(
      `Limite per x che tende a ${shown(domainStart(subject.curve))} da destra`,
      friendly(startLimit(subject).value, 1e-5)
    )
  ),
  maxCount: one((subject) =>
    ask("Quanti massimi relativi ha?", maximaOf(subject).length)
  ),
  maxX: one((subject) =>
    xStep(
      subject,
      "Punto di massimo relativo",
      only(maximaOf(subject), "maximum")
    )
  ),
  maxY: (subject) =>
    ySteps(subject, "Massimo relativo", only(maximaOf(subject), "maximum")),
  minCount: one((subject) =>
    ask("Quanti minimi relativi ha?", minimaOf(subject).length)
  ),
  minX: one((subject) =>
    xStep(
      subject,
      "Punto di minimo relativo",
      only(minimaOf(subject), "minimum")
    )
  ),
  minY: (subject) =>
    ySteps(subject, "Minimo relativo", only(minimaOf(subject), "minimum")),
  obliqueM: one((subject) =>
    ask(
      "Asintoto obliquo y = mx + q per x che tende a +∞: m =",
      slantOf(subject.curve, 1).m
    )
  ),
  obliqueMMinus: one((subject) =>
    ask(
      "Asintoto obliquo y = mx + q per x che tende a −∞: m =",
      slantOf(subject.curve, -1).m
    )
  ),
  obliqueQ: one((subject) =>
    ask(
      "Stesso asintoto, per x che tende a +∞: q =",
      slantOf(subject.curve, 1).q
    )
  ),
  obliqueQMinus: one((subject) =>
    ask(
      "Stesso asintoto, per x che tende a −∞: q =",
      slantOf(subject.curve, -1).q
    )
  ),
  risingRight: one((subject) =>
    ask(
      "A destra di quel punto: scrivi 1 se f è crescente, −1 se è decrescente",
      signAt(
        slopeOf(subject),
        only(stationaryOf(subject), "stationary point") + NEAR
      )
    )
  ),
  risingRuns: one((subject) =>
    ask(
      "In quanti intervalli separati f è crescente?",
      runsOf(subject, slopeOf(subject), 1)
    )
  ),
  slopeFormula: one((subject) =>
    askFormula("f′(x) =", polyWrite(polyDerive(coefficientsOf(subject)), false))
  ),
  slopeZero: one((subject) =>
    xStep(
      subject,
      "Zero di f′(x)",
      only(stationaryOf(subject), "stationary point")
    )
  ),
  slopeZeroCount: one((subject) =>
    ask("Quanti zeri ha f′(x)?", subject.turns().length)
  ),
  slopeZeroMax: one((subject) =>
    xStep(
      subject,
      "Zero più grande di f′(x)",
      edge(stationaryOf(subject), true, "stationary point")
    )
  ),
  slopeZeroMin: one((subject) =>
    xStep(
      subject,
      "Zero più piccolo di f′(x)",
      edge(stationaryOf(subject), false, "stationary point")
    )
  ),
  statCount: one((subject) =>
    ask("Quanti punti stazionari ha?", subject.turns().length)
  ),
  statKind: one((subject) =>
    ask(
      `Tipo del punto stazionario: ${KIND_CODE}`,
      only(subject.turns(), "stationary point").kind
    )
  ),
  statMaxX: one((subject) =>
    xStep(
      subject,
      "Punto stazionario più a destra",
      edge(stationaryOf(subject), true, "stationary point")
    )
  ),
  statMaxY: (subject, traps) =>
    ySteps(
      subject,
      "Ordinata del punto stazionario più a destra",
      edge(stationaryOf(subject), true, "stationary point"),
      traps.ordinate
    ),
  statMinX: one((subject) =>
    xStep(
      subject,
      "Punto stazionario più a sinistra",
      edge(stationaryOf(subject), false, "stationary point")
    )
  ),
  statMinY: (subject, traps) =>
    ySteps(
      subject,
      "Ordinata del punto stazionario più a sinistra",
      edge(stationaryOf(subject), false, "stationary point"),
      traps.ordinate
    ),
  statX: one((subject) =>
    xStep(
      subject,
      "Punto stazionario",
      only(stationaryOf(subject), "stationary point")
    )
  ),
  statY: (subject, traps) =>
    ySteps(
      subject,
      "Ordinata del punto stazionario",
      only(stationaryOf(subject), "stationary point"),
      traps.ordinate
    ),
  symmetry: one((subject) =>
    ask(
      "Simmetria: scrivi 1 se la funzione è pari, −1 se è dispari, 0 se non è né pari né dispari",
      symmetryOf(subject.curve)
    )
  ),
  upRight: one((subject) =>
    ask(
      "A destra di quel punto: scrivi 1 se la concavità è verso l’alto, −1 se è verso il basso",
      signAt(bendOf(subject), only(bendZeros(subject), "zero of f″") + NEAR)
    )
  ),
  upRuns: one((subject) =>
    ask(
      "In quanti intervalli la concavità è verso l’alto?",
      runsOf(subject, bendOf(subject), 1)
    )
  ),
  vert: one((subject) =>
    ask("Asintoto verticale: x =", friendly(wallOf(subject).at))
  ),
  vertLeft: one((subject) =>
    ask(
      `Limite da sinistra nell’asintoto verticale: ${INFINITY_CODE}`,
      wallOf(subject).left
    )
  ),
  vertMax: one((subject) =>
    ask(
      "Asintoto verticale più a destra: x =",
      friendly(edge(wallsOf(subject.curve), true, "vertical asymptote").at)
    )
  ),
  vertMin: one((subject) =>
    ask(
      "Asintoto verticale più a sinistra: x =",
      friendly(edge(wallsOf(subject.curve), false, "vertical asymptote").at)
    )
  ),
  vertRight: one((subject) =>
    ask(
      `Limite da destra nell’asintoto verticale: ${INFINITY_CODE}`,
      wallOf(subject).right
    )
  ),
  yAxis: one((subject) =>
    ask("Intersezione con l’asse y: y =", friendly(subject.curve.at(0)))
  ),
  zero: one((subject) =>
    xStep(subject, "Zero della funzione", only(subject.zeros(), "zero"))
  ),
  zeroCount: one((subject) =>
    ask("Quanti zeri ha la funzione?", subject.zeros().length)
  ),
  zeroMax: one((subject) =>
    xStep(
      subject,
      "Zero più grande della funzione",
      edge(subject.zeros(), true, "zero")
    )
  ),
  zeroMin: one((subject) =>
    xStep(
      subject,
      "Zero più piccolo della funzione",
      edge(subject.zeros(), false, "zero")
    )
  ),
} satisfies Record<string, Maker>;

const SIGN_CODE = "scrivi 1 se è positivo, −1 se è negativo, 0 se è nullo";

/** The questions that need a number: a point, or the level of a horizontal line. */
const pointed = {
  bendSign: (subject: Subject, point: number) =>
    ask(
      `Segno di f″(${shown(point)}): ${SIGN_CODE}`,
      signAt(bendOf(subject), point)
    ),
  bendValue: (subject: Subject, point: number) =>
    ask(
      `f″(${shown(point)}) =`,
      polyAt(polyDerive(polyDerive(coefficientsOf(subject))), point)
    ),
  slopeSign: (subject: Subject, point: number) =>
    ask(
      `Segno di f′(${shown(point)}): ${SIGN_CODE}`,
      signAt(slopeOf(subject), point)
    ),
  solutions: (subject: Subject, level: number) =>
    ask(
      `Quante soluzioni ha l’equazione f(x) = ${shown(level)}?`,
      crossingsOf(subject, level)
    ),
  upAt: (subject: Subject, point: number) =>
    ask(
      `Concavità in x = ${shown(point)}: scrivi 1 se è verso l’alto, −1 se è verso il basso`,
      signAt(bendOf(subject), point)
    ),
};

/** A step that needs a point or a level: its name and that number. */
type PointedPart = readonly [name: keyof typeof pointed, value: number];

type Part = keyof typeof simple | PointedPart;

const isPointed = (part: Part): part is PointedPart => Array.isArray(part);

const stepsOf = (
  subject: Subject,
  part: Part,
  traps: Traps
): readonly StepSpec[] => {
  if (isPointed(part)) {
    const [name, value] = part;

    return [pointed[name](subject, value)];
  }

  return simple[part](subject, traps);
};

/** One problem: a function and what to ask about it. */
type Task = readonly [subject: Subject, parts: readonly Part[]];

const problemsOf = (
  tasks: readonly Task[],
  instruction: string,
  traps: Traps = {}
) =>
  ramp(tasks, ([subject, parts]) => ({
    prompt: [text(instruction), formula(`f(x) = ${subject.curve.tex}`)],
    steps: parts.flatMap((part) => stepsOf(subject, part, traps)),
  }));

const monotonia = skill({
  after: ["mat.der.lagrange", "mat.fn.monotonia"],
  example: {
    prompt: [
      text("Studia dove la funzione cresce e dove decresce."),
      formula("f(x) = x^{3} - 3x^{2} - 9x"),
    ],
    steps: [
      [
        text("Calcola la derivata prima e scomponila."),
        formula("f'(x) = 3x^{2} - 6x - 9 = 3(x + 1)(x - 3)"),
      ],
      [text("Trova dove la derivata vale 0."), formula("x = -1 \\qquad x = 3")],
      [
        text(
          "Studia il segno. È una parabola rivolta verso l’alto: è positiva fuori dalle radici, negativa in mezzo."
        ),
        formula(
          "f'(x) > 0 \\iff x < -1 \\ \\text{oppure} \\ x > 3 \\qquad f'(x) < 0 \\iff -1 < x < 3"
        ),
      ],
      [
        text(
          "Concludi. La funzione cresce per x < −1 e per x > 3. Decresce tra −1 e 3."
        ),
      ],
    ],
  },
  id: MONOTONIA,
  lesson: [
    text(
      "Una funzione è crescente in un intervallo se, andando verso destra, il grafico sale. È decrescente se scende. La derivata prima lo dice senza disegnare."
    ),
    text(
      "Regola. Se f′(x) > 0 in tutti i punti di un intervallo, lì f è crescente. Se f′(x) < 0, lì f è decrescente. È una conseguenza del teorema di Lagrange."
    ),
    formula(
      "f'(x) > 0 \\Rightarrow f \\text{ crescente} \\qquad f'(x) < 0 \\Rightarrow f \\text{ decrescente}"
    ),
    text(
      "Metodo. Calcola f′(x). Trova dove vale 0. Studia il segno di f′(x) negli intervalli tra questi punti."
    ),
    formula(
      "f(x) = x^{2} - 2x \\qquad f'(x) = 2x - 2 \\qquad f'(x) > 0 \\iff x > 1"
    ),
    text("Quindi f è decrescente per x < 1 e crescente per x > 1."),
    text(
      "Attenzione al dominio. Un punto escluso dal dominio spezza gli intervalli. La funzione 1/x ha derivata negativa ovunque, ma decresce in due intervalli separati: x < 0 e x > 0."
    ),
    text(
      "Errore tipico: studiare il segno di f(x) invece di quello di f′(x). Il segno di f dice se il grafico sta sopra l’asse x, non se sale."
    ),
  ],
  misconceptions: [
    {
      answer: 2,
      description:
        "Unisci in un solo intervallo due intervalli separati da un punto escluso dal dominio",
      id: INTERVALLI_UNITI,
      note: "Un punto fuori dal dominio spezza l’intervallo. La funzione 1/x decresce per x < 0 e per x > 0: sono due intervalli separati, non uno solo.",
      question:
        "La funzione f(x) = 1/x ha f′(x) < 0 in tutto il dominio. In quanti intervalli separati è decrescente?",
    },
  ],
  needs: ["mat.der.miste", "mat.fn.segno"],
  problems: problemsOf(
    [
      [study(poly(1, -4, 0)), ["slopeFormula", "slopeZero", "risingRight"]],
      [study(poly(-1, 6, 1)), ["slopeFormula", "slopeZero", "risingRight"]],
      [
        study(poly(1, 0, -3, 0)),
        ["slopeFormula", "slopeZeroMin", "slopeZeroMax", "risingRuns"],
      ],
      [
        study(poly(-1, 3, 0, 0)),
        ["slopeFormula", "slopeZeroMin", "slopeZeroMax", "fallingRuns"],
      ],
      [
        study(poly(1, 0, 3, 0)),
        ["slopeFormula", "slopeZeroCount", "fallingRuns"],
      ],
      [
        study(poly(2, -9, 12, -1)),
        ["slopeFormula", "slopeZeroMin", "slopeZeroMax", "fallingRuns"],
      ],
      [study(poly(1, -3, 3, 0)), ["slopeFormula", "slopeZero", "fallingRuns"]],
      [
        study(poly(1, 0, -8, 0, 0)),
        ["slopeFormula", "slopeZeroMin", "slopeZeroMax", "risingRuns"],
      ],
      [
        study(ratio([1, 0, 1], [1, 0])),
        ["slopeZeroMin", "slopeZeroMax", "fallingRunsSplit"],
      ],
      [study(times(X, EXP)), ["slopeZero", "risingRight"]],
      [
        study(plus(poly(1, 0, 0), times(poly(-8), LN))),
        ["slopeZero", "risingRight"],
      ],
      [
        study(times(poly(1, 0, 0), EXP_MINUS)),
        ["slopeZeroMin", "slopeZeroMax", "risingRuns"],
      ],
      [
        study(ratio([1, 0, 0], [1, -1])),
        ["slopeZeroMin", "slopeZeroMax", "fallingRunsSplit"],
      ],
      [
        study(ratio([1, 0], [1, 0, 1])),
        ["slopeZeroMin", "slopeZeroMax", "risingRuns", "fallingRuns"],
      ],
    ],
    "Studia dove la funzione cresce e dove decresce.",
    { split: INTERVALLI_UNITI }
  ),
  title: "Crescenza e decrescenza con la derivata prima",
  unit: UNIT,
});

const stazionari = skill({
  after: [MONOTONIA, "mat.der.tangente"],
  example: {
    prompt: [
      text("Trova i punti stazionari della funzione."),
      formula("f(x) = x^{3} - 12x + 3"),
    ],
    steps: [
      [text("Calcola la derivata prima."), formula("f'(x) = 3x^{2} - 12")],
      [
        text("Risolvi f′(x) = 0."),
        formula("3x^{2} = 12 \\iff x^{2} = 4 \\iff x = \\pm 2"),
      ],
      [
        text("Calcola le ordinate con f, non con f′."),
        formula("f(-2) = -8 + 24 + 3 = 19 \\qquad f(2) = 8 - 24 + 3 = -13"),
      ],
      [text("I punti stazionari sono (−2; 19) e (2; −13).")],
    ],
  },
  id: STAZIONARI,
  lesson: [
    text(
      "Un punto stazionario è un punto del dominio in cui la derivata prima vale 0."
    ),
    formula("f'(x_{0}) = 0"),
    text(
      "Lì la retta tangente è orizzontale: ha pendenza 0. La sua equazione è y = f(x₀)."
    ),
    text(
      "Metodo. Calcola f′(x). Risolvi l’equazione f′(x) = 0. Tieni solo le soluzioni che stanno nel dominio di f."
    ),
    formula("f(x) = x^{2} - 4x + 1 \\qquad f'(x) = 2x - 4 = 0 \\iff x = 2"),
    text("L’ordinata del punto si calcola con f, non con f′."),
    formula(
      "f(2) = 4 - 8 + 1 = -3 \\qquad \\text{punto stazionario } (2;\\,-3)"
    ),
    text(
      "Una funzione può avere più punti stazionari, oppure nessuno. Per esempio f(x) = eˣ ha derivata eˣ, che è sempre positiva e non vale mai 0."
    ),
    text(
      "Errore tipico: sostituire x₀ in f′ per trovare l’ordinata. Si ottiene sempre 0, che non è l’ordinata del punto."
    ),
  ],
  misconceptions: [
    {
      answer: 4,
      description:
        "Calcoli l’ordinata del punto stazionario con f′ invece che con f, e ottieni 0",
      id: ORDINATA_CON_DERIVATA,
      note: "In un punto stazionario f′ vale sempre 0: non dice l’ordinata. L’ordinata è f(x₀). Qui f(1) = 1 − 2 + 5 = 4.",
      question:
        "f(x) = x² − 2x + 5 ha un punto stazionario in x = 1. Qual è la sua ordinata?",
    },
  ],
  needs: ["mat.der.miste"],
  problems: problemsOf(
    [
      [study(poly(1, -6, 5)), ["statX", "statY"]],
      [study(poly(-1, 4, 0)), ["statX", "statY"]],
      [
        study(poly(1, 0, -3, 0)),
        ["statMinX", "statMinY", "statMaxX", "statMaxY"],
      ],
      [study(poly(1, 0, 1, 0)), ["slopeFormula", "statCount"]],
      [
        study(poly(1, -6, 9, 1)),
        ["statMinX", "statMinY", "statMaxX", "statMaxY"],
      ],
      [study(poly(1, -3, 3, 0)), ["statCount", "statX", "statY"]],
      [
        study(poly(1, 0, -2, 0, 0)),
        ["statCount", "statMinX", "statMaxX", "statMinY"],
      ],
      [
        study(poly(2, 3, -12, 0)),
        ["statMinX", "statMinY", "statMaxX", "statMaxY"],
      ],
      [study(plus(X, times(poly(-2), ROOT))), ["statX", "statY"]],
      [
        study(ratio([1, 0, 4], [1, 0])),
        ["statMinX", "statMinY", "statMaxX", "statMaxY"],
      ],
      [study(times(X, EXP)), ["statX", "statY"]],
      [
        study(ratio([1, -3, 3], [1, -1])),
        ["statMinX", "statMinY", "statMaxX", "statMaxY"],
      ],
      [
        study(times(poly(1, 0, 0), EXP_MINUS)),
        ["statMinX", "statMaxX", "statMaxY"],
      ],
      [study(over(LN, X), { inE: true }), ["statX", "statY"]],
    ],
    "Trova i punti stazionari della funzione.",
    { ordinate: ORDINATA_CON_DERIVATA }
  ),
  title: "I punti stazionari",
  unit: UNIT,
});

const massimiMinimi = skill({
  contains: [
    [STAZIONARI, 0.8],
    [MONOTONIA, 0.5],
  ],
  example: {
    prompt: [
      text("Trova i massimi e i minimi relativi della funzione."),
      formula("f(x) = x^{3} - 3x^{2} - 9x + 5"),
    ],
    steps: [
      [
        text("Calcola la derivata prima e trova i punti stazionari."),
        formula(
          "f'(x) = 3x^{2} - 6x - 9 = 3(x + 1)(x - 3) = 0 \\iff x = -1,\\ x = 3"
        ),
      ],
      [
        text(
          "Studia il segno di f′: positiva fuori dalle radici, negativa in mezzo."
        ),
        formula("f' : \\ + \\ (-1) \\ - \\ (3) \\ +"),
      ],
      [
        text(
          "In x = −1 la derivata passa da positiva a negativa: massimo relativo. In x = 3 passa da negativa a positiva: minimo relativo."
        ),
      ],
      [
        text("Calcola le ordinate con f."),
        formula(
          "f(-1) = -1 - 3 + 9 + 5 = 10 \\qquad f(3) = 27 - 27 - 27 + 5 = -22"
        ),
      ],
    ],
  },
  id: MASSIMI,
  lesson: [
    text(
      "Un massimo relativo è un punto in cui f vale più che nei punti vicini. Un minimo relativo è un punto in cui vale meno. «Relativo» vuol dire: rispetto ai vicini, non a tutto il grafico."
    ),
    text(
      "Se f è derivabile, i massimi e i minimi relativi interni al dominio sono punti stazionari. Quindi si cercano tra le soluzioni di f′(x) = 0."
    ),
    text(
      "Per sapere di che tipo è un punto stazionario x₀, guarda il segno di f′ prima e dopo x₀."
    ),
    text(
      "Se f′ passa da positiva a negativa, f prima sale e poi scende: x₀ è un punto di massimo relativo. Se f′ passa da negativa a positiva, f prima scende e poi sale: x₀ è un punto di minimo relativo."
    ),
    text(
      "Se f′ ha lo stesso segno prima e dopo, il punto non è né massimo né minimo: è un flesso a tangente orizzontale."
    ),
    formula(
      "f(x) = x^{3} \\qquad f'(x) = 3x^{2} \\qquad f'(0) = 0, \\ \\text{ma } f'(x) > 0 \\text{ per } x \\neq 0"
    ),
    text(
      "Il numero x₀ si chiama punto di massimo (o di minimo). Il valore f(x₀) si chiama massimo (o minimo) relativo."
    ),
    text(
      "Errore tipico: chiamare massimo o minimo ogni punto stazionario. Il segno di f′ va sempre controllato."
    ),
  ],
  misconceptions: [
    {
      answer: 0,
      description:
        "Consideri massimo o minimo ogni punto stazionario, senza controllare il segno di f′",
      id: SEMPRE_ESTREMO,
      note: "f′(x₀) = 0 non basta. Serve che f′ cambi segno. Per x³ la derivata 3x² è positiva prima e dopo 0: lì c’è un flesso a tangente orizzontale.",
      question:
        "f(x) = x³ ha un punto stazionario in x = 0. Quanti massimi o minimi relativi ha la funzione?",
    },
  ],
  needs: [MONOTONIA, STAZIONARI],
  problems: problemsOf(
    [
      [study(poly(1, -2, 0)), ["statX", "statKind", "statY"]],
      [study(poly(-1, 4, 1)), ["statX", "statKind", "statY"]],
      [study(poly(1, 0, -3, 0)), ["maxX", "maxY", "minX", "minY"]],
      [study(poly(-1, 3, 0, 0)), ["maxX", "maxY", "minX", "minY"]],
      [study(poly(1, 0, 0, 0)), ["statX", "statKind", "extCount"]],
      [study(poly(1, -6, 9, 0)), ["maxX", "maxY", "minX", "minY"]],
      [study(poly(1, -4, 0, 0, 0)), ["statCount", "extCount", "minX", "minY"]],
      [study(poly(1, 0, -8, 0, 3)), ["minCount", "maxX", "maxY", "statMinX"]],
      [study(ratio([1, 0, 1], [1, 0])), ["maxX", "maxY", "minX", "minY"]],
      [study(ratio([1, 0, 0], [1, -1])), ["maxX", "maxY", "minX", "minY"]],
      [study(times(X, EXP_MINUS)), ["statX", "statKind", "statY"]],
      [
        study(plus(poly(1, 0, 0), times(poly(-8), LN))),
        ["statCount", "statX", "statKind"],
      ],
      [
        study(times(poly(1, 0, 0, 0), EXP)),
        ["statCount", "extCount", "minX", "kindLast"],
      ],
      [
        study(poly(3, 0, -5, 0, 0, 0)),
        ["statCount", "extCount", "maxY", "minY"],
      ],
    ],
    "Trova e classifica i punti stazionari della funzione.",
    { always: SEMPRE_ESTREMO }
  ),
  title: "Massimi e minimi relativi",
  unit: UNIT,
});

/** The absolute extremes on a closed interval: values at the ends and at the stationary points inside. */
const closedStudy = (curve: Curve, from: number, to: number) => {
  const inside = study(curve)
    .turns()
    .map((turn) => turn.at)
    .filter((point) => point > from && point < to);

  const points = [from, ...inside, to];
  const heights = points.map((point) => friendly(curve.at(point)));
  const insideHeights = inside.map((point) => friendly(curve.at(point)));
  const top = Math.max(...heights);
  const bottom = Math.min(...heights);

  return {
    bottom,
    bottomPoints: points.filter((_, index) => heights[index] === bottom),
    // What a learner finds who compares the stationary points only.
    insideBottom:
      insideHeights.length === 0 ? bottom : Math.min(...insideHeights),
    insideTop: insideHeights.length === 0 ? top : Math.max(...insideHeights),
    top,
    topPoints: points.filter((_, index) => heights[index] === top),
  };
};

const whereSteps = (label: string, points: readonly number[]) =>
  points.length === 1 ? [ask(label, points[0] ?? 0)] : [];

const assoluti = skill({
  after: ["mat.lim.teoremi-continue"],
  contains: [[STAZIONARI, 0.5]],
  example: {
    prompt: [
      text(
        "Trova il massimo e il minimo assoluti della funzione nell’intervallo chiuso."
      ),
      formula("f(x) = x^{3} - 3x^{2} + 1, \\qquad x \\in [-1;\\, 4]"),
    ],
    steps: [
      [
        text("Trova i punti stazionari."),
        formula("f'(x) = 3x^{2} - 6x = 3x(x - 2) = 0 \\iff x = 0,\\ x = 2"),
      ],
      [
        text(
          "Tutti e due stanno dentro l’intervallo. Calcola f lì e nei due estremi."
        ),
        formula(
          "f(-1) = -3 \\qquad f(0) = 1 \\qquad f(2) = -3 \\qquad f(4) = 17"
        ),
      ],
      [
        text(
          "Confronta. Il massimo assoluto è 17, nell’estremo x = 4. Il minimo assoluto è −3, raggiunto in x = −1 e in x = 2."
        ),
      ],
    ],
  },
  id: ASSOLUTI,
  lesson: [
    text(
      "Il massimo assoluto di f in un intervallo è il valore più grande che f assume lì. Il minimo assoluto è il più piccolo."
    ),
    text(
      "Teorema di Weierstrass: una funzione continua in un intervallo chiuso e limitato [a; b] ha sempre massimo e minimo assoluti."
    ),
    text(
      "Dove possono stare? Solo in tre tipi di punti: i punti stazionari interni, gli estremi a e b, i punti in cui f non è derivabile."
    ),
    text(
      "Metodo. Trova i punti stazionari che cadono dentro l’intervallo. Calcola f in questi punti e nei due estremi. Il valore più grande è il massimo assoluto, il più piccolo è il minimo assoluto."
    ),
    formula(
      "f(x) = x^{2} - 2x \\ \\text{ in } [0;\\, 3]: \\qquad f(0) = 0 \\qquad f(1) = -1 \\qquad f(3) = 3"
    ),
    text(
      "Qui il minimo assoluto è −1, nel punto stazionario x = 1. Il massimo assoluto è 3, nell’estremo x = 3."
    ),
    text("Non serve studiare il segno di f′: basta confrontare i valori."),
    text(
      "Errore tipico: confrontare solo i punti stazionari e dimenticare gli estremi. Spesso il massimo o il minimo assoluto sta proprio in un estremo."
    ),
  ],
  misconceptions: [
    {
      answer: 3,
      description:
        "Confronti solo i punti stazionari e dimentichi gli estremi dell’intervallo",
      id: SOLO_STAZIONARI,
      note: "In un intervallo chiuso vanno confrontati anche f(a) e f(b). Qui i valori sono 0, −1 e 3: il massimo assoluto è 3, nell’estremo x = 3.",
      question:
        "In [0; 3] la funzione f(x) = x² − 2x vale 0 in x = 0, vale −1 nel punto stazionario x = 1 e vale 3 in x = 3. Qual è il massimo assoluto?",
    },
  ],
  needs: [MASSIMI],
  problems: ramp(
    [
      [poly(2, 1), 0, 3],
      [poly(1, -4, 0), 0, 5],
      [poly(1, 0, 0), -1, 3],
      [poly(-1, 2, 0), -1, 2],
      [poly(1, 0, -3, 0), 0, 2],
      [poly(1, 0, -3, 0), -3, 3],
      [poly(1, -6, 9, 0), 0, 5],
      [poly(1, 0, -12, 0), -3, 5],
      [poly(1, 0, -2, 0, 0), -2, 1],
      [ratio([1, 0, 4], [1, 0]), 1, 4],
      [poly(2, -3, -12, 0), -2, 3],
      [ratio([1, 0, 3], [1, 1]), 0, 3],
      [plus(X, times(poly(-2), ROOT)), 0, 9],
    ] as const,
    ([curve, from, to]) => {
      const found = closedStudy(curve, from, to);

      return {
        prompt: [
          text(
            "Trova il massimo e il minimo assoluti della funzione nell’intervallo chiuso."
          ),
          formula(
            `f(x) = ${curve.tex}, \\qquad x \\in [${texNumber(from)};\\, ${texNumber(to)}]`
          ),
        ],
        steps: [
          ask(
            "Massimo assoluto",
            found.top,
            trapOf(SOLO_STAZIONARI, found.insideTop)
          ),
          ...whereSteps("Punto di massimo assoluto: x =", found.topPoints),
          ask(
            "Minimo assoluto",
            found.bottom,
            trapOf(SOLO_STAZIONARI, found.insideBottom)
          ),
          ...whereSteps("Punto di minimo assoluto: x =", found.bottomPoints),
        ],
      };
    }
  ),
  title: "Massimo e minimo assoluti su un intervallo",
  unit: UNIT,
});

const concavita = skill({
  after: [MONOTONIA],
  example: {
    prompt: [
      text("Studia la concavità della funzione."),
      formula("f(x) = x^{4} - 2x^{3}"),
    ],
    steps: [
      [
        text("Calcola la derivata prima, poi la seconda."),
        formula("f'(x) = 4x^{3} - 6x^{2} \\qquad f''(x) = 12x^{2} - 12x"),
      ],
      [
        text("Scomponi f″ e trova dove vale 0."),
        formula("f''(x) = 12x(x - 1) = 0 \\iff x = 0,\\ x = 1"),
      ],
      [
        text(
          "Studia il segno: positiva fuori dalle radici, negativa in mezzo."
        ),
        formula(
          "f''(x) > 0 \\iff x < 0 \\ \\text{oppure} \\ x > 1 \\qquad f''(x) < 0 \\iff 0 < x < 1"
        ),
      ],
      [
        text(
          "La concavità è verso l’alto per x < 0 e per x > 1. È verso il basso tra 0 e 1."
        ),
      ],
    ],
  },
  id: CONCAVITA,
  lesson: [
    text(
      "La concavità dice da che parte si piega il grafico. Concavità verso l’alto: il grafico ha la forma di una coppa, come y = x². Concavità verso il basso: ha la forma di una cupola, come y = −x²."
    ),
    text(
      "Con la concavità verso l’alto il grafico sta sopra le sue rette tangenti. Con la concavità verso il basso sta sotto."
    ),
    text(
      "La derivata seconda la misura. Se f″(x) > 0 in un intervallo, lì la concavità è verso l’alto. Se f″(x) < 0, è verso il basso."
    ),
    formula(
      "f''(x) > 0 \\Rightarrow \\text{verso l'alto} \\qquad f''(x) < 0 \\Rightarrow \\text{verso il basso}"
    ),
    text(
      "Metodo. Calcola f′(x), poi f″(x). Trova dove f″ vale 0. Studia il segno di f″ negli intervalli."
    ),
    formula(
      "f(x) = x^{3} + 6x^{2} \\qquad f''(x) = 6x + 12 \\qquad f''(x) > 0 \\iff x > -2"
    ),
    text(
      "Quindi la concavità è verso il basso per x < −2 e verso l’alto per x > −2."
    ),
    text(
      "Concavità e crescenza sono due cose diverse. Una funzione può crescere con la concavità verso il basso, come la radice quadrata."
    ),
    text(
      "Uso sui punti stazionari. Se f′(x₀) = 0 e f″(x₀) > 0, x₀ è un punto di minimo relativo. Se f″(x₀) < 0, è un punto di massimo relativo. Se f″(x₀) = 0 questo criterio non decide."
    ),
  ],
  needs: ["mat.der.seconda", "mat.fn.segno"],
  problems: problemsOf(
    [
      [
        study(poly(1, 3, 0)),
        [
          ["bendValue", 1],
          ["upAt", 1],
        ],
      ],
      [
        study(poly(-3, 1, 0)),
        [
          ["bendValue", 0],
          ["upAt", 0],
        ],
      ],
      [study(poly(1, 0, 0, 0)), ["bendFormula", "bendZero", "upRight"]],
      [study(poly(1, -3, 0, 0)), ["bendFormula", "bendZero", "upRight"]],
      [study(poly(-1, 6, 0, 0)), ["bendFormula", "bendZero", "upRight"]],
      [study(poly(2, 3, 0, -1)), ["bendFormula", "bendZero", "upRight"]],
      [
        study(poly(1, 0, -6, 0, 0)),
        ["bendFormula", "bendZeroMin", "bendZeroMax", "upRuns"],
      ],
      [
        study(poly(-1, 0, 24, 0, 0)),
        ["bendFormula", "bendZeroMin", "bendZeroMax", "upRuns"],
      ],
      [study(poly(1, 0, 0, 0, 0)), ["bendFormula", "bendZero", "downRuns"]],
      [
        study(poly(1, -4, 0, 0, 0)),
        ["bendFormula", "bendZeroMin", "bendZeroMax", "downRuns"],
      ],
      [study(ratio([1], [1, 0])), ["bendZeroCount", "upRuns", "downRuns"]],
      [study(times(X, EXP)), ["bendZero", "upRight"]],
      [study(plus(poly(1, 0, 0), times(poly(2), LN))), ["bendZero", "upRight"]],
      [
        study(ratio([1, 0], [1, 0, 3])),
        ["bendZeroCount", "bendZeroMin", "bendZeroMax", "upRuns"],
      ],
    ],
    "Studia la concavità della funzione."
  ),
  title: "Concavità e derivata seconda",
  unit: UNIT,
});

const flessi = skill({
  contains: [[CONCAVITA, 0.6]],
  example: {
    prompt: [
      text("Trova il punto di flesso e la tangente inflessionale."),
      formula("f(x) = x^{3} - 9x^{2} + 24x"),
    ],
    steps: [
      [
        text("Calcola le due derivate."),
        formula("f'(x) = 3x^{2} - 18x + 24 \\qquad f''(x) = 6x - 18"),
      ],
      [
        text(
          "f″ vale 0 in x = 3. È negativa prima e positiva dopo: cambia segno, quindi x = 3 è un flesso."
        ),
        formula("f''(x) = 0 \\iff x = 3"),
      ],
      [
        text("Calcola l’ordinata con f e la pendenza con f′."),
        formula("f(3) = 27 - 81 + 72 = 18 \\qquad f'(3) = 27 - 54 + 24 = -3"),
      ],
      [
        text(
          "Il flesso è (3; 18). La tangente inflessionale passa di lì con pendenza −3."
        ),
        formula("y = -3(x - 3) + 18 = -3x + 27"),
      ],
    ],
  },
  id: FLESSI,
  lesson: [
    text(
      "Un punto di flesso è un punto del grafico in cui la concavità cambia: da verso l’alto a verso il basso, o il contrario. Nel flesso il grafico attraversa la sua tangente."
    ),
    text(
      "Se f ha la derivata seconda, in un flesso vale f″(x₀) = 0. Quindi i flessi si cercano tra gli zeri di f″."
    ),
    text("Ma f″(x₀) = 0 non basta. Serve che f″ cambi segno in x₀."),
    formula(
      "f(x) = x^{4} \\qquad f''(x) = 12x^{2} \\qquad f''(0) = 0, \\ \\text{ma } f''(x) > 0 \\text{ per } x \\neq 0"
    ),
    text(
      "In x = 0 la funzione x⁴ non ha un flesso: la concavità resta verso l’alto. Lì ha un minimo."
    ),
    text(
      "Metodo. Risolvi f″(x) = 0. Controlla il segno di f″ prima e dopo ogni soluzione. Dove cambia, calcola l’ordinata con f."
    ),
    text(
      "La tangente nel flesso si chiama tangente inflessionale. La sua pendenza è f′(x₀). Se f′(x₀) = 0 il flesso è a tangente orizzontale, altrimenti è a tangente obliqua."
    ),
    formula(
      "f(x) = x^{3}: \\quad f'(0) = 0, \\ f''(0) = 0 \\quad \\text{flesso a tangente orizzontale in } (0;\\,0)"
    ),
  ],
  misconceptions: [
    {
      answer: 0,
      description:
        "Consideri flesso ogni punto in cui f″ vale 0, senza controllare che f″ cambi segno",
      id: SECONDA_NULLA_BASTA,
      note: "f″(x₀) = 0 è necessario ma non sufficiente. Per x⁴ la derivata seconda 12x² è positiva prima e dopo 0: la concavità non cambia, quindi non c’è flesso.",
      question:
        "f(x) = x⁴ ha f″(x) = 12x², che vale 0 in x = 0. Quanti punti di flesso ha la funzione?",
    },
  ],
  needs: [CONCAVITA],
  problems: problemsOf(
    [
      [study(poly(1, -3, 0, 0)), ["flexX", "flexY"]],
      [study(poly(1, 3, 0, 1)), ["flexX", "flexY"]],
      [study(poly(-1, 0, 3, 0)), ["flexX", "flexY", "flexSlope"]],
      [study(poly(1, 0, 0, 0, 0)), ["bendZeroCount", "flexCount"]],
      [study(poly(1, -6, 9, 0)), ["flexX", "flexY", "flexSlope"]],
      [
        study(poly(1, 0, -6, 0, 0)),
        ["flexCount", "flexMinX", "flexMaxX", "flexMaxY"],
      ],
      [study(poly(1, -4, 6, 0, 0)), ["bendFormula", "bendZero", "flexCount"]],
      [
        study(poly(1, -4, 0, 0, 0)),
        ["flexCount", "flexMinX", "flexMaxX", "flexMaxY"],
      ],
      [
        study(poly(1, -5, 0, 0, 0, 0)),
        ["bendZeroCount", "flexCount", "flexX", "flexY"],
      ],
      [study(times(X, EXP)), ["flexX", "flexY"]],
      [study(ratio([1, 0], [1, 0, 3])), ["flexCount", "flexMaxX", "flexMaxY"]],
      [study(BELL), ["flexMinX", "flexMaxX", "flexMaxY"]],
      [
        study(ratio([1, 0, 0, 0], [1, 0, -1])),
        ["flexCount", "flexX", "flexSlope"],
      ],
      [study(over(LN, X), { inE: true }), ["flexX", "flexY"]],
    ],
    "Trova i punti di flesso della funzione.",
    { bendOnly: SECONDA_NULLA_BASTA }
  ),
  title: "I punti di flesso",
  unit: UNIT,
});

const schema = theory({
  after: [MASSIMI, FLESSI, "mat.lim.grafico-probabile"],
  id: SCHEMA,
  items: [
    recall(
      `${SCHEMA}.primo`,
      "Qual è il primo passo dello studio di una funzione?",
      "dominio",
      [
        "il dominio",
        "trovare il dominio",
        "determinare il dominio",
        "campo di esistenza",
        "il campo di esistenza",
      ]
    ),
    recall(
      `${SCHEMA}.prima`,
      "Quale derivata si studia per trovare i massimi e i minimi relativi?",
      "derivata prima",
      ["la derivata prima", "prima", "la prima", "f'", "f′", "f'(x)", "f′(x)"]
    ),
    recall(
      `${SCHEMA}.seconda`,
      "Quale derivata si studia per trovare la concavità e i flessi?",
      "derivata seconda",
      [
        "la derivata seconda",
        "seconda",
        "la seconda",
        "f''",
        "f″",
        "f''(x)",
        "f″(x)",
      ]
    ),
    recall(
      `${SCHEMA}.orizzontale`,
      "Il limite per x che tende a infinito è un numero finito. Che tipo di asintoto c’è?",
      "orizzontale",
      [
        "asintoto orizzontale",
        "un asintoto orizzontale",
        "l'asintoto orizzontale",
        "l’asintoto orizzontale",
      ]
    ),
    recall(
      `${SCHEMA}.pari`,
      "Il grafico di una funzione pari è simmetrico rispetto a che cosa?",
      "asse y",
      [
        "l'asse y",
        "l’asse y",
        "all'asse y",
        "all’asse y",
        "asse delle y",
        "l'asse delle y",
        "asse delle ordinate",
        "l'asse delle ordinate",
      ]
    ),
    explain(
      `${SCHEMA}.passi`,
      "Elenca in ordine i passi dello studio di una funzione.",
      "Per prima cosa si trova il dominio. Poi si cercano le simmetrie, le intersezioni con gli assi e il segno. Poi si calcolano i limiti agli estremi del dominio, che danno gli asintoti. Con la derivata prima si trovano crescenza, decrescenza, massimi e minimi relativi. Con la derivata seconda si trovano concavità e flessi. Alla fine si disegna il grafico.",
      [
        ["dominio", "Parte dal dominio."],
        [
          "limiti",
          "Calcola i limiti agli estremi del dominio e trova gli asintoti.",
        ],
        [
          "prima",
          "Usa la derivata prima per crescenza, decrescenza, massimi e minimi.",
        ],
        ["seconda", "Usa la derivata seconda per concavità e flessi."],
      ],
      [
        ["simmetrie", "Controlla se la funzione è pari o dispari."],
        ["assi", "Trova le intersezioni con gli assi e il segno."],
        ["grafico", "Chiude con il disegno del grafico."],
      ]
    ),
    explain(
      `${SCHEMA}.estremi`,
      "Come si trovano e come si riconoscono massimi relativi, minimi relativi e flessi?",
      "I massimi e i minimi relativi si cercano tra i punti stazionari, cioè dove f′(x) = 0. Se f′ passa da positiva a negativa il punto è un massimo relativo, se passa da negativa a positiva è un minimo relativo. Se f′ non cambia segno è un flesso a tangente orizzontale. I flessi si cercano dove f″(x) = 0: c’è un flesso solo se f″ cambia segno.",
      [
        ["stazionari", "Cerca massimi e minimi dove f′(x) = 0."],
        [
          "segno",
          "Li distingue con il segno di f′: da + a − massimo, da − a + minimo.",
        ],
        ["flessi", "Cerca i flessi dove f″(x) = 0 e f″ cambia segno."],
      ],
      [
        [
          "orizzontale",
          "Se f′ non cambia segno il punto è un flesso a tangente orizzontale.",
        ],
        ["non-basta", "Precisa che f″(x₀) = 0 da solo non basta."],
      ]
    ),
    explain(
      `${SCHEMA}.asintoti`,
      "Quali asintoti può avere una funzione e come si cercano?",
      "La retta x = c è un asintoto verticale se il limite di f per x che tende a c, da destra o da sinistra, è infinito. La retta y = k è un asintoto orizzontale se il limite di f per x che tende a infinito è il numero k. Se quel limite è infinito si cerca l’asintoto obliquo y = mx + q: m è il limite di f(x)/x e deve essere finito e diverso da 0, q è il limite di f(x) − mx e deve essere finito.",
      [
        ["verticale", "Verticale x = c: limite infinito per x che tende a c."],
        [
          "orizzontale",
          "Orizzontale y = k: limite finito k per x che tende a infinito.",
        ],
        [
          "obliquo",
          "Obliquo y = mx + q: m è il limite di f(x)/x, q il limite di f(x) − mx.",
        ],
      ],
      [
        [
          "condizioni",
          "Precisa che m deve essere finito e diverso da 0, q finito.",
        ],
        [
          "esclusione",
          "Dalla stessa parte non possono esserci insieme asintoto orizzontale e obliquo.",
        ],
      ]
    ),
  ],
  lesson: [
    text(
      "Studiare una funzione vuol dire raccogliere, in ordine, le informazioni che servono per disegnarne il grafico. I passi sono sempre gli stessi."
    ),
    text(
      "1. Dominio: i valori di x per cui f(x) si può calcolare. Si escludono i denominatori nulli, i radicandi negativi delle radici di indice pari, gli argomenti non positivi dei logaritmi."
    ),
    text(
      "2. Simmetrie: se f(−x) = f(x) la funzione è pari e il grafico è simmetrico rispetto all’asse y. Se f(−x) = −f(x) è dispari e il grafico è simmetrico rispetto all’origine."
    ),
    text(
      "3. Intersezioni con gli assi: con l’asse x si risolve f(x) = 0. Con l’asse y si calcola f(0), se 0 è nel dominio."
    ),
    text(
      "4. Segno: si risolve f(x) > 0. Dice dove il grafico sta sopra l’asse x."
    ),
    text(
      "5. Limiti agli estremi del dominio e asintoti. Verticale: limite infinito in un punto. Orizzontale: limite finito all’infinito. Obliquo: f(x)/x tende a un numero m diverso da 0 e f(x) − mx tende a un numero q."
    ),
    text(
      "6. Derivata prima: il segno di f′(x) dà gli intervalli in cui f cresce e decresce, e quindi i massimi e i minimi relativi."
    ),
    text(
      "7. Derivata seconda: il segno di f″(x) dà la concavità, e quindi i punti di flesso."
    ),
    text(
      "8. Grafico: si riportano asintoti, intersezioni, massimi, minimi e flessi. Poi si traccia la curva rispettando segno, crescenza e concavità."
    ),
    text(
      "Esempio: f(x) = x³ − 3x. Dominio: tutti i numeri reali. È dispari. Incontra l’asse x in 0 e in ±√3. Tende a −∞ a sinistra e a +∞ a destra, senza asintoti. Massimo relativo in (−1; 2), minimo relativo in (1; −2), flesso in (0; 0)."
    ),
  ],
  title: "Lo schema dello studio di funzione",
  unit: UNIT,
});

const STUDY_TASK = "Studia la funzione e rispondi.";

const cubicTouch = study(poly(1, -3, 0, 0));
const quarticFlat = study(poly(1, -4, 0, 0, 0));

const polinomiali = skill({
  after: [SCHEMA, "mat.lim.polinomi-infinito"],
  contains: [
    [MASSIMI, 0.6],
    [FLESSI, 0.6],
  ],
  example: {
    prompt: [text("Studia la funzione."), formula("f(x) = x^{3} - 3x + 2")],
    steps: [
      [
        text(
          "Dominio: tutti i numeri reali. Limiti: comanda x³, quindi −∞ a sinistra e +∞ a destra. Zeri: scomponi."
        ),
        formula("f(x) = (x - 1)^{2}(x + 2) = 0 \\iff x = 1,\\ x = -2"),
      ],
      [
        text("Derivata prima: positiva fuori dalle radici, negativa in mezzo."),
        formula("f'(x) = 3x^{2} - 3 = 3(x + 1)(x - 1) = 0 \\iff x = \\pm 1"),
      ],
      [
        text("Quindi massimo relativo in x = −1 e minimo relativo in x = 1."),
        formula("f(-1) = -1 + 3 + 2 = 4 \\qquad f(1) = 1 - 3 + 2 = 0"),
      ],
      [
        text(
          "Derivata seconda: negativa per x < 0, positiva per x > 0. Flesso in x = 0."
        ),
        formula(
          "f''(x) = 6x \\qquad f(0) = 2 \\qquad \\text{flesso } (0;\\,2)"
        ),
      ],
    ],
  },
  id: POLINOMIALI,
  lesson: [
    text(
      "Una funzione polinomiale è la più semplice da studiare. Il dominio è tutto l’insieme dei numeri reali e non ci sono asintoti."
    ),
    text(
      "Ai due infiniti comanda il termine di grado massimo. Con grado dispari i due limiti hanno segno opposto. Con grado pari hanno lo stesso segno."
    ),
    formula(
      "\\lim_{x \\to +\\infty} (x^{3} - 3x^{2}) = +\\infty \\qquad \\lim_{x \\to -\\infty} (x^{3} - 3x^{2}) = -\\infty"
    ),
    text(
      "Simmetrie. Con soli esponenti pari (il termine noto conta come pari) la funzione è pari. Con soli esponenti dispari è dispari. Se sono mescolati non è né pari né dispari."
    ),
    text(
      "La derivata prima e la derivata seconda sono ancora polinomi. Per trovarne gli zeri si scompone: raccoglimento e formula del secondo grado."
    ),
    text(
      "Un polinomio di grado n ha al massimo n − 1 punti stazionari e al massimo n − 2 flessi. Una funzione di terzo grado ha sempre esattamente un flesso."
    ),
    text(
      "Controllo utile: in una funzione di terzo grado con un massimo e un minimo, il flesso ha per ascissa la media delle ascisse dei due."
    ),
  ],
  needs: [MASSIMI, FLESSI],
  problems: problemsOf(
    [
      [cubicTouch, ["limPlus", "limMinus", "yAxis", "zeroMax"]],
      [cubicTouch, ["maxX", "maxY", "minX", "minY"]],
      [cubicTouch, ["flexX", "flexY", "flexSlope"]],
      [study(poly(1, 0, -12, 0)), ["symmetry", "maxX", "maxY", "flexX"]],
      [study(poly(1, 0, -2, 0, 0)), ["symmetry", "minCount", "maxX", "maxY"]],
      [
        study(poly(1, 0, -6, 0, 5)),
        ["limMinus", "flexCount", "flexMaxX", "flexMaxY"],
      ],
      [study(poly(1, -6, 9, 0)), ["zeroMax", "maxX", "maxY", "flexX"]],
      [study(poly(2, -3, -12, 5)), ["maxY", "minY", "flexX", "flexY"]],
      [quarticFlat, ["statCount", "minX", "minY", "kindFirst"]],
      [quarticFlat, ["zeroMax", "flexCount", "flexMaxX", "flexMaxY"]],
      [
        study(poly(-1, 0, 8, 0, 0)),
        ["symmetry", "limPlus", "maxCount", "minX"],
      ],
      [study(poly(1, 0, 0, 0, -5, 0)), ["maxY", "minY", "flexX", "flexSlope"]],
      [study(poly(3, -4, 0, 0, 0)), ["statCount", "minX", "minY", "flexMaxX"]],
    ],
    STUDY_TASK
  ),
  title: "Studio di una funzione polinomiale",
  unit: UNIT,
});

const cubeOverSquare = study(ratio([1, 0, 0, 0], [1, -2, 1]));
const chosenTurns = study(ratio([1, -5, 4], [1, -5]));
const plusReciprocal = study(ratio([1, 0, 4], [1, 0]));
const squareOverLine = study(ratio([1, 0, 0], [1, -1]));

const razionali = skill({
  after: [POLINOMIALI, "mat.lim.grafico-probabile"],
  contains: [
    [MASSIMI, 0.5],
    ["mat.lim.asintoti-obliqui", 0.5],
    ["mat.lim.asintoti-verticali", 0.4],
  ],
  example: {
    prompt: [
      text("Studia la funzione."),
      formula("f(x) = \\frac{x^{2} - 3}{x - 2}"),
    ],
    steps: [
      [
        text(
          "Dominio: x ≠ 2. In x = 2 il numeratore vale 1 e il denominatore 0: asintoto verticale x = 2."
        ),
      ],
      [
        text(
          "Il numeratore supera di 1 il grado del denominatore: c’è un asintoto obliquo. Fai la divisione."
        ),
        formula(
          "x^{2} - 3 = (x - 2)(x + 2) + 1 \\quad\\Rightarrow\\quad f(x) = x + 2 + \\frac{1}{x - 2} \\quad\\Rightarrow\\quad y = x + 2"
        ),
      ],
      [
        text("Derivata prima con la regola del quoziente."),
        formula(
          "f'(x) = \\frac{2x(x - 2) - (x^{2} - 3)}{(x - 2)^{2}} = \\frac{x^{2} - 4x + 3}{(x - 2)^{2}} = \\frac{(x - 1)(x - 3)}{(x - 2)^{2}}"
        ),
      ],
      [
        text(
          "f′ è positiva per x < 1 e per x > 3, negativa tra 1 e 3 (escluso 2). Massimo relativo in x = 1, minimo relativo in x = 3."
        ),
        formula("f(1) = \\frac{-2}{-1} = 2 \\qquad f(3) = \\frac{6}{1} = 6"),
      ],
    ],
  },
  id: RAZIONALI,
  lesson: [
    text(
      "Una funzione razionale fratta è un quoziente di due polinomi, N(x)/D(x). Lo studio segue lo schema, con due attenzioni in più: il dominio e gli asintoti."
    ),
    text(
      "Dominio: si escludono gli zeri del denominatore. In uno zero del denominatore che non annulla il numeratore c’è un asintoto verticale."
    ),
    text(
      "All’infinito conta il confronto tra i gradi. Grado di N minore: asintoto orizzontale y = 0. Gradi uguali: asintoto orizzontale y = rapporto tra i coefficienti di grado massimo. Grado di N maggiore di 1: asintoto obliquo."
    ),
    formula(
      "f(x) = \\frac{x^{2} + 1}{x} = x + \\frac{1}{x} \\quad\\Rightarrow\\quad \\text{asintoto obliquo } y = x"
    ),
    text(
      "La derivata si calcola con la regola del quoziente. Il denominatore di f′ è un quadrato, quindi è positivo: il segno di f′ è il segno del suo numeratore."
    ),
    formula("f'(x) = \\frac{N'(x)\\,D(x) - N(x)\\,D'(x)}{[D(x)]^{2}}"),
    text(
      "Un asintoto verticale spezza gli intervalli di crescenza. Massimi e minimi si leggono dal segno di f′, come sempre."
    ),
    text(
      "Può capitare che il massimo relativo valga meno del minimo relativo: stanno su due rami diversi del grafico."
    ),
  ],
  needs: [MASSIMI, FLESSI, "mat.lim.asintoti-obliqui", "mat.der.quoziente"],
  problems: problemsOf(
    [
      [study(ratio([1, 1], [1, -2])), ["vert", "horizPlus", "zero", "yAxis"]],
      [
        study(ratio([2, -4], [1, 1])),
        ["vert", "horizPlus", "statCount", "risingRuns"],
      ],
      [study(ratio([1], [1, 0, 1])), ["symmetry", "horizPlus", "maxX", "maxY"]],
      [plusReciprocal, ["vert", "obliqueM", "obliqueQ", "symmetry"]],
      [plusReciprocal, ["maxX", "maxY", "minX", "minY"]],
      [squareOverLine, ["vert", "obliqueM", "obliqueQ", "zero"]],
      [squareOverLine, ["maxX", "maxY", "minX", "minY"]],
      [
        study(ratio([4, 0], [1, 0, 4])),
        ["horizPlus", "symmetry", "maxX", "maxY"],
      ],
      [
        study(ratio([1, 0], [1, 0, 3])),
        ["flexCount", "flexMaxX", "flexMaxY", "downRuns"],
      ],
      [
        study(ratio([1, 0, 0], [1, 0, -4])),
        ["symmetry", "vertMax", "horizPlus", "maxX"],
      ],
      [chosenTurns, ["zeroMin", "zeroMax", "vert", "obliqueQ"]],
      [chosenTurns, ["maxX", "maxY", "minX", "minY"]],
      [cubeOverSquare, ["vert", "vertRight", "obliqueM", "obliqueQ"]],
      [cubeOverSquare, ["statCount", "minX", "minY", "flexX"]],
    ],
    STUDY_TASK
  ),
  title: "Studio di una funzione razionale fratta",
  unit: UNIT,
});

const rootOfGap = study(rootOf(poly(1, -2, 0)));

const irrazionali = skill({
  after: [RAZIONALI],
  contains: [[MASSIMI, 0.4]],
  example: {
    prompt: [text("Studia la funzione."), formula("f(x) = x - 4\\sqrt{x}")],
    steps: [
      [
        text("Dominio: x ≥ 0. Zeri: isola la radice ed eleva al quadrato."),
        formula("x = 4\\sqrt{x} \\iff x^{2} = 16x \\iff x = 0,\\ x = 16"),
      ],
      [
        text("Calcola la derivata prima. In x = 0 non esiste."),
        formula("f'(x) = 1 - \\frac{4}{2\\sqrt{x}} = 1 - \\frac{2}{\\sqrt{x}}"),
      ],
      [
        text("Risolvi f′(x) = 0."),
        formula("\\frac{2}{\\sqrt{x}} = 1 \\iff \\sqrt{x} = 2 \\iff x = 4"),
      ],
      [
        text(
          "f′ è negativa tra 0 e 4, positiva per x > 4: minimo relativo in x = 4."
        ),
        formula("f(4) = 4 - 4 \\cdot 2 = -4"),
      ],
    ],
  },
  id: IRRAZIONALI,
  lesson: [
    text(
      "Una funzione irrazionale ha la x sotto radice. Con una radice quadrata il dominio chiede radicando maggiore o uguale a 0."
    ),
    text("Derivata della radice di una funzione g(x):"),
    formula("D\\left[\\sqrt{g(x)}\\right] = \\frac{g'(x)}{2\\sqrt{g(x)}}"),
    text(
      "La derivata ha la radice al denominatore. Dove il radicando vale 0 la funzione esiste, ma la derivata no: lì il grafico ha di solito tangente verticale."
    ),
    text(
      "Segno di f′: il denominatore 2√g è positivo, quindi conta solo il numeratore."
    ),
    formula(
      "f(x) = \\sqrt{x^{2} + 4} \\qquad f'(x) = \\frac{x}{\\sqrt{x^{2} + 4}} \\qquad \\text{minimo in } (0;\\,2)"
    ),
    text(
      "Asintoti obliqui: la radice di x² vale |x|, non x. Per questo a +∞ e a −∞ gli asintoti possono essere diversi, e vanno cercati separatamente."
    ),
    text(
      "Se f′ contiene una radice insieme ad altri termini, per risolvere f′(x) = 0 isola la radice ed eleva al quadrato. Poi controlla le soluzioni nell’equazione di partenza."
    ),
  ],
  needs: [MASSIMI, "mat.der.composta", "mat.fn.dominio-irrazionali"],
  problems: problemsOf(
    [
      [study(rootOf(poly(2, 6))), ["domStart", "zero", "risingRuns"]],
      [study(rootOf(poly(1, 0, 9))), ["symmetry", "minX", "minY", "limPlus"]],
      [study(rootOf(poly(-1, 0, 4))), ["zeroMin", "zeroMax", "maxX", "maxY"]],
      [
        study(plus(X, times(poly(-2), ROOT))),
        ["domStart", "zeroMax", "minX", "minY"],
      ],
      [
        study(times(X, rootOf(poly(1, 3)))),
        ["domStart", "zeroMax", "minX", "minY"],
      ],
      [
        study(times(poly(1, -3), ROOT)),
        ["zeroMax", "minX", "minY", "flexCount"],
      ],
      [
        study(over(ROOT, poly(1, 1))),
        ["domStart", "horizPlus", "maxX", "maxY"],
      ],
      [
        study(plus(X, rootOf(poly(-1, 1)))),
        ["domEnd", "yAxis", "maxX", "maxY"],
      ],
      [rootOfGap, ["zeroMin", "zeroMax", "obliqueM", "obliqueQ"]],
      [
        rootOfGap,
        ["obliqueMMinus", "obliqueQMinus", "statCount", "fallingRuns"],
      ],
      [
        study(times(X, rootOf(poly(-1, 0, 8)))),
        ["symmetry", "maxX", "maxY", "minY"],
      ],
      [
        study(over(X, rootOf(poly(1, 0, 1)))),
        ["symmetry", "horizPlus", "horizMinus", "flexX"],
      ],
      [
        study(plus(rootOf(poly(1, 0, 1)), poly(-1, 0))),
        ["horizPlus", "obliqueMMinus", "obliqueQMinus", "statCount"],
      ],
    ],
    STUDY_TASK
  ),
  title: "Studio di una funzione irrazionale",
  unit: UNIT,
});

const lineTimesExp = study(times(X, EXP));
const expOverLine = study(over(EXP, X));
const bell = study(BELL);
const squareMinusThree = study(times(poly(1, 0, -3), EXP));

const esponenziali = skill({
  after: [RAZIONALI],
  example: {
    prompt: [text("Studia la funzione."), formula("f(x) = (x + 2)\\,e^{-x}")],
    steps: [
      [
        text(
          "Dominio: tutti i numeri reali. Zero: x = −2. A +∞ l’esponenziale vince: limite 0, asintoto orizzontale y = 0. A −∞ il limite è −∞."
        ),
      ],
      [
        text(
          "Derivata prima: regola del prodotto, poi raccogli l’esponenziale."
        ),
        formula("f'(x) = e^{-x} - (x + 2)e^{-x} = -(x + 1)\\,e^{-x}"),
      ],
      [
        text(
          "f′ ha il segno di −(x + 1): positiva per x < −1, negativa per x > −1. Massimo relativo in x = −1."
        ),
        formula("f(-1) = 1 \\cdot e^{1} = e"),
      ],
      [
        text(
          "Derivata seconda: ha il segno di x. Flesso in x = 0, con ordinata f(0) = 2."
        ),
        formula("f''(x) = -e^{-x} + (x + 1)e^{-x} = x\\,e^{-x}"),
      ],
    ],
  },
  id: ESPONENZIALI,
  lesson: [
    text(
      "Qui studiamo funzioni che contengono eˣ. L’esponenziale è definita per ogni x ed è sempre positiva."
    ),
    text(
      "Conseguenza utile: in un prodotto o in un quoziente, il fattore esponenziale non si annulla mai e non cambia il segno. Zeri e segno dipendono solo dagli altri fattori."
    ),
    formula("f(x) = x e^{x} \\qquad f'(x) = e^{x} + x e^{x} = (x + 1)\\,e^{x}"),
    text(
      "Qui f′ si annulla solo dove x + 1 = 0, cioè in x = −1, e ha il segno di x + 1."
    ),
    text(
      "Limiti: all’infinito l’esponenziale batte ogni potenza di x. È la gerarchia degli infiniti."
    ),
    formula(
      "\\lim_{x \\to -\\infty} x e^{x} = 0 \\qquad \\lim_{x \\to +\\infty} \\frac{e^{x}}{x} = +\\infty"
    ),
    text("Per questo c’è spesso un asintoto orizzontale da una parte sola."),
    text(
      "Le ordinate contengono spesso potenze di e. Si lasciano così, senza decimali: f(−1) = −e⁻¹, cioè −1/e. Nelle risposte scrivi l’ordinata nella forma k · eⁿ: qui k = −1 e n = −1."
    ),
  ],
  needs: [MASSIMI, FLESSI, "mat.der.composta-esp-log", "mat.lim.gerarchia"],
  problems: problemsOf(
    [
      [study(plus(EXP, poly(-1, 0))), ["yAxis", "statX", "statKind", "statY"]],
      [lineTimesExp, ["horizMinus", "minX", "minY"]],
      [lineTimesExp, ["flexX", "flexY", "downRuns"]],
      [study(times(X, EXP_MINUS)), ["horizPlus", "limMinus", "maxX", "flexX"]],
      [study(times(poly(1, 0, 0), EXP_MINUS)), ["minX", "maxX", "maxY"]],
      [study(times(poly(1, -1), EXP)), ["zero", "minX", "minY", "flexX"]],
      [bell, ["symmetry", "horizPlus", "maxX", "maxY"]],
      [bell, ["flexMinX", "flexMaxX", "flexMaxY"]],
      [expOverLine, ["vert", "vertRight", "horizMinus", "minX"]],
      [expOverLine, ["minX", "minY", "flexCount"]],
      [
        study(plus(expOf(poly(2, 0)), times(poly(-2), EXP))),
        ["horizMinus", "statCount", "minX", "minY"],
      ],
      [
        study(over(poly(1), plus(poly(1), EXP_MINUS))),
        ["horizMinus", "horizPlus", "statCount", "flexX"],
      ],
      [squareMinusThree, ["maxX", "maxY", "minX"]],
      [squareMinusThree, ["horizMinus", "minX", "minY"]],
    ],
    STUDY_TASK
  ),
  title: "Studio di una funzione esponenziale",
  unit: UNIT,
});

const lineTimesLog = study(times(X, LN), { inE: true });
const logOverLine = study(over(LN, X), { inE: true });

const logaritmiche = skill({
  after: [ESPONENZIALI],
  example: {
    prompt: [text("Studia la funzione."), formula("f(x) = x(\\ln x - 2)")],
    steps: [
      [
        text("Dominio: x > 0. Zero: la parentesi vale 0."),
        formula("\\ln x = 2 \\iff x = e^{2}"),
      ],
      [
        text("Derivata prima, con la regola del prodotto."),
        formula("f'(x) = (\\ln x - 2) + x \\cdot \\frac{1}{x} = \\ln x - 1"),
      ],
      [
        text(
          "f′ vale 0 per ln x = 1, cioè x = e. È negativa prima e positiva dopo: minimo relativo."
        ),
        formula("f(e) = e(1 - 2) = -e"),
      ],
      [
        text(
          "Derivata seconda: sempre positiva nel dominio. Concavità verso l’alto, nessun flesso."
        ),
        formula("f''(x) = \\frac{1}{x} > 0"),
      ],
    ],
  },
  id: LOGARITMICHE,
  lesson: [
    text(
      "Qui studiamo funzioni che contengono ln x. Il dominio chiede che l’argomento del logaritmo sia maggiore di 0."
    ),
    formula(
      "\\lim_{x \\to 0^{+}} \\ln x = -\\infty \\qquad \\lim_{x \\to +\\infty} \\ln x = +\\infty"
    ),
    text(
      "Il logaritmo cresce più lentamente di ogni potenza di x. Per questo valgono questi due limiti."
    ),
    formula(
      "\\lim_{x \\to +\\infty} \\frac{\\ln x}{x} = 0 \\qquad \\lim_{x \\to 0^{+}} x \\ln x = 0"
    ),
    formula(
      "D[\\ln x] = \\frac{1}{x} \\qquad D[\\ln g(x)] = \\frac{g'(x)}{g(x)}"
    ),
    text(
      "L’equazione f′(x) = 0 diventa spesso del tipo ln x = n. La soluzione è x = eⁿ."
    ),
    formula(
      "f(x) = x \\ln x \\qquad f'(x) = \\ln x + 1 = 0 \\iff \\ln x = -1 \\iff x = e^{-1}"
    ),
    text(
      "Nelle risposte, quando l’ascissa è una potenza di e, scrivi l’esponente n. Ricorda che ln(eⁿ) = n: i conti con eⁿ sono semplici."
    ),
    text(
      "Errore tipico: accettare soluzioni di f′(x) = 0 che stanno fuori dal dominio. Con ln x contano solo le x positive."
    ),
  ],
  needs: [
    MASSIMI,
    FLESSI,
    "mat.der.composta-esp-log",
    "mat.x.dominio-logaritmi",
    "mat.x.equazioni-logaritmiche",
  ],
  problems: problemsOf(
    [
      [study(lnOf(poly(1, -2))), ["domStart", "vert", "zero", "risingRuns"]],
      [
        study(plus(X, times(poly(-1), LN))),
        ["domStart", "vert", "minX", "minY"],
      ],
      [
        study(plus(poly(1, 0, 0), times(poly(-2), LN))),
        ["limStart", "limPlus", "minX", "minY"],
      ],
      [study(lnOf(poly(1, 0, 1))), ["symmetry", "minX", "minY", "flexMaxX"]],
      [lineTimesLog, ["domStart", "limStartValue", "minX"]],
      [lineTimesLog, ["minX", "minY", "flexCount"]],
      [logOverLine, ["limStart", "horizPlus", "maxX"]],
      [logOverLine, ["maxX", "maxY", "flexX"]],
      [
        study(lnOf(poly(1, 0, -4))),
        ["symmetry", "vertMax", "statCount", "upRuns"],
      ],
      [
        study(plus(LN_SQUARED, times(poly(-2), LN)), { inE: true }),
        ["zeroMax", "minX", "minY", "flexX"],
      ],
      [
        study(times(poly(1, 0, 0), LN), { inE: true }),
        ["minX", "minY", "flexX"],
      ],
      [study(over(X, LN), { inE: true }), ["vert", "minX", "minY"]],
      [
        study(over(LN, poly(1, 0, 0)), { inE: true }),
        ["maxX", "maxY", "flexX"],
      ],
    ],
    STUDY_TASK
  ),
  title: "Studio di una funzione logaritmica",
  unit: UNIT,
});

const listed = (items: readonly string[]): string => items.join(" e ");

/** An interval said in words; an undefined end is an infinity. */
const stretch = (from: number | undefined, to: number | undefined): string => {
  if (from === undefined && to === undefined) {
    return "per ogni x";
  }

  if (from === undefined) {
    return `per x < ${shown(to ?? 0)}`;
  }

  return to === undefined
    ? `per x > ${shown(from)}`
    : `tra ${shown(from)} e ${shown(to)}`;
};

const GOES = new Map([
  [1, "sale senza fine"],
  [-1, "scende senza fine"],
]);

const goes = (code: number): string => GOES.get(code) ?? "";

const pointText = (subject: Subject, x: number): string =>
  `(${shown(x)}; ${shown(friendly(subject.curve.at(x)))})`;

/**
 * The intervals cut by the given points in which the probe is positive and
 * those in which it is negative, in words.
 */
const stretchesOf = (curve: Curve, cuts: readonly number[], probe: Probe) => {
  const start = domainEdge(curve, 1);

  const inner = [...new Set(cuts)]
    .filter((cut) => cut !== start)
    .toSorted((first, second) => first - second);

  const ends = [start, ...inner, undefined];
  const up: string[] = [];
  const down: string[] = [];

  for (const [index, to] of ends.entries()) {
    if (index > 0) {
      const from = ends[index - 1];
      const middle = ((from ?? (to ?? 0) - 2) + (to ?? (from ?? 0) + 2)) / 2;

      (signAt(probe, middle) > 0 ? up : down).push(stretch(from, to));
    }
  }

  return { down, up };
};

const domainLine = (curve: Curve, walls: readonly Wall[]): string => {
  const start = domainEdge(curve, 1);

  if (start !== undefined) {
    const sign = Number.isFinite(curve.at(start)) ? "≥" : ">";

    return `Dominio: x ${sign} ${shown(start)}.`;
  }

  return walls.length === 0
    ? "Dominio: tutti i numeri reali."
    : `Dominio: tutti i numeri reali tranne ${listed(walls.map((wall) => `x = ${shown(wall.at)}`))}.`;
};

const wallLine = (wall: Wall): string =>
  wall.left === 0
    ? `Vicino a x = ${shown(wall.at)}, da destra, il grafico ${goes(wall.right)}.`
    : `Vicino a x = ${shown(wall.at)} il grafico ${goes(wall.left)} da sinistra e ${goes(wall.right)} da destra.`;

const endText = (limit: Limit): string =>
  limit.code === 0
    ? `si avvicina alla retta y = ${shown(friendly(limit.value, 1e-5))}`
    : goes(limit.code);

const endsLine = (subject: Subject): string => {
  const { curve } = subject;
  const start = domainEdge(curve, 1);
  const right = `Verso destra il grafico ${endText(endLimit(curve, 1))}.`;

  if (start === undefined) {
    return `Verso sinistra il grafico ${endText(endLimit(curve, -1))}. ${right}`;
  }

  return Number.isFinite(curve.at(start))
    ? `Il grafico parte dal punto ${pointText(subject, start)}. ${right}`
    : right;
};

const cutsLine = (subject: Subject): string => {
  const zeros = subject.zeros();

  return zeros.length === 0
    ? "Non incontra mai l’asse x."
    : `Incontra l’asse x in ${listed(zeros.map((zero) => `x = ${shown(zero)}`))}.`;
};

const trendLines = (subject: Subject, walls: readonly Wall[]): string[] => {
  const turning = subject.turns().filter((turn) => turn.kind !== 0);
  const flat = subject.turns().filter((turn) => turn.kind === 0);

  const found = stretchesOf(
    subject.curve,
    [...walls.map((wall) => wall.at), ...turning.map((turn) => turn.at)],
    slopeOf(subject)
  );

  const rising = found.up.length === 0 ? [] : [`Sale ${listed(found.up)}.`];

  const falling =
    found.down.length === 0 ? [] : [`Scende ${listed(found.down)}.`];

  const turns =
    turning.length === 0
      ? []
      : [
          `Cambia andamento in ${listed(turning.map((turn) => pointText(subject, turn.at)))}.`,
        ];

  const flats = flat.map(
    (turn) =>
      `In ${pointText(subject, turn.at)} la tangente è orizzontale, ma il grafico non cambia andamento.`
  );

  return [[...rising, ...falling].join(" "), [...turns, ...flats].join(" ")];
};

const bendLine = (subject: Subject, walls: readonly Wall[]): string => {
  const found = stretchesOf(
    subject.curve,
    [...walls.map((wall) => wall.at), ...subject.flexes()],
    bendOf(subject)
  );

  const up =
    found.up.length === 0
      ? []
      : [`Concavità verso l’alto ${listed(found.up)}.`];

  const down =
    found.down.length === 0
      ? []
      : [`Concavità verso il basso ${listed(found.down)}.`];

  return [...up, ...down].join(" ");
};

type Extra = "cuts" | "bends";

/** A graph told in words: what the learner would see on the drawing. */
const sketchOf = (subject: Subject, extras: readonly Extra[]): Block[] => {
  const walls = wallsOf(subject.curve);

  const lines = [
    domainLine(subject.curve, walls),
    ...walls.map((wall) => wallLine(wall)),
    endsLine(subject),
    ...(extras.includes("cuts") ? [cutsLine(subject)] : []),
    ...trendLines(subject, walls),
    ...(extras.includes("bends") ? [bendLine(subject, walls)] : []),
  ];

  return lines.flatMap((line) => (line === "" ? [] : [text(line)]));
};

const hiddenCubic = study(poly(1, 0, -3, 0));

const daGrafico = skill({
  after: [SCHEMA, "mat.lim.grafico-probabile"],
  example: {
    prompt: [
      text("Di una funzione f conosci solo il grafico, descritto qui sotto."),
      text("Dominio: tutti i numeri reali tranne x = −1."),
      text(
        "Vicino a x = −1 il grafico sale senza fine da sinistra e scende senza fine da destra."
      ),
      text(
        "Verso sinistra il grafico si avvicina alla retta y = 2. Verso destra il grafico si avvicina alla retta y = 2."
      ),
      text("Incontra l’asse x in x = 0. Sale per x < −1 e per x > −1."),
    ],
    steps: [
      [
        text(
          "Limiti in x = −1. Da sinistra il grafico sale senza fine: il limite è +∞. Da destra scende senza fine: il limite è −∞. La retta x = −1 è un asintoto verticale."
        ),
      ],
      [
        text(
          "Limiti all’infinito. Da tutte e due le parti il grafico si avvicina a y = 2: i due limiti valgono 2. La retta y = 2 è un asintoto orizzontale."
        ),
      ],
      [
        text(
          "Segno di f′. Il grafico sale in tutti e due gli intervalli: f′ è positiva in ogni punto del dominio. Non ci sono punti stazionari."
        ),
      ],
      [
        text(
          "Zeri. Il grafico incontra l’asse x una volta sola: f ha un solo zero, x = 0."
        ),
      ],
    ],
  },
  id: DA_GRAFICO,
  lesson: [
    text(
      "All’esame può esserci un grafico già disegnato. Bisogna leggerne le proprietà, senza avere la formula. Qui il grafico è descritto a parole."
    ),
    text(
      "Dominio: le x che hanno un punto del grafico sopra o sotto di sé. Zeri: le x in cui il grafico incontra l’asse x."
    ),
    text(
      "Limiti. Se vicino a x = c il grafico sale senza fine, il limite è +∞ e x = c è un asintoto verticale. Se verso destra il grafico si avvicina alla retta y = k, il limite per x che tende a +∞ è k."
    ),
    text(
      "Segno di f′. Dove il grafico sale, f′ è positiva. Dove scende, f′ è negativa. Dove la tangente è orizzontale, f′ vale 0."
    ),
    text(
      "Segno di f″. Concavità verso l’alto: f″ positiva. Concavità verso il basso: f″ negativa. In un flesso f″ vale 0."
    ),
    text(
      "Massimi e minimi relativi sono i punti in cui il grafico smette di salire e comincia a scendere, o il contrario."
    ),
    text(
      "Numero di soluzioni di f(x) = k: conta in quanti punti la retta orizzontale y = k taglia il grafico."
    ),
    text(
      "Errore tipico: confondere il segno di f con il segno di f′. Un grafico può stare sotto l’asse x e salire: lì f è negativa e f′ è positiva."
    ),
  ],
  needs: [MASSIMI, FLESSI],
  problems: ramp(
    [
      [
        study(poly(1, 0, -4)),
        ["cuts"],
        ["limPlus", "limMinus", "statCount", ["slopeSign", -1]],
      ],
      [
        study(poly(-1, 2, 3)),
        ["cuts"],
        ["zeroCount", "maxX", ["slopeSign", 3], "limPlus"],
      ],
      [
        hiddenCubic,
        [],
        ["statCount", "maxX", ["slopeSign", 0], ["slopeSign", 1]],
      ],
      [
        study(ratio([1, 1], [1, -2])),
        ["cuts"],
        ["horizPlus", "vertLeft", "vertRight", "statCount"],
      ],
      [
        study(ratio([1], [1, 0, 1])),
        ["cuts"],
        ["limMinus", "maxX", ["solutions", 0.5], ["solutions", 2]],
      ],
      [
        hiddenCubic,
        ["bends"],
        [["bendSign", -2], ["bendSign", 1], "flexCount", "flexX"],
      ],
      [
        hiddenCubic,
        [],
        [
          ["solutions", 0],
          ["solutions", 3],
          ["solutions", -1],
        ],
      ],
      [
        study(ratio([1, 0, 4], [1, 0])),
        ["cuts"],
        ["vertLeft", "statCount", ["solutions", 0], ["solutions", 5]],
      ],
      [
        study(ratio([1, 0, 0], [1, -1])),
        ["cuts"],
        ["maxX", "minX", ["solutions", 2], ["slopeSign", 1.5]],
      ],
      [
        study(poly(1, 0, -2, 0, 0)),
        [],
        ["statCount", "minCount", ["slopeSign", -0.5], ["solutions", -0.5]],
      ],
      [
        study(ratio([4, 0], [1, 0, 4])),
        ["cuts"],
        ["limPlus", "maxX", ["solutions", 0.5], ["slopeSign", 3]],
      ],
      [
        study(plus(X, times(poly(-1), LN))),
        [],
        ["limStart", "limPlus", "statCount", ["solutions", 3]],
      ],
      [
        study(plus(X, times(poly(-2), ROOT))),
        ["cuts"],
        ["zeroCount", "minX", ["slopeSign", 4], ["solutions", -0.5]],
      ],
      [
        study(ratio([1, 0, 0, 0], [1, -2, 1])),
        ["cuts", "bends"],
        ["statCount", "extCount", ["slopeSign", 0], ["bendSign", 2]],
      ],
    ] satisfies readonly (readonly [
      Subject,
      readonly Extra[],
      readonly Part[],
    ])[],
    ([subject, extras, parts]) => ({
      prompt: [
        text(
          "Di una funzione f conosci solo il grafico, descritto qui sotto. Rispondi alle domande."
        ),
        ...sketchOf(subject, extras),
      ],
      steps: parts.flatMap((part) => stepsOf(subject, part, {})),
    })
  ),
  title: "Dal grafico alle proprietà della funzione",
  unit: UNIT,
});

/**
 * The best value of a quantity: its only maximum (wanted 1) or minimum
 * (wanted −1) strictly inside the allowed interval.
 */
const bestOf = (objective: Curve, from: number, to: number, wanted: number) => {
  const x = only(
    study(objective, { reach: 30 * GRID })
      .turns()
      .filter((turn) => turn.kind === wanted && turn.at > from && turn.at < to),
    "optimum"
  ).at;

  return { value: friendly(objective.at(x)), x };
};

/** A word problem: the text, and the steps computed from the optimum of its objective. */
interface Story {
  readonly lines: readonly Block[];
  readonly steps: readonly StepSpec[];
}

const sumStory = (sum: number): Story => {
  const best = bestOf(poly(-1, sum, 0), 0, sum, 1);

  return {
    lines: [
      text(
        `Due numeri positivi hanno somma ${sum}. Trova quelli che hanno il prodotto più grande. Chiama x il primo numero.`
      ),
    ],
    steps: [ask("x =", best.x), ask("Prodotto massimo", best.value)],
  };
};

const rectangleStory = (perimeter: number): Story => {
  const best = bestOf(poly(-1, perimeter / 2, 0), 0, perimeter / 2, 1);

  return {
    lines: [
      text(
        `Tra tutti i rettangoli di perimetro ${perimeter} cm, trova quello di area massima. Chiama x la base.`
      ),
    ],
    steps: [
      ask("Base in cm: x =", best.x),
      ask("Altezza in cm", perimeter / 2 - best.x),
      ask("Area massima in cm²", best.value),
    ],
  };
};

const throwStory = (speed: number): Story => {
  const height = poly(-5, speed, 0);
  const best = bestOf(height, 0, speed / 5, 1);

  return {
    lines: [
      text(
        "Un sasso è lanciato verso l’alto. Dopo t secondi la sua altezza in metri è h(t). Trova l’altezza massima."
      ),
      formula(`h(t) = ${speed}t - 5t^{2}`),
    ],
    steps: [
      ask("Istante in cui è più in alto, in secondi: t =", best.x),
      ask("Altezza massima in metri", best.value),
    ],
  };
};

const wallStory = (net: number): Story => {
  const best = bestOf(poly(-2, net, 0), 0, net / 2, 1);

  return {
    lines: [
      text(
        `Un orto rettangolare ha un lato lungo un muro. Per gli altri tre lati ci sono ${net} m di rete. Chiama x ciascuno dei due lati perpendicolari al muro. Trova l’orto di area massima.`
      ),
    ],
    steps: [
      ask("x in metri", best.x),
      ask("Lato parallelo al muro, in metri", net - 2 * best.x),
      ask("Area massima in m²", best.value),
    ],
  };
};

const productStory = (product: number): Story => {
  const best = bestOf(ratio([1, 0, product], [1, 0]), 0, 30, -1);

  return {
    lines: [
      text(
        `Due numeri positivi hanno prodotto ${product}. Trova quelli che hanno la somma più piccola. Chiama x il primo numero.`
      ),
    ],
    steps: [ask("x =", best.x), ask("Somma minima", best.value)],
  };
};

const gainStory = (gain: readonly number[]): Story => {
  const best = bestOf(poly(...gain), 0, 30, 1);

  return {
    lines: [
      text(
        "Un’azienda vende x centinaia di pezzi. Il guadagno, in migliaia di euro, è G(x). Trova la vendita che rende massimo il guadagno."
      ),
      formula(`G(x) = ${polyWrite(gain, true)}`),
    ],
    steps: [
      ask("x =", best.x),
      ask("Guadagno massimo, in migliaia di euro", best.value),
    ],
  };
};

const closestStory = (m: number, q: number): Story => {
  const best = bestOf(poly(1 + m * m, 2 * m * q, q * q), -30, 30, -1);

  return {
    lines: [
      text(
        "Trova il punto della retta più vicino all’origine. Conviene rendere minimo il quadrato della distanza dall’origine."
      ),
      formula(`y = ${polyWrite([m, q], true)}`),
    ],
    steps: [
      ask("Ascissa del punto: x =", best.x),
      ask("Ordinata del punto: y =", m * best.x + q),
      ask("Quadrato della distanza minima", best.value),
    ],
  };
};

const costStory = (cost: readonly number[]): Story => {
  const best = bestOf(over(poly(...cost), X), 0, 30, -1);

  return {
    lines: [
      text(
        "Produrre x unità costa in tutto C(x) euro. Il costo medio di una unità è C(x)/x. Trova la produzione che rende minimo il costo medio."
      ),
      formula(`C(x) = ${polyWrite(cost, true)}`),
    ],
    steps: [ask("x =", best.x), ask("Costo medio minimo in euro", best.value)],
  };
};

const riverStory = (area: number): Story => {
  const best = bestOf(ratio([2, 0, area], [1, 0]), 0, 30, -1);

  return {
    lines: [
      text(
        `Un campo rettangolare di area ${area} m² ha un lato lungo un fiume, dove non serve la rete. Chiama x ciascuno dei due lati perpendicolari al fiume. Trova il campo che richiede meno rete.`
      ),
    ],
    steps: [
      ask("x in metri", best.x),
      ask("Lato parallelo al fiume, in metri", area / best.x),
      ask("Rete necessaria, in metri", best.value),
    ],
  };
};

const boxStory = (side: number): Story => {
  const best = bestOf(poly(4, -4 * side, side * side, 0), 0, side / 2, 1);

  return {
    lines: [
      text(
        `Da un cartone quadrato di lato ${side} cm si tagliano ai quattro angoli quattro quadrati uguali di lato x. Piegando i bordi si ottiene una scatola senza coperchio. Trova x in modo che il volume sia massimo.`
      ),
    ],
    steps: [
      ask("x in cm", best.x),
      ask("Lato della base della scatola, in cm", side - 2 * best.x),
      ask("Volume massimo in cm³", best.value),
    ],
  };
};

const openBoxStory = (volume: number): Story => {
  const best = bestOf(ratio([1, 0, 0, 4 * volume], [1, 0]), 0, 30, -1);

  return {
    lines: [
      text(
        `Una scatola senza coperchio ha la base quadrata di lato x e volume ${volume} dm³. Trova le misure che rendono minima la superficie di cartone.`
      ),
    ],
    steps: [
      ask("Lato della base in dm: x =", best.x),
      ask("Altezza in dm", volume / best.x ** 2),
      ask("Superficie minima in dm²", best.value),
    ],
  };
};

const parabolaStory = (top: number): Story => {
  const best = bestOf(poly(-2, 0, 2 * top, 0), 0, Math.sqrt(top), 1);

  return {
    lines: [
      text(
        "Un rettangolo ha la base sull’asse x e i due vertici in alto sulla parabola, sopra l’asse x. Chiama x l’ascissa del vertice di destra. Trova il rettangolo di area massima."
      ),
      formula(`y = ${top} - x^{2}`),
    ],
    steps: [
      ask("x =", best.x),
      ask("Base del rettangolo", 2 * best.x),
      ask("Altezza del rettangolo", top - best.x ** 2),
      ask("Area massima", best.value),
    ],
  };
};

const canStory = (volume: number): Story => {
  // Total surface divided by π: 2r² + 2V/r, with V the volume divided by π.
  const best = bestOf(ratio([2, 0, 0, 2 * volume], [1, 0]), 0, 30, -1);

  return {
    lines: [
      text(
        `Una lattina cilindrica chiusa deve avere volume ${volume}π cm³. Trova il raggio r e l’altezza che rendono minima la superficie totale.`
      ),
    ],
    steps: [
      ask("Raggio in cm: r =", best.x),
      ask("Altezza in cm", volume / best.x ** 2),
      ask("La superficie minima è k · π cm². k =", best.value),
    ],
  };
};

const ottimizzazione = skill({
  after: [ASSOLUTI],
  example: {
    prompt: [
      text(
        "Con 60 m di rete si recinta un campo rettangolare e lo si divide in due parti con una rete parallela a un lato. Trova il campo di area massima."
      ),
    ],
    steps: [
      [
        text(
          "Chiama x i tre tratti paralleli tra loro e y gli altri due lati. Il vincolo è la rete disponibile."
        ),
        formula("3x + 2y = 60 \\iff y = 30 - \\frac{3}{2}x \\qquad 0 < x < 20"),
      ],
      [
        text("Scrivi l’area con la sola x."),
        formula(
          "A(x) = x\\left(30 - \\frac{3}{2}x\\right) = 30x - \\frac{3}{2}x^{2}"
        ),
      ],
      [
        text(
          "Deriva e trova il punto stazionario. La derivata è positiva prima e negativa dopo: è un massimo."
        ),
        formula("A'(x) = 30 - 3x = 0 \\iff x = 10"),
      ],
      [
        text("Rispondi: le misure e l’area massima."),
        formula(
          "y = 30 - 15 = 15 \\qquad A = 10 \\cdot 15 = 150 \\ \\text{m}^{2}"
        ),
      ],
    ],
  },
  id: OTTIMIZZAZIONE,
  lesson: [
    text(
      "Un problema di massimo o di minimo chiede il valore migliore di una grandezza: l’area più grande, il costo più basso."
    ),
    text(
      "Passo 1. Scegli l’incognita x e scrivi i limiti che deve rispettare, per esempio x > 0."
    ),
    text(
      "Passo 2. Scrivi la grandezza da rendere massima o minima come funzione della sola x. Se ci sono due incognite, usa il vincolo del problema per eliminarne una."
    ),
    text(
      "Passo 3. Calcola la derivata e trova i punti stazionari nell’intervallo ammesso. Controlla con il segno della derivata che sia davvero un massimo o un minimo."
    ),
    text(
      "Passo 4. Rispondi alla domanda. A volte chiede x, a volte il valore massimo, a volte l’altra misura."
    ),
    formula(
      "\\text{Perimetro } 20: \\quad A(x) = x(10 - x) = 10x - x^{2} \\qquad A'(x) = 10 - 2x = 0 \\iff x = 5"
    ),
    text(
      "Il rettangolo di perimetro 20 con area massima è il quadrato di lato 5. La sua area è 25."
    ),
    text(
      "Errore tipico: derivare una funzione che contiene ancora due incognite. Prima si usa il vincolo, poi si deriva."
    ),
  ],
  needs: [MASSIMI],
  problems: ramp(
    [
      sumStory(10),
      rectangleStory(24),
      throwStory(20),
      wallStory(40),
      productStory(16),
      gainStory([-2, 16, -10]),
      closestStory(2, -5),
      costStory([2, 10, 200]),
      riverStory(200),
      boxStory(12),
      openBoxStory(32),
      parabolaStory(12),
      canStory(16),
    ],
    (story) => ({ prompt: story.lines, steps: story.steps })
  ),
  title: "Problemi di massimo e di minimo",
  unit: UNIT,
});

export const studioDiFunzione = [
  monotonia,
  stazionari,
  massimiMinimi,
  assoluti,
  concavita,
  flessi,
  schema,
  polinomiali,
  razionali,
  irrazionali,
  esponenziali,
  logaritmiche,
  daGrafico,
  ottimizzazione,
];
