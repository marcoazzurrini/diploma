import {
  ask,
  askFormula,
  explain,
  formula,
  fraction,
  fractionTex,
  multiply,
  ramp,
  recall,
  skill,
  subtract,
  text,
  theory,
} from "./build.ts";
import type { Fraction, ProblemSpec, StepSpec } from "./build.ts";

/**
 * Unit 16: derivatives. From the difference quotient to the rules, the
 * tangent line, the theorems of Rolle and Lagrange, De L'Hôpital's rule and
 * velocity. Every derivative asked here is derived by code from the same
 * parts that print the question.
 */

const UNIT = "Derivate";

const RAPPORTO = "mat.der.rapporto-incrementale";
const DEFINIZIONE = "mat.der.definizione";
const CON_DEFINIZIONE = "mat.der.con-definizione";
const POTENZE = "mat.der.potenze";
const LINEARITA = "mat.der.linearita";
const RADICI = "mat.der.radici";
const ELEMENTARI = "mat.der.elementari";
const PRODOTTO = "mat.der.prodotto";
const QUOZIENTE = "mat.der.quoziente";
const COMPOSTA = "mat.der.composta";
const COMPOSTA_ESP_LOG = "mat.der.composta-esp-log";
const MISTE = "mat.der.miste";
const TANGENTE = "mat.der.tangente";
const SECONDA = "mat.der.seconda";
const DERIVABILITA = "mat.der.derivabilita";
const ROLLE = "mat.der.rolle";
const LAGRANGE = "mat.der.lagrange";
const DE_L_HOPITAL = "mat.der.de-l-hopital";
const VELOCITA = "mat.der.velocita";

const SENZA_DIVIDERE = `${RAPPORTO}.senza-dividere`;
const ESPONENTE_PERSO = `${POTENZE}.fattore`;
const COSTANTE_RESTA = `${POTENZE}.costante`;
const TERMINE_NOTO = `${LINEARITA}.termine-noto`;
const SOLO_DENOMINATORE = `${RADICI}.denominatore`;
const SEGNO_COSENO = `${ELEMENTARI}.segno-coseno`;
const ESPONENZIALE_POTENZA = `${ELEMENTARI}.potenza`;
const PRODOTTO_DERIVATE = `${PRODOTTO}.derivate`;
const QUOZIENTE_DERIVATE = `${QUOZIENTE}.derivate`;
const SENZA_INTERNA = `${COMPOSTA}.interna`;
const SENZA_ESPONENTE = `${COMPOSTA_ESP_LOG}.interna`;
const Q_ORDINATA = `${TANGENTE}.ordinata`;
const FORMA_NON_INDETERMINATA = `${DE_L_HOPITAL}.forma`;
const VELOCITA_MEDIA = `${VELOCITA}.media`;

/** Whether a value can be a numeric answer: whole, a sixth or two decimals. */
const isSimple = (value: number): boolean =>
  Number.isFinite(value) &&
  Math.abs(value * 600 - Math.round(value * 600)) < 1e-6;

/** Removes the rounding noise of floating point from a friendly value. */
const tidy = (value: number): number => {
  const rounded = Math.round(value * 600) / 600;

  return Math.abs(rounded - value) < 1e-9 ? rounded : value;
};

/** A number as it is written in Italian text: real minus sign, decimal comma. */
const shown = (value: number): string =>
  String(value).replace("-", "−").replace(".", ",");

/** The trap of a numeric step, left out when the wrong value is not a friendly number. */
const trapOn = (
  misconceptionId: string | undefined,
  value: number | undefined
) =>
  misconceptionId === undefined || value === undefined || !isSimple(value)
    ? {}
    : { trap: { misconceptionId, value: tidy(value) } };

/**
 * A function of one variable in the three forms the unit needs: TeX for the
 * question, the typed form for the formula check, and its value. `derive`
 * gives the derivative as another function of the same kind.
 */
interface Fn {
  readonly tex: string;
  readonly plain: string;
  /** A sum of terms: it takes brackets inside a product. */
  readonly loose: boolean;
  readonly at: (value: number) => number;
  readonly derive: () => Fn;
}

const inBrackets = (tex: string): string => `\\left(${tex}\\right)`;

/** A factor of a product: sums and leading minus signs take brackets. */
const factorTex = (part: Fn): string =>
  part.loose || part.tex.startsWith("-") ? inBrackets(part.tex) : part.tex;

/** The base of a power or the argument of a function: only a single letter stays bare. */
const isLetter = (part: Fn): boolean => /^[a-z]$/u.test(part.tex);

const baseTex = (part: Fn): string =>
  isLetter(part) ? part.tex : inBrackets(part.tex);

/** A whole coefficient in front of something: 1 is not written, −1 is a minus. */
const lead = (size: number): string => {
  if (size === 1) {
    return "";
  }

  return size === -1 ? "-" : String(size);
};

const letterPower = (letter: string, degree: number, tex: boolean): string => {
  if (degree === 1) {
    return letter;
  }

  return tex ? `${letter}^{${degree}}` : `${letter}^${degree}`;
};

/** A polynomial written out. Coefficients go from the highest degree down. */
const polyWrite = (
  coefficients: readonly number[],
  letter: string,
  tex: boolean
): string => {
  const top = coefficients.length - 1;

  const terms = coefficients.flatMap((size, index) =>
    size === 0 ? [] : [{ degree: top - index, size }]
  );

  if (terms.length === 0) {
    return "0";
  }

  return terms
    .map((term, index) => {
      const size = Math.abs(term.size);
      const number = size === 1 ? "" : `${size}${tex ? "" : "*"}`;

      const body =
        term.degree === 0
          ? String(size)
          : `${number}${letterPower(letter, term.degree, tex)}`;

      const minus = index === 0 ? "-" : " - ";
      const plus = index === 0 ? "" : " + ";

      return `${term.size < 0 ? minus : plus}${body}`;
    })
    .join("");
};

/** The coefficients of the derivative of a polynomial. */
const slopes = (coefficients: readonly number[]): readonly number[] => {
  const top = coefficients.length - 1;

  return top === 0
    ? [0]
    : coefficients.slice(0, -1).map((size, index) => size * (top - index));
};

const polyAt = (coefficients: readonly number[], value: number): number => {
  let result = 0;

  for (const size of coefficients) {
    result = result * value + size;
  }

  return result;
};

const poly = (coefficients: readonly number[], letter = "x"): Fn => ({
  at: (value) => polyAt(coefficients, value),
  derive: () => poly(slopes(coefficients), letter),
  loose: coefficients.filter((size) => size !== 0).length > 1,
  plain: polyWrite(coefficients, letter, false),
  tex: polyWrite(coefficients, letter, true),
});

const X = poly([1, 0]);

/** The two solutions of ax² + bx + c = 0, smaller first. */
const rootsOf = (
  coefficients: readonly number[]
): readonly [number, number] => {
  const [first = 1, second = 0, third = 0] = coefficients;
  const root = Math.sqrt(second * second - 4 * first * third);
  const one = (-second - root) / (2 * first);
  const other = (-second + root) / (2 * first);

  return [tidy(Math.min(one, other)), tidy(Math.max(one, other))];
};

const sum = (...parts: readonly Fn[]): Fn => ({
  at: (value) => {
    let result = 0;

    for (const part of parts) {
      result += part.at(value);
    }

    return result;
  },
  derive: () => sum(...parts.map((part) => part.derive())),
  loose: true,
  plain: parts.map((part) => `(${part.plain})`).join(" + "),
  tex: parts
    .map((part, index) => {
      if (index === 0) {
        return part.tex;
      }

      return part.tex.startsWith("-")
        ? ` - ${part.tex.slice(1)}`
        : ` + ${part.tex}`;
    })
    .join(""),
});

/** A whole number times a function. */
const scale = (size: number, part: Fn): Fn => ({
  at: (value) => size * part.at(value),
  derive: () => scale(size, part.derive()),
  loose: false,
  plain: `(${size})*(${part.plain})`,
  tex: `${lead(size)}${factorTex(part)}`,
});

const product = (first: Fn, second: Fn): Fn => ({
  at: (value) => first.at(value) * second.at(value),
  derive: () =>
    sum(product(first.derive(), second), product(first, second.derive())),
  loose: false,
  plain: `(${first.plain})*(${second.plain})`,
  tex: `${factorTex(first)} \\cdot ${factorTex(second)}`,
});

const quotient = (top: Fn, bottom: Fn): Fn => ({
  at: (value) => top.at(value) / bottom.at(value),
  derive: () =>
    quotient(
      sum(
        product(top.derive(), bottom),
        scale(-1, product(top, bottom.derive()))
      ),
      product(bottom, bottom)
    ),
  loose: false,
  plain: `(${top.plain})/(${bottom.plain})`,
  tex: `\\frac{${top.tex}}{${bottom.tex}}`,
});

/**
 * A function of one argument that can be applied to x or to another
 * function: a power, an exponential, a logarithm, a sine or a cosine.
 */
interface Outer {
  readonly tex: (inner: Fn) => string;
  readonly plain: (inner: string) => string;
  readonly at: (value: number) => number;
  readonly derive: () => Outer;
}

const ONE = fraction(1, 1);
const ZERO = fraction(0, 1);

const ratioPlain = (value: Fraction): string =>
  value.bottom === 1 ? String(value.top) : `${value.top}/${value.bottom}`;

const rooted = (value: number, index: number): number => {
  if (index === 1) {
    return value;
  }

  if (index === 2) {
    return Math.sqrt(value);
  }

  return index === 3 ? Math.cbrt(value) : value ** (1 / index);
};

/** A power with a positive exponent size/index, written with a root when index > 1. */
const powerBody = (inner: Fn, size: number, index: number): string => {
  if (index === 1) {
    return size === 1 ? baseTex(inner) : `${baseTex(inner)}^{${size}}`;
  }

  const radicand = size === 1 ? inner.tex : `${baseTex(inner)}^{${size}}`;

  return index === 2 ? `\\sqrt{${radicand}}` : `\\sqrt[${index}]{${radicand}}`;
};

const powerTex = (exponent: Fraction, factor: Fraction, inner: Fn): string => {
  if (exponent.top === 0) {
    return factor.bottom === 1
      ? String(factor.top)
      : fractionTex(factor.top, factor.bottom);
  }

  const size = Math.abs(exponent.top);

  if (exponent.top > 0) {
    const body = powerBody(inner, size, exponent.bottom);

    return factor.bottom === 1
      ? `${lead(factor.top)}${body}`
      : `${fractionTex(factor.top, factor.bottom)}${body}`;
  }

  const alone = size === 1 && exponent.bottom === 1 && factor.bottom === 1;
  const body = alone ? inner.tex : powerBody(inner, size, exponent.bottom);
  const under = factor.bottom === 1 ? body : `${factor.bottom}${body}`;

  return `${factor.top < 0 ? "-" : ""}\\frac{${Math.abs(factor.top)}}{${under}}`;
};

/** The power u ↦ factor · u^exponent, with a rational exponent. */
const power = (exponent: Fraction, factor: Fraction = ONE): Outer => ({
  at: (value) =>
    (factor.top / factor.bottom) *
    rooted(value, exponent.bottom) ** exponent.top,
  derive: () =>
    exponent.top === 0
      ? power(ZERO, ZERO)
      : power(subtract(exponent, ONE), multiply(factor, exponent)),
  plain: (inner) =>
    `(${ratioPlain(factor)})*(${inner})^(${ratioPlain(exponent)})`,
  tex: (inner) => powerTex(exponent, factor, inner),
});

const SQUARE_ROOT = power(fraction(1, 2));

const exponential: Outer = {
  at: Math.exp,
  derive: () => exponential,
  plain: (inner) => `e^(${inner})`,
  tex: (inner) => `e^{${inner.tex}}`,
};

/** The exponential with another base, times ln(base) raised to `order`: its derivatives. */
const exponentialOf = (base: number, order = 0): Outer => ({
  at: (value) => Math.log(base) ** order * base ** value,
  derive: () => exponentialOf(base, order + 1),
  plain: (inner) => `(ln(${base}))^(${order})*(${base})^(${inner})`,
  tex: (inner) =>
    order === 0
      ? `${base}^{${inner.tex}}`
      : `(\\ln ${base})^{${order}} \\cdot ${base}^{${inner.tex}}`,
});

const argumentTex = (inner: Fn): string =>
  isLetter(inner) ? ` ${inner.tex}` : inBrackets(inner.tex);

const logarithm: Outer = {
  at: Math.log,
  derive: () => power(fraction(-1, 1)),
  plain: (inner) => `ln(${inner})`,
  tex: (inner) => `\\ln${argumentTex(inner)}`,
};

const sine = (size: number): Outer => ({
  at: (value) => size * Math.sin(value),
  derive: () => cosine(size),
  plain: (inner) => `(${size})*sin(${inner})`,
  tex: (inner) => `${lead(size)}\\sin${argumentTex(inner)}`,
});

const cosine = (size: number): Outer => ({
  at: (value) => size * Math.cos(value),
  derive: () => sine(-size),
  plain: (inner) => `(${size})*cos(${inner})`,
  tex: (inner) => `${lead(size)}\\cos${argumentTex(inner)}`,
});

/** An outer function applied to x itself. */
const basic = (outer: Outer): Fn => ({
  at: outer.at,
  derive: () => basic(outer.derive()),
  loose: false,
  plain: outer.plain("x"),
  tex: outer.tex(X),
});

/** An outer function applied to an inner one. Its derivative follows the chain rule. */
const chain = (outer: Outer, inner: Fn): Fn => ({
  at: (value) => outer.at(inner.at(value)),
  derive: () => product(chain(outer.derive(), inner), inner.derive()),
  loose: false,
  plain: outer.plain(inner.plain),
  tex: outer.tex(inner),
});

const EXP = basic(exponential);
const LN = basic(logarithm);
const SIN = basic(sine(1));
const COS = basic(cosine(1));
const ROOT = basic(SQUARE_ROOT);

/** The term size · x^(top/bottom). */
const term = (size: number, top: number, bottom = 1): Fn =>
  basic(power(fraction(top, bottom), fraction(size, 1)));

/** A point where a derivative is evaluated, with the way it is written. */
interface Point {
  readonly label: string;
  readonly value: number;
}

