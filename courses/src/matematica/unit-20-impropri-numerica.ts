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
import type { StepSpec } from "./build.ts";

/**
 * Unit 20: improper integrals and numerical integration. The first half
 * decides whether an integral over an unbounded interval, or of an unbounded
 * function, converges, and finds its value. The second half approximates a
 * definite integral with rectangles, trapezoids and parabolas.
 */

const UNIT = "Integrali impropri e integrazione numerica";

const DEFINIZIONE = "mat.imp.definizione";
const ILLIMITATO = "mat.imp.illimitato";
const POTENZE = "mat.imp.potenze";
const RETTA_REALE = "mat.imp.retta-reale";
const DISCONTINUITA = "mat.imp.discontinuita";
const RETTANGOLI = "mat.imp.rettangoli";
const TRAPEZI = "mat.imp.trapezi";
const PARABOLE = "mat.imp.parabole";

const FORMULA_FONDAMENTALE = "mat.def.formula-fondamentale";
const INTEGRALE_DEFINITO = "mat.def.definizione";
const TRAPEZOIDE = "mat.def.trapezoide";
const PARI_DISPARI = "mat.def.pari-dispari";
const LIMITE_INFINITO = "mat.lim.infinito";
const LIMITE_LATERALE = "mat.lim.destro-sinistro";
const GERARCHIA = "mat.lim.gerarchia";
const CALCOLARE_F = "mat.fn.concetto";
const ESPONENTE_RAZIONALE = "mat.k.esponente-razionale";
const INT_POTENZE_NEGATIVE = "mat.int.potenze-negative";
const INT_UNO_SU_X = "mat.int.uno-su-x";
const INT_ELEMENTARI = "mat.int.elementari";
const INT_COMPOSTE_POTENZA = "mat.int.composte-potenza";
const INT_COMPOSTE_LOGARITMO = "mat.int.composte-logaritmo";
const INT_COMPOSTE_ESPONENZIALE = "mat.int.composte-esponenziale";
const INT_PARTI = "mat.int.parti";

const TENDE_A_ZERO = "mat.imp.illimitato.tende-a-zero";
const CASI_SCAMBIATI = "mat.imp.potenze.casi-scambiati";
const LIMITE_SIMMETRICO = "mat.imp.retta-reale.limite-simmetrico";
const VALORE_FORMALE = "mat.imp.discontinuita.valore-formale";
const LATO_SBAGLIATO = "mat.imp.rettangoli.lato";
const N_AL_POSTO_DI_H = "mat.imp.rettangoli.n-per-h";
const ESTREMI_INTERI = "mat.imp.trapezi.estremi-interi";
const PESI_SCAMBIATI = "mat.imp.parabole.pesi-scambiati";

const CODE = "Scrivi 1 se converge, 0 se diverge";

const INFINITE = Number.POSITIVE_INFINITY;

/**
 * Removes floating-point noise: a value within a billionth of a multiple of
 * 1/300 becomes that multiple. Any other value is left as it is, so an
 * unfriendly result still shows up in the check.
 */
const tidy = (value: number): number => {
  if (!Number.isFinite(value)) {
    return value;
  }

  const snapped = Math.round(value * 300) / 300 + 0;

  return Math.abs(snapped - value) < 1e-9 ? snapped : value;
};

const sumOf = (values: readonly number[]): number => {
  let total = 0;

  for (const value of values) {
    total += value;
  }

  return total;
};

/** A number inside a sentence, with the typographic minus sign. */
const inWords = (value: number): string => String(value).replace("-", "−");

/**
 * A function to integrate together with one of its primitives. The primitive
 * also answers at +∞ and −∞ and at the point where the function is unbounded:
 * there it gives the limit, from the right when `side` is 1 and from the left
 * when `side` is −1.
 */
interface Integrand {
  readonly tex: string;
  readonly primitive: (x: number, side: number) => number;
  /** The primitive as a formula to type; absent when it is not asked. */
  readonly typed?: string;
  /** The topic that taught how to find this primitive. */
  readonly topicId?: string;
  /** True when the results are multiples of π and the multiple is asked. */
  readonly inPi?: boolean;
}

const scaleTex = (scale: number): string => (scale === 1 ? "" : String(scale));

/** A number in front of a typed formula: 1 disappears, −1 leaves only the sign. */
const times = (coefficient: number, body: string): string => {
  if (coefficient === 1) {
    return body;
  }

  return coefficient === -1 ? `-${body}` : `${coefficient}*${body}`;
};

/** A typed formula times top/bottom, written without decimals. */
const timesRatio = (top: number, bottom: number, body: string): string =>
  Number.isInteger(top / bottom)
    ? times(top / bottom, body)
    : `${times(top, body)}/${bottom}`;

/** scale / (x − centre)^exponent, with a whole exponent. */
const power = (scale: number, exponent: number, centre = 0): Integrand => {
  const base = centre === 0 ? "x" : `(x - ${centre})`;
  const bottom = exponent === 1 ? base : `${base}^{${exponent}}`;
  const tex = `\\frac{${scale}}{${bottom}}`;

  if (exponent === 1) {
    return {
      primitive: (x) => scale * Math.log(Math.abs(x - centre)),
      tex,
      topicId: centre === 0 ? INT_UNO_SU_X : INT_COMPOSTE_LOGARITMO,
      typed: times(scale, centre === 0 ? "ln(x)" : `ln(abs(x-${centre}))`),
    };
  }

  const rest = exponent - 1;
  const typedBase = centre === 0 ? "x" : `(x-${centre})`;
  const raised = rest === 1 ? typedBase : `${typedBase}^${rest}`;

  return {
    primitive: (x, side) =>
      x === centre
        ? -scale * side ** rest * INFINITE
        : -scale / (rest * (x - centre) ** rest),
    tex,
    topicId: centre === 0 ? INT_POTENZE_NEGATIVE : INT_COMPOSTE_POTENZA,
    typed: Number.isInteger(scale / rest)
      ? `-${scale / rest}/${raised}`
      : `-${scale}/(${rest}*${raised})`,
  };
};

/** scale / √(x − centre) when `direction` is 1, scale / √(centre − x) when it is −1. */
const inverseRoot = (
  scale: number,
  centre: number,
  direction: number
): Integrand => {
  const shifted = direction === 1 ? `x-${centre}` : `${centre}-x`;
  const inside = centre === 0 ? "x" : shifted;

  return {
    primitive: (x) =>
      2 * scale * direction * Math.sqrt(direction * (x - centre)),
    tex: `\\frac{${scale}}{\\sqrt{${inside.replace("-", " - ")}}}`,
    topicId: centre === 0 ? INT_POTENZE_NEGATIVE : INT_COMPOSTE_POTENZA,
    typed: times(2 * scale * direction, `sqrt(${inside})`),
  };
};

/** 1 / ∛x when `inside` is 1, 1 / ∛(x²) when it is 2. Defined for negative x too. */
const inverseCubeRoot = (inside: 1 | 2): Integrand =>
  inside === 1
    ? {
        primitive: (x) => 1.5 * Math.cbrt(x) ** 2,
        tex: "\\frac{1}{\\sqrt[3]{x}}",
        topicId: INT_POTENZE_NEGATIVE,
        typed: "3/2*x^(2/3)",
      }
    : {
        primitive: (x) => 3 * Math.cbrt(x),
        tex: "\\frac{1}{\\sqrt[3]{x^{2}}}",
        topicId: INT_POTENZE_NEGATIVE,
        typed: "3*x^(1/3)",
      };

const rateTex = (rate: number): string => {
  if (rate === 1) {
    return "x";
  }

  return rate === -1 ? "-x" : `${rate}x`;
};

/** scale · e^(rate · x). */
const exponential = (scale: number, rate: number): Integrand => ({
  primitive: (x) => (scale / rate) * Math.exp(rate * x),
  tex: `${scaleTex(scale)}e^{${rateTex(rate)}}`,
  topicId: rate === 1 ? INT_ELEMENTARI : INT_COMPOSTE_ESPONENZIALE,
  typed: timesRatio(scale, rate, `e^(${rateTex(rate)})`),
});

/** scale · x · e^(−x²). */
const bellSlope = (scale: number): Integrand => ({
  primitive: (x) => (-scale / 2) * Math.exp(-(x ** 2)),
  tex: `${scaleTex(scale)}x\\,e^{-x^{2}}`,
  topicId: INT_COMPOSTE_ESPONENZIALE,
  typed: timesRatio(-scale, 2, "e^(-x^2)"),
});

/** scale / (x² + width²), whose primitive is an arctangent. */
const arctangent = (scale: number, width = 1): Integrand => ({
  inPi: true,
  primitive: (x) => (scale / width) * Math.atan(x / width),
  tex: `\\frac{${scale}}{x^{2} + ${width ** 2}}`,
  typed: timesRatio(
    scale,
    width,
    width === 1 ? "arctan(x)" : `arctan(x/${width})`
  ),
});

