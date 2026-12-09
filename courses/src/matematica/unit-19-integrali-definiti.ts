import {
  ask,
  explain,
  formula,
  ramp,
  recall,
  skill,
  text,
  theory,
} from "./build.ts";
import type { Block, StepSpec, TrapSpec } from "./build.ts";

/**
 * Unit 19: definite integrals. From the trapezoid and the sums to the
 * fundamental formula, then areas, mean value and volumes of rotation.
 * Every integrand is a list of terms with an exact primitive, so each answer
 * is F(b) − F(a) computed here.
 */

const UNIT = "Integrali definiti";

const TRAPEZOIDE = "mat.def.trapezoide";
const DEFINIZIONE = "mat.def.definizione";
const PROPRIETA = "mat.def.proprieta";
const PROPRIETA_CALCOLO = "mat.def.proprieta-calcolo";
const FORMULA = "mat.def.formula-fondamentale";
const ELEMENTARI = "mat.def.calcolo-elementari";
const SOSTITUZIONE = "mat.def.calcolo-sostituzione";
const PARTI = "mat.def.calcolo-parti";
const PARI_DISPARI = "mat.def.pari-dispari";
const MEDIA = "mat.def.media";
const VALOR_MEDIO = "mat.def.valor-medio";
const FUNZIONE_INTEGRALE = "mat.def.funzione-integrale";
const TEOREMA = "mat.def.teorema-fondamentale";
const AREA_ASSE = "mat.def.area-asse";
const AREA_CAMBIO = "mat.def.area-cambio-segno";
const AREA_CURVE = "mat.def.area-due-curve";
const VOLUMI = "mat.def.volumi";

const TEOREMI_CONTINUE = "mat.lim.teoremi-continue";
const LAGRANGE = "mat.der.lagrange";
const SIMMETRIE = "mat.fn.simmetrie";
const PARABOLA_ZERI = "mat.s.parabola-intersezioni";
const PARABOLA_RETTA = "mat.s.parabola-retta";
const GRADO_SUPERIORE = "mat.s.grado-superiore";
const INT_PRIMITIVA = "mat.int.primitiva";
const INT_DEFINIZIONE = "mat.int.definizione";
const INT_POLINOMI = "mat.int.polinomi";
const INT_RADICI = "mat.int.potenze-negative";
const INT_UNO_SU_X = "mat.int.uno-su-x";
const INT_ELEMENTARI = "mat.int.elementari";
const INT_COMPOSTE = "mat.int.composte-esponenziale";
const INT_SOSTITUZIONE = "mat.int.sostituzione";
const INT_SOSTITUZIONE_RADICI = "mat.int.sostituzione-radici";
const INT_PARTI = "mat.int.parti";
const INT_PARTI_DOPPIA = "mat.int.parti-doppia";

const COSTANTE = `${PROPRIETA_CALCOLO}.costante`;
const SCAMBIO = `${PROPRIETA_CALCOLO}.scambio`;
const ORDINE = `${FORMULA}.ordine`;
const ESTREMO_ZERO = `${ELEMENTARI}.estremo-zero`;
const ESTREMI_VECCHI = `${SOSTITUZIONE}.estremi`;
const RADDOPPIO = `${PARI_DISPARI}.raddoppio`;
const NON_DIVISO = `${VALOR_MEDIO}.non-diviso`;
const MEDIA_ESTREMI = `${VALOR_MEDIO}.estremi`;
const AREA_NEGATIVA = `${AREA_ASSE}.negativa`;
const SENZA_SPEZZARE = `${AREA_CAMBIO}.senza-spezzare`;
const ORDINE_CURVE = `${AREA_CURVE}.ordine`;
const SENZA_QUADRATO = `${VOLUMI}.senza-quadrato`;
const QUADRATO_DOPO = `${VOLUMI}.quadrato-dopo`;

// Numbers and exact results

/** A number as printed in a formula, with the decimal comma. */
const numberTex = (value: number): string => String(value).replace(".", "{,}");

/** Removes floating-point dust from a result that is a multiple of 1/600. */
const tidy = (value: number): number => {
  const scaled = Math.round(value * 600);

  return Math.abs(value * 600 - scaled) < 1e-6 ? scaled / 600 + 0 : value;
};

/** Rounds a sine or cosine of a friendly angle to its exact value 0, ±1/2, ±1. */
const snap = (value: number): number => {
  const near = Math.round(value * 2) / 2;

  return Math.abs(value - near) < 1e-9 ? near + 0 : value;
};

/**
 * One piece of an exact result: a number times a symbol such as e, π or
 * ln 2. The empty symbol marks the plain number of the result.
 */
interface Part {
  readonly symbol: string;
  /** The value of the symbol itself, to turn the result into a decimal. */
  readonly size: number;
  readonly amount: number;
}

const plain = (amount: number): Part => ({ amount, size: 1, symbol: "" });

/** Marks a primitive that has no exact form at a limit: the check rejects it. */
const UNKNOWN: readonly Part[] = [plain(Number.NaN)];

const ePart = (power: number, amount: number): Part => {
  if (power === 0) {
    return plain(amount);
  }

  if (power === 1) {
    return { amount, size: Math.E, symbol: "e" };
  }

  if (power > 0) {
    return { amount, size: Math.E ** power, symbol: `e^{${power}}` };
  }

  return {
    amount,
    size: Math.E ** power,
    symbol: power === -1 ? "1/e" : `1/e^{${-power}}`,
  };
};

const piPart = (power: number, amount: number): Part => {
  if (power === 0) {
    return plain(amount);
  }

  return {
    amount,
    size: Math.PI ** power,
    symbol: power === 1 ? "\\pi" : `\\pi^{${power}}`,
  };
};

const LOG_PRIMES = [2, 3, 5] as const;

/** `amount · ln(whole)` written with ln 2, ln 3 and ln 5 only. */
const logParts = (whole: number, amount: number): readonly Part[] => {
  let rest = whole;
  const parts: Part[] = [];

  for (const prime of LOG_PRIMES) {
    let count = 0;

    while (rest > 1 && rest % prime === 0) {
      rest /= prime;
      count += 1;
    }

    if (count > 0) {
      parts.push({
        amount: amount * count,
        size: Math.log(prime),
        symbol: `\\ln ${prime}`,
      });
    }
  }

  return rest === 1 ? parts : UNKNOWN;
};

/** Adds up the pieces with the same symbol; the plain number goes last. */
const combine = (parts: readonly Part[]): readonly Part[] => {
  const merged = new Map<string, Part>();

  for (const part of parts) {
    const known = merged.get(part.symbol);

    merged.set(part.symbol, {
      ...part,
      amount: tidy((known?.amount ?? 0) + part.amount),
    });
  }

  const kept = [...merged.values()].filter(
    (part) => !(Math.abs(part.amount) < 1e-9)
  );

  return [
    ...kept.filter((part) => part.symbol !== ""),
    ...kept.filter((part) => part.symbol === ""),
  ];
};

const scale = (parts: readonly Part[], factor: number): readonly Part[] =>
  parts.map((part) => ({ ...part, amount: tidy(part.amount * factor) }));

/** The result as a decimal number. */
const total = (parts: readonly Part[]): number => {
  let sum = 0;

  for (const part of parts) {
    sum += part.amount * part.size;
  }

  return sum;
};

const amountOf = (parts: readonly Part[], symbol: string): number =>
  parts.find((part) => part.symbol === symbol)?.amount ?? 0;

const isPlain = (parts: readonly Part[]): boolean =>
  parts.every((part) => part.symbol === "");

// Limits of integration

/**
 * A limit of integration. `size` says how it is built: the number itself,
 * the multiple of π, the argument of ln or the exponent of e.
 */
interface Limit {
  readonly tex: string;
  readonly value: number;
  readonly kind: "number" | "pi" | "ln" | "e";
  readonly size: number;
}

const at = (value: number): Limit => ({
  kind: "number",
  size: value,
  tex: numberTex(value),
  value,
});

/** The limit `top/bottom · π`. */
const piTimes = (top: number, bottom = 1): Limit => {
  const head = top === 1 ? "\\pi" : `${top}\\pi`;

  return {
    kind: "pi",
    size: top / bottom,
    tex: bottom === 1 ? head : `\\frac{${head}}{${bottom}}`,
    value: (top / bottom) * Math.PI,
  };
};

/** The limit `ln(whole)`. */
const lnOf = (whole: number): Limit => ({
  kind: "ln",
  size: whole,
  tex: `\\ln ${whole}`,
  value: Math.log(whole),
});

/** The limit `e^power`. */
const ePower = (power: number): Limit => ({
  kind: "e",
  size: power,
  tex: power === 1 ? "e" : `e^{${power}}`,
  value: Math.E ** power,
});

const opposite = (limit: Limit): Limit => ({
  ...limit,
  size: -limit.size,
  tex: `-${limit.tex}`,
  value: -limit.value,
});

// Polynomials, as coefficient lists from the highest power down

type Coefficients = readonly number[];

const polyAt = (coefficients: Coefficients, x: number): number => {
  let result = 0;

  for (const coefficient of coefficients) {
    result = result * x + coefficient;
  }

  return result;
};

const powerTex = (power: number): string => {
  if (power === 0) {
    return "";
  }

  return power === 1 ? "x" : `x^{${power}}`;
};

const polyTex = (coefficients: Coefficients): string => {
  const degree = coefficients.length - 1;
  const pieces: string[] = [];

  for (const [index, coefficient] of coefficients.entries()) {
    if (coefficient !== 0) {
      const power = degree - index;
      const size = Math.abs(coefficient);

      const body =
        size === 1 && power > 0
          ? powerTex(power)
          : `${numberTex(size)}${powerTex(power)}`;

      const sign = coefficient < 0 ? "-" : "+";
      const first = coefficient < 0 ? `-${body}` : body;

      pieces.push(pieces.length === 0 ? first : `${sign} ${body}`);
    }
  }

  return pieces.length === 0 ? "0" : pieces.join(" ");
};

/** The primitive with constant 0. */
const antiderivative = (coefficients: Coefficients): Coefficients => [
  ...coefficients.map(
    (coefficient, index) => coefficient / (coefficients.length - index)
  ),
  0,
];

const derivative = (coefficients: Coefficients): Coefficients =>
  coefficients
    .slice(0, -1)
    .map(
      (coefficient, index) => coefficient * (coefficients.length - 1 - index)
    );

const polyMultiply = (
  first: Coefficients,
  second: Coefficients
): Coefficients => {
  const result = Array.from(
    { length: first.length + second.length - 1 },
    () => 0
  );

  for (const [left, one] of first.entries()) {
    for (const [right, two] of second.entries()) {
      result[left + right] = (result[left + right] ?? 0) + one * two;
    }
  }

  return result;
};

const polyScale = (coefficients: Coefficients, factor: number): Coefficients =>
  coefficients.map((coefficient) => coefficient * factor);

const padded = (coefficients: Coefficients, length: number): Coefficients => [
  ...Array.from({ length: length - coefficients.length }, () => 0),
  ...coefficients,
];

const polySubtract = (
  first: Coefficients,
  second: Coefficients
): Coefficients => {
  const length = Math.max(first.length, second.length);
  const lower = padded(second, length);

  return padded(first, length).map(
    (coefficient, index) => coefficient - (lower[index] ?? 0)
  );
};

/** The polynomial `factor · (x − r₁)(x − r₂)…` with the chosen zeros. */
const fromRoots = (factor: number, roots: readonly number[]): Coefficients => {
  let product: Coefficients = [factor];

  for (const root of roots) {
    product = polyMultiply(product, [1, -root]);
  }

  return product;
};

/** The two zeros of a second-degree polynomial, smaller first. */
const quadraticRoots = ([a = 0, b = 0, c = 0]: Coefficients): readonly [
  number,
  number,
] => {
  const root = Math.sqrt(b * b - 4 * a * c);
  const one = tidy((-b - root) / (2 * a));
  const two = tidy((-b + root) / (2 * a));

  return [Math.min(one, two), Math.max(one, two)];
};

// Terms: pieces of an integrand with an exact primitive

/**
 * One addend of an integrand. `primitive` gives the exact value of its
 * primitive at a limit, as pieces with e, π and ln kept apart.
 */
interface Term {
  readonly tex: string;
  /** True when the term is itself a sum and takes brackets in front of dx. */
  readonly sum?: boolean;
  readonly value: (x: number) => number;
  readonly primitive: (limit: Limit) => readonly Part[];
}

/** A factor in front of a function: 1 is not written, −1 is a bare minus. */
const factorTex = (factor: number): string => {
  if (factor === 1) {
    return "";
  }

  return factor === -1 ? "-" : numberTex(factor);
};

const poly = (coefficients: Coefficients): Term => {
  const lifted = antiderivative(coefficients);

  return {
    primitive: (limit) => {
      if (limit.kind === "number") {
        return [plain(polyAt(lifted, limit.value))];
      }

      if (limit.kind === "pi") {
        return lifted.map((coefficient, index) => {
          const power = lifted.length - 1 - index;

          return piPart(power, coefficient * limit.size ** power);
        });
      }

      return UNKNOWN;
    },
    sum: coefficients.filter((coefficient) => coefficient !== 0).length > 1,
    tex: polyTex(coefficients),
    value: (x) => polyAt(coefficients, x),
  };
};

/** The term `factor · e^(rate·x)`. */
const exponential = (factor: number, rate = 1): Term => ({
  primitive: (limit) => {
    if (limit.kind === "number") {
      return [ePart(rate * limit.value, factor / rate)];
    }

    if (limit.kind === "ln") {
      return [plain((factor / rate) * limit.size ** rate)];
    }

    return UNKNOWN;
  },
  tex: `${factorTex(factor)}e^{${factorTex(rate)}x}`,
  value: (x) => factor * Math.exp(rate * x),
});

/** The term `factor / x`, for positive x. */
const reciprocal = (factor: number): Term => ({
  primitive: (limit) => {
    if (limit.kind === "number") {
      return logParts(limit.value, factor);
    }

    if (limit.kind === "e") {
      return [plain(factor * limit.size)];
    }

    return UNKNOWN;
  },
  tex: `${factor < 0 ? "-" : ""}\\frac{${numberTex(Math.abs(factor))}}{x}`,
  value: (x) => factor / x,
});

const trigonometric = (limit: Limit): boolean =>
  limit.kind === "number" || limit.kind === "pi";

/** The term `factor · sin(rate·x)`. */
const sine = (factor: number, rate = 1): Term => ({
  primitive: (limit) =>
    trigonometric(limit)
      ? [plain((-factor / rate) * snap(Math.cos(rate * limit.value)))]
      : UNKNOWN,
  tex: `${factorTex(factor)}\\sin ${factorTex(rate)}x`,
  value: (x) => factor * Math.sin(rate * x),
});

/** The term `factor · cos(rate·x)`. */
const cosine = (factor: number, rate = 1): Term => ({
  primitive: (limit) =>
    trigonometric(limit)
      ? [plain((factor / rate) * snap(Math.sin(rate * limit.value)))]
      : UNKNOWN,
  tex: `${factorTex(factor)}\\cos ${factorTex(rate)}x`,
  value: (x) => factor * Math.cos(rate * x),
});

/** The term `factor · x^exponent`, for roots and negative powers (not 1/x). */
const power = (factor: number, exponent: number, tex = ""): Term => ({
  primitive: (limit) =>
    limit.kind === "number"
      ? [plain((factor * limit.value ** (exponent + 1)) / (exponent + 1))]
      : UNKNOWN,
  tex,
  value: (x) => factor * x ** exponent,
});

/**
 * The term `p(x) · e^(rate·x)`. Repeated integration by parts gives the
 * primitive `e^(rate·x) · (p/rate − p′/rate² + p″/rate³ − …)`.
 */
