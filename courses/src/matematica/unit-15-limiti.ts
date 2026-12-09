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
import type { Block, ProblemSpec, StepSpec } from "./build.ts";

/**
 * Unit 15: limits and continuity. It builds the idea of limit from tables of
 * values, then the rules for each indeterminate form, the notable limits,
 * continuity with its theorems, and the asymptotes a function study needs.
 */

const UNIT = "Limiti e continuità";

const INTORNI = "mat.lim.intorni";
const CONCETTO = "mat.lim.concetto";
const DEFINIZIONE = "mat.lim.definizione";
const DESTRO_SINISTRO = "mat.lim.destro-sinistro";
const SOSTITUZIONE = "mat.lim.sostituzione";
const INFINITO = "mat.lim.infinito";
const POLINOMI_INFINITO = "mat.lim.polinomi-infinito";
const RAZIONALI_INFINITO = "mat.lim.razionali-infinito";
const ZERO_SU_ZERO = "mat.lim.zero-su-zero";
const ZERO_SU_ZERO_RADICI = "mat.lim.zero-su-zero-radici";
const NOTEVOLI = "mat.lim.notevoli";
const GERARCHIA = "mat.lim.gerarchia";
const TEOREMI = "mat.lim.teoremi";
const CONTINUITA = "mat.lim.continuita";
const DISCONTINUITA = "mat.lim.discontinuita";
const TEOREMI_CONTINUE = "mat.lim.teoremi-continue";
const ASINTOTI_VERTICALI = "mat.lim.asintoti-verticali";
const ASINTOTI_ORIZZONTALI = "mat.lim.asintoti-orizzontali";
const ASINTOTI_OBLIQUI = "mat.lim.asintoti-obliqui";
const GRAFICO_PROBABILE = "mat.lim.grafico-probabile";

const FUNZIONE = "mat.fn.concetto";
const DOMINIO_FRATTE = "mat.fn.dominio-fratte";
const ZERI = "mat.fn.zeri";
const SEGNO = "mat.fn.segno";
const A_TRATTI = "mat.fn.a-tratti";
const SEMPLIFICARE = "mat.f.semplificare";
const DIVISIONE_POLINOMI = "mat.f.divisione-polinomi";
const RAZIONALIZZARE_BINOMIO = "mat.k.razionalizzare-binomio";
const SENO_COSENO = "mat.g.seno-coseno";
const NUMERO_E = "mat.x.numero-e";
const LOGARITMO = "mat.x.logaritmo";
const FUNZIONE_ESPONENZIALE = "mat.x.funzione-esponenziale";
const FUNZIONE_LOGARITMO = "mat.x.funzione-logaritmo";

const VALORE_NEL_PUNTO = "mat.lim.concetto.valore-nel-punto";
const TRATTI_SCAMBIATI = "mat.lim.destro-sinistro.scambio";
const SEGNO_DELLO_ZERO = "mat.lim.infinito.segno-zero";
const INFINITO_MENO_INFINITO = "mat.lim.polinomi-infinito.zero";
const INFINITO_SU_INFINITO = "mat.lim.razionali-infinito.uno";
const COEFFICIENTI = "mat.lim.razionali-infinito.coefficienti";
const ZERO_SU_ZERO_NUMERO = "mat.lim.zero-su-zero.numero";
const ARGOMENTO = "mat.lim.notevoli.argomento";
const OGNI_ZERO = "mat.lim.asintoti-verticali.ogni-zero";
const GRADI_DIVERSI = "mat.lim.asintoti-orizzontali.gradi";

const INFINITE = Number.POSITIVE_INFINITY;

const CODE = "Scrivi 1 se il limite è +∞, −1 se è −∞, 0 se è finito";
const SIDE_CODE = "scrivi 1 se è +∞, −1 se è −∞";

type Exercise = Omit<ProblemSpec, "difficulty">;

/** A polynomial as its coefficients, from the highest power down. */
type Poly = readonly number[];

/** One term of a sum: its coefficient and what it multiplies. */
type Term = readonly [size: number, body: string];

/** Removes floating point noise from a computed answer. */
const tidy = (value: number): number => {
  const sixths = Math.round(value * 600) / 600;

  return Math.abs(sixths - value) < 1e-9
    ? sixths + 0
    : Math.round(value * 1e6) / 1e6 + 0;
};

/** A number as printed in a formula, with the decimal comma. */
const numberTex = (value: number): string =>
  String(Math.round(value * 1e4) / 1e4 + 0).replace(".", "{,}");

/** A number as printed in a sentence. */
const numberText = (value: number): string =>
  String(tidy(value)).replace(".", ",").replace("-", "−");

const powerTex = (power: number): string => {
  if (power === 0) {
    return "";
  }

  if (power === 1) {
    return "x";
  }

  return `x^{${power}}`;
};

const termTex = (size: number, body: string): string => {
  if (body === "") {
    return numberTex(size);
  }

  if (size === 1) {
    return body;
  }

  return `${numberTex(size)}${body}`;
};

/** A sum as written by hand: no zero terms, no coefficient 1, signs between terms. */
const sumTex = (terms: readonly Term[]): string => {
  const parts: string[] = [];

  for (const [size, body] of terms) {
    const written = termTex(Math.abs(size), body);

    if (size !== 0 && parts.length === 0) {
      parts.push(size < 0 ? `-${written}` : written);
    } else if (size !== 0) {
      parts.push(size < 0 ? ` - ${written}` : ` + ${written}`);
    }
  }

  return parts.length === 0 ? "0" : parts.join("");
};

const polyTex = (coefficients: Poly): string =>
  sumTex(
    coefficients.map((size, index): Term => [
      size,
      powerTex(coefficients.length - 1 - index),
    ])
  );

const valueAt = (coefficients: Poly, x: number): number => {
  let result = 0;

  for (const size of coefficients) {
    result = result * x + size;
  }

  return result;
};