/** 2x / (x² + 1): the top is the derivative of the bottom. */
const logarithmicRatio: Integrand = {
  primitive: (x) => Math.log(x ** 2 + 1),
  tex: "\\frac{2x}{x^{2} + 1}",
  topicId: INT_COMPOSTE_LOGARITMO,
  typed: "ln(x^2+1)",
};

/** scale · x / (x² + 1)². */
const squaredRatio = (scale: number): Integrand => ({
  primitive: (x) => -scale / (2 * (x ** 2 + 1)),
  tex: `\\frac{${scaleTex(scale)}x}{(x^{2} + 1)^{2}}`,
  topicId: INT_COMPOSTE_POTENZA,
  typed: Number.isInteger(scale / 2)
    ? `-${scale / 2}/(x^2+1)`
    : `-${scale}/(2*(x^2+1))`,
});

/** 1 / (x · ln²x), for x > 1. */
const inverseLogSquared: Integrand = {
  primitive: (x) => -1 / Math.log(x),
  tex: "\\frac{1}{x \\ln^{2} x}",
  topicId: INT_COMPOSTE_POTENZA,
  typed: "-1/ln(x)",
};

/** ln x, unbounded near 0. Its primitive x·ln x − x tends to 0 there. */
const naturalLog: Integrand = {
  primitive: (x) => (x === 0 ? 0 : x * Math.log(x) - x),
  tex: "\\ln x",
  topicId: INT_PARTI,
  typed: "x*ln(x)-x",
};

/** x^exponent with an odd whole exponent: an odd function that grows without bound. */
const oddPower = (exponent: number): Integrand => ({
  primitive: (x) => x ** (exponent + 1) / (exponent + 1),
  tex: exponent === 1 ? "x" : `x^{${exponent}}`,
});

/** e^(−|x|), with a primitive that is continuous in 0. */
const twoSidedExponential: Integrand = {
  primitive: (x) => (x < 0 ? Math.exp(x) : 2 - Math.exp(-x)),
  tex: "e^{-|x|}",
};

/** e^x / (e^x + 1)². */
const logisticSlope: Integrand = {
  primitive: (x) => -1 / (Math.exp(x) + 1),
  tex: "\\frac{e^{x}}{(e^{x} + 1)^{2}}",
};

/**
 * An improper integral. `cuts` are the inner points where it is split: a
 * point where the function is unbounded, or 0 for the whole real line.
 */
interface Improper {
  readonly fn: Integrand;
  readonly from: number;
  readonly to: number;
  readonly cuts?: readonly number[];
}

/** The integral over each piece; a piece that diverges is not a finite number. */
const piecesOf = (entry: Improper): readonly number[] => {
  const marks = [entry.from, ...(entry.cuts ?? []), entry.to];

  return marks
    .slice(1)
    .map((end, index) =>
      tidy(
        entry.fn.primitive(end, -1) -
          entry.fn.primitive(marks[index] ?? entry.from, 1)
      )
    );
};

const converges = (entry: Improper): boolean =>
  piecesOf(entry).every((piece) => Number.isFinite(piece));

const codeOf = (entry: Improper): number => (converges(entry) ? 1 : 0);

/** The value asked for one piece: the integral, or its multiple of π. */
const asked = (fn: Integrand, value: number): number =>
  tidy(fn.inPi === true ? value / Math.PI : value);

const boundTex = (bound: number): string => {
  if (bound === INFINITE) {
    return "+\\infty";
  }

  if (bound === -INFINITE) {
    return "-\\infty";
  }

  return bound === Math.E ? "e" : String(bound);
};

const integralTex = (entry: Improper): string =>
  `\\int_{${boundTex(entry.from)}}^{${boundTex(entry.to)}} ${entry.fn.tex} \\, dx`;

/**
 * One problem on an improper integral. A `decide` problem asks only whether
 * the integral converges. A `value` problem says that it converges and asks
 * the value. `slip` names the misconception that answers «converges» to a
 * divergent integral.
 */
interface Exercise extends Improper {
  readonly kind: "decide" | "value";
  readonly slip?: string;
}

const trapOf = (misconceptionId: string | undefined, value: number) =>
  misconceptionId === undefined ? {} : { trap: { misconceptionId, value } };

const primitiveStep = (fn: Integrand): readonly StepSpec[] =>
  fn.typed === undefined
    ? []
    : [
        askFormula(
          "Primitiva F(x), senza + c",
          fn.typed,
          fn.topicId === undefined ? {} : { topicId: fn.topicId }
        ),
      ];

const PI_NOTE = "Il risultato ha la forma k · π: scrivi il numero k.";

/** The steps for an integral that is improper only at one end. */
const endSteps = (entry: Exercise): readonly StepSpec[] => {
  if (entry.kind === "decide") {
    return [
      ...primitiveStep(entry.fn),
      ask(CODE, codeOf(entry), trapOf(entry.slip, 1)),
    ];
  }

  return [
    ...primitiveStep(entry.fn),
    ask(
      entry.fn.inPi === true ? "k =" : "Valore dell’integrale",
      asked(entry.fn, sumOf(piecesOf(entry)))
    ),
  ];
};

/** The steps for a function that is unbounded at a point inside the interval. */
const innerSteps = (entry: Exercise, cut: number): readonly StepSpec[] => {
  if (entry.kind === "decide") {
    return [
      ask("Punto in cui la funzione non è definita: x =", cut),
      ask(CODE, codeOf(entry), trapOf(entry.slip, 1)),
    ];
  }

  const pieces = piecesOf(entry);

  return [
    ask(
      `Integrale da ${inWords(entry.from)} a ${inWords(cut)}`,
      pieces[0] ?? Number.NaN
    ),
    ask(
      `Integrale da ${inWords(cut)} a ${inWords(entry.to)}`,
      pieces[1] ?? Number.NaN
    ),
    ask("Valore dell’integrale", sumOf(pieces)),
  ];
};

const taskOf = (entry: Exercise): string => {
  if (entry.kind === "decide") {
    return entry.cuts === undefined
      ? "Trova una primitiva, poi stabilisci se l’integrale converge o diverge."
      : "Stabilisci se l’integrale converge o diverge.";
  }

  if (entry.cuts !== undefined) {
    return "L’integrale converge. Spezzalo nel punto in cui la funzione non è definita e calcola il valore.";
  }

  return entry.fn.inPi === true
    ? `L’integrale converge. Calcola il valore. ${PI_NOTE}`
    : "L’integrale converge. Calcola il valore.";
};

const improperProblems = (entries: readonly Exercise[]) =>
  ramp(entries, (entry) => {
    const cut = entry.cuts?.[0];

    return {
      prompt: [text(taskOf(entry)), formula(integralTex(entry))],
      steps: cut === undefined ? endSteps(entry) : innerSteps(entry, cut),
    };
  });