const polyExp = (coefficients: Coefficients, rate = 1): Term => {
  let inner: Coefficients = [0];
  let current = coefficients;
  let weight = 1 / rate;

  while (current.length > 0) {
    inner = polySubtract(inner, polyScale(current, -weight));
    current = derivative(current);
    weight = -weight / rate;
  }

  const body = polyTex(coefficients);
  const front = body.includes(" ") ? `(${body})` : body;
  const bound = inner;

  return {
    primitive: (limit) =>
      limit.kind === "number"
        ? [ePart(rate * limit.value, polyAt(bound, limit.value))]
        : UNKNOWN,
    tex: `${front}\\,e^{${factorTex(rate)}x}`,
    value: (x) => polyAt(coefficients, x) * Math.exp(rate * x),
  };
};

/**
 * The term `factor · x^exponent · ln x`. By parts, with m = exponent + 1,
 * the primitive is `factor · x^m · (ln x / m − 1/m²)`.
 */
const powerLog = (factor: number, exponent: number, tex: string): Term => {
  const lifted = exponent + 1;

  return {
    primitive: (limit) => {
      if (limit.kind === "number") {
        const front = factor * limit.value ** lifted;

        return [
          ...logParts(limit.value, front / lifted),
          plain(-front / lifted ** 2),
        ];
      }

      if (limit.kind === "e") {
        return [
          ePart(
            limit.size * lifted,
            factor * (limit.size / lifted - 1 / lifted ** 2)
          ),
        ];
      }

      return UNKNOWN;
    },
    tex,
    value: (x) => factor * x ** exponent * Math.log(x),
  };
};

/** The term `factor · x · sin x`, with primitive `factor · (sin x − x cos x)`. */
const xSine = (factor: number): Term => ({
  primitive: (limit) => {
    const sin = snap(Math.sin(limit.value));
    const cos = snap(Math.cos(limit.value));

    if (limit.kind === "pi") {
      return [plain(factor * sin), piPart(1, -factor * limit.size * cos)];
    }

    return limit.kind === "number"
      ? [plain(factor * (sin - limit.value * cos))]
      : UNKNOWN;
  },
  tex: `${factorTex(factor)}x \\sin x`,
  value: (x) => factor * x * Math.sin(x),
});

/** The term `factor · x · cos x`, with primitive `factor · (cos x + x sin x)`. */
const xCosine = (factor: number): Term => ({
  primitive: (limit) => {
    const sin = snap(Math.sin(limit.value));
    const cos = snap(Math.cos(limit.value));

    if (limit.kind === "pi") {
      return [plain(factor * cos), piPart(1, factor * limit.size * sin)];
    }

    return limit.kind === "number"
      ? [plain(factor * (cos + limit.value * sin))]
      : UNKNOWN;
  },
  tex: `${factorTex(factor)}x \\cos x`,
  value: (x) => factor * x * Math.cos(x),
});

/** F(to) − F(from) for a sum of terms, exactly. */
const definite = (
  terms: readonly Term[],
  from: Limit,
  to: Limit
): readonly Part[] =>
  combine([
    ...terms.flatMap((term) => term.primitive(to)),
    ...scale(
      terms.flatMap((term) => term.primitive(from)),
      -1
    ),
  ]);

/**
 * The area between a sum of terms and the x axis: the interval is cut at
 * the given zeros and each piece counts with its absolute value.
 */
const regionArea = (
  terms: readonly Term[],
  from: Limit,
  to: Limit,
  cuts: readonly Limit[] = []
): readonly Part[] => {
  const bounds = [from, ...cuts, to];
  const pieces: Part[] = [];

  for (const [index, low] of bounds.slice(0, -1).entries()) {
    const piece = definite(terms, low, bounds[index + 1] ?? to);

    pieces.push(...scale(piece, total(piece) < 0 ? -1 : 1));
  }

  return combine(pieces);
};

// Printing

/** Joins addends, turning a leading minus into a subtraction. */
const sumTex = (terms: readonly Term[]): string =>
  terms
    .map((term, index) => {
      if (index === 0) {
        return term.tex;
      }

      return term.tex.startsWith("-")
        ? ` - ${term.tex.slice(1)}`
        : ` + ${term.tex}`;
    })
    .join("");

/** A sum takes brackets in front of dx. */
const bracketedSum = (body: string): string =>
  body.includes(" + ") || body.includes(" - ")
    ? `\\left(${body}\\right)`
    : body;

const integralTex = (body: string, from: string, to: string): string =>
  `\\int_{${from}}^{${to}} ${body} \\, dx`;

const LETTERS = ["a", "b", "c", "d"] as const;

const lettered = (symbol: string, letter: string): string => {
  if (symbol === "") {
    return letter;
  }

  return symbol.startsWith("1/")
    ? `\\frac{${letter}}{${symbol.slice(2)}}`
    : `${letter} \\cdot ${symbol}`;
};

/** The form of a result with letters in place of its numbers: a·e + b. */
const patternTex = (parts: readonly Part[]): string =>
  parts
    .map((part, index) => lettered(part.symbol, LETTERS[index] ?? "n"))
    .join(" + ");

type TrapFor = (part: Part) => TrapSpec | undefined;

const stepFor = (prompt: string, part: Part, trapFor?: TrapFor): StepSpec => {
  const trap = trapFor?.(part);

  return ask(prompt, part.amount, trap === undefined ? {} : { trap });
};

const letterSteps = (
  parts: readonly Part[],
  trapFor?: TrapFor
): readonly StepSpec[] =>
  parts.map((part, index) =>
    stepFor(`${LETTERS[index] ?? "n"} =`, part, trapFor)
  );

/**
 * How an exact result is asked. A plain number is one step. A result with
 * e, π or ln shows its form and asks the numbers inside it.
 */
const exact = (
  parts: readonly Part[],
  label: string,
  trapFor?: TrapFor
): { readonly blocks: readonly Block[]; readonly steps: readonly StepSpec[] } =>
  isPlain(parts)
    ? { blocks: [], steps: [stepFor(label, parts[0] ?? plain(0), trapFor)] }
    : {
        blocks: [
          text("Il risultato ha questa forma. Trova i numeri."),
          formula(patternTex(parts)),
        ],
        steps: letterSteps(parts, trapFor),
      };

/** A definite integral of a sum of terms. */
interface Definite {
  readonly terms: readonly Term[];
  readonly from: Limit;
  readonly to: Limit;
  /** The integrand as printed, when the terms alone would not show it well. */
  readonly tex?: string | undefined;
}

const span = (
  terms: readonly Term[],
  from: number,
  to: number,
  tex?: string
): Definite => ({ from: at(from), terms, tex, to: at(to) });

const integrandTex = (entry: Definite): string => {
  const body = entry.tex ?? sumTex(entry.terms);

  const sum =
    entry.tex === undefined &&
    (entry.terms.length > 1 || entry.terms.some((term) => term.sum === true));

  return sum ? `\\left(${body}\\right)` : body;
};

const definiteTex = (entry: Definite): string =>
  integralTex(integrandTex(entry), entry.from.tex, entry.to.tex);

const valueOf = (entry: Definite): readonly Part[] =>
  definite(entry.terms, entry.from, entry.to);

const integralProblem = (entry: Definite, task: string, trapFor?: TrapFor) => {
  const result = exact(valueOf(entry), "Valore dell’integrale", trapFor);

  return {
    prompt: [text(task), formula(definiteTex(entry)), ...result.blocks],
    steps: result.steps,
  };
};

// Il trapezoide e il metodo di esaustione

const trapezoide = theory({
  after: [TEOREMI_CONTINUE, INT_DEFINIZIONE],
  id: TRAPEZOIDE,
  items: [
    recall(
      `${TRAPEZOIDE}.nome`,
      "Come si chiama la figura chiusa tra il grafico di una funzione continua e positiva, l’asse x e le rette x = a e x = b?",
      "trapezoide",
      ["il trapezoide", "un trapezoide"]
    ),
    recall(
      `${TRAPEZOIDE}.weierstrass`,
      "Quale teorema assicura che f ha un minimo e un massimo in ogni parte dell’intervallo?",
      "Weierstrass",
      ["teorema di weierstrass", "il teorema di weierstrass", "di weierstrass"]
    ),
    recall(
      `${TRAPEZOIDE}.inferiore`,
      "Come si chiama la somma delle aree dei rettangoli che hanno per altezza il minimo di f in ogni parte?",
      "somma inferiore",
      [
        "la somma inferiore",
        "somma integrale inferiore",
        "la somma integrale inferiore",
        "inferiore",
      ]
    ),
    recall(
      `${TRAPEZOIDE}.differenza`,
      "Quando il numero n delle parti cresce, a quale numero tende la differenza tra somma superiore e somma inferiore?",
      "zero",
      ["0", "a zero", "a 0"]
    ),
    explain(
      `${TRAPEZOIDE}.definizione`,
      "Che cos’è il trapezoide? Perché la sua area non si calcola con la geometria elementare?",
      "Data una funzione f continua in [a; b] con f(x) ≥ 0, il trapezoide è la figura delimitata dal grafico di f, dall’asse x e dalle rette verticali x = a e x = b. Ha tre lati rettilinei e un lato curvo, il grafico. Per questo non esiste una formula elementare per la sua area: la si definisce approssimandola con rettangoli.",
      [
        ["ipotesi", "Dice che f è continua e non negativa in [a; b]."],
        [
          "bordi",
          "Elenca i quattro bordi: grafico, asse x, rette x = a e x = b.",
        ],
      ],
      [
        [
          "curvo",
          "Spiega che un lato è curvo e che l’area si ottiene approssimando con rettangoli.",
        ],
      ]
    ),
    explain(
      `${TRAPEZOIDE}.esaustione`,
      "Descrivi il metodo di esaustione per l’area del trapezoide: somme inferiori e somme superiori.",
      "Si divide [a; b] in n parti uguali di ampiezza h = (b − a)/n. In ogni parte f è continua, quindi per il teorema di Weierstrass ha un minimo e un massimo. La somma inferiore è la somma delle aree dei rettangoli di base h e altezza il minimo: è l’area del plurirettangolo inscritto. La somma superiore usa i massimi: è l’area del plurirettangolo circoscritto. L’area del trapezoide è compresa tra le due somme. Quando n cresce la differenza tra le due somme tende a zero, e l’area è il loro limite comune.",
      [
        ["divisione", "Divide [a; b] in n parti uguali di ampiezza (b − a)/n."],
        [
          "somme",
          "Definisce la somma inferiore con i minimi e la somma superiore con i massimi.",
        ],
        ["compresa", "Dice che l’area è compresa tra le due somme."],
        [
          "limite",
          "Dice che al crescere di n le due somme tendono allo stesso valore, che è l’area.",
        ],
      ],
      [
        ["weierstrass", "Giustifica minimi e massimi con Weierstrass."],
        [
          "plurirettangoli",
          "Nomina il plurirettangolo inscritto e quello circoscritto.",
        ],
      ]
    ),
  ],
  lesson: [
    text(
      "Sia f una funzione continua in [a; b], con f(x) ≥ 0. Il trapezoide è la figura chiusa tra il grafico di f, l’asse x e le rette verticali x = a e x = b. Ha tre lati dritti e un lato curvo: per la sua area la geometria elementare non ha una formula."
    ),
    text(
      "Idea: chiudere l’area tra due valori che sai calcolare. Dividi [a; b] in n parti uguali, larghe h. In ogni parte f è continua, quindi per il teorema di Weierstrass ha un minimo e un massimo."
    ),
    formula(
      "h = \\frac{b - a}{n} \\qquad m_{i} \\le f(x) \\le M_{i} \\ \\text{ nella parte numero } i"
    ),
    text(
      "Su ogni parte costruisci due rettangoli di base h. Quello alto quanto il minimo resta sotto il grafico. Quello alto quanto il massimo lo copre. La somma delle aree dei primi è la somma inferiore, quella dei secondi è la somma superiore."
    ),
    formula(
      "s_{n} = m_{1} h + m_{2} h + \\ldots + m_{n} h \\qquad S_{n} = M_{1} h + M_{2} h + \\ldots + M_{n} h"
    ),
    text(
      "I rettangoli bassi formano il plurirettangolo inscritto, quelli alti il plurirettangolo circoscritto. L’area A del trapezoide sta sempre in mezzo."
    ),
    formula("s_{n} \\le A \\le S_{n}"),
    text(
      "Metodo di esaustione. Se n cresce, i rettangoli diventano più stretti e le due somme si avvicinano: la loro differenza tende a zero. L’area del trapezoide è il valore a cui tendono tutte e due."
    ),
    text(
      "Esempio: f(x) = x² in [0; 1]. Con n = 2 le somme sono 1/8 e 5/8. Con n = 4 sono 7/32 e 15/32, cioè circa 0,22 e 0,47. L’area vera è 1/3, circa 0,33: sta sempre in mezzo, e la forbice si stringe."
    ),
  ],
  title: "Il trapezoide e il metodo di esaustione",
  unit: UNIT,
});

// L’integrale definito e il suo significato geometrico

const definizione = theory({
  after: [TRAPEZOIDE],
  id: DEFINIZIONE,
  items: [
    recall(
      `${DEFINIZIONE}.integranda`,
      "Come si chiama la funzione f(x) scritta dentro il segno di integrale?",
      "funzione integranda",
      ["integranda", "la funzione integranda", "l’integranda", "l'integranda"]
    ),
    recall(
      `${DEFINIZIONE}.numero`,
      "L’integrale definito di f tra a e b è un numero o una funzione?",
      "un numero",
      ["numero", "è un numero"]
    ),
    recall(
      `${DEFINIZIONE}.segno`,
      "Se f(x) < 0 in tutto [a; b], con a < b, che segno ha l’integrale definito?",
      "negativo",
      ["segno negativo", "meno", "è negativo", "segno meno"]
    ),
    recall(
      `${DEFINIZIONE}.estremo`,
      "Nell’integrale tra a e b, come si chiama il numero b?",
      "estremo superiore",
      [
        "l’estremo superiore",
        "l'estremo superiore",
        "estremo superiore di integrazione",
        "superiore",
      ]
    ),
    explain(
      `${DEFINIZIONE}.definizione`,
      "Dai la definizione di integrale definito di una funzione continua in [a; b].",
      "Sia f continua in [a; b]. Si divide l’intervallo in n parti uguali e si costruiscono la somma inferiore, con i minimi di f in ogni parte, e la somma superiore, con i massimi. Se f è continua le due successioni di somme hanno lo stesso limite per n che tende a infinito. Questo limite comune si chiama integrale definito di f tra a e b. È un numero; a e b sono gli estremi di integrazione e f è la funzione integranda.",
      [
        ["continua", "Mette l’ipotesi: f continua in [a; b]."],
        ["somme", "Costruisce le somme inferiori e le somme superiori."],
        [
          "limite",
          "Definisce l’integrale come limite comune delle due successioni per n che tende a infinito.",
        ],
      ],
      [
        ["numero", "Precisa che l’integrale definito è un numero."],
        ["nomi", "Nomina estremi di integrazione e funzione integranda."],
      ]
    ),
    explain(
      `${DEFINIZIONE}.geometrico`,
      "Qual è il significato geometrico dell’integrale definito?",
      "Se f(x) ≥ 0 in [a; b], l’integrale è l’area del trapezoide, cioè della regione tra il grafico e l’asse x. Se f(x) ≤ 0, l’integrale è l’opposto di quell’area, quindi è negativo o nullo. Se f cambia segno, l’integrale è la somma algebrica delle aree: quelle sopra l’asse x contano con il segno più, quelle sotto con il segno meno. Per questo l’integrale definito non coincide sempre con un’area.",
      [
        ["positiva", "Se f ≥ 0 l’integrale è l’area del trapezoide."],
        ["negativa", "Se f ≤ 0 l’integrale è l’area cambiata di segno."],
        [
          "algebrica",
          "Se f cambia segno l’integrale è la somma algebrica: aree sopra meno aree sotto.",
        ],
      ],
      [
        [
          "esempio",
          "Fa un esempio, come l’integrale di x tra −1 e 2 che vale 2 − 1/2.",
        ],
      ]
    ),
  ],
  lesson: [
    text(
      "Sia f continua in [a; b]. Costruisci le somme inferiori e le somme superiori come per il trapezoide. Ora f può anche essere negativa: minimi e massimi possono essere numeri negativi, e così le somme."
    ),
    text(
      "Si dimostra che, se f è continua, le due successioni di somme hanno lo stesso limite quando n tende a infinito. Questo limite comune è l’integrale definito di f tra a e b."
    ),
    formula(
      "\\int_{a}^{b} f(x) \\, dx = \\lim_{n \\to +\\infty} s_{n} = \\lim_{n \\to +\\infty} S_{n}"
    ),
    text(
      "a è l’estremo inferiore di integrazione, b è l’estremo superiore, f(x) è la funzione integranda. L’integrale definito è un numero. L’integrale indefinito invece è una famiglia di funzioni."
    ),
    text(
      "La variabile di integrazione è muta: puoi cambiarle nome e il numero non cambia."
    ),
    formula("\\int_{a}^{b} f(x) \\, dx = \\int_{a}^{b} f(t) \\, dt"),
    text(
      "Significato geometrico. Se f(x) ≥ 0 in tutto [a; b], l’integrale è l’area del trapezoide. Se f(x) ≤ 0, i rettangoli hanno altezza negativa: l’integrale è quell’area con il segno meno."
    ),
    text(
      "Se f cambia segno, l’integrale è una somma algebrica: le aree sopra l’asse x contano con il più, quelle sotto con il meno. Quindi un integrale definito non è sempre un’area."
    ),
    text(
      "Esempio: f(x) = x tra −1 e 2. Sotto l’asse c’è un triangolo di area 1/2, sopra l’asse un triangolo di area 2."
    ),
    formula("\\int_{-1}^{2} x \\, dx = 2 - \\frac{1}{2} = \\frac{3}{2}"),
  ],
  title: "L’integrale definito e il suo significato geometrico",
  unit: UNIT,
});