const times = (first: Poly, second: Poly): Poly => {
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

const plus = (first: Poly, second: Poly): Poly => {
  const length = Math.max(first.length, second.length);

  return Array.from(
    { length },
    (_unused, index) =>
      (first[index - (length - first.length)] ?? 0) +
      (second[index - (length - second.length)] ?? 0)
  );
};

const opposite = (coefficients: Poly): Poly =>
  coefficients.map((size) => -size);

/** The polynomial without the zero coefficients in front. */
const trimmed = (coefficients: Poly): Poly => {
  const start = coefficients.findIndex((size) => size !== 0);

  return start === -1 ? [0] : coefficients.slice(start);
};

/** The polynomial scale · (x − r1) · (x − r2) · … */
const withRoots = (scale: number, roots: readonly number[]): Poly => {
  let result: Poly = [scale];

  for (const root of roots) {
    result = times(result, [1, -root]);
  }

  return result;
};

/** The quotient of the division between two polynomials; the remainder is dropped. */
const quotientOf = (top: Poly, bottom: Poly): Poly => {
  const rest = [...top];
  const lead = bottom[0] ?? 1;
  const result: number[] = [];

  for (let at = 0; at + bottom.length <= top.length; at += 1) {
    const factor = (rest[at] ?? 0) / lead;

    result.push(factor);

    for (const [offset, size] of bottom.entries()) {
      rest[at + offset] = (rest[at + offset] ?? 0) - factor * size;
    }
  }

  return result;
};

/** How many times (x − root) divides the polynomial. */
const multiplicity = (coefficients: Poly, root: number): number => {
  if (coefficients.length < 2 || Math.abs(valueAt(coefficients, root)) > 1e-9) {
    return 0;
  }

  return 1 + multiplicity(quotientOf(coefficients, [1, -root]), root);
};

const fractionOf = (top: string, bottom: string): string =>
  `\\frac{${top}}{${bottom}}`;

const inBrackets = (body: string): string => `\\left(${body}\\right)`;

const limitTex = (target: string, body: string): string =>
  `\\lim_{x \\to ${target}} ${body}`;

const towards = (direction: number): string =>
  direction > 0 ? "+\\infty" : "-\\infty";

/** The point a limit is taken at, with the side it is approached from. */
const sideTex = (at: number, side: number): string => {
  if (side > 0) {
    return `${numberTex(at)}^{+}`;
  }

  if (side < 0) {
    return `${numberTex(at)}^{-}`;
  }

  return numberTex(at);
};

/** The code of the first step: 1 for +∞, −1 for −∞, 0 for a finite limit. */
const codeOf = (outcome: number): number => {
  if (Number.isNaN(outcome)) {
    return Number.NaN;
  }

  if (outcome === INFINITE) {
    return 1;
  }

  if (outcome === -INFINITE) {
    return -1;
  }

  return 0;
};

const trapOf = (
  misconceptionId: string | undefined,
  value: number | undefined
) =>
  misconceptionId === undefined || value === undefined
    ? {}
    : { trap: { misconceptionId, value } };

/** The wrong code or the wrong value that gives a misconception away. */
interface Slip {
  readonly id: string;
  readonly code?: number;
  readonly value?: number;
}

/** A limit as printed and what it turns out to be: a number or ±Infinity. */
interface LimitCase {
  readonly tex: string;
  readonly outcome: number;
  readonly slip?: Slip;
}

/** The code step and, for a finite limit, the step that asks its value. */
const limitSteps = (outcome: number, slip?: Slip): readonly StepSpec[] => {
  const first = ask(CODE, codeOf(outcome), trapOf(slip?.id, slip?.code));

  if (!Number.isFinite(outcome)) {
    return [first];
  }

  return [
    first,
    ask("Valore del limite", tidy(outcome), trapOf(slip?.id, slip?.value)),
  ];
};

const limitExercise = (entry: LimitCase): Exercise => ({
  prompt: [text("Calcola il limite."), formula(entry.tex)],
  steps: limitSteps(entry.outcome, entry.slip),
});

const same = (entry: Exercise): Exercise => entry;

/**
 * The limit of top/bottom at a point. Where the bottom vanishes and the top
 * does not, the sign comes from the side the point is approached from.
 */
const quotientAt = (
  top: Poly,
  bottom: Poly,
  at: number,
  side: number
): number => {
  const below = valueAt(bottom, at);

  if (below !== 0) {
    return tidy(valueAt(top, at) / below);
  }

  const near = at + (side < 0 ? -1 : 1) * 1e-4;

  return (
    Math.sign(valueAt(top, at)) * Math.sign(valueAt(bottom, near)) * INFINITE
  );
};

/** The limit of top/bottom for x going to +∞ (direction 1) or −∞ (direction −1). */
const quotientAtInfinity = (
  top: Poly,
  bottom: Poly,
  direction: number
): number => {
  const above = trimmed(top);
  const below = trimmed(bottom);
  const gap = above.length - below.length;
  const ratio = (above[0] ?? 0) / (below[0] ?? 1);

  if (gap < 0) {
    return 0;
  }

  if (gap === 0) {
    return tidy(ratio);
  }

  return ratio * (direction * INFINITE) ** gap;
};

const intorni = theory({
  after: [FUNZIONE],
  id: INTORNI,
  items: [
    recall(
      `${INTORNI}.intorno`,
      "Come si chiama un intervallo aperto che contiene il punto x0?",
      "intorno",
      [
        "intorno di x0",
        "un intorno",
        "un intorno di x0",
        "intorno completo",
        "intorno completo di x0",
      ]
    ),
    recall(
      `${INTORNI}.estremo`,
      "L’intorno circolare di centro 2 e raggio 0,5 è l’intervallo (1,5; …). Qual è l’estremo destro?",
      "2,5",
      ["2.5", "5/2"]
    ),
    recall(
      `${INTORNI}.accumulazione`,
      "Come si chiama un punto x0 tale che ogni suo intorno contiene infiniti punti dell’insieme A?",
      "punto di accumulazione",
      [
        "accumulazione",
        "di accumulazione",
        "un punto di accumulazione",
        "punto d’accumulazione",
        "punto d accumulazione",
      ]
    ),
    recall(
      `${INTORNI}.isolato`,
      "Come si chiama un punto di A che ha un intorno senza altri punti di A?",
      "punto isolato",
      ["isolato", "un punto isolato"]
    ),
    explain(
      `${INTORNI}.definizione-intorno`,
      "Che cos’è un intorno di un punto x0? E un intorno circolare?",
      "Un intorno di x0 è un qualunque intervallo aperto che contiene x0. L’intorno circolare di raggio δ, con δ > 0, è l’intervallo aperto (x0 − δ; x0 + δ), che ha x0 al centro. Contiene i punti x con |x − x0| < δ. Esistono anche l’intorno destro (x0; x0 + δ) e l’intorno sinistro (x0 − δ; x0).",
      [
        ["aperto", "Un intorno di x0 è un intervallo aperto che contiene x0"],
        [
          "circolare",
          "L’intorno circolare di raggio δ è (x0 − δ; x0 + δ), centrato in x0",
        ],
      ],
      [
        ["distanza", "Si scrive anche |x − x0| < δ"],
        ["lati", "Intorno destro (x0; x0 + δ) e intorno sinistro (x0 − δ; x0)"],
      ]
    ),
    explain(
      `${INTORNI}.definizione-accumulazione`,
      "Che cos’è un punto di accumulazione di un insieme A? Fai un esempio in cui il punto non appartiene ad A.",
      "x0 è un punto di accumulazione di A se ogni intorno di x0 contiene infiniti punti di A. Il punto può anche non appartenere ad A. Esempio: per A = (1; 3) il punto 1 è di accumulazione, ma non sta in A. Il limite per x che tende a x0 si definisce proprio nei punti di accumulazione del dominio.",
      [
        [
          "definizione",
          "Ogni intorno di x0 contiene infiniti punti di A (o almeno un punto di A diverso da x0)",
        ],
        ["appartenenza", "x0 può non appartenere ad A"],
        [
          "esempio",
          "Un esempio corretto, come l’estremo 1 dell’intervallo aperto (1; 3)",
        ],
      ],
      [
        [
          "limite",
          "Serve per definire il limite: ci si può avvicinare a x0 restando nel dominio",
        ],
      ]
    ),
  ],
  lesson: [
    text(
      "Un intervallo è un tratto della retta reale. L’intervallo aperto (a; b) contiene i numeri tra a e b, estremi esclusi. L’intervallo chiuso [a; b] contiene anche a e b."
    ),
    formula(
      "(a;\\ b) = \\{x \\in \\mathbb{R} : a < x < b\\} \\qquad [a;\\ b] = \\{x \\in \\mathbb{R} : a \\leq x \\leq b\\}"
    ),
    text(
      "Un intervallo è limitato se ha due estremi finiti. È illimitato se da una parte non finisce, come (a; +∞): tutti i numeri maggiori di a."
    ),
    text(
      "Un intorno di un punto x0 è un qualunque intervallo aperto che contiene x0. Esempio: (1; 4) è un intorno di 2."
    ),
    text(
      "L’intorno circolare di x0 di raggio δ, con δ > 0, è l’intervallo aperto che ha x0 al centro. Contiene i punti che distano da x0 meno di δ."
    ),
    formula(
      "(x_0 - \\delta;\\ x_0 + \\delta) = \\{x \\in \\mathbb{R} : |x - x_0| < \\delta\\}"
    ),
    text(
      "L’intorno destro di x0 è (x0; x0 + δ). L’intorno sinistro è (x0 − δ; x0). Un intorno di +∞ è un intervallo (a; +∞). Un intorno di −∞ è un intervallo (−∞; b)."
    ),
    text(
      "Sia A un insieme di numeri reali. Un punto x0 è di accumulazione per A se ogni intorno di x0 contiene infiniti punti di A. Il punto x0 può anche non appartenere ad A."
    ),
    text(
      "Esempio: per A = (1; 3) il punto 1 è di accumulazione e non sta in A. Un punto di A che ha un intorno senza altri punti di A si dice invece isolato. Nell’insieme {1, 2, 3} tutti i punti sono isolati."
    ),
    text(
      "A cosa serve: il limite per x che tende a x0 si definisce solo se x0 è un punto di accumulazione del dominio. Solo lì ci si può avvicinare a x0 restando nel dominio."
    ),
  ],
  title: "Intervalli, intorni, punti di accumulazione",
  unit: UNIT,
});

/** A table of values of a function, one row for each x. */
const tableTex = (
  inputs: readonly number[],
  rule: (x: number) => number
): string =>
  `\\begin{array}{r|r} x & f(x) \\\\ \\hline ${inputs
    .map((x) => `${numberTex(x)} & ${numberTex(rule(x))}`)
    .join(" \\\\ ")} \\end{array}`;

/** Values of x closing in on a point from the left and from the right. */
const near = (at: number): readonly number[] => [
  at - 0.1,
  at - 0.01,
  at - 0.001,
  at + 0.001,
  at + 0.01,
  at + 0.1,
];

const FAR = [10, 100, 1000] as const;

/**
 * A function looked at through a table. `reduced` is the same function with
 * the common factor removed, so it has a value at the point; it is missing
 * when the values grow without bound. `given` is a value of f at the point
 * that differs from the limit.
 */
interface Approach {
  readonly tex: string;
  readonly at: number;
  readonly rule: (x: number) => number;
  readonly reduced?: (x: number) => number;
  readonly given?: number;
}

const approachOutcome = (entry: Approach): number =>
  entry.reduced === undefined
    ? Math.sign(entry.rule(entry.at + 1e-3)) * INFINITE
    : entry.reduced(entry.at);

const approachExercise = (entry: Approach): Exercise => {
  const finite = Number.isFinite(entry.at);

  const opening = finite
    ? `La tabella mostra f(x) per valori di x vicini a ${numberText(entry.at)}. Che cosa fa f(x) quando x tende a ${numberText(entry.at)}?`
    : "La tabella mostra f(x) per valori di x sempre più grandi. Che cosa fa f(x) quando x tende a +∞?";

  const extra =
    entry.given === undefined
      ? []
      : [
          text(
            `In più si sa che f(${numberText(entry.at)}) = ${numberText(entry.given)}.`
          ),
        ];

  return {
    prompt: [
      text(opening),
      formula(`f(x) = ${entry.tex}`),
      formula(tableTex(finite ? near(entry.at) : FAR, entry.rule)),
      ...extra,
    ],
    steps: limitSteps(
      approachOutcome(entry),
      entry.given === undefined
        ? undefined
        : { id: VALORE_NEL_PUNTO, value: entry.given }
    ),
  };
};

const approaches: readonly Approach[] = [
  { at: 2, reduced: (x) => x + 3, rule: (x) => x + 3, tex: "x + 3" },
  { at: 3, reduced: (x) => x ** 2, rule: (x) => x ** 2, tex: "x^{2}" },
  {
    at: 2,
    reduced: (x) => x + 2,
    rule: (x) => (x ** 2 - 4) / (x - 2),
    tex: "\\frac{x^{2} - 4}{x - 2}",
  },
  {
    at: 3,
    reduced: (x) => x + 3,
    rule: (x) => (x ** 2 - 9) / (x - 3),
    tex: "\\frac{x^{2} - 9}{x - 3}",
  },
  {
    at: 1,
    given: 7,
    reduced: (x) => 2 * x + 1,
    rule: (x) => 2 * x + 1,
    tex: "2x + 1 \\quad \\text{per } x \\neq 1",
  },
  { at: 0, rule: (x) => 1 / x ** 2, tex: "\\frac{1}{x^{2}}" },
  {
    at: 0,
    reduced: (x) => x + 1,
    rule: (x) => (x ** 2 + x) / x,
    tex: "\\frac{x^{2} + x}{x}",
  },
  {
    at: 2,
    rule: (x) => -1 / (x - 2) ** 2,
    tex: "-\\frac{1}{(x - 2)^{2}}",
  },
  {
    at: -1,
    reduced: (x) => x - 2,
    rule: (x) => (x ** 2 - x - 2) / (x + 1),
    tex: "\\frac{x^{2} - x - 2}{x + 1}",
  },
  {
    at: INFINITE,
    reduced: (x) => 3 + 2 / x,
    rule: (x) => (3 * x + 2) / x,
    tex: "\\frac{3x + 2}{x}",
  },
  {
    at: 1,
    given: 0,
    reduced: (x) => x + 1,
    rule: (x) => (x ** 2 - 1) / (x - 1),
    tex: "\\frac{x^{2} - 1}{x - 1} \\quad \\text{per } x \\neq 1",
  },
  {
    at: 2,
    reduced: (x) => 2 * (x + 2),
    rule: (x) => (2 * x ** 2 - 8) / (x - 2),
    tex: "\\frac{2x^{2} - 8}{x - 2}",
  },
  {
    at: -1,
    rule: (x) => 2 / (x + 1) ** 2,
    tex: "\\frac{2}{(x + 1)^{2}}",
  },
  {
    at: INFINITE,
    reduced: (x) => 2 - 1 / (2 * x),
    rule: (x) => (4 * x - 1) / (2 * x),
    tex: "\\frac{4x - 1}{2x}",
  },
];

const concetto = skill({
  after: [INTORNI],
  example: {
    prompt: [
      text("Che cosa fa f(x) quando x tende a 5?"),
      formula("f(x) = \\frac{x^{2} - 25}{x - 5}"),
    ],
    steps: [
      [
        text(
          "In x = 5 la funzione non esiste: il denominatore è 0. Calcola f(x) in punti vicini a 5, da sinistra e da destra."
        ),
        formula(tableTex(near(5), (x) => (x ** 2 - 25) / (x - 5))),
      ],
      [
        text(
          "Da tutte e due le parti i valori si avvicinano a 10. Il limite è finito e vale 10."
        ),
        formula("\\lim_{x \\to 5} \\frac{x^{2} - 25}{x - 5} = 10"),
      ],
      [
        text(
          "Controllo: per x ≠ 5 la frazione si semplifica in x + 5, che vicino a 5 vale circa 10."
        ),
      ],
    ],
  },
  id: CONCETTO,
  lesson: [
    text(
      "Prendi la funzione qui sotto. In x = 1 non esiste, perché il denominatore è 0. Puoi però chiederti che cosa fa quando x è vicino a 1."
    ),
    formula("f(x) = \\frac{x^{2} - 1}{x - 1}"),
    formula(tableTex(near(1), (x) => (x ** 2 - 1) / (x - 1))),
    text(
      "Da sinistra e da destra i valori di f(x) si avvicinano a 2. Si dice: il limite di f(x) per x che tende a 1 è 2."
    ),
    formula("\\lim_{x \\to 1} \\frac{x^{2} - 1}{x - 1} = 2"),
    text(
      "Il limite guarda i valori vicino al punto, non il valore nel punto. Qui f(1) non esiste, ma il limite esiste. L’errore tipico è confondere il limite con f(1)."
    ),
    text(
      "I valori possono anche crescere oltre ogni numero. Esempio: 1/x² vale 100 in x = 0,1 e 10000 in x = 0,01. Allora il limite è +∞. Se i valori scendono sotto ogni numero negativo, il limite è −∞. +∞ e −∞ non sono numeri: descrivono un comportamento."
    ),
    formula("\\lim_{x \\to 0} \\frac{1}{x^{2}} = +\\infty"),
    text(
      "Anche x può tendere a +∞: guardi i valori della funzione per x sempre più grande. Per esempio 1/x vale 0,1 poi 0,01 poi 0,001: il limite per x che tende a +∞ è 0."
    ),
  ],
  misconceptions: [
    {
      answer: 4,
      description:
        "Prendi come limite il valore della funzione nel punto, invece dei valori vicini",
      id: VALORE_NEL_PUNTO,
      note: "Il limite dipende solo dai valori vicino al punto. Vicino a 3 la funzione x + 1 vale circa 4: il limite è 4, anche se f(3) = 0.",
      question:
        "f(x) = x + 1 per x ≠ 3 e f(3) = 0. Quanto vale il limite di f(x) per x che tende a 3?",
    },
  ],
  needs: [FUNZIONE],
  problems: ramp(approaches, approachExercise),
  title: "L’idea di limite",
  unit: UNIT,
});

const definizione = theory({
  after: [CONCETTO, INTORNI],
  id: DEFINIZIONE,
  items: [
    recall(
      `${DEFINIZIONE}.epsilon`,
      "Nella definizione di limite, quale lettera greca indica la distanza massima tra f(x) e il limite l?",
      "epsilon",
      ["ε", "la epsilon", "lettera epsilon", "la lettera epsilon"]
    ),
    recall(
      `${DEFINIZIONE}.delta`,
      "Nella definizione di limite, quale lettera greca indica il raggio dell’intorno di x0?",
      "delta",
      ["δ", "la delta", "lettera delta", "la lettera delta"]
    ),
    recall(
      `${DEFINIZIONE}.escluso`,
      "La condizione 0 < |x − x0| esclude un solo valore di x. Quale?",
      "x0",
      ["x = x0", "x uguale a x0", "il punto x0", "x con zero", "x zero"]
    ),
    explain(
      `${DEFINIZIONE}.finito`,
      "Dai la definizione di limite finito per x che tende a x0 e spiegala a parole.",
      "Sia x0 un punto di accumulazione del dominio di f. Il limite di f per x che tende a x0 è l se per ogni ε > 0 esiste un δ > 0 tale che, per ogni x del dominio con 0 < |x − x0| < δ, vale |f(x) − l| < ε. A parole: posso rendere f(x) vicina a l quanto voglio, purché x sia abbastanza vicino a x0. Il valore di f in x0 non conta, perché x = x0 è escluso.",
      [
        ["quantificatori", "Per ogni ε > 0 esiste un δ > 0"],
        ["ipotesi", "Per ogni x del dominio con 0 < |x − x0| < δ"],
        ["tesi", "Vale |f(x) − l| < ε"],
      ],
      [
        [
          "parole",
          "f(x) è vicina a l quanto si vuole se x è abbastanza vicino a x0",
        ],
        ["punto", "x = x0 è escluso: il valore f(x0) non conta"],
        ["accumulazione", "x0 è un punto di accumulazione del dominio"],
      ]
    ),
    explain(
      `${DEFINIZIONE}.infinito`,
      "Come cambia la definizione quando il limite per x che tende a x0 è +∞?",
      "Al posto di ε si usa una soglia M. Il limite di f per x che tende a x0 è +∞ se per ogni M > 0 esiste un δ > 0 tale che, per ogni x del dominio con 0 < |x − x0| < δ, vale f(x) > M. A parole: vicino a x0 la funzione supera qualunque soglia.",
      [
        ["soglia", "Per ogni M > 0 esiste un δ > 0"],
        ["tesi", "f(x) > M per ogni x del dominio con 0 < |x − x0| < δ"],
      ],
      [["parole", "Vicino a x0 la funzione supera qualunque soglia fissata"]]
    ),
  ],
  lesson: [
    text(
      "«I valori si avvicinano a l» è un’idea, non una definizione. La definizione dice con precisione che cosa vuol dire «vicino»."
    ),
    text(
      "Definizione. Sia x0 un punto di accumulazione del dominio di f. Si dice che f ha limite l per x che tende a x0 se: per ogni ε > 0 esiste un δ > 0 tale che, per ogni x del dominio con 0 < |x − x0| < δ, vale |f(x) − l| < ε."
    ),
    formula(
      "\\begin{gathered} \\forall \\varepsilon > 0 \\ \\ \\exists \\delta > 0 \\ \\text{ tale che} \\\\ 0 < |x - x_0| < \\delta \\ \\Rightarrow \\ |f(x) - l| < \\varepsilon \\end{gathered}"
    ),
    text(
      "A parole. ε è la distanza massima che accetti tra f(x) e l. δ dice quanto x deve stare vicino a x0 per ottenerla. Tu scegli ε piccolo quanto vuoi, e si trova sempre un δ adatto."
    ),
    text(
      "La condizione 0 < |x − x0| esclude x = x0. Il valore di f in x0 non conta, e f può anche non essere definita in x0."
    ),
    text(
      "Esempio: f(x) = 2x + 1, x0 = 1, l = 3. La distanza è |2x + 1 − 3| = 2 · |x − 1|. È minore di ε quando |x − 1| è minore di ε/2. Quindi basta δ = ε/2: con ε = 0,1 va bene δ = 0,05."
    ),
    text(
      "Gli altri casi hanno lo stesso schema. Limite +∞ in x0: per ogni M > 0 esiste δ > 0 tale che f(x) > M quando 0 < |x − x0| < δ. La funzione supera qualunque soglia M. Per −∞ si chiede f(x) < −M."
    ),
    text(
      "Limite finito l per x che tende a +∞: per ogni ε > 0 esiste N > 0 tale che |f(x) − l| < ε per ogni x del dominio con x > N. Da un certo punto in poi la funzione resta vicina a l."
    ),
    text(
      "Una sola frase li riassume tutti: per ogni intorno del limite esiste un intorno di x0 tale che i suoi punti, x0 escluso, se stanno nel dominio hanno l’immagine nel primo intorno."
    ),
  ],
  title: "La definizione di limite",
  unit: UNIT,
});

/** A function with one formula on the left of a point and another from the point on. */
const casesTex = (left: string, right: string, at: number): string =>
  `f(x) = \\begin{cases} ${left} & \\text{se } x < ${numberTex(at)} \\\\ ${right} & \\text{se } x \\geq ${numberTex(at)} \\end{cases}`;

const sidesExercise = (
  tex: string,
  at: number,
  left: number,
  right: number
): Exercise => ({
  prompt: [
    text(
      `Calcola il limite sinistro e il limite destro per x che tende a ${numberText(at)}.`
    ),
    formula(tex),
  ],
  steps: [
    ask("Limite sinistro", tidy(left), trapOf(TRATTI_SCAMBIATI, tidy(right))),
    ask("Limite destro", tidy(right)),
    ask("Limite destro − limite sinistro", tidy(right - left)),
  ],
});

const piecesSides = (left: Poly, right: Poly, at: number): Exercise =>
  sidesExercise(
    casesTex(polyTex(left), polyTex(right), at),
    at,
    valueAt(left, at),
    valueAt(right, at)
  );

/** The left piece is slope · x + k: the exercise asks the k that makes the limit exist. */
const tunedSides = (slope: number, right: Poly, at: number): Exercise => {
  const limit = valueAt(right, at);

  return {
    prompt: [
      text(
        `Trova il valore di k per cui esiste il limite per x che tende a ${numberText(at)}.`
      ),
      formula(
        casesTex(
          sumTex([
            [slope, "x"],
            [1, "k"],
          ]),
          polyTex(right),
          at
        )
      ),
    ],
    steps: [ask("k =", limit - slope * at), ask("Valore del limite", limit)],
  };
};

const destroSinistro = skill({
  contains: [[A_TRATTI, 0.4]],
  example: {
    prompt: [
      text("Esiste il limite per x che tende a 3?"),
      formula(casesTex("2x - 1", "x^{2} - 5", 3)),
    ],
    steps: [
      [
        text("Da sinistra x è minore di 3: vale la prima formula."),
        formula("\\lim_{x \\to 3^{-}} f(x) = 2 \\cdot 3 - 1 = 5"),
      ],
      [
        text("Da destra x è maggiore di 3: vale la seconda formula."),
        formula("\\lim_{x \\to 3^{+}} f(x) = 3^{2} - 5 = 4"),
      ],
      [
        text(
          "I due limiti sono diversi: la differenza è 4 − 5 = −1. Il limite per x che tende a 3 non esiste."
        ),
      ],
    ],
  },
  id: DESTRO_SINISTRO,
  lesson: [
    text(
      "A un punto x0 ci si avvicina da due parti. Da destra, con valori più grandi di x0: è il limite destro. Da sinistra, con valori più piccoli di x0: è il limite sinistro."
    ),
    formula(
      "\\lim_{x \\to x_0^{+}} f(x) \\quad \\text{destro} \\qquad \\lim_{x \\to x_0^{-}} f(x) \\quad \\text{sinistro}"
    ),
    text(
      "Servono quando la funzione cambia formula nel punto, come nelle funzioni definite a tratti. Per il limite sinistro usi la formula che vale per x < x0. Per il destro quella che vale per x > x0."
    ),
    formula(casesTex("x + 1", "x^{2}", 2)),
    formula(
      "\\lim_{x \\to 2^{-}} f(x) = 2 + 1 = 3 \\qquad \\lim_{x \\to 2^{+}} f(x) = 2^{2} = 4"
    ),
    text(
      "Regola: il limite per x che tende a x0 esiste solo se limite destro e limite sinistro esistono e sono uguali. Qui valgono 3 e 4: il limite in 2 non esiste."
    ),
    text(
      "Se la differenza tra limite destro e limite sinistro è 0, i due limiti coincidono e quel valore è il limite."
    ),
    text(
      "Con il valore assoluto si ragiona allo stesso modo: |x| vale x a destra di 0 e −x a sinistra di 0."
    ),
    text(
      "L’errore tipico è scambiare i tratti. Sinistra vuol dire x più piccolo di x0: guarda quale formula porta la condizione «minore»."
    ),
  ],
  misconceptions: [
    {
      answer: 1,
      description:
        "Per il limite sinistro usi la formula che vale a destra del punto",
      id: TRATTI_SCAMBIATI,
      note: "Da sinistra x è minore di 1, quindi vale la formula f(x) = x: il limite sinistro è 1. La formula x + 5 serve per il limite destro.",
      question:
        "f(x) = x per x < 1 e f(x) = x + 5 per x ≥ 1. Quanto vale il limite sinistro per x che tende a 1?",
    },
  ],
  needs: [CONCETTO, A_TRATTI],
  problems: ramp(
    [
      piecesSides([1, 1], [1, 4], 2),
      piecesSides([2, 0], [1, 1], 1),
      piecesSides([1, 0, 0], [2, 0], 3),
      piecesSides([-1, 5], [1, 0, 5], 0),
      piecesSides([1, 0, -1], [3, 4], -1),
      piecesSides([3, -2], [1, -1, 1], 2),
      sidesExercise("f(x) = \\frac{3|x - 2|}{x - 2}", 2, 3 * -1, 3 * 1),
      sidesExercise("f(x) = x + \\frac{|x|}{x}", 0, 0 - 1, 0 + 1),
      tunedSides(1, [1, 0, 0], 2),
      sidesExercise("f(x) = \\frac{x^{2} - 4}{|x - 2|}", 2, -(2 + 2), 2 + 2),
      tunedSides(2, [1, -3, 0], -1),
      tunedSides(-3, [2, 1, -1], 1),
    ],
    same
  ),
  title: "Limite destro e limite sinistro",
  unit: UNIT,
});

const SUBSTITUTIONS = [
  ["2", "(x + 5)", 2 + 5],
  ["3", "(2x - 1)", 2 * 3 - 1],
  ["-1", "(x^{2} + 4x)", (-1) ** 2 + 4 * -1],
  ["2", "(x^{2} - 3x + 1)", 2 ** 2 - 3 * 2 + 1],
  ["1", "\\frac{x + 3}{x - 3}", (1 + 3) / (1 - 3)],
  ["4", "\\sqrt{x + 5}", Math.sqrt(4 + 5)],
  ["2", "\\frac{x - 2}{x + 2}", (2 - 2) / (2 + 2)],
  ["0", "(e^{x} + 2)", Math.exp(0) + 2],
  ["-2", "(x^{3} + 2x^{2} - x)", (-2) ** 3 + 2 * (-2) ** 2 - -2],
  ["1", "(3\\ln x + x^{2})", 3 * Math.log(1) + 1 ** 2],
  ["\\pi", "(\\cos x + 2)", Math.cos(Math.PI) + 2],
  [
    "1",
    "\\frac{x^{2} - 4}{x^{2} + 2x - 2}",
    (1 ** 2 - 4) / (1 ** 2 + 2 * 1 - 2),
  ],
  ["3", "\\frac{\\sqrt{x^{2} + 16}}{x - 1}", Math.sqrt(3 ** 2 + 16) / (3 - 1)],
  ["\\frac{\\pi}{6}", "(4\\sin x - 1)", 4 * Math.sin(Math.PI / 6) - 1],
] as const;

const sostituzione = skill({
  after: [DESTRO_SINISTRO],
  contains: [[FUNZIONE, 0.4]],
  example: {
    prompt: [formula("\\lim_{x \\to 2} \\frac{x^{2} + 5}{\\sqrt{x + 7}}")],
    steps: [
      [
        text("Sostituisci 2 al posto di x nel numeratore."),
        formula("2^{2} + 5 = 9"),
      ],
      [
        text(
          "Sostituisci nel denominatore. Non è 0, quindi si può andare avanti."
        ),
        formula("\\sqrt{2 + 7} = \\sqrt{9} = 3"),
      ],
      [text("Il limite è il valore trovato."), formula("\\frac{9}{3} = 3")],
    ],
  },
  id: SOSTITUZIONE,
  lesson: [
    text(
      "Per molte funzioni il limite in un punto del dominio è semplicemente il valore della funzione in quel punto. Basta sostituire."
    ),
    formula("\\lim_{x \\to 2} (x^{2} + 1) = 2^{2} + 1 = 5"),
    text(
      "Vale in ogni punto del dominio per polinomi, funzioni razionali fratte, radici, esponenziali, logaritmi, seno e coseno. Queste funzioni si chiamano continue: la definizione arriva più avanti."
    ),
    formula("\\lim_{x \\to 3} \\frac{x + 1}{x - 1} = \\frac{3 + 1}{3 - 1} = 2"),
    text(
      "La sostituzione è sempre la prima cosa da provare. Se dà un numero, hai finito."
    ),
    text(
      "Attenzione allo 0 al numeratore: 0 diviso un numero diverso da 0 fa 0, ed è un risultato valido."
    ),
    formula("\\lim_{x \\to 1} \\frac{x - 1}{x + 1} = \\frac{0}{2} = 0"),
    text(
      "Se invece trovi un numero diviso 0, oppure 0 diviso 0, la sostituzione non basta. Sono i casi dei prossimi argomenti."
    ),
  ],
  needs: [CONCETTO],
  problems: ramp(SUBSTITUTIONS, ([target, body, value]) => ({
    prompt: [text("Calcola il limite."), formula(limitTex(target, body))],
    steps: [ask("Valore del limite", tidy(value))],
  })),
  title: "Limiti di funzioni continue: sostituire",
  unit: UNIT,
});

/** A limit read off with the rules of infinity, without any indeterminate form. */
const direct = (target: string, body: string, outcome: number): LimitCase => ({
  outcome,
  tex: limitTex(target, body),
});

/** A limit of the form k/0 at a point, from one side or from both. */
const overZero = (
  top: Poly,
  bottom: Poly,
  at: number,
  side: number,
  bottomTex?: string
): LimitCase => ({
  outcome: quotientAt(top, bottom, at, side),
  slip: { code: Math.sign(valueAt(top, at)), id: SEGNO_DELLO_ZERO },
  tex: limitTex(
    sideTex(at, side),
    fractionOf(polyTex(top), bottomTex ?? polyTex(bottom))
  ),
});

const infinito = skill({
  contains: [
    [SOSTITUZIONE, 0.4],
    [DESTRO_SINISTRO, 0.3],
  ],
  example: {
    prompt: [formula("\\lim_{x \\to 3^{-}} \\frac{x + 1}{x - 3}")],
    steps: [
      [
        text("Sostituisci 3. Il numeratore tende a 4, il denominatore a 0."),
        formula("\\frac{4}{0}"),
      ],
      [
        text(
          "Guarda il segno del denominatore. Da sinistra x è poco meno di 3, per esempio 2,99. Allora x − 3 è negativo e piccolo: è uno 0 negativo."
        ),
        formula("2{,}99 - 3 = -0{,}01 \\qquad \\frac{4}{0^{-}}"),
      ],
      [
        text("Positivo diviso negativo dà negativo. Il limite è −∞."),
        formula("\\lim_{x \\to 3^{-}} \\frac{x + 1}{x - 3} = -\\infty"),
      ],
    ],
  },
  id: INFINITO,
  lesson: [
    text(
      "Quando sostituisci può comparire l’infinito. +∞ e −∞ non sono numeri, ma nei limiti si combinano con regole semplici. Qui k è un numero."
    ),
    formula(
      "+\\infty + k = +\\infty \\qquad +\\infty + \\infty = +\\infty \\qquad -\\infty - \\infty = -\\infty"
    ),
    text(
      "Nei prodotti e nei quozienti vale la regola dei segni. Un numero diviso per una quantità enorme diventa piccolissimo: il limite è 0."
    ),
    formula(
      "(-2) \\cdot (+\\infty) = -\\infty \\qquad (-\\infty) \\cdot (-\\infty) = +\\infty \\qquad \\frac{k}{\\infty} = 0"
    ),
    text(
      "Un numero k ≠ 0 diviso per una quantità che tende a 0 diventa enorme: il limite è infinito. Il segno dipende da come il denominatore arriva a 0: con valori positivi (0⁺) o negativi (0⁻)."
    ),
    formula(
      "\\frac{3}{0^{+}} = +\\infty \\qquad \\frac{3}{0^{-}} = -\\infty \\qquad \\frac{-3}{0^{+}} = -\\infty \\qquad \\frac{-3}{0^{-}} = +\\infty"
    ),
    text(
      "Esempio: 1/(x − 2) per x che tende a 2. Da destra x è poco più di 2: x − 2 è positivo, limite +∞. Da sinistra x − 2 è negativo, limite −∞. I due limiti sono diversi: il limite in 2 non esiste."
    ),
    text(
      "Se il denominatore è un quadrato, come (x − 2)², è positivo da tutte e due le parti. Allora i due limiti coincidono e non serve distinguere destra e sinistra."
    ),
    text(
      "Quattro scritture non hanno una regola: ∞ − ∞, 0 · ∞, ∞/∞, 0/0. Si chiamano forme indeterminate: il risultato cambia da caso a caso. Le affronti nei prossimi argomenti."
    ),
  ],
  misconceptions: [
    {
      answer: -1,
      description:
        "Nella forma k/0 guardi solo il segno del numeratore e non quello del denominatore",
      id: SEGNO_DELLO_ZERO,
      note: "Da sinistra x è minore di 4, quindi x − 4 è negativo: hai 1 diviso uno 0 negativo. Positivo diviso negativo dà −∞.",
      question:
        "Limite di 1/(x − 4) per x che tende a 4 da sinistra. Scrivi 1 se è +∞, −1 se è −∞.",
    },
  ],
  needs: [SOSTITUZIONE, DESTRO_SINISTRO],
  problems: ramp(
    [
      direct("+\\infty", "(x + 5)", INFINITE + 5),
      direct("+\\infty", "\\frac{5}{x}", 5 / INFINITE),
      direct("-\\infty", "x^{3}", (-INFINITE) ** 3),
      direct("+\\infty", "\\left(2 + \\frac{3}{x}\\right)", 2 + 3 / INFINITE),
      overZero([3], [1, -2], 2, 1),
      overZero([3], [1, -2], 2, -1),
      direct("-\\infty", "(x^{2} - 3x)", (-INFINITE) ** 2 - 3 * -INFINITE),
      overZero([2], [1, -2, 1], 1, 0, "(x - 1)^{2}"),
      overZero([1, 1], [1, -1], 1, -1),
      direct("+\\infty", "\\frac{6}{x^{2} + 1}", 6 / (INFINITE ** 2 + 1)),
      overZero([1, -5], [1, -3], 3, 1),
      overZero([1, 0], [1, 1], -1, 1),
      direct(
        "+\\infty",
        "\\frac{3 - \\frac{2}{x}}{1 + \\frac{5}{x}}",
        (3 - 2 / INFINITE) / (1 + 5 / INFINITE)
      ),
      overZero([1, 1], [1, -5, 6], 2, -1),
    ].map(limitExercise),
    same
  ),
  title: "Operazioni con l’infinito e la forma k/0",
  unit: UNIT,
});

const DIFFERENCE_SLIP: Slip = { code: 0, id: INFINITO_MENO_INFINITO };

/** A polynomial for x going to +∞ or −∞. */
const polyCase = (
  coefficients: Poly,
  direction: number,
  bodyTex?: string
): LimitCase => ({
  outcome: quotientAtInfinity(coefficients, [1], direction),
  slip: DIFFERENCE_SLIP,
  tex: limitTex(
    towards(direction),
    bodyTex ?? inBrackets(polyTex(coefficients))
  ),
});

/** The difference top/bottom − whole, which is ∞ − ∞ but may be finite. */
const differenceCase = (top: Poly, bottom: Poly, whole: Poly): LimitCase => ({
  outcome: quotientAtInfinity(
    plus(top, opposite(times(whole, bottom))),
    bottom,
    1
  ),
  tex: limitTex(
    "+\\infty",
    inBrackets(
      `${fractionOf(polyTex(top), polyTex(bottom))} - ${polyTex(whole)}`
    )
  ),
});

const polinomiInfinito = skill({
  contains: [[INFINITO, 0.5]],
  example: {
    prompt: [formula("\\lim_{x \\to -\\infty} (2x^{3} + 5x^{2} + 1)")],
    steps: [
      [
        text(
          "Per x che tende a −∞, 2x³ tende a −∞ e 5x² tende a +∞: forma indeterminata. Raccogli la potenza più alta, x³."
        ),
        formula("x^{3} \\left(2 + \\frac{5}{x} + \\frac{1}{x^{3}}\\right)"),
      ],
      [
        text(
          "Le frazioni dentro la parentesi tendono a 0. La parentesi tende a 2."
        ),
      ],
      [
        text("x³ tende a −∞, perché l’esponente è dispari. −∞ per 2 dà −∞."),
        formula("\\lim_{x \\to -\\infty} (2x^{3} + 5x^{2} + 1) = -\\infty"),
      ],
    ],
  },
  id: POLINOMI_INFINITO,
  lesson: [
    text(
      "Per x che tende a +∞ il polinomio x² − 3x dà +∞ − ∞. È una forma indeterminata: non si può dire subito chi vince."
    ),
    text(
      "Metodo: raccogli la potenza di x più alta. Dentro la parentesi restano un numero e frazioni che tendono a 0."
    ),
    formula(
      "x^{2} - 3x = x^{2} \\left(1 - \\frac{3}{x}\\right) \\;\\longrightarrow\\; (+\\infty) \\cdot 1 = +\\infty"
    ),
    text(
      "Regola pratica: all’infinito un polinomio si comporta come il suo termine di grado più alto. Gli altri termini non contano."
    ),
    text(
      "Per x che tende a −∞ attenzione al segno. Una potenza pari di x tende a +∞, una potenza dispari tende a −∞. Poi moltiplichi per il coefficiente con la regola dei segni."
    ),
    formula(
      "\\lim_{x \\to -\\infty} (x^{3} + x^{2}) = -\\infty \\qquad \\lim_{x \\to -\\infty} (-x^{3} + 5x^{2}) = +\\infty"
    ),
    text(
      "L’errore tipico è dire che ∞ − ∞ fa 0. Non è vero: i due infiniti non sono «uguali», e quasi sempre uno dei due vince."
    ),
    text(
      "Se la forma ∞ − ∞ viene da una frazione meno un polinomio, fai prima il denominatore comune. Il risultato può anche essere un numero."
    ),
    formula(
      "\\frac{x^{2} + 2x}{x} - x = \\frac{x^{2} + 2x - x^{2}}{x} = \\frac{2x}{x} = 2"
    ),
  ],
  misconceptions: [
    {
      answer: 1,
      description:
        "Tratti ∞ − ∞ come se facesse 0, o comunque un numero finito",
      id: INFINITO_MENO_INFINITO,
      note: "∞ − ∞ è una forma indeterminata. Raccogli: x² − x = x²(1 − 1/x), che tende a +∞ · 1 = +∞.",
      question:
        "Limite di x² − x per x che tende a +∞. Scrivi 1 se è +∞, −1 se è −∞, 0 se è finito.",
    },
  ],
  needs: [INFINITO],
  problems: ramp(
    [
      polyCase([1, -3, 0], 1),
      polyCase([-1, 5, 0], 1),
      polyCase([1, -100, 0, 0], 1),
      polyCase([1, 4, 0], -1),
      polyCase([1, 1, 0, 0], -1),
      polyCase([-2, 0, 7, 1], 1),
      polyCase([-1, 5, 0, 0], -1),
      differenceCase([1, 3, 0], [1, 0], [1, 0]),
      polyCase([-1, 3, 0, 0, 0, 0], -1),
      polyCase([-2, 1, 0, 0, -9], -1),
      differenceCase([2, 0, 1], [1, 0], [2, 0]),
      polyCase([1, -4, 0, 1, 0, 0], -1),
      differenceCase([1, -4, 0, 0], [1, 0, 0], [1, 0]),
      polyCase(times([-1, 2], [1, -5, 0]), -1, "(2 - x)(x^{2} - 5x)"),
    ].map(limitExercise),
    same
  ),
  title: "Polinomi all’infinito: la forma ∞ − ∞",
  unit: UNIT,
});

/** A quotient of polynomials for x going to infinity, with the slip that fits its degrees. */
const ratioCase = (
  top: Poly,
  bottom: Poly,
  direction: number,
  topTex?: string
): LimitCase => {
  const gap = trimmed(top).length - trimmed(bottom).length;
  const leading = tidy((trimmed(top)[0] ?? 0) / (trimmed(bottom)[0] ?? 1));

  const slipOf = (): Slip => {
    if (gap === 0) {
      return { id: INFINITO_SU_INFINITO, value: 1 };
    }

    if (gap < 0) {
      return { id: COEFFICIENTI, value: leading };
    }

    return { code: 0, id: COEFFICIENTI };
  };

  return {
    outcome: quotientAtInfinity(top, bottom, direction),
    slip: slipOf(),
    tex: limitTex(
      towards(direction),
      fractionOf(topTex ?? polyTex(top), polyTex(bottom))
    ),
  };
};

const razionaliInfinito = skill({
  contains: [[POLINOMI_INFINITO, 0.6]],
  example: {
    prompt: [formula("\\lim_{x \\to -\\infty} \\frac{x^{2} + 4x}{3x^{2} - 1}")],
    steps: [
      [
        text(
          "Numeratore e denominatore tendono a infinito: forma ∞/∞. Raccogli x² sopra e sotto."
        ),
        formula(
          "\\frac{x^{2}\\left(1 + \\frac{4}{x}\\right)}{x^{2}\\left(3 - \\frac{1}{x^{2}}\\right)}"
        ),
      ],
      [
        text("Semplifica x². Le frazioni piccole tendono a 0."),
        formula("\\frac{1 + 0}{3 - 0}"),
      ],
      [
        text(
          "I gradi sono uguali: il limite è il rapporto dei coefficienti di x²."
        ),
        formula(
          "\\lim_{x \\to -\\infty} \\frac{x^{2} + 4x}{3x^{2} - 1} = \\frac{1}{3}"
        ),
      ],
    ],
  },
  id: RAZIONALI_INFINITO,
  lesson: [
    text(
      "Un quoziente di due polinomi, per x che tende a infinito, dà la forma ∞/∞. Si scioglie raccogliendo sopra e sotto la potenza più alta. Il risultato dipende solo dai gradi."
    ),
    text(
      "Gradi uguali: il limite è il rapporto tra i coefficienti dei termini di grado più alto."
    ),
    formula(
      "\\lim_{x \\to +\\infty} \\frac{6x^{2} + 1}{2x^{2} - x} = \\frac{6}{2} = 3"
    ),
    text(
      "Numeratore di grado più basso: il denominatore cresce più in fretta e il limite è 0."
    ),
    formula("\\lim_{x \\to +\\infty} \\frac{3x + 1}{x^{2} + 2} = 0"),
    text(
      "Numeratore di grado più alto: il limite è infinito. Per il segno tieni solo i termini di grado più alto, semplifica e usa la regola dei segni."
    ),
    formula(
      "\\lim_{x \\to -\\infty} \\frac{x^{3} + 1}{2x^{2}} = \\lim_{x \\to -\\infty} \\frac{x}{2} = -\\infty"
    ),
    text(
      "Primo errore tipico: dire che ∞/∞ fa 1. Secondo errore: usare il rapporto dei coefficienti anche quando i gradi sono diversi. Quel rapporto vale solo con gradi uguali."
    ),
  ],
  misconceptions: [
    {
      answer: 3,
      description: "Tratti ∞/∞ come se facesse sempre 1",
      id: INFINITO_SU_INFINITO,
      note: "∞/∞ è una forma indeterminata. Con gradi uguali il limite è il rapporto dei coefficienti di grado più alto: 6/2 = 3.",
      question:
        "Quanto vale il limite di (6x² + 1)/(2x² + 5) per x che tende a +∞?",
    },
    {
      answer: 0,
      description:
        "Usi il rapporto dei coefficienti anche quando i gradi sono diversi",
      id: COEFFICIENTI,
      note: "Il rapporto dei coefficienti vale solo con gradi uguali. Qui il denominatore ha grado più alto: il limite è 0, non 3.",
      question:
        "Quanto vale il limite di (3x + 1)/(x² + 2) per x che tende a +∞?",
    },
  ],
  needs: [POLINOMI_INFINITO],
  problems: ramp(
    [
      ratioCase([2, 1], [1, 3], 1),
      ratioCase([1, 5], [1, 0, 1], 1),
      ratioCase([1, 0, 1], [1, 2], 1),
      ratioCase([6, -1, 0], [2, 0, 5], 1),
      ratioCase([3, -4], [1, 1, 0], 1),
      ratioCase([1, 0, 0, 2], [4, 0, -1], -1),
      ratioCase([4, 3, 0], [-2, 0, 5], 1),
      ratioCase([-1, 0, 1], [1, 4], 1),
      ratioCase([1, 0, -7], [3, 0, 1, 0], -1),
      ratioCase([5, 0, -1, 2], [2, 4, 0, 0], 1),
      ratioCase([2, 0, 0, -1, 0], [-1, 0, 0, 3], -1),
      ratioCase(
        times([3, 1, 0], [1, -1]),
        [2, 0, 0, 5],
        1,
        "(3x^{2} + x)(x - 1)"
      ),
      ratioCase([-2, 0, 1, 0], [4, 1, 0, -1], -1),
      ratioCase(times([2, 1], [2, 1]), [1, 0, 3], -1, "(2x + 1)^{2}"),
    ].map(limitExercise),
    same
  ),
  title: "Razionali fratte all’infinito: la forma ∞/∞",
  unit: UNIT,
});

/**
 * A quotient whose top and bottom share the factor (x − at): the limit is
 * that of top/bottom without it. `guess` is the number a learner who gives
 * 0/0 a value would answer.
 */
const sharedCase = (
  top: Poly,
  bottom: Poly,
  at: number,
  guess: number,
  side = 0
): LimitCase => ({
  outcome: quotientAt(top, bottom, at, side),
  slip: { id: ZERO_SU_ZERO_NUMERO, value: guess },
  tex: limitTex(
    sideTex(at, side),
    fractionOf(polyTex(times([1, -at], top)), polyTex(times([1, -at], bottom)))
  ),
});

const zeroSuZero = skill({
  after: [RAZIONALI_INFINITO],
  contains: [
    [SEMPLIFICARE, 0.5],
    [SOSTITUZIONE, 0.4],
  ],
  example: {
    prompt: [formula("\\lim_{x \\to 3} \\frac{x^{2} - 9}{x^{2} - 5x + 6}")],
    steps: [
      [
        text(
          "Sostituisci 3: sopra 9 − 9 = 0, sotto 9 − 15 + 6 = 0. Forma 0/0."
        ),
      ],
      [
        text(
          "Sopra e sotto si annullano in 3, quindi contengono tutti e due il fattore (x − 3). Scomponi."
        ),
        formula("\\frac{(x - 3)(x + 3)}{(x - 3)(x - 2)}"),
      ],
      [
        text("Semplifica (x − 3) e sostituisci di nuovo."),
        formula("\\lim_{x \\to 3} \\frac{x + 3}{x - 2} = \\frac{6}{1} = 6"),
      ],
    ],
  },
  id: ZERO_SU_ZERO,
  lesson: [
    text(
      "Sostituendo può uscire 0/0. Non vuol dire che il limite è 0, e nemmeno che è 1 o che non esiste. È una forma indeterminata: bisogna trasformare la frazione."
    ),
    text(
      "Se un polinomio vale 0 in x = c, allora contiene il fattore (x − c). Con 0/0 quel fattore sta sia sopra sia sotto: scomponi e semplificalo."
    ),
    formula(
      "\\lim_{x \\to 2} \\frac{x^{2} - 4}{x - 2} = \\lim_{x \\to 2} \\frac{(x - 2)(x + 2)}{x - 2} = \\lim_{x \\to 2} (x + 2) = 4"
    ),
    text(
      "Semplificare è lecito perché nel limite x si avvicina a c ma non è mai uguale a c. Quindi x − c non è 0."
    ),
    text(
      "Per scomporre usa quello che sai: raccoglimento, differenza di quadrati, trinomio, Ruffini con la radice c."
    ),
    text(
      "Dopo la semplificazione sostituisci di nuovo. Se esce un numero, è il limite. Se esce k/0, il limite è infinito e il segno si studia come sempre."
    ),
    formula(
      "\\lim_{x \\to 1^{+}} \\frac{x^{2} - 1}{(x - 1)^{2}} = \\lim_{x \\to 1^{+}} \\frac{x + 1}{x - 1} = \\frac{2}{0^{+}} = +\\infty"
    ),
    text(
      "Prima di scomporre controlla che la forma sia davvero 0/0. Se solo il numeratore è 0, il limite è 0 e hai finito."
    ),
  ],
  misconceptions: [
    {
      answer: 6,
      description:
        "Dai a 0/0 un valore fisso, 0 oppure 1, invece di trasformare la frazione",
      id: ZERO_SU_ZERO_NUMERO,
      note: "0/0 non ha un valore. Scomponi: (x² − 9)/(x − 3) = x + 3 per x ≠ 3, che tende a 6.",
      question:
        "Quanto vale il limite di (x² − 9)/(x − 3) per x che tende a 3?",
    },
  ],
  needs: [INFINITO, SEMPLIFICARE],
  problems: ramp(
    [
      sharedCase([1, 4], [1], 4, 0),
      sharedCase([1, -3], [1], 0, 1),
      sharedCase([1, -3], [1], 2, 0),
      sharedCase([1], [1, 1], 1, 1),
      sharedCase([1, 3], [1, 2], 2, 0),
      {
        outcome: quotientAt([1, 0, -9], [1, 3], 3, 0),
        tex: limitTex("3", fractionOf(polyTex([1, 0, -9]), polyTex([1, 3]))),
      },
      sharedCase([1, -1], [1, 3], 3, 1),
      sharedCase([2, -1], [1], -1, 0),
      sharedCase([1, 1], [1, -1], 1, 1, 1),
      sharedCase([1, 2, 4], [1], 2, 0),
      sharedCase([1, 1], [1, -2], 2, 1, -1),
      sharedCase([1, -1, 0], [1, 0], -1, 0),
      sharedCase([1, 1, -2], [1, 1], 1, 1),
      sharedCase([1, 0, -1], [1, 1], 2, 0),
    ].map(limitExercise),
    same
  ),
  title: "La forma 0/0: scomporre",
  unit: UNIT,
});

/** A limit that has a finite value, as printed. */
interface ValueCase {
  readonly tex: string;
  readonly value: number;
  readonly prompt?: string;
  readonly slip?: Slip;
}

const rootTex = (inside: Poly): string => `\\sqrt{${polyTex(inside)}}`;

/** (√(inside) − b) / ((x − at) · rest): the limit after multiplying by the conjugate. */
const rootOnTop = (inside: Poly, at: number, rest: Poly = [1]): ValueCase => {
  const root = Math.sqrt(valueAt(inside, at));

  return {
    tex: limitTex(
      numberTex(at),
      fractionOf(
        `${rootTex(inside)} - ${numberTex(root)}`,
        polyTex(times([1, -at], rest))
      )
    ),
    value: (inside[0] ?? 0) / (2 * root * valueAt(rest, at)),
  };
};

/** ((x − at) · rest) / (√(inside) − b). */
const rootBelow = (inside: Poly, at: number, rest: Poly = [1]): ValueCase => {
  const root = Math.sqrt(valueAt(inside, at));

  return {
    tex: limitTex(
      numberTex(at),
      fractionOf(
        polyTex(times([1, -at], rest)),
        `${rootTex(inside)} - ${numberTex(root)}`
      )
    ),
    value: (valueAt(rest, at) * 2 * root) / (inside[0] ?? 1),
  };
};

/** (√(first) − √(second)) / (x − at), where the two roots are equal at the point. */
const twoRoots = (first: Poly, second: Poly, at: number): ValueCase => ({
  tex: limitTex(
    numberTex(at),
    fractionOf(`${rootTex(first)} - ${rootTex(second)}`, polyTex([1, -at]))
  ),
  value:
    ((first[0] ?? 0) - (second[0] ?? 0)) /
    (Math.sqrt(valueAt(first, at)) + Math.sqrt(valueAt(second, at))),
});

const valueExercise = (entry: ValueCase): Exercise => ({
  prompt: [text("Calcola il limite."), formula(entry.tex)],
  steps: [
    ask(
      entry.prompt ?? "Valore del limite",
      tidy(entry.value),
      trapOf(entry.slip?.id, entry.slip?.value)
    ),
  ],
});

const zeroSuZeroRadici = skill({
  contains: [[RAZIONALIZZARE_BINOMIO, 0.4]],
  example: {
    prompt: [formula("\\lim_{x \\to 7} \\frac{\\sqrt{x + 2} - 3}{x - 7}")],
    steps: [
      [text("Sostituisci 7: sopra √9 − 3 = 0, sotto 0. Forma 0/0.")],
      [
        text(
          "Moltiplica sopra e sotto per √(x + 2) + 3. Sopra viene una differenza di quadrati: (x + 2) − 9."
        ),
        formula(
          "\\frac{(x + 2) - 9}{(x - 7)(\\sqrt{x + 2} + 3)} = \\frac{x - 7}{(x - 7)(\\sqrt{x + 2} + 3)}"
        ),
      ],
      [
        text("Semplifica (x − 7) e sostituisci."),
        formula(
          "\\lim_{x \\to 7} \\frac{1}{\\sqrt{x + 2} + 3} = \\frac{1}{3 + 3} = \\frac{1}{6}"
        ),
      ],
    ],
  },
  id: ZERO_SU_ZERO_RADICI,
  lesson: [
    text(
      "Se la forma 0/0 contiene una radice, non si riesce a scomporre subito. Si usa lo stesso trucco della razionalizzazione: moltiplicare per l’espressione coniugata."
    ),
    text(
      "La coniugata di √A − b è √A + b. Il loro prodotto è una differenza di quadrati, e la radice sparisce."
    ),
    formula("(\\sqrt{A} - b)(\\sqrt{A} + b) = A - b^{2}"),
    text(
      "Moltiplica numeratore e denominatore per la coniugata della parte con la radice. Così il valore della frazione non cambia."
    ),
    formula(
      "\\frac{\\sqrt{x} - 2}{x - 4} = \\frac{(\\sqrt{x} - 2)(\\sqrt{x} + 2)}{(x - 4)(\\sqrt{x} + 2)} = \\frac{x - 4}{(x - 4)(\\sqrt{x} + 2)}"
    ),
    text(
      "Ora compare il fattore comune (x − 4). Semplificalo e sostituisci. Non svolgere il prodotto con la coniugata dall’altra parte: lascialo scritto."
    ),
    formula(
      "\\lim_{x \\to 4} \\frac{1}{\\sqrt{x} + 2} = \\frac{1}{2 + 2} = \\frac{1}{4}"
    ),
    text(
      "Se la radice sta al denominatore, fai lo stesso: la coniugata finisce al numeratore. Con due radici, √A − √B, la coniugata è √A + √B."
    ),
  ],
  needs: [ZERO_SU_ZERO, RAZIONALIZZARE_BINOMIO],
  problems: ramp(
    [
      rootOnTop([1, 0], 9),
      rootOnTop([1, 1], 3),
      rootOnTop([1, 1], 0),
      rootBelow([1, 0], 4),
      rootBelow([1, 4], 5),
      rootOnTop([2, 1], 4),
      rootOnTop([3, 1], 1),
      rootBelow([1, 5], 4, [2]),
      rootBelow([1, 2], 2, [1, 2]),
      rootOnTop([1, 0], 1, [1, 1]),
      rootOnTop([2, -1], 1, [1, 0]),
      twoRoots([1, 1], [2, -2], 3),
      rootBelow([1, 1], 3, [1, 2]),
      twoRoots([5, -1], [1, 7], 2),
    ].map(valueExercise),
    same
  ),
  title: "La forma 0/0 con le radici",
  unit: UNIT,
});

/** a·x as printed: the coefficient 1 is not written. */
const multiple = (factor: number): string => termTex(factor, "x");

/** An expression that behaves like factor · x near 0. */
const FIRST_ORDER = {
  exp: (factor: number) => `e^{${multiple(factor)}} - 1`,
  line: (factor: number) => multiple(factor),
  log: (factor: number) => `\\ln(1 + ${multiple(factor)})`,
  sin: (factor: number) => `\\sin(${multiple(factor)})`,
  tan: (factor: number) => `\\tan(${multiple(factor)})`,
} as const;

type FirstOrder = keyof typeof FIRST_ORDER;

const NOTABLE_SLIP: Slip = { id: ARGOMENTO, value: 1 };

/** The limit at 0 of a quotient of two such expressions: the ratio of their factors. */
const notableRatio = (
  top: FirstOrder,
  topFactor: number,
  bottom: FirstOrder,
  bottomFactor: number
): ValueCase => ({
  slip: NOTABLE_SLIP,
  tex: limitTex(
    "0",
    fractionOf(FIRST_ORDER[top](topFactor), FIRST_ORDER[bottom](bottomFactor))
  ),
  value: topFactor / bottomFactor,
});

/** (1 − cos(factor · x)) / (scale · x²). */
const cosineCase = (factor: number, scale: number): ValueCase => ({
  tex: limitTex(
    "0",
    fractionOf(`1 - \\cos(${multiple(factor)})`, termTex(scale, "x^{2}"))
  ),
  value: factor ** 2 / (2 * scale),
});

/** (1 + added/x) to the power rate · x: the limit is e to the power added · rate. */
const eulerCase = (added: number, rate: number): ValueCase => ({
  prompt: "Il limite vale e elevato a k. k =",
  tex: limitTex(
    "+\\infty",
    `\\left(1 + \\frac{${added}}{x}\\right)^{${multiple(rate)}}`
  ),
  value: added * rate,
});

const notevoli = skill({
  after: [SENO_COSENO, NUMERO_E, LOGARITMO],
  example: {
    prompt: [formula("\\lim_{x \\to 0} \\frac{\\sin(5x)}{2x}")],
    steps: [
      [
        text(
          "Sostituendo viene 0/0. Il limite notevole vuole lo stesso 5x sopra e sotto: moltiplica e dividi per 5."
        ),
        formula(
          "\\frac{\\sin(5x)}{2x} = \\frac{5}{2} \\cdot \\frac{\\sin(5x)}{5x}"
        ),
      ],
      [
        text(
          "Quando x tende a 0 anche 5x tende a 0. La seconda frazione tende a 1."
        ),
        formula("\\frac{5}{2} \\cdot 1"),
      ],
      [
        text("Il limite è il rapporto dei due coefficienti."),
        formula("\\lim_{x \\to 0} \\frac{\\sin(5x)}{2x} = \\frac{5}{2}"),
      ],
    ],
  },
  id: NOTEVOLI,
  lesson: [
    text(
      "Alcuni limiti 0/0 non si sciolgono con l’algebra. I loro valori si imparano a memoria: sono i limiti notevoli. Negli angoli x è in radianti."
    ),
    formula(
      "\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1 \\qquad \\lim_{x \\to 0} \\frac{1 - \\cos x}{x^{2}} = \\frac{1}{2}"
    ),
    formula(
      "\\lim_{x \\to 0} \\frac{e^{x} - 1}{x} = 1 \\qquad \\lim_{x \\to 0} \\frac{\\ln(1 + x)}{x} = 1"
    ),
    text(
      "Il limite notevole si usa solo se l’argomento della funzione e il denominatore sono uguali. In sin(3x)/x non lo sono: moltiplica e dividi per 3. L’errore tipico è rispondere 1 senza sistemare."
    ),
    formula(
      "\\lim_{x \\to 0} \\frac{\\sin(3x)}{x} = \\lim_{x \\to 0} 3 \\cdot \\frac{\\sin(3x)}{3x} = 3 \\cdot 1 = 3"
    ),
    text(
      "In pratica: vicino a 0 ciascuna delle espressioni qui sotto si comporta come ax. In un rapporto tra due di esse il limite è il rapporto dei coefficienti di x."
    ),
    formula(
      "\\sin(ax) \\qquad \\tan(ax) \\qquad e^{ax} - 1 \\qquad \\ln(1 + ax)"
    ),
    text(
      "Invece 1 − cos(ax) si comporta come a²x²/2. Per questo va confrontato con x², non con x: il limite di (1 − cos x)/x è 0."
    ),
    formula(
      "\\lim_{x \\to \\pm\\infty} \\left(1 + \\frac{1}{x}\\right)^{x} = e \\qquad \\lim_{x \\to \\pm\\infty} \\left(1 + \\frac{a}{x}\\right)^{x} = e^{a}"
    ),
  ],
  misconceptions: [
    {
      answer: 5,
      description:
        "Applichi il limite notevole anche quando l’argomento non è uguale al denominatore, e rispondi 1",
      id: ARGOMENTO,
      note: "sin(5x)/x non è il limite notevole: sotto serve 5x. Moltiplica e dividi per 5: il limite è 5 · 1 = 5.",
      question: "Quanto vale il limite di sin(5x)/x per x che tende a 0?",
    },
  ],
  needs: [ZERO_SU_ZERO],
  problems: ramp(
    [
      notableRatio("sin", 2, "line", 1),
      notableRatio("exp", 3, "line", 1),
      notableRatio("log", 2, "line", 1),
      notableRatio("sin", 1, "line", 4),
      notableRatio("tan", 5, "line", 1),
      cosineCase(2, 1),
      eulerCase(3, 1),
      notableRatio("sin", 6, "sin", 2),
      notableRatio("exp", 2, "sin", 4),
      notableRatio("log", 5, "line", 2),
      {
        tex: limitTex("0", fractionOf("1 - \\cos x", "x")),
        value: cosineCase(1, 1).value * valueAt([1, 0], 0),
      },
      cosineCase(3, 2),
      eulerCase(2, 3),
      notableRatio("log", 6, "exp", 4),
    ].map(valueExercise),
    same
  ),
  title: "I limiti notevoli",
  unit: UNIT,
});

/** A function with its place in the hierarchy of infinities for x going to +∞. */
interface Growth {
  readonly rank: number;
  readonly tex: string;
}

const CONSTANT: Growth = { rank: 0, tex: "" };
const LOG: Growth = { rank: 1, tex: "\\ln x" };
const LINE: Growth = { rank: 3, tex: "x" };
const SQUARE: Growth = { rank: 4, tex: "x^{2}" };
const CUBE: Growth = { rank: 5, tex: "x^{3}" };
const FIFTH: Growth = { rank: 6, tex: "x^{5}" };
const TENTH: Growth = { rank: 7, tex: "x^{10}" };
const EXP: Growth = { rank: 10, tex: "e^{x}" };
const DOUBLE_EXP: Growth = { rank: 11, tex: "e^{2x}" };

type Piece = readonly [size: number, growth: Growth];

const ALONE: readonly Piece[] = [[1, CONSTANT]];

/** The term of a sum that grows fastest. */
const fastest = (pieces: readonly Piece[]): Piece => {
  let best: Piece = pieces[0] ?? [0, CONSTANT];

  for (const piece of pieces) {
    if (piece[1].rank > best[1].rank) {
      best = piece;
    }
  }

  return best;
};

const piecesTex = (pieces: readonly Piece[]): string =>
  sumTex(pieces.map(([size, growth]): Term => [size, growth.tex]));

/** The limit for x going to +∞ of a quotient of sums: only the fastest terms count. */
const raceOutcome = (
  top: readonly Piece[],
  bottom: readonly Piece[]
): number => {
  const [above, upper] = fastest(top);
  const [below, lower] = fastest(bottom);

  if (upper.rank < lower.rank) {
    return 0;
  }

  if (upper.rank === lower.rank) {
    return above / below;
  }

  return Math.sign(above * below) * INFINITE;
};

const raceCase = (
  top: readonly Piece[],
  bottom: readonly Piece[] = ALONE,
  tex?: string
): LimitCase => ({
  outcome: raceOutcome(top, bottom),
  tex:
    tex ??
    limitTex(
      "+\\infty",
      bottom === ALONE
        ? inBrackets(piecesTex(top))
        : fractionOf(piecesTex(top), piecesTex(bottom))
    ),
});

const gerarchia = skill({
  after: [FUNZIONE_ESPONENZIALE, FUNZIONE_LOGARITMO],
  contains: [[RAZIONALI_INFINITO, 0.4]],
  example: {
    prompt: [
      formula("\\lim_{x \\to +\\infty} \\frac{x^{2} + 3\\ln x}{e^{x} - x}"),
    ],
    steps: [
      [
        text(
          "Sopra ci sono una potenza e un logaritmo: comanda la potenza x². Il logaritmo si trascura."
        ),
      ],
      [
        text(
          "Sotto ci sono un esponenziale e una potenza: comanda l’esponenziale. La x si trascura."
        ),
        formula("\\frac{x^{2}}{e^{x}}"),
      ],
      [
        text(
          "Resta una potenza diviso un esponenziale. Il più veloce sta sotto: il limite è finito e vale 0."
        ),
        formula(
          "\\lim_{x \\to +\\infty} \\frac{x^{2} + 3\\ln x}{e^{x} - x} = 0"
        ),
      ],
    ],
  },
  id: GERARCHIA,
  lesson: [
    text(
      "Per x che tende a +∞ il logaritmo, le potenze di x e l’esponenziale tendono tutti a +∞. Ma non con la stessa velocità."
    ),
    formula("\\ln x \\ \\ll \\ x^{n} \\ \\ll \\ e^{x} \\qquad (n > 0)"),
    text(
      "Si legge: il logaritmo è più lento di ogni potenza di x, e ogni potenza è più lenta dell’esponenziale. Questa classifica è la gerarchia degli infiniti. Tra due potenze è più veloce quella con esponente più grande."
    ),
    text(
      "In un rapporto ∞/∞ vince il più veloce. Se sta sopra, il limite è infinito. Se sta sotto, il limite è 0."
    ),
    formula(
      "\\lim_{x \\to +\\infty} \\frac{e^{x}}{x^{2}} = +\\infty \\qquad \\lim_{x \\to +\\infty} \\frac{\\ln x}{x} = 0 \\qquad \\lim_{x \\to +\\infty} \\frac{x^{3}}{e^{x}} = 0"
    ),
    text(
      "In una somma conta solo il termine più veloce: gli altri si trascurano. Se sopra e sotto comanda lo stesso tipo di termine, il limite è il rapporto dei loro coefficienti."
    ),
    formula(
      "\\lim_{x \\to +\\infty} \\frac{2e^{x} + x}{e^{x} + 7} = \\lim_{x \\to +\\infty} \\frac{2e^{x}}{e^{x}} = 2"
    ),
    text(
      "Due conseguenze da ricordare, della forma 0 · ∞. In tutte e due vince il fattore più forte: l’esponenziale nella prima, la x nella seconda."
    ),
    formula(
      "\\lim_{x \\to -\\infty} x \\, e^{x} = 0 \\qquad \\lim_{x \\to 0^{+}} x \\ln x = 0"
    ),
  ],
  needs: [RAZIONALI_INFINITO],
  problems: ramp(
    [
      raceCase([[1, EXP]], [[1, LINE]]),
      raceCase([[1, LOG]], [[1, LINE]]),
      raceCase([[1, SQUARE]], [[1, EXP]]),
      raceCase([[1, LINE]], [[1, LOG]]),
      raceCase([[1, EXP]], [[1, TENTH]]),
      raceCase([
        [1, SQUARE],
        [-1, EXP],
      ]),
      raceCase([[-1, EXP]], [[1, CUBE]]),
      raceCase(
        [
          [3, EXP],
          [1, SQUARE],
        ],
        [
          [1, EXP],
          [5, LINE],
        ]
      ),
      raceCase([
        [1, LINE],
        [-5, LOG],
      ]),
      raceCase([[-1, LINE]], [[1, EXP]], limitTex("-\\infty", "x \\, e^{x}")),
      raceCase(
        [
          [1, LINE],
          [4, LOG],
        ],
        [
          [2, LINE],
          [1, CONSTANT],
        ]
      ),
      raceCase(
        [
          [1, DOUBLE_EXP],
          [1, LINE],
        ],
        [
          [1, EXP],
          [1, FIFTH],
        ]
      ),
      raceCase([[-1, LOG]], [[1, LINE]], limitTex("0^{+}", "x \\ln x")),
      raceCase(
        [
          [1, SQUARE],
          [-3, LOG],
        ],
        [
          [4, CONSTANT],
          [-2, SQUARE],
        ]
      ),
    ].map(limitExercise),
    same
  ),
  title: "La gerarchia degli infiniti",
  unit: UNIT,
});

const teoremi = theory({
  after: [DEFINIZIONE, DESTRO_SINISTRO],
  id: TEOREMI,
  items: [
    recall(
      `${TEOREMI}.unicita`,
      "Quale teorema dice che una funzione non può avere due limiti diversi per x che tende allo stesso x0?",
      "unicità del limite",
      [
        "unicita",
        "teorema di unicita",
        "teorema di unicita del limite",
        "teorema dell’unicita del limite",
        "teorema dell unicita del limite",
        "teorema dellunicita del limite",
        "l’unicita del limite",
        "unicita dei limiti",
      ]
    ),
    recall(
      `${TEOREMI}.carabinieri`,
      "Con quale nome è noto il teorema del confronto?",
      "due carabinieri",
      [
        "dei due carabinieri",
        "i due carabinieri",
        "teorema dei due carabinieri",
        "carabinieri",
        "teorema dei carabinieri",
        "2 carabinieri",
        "teorema dei 2 carabinieri",
      ]
    ),
    recall(
      `${TEOREMI}.non-nullo`,
      "Nel teorema della permanenza del segno il limite l deve essere diverso da quale numero?",
      "0",
      ["zero", "da zero", "da 0"]
    ),
    recall(
      `${TEOREMI}.esempio`,
      "Quanto vale il limite di x² · sin(1/x) per x che tende a 0?",
      "0",
      ["zero"]
    ),
    explain(
      `${TEOREMI}.enuncia-unicita`,
      "Enuncia il teorema di unicità del limite e mostra come si usa per dire che un limite non esiste.",
      "Se una funzione f ha limite l per x che tende a x0, allora questo limite è unico. Esempio: f(x) = |x|/x ha limite sinistro −1 e limite destro 1 in x0 = 0. Se il limite in 0 esistesse dovrebbe valere insieme −1 e 1, contro l’unicità. Quindi il limite non esiste.",
      [
        [
          "enunciato",
          "Se f ha limite l per x che tende a x0, quel limite è unico",
        ],
        [
          "uso",
          "Se limite destro e limite sinistro sono diversi, il limite non esiste",
        ],
      ],
      [["esempio", "Un esempio corretto, come |x|/x in 0 con limiti −1 e 1"]]
    ),
    explain(
      `${TEOREMI}.enuncia-permanenza`,
      "Enuncia il teorema della permanenza del segno. Perché serve l’ipotesi l ≠ 0?",
      "Se il limite di f per x che tende a x0 è un numero l diverso da 0, allora esiste un intorno di x0 in cui, escluso al più x0, f(x) ha lo stesso segno di l. L’ipotesi l ≠ 0 è necessaria: f(x) = x ha limite 0 in x0 = 0 e in ogni intorno di 0 prende valori sia positivi sia negativi.",
      [
        ["ipotesi", "Il limite di f per x che tende a x0 è l, con l ≠ 0"],
        [
          "tesi",
          "Esiste un intorno di x0 in cui (escluso al più x0) f ha lo stesso segno di l",
        ],
      ],
      [
        [
          "controesempio",
          "Con l = 0 non vale: f(x) = x vicino a 0 cambia segno",
        ],
      ]
    ),
    explain(
      `${TEOREMI}.enuncia-confronto`,
      "Enuncia il teorema del confronto (dei due carabinieri) e fai un esempio.",
      "Siano h, f, g tre funzioni con h(x) ≤ f(x) ≤ g(x) in un intorno di x0, escluso al più x0. Se h e g hanno lo stesso limite l per x che tende a x0, allora anche f ha limite l. Esempio: −x² ≤ x² · sin(1/x) ≤ x², e sia −x² sia x² tendono a 0 per x che tende a 0. Quindi x² · sin(1/x) tende a 0.",
      [
        [
          "disuguaglianza",
          "h(x) ≤ f(x) ≤ g(x) in un intorno di x0, escluso al più x0",
        ],
        ["stesso-limite", "h e g hanno lo stesso limite l"],
        ["tesi", "Allora anche f ha limite l"],
      ],
      [
        [
          "esempio",
          "Un esempio corretto, come x² · sin(1/x) stretta tra −x² e x²",
        ],
        [
          "controesempio",
          "Se i limiti di h e g sono diversi non si conclude nulla: sin(1/x) sta tra −1 e 1 ma non ha limite in 0",
        ],
      ]
    ),
  ],
  lesson: [
    text(
      "Tre teoremi descrivono proprietà generali dei limiti. Sono scritti per x che tende a x0, ma valgono allo stesso modo per x che tende a +∞ o a −∞."
    ),
    text(
      "Teorema di unicità del limite. Se f ha limite l per x che tende a x0, allora questo limite è unico: f non può avere due limiti diversi."
    ),
    text(
      "Esempio d’uso: f(x) = |x|/x in x0 = 0 ha limite sinistro −1 e limite destro 1. Se il limite esistesse dovrebbe valere insieme −1 e 1, contro l’unicità. Quindi il limite in 0 non esiste."
    ),
    text(
      "Teorema della permanenza del segno. Se il limite di f per x che tende a x0 è un numero l ≠ 0, allora esiste un intorno di x0 in cui, escluso al più x0, f(x) ha lo stesso segno di l."
    ),
    text(
      "Esempio: x² − 3 tende a 1 per x che tende a 2, quindi vicino a 2 è positiva. Controesempio se l = 0: f(x) = x tende a 0 per x che tende a 0, e in ogni intorno di 0 ha valori positivi e negativi."
    ),
    text(
      "Teorema del confronto, detto dei due carabinieri. Siano h(x) ≤ f(x) ≤ g(x) in un intorno di x0, escluso al più x0. Se h e g hanno lo stesso limite l per x che tende a x0, allora anche f ha limite l."
    ),
    formula(
      "h(x) \\leq f(x) \\leq g(x), \\quad \\lim_{x \\to x_0} h(x) = \\lim_{x \\to x_0} g(x) = l \\ \\Rightarrow \\ \\lim_{x \\to x_0} f(x) = l"
    ),
    text(
      "Esempio: sin(1/x) sta sempre tra −1 e 1. Moltiplica per x²: −x² ≤ x² · sin(1/x) ≤ x². Le due funzioni esterne tendono a 0 per x che tende a 0. Quindi anche x² · sin(1/x) tende a 0."
    ),
    text(
      "Controesempio se i due limiti sono diversi: −1 ≤ sin(1/x) ≤ 1, ma i «carabinieri» −1 e 1 non hanno lo stesso limite. Il teorema non si applica, e infatti sin(1/x) non ha limite per x che tende a 0."
    ),
  ],
  title: "I teoremi sui limiti",
  unit: UNIT,
});

const continuita = theory({
  after: [SOSTITUZIONE, DEFINIZIONE],
  id: CONTINUITA,
  items: [
    recall(
      `${CONTINUITA}.uguale`,
      "f è continua in x0 se il limite di f per x che tende a x0 è uguale a che cosa?",
      "f(x0)",
      [
        "f di x0",
        "a f(x0)",
        "a f di x0",
        "il valore f(x0)",
        "al valore f(x0)",
        "il valore di f in x0",
        "al valore di f in x0",
        "al valore della funzione in x0",
        "il valore della funzione in x0",
      ]
    ),
    recall(
      `${CONTINUITA}.destra`,
      "Se solo il limite destro in x0 è uguale a f(x0), la funzione è continua in x0 da quale parte?",
      "destra",
      ["da destra", "a destra"]
    ),
    recall(
      `${CONTINUITA}.riparare`,
      "f(x) = x + 1 per x ≠ 1 e f(1) = 5. Quanto dovrebbe valere f(1) perché f sia continua in 1?",
      "2",
      ["due"]
    ),
    explain(
      `${CONTINUITA}.punto`,
      "Quando una funzione è continua in un punto x0?",
      "Una funzione f è continua in un punto x0 del suo dominio se il limite di f per x che tende a x0 esiste, è finito ed è uguale a f(x0). Servono quindi tre cose: f(x0) esiste, il limite esiste finito, i due valori coincidono. Esempio: x² è continua in 3 perché il limite è 9 e f(3) = 9.",
      [
        ["definizione", "Il limite di f per x che tende a x0 è uguale a f(x0)"],
        ["dominio", "x0 appartiene al dominio: f(x0) esiste"],
        ["finito", "Il limite esiste ed è finito"],
      ],
      [
        ["esempio", "Un esempio corretto di funzione continua in un punto"],
        [
          "controesempio",
          "Un esempio in cui il limite esiste ma è diverso da f(x0)",
        ],
      ]
    ),
    explain(
      `${CONTINUITA}.intervallo`,
      "Quando una funzione è continua in un intervallo chiuso [a; b]? Quali funzioni sono continue nel loro dominio?",
      "f è continua in [a; b] se è continua in ogni punto interno, continua da destra in a e continua da sinistra in b. Sono continue in tutto il loro dominio i polinomi, le funzioni razionali fratte, le radici, le funzioni esponenziali e logaritmiche, seno e coseno. Somma, prodotto, quoziente (dove il denominatore non è 0) e composizione di funzioni continue sono continue.",
      [
        ["interni", "Continua in ogni punto interno dell’intervallo"],
        ["estremi", "Continua da destra in a e da sinistra in b"],
        [
          "elementari",
          "Polinomi, razionali fratte, radici, esponenziali, logaritmi, seno e coseno sono continui nel loro dominio",
        ],
      ],
      [
        [
          "operazioni",
          "Somma, prodotto, quoziente con denominatore non nullo e composizione di funzioni continue sono continue",
        ],
      ]
    ),
  ],
  lesson: [
    text(
      "Idea: una funzione è continua se il suo grafico si disegna senza staccare la penna dal foglio. La definizione precisa usa il limite."
    ),
    text(
      "Definizione. Sia x0 un punto del dominio di f, che sia anche punto di accumulazione del dominio. f è continua in x0 se il limite di f per x che tende a x0 esiste, è finito ed è uguale a f(x0)."
    ),
    formula("\\lim_{x \\to x_0} f(x) = f(x_0)"),
    text(
      "Dentro ci sono tre richieste: f(x0) esiste; il limite per x che tende a x0 esiste ed è finito; i due numeri sono uguali. Se ne manca una, f non è continua in x0."
    ),
    text(
      "Esempio: f(x) = x² in x0 = 3. f(3) = 9 e il limite è 9: continua. Controesempio: f(x) = x + 1 per x ≠ 1 e f(1) = 5. Il limite in 1 è 2, ma f(1) = 5: non è continua in 1."
    ),
    text(
      "f è continua da destra in x0 se il limite destro è uguale a f(x0). È continua da sinistra se il limite sinistro è uguale a f(x0)."
    ),
    text(
      "f è continua in un intervallo se è continua in ogni suo punto. In un intervallo chiuso [a; b] agli estremi si chiede meno: continuità da destra in a e da sinistra in b."
    ),
    text(
      "Sono continue in tutto il loro dominio: i polinomi, le funzioni razionali fratte, le radici, le funzioni esponenziali e logaritmiche, seno e coseno."
    ),
    text(
      "Somma, differenza, prodotto e composizione di funzioni continue sono continue. Anche il quoziente, nei punti in cui il denominatore non è 0. Per questo nei limiti di queste funzioni basta sostituire."
    ),
  ],
  title: "La funzione continua",
  unit: UNIT,
});

const SPECIES =
  "Scrivi 1 se è di prima specie (salto), 2 se di seconda specie, 3 se di terza specie (eliminabile)";

/** The species of a discontinuity from its left and right limits. */
const speciesOf = (left: number, right: number): number => {
  if (!Number.isFinite(left) || !Number.isFinite(right)) {
    return 2;
  }

  if (left !== right) {
    return 1;
  }

  return 3;
};

/** The number that goes with each species: the jump, the sign of the right limit, the limit. */
const speciesWitness = (left: number, right: number): StepSpec => {
  const species = speciesOf(left, right);

  if (species === 1) {
    return ask(
      "Salto: valore assoluto di limite destro − limite sinistro",
      tidy(Math.abs(right - left))
    );
  }

  if (species === 2) {
    return ask(`Limite destro: ${SIDE_CODE}`, codeOf(right));
  }

  return ask("Valore del limite", tidy(left));
};

const breakExercise = (
  blocks: readonly Block[],
  at: number,
  left: number,
  right: number
): Exercise => ({
  prompt: [
    text(`Classifica il punto di discontinuità x = ${numberText(at)}.`),
    ...blocks,
  ],
  steps: [ask(SPECIES, speciesOf(left, right)), speciesWitness(left, right)],
});

const piecesBreak = (left: Poly, right: Poly, at: number): Exercise =>
  breakExercise(
    [formula(casesTex(polyTex(left), polyTex(right), at))],
    at,
    valueAt(left, at),
    valueAt(right, at)
  );

/** top/bottom at a zero of the bottom; with `shared`, both carry the factor (x − at). */
const ratioBreak = (
  top: Poly,
  bottom: Poly,
  at: number,
  shared: boolean
): Exercise =>
  breakExercise(
    [
      formula(
        `f(x) = ${fractionOf(
          polyTex(shared ? times([1, -at], top) : top),
          polyTex(shared ? times([1, -at], bottom) : bottom)
        )}`
      ),
    ],
    at,
    quotientAt(top, bottom, at, -1),
    quotientAt(top, bottom, at, 1)
  );

/** A function with a parameter k in its pieces: the exercise asks the k that makes it continuous. */
const tunedBreak = (
  leftTex: string,
  rightTex: string,
  at: number,
  left: (k: number) => number,
  right: (k: number) => number
): Exercise => {
  const k = (right(0) - left(0)) / (left(1) - left(0) - (right(1) - right(0)));

  return {
    prompt: [
      text(
        `Trova il valore di k per cui la funzione è continua in x = ${numberText(at)}.`
      ),
      formula(casesTex(leftTex, rightTex, at)),
    ],
    steps: [
      ask("k =", tidy(k)),
      ask(`Con questo k, f(${numberText(at)}) =`, tidy(right(k))),
    ],
  };
};

const discontinuita = skill({
  after: [CONTINUITA],
  contains: [
    [DESTRO_SINISTRO, 0.5],
    [ZERO_SU_ZERO, 0.4],
  ],
  example: {
    prompt: [
      text("Classifica i punti di discontinuità della funzione."),
      formula("f(x) = \\frac{x^{2} - 4}{x^{2} - 2x}"),
    ],
    steps: [
      [
        text(
          "Il denominatore x(x − 2) si annulla in 0 e in 2: sono i due punti da studiare. Scomponi e semplifica."
        ),
        formula(
          "\\frac{(x - 2)(x + 2)}{x(x - 2)} = \\frac{x + 2}{x} \\quad (x \\neq 2)"
        ),
      ],
      [
        text(
          "In x = 2 il limite è finito, ma f(2) non esiste: terza specie, eliminabile."
        ),
        formula("\\lim_{x \\to 2} \\frac{x + 2}{x} = \\frac{4}{2} = 2"),
      ],
      [
        text(
          "In x = 0 hai 2/0: il limite destro è +∞, il sinistro −∞. Seconda specie."
        ),
        formula(
          "\\lim_{x \\to 0^{+}} \\frac{x + 2}{x} = \\frac{2}{0^{+}} = +\\infty"
        ),
      ],
    ],
  },
  id: DISCONTINUITA,
  lesson: [
    text(
      "Un punto x0 in cui la funzione non è continua si chiama punto di discontinuità. Per classificarlo calcoli il limite sinistro e il limite destro in x0."
    ),
    text(
      "Prima specie (salto): i due limiti sono finiti ma diversi. Il salto è la loro distanza: il valore assoluto di limite destro meno limite sinistro."
    ),
    formula(
      `${casesTex("x + 1", "x + 4", 0)} \\qquad \\text{limiti } 1 \\text{ e } 4, \\ \\text{salto } 3`
    ),
    text(
      "Seconda specie: almeno uno dei due limiti è infinito, oppure non esiste. Esempio: 1/(x − 3) in x = 3, dove hai 1/0."
    ),
    text(
      "Terza specie (eliminabile): il limite per x che tende a x0 esiste ed è finito, ma f(x0) non esiste oppure è diverso dal limite."
    ),
    formula(
      "\\lim_{x \\to 1} \\frac{x^{2} - 1}{x - 1} = 2 \\qquad f(1) \\text{ non esiste}"
    ),
    text(
      "Si chiama eliminabile perché basta definire f(x0) uguale al limite e la funzione diventa continua."
    ),
    text(
      "Dove cercare: nei punti esclusi dal dominio e nei punti in cui una funzione a tratti cambia formula."
    ),
    text(
      "Negli esercizi con un parametro k imponi che limite sinistro, limite destro e f(x0) siano uguali. Viene un’equazione in k."
    ),
  ],
  needs: [DESTRO_SINISTRO, ZERO_SU_ZERO],
  problems: ramp(
    [
      piecesBreak([1, 1], [1, 3], 0),
      ratioBreak([1, 6], [1], 6, true),
      ratioBreak([1], [1, -3], 3, false),
      piecesBreak([1, 0, 0], [2, -5], 1),
      breakExercise(
        [
          formula("f(x) = 3x - 1 \\quad \\text{per } x \\neq 2"),
          text("In più f(2) = 0."),
        ],
        2,
        valueAt([3, -1], 2),
        valueAt([3, -1], 2)
      ),
      breakExercise(
        [formula("f(x) = \\frac{2|x + 1|}{x + 1}")],
        -1,
        2 * -1,
        2 * 1
      ),
      ratioBreak([1, 2], [1], 3, true),
      ratioBreak([1], [1, -2], -2, true),
      ratioBreak([1, -1], [1, -4, 3], 3, false),
      piecesBreak([1, -2, 3], [-1, 0, 6], 2),
      ratioBreak([1, -2], [1, 2], 2, true),
      tunedBreak(
        "kx + 3",
        "x^{2} + 1",
        2,
        (k) => k * 2 + 3,
        () => 2 ** 2 + 1
      ),
      tunedBreak(
        "x^{2} + k",
        "4x - 5",
        3,
        (k) => 3 ** 2 + k,
        () => 4 * 3 - 5
      ),
      tunedBreak(
        "kx^{2} - 1",
        "x + k",
        2,
        (k) => k * 2 ** 2 - 1,
        (k) => 2 + k
      ),
    ],
    same
  ),
  title: "I punti di discontinuità",
  unit: UNIT,
});

const teoremiContinue = theory({
  after: [CONTINUITA],
  id: TEOREMI_CONTINUE,
  items: [
    recall(
      `${TEOREMI_CONTINUE}.weierstrass`,
      "Quale teorema garantisce massimo e minimo assoluti a una funzione continua in [a; b]?",
      "Weierstrass",
      [
        "teorema di weierstrass",
        "di weierstrass",
        "il teorema di weierstrass",
        "weierstrass",
      ]
    ),
    recall(
      `${TEOREMI_CONTINUE}.chiuso`,
      "Nel teorema di Weierstrass l’intervallo deve essere limitato e…?",
      "chiuso",
      ["chiuso e limitato", "un intervallo chiuso"]
    ),
    recall(
      `${TEOREMI_CONTINUE}.segno`,
      "Nel teorema di esistenza degli zeri, che segno deve avere il prodotto f(a) · f(b)?",
      "negativo",
      [
        "segno negativo",
        "minore di zero",
        "minore di 0",
        "meno",
        "< 0",
        "<0",
        "negativa",
      ]
    ),
    recall(
      `${TEOREMI_CONTINUE}.quanti`,
      "Il teorema di esistenza degli zeri garantisce almeno quanti zeri in (a; b)?",
      "1",
      ["uno", "almeno uno", "almeno 1", "un solo zero", "uno zero"]
    ),
    explain(
      `${TEOREMI_CONTINUE}.enuncia-weierstrass`,
      "Enuncia il teorema di Weierstrass e mostra con un controesempio che le ipotesi servono.",
      "Se f è continua in un intervallo chiuso e limitato [a; b], allora f ha in [a; b] un massimo assoluto e un minimo assoluto. Se l’intervallo non è chiuso la tesi può cadere: f(x) = x in (0; 1) non ha né massimo né minimo, perché i valori 0 e 1 non vengono raggiunti.",
      [
        ["continua", "f è continua nell’intervallo"],
        ["intervallo", "L’intervallo [a; b] è chiuso e limitato"],
        ["tesi", "f ha massimo assoluto e minimo assoluto in [a; b]"],
      ],
      [
        [
          "controesempio",
          "Un controesempio corretto: intervallo aperto, intervallo illimitato oppure funzione non continua",
        ],
      ]
    ),
    explain(
      `${TEOREMI_CONTINUE}.enuncia-intermedi`,
      "Enuncia il teorema dei valori intermedi.",
      "Se f è continua in un intervallo chiuso e limitato [a; b], allora assume almeno una volta ogni valore compreso tra il suo minimo m e il suo massimo M. Esempio: x² in [−1; 2] assume tutti i valori da 0 a 4. Una funzione non continua può saltare dei valori.",
      [
        ["ipotesi", "f è continua in un intervallo chiuso e limitato [a; b]"],
        [
          "tesi",
          "f assume almeno una volta tutti i valori compresi tra il minimo e il massimo",
        ],
      ],
      [
        ["esempio", "Un esempio corretto"],
        [
          "controesempio",
          "Senza continuità non vale: una funzione con un salto non assume i valori intermedi",
        ],
      ]
    ),
    explain(
      `${TEOREMI_CONTINUE}.enuncia-zeri`,
      "Enuncia il teorema di esistenza degli zeri e fai un esempio.",
      "Se f è continua in un intervallo chiuso e limitato [a; b] e f(a) e f(b) hanno segno opposto, cioè f(a) · f(b) < 0, allora esiste almeno un punto c in (a; b) con f(c) = 0. Esempio: f(x) = x³ + x − 1 è continua in [0; 1], f(0) = −1 e f(1) = 1, quindi ha almeno uno zero tra 0 e 1. Senza continuità non vale: 1/x ha segni opposti in −1 e in 1 ma non si annulla mai.",
      [
        ["continua", "f è continua in [a; b], chiuso e limitato"],
        ["segni", "f(a) e f(b) hanno segno opposto: f(a) · f(b) < 0"],
        ["tesi", "Esiste almeno un c in (a; b) con f(c) = 0"],
      ],
      [
        ["esempio", "Un esempio corretto, con i due valori agli estremi"],
        ["almeno", "Lo zero non è per forza unico; lo è se f è anche monotona"],
        ["controesempio", "1/x in [−1; 1]: segni opposti ma nessuno zero"],
      ]
    ),
  ],
  lesson: [
    text(
      "Tre teoremi valgono per le funzioni continue in un intervallo chiuso e limitato [a; b]. Le ipotesi contano: se ne togli una, la conclusione può cadere."
    ),
    text(
      "Teorema di Weierstrass. Se f è continua in un intervallo chiuso e limitato [a; b], allora f ha in [a; b] un massimo assoluto e un minimo assoluto."
    ),
    text(
      "Esempio: f(x) = x² in [−1; 2] ha minimo 0, raggiunto in x = 0, e massimo 4, raggiunto in x = 2."
    ),
    text(
      "Controesempi. Intervallo non chiuso: f(x) = x in (0; 1) non ha né massimo né minimo, perché 0 e 1 non vengono raggiunti. Intervallo illimitato: f(x) = x in [0; +∞) non ha massimo. Funzione non continua: f(x) = 1/x per x ≠ 0 e f(0) = 0, in [−1; 1], è illimitata."
    ),
    text(
      "Teorema dei valori intermedi. Se f è continua in un intervallo chiuso e limitato [a; b], allora assume almeno una volta ogni valore compreso tra il suo minimo m e il suo massimo M."
    ),
    text(
      "Esempio: f(x) = x² in [−1; 2] assume tutti i valori da 0 a 4. Controesempio: la funzione che vale 0 per x < 1 e 2 per x ≥ 1, in [0; 2], non è continua e non assume mai il valore 1."
    ),
    text(
      "Teorema di esistenza degli zeri. Se f è continua in un intervallo chiuso e limitato [a; b] e f(a) e f(b) hanno segno opposto, cioè f(a) · f(b) < 0, allora esiste almeno un punto c in (a; b) con f(c) = 0."
    ),
    text(
      "Esempio: f(x) = x³ + x − 1 in [0; 1]. È continua, f(0) = −1 e f(1) = 1. Quindi ha almeno uno zero tra 0 e 1."
    ),
    text(
      "Controesempio: f(x) = 1/x ha f(−1) = −1 e f(1) = 1, ma non è continua in [−1; 1] e non si annulla mai. Senza continuità il teorema non vale."
    ),
    text(
      "Il teorema dice «almeno uno»: gli zeri possono essere di più. Se in più f è sempre crescente o sempre decrescente in [a; b], lo zero è unico."
    ),
  ],
  title: "I teoremi sulle funzioni continue",
  unit: UNIT,
});

/** The distinct numbers of a list, from the smallest. */
const distinct = (values: readonly number[]): readonly number[] =>
  values
    .filter((value, index) => values.indexOf(value) === index)
    .toSorted((first, second) => first - second);

/** The sign of top/bottom just to the right (side 1) or left (side −1) of a point. */
const signBeside = (
  top: Poly,
  bottom: Poly,
  at: number,
  side: number
): number => {
  const x = at + side * 1e-6;

  return Math.sign(valueAt(top, x) / valueAt(bottom, x));
};

/**
 * The vertical asymptotes of top / (extra · (x − r1)(x − r2)…): the roots of
 * the bottom that survive the simplification with the top.
 */
const verticalExercise = (
  top: Poly,
  roots: readonly number[],
  extra: Poly = [1]
): Exercise => {
  const bottom = times(extra, withRoots(1, roots));
  const candidates = distinct(roots);

  const asymptotes = candidates.filter(
    (root) => multiplicity(bottom, root) > multiplicity(top, root)
  );

  const count = ask(
    "Quanti asintoti verticali ha?",
    asymptotes.length,
    trapOf(OGNI_ZERO, candidates.length)
  );

  const first = asymptotes[0] ?? 0;
  const last = asymptotes.at(-1) ?? 0;

  const detail = (): readonly StepSpec[] => {
    if (asymptotes.length === 0) {
      return [];
    }

    if (asymptotes.length === 1) {
      return [
        ask("Asintoto verticale: x =", first),
        ask(
          `Limite da destra: ${SIDE_CODE}`,
          signBeside(top, bottom, first, 1)
        ),
        ask(
          `Limite da sinistra: ${SIDE_CODE}`,
          signBeside(top, bottom, first, -1)
        ),
      ];
    }

    return [
      ask("Asintoto più a sinistra: x =", first),
      ask("Asintoto più a destra: x =", last),
      ask(
        `Limite da destra nell’asintoto più a destra: ${SIDE_CODE}`,
        signBeside(top, bottom, last, 1)
      ),
    ];
  };

  return {
    prompt: [
      text("Studia gli asintoti verticali della funzione."),
      formula(`f(x) = ${fractionOf(polyTex(top), polyTex(bottom))}`),
    ],
    steps: [count, ...detail()],
  };
};

/** scale · ln(x − shift) + lift, which has the asymptote x = shift. */
const logExercise = (scale: number, shift: number, lift: number): Exercise => ({
  prompt: [
    text("Studia gli asintoti verticali della funzione."),
    formula(
      `f(x) = ${sumTex([
        [scale, `\\ln(${polyTex([1, -shift])})`],
        [lift, ""],
      ])}`
    ),
  ],
  steps: [
    ask("Quanti asintoti verticali ha?", 1),
    ask("Asintoto verticale: x =", shift),
    ask(`Limite da destra: ${SIDE_CODE}`, codeOf(scale * -INFINITE)),
  ],
});

const asintotiVerticali = skill({
  after: [DISCONTINUITA],
  contains: [
    [INFINITO, 0.5],
    [DOMINIO_FRATTE, 0.4],
  ],
  example: {
    prompt: [
      text("Trova gli asintoti verticali."),
      formula("f(x) = \\frac{x + 2}{x^{2} - x - 6}"),
    ],
    steps: [
      [
        text("Scomponi il denominatore: si annulla in −2 e in 3."),
        formula("x^{2} - x - 6 = (x - 3)(x + 2)"),
      ],
      [
        text(
          "In x = −2 si annulla anche il numeratore: forma 0/0. Semplifica. Il limite è finito, quindi lì non c’è asintoto."
        ),
        formula("\\lim_{x \\to -2} \\frac{1}{x - 3} = -\\frac{1}{5}"),
      ],
      [
        text(
          "In x = 3 hai 1/0: l’asintoto è x = 3. Da destra x − 3 è positivo, da sinistra è negativo."
        ),
        formula(
          "\\lim_{x \\to 3^{+}} f(x) = +\\infty \\qquad \\lim_{x \\to 3^{-}} f(x) = -\\infty"
        ),
      ],
    ],
  },
  id: ASINTOTI_VERTICALI,
  lesson: [
    text(
      "Un asintoto è una retta a cui il grafico si avvicina sempre di più. La retta verticale x = c è un asintoto verticale se, per x che tende a c da destra o da sinistra, la funzione tende a +∞ o a −∞. Basta un lato."
    ),
    formula(
      "\\lim_{x \\to c^{+}} f(x) = \\pm\\infty \\quad \\text{oppure} \\quad \\lim_{x \\to c^{-}} f(x) = \\pm\\infty"
    ),
    text(
      "Dove cercare: nei punti esclusi dal dominio. Per una funzione razionale fratta sono gli zeri del denominatore."
    ),
    text(
      "Esempio: f(x) = 1/(x − 3). In x = 3 hai 1/0. Da destra x − 3 è positivo: limite +∞. Da sinistra è negativo: limite −∞. La retta x = 3 è asintoto verticale."
    ),
    text(
      "Attenzione: uno zero del denominatore non è sempre un asintoto. Se lì si annulla anche il numeratore hai 0/0: prima semplifica, poi calcola il limite."
    ),
    formula(
      "\\lim_{x \\to 2} \\frac{x^{2} - 4}{x - 2} = \\lim_{x \\to 2} (x + 2) = 4"
    ),
    text(
      "Qui il limite è finito: in x = 2 il grafico ha solo un buco, nessun asintoto."
    ),
    text(
      "Anche il logaritmo ha un asintoto verticale. ln(x − a) tende a −∞ per x che tende ad a da destra: l’asintoto è x = a, sul bordo del dominio."
    ),
    text(
      "I segni dei due limiti dicono se accanto all’asintoto il grafico sale o scende. Servono per disegnare."
    ),
  ],
  misconceptions: [
    {
      answer: 1,
      description:
        "Conti come asintoto ogni zero del denominatore, anche dove la frazione si semplifica",
      id: OGNI_ZERO,
      note: "In x = 1 si annulla anche il numeratore: (x − 1)/(x² − 1) = 1/(x + 1), limite finito 1/2. L’unico asintoto verticale è x = −1.",
      question: "Quanti asintoti verticali ha f(x) = (x − 1)/(x² − 1)?",
      remedyTopicId: ZERO_SU_ZERO,
    },
  ],
  needs: [INFINITO, ZERO_SU_ZERO, DOMINIO_FRATTE],
  problems: ramp(
    [
      verticalExercise([1], [3]),
      verticalExercise([1, 1], [-2]),
      verticalExercise([5], [1, 1]),
      verticalExercise([1, 0, -4], [2]),
      verticalExercise([1, 0], [-3, 3]),
      verticalExercise([2, -1], [1, 4]),
      logExercise(1, 2, 0),
      verticalExercise([1, -3], [-3, 3]),
      verticalExercise([1, 0, 1], [], [1, 0, 4]),
      verticalExercise([-1, 0, 1], [0, 4]),
      verticalExercise([1, -1, -2], [-2, 2]),
      logExercise(-3, -1, 2),
      verticalExercise([1, 0, 2], [-2, 2], [-1]),
      verticalExercise([1, -2, 1], [0, 0, 1]),
    ],
    same
  ),
  title: "Asintoti verticali",
  unit: UNIT,
});

/** The horizontal asymptote of a quotient of polynomials, if it has one. */
const horizontalRational = (
  top: Poly,
  bottom: Poly,
  topTex?: string
): Exercise => {
  const outcome = quotientAtInfinity(top, bottom, 1);
  const gap = trimmed(top).length - trimmed(bottom).length;
  const leading = tidy((trimmed(top)[0] ?? 0) / (trimmed(bottom)[0] ?? 1));
  const exists = Number.isFinite(outcome);

  const count = ask(
    "Quanti asintoti orizzontali ha?",
    exists ? 1 : 0,
    trapOf(GRADI_DIVERSI, 1)
  );

  return {
    prompt: [
      text("Studia gli asintoti orizzontali della funzione."),
      formula(`f(x) = ${fractionOf(topTex ?? polyTex(top), polyTex(bottom))}`),
    ],
    steps: exists
      ? [
          count,
          ask(
            "Asintoto orizzontale: y =",
            outcome,
            trapOf(GRADI_DIVERSI, gap < 0 ? leading : undefined)
          ),
        ]
      : [count],
  };
};

/** scale · e^x + lift, or scale · e^(−x) + lift when it decays: one asymptote, on one side only. */
const horizontalExponential = (
  scale: number,
  lift: number,
  decays: boolean
): Exercise => ({
  prompt: [
    text("Studia gli asintoti orizzontali della funzione."),
    formula(
      `f(x) = ${sumTex([
        [scale, decays ? "e^{-x}" : "e^{x}"],
        [lift, ""],
      ])}`
    ),
  ],
  steps: [
    ask("Asintoto orizzontale: y =", lift),
    ask(
      "Da che parte vale? Scrivi 1 se per x che tende a +∞, −1 se per x che tende a −∞",
      decays ? 1 : -1
    ),
  ],
});

/** (a·e^x + b) / (c·e^x + d): two different asymptotes, one on each side. */
const horizontalTwoSided = (
  top: readonly [number, number],
  bottom: readonly [number, number]
): Exercise => ({
  prompt: [
    text(
      "La funzione ha due asintoti orizzontali diversi: uno per x che tende a −∞ e uno per x che tende a +∞."
    ),
    formula(
      `f(x) = ${fractionOf(
        sumTex([
          [top[0], "e^{x}"],
          [top[1], ""],
        ]),
        sumTex([
          [bottom[0], "e^{x}"],
          [bottom[1], ""],
        ])
      )}`
    ),
  ],
  steps: [
    ask("Asintoto per x che tende a −∞: y =", tidy(top[1] / bottom[1])),
    ask("Asintoto per x che tende a +∞: y =", tidy(top[0] / bottom[0])),
  ],
});

const asintotiOrizzontali = skill({
  after: [ASINTOTI_VERTICALI, FUNZIONE_ESPONENZIALE],
  contains: [[RAZIONALI_INFINITO, 0.6]],
  example: {
    prompt: [
      text("Trova l’asintoto orizzontale."),
      formula("f(x) = \\frac{2 - 6x^{2}}{3x^{2} + x}"),
    ],
    steps: [
      [
        text(
          "Serve il limite per x che tende a infinito. Guarda i gradi: sopra 2, sotto 2. Sono uguali."
        ),
      ],
      [
        text(
          "Con gradi uguali il limite è il rapporto dei coefficienti di x². Attenzione: sopra il coefficiente di x² è −6, non 2."
        ),
        formula(
          "\\lim_{x \\to \\pm\\infty} \\frac{2 - 6x^{2}}{3x^{2} + x} = \\frac{-6}{3} = -2"
        ),
      ],
      [
        text(
          "L’asintoto orizzontale è la retta y = −2, da tutte e due le parti."
        ),
        formula("y = -2"),
      ],
    ],
  },
  id: ASINTOTI_ORIZZONTALI,
  lesson: [
    text(
      "La retta orizzontale y = l è un asintoto orizzontale se la funzione tende al numero l per x che tende a +∞ oppure a −∞."
    ),
    formula(
      "\\lim_{x \\to +\\infty} f(x) = l \\quad \\text{oppure} \\quad \\lim_{x \\to -\\infty} f(x) = l"
    ),
    text(
      "Per una funzione razionale fratta guarda i gradi. Gradi uguali: y = rapporto dei coefficienti di grado più alto. Numeratore di grado più basso: y = 0, cioè l’asse x. Numeratore di grado più alto: nessun asintoto orizzontale."
    ),
    formula(
      "f(x) = \\frac{2x + 1}{x - 3}: \\ y = 2 \\qquad f(x) = \\frac{5}{x^{2} + 1}: \\ y = 0"
    ),
    text(
      "Per le razionali il limite a +∞ e quello a −∞ sono uguali: l’asintoto vale da tutte e due le parti. L’errore tipico è usare il rapporto dei coefficienti anche con gradi diversi."
    ),
    text(
      "Per altre funzioni le due parti si controllano separatamente. L’esponenziale di base e tende a 0 solo per x che tende a −∞: lì ha l’asintoto y = 0. A +∞ cresce senza limite."
    ),
    formula(
      "\\lim_{x \\to -\\infty} (e^{x} + 3) = 3 \\qquad \\lim_{x \\to +\\infty} (e^{-x} + 3) = 3"
    ),
    text(
      "Una funzione può avere due asintoti orizzontali diversi, uno per parte. Nell’esempio sotto, a −∞ l’esponenziale tende a 0 e resta 6/2. A +∞ comandano i termini con l’esponenziale e resta 2/1."
    ),
    formula(
      "f(x) = \\frac{2e^{x} + 6}{e^{x} + 2}: \\quad y = 3 \\ \\text{a } -\\infty, \\qquad y = 2 \\ \\text{a } +\\infty"
    ),
  ],
  misconceptions: [
    {
      answer: 0,
      description:
        "Usi il rapporto dei coefficienti come asintoto anche quando i gradi sono diversi",
      id: GRADI_DIVERSI,
      note: "Il rapporto dei coefficienti vale solo con gradi uguali. Qui il denominatore ha grado più alto: il limite è 0 e l’asintoto è y = 0.",
      question:
        "f(x) = (4x + 1)/(2x² + 3) ha un asintoto orizzontale y = l. Quanto vale l?",
      remedyTopicId: RAZIONALI_INFINITO,
    },
  ],
  needs: [RAZIONALI_INFINITO],
  problems: ramp(
    [
      horizontalRational([2, 1], [1, -3]),
      horizontalRational([5], [1, 1]),
      horizontalRational([1, 0, 1], [1, -2]),
      horizontalRational([3, 0, -1], [1, 0, 4]),
      horizontalRational([6, -5], [3, 0, 1]),
      horizontalExponential(1, 3, false),
      horizontalRational([-4, 0, 1], [2, 1, 0]),
      horizontalRational([1, 0, 0, -1], [5, 0, 2]),
      horizontalExponential(2, -1, true),
      horizontalRational([2, -1, 0], [1, 0, 0, 8]),
      horizontalRational([5, 3, 0], [2, 0, -8]),
      horizontalRational(times([3, -2], [1, 1]), [6, 0, -5], "(3x - 2)(x + 1)"),
      horizontalTwoSided([4, 3], [1, 1]),
      horizontalTwoSided([6, -2], [2, 4]),
    ],
    same
  ),
  title: "Asintoti orizzontali",
  unit: UNIT,
});

/** The oblique asymptote of top/bottom, read off the quotient of the division. */
const obliqueExercise = (
  top: Poly,
  bottom: Poly,
  withVertical = false
): Exercise => {
  const quotient = quotientOf(top, bottom);

  const vertical = withVertical
    ? [
        ask(
          "Asintoto verticale: x =",
          tidy(-(bottom[1] ?? 0) / (bottom[0] ?? 1)),
          { topicId: ASINTOTI_VERTICALI }
        ),
      ]
    : [];

  return {
    prompt: [
      text(
        withVertical
          ? "Trova l’asintoto verticale e l’asintoto obliquo y = mx + q."
          : "Trova l’asintoto obliquo y = mx + q."
      ),
      formula(`f(x) = ${fractionOf(polyTex(top), polyTex(bottom))}`),
    ],
    steps: [
      ...vertical,
      ask("m =", tidy(quotient[0] ?? 0)),
      ask("q =", tidy(quotient[1] ?? 0)),
    ],
  };
};

const asintotiObliqui = skill({
  after: [ASINTOTI_ORIZZONTALI],
  contains: [[DIVISIONE_POLINOMI, 0.4]],
  example: {
    prompt: [
      text("Trova l’asintoto obliquo y = mx + q."),
      formula("f(x) = \\frac{2x^{2} - 3x + 4}{x - 1}"),
    ],
    steps: [
      [
        text(
          "Il numeratore ha grado 2, il denominatore grado 1: c’è un asintoto obliquo. Calcola m: dividi per x e guarda i coefficienti di x²."
        ),
        formula(
          "m = \\lim_{x \\to \\infty} \\frac{2x^{2} - 3x + 4}{x^{2} - x} = 2"
        ),
      ],
      [
        text(
          "Calcola q: togli 2x dalla funzione e fai il denominatore comune."
        ),
        formula(
          "f(x) - 2x = \\frac{2x^{2} - 3x + 4 - 2x(x - 1)}{x - 1} = \\frac{-x + 4}{x - 1}"
        ),
      ],
      [
        text("Gradi uguali: il limite è −1/1."),
        formula("q = \\lim_{x \\to \\infty} \\frac{-x + 4}{x - 1} = -1"),
      ],
      [
        text(
          "Controllo con la divisione: il quoziente è 2x − 1, il resto è 3."
        ),
        formula("y = 2x - 1"),
      ],
    ],
  },
  id: ASINTOTI_OBLIQUI,
  lesson: [
    text(
      "Se per x che tende a infinito la funzione tende a infinito, non c’è asintoto orizzontale. Può esserci però una retta inclinata a cui il grafico si avvicina: l’asintoto obliquo y = mx + q."
    ),
    formula(
      "m = \\lim_{x \\to \\infty} \\frac{f(x)}{x} \\qquad q = \\lim_{x \\to \\infty} \\left[f(x) - mx\\right]"
    ),
    text(
      "L’asintoto obliquo esiste se m è un numero finito diverso da 0 e anche q è un numero finito. Prima calcoli m, poi q."
    ),
    text(
      "Per una funzione razionale fratta c’è asintoto obliquo solo quando il grado del numeratore supera di 1 quello del denominatore."
    ),
    text(
      "In questo caso c’è una scorciatoia: fai la divisione tra polinomi. Il quoziente è proprio mx + q. Il resto diviso il denominatore tende a 0 e non conta."
    ),
    formula(
      "\\frac{x^{2} + 2x + 5}{x} = x + 2 + \\frac{5}{x} \\qquad y = x + 2"
    ),
    text(
      "Con le due formule viene lo stesso. m è il limite di (x² + 2x + 5)/x², cioè 1. q è il limite di (2x + 5)/x, cioè 2."
    ),
    text(
      "Asintoto orizzontale e asintoto obliquo non stanno insieme dalla stessa parte: se c’è l’uno, non c’è l’altro."
    ),
  ],
  needs: [RAZIONALI_INFINITO, DIVISIONE_POLINOMI],
  problems: ramp(
    [
      obliqueExercise([1, 0, 1], [1, 0]),
      obliqueExercise([1, 3, 1], [1, 0]),
      obliqueExercise([2, 0, 1], [1, -1]),
      obliqueExercise([1, -4, 5], [1, -2]),
      obliqueExercise([1, 2, 0], [1, 1]),
      obliqueExercise([3, -1, 2], [1, 2], true),
      obliqueExercise([1, 0, -5], [2, 4], true),
      obliqueExercise([4, 0, 1], [2, -1], true),
      obliqueExercise([-1, 3, 0], [1, 1], true),
      obliqueExercise([1, 0, 0, 0], [1, 0, -1]),
      obliqueExercise([6, -5, 0], [2, 1], true),
      obliqueExercise([2, -1, 0, 3], [1, 0, 1]),
      obliqueExercise([1, 2, 0, -1], [1, 0, -4]),
    ],
    same
  ),
  title: "Asintoti obliqui",
  unit: UNIT,
});

/** In how many of the intervals cut by zeros and poles top/bottom is positive. */
const positiveIntervals = (
  top: Poly,
  bottom: Poly,
  cuts: readonly number[]
): number => {
  const sorted = distinct(cuts);

  const probes = [
    (sorted[0] ?? 0) - 1,
    ...sorted.slice(1).map((cut, index) => (cut + (sorted[index] ?? cut)) / 2),
    (sorted.at(-1) ?? 0) + 1,
  ];

  return probes.filter((x) => valueAt(top, x) / valueAt(bottom, x) > 0).length;
};

const SKETCH = "Raccogli i dati per il grafico probabile della funzione.";

/** scale · (x − zero) / (x − pole): one vertical and one horizontal asymptote. */
const sketchSimple = (scale: number, zero: number, pole: number): Exercise => {
  const top = withRoots(scale, [zero]);
  const bottom = withRoots(1, [pole]);

  return {
    prompt: [
      text(SKETCH),
      formula(`f(x) = ${fractionOf(polyTex(top), polyTex(bottom))}`),
    ],
    steps: [
      ask("Asintoto verticale: x =", pole, { topicId: ASINTOTI_VERTICALI }),
      ask("Zero della funzione: x =", zero, { topicId: ZERI }),
      ask("Asintoto orizzontale: y =", quotientAtInfinity(top, bottom, 1), {
        topicId: ASINTOTI_ORIZZONTALI,
      }),
      ask(
        "In quanti intervalli f(x) è positiva?",
        positiveIntervals(top, bottom, [zero, pole]),
        { topicId: SEGNO }
      ),
    ],
  };
};

/** scale · (x − z1)… / ((x − p1)(x − p2)): two vertical asymptotes and a horizontal one. */
const sketchTwoPoles = (
  scale: number,
  zeros: readonly number[],
  poles: readonly [number, number]
): Exercise => {
  const top = withRoots(scale, zeros);
  const bottom = withRoots(1, poles);

  return {
    prompt: [
      text(SKETCH),
      formula(`f(x) = ${fractionOf(polyTex(top), polyTex(bottom))}`),
    ],
    steps: [
      ask("Asintoto verticale più a sinistra: x =", Math.min(...poles), {
        topicId: ASINTOTI_VERTICALI,
      }),
      ask("Asintoto verticale più a destra: x =", Math.max(...poles), {
        topicId: ASINTOTI_VERTICALI,
      }),
      ask("Asintoto orizzontale: y =", quotientAtInfinity(top, bottom, 1), {
        topicId: ASINTOTI_ORIZZONTALI,
      }),
      ask(
        "In quanti intervalli f(x) è positiva?",
        positiveIntervals(top, bottom, [...zeros, ...poles]),
        { topicId: SEGNO }
      ),
    ],
  };
};

/** A quadratic over (x − pole): a vertical and an oblique asymptote. */
const sketchOblique = (top: Poly, pole: number): Exercise => {
  const bottom = withRoots(1, [pole]);
  const quotient = quotientOf(top, bottom);

  return {
    prompt: [
      text(SKETCH),
      formula(`f(x) = ${fractionOf(polyTex(top), polyTex(bottom))}`),
    ],
    steps: [
      ask("Asintoto verticale: x =", pole, { topicId: ASINTOTI_VERTICALI }),
      ask("Asintoto obliquo y = mx + q: m =", tidy(quotient[0] ?? 0), {
        topicId: ASINTOTI_OBLIQUI,
      }),
      ask("q =", tidy(quotient[1] ?? 0), { topicId: ASINTOTI_OBLIQUI }),
      ask(
        "Intersezione con l’asse y: y =",
        tidy(valueAt(top, 0) / valueAt(bottom, 0)),
        { topicId: ZERI }
      ),
    ],
  };
};

const graficoProbabile = skill({
  contains: [
    [ASINTOTI_VERTICALI, 0.6],
    [ASINTOTI_ORIZZONTALI, 0.6],
    [ASINTOTI_OBLIQUI, 0.4],
    [SEGNO, 0.4],
  ],
  example: {
    prompt: [text(SKETCH), formula("f(x) = \\frac{x - 1}{x^{2} - 4}")],
    steps: [
      [
        text(
          "Dominio: il denominatore si annulla in −2 e in 2. Il numeratore lì non è 0: due asintoti verticali."
        ),
        formula("x = -2 \\qquad x = 2"),
      ],
      [
        text(
          "Zero: x = 1. Asse y: f(0) = −1/(−4) = 1/4. Asintoto orizzontale: il grado sopra è più basso."
        ),
        formula("y = 0"),
      ],
      [
        text(
          "Segno: i punti −2, 1, 2 dividono la retta in quattro intervalli. Prova un valore in ciascuno."
        ),
        formula(
          "f(-3) = -\\frac{4}{5} \\qquad f(0) = \\frac{1}{4} \\qquad f(1{,}5) = -\\frac{2}{7} \\qquad f(3) = \\frac{2}{5}"
        ),
      ],
      [
        text(
          "La funzione è positiva in due intervalli: tra −2 e 1, e dopo 2. Nelle altre zone il grafico sta sotto l’asse x."
        ),
      ],
    ],
  },
  id: GRAFICO_PROBABILE,
  lesson: [
    text(
      "Il grafico probabile è uno schizzo del grafico fatto senza derivate. Mette insieme quattro informazioni che sai già trovare: dominio, intersezioni con gli assi, segno, asintoti."
    ),
    formula("f(x) = \\frac{2x - 2}{x - 3}"),
    text(
      "Dominio: x ≠ 3. Intersezioni: lo zero è x = 1, e sull’asse y trovi f(0) = 2/3."
    ),
    text(
      "Segno: il numeratore è positivo per x > 1, il denominatore per x > 3. La funzione è positiva per x < 1 e per x > 3: due intervalli. È negativa tra 1 e 3."
    ),
    text(
      "Asintoti: verticale x = 3, perché in 3 hai 4/0. Orizzontale y = 2, perché i gradi sono uguali e 2/1 = 2."
    ),
    text(
      "Sul foglio: cancelli le zone dove il grafico non può stare, segni zeri e asintoti, poi unisci. Vicino a x = 3 il segno dice il verso: negativa a sinistra, quindi scende a −∞; positiva a destra, quindi sale a +∞."
    ),
    text(
      "Per contare gli intervalli in cui la funzione è positiva, dividi la retta con gli zeri e i punti esclusi dal dominio. Poi guarda il segno in ogni pezzo."
    ),
    text(
      "Se il numeratore ha un grado in più del denominatore, al posto dell’asintoto orizzontale cerca quello obliquo."
    ),
  ],
  needs: [
    ASINTOTI_VERTICALI,
    ASINTOTI_ORIZZONTALI,
    ASINTOTI_OBLIQUI,
    SEGNO,
    ZERI,
  ],
  problems: ramp(
    [
      sketchSimple(1, 2, 5),
      sketchSimple(2, -2, 1),
      sketchSimple(-1, 3, -2),
      sketchSimple(3, 2, -4),
      sketchSimple(-2, 0.5, 3),
      sketchTwoPoles(1, [0], [-2, 2]),
      sketchOblique([1, 0, -3], 2),
      sketchTwoPoles(1, [-1, 1], [-3, 3]),
      sketchTwoPoles(2, [3], [-1, 2]),
      sketchOblique([1, -2, 4], -1),
      sketchTwoPoles(-1, [0, 4], [1, 3]),
      sketchOblique([2, -1, -4], -2),
      sketchTwoPoles(3, [-2, 2], [-1, 1]),
    ],
    same
  ),
  title: "Il grafico probabile",
  unit: UNIT,
});

export const limiti = [
  intorni,
  concetto,
  definizione,
  destroSinistro,
  sostituzione,
  infinito,
  polinomiInfinito,
  razionaliInfinito,
  zeroSuZero,
  zeroSuZeroRadici,
  notevoli,
  gerarchia,
  teoremi,
  continuita,
  discontinuita,
  teoremiContinue,
  asintotiVerticali,
  asintotiOrizzontali,
  asintotiObliqui,
  graficoProbabile,
];