const definizione = theory({
  after: [FORMULA_FONDAMENTALE, LIMITE_INFINITO],
  id: DEFINIZIONE,
  items: [
    recall(
      `${DEFINIZIONE}.convergente`,
      "Come si dice un integrale improprio quando il limite che lo definisce è un numero finito?",
      "convergente",
      [
        "converge",
        "integrale convergente",
        "un integrale convergente",
        "è convergente",
      ]
    ),
    recall(
      `${DEFINIZIONE}.divergente`,
      "Come si dice un integrale improprio quando il limite che lo definisce è infinito?",
      "divergente",
      [
        "diverge",
        "integrale divergente",
        "un integrale divergente",
        "è divergente",
      ]
    ),
    recall(
      `${DEFINIZIONE}.indeterminato`,
      "Come si dice un integrale improprio quando il limite che lo definisce non esiste?",
      "indeterminato",
      [
        "integrale indeterminato",
        "un integrale indeterminato",
        "è indeterminato",
        "indeterminata",
      ]
    ),
    recall(
      `${DEFINIZIONE}.esempio`,
      "Quanto vale l’integrale di 1/x² da 1 a +∞?",
      "1",
      ["uno", "vale 1", "+1"]
    ),
    explain(
      `${DEFINIZIONE}.tipi`,
      "Che cos’è un integrale improprio? Quali sono i due tipi?",
      "L’integrale definito richiede una funzione continua su un intervallo chiuso e limitato. Quando una di queste condizioni manca si parla di integrale improprio, o generalizzato. Nel primo tipo l’intervallo è illimitato, per esempio [a; +∞). Nel secondo tipo l’intervallo è limitato ma la funzione è illimitata vicino a un punto, che può essere un estremo o un punto interno. In tutti e due i casi l’integrale si definisce come limite di integrali definiti ordinari.",
      [
        [
          "condizioni",
          "L’integrale definito ordinario richiede f continua su un intervallo chiuso e limitato",
        ],
        ["primo-tipo", "Primo tipo: l’intervallo di integrazione è illimitato"],
        [
          "secondo-tipo",
          "Secondo tipo: la funzione è illimitata vicino a un punto dell’intervallo",
        ],
      ],
      [
        [
          "limite",
          "In tutti e due i casi l’integrale è definito come limite di integrali definiti",
        ],
        [
          "numero-finito",
          "I punti di discontinuità devono essere in numero finito",
        ],
      ]
    ),
    explain(
      `${DEFINIZIONE}.illimitato`,
      "Definisci l’integrale di f su [a; +∞). Quando è convergente, divergente, indeterminato?",
      "Sia f continua su [a; +∞). Si integra da a a un punto t maggiore di a, poi si fa il limite per t che tende a +∞. Se il limite esiste ed è finito, l’integrale è convergente e vale quel limite. Se il limite è infinito, l’integrale è divergente. Se il limite non esiste, l’integrale è indeterminato. Esempio: l’integrale di 1/x² su [1; +∞) è il limite di 1 − 1/t, quindi converge e vale 1.",
      [
        [
          "definizione",
          "L’integrale su [a; +∞) è il limite per t che tende a +∞ dell’integrale da a a t",
        ],
        ["convergente", "Limite finito: l’integrale è convergente"],
        ["divergente", "Limite infinito: l’integrale è divergente"],
      ],
      [
        ["continua", "f è continua su [a; +∞)"],
        ["indeterminato", "Limite che non esiste: l’integrale è indeterminato"],
        ["esempio", "Un esempio, come 1/x² su [1; +∞) che vale 1"],
      ]
    ),
    explain(
      `${DEFINIZIONE}.funzione-illimitata`,
      "Come si definisce l’integrale su [a; b] di una funzione che tende a infinito vicino ad a? E se il punto è interno all’intervallo?",
      "Sia f continua su (a; b] e illimitata vicino ad a. Si integra da t a b, con t tra a e b, poi si fa il limite per t che tende ad a da destra. Se il limite è finito l’integrale converge, se è infinito diverge. Se il punto critico è b, si integra da a a t e si manda t a b da sinistra. Se è un punto c interno, si spezza l’integrale in c: converge solo se convergono tutti e due i pezzi, e allora vale la loro somma.",
      [
        [
          "definizione",
          "L’integrale è il limite per t che tende ad a da destra dell’integrale da t a b",
        ],
        [
          "interno",
          "Con un punto critico interno c si spezza l’integrale in c",
        ],
        [
          "entrambi",
          "L’integrale converge solo se convergono tutti e due i pezzi",
        ],
      ],
      [
        ["continua", "f è continua su (a; b]"],
        [
          "estremo-destro",
          "Se il punto critico è b, il limite è per t che tende a b da sinistra",
        ],
      ]
    ),
  ],
  lesson: [
    text(
      "L’integrale definito che conosci chiede due cose: un intervallo [a; b] chiuso e limitato, e una funzione continua su tutto l’intervallo. Quando una delle due manca, l’integrale si chiama improprio, o generalizzato."
    ),
    text(
      "Primo tipo: l’intervallo è illimitato. Sia f continua su [a; +∞). Integri da a a un punto t, poi mandi t a +∞."
    ),
    formula(
      "\\int_{a}^{+\\infty} f(x) \\, dx = \\lim_{t \\to +\\infty} \\int_{a}^{t} f(x) \\, dx"
    ),
    text(
      "Per (−∞; b] si fa lo stesso con t che tende a −∞. Su tutta la retta si sceglie un punto c e si sommano l’integrale su (−∞; c] e quello su [c; +∞): devono convergere tutti e due."
    ),
    text(
      "Secondo tipo: l’intervallo è limitato, ma la funzione è illimitata vicino a un punto. Sia f continua su (a; b] e illimitata vicino ad a. Integri da t a b, poi mandi t ad a da destra."
    ),
    formula(
      "\\int_{a}^{b} f(x) \\, dx = \\lim_{t \\to a^{+}} \\int_{t}^{b} f(x) \\, dx"
    ),
    text(
      "Se il punto critico è b, mandi t a b da sinistra. Se è un punto c interno, spezzi l’integrale in c e studi i due pezzi. I punti critici devono essere in numero finito."
    ),
    text(
      "Gli esiti sono tre. Limite finito: l’integrale è convergente e vale quel numero. Limite infinito: l’integrale è divergente. Limite che non esiste: l’integrale è indeterminato."
    ),
    formula(
      "\\int_{1}^{+\\infty} \\frac{1}{x^{2}} \\, dx = \\lim_{t \\to +\\infty} \\left[ -\\frac{1}{x} \\right]_{1}^{t} = \\lim_{t \\to +\\infty} \\left( 1 - \\frac{1}{t} \\right) = 1"
    ),
    text(
      "Questo integrale converge e vale 1. Invece 1/x su [1; +∞) dà ln t, che tende a +∞: diverge. E cos x su [0; +∞) dà sin t, che oscilla senza avere limite: è indeterminato."
    ),
  ],
  title: "Integrali impropri: convergenza e divergenza",
  unit: UNIT,
});

const illimitato = skill({
  after: [DEFINIZIONE],
  contains: [[FORMULA_FONDAMENTALE, 0.5]],
  example: {
    prompt: [
      text("Stabilisci se l’integrale converge. Se converge, calcolalo."),
      formula("\\int_{1}^{+\\infty} \\frac{2}{x^{3}} \\, dx"),
    ],
    steps: [
      [
        text("Trova una primitiva di 2/x³, cioè di 2 · x^(−3)."),
        formula("F(x) = -\\frac{1}{x^{2}}"),
      ],
      [
        text("Integra da 1 a t."),
        formula("F(t) - F(1) = -\\frac{1}{t^{2}} + 1"),
      ],
      [
        text("Manda t a +∞. La frazione 1/t² tende a 0."),
        formula(
          "\\lim_{t \\to +\\infty} \\left( 1 - \\frac{1}{t^{2}} \\right) = 1"
        ),
      ],
      [text("Il limite è finito: l’integrale converge e vale 1.")],
    ],
  },
  id: ILLIMITATO,
  lesson: [
    text(
      "Su [a; +∞) non puoi usare la formula fondamentale così com’è: +∞ non è un numero da sostituire. Si lavora in tre passi."
    ),
    text(
      "Passo 1: trova una primitiva F(x). Passo 2: calcola F(t) − F(a), come per un integrale definito da a a t. Passo 3: fai il limite per t che tende a +∞."
    ),
    formula(
      "\\int_{0}^{+\\infty} e^{-3x} \\, dx = \\lim_{t \\to +\\infty} \\left( -\\frac{e^{-3t}}{3} + \\frac{1}{3} \\right) = \\frac{1}{3}"
    ),
    text(
      "Se il limite è un numero, l’integrale converge e vale quel numero. Se il limite è infinito, l’integrale diverge e non ha un valore. Esempio: 1/x su [1; +∞) dà ln t − ln 1 = ln t, che tende a +∞."
    ),
    text("Su (−∞; b] cambia solo il limite: integri da t a b e mandi t a −∞."),
    formula(
      "\\int_{-\\infty}^{0} e^{3x} \\, dx = \\lim_{t \\to -\\infty} \\left( \\frac{1}{3} - \\frac{e^{3t}}{3} \\right) = \\frac{1}{3}"
    ),
    text(
      "Limiti che servono, per t che tende a +∞: e^(−t) e 1/t tendono a 0, ln t e √t tendono a +∞. Una primitiva di 1/(x² + 1) è arctan x, e arctan t tende a π/2: per questo quel risultato contiene π."
    ),
    text(
      "Errore tipico: credere che basti una funzione che tende a 0. Anche 1/x tende a 0, ma il suo integrale su [1; +∞) diverge. Bisogna sempre calcolare il limite."
    ),
  ],
  misconceptions: [
    {
      answer: 0,
      description:
        "Dici che l’integrale converge solo perché la funzione tende a 0 all’infinito",
      id: TENDE_A_ZERO,
      note: "Che la funzione tenda a 0 non basta. Per 1/x la primitiva è ln x, e ln t tende a +∞: l’integrale diverge.",
      question:
        "Integrale di 1/x da 1 a +∞. Scrivi 1 se converge, 0 se diverge.",
    },
  ],
  needs: [FORMULA_FONDAMENTALE, LIMITE_INFINITO],
  problems: improperProblems([
    { fn: power(1, 2), from: 1, kind: "value", to: INFINITE },
    {
      fn: power(1, 1),
      from: 1,
      kind: "decide",
      slip: TENDE_A_ZERO,
      to: INFINITE,
    },
    { fn: exponential(1, -1), from: 0, kind: "value", to: INFINITE },
    { fn: power(1, 3), from: 1, kind: "decide", to: INFINITE },
    { fn: exponential(1, 2), from: -INFINITE, kind: "decide", to: 0 },
    { fn: power(4, 3), from: 2, kind: "value", to: INFINITE },
    {
      fn: inverseRoot(1, 0, 1),
      from: 4,
      kind: "decide",
      slip: TENDE_A_ZERO,
      to: INFINITE,
    },
    { fn: power(6, 2), from: 3, kind: "value", to: INFINITE },
    {
      fn: logarithmicRatio,
      from: 0,
      kind: "decide",
      slip: TENDE_A_ZERO,
      to: INFINITE,
    },
    { fn: exponential(4, -2), from: 0, kind: "value", to: INFINITE },
    { fn: bellSlope(1), from: 0, kind: "value", to: INFINITE },
    { fn: squaredRatio(1), from: 0, kind: "decide", to: INFINITE },
    { fn: arctangent(1), from: 0, kind: "value", to: INFINITE },
    { fn: inverseLogSquared, from: Math.E, kind: "value", to: INFINITE },
  ]),
  title: "Integrali su un intervallo illimitato",
  unit: UNIT,
});