// Le proprietà dell’integrale definito

const proprieta = theory({
  after: [DEFINIZIONE],
  id: PROPRIETA,
  items: [
    recall(
      `${PROPRIETA}.uguali`,
      "Quanto vale un integrale definito con i due estremi uguali?",
      "zero",
      ["0", "vale zero", "vale 0"]
    ),
    recall(
      `${PROPRIETA}.scambio`,
      "Se scambi tra loro i due estremi di integrazione, che cosa cambia nell’integrale?",
      "il segno",
      ["segno", "cambia segno", "cambia il segno", "di segno"]
    ),
    recall(
      `${PROPRIETA}.additivita`,
      "Come si chiama la proprietà che permette di spezzare l’integrale tra a e b in un punto c?",
      "additività",
      [
        "additivita",
        "l’additività",
        "l'additivita",
        "additività rispetto all’intervallo",
        "additivita rispetto all'intervallo",
        "additività rispetto all’intervallo di integrazione",
        "additivita rispetto all'intervallo di integrazione",
      ]
    ),
    recall(
      `${PROPRIETA}.costante`,
      "Quanto vale l’integrale tra 2 e 6 della funzione costante 3?",
      "12",
      ["dodici"]
    ),
    explain(
      `${PROPRIETA}.elenco`,
      "Enuncia le proprietà dell’integrale definito che riguardano gli estremi e l’intervallo, e la linearità.",
      "Con gli estremi uguali l’integrale vale zero. Scambiando gli estremi l’integrale cambia segno. Additività: se f è continua in un intervallo che contiene a, b e c, l’integrale tra a e b è la somma dell’integrale tra a e c e di quello tra c e b. Linearità: l’integrale di αf + βg è α per l’integrale di f più β per l’integrale di g, cioè la somma si spezza e le costanti escono. Infine l’integrale di una costante k tra a e b vale k(b − a).",
      [
        ["scambio", "Scambiando gli estremi l’integrale cambia segno."],
        [
          "additivita",
          "Enuncia l’additività: integrale tra a e b uguale a integrale tra a e c più integrale tra c e b.",
        ],
        [
          "linearita",
          "Enuncia la linearità: la somma si spezza e le costanti escono.",
        ],
      ],
      [
        ["uguali", "Con gli estremi uguali l’integrale vale zero."],
        ["costante", "L’integrale di una costante k vale k(b − a)."],
        ["qualsiasi", "Precisa che c può anche non stare tra a e b."],
      ]
    ),
    explain(
      `${PROPRIETA}.confronto`,
      "Enuncia la proprietà del confronto e quella del valore assoluto.",
      "Sia a < b, con f e g continue in [a; b]. Confronto: se f(x) ≤ g(x) per ogni x di [a; b], allora l’integrale di f tra a e b è minore o uguale a quello di g. In particolare, se f(x) ≥ 0 il suo integrale è maggiore o uguale a zero. Valore assoluto: il valore assoluto dell’integrale di f è minore o uguale all’integrale del valore assoluto di f.",
      [
        [
          "confronto",
          "Se f ≤ g in [a; b] allora l’integrale di f è ≤ l’integrale di g.",
        ],
        [
          "assoluto",
          "Il valore assoluto dell’integrale è ≤ l’integrale del valore assoluto.",
        ],
      ],
      [
        ["ordine", "Precisa che serve a < b."],
        ["positiva", "Caso particolare: f ≥ 0 dà integrale ≥ 0."],
      ]
    ),
  ],
  lesson: [
    text(
      "Siano f e g continue in [a; b]. Dalla definizione seguono sette proprietà. Servono per calcolare e per dimostrare i teoremi."
    ),
    text(
      "1. Estremi uguali: l’integrale vale 0. 2. Scambio degli estremi: l’integrale cambia segno."
    ),
    formula(
      "\\int_{a}^{a} f(x) \\, dx = 0 \\qquad \\int_{b}^{a} f(x) \\, dx = -\\int_{a}^{b} f(x) \\, dx"
    ),
    text(
      "3. Additività rispetto all’intervallo: se f è continua in un intervallo che contiene a, b e c, l’integrale si può spezzare in c. Vale anche quando c non sta tra a e b."
    ),
    formula(
      "\\int_{a}^{b} f(x) \\, dx = \\int_{a}^{c} f(x) \\, dx + \\int_{c}^{b} f(x) \\, dx"
    ),
    text(
      "4. Linearità: l’integrale di una somma è la somma degli integrali, e una costante che moltiplica esce dal segno di integrale."
    ),
    formula(
      "\\int_{a}^{b} [\\alpha f(x) + \\beta g(x)] \\, dx = \\alpha \\int_{a}^{b} f(x) \\, dx + \\beta \\int_{a}^{b} g(x) \\, dx"
    ),
    text(
      "5. Confronto: se a < b e f(x) ≤ g(x) in tutto [a; b], l’integrale di f non supera quello di g. In particolare, se f(x) ≥ 0 l’integrale è ≥ 0. 6. Valore assoluto: se a < b, il valore assoluto dell’integrale non supera l’integrale del valore assoluto."
    ),
    formula(
      "\\int_{a}^{b} f(x) \\, dx \\le \\int_{a}^{b} g(x) \\, dx \\qquad \\left| \\int_{a}^{b} f(x) \\, dx \\right| \\le \\int_{a}^{b} |f(x)| \\, dx"
    ),
    text(
      "7. Funzione costante: l’integrale di k tra a e b vale k(b − a). Per k > 0 è l’area di un rettangolo di base b − a e altezza k. Esempio: l’integrale di 3 tra 2 e 6 vale 3 · 4 = 12."
    ),
  ],
  title: "Le proprietà dell’integrale definito",
  unit: UNIT,
});

// Usare le proprietà dell’integrale definito

/** The integral of a function of x between two limits, as printed. */
const known = (body: string, from: number, to: number): string =>
  integralTex(body, numberTex(from), numberTex(to));

/** A statement «this integral is worth this much». */
const worth = (body: string, from: number, to: number, value: number) =>
  `${known(body, from, to)} = ${numberTex(value)}`;

/**
 * A problem on the properties: the known integrals, the one to find, its
 * value and the wrong value a typical slip gives.
 */
const property = (
  given: readonly string[],
  wanted: string,
  value: number,
  trap?: TrapSpec
) => ({
  prompt:
    given.length === 0
      ? [text("Calcola usando le proprietà, senza primitive."), formula(wanted)]
      : [
          text("Sai che:"),
          formula(given.join(" \\qquad ")),
          text("Calcola."),
          formula(wanted),
        ],
  steps: [ask("Risultato", value, trap === undefined ? {} : { trap })],
});

const proprietaCalcolo = skill({
  after: [PROPRIETA],
  example: {
    prompt: [
      text("Sai che:"),
      formula(
        "\\int_{1}^{4} f(x) \\, dx = 6 \\qquad \\int_{1}^{4} g(x) \\, dx = -2"
      ),
      text("Calcola."),
      formula("\\int_{1}^{4} [3f(x) - 2g(x) + 5] \\, dx"),
    ],
    steps: [
      [
        text("Linearità: spezza la somma e porta fuori le costanti."),
        formula(
          "3 \\int_{1}^{4} f(x) \\, dx - 2 \\int_{1}^{4} g(x) \\, dx + \\int_{1}^{4} 5 \\, dx"
        ),
      ],
      [
        text(
          "L’ultimo è l’integrale di una costante: 5 per la lunghezza dell’intervallo."
        ),
        formula("\\int_{1}^{4} 5 \\, dx = 5 \\cdot (4 - 1) = 15"),
      ],
      [
        text("Sostituisci i valori noti."),
        formula("3 \\cdot 6 - 2 \\cdot (-2) + 15 = 18 + 4 + 15 = 37"),
      ],
    ],
  },
  id: PROPRIETA_CALCOLO,
  lesson: [
    text(
      "In questi esercizi non cerchi primitive. Conosci il valore di alcuni integrali e ricavi gli altri con le proprietà."
    ),
    text(
      "Costante: l’integrale di k tra a e b è k per la lunghezza dell’intervallo."
    ),
    formula("\\int_{2}^{5} 4 \\, dx = 4 \\cdot (5 - 2) = 12"),
    text(
      "Estremi uguali danno 0. Scambiare gli estremi cambia il segno: se l’integrale tra 1 e 4 vale 7, quello tra 4 e 1 vale −7."
    ),
    text(
      "Additività: l’integrale su [a; b] è la somma degli integrali su [a; c] e su [c; b]. Se conosci il totale e un pezzo, trovi l’altro pezzo per differenza."
    ),
    formula(
      "\\int_{0}^{5} f(x) \\, dx = \\int_{0}^{2} f(x) \\, dx + \\int_{2}^{5} f(x) \\, dx"
    ),
    text("Linearità: le somme si spezzano e le costanti escono."),
    formula(
      "\\int_{a}^{b} [2f(x) + 3g(x)] \\, dx = 2 \\int_{a}^{b} f(x) \\, dx + 3 \\int_{a}^{b} g(x) \\, dx"
    ),
    text(
      "Errore tipico: in f(x) + 2 il 2 è una funzione costante. Il suo integrale tra a e b non è 2: è 2(b − a)."
    ),
  ],
  misconceptions: [
    {
      answer: 4 * (5 - 2),
      description:
        "Prendi come integrale di una costante la costante stessa, senza moltiplicarla per la lunghezza dell’intervallo",
      id: COSTANTE,
      note: "L’integrale di k tra a e b è k(b − a): l’area di un rettangolo. Tra 2 e 5 la costante 4 dà 4 · 3 = 12.",
      question: "Quanto vale l’integrale tra 2 e 5 della funzione costante 4?",
    },
    {
      answer: -7,
      description:
        "Scambi gli estremi di integrazione senza cambiare il segno dell’integrale",
      id: SCAMBIO,
      note: "Scambiare gli estremi cambia il segno. Se l’integrale tra 1 e 4 vale 7, quello tra 4 e 1 vale −7.",
      question:
        "L’integrale di f tra 1 e 4 vale 7. Quanto vale l’integrale di f tra 4 e 1?",
    },
  ],
  problems: ramp(
    [
      property([], known("4", 2, 5), 4 * (5 - 2), {
        misconceptionId: COSTANTE,
        value: 4,
      }),
      property([], known("(x^{2} + 1)", 3, 3), 3 - 3),
      property([worth("f(x)", 1, 4, 7)], known("f(x)", 4, 1), -7, {
        misconceptionId: SCAMBIO,
        value: 7,
      }),
      property(
        [worth("f(x)", 0, 2, 3), worth("f(x)", 2, 5, 4)],
        known("f(x)", 0, 5),
        3 + 4
      ),
      property([worth("f(x)", 1, 3, 5)], known("4f(x)", 1, 3), 4 * 5),
      property([], known("(-2)", -1, 3), -2 * (3 - -1), {
        misconceptionId: COSTANTE,
        value: -2,
      }),
      property(
        [worth("f(x)", 0, 2, 3), worth("g(x)", 0, 2, -1)],
        known("[2f(x) + 3g(x)]", 0, 2),
        2 * 3 + 3 * -1
      ),
      property(
        [worth("f(x)", 0, 6, 10), worth("f(x)", 0, 2, 4)],
        known("f(x)", 2, 6),
        10 - 4
      ),
      property(
        [worth("f(x)", 1, 5, 6)],
        known("[f(x) + 2]", 1, 5),
        6 + 2 * (5 - 1),
        { misconceptionId: COSTANTE, value: 6 + 2 }
      ),
      property(
        [worth("f(x)", 0, 3, 5), worth("g(x)", 0, 3, 2)],
        known("[f(x) - g(x)]", 3, 0),
        -(5 - 2),
        { misconceptionId: SCAMBIO, value: 5 - 2 }
      ),
      property(
        [worth("f(x)", 1, 2, 4), worth("f(x)", 5, 2, -3)],
        known("f(x)", 1, 5),
        4 - -3,
        { misconceptionId: SCAMBIO, value: 4 + -3 }
      ),
      property(
        [worth("f(x)", 0, 4, 9), worth("f(x)", 3, 4, 2)],
        known("[2f(x) - 1]", 0, 3),
        2 * (9 - 2) - 1 * (3 - 0),
        { misconceptionId: COSTANTE, value: 2 * (9 - 2) - 1 }
      ),
      property(
        [
          worth("f(x)", -2, 2, 8),
          worth("f(x)", -2, 0, 3),
          worth("g(x)", 0, 2, 1),
        ],
        known("[3f(x) - 2g(x) + 4]", 0, 2),
        3 * (8 - 3) - 2 * 1 + 4 * (2 - 0),
        { misconceptionId: COSTANTE, value: 3 * (8 - 3) - 2 * 1 + 4 }
      ),
      {
        prompt: [
          text(
            "Di una funzione continua f sai solo che in tutto l’intervallo [1; 4] vale la disuguaglianza qui sotto. Usa la proprietà del confronto per chiudere l’integrale tra due numeri."
          ),
          formula("2 \\le f(x) \\le 5"),
          formula("\\int_{1}^{4} f(x) \\, dx"),
        ],
        steps: [
          ask("Valore più piccolo possibile dell’integrale", 2 * (4 - 1), {
            trap: { misconceptionId: COSTANTE, value: 2 },
          }),
          ask("Valore più grande possibile dell’integrale", 5 * (4 - 1), {
            trap: { misconceptionId: COSTANTE, value: 5 },
          }),
        ],
      },
    ],
    (entry) => entry
  ),
  title: "Usare le proprietà dell’integrale definito",
  unit: UNIT,
});

// La formula fondamentale del calcolo integrale

/** An integral to compute, or one whose upper limit k is the unknown. */
interface Fundamental extends Definite {
  readonly unknown?: boolean;
}