const point = (value: number): Point => ({ label: shown(value), value });

const HALF_PI: Point = { label: "π/2", value: Math.PI / 2 };
const QUARTER_PI: Point = { label: "π/4", value: Math.PI / 4 };
const WHOLE_PI: Point = { label: "π", value: Math.PI };
const ONE_THIRD: Point = { label: "1/3", value: 1 / 3 };

/**
 * One «find the derivative» question. `slip` is the wrong derivative a
 * typical mistake gives; `blame` names that mistake.
 */
interface Exercise {
  readonly f: Fn;
  readonly point?: Point;
  readonly slip?: Fn;
  readonly blame?: string;
}

type Draft = Omit<ProblemSpec, "difficulty">;

const derivativeDraft = (entry: Exercise): Draft => {
  const slope = entry.f.derive();
  const where = entry.point;

  if (where === undefined) {
    return {
      prompt: [text("Calcola la derivata."), formula(`f(x) = ${entry.f.tex}`)],
      steps: [askFormula("f′(x) =", slope.plain)],
    };
  }

  return {
    prompt: [
      text("Calcola la derivata, poi il suo valore nel punto indicato."),
      formula(`f(x) = ${entry.f.tex}`),
    ],
    steps: [
      askFormula("f′(x) =", slope.plain),
      ask(
        `f′(${where.label}) =`,
        tidy(slope.at(where.value)),
        trapOn(entry.blame, entry.slip?.at(where.value))
      ),
    ],
  };
};

const same = (draft: Draft): Draft => draft;

const derivativeProblems = (entries: readonly Exercise[]) =>
  ramp(entries.map(derivativeDraft), same);

// ---------------------------------------------------------------------------
// Il rapporto incrementale
// ---------------------------------------------------------------------------

/** The difference quotient of f from `start` with increment `step`. */
const quotientAt = (f: Fn, start: number, step: number): number =>
  (f.at(start + step) - f.at(start)) / step;

/**
 * For a polynomial of degree 2 the difference quotient is A + B·h. The two
 * numbers are read off its values at h = 1 and h = 2.
 */
const quotientParts = (f: Fn, start: number): readonly [number, number] => {
  const slope = quotientAt(f, start, 2) - quotientAt(f, start, 1);

  return [tidy(quotientAt(f, start, 1) - slope), tidy(slope)];
};

const numericQuotients = (
  [
    [poly([2, 1]), 1, 2],
    [poly([3, -4]), 0, 5],
    [poly([1, 0, 0]), 1, 1],
    [poly([1, 0, 0]), 2, 3],
    [poly([1, 2, 0]), 1, 2],
    [poly([1, -3, 0]), -1, 2],
    [poly([2, -1, 1]), 2, 0.5],
    [poly([1, 0, 0, 0]), 1, 1],
    [poly([1, 0, -1, 0]), 2, -1],
    [term(6, -1), 1, 2],
  ] as const
).map(([f, start, step]): Draft => {
  const end = start + step;

  return {
    prompt: [
      text(
        `Calcola il rapporto incrementale di f a partire da x₀ = ${shown(start)} con incremento h = ${shown(step)}.`
      ),
      formula(`f(x) = ${f.tex}`),
    ],
    steps: [
      ask(`f(${shown(start)}) =`, tidy(f.at(start))),
      ask(`f(${shown(end)}) =`, tidy(f.at(end))),
      ask(
        "Rapporto incrementale",
        tidy(quotientAt(f, start, step)),
        trapOn(SENZA_DIVIDERE, f.at(end) - f.at(start))
      ),
    ],
  };
});

const generalQuotients = (
  [
    [[1, 0, 0], 3],
    [[1, -4, 0], 1],
    [[2, 3, -1], -1],
    [[3, -2, 0], 2],
  ] as const
).map(([coefficients, start]): Draft => {
  const f = poly(coefficients);
  const [fixed, slope] = quotientParts(f, start);

  return {
    prompt: [
      text(
        `Calcola il rapporto incrementale di f a partire da x₀ = ${shown(start)} con un incremento h qualsiasi. Semplifica: il risultato ha la forma A + B·h.`
      ),
      formula(`f(x) = ${f.tex}`),
    ],
    steps: [ask("A =", fixed), ask("B =", slope)],
  };
});