/** x^(top/bottom) as it is written under a fraction bar, with a root when needed. */
const powerTex = (top: number, bottom: number): string => {
  const whole = Math.floor(top / bottom);
  const rest = top - whole * bottom;
  const plain = whole === 1 ? "x" : `x^{${whole}}`;

  if (rest === 0) {
    return plain;
  }

  const index = bottom === 2 ? "" : `[${bottom}]`;
  const inside = rest === 1 ? "x" : `x^{${rest}}`;
  const root = `\\sqrt${index}{${inside}}`;

  return whole === 0 ? root : `${plain}\\,${root}`;
};

/**
 * The integral of 1/x^p with p = top/bottom, on [bound; +∞) when `zone` is
 * "infinity" and on (0; bound] when it is "zero".
 */
interface PowerCase {
  readonly kind: "decide" | "value";
  readonly top: number;
  readonly bottom: number;
  readonly zone: "infinity" | "zero";
  readonly bound: number;
}

const powerProblems = (entries: readonly PowerCase[]) =>
  ramp(entries, (entry) => {
    const exponent = entry.top / entry.bottom;
    const far = entry.zone === "infinity";
    const code = (far ? exponent > 1 : exponent < 1) ? 1 : 0;
    const swapped = (far ? exponent < 1 : exponent > 1) ? 1 : 0;

    // Both formulas come from the primitive x^(1 − p) / (1 − p).
    const value = tidy(entry.bound ** (1 - exponent) / Math.abs(1 - exponent));

    const integral = `\\int_{${far ? entry.bound : 0}}^{${far ? "+\\infty" : entry.bound}} \\frac{1}{${powerTex(entry.top, entry.bottom)}} \\, dx`;
    const first = ask("Esponente p =", tidy(exponent));

    if (entry.kind === "decide") {
      return {
        prompt: [
          text(
            "Scrivi la funzione come 1/x^p e usa la regola per stabilire se l’integrale converge o diverge."
          ),
          formula(integral),
        ],
        steps: [
          first,
          ask(CODE, code, {
            trap: { misconceptionId: CASI_SCAMBIATI, value: swapped },
          }),
        ],
      };
    }

    return {
      prompt: [
        text(
          "L’integrale converge. Scrivi la funzione come 1/x^p e calcola il valore."
        ),
        formula(integral),
      ],
      steps: [
        first,
        ask("Valore dell’integrale", code === 1 ? value : Number.NaN),
      ],
    };
  });

const potenze = skill({
  after: [DEFINIZIONE],
  contains: [[ILLIMITATO, 0.4]],
  example: {
    prompt: [
      text("Stabilisci se l’integrale converge. Se converge, calcolalo."),
      formula("\\int_{0}^{1} \\frac{1}{\\sqrt[3]{x}} \\, dx"),
    ],
    steps: [
      [
        text("Scrivi la radice come potenza per leggere p."),
        formula(
          "\\frac{1}{\\sqrt[3]{x}} = \\frac{1}{x^{1/3}} \\qquad p = \\frac{1}{3}"
        ),
      ],
      [
        text(
          "L’intervallo è (0; 1]: il punto critico è 0. Lì l’integrale converge se p < 1. Qui p = 1/3, quindi converge."
        ),
      ],
      [
        text("Calcola il valore con la formula per (0; 1]."),
        formula(
          "\\frac{1}{1 - p} = \\frac{1}{1 - \\frac{1}{3}} = \\frac{3}{2}"
        ),
      ],
    ],
  },
  id: POTENZE,
  lesson: [
    text(
      "Gli integrali di 1/x^p, con p positivo, tornano così spesso che conviene sapere la regola a memoria. Ci sono due casi, e sono uno il rovescio dell’altro."
    ),
    text(
      "Caso 1, su [1; +∞). L’integrale converge se p > 1 e diverge se p ≤ 1. Quando converge vale 1/(p − 1)."
    ),
    formula(
      "\\int_{1}^{+\\infty} \\frac{1}{x^{p}} \\, dx = \\frac{1}{p - 1} \\qquad (p > 1)"
    ),
    text(
      "Caso 2, su (0; 1]. Qui la funzione è illimitata vicino a 0 e l’integrale è il limite, per t che tende a 0 da destra, dell’integrale da t a 1. Converge se p < 1 e diverge se p ≥ 1. Quando converge vale 1/(1 − p)."
    ),
    formula(
      "\\int_{0}^{1} \\frac{1}{x^{p}} \\, dx = \\frac{1}{1 - p} \\qquad (p < 1)"
    ),
    text(
      "Il motivo: per p ≠ 1 la primitiva è x^(1 − p)/(1 − p). Con p > 1 l’esponente 1 − p è negativo: la potenza tende a 0 all’infinito e a +∞ in 0. Con p < 1 succede il contrario. Con p = 1 la primitiva è ln x e l’integrale diverge in tutti e due i casi."
    ),
    text(
      "Le radici sono potenze: 1/√x ha p = 1/2, e 1/(x · √x) ha p = 3/2. Un numero che moltiplica la funzione non cambia la convergenza."
    ),
    text(
      "Con [a; +∞) oppure (0; a], dove a > 0, la regola per la convergenza è la stessa. Cambia solo il valore: lo calcoli con la primitiva. Esempio: 1/x² su [2; +∞) vale 1/2."
    ),
    text(
      "Errore tipico: scambiare i due casi. Per ricordare pensa a 1/x²: all’infinito è piccolissima e lì converge, vicino a 0 è enorme e lì diverge."
    ),
  ],
  misconceptions: [
    {
      answer: 0,
      description:
        "Scambi i due casi: usi vicino a 0 la regola che vale all’infinito, o il contrario",
      id: CASI_SCAMBIATI,
      note: "Su (0; 1] l’integrale di 1/x^p converge solo se p < 1. Per 1/x² è p = 2: vicino a 0 la funzione cresce troppo in fretta e l’integrale diverge.",
      question:
        "Integrale di 1/x² da 0 a 1. Scrivi 1 se converge, 0 se diverge.",
    },
  ],
  needs: [ILLIMITATO, ESPONENTE_RAZIONALE],
  problems: powerProblems([
    { bottom: 1, bound: 1, kind: "decide", top: 2, zone: "infinity" },
    { bottom: 1, bound: 1, kind: "value", top: 3, zone: "infinity" },
    { bottom: 1, bound: 1, kind: "decide", top: 1, zone: "infinity" },
    { bottom: 1, bound: 1, kind: "decide", top: 2, zone: "zero" },
    { bottom: 2, bound: 1, kind: "value", top: 1, zone: "zero" },
    { bottom: 2, bound: 1, kind: "decide", top: 1, zone: "infinity" },
    { bottom: 1, bound: 1, kind: "value", top: 4, zone: "infinity" },
    { bottom: 1, bound: 1, kind: "decide", top: 1, zone: "zero" },
    { bottom: 2, bound: 1, kind: "value", top: 3, zone: "infinity" },
    { bottom: 2, bound: 1, kind: "decide", top: 3, zone: "zero" },
    { bottom: 3, bound: 1, kind: "value", top: 2, zone: "zero" },
    { bottom: 3, bound: 1, kind: "decide", top: 4, zone: "infinity" },
    { bottom: 2, bound: 4, kind: "value", top: 1, zone: "zero" },
    { bottom: 2, bound: 4, kind: "value", top: 3, zone: "infinity" },
  ]),
  title: "Gli integrali di 1/x^p",
  unit: UNIT,
});

/** An integral over the whole real line, split in 0. */
interface LineCase {
  readonly kind: "decide" | "value";
  readonly fn: Integrand;
  readonly slip?: string;
}