const fundamentals: readonly Fundamental[] = [
  span([poly([2, 0])], 0, 3),
  span([poly([3, 0, 0])], 0, 2),
  span([poly([2, 1])], 1, 4),
  span([poly([4, 0, 0, 0])], 1, 2),
  span([poly([3, -2, 0])], -1, 2),
  span([poly([1, 1, 0])], 0, 1),
  span([poly([1, -2, 0])], -1, 3),
  span([power(1, 0.5, "\\sqrt{x}")], 1, 4),
  span([power(1, -2, "\\frac{1}{x^{2}}")], 1, 2),
  span([poly([1, -3, 0, 4])], -2, 0),
  { ...span([poly([2, 1])], 0, 3), unknown: true },
  span([power(3, 0.5, "3\\sqrt{x}"), poly([-2, 0])], 1, 4),
  span([poly([1, 0, 0, 0]), power(1, -2, "\\frac{1}{x^{2}}")], 1, 2),
  { ...span([poly([3, 0, 0])], 1, 3), unknown: true },
];

const formulaFondamentale = skill({
  after: [PROPRIETA_CALCOLO],
  contains: [[INT_POLINOMI, 0.5]],
  example: {
    prompt: [formula("\\int_{1}^{3} (3x^{2} - 4x + 1) \\, dx")],
    steps: [
      [
        text("Trova una primitiva, senza la costante."),
        formula("F(x) = x^{3} - 2x^{2} + x"),
      ],
      [
        text("Calcola F nell’estremo superiore."),
        formula("F(3) = 27 - 18 + 3 = 12"),
      ],
      [
        text("Calcola F nell’estremo inferiore."),
        formula("F(1) = 1 - 2 + 1 = 0"),
      ],
      [text("Sottrai: superiore meno inferiore."), formula("12 - 0 = 12")],
    ],
  },
  id: FORMULA,
  lesson: [
    text(
      "Calcolare un integrale definito con le somme è lungo. C’è una strada veloce, che usa le primitive: la formula fondamentale del calcolo integrale."
    ),
    text(
      "Se f è continua in [a; b] e F è una sua primitiva, l’integrale è la differenza tra F nell’estremo superiore e F nell’estremo inferiore."
    ),
    formula(
      "\\int_{a}^{b} f(x) \\, dx = \\left[ F(x) \\right]_{a}^{b} = F(b) - F(a)"
    ),
    text(
      "La parentesi quadra con gli estremi vuol dire: calcola F in b, calcola F in a, sottrai. La costante c non serve: comparirebbe due volte e si cancellerebbe."
    ),
    formula(
      "\\int_{0}^{2} 3x^{2} \\, dx = \\left[ x^{3} \\right]_{0}^{2} = 8 - 0 = 8"
    ),
    text(
      "Metti le parentesi quando un estremo è negativo o quando F ha più termini: il meno davanti a F(a) cambia tutti i segni."
    ),
    formula(
      "\\int_{-1}^{2} 2x \\, dx = \\left[ x^{2} \\right]_{-1}^{2} = 2^{2} - (-1)^{2} = 3"
    ),
    text(
      "Errore tipico: invertire l’ordine e calcolare F(a) − F(b). Viene il risultato con il segno sbagliato. Prima l’estremo superiore, sempre."
    ),
  ],
  misconceptions: [
    {
      answer: 10 - 2,
      description:
        "Sottrai nell’ordine sbagliato: F nell’estremo inferiore meno F nell’estremo superiore",
      id: ORDINE,
      note: "L’ordine è F(b) − F(a): prima l’estremo superiore. Con F(3) = 10 e F(1) = 2 l’integrale tra 1 e 3 vale 10 − 2 = 8.",
      question:
        "Una primitiva F di f vale F(1) = 2 e F(3) = 10. Quanto vale l’integrale di f tra 1 e 3?",
    },
  ],
  needs: [INT_POLINOMI, INT_RADICI],
  problems: ramp(fundamentals, (entry) =>
    entry.unknown === true
      ? {
          prompt: [
            text(
              `Trova il numero k, maggiore di ${entry.from.value}, per cui vale l’uguaglianza.`
            ),
            formula(
              `${integralTex(integrandTex(entry), entry.from.tex, "k")} = ${numberTex(tidy(total(valueOf(entry))))}`
            ),
          ],
          steps: [ask("k =", entry.to.value)],
        }
      : integralProblem(entry, "Calcola l’integrale definito.", (part) => ({
          misconceptionId: ORDINE,
          value: -part.amount,
        }))
  ),
  title: "La formula fondamentale del calcolo integrale",
  unit: UNIT,
});

// Integrali definiti con esponenziali, logaritmi, seno e coseno

const elementary: readonly Definite[] = [
  span([exponential(1)], 0, 1),
  { from: at(0), terms: [cosine(1)], to: piTimes(1, 2) },
  { from: at(1), terms: [reciprocal(1)], to: ePower(1) },
  { from: at(0), terms: [sine(1)], to: piTimes(1) },
  { from: at(0), terms: [exponential(1)], to: lnOf(2) },
  span([reciprocal(3)], 1, 4),
  span([exponential(1), poly([4, 0])], 0, 1),
  { from: at(0), terms: [sine(6)], to: piTimes(1, 3) },
  span([exponential(1, 2)], 0, 1),
  { from: at(0), terms: [sine(2), poly([1])], to: piTimes(1) },
  span([poly([2, 0]), reciprocal(1)], 1, 2),
  span([exponential(1, -1)], -1, 1),
  { from: piTimes(1, 6), terms: [cosine(4)], to: piTimes(1, 2) },
  { from: at(0), terms: [exponential(1), exponential(-1, -1)], to: lnOf(3) },
];

const calcoloElementari = skill({
  contains: [
    [FORMULA, 0.8],
    [INT_ELEMENTARI, 0.5],
  ],
  example: {
    prompt: [formula("\\int_{0}^{1} (4e^{2x} - 2) \\, dx")],
    steps: [
      [
        text(
          "Trova una primitiva. Per e alla 2x compare il fattore 1/2: 4 · 1/2 = 2."
        ),
        formula("F(x) = 2e^{2x} - 2x"),
      ],
      [
        text("Calcola F nei due estremi. Ricorda che e alla 0 vale 1."),
        formula("F(1) = 2e^{2} - 2 \\qquad F(0) = 2 \\cdot 1 - 0 = 2"),
      ],
      [text("Sottrai."), formula("2e^{2} - 2 - 2 = 2e^{2} - 4")],
      [
        text("Nella forma a · e² + b i numeri sono a = 2 e b = −4."),
        formula("a \\cdot e^{2} + b \\qquad a = 2 \\quad b = -4"),
      ],
    ],
  },
  id: ELEMENTARI,
  lesson: [
    text(
      "La formula fondamentale vale con ogni primitiva che conosci. Qui usi quelle di esponenziali, 1/x, seno e coseno."
    ),
    formula(
      "\\int e^{x} dx = e^{x} + c \\quad \\int \\frac{1}{x} dx = \\ln|x| + c \\quad \\int \\sin x \\, dx = -\\cos x + c \\quad \\int \\cos x \\, dx = \\sin x + c"
    ),
    text(
      "Servono i valori esatti agli estremi. Con e e con ln: e alla 0 vale 1, ln 1 = 0, ln e = 1, e alla ln 2 vale 2. Per seno e coseno, i valori degli angoli notevoli."
    ),
    formula(
      "\\cos 0 = 1 \\quad \\sin \\frac{\\pi}{2} = 1 \\quad \\cos \\frac{\\pi}{2} = 0 \\quad \\cos \\pi = -1 \\quad \\sin \\frac{\\pi}{6} = \\cos \\frac{\\pi}{3} = \\frac{1}{2}"
    ),
    text(
      "Il risultato resta scritto con e, π o ln: non si passa ai decimali. L’app ti mostra la forma del risultato e chiede i numeri dentro. Per e − 1, nella forma a · e + b, rispondi a = 1 e b = −1."
    ),
    formula(
      "\\int_{0}^{1} e^{x} \\, dx = \\left[ e^{x} \\right]_{0}^{1} = e - 1"
    ),
    text(
      "Errore tipico: pensare che nell’estremo 0 la primitiva valga 0. Non è detto: e alla 0 vale 1 e cos 0 = 1."
    ),
    formula(
      "\\int_{0}^{\\pi} \\sin x \\, dx = \\left[ -\\cos x \\right]_{0}^{\\pi} = -\\cos \\pi + \\cos 0 = 1 + 1 = 2"
    ),
    text(
      "Con e alla kx, sin kx e cos kx la primitiva ha in più il fattore 1/k. Con i logaritmi unisci i termini: ln 4 = 2 ln 2 e ln 6 − ln 2 = ln 3."
    ),
  ],
  misconceptions: [
    {
      answer: 1,
      description:
        "Dai per scontato che la primitiva valga 0 nell’estremo 0, e tieni solo il valore nell’altro estremo",
      id: ESTREMO_ZERO,
      note: "Anche nell’estremo 0 la primitiva va calcolata: cos 0 = 1 e e alla 0 vale 1. Qui: −cos(π/2) + cos 0 = 0 + 1 = 1.",
      question: "Quanto vale l’integrale di sin x tra 0 e π/2?",
    },
  ],
  needs: [FORMULA, INT_ELEMENTARI, INT_UNO_SU_X, INT_COMPOSTE],
  problems: ramp(elementary, (entry) => {
    const upperOnly = combine(
      entry.terms.flatMap((term) => term.primitive(entry.to))
    );

    return integralProblem(entry, "Calcola l’integrale definito.", (part) =>
      entry.from.value === 0
        ? {
            misconceptionId: ESTREMO_ZERO,
            value: amountOf(upperOnly, part.symbol),
          }
        : undefined
    );
  }),
  title: "Integrali definiti con esponenziali, logaritmi, seno e coseno",
  unit: UNIT,
});

// Integrali definiti per sostituzione

/**
 * An integral in x and the substitution that solves it. `inner` is t as a
 * function of x; `terms` is the new integrand, written in t.
 */
interface Substitution {
  readonly tex: string;
  readonly change: string;
  readonly inner: (x: number) => number;
  readonly from: Limit;
  readonly to: Limit;
  readonly terms: readonly Term[];
}

const substitutions: readonly Substitution[] = [
  {
    change: "t = x^{2} + 1",
    from: at(0),
    inner: (x) => x ** 2 + 1,
    terms: [poly([1, 0, 0])],
    tex: "2x\\,(x^{2}+1)^{2}",
    to: at(1),
  },
  {
    change: "t = x^{3} + 1",
    from: at(0),
    inner: (x) => x ** 3 + 1,
    terms: [poly([1, 0])],
    tex: "3x^{2}\\,(x^{3}+1)",
    to: at(1),
  },
  {
    change: "t = \\ln x",
    from: at(1),
    inner: Math.log,
    terms: [poly([1, 0])],
    tex: "\\frac{\\ln x}{x}",
    to: ePower(1),
  },
  {
    change: "t = x^{2} + 1",
    from: at(0),
    inner: (x) => x ** 2 + 1,
    terms: [reciprocal(1)],
    tex: "\\frac{2x}{x^{2}+1}",
    to: at(2),
  },
  {
    change: "t = x^{2}",
    from: at(0),
    inner: (x) => x ** 2,
    terms: [exponential(1)],
    tex: "2x\\,e^{x^{2}}",
    to: at(2),
  },
  {
    change: "t = \\sin x",
    from: at(0),
    inner: Math.sin,
    terms: [poly([1, 0, 0])],
    tex: "\\sin^{2} x \\cos x",
    to: piTimes(1, 2),
  },
  {
    change: "t = x^{2} - 1",
    from: at(0),
    inner: (x) => x ** 2 - 1,
    terms: [poly([0.5, 0, 0, 0])],
    tex: "x\\,(x^{2}-1)^{3}",
    to: at(2),
  },
  {
    change: "t = x^{2} + 9",
    from: at(0),
    inner: (x) => x ** 2 + 9,
    terms: [power(0.5, -0.5)],
    tex: "\\frac{x}{\\sqrt{x^{2}+9}}",
    to: at(4),
  },
  {
    change: "t = \\ln x",
    from: ePower(1),
    inner: Math.log,
    terms: [reciprocal(1)],
    tex: "\\frac{1}{x \\ln x}",
    to: ePower(2),
  },
  {
    change: "t = e^{x} + 1",
    from: at(0),
    inner: (x) => Math.exp(x) + 1,
    terms: [reciprocal(1)],
    tex: "\\frac{e^{x}}{e^{x}+1}",
    to: lnOf(2),
  },
  {
    change: "t = \\sqrt{x}",
    from: at(1),
    inner: Math.sqrt,
    terms: [exponential(2)],
    tex: "\\frac{e^{\\sqrt{x}}}{\\sqrt{x}}",
    to: at(4),
  },
  {
    change: "t = 1 - x^{2}",
    from: at(0),
    inner: (x) => 1 - x ** 2,
    terms: [power(-0.5, 0.5)],
    tex: "x\\sqrt{1-x^{2}}",
    to: at(1),
  },
  {
    change: "t = \\cos x",
    from: at(0),
    inner: Math.cos,
    terms: [power(-1, -2)],
    tex: "\\frac{\\sin x}{\\cos^{2} x}",
    to: piTimes(1, 3),
  },
  {
    change: "t = 1 + \\sqrt{x}",
    from: at(0),
    inner: (x) => 1 + Math.sqrt(x),
    terms: [poly([2]), reciprocal(-2)],
    tex: "\\frac{1}{1+\\sqrt{x}}",
    to: at(1),
  },
];

/** A step that asks a new limit; the trap is the old limit left as it was. */
const newLimitStep = (prompt: string, old: Limit, fresh: Limit): StepSpec =>
  ask(
    prompt,
    fresh.value,
    old.kind === "number"
      ? { trap: { misconceptionId: ESTREMI_VECCHI, value: old.value } }
      : {}
  );

const calcoloSostituzione = skill({
  after: [ELEMENTARI],
  contains: [[INT_SOSTITUZIONE, 0.6]],
  example: {
    prompt: [
      formula("\\int_{0}^{3} \\frac{x}{(x^{2}+1)^{2}} \\, dx"),
      formula("t = x^{2} + 1"),
    ],
    steps: [
      [
        text("Calcola dt e ricava il pezzo che compare nell’integrale."),
        formula(
          "dt = 2x \\, dx \\;\\rightarrow\\; x \\, dx = \\frac{1}{2} \\, dt"
        ),
      ],
      [
        text("Trasforma gli estremi: metti i valori di x in t = x² + 1."),
        formula(
          "x = 0 \\;\\rightarrow\\; t = 1 \\qquad x = 3 \\;\\rightarrow\\; t = 10"
        ),
      ],
      [
        text("Riscrivi tutto in t, con gli estremi nuovi."),
        formula(
          "\\frac{1}{2} \\int_{1}^{10} \\frac{1}{t^{2}} \\, dt = \\frac{1}{2} \\left[ -\\frac{1}{t} \\right]_{1}^{10}"
        ),
      ],
      [
        text("Sostituisci gli estremi nuovi. Non serve tornare alla x."),
        formula(
          "\\frac{1}{2} \\left( -\\frac{1}{10} + 1 \\right) = \\frac{1}{2} \\cdot \\frac{9}{10} = \\frac{9}{20}"
        ),
      ],
    ],
  },
  id: SOSTITUZIONE,
  lesson: [
    text(
      "Nell’integrale definito la sostituzione ha un passo in più: cambiano anche gli estremi."
    ),
    text(
      "Metodo. Poni t = g(x) e calcola dt = g′(x) dx. Poi trasforma gli estremi: quelli vecchi sono valori di x, quelli nuovi sono i valori di t che corrispondono."
    ),
    formula(
      "\\int_{a}^{b} f(g(x)) \\, g'(x) \\, dx = \\int_{g(a)}^{g(b)} f(t) \\, dt"
    ),
    text(
      "Con gli estremi nuovi non torni più alla x: trovi la primitiva in t e sostituisci subito i numeri."
    ),
    formula(
      "\\int_{0}^{1} 2x\\,(x^{2}+1)^{3} \\, dx \\quad t = x^{2}+1 \\quad \\int_{1}^{2} t^{3} \\, dt = \\left[ \\frac{t^{4}}{4} \\right]_{1}^{2} = 4 - \\frac{1}{4} = \\frac{15}{4}"
    ),
    text(
      "Errore tipico: cambiare la variabile e lasciare gli estremi vecchi. Nell’esempio verrebbe l’integrale di t³ tra 0 e 1, che vale 1/4: un altro numero."
    ),
    text(
      "Il nuovo estremo inferiore può risultare più grande del superiore. Non riordinarli: ognuno resta al suo posto, e calcoli sempre primitiva in alto meno primitiva in basso."
    ),
    text(
      "Se manca un fattore numerico lo sistemi come nell’integrale indefinito: con t = x² + 1 hai x dx = dt/2, e 1/2 esce dall’integrale."
    ),
  ],
  misconceptions: [
    {
      answer: 2 ** 2 + 1,
      description:
        "Cambi la variabile ma lasci gli estremi di integrazione vecchi",
      id: ESTREMI_VECCHI,
      note: "Gli estremi vecchi sono valori di x. Con t = x² + 1, a x = 2 corrisponde t = 5: il nuovo estremo superiore è 5.",
      question:
        "Nell’integrale tra x = 0 e x = 2 poni t = x² + 1. Qual è il nuovo estremo superiore?",
    },
  ],
  needs: [FORMULA, INT_SOSTITUZIONE, INT_SOSTITUZIONE_RADICI],
  problems: ramp(substitutions, (entry) => {
    const from = at(tidy(entry.inner(entry.from.value)));
    const to = at(tidy(entry.inner(entry.to.value)));

    const result = exact(
      definite(entry.terms, from, to),
      "Valore dell’integrale"
    );

    return {
      prompt: [
        text(
          "Calcola l’integrale con la sostituzione indicata. Scrivi anche i nuovi estremi."
        ),
        formula(integralTex(entry.tex, entry.from.tex, entry.to.tex)),
        formula(entry.change),
        ...result.blocks,
      ],
      steps: [
        newLimitStep("Nuovo estremo inferiore", entry.from, from),
        newLimitStep("Nuovo estremo superiore", entry.to, to),
        ...result.steps,
      ],
    };
  }),
  title: "Integrali definiti per sostituzione",
  unit: UNIT,
});