const rapportoIncrementale = skill({
  example: {
    prompt: [
      text(
        "Calcola il rapporto incrementale di f a partire da x₀ = 2 con incremento h = 3."
      ),
      formula("f(x) = x^{2} + 1"),
    ],
    steps: [
      [
        text(
          "Il secondo punto è x₀ + h = 5. Calcola la funzione nei due punti."
        ),
        formula("f(2) = 5 \\qquad f(5) = 26"),
      ],
      [text("Fai la differenza dei due valori."), formula("26 - 5 = 21")],
      [
        text("Dividi per l’incremento h = 3."),
        formula("\\frac{f(5) - f(2)}{3} = \\frac{21}{3} = 7"),
      ],
    ],
  },
  id: RAPPORTO,
  lesson: [
    text(
      "Per una retta la pendenza si calcola da due punti: differenza delle y diviso differenza delle x. Per una curva si fa lo stesso conto tra due punti del grafico."
    ),
    text(
      "Parti dal punto di ascissa x₀ e spostati di h. Il nuovo punto ha ascissa x₀ + h. Il numero h si chiama incremento. Può essere anche negativo, ma non è mai 0."
    ),
    text(
      "La funzione passa dal valore f(x₀) al valore f(x₀ + h). Il rapporto incrementale è la differenza di questi due valori divisa per h."
    ),
    formula("\\frac{\\Delta y}{\\Delta x} = \\frac{f(x_0 + h) - f(x_0)}{h}"),
    text(
      "È il coefficiente angolare della retta che passa per i due punti del grafico. Questa retta si chiama secante. Dice quanto cresce in media la funzione tra x₀ e x₀ + h."
    ),
    text("Esempio con f(x) = x², x₀ = 1 e h = 2. Il secondo punto è 3."),
    formula("\\frac{f(3) - f(1)}{2} = \\frac{9 - 1}{2} = 4"),
    text(
      "Errore tipico: fermarsi alla differenza f(x₀ + h) − f(x₀) e dimenticare di dividere per h."
    ),
  ],
  misconceptions: [
    {
      answer: tidy(quotientAt(poly([1, 0, 0]), 1, 2)),
      description:
        "Ti fermi alla differenza f(x₀ + h) − f(x₀) e non dividi per l’incremento h",
      id: SENZA_DIVIDERE,
      note: "Il rapporto incrementale è un rapporto: la differenza dei valori va divisa per h. Con f(x) = x², x₀ = 1, h = 2 la differenza è 8 e il rapporto è 8 ÷ 2 = 4.",
      question:
        "f(x) = x², x₀ = 1, h = 2. Quanto vale il rapporto incrementale?",
    },
  ],
  needs: ["mat.fn.concetto", "mat.r.pendenza"],
  problems: ramp([...numericQuotients, ...generalQuotients], same),
  title: "Il rapporto incrementale",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// La derivata e il suo significato geometrico (theory)
// ---------------------------------------------------------------------------

const definizione = theory({
  after: [RAPPORTO, "mat.lim.definizione", "mat.lim.destro-sinistro"],
  id: DEFINIZIONE,
  items: [
    recall(
      `${DEFINIZIONE}.nome`,
      "Come si chiama il limite del rapporto incrementale per h che tende a 0, quando esiste finito?",
      "derivata",
      ["la derivata", "derivata prima", "derivata di f", "derivata in x0"]
    ),
    recall(
      `${DEFINIZIONE}.secante`,
      "Il rapporto incrementale è il coefficiente angolare di quale retta?",
      "retta secante",
      ["secante", "la secante", "la retta secante", "della secante"]
    ),
    recall(
      `${DEFINIZIONE}.tangente`,
      "La derivata f′(x₀) è il coefficiente angolare di quale retta?",
      "retta tangente",
      ["tangente", "la tangente", "la retta tangente", "della tangente"]
    ),
    recall(
      `${DEFINIZIONE}.destra`,
      "Come si chiama il limite del rapporto incrementale per h che tende a 0 da valori positivi?",
      "derivata destra",
      ["la derivata destra", "derivata da destra", "derivata a destra"]
    ),
    explain(
      `${DEFINIZIONE}.definizione`,
      "Dai la definizione di derivata di una funzione in un punto.",
      "Sia f definita in un intorno di x₀. Il rapporto incrementale è [f(x₀ + h) − f(x₀)]/h. La derivata di f in x₀ è il limite del rapporto incrementale per h che tende a 0, se questo limite esiste ed è finito. Si indica con f′(x₀) e in questo caso f si dice derivabile in x₀.",
      [
        ["rapporto", "Scrive il rapporto incrementale [f(x₀ + h) − f(x₀)]/h."],
        ["limite", "Dice che la derivata è il suo limite per h che tende a 0."],
        ["finito", "Dice che il limite deve esistere ed essere finito."],
      ],
      [
        ["intorno", "Precisa che f è definita in un intorno di x₀."],
        ["derivabile", "Dice che in questo caso f si chiama derivabile in x₀."],
      ]
    ),
    explain(
      `${DEFINIZIONE}.geometrico`,
      "Qual è il significato geometrico della derivata?",
      "Il rapporto incrementale è il coefficiente angolare della retta secante che passa per i punti del grafico di ascissa x₀ e x₀ + h. Quando h tende a 0 il secondo punto si avvicina al primo e la secante tende alla retta tangente. Quindi f′(x₀) è il coefficiente angolare della retta tangente al grafico nel punto di ascissa x₀. La tangente ha equazione y − f(x₀) = f′(x₀)(x − x₀).",
      [
        [
          "secante",
          "Il rapporto incrementale è il coefficiente angolare della secante.",
        ],
        ["tende", "Per h che tende a 0 la secante tende alla tangente."],
        [
          "tangente",
          "f′(x₀) è il coefficiente angolare della tangente nel punto di ascissa x₀.",
        ],
      ],
      [["equazione", "Scrive l’equazione della retta tangente."]]
    ),
    explain(
      `${DEFINIZIONE}.laterali`,
      "Che cosa sono la derivata sinistra e la derivata destra? Quando una funzione è derivabile in un punto?",
      "La derivata destra in x₀ è il limite del rapporto incrementale per h che tende a 0 da valori positivi. La derivata sinistra è lo stesso limite per h che tende a 0 da valori negativi. La funzione è derivabile in x₀ se e solo se le due derivate esistono, sono finite e sono uguali. Il loro valore comune è f′(x₀).",
      [
        [
          "destra",
          "Definisce la derivata destra come limite per h che tende a 0 da destra.",
        ],
        [
          "sinistra",
          "Definisce la derivata sinistra come limite per h che tende a 0 da sinistra.",
        ],
        [
          "uguali",
          "Derivabile se e solo se le due derivate esistono finite e uguali.",
        ],
      ],
      [["esempio", "Porta un esempio, come |x| in 0 con derivate −1 e +1."]]
    ),
  ],
  lesson: [
    text(
      "Sia f definita in un intorno di x₀. Il rapporto incrementale è il coefficiente angolare della retta secante per i punti del grafico di ascissa x₀ e x₀ + h."
    ),
    text(
      "Definizione. La derivata di f nel punto x₀ è il limite del rapporto incrementale per h che tende a 0, se questo limite esiste ed è finito. Si scrive f′(x₀)."
    ),
    formula("f'(x_0) = \\lim_{h \\to 0} \\frac{f(x_0 + h) - f(x_0)}{h}"),
    text(
      "Se il limite esiste finito, f si dice derivabile in x₀. Se il limite non esiste, oppure è infinito, f non è derivabile in x₀."
    ),
    text(
      "Significato geometrico. Quando h tende a 0 il secondo punto scivola verso il primo, e la secante tende alla retta tangente. Quindi f′(x₀) è il coefficiente angolare della retta tangente al grafico nel punto di ascissa x₀."
    ),
    text(
      "Derivata destra: è il limite del rapporto incrementale per h che tende a 0 da valori positivi. Derivata sinistra: lo stesso limite per h che tende a 0 da valori negativi."
    ),
    formula(
      "f'_{+}(x_0) = \\lim_{h \\to 0^{+}} \\frac{f(x_0 + h) - f(x_0)}{h} \\qquad f'_{-}(x_0) = \\lim_{h \\to 0^{-}} \\frac{f(x_0 + h) - f(x_0)}{h}"
    ),
    text(
      "f è derivabile in x₀ se e solo se la derivata sinistra e la derivata destra esistono, sono finite e sono uguali. Esempio contrario: |x| in 0 ha derivata sinistra −1 e derivata destra +1."
    ),
    text(
      "f è derivabile in un intervallo aperto se lo è in ogni suo punto. La funzione che a ogni x associa f′(x) si chiama funzione derivata. Esempio: per f(x) = x² in x₀ = 1 il rapporto incrementale vale 2 + h."
    ),
    formula("f'(1) = \\lim_{h \\to 0} (2 + h) = 2"),
  ],
  title: "La derivata e il suo significato geometrico",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Calcolare una derivata con la definizione
// ---------------------------------------------------------------------------

const definitionAtPoint = (
  [
    [[1, 0, 0], 1],
    [[1, 0, 0], 3],
    [[1, 1, 0], 2],
    [[3, 0, 0], 1],
    [[1, -4, 0], 1],
    [[2, -3, 5], 2],
    [[-1, 6, 0], -1],
  ] as const
).map(([coefficients, start]): Draft => {
  const f = poly(coefficients);
  const [fixed, slope] = quotientParts(f, start);

  return {
    prompt: [
      text(
        `Calcola con la definizione la derivata di f in x₀ = ${shown(start)}. Scrivi prima la differenza f(x₀ + h) − f(x₀) nella forma A·h + B·h².`
      ),
      formula(`f(x) = ${f.tex}`),
    ],
    steps: [
      ask("A =", fixed),
      ask("B =", slope),
      ask(`f′(${shown(start)}) =`, tidy(f.derive().at(start))),
    ],
  };
});

const definitionAnywhere = (
  [
    [[1, 0, 0], 5],
    [[1, -3, 0], 0],
    [[4, 1, -2], -1],
    [[1, 0, 0, 0], 2],
  ] as const
).map(([coefficients, where]): Draft => {
  const f = poly(coefficients);

  return {
    prompt: [
      text(
        "Calcola con la definizione la derivata di f in un punto x qualsiasi. Poi calcola il suo valore nel punto indicato."
      ),
      formula(`f(x) = ${f.tex}`),
    ],
    steps: [
      askFormula("f′(x) =", f.derive().plain),
      ask(`f′(${shown(where)}) =`, tidy(f.derive().at(where))),
    ],
  };
});

const definitionHard = (
  [
    [term(1, -1), 1, "Fai il denominatore comune nel numeratore."],
    [term(1, -1), 2, "Fai il denominatore comune nel numeratore."],
    [ROOT, 4, "Razionalizza il numeratore."],
  ] as const
).map(([f, start, hint]): Draft => ({
  prompt: [
    text(
      `Calcola con la definizione la derivata di f in x₀ = ${shown(start)}. ${hint}`
    ),
    formula(`f(x) = ${f.tex}`),
  ],
  steps: [ask(`f′(${shown(start)}) =`, tidy(f.derive().at(start)))],
}));

const conDefinizione = skill({
  after: [DEFINIZIONE, "mat.lim.zero-su-zero-radici"],
  contains: [[RAPPORTO, 0.6]],
  example: {
    prompt: [
      text("Calcola con la definizione la derivata di f in x₀ = 2."),
      formula("f(x) = x^{2} + 3x"),
    ],
    steps: [
      [
        text("Calcola f(2 + h) e sviluppa."),
        formula("(2 + h)^{2} + 3(2 + h) = 10 + 7h + h^{2}"),
      ],
      [text("Sottrai f(2) = 10."), formula("f(2 + h) - f(2) = 7h + h^{2}")],
      [
        text("Dividi per h: raccogli h e semplifica."),
        formula("\\frac{7h + h^{2}}{h} = 7 + h"),
      ],
      [
        text("Ora fai tendere h a 0."),
        formula("f'(2) = \\lim_{h \\to 0} (7 + h) = 7"),
      ],
    ],
  },
  id: CON_DEFINIZIONE,
  lesson: [
    text(
      "La derivata in x₀ è il limite del rapporto incrementale quando h tende a 0. Calcolarla «con la definizione» vuol dire fare proprio questo limite."
    ),
    text(
      "Sostituire subito h = 0 non si può: viene la forma 0/0. Prima si semplifica il rapporto, poi si passa al limite."
    ),
    text(
      "I passi sono quattro. Uno: calcola f(x₀ + h). Due: sottrai f(x₀). Tre: dividi per h e semplifica. Quattro: metti h = 0 in quello che resta."
    ),
    text("Esempio: f(x) = x² in x₀ = 3."),
    formula("f(3 + h) - f(3) = 9 + 6h + h^{2} - 9 = 6h + h^{2}"),
    formula(
      "\\frac{6h + h^{2}}{h} = 6 + h \\qquad \\lim_{h \\to 0} (6 + h) = 6"
    ),
    text(
      "Quindi f′(3) = 6. Se al posto di 3 lasci una x qualsiasi, lo stesso conto dà la funzione derivata. Per x² viene 2x."
    ),
    text(
      "Con 1/x si fa il denominatore comune nel numeratore. Con la radice si razionalizza il numeratore, come nei limiti 0/0 con le radici."
    ),
  ],
  needs: [RAPPORTO, "mat.lim.zero-su-zero"],
  problems: ramp(
    [...definitionAtPoint, ...definitionAnywhere, ...definitionHard],
    same
  ),
  title: "Calcolare una derivata con la definizione",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Derivata di una potenza e di una costante
// ---------------------------------------------------------------------------

/** The monomial size · x^degree as a polynomial. */
const monomial = (size: number, degree: number): Fn =>
  poly([size, ...Array.from({ length: degree }, () => 0)]);

const powerExercises = (
  [
    [1, 2, 3],
    [1, 3, 1],
    [5, 0, 2],
    [1, 1, 4],
    [1, 3, 2],
    [1, 4, -1],
    [1, 5, 1],
    [-7, 0, 3],
    [1, 5, 2],
    [1, 10, 1],
    [1, 7, -1],
  ] as const
).map(([size, degree, where]): Draft =>
  derivativeDraft(
    degree === 0
      ? {
          blame: COSTANTE_RESTA,
          f: monomial(size, 0),
          point: point(where),
          slip: monomial(size, 0),
        }
      : {
          blame: ESPONENTE_PERSO,
          f: monomial(size, degree),
          point: point(where),
          slip: monomial(size, degree - 1),
        }
  )
);

const powerInverse = (
  [
    [2, -3],
    [3, 2],
    [4, 2],
  ] as const
).map(([degree, solution]): Draft => {
  const f = monomial(1, degree);
  const target = tidy(f.derive().at(solution));
  const which = degree % 2 === 1 ? "il valore positivo di x" : "il valore di x";

  return {
    prompt: [
      text(`Trova ${which} in cui la derivata di f vale ${shown(target)}.`),
      formula(`f(x) = ${f.tex}`),
    ],
    steps: [askFormula("f′(x) =", f.derive().plain), ask("x =", solution)],
  };
});

const potenze = skill({
  after: [CON_DEFINIZIONE],
  example: {
    prompt: [
      text("Calcola la derivata, poi il suo valore in x = −1."),
      formula("f(x) = x^{6}"),
    ],
    steps: [
      [
        text("L’esponente 6 scende davanti. Il nuovo esponente è 6 − 1 = 5."),
        formula("f'(x) = 6x^{5}"),
      ],
      [
        text("Sostituisci x = −1. Una potenza dispari di −1 fa −1."),
        formula("f'(-1) = 6 \\cdot (-1)^{5} = -6"),
      ],
    ],
  },
  id: POTENZE,
  lesson: [
    text(
      "Fare ogni volta il limite è lungo. Per le funzioni più comuni il risultato è noto: sono le regole di derivazione. La derivata di f si scrive f′(x), oppure y′, oppure D f(x)."
    ),
    text(
      "Regola della potenza. L’esponente scende davanti come fattore, e il nuovo esponente è più piccolo di 1."
    ),
    formula("D(x^{n}) = n \\cdot x^{n-1}"),
    formula(
      "D(x^{2}) = 2x \\qquad D(x^{3}) = 3x^{2} \\qquad D(x^{5}) = 5x^{4}"
    ),
    text(
      "Caso n = 1: la derivata di x è 1. Infatti il grafico di y = x è una retta con pendenza 1."
    ),
    text(
      "La derivata di una costante è 0. Il grafico di y = 5 è una retta orizzontale: la pendenza è 0 in ogni punto."
    ),
    formula("D(x) = 1 \\qquad D(k) = 0"),
    text(
      "Due errori tipici. Abbassare l’esponente ma dimenticare il fattore davanti: la derivata di x³ non è x². Lasciare la costante com’è: la derivata di 5 non è 5."
    ),
    text(
      "Per la derivata in un punto, prima trovi f′(x), poi sostituisci il numero."
    ),
  ],
  misconceptions: [
    {
      answer: tidy(monomial(1, 3).derive().at(2)),
      description:
        "Abbassi di 1 l’esponente ma non metti davanti il vecchio esponente come fattore",
      id: ESPONENTE_PERSO,
      note: "L’esponente scende davanti: la derivata di x³ è 3x², non x². In x = 2 vale 3 · 4 = 12.",
      question: "f(x) = x³. Quanto vale f′(2)?",
    },
    {
      answer: tidy(monomial(8, 0).derive().at(1)),
      description: "Lasci una costante uguale a se stessa quando la derivi",
      id: COSTANTE_RESTA,
      note: "Una costante non cambia mai, quindi la sua pendenza è 0. La derivata di 8 è 0 in ogni punto.",
      question: "f(x) = 8. Quanto vale f′(1)?",
    },
  ],
  needs: ["mat.z.potenze"],
  problems: ramp([...powerExercises, ...powerInverse], same),
  title: "Derivata di una potenza e di una costante",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Derivata di una somma e di un multiplo
// ---------------------------------------------------------------------------

const polynomialExercises = (
  [
    [[3, 0], 2],
    [[2, 5], 1],
    [[1, 3, 0], 2],
    [[1, -4, 7], 3],
    [[4, 0, 0, 0], -1],
    [[2, 0, -5, 1], 1],
    [[1, -3, 0, 2], 2],
    [[-1, 0, 6, 0, -3], 1],
    [[3, -2, 0, 0, 1, -4], -1],
    [[2, -1, 4, -9, 6], 2],
  ] as const
).map(([coefficients, where]): Draft => {
  const f = poly(coefficients);
  const constant = coefficients.at(-1) ?? 0;

  return derivativeDraft({
    blame: TERMINE_NOTO,
    f,
    point: point(where),
    slip: sum(f.derive(), poly([constant])),
  });
});

const slopeEquations = (
  [
    [[1, -6, 1], 0],
    [[2, 4, -1], 12],
  ] as const
).map(([coefficients, target]): Draft => {
  const f = poly(coefficients);
  const [steep = 1, fixed = 0] = slopes(coefficients);

  return {
    prompt: [
      text(`Trova il valore di x in cui la derivata di f vale ${target}.`),
      formula(`f(x) = ${f.tex}`),
    ],
    steps: [
      askFormula("f′(x) =", f.derive().plain),
      ask("x =", tidy((target - fixed) / steep)),
    ],
  };
});

const slopeZeros = (
  [
    [1, -3, -9, 2],
    [2, -9, 12, 0],
  ] as const
).map((coefficients): Draft => {
  const f = poly(coefficients);
  const [smaller, larger] = rootsOf(slopes(coefficients));

  return {
    prompt: [
      text("Trova i due valori di x in cui la derivata di f vale 0."),
      formula(`f(x) = ${f.tex}`),
    ],
    steps: [
      askFormula("f′(x) =", f.derive().plain),
      ask("Il valore più piccolo", smaller, { topicId: "mat.s.formula" }),
      ask("Il valore più grande", larger, { topicId: "mat.s.formula" }),
    ],
  };
});

const linearita = skill({
  contains: [[POTENZE, 0.8]],
  example: {
    prompt: [
      text("Calcola la derivata, poi il suo valore in x = 2."),
      formula("f(x) = 4x^{3} - 5x^{2} + 2x - 7"),
    ],
    steps: [
      [
        text("Deriva un termine alla volta. I coefficienti restano."),
        formula("4 \\cdot 3x^{2} - 5 \\cdot 2x + 2 \\cdot 1 - 0"),
      ],
      [text("Fai i prodotti."), formula("f'(x) = 12x^{2} - 10x + 2")],
      [text("Sostituisci x = 2."), formula("f'(2) = 48 - 20 + 2 = 30")],
    ],
  },
  id: LINEARITA,
  lesson: [
    text("Con due regole in più sai derivare qualunque polinomio."),
    text(
      "Regola del multiplo. Una costante che moltiplica resta dov’è: si deriva solo la funzione."
    ),
    formula(
      "D[k \\cdot f(x)] = k \\cdot f'(x) \\qquad D(5x^{3}) = 5 \\cdot 3x^{2} = 15x^{2}"
    ),
    text(
      "Regola della somma. La derivata di una somma è la somma delle derivate: si deriva un termine alla volta. Vale anche per la differenza."
    ),
    formula("D[f(x) + g(x)] = f'(x) + g'(x)"),
    formula("D(x^{3} - 4x^{2} + 7x - 2) = 3x^{2} - 8x + 7"),
    text(
      "Guarda gli ultimi due termini. 7x diventa 7, perché la derivata di x è 1. Il termine noto −2 sparisce, perché la derivata di una costante è 0."
    ),
    text("Errore tipico: ricopiare il termine noto nella derivata."),
  ],
  misconceptions: [
    {
      answer: tidy(poly([3, 5]).derive().at(2)),
      description: "Ricopi il termine noto del polinomio nella derivata",
      id: TERMINE_NOTO,
      note: "Il termine noto è una costante e la sua derivata è 0. La derivata di 3x + 5 è 3 in ogni punto, non 3 + 5.",
      question: "f(x) = 3x + 5. Quanto vale f′(2)?",
    },
  ],
  needs: [POTENZE, "mat.s.formula"],
  problems: ramp(
    [...polynomialExercises, ...slopeEquations, ...slopeZeros],
    same
  ),
  title: "Derivata di una somma e di un multiplo",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Derivata di radici e di potenze negative
// ---------------------------------------------------------------------------

/** Terms as [size, top, bottom]: size · x^(top/bottom). */
type PowerTerm = readonly [size: number, top: number, bottom: number];

const powerSum = (terms: readonly PowerTerm[]): Fn => {
  const parts = terms.map(([size, top, bottom]) => term(size, top, bottom));
  const [only] = parts;

  return parts.length === 1 && only !== undefined ? only : sum(...parts);
};

/** The slip of deriving only the denominator: c/xⁿ becomes c/(n·xⁿ⁻¹). */
const denominatorSlip = (terms: readonly PowerTerm[]): Fn | undefined => {
  const [[size, top, bottom] = [0, 0, 1]] = terms;

  return terms.length === 1 && bottom === 1 && top < 0
    ? basic(power(fraction(top + 1, 1), fraction(size, -top)))
    : undefined;
};

const radici = skill({
  contains: [[POTENZE, 0.5]],
  example: {
    prompt: [
      text("Calcola la derivata, poi il suo valore in x = 1."),
      formula("f(x) = \\frac{3}{x^{2}} + 4\\sqrt{x}"),
    ],
    steps: [
      [
        text("Riscrivi i due termini come potenze di x."),
        formula("f(x) = 3x^{-2} + 4x^{\\frac{1}{2}}"),
      ],
      [
        text("Deriva ogni potenza: l’esponente scende e cala di 1."),
        formula(
          "f'(x) = 3 \\cdot (-2)x^{-3} + 4 \\cdot \\frac{1}{2}x^{-\\frac{1}{2}}"
        ),
      ],
      [
        text("Torna alla scrittura con frazioni e radici."),
        formula("f'(x) = -\\frac{6}{x^{3}} + \\frac{2}{\\sqrt{x}}"),
      ],
      [text("Sostituisci x = 1."), formula("f'(1) = -6 + 2 = -4")],
    ],
  },
  id: RADICI,
  lesson: [
    text(
      "La regola della potenza vale per ogni esponente: anche negativo, anche frazionario. Basta riscrivere la funzione come potenza di x."
    ),
    formula(
      "\\frac{1}{x^{n}} = x^{-n} \\qquad \\sqrt[n]{x^{m}} = x^{\\frac{m}{n}}"
    ),
    text(
      "Esponente negativo: 1/x² è x alla −2. L’esponente −2 scende davanti e il nuovo esponente è −3."
    ),
    formula(
      "D\\left(\\frac{1}{x^{2}}\\right) = D(x^{-2}) = -2x^{-3} = -\\frac{2}{x^{3}}"
    ),
    text(
      "Radice: √x è x alla 1/2. L’esponente 1/2 scende davanti e il nuovo esponente è 1/2 − 1 = −1/2."
    ),
    formula(
      "D(\\sqrt{x}) = \\frac{1}{2}x^{-\\frac{1}{2}} = \\frac{1}{2\\sqrt{x}}"
    ),
    text(
      "Due risultati da sapere a memoria, perché tornano sempre. La radice è derivabile solo per x > 0: in 0 la tangente è verticale."
    ),
    formula(
      "D\\left(\\frac{1}{x}\\right) = -\\frac{1}{x^{2}} \\qquad D(\\sqrt{x}) = \\frac{1}{2\\sqrt{x}}"
    ),
    text(
      "Errore tipico: derivare solo il denominatore. La derivata di 1/x² non è 1/(2x). Prima riscrivi come potenza, poi deriva."
    ),
  ],
  misconceptions: [
    {
      answer: tidy(term(1, -2).derive().at(1)),
      description:
        "In una frazione come 1/xⁿ derivi solo il denominatore e lasci il numeratore",
      id: SOLO_DENOMINATORE,
      note: "1/x² si riscrive x alla −2. La derivata è −2 · x alla −3, cioè −2/x³. In x = 1 vale −2, non 1/2.",
      question: "f(x) = 1/x². Quanto vale f′(1)?",
    },
  ],
  needs: [LINEARITA, "mat.k.esponente-razionale", "mat.p.esponente-negativo"],
  problems: derivativeProblems(
    (
      [
        [[[1, 1, 2]], 4],
        [[[1, -1, 1]], 2],
        [[[1, -2, 1]], 1],
        [[[3, -1, 1]], 1],
        [[[6, 1, 2]], 9],
        [[[1, 3, 2]], 4],
        [[[1, 1, 3]], 1],
        [[[2, -3, 1]], -1],
        [[[1, -1, 2]], 1],
        [
          [
            [4, 1, 2],
            [8, -1, 1],
          ],
          4,
        ],
        [
          [
            [1, 2, 1],
            [-4, -1, 1],
          ],
          2,
        ],
        [
          [
            [2, 1, 2],
            [-3, -2, 1],
          ],
          1,
        ],
        [
          [
            [3, 2, 3],
            [-2, -1, 1],
          ],
          1,
        ],
        [
          [
            [1, 3, 1],
            [5, -2, 1],
            [-4, 1, 2],
          ],
          1,
        ],
      ] as const
    ).map(([terms, where]): Exercise => {
      const slip = denominatorSlip(terms);
      const base = { f: powerSum(terms), point: point(where) };

      return slip === undefined
        ? base
        : { ...base, blame: SOLO_DENOMINATORE, slip };
    })
  ),
  title: "Derivata di radici e di potenze negative",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Derivate di esponenziali, logaritmi, seno e coseno
// ---------------------------------------------------------------------------

/** The slip of using the power rule on eˣ: size · x · e^(x − 1). */
const powerRuleOnExp = (size: number): Fn =>
  scale(size, product(X, chain(exponential, poly([1, -1]))));

const elementari = skill({
  contains: [[LINEARITA, 0.4]],
  example: {
    prompt: [
      text("Calcola la derivata."),
      formula("f(x) = 2e^{x} - 3\\sin x + \\ln x"),
    ],
    steps: [
      [
        text("Deriva un termine alla volta. I coefficienti 2 e −3 restano."),
        formula("D(2e^{x}) = 2e^{x} \\qquad D(-3\\sin x) = -3\\cos x"),
      ],
      [
        text("La derivata del logaritmo naturale è 1/x."),
        formula("D(\\ln x) = \\frac{1}{x}"),
      ],
      [
        text("Somma i tre risultati."),
        formula("f'(x) = 2e^{x} - 3\\cos x + \\frac{1}{x}"),
      ],
    ],
  },
  id: ELEMENTARI,
  lesson: [
    text(
      "Quattro derivate si imparano a memoria. Si dimostrano con la definizione e i limiti notevoli."
    ),
    formula("D(e^{x}) = e^{x} \\qquad D(\\ln x) = \\frac{1}{x}"),
    formula("D(\\sin x) = \\cos x \\qquad D(\\cos x) = -\\sin x"),
    text(
      "La funzione e alla x è uguale alla sua derivata. Attenzione al segno: la derivata del coseno ha il meno. Negli angoli x è sempre in radianti."
    ),
    text("Con un’altra base a compare il logaritmo naturale della base."),
    formula(
      "D(a^{x}) = a^{x} \\ln a \\qquad D(\\log_{a} x) = \\frac{1}{x \\ln a}"
    ),
    text(
      "Errore tipico: trattare e alla x come una potenza di x. La regola della potenza vale quando la x è nella base. Qui la x è nell’esponente, e la funzione resta uguale."
    ),
    text("Somme e multipli si derivano come sempre, un termine alla volta."),
    formula("D(3e^{x} - 2\\cos x) = 3e^{x} + 2\\sin x"),
  ],
  misconceptions: [
    {
      answer: tidy(COS.derive().at(Math.PI / 2)),
      description: "Scrivi sin x come derivata di cos x, senza il segno meno",
      id: SEGNO_COSENO,
      note: "La derivata di cos x è −sin x. In x = π/2 il seno vale 1, quindi la derivata vale −1.",
      question: "Quanto vale la derivata di cos x nel punto x = π/2?",
    },
    {
      answer: tidy(EXP.derive().at(0)),
      description:
        "Derivi e alla x con la regola della potenza, come se la x fosse nella base",
      id: ESPONENZIALE_POTENZA,
      note: "La derivata di e alla x è ancora e alla x. In x = 0 vale e alla 0, cioè 1.",
      question: "Quanto vale la derivata di e alla x nel punto x = 0?",
    },
  ],
  needs: [
    LINEARITA,
    "mat.x.numero-e",
    "mat.x.funzione-logaritmo",
    "mat.g.valori-notevoli",
  ],
  problems: derivativeProblems([
    {
      blame: ESPONENZIALE_POTENZA,
      f: EXP,
      point: point(0),
      slip: powerRuleOnExp(1),
    },
    { f: LN, point: point(2) },
    { f: SIN, point: point(0) },
    { blame: SEGNO_COSENO, f: COS, point: HALF_PI, slip: SIN },
    {
      blame: ESPONENZIALE_POTENZA,
      f: scale(3, EXP),
      point: point(0),
      slip: powerRuleOnExp(3),
    },
    { f: scale(5, LN), point: point(1) },
    { f: basic(sine(2)), point: WHOLE_PI },
    { f: sum(EXP, poly([1, 0, 0])), point: point(0) },
    {
      blame: SEGNO_COSENO,
      f: sum(SIN, COS),
      point: HALF_PI,
      slip: sum(COS, SIN),
    },
    { f: sum(poly([1, 0, 0, 0]), scale(-4, LN)), point: point(2) },
    { f: basic(exponentialOf(2)) },
    {
      blame: SEGNO_COSENO,
      f: sum(poly([4, 0]), basic(cosine(-3))),
      point: HALF_PI,
      slip: sum(poly([4]), basic(sine(-3))),
    },
    {
      blame: SEGNO_COSENO,
      f: sum(basic(sine(3)), basic(cosine(-2)), X),
      point: HALF_PI,
      slip: sum(basic(cosine(3)), basic(sine(-2)), poly([1])),
    },
    {
      blame: ESPONENZIALE_POTENZA,
      f: sum(EXP, basic(sine(-4)), poly([2, 0])),
      point: point(0),
      slip: sum(powerRuleOnExp(1), basic(cosine(-4)), poly([2])),
    },
  ]),
  title: "Derivate di esponenziali, logaritmi, seno e coseno",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Derivata di un prodotto
// ---------------------------------------------------------------------------

const prodotto = skill({
  contains: [
    [LINEARITA, 0.5],
    [ELEMENTARI, 0.5],
  ],
  example: {
    prompt: [
      text("Calcola la derivata, poi il suo valore in x = 0."),
      formula("f(x) = (x^{2} + 3) \\cdot e^{x}"),
    ],
    steps: [
      [
        text("Scrivi i due fattori e le loro derivate."),
        formula("f = x^{2} + 3,\\ f' = 2x \\qquad g = e^{x},\\ g' = e^{x}"),
      ],
      [
        text(
          "Componi: derivata del primo per il secondo, più primo per derivata del secondo."
        ),
        formula("2x \\cdot e^{x} + (x^{2} + 3) \\cdot e^{x}"),
      ],
      [
        text("Raccogli il fattore comune."),
        formula("f'(x) = e^{x}(x^{2} + 2x + 3)"),
      ],
      [text("Sostituisci x = 0."), formula("f'(0) = 1 \\cdot 3 = 3")],
    ],
  },
  id: PRODOTTO,
  lesson: [
    text(
      "La derivata di un prodotto non è il prodotto delle derivate. Controprova: x · x = x² ha derivata 2x, ma il prodotto delle derivate sarebbe 1 · 1 = 1."
    ),
    text(
      "Regola. Derivata del primo fattore per il secondo lasciato com’è, più il primo lasciato com’è per la derivata del secondo."
    ),
    formula("D[f(x) \\cdot g(x)] = f'(x) \\cdot g(x) + f(x) \\cdot g'(x)"),
    text(
      "Esempio: x² · sin x. Il primo fattore è x², con derivata 2x. Il secondo è sin x, con derivata cos x."
    ),
    formula("D(x^{2} \\sin x) = 2x \\sin x + x^{2} \\cos x"),
    text(
      "Conviene scrivere a parte i quattro pezzi, cioè i due fattori e le due derivate, e poi comporli. Così non ne salti nessuno."
    ),
    text(
      "Con tre fattori si deriva un fattore alla volta e si sommano i tre prodotti."
    ),
    formula("D[f g h] = f' g h + f g' h + f g h'"),
  ],
  misconceptions: [
    {
      answer: tidy(product(X, monomial(1, 3)).derive().at(1)),
      description:
        "Derivi un prodotto moltiplicando tra loro le derivate dei due fattori",
      id: PRODOTTO_DERIVATE,
      note: "Serve la regola del prodotto: f′g + fg′. Per x · x³ viene 1 · x³ + x · 3x² = 4x³, che in x = 1 vale 4. Il prodotto delle derivate darebbe 3.",
      question: "f(x) = x · x³. Usa la regola del prodotto: quanto vale f′(1)?",
    },
  ],
  needs: [ELEMENTARI, RADICI],
  problems: derivativeProblems(
    (
      [
        [poly([1, 1]), EXP, point(0)],
        [poly([2, 1]), poly([1, -3]), point(1)],
        [poly([1, 0, 0]), LN, point(1)],
        [X, SIN, HALF_PI],
        [poly([1, 0, 1]), poly([3, -2]), point(1)],
        [EXP, COS, point(0)],
        [poly([1, 0, 0, 0]), LN, point(1)],
        [poly([1, 0, -1]), EXP, point(0)],
        [ROOT, poly([1, 1]), point(1)],
        [SIN, COS, point(0)],
        [poly([3, -1]), LN, point(1)],
        [ROOT, LN, point(1)],
        [poly([1, -2, 2]), EXP, point(0)],
      ] as const
    ).map(([first, second, where]): Exercise => ({
      blame: PRODOTTO_DERIVATE,
      f: product(first, second),
      point: where,
      slip: product(first.derive(), second.derive()),
    }))
  ),
  title: "Derivata di un prodotto",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Derivata di un quoziente
// ---------------------------------------------------------------------------

const quoziente = skill({
  after: [PRODOTTO],
  contains: [[LINEARITA, 0.5]],
  example: {
    prompt: [
      text("Calcola la derivata, poi il suo valore in x = 2."),
      formula("f(x) = \\frac{2x + 1}{x - 3}"),
    ],
    steps: [
      [
        text("Derivata del numeratore: 2. Derivata del denominatore: 1."),
        formula(
          "f'(x) = \\frac{2 \\cdot (x - 3) - (2x + 1) \\cdot 1}{(x - 3)^{2}}"
        ),
      ],
      [text("Sviluppa solo il numeratore."), formula("2x - 6 - 2x - 1 = -7")],
      [
        text("Il denominatore resta al quadrato."),
        formula("f'(x) = -\\frac{7}{(x - 3)^{2}}"),
      ],
      [
        text("Sostituisci x = 2."),
        formula("f'(2) = -\\frac{7}{(-1)^{2}} = -7"),
      ],
    ],
  },
  id: QUOZIENTE,
  lesson: [
    text(
      "Anche per il quoziente vale l’avviso: la derivata non è il quoziente delle derivate."
    ),
    text(
      "Regola. Sopra: derivata del numeratore per il denominatore, meno il numeratore per la derivata del denominatore. Sotto: il denominatore al quadrato."
    ),
    formula(
      "D\\left[\\frac{f(x)}{g(x)}\\right] = \\frac{f'(x) \\cdot g(x) - f(x) \\cdot g'(x)}{[g(x)]^{2}}"
    ),
    text(
      "L’ordine conta, perché c’è un meno: si parte sempre dalla derivata del numeratore. La regola vale dove g(x) ≠ 0."
    ),
    text("Esempio: (x + 3)/(x − 1). Le due derivate valgono 1 e 1."),
    formula(
      "\\frac{1 \\cdot (x - 1) - (x + 3) \\cdot 1}{(x - 1)^{2}} = -\\frac{4}{(x - 1)^{2}}"
    ),
    text(
      "Il denominatore al quadrato non si sviluppa. Lasciarlo così è più comodo, soprattutto quando si studia il segno della derivata."
    ),
    text("Caso particolare utile: la derivata di 1 fratto una funzione."),
    formula("D\\left[\\frac{1}{g(x)}\\right] = -\\frac{g'(x)}{[g(x)]^{2}}"),
  ],
  misconceptions: [
    {
      answer: tidy(
        quotient(poly([1, 0, 1]), X)
          .derive()
          .at(1)
      ),
      description:
        "Derivi un quoziente dividendo la derivata del numeratore per quella del denominatore",
      id: QUOZIENTE_DERIVATE,
      note: "Serve la regola del quoziente. Per (x² + 1)/x il numeratore della derivata è 2x · x − (x² + 1) · 1 = x² − 1, che in x = 1 vale 0. Il quoziente delle derivate darebbe 2.",
      question: "f(x) = (x² + 1)/x. Quanto vale f′(1)?",
    },
  ],
  needs: [ELEMENTARI],
  problems: derivativeProblems(
    (
      [
        [poly([1, 1]), poly([1, -2]), 1],
        [X, poly([1, 1]), 1],
        [poly([3, 2]), poly([1, -1]), 2],
        [poly([1, 0, 1]), X, 1],
        [poly([1, 0, 0]), poly([1, -1]), 3],
        [poly([1]), poly([1, 0, 1]), 1],
        [EXP, X, 1],
        [LN, poly([1, 0, 0]), 1],
        [SIN, COS, 0],
        [poly([1, 0, 3]), poly([1, -1]), 3],
        [X, poly([1, 0, 1]), 0],
        [poly([1, 1]), EXP, 0],
        [poly([2, 1]), poly([1, 0, 1]), 1],
        [poly([1, 0, -4]), poly([1, 0, 1]), 1],
      ] as const
    ).map(([top, bottom, where]): Exercise => ({
      blame: QUOZIENTE_DERIVATE,
      f: quotient(top, bottom),
      point: point(where),
      slip: quotient(top.derive(), bottom.derive()),
    }))
  ),
  title: "Derivata di un quoziente",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Derivata di una funzione composta
// ---------------------------------------------------------------------------

/** A composite function as [outer, inner, point]. Its slip forgets the inner derivative. */
type Composite = readonly [outer: Outer, inner: Fn, where: Point];

const compositeExercise =
  (blame: string) =>
  ([outer, inner, where]: Composite): Exercise => ({
    blame,
    f: chain(outer, inner),
    point: where,
    slip: chain(outer.derive(), inner),
  });

const whole = (exponent: number): Outer => power(fraction(exponent, 1));

const composta = skill({
  contains: [[RADICI, 0.4]],
  example: {
    prompt: [
      text("Calcola la derivata, poi il suo valore in x = 2."),
      formula("f(x) = (x^{2} - 5)^{3}"),
    ],
    steps: [
      [
        text("Funzione esterna: il cubo. Funzione interna: x² − 5."),
        formula("D(u^{3}) = 3u^{2} \\qquad D(x^{2} - 5) = 2x"),
      ],
      [
        text(
          "Deriva l’esterna lasciando dentro l’interna, poi moltiplica per la derivata dell’interna."
        ),
        formula("f'(x) = 3(x^{2} - 5)^{2} \\cdot 2x = 6x(x^{2} - 5)^{2}"),
      ],
      [text("Sostituisci x = 2."), formula("f'(2) = 12 \\cdot (-1)^{2} = 12")],
    ],
  },
  id: COMPOSTA,
  lesson: [
    text(
      "Una funzione composta è una funzione dentro un’altra. In (2x + 1)³ la funzione interna è 2x + 1, quella esterna è «elevare al cubo»."
    ),
    text(
      "Regola. Deriva la funzione esterna lasciando dentro quella interna com’è. Poi moltiplica per la derivata della funzione interna."
    ),
    formula("D[f(g(x))] = f'(g(x)) \\cdot g'(x)"),
    text(
      "Esempio: (2x + 1)³. L’esterna è il cubo: la sua derivata è 3 per la base al quadrato. L’interna è 2x + 1, con derivata 2."
    ),
    formula("D(2x + 1)^{3} = 3(2x + 1)^{2} \\cdot 2 = 6(2x + 1)^{2}"),
    text(
      "Per la potenza e per la radice di una funzione g le formule sono queste."
    ),
    formula(
      "D[g^{n}] = n \\cdot g^{n-1} \\cdot g' \\qquad D\\sqrt{g} = \\frac{g'}{2\\sqrt{g}}"
    ),
    text(
      "Lo stesso vale con seno e coseno: la derivata di sin(3x) è cos(3x) · 3."
    ),
    text(
      "Errore tipico: dimenticare la derivata della funzione interna. La derivata di (2x + 1)³ non è 3(2x + 1)²."
    ),
  ],
  misconceptions: [
    {
      answer: tidy(
        chain(whole(2), poly([2, 1]))
          .derive()
          .at(0)
      ),
      description:
        "Derivi solo la funzione esterna e non moltiplichi per la derivata di quella interna",
      id: SENZA_INTERNA,
      note: "Manca la derivata della funzione interna. La derivata di (2x + 1)² è 2(2x + 1) · 2 = 4(2x + 1), che in x = 0 vale 4, non 2.",
      question: "f(x) = (2x + 1)². Quanto vale f′(0)?",
    },
  ],
  needs: [RADICI, ELEMENTARI, "mat.fn.composta"],
  problems: derivativeProblems(
    (
      [
        [whole(3), poly([2, 1]), point(0)],
        [whole(5), poly([3, -2]), point(1)],
        [sine(1), poly([2, 0]), point(0)],
        [whole(4), poly([-1, 1]), point(0)],
        [SQUARE_ROOT, poly([2, 1]), point(4)],
        [cosine(1), poly([3, 0]), HALF_PI],
        [whole(4), poly([1, 0, 1]), point(1)],
        [SQUARE_ROOT, poly([1, 0, 3]), point(1)],
        [whole(-2), poly([2, 1]), point(0)],
        [whole(3), poly([1, -3, 0]), point(1)],
        [whole(2), SIN, QUARTER_PI],
        [whole(-1), poly([1, 0, 1]), point(1)],
        [SQUARE_ROOT, poly([4, 0, 9]), point(2)],
        [power(fraction(1, 3)), poly([3, 2]), point(2)],
      ] as const
    ).map(compositeExercise(SENZA_INTERNA))
  ),
  title: "Derivata di una funzione composta",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Composte con esponenziali e logaritmi
// ---------------------------------------------------------------------------

const compostaEspLog = skill({
  contains: [[ELEMENTARI, 0.5]],
  example: {
    prompt: [
      text("Calcola la derivata, poi il suo valore in x = 0."),
      formula("f(x) = e^{x^{2} + 2x}"),
    ],
    steps: [
      [
        text("L’esponente è la funzione interna. La sua derivata è 2x + 2."),
        formula("D(x^{2} + 2x) = 2x + 2"),
      ],
      [
        text(
          "L’esponenziale resta uguale e si moltiplica per quella derivata."
        ),
        formula("f'(x) = (2x + 2) \\cdot e^{x^{2} + 2x}"),
      ],
      [
        text("Sostituisci x = 0. L’esponente vale 0, e e alla 0 fa 1."),
        formula("f'(0) = 2 \\cdot 1 = 2"),
      ],
    ],
  },
  id: COMPOSTA_ESP_LOG,
  lesson: [
    text(
      "La regola della funzione composta si usa moltissimo con l’esponenziale e con il logaritmo. Conviene sapere le due formule già pronte."
    ),
    text(
      "Esponenziale: la funzione resta uguale e si moltiplica per la derivata dell’esponente."
    ),
    formula(
      "D\\left(e^{g(x)}\\right) = e^{g(x)} \\cdot g'(x) \\qquad D(e^{4x}) = 4e^{4x}"
    ),
    text("Logaritmo: derivata dell’argomento fratto l’argomento."),
    formula(
      "D[\\ln g(x)] = \\frac{g'(x)}{g(x)} \\qquad D\\ln(5x + 2) = \\frac{5}{5x + 2}"
    ),
    text(
      "Un caso che sorprende: la derivata di ln(3x) è 3/(3x) = 1/x, la stessa di ln x. Infatti ln(3x) = ln 3 + ln x, e ln 3 è una costante."
    ),
    text(
      "Errore tipico: scrivere che la derivata di e alla 4x è e alla 4x. Manca il fattore 4, che è la derivata dell’esponente."
    ),
    text(
      "Il logaritmo esiste solo dove l’argomento è positivo. La derivata vale solo in quei punti."
    ),
  ],
  misconceptions: [
    {
      answer: tidy(
        chain(exponential, poly([3, 0]))
          .derive()
          .at(0)
      ),
      description:
        "Lasci l’esponenziale uguale a se stesso senza moltiplicare per la derivata dell’esponente",
      id: SENZA_ESPONENTE,
      note: "L’esponente 3x ha derivata 3. La derivata di e alla 3x è 3 · e alla 3x, che in x = 0 vale 3, non 1.",
      question: "f(x) = e alla 3x. Quanto vale f′(0)?",
    },
  ],
  needs: [COMPOSTA],
  problems: derivativeProblems(
    (
      [
        [exponential, poly([2, 0]), point(0)],
        [exponential, poly([-1, 0]), point(0)],
        [logarithm, poly([5, 0]), point(1)],
        [logarithm, poly([2, 1]), point(0)],
        [exponential, poly([3, -3]), point(1)],
        [logarithm, poly([1, 0, 1]), point(1)],
        [exponential, poly([1, 0, -1]), point(1)],
        [logarithm, poly([1, 3, 1]), point(0)],
        [exponential, poly([1, -1, 0]), point(0)],
        [logarithm, poly([1, 0, 4]), point(2)],
        [exponential, SIN, WHOLE_PI],
        [logarithm, sum(EXP, poly([1])), point(0)],
        [logarithm, ROOT, point(2)],
      ] as const
    ).map(compositeExercise(SENZA_ESPONENTE))
  ),
  title: "Composte con esponenziali e logaritmi",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Derivate con più regole
// ---------------------------------------------------------------------------

const miste = skill({
  contains: [
    [PRODOTTO, 0.8],
    [QUOZIENTE, 0.8],
    [COMPOSTA, 0.8],
    [COMPOSTA_ESP_LOG, 0.8],
  ],
  example: {
    prompt: [
      text("Calcola la derivata."),
      formula("f(x) = x^{2} \\cdot e^{3x}"),
    ],
    steps: [
      [
        text(
          "L’ultima operazione è un prodotto: parti dalla regola del prodotto."
        ),
        formula("f'(x) = D(x^{2}) \\cdot e^{3x} + x^{2} \\cdot D(e^{3x})"),
      ],
      [
        text(
          "Il secondo fattore è una composta: la sua derivata ha il fattore 3."
        ),
        formula("D(x^{2}) = 2x \\qquad D(e^{3x}) = 3e^{3x}"),
      ],
      [
        text("Componi i pezzi."),
        formula("f'(x) = 2x \\cdot e^{3x} + 3x^{2} \\cdot e^{3x}"),
      ],
      [text("Raccogli i fattori comuni."), formula("f'(x) = x e^{3x}(2 + 3x)")],
    ],
  },
  id: MISTE,
  lesson: [
    text(
      "Nelle funzioni vere le regole si combinano. Il metodo è guardare la struttura dall’esterno: qual è l’ultima operazione che faresti per calcolare f(x)?"
    ),
    text(
      "Se l’ultima operazione è un prodotto, parti dalla regola del prodotto. Se è un quoziente, da quella del quoziente. Se è una funzione applicata a tutto il resto, dalla regola della composta."
    ),
    text(
      "Poi, quando serve la derivata di un pezzo, usi per quel pezzo la regola che gli spetta."
    ),
    text(
      "Esempio: x · sin(3x). Fuori c’è un prodotto. Il secondo fattore è una composta, con derivata 3 · cos(3x)."
    ),
    formula("D[x \\sin(3x)] = 1 \\cdot \\sin(3x) + x \\cdot 3\\cos(3x)"),
    text(
      "Scrivi a parte le derivate dei pezzi prima di comporle. Nei calcoli lunghi è il modo più sicuro."
    ),
    text(
      "Alla fine raccogli i fattori comuni. Non è obbligatorio, ma servirà quando studierai il segno della derivata."
    ),
  ],
  needs: [PRODOTTO, QUOZIENTE, COMPOSTA_ESP_LOG],
  problems: derivativeProblems([
    { f: product(X, chain(exponential, poly([2, 0]))), point: point(0) },
    {
      f: product(chain(whole(3), poly([2, 1])), poly([1, -1])),
      point: point(0),
    },
    {
      f: product(poly([1, 0, 0]), chain(exponential, poly([-1, 0]))),
      point: point(2),
    },
    {
      f: product(poly([1, 0, 0]), chain(logarithm, poly([3, 0]))),
      point: ONE_THIRD,
    },
    {
      f: quotient(chain(exponential, poly([2, 0])), poly([1, 1])),
      point: point(0),
    },
    { f: product(X, chain(SQUARE_ROOT, poly([2, 1]))), point: point(4) },
    { f: product(chain(sine(1), poly([2, 0])), COS), point: point(0) },
    { f: quotient(X, chain(SQUARE_ROOT, poly([1, 0, 1]))), point: point(0) },
    { f: quotient(poly([1, 0, -1]), poly([1, 0, 1])), point: point(1) },
    {
      f: chain(whole(2), quotient(poly([1, 1]), poly([1, -1]))),
      point: point(2),
    },
    {
      f: product(chain(exponential, poly([-1, 0])), SIN),
      point: point(0),
    },
    { f: product(LN, chain(exponential, poly([1, -1]))), point: point(1) },
    {
      f: chain(logarithm, quotient(poly([1, 0, 1]), poly([1, 1]))),
      point: point(1),
    },
  ]),
  title: "Derivate con più regole",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// La retta tangente
// ---------------------------------------------------------------------------

const tangentDirect = (
  [
    [poly([1, 0, 0]), 1],
    [poly([1, -3, 0]), 2],
    [poly([1, 0, 0, 0]), 1],
    [EXP, 0],
    [LN, 1],
    [poly([1, 0, -2, 1]), -1],
    [term(4, -1), 2],
    [ROOT, 4],
    [quotient(poly([1, 1]), poly([1, -1])), 2],
    [chain(logarithm, poly([2, -1])), 1],
    [chain(SQUARE_ROOT, poly([1, 0, 9])), 4],
  ] as const
).map(([f, start]): Draft => {
  const height = tidy(f.at(start));
  const slope = tidy(f.derive().at(start));

  return {
    prompt: [
      text(
        `Scrivi nella forma y = mx + q la retta tangente al grafico di f nel punto di ascissa x₀ = ${shown(start)}.`
      ),
      formula(`f(x) = ${f.tex}`),
    ],
    steps: [
      ask(`f(${shown(start)}) =`, height),
      ask("m =", slope),
      ask("q =", tidy(height - slope * start), trapOn(Q_ORDINATA, height)),
    ],
  };
});

const tangentInverse = (
  [
    [[1, -2, 0], 4],
    [[1, -4, 5], 0],
    [[-1, 2, 3], -4],
  ] as const
).map(([coefficients, slope]): Draft => {
  const f = poly(coefficients);
  const [steep = 1, fixed = 0] = slopes(coefficients);
  const start = tidy((slope - fixed) / steep);
  const height = tidy(f.at(start));

  const task =
    slope === 0
      ? "Trova il punto del grafico di f in cui la tangente è orizzontale. Poi scrivi la tangente nella forma y = mx + q."
      : `Trova il punto del grafico di f in cui la tangente ha coefficiente angolare ${shown(slope)}. Poi scrivi la tangente nella forma y = mx + q.`;

  return {
    prompt: [text(task), formula(`f(x) = ${f.tex}`)],
    steps: [
      ask("Ascissa del punto", start),
      ask("Ordinata del punto", height),
      ask("q =", tidy(height - slope * start), trapOn(Q_ORDINATA, height)),
    ],
  };
});

const tangente = skill({
  after: [DEFINIZIONE],
  contains: [[LINEARITA, 0.4]],
  example: {
    prompt: [
      text(
        "Scrivi nella forma y = mx + q la retta tangente al grafico di f nel punto di ascissa x₀ = 1."
      ),
      formula("f(x) = x^{2} + x"),
    ],
    steps: [
      [
        text("Trova il punto di tangenza: calcola f(1)."),
        formula("f(1) = 2 \\qquad P(1;\\ 2)"),
      ],
      [
        text("Trova la pendenza: deriva e sostituisci x = 1."),
        formula("f'(x) = 2x + 1 \\qquad m = f'(1) = 3"),
      ],
      [
        text("Scrivi la retta per P con pendenza 3."),
        formula("y - 2 = 3(x - 1)"),
      ],
      [text("Sviluppa."), formula("y = 3x - 1 \\qquad q = -1")],
    ],
  },
  id: TANGENTE,
  lesson: [
    text(
      "La derivata in x₀ è il coefficiente angolare della retta tangente al grafico nel punto di ascissa x₀."
    ),
    text(
      "Per scrivere la tangente servono un punto e una pendenza. Il punto ha coordinate x₀ e f(x₀). La pendenza è m = f′(x₀)."
    ),
    formula("y - f(x_0) = f'(x_0) \\cdot (x - x_0)"),
    text(
      "È la formula della retta per un punto con pendenza data. Sviluppando arrivi alla forma y = mx + q."
    ),
    text(
      "Esempio: f(x) = x² in x₀ = 3. Il punto ha ordinata 9. La derivata è 2x, quindi m = 6."
    ),
    formula("y - 9 = 6(x - 3) \\quad\\Longrightarrow\\quad y = 6x - 9"),
    text(
      "Errore tipico: prendere come q il valore f(x₀). Il numero q è l’ordinata all’origine della tangente e si trova solo dopo aver sviluppato."
    ),
    text(
      "Problema inverso: trovare il punto in cui la tangente ha una pendenza m data. Si risolve l’equazione f′(x) = m. Tangente orizzontale vuol dire m = 0."
    ),
  ],
  misconceptions: [
    {
      answer: tidy(poly([1, 0, 0]).at(3) - poly([1, 0, 0]).derive().at(3) * 3),
      description:
        "Usi l’ordinata del punto di tangenza f(x₀) come termine noto q della retta",
      id: Q_ORDINATA,
      note: "La tangente è y − f(x₀) = m(x − x₀). Per y = x² in x₀ = 3: y − 9 = 6(x − 3), cioè y = 6x − 9. Il termine noto è −9, non 9.",
      question:
        "Tangente a y = x² nel punto di ascissa 3, scritta come y = mx + q. Quanto vale q?",
    },
  ],
  needs: [MISTE, "mat.r.retta-punto-pendenza"],
  problems: ramp([...tangentDirect, ...tangentInverse], same),
  title: "La retta tangente",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Derivata seconda e derivate successive
// ---------------------------------------------------------------------------

const PRIMES = ["′", "″", "‴"] as const;

/** The derivative of the given order. */
const derived = (f: Fn, order: number): Fn =>
  order === 0 ? f : derived(f.derive(), order - 1);

const seconda = skill({
  contains: [[MISTE, 0.5]],
  example: {
    prompt: [
      text(
        "Calcola la derivata prima e la derivata seconda. Poi calcola f″(1)."
      ),
      formula("f(x) = x^{3} - 4x^{2} + \\ln x"),
    ],
    steps: [
      [
        text("Deriva una prima volta, termine per termine."),
        formula("f'(x) = 3x^{2} - 8x + \\frac{1}{x}"),
      ],
      [
        text("Deriva di nuovo. La derivata di 1/x è −1/x²."),
        formula("f''(x) = 6x - 8 - \\frac{1}{x^{2}}"),
      ],
      [text("Sostituisci x = 1."), formula("f''(1) = 6 - 8 - 1 = -3")],
    ],
  },
  id: SECONDA,
  lesson: [
    text(
      "La derivata f′(x) è a sua volta una funzione. Se la derivi ancora ottieni la derivata seconda, che si scrive f″(x)."
    ),
    formula("f(x) = x^{3} \\qquad f'(x) = 3x^{2} \\qquad f''(x) = 6x"),
    text(
      "Continuando si hanno la derivata terza, la quarta e così via. Dalla quarta in poi l’ordine si scrive tra parentesi."
    ),
    formula("f'''(x) = 6 \\qquad f^{(4)}(x) = 0"),
    text(
      "Ogni derivata abbassa di 1 il grado di un polinomio. Per un polinomio di grado n, la derivata di ordine n + 1 è 0."
    ),
    text(
      "Non servono regole nuove. Conviene però semplificare f′(x) prima di derivarla di nuovo: il secondo conto diventa più corto."
    ),
    text(
      "Attenzione: f″(x) non è il quadrato di f′(x). È la derivata della derivata."
    ),
    text(
      "La derivata prima dice la pendenza del grafico. La derivata seconda dice come cambia la pendenza."
    ),
  ],
  needs: [MISTE],
  problems: ramp(
    (
      [
        [poly([1, 0, 0, 0]), 2, point(1)],
        [poly([1, 0, -2, 0, 0]), 2, point(1)],
        [poly([1, 0, -5, 0, 0]), 3, point(2)],
        [poly([2, -9, 0, 4]), 2, point(0)],
        [chain(exponential, poly([2, 0])), 2, point(0)],
        [LN, 2, point(1)],
        [COS, 2, point(0)],
        [term(1, -1), 2, point(1)],
        [ROOT, 2, point(1)],
        [product(X, EXP), 2, point(0)],
        [product(X, LN), 2, point(2)],
        [chain(logarithm, poly([1, 0, 1])), 2, point(0)],
        [chain(exponential, poly([-1, 0, 0])), 2, point(0)],
        [quotient(X, poly([1, 0, 1])), 2, point(1)],
      ] as const
    ).map(([f, order, where]): Draft => {
      const marks = PRIMES.slice(0, order);
      const last = marks.at(-1) ?? "″";

      return {
        prompt: [
          text(
            order === 2
              ? "Calcola la derivata prima e la derivata seconda. Poi calcola la derivata seconda nel punto indicato."
              : "Calcola le derivate prima, seconda e terza. Poi calcola la derivata terza nel punto indicato."
          ),
          formula(`f(x) = ${f.tex}`),
        ],
        steps: [
          ...marks.map((mark, index): StepSpec =>
            askFormula(`f${mark}(x) =`, derived(f, index + 1).plain)
          ),
          ask(
            `f${last}(${where.label}) =`,
            tidy(derived(f, order).at(where.value))
          ),
        ],
      };
    }),
    same
  ),
  title: "Derivata seconda e derivate successive",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Continuità e derivabilità (theory)
// ---------------------------------------------------------------------------

const derivabilita = theory({
  after: [DEFINIZIONE, "mat.lim.continuita"],
  id: DERIVABILITA,
  items: [
    recall(
      `${DERIVABILITA}.continua`,
      "Completa con una parola: se f è derivabile in x₀, allora in x₀ è sicuramente…",
      "continua",
      ["è continua", "continua in x0", "una funzione continua"]
    ),
    recall(
      `${DERIVABILITA}.controesempio`,
      "Quale funzione è il controesempio classico di funzione continua ma non derivabile in 0?",
      "valore assoluto",
      [
        "il valore assoluto",
        "valore assoluto di x",
        "il valore assoluto di x",
        "modulo",
        "modulo di x",
        "|x|",
        "y = |x|",
        "f(x) = |x|",
      ]
    ),
    recall(
      `${DERIVABILITA}.angoloso`,
      "Derivata sinistra e derivata destra finite ma diverse: come si chiama il punto?",
      "punto angoloso",
      ["angoloso", "un punto angoloso", "il punto angoloso"]
    ),
    recall(
      `${DERIVABILITA}.cuspide`,
      "Derivata sinistra e derivata destra infinite e di segno opposto: come si chiama il punto?",
      "cuspide",
      ["una cuspide", "punto di cuspide", "la cuspide"]
    ),
    recall(
      `${DERIVABILITA}.flesso`,
      "Derivata sinistra e derivata destra infinite e dello stesso segno: come si chiama il punto?",
      "flesso a tangente verticale",
      [
        "un flesso a tangente verticale",
        "punto di flesso a tangente verticale",
        "flesso verticale",
        "flesso con tangente verticale",
      ]
    ),
    explain(
      `${DERIVABILITA}.teorema`,
      "Enuncia e dimostra il teorema che lega derivabilità e continuità.",
      "Se f è derivabile in x₀, allora f è continua in x₀. Dimostrazione: per h ≠ 0 scrivo f(x₀ + h) − f(x₀) come rapporto incrementale moltiplicato per h. Per h che tende a 0 il rapporto incrementale tende a f′(x₀), che è finito, e h tende a 0. Il prodotto tende a 0, quindi f(x₀ + h) tende a f(x₀): è la definizione di continuità in x₀.",
      [
        ["enunciato", "Enuncia: derivabile in x₀ implica continua in x₀."],
        [
          "prodotto",
          "Scrive f(x₀ + h) − f(x₀) come rapporto incrementale per h.",
        ],
        [
          "limite",
          "Il rapporto tende a f′(x₀) finito e h tende a 0, quindi il prodotto tende a 0.",
        ],
      ],
      [
        [
          "continuita",
          "Conclude che il limite di f(x₀ + h) è f(x₀), cioè la continuità.",
        ],
      ]
    ),
    explain(
      `${DERIVABILITA}.viceversa`,
      "Il teorema si può invertire? Giustifica con un controesempio.",
      "No: una funzione continua in un punto può non essere derivabile in quel punto. Il controesempio è f(x) = |x| in x₀ = 0. La funzione è continua in 0. Il rapporto incrementale vale −1 per h negativo e +1 per h positivo, quindi la derivata sinistra è −1 e la destra è +1. Sono diverse, perciò la derivata in 0 non esiste.",
      [
        ["falso", "Dice che continua non implica derivabile."],
        ["modulo", "Porta come controesempio |x| in 0, che è continua."],
        [
          "laterali",
          "Mostra che la derivata sinistra è −1 e la destra è +1, quindi diverse.",
        ],
      ],
      [
        [
          "condizione",
          "Osserva che la continuità è necessaria ma non sufficiente per la derivabilità.",
        ],
      ]
    ),
    explain(
      `${DERIVABILITA}.classificazione`,
      "Classifica i punti in cui una funzione continua non è derivabile.",
      "Sono di tre tipi. Punto angoloso: derivata sinistra e destra diverse, con almeno una delle due finita, come |x| in 0. Cuspide: le due derivate sono infinite e di segno opposto, come la radice quadrata di |x| in 0. Flesso a tangente verticale: le due derivate sono infinite e dello stesso segno, come la radice cubica di x in 0.",
      [
        [
          "angoloso",
          "Punto angoloso: derivate sinistra e destra diverse, almeno una finita.",
        ],
        ["cuspide", "Cuspide: derivate infinite di segno opposto."],
        [
          "flesso",
          "Flesso a tangente verticale: derivate infinite dello stesso segno.",
        ],
      ],
      [["esempi", "Porta un esempio per ciascun tipo."]]
    ),
  ],
  lesson: [
    text("Teorema. Se f è derivabile in x₀, allora f è continua in x₀."),
    text(
      "Dimostrazione. Per h ≠ 0 scrivi la differenza f(x₀ + h) − f(x₀) come rapporto incrementale moltiplicato per h."
    ),
    formula("f(x_0 + h) - f(x_0) = \\frac{f(x_0 + h) - f(x_0)}{h} \\cdot h"),
    text(
      "Fai tendere h a 0. Il rapporto incrementale tende a f′(x₀), che è un numero finito perché f è derivabile. Il fattore h tende a 0. Il prodotto tende a f′(x₀) · 0 = 0."
    ),
    formula("\\lim_{h \\to 0} f(x_0 + h) = f(x_0)"),
    text(
      "Questa è la definizione di continuità in x₀. Il viceversa è falso: una funzione continua può non essere derivabile. La continuità è necessaria per la derivabilità, ma non basta."
    ),
    text(
      "Controesempio: f(x) = |x| in x₀ = 0. È continua in 0. Il rapporto incrementale è |h|/h: vale −1 per h negativo e +1 per h positivo. La derivata sinistra è −1, la destra è +1: la derivata non esiste."
    ),
    text(
      "I punti di non derivabilità di una funzione continua sono di tre tipi. Punto angoloso: derivata sinistra e destra diverse, con almeno una delle due finita. Esempio: |x| in 0."
    ),
    text(
      "Cuspide: derivata sinistra e destra entrambe infinite, di segno opposto. Esempio: la radice quadrata di |x| in 0."
    ),
    text(
      "Flesso a tangente verticale: derivata sinistra e destra entrambe infinite, dello stesso segno. Esempio: la radice cubica di x in 0."
    ),
  ],
  title: "Continuità e derivabilità: i punti di non derivabilità",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Il teorema di Rolle (theory)
// ---------------------------------------------------------------------------

const rolle = theory({
  after: [DERIVABILITA, "mat.lim.teoremi-continue"],
  id: ROLLE,
  items: [
    recall(
      `${ROLLE}.tesi`,
      "Nel teorema di Rolle, quanto vale la derivata nel punto c?",
      "0",
      ["zero", "f'(c) = 0", "vale 0", "vale zero"]
    ),
    recall(
      `${ROLLE}.weierstrass`,
      "Quale teorema sulle funzioni continue si usa nella dimostrazione del teorema di Rolle?",
      "teorema di Weierstrass",
      ["weierstrass", "il teorema di weierstrass", "di weierstrass"]
    ),
    recall(
      `${ROLLE}.tangente`,
      "Nel punto c del teorema di Rolle, com’è la retta tangente al grafico?",
      "orizzontale",
      [
        "è orizzontale",
        "parallela all'asse x",
        "parallela all’asse x",
        "parallela asse x",
        "parallela all'asse delle x",
      ]
    ),
    recall(
      `${ROLLE}.estremi`,
      "Completa: la terza ipotesi del teorema di Rolle è f(a) = …",
      "f(b)",
      ["fb", "f di b"]
    ),
    explain(
      `${ROLLE}.enunciato`,
      "Enuncia il teorema di Rolle e spiegane il significato geometrico.",
      "Sia f continua nell’intervallo chiuso [a; b], derivabile nell’intervallo aperto (a; b), con f(a) = f(b). Allora esiste almeno un punto c interno all’intervallo in cui f′(c) = 0. Geometricamente: se il grafico parte e arriva alla stessa quota, in almeno un punto interno la tangente è orizzontale.",
      [
        ["continua", "Ipotesi: f continua nell’intervallo chiuso [a; b]."],
        ["derivabile", "Ipotesi: f derivabile nell’intervallo aperto (a; b)."],
        ["estremi", "Ipotesi: f(a) = f(b)."],
        ["tesi", "Tesi: esiste almeno un c interno con f′(c) = 0."],
      ],
      [
        [
          "geometrico",
          "Significato: in almeno un punto interno la tangente è orizzontale.",
        ],
      ]
    ),
    explain(
      `${ROLLE}.dimostrazione`,
      "Dimostra il teorema di Rolle.",
      "Per il teorema di Weierstrass f ha in [a; b] un massimo M e un minimo m. Se M = m la funzione è costante e la derivata è 0 ovunque. Se M > m, poiché f(a) = f(b), almeno uno dei due è assunto in un punto interno c. Se è il massimo, il rapporto incrementale in c è minore o uguale a 0 per h positivo e maggiore o uguale a 0 per h negativo. Quindi la derivata destra è ≤ 0 e la sinistra è ≥ 0. Poiché f è derivabile in c le due coincidono, e f′(c) = 0.",
      [
        [
          "weierstrass",
          "Usa Weierstrass: f ha massimo e minimo assoluti in [a; b].",
        ],
        ["costante", "Caso M = m: f è costante e la derivata è 0 ovunque."],
        [
          "interno",
          "Caso M > m: per f(a) = f(b) almeno uno dei due cade in un punto interno c.",
        ],
        [
          "segni",
          "In c la derivata destra e la sinistra hanno segni opposti o nulli, quindi f′(c) = 0.",
        ],
      ],
      [
        [
          "rapporto",
          "Giustifica i segni con il segno del rapporto incrementale per h positivo e negativo.",
        ],
      ]
    ),
  ],
  lesson: [
    text(
      "Teorema di Rolle. Sia f una funzione con tre proprietà: è continua nell’intervallo chiuso [a; b]; è derivabile nell’intervallo aperto (a; b); vale f(a) = f(b). Allora esiste almeno un punto c, con a < c < b, in cui f′(c) = 0."
    ),
    text(
      "Significato geometrico. Se il grafico parte e arriva alla stessa quota, c’è almeno un punto interno in cui la tangente è orizzontale, cioè parallela all’asse x."
    ),
    text(
      "Dimostrazione. f è continua in [a; b]. Per il teorema di Weierstrass ha un massimo assoluto M e un minimo assoluto m."
    ),
    text(
      "Primo caso: M = m. Allora f è costante, e la sua derivata è 0 in ogni punto. Qualunque c interno va bene."
    ),
    text(
      "Secondo caso: M > m. Poiché f(a) = f(b), massimo e minimo non possono cadere tutti e due negli estremi. Almeno uno dei due è assunto in un punto interno c. Supponi che sia il massimo: f(c + h) ≤ f(c) per ogni h."
    ),
    formula(
      "h > 0:\\ \\frac{f(c + h) - f(c)}{h} \\le 0 \\qquad h < 0:\\ \\frac{f(c + h) - f(c)}{h} \\ge 0"
    ),
    text(
      "Passando al limite, la derivata destra in c è ≤ 0 e la derivata sinistra è ≥ 0. Ma f è derivabile in c, quindi le due sono uguali a f′(c). Un numero che è sia ≤ 0 sia ≥ 0 è 0. Con il minimo il ragionamento è lo stesso, a versi scambiati."
    ),
    text(
      "Esempio: f(x) = x² − 4x in [1; 3]. È continua e derivabile, e f(1) = f(3) = −3. La derivata 2x − 4 si annulla in c = 2, che è interno."
    ),
    text(
      "Le ipotesi servono tutte. |x| in [−1; 1] ha valori uguali agli estremi, ma non è derivabile in 0: la sua derivata vale −1 oppure +1 e non si annulla mai."
    ),
  ],
  title: "Il teorema di Rolle",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Il teorema di Lagrange (theory)
// ---------------------------------------------------------------------------

const lagrange = theory({
  after: [ROLLE, "mat.fn.monotonia"],
  id: LAGRANGE,
  items: [
    recall(
      `${LAGRANGE}.rolle`,
      "Quale teorema si applica alla funzione ausiliaria per dimostrare il teorema di Lagrange?",
      "teorema di Rolle",
      ["rolle", "il teorema di rolle", "di rolle"]
    ),
    recall(
      `${LAGRANGE}.secante`,
      "Nel punto c del teorema di Lagrange la tangente è parallela a quale retta?",
      "retta secante",
      [
        "secante",
        "la secante",
        "la retta secante",
        "alla secante",
        "alla retta secante",
        "corda",
        "la corda",
        "alla corda",
      ]
    ),
    recall(
      `${LAGRANGE}.costante`,
      "Se f′(x) = 0 in ogni punto di un intervallo, com’è f in quell’intervallo?",
      "costante",
      ["è costante", "una costante", "funzione costante"]
    ),
    recall(
      `${LAGRANGE}.crescente`,
      "Se f′(x) > 0 in ogni punto di un intervallo, com’è f in quell’intervallo?",
      "crescente",
      [
        "è crescente",
        "strettamente crescente",
        "è strettamente crescente",
        "monotona crescente",
      ]
    ),
    explain(
      `${LAGRANGE}.enunciato`,
      "Enuncia il teorema di Lagrange e spiegane il significato geometrico.",
      "Sia f continua nell’intervallo chiuso [a; b] e derivabile nell’intervallo aperto (a; b). Allora esiste almeno un punto c interno tale che f′(c) = [f(b) − f(a)]/(b − a). Il secondo membro è il coefficiente angolare della retta secante che passa per gli estremi del grafico. Quindi in almeno un punto interno la tangente è parallela a questa secante.",
      [
        ["continua", "Ipotesi: f continua nell’intervallo chiuso [a; b]."],
        ["derivabile", "Ipotesi: f derivabile nell’intervallo aperto (a; b)."],
        ["tesi", "Tesi: esiste c interno con f′(c) = [f(b) − f(a)]/(b − a)."],
      ],
      [
        [
          "geometrico",
          "Significato: la tangente in c è parallela alla secante per gli estremi.",
        ],
      ]
    ),
    explain(
      `${LAGRANGE}.dimostrazione`,
      "Dimostra il teorema di Lagrange.",
      "Chiamo k il rapporto [f(b) − f(a)]/(b − a) e considero la funzione g(x) = f(x) − kx. La funzione g è continua in [a; b] e derivabile in (a; b), perché lo sono f e kx. Inoltre g(b) − g(a) = f(b) − f(a) − k(b − a) = 0, quindi g(a) = g(b). Per il teorema di Rolle esiste c interno con g′(c) = 0. Ma g′(c) = f′(c) − k, quindi f′(c) = k.",
      [
        [
          "ausiliaria",
          "Introduce g(x) = f(x) − kx con k = [f(b) − f(a)]/(b − a).",
        ],
        ["estremi", "Verifica che g(a) = g(b)."],
        ["rolle", "Applica Rolle a g: esiste c con g′(c) = 0."],
        ["conclusione", "Da g′(c) = f′(c) − k = 0 ricava f′(c) = k."],
      ],
      [
        [
          "regolare",
          "Osserva che g è continua in [a; b] e derivabile in (a; b).",
        ],
      ]
    ),
    explain(
      `${LAGRANGE}.conseguenze`,
      "Quali sono le conseguenze del teorema di Lagrange? Dimostrane una.",
      "Prima: se f′(x) = 0 in ogni punto di un intervallo, f è costante in quell’intervallo. Seconda: se f′(x) > 0 in ogni punto di un intervallo f è crescente, se f′(x) < 0 è decrescente. Dimostrazione della prima: presi due punti qualsiasi x₁ < x₂ dell’intervallo, per Lagrange f(x₂) − f(x₁) = f′(c)(x₂ − x₁) con c tra i due. Poiché f′(c) = 0, f(x₂) = f(x₁): la funzione ha lo stesso valore in tutti i punti.",
      [
        [
          "costante",
          "Derivata nulla in un intervallo implica funzione costante.",
        ],
        [
          "monotonia",
          "Derivata positiva implica crescente, derivata negativa implica decrescente.",
        ],
        [
          "prova",
          "Dimostra con Lagrange su due punti x₁ < x₂: f(x₂) − f(x₁) = f′(c)(x₂ − x₁).",
        ],
      ],
      [
        [
          "uguali",
          "Aggiunge: due funzioni con la stessa derivata in un intervallo differiscono per una costante.",
        ],
      ]
    ),
  ],
  lesson: [
    text(
      "Teorema di Lagrange. Sia f continua nell’intervallo chiuso [a; b] e derivabile nell’intervallo aperto (a; b). Allora esiste almeno un punto c, con a < c < b, in cui vale questa uguaglianza."
    ),
    formula("f'(c) = \\frac{f(b) - f(a)}{b - a}"),
    text(
      "Significato geometrico. Il secondo membro è il coefficiente angolare della retta secante che passa per gli estremi del grafico. In almeno un punto interno la tangente è parallela a questa secante."
    ),
    text(
      "Dimostrazione. Chiama k il rapporto al secondo membro e considera la funzione g(x) = f(x) − kx. Anche g è continua in [a; b] e derivabile in (a; b). Agli estremi ha lo stesso valore."
    ),
    formula("g(b) - g(a) = f(b) - f(a) - k(b - a) = 0"),
    text(
      "Per g valgono le ipotesi del teorema di Rolle: esiste c interno con g′(c) = 0. Ma g′(c) = f′(c) − k. Quindi f′(c) = k, che è la tesi."
    ),
    text(
      "Prima conseguenza. Se f′(x) = 0 in ogni punto di un intervallo, f è costante. Infatti, presi due punti x₁ < x₂, per Lagrange f(x₂) − f(x₁) = f′(c)(x₂ − x₁) = 0."
    ),
    text(
      "Seconda conseguenza. Se f′(x) > 0 in ogni punto di un intervallo, f è crescente: nella stessa uguaglianza il secondo membro è positivo, quindi f(x₂) > f(x₁). Se f′(x) < 0, f è decrescente."
    ),
    text(
      "Terza conseguenza. Due funzioni con la stessa derivata in un intervallo differiscono per una costante: la loro differenza ha derivata 0."
    ),
    text(
      "Esempio: f(x) = x² in [0; 2]. La secante ha pendenza (4 − 0)/2 = 2. La derivata 2x vale 2 in c = 1, che è interno."
    ),
  ],
  title: "Il teorema di Lagrange e le sue conseguenze",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// La regola di De L'Hôpital
// ---------------------------------------------------------------------------

const FAR = 300;
const NEARER = 100;

/** Whether a function goes to infinity for large x, judged at two far points. */
const grows = (f: Fn): boolean =>
  Math.abs(f.at(FAR)) > Math.abs(f.at(NEARER)) && Math.abs(f.at(FAR)) > 5;

type Toward = number | "infinity";

/** Whether top/bottom is a 0/0 form at a point, or an ∞/∞ form for large x. */
const isIndeterminate = (top: Fn, bottom: Fn, toward: Toward): boolean =>
  toward === "infinity"
    ? grows(top) && grows(bottom)
    : Math.abs(top.at(toward)) < 1e-9 && Math.abs(bottom.at(toward)) < 1e-9;

/**
 * The limit of a quotient for large x once the form is no longer ∞/∞:
 * infinite when the ratio is huge and growing, 0 when it is small and
 * shrinking. Anything else is not a number, so the check rejects the entry.
 */
const farLimit = (top: Fn, bottom: Fn): number => {
  const far = top.at(FAR) / bottom.at(FAR);
  const nearer = top.at(NEARER) / bottom.at(NEARER);

  if (Math.abs(far) > 1e6 && Math.abs(far) > Math.abs(nearer)) {
    return far > 0 ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
  }

  return Math.abs(far) < 0.01 && Math.abs(far) < Math.abs(nearer)
    ? 0
    : Number.NaN;
};

/** Applies the rule while the form is indeterminate. Gives the count and the limit. */
const hopital = (top: Fn, bottom: Fn, toward: Toward) => {
  let upper = top;
  let lower = bottom;
  let times = 0;

  while (times < 6 && isIndeterminate(upper, lower, toward)) {
    upper = upper.derive();
    lower = lower.derive();
    times += 1;
  }

  return {
    times,
    value:
      toward === "infinity"
        ? farLimit(upper, lower)
        : tidy(upper.at(toward) / lower.at(toward)),
  };
};

/** The code typed for a limit: 1 for +∞, −1 for −∞, 0 when it is finite. */
const infinityCode = (value: number): number => {
  if (Number.isFinite(value)) {
    return 0;
  }

  return value > 0 ? 1 : -1;
};

const limitTex = (top: Fn, bottom: Fn, toward: Toward): string =>
  `\\lim_{x \\to ${toward === "infinity" ? "+\\infty" : toward}} \\frac{${top.tex}}{${bottom.tex}}`;

const COUNT_PROMPT = "Quante volte applichi la regola? Scrivi 0 se non serve";

const hopitalDraft = ([top, bottom, toward]: readonly [
  Fn,
  Fn,
  Toward,
]): Draft => {
  const result = hopital(top, bottom, toward);

  if (toward === "infinity") {
    const code = infinityCode(result.value);

    return {
      prompt: [
        text(
          "Calcola il limite con la regola di De L’Hôpital. Per il risultato scrivi 1 se il limite è +∞, −1 se è −∞, 0 se è finito."
        ),
        formula(limitTex(top, bottom, toward)),
      ],
      steps: [
        ask(COUNT_PROMPT, result.times),
        ask("Codice del risultato", code),
        ...(code === 0 ? [ask("Limite =", result.value)] : []),
      ],
    };
  }

  return {
    prompt: [
      text(
        "Calcola il limite. Controlla prima la forma: la regola di De L’Hôpital si usa solo se è indeterminata."
      ),
      formula(limitTex(top, bottom, toward)),
    ],
    steps: [
      ask(COUNT_PROMPT, result.times),
      ask(
        "Limite =",
        result.value,
        result.times === 0
          ? trapOn(
              FORMA_NON_INDETERMINATA,
              top.derive().at(toward) / bottom.derive().at(toward)
            )
          : {}
      ),
    ],
  };
};

const deLHopital = skill({
  after: [LAGRANGE, "mat.lim.gerarchia"],
  example: {
    prompt: [
      text("Calcola il limite."),
      formula("\\lim_{x \\to 0} \\frac{e^{3x} - 1}{2x}"),
    ],
    steps: [
      [
        text(
          "Controlla la forma: sostituendo x = 0 viene 0/0. La regola si può usare."
        ),
        formula("\\frac{e^{0} - 1}{0} = \\frac{0}{0}"),
      ],
      [
        text("Deriva il numeratore e il denominatore, ognuno per conto suo."),
        formula("D(e^{3x} - 1) = 3e^{3x} \\qquad D(2x) = 2"),
      ],
      [
        text("Calcola il limite del nuovo quoziente: ora basta sostituire."),
        formula("\\lim_{x \\to 0} \\frac{3e^{3x}}{2} = \\frac{3}{2}"),
      ],
    ],
  },
  id: DE_L_HOPITAL,
  lesson: [
    text(
      "La regola di De L’Hôpital serve per i limiti di un quoziente che danno le forme indeterminate 0/0 oppure ∞/∞."
    ),
    text(
      "Teorema. Siano f e g derivabili in un intorno di c, escluso al più c, con g′(x) ≠ 0 in quell’intorno. Se il limite di f/g per x che tende a c ha la forma 0/0 o ∞/∞, e se esiste il limite di f′/g′, allora i due limiti sono uguali."
    ),
    formula(
      "\\lim_{x \\to c} \\frac{f(x)}{g(x)} = \\lim_{x \\to c} \\frac{f'(x)}{g'(x)}"
    ),
    text(
      "Vale anche quando x tende a +∞ o a −∞. Il limite di f′/g′ può essere finito oppure infinito."
    ),
    text(
      "Attenzione: numeratore e denominatore si derivano separatamente. Non si usa la regola del quoziente."
    ),
    formula(
      "\\lim_{x \\to 0} \\frac{\\sin(2x)}{x} = \\lim_{x \\to 0} \\frac{2\\cos(2x)}{1} = 2"
    ),
    text(
      "Se dopo una applicazione la forma è ancora indeterminata, la regola si applica di nuovo."
    ),
    text(
      "Prima di usarla controlla sempre la forma. Se il limite non è 0/0 né ∞/∞ la regola dà un risultato sbagliato: in quel caso si sostituisce e basta."
    ),
    text(
      "La forma 0 · ∞ si riporta a un quoziente. Esempio: x per e alla −x si riscrive come x fratto e alla x, che è una forma ∞/∞."
    ),
  ],
  misconceptions: [
    {
      answer: hopital(poly([1, 3]), poly([1, 1]), 1).value,
      description:
        "Applichi la regola di De L’Hôpital anche quando la forma non è indeterminata",
      id: FORMA_NON_INDETERMINATA,
      note: "La regola vale solo per 0/0 e ∞/∞. Qui sostituendo x = 1 viene 4/2 = 2: il limite è 2. Derivando sopra e sotto si otterrebbe 1, che è sbagliato.",
      question: "Quanto vale il limite di (x + 3)/(x + 1) per x che tende a 1?",
    },
  ],
  needs: [MISTE, "mat.lim.zero-su-zero", "mat.lim.infinito"],
  problems: ramp(
    (
      [
        [poly([1, 0, -1]), poly([1, -1]), 1],
        [sum(EXP, poly([-1])), X, 0],
        [LN, poly([1, -1]), 1],
        [poly([1, 2]), poly([1, 1]), 0],
        [chain(sine(1), poly([3, 0])), X, 0],
        [sum(chain(exponential, poly([2, 0])), poly([-1])), SIN, 0],
        [LN, poly([1, 0, -1]), 1],
        [COS, poly([1, 1]), 0],
        [LN, X, "infinity"],
        [EXP, poly([1, 0, 0]), "infinity"],
        [sum(poly([1]), basic(cosine(-1))), poly([1, 0, 0]), 0],
        [poly([1, 0, 0]), chain(exponential, poly([2, 0])), "infinity"],
        [sum(poly([1]), scale(-1, EXP)), X, "infinity"],
        [sum(X, basic(sine(-1))), poly([1, 0, 0, 0]), 0],
      ] as const
    ).map(hopitalDraft),
    same
  ),
  title: "La regola di De L’Hôpital",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Derivata e velocità
// ---------------------------------------------------------------------------

const MOTION =
  "Un punto si muove su una retta. La sua posizione s, in metri, dopo t secondi è data dalla legge qui sotto.";

const motionAtTime = (
  [
    [[3, 2], 4],
    [[1, 0, 0], 3],
    [[2, 1, 0], 1],
    [[1, -4, 1], 2],
    [[1, 0, 0, 0], 2],
    [[1, -6, 9, 0], 2],
    [[2, -3, 0, 4], 3],
  ] as const
).map(([coefficients, time]): Draft => {
  const position = poly(coefficients, "t");
  const speed = position.derive();

  return {
    prompt: [
      text(
        `${MOTION} Trova la velocità e l’accelerazione all’istante t = ${time}.`
      ),
      formula(`s(t) = ${position.tex}`),
    ],
    steps: [
      askFormula("v(t) =", speed.plain),
      ask(
        `v(${time}) =`,
        tidy(speed.at(time)),
        trapOn(VELOCITA_MEDIA, position.at(time) / time)
      ),
      ask(`a(${time}) =`, tidy(speed.derive().at(time))),
    ],
  };
});

const motionAtRest = (
  [
    [1, -6, 9, 0],
    [2, -15, 24, 0],
  ] as const
).map((coefficients): Draft => {
  const position = poly(coefficients, "t");
  const [first, second] = rootsOf(slopes(coefficients));

  return {
    prompt: [
      text(
        `${MOTION} Trova i due istanti in cui il punto è fermo e l’accelerazione nel primo dei due.`
      ),
      formula(`s(t) = ${position.tex}`),
    ],
    steps: [
      ask("Primo istante", first),
      ask("Secondo istante", second),
      ask(
        "Accelerazione nel primo istante",
        tidy(derived(position, 2).at(first))
      ),
    ],
  };
});

const motionTurning = ([[1, -9, 15, 0]] as const).map((coefficients): Draft => {
  const position = poly(coefficients, "t");
  const [steep = 1, fixed = 0] = slopes(slopes(coefficients));
  const time = tidy(-fixed / steep);

  return {
    prompt: [
      text(
        `${MOTION} Trova l’istante in cui l’accelerazione è 0 e la velocità in quell’istante.`
      ),
      formula(`s(t) = ${position.tex}`),
    ],
    steps: [
      askFormula("a(t) =", derived(position, 2).plain),
      ask("Istante in cui a = 0", time),
      ask("Velocità in quell’istante", tidy(position.derive().at(time))),
    ],
  };
});

const THROW =
  "Un oggetto è lanciato verso l’alto. La sua altezza h, in metri, dopo t secondi è data dalla legge qui sotto.";

const motionThrown = (
  [
    [[-5, 20, 0], false],
    [[-5, 30, 0], false],
    [[-5, 10, 15], true],
  ] as const
).map(([coefficients, landing]): Draft => {
  const height = poly(coefficients, "t");
  const [steep = 1, fixed = 0] = slopes(coefficients);
  const top = tidy(-fixed / steep);
  const [, ground] = rootsOf(coefficients.map((size) => -size));

  const summit = [
    ask("Istante in cui la velocità è 0", top),
    ask("Altezza massima", tidy(height.at(top))),
  ];

  return landing
    ? {
        prompt: [
          text(
            `${THROW} Trova l’altezza massima, poi l’istante in cui l’oggetto tocca terra e la velocità in quell’istante.`
          ),
          formula(`h(t) = ${height.tex}`),
        ],
        steps: [
          ...summit,
          ask("Istante in cui tocca terra", ground, {
            topicId: "mat.s.formula",
          }),
          ask("Velocità in quell’istante", tidy(height.derive().at(ground))),
        ],
      }
    : {
        prompt: [
          text(
            `${THROW} Nel punto più alto la velocità è 0. Trova quell’istante e l’altezza massima.`
          ),
          formula(`h(t) = ${height.tex}`),
        ],
        steps: summit,
      };
});

const velocita = skill({
  after: [RAPPORTO],
  contains: [
    [LINEARITA, 0.8],
    [SECONDA, 0.4],
  ],
  example: {
    prompt: [
      text(
        "La posizione di un punto, in metri, dopo t secondi è data dalla legge qui sotto. Trova velocità e accelerazione per t = 3 e gli istanti in cui il punto è fermo."
      ),
      formula("s(t) = t^{3} - 3t^{2} + 5"),
    ],
    steps: [
      [
        text("La velocità è la derivata della posizione."),
        formula("v(t) = 3t^{2} - 6t \\qquad v(3) = 27 - 18 = 9"),
      ],
      [
        text("L’accelerazione è la derivata della velocità."),
        formula("a(t) = 6t - 6 \\qquad a(3) = 12"),
      ],
      [
        text("Il punto è fermo quando la velocità è 0."),
        formula("3t^{2} - 6t = 3t(t - 2) = 0"),
      ],
      [
        text(
          "Le soluzioni sono t = 0 e t = 2. A t = 3 va a 9 m/s con accelerazione 12 m/s²."
        ),
      ],
    ],
  },
  id: VELOCITA,
  lesson: [
    text(
      "Un punto si muove su una retta. La legge oraria s(t) dà la sua posizione all’istante t."
    ),
    text(
      "La velocità media tra due istanti è lo spazio percorso diviso il tempo impiegato. È un rapporto incrementale."
    ),
    formula("v_{m} = \\frac{s(t_0 + h) - s(t_0)}{h}"),
    text(
      "La velocità istantanea è il limite della velocità media per h che tende a 0. È la derivata della posizione."
    ),
    formula("v(t) = s'(t)"),
    text(
      "L’accelerazione dice come cambia la velocità. È la derivata della velocità, cioè la derivata seconda della posizione."
    ),
    formula("a(t) = v'(t) = s''(t)"),
    text(
      "Il punto è fermo negli istanti in cui v(t) = 0. Se v è positiva si muove nel verso positivo, se è negativa torna indietro. Con metri e secondi, v è in m/s e a in m/s²."
    ),
    text(
      "Errore tipico: calcolare la velocità in un istante come s(t) diviso t. Quella è una velocità media, non la velocità in quell’istante."
    ),
  ],
  misconceptions: [
    {
      answer: tidy(poly([1, 0, 0], "t").derive().at(3)),
      description:
        "Calcoli la velocità in un istante come posizione divisa per il tempo, invece di derivare",
      id: VELOCITA_MEDIA,
      note: "La velocità istantanea è la derivata della posizione. Per s(t) = t² è v(t) = 2t, che a t = 3 vale 6 m/s. Il rapporto 9 ÷ 3 = 3 è solo una velocità media.",
      question:
        "s(t) = t², con s in metri e t in secondi. Quanto vale la velocità all’istante t = 3?",
    },
  ],
  needs: [SECONDA, "mat.s.formula"],
  problems: ramp(
    [...motionAtTime, ...motionAtRest, ...motionThrown, ...motionTurning],
    same
  ),
  title: "Derivata e velocità",
  unit: UNIT,
});

export const derivate = [
  rapportoIncrementale,
  definizione,
  conDefinizione,
  potenze,
  linearita,
  radici,
  elementari,
  prodotto,
  quoziente,
  composta,
  compostaEspLog,
  miste,
  tangente,
  seconda,
  derivabilita,
  rolle,
  lagrange,
  deLHopital,
  velocita,
];