const lineProblems = (entries: readonly LineCase[]) =>
  ramp(entries, (entry) => {
    const whole = {
      cuts: [0],
      fn: entry.fn,
      from: -INFINITE,
      to: INFINITE,
    };

    const left = { fn: entry.fn, from: -INFINITE, to: 0 };
    const right = { fn: entry.fn, from: 0, to: INFINITE };
    const shown = formula(integralTex(whole));

    if (entry.kind === "decide") {
      return {
        prompt: [
          text(
            "Spezza l’integrale in 0. Per ogni pezzo e per l’integrale intero scrivi 1 se converge, 0 se diverge."
          ),
          shown,
        ],
        steps: [
          ask("Pezzo da −∞ a 0", codeOf(left)),
          ask("Pezzo da 0 a +∞", codeOf(right)),
          ask("Integrale intero", codeOf(whole), trapOf(entry.slip, 1)),
        ],
      };
    }

    const pieces = piecesOf(whole);
    const label = entry.fn.inPi === true ? ": k =" : "";

    return {
      prompt: [
        text(
          entry.fn.inPi === true
            ? "L’integrale converge. Spezzalo in 0 e calcola i due pezzi e il totale. Ogni risultato ha la forma k · π: scrivi il numero k."
            : "L’integrale converge. Spezzalo in 0 e calcola i due pezzi e il totale."
        ),
        shown,
      ],
      steps: [
        ask(
          `Pezzo da −∞ a 0${label}`,
          asked(entry.fn, pieces[0] ?? Number.NaN)
        ),
        ask(
          `Pezzo da 0 a +∞${label}`,
          asked(entry.fn, pieces[1] ?? Number.NaN)
        ),
        ask(`Integrale intero${label}`, asked(entry.fn, sumOf(pieces))),
      ],
    };
  });

const rettaReale = skill({
  after: [PARI_DISPARI],
  contains: [[ILLIMITATO, 0.6]],
  example: {
    prompt: [
      text("Calcola l’integrale, se converge."),
      formula("\\int_{-\\infty}^{+\\infty} \\frac{1}{x^{2} + 1} \\, dx"),
    ],
    steps: [
      [
        text("Spezza in 0. Una primitiva è arctan x, e arctan 0 = 0."),
        formula(
          "\\int_{-\\infty}^{0} \\frac{1}{x^{2} + 1} \\, dx + \\int_{0}^{+\\infty} \\frac{1}{x^{2} + 1} \\, dx"
        ),
      ],
      [
        text("Pezzo destro: integra da 0 a t e manda t a +∞."),
        formula("\\lim_{t \\to +\\infty} (\\arctan t - 0) = \\frac{\\pi}{2}"),
      ],
      [
        text("Pezzo sinistro: integra da t a 0 e manda t a −∞."),
        formula("\\lim_{t \\to -\\infty} (0 - \\arctan t) = \\frac{\\pi}{2}"),
      ],
      [
        text("I due pezzi convergono: l’integrale converge e vale la somma."),
        formula("\\frac{\\pi}{2} + \\frac{\\pi}{2} = \\pi"),
      ],
    ],
  },
  id: RETTA_REALE,
  lesson: [
    text(
      "Per integrare su tutta la retta reale, da −∞ a +∞, spezzi l’integrale in un punto c. Di solito scegli c = 0. La scelta di c non cambia il risultato."
    ),
    formula(
      "\\int_{-\\infty}^{+\\infty} f(x) \\, dx = \\int_{-\\infty}^{c} f(x) \\, dx + \\int_{c}^{+\\infty} f(x) \\, dx"
    ),
    text(
      "I due pezzi si studiano separati, ciascuno con il suo limite. L’integrale converge solo se convergono tutti e due: allora vale la loro somma. Se anche un solo pezzo diverge, tutto l’integrale diverge."
    ),
    text(
      "Errore tipico: integrare da −t a t e poi mandare t a +∞. Con f(x) = x si ottiene 0 per ogni t, e sembra che l’integrale valga 0. Ma il pezzo da 0 a +∞ da solo diverge: l’integrale diverge."
    ),
    formula(
      "\\int_{0}^{t} x \\, dx = \\frac{t^{2}}{2} \\quad \\text{tende a } +\\infty"
    ),
    text(
      "Le simmetrie aiutano, ma solo dopo aver controllato che un pezzo converge. Funzione pari: i due pezzi sono uguali e il totale è il doppio. Funzione dispari: i due pezzi sono opposti e il totale è 0."
    ),
    text(
      "Limiti che servono: arctan t tende a π/2 per t che tende a +∞ e a −π/2 per t che tende a −∞. e^t tende a 0 per t che tende a −∞."
    ),
  ],
  misconceptions: [
    {
      answer: 0,
      description:
        "Mandi i due estremi all’infinito insieme, da −t a t, e così una funzione dispari dà sempre 0",
      id: LIMITE_SIMMETRICO,
      note: "I due pezzi vanno studiati separati. L’integrale di x da 0 a t vale t²/2 e tende a +∞: un pezzo diverge, quindi tutto l’integrale diverge.",
      question:
        "Integrale di x da −∞ a +∞. Scrivi 1 se converge, 0 se diverge.",
    },
  ],
  needs: [ILLIMITATO],
  problems: lineProblems([
    { fn: arctangent(2), kind: "value" },
    { fn: exponential(1, -1), kind: "decide" },
    { fn: oddPower(1), kind: "decide", slip: LIMITE_SIMMETRICO },
    { fn: bellSlope(1), kind: "value" },
    { fn: twoSidedExponential, kind: "decide" },
    { fn: arctangent(1, 2), kind: "value" },
    { fn: logarithmicRatio, kind: "decide", slip: LIMITE_SIMMETRICO },
    { fn: squaredRatio(2), kind: "value" },
    { fn: exponential(1, 2), kind: "decide" },
    { fn: oddPower(3), kind: "decide", slip: LIMITE_SIMMETRICO },
    { fn: logisticSlope, kind: "value" },
    { fn: arctangent(6, 3), kind: "value" },
  ]),
  title: "Integrali su tutta la retta reale",
  unit: UNIT,
});

const discontinuita = skill({
  after: [POTENZE, GERARCHIA],
  contains: [[FORMULA_FONDAMENTALE, 0.5]],
  example: {
    prompt: [
      text("Stabilisci se l’integrale converge. Se converge, calcolalo."),
      formula("\\int_{1}^{5} \\frac{1}{\\sqrt{x - 1}} \\, dx"),
    ],
    steps: [
      [
        text(
          "In x = 1 il denominatore si annulla: la funzione è illimitata vicino all’estremo sinistro."
        ),
      ],
      [text("Trova una primitiva."), formula("F(x) = 2\\sqrt{x - 1}")],
      [
        text("Integra da t a 5, con t poco più grande di 1."),
        formula("F(5) - F(t) = 4 - 2\\sqrt{t - 1}"),
      ],
      [
        text(
          "Manda t a 1 da destra: la radice tende a 0. Il limite è finito, quindi l’integrale converge e vale 4."
        ),
        formula("\\lim_{t \\to 1^{+}} \\left( 4 - 2\\sqrt{t - 1} \\right) = 4"),
      ],
    ],
  },
  id: DISCONTINUITA,
  lesson: [
    text(
      "Qui l’intervallo è limitato, ma la funzione no: in un punto dell’intervallo non è definita e lì vicino tende a infinito. Di solito è un punto che annulla un denominatore. Lo chiamo punto critico."
    ),
    text(
      "Punto critico in un estremo. Se è a, integri da t a b e mandi t ad a da destra. Se è b, integri da a a t e mandi t a b da sinistra. Limite finito: converge. Limite infinito: diverge."
    ),
    formula(
      "\\int_{0}^{4} \\frac{1}{\\sqrt{x}} \\, dx = \\lim_{t \\to 0^{+}} \\left( 4 - 2\\sqrt{t} \\right) = 4"
    ),
    text(
      "Punto critico c interno all’intervallo. Spezzi l’integrale in c e studi i due pezzi separati. L’integrale converge solo se convergono tutti e due, e allora vale la loro somma."
    ),
    formula(
      "\\int_{a}^{b} f(x) \\, dx = \\int_{a}^{c} f(x) \\, dx + \\int_{c}^{b} f(x) \\, dx"
    ),
    text(
      "Errore classico: non vedere il punto critico e usare la formula fondamentale su tutto l’intervallo. Per 1/x² tra −1 e 1 verrebbe −2. È assurdo: la funzione è positiva. In realtà il pezzo da 0 a 1 diverge, quindi l’integrale diverge."
    ),
    formula(
      "\\left[ -\\frac{1}{x} \\right]_{-1}^{1} = -1 - 1 = -2 \\quad \\text{(sbagliato)}"
    ),
    text(
      "Prima di ogni integrale definito controlla quindi dove la funzione non è definita. Un limite utile: x · ln x tende a 0 per x che tende a 0 da destra."
    ),
  ],
  misconceptions: [
    {
      answer: 0,
      description:
        "Usi la formula fondamentale su tutto l’intervallo senza vedere il punto in cui la funzione è illimitata",
      id: VALORE_FORMALE,
      note: "1/x² non è definita in 0, che sta dentro l’intervallo. Spezza in 0: il pezzo da 0 a 1 diverge, quindi l’integrale diverge. Il numero −2 non ha significato.",
      question:
        "Integrale di 1/x² da −1 a 1. Scrivi 1 se converge, 0 se diverge.",
    },
  ],
  needs: [FORMULA_FONDAMENTALE, LIMITE_LATERALE],
  problems: improperProblems([
    { fn: inverseRoot(1, 0, 1), from: 0, kind: "value", to: 1 },
    { fn: power(1, 1), from: 0, kind: "decide", to: 1 },
    { fn: power(1, 2), from: 0, kind: "decide", to: 1 },
    { fn: inverseRoot(1, 4, -1), from: 0, kind: "decide", to: 4 },
    { fn: inverseCubeRoot(1), from: 0, kind: "value", to: 8 },
    { fn: power(1, 2, 2), from: 0, kind: "decide", to: 2 },
    { fn: inverseRoot(1, 9, -1), from: 0, kind: "value", to: 9 },
    {
      cuts: [0],
      fn: power(1, 2),
      from: -1,
      kind: "decide",
      slip: VALORE_FORMALE,
      to: 1,
    },
    { fn: naturalLog, from: 0, kind: "value", to: 1 },
    { cuts: [0], fn: inverseCubeRoot(1), from: -1, kind: "value", to: 8 },
    {
      cuts: [1],
      fn: power(1, 2, 1),
      from: 0,
      kind: "decide",
      slip: VALORE_FORMALE,
      to: 3,
    },
    { cuts: [0], fn: inverseCubeRoot(1), from: -8, kind: "decide", to: 1 },
    { cuts: [0], fn: inverseCubeRoot(2), from: -1, kind: "value", to: 8 },
    {
      cuts: [0],
      fn: power(1, 1),
      from: -2,
      kind: "decide",
      slip: VALORE_FORMALE,
      to: 2,
    },
  ]),
  title: "Integrali di funzioni illimitate",
  unit: UNIT,
});