// Integrali definiti per parti

const byParts: readonly Definite[] = [
  span([polyExp([3, 0])], 0, 1),
  { from: at(1), terms: [powerLog(2, 0, "2\\ln x")], to: ePower(1) },
  { from: at(0), terms: [xSine(1)], to: piTimes(1) },
  span([polyExp([1, 0])], 0, 2),
  { from: at(0), terms: [xCosine(1)], to: piTimes(1, 2) },
  { from: at(1), terms: [powerLog(1, 1, "x \\ln x")], to: ePower(1) },
  span([polyExp([1, 2])], 0, 1),
  span([powerLog(1, 0, "\\ln x")], 1, 2),
  span([polyExp([1, 0], -1)], 0, 1),
  { from: at(0), terms: [xCosine(1)], to: piTimes(1) },
  { from: piTimes(1, 2), terms: [xSine(1)], to: piTimes(1) },
  span([polyExp([1, 0], 2)], 0, 1),
  {
    from: at(1),
    terms: [powerLog(1, -2, "\\frac{\\ln x}{x^{2}}")],
    to: ePower(1),
  },
  span([polyExp([1, 0, 0])], 0, 1),
];

const calcoloParti = skill({
  contains: [[INT_PARTI, 0.6]],
  example: {
    prompt: [formula("\\int_{0}^{1} (2x + 1)\\,e^{x} \\, dx")],
    steps: [
      [
        text("Scegli i fattori: f si deriva, g′ si integra."),
        formula("f = 2x + 1 \\quad f' = 2 \\qquad g' = e^{x} \\quad g = e^{x}"),
      ],
      [
        text("Applica la formula con gli estremi."),
        formula(
          "\\left[ (2x + 1)\\,e^{x} \\right]_{0}^{1} - \\int_{0}^{1} 2e^{x} \\, dx"
        ),
      ],
      [
        text("Valuta il primo pezzo e calcola il secondo integrale."),
        formula(
          "\\left[ (2x + 1)\\,e^{x} \\right]_{0}^{1} = 3e - 1 \\qquad \\int_{0}^{1} 2e^{x} \\, dx = 2e - 2"
        ),
      ],
      [
        text("Sottrai, con le parentesi."),
        formula("3e - 1 - (2e - 2) = e + 1"),
      ],
    ],
  },
  id: PARTI,
  lesson: [
    text(
      "La formula di integrazione per parti vale anche per l’integrale definito. Il prodotto già integrato si valuta tra gli estremi."
    ),
    formula(
      "\\int_{a}^{b} f(x) \\, g'(x) \\, dx = \\left[ f(x) \\, g(x) \\right]_{a}^{b} - \\int_{a}^{b} f'(x) \\, g(x) \\, dx"
    ),
    text(
      "La scelta dei fattori è la stessa dell’integrale indefinito. f è il fattore che derivando si semplifica: x oppure ln x. g′ è quello che sai integrare: esponenziale, seno, coseno."
    ),
    formula(
      "\\int_{0}^{1} x\\,e^{x} \\, dx = \\left[ x\\,e^{x} \\right]_{0}^{1} - \\int_{0}^{1} e^{x} \\, dx = e - (e - 1) = 1"
    ),
    text(
      "C’è anche un’altra strada, con lo stesso risultato: trovi prima tutta la primitiva, come nell’integrale indefinito, e sostituisci gli estremi solo alla fine."
    ),
    text(
      "Attenzione ai segni. Davanti al secondo integrale c’è un meno, e quell’integrale è a sua volta una differenza. Usa le parentesi."
    ),
    text("Per ln x da solo, pensa a ln x · 1: prendi f = ln x e g′ = 1."),
    formula(
      "\\int_{1}^{e} \\ln x \\, dx = \\left[ x \\ln x \\right]_{1}^{e} - \\int_{1}^{e} 1 \\, dx = e - (e - 1) = 1"
    ),
  ],
  needs: [ELEMENTARI, INT_PARTI, INT_PARTI_DOPPIA],
  problems: ramp(byParts, (entry) =>
    integralProblem(entry, "Calcola l’integrale definito per parti.")
  ),
  title: "Integrali definiti per parti",
  unit: UNIT,
});

// Funzioni pari e dispari su intervalli simmetrici

/**
 * A function on [−half; half]. `even` holds its even addends, the only ones
 * that count. `whole` holds all of it, when a slip can be computed from it.
 */
interface Symmetric {
  readonly tex: string;
  readonly even: readonly Term[];
  readonly half: Limit;
  readonly whole?: readonly Term[];
}

const symmetricPoly = (coefficients: Coefficients, half: number): Symmetric => {
  const degree = coefficients.length - 1;

  return {
    even: [
      poly(
        coefficients.map((coefficient, index) =>
          (degree - index) % 2 === 0 ? coefficient : 0
        )
      ),
    ],
    half: at(half),
    tex: polyTex(coefficients),
    whole: [poly(coefficients)],
  };
};

const symmetric: readonly Symmetric[] = [
  symmetricPoly([1, 0, 0, 0], 2),
  symmetricPoly([3, 0, 0], 1),
  symmetricPoly([1, 0], 5),
  symmetricPoly([1, 0, 1], 3),
  symmetricPoly([1, 0, 1, 0], 1),
  { even: [], half: piTimes(1), tex: "\\sin x", whole: [sine(1)] },
  symmetricPoly([4, 3, 0, 0], 2),
  { even: [cosine(1)], half: piTimes(1, 2), tex: "\\cos x" },
  symmetricPoly([1, 0, -2, 6, -1, 1], 1),
  { even: [], half: piTimes(1), tex: "x^{2} \\sin x" },
  { even: [poly([3, 0, 0])], half: at(2), tex: "x \\cos x + 3x^{2}" },
  symmetricPoly([1, -5, 0, 2, -3], 2),
  {
    even: [cosine(1)],
    half: piTimes(1, 6),
    tex: "\\sin^{3} x + \\cos x",
  },
  {
    even: [poly([6, 0, 0])],
    half: at(1),
    tex: "\\frac{x^{3}}{x^{2}+1} + 6x^{2}",
  },
];

const pariDispari = skill({
  after: [ELEMENTARI],
  contains: [[FORMULA, 0.5]],
  example: {
    prompt: [
      formula("\\int_{-2}^{2} (x^{5} - 4x^{3} + 3x^{2} + x - 1) \\, dx"),
    ],
    steps: [
      [
        text(
          "L’intervallo è simmetrico. Separa i termini dispari da quelli pari."
        ),
        formula(
          "\\text{dispari: } x^{5} - 4x^{3} + x \\qquad \\text{pari: } 3x^{2} - 1"
        ),
      ],
      [
        text("La parte dispari dà 0. Per la parte pari raddoppia la metà."),
        formula("2 \\int_{0}^{2} (3x^{2} - 1) \\, dx"),
      ],
      [
        text("Calcola."),
        formula("2 \\left[ x^{3} - x \\right]_{0}^{2} = 2 \\cdot (8 - 2) = 12"),
      ],
    ],
  },
  id: PARI_DISPARI,
  lesson: [
    text(
      "Ricorda: f è pari se f(−x) = f(x), e il grafico è simmetrico rispetto all’asse y. f è dispari se f(−x) = −f(x), e il grafico è simmetrico rispetto all’origine."
    ),
    text(
      "Sia f continua in un intervallo simmetrico [−a; a]. Se f è dispari, il pezzo a sinistra e quello a destra hanno aree uguali ma segni opposti: si cancellano."
    ),
    formula(
      "f \\text{ dispari} \\;\\rightarrow\\; \\int_{-a}^{a} f(x) \\, dx = 0"
    ),
    text(
      "Se f è pari, le due metà sono uguali. Ne calcoli una e raddoppi. Il vantaggio: l’estremo 0 rende i conti più corti."
    ),
    formula(
      "f \\text{ pari} \\;\\rightarrow\\; \\int_{-a}^{a} f(x) \\, dx = 2 \\int_{0}^{a} f(x) \\, dx"
    ),
    text(
      "In un polinomio le potenze dispari di x sono funzioni dispari; le potenze pari e le costanti sono funzioni pari. Spezza la somma: i termini dispari danno 0, restano i pari."
    ),
    formula(
      "\\int_{-1}^{1} (x^{3} + 3x^{2}) \\, dx = 0 + 2 \\int_{0}^{1} 3x^{2} \\, dx = 2"
    ),
    text(
      "Altre funzioni da riconoscere: sin x è dispari, cos x è pari. Il prodotto di una pari per una dispari è dispari: x · cos x e x² · sin x sono dispari."
    ),
    text(
      "Errore tipico: raddoppiare sempre. Si raddoppia solo la funzione pari. Per la dispari il risultato è 0, senza calcoli. E se l’intervallo non è simmetrico la regola non vale."
    ),
  ],
  misconceptions: [
    {
      answer: 0,
      description:
        "Raddoppi l’integrale sulla metà dell’intervallo anche quando la funzione è dispari",
      id: RADDOPPIO,
      note: "x³ è dispari: tra −2 e 0 l’integrale vale −4, tra 0 e 2 vale 4. La somma è 0. Si raddoppia solo per le funzioni pari.",
      question: "Quanto vale l’integrale di x³ tra −2 e 2?",
    },
  ],
  needs: [FORMULA, SIMMETRIE],
  problems: ramp(symmetric, (entry) => {
    const zero = at(0);
    const value = scale(definite(entry.even, zero, entry.half), 2);

    const doubled =
      entry.whole === undefined
        ? undefined
        : tidy(2 * total(definite(entry.whole, zero, entry.half)));

    const result = exact(value, "Valore dell’integrale", () =>
      doubled === undefined
        ? undefined
        : { misconceptionId: RADDOPPIO, value: doubled }
    );

    return {
      prompt: [
        text(
          "Calcola l’integrale. Guarda prima se la funzione è pari, dispari o una somma dei due tipi."
        ),
        formula(
          integralTex(
            bracketedSum(entry.tex),
            opposite(entry.half).tex,
            entry.half.tex
          )
        ),
        ...result.blocks,
      ],
      steps: result.steps,
    };
  }),
  title: "Funzioni pari e dispari su intervalli simmetrici",
  unit: UNIT,
});

// Il teorema della media

const media = theory({
  after: [PROPRIETA, TEOREMI_CONTINUE, FORMULA],
  id: MEDIA,
  items: [
    recall(
      `${MEDIA}.ipotesi`,
      "Nel teorema della media, quale proprietà deve avere f nell’intervallo [a; b]?",
      "continua",
      [
        "deve essere continua",
        "essere continua",
        "continuità",
        "la continuità",
        "è continua",
        "f continua",
      ]
    ),
    recall(
      `${MEDIA}.weierstrass`,
      "Nella dimostrazione, quale teorema assicura che f ha un minimo m e un massimo M?",
      "Weierstrass",
      ["teorema di weierstrass", "il teorema di weierstrass", "di weierstrass"]
    ),
    recall(
      `${MEDIA}.intermedi`,
      "Nella dimostrazione, quale teorema assicura che esiste il punto c?",
      "valori intermedi",
      [
        "teorema dei valori intermedi",
        "il teorema dei valori intermedi",
        "dei valori intermedi",
        "i valori intermedi",
      ]
    ),
    recall(
      `${MEDIA}.nome`,
      "Come si chiama il numero f(c) del teorema della media?",
      "valor medio",
      [
        "valore medio",
        "il valor medio",
        "il valore medio",
        "valor medio di f",
        "valore medio di f",
        "valor medio integrale",
        "media integrale",
      ]
    ),
    recall(
      `${MEDIA}.figura`,
      "Per f positiva, il trapezoide ha la stessa area di quale figura di base b − a e altezza f(c)?",
      "rettangolo",
      ["un rettangolo", "il rettangolo"]
    ),
    explain(
      `${MEDIA}.enunciato`,
      "Enuncia il teorema della media.",
      "Se f è una funzione continua nell’intervallo chiuso e limitato [a; b], allora esiste almeno un punto c di [a; b] tale che l’integrale di f tra a e b è uguale a f(c) per (b − a). Il numero f(c), cioè l’integrale diviso per b − a, si chiama valor medio di f in [a; b].",
      [
        ["ipotesi", "Ipotesi: f continua in [a; b]."],
        ["esiste", "Tesi: esiste almeno un punto c in [a; b]."],
        [
          "uguaglianza",
          "Scrive l’uguaglianza: integrale tra a e b uguale a f(c) · (b − a).",
        ],
      ],
      [["nome", "Chiama f(c) valor medio."]]
    ),
    explain(
      `${MEDIA}.dimostrazione`,
      "Dimostra il teorema della media.",
      "f è continua in [a; b], quindi per il teorema di Weierstrass ha un minimo m e un massimo M: m ≤ f(x) ≤ M per ogni x. Per la proprietà del confronto si possono integrare le disuguaglianze, e gli integrali delle costanti valgono m(b − a) e M(b − a): quindi m(b − a) ≤ integrale ≤ M(b − a). Dividendo per b − a, che è positivo, l’integrale diviso per b − a risulta compreso tra m e M. Per il teorema dei valori intermedi una funzione continua assume tutti i valori tra il minimo e il massimo: esiste quindi c in [a; b] con f(c) uguale a quel numero. Moltiplicando per b − a si ottiene la tesi.",
      [
        ["weierstrass", "Usa Weierstrass per avere m ≤ f(x) ≤ M."],
        [
          "confronto",
          "Integra le disuguaglianze: m(b − a) ≤ integrale ≤ M(b − a).",
        ],
        [
          "divide",
          "Divide per b − a: il valore ottenuto è compreso tra m e M.",
        ],
        [
          "intermedi",
          "Usa il teorema dei valori intermedi per trovare c con f(c) uguale a quel valore.",
        ],
      ],
      [
        ["positivo", "Osserva che b − a è positivo."],
        ["conclude", "Moltiplica per b − a e ritrova la tesi."],
      ]
    ),
    explain(
      `${MEDIA}.geometrico`,
      "Qual è l’interpretazione geometrica del teorema della media?",
      "Sia f(x) ≥ 0. L’integrale è l’area del trapezoide. Il prodotto f(c)(b − a) è l’area di un rettangolo che ha per base l’intervallo [a; b] e per altezza f(c). Il teorema dice quindi che esiste un punto c per cui il rettangolo di altezza f(c) ha la stessa area del trapezoide: quello che il grafico ha in più sopra il rettangolo compensa quello che manca sotto.",
      [
        ["trapezoide", "L’integrale è l’area del trapezoide."],
        [
          "rettangolo",
          "f(c)(b − a) è l’area del rettangolo di base b − a e altezza f(c).",
        ],
        ["uguali", "Le due aree sono uguali."],
      ],
      [["positiva", "Precisa che la lettura vale per f ≥ 0."]]
    ),
  ],
  lesson: [
    text(
      "Teorema della media. Se f è continua in [a; b], allora esiste almeno un punto c di [a; b] per cui vale questa uguaglianza."
    ),
    formula("\\int_{a}^{b} f(x) \\, dx = f(c) \\cdot (b - a)"),
    text(
      "Dimostrazione, passo 1. f è continua in un intervallo chiuso e limitato. Per il teorema di Weierstrass ha un minimo m e un massimo M. Quindi m ≤ f(x) ≤ M per ogni x di [a; b]."
    ),
    text(
      "Passo 2. Integra le tre funzioni tra a e b. Per la proprietà del confronto le disuguaglianze restano. Gli integrali delle costanti m e M valgono m(b − a) e M(b − a)."
    ),
    formula("m \\, (b - a) \\le \\int_{a}^{b} f(x) \\, dx \\le M \\, (b - a)"),
    text("Passo 3. Dividi tutto per b − a, che è positivo."),
    formula("m \\le \\frac{1}{b - a} \\int_{a}^{b} f(x) \\, dx \\le M"),
    text(
      "Passo 4. Il numero al centro sta tra il minimo e il massimo di f. Per il teorema dei valori intermedi una funzione continua assume tutti i valori tra m e M. Quindi esiste c in [a; b] in cui f(c) è proprio quel numero. Moltiplica per b − a e hai la tesi."
    ),
    text(
      "Interpretazione geometrica, per f(x) ≥ 0. L’area del trapezoide è uguale all’area di un rettangolo con la stessa base b − a e altezza f(c). Il numero f(c) si chiama valor medio di f in [a; b]."
    ),
    text(
      "Esempio: f(x) = 2x in [0; 4]. L’integrale vale 16: è l’area di un triangolo. Da 16 = f(c) · 4 viene f(c) = 4, quindi c = 2. Il rettangolo di base 4 e altezza 4 ha la stessa area del triangolo."
    ),
  ],
  title: "Il teorema della media",
  unit: UNIT,
});