/** A function to integrate numerically. `exact` is its true integral, when it is asked. */
interface Curve {
  readonly tex: string;
  readonly at: (x: number) => number;
  readonly exact?: (from: number, to: number) => number;
}

const monomialTex = (degree: number): string => {
  if (degree === 0) {
    return "";
  }

  return degree === 1 ? "x" : `x^{${degree}}`;
};

/** A polynomial from its coefficients, highest power first. */
const polynomial = (...coefficients: readonly number[]): Curve => {
  const degree = coefficients.length - 1;

  const at = (x: number): number => {
    let result = 0;

    for (const coefficient of coefficients) {
      result = result * x + coefficient;
    }

    return result;
  };

  const primitive = (x: number): number => {
    let result = 0;

    for (const [index, coefficient] of coefficients.entries()) {
      const raised = degree - index + 1;

      result += (coefficient * x ** raised) / raised;
    }

    return result;
  };

  let tex = "";

  for (const [index, coefficient] of coefficients.entries()) {
    if (coefficient === 0) {
      continue;
    }

    const letters = monomialTex(degree - index);
    const size = Math.abs(coefficient);
    const term = size === 1 && letters !== "" ? letters : `${size}${letters}`;

    if (tex === "") {
      tex = coefficient < 0 ? `-${term}` : term;
    } else {
      tex += coefficient < 0 ? ` - ${term}` : ` + ${term}`;
    }
  }

  return {
    at,
    exact: (from, to) => tidy(primitive(to) - primitive(from)),
    tex,
  };
};

/** scale / x. */
const reciprocal = (scale: number): Curve => ({
  at: (x) => scale / x,
  tex: `\\frac{${scale}}{x}`,
});

const powerOfTwo: Curve = { at: (x) => 2 ** x, tex: "2^{x}" };

/** One approximation: the function, the interval and the number of parts. */
interface Grid {
  readonly curve: Curve;
  readonly from: number;
  readonly to: number;
  readonly parts: number;
  /** True when the exact value and the error are asked too. */
  readonly compare?: boolean;
}

const stepOf = (grid: Grid): number => tidy((grid.to - grid.from) / grid.parts);

/** The ordinates y0, y1, …, yn at the nodes. */
const ordinatesOf = (grid: Grid): readonly number[] =>
  Array.from({ length: grid.parts + 1 }, (_unused, index) =>
    tidy(grid.curve.at(grid.from + index * stepOf(grid)))
  );

const gridTex = (grid: Grid): string =>
  `f(x) = ${grid.curve.tex} \\qquad [${grid.from};\\ ${grid.to}] \\qquad n = ${grid.parts}`;

const exactOf = (grid: Grid): number =>
  grid.curve.exact?.(grid.from, grid.to) ?? Number.NaN;

const ERROR_NOTE =
  "Calcola anche il valore esatto con una primitiva. L’errore è la distanza tra valore esatto e valore approssimato.";

/** The two closing steps of a problem that compares with the exact value. */
const exactSteps = (grid: Grid, approximation: number): readonly StepSpec[] => [
  ask("Valore esatto", exactOf(grid), { topicId: FORMULA_FONDAMENTALE }),
  ask("Errore", tidy(Math.abs(exactOf(grid) - approximation))),
];

const taskBlocks = (grid: Grid, task: string) => [
  text(grid.compare === true ? `${task} ${ERROR_NOTE}` : task),
  formula(gridTex(grid)),
];

interface RectangleCase extends Grid {
  readonly side: "left" | "right";
}

const rectangleProblems = (entries: readonly RectangleCase[]) =>
  ramp(entries, (entry) => {
    const ordinates = ordinatesOf(entry);
    const width = stepOf(entry);
    const leftSum = tidy(sumOf(ordinates.slice(0, -1)));
    const rightSum = tidy(sumOf(ordinates.slice(1)));
    const used = entry.side === "left" ? leftSum : rightSum;
    const other = entry.side === "left" ? rightSum : leftSum;
    const approximation = tidy(width * used);

    const sumStep = ask("Somma delle ordinate usate", used, {
      trap: { misconceptionId: LATO_SBAGLIATO, value: other },
    });

    const resultStep = ask("Valore approssimato", approximation, {
      trap: {
        misconceptionId: N_AL_POSTO_DI_H,
        value: tidy(entry.parts * used),
      },
    });

    return {
      prompt: taskBlocks(
        entry,
        `Approssima l’integrale di f sull’intervallo con il metodo dei rettangoli. Come altezza usa l’ordinata nell’estremo ${entry.side === "left" ? "sinistro" : "destro"} di ogni parte.`
      ),
      steps:
        entry.compare === true
          ? [sumStep, resultStep, ...exactSteps(entry, approximation)]
          : [ask("h =", width), sumStep, resultStep],
    };
  });

const rettangoli = skill({
  after: [TRAPEZOIDE, INTEGRALE_DEFINITO],
  example: {
    prompt: [
      text(
        "Approssima l’integrale di f su [0; 3] con i rettangoli, usando l’ordinata nell’estremo destro. Poi trova l’errore."
      ),
      formula("f(x) = x^{2} + 2 \\qquad [0;\\ 3] \\qquad n = 3"),
    ],
    steps: [
      [
        text("Calcola h e i nodi."),
        formula(
          "h = \\frac{3 - 0}{3} = 1 \\qquad x_{0} = 0,\\ x_{1} = 1,\\ x_{2} = 2,\\ x_{3} = 3"
        ),
      ],
      [
        text("Estremo destro: servono le ordinate da y1 a y3."),
        formula("y_{1} = 3 \\qquad y_{2} = 6 \\qquad y_{3} = 11"),
      ],
      [
        text("Somma le ordinate e moltiplica per h."),
        formula("1 \\cdot (3 + 6 + 11) = 20"),
      ],
      [
        text("Valore esatto con la primitiva x³/3 + 2x, poi l’errore."),
        formula("9 + 6 = 15 \\qquad |15 - 20| = 5"),
      ],
    ],
  },
  id: RETTANGOLI,
  lesson: [
    text(
      "Non sempre si riesce a trovare una primitiva. Allora l’integrale definito si approssima con un numero: è l’integrazione numerica. Il metodo più semplice usa dei rettangoli."
    ),
    text(
      "Dividi [a; b] in n parti uguali, larghe h. I punti di divisione si chiamano nodi: x0 = a, x1, x2, fino a xn = b. Sono n + 1. Le ordinate sono i valori della funzione nei nodi."
    ),
    formula(
      "h = \\frac{b - a}{n} \\qquad x_{i} = a + i \\cdot h \\qquad y_{i} = f(x_{i})"
    ),
    text(
      "Su ogni parte metti un rettangolo di base h. Come altezza puoi prendere l’ordinata nell’estremo sinistro della parte."
    ),
    formula(
      "\\int_{a}^{b} f(x) \\, dx \\approx h \\cdot (y_{0} + y_{1} + \\ldots + y_{n-1})"
    ),
    text("Oppure l’ordinata nell’estremo destro."),
    formula(
      "\\int_{a}^{b} f(x) \\, dx \\approx h \\cdot (y_{1} + y_{2} + \\ldots + y_{n})"
    ),
    text(
      "Ogni somma ha n ordinate: quella sinistra non usa yn, quella destra non usa y0. Esempio: f(x) = x + 1 su [0; 3] con n = 3. h = 1 e le ordinate sono 1, 2, 3, 4. A sinistra viene 1 + 2 + 3 = 6, a destra 2 + 3 + 4 = 9. Il valore esatto è 7,5."
    ),
    text(
      "L’errore è la distanza tra valore esatto e valore approssimato. Cala quando n cresce. Errori tipici: moltiplicare la somma per n invece che per h, oppure prendere le ordinate dal lato sbagliato."
    ),
  ],
  misconceptions: [
    {
      answer: 1,
      description:
        "Prendi le ordinate dal lato sbagliato: da y1 a yn quando serve l’estremo sinistro, o il contrario",
      id: LATO_SBAGLIATO,
      note: "Estremo sinistro vuol dire da y0 a y(n−1). I nodi sono 0, 1, 2 e le ordinate 0, 1, 4: si usano 0 e 1, somma 1.",
      question:
        "f(x) = x² su [0; 2], n = 2, rettangoli con l’ordinata nell’estremo sinistro. Quanto vale la somma delle ordinate usate?",
    },
    {
      answer: 5,
      description: "Moltiplichi la somma delle ordinate per n invece che per h",
      id: N_AL_POSTO_DI_H,
      note: "La base di ogni rettangolo è h, non n. Con somma 10 e h = 0,5 l’area è 0,5 · 10 = 5.",
      question:
        "Rettangoli con n = 4 e h = 0,5. La somma delle ordinate usate è 10. Quanto vale l’approssimazione?",
    },
  ],
  needs: [CALCOLARE_F, FORMULA_FONDAMENTALE],
  problems: rectangleProblems([
    { curve: polynomial(1, 0), from: 0, parts: 4, side: "left", to: 4 },
    { curve: polynomial(1, 0, 0), from: 0, parts: 2, side: "left", to: 2 },
    { curve: polynomial(1, 0), from: 0, parts: 4, side: "right", to: 4 },
    { curve: polynomial(1, 0, 0), from: 0, parts: 2, side: "right", to: 2 },
    {
      compare: true,
      curve: polynomial(2, 1),
      from: 0,
      parts: 4,
      side: "left",
      to: 2,
    },
    { curve: reciprocal(12), from: 1, parts: 2, side: "left", to: 3 },
    {
      compare: true,
      curve: polynomial(1, 0, 0),
      from: 0,
      parts: 4,
      side: "right",
      to: 4,
    },
    { curve: polynomial(1, 0, 1), from: 1, parts: 4, side: "right", to: 3 },
    {
      compare: true,
      curve: polynomial(-1, 4, 0),
      from: 0,
      parts: 4,
      side: "left",
      to: 4,
    },
    { curve: reciprocal(60), from: 1, parts: 3, side: "right", to: 4 },
    {
      compare: true,
      curve: polynomial(1, 0, 0, 0),
      from: 0,
      parts: 4,
      side: "right",
      to: 2,
    },
    {
      compare: true,
      curve: polynomial(1, -2, 3),
      from: -1,
      parts: 3,
      side: "left",
      to: 2,
    },
  ]),
  title: "Il metodo dei rettangoli",
  unit: UNIT,
});

/** The trapezoid rule, with the end ordinates halved. */
const trapezoidOf = (grid: Grid): number => {
  const ordinates = ordinatesOf(grid);

  return tidy(
    stepOf(grid) *
      (sumOf(ordinates) - (ordinates[0] ?? 0) / 2 - (ordinates.at(-1) ?? 0) / 2)
  );
};

const trapezoidProblems = (entries: readonly Grid[]) =>
  ramp(entries, (entry) => {
    const ordinates = ordinatesOf(entry);
    const approximation = trapezoidOf(entry);

    const innerStep = ask(
      "Somma delle ordinate interne",
      tidy(sumOf(ordinates.slice(1, -1)))
    );

    const resultStep = ask("Valore approssimato", approximation, {
      trap: {
        misconceptionId: ESTREMI_INTERI,
        value: tidy(stepOf(entry) * sumOf(ordinates)),
      },
    });

    return {
      prompt: taskBlocks(
        entry,
        "Approssima l’integrale di f sull’intervallo con il metodo dei trapezi."
      ),
      steps:
        entry.compare === true
          ? [innerStep, resultStep, ...exactSteps(entry, approximation)]
          : [ask("h =", stepOf(entry)), innerStep, resultStep],
    };
  });

const trapezi = skill({
  after: [TRAPEZOIDE],
  example: {
    prompt: [
      text("Approssima l’integrale di f su [0; 2] con il metodo dei trapezi."),
      formula("f(x) = x^{2} + x \\qquad [0;\\ 2] \\qquad n = 4"),
    ],
    steps: [
      [
        text("Calcola h e i nodi."),
        formula(
          "h = \\frac{2 - 0}{4} = 0{,}5 \\qquad x_{i} = 0,\\ 0{,}5,\\ 1,\\ 1{,}5,\\ 2"
        ),
      ],
      [
        text("Calcola le ordinate nei nodi."),
        formula("y_{i} = 0,\\ 0{,}75,\\ 2,\\ 3{,}75,\\ 6"),
      ],
      [
        text(
          "Dividi per 2 la somma della prima e dell’ultima. Le interne si sommano intere."
        ),
        formula("\\frac{0 + 6}{2} = 3 \\qquad 0{,}75 + 2 + 3{,}75 = 6{,}5"),
      ],
      [
        text("Somma e moltiplica per h."),
        formula("0{,}5 \\cdot (3 + 6{,}5) = 4{,}75"),
      ],
    ],
  },
  id: TRAPEZI,
  lesson: [
    text(
      "La divisione è la stessa dei rettangoli: n parti larghe h = (b − a)/n, nodi da x0 a xn, ordinate da y0 a yn."
    ),
    text(
      "Al posto del rettangolo metti un trapezio. Su ogni parte unisci con un segmento i due punti del grafico sopra i nodi. Le basi del trapezio sono le due ordinate, l’altezza è h. La sua area è h per la media delle due ordinate."
    ),
    text(
      "Sommando tutti i trapezi, ogni ordinata interna compare in due trapezi vicini. La prima e l’ultima compaiono una volta sola. Per questo solo y0 e yn sono divise per 2."
    ),
    formula(
      "\\int_{a}^{b} f(x) \\, dx \\approx h \\cdot \\left[ \\frac{y_{0} + y_{n}}{2} + y_{1} + y_{2} + \\ldots + y_{n-1} \\right]"
    ),
    text(
      "Esempio: f(x) = x² su [0; 3] con n = 3. h = 1 e le ordinate sono 0, 1, 4, 9."
    ),
    formula("1 \\cdot \\left[ \\frac{0 + 9}{2} + 1 + 4 \\right] = 9{,}5"),
    text(
      "Il valore esatto è 9: l’errore è 0,5. Il risultato dei trapezi è la media tra i rettangoli sinistri e i rettangoli destri, e di solito è più preciso di tutti e due."
    ),
    text(
      "Se f è un polinomio di primo grado il metodo è esatto: il grafico è già un segmento. Errore tipico: non dividere per 2 la prima e l’ultima ordinata. Così sommi tutte le ordinate intere e il risultato è sbagliato."
    ),
  ],
  misconceptions: [
    {
      answer: 8,
      description:
        "Non dividi per 2 la prima e l’ultima ordinata: sommi tutte le ordinate intere",
      id: ESTREMI_INTERI,
      note: "Solo la prima e l’ultima ordinata sono divise per 2: (2 + 4)/2 = 3. Poi 3 + 5 = 8, per h = 1 fa 8.",
      question:
        "Metodo dei trapezi con h = 1 e ordinate 2, 5, 4. Quanto vale l’approssimazione?",
    },
  ],
  needs: [RETTANGOLI],
  problems: trapezoidProblems([
    { curve: polynomial(1, 0, 0), from: 0, parts: 2, to: 2 },
    { compare: true, curve: polynomial(2, 1), from: 0, parts: 2, to: 2 },
    { curve: reciprocal(12), from: 1, parts: 2, to: 3 },
    { compare: true, curve: polynomial(1, 0, 0), from: 0, parts: 4, to: 4 },
    { curve: polynomial(1, 0, 1), from: 0, parts: 4, to: 2 },
    { compare: true, curve: polynomial(1, 0, 0, 0), from: 0, parts: 2, to: 2 },
    { curve: powerOfTwo, from: 0, parts: 2, to: 2 },
    { compare: true, curve: polynomial(-1, 4, 0), from: 0, parts: 4, to: 4 },
    { curve: reciprocal(12), from: 1, parts: 4, to: 3 },
    { compare: true, curve: polynomial(1, 0, 0, 0), from: 0, parts: 4, to: 2 },
    { compare: true, curve: polynomial(3, 2), from: 1, parts: 4, to: 5 },
    { curve: reciprocal(60), from: 1, parts: 4, to: 5 },
    { compare: true, curve: polynomial(1, -2, 3), from: -1, parts: 3, to: 2 },
    { compare: true, curve: polynomial(1, 0, -3, 0), from: 0, parts: 3, to: 3 },
  ]),
  title: "Il metodo dei trapezi",
  unit: UNIT,
});