// Il valor medio di una funzione

/**
 * A function on [from; to]. `single` asks the mean value in one step.
 * `search` is an interval where exactly one point c has f(c) equal to the
 * mean value. `story` and `tex` replace the standard wording.
 */
interface Mean {
  readonly terms: readonly Term[];
  readonly from: number;
  readonly to: number;
  readonly single?: boolean;
  readonly search?: readonly [low: number, high: number];
  readonly point?: string;
  readonly story?: string;
  readonly tex?: string;
}

const means: readonly Mean[] = [
  { from: 0, terms: [poly([2, 0])], to: 4 },
  { from: 0, terms: [poly([3, 0, 0])], to: 2 },
  { from: 0, single: true, terms: [poly([1, 0, 0])], to: 6 },
  { from: 1, search: [1, 3], terms: [poly([2, 1])], to: 3 },
  { from: 0, single: true, terms: [poly([4, 0, 0, 0])], to: 2 },
  { from: 0, single: true, terms: [poly([1, -2, 0])], to: 3 },
  { from: 0, search: [0, 9], terms: [power(1, 0.5, "\\sqrt{x}")], to: 9 },
  {
    from: 0,
    story:
      "Un carrello si muove con la velocità v(t) qui sotto, in metri al secondo, per t tra 0 e 4 secondi. Calcola lo spazio percorso, che è l’integrale della velocità, e la velocità media.",
    terms: [poly([3, -12, 15])],
    tex: "v(t) = 3t^{2} - 12t + 15",
    to: 4,
  },
  {
    from: 1,
    search: [1, 4],
    terms: [power(1, -2, "\\frac{1}{x^{2}}")],
    to: 4,
  },
  { from: -1, single: true, terms: [poly([6, -4, 1])], to: 2 },
  {
    from: -1,
    point: "Punto c positivo in cui f(c) è uguale al valor medio",
    search: [0, 2],
    terms: [poly([3, 0, 0])],
    to: 2,
  },
  {
    from: 0,
    story:
      "In una serra la temperatura T(t), in gradi, segue la legge qui sotto, con t in ore tra 0 e 6. Calcola l’integrale della temperatura e la temperatura media.",
    terms: [poly([-1, 8, 10])],
    tex: "T(t) = -t^{2} + 8t + 10",
    to: 6,
  },
  {
    from: 1,
    search: [1, 4],
    terms: [power(1, -0.5, "\\frac{1}{\\sqrt{x}}")],
    to: 4,
  },
  { from: 0, search: [0, 2], terms: [poly([1, -3, 0, 4])], to: 2 },
];

/** The point between two bounds where a function that changes sign is zero. */
const rootBetween = (
  gap: (x: number) => number,
  low: number,
  high: number
): number => {
  let left = low;
  let right = high;

  for (let round = 0; round < 60; round += 1) {
    const middle = (left + right) / 2;

    if (gap(left) * gap(middle) <= 0) {
      right = middle;
    } else {
      left = middle;
    }
  }

  return tidy((left + right) / 2);
};

const valorMedio = skill({
  after: [MEDIA],
  contains: [[FORMULA, 0.6]],
  example: {
    prompt: [
      text("Calcola il valor medio della funzione nell’intervallo indicato."),
      formula("f(x) = 3x^{2} - 2x \\qquad 1 \\le x \\le 3"),
    ],
    steps: [
      [
        text("Calcola l’integrale tra 1 e 3."),
        formula(
          "\\int_{1}^{3} (3x^{2} - 2x) \\, dx = \\left[ x^{3} - x^{2} \\right]_{1}^{3} = 18 - 0 = 18"
        ),
      ],
      [text("La lunghezza dell’intervallo è 3 − 1 = 2. Dividi.")],
      [formula("\\text{valor medio} = \\frac{18}{2} = 9")],
    ],
  },
  id: VALOR_MEDIO,
  lesson: [
    text(
      "Il valor medio di f in [a; b] è l’integrale diviso per la lunghezza dell’intervallo. È il numero f(c) del teorema della media."
    ),
    formula("\\text{valor medio} = \\frac{1}{b - a} \\int_{a}^{b} f(x) \\, dx"),
    text(
      "È l’altezza del rettangolo che ha per base [a; b] e la stessa area che sta sotto il grafico. È la media di tutti i valori di f, non solo di alcuni."
    ),
    formula(
      "f(x) = x^{2} \\text{ in } [0; 3]: \\quad \\frac{1}{3} \\int_{0}^{3} x^{2} \\, dx = \\frac{1}{3} \\cdot 9 = 3"
    ),
    text(
      "Due errori tipici. Dimenticare di dividere per b − a. Oppure fare la media dei due valori agli estremi: per x² in [0; 3] verrebbe (0 + 9)/2 = 4,5, che è sbagliato."
    ),
    text(
      "A volte si chiede anche il punto c. Risolvi l’equazione f(c) = valor medio e tieni solo le soluzioni che stanno in [a; b]. Nell’esempio c² = 3 dà c = √3."
    ),
    text(
      "Nei problemi: se v(t) è la velocità, l’integrale è lo spazio percorso e il valor medio è la velocità media. Lo stesso schema vale per una temperatura o una potenza."
    ),
  ],
  misconceptions: [
    {
      answer: 12 / (5 - 1),
      description:
        "Dai come valor medio l’integrale, senza dividerlo per la lunghezza dell’intervallo",
      id: NON_DIVISO,
      note: "Il valor medio è l’integrale diviso per b − a. Con integrale 12 e intervallo lungo 4, il valor medio è 12 ÷ 4 = 3.",
      question:
        "L’integrale di f tra 1 e 5 vale 12. Quanto vale il valor medio di f in [1; 5]?",
    },
    {
      answer: 3 ** 3 / 3 / 3,
      description:
        "Calcoli il valor medio come media dei due valori della funzione agli estremi",
      id: MEDIA_ESTREMI,
      note: "Il valor medio tiene conto di tutti i valori, non solo di quelli agli estremi: serve l’integrale. Per x² in [0; 3] l’integrale è 9 e il valor medio è 9 ÷ 3 = 3, non 4,5.",
      question: "Quanto vale il valor medio di f(x) = x² in [0; 3]?",
    },
  ],
  needs: [FORMULA],
  problems: ramp(means, (entry) => {
    const whole = tidy(
      total(definite(entry.terms, at(entry.from), at(entry.to)))
    );

    const mean = tidy(whole / (entry.to - entry.from));

    const valueAt = (x: number): number => {
      let sum = 0;

      for (const term of entry.terms) {
        sum += term.value(x);
      }

      return sum;
    };

    const meanStep =
      entry.single === true
        ? ask("Valor medio", mean, {
            trap: {
              misconceptionId: MEDIA_ESTREMI,
              value: tidy((valueAt(entry.from) + valueAt(entry.to)) / 2),
            },
          })
        : ask("Valor medio", mean, {
            trap: { misconceptionId: NON_DIVISO, value: whole },
          });

    const pointSteps =
      entry.search === undefined
        ? []
        : [
            ask(
              entry.point ?? "Punto c in cui f(c) è uguale al valor medio",
              rootBetween(
                (x) => valueAt(x) - mean,
                entry.search[0],
                entry.search[1]
              )
            ),
          ];

    return {
      prompt:
        entry.story === undefined
          ? [
              text(
                "Calcola il valor medio della funzione nell’intervallo indicato."
              ),
              formula(
                `f(x) = ${sumTex(entry.terms)} \\qquad ${numberTex(entry.from)} \\le x \\le ${numberTex(entry.to)}`
              ),
            ]
          : [text(entry.story), formula(entry.tex ?? sumTex(entry.terms))],
      steps: [
        ...(entry.single === true ? [] : [ask("Integrale", whole)]),
        meanStep,
        ...pointSteps,
      ],
    };
  }),
  title: "Il valor medio di una funzione",
  unit: UNIT,
});

// La funzione integrale

const funzioneIntegrale = theory({
  after: [DEFINIZIONE, FORMULA, MEDIA],
  id: FUNZIONE_INTEGRALE,
  items: [
    recall(
      `${FUNZIONE_INTEGRALE}.estremo`,
      "Nella funzione integrale, quale dei due estremi di integrazione è variabile?",
      "superiore",
      [
        "estremo superiore",
        "l’estremo superiore",
        "l'estremo superiore",
        "quello superiore",
        "il superiore",
      ]
    ),
    recall(
      `${FUNZIONE_INTEGRALE}.iniziale`,
      "Quanto vale la funzione integrale F nel punto x = a, cioè nell’estremo inferiore?",
      "zero",
      ["0", "vale zero", "vale 0"]
    ),
    recall(
      `${FUNZIONE_INTEGRALE}.esempio`,
      "F(x) è l’integrale tra 0 e x di 2t. Quanto vale F(3)?",
      "9",
      ["nove"]
    ),
    explain(
      `${FUNZIONE_INTEGRALE}.definizione`,
      "Che cos’è la funzione integrale di f? Fai un esempio.",
      "Sia f continua in [a; b]. La funzione integrale di f è la funzione F che a ogni x di [a; b] associa l’integrale definito di f tra a e x: l’estremo inferiore a è fisso, l’estremo superiore x è variabile. La variabile di integrazione si indica con un’altra lettera, t. Vale F(a) = 0, e se f è positiva F(x) è l’area sotto il grafico tra a e x. Esempio: con f(t) = 2t e a = 0 si ha F(x) = x².",
      [
        ["continua", "Ipotesi: f continua in [a; b]."],
        [
          "definizione",
          "F(x) è l’integrale di f tra a e x, con a fisso e x variabile.",
        ],
        ["esempio", "Fa un esempio corretto, come F(x) = x² per f(t) = 2t."],
      ],
      [
        ["zero", "Osserva che F(a) = 0."],
        ["area", "Per f positiva, F(x) è l’area sotto il grafico tra a e x."],
        ["muta", "Spiega perché dentro l’integrale si usa la lettera t."],
      ]
    ),
  ],
  lesson: [
    text(
      "Sia f continua in [a; b]. Tieni fisso l’estremo inferiore a e lascia libero l’estremo superiore: chiamalo x. Per ogni x di [a; b] l’integrale è un numero. Nasce così una nuova funzione di x: la funzione integrale di f."
    ),
    formula("F(x) = \\int_{a}^{x} f(t) \\, dt \\qquad a \\le x \\le b"),
    text(
      "Dentro l’integrale la variabile si chiama t, per non confonderla con l’estremo x. La t è muta: il risultato dipende solo da x."
    ),
    text(
      "F(a) = 0, perché i due estremi coincidono. Significato geometrico: se f è positiva, F(x) è l’area sotto il grafico di f da a fino a x. Spostando x verso destra l’area cresce."
    ),
    text(
      "Esempio 1: f(t) = 3 con a = 1. L’area è un rettangolo di base x − 1 e altezza 3."
    ),
    formula("F(x) = \\int_{1}^{x} 3 \\, dt = 3 \\, (x - 1)"),
    text("Esempio 2: f(t) = 2t con a = 0. Per x = 3 viene F(3) = 9."),
    formula(
      "F(x) = \\int_{0}^{x} 2t \\, dt = \\left[ t^{2} \\right]_{0}^{x} = x^{2}"
    ),
    text(
      "Nei due esempi la derivata di F è proprio f: la derivata di 3(x − 1) è 3, quella di x² è 2x. Non è un caso: lo afferma il teorema fondamentale del calcolo integrale."
    ),
  ],
  title: "La funzione integrale",
  unit: UNIT,
});

// Il teorema fondamentale del calcolo integrale