/** The sums that the parabola rule weighs: the two ends, odd indexes, inner even indexes. */
const simpsonSums = (grid: Grid) => {
  const ordinates = ordinatesOf(grid);
  const inner = ordinates.slice(1, -1);

  return {
    ends: (ordinates[0] ?? 0) + (ordinates.at(-1) ?? 0),
    even: tidy(sumOf(inner.filter((_unused, index) => index % 2 === 1))),
    odd: tidy(sumOf(inner.filter((_unused, index) => index % 2 === 0))),
  };
};

interface ParabolaCase extends Grid {
  /** True for the closing problem, which sets trapezoids against parabolas. */
  readonly versus?: boolean;
}

const parabolaProblems = (entries: readonly ParabolaCase[]) =>
  ramp(entries, (entry) => {
    const sums = simpsonSums(entry);
    const third = stepOf(entry) / 3;

    const approximation = tidy(
      third * (sums.ends + 4 * sums.odd + 2 * sums.even)
    );

    const resultStep = ask(
      entry.versus === true ? "Con le parabole" : "Valore approssimato",
      approximation,
      {
        trap: {
          misconceptionId: PESI_SCAMBIATI,
          value: tidy(third * (sums.ends + 2 * sums.odd + 4 * sums.even)),
        },
      }
    );

    if (entry.versus === true) {
      return {
        prompt: [
          text(
            "Approssima l’integrale di f sull’intervallo prima con i trapezi, poi con le parabole. Calcola anche il valore esatto e l’errore delle parabole."
          ),
          formula(gridTex(entry)),
        ],
        steps: [
          ask("Con i trapezi", trapezoidOf(entry), { topicId: TRAPEZI }),
          resultStep,
          ask("Valore esatto", exactOf(entry), {
            topicId: FORMULA_FONDAMENTALE,
          }),
          ask(
            "Errore delle parabole",
            tidy(Math.abs(exactOf(entry) - approximation))
          ),
        ],
      };
    }

    const opening =
      entry.parts === 2
        ? [ask("Ordinata centrale y1", sums.odd)]
        : [
            ask("Somma delle ordinate di indice dispari", sums.odd),
            ask("Somma delle ordinate interne di indice pari", sums.even),
          ];

    const closing =
      entry.compare === true
        ? exactSteps(entry, approximation).slice(entry.parts === 2 ? 0 : 1)
        : [];

    const steps =
      entry.parts === 2 && entry.compare !== true
        ? [ask("h =", stepOf(entry)), ...opening, resultStep]
        : [...opening, resultStep, ...closing];

    return {
      prompt: taskBlocks(
        entry,
        "Approssima l’integrale di f sull’intervallo con il metodo delle parabole."
      ),
      steps,
    };
  });

const parabole = skill({
  after: [RETTANGOLI],
  example: {
    prompt: [
      text(
        "Approssima l’integrale di f su [0; 4] con il metodo delle parabole. Poi confronta con il valore esatto."
      ),
      formula("f(x) = x^{3} \\qquad [0;\\ 4] \\qquad n = 4"),
    ],
    steps: [
      [
        text(
          "n è pari, quindi il metodo si può usare. Calcola h e le ordinate."
        ),
        formula("h = 1 \\qquad y_{i} = 0,\\ 1,\\ 8,\\ 27,\\ 64"),
      ],
      [
        text(
          "Separa le ordinate: estremi, indice dispari, interne di indice pari."
        ),
        formula(
          "y_{0} + y_{4} = 64 \\qquad y_{1} + y_{3} = 28 \\qquad y_{2} = 8"
        ),
      ],
      [
        text("Applica i pesi 4 e 2, poi moltiplica per h/3."),
        formula(
          "\\frac{1}{3} \\cdot (64 + 4 \\cdot 28 + 2 \\cdot 8) = \\frac{192}{3} = 64"
        ),
      ],
      [
        text(
          "Il valore esatto è 4⁴/4 = 64. L’errore è 0: per un polinomio di terzo grado il metodo è esatto."
        ),
      ],
    ],
  },
  id: PARABOLE,
  lesson: [
    text(
      "Il metodo delle parabole si chiama anche metodo di Cavalieri-Simpson. Al posto dei segmenti usa archi di parabola. Ogni arco passa per tre punti consecutivi del grafico."
    ),
    text(
      "Ogni arco copre due parti dell’intervallo. Per questo n deve essere pari. La divisione è la solita: h = (b − a)/n, ordinate da y0 a yn."
    ),
    formula(
      "\\int_{a}^{b} f(x) \\, dx \\approx \\frac{h}{3} \\cdot \\left[ y_{0} + y_{n} + 4 \\cdot (y_{1} + y_{3} + \\ldots + y_{n-1}) + 2 \\cdot (y_{2} + y_{4} + \\ldots + y_{n-2}) \\right]"
    ),
    text(
      "I pesi: 1 per la prima e l’ultima ordinata, 4 per le ordinate di indice dispari, 2 per le ordinate interne di indice pari. Con n = 4 la fila dei pesi è 1, 4, 2, 4, 1."
    ),
    text("Con n = 2 c’è un solo arco e nessuna ordinata con peso 2."),
    formula(
      "\\int_{a}^{b} f(x) \\, dx \\approx \\frac{h}{3} \\cdot (y_{0} + 4 y_{1} + y_{2})"
    ),
    text(
      "Esempio: f(x) = x⁴ su [−1; 1] con n = 2. h = 1 e le ordinate sono 1, 0, 1. Viene (1 + 4 · 0 + 1)/3 = 2/3, circa 0,67. Il valore esatto è 2/5 = 0,4."
    ),
    text(
      "Il metodo è esatto per tutti i polinomi fino al terzo grado. Per le altre funzioni di solito è il più preciso dei tre metodi."
    ),
    text(
      "Errori tipici: scambiare i pesi 4 e 2, dividere h per 2 invece che per 3, usare il metodo con n dispari."
    ),
  ],
  misconceptions: [
    {
      answer: 8,
      description:
        "Scambi i pesi: 2 alle ordinate di indice dispari e 4 a quelle di indice pari",
      id: PESI_SCAMBIATI,
      note: "Il peso 4 va alle ordinate di indice dispari, y1 e y3. Il peso 2 a y2. Quindi 0 + 4 + 4 · (1 + 3) + 2 · 2 = 24, e 24/3 = 8.",
      question:
        "Metodo delle parabole con h = 1 e ordinate 0, 1, 2, 3, 4. Quanto vale l’approssimazione?",
    },
  ],
  needs: [TRAPEZI],
  problems: parabolaProblems([
    { curve: polynomial(1, 0, 0), from: 0, parts: 2, to: 2 },
    { curve: polynomial(1, 0, 0), from: 0, parts: 4, to: 4 },
    { compare: true, curve: polynomial(1, 0, 0, 0), from: 0, parts: 2, to: 2 },
    { curve: reciprocal(12), from: 1, parts: 2, to: 3 },
    { compare: true, curve: polynomial(-1, 4, 0), from: 0, parts: 4, to: 4 },
    { curve: powerOfTwo, from: 0, parts: 2, to: 2 },
    { curve: polynomial(1, 0, 1), from: 0, parts: 4, to: 2 },
    {
      compare: true,
      curve: polynomial(5, 0, 0, 0, 0),
      from: 0,
      parts: 2,
      to: 2,
    },
    { curve: reciprocal(12), from: 1, parts: 4, to: 3 },
    {
      compare: true,
      curve: polynomial(1, 0, -3, 0),
      from: 0,
      parts: 4,
      to: 4,
    },
    { curve: reciprocal(60), from: 1, parts: 4, to: 5 },
    { curve: polynomial(1, -4, 5), from: 0, parts: 6, to: 6 },
    {
      curve: polynomial(5, 0, 0, 0, 0),
      from: -2,
      parts: 4,
      to: 2,
      versus: true,
    },
  ]),
  title: "Il metodo delle parabole",
  unit: UNIT,
});

export const impropriNumerica = [
  definizione,
  illimitato,
  potenze,
  rettaReale,
  discontinuita,
  rettangoli,
  trapezi,
  parabole,
];