const teoremaFondamentale = theory({
  after: [FUNZIONE_INTEGRALE, INT_PRIMITIVA, LAGRANGE],
  id: TEOREMA,
  items: [
    recall(
      `${TEOREMA}.nome`,
      "Con quali due nomi di matematici è noto il teorema fondamentale del calcolo integrale?",
      "Torricelli-Barrow",
      [
        "torricelli barrow",
        "torricelli e barrow",
        "teorema di torricelli barrow",
        "teorema di torricelli-barrow",
        "di torricelli barrow",
        "barrow torricelli",
        "barrow e torricelli",
      ]
    ),
    recall(
      `${TEOREMA}.ipotesi`,
      "Quale proprietà deve avere f in [a; b] perché valga il teorema fondamentale?",
      "continua",
      [
        "deve essere continua",
        "essere continua",
        "continuità",
        "la continuità",
        "è continua",
        "f continua",
      ]
    ),
    recall(
      `${TEOREMA}.derivata`,
      "F è la funzione integrale di f. A che cosa è uguale F′(x)?",
      "f(x)",
      ["fx", "f di x", "a f(x)", "a f di x", "f", "alla funzione f", "a f"]
    ),
    recall(
      `${TEOREMA}.primitiva`,
      "Per il teorema fondamentale, la funzione integrale di f è una … di f. Quale parola manca?",
      "primitiva",
      ["una primitiva", "la primitiva"]
    ),
    explain(
      `${TEOREMA}.enunciato`,
      "Enuncia il teorema fondamentale del calcolo integrale.",
      "Se f è continua in [a; b], allora la sua funzione integrale F(x), cioè l’integrale di f tra a e x, è derivabile in [a; b] e la sua derivata è F′(x) = f(x) per ogni x di [a; b]. In altre parole la funzione integrale è una primitiva di f. È detto anche teorema di Torricelli-Barrow.",
      [
        ["ipotesi", "Ipotesi: f continua in [a; b]."],
        [
          "funzione",
          "Parla della funzione integrale F(x), integrale di f tra a e x.",
        ],
        ["tesi", "Tesi: F è derivabile e F′(x) = f(x)."],
      ],
      [
        ["primitiva", "Dice che F è una primitiva di f."],
        ["nome", "Ricorda il nome Torricelli-Barrow."],
      ]
    ),
    explain(
      `${TEOREMA}.formula`,
      "Ricava dal teorema fondamentale la formula fondamentale del calcolo integrale.",
      "Sia G una primitiva qualsiasi di f. Per il teorema fondamentale anche la funzione integrale F è una primitiva di f. Due primitive della stessa funzione in un intervallo differiscono per una costante, quindi F(x) = G(x) + c. Per x = a si ha F(a) = 0, quindi c = −G(a). Per x = b, F(b) è l’integrale di f tra a e b e vale G(b) + c = G(b) − G(a). Quindi l’integrale definito è la differenza dei valori di una primitiva agli estremi.",
      [
        [
          "costante",
          "Dice che F e G, primitive della stessa f, differiscono per una costante.",
        ],
        ["in-a", "Usa F(a) = 0 per trovare c = −G(a)."],
        ["in-b", "Calcola in b e ottiene integrale = G(b) − G(a)."],
      ],
      [
        [
          "teorema",
          "Richiama il teorema fondamentale per dire che F è una primitiva.",
        ],
      ]
    ),
  ],
  lesson: [
    text(
      "Teorema fondamentale del calcolo integrale, detto anche di Torricelli-Barrow. Se f è continua in [a; b], la sua funzione integrale F è derivabile in [a; b] e la sua derivata è f."
    ),
    formula(
      "F(x) = \\int_{a}^{x} f(t) \\, dt \\;\\rightarrow\\; F'(x) = f(x) \\ \\text{ per ogni } x \\text{ di } [a; b]"
    ),
    text(
      "In parole: la funzione integrale è una primitiva di f. Quindi ogni funzione continua ha una primitiva. Il teorema lega le due operazioni: derivare disfa l’integrare."
    ),
    text(
      "Esempio. Per derivare una funzione integrale non calcoli l’integrale: scrivi l’integranda con x al posto di t."
    ),
    formula(
      "F(x) = \\int_{0}^{x} e^{t^{2}} \\, dt \\;\\rightarrow\\; F'(x) = e^{x^{2}}"
    ),
    text(
      "Conseguenza: la formula fondamentale. Sia G una primitiva qualsiasi di f. Anche F è una primitiva di f. Due primitive della stessa funzione in un intervallo differiscono per una costante, quindi F(x) = G(x) + c."
    ),
    text(
      "Per x = a: F(a) = 0, quindi 0 = G(a) + c, cioè c = −G(a). Per x = b: F(b) è l’integrale tra a e b, e vale G(b) + c."
    ),
    formula("\\int_{a}^{b} f(x) \\, dx = G(b) - G(a)"),
    text(
      "Così l’integrale definito, nato come limite di somme, si calcola con una primitiva. Del teorema la scuola chiede l’enunciato, non la dimostrazione."
    ),
  ],
  title: "Il teorema fondamentale del calcolo integrale",
  unit: UNIT,
});

// Area tra una curva e l’asse x

/**
 * A curve that keeps one sign between two limits. `closed` means the limits
 * are its zeros and the learner has to find them.
 */
interface AxisArea extends Definite {
  readonly closed?: boolean;
}

/** The parabola with the chosen zeros, and the region it closes with the x axis. */
const arch = (factor: number, low: number, high: number): AxisArea => ({
  ...span([poly(fromRoots(factor, [low, high]))], low, high),
  closed: true,
});

const axisAreas: readonly AxisArea[] = [
  span([poly([2, 0])], 0, 3),
  span([poly([1, 0, 1])], -1, 2),
  span([poly([1, -4])], 0, 4),
  arch(-1, -2, 2),
  arch(1, 0, 6),
  span([exponential(1)], 0, 1),
  { from: at(1), terms: [reciprocal(2)], to: ePower(1) },
  { from: at(0), terms: [sine(1)], to: piTimes(1) },
  arch(-1, 1, 4),
  arch(2, 1, 3),
  span([power(1, 0.5, "\\sqrt{x}")], 0, 4),
  span([poly([1, 0, -4, 0])], -2, 0),
  { ...span([poly(fromRoots(-1, [0, 0, 3]))], 0, 3), closed: true },
  arch(3, -2, 2),
];

const areaAsse = skill({
  after: [DEFINIZIONE],
  contains: [[FORMULA, 0.6]],
  example: {
    prompt: [
      text("Calcola l’area della regione chiusa tra la curva e l’asse x."),
      formula("y = -x^{2} + 2x + 3"),
    ],
    steps: [
      [
        text("Trova gli zeri: sono gli estremi di integrazione."),
        formula("-x^{2} + 2x + 3 = 0 \\;\\rightarrow\\; x = -1 \\quad x = 3"),
      ],
      [
        text(
          "Il coefficiente di x² è negativo: tra gli zeri la parabola sta sopra l’asse. L’area è l’integrale."
        ),
        formula(
          "\\int_{-1}^{3} (-x^{2} + 2x + 3) \\, dx = \\left[ -\\frac{x^{3}}{3} + x^{2} + 3x \\right]_{-1}^{3}"
        ),
      ],
      [
        text("Calcola la primitiva nei due estremi."),
        formula(
          "F(3) = -9 + 9 + 9 = 9 \\qquad F(-1) = \\frac{1}{3} + 1 - 3 = -\\frac{5}{3}"
        ),
      ],
      [
        text("Sottrai."),
        formula("9 - \\left( -\\frac{5}{3} \\right) = \\frac{32}{3}"),
      ],
    ],
  },
  id: AREA_ASSE,
  lesson: [
    text(
      "L’integrale definito conta le aree con il segno. Un’area invece è sempre un numero positivo. Per questo, prima di integrare, guardi il segno della funzione."
    ),
    text(
      "Caso 1: f(x) ≥ 0 in tutto [a; b]. La curva sta sopra l’asse x e l’area è l’integrale. Caso 2: f(x) ≤ 0 in tutto [a; b]. La curva sta sotto l’asse, l’integrale è negativo e l’area è l’integrale cambiato di segno."
    ),
    formula(
      "f \\ge 0: \\ A = \\int_{a}^{b} f(x) \\, dx \\qquad f \\le 0: \\ A = -\\int_{a}^{b} f(x) \\, dx"
    ),
    text("Esempio: y = x² − 4x tra 0 e 4. Lì la parabola sta sotto l’asse."),
    formula(
      "\\int_{0}^{4} (x^{2} - 4x) \\, dx = \\left[ \\frac{x^{3}}{3} - 2x^{2} \\right]_{0}^{4} = -\\frac{32}{3} \\;\\rightarrow\\; A = \\frac{32}{3}"
    ),
    text(
      "Se gli estremi non sono dati, la regione è chiusa tra la curva e l’asse x: gli estremi sono gli zeri della funzione. Risolvi f(x) = 0."
    ),
    text(
      "Per una parabola: con il coefficiente di x² positivo il tratto tra i due zeri sta sotto l’asse, con il coefficiente negativo sta sopra."
    ),
    text(
      "Errore tipico: dare come area un numero negativo. Se l’integrale viene negativo, la curva era sotto l’asse: cambia il segno."
    ),
  ],
  misconceptions: [
    {
      answer: 6,
      description:
        "Dai come area il valore dell’integrale anche quando è negativo, perché la curva sta sotto l’asse x",
      id: AREA_NEGATIVA,
      note: "Un’area è sempre positiva. Se la curva sta sotto l’asse, l’integrale è negativo e l’area è il suo opposto: qui 6.",
      question:
        "f è sempre negativa tra 0 e 4 e il suo integrale tra 0 e 4 vale −6. Quanto vale l’area tra la curva e l’asse x?",
    },
  ],
  needs: [ELEMENTARI, PARABOLA_ZERI],
  problems: ramp(axisAreas, (entry) => {
    const signed = valueOf(entry);

    const result = exact(
      regionArea(entry.terms, entry.from, entry.to),
      "Area",
      (part) => ({
        misconceptionId: AREA_NEGATIVA,
        value: amountOf(signed, part.symbol),
      })
    );

    const curve = `y = ${entry.tex ?? sumTex(entry.terms)}`;

    return entry.closed === true
      ? {
          prompt: [
            text(
              "Calcola l’area della regione chiusa tra la curva e l’asse x."
            ),
            formula(curve),
            ...result.blocks,
          ],
          steps: [
            ask("Zero minore", entry.from.value),
            ask("Zero maggiore", entry.to.value),
            ...result.steps,
          ],
        }
      : {
          prompt: [
            text(
              "Calcola l’area tra la curva e l’asse x nell’intervallo indicato."
            ),
            formula(
              `${curve} \\qquad ${entry.from.tex} \\le x \\le ${entry.to.tex}`
            ),
            ...result.blocks,
          ],
          steps: result.steps,
        };
  }),
  title: "Area tra una curva e l’asse x",
  unit: UNIT,
});

// Area quando la curva attraversa l’asse x

/** A curve that crosses the x axis at the `cuts`, inside the interval. */
interface CrossingArea extends Definite {
  readonly cuts: readonly Limit[];
}

/** A polynomial built from its zeros; the zeros inside the interval cut it. */
const crossing = (
  factor: number,
  roots: readonly number[],
  low: number,
  high: number
): CrossingArea => ({
  ...span([poly(fromRoots(factor, roots))], low, high),
  cuts: [...new Set(roots)]
    .filter((root) => root > low && root < high)
    .toSorted((first, second) => first - second)
    .map(at),
});

const crossingAreas: readonly CrossingArea[] = [
  crossing(1, [0], -2, 4),
  crossing(2, [1], 0, 3),
  crossing(1, [0, 0, 0], -1, 2),
  { cuts: [piTimes(1)], from: at(0), terms: [sine(1)], to: piTimes(2) },
  crossing(1, [-1, 1], 0, 2),
  crossing(1, [-2, 2], 0, 3),
  { cuts: [piTimes(1, 2)], from: at(0), terms: [cosine(1)], to: piTimes(1) },
  crossing(1, [1, 2], 0, 3),
  crossing(1, [-1, 0, 1], -1, 1),
  crossing(3, [0, 2], -1, 3),
  crossing(1, [-1, 2], 0, 3),
  crossing(1, [0, 2, 4], 0, 4),
  { ...span([exponential(1), poly([-1])], -1, 1), cuts: [at(0)] },
];

const ZERO_LABELS = [
  ["Zero della funzione dentro l’intervallo"],
  ["Zero minore dentro l’intervallo", "Zero maggiore dentro l’intervallo"],
] as const;

const areaCambioSegno = skill({
  after: [GRADO_SUPERIORE],
  contains: [[AREA_ASSE, 0.6]],
  example: {
    prompt: [
      text(
        "La curva attraversa l’asse x dentro l’intervallo. Calcola l’area tra la curva e l’asse x."
      ),
      formula("y = x^{2} - 2x \\qquad 0 \\le x \\le 3"),
    ],
    steps: [
      [
        text("Trova gli zeri: x = 0 e x = 2. Dentro l’intervallo c’è x = 2."),
        formula("x^{2} - 2x = x\\,(x - 2) = 0"),
      ],
      [
        text("Integra sul primo pezzo, tra 0 e 2."),
        formula(
          "\\int_{0}^{2} (x^{2} - 2x) \\, dx = \\left[ \\frac{x^{3}}{3} - x^{2} \\right]_{0}^{2} = \\frac{8}{3} - 4 = -\\frac{4}{3}"
        ),
      ],
      [
        text("Integra sul secondo pezzo, tra 2 e 3."),
        formula(
          "\\int_{2}^{3} (x^{2} - 2x) \\, dx = (9 - 9) - \\left( \\frac{8}{3} - 4 \\right) = \\frac{4}{3}"
        ),
      ],
      [
        text("Somma i valori assoluti."),
        formula("A = \\frac{4}{3} + \\frac{4}{3} = \\frac{8}{3}"),
      ],
    ],
  },
  id: AREA_CAMBIO,
  lesson: [
    text(
      "Se la curva attraversa l’asse x dentro [a; b], un pezzo di area sta sopra l’asse e un pezzo sotto. L’integrale su tutto l’intervallo li sottrae: non dà l’area."
    ),
    text(
      "Metodo. 1: trova gli zeri di f dentro l’intervallo. 2: spezza l’intervallo in quegli zeri. 3: calcola l’integrale su ogni pezzo. 4: somma i valori assoluti."
    ),
    formula(
      "A = \\left| \\int_{a}^{c} f(x) \\, dx \\right| + \\left| \\int_{c}^{b} f(x) \\, dx \\right|"
    ),
    text("Esempio: y = x tra −1 e 2. Lo zero è x = 0."),
    formula(
      "\\int_{-1}^{0} x \\, dx = -\\frac{1}{2} \\qquad \\int_{0}^{2} x \\, dx = 2 \\qquad A = \\frac{1}{2} + 2 = \\frac{5}{2}"
    ),
    text(
      "L’integrale intero tra −1 e 2 darebbe 2 − 1/2 = 3/2: è la differenza tra le due aree, non la loro somma."
    ),
    text(
      "Caso limite: una funzione dispari su un intervallo simmetrico ha integrale 0, ma l’area non è 0. Per sin x tra −π e π l’integrale vale 0 e l’area vale 4."
    ),
    text(
      "Non serve sapere prima quale pezzo sta sopra e quale sotto: te lo dice il segno di ogni integrale. Poi prendi i valori assoluti."
    ),
  ],
  misconceptions: [
    {
      answer: 1 / 2 + 1 / 2,
      description:
        "Calcoli un solo integrale su tutto l’intervallo anche se la curva attraversa l’asse x, così le aree sopra e sotto si sottraggono",
      id: SENZA_SPEZZARE,
      note: "Spezza nello zero e somma i valori assoluti. Per y = x tra −1 e 1: due triangoli di area 1/2, in tutto 1. L’integrale unico darebbe 0.",
      question:
        "Quanto vale l’area tra la retta y = x e l’asse x, per x tra −1 e 1?",
    },
  ],
  needs: [AREA_ASSE],
  problems: ramp(crossingAreas, (entry) => {
    const signed = valueOf(entry);

    const result = exact(
      regionArea(entry.terms, entry.from, entry.to, entry.cuts),
      "Area",
      (part) => ({
        misconceptionId: SENZA_SPEZZARE,
        value: amountOf(signed, part.symbol),
      })
    );

    const zeros = entry.cuts.filter((cut) => cut.kind === "number");
    const labels = ZERO_LABELS[zeros.length - 1] ?? [];

    return {
      prompt: [
        text(
          "La curva attraversa l’asse x dentro l’intervallo. Calcola l’area tra la curva e l’asse x."
        ),
        formula(
          `y = ${entry.tex ?? sumTex(entry.terms)} \\qquad ${entry.from.tex} \\le x \\le ${entry.to.tex}`
        ),
        ...result.blocks,
      ],
      steps: [
        ...zeros.map((zero, index) =>
          ask(labels[index] ?? "Zero dentro l’intervallo", zero.value)
        ),
        ...result.steps,
      ],
    };
  }),
  title: "Area quando la curva attraversa l’asse x",
  unit: UNIT,
});

// Area tra due curve

/**
 * Two curves and the region between them. `difference` is first minus
 * second. `given` means the interval is stated; otherwise the limits are
 * the intersections and the learner finds them.
 */
interface CurveArea {
  readonly first: string;
  readonly second: string;
  readonly difference: readonly Term[];
  readonly from: Limit;
  readonly to: Limit;
  readonly cuts?: readonly Limit[];
  readonly given?: boolean;
  readonly task?: string;
}

/** Two polynomials that close a region between their two intersections. */
const enclosed = (first: Coefficients, second: Coefficients): CurveArea => {
  const gap = polySubtract(first, second);
  const [low, high] = quadraticRoots(gap);

  return {
    difference: [poly(gap)],
    first: polyTex(first),
    from: at(low),
    second: polyTex(second),
    to: at(high),
  };
};

/** Two polynomials on a stated interval, where they do not cross. */
const strip = (
  first: Coefficients,
  second: Coefficients,
  low: number,
  high: number
): CurveArea => ({
  difference: [poly(polySubtract(first, second))],
  first: polyTex(first),
  from: at(low),
  given: true,
  second: polyTex(second),
  to: at(high),
});

const curveAreas: readonly CurveArea[] = [
  strip([2, 1], [1, 0], 0, 2),
  strip([1, 0, 2], [1, 0], 0, 3),
  enclosed([2, 0], [1, 0, 0]),
  enclosed([1, 0, 0], [4]),
  enclosed([1, 2], [1, 0, 0]),
  enclosed([1, 0, 0], [-1, 0, 8]),
  enclosed([1, -2, 0], [-1, 4, 0]),
  enclosed([1, -3], [-1, 4, 1]),
  {
    difference: [power(1, 0.5, "\\sqrt{x}"), poly([-1, 0, 0])],
    first: "\\sqrt{x}",
    from: at(0),
    second: "x^{2}",
    to: at(1),
  },
  {
    cuts: [at(0)],
    difference: [poly([1, 0, -1, 0])],
    first: "x^{3}",
    from: at(-1),
    second: "x",
    task: "Le due curve si incontrano in tre punti e chiudono due regioni. Calcola l’area totale delle due regioni.",
    to: at(1),
  },
  enclosed([2, -4, 1], [-1, 2, 10]),
  {
    difference: [exponential(1), exponential(-1, -1)],
    first: "e^{x}",
    from: at(0),
    given: true,
    second: "e^{-x}",
    to: at(1),
  },
  {
    difference: [poly([-1, 5]), reciprocal(-4)],
    first: "5 - x",
    from: at(1),
    second: "\\frac{4}{x}",
    to: at(4),
  },
];

const areaDueCurve = skill({
  after: [AREA_CAMBIO],
  contains: [[AREA_ASSE, 0.5]],
  example: {
    prompt: [
      text("Calcola l’area della regione chiusa tra le due curve."),
      formula("y = x^{2} - 2x \\qquad y = x"),
    ],
    steps: [
      [
        text("Trova le intersezioni: uguaglia le due funzioni."),
        formula(
          "x^{2} - 2x = x \\;\\rightarrow\\; x^{2} - 3x = 0 \\;\\rightarrow\\; x = 0 \\quad x = 3"
        ),
      ],
      [
        text(
          "Punto di prova x = 1: la retta vale 1, la parabola vale −1. Sopra sta la retta."
        ),
      ],
      [
        text("Integra sopra meno sotto."),
        formula(
          "\\int_{0}^{3} [x - (x^{2} - 2x)] \\, dx = \\int_{0}^{3} (3x - x^{2}) \\, dx"
        ),
      ],
      [
        text("Calcola."),
        formula(
          "\\left[ \\frac{3x^{2}}{2} - \\frac{x^{3}}{3} \\right]_{0}^{3} = \\frac{27}{2} - 9 = \\frac{9}{2}"
        ),
      ],
    ],
  },
  id: AREA_CURVE,
  lesson: [
    text(
      "Due curve y = f(x) e y = g(x) chiudono una regione. Se f sta sopra g in tutto [a; b], l’area è l’integrale della differenza: curva sopra meno curva sotto."
    ),
    formula(
      "A = \\int_{a}^{b} [f(x) - g(x)] \\, dx \\qquad \\text{con } f(x) \\ge g(x)"
    ),
    text(
      "La formula vale anche se le curve stanno sotto l’asse x, o una sopra e una sotto. Conta solo quale delle due è più in alto."
    ),
    text(
      "Metodo. 1: trova le intersezioni risolvendo f(x) = g(x); le ascisse sono gli estremi. 2: prendi un punto di prova tra gli estremi e guarda quale curva è più in alto. 3: integra sopra meno sotto."
    ),
    formula(
      "y = x, \\ y = x^{2}: \\quad x^{2} = x \\;\\rightarrow\\; x = 0, \\ x = 1 \\qquad A = \\int_{0}^{1} (x - x^{2}) \\, dx = \\frac{1}{2} - \\frac{1}{3} = \\frac{1}{6}"
    ),
    text(
      "Errore tipico: sottrarre nell’ordine sbagliato. Viene lo stesso numero con il segno meno. Un’area negativa segnala l’errore: cambia il segno."
    ),
    text(
      "Se le curve si incrociano anche dentro l’intervallo, quella che sta sopra cambia. Spezza nel punto di incrocio e somma le aree dei pezzi, come per una curva che attraversa l’asse x."
    ),
  ],
  misconceptions: [
    {
      answer: 1 / 6,
      description:
        "Sottrai le due funzioni nell’ordine sbagliato, sotto meno sopra, e dai come area un numero negativo",
      id: ORDINE_CURVE,
      note: "Si integra la curva sopra meno la curva sotto. Se hai sottratto al contrario viene lo stesso numero con il meno: l’area è 1/6.",
      question:
        "Tra 0 e 1 la retta y = x sta sopra la parabola y = x². L’integrale di x² − x tra 0 e 1 vale −1/6. Quanto vale l’area tra le due curve?",
    },
  ],
  needs: [AREA_ASSE, PARABOLA_RETTA],
  problems: ramp(curveAreas, (entry) => {
    const area = regionArea(
      entry.difference,
      entry.from,
      entry.to,
      entry.cuts ?? []
    );

    const size = total(area);
    const signed = total(definite(entry.difference, entry.from, entry.to));

    const result = exact(area, "Area", () =>
      isPlain(area)
        ? {
            misconceptionId: ORDINE_CURVE,
            value: tidy(Math.abs(signed - size) < 1e-9 ? -size : signed),
          }
        : undefined
    );

    const curves = `y = ${entry.first} \\qquad y = ${entry.second}`;

    return entry.given === true
      ? {
          prompt: [
            text(
              "Calcola l’area della regione compresa tra le due curve nell’intervallo indicato."
            ),
            formula(
              `${curves} \\qquad ${entry.from.tex} \\le x \\le ${entry.to.tex}`
            ),
            ...result.blocks,
          ],
          steps: result.steps,
        }
      : {
          prompt: [
            text(
              entry.task ??
                "Calcola l’area della regione chiusa tra le due curve."
            ),
            formula(curves),
            ...result.blocks,
          ],
          steps: [
            ask("Ascissa minore delle intersezioni", entry.from.value),
            ask("Ascissa maggiore delle intersezioni", entry.to.value),
            ...result.steps,
          ],
        };
  }),
  title: "Area tra due curve",
  unit: UNIT,
});

// Volume di un solido di rotazione

/**
 * A curve that turns about the x axis. `squared` is the square of the
 * function, the true integrand. `plain` is the function itself, used only
 * to compute what a slip gives: no square, or the square taken at the end.
 */
interface Solid {
  readonly curve: string;
  readonly squared: readonly Term[];
  readonly plain?: readonly Term[];
  readonly from: Limit;
  readonly to: Limit;
  readonly slip?: "senza" | "dopo";
  readonly task?: string;
}

const solidOf = (
  coefficients: Coefficients,
  low: number,
  high: number,
  slip: "senza" | "dopo"
): Solid => ({
  curve: `y = ${polyTex(coefficients)}`,
  from: at(low),
  plain: [poly(coefficients)],
  slip,
  squared: [poly(polyMultiply(coefficients, coefficients))],
  to: at(high),
});

const solids: readonly Solid[] = [
  solidOf([2], 0, 3, "senza"),
  solidOf([3, 0], 0, 1, "senza"),
  {
    curve: "y = \\sqrt{x}",
    from: at(0),
    plain: [power(1, 0.5)],
    slip: "senza",
    squared: [poly([1, 0])],
    to: at(4),
  },
  solidOf([2, 0], 0, 3, "dopo"),
  solidOf([1, 0, 0], 0, 1, "senza"),
  solidOf([1, 1], 0, 2, "dopo"),
  {
    curve: "y = \\frac{1}{x}",
    from: at(1),
    squared: [power(1, -2)],
    to: at(2),
  },
  {
    curve: "y = \\frac{x}{2}",
    from: at(0),
    plain: [poly([0.5, 0])],
    slip: "senza",
    squared: [poly([0.25, 0, 0])],
    task: "Il segmento ruota di un giro completo attorno all’asse x e genera un cono di raggio 3 e altezza 6. Calcola il volume con l’integrale.",
    to: at(6),
  },
  {
    curve: "y = \\sqrt{x^{2}+1}",
    from: at(0),
    squared: [poly([1, 0, 1])],
    to: at(3),
  },
  {
    curve: "y = e^{x}",
    from: at(0),
    squared: [exponential(1, 2)],
    to: at(1),
  },
  {
    curve: "y = \\sqrt{9-x^{2}}",
    from: at(-3),
    squared: [poly([-1, 0, 9])],
    task: "La semicirconferenza di raggio 3 ruota di un giro completo attorno all’asse x e genera una sfera. Calcola il volume con l’integrale.",
    to: at(3),
  },
  {
    curve: "y = \\frac{2}{x}",
    from: at(1),
    squared: [power(4, -2)],
    to: at(4),
  },
  {
    curve: "y = (3-x)\\sqrt{x}",
    from: at(0),
    squared: [poly(polyMultiply([1, 0], polyMultiply([-1, 3], [-1, 3])))],
    to: at(3),
  },
  {
    curve: "y = \\sqrt{x} \\qquad y = x",
    from: at(0),
    squared: [poly([-1, 1, 0])],
    task: "La regione chiusa tra le due curve ruota di un giro completo attorno all’asse x. Calcola il volume del solido, che è forato.",
    to: at(1),
  },
];

const volumi = skill({
  after: [AREA_CURVE],
  contains: [[FORMULA, 0.5]],
  example: {
    prompt: [
      text(
        "La curva ruota di un giro completo attorno all’asse x, nell’intervallo indicato. Calcola il volume del solido."
      ),
      formula("y = 2x + 1 \\qquad 0 \\le x \\le 1"),
    ],
    steps: [
      [
        text("Eleva la funzione al quadrato."),
        formula("(2x + 1)^{2} = 4x^{2} + 4x + 1"),
      ],
      [
        text("Integra il quadrato tra 0 e 1."),
        formula(
          "\\int_{0}^{1} (4x^{2} + 4x + 1) \\, dx = \\left[ \\frac{4x^{3}}{3} + 2x^{2} + x \\right]_{0}^{1} = \\frac{4}{3} + 2 + 1 = \\frac{13}{3}"
        ),
      ],
      [text("Moltiplica per π."), formula("V = \\frac{13}{3} \\, \\pi")],
    ],
  },
  id: VOLUMI,
  lesson: [
    text(
      "Prendi il trapezoide di una funzione continua y = f(x), tra x = a e x = b, e fallo ruotare di un giro completo attorno all’asse x. Ottieni un solido di rotazione."
    ),
    text(
      "Taglia il solido con un piano perpendicolare all’asse x: la sezione è un cerchio di raggio f(x). La sua area è π per f(x) al quadrato. Sommando tutte le fette sottili si ottiene il volume."
    ),
    formula("V = \\pi \\int_{a}^{b} [f(x)]^{2} \\, dx"),
    text(
      "Esempio: y = x tra 0 e 3. Il solido è un cono di raggio 3 e altezza 3, e la formula della geometria dà lo stesso 9π."
    ),
    formula(
      "V = \\pi \\int_{0}^{3} x^{2} \\, dx = \\pi \\left[ \\frac{x^{3}}{3} \\right]_{0}^{3} = 9\\pi"
    ),
    text(
      "Ordine dei passi: prima elevi la funzione al quadrato, poi integri, alla fine moltiplichi per π. Il risultato resta nella forma k · π."
    ),
    text(
      "Due errori tipici. Integrare f(x) senza il quadrato: quella è un’area, non un volume. Oppure integrare f(x) e poi elevare al quadrato il risultato: il quadrato va fatto prima, dentro l’integrale."
    ),
    text(
      "Se ruota la regione tra due curve, con f sopra g e tutte e due sopra l’asse x, il solido è forato: dal volume esterno togli quello interno."
    ),
    formula(
      "V = \\pi \\int_{a}^{b} \\left( [f(x)]^{2} - [g(x)]^{2} \\right) dx"
    ),
  ],
  misconceptions: [
    {
      answer: 3 ** 3 / 3,
      description:
        "Integri la funzione senza elevarla al quadrato: calcoli un’area invece di un volume",
      id: SENZA_QUADRATO,
      note: "Nel volume si integra il quadrato della funzione. Per y = x tra 0 e 3 si integra x²: viene 9, quindi V = 9π. Integrando x verrebbe 4,5.",
      question:
        "La retta y = x ruota attorno all’asse x, per x tra 0 e 3. Il volume è k · π. Quanto vale k?",
    },
    {
      answer: 4 / 3,
      description:
        "Integri la funzione e poi elevi al quadrato il risultato, invece di elevare al quadrato la funzione prima di integrare",
      id: QUADRATO_DOPO,
      note: "Il quadrato si fa dentro l’integrale. Per y = 2x tra 0 e 1 si integra 4x²: viene 4/3. Integrare 2x e poi fare il quadrato dà 1, che è sbagliato.",
      question:
        "La retta y = 2x ruota attorno all’asse x, per x tra 0 e 1. Il volume è k · π. Quanto vale k?",
    },
  ],
  needs: [ELEMENTARI],
  problems: ramp(solids, (entry) => {
    const inside = definite(entry.squared, entry.from, entry.to);

    const flat =
      entry.plain === undefined
        ? 0
        : total(definite(entry.plain, entry.from, entry.to));

    const slip =
      entry.slip === "dopo"
        ? { misconceptionId: QUADRATO_DOPO, value: tidy(flat ** 2) }
        : { misconceptionId: SENZA_QUADRATO, value: tidy(flat) };

    const trapFor: TrapFor | undefined =
      entry.plain === undefined || !isPlain(inside) ? undefined : () => slip;

    const head = [
      text(
        entry.task ??
          "La curva ruota di un giro completo attorno all’asse x, nell’intervallo indicato. Calcola il volume del solido."
      ),
      formula(
        `${entry.curve} \\qquad ${entry.from.tex} \\le x \\le ${entry.to.tex}`
      ),
    ];

    return isPlain(inside)
      ? {
          prompt: [...head, text("Il volume ha la forma V = k · π. Trova k.")],
          steps: [stepFor("k =", inside[0] ?? plain(0), trapFor)],
        }
      : {
          prompt: [
            ...head,
            text("Il volume ha questa forma. Trova i numeri."),
            formula(`V = \\pi \\left( ${patternTex(inside)} \\right)`),
          ],
          steps: letterSteps(inside, trapFor),
        };
  }),
  title: "Volume di un solido di rotazione",
  unit: UNIT,
});

export const integraliDefiniti = [
  trapezoide,
  definizione,
  proprieta,
  proprietaCalcolo,
  formulaFondamentale,
  calcoloElementari,
  calcoloSostituzione,
  calcoloParti,
  pariDispari,
  media,
  valorMedio,
  funzioneIntegrale,
  teoremaFondamentale,
  areaAsse,
  areaCambioSegno,
  areaDueCurve,
  volumi,
];
