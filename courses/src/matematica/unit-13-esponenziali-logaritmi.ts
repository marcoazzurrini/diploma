import {
  ask,
  askFormula,
  formula,
  fraction,
  fractionTex,
  ramp,
  skill,
  text,
} from "./build.ts";
import type { Fraction, ProblemSpec, StepSpec, TrapSpec } from "./build.ts";

/**
 * Unit 13: exponentials and logarithms. It assumes the properties of powers,
 * rational exponents, equations and inequalities up to second degree and the
 * basics of functions. Logarithms are new: they are built from the question
 * "which exponent gives this number?".
 */

const UNIT = "Esponenziali e logaritmi";

const FUNZIONE_ESPONENZIALE = "mat.x.funzione-esponenziale";
const STESSA_BASE = "mat.x.equazioni-stessa-base";
const SOSTITUZIONE = "mat.x.equazioni-sostituzione";
const DISEQUAZIONI_ESPONENZIALI = "mat.x.disequazioni-esponenziali";
const NUMERO_E = "mat.x.numero-e";
const LOGARITMO = "mat.x.logaritmo";
const LOGARITMO_CALCOLO = "mat.x.logaritmo-calcolo";
const PROPRIETA = "mat.x.proprieta";
const CAMBIO_BASE = "mat.x.cambio-base";
const FUNZIONE_LOGARITMO = "mat.x.funzione-logaritmo";
const DOMINIO_LOGARITMI = "mat.x.dominio-logaritmi";
const EQUAZIONI_LOGARITMICHE = "mat.x.equazioni-logaritmiche";
const EQUAZIONI_CON_LOGARITMI = "mat.x.equazioni-con-logaritmi";
const DISEQUAZIONI_LOGARITMICHE = "mat.x.disequazioni-logaritmiche";
const CRESCITA = "mat.x.crescita";

const ESPONENTE_NEGATIVO = "mat.p.esponente-negativo";
const POTENZA_DI_POTENZA = "mat.p.potenza-di-potenza";
const PRODOTTO_STESSA_BASE = "mat.p.prodotto-stessa-base";
const ESPONENTE_RAZIONALE = "mat.k.esponente-razionale";
const VERSO_CAMBIA = "mat.e.disequazioni-verso";
const DUE_LATI = "mat.e.due-lati";
const FORMULA_RISOLUTIVA = "mat.s.formula";
const DISEQUAZIONI_SECONDO = "mat.s.disequazioni";
const DISEQUAZIONI_FRATTE = "mat.s.disequazioni-fratte";
const CONCETTO_FUNZIONE = "mat.fn.concetto";
const MONOTONIA = "mat.fn.monotonia";
const INVERSA = "mat.fn.inversa";
const DOMINIO_MISTO = "mat.fn.dominio-misto";
const AUMENTO_SCONTO = "mat.d.aumento-sconto";

const POTENZA_NEGATIVA = `${FUNZIONE_ESPONENZIALE}.negativa`;
const DIVIDE_PER_BASE = `${STESSA_BASE}.divisione`;
const BASI_MOLTIPLICATE = `${STESSA_BASE}.basi`;
const T_NEGATIVO = `${SOSTITUZIONE}.t-negativo`;
const VERSO_ESPONENZIALE = `${DISEQUAZIONI_ESPONENZIALI}.verso`;
const LOGARITMO_DIVISIONE = `${LOGARITMO}.divisione`;
const SEGNO_PERSO = `${LOGARITMO_CALCOLO}.segno`;
const LOGARITMO_SOMMA = `${PROPRIETA}.somma`;
const LOGARITMO_PRODOTTO = `${PROPRIETA}.prodotto`;
const FRAZIONE_ROVESCIATA = `${CAMBIO_BASE}.rovesciato`;
const ZERO_ARGOMENTO = `${FUNZIONE_LOGARITMO}.zero`;
const ARGOMENTO_NULLO = `${DOMINIO_LOGARITMI}.uguale`;
const FUORI_DOMINIO = `${EQUAZIONI_LOGARITMICHE}.dominio`;
const BASE_SCAMBIATA = `${EQUAZIONI_CON_LOGARITMI}.rovesciato`;
const VERSO_LOGARITMICO = `${DISEQUAZIONI_LOGARITMICHE}.verso`;
const DOMINIO_DIMENTICATO = `${DISEQUAZIONI_LOGARITMICHE}.dominio`;
const CRESCITA_LINEARE = `${CRESCITA}.lineare`;

type Draft = Omit<ProblemSpec, "difficulty">;

/** Problems already written out, listed from easy to hard. */
const listed = (drafts: readonly Draft[]) => ramp(drafts, (draft) => draft);

const SLACK = 1e-9;

/** A number as it is printed and its value. */
interface Num {
  readonly tex: string;
  readonly value: number;
}

/** The fraction in lowest terms that a computed value stands for. */
const exact = (value: number): Fraction => {
  for (let bottom = 1; bottom <= 1024; bottom += 1) {
    const top = Math.round(value * bottom);

    if (Math.abs(value * bottom - top) < SLACK) {
      return fraction(top, bottom);
    }
  }

  return fraction(Math.round(value), 1);
};

/** A computed value without the rounding dust of floating point. */
const tidy = (value: number): number => {
  const result = exact(value);

  return result.top / result.bottom;
};

const fractionOrWhole = (value: Fraction): string =>
  value.bottom === 1 ? String(value.top) : fractionTex(value.top, value.bottom);

/** A value in TeX: whole, a fraction, or the square root of one of them. */
const numTex = (value: number): string => {
  const direct = exact(value);

  if (Math.abs(direct.top / direct.bottom - value) < SLACK) {
    return fractionOrWhole(direct);
  }

  return `\\sqrt{${fractionOrWhole(exact(value * value))}}`;
};

/** A value inside a sentence, such as 1/4 or −2. */
const plainOf = (value: number): string => {
  const result = exact(value);
  const sign = result.top < 0 ? "−" : "";
  const size = Math.abs(result.top);

  return result.bottom === 1
    ? `${sign}${size}`
    : `${sign}${size}/${result.bottom}`;
};

const numOf = (value: number): Num => ({ tex: numTex(value), value });

const ratio = (top: number, bottom: number): Num => numOf(top / bottom);

const EULER: Num = { tex: "e", value: Math.E };

const isPlain = (tex: string): boolean => /^(?:[0-9]+|[a-z])$/u.test(tex);

/** A power as it is printed: a base that is not a plain number takes brackets. */
const powerTex = (base: Num, exponent: string): string =>
  isPlain(base.tex)
    ? `${base.tex}^{${exponent}}`
    : `\\left(${base.tex}\\right)^{${exponent}}`;

/** A logarithm as it is printed; base e is written ln. */
const logTex = (base: Num, argument: string): string => {
  const body =
    isPlain(argument) || /^\\(?:frac|sqrt)/u.test(argument)
      ? ` ${argument}`
      : `\\left(${argument}\\right)`;

  return base.tex === "e" ? `\\ln${body}` : `\\log_{${base.tex}}${body}`;
};

const termTex = (coefficient: number, letter: string): string => {
  if (coefficient === 1) {
    return letter;
  }

  if (coefficient === -1) {
    return `-${letter}`;
  }

  return `${coefficient}${letter}`;
};

const signed = (value: number): string =>
  value < 0 ? ` - ${-value}` : ` + ${value}`;

const signedTerm = (coefficient: number, letter: string): string =>
  coefficient < 0
    ? ` - ${termTex(-coefficient, letter)}`
    : ` + ${termTex(coefficient, letter)}`;

/** The polynomial m·x + q as it is printed. */
const linearTex = (slope: number, constant: number): string => {
  if (slope === 0) {
    return String(constant);
  }

  if (constant === 0) {
    return termTex(slope, "x");
  }

  return `${termTex(slope, "x")}${signed(constant)}`;
};

/** The polynomial a·x² + b·x + c as it is printed. */
const quadraticTex = (a: number, b: number, c: number): string =>
  `${termTex(a, "x^{2}")}${b === 0 ? "" : signedTerm(b, "x")}${c === 0 ? "" : signed(c)}`;

/** One term of a sum, with its sign and without a coefficient 1. */
const scaled = (coefficient: number, body: string, first: boolean): string => {
  const size =
    Math.abs(coefficient) === 1
      ? body
      : `${numTex(Math.abs(coefficient))} \\cdot ${body}`;

  if (first) {
    return coefficient < 0 ? `-${size}` : size;
  }

  return coefficient < 0 ? ` - ${size}` : ` + ${size}`;
};

/** The two real solutions of a·x² + b·x + c = 0, smaller first. */
const rootsOf = (
  a: number,
  b: number,
  c: number
): readonly [number, number] => {
  const spread = Math.sqrt(b * b - 4 * a * c);
  const first = (-b - spread) / (2 * a);
  const second = (-b + spread) / (2 * a);

  return [Math.min(first, second), Math.max(first, second)];
};

/** A logarithm as a number; it has no value when the argument is not positive. */
const logOf = (base: number, argument: number): number =>
  argument > 0 ? Math.log(argument) / Math.log(base) : Number.NaN;

const isSimple = (value: number): boolean =>
  Math.abs(value * 600 - Math.round(value * 600)) < 1e-6;

/**
 * The step that asks for a computed value. A fraction the number check cannot
 * take, such as 1/9, is asked as numerator and denominator.
 */
const askExact = (
  label: string,
  value: number,
  trap?: TrapSpec
): readonly StepSpec[] => {
  const result = exact(value);
  const options = trap === undefined ? {} : { trap };

  if (isSimple(value)) {
    return [ask(`${label} =`, result.top / result.bottom, options)];
  }

  return [
    ask(`${label}: numeratore della frazione ridotta`, result.top, options),
    ask(`${label}: denominatore`, result.bottom),
  ];
};

type Verse = "lt" | "le" | "gt" | "ge";

interface VerseRule {
  readonly flipped: Verse;
  readonly holds: (left: number, right: number) => boolean;
  readonly tex: string;
}

const VERSES: Record<Verse, VerseRule> = {
  ge: {
    flipped: "le",
    holds: (left, right) => left >= right - SLACK,
    tex: "\\ge",
  },
  gt: {
    flipped: "lt",
    holds: (left, right) => left > right + SLACK,
    tex: ">",
  },
  le: {
    flipped: "ge",
    holds: (left, right) => left <= right + SLACK,
    tex: "\\le",
  },
  lt: {
    flipped: "gt",
    holds: (left, right) => left < right - SLACK,
    tex: "<",
  },
};

/** How many whole numbers from −reach to reach pass a test. */
const countIntegers = (
  holds: (x: number) => boolean,
  reach: number
): number => {
  let total = 0;

  for (let x = -reach; x <= reach; x += 1) {
    if (holds(x)) {
      total += 1;
    }
  }

  return total;
};

const countPrompt = (reach: number, what: string): string =>
  `Quanti numeri interi da −${reach} a ${reach}, estremi compresi, ${what}?`;

/* ------------------------------------------------------------------ */
/* 1. The exponential function                                         */
/* ------------------------------------------------------------------ */

const exponentialTex = (base: Num, factor: number): string =>
  `f(x) = ${factor === 1 ? "" : `${factor} \\cdot `}${powerTex(base, "x")}`;

const valueOfPower = (base: Num, input: number, factor = 1): Draft => ({
  prompt: [
    text("Calcola il valore della funzione nel punto indicato."),
    formula(`${exponentialTex(base, factor)} \\qquad x = ${numTex(input)}`),
  ],
  steps: askExact(
    `f(${plainOf(input)})`,
    factor * base.value ** input,
    input < 0 && base.value > 1
      ? {
          misconceptionId: POTENZA_NEGATIVA,
          value: -factor * base.value ** -input,
        }
      : undefined
  ),
});

const baseThrough = (base: Num, input: number): Draft => ({
  prompt: [
    text(
      "Il grafico della funzione passa per il punto P. Trova la base a, che è positiva."
    ),
    formula(
      `y = a^{x} \\qquad P\\left(${numTex(input)};\\ ${numTex(base.value ** input)}\\right)`
    ),
  ],
  steps: askExact("a", base.value),
});

const extremeOfPower = (
  base: Num,
  inputs: readonly number[],
  wanted: "largest" | "smallest"
): Draft => {
  const values = inputs.map((input) => base.value ** input);

  return {
    prompt: [
      text(
        wanted === "largest"
          ? "Calcola la funzione nei tre punti. Scrivi il valore più grande che trovi."
          : "Calcola la funzione nei tre punti. Scrivi il valore più piccolo che trovi."
      ),
      formula(
        `${exponentialTex(base, 1)} \\qquad x = ${inputs.map(numTex).join(",\\ ")}`
      ),
    ],
    steps: askExact(
      wanted === "largest" ? "Valore più grande" : "Valore più piccolo",
      wanted === "largest" ? Math.max(...values) : Math.min(...values)
    ),
  };
};

const fittedPower = (factor: number, base: Num, input: number): Draft => ({
  prompt: [
    text(
      "Della funzione conosci due valori. Trova k e la base a, che è positiva."
    ),
    formula(
      `f(x) = k \\cdot a^{x} \\qquad f(0) = ${numTex(factor)} \\qquad f(${input}) = ${numTex(factor * base.value ** input)}`
    ),
  ],
  steps: [...askExact("k", factor), ...askExact("a", base.value)],
});

const funzioneEsponenziale = skill({
  contains: [[ESPONENTE_NEGATIVO, 0.5]],
  example: {
    prompt: [
      text("Calcola f(−2) e f(1/2). Poi di’ se la funzione cresce o cala."),
      formula("f(x) = \\left(\\frac{1}{4}\\right)^{x}"),
    ],
    steps: [
      [
        text(
          "Esponente negativo: rovescia la base e cambia segno all’esponente."
        ),
        formula("\\left(\\frac{1}{4}\\right)^{-2} = 4^{2} = 16"),
      ],
      [
        text("Esponente 1/2: è la radice quadrata."),
        formula(
          "\\left(\\frac{1}{4}\\right)^{\\frac{1}{2}} = \\sqrt{\\frac{1}{4}} = \\frac{1}{2}"
        ),
      ],
      [
        text(
          "La base 1/4 è minore di 1: la funzione è decrescente. Infatti passando da x = −2 a x = 1/2 il valore scende da 16 a 1/2."
        ),
      ],
    ],
  },
  id: FUNZIONE_ESPONENZIALE,
  lesson: [
    text(
      "Finora nelle potenze la x stava alla base, come in x². Ora è il contrario: la base è un numero fisso e la x sta all’esponente."
    ),
    formula("y = a^{x} \\qquad a > 0,\\ a \\ne 1"),
    text(
      "Questa è la funzione esponenziale di base a. La base deve essere positiva e diversa da 1. Con a = 1 il risultato sarebbe sempre 1."
    ),
    text(
      "Per calcolarla usi le potenze che conosci, anche con esponente zero, negativo o frazionario."
    ),
    formula(
      "2^{3} = 8 \\qquad 2^{0} = 1 \\qquad 2^{-2} = \\frac{1}{4} \\qquad 4^{\\frac{1}{2}} = 2"
    ),
    text(
      "Il dominio è tutto R: ogni x va bene. Il risultato è sempre positivo. Il grafico passa sempre per il punto (0; 1), perché a alla 0 fa 1."
    ),
    text(
      "Se a > 1 la funzione è crescente: quando x aumenta, il valore aumenta. Se a è tra 0 e 1 la funzione è decrescente: il valore si avvicina a 0 senza mai toccarlo."
    ),
    formula(
      "\\left(\\frac{1}{2}\\right)^{1} = \\frac{1}{2} \\qquad \\left(\\frac{1}{2}\\right)^{2} = \\frac{1}{4} \\qquad \\left(\\frac{1}{2}\\right)^{3} = \\frac{1}{8}"
    ),
    text(
      "Errore tipico: pensare che un esponente negativo dia un numero negativo. 2 alla −2 non è −4: è 1/4, un numero positivo."
    ),
  ],
  misconceptions: [
    {
      answer: 0.25,
      description:
        "Pensi che un esponente negativo renda negativo il risultato",
      id: POTENZA_NEGATIVA,
      note: "L’esponente negativo rovescia la base, non cambia il segno. 2 alla −2 è 1 diviso 2², cioè 1/4.",
      question: "Quanto vale 2 alla −2? Scrivi il numero decimale.",
      remedyTopicId: ESPONENTE_NEGATIVO,
    },
  ],
  needs: [ESPONENTE_NEGATIVO, ESPONENTE_RAZIONALE, CONCETTO_FUNZIONE],
  after: [MONOTONIA],
  problems: listed([
    valueOfPower(numOf(2), 3),
    valueOfPower(numOf(3), 2),
    valueOfPower(numOf(5), 0),
    valueOfPower(numOf(2), -2),
    valueOfPower(ratio(1, 2), 3),
    valueOfPower(ratio(1, 3), -2),
    baseThrough(numOf(5), 2),
    valueOfPower(numOf(2), 4, 3),
    extremeOfPower(ratio(1, 2), [-3, 0, 2], "largest"),
    valueOfPower(numOf(9), 1 / 2),
    baseThrough(ratio(1, 3), 2),
    extremeOfPower(numOf(3), [-1, 0, 2], "smallest"),
    valueOfPower(numOf(8), 2 / 3),
    fittedPower(4, numOf(3), 2),
  ]),
  title: "La funzione esponenziale",
  unit: UNIT,
});

/* ------------------------------------------------------------------ */
/* 2. Exponential equations with the same base                         */
/* ------------------------------------------------------------------ */

/**
 * One member of an equation between powers of a common root:
 * (root^power)^(slope·x + constant). A slope of 0 prints the plain number.
 */
type Side = readonly [power: number, slope: number, constant: number];

const sideTex = (root: number, [power, slope, constant]: Side): string =>
  slope === 0
    ? numTex(root ** (power * constant))
    : powerTex(numOf(root ** power), linearTex(slope, constant));

/** The exponent of the common root in one member, at x. */
const sideExponent = ([power, slope, constant]: Side, x: number): number =>
  power * (slope * x + constant);

/** The x where the two members have the same exponent of the root. */
const meeting = (left: Side, right: Side): number =>
  (right[0] * right[2] - left[0] * left[2]) /
  (left[0] * left[1] - right[0] * right[1]);

const sameBase = (root: number, left: Side, right: Side): Draft => {
  const isBare =
    left[1] === 1 && left[2] === 0 && right[1] === 0 && right[0] > left[0];

  return {
    prompt: [
      text("Risolvi l’equazione esponenziale."),
      formula(`${sideTex(root, left)} = ${sideTex(root, right)}`),
    ],
    steps: askExact(
      "x",
      meeting(left, right),
      isBare && left[0] >= 1
        ? {
            misconceptionId: DIVIDE_PER_BASE,
            value: root ** (right[0] * right[2]) / root ** left[0],
          }
        : undefined
    ),
  };
};

type Line = readonly [slope: number, constant: number];

const productOfPowers = (
  base: number,
  first: Line,
  second: Line,
  exponent: number
): Draft => {
  const slope = first[0] + second[0];
  const constant = first[1] + second[1];

  return {
    prompt: [
      text("Risolvi l’equazione esponenziale."),
      formula(
        `${base}^{${linearTex(first[0], first[1])}} \\cdot ${base}^{${linearTex(second[0], second[1])}} = ${base ** exponent}`
      ),
    ],
    steps: askExact("x", (exponent - constant) / slope, {
      misconceptionId: BASI_MOLTIPLICATE,
      value: (exponent / 2 - constant) / slope,
    }),
  };
};

const squareExponent = (
  base: number,
  b: number,
  c: number,
  exponent: number
): Draft => {
  const [smaller, larger] = rootsOf(1, b, c - exponent);

  return {
    prompt: [
      text("Risolvi l’equazione esponenziale. Ha due soluzioni."),
      formula(`${base}^{${quadraticTex(1, b, c)}} = ${base ** exponent}`),
    ],
    steps: [
      ...askExact("Soluzione più piccola: x", smaller),
      ...askExact("Soluzione più grande: x", larger),
    ],
  };
};

const equazioniStessaBase = skill({
  after: [PRODOTTO_STESSA_BASE, FORMULA_RISOLUTIVA],
  contains: [[POTENZA_DI_POTENZA, 0.4]],
  example: {
    prompt: [formula("9^{x + 1} = 27^{x}")],
    steps: [
      [
        text("9 e 27 sono potenze di 3. Riscrivi le due basi."),
        formula("\\left(3^{2}\\right)^{x + 1} = \\left(3^{3}\\right)^{x}"),
      ],
      [
        text("Potenza di potenza: moltiplica gli esponenti."),
        formula("3^{2x + 2} = 3^{3x}"),
      ],
      [
        text("Stessa base: uguaglia gli esponenti e risolvi."),
        formula("2x + 2 = 3x \\quad\\Rightarrow\\quad x = 2"),
      ],
      [text("Verifica."), formula("9^{3} = 729 \\qquad 27^{2} = 729")],
    ],
  },
  id: STESSA_BASE,
  lesson: [
    text(
      "Un’equazione esponenziale ha l’incognita all’esponente. La funzione esponenziale non prende mai due volte lo stesso valore. Quindi due potenze con la stessa base sono uguali solo se hanno lo stesso esponente."
    ),
    formula("a^{f(x)} = a^{g(x)} \\iff f(x) = g(x)"),
    text(
      "Metodo. Scrivi i due membri come potenze della stessa base. Poi uguaglia gli esponenti e risolvi l’equazione che resta."
    ),
    formula(
      "2^{x} = 8 \\quad\\Rightarrow\\quad 2^{x} = 2^{3} \\quad\\Rightarrow\\quad x = 3"
    ),
    text(
      "Se le basi sono diverse, cerca una base comune. 4 e 8 sono tutte e due potenze di 2. Usa la potenza di potenza: gli esponenti si moltiplicano."
    ),
    formula(
      "4^{x} = 8 \\quad\\Rightarrow\\quad 2^{2x} = 2^{3} \\quad\\Rightarrow\\quad x = \\frac{3}{2}"
    ),
    text(
      "Frazioni e radici diventano esponenti negativi o frazionari. 1/8 è 2 alla −3. La radice quadrata di 3 è 3 alla 1/2. Il numero 1 è la base alla 0."
    ),
    text(
      "Due errori tipici. In 2 alla x = 8 la x non è 8 ÷ 2. E quando moltiplichi due potenze di 2 la base resta 2: si sommano solo gli esponenti."
    ),
  ],
  misconceptions: [
    {
      answer: 3,
      description:
        "Trovi l’esponente dividendo il numero per la base, come in un’equazione di primo grado",
      id: DIVIDE_PER_BASE,
      note: "La x è un esponente, non un fattore. In 2 alla x = 8 cerchi quante volte moltiplicare 2 per se stesso: 2³ = 8, quindi x = 3.",
      question: "Risolvi 2 alla x = 8. Quanto vale x?",
    },
    {
      answer: 2,
      description:
        "Nel prodotto di due potenze con la stessa base moltiplichi anche le basi",
      id: BASI_MOLTIPLICATE,
      note: "Nel prodotto di potenze con la stessa base la base resta e gli esponenti si sommano: 2 alla x per 2 alla x fa 2 alla 2x. Da 2x = 4 viene x = 2.",
      question: "Risolvi (2 alla x) · (2 alla x) = 16. Quanto vale x?",
      remedyTopicId: PRODOTTO_STESSA_BASE,
    },
  ],
  needs: [FUNZIONE_ESPONENZIALE, POTENZA_DI_POTENZA, DUE_LATI],
  problems: listed([
    sameBase(2, [1, 1, 0], [3, 0, 1]),
    sameBase(3, [1, 1, 0], [4, 0, 1]),
    sameBase(2, [1, 1, 1], [4, 0, 1]),
    sameBase(2, [1, 1, 0], [-3, 0, 1]),
    sameBase(3, [1, 2, -1], [3, 0, 1]),
    sameBase(2, [2, 1, 0], [3, 0, 1]),
    sameBase(2, [-1, 1, 0], [3, 0, 1]),
    sameBase(3, [2, 1, -1], [3, 0, 1]),
    sameBase(3, [1, 1, 0], [1 / 2, 0, 1]),
    sameBase(2, [1, 3, -1], [2, 1, 2]),
    productOfPowers(2, [1, 0], [1, 1], 5),
    sameBase(3, [-1, 2, 0], [2, 1, -2]),
    productOfPowers(3, [1, 2], [2, -1], 4),
    squareExponent(2, -3, 0, 4),
  ]),
  title: "Equazioni esponenziali: stessa base",
  unit: UNIT,
});

/* ------------------------------------------------------------------ */
/* 3. Exponential equations with an auxiliary unknown                  */
/* ------------------------------------------------------------------ */

/** Terms c·base^(x + shift) whose sum is a number; t = base^x makes it linear. */
const collected = (
  base: number,
  solution: number,
  terms: readonly (readonly [coefficient: number, shift: number])[]
): Draft => {
  let total = 0;

  for (const [coefficient, shift] of terms) {
    total += coefficient * base ** (solution + shift);
  }

  const left = terms
    .map(([coefficient, shift], index) =>
      scaled(coefficient, `${base}^{${linearTex(1, shift)}}`, index === 0)
    )
    .join("");

  return {
    prompt: [
      text(
        "Risolvi con l’incognita ausiliaria t. Scrivi ogni potenza con t, poi trova t e infine x."
      ),
      formula(`${left} = ${numTex(total)} \\qquad t = ${base}^{x}`),
    ],
    steps: [...askExact("t", base ** solution), ...askExact("x", solution)],
  };
};

/** The steps for a second-degree equation in t = base^x with solutions first and second. */
const auxiliarySteps = (
  base: number,
  first: number,
  second: number
): readonly StepSpec[] => {
  const kept = [first, second].filter((value) => value > 0);

  return [
    ...askExact("Valore più piccolo di t", Math.min(first, second)),
    ...askExact("Valore più grande di t", Math.max(first, second)),
    ask("Quante soluzioni reali x ha l’equazione?", kept.length, {
      trap: { misconceptionId: T_NEGATIVO, value: 2 },
    }),
    ...askExact(
      "Soluzione più grande: x",
      logOf(base, Math.max(first, second))
    ),
  ];
};

const AUXILIARY_TASK =
  "Risolvi con l’incognita ausiliaria t. Trova i due valori di t, poi torna alla x.";

/**
 * lead·t² − lead·(first + second)·t + lead·first·second = 0 with t = base^x.
 * The square is printed as base^(2x + lift), or as (base²)^x when asked.
 */
const auxiliary = (
  base: number,
  first: number,
  second: number,
  options: { readonly lift?: number; readonly merged?: boolean } = {}
): Draft => {
  const lift = options.lift ?? 0;
  const lead = base ** lift;

  const square =
    options.merged === true
      ? `${base * base}^{x}`
      : `${base}^{${linearTex(2, lift)}}`;

  return {
    prompt: [
      text(AUXILIARY_TASK),
      formula(
        `${square}${scaled(-lead * (first + second), `${base}^{x}`, false)}${signed(lead * first * second)} = 0 \\qquad t = ${base}^{x}`
      ),
    ],
    steps: auxiliarySteps(base, first, second),
  };
};

/** base^x + P·base^(−x) = S, which becomes t² − S·t + P = 0. */
const reciprocal = (base: number, first: number, second: number): Draft => ({
  prompt: [
    text(AUXILIARY_TASK),
    formula(
      `${base}^{x}${scaled(first * second, `${base}^{-x}`, false)} = ${first + second} \\qquad t = ${base}^{x}`
    ),
  ],
  steps: auxiliarySteps(base, first, second),
});

const equazioniSostituzione = skill({
  contains: [[STESSA_BASE, 0.6]],
  example: {
    prompt: [formula("9^{x} - 6 \\cdot 3^{x} - 27 = 0")],
    steps: [
      [
        text("9 alla x è il quadrato di 3 alla x. Poni t = 3 alla x."),
        formula("t^{2} - 6t - 27 = 0"),
      ],
      [
        text("Risolvi l’equazione di secondo grado."),
        formula(
          "t = \\frac{6 \\pm \\sqrt{36 + 108}}{2} = \\frac{6 \\pm 12}{2} \\quad\\Rightarrow\\quad t = 9 \\ \\text{ oppure } \\ t = -3"
        ),
      ],
      [
        text(
          "t = −3 si scarta: una potenza di 3 non è mai negativa. Resta t = 9."
        ),
        formula("3^{x} = 9 \\quad\\Rightarrow\\quad x = 2"),
      ],
    ],
  },
  id: SOSTITUZIONE,
  lesson: [
    text(
      "In alcune equazioni esponenziali ci sono somme di potenze. Non puoi scriverle subito come una potenza uguale a una potenza."
    ),
    formula("2^{2x} - 6 \\cdot 2^{x} + 8 = 0"),
    text(
      "Qui 2 alla 2x è il quadrato di 2 alla x. Dai un nome nuovo a 2 alla x: chiamalo t. La lettera t è l’incognita ausiliaria."
    ),
    formula("t = 2^{x} \\quad\\Rightarrow\\quad t^{2} - 6t + 8 = 0"),
    text(
      "Risolvi l’equazione in t con la formula del secondo grado. Poi torna alla x: per ogni valore di t risolvi un’equazione esponenziale semplice."
    ),
    formula(
      "t = 2 \\Rightarrow 2^{x} = 2 \\Rightarrow x = 1 \\qquad t = 4 \\Rightarrow 2^{x} = 4 \\Rightarrow x = 2"
    ),
    text(
      "Attenzione: t è una potenza con base positiva, quindi t è sempre maggiore di 0. Un valore di t negativo o nullo si scarta: non dà nessuna x."
    ),
    text(
      "Impara a riconoscere t nelle forme nascoste. Una somma all’esponente è un prodotto di potenze. Un esponente con il meno è un reciproco."
    ),
    formula(
      "4^{x} = t^{2} \\qquad 2^{x + 1} = 2t \\qquad 2^{x - 1} = \\frac{t}{2} \\qquad 2^{-x} = \\frac{1}{t}"
    ),
  ],
  misconceptions: [
    {
      answer: 0,
      description:
        "Accetti un valore negativo dell’incognita ausiliaria e gli fai corrispondere una soluzione",
      id: T_NEGATIVO,
      note: "Una potenza con base positiva è sempre positiva. 2 alla x = −4 non ha soluzioni: il valore t = −4 si scarta.",
      question: "Quante soluzioni reali ha l’equazione 2 alla x = −4?",
      remedyTopicId: FUNZIONE_ESPONENZIALE,
    },
  ],
  needs: [STESSA_BASE, FORMULA_RISOLUTIVA],
  problems: listed([
    collected(2, 2, [
      [1, 1],
      [1, 0],
    ]),
    collected(3, 2, [
      [1, 1],
      [-1, 0],
    ]),
    collected(3, 1, [
      [1, 0],
      [1, -1],
    ]),
    collected(2, 3, [
      [1, 2],
      [1, 1],
    ]),
    auxiliary(2, 2, 4),
    auxiliary(3, 1, 9),
    auxiliary(2, 1, 4, { merged: true }),
    auxiliary(2, -2, 8),
    auxiliary(2, 4, 8, { merged: true }),
    auxiliary(3, -1, 9, { merged: true }),
    reciprocal(2, 2, 4),
    reciprocal(2, -2, 4),
    auxiliary(2, 1 / 2, 4, { lift: 1 }),
  ]),
  title: "Equazioni esponenziali: incognita ausiliaria",
  unit: UNIT,
});

/* ------------------------------------------------------------------ */
/* 4. Exponential inequalities                                         */
/* ------------------------------------------------------------------ */

const SOLUTIONS = "sono soluzioni della disequazione";

const powerInequality = (
  root: number,
  left: Side,
  verse: Verse,
  right: Side
): Draft => {
  const hasSmallBase =
    root ** left[0] < 1 || (right[1] !== 0 && root ** right[0] < 1);

  const holdsWith = (rule: VerseRule) => (x: number) =>
    rule.holds(sideExponent(left, x), sideExponent(right, x));

  return {
    prompt: [
      text("Risolvi la disequazione esponenziale."),
      formula(
        `${sideTex(root, left)} ${VERSES[verse].tex} ${sideTex(root, right)}`
      ),
    ],
    steps: [
      ...askExact("Valore di confine: x", meeting(left, right)),
      ask(
        countPrompt(5, SOLUTIONS),
        countIntegers(holdsWith(VERSES[verse]), 5),
        hasSmallBase
          ? {
              trap: {
                misconceptionId: VERSO_ESPONENZIALE,
                value: countIntegers(
                  holdsWith(VERSES[VERSES[verse].flipped]),
                  5
                ),
              },
            }
          : {}
      ),
    ],
  };
};

/** base^(x² + b·x + c) compared with base^exponent, printed as a number. */
const squarePowerInequality = (
  base: Num,
  b: number,
  c: number,
  verse: Verse,
  exponent: number
): Draft => {
  const [smaller, larger] = rootsOf(1, b, c - exponent);
  const direction = base.value > 1 ? 1 : -1;

  const holdsWith = (rule: VerseRule) => (x: number) =>
    rule.holds(direction * (x * x + b * x + c), direction * exponent);

  return {
    prompt: [
      text("Risolvi la disequazione esponenziale."),
      formula(
        `${powerTex(base, quadraticTex(1, b, c))} ${VERSES[verse].tex} ${numTex(base.value ** exponent)}`
      ),
    ],
    steps: [
      ...askExact("Confine più piccolo: x", smaller),
      ...askExact("Confine più grande: x", larger),
      ask(
        countPrompt(5, SOLUTIONS),
        countIntegers(holdsWith(VERSES[verse]), 5),
        base.value < 1
          ? {
              trap: {
                misconceptionId: VERSO_ESPONENZIALE,
                value: countIntegers(
                  holdsWith(VERSES[VERSES[verse].flipped]),
                  5
                ),
              },
            }
          : {}
      ),
    ],
  };
};

const disequazioniEsponenziali = skill({
  after: [DISEQUAZIONI_SECONDO],
  contains: [[STESSA_BASE, 0.5]],
  example: {
    prompt: [
      formula("\\left(\\frac{1}{3}\\right)^{2x - 1} \\ge \\frac{1}{27}"),
    ],
    steps: [
      [
        text("Scrivi il secondo membro con la stessa base."),
        formula(
          "\\left(\\frac{1}{3}\\right)^{2x - 1} \\ge \\left(\\frac{1}{3}\\right)^{3}"
        ),
      ],
      [
        text(
          "La base 1/3 è minore di 1: passando agli esponenti il verso si inverte."
        ),
        formula("2x - 1 \\le 3"),
      ],
      [
        text("Risolvi."),
        formula("2x \\le 4 \\quad\\Rightarrow\\quad x \\le 2"),
      ],
      [
        text("Controlla con x = 0, che deve andare bene: (1/3) alla −1 fa 3."),
        formula("3 \\ge \\frac{1}{27}"),
      ],
    ],
  },
  id: DISEQUAZIONI_ESPONENZIALI,
  lesson: [
    text(
      "Una disequazione esponenziale ha l’incognita all’esponente. Si parte come per l’equazione: stessa base a sinistra e a destra. Poi si confrontano gli esponenti."
    ),
    text(
      "Base maggiore di 1: la funzione è crescente. Potenza più grande significa esponente più grande. Il verso resta uguale."
    ),
    formula(
      "2^{x} > 8 \\quad\\Rightarrow\\quad 2^{x} > 2^{3} \\quad\\Rightarrow\\quad x > 3"
    ),
    text(
      "Base tra 0 e 1: la funzione è decrescente. Potenza più grande significa esponente più piccolo. Il verso si inverte."
    ),
    formula(
      "\\left(\\frac{1}{2}\\right)^{x} > 4 \\quad\\Rightarrow\\quad \\left(\\frac{1}{2}\\right)^{x} > \\left(\\frac{1}{2}\\right)^{-2} \\quad\\Rightarrow\\quad x < -2"
    ),
    text(
      "Controlla sempre con un numero. x = −3 dà (1/2) alla −3, cioè 8, che è maggiore di 4: la soluzione x < −2 è giusta."
    ),
    text(
      "Altra strada: riscrivi 1/2 come 2 alla −1. Ottieni 2 alla −x > 2 alla 2, quindi −x > 2. Dividendo per −1 il verso cambia e ritrovi x < −2."
    ),
    text(
      "Errore tipico: dimenticare di invertire il verso quando la base è minore di 1."
    ),
    text(
      "Ricorda che una potenza è sempre positiva. Quindi 2 alla x > −5 vale per ogni x, mentre 2 alla x < −5 non vale mai."
    ),
  ],
  misconceptions: [
    {
      answer: -3,
      description:
        "Con una base minore di 1 confronti gli esponenti senza invertire il verso",
      id: VERSO_ESPONENZIALE,
      note: "Con base tra 0 e 1 l’esponenziale è decrescente: il verso si inverte. (1/2) alla x > 4 dà x < −2, quindi il più grande intero è −3.",
      question:
        "Qual è il più grande numero intero che risolve (1/2) alla x > 4?",
    },
  ],
  needs: [STESSA_BASE, VERSO_CAMBIA],
  problems: listed([
    powerInequality(2, [1, 1, 0], "gt", [3, 0, 1]),
    powerInequality(3, [1, 1, 0], "le", [2, 0, 1]),
    powerInequality(2, [1, 1, 0], "lt", [-2, 0, 1]),
    powerInequality(2, [1, 1, 1], "ge", [4, 0, 1]),
    powerInequality(2, [-1, 1, 0], "gt", [2, 0, 1]),
    powerInequality(3, [-1, 1, 0], "le", [-2, 0, 1]),
    powerInequality(2, [-1, 1, -1], "lt", [3, 0, 1]),
    powerInequality(5, [1, -1, 1], "gt", [2, 0, 1]),
    powerInequality(2, [-1, -1, 3], "ge", [1, 0, 1]),
    powerInequality(2, [2, 1, 0], "gt", [3, 1, -1]),
    powerInequality(2, [-2, 1, 0], "le", [1, 1, -3]),
    powerInequality(3, [-1, 1, 1], "gt", [-2, 1, -1]),
    squarePowerInequality(numOf(2), -3, 0, "lt", 4),
    squarePowerInequality(ratio(1, 2), 0, -4, "ge", 0),
  ]),
  title: "Disequazioni esponenziali",
  unit: UNIT,
});

/* ------------------------------------------------------------------ */
/* 5. The number e                                                     */
/* ------------------------------------------------------------------ */

/** An expression equal to e^exponent; the exponent is asked. */
const powerOfE = (tex: string, exponent: number): Draft => ({
  prompt: [
    text("Scrivi l’espressione come una sola potenza di e. Trova n."),
    formula(`${tex} = e^{n}`),
  ],
  steps: askExact("n", exponent),
});

/** The natural logarithm of e^exponent, printed as given. */
const naturalLog = (tex: string, exponent: number): Draft => ({
  prompt: [text("Calcola il logaritmo naturale."), formula(`\\ln ${tex}`)],
  steps: askExact("Risultato", Math.log(Math.E ** exponent)),
});

const naturalNumerator = (right: number, constant: number): string => {
  if (constant === 0) {
    return `ln(${right})`;
  }

  return constant < 0
    ? `ln(${right}) + ${-constant}`
    : `ln(${right}) - ${constant}`;
};

/** The exact solution of e^(slope·x + constant) = right, written with ln. */
const naturalSolution = (
  slope: number,
  constant: number,
  right: number
): string => {
  const top = naturalNumerator(right, constant);

  if (slope === 1) {
    return top;
  }

  return constant === 0 ? `${top}/${slope}` : `(${top})/${slope}`;
};

const EXACT_TASK =
  "Risolvi. Scrivi la soluzione esatta con ln, per esempio ln(3)/2.";

const naturalEquation = (
  slope: number,
  constant: number,
  right: number
): Draft => ({
  prompt: [
    text(EXACT_TASK),
    formula(`e^{${linearTex(slope, constant)}} = ${right}`),
  ],
  steps: [askFormula("x =", naturalSolution(slope, constant, right))],
});

const numeroE = skill({
  after: [DISEQUAZIONI_ESPONENZIALI],
  example: {
    prompt: [
      text("Calcola."),
      formula("\\ln \\frac{e^{5}}{e^{2}} + e^{\\ln 3}"),
    ],
    steps: [
      [
        text("Quoziente di potenze con la stessa base: sottrai gli esponenti."),
        formula("\\frac{e^{5}}{e^{2}} = e^{3}"),
      ],
      [
        text("ln chiede l’esponente da dare a e. Qui l’esponente è 3."),
        formula("\\ln e^{3} = 3"),
      ],
      [
        text(
          "ln 3 è l’esponente che porta e a 3. Se lo dai a e, ottieni proprio 3."
        ),
        formula("e^{\\ln 3} = 3"),
      ],
      [text("Somma."), formula("3 + 3 = 6")],
    ],
  },
  id: NUMERO_E,
  lesson: [
    text(
      "Tra tutte le basi ce n’è una speciale, usata in tutta l’analisi. È un numero irrazionale e si indica con la lettera e. Si chiama numero di Nepero."
    ),
    formula("e = 2{,}71828\\ldots"),
    text(
      "e non è un’incognita: è un numero fisso, come π. Sta tra 2 e 3. Le sue cifre decimali non finiscono mai e non si ripetono."
    ),
    text(
      "La funzione y = e alla x è un’esponenziale con base maggiore di 1. Quindi è crescente, sempre positiva e passa per (0; 1). Valgono tutte le proprietà delle potenze."
    ),
    formula(
      "e^{0} = 1 \\qquad e^{3} \\cdot e^{2} = e^{5} \\qquad \\frac{1}{e^{2}} = e^{-2} \\qquad \\sqrt{e} = e^{\\frac{1}{2}}"
    ),
    text(
      "Domanda inversa: quale esponente devo dare a e per ottenere un certo numero? Questo esponente si chiama logaritmo naturale e si scrive ln. È la funzione inversa di e alla x."
    ),
    formula(
      "\\ln e^{4} = 4 \\qquad \\ln e = 1 \\qquad \\ln 1 = 0 \\qquad e^{\\ln a} = a \\ \\ (a > 0)"
    ),
    text(
      "ln e = 1 perché e alla 1 fa e. ln 1 = 0 perché e alla 0 fa 1. L’ultima formula dice che le due operazioni si annullano a vicenda."
    ),
    text(
      "Se il numero non è una potenza evidente di e, il risultato resta scritto con ln. L’equazione e alla x = 5 ha soluzione x = ln 5. È un numero preciso, circa 1,6, ma si lascia in questa forma esatta."
    ),
  ],
  needs: [STESSA_BASE],
  problems: listed([
    {
      prompt: [
        text(
          "Il numero e vale circa 2,71828. Arrotondalo a due cifre decimali."
        ),
      ],
      steps: [ask("e ≈", Math.round(Math.E * 100) / 100)],
    },
    powerOfE("e^{3} \\cdot e^{2}", 3 + 2),
    powerOfE("\\frac{e^{7}}{e^{4}}", 7 - 4),
    naturalLog("e^{4}", 4),
    naturalLog("e", 1),
    naturalLog("1", 0),
    powerOfE("\\frac{1}{e^{3}}", -3),
    naturalLog("\\frac{1}{e^{2}}", -2),
    {
      prompt: [text("Calcola."), formula("e^{\\ln 7}")],
      steps: askExact("Risultato", Math.exp(Math.log(7))),
    },
    naturalLog("\\sqrt{e}", 1 / 2),
    {
      prompt: [
        text("Risolvi l’equazione."),
        formula(`e^{${linearTex(2, -1)}} = e^{5}`),
      ],
      steps: askExact("x", (5 - -1) / 2),
    },
    {
      prompt: [
        text(
          "Sai che e sta tra 2,7 e 2,8. Calcola 2,7² e 2,8² a mano. Tra quali interi consecutivi sta e²?"
        ),
      ],
      steps: [
        ask(
          "Il più grande numero intero minore di e²",
          Math.floor(Math.E ** 2)
        ),
      ],
    },
    naturalEquation(1, 0, 5),
    naturalEquation(3, 0, 2),
  ]),
  title: "Il numero e",
  unit: UNIT,
});

/* ------------------------------------------------------------------ */
/* 6. What a logarithm is                                              */
/* ------------------------------------------------------------------ */

const logValue = (
  base: Num,
  argument: Num,
  task: string,
  trap?: TrapSpec
): Draft => ({
  prompt: [text(task), formula(logTex(base, argument.tex))],
  steps: askExact("Risultato", logOf(base.value, argument.value), trap),
});

const FIRST_LOG_TASK =
  "Calcola il logaritmo. Chiediti: la base elevata a che cosa dà l’argomento?";

const firstLog = (base: number, argument: number): Draft =>
  logValue(
    numOf(base),
    numOf(argument),
    FIRST_LOG_TASK,
    argument > base
      ? { misconceptionId: LOGARITMO_DIVISIONE, value: argument / base }
      : undefined
  );

const whichExponent = (base: number, exponent: number): Draft => ({
  prompt: [
    text(
      `Quale esponente devi dare a ${base} per ottenere ${base ** exponent}?`
    ),
  ],
  steps: [
    ask("Esponente", tidy(logOf(base, base ** exponent)), {
      trap: {
        misconceptionId: LOGARITMO_DIVISIONE,
        value: base ** exponent / base,
      },
    }),
  ],
});

const toPower = (base: number, exponent: number): Draft => ({
  prompt: [
    text("Riscrivi l’uguaglianza come potenza. Trova i tre numeri a, c, b."),
    formula(
      `\\log_{${base}} ${base ** exponent} = ${exponent} \\iff a^{c} = b`
    ),
  ],
  steps: [
    ask("a =", base),
    ask("c =", tidy(logOf(base, base ** exponent))),
    ask("b =", base ** exponent),
  ],
});

const toLog = (base: number, exponent: number): Draft => ({
  prompt: [
    text("Riscrivi l’uguaglianza come logaritmo. Trova i tre numeri a, b, c."),
    formula(
      `${base}^{${exponent}} = ${base ** exponent} \\iff \\log_{a} b = c`
    ),
  ],
  steps: [
    ask("a =", base),
    ask("b =", base ** exponent),
    ask("c =", tidy(logOf(base, base ** exponent))),
  ],
});

const findArgument = (base: Num, exponent: number): Draft => ({
  prompt: [
    text("Trova x usando la definizione di logaritmo."),
    formula(`${logTex(base, "x")} = ${numTex(exponent)}`),
  ],
  steps: askExact("x", base.value ** exponent),
});

const findBase = (base: Num, exponent: number): Draft => ({
  prompt: [
    text(
      "Trova la base a, che è positiva, usando la definizione di logaritmo."
    ),
    formula(
      `\\log_{a} ${numTex(base.value ** exponent)} = ${numTex(exponent)}`
    ),
  ],
  steps: askExact("a", base.value),
});

const logaritmo = skill({
  after: [NUMERO_E],
  example: {
    prompt: [text("Calcola il logaritmo."), formula("\\log_{4} 64")],
    steps: [
      [text("Fatti la domanda: 4 elevato a che cosa dà 64?")],
      [
        text("Moltiplica 4 per se stesso finché arrivi a 64."),
        formula("4 \\cdot 4 = 16 \\qquad 16 \\cdot 4 = 64"),
      ],
      [text("Hai usato tre fattori 4."), formula("4^{3} = 64")],
      [
        text("L’esponente trovato è il logaritmo."),
        formula("\\log_{4} 64 = 3"),
      ],
    ],
  },
  id: LOGARITMO,
  lesson: [
    text(
      "Sai risolvere 2 alla x = 8: la x vale 3, perché 2³ = 8. Hai cercato un esponente. Questo esponente ha un nome: logaritmo."
    ),
    text(
      "Il logaritmo in base 2 di 8 è l’esponente che devi dare a 2 per ottenere 8. Si scrive così."
    ),
    formula("\\log_{2} 8 = 3 \\quad \\text{perché} \\quad 2^{3} = 8"),
    text(
      "In generale: il logaritmo in base a di b è l’esponente c che, dato ad a, produce b. Le due scritture qui sotto dicono la stessa cosa."
    ),
    formula("\\log_{a} b = c \\iff a^{c} = b"),
    text(
      "a si chiama base, b si chiama argomento. La base è positiva e diversa da 1. L’argomento è positivo, perché una potenza con base positiva non è mai negativa né zero."
    ),
    text(
      "Due casi fissi. Il logaritmo di 1 vale 0 in ogni base, perché a alla 0 fa 1. Il logaritmo della base vale 1, perché a alla 1 fa a."
    ),
    formula("\\log_{a} 1 = 0 \\qquad \\log_{a} a = 1"),
    text(
      "Errore tipico: dividere l’argomento per la base. Il logaritmo in base 2 di 8 non è 8 ÷ 2 = 4. È 3, perché 2³ = 8."
    ),
  ],
  misconceptions: [
    {
      answer: 3,
      description: "Calcoli il logaritmo dividendo l’argomento per la base",
      id: LOGARITMO_DIVISIONE,
      note: "Il logaritmo è un esponente. Per il logaritmo in base 2 di 8 cerchi l’esponente che porta 2 a 8: 2³ = 8, quindi vale 3.",
      question: "Quanto vale il logaritmo in base 2 di 8?",
    },
  ],
  needs: [STESSA_BASE],
  problems: listed([
    whichExponent(2, 3),
    whichExponent(10, 2),
    whichExponent(3, 4),
    firstLog(2, 16),
    firstLog(5, 25),
    firstLog(7, 7),
    firstLog(3, 1),
    toPower(5, 3),
    firstLog(10, 1000),
    toLog(2, 5),
    findArgument(numOf(3), 3),
    findBase(numOf(7), 2),
    firstLog(2, 64),
    findArgument(numOf(10), 4),
  ]),
  title: "Che cos’è un logaritmo",
  unit: UNIT,
});

/* ------------------------------------------------------------------ */
/* 7. Computing a logarithm                                            */
/* ------------------------------------------------------------------ */

const COMPUTE_LOG_TASK =
  "Calcola il logaritmo. Scrivi l’argomento come potenza della base.";

/** A logarithm whose result may be negative or a fraction. */
const anyLog = (base: Num, argument: Num): Draft => {
  const value = logOf(base.value, argument.value);

  return logValue(
    base,
    argument,
    COMPUTE_LOG_TASK,
    value < 0
      ? { misconceptionId: SEGNO_PERSO, value: tidy(-value) }
      : undefined
  );
};

const logCombination = (
  terms: readonly (readonly [sign: 1 | -1, base: Num, argument: Num])[]
): Draft => {
  let total = 0;

  for (const [sign, base, argument] of terms) {
    total += sign * logOf(base.value, argument.value);
  }

  return {
    prompt: [
      text("Calcola ogni logaritmo, poi fai le operazioni."),
      formula(
        terms
          .map(([sign, base, argument], index) =>
            scaled(sign, logTex(base, argument.tex), index === 0)
          )
          .join("")
      ),
    ],
    steps: askExact("Risultato", total),
  };
};

const logaritmoCalcolo = skill({
  contains: [
    [LOGARITMO, 0.8],
    [STESSA_BASE, 0.3],
  ],
  example: {
    prompt: [text("Calcola il logaritmo."), formula("\\log_{27} 9")],
    steps: [
      [
        text("Chiama x il logaritmo e passa alla forma esponenziale."),
        formula("\\log_{27} 9 = x \\iff 27^{x} = 9"),
      ],
      [text("27 e 9 sono potenze di 3."), formula("3^{3x} = 3^{2}")],
      [
        text("Uguaglia gli esponenti."),
        formula("3x = 2 \\quad\\Rightarrow\\quad x = \\frac{2}{3}"),
      ],
    ],
  },
  id: LOGARITMO_CALCOLO,
  lesson: [
    text(
      "Finora il risultato era un intero positivo. Ma un esponente può essere anche negativo o frazionario. Lo stesso vale per un logaritmo."
    ),
    text(
      "Metodo. Scrivi l’argomento come potenza della base. L’esponente che trovi è il logaritmo."
    ),
    formula("\\log_{3} \\frac{1}{9} = \\log_{3} 3^{-2} = -2"),
    text(
      "Con base maggiore di 1, un argomento minore di 1 dà un logaritmo negativo. Un argomento che è una radice della base dà una frazione."
    ),
    formula("\\log_{2} \\sqrt{2} = \\log_{2} 2^{\\frac{1}{2}} = \\frac{1}{2}"),
    text(
      "Se l’argomento non è una potenza evidente della base, cerca una base comune. Chiama x il logaritmo e risolvi l’equazione esponenziale."
    ),
    formula(
      "\\log_{4} 8 = x \\iff 4^{x} = 8 \\iff 2^{2x} = 2^{3} \\iff x = \\frac{3}{2}"
    ),
    text(
      "Scritture da conoscere. ln è il logaritmo in base e. Il logaritmo in base 10 si chiama decimale: qui la base 10 è sempre scritta."
    ),
    text(
      "Errore tipico: perdere il segno meno. Il logaritmo in base 3 di 1/9 non è 2, perché 3² fa 9 e non 1/9."
    ),
  ],
  misconceptions: [
    {
      answer: -2,
      description:
        "Ignori che l’argomento è una frazione e dai al logaritmo il segno positivo",
      id: SEGNO_PERSO,
      note: "1/4 è 2 alla −2, non 2 alla 2. Con base maggiore di 1, un argomento minore di 1 ha logaritmo negativo.",
      question: "Quanto vale il logaritmo in base 2 di 1/4?",
    },
  ],
  needs: [LOGARITMO, ESPONENTE_NEGATIVO, ESPONENTE_RAZIONALE],
  problems: listed([
    anyLog(numOf(2), ratio(1, 8)),
    anyLog(numOf(3), ratio(1, 9)),
    anyLog(numOf(10), { tex: "0{,}01", value: 0.01 }),
    anyLog(numOf(2), numOf(Math.sqrt(2))),
    anyLog(numOf(4), numOf(2)),
    anyLog(ratio(1, 2), numOf(8)),
    anyLog(numOf(4), numOf(8)),
    anyLog(numOf(8), numOf(4)),
    findArgument(ratio(1, 2), -3),
    anyLog(numOf(9), ratio(1, 27)),
    findArgument(numOf(9), 3 / 2),
    anyLog(numOf(Math.sqrt(2)), numOf(8)),
    logCombination([
      [1, numOf(2), numOf(8)],
      [1, numOf(3), numOf(9)],
      [-1, numOf(5), ratio(1, 5)],
    ]),
    findBase(numOf(4), -2),
  ]),
  title: "Calcolare un logaritmo",
  unit: UNIT,
});

/* ------------------------------------------------------------------ */
/* 8. Properties of logarithms                                         */
/* ------------------------------------------------------------------ */

/** A sum of multiples of logarithms in one base that collapses to a number. */
const logSum = (
  base: number,
  terms: readonly (readonly [coefficient: number, argument: number])[]
): Draft => {
  let total = 0;

  for (const [coefficient, argument] of terms) {
    total += coefficient * logOf(base, argument);
  }

  return {
    prompt: [
      text("Calcola. Usa le proprietà per unire i logaritmi in uno solo."),
      formula(
        terms
          .map(([coefficient, argument], index) => {
            const size = Math.abs(coefficient);
            const body = logTex(numOf(base), String(argument));
            const term = size === 1 ? body : `${numTex(size)}\\,${body}`;

            return scaled(coefficient < 0 ? -1 : 1, term, index === 0);
          })
          .join("")
      ),
    ],
    steps: askExact("Risultato", total),
  };
};

const insideTask = "Calcola. Guarda bene che cosa c’è dentro il logaritmo.";

const logOfSum = (base: number, first: number, second: number): Draft => ({
  prompt: [
    text(insideTask),
    formula(logTex(numOf(base), `${first} + ${second}`)),
  ],
  steps: askExact("Risultato", logOf(base, first + second), {
    misconceptionId: LOGARITMO_SOMMA,
    value: tidy(logOf(base, first) + logOf(base, second)),
  }),
});

const logOfProduct = (base: number, first: number, second: number): Draft => ({
  prompt: [
    text(insideTask),
    formula(logTex(numOf(base), `${first} \\cdot ${second}`)),
  ],
  steps: askExact("Risultato", logOf(base, first * second), {
    misconceptionId: LOGARITMO_PRODOTTO,
    value: tidy(logOf(base, first) * logOf(base, second)),
  }),
});

/** log_base(factor·x^exponent) = k + m·log_base x: the numbers k and m. */
const logOfMonomial = (
  base: number,
  factor: number,
  exponent: number
): Draft => {
  const inside = exponent === 1 ? `${factor}x` : `${factor}x^{${exponent}}`;
  const tail = logTex(numOf(base), "x");

  return {
    prompt: [
      text(
        exponent === 1
          ? "Sviluppa il logaritmo con le proprietà, per x positivo. Trova il numero k."
          : "Sviluppa il logaritmo con le proprietà, per x positivo. Trova i numeri k e m."
      ),
      formula(
        exponent === 1
          ? `${logTex(numOf(base), inside)} = k + ${tail}`
          : `${logTex(numOf(base), inside)} = k + m \\cdot ${tail}`
      ),
    ],
    steps:
      exponent === 1
        ? askExact("k", logOf(base, factor))
        : [...askExact("k", logOf(base, factor)), ask("m =", exponent)],
  };
};

const logOfRoot = (base: number, index: number, exponent: number): Draft => ({
  prompt: [
    text("Sviluppa il logaritmo con le proprietà, per x positivo. Trova k."),
    formula(
      `${logTex(numOf(base), `\\sqrt[${index}]{x^{${exponent}}}`)} = k \\cdot ${logTex(numOf(base), "x")}`
    ),
  ],
  steps: askExact("k", exponent / index),
});

const logOfQuotient = (
  first: number,
  second: number,
  third: number
): Draft => ({
  prompt: [
    text(
      "Sviluppa il logaritmo con le proprietà, per a, b, c positivi. Trova m, n, p."
    ),
    formula(
      `\\ln \\frac{a^{${first}} b^{${second}}}{c^{${third}}} = m \\ln a + n \\ln b + p \\ln c`
    ),
  ],
  steps: [ask("m =", first), ask("n =", second), ask("p =", -third)],
});

const proprieta = skill({
  after: ["mat.p.proprieta-miste"],
  contains: [[LOGARITMO_CALCOLO, 0.6]],
  example: {
    prompt: [text("Calcola."), formula("2 \\log_{3} 6 - \\log_{3} 4")],
    steps: [
      [
        text("Il 2 davanti entra come esponente dell’argomento."),
        formula("2 \\log_{3} 6 = \\log_{3} 6^{2} = \\log_{3} 36"),
      ],
      [
        text("Differenza di logaritmi: logaritmo del quoziente."),
        formula(
          "\\log_{3} 36 - \\log_{3} 4 = \\log_{3} \\frac{36}{4} = \\log_{3} 9"
        ),
      ],
      [text("Ora si calcola: 3² = 9."), formula("\\log_{3} 9 = 2")],
    ],
  },
  id: PROPRIETA,
  lesson: [
    text(
      "Un logaritmo è un esponente. Per questo le proprietà delle potenze diventano proprietà dei logaritmi. Valgono con la stessa base e con argomenti positivi."
    ),
    text(
      "Prodotto. Quando moltiplichi due potenze gli esponenti si sommano. Quindi il logaritmo di un prodotto è la somma dei logaritmi."
    ),
    formula("\\log_{a} (b \\cdot c) = \\log_{a} b + \\log_{a} c"),
    text(
      "Quoziente. Il logaritmo di un quoziente è la differenza dei logaritmi."
    ),
    formula("\\log_{a} \\frac{b}{c} = \\log_{a} b - \\log_{a} c"),
    text(
      "Potenza. L’esponente dell’argomento esce davanti e moltiplica il logaritmo. Vale anche per le radici, che sono esponenti frazionari."
    ),
    formula(
      "\\log_{a} b^{n} = n \\cdot \\log_{a} b \\qquad \\log_{a} \\sqrt{b} = \\frac{1}{2} \\log_{a} b"
    ),
    text(
      "Le formule si leggono nei due versi. Da destra a sinistra uniscono più logaritmi in uno solo. Esempio in base 6: il logaritmo di 4 più il logaritmo di 9 è il logaritmo di 36, cioè 2."
    ),
    text(
      "Due errori tipici. Non c’è nessuna regola per il logaritmo di una somma: prima fai la somma, poi il logaritmo. E il logaritmo di un prodotto non è il prodotto dei logaritmi."
    ),
  ],
  misconceptions: [
    {
      answer: 3,
      description: "Spezzi il logaritmo di una somma nella somma dei logaritmi",
      id: LOGARITMO_SOMMA,
      note: "La somma dei logaritmi è il logaritmo del prodotto, non della somma. Qui prima sommi: 4 + 4 = 8, e il logaritmo in base 2 di 8 è 3.",
      question: "Quanto vale il logaritmo in base 2 di (4 + 4)?",
    },
    {
      answer: 5,
      description:
        "Calcoli il logaritmo di un prodotto moltiplicando i logaritmi dei fattori",
      id: LOGARITMO_PRODOTTO,
      note: "Il logaritmo di un prodotto è la somma dei logaritmi: 2 + 3 = 5. Infatti 4 · 8 = 32 e 2 alla 5 fa 32.",
      question: "Quanto vale il logaritmo in base 2 di (4 · 8)?",
    },
  ],
  needs: [LOGARITMO_CALCOLO],
  problems: listed([
    logOfProduct(2, 4, 8),
    logSum(6, [
      [1, 4],
      [1, 9],
    ]),
    logSum(10, [
      [1, 25],
      [1, 4],
    ]),
    logSum(2, [
      [1, 24],
      [-1, 3],
    ]),
    logOfSum(2, 8, 8),
    logOfMonomial(2, 8, 1),
    logSum(6, [
      [2, 2],
      [1, 9],
    ]),
    logOfSum(2, 16, 16),
    logOfMonomial(2, 4, 3),
    logSum(10, [
      [2, 5],
      [1, 4],
    ]),
    logOfRoot(5, 3, 2),
    logSum(2, [
      [1 / 2, 36],
      [-1, 3],
    ]),
    logOfQuotient(2, 3, 4),
    logSum(3, [
      [2, 6],
      [-1, 12],
      [1, 3],
    ]),
  ]),
  title: "Le proprietà dei logaritmi",
  unit: UNIT,
});

/* ------------------------------------------------------------------ */
/* 9. Change of base                                                   */
/* ------------------------------------------------------------------ */

const changedBase = (base: number, argument: number, via: number): Draft => ({
  prompt: [
    text(`Calcola con il cambio di base. Passa alla base ${via}.`),
    formula(logTex(numOf(base), numTex(argument))),
  ],
  steps: [
    ...askExact(
      `Logaritmo in base ${via} di ${plainOf(argument)}`,
      logOf(via, argument)
    ),
    ...askExact(`Logaritmo in base ${via} di ${base}`, logOf(via, base)),
    ...askExact("Risultato", logOf(base, argument), {
      misconceptionId: FRAZIONE_ROVESCIATA,
      value: tidy(logOf(argument, base)),
    }),
  ],
});

const asNatural = (base: number, argument: string): Draft => ({
  prompt: [
    text(
      "Riscrivi il logaritmo usando solo logaritmi naturali. Scrivi per esempio ln(7)/ln(3)."
    ),
    formula(logTex(numOf(base), argument)),
  ],
  steps: [askFormula("Con ln", `ln(${argument})/ln(${base})`)],
});

/** log_a b · log_b c · … where each argument is the next base. */
const logChain = (links: readonly number[]): Draft => {
  let product = 1;

  for (let index = 1; index < links.length; index += 1) {
    product *= logOf(links[index - 1] ?? 1, links[index] ?? 1);
  }

  return {
    prompt: [
      text(
        "Calcola il prodotto. Porta tutti i logaritmi alla stessa base e semplifica."
      ),
      formula(
        links
          .slice(1)
          .map((argument, index) =>
            logTex(numOf(links[index] ?? 1), String(argument))
          )
          .join(" \\cdot ")
      ),
    ],
    steps: askExact("Risultato", product),
  };
};

const logMultiple = (base: Num, via: number): Draft => ({
  prompt: [
    text("Usa il cambio di base, per x positivo. Trova il numero k."),
    formula(`${logTex(base, "x")} = k \\cdot ${logTex(numOf(via), "x")}`),
  ],
  steps: askExact("k", 1 / logOf(via, base.value)),
});

const cambioBase = skill({
  after: [PROPRIETA],
  contains: [[LOGARITMO_CALCOLO, 0.6]],
  example: {
    prompt: [
      text("Calcola con il cambio di base. Passa alla base 2."),
      formula("\\log_{16} 8"),
    ],
    steps: [
      [
        text(
          "Sopra il logaritmo dell’argomento, sotto il logaritmo della vecchia base. Tutti e due in base 2."
        ),
        formula("\\log_{16} 8 = \\frac{\\log_{2} 8}{\\log_{2} 16}"),
      ],
      [
        text("Calcola i due logaritmi."),
        formula("\\log_{2} 8 = 3 \\qquad \\log_{2} 16 = 4"),
      ],
      [
        text(
          "Dividi. Controllo: 16 alla 3/4 è la radice quarta di 16, cioè 2, al cubo."
        ),
        formula("\\log_{16} 8 = \\frac{3}{4}"),
      ],
    ],
  },
  id: CAMBIO_BASE,
  lesson: [
    text(
      "A volte un logaritmo ha una base scomoda. La formula del cambio di base lo riscrive con una nuova base c scelta da te."
    ),
    formula("\\log_{a} b = \\frac{\\log_{c} b}{\\log_{c} a}"),
    text(
      "Sopra va il logaritmo dell’argomento. Sotto va il logaritmo della vecchia base. La nuova base c è libera, purché positiva e diversa da 1."
    ),
    formula("\\log_{8} 32 = \\frac{\\log_{2} 32}{\\log_{2} 8} = \\frac{5}{3}"),
    text(
      "La scelta più usata è c = e, perché calcolatrici e linguaggi di programmazione hanno la funzione ln. Ogni logaritmo diventa un rapporto di logaritmi naturali."
    ),
    formula("\\log_{2} 5 = \\frac{\\ln 5}{\\ln 2}"),
    text("Caso utile: se scambi base e argomento ottieni il reciproco."),
    formula("\\log_{a} b = \\frac{1}{\\log_{b} a}"),
    text(
      "Errore tipico: scrivere la frazione al contrario. Ricorda: l’argomento sta in alto anche nella frazione."
    ),
  ],
  misconceptions: [
    {
      answer: 1.5,
      description:
        "Nel cambio di base metti sopra il logaritmo della base e sotto quello dell’argomento",
      id: FRAZIONE_ROVESCIATA,
      note: "Sopra va l’argomento, sotto la vecchia base. In base 2: logaritmo di 8 diviso logaritmo di 4, cioè 3/2.",
      question: "Quanto vale il logaritmo in base 4 di 8?",
    },
  ],
  needs: [LOGARITMO_CALCOLO, NUMERO_E],
  problems: listed([
    changedBase(4, 32, 2),
    changedBase(8, 16, 2),
    changedBase(9, 27, 3),
    asNatural(2, "5"),
    logMultiple(numOf(4), 2),
    changedBase(27, 81, 3),
    {
      prompt: [
        text(
          "Sai quanto vale un logaritmo. Trova quello con base e argomento scambiati."
        ),
        formula("\\log_{a} b = 4 \\qquad \\log_{b} a = \\ ?"),
      ],
      steps: askExact("Risultato", 1 / 4),
    },
    asNatural(3, "x"),
    logChain([2, 3, 8]),
    logMultiple(ratio(1, 2), 2),
    changedBase(8, 1 / 4, 2),
    logChain([3, 5, 9]),
    logMultiple(numOf(Math.sqrt(2)), 2),
    {
      prompt: [
        text("Calcola. Usa prima la regola del reciproco, poi le proprietà."),
        formula(
          `\\frac{1}{${logTex(numOf(2), "6")}} + \\frac{1}{${logTex(numOf(3), "6")}}`
        ),
      ],
      steps: askExact("Risultato", 1 / logOf(2, 6) + 1 / logOf(3, 6)),
    },
  ]),
  title: "Il cambio di base",
  unit: UNIT,
});

/* ------------------------------------------------------------------ */
/* 10. The logarithm function                                          */
/* ------------------------------------------------------------------ */

const logAtPoint = (base: Num, input: number): Draft => ({
  prompt: [
    text("Calcola il valore della funzione nel punto indicato."),
    formula(`f(x) = ${logTex(base, "x")} \\qquad x = ${numTex(input)}`),
  ],
  steps: askExact(`f(${plainOf(input)})`, logOf(base.value, input)),
});

const zeroOfLog = (base: number, slope: number, constant: number): Draft => ({
  prompt: [
    text("Trova lo zero della funzione, cioè la x in cui vale 0."),
    formula(`f(x) = ${logTex(numOf(base), linearTex(slope, constant))}`),
  ],
  steps: askExact("x", (1 - constant) / slope, {
    misconceptionId: ZERO_ARGOMENTO,
    value: -constant / slope,
  }),
});

const logThrough = (base: Num, exponent: number): Draft => ({
  prompt: [
    text(
      "Il grafico della funzione passa per il punto P. Trova la base a, che è positiva."
    ),
    formula(
      `y = \\log_{a} x \\qquad P\\left(${numTex(base.value ** exponent)};\\ ${numTex(exponent)}\\right)`
    ),
  ],
  steps: askExact("a", base.value),
});

const largestLog = (base: Num, inputs: readonly number[]): Draft => ({
  prompt: [
    text(
      "Calcola la funzione nei tre punti. Scrivi il valore più grande che trovi."
    ),
    formula(
      `f(x) = ${logTex(base, "x")} \\qquad x = ${inputs.map(numTex).join(",\\ ")}`
    ),
  ],
  steps: askExact(
    "Valore più grande",
    Math.max(...inputs.map((input) => logOf(base.value, input)))
  ),
});

const negativeCount = (base: Num, inputs: readonly number[]): Draft => ({
  prompt: [
    text("In quanti dei punti indicati la funzione è negativa?"),
    formula(
      `f(x) = ${logTex(base, "x")} \\qquad x = ${inputs.map(numTex).join(",\\ ")}`
    ),
  ],
  steps: [
    ask(
      "Numero di punti con f(x) negativo",
      inputs.filter((input) => logOf(base.value, input) < -SLACK).length
    ),
  ],
});

const INVERSE_TASK = "Scrivi la funzione inversa: scambia x e y, poi ricava y.";

const funzioneLogaritmo = skill({
  after: [MONOTONIA],
  contains: [[LOGARITMO_CALCOLO, 0.5]],
  example: {
    prompt: [
      text("Trova lo zero della funzione e calcola f(11)."),
      formula("f(x) = \\log_{2}(x - 3)"),
    ],
    steps: [
      [
        text("Un logaritmo vale 0 quando il suo argomento vale 1."),
        formula("x - 3 = 1 \\quad\\Rightarrow\\quad x = 4"),
      ],
      [
        text("Per f(11) sostituisci e calcola l’argomento."),
        formula("f(11) = \\log_{2}(11 - 3) = \\log_{2} 8"),
      ],
      [text("2³ = 8."), formula("f(11) = 3")],
    ],
  },
  id: FUNZIONE_LOGARITMO,
  lesson: [
    text(
      "La funzione logaritmo in base a associa a ogni x positivo il suo logaritmo. La base a è positiva e diversa da 1."
    ),
    formula("y = \\log_{a} x \\qquad x > 0"),
    text(
      "È la funzione inversa dell’esponenziale con la stessa base. L’esponenziale in base 2 porta 3 in 8. Il logaritmo in base 2 riporta 8 in 3."
    ),
    text(
      "Per questo dominio e valori si scambiano. Il dominio del logaritmo sono solo gli x positivi. I valori che prende sono tutti i numeri reali."
    ),
    text(
      "Il grafico passa per (1; 0), perché il logaritmo di 1 è 0. Passa anche per (a; 1). Vicino a x = 0 si avvicina all’asse y senza toccarlo."
    ),
    text(
      "Se a > 1 la funzione è crescente: è negativa tra 0 e 1, positiva dopo 1. Se a è tra 0 e 1 è decrescente: positiva tra 0 e 1, negativa dopo 1."
    ),
    formula(
      "\\log_{2} \\frac{1}{4} = -2 \\qquad \\log_{2} 1 = 0 \\qquad \\log_{2} 4 = 2"
    ),
    text(
      "Errore tipico: cercare lo zero dove l’argomento vale 0. Il logaritmo vale 0 quando l’argomento vale 1."
    ),
  ],
  misconceptions: [
    {
      answer: 6,
      description:
        "Cerchi lo zero di un logaritmo ponendo l’argomento uguale a 0",
      id: ZERO_ARGOMENTO,
      note: "Il logaritmo vale 0 quando l’argomento vale 1, perché a alla 0 fa 1. Qui x − 5 = 1, quindi x = 6. In x = 5 la funzione non esiste.",
      question:
        "Per quale x vale 0 la funzione y = logaritmo in base 2 di (x − 5)?",
    },
  ],
  needs: [LOGARITMO_CALCOLO, FUNZIONE_ESPONENZIALE, INVERSA],
  problems: listed([
    logAtPoint(numOf(2), 8),
    logAtPoint(numOf(3), 1),
    logAtPoint(numOf(2), 1 / 4),
    logAtPoint(ratio(1, 2), 4),
    logThrough(numOf(3), 2),
    zeroOfLog(3, 1, -2),
    largestLog(ratio(1, 2), [1 / 4, 1, 8]),
    {
      prompt: [
        text("Calcola il valore della funzione inversa nel punto indicato."),
        formula(`f(x) = 2^{x} \\qquad f^{-1}(${2 ** 5}) = \\ ?`),
      ],
      steps: askExact("Risultato", logOf(2, 2 ** 5)),
    },
    negativeCount(numOf(2), [1 / 4, 1 / 2, 1, 2, 4]),
    zeroOfLog(2, 2, -5),
    {
      prompt: [
        text("Trova la x in cui la funzione vale 5."),
        formula(`f(x) = ${logTex(numOf(2), "x")} + 1`),
      ],
      steps: askExact("x", 2 ** (5 - 1)),
    },
    logThrough(ratio(1, 2), -3),
    {
      prompt: [text(INVERSE_TASK), formula("y = 2 \\ln x")],
      steps: [askFormula("Inversa: y =", "e^(x/2)")],
    },
    {
      prompt: [text(INVERSE_TASK), formula("y = e^{x - 1}")],
      steps: [askFormula("Inversa: y =", "ln(x) + 1")],
    },
  ]),
  title: "La funzione logaritmo",
  unit: UNIT,
});

/* ------------------------------------------------------------------ */
/* 11. Domain of logarithmic functions                                 */
/* ------------------------------------------------------------------ */

/** A piece of a function: how it prints, its value at x and where it is zero. */
interface Piece {
  readonly at: (x: number) => number;
  readonly marks: readonly number[];
  readonly tex: string;
}

const line = (slope: number, constant: number): Piece => ({
  at: (x) => slope * x + constant,
  marks: [-constant / slope],
  tex: linearTex(slope, constant),
});

/** The trinomial lead·(x − first)·(x − second), printed expanded. */
const parabola = (lead: number, first: number, second: number): Piece => ({
  at: (x) => lead * (x - first) * (x - second),
  marks: [first, second],
  tex: quadraticTex(lead, -lead * (first + second), lead * first * second),
});

const quotient = (top: Piece, bottom: Piece): Piece => ({
  at: (x) => top.at(x) / bottom.at(x),
  marks: [...top.marks, ...bottom.marks],
  tex: `\\frac{${top.tex}}{${bottom.tex}}`,
});

const SQUARE: Piece = { at: (x) => x * x, marks: [0], tex: "x^{2}" };

const NATURAL_LOG: Piece = {
  at: (x) => logOf(Math.E, x),
  marks: [1],
  tex: "\\ln x",
};

/** What a domain asks of its pieces: positive, not negative, not zero. */
interface Conditions {
  readonly positive: readonly Piece[];
  readonly notNegative?: readonly Piece[];
  readonly notZero?: readonly Piece[];
}

const inDomain =
  (conditions: Conditions, floor: number) =>
  (x: number): boolean =>
    conditions.positive.every((piece) => {
      const value = piece.at(x);

      return Number.isFinite(value) && value > floor;
    }) &&
    (conditions.notNegative ?? []).every((piece) => piece.at(x) >= -SLACK) &&
    (conditions.notZero ?? []).every((piece) => Math.abs(piece.at(x)) > SLACK);

const IN_DOMAIN = "appartengono al dominio";

const markSteps = (marks: readonly number[]): readonly StepSpec[] => {
  const sorted = [...new Set(marks)].toSorted(
    (first, second) => first - second
  );

  if (sorted.length === 1) {
    return askExact("Valore di confine: x", sorted[0] ?? 0);
  }

  return [
    ...askExact("Confine più piccolo: x", sorted[0] ?? 0),
    ...askExact("Confine più grande: x", sorted.at(-1) ?? 0),
  ];
};

/**
 * A domain question: the boundary values, then how many whole numbers from −5
 * to 5 lie in the domain. The trap counts as if a zero argument were allowed.
 */
const domain = (
  tex: string,
  conditions: Conditions,
  marks?: readonly number[]
): Draft => ({
  prompt: [text("Trova il dominio della funzione."), formula(`y = ${tex}`)],
  steps: [
    ...markSteps(
      marks ??
        [
          ...conditions.positive,
          ...(conditions.notNegative ?? []),
          ...(conditions.notZero ?? []),
        ].flatMap((piece) => piece.marks)
    ),
    ask(
      countPrompt(5, IN_DOMAIN),
      countIntegers(inDomain(conditions, SLACK), 5),
      {
        trap: {
          misconceptionId: ARGOMENTO_NULLO,
          value: countIntegers(inDomain(conditions, -SLACK), 5),
        },
      }
    ),
  ],
});

const logOfPiece = (piece: Piece): Draft =>
  domain(logTex(EULER, piece.tex), { positive: [piece] });

const dominioLogaritmi = skill({
  after: [DISEQUAZIONI_SECONDO, DISEQUAZIONI_FRATTE],
  contains: [[DOMINIO_MISTO, 0.5]],
  example: {
    prompt: [
      text("Trova il dominio della funzione."),
      formula("y = \\ln(6 - x - x^{2})"),
    ],
    steps: [
      [text("L’argomento deve essere positivo."), formula("6 - x - x^{2} > 0")],
      [
        text("Cambia tutti i segni e il verso, per avere x² positivo."),
        formula("x^{2} + x - 6 < 0"),
      ],
      [
        text("Trova gli zeri del trinomio."),
        formula(
          "x = \\frac{-1 \\pm \\sqrt{1 + 24}}{2} = \\frac{-1 \\pm 5}{2} \\quad\\Rightarrow\\quad x = -3 \\ \\text{ oppure } \\ x = 2"
        ),
      ],
      [
        text(
          "Il trinomio è negativo tra i due zeri. Gli estremi sono esclusi."
        ),
        formula("-3 < x < 2"),
      ],
    ],
  },
  id: DOMINIO_LOGARITMI,
  lesson: [
    text(
      "Il logaritmo esiste solo se il suo argomento è positivo. Per trovare il dominio di una funzione con un logaritmo poni l’argomento maggiore di 0."
    ),
    formula("y = \\log_{a} A(x) \\quad\\Rightarrow\\quad A(x) > 0"),
    text(
      "Il verso è stretto: maggiore, non maggiore o uguale. Il logaritmo di 0 non esiste. La base non conta: il dominio è lo stesso per ogni base."
    ),
    formula(
      "y = \\ln(x - 3) \\quad\\Rightarrow\\quad x - 3 > 0 \\quad\\Rightarrow\\quad x > 3"
    ),
    text(
      "Se l’argomento è un trinomio o una frazione, risolvi la disequazione con i metodi che conosci: segno del trinomio, studio del segno di numeratore e denominatore."
    ),
    formula(
      "y = \\ln(x^{2} - 4) \\quad\\Rightarrow\\quad x^{2} - 4 > 0 \\quad\\Rightarrow\\quad x < -2 \\ \\lor \\ x > 2"
    ),
    text(
      "Con più condizioni fai un sistema: devono valere tutte insieme. Ogni logaritmo vuole l’argomento positivo. Ogni radice quadrata vuole il radicando maggiore o uguale a 0. Ogni denominatore deve essere diverso da 0."
    ),
    text(
      "Attenzione a un logaritmo al denominatore. Il logaritmo vale 0 quando il suo argomento vale 1: quel punto va escluso."
    ),
  ],
  misconceptions: [
    {
      answer: 4,
      description: "Accetti anche il valore che rende l’argomento uguale a 0",
      id: ARGOMENTO_NULLO,
      note: "L’argomento deve essere maggiore di 0, non maggiore o uguale. Per x = 3 l’argomento è 0 e il logaritmo non esiste. Il primo intero buono è 4.",
      question:
        "Qual è il più piccolo numero intero nel dominio di y = ln(x − 3)?",
    },
  ],
  needs: [FUNZIONE_LOGARITMO, DOMINIO_MISTO],
  problems: listed([
    logOfPiece(line(1, -3)),
    logOfPiece(line(1, 4)),
    logOfPiece(line(2, -4)),
    logOfPiece(line(-1, 2)),
    logOfPiece(parabola(1, -2, 2)),
    logOfPiece(parabola(-1, -3, 3)),
    domain(
      `${logTex(EULER, linearTex(1, -1))} + ${logTex(EULER, linearTex(-1, 5))}`,
      { positive: [line(1, -1), line(-1, 5)] }
    ),
    logOfPiece(parabola(1, 1, 4)),
    domain(`\\sqrt{${linearTex(1, 2)}} + ${logTex(EULER, linearTex(-1, 4))}`, {
      notNegative: [line(1, 2)],
      positive: [line(-1, 4)],
    }),
    logOfPiece(quotient(line(1, -1), line(1, 3))),
    domain(`\\frac{\\ln x}{${linearTex(1, -3)}}`, {
      notZero: [line(1, -3)],
      positive: [line(1, 0)],
    }),
    logOfPiece(SQUARE),
    domain("\\frac{1}{\\ln x}", {
      notZero: [NATURAL_LOG],
      positive: [line(1, 0)],
    }),
    domain(
      "\\sqrt{\\ln x}",
      { notNegative: [NATURAL_LOG], positive: [line(1, 0)] },
      NATURAL_LOG.marks
    ),
  ]),
  title: "Dominio delle funzioni logaritmiche",
  unit: UNIT,
});

/* ------------------------------------------------------------------ */
/* 12. Logarithmic equations                                           */
/* ------------------------------------------------------------------ */

const SOLVE_LOG = "Risolvi l’equazione logaritmica.";

const CHECKED_LOG =
  "Risolvi l’equazione logaritmica. Trova i valori candidati, poi controlla gli argomenti.";

const logEqualsNumber = (
  base: Num,
  slope: number,
  constant: number,
  level: number
): Draft => ({
  prompt: [
    text(SOLVE_LOG),
    formula(`${logTex(base, linearTex(slope, constant))} = ${level}`),
  ],
  steps: askExact("x", (base.value ** level - constant) / slope),
});

/** The values that really satisfy an equation, checked on the equation itself. */
const accepted = (
  found: readonly number[],
  left: (x: number) => number,
  right: (x: number) => number
): readonly number[] =>
  found.filter((x) => Math.abs(left(x) - right(x)) < SLACK);

const acceptedCount = (total: number, limit: number): StepSpec =>
  ask("Quante soluzioni accettabili ha l’equazione?", total, {
    trap: { misconceptionId: FUORI_DOMINIO, value: limit },
  });

const logEqualsLog = (base: number, first: Line, second: Line): Draft => {
  const found = (second[1] - first[1]) / (first[0] - second[0]);

  const valid = accepted(
    [found],
    (x) => logOf(base, first[0] * x + first[1]),
    (x) => logOf(base, second[0] * x + second[1])
  );

  return {
    prompt: [
      text(
        "Risolvi l’equazione logaritmica. Trova il valore candidato, poi controlla gli argomenti."
      ),
      formula(
        `${logTex(numOf(base), linearTex(first[0], first[1]))} = ${logTex(numOf(base), linearTex(second[0], second[1]))}`
      ),
    ],
    steps: [
      ...askExact("Valore candidato: x", found),
      acceptedCount(valid.length, 1),
    ],
  };
};

const checkedSteps = (
  found: readonly [number, number],
  valid: readonly number[]
): readonly StepSpec[] => [
  ...askExact("Valore candidato più piccolo: x", found[0]),
  ...askExact("Valore candidato più grande: x", found[1]),
  acceptedCount(valid.length, 2),
  ...askExact("Soluzione accettabile più grande: x", Math.max(...valid)),
];

/** log(x + first) + log(x + second) = level, all in one base. */
const logSumEquals = (
  base: number,
  first: number,
  second: number,
  level: number
): Draft => {
  const found = rootsOf(1, first + second, first * second - base ** level);

  return {
    prompt: [
      text(CHECKED_LOG),
      formula(
        `${logTex(numOf(base), linearTex(1, first))} + ${logTex(numOf(base), linearTex(1, second))} = ${level}`
      ),
    ],
    steps: checkedSteps(
      found,
      accepted(
        found,
        (x) => logOf(base, x + first) + logOf(base, x + second),
        () => level
      )
    ),
  };
};

/** log(x + first) − log(x + second) = level, all in one base. */
const logDifferenceEquals = (
  base: number,
  first: number,
  second: number,
  level: number
): Draft => ({
  prompt: [
    text(SOLVE_LOG),
    formula(
      `${logTex(numOf(base), linearTex(1, first))} - ${logTex(numOf(base), linearTex(1, second))} = ${level}`
    ),
  ],
  steps: askExact("x", (base ** level * second - first) / (1 - base ** level)),
});

/** 2·log x = log(slope·x + constant), all in one base. */
const doubleLog = (base: number, slope: number, constant: number): Draft => {
  const found = rootsOf(1, -slope, -constant);

  return {
    prompt: [
      text(CHECKED_LOG),
      formula(
        `2 ${logTex(numOf(base), "x")} = ${logTex(numOf(base), linearTex(slope, constant))}`
      ),
    ],
    steps: checkedSteps(
      found,
      accepted(
        found,
        (x) => 2 * logOf(base, x),
        (x) => logOf(base, slope * x + constant)
      )
    ),
  };
};

/** A second-degree equation in t = log x with solutions first and second. */
const logAuxiliary = (base: number, first: number, second: number): Draft => {
  const body = logTex(numOf(base), "x");

  return {
    prompt: [
      text(
        "Risolvi con l’incognita ausiliaria t. Trova i due valori di t, poi torna alla x."
      ),
      formula(
        `\\left(${body}\\right)^{2}${scaled(-(first + second), body, false)}${signed(first * second)} = 0 \\qquad t = ${body}`
      ),
    ],
    steps: [
      ...askExact("Valore più piccolo di t", Math.min(first, second)),
      ...askExact("Valore più grande di t", Math.max(first, second)),
      ...askExact("Soluzione più piccola: x", base ** Math.min(first, second)),
      ...askExact("Soluzione più grande: x", base ** Math.max(first, second)),
    ],
  };
};

const equazioniLogaritmiche = skill({
  contains: [[LOGARITMO_CALCOLO, 0.4]],
  example: {
    prompt: [formula("\\log_{2}(x + 1) + \\log_{2}(x - 1) = 3")],
    steps: [
      [
        text("Somma di logaritmi: logaritmo del prodotto."),
        formula("\\log_{2}\\left[(x + 1)(x - 1)\\right] = 3"),
      ],
      [
        text("Usa la definizione: l’argomento vale 2 alla 3."),
        formula("x^{2} - 1 = 8 \\quad\\Rightarrow\\quad x^{2} = 9"),
      ],
      [
        text("Due valori candidati."),
        formula("x = 3 \\ \\text{ oppure } \\ x = -3"),
      ],
      [
        text(
          "Controlla gli argomenti di partenza. Con x = −3 viene x + 1 = −2, negativo: si scarta. Con x = 3 gli argomenti sono 4 e 2: va bene."
        ),
        formula("x = 3"),
      ],
    ],
  },
  id: EQUAZIONI_LOGARITMICHE,
  lesson: [
    text(
      "Un’equazione logaritmica ha l’incognita dentro l’argomento di un logaritmo."
    ),
    text(
      "Primo tipo: un logaritmo uguale a un numero. Usa la definizione: l’argomento è uguale alla base elevata a quel numero."
    ),
    formula(
      "\\log_{3}(x - 1) = 2 \\quad\\Rightarrow\\quad x - 1 = 3^{2} \\quad\\Rightarrow\\quad x = 10"
    ),
    text(
      "Secondo tipo: un logaritmo uguale a un logaritmo con la stessa base. Allora gli argomenti sono uguali."
    ),
    formula(
      "\\log_{a} A(x) = \\log_{a} B(x) \\quad\\Rightarrow\\quad A(x) = B(x)"
    ),
    text(
      "Se ci sono più logaritmi, prima uniscili con le proprietà. Una somma diventa il logaritmo del prodotto. Una differenza diventa il logaritmo del quoziente."
    ),
    text(
      "Controllo obbligatorio. Nell’equazione di partenza ogni argomento deve essere positivo. Sostituisci ogni valore trovato: se rende un argomento negativo o nullo, scartalo."
    ),
    text(
      "Errore tipico: tenere tutte le soluzioni dell’equazione di secondo grado. Quando unisci i logaritmi possono entrare valori che nell’equazione di partenza non hanno senso."
    ),
  ],
  misconceptions: [
    {
      answer: 1,
      description:
        "Accetti un valore che rende negativo l’argomento di un logaritmo",
      id: FUORI_DOMINIO,
      note: "Da x(x − 3) = 10 vengono x = 5 e x = −2. Ma con x = −2 gli argomenti sono negativi: si scarta. Resta una sola soluzione, x = 5.",
      question:
        "Quante soluzioni ha l’equazione: logaritmo in base 10 di x, più logaritmo in base 10 di (x − 3), uguale a 1?",
      remedyTopicId: DOMINIO_LOGARITMI,
    },
  ],
  needs: [PROPRIETA, DOMINIO_LOGARITMI, FORMULA_RISOLUTIVA],
  problems: listed([
    logEqualsNumber(numOf(2), 1, 0, 3),
    logEqualsNumber(numOf(3), 1, -1, 2),
    logEqualsNumber(numOf(10), 3, 1, 2),
    logEqualsNumber(numOf(5), 2, -1, 0),
    {
      prompt: [
        text(
          "Risolvi. Scrivi la soluzione esatta con il numero e, per esempio e^2 + 5."
        ),
        formula(`${logTex(EULER, linearTex(1, -1))} = 3`),
      ],
      steps: [askFormula("x =", "e^3 + 1")],
    },
    logEqualsLog(2, [2, -1], [1, 3]),
    logEqualsLog(3, [2, 1], [1, -2]),
    logEqualsNumber(ratio(1, 2), 1, 3, -2),
    logSumEquals(10, 0, -3, 1),
    logDifferenceEquals(2, 6, -1, 3),
    logSumEquals(2, 0, -2, 3),
    doubleLog(3, 2, 3),
    logAuxiliary(2, 1, 2),
    logAuxiliary(3, -1, 2),
  ]),
  title: "Equazioni logaritmiche",
  unit: UNIT,
});

/* ------------------------------------------------------------------ */
/* 13. Exponential equations solved with logarithms                    */
/* ------------------------------------------------------------------ */

/** factor·base^x = factor·value, whose solution is the logarithm in base `base` of value. */
const asLog = (base: number, value: number, factor = 1): Draft => ({
  prompt: [
    text(
      "Risolvi. La soluzione non è un numero razionale: scrivila come logaritmo e trova a e b."
    ),
    formula(
      `${scaled(factor, `${base}^{x}`, true)} = ${factor * value} \\qquad x = \\log_{a} b`
    ),
  ],
  steps: [
    ask("a =", base, {
      trap: {
        misconceptionId: BASE_SCAMBIATA,
        value: (factor * value) / factor,
      },
    }),
    ask("b =", (factor * value) / factor),
    ask(
      "Il più grande numero intero minore di x",
      Math.floor(logOf(base, value))
    ),
  ],
});

const LN_TASK =
  "Risolvi. Scrivi la soluzione esatta usando ln, per esempio ln(5)/ln(2) + 1.";

/** base^(x + shift) = right, solved as ln(right)/ln(base) − shift. */
const shiftedEquation = (base: number, shift: number, right: number): Draft => {
  const core = `ln(${right})/ln(${base})`;
  const tail = shift < 0 ? ` + ${-shift}` : ` - ${shift}`;

  return {
    prompt: [
      text(LN_TASK),
      formula(`${base}^{${linearTex(1, shift)}} = ${right}`),
    ],
    steps: [askFormula("x =", shift === 0 ? core : `${core}${tail}`)],
  };
};

const naturalWithLn = (
  slope: number,
  constant: number,
  right: number
): Draft => ({
  prompt: [
    text(LN_TASK),
    formula(`e^{${linearTex(slope, constant)}} = ${right}`),
  ],
  steps: [askFormula("x =", naturalSolution(slope, constant, right))],
});

/** first^x = second^(x − 1), solved by taking ln of both members. */
const twoBases = (first: number, second: number): Draft => ({
  prompt: [
    text(LN_TASK),
    formula(`${first}^{x} = ${second}^{${linearTex(1, -1)}}`),
  ],
  steps: [askFormula("x =", `ln(${second})/(ln(${second}) - ln(${first}))`)],
});

const equazioniConLogaritmi = skill({
  after: [EQUAZIONI_LOGARITMICHE],
  example: {
    prompt: [formula("5^{x - 1} = 3")],
    steps: [
      [
        text("3 non è una potenza di 5. Applica ln ai due membri."),
        formula("\\ln 5^{x - 1} = \\ln 3"),
      ],
      [
        text("L’esponente esce davanti al logaritmo."),
        formula("(x - 1) \\cdot \\ln 5 = \\ln 3"),
      ],
      [
        text("ln 5 è un numero: dividi, poi somma 1."),
        formula("x = \\frac{\\ln 3}{\\ln 5} + 1"),
      ],
      [
        text(
          "Stima di controllo: 3 sta tra 5 alla 0 e 5 alla 1. Quindi x − 1 sta tra 0 e 1, e x sta tra 1 e 2."
        ),
      ],
    ],
  },
  id: EQUAZIONI_CON_LOGARITMI,
  lesson: [
    text(
      "Finora nelle equazioni esponenziali il secondo membro era una potenza della base. In 2 alla x = 5 non è così: 5 non è una potenza di 2 che conosci."
    ),
    text(
      "La soluzione esiste lo stesso. È, per definizione, l’esponente da dare a 2 per ottenere 5: il logaritmo in base 2 di 5."
    ),
    formula("a^{x} = b \\iff x = \\log_{a} b \\qquad (b > 0)"),
    text(
      "È un numero irrazionale e si lascia scritto così: è la forma esatta. Puoi stimarlo senza calcolatrice. 2² = 4 e 2³ = 8, quindi x sta tra 2 e 3."
    ),
    text("Con il cambio di base lo scrivi con i logaritmi naturali."),
    formula("x = \\log_{2} 5 = \\frac{\\ln 5}{\\ln 2}"),
    text(
      "Metodo generale: applica ln ai due membri. L’esponente esce davanti e resta un’equazione di primo grado, dove ln 2 e ln 10 sono solo numeri."
    ),
    formula(
      "2^{x + 1} = 10 \\quad\\Rightarrow\\quad (x + 1) \\ln 2 = \\ln 10 \\quad\\Rightarrow\\quad x = \\frac{\\ln 10}{\\ln 2} - 1"
    ),
    text(
      "Prima isola la potenza: in 3 · 2 alla x = 15 dividi per 3 e ottieni 2 alla x = 5. Se il secondo membro è negativo o zero, l’equazione non ha soluzioni."
    ),
  ],
  misconceptions: [
    {
      answer: 2,
      description:
        "Scambi la base e l’argomento quando scrivi la soluzione come logaritmo",
      id: BASE_SCAMBIATA,
      note: "La base del logaritmo è la base della potenza. Da 2 alla x = 7 viene x = logaritmo in base 2 di 7.",
      question:
        "L’equazione 2 alla x = 7 ha soluzione x = logaritmo in base a di 7. Quanto vale a?",
    },
  ],
  needs: [CAMBIO_BASE, SOSTITUZIONE],
  problems: listed([
    asLog(2, 5),
    asLog(3, 30),
    asLog(10, 500),
    asLog(2, 20, 3),
    asLog(5, 2),
    shiftedEquation(2, 0, 3),
    naturalWithLn(1, 0, 4),
    naturalWithLn(2, 0, 7),
    shiftedEquation(2, 1, 10),
    naturalWithLn(1, -1, 4),
    shiftedEquation(3, -2, 5),
    {
      prompt: [
        text(
          "Risolvi con l’incognita ausiliaria t. Scrivi le due soluzioni esatte usando ln."
        ),
        formula(
          `e^{2x}${scaled(-(2 + 3), "e^{x}", false)}${signed(2 * 3)} = 0 \\qquad t = e^{x}`
        ),
      ],
      steps: [
        askFormula("Soluzione più piccola: x =", `ln(${Math.min(2, 3)})`),
        askFormula("Soluzione più grande: x =", `ln(${Math.max(2, 3)})`),
      ],
    },
    twoBases(2, 3),
    {
      prompt: [
        text(
          "Risolvi con l’incognita ausiliaria t. Una soluzione è intera, l’altra si scrive con ln."
        ),
        formula(
          `4^{x}${scaled(-(2 + 3), "2^{x}", false)}${signed(2 * 3)} = 0 \\qquad t = 2^{x}`
        ),
      ],
      steps: [
        ...askExact("Soluzione intera: x", logOf(2, 2)),
        askFormula("Soluzione non intera: x =", "ln(3)/ln(2)"),
      ],
    },
  ]),
  title: "Equazioni esponenziali risolte con i logaritmi",
  unit: UNIT,
});

/* ------------------------------------------------------------------ */
/* 14. Logarithmic inequalities                                        */
/* ------------------------------------------------------------------ */

const REACH = 10;

/**
 * The step that counts the whole solutions. With a base below 1 the trap is
 * the count without the flip; otherwise it is the count without the domain.
 */
const solutionCount = (
  base: number,
  verse: Verse,
  left: (x: number) => number,
  right: (x: number) => number,
  bare: (rule: VerseRule) => (x: number) => boolean
): StepSpec => {
  const holdsWith = (rule: VerseRule) => (x: number) =>
    rule.holds(left(x), right(x));

  return ask(
    countPrompt(REACH, SOLUTIONS),
    countIntegers(holdsWith(VERSES[verse]), REACH),
    {
      trap:
        base < 1
          ? {
              misconceptionId: VERSO_LOGARITMICO,
              value: countIntegers(
                holdsWith(VERSES[VERSES[verse].flipped]),
                REACH
              ),
            }
          : {
              misconceptionId: DOMINIO_DIMENTICATO,
              value: countIntegers(bare(VERSES[verse]), REACH),
            },
    }
  );
};

const SOLVE_LOG_INEQUALITY = "Risolvi la disequazione logaritmica.";

const logVersusNumber = (
  base: Num,
  slope: number,
  constant: number,
  verse: Verse,
  level: number
): Draft => ({
  prompt: [
    text(SOLVE_LOG_INEQUALITY),
    formula(
      `${logTex(base, linearTex(slope, constant))} ${VERSES[verse].tex} ${level}`
    ),
  ],
  steps: [
    ...askExact("Confine dato dal dominio: x", -constant / slope),
    ...askExact(
      "Confine dato dal confronto: x",
      (base.value ** level - constant) / slope
    ),
    solutionCount(
      base.value,
      verse,
      (x) => logOf(base.value, slope * x + constant),
      () => level,
      (rule) => (x) => rule.holds(slope * x + constant, base.value ** level)
    ),
  ],
});

const logVersusLog = (
  base: Num,
  first: Line,
  verse: Verse,
  second: Line
): Draft => ({
  prompt: [
    text(SOLVE_LOG_INEQUALITY),
    formula(
      `${logTex(base, linearTex(first[0], first[1]))} ${VERSES[verse].tex} ${logTex(base, linearTex(second[0], second[1]))}`
    ),
  ],
  steps: [
    ...askExact(
      "Valore in cui i due argomenti sono uguali: x",
      (second[1] - first[1]) / (first[0] - second[0])
    ),
    solutionCount(
      base.value,
      verse,
      (x) => logOf(base.value, first[0] * x + first[1]),
      (x) => logOf(base.value, second[0] * x + second[1]),
      (rule) => (x) =>
        rule.holds(first[0] * x + first[1], second[0] * x + second[1])
    ),
  ],
});

/** log(x² + b·x + c) compared with a number. */
const logOfSquare = (
  base: number,
  b: number,
  c: number,
  verse: Verse,
  level: number
): Draft => {
  const [smaller, larger] = rootsOf(1, b, c - base ** level);

  return {
    prompt: [
      text(SOLVE_LOG_INEQUALITY),
      formula(
        `${logTex(numOf(base), quadraticTex(1, b, c))} ${VERSES[verse].tex} ${level}`
      ),
    ],
    steps: [
      ...askExact("Confine più piccolo dato dal confronto: x", smaller),
      ...askExact("Confine più grande dato dal confronto: x", larger),
      solutionCount(
        base,
        verse,
        (x) => logOf(base, x * x + b * x + c),
        () => level,
        (rule) => (x) => rule.holds(x * x + b * x + c, base ** level)
      ),
    ],
  };
};

/** log(x + first) + log(x + second) compared with a number, base above 1. */
const logSumVersus = (
  base: number,
  first: number,
  second: number,
  verse: Verse,
  level: number
): Draft => ({
  prompt: [
    text(SOLVE_LOG_INEQUALITY),
    formula(
      `${logTex(numOf(base), linearTex(1, first))} + ${logTex(numOf(base), linearTex(1, second))} ${VERSES[verse].tex} ${level}`
    ),
  ],
  steps: [
    ...askExact("Confine dato dal dominio: x", Math.max(-first, -second)),
    ...askExact(
      "Confine dato dal confronto (quello dentro il dominio): x",
      rootsOf(1, first + second, first * second - base ** level)[1]
    ),
    solutionCount(
      base,
      verse,
      (x) => logOf(base, x + first) + logOf(base, x + second),
      () => level,
      (rule) => (x) => rule.holds((x + first) * (x + second), base ** level)
    ),
  ],
});

const disequazioniLogaritmiche = skill({
  contains: [[DOMINIO_LOGARITMI, 0.5]],
  example: {
    prompt: [formula("\\log_{\\frac{1}{3}}(x - 1) \\ge -2")],
    steps: [
      [
        text("Dominio: l’argomento è positivo."),
        formula("x - 1 > 0 \\quad\\Rightarrow\\quad x > 1"),
      ],
      [
        text(
          "Confronto. La base 1/3 è minore di 1: togliendo il logaritmo il verso si inverte."
        ),
        formula(
          "x - 1 \\le \\left(\\frac{1}{3}\\right)^{-2} = 9 \\quad\\Rightarrow\\quad x \\le 10"
        ),
      ],
      [text("Metti insieme le due condizioni."), formula("1 < x \\le 10")],
      [
        text(
          "Controlla con x = 4: il logaritmo in base 1/3 di 3 vale −1, che è maggiore di −2. Giusto."
        ),
      ],
    ],
  },
  id: DISEQUAZIONI_LOGARITMICHE,
  lesson: [
    text(
      "Una disequazione logaritmica si risolve in due mosse: il dominio e il confronto. Alla fine tieni solo le x che rispettano tutte e due."
    ),
    text(
      "Mossa 1, il dominio: ogni argomento deve essere maggiore di 0. Mossa 2, il confronto: togli il logaritmo passando alla forma esponenziale."
    ),
    text(
      "Se la base è maggiore di 1 il logaritmo è crescente: il verso resta uguale."
    ),
    formula(
      "\\log_{2} x < 3 \\quad\\Rightarrow\\quad x > 0 \\ \\land \\ x < 2^{3} \\quad\\Rightarrow\\quad 0 < x < 8"
    ),
    text(
      "Se la base è tra 0 e 1 il logaritmo è decrescente: quando togli il logaritmo il verso si inverte."
    ),
    formula(
      "\\log_{\\frac{1}{2}} x > -2 \\quad\\Rightarrow\\quad x > 0 \\ \\land \\ x < \\left(\\frac{1}{2}\\right)^{-2} \\quad\\Rightarrow\\quad 0 < x < 4"
    ),
    text(
      "Controlla con un numero. x = 2 dà il logaritmo in base 1/2 di 2, cioè −1, che è maggiore di −2: giusto."
    ),
    text(
      "Due errori tipici. Dimenticare il dominio: nel primo esempio i numeri negativi non sono soluzioni. Dimenticare di invertire il verso quando la base è minore di 1."
    ),
  ],
  misconceptions: [
    {
      answer: 3,
      description:
        "Con una base minore di 1 togli il logaritmo senza invertire il verso",
      id: VERSO_LOGARITMICO,
      note: "Con base tra 0 e 1 il logaritmo è decrescente: il verso si inverte. Viene 0 < x < 4, quindi il più grande intero è 3.",
      question:
        "Qual è il più grande numero intero che risolve: logaritmo in base 1/2 di x > −2?",
    },
    {
      answer: 1,
      description:
        "Risolvi il confronto ma dimentichi che l’argomento deve essere positivo",
      id: DOMINIO_DIMENTICATO,
      note: "Prima il dominio: x > 0. Insieme a x < 8 dà 0 < x < 8. Il più piccolo intero è 1, non un numero negativo.",
      question:
        "Qual è il più piccolo numero intero che risolve: logaritmo in base 2 di x < 3?",
      remedyTopicId: DOMINIO_LOGARITMI,
    },
  ],
  needs: [EQUAZIONI_LOGARITMICHE, DISEQUAZIONI_ESPONENZIALI],
  problems: listed([
    logVersusNumber(numOf(2), 1, 0, "gt", 3),
    logVersusNumber(numOf(2), 1, 0, "lt", 3),
    logVersusNumber(numOf(3), 1, 0, "le", 2),
    logVersusNumber(numOf(10), 1, 0, "ge", 1),
    logVersusNumber(ratio(1, 2), 1, 0, "gt", -2),
    logVersusNumber(ratio(1, 2), 1, 0, "lt", -3),
    logVersusNumber(numOf(2), 1, -1, "le", 3),
    logVersusNumber(numOf(3), 2, 1, "gt", 2),
    logVersusNumber(ratio(1, 3), 1, 2, "ge", -1),
    logVersusLog(numOf(2), [2, -1], "gt", [1, 3]),
    logVersusLog(ratio(1, 2), [1, 0], "gt", [-2, 9]),
    logOfSquare(2, 0, -1, "le", 3),
    logOfSquare(3, -2, 0, "gt", 1),
    logSumVersus(10, 0, -3, "lt", 1),
  ]),
  title: "Disequazioni logaritmiche",
  unit: UNIT,
});

/* ------------------------------------------------------------------ */
/* 15. Exponential growth and decay                                    */
/* ------------------------------------------------------------------ */

/** The value after some time of a quantity multiplied by `factor` every `period`. */
const grown = (
  start: number,
  factor: number,
  time: number,
  period = 1
): number => tidy(start * factor ** (time / period));

/** The time a quantity multiplied by `factor` every `period` needs to go from start to end. */
const timeTo = (
  start: number,
  end: number,
  factor: number,
  period: number
): number => tidy(period * logOf(factor, end / start));

const linearTrap = (value: number) => ({
  trap: { misconceptionId: CRESCITA_LINEARE, value },
});

const crescita = skill({
  after: [NUMERO_E],
  contains: [[FUNZIONE_ESPONENZIALE, 0.5]],
  example: {
    prompt: [
      text(
        "Un isotopo radioattivo si dimezza ogni 5 anni. All’inizio ce ne sono 240 grammi. Quanti grammi restano dopo 15 anni? Dopo quanti anni restano 15 grammi?"
      ),
    ],
    steps: [
      [
        text("In 15 anni ci sono 15 ÷ 5 = 3 dimezzamenti."),
        formula(
          "240 \\cdot \\left(\\frac{1}{2}\\right)^{3} = \\frac{240}{8} = 30"
        ),
      ],
      [
        text("Per arrivare a 15 grammi cerca il numero n di dimezzamenti."),
        formula(
          "240 \\cdot \\left(\\frac{1}{2}\\right)^{n} = 15 \\quad\\Rightarrow\\quad \\left(\\frac{1}{2}\\right)^{n} = \\frac{1}{16}"
        ),
      ],
      [
        text("1/16 è 1/2 alla quarta: servono 4 dimezzamenti da 5 anni."),
        formula(
          "n = 4 \\quad\\Rightarrow\\quad t = 4 \\cdot 5 = 20 \\text{ anni}"
        ),
      ],
    ],
  },
  id: CRESCITA,
  lesson: [
    text(
      "Una grandezza cresce in modo esponenziale quando, in tempi uguali, viene moltiplicata per lo stesso numero. Non si aggiunge una quantità fissa: si moltiplica per un fattore fisso."
    ),
    formula("N(t) = N_{0} \\cdot a^{t}"),
    text(
      "Il primo numero è il valore iniziale, quello al tempo 0. La base a è il fattore per ogni unità di tempo. Con a > 1 la grandezza cresce. Con a tra 0 e 1 cala: si parla di decadimento."
    ),
    text(
      "Percentuali. Un aumento del 10% all’anno significa moltiplicare per 1,10 ogni anno. Un calo del 20% significa moltiplicare per 0,80. Dopo t anni il fattore è elevato alla t."
    ),
    formula(
      "C(t) = C_{0} \\cdot (1 + r)^{t} \\qquad 1000 \\cdot 1{,}1^{2} = 1210"
    ),
    text(
      "Raddoppio e dimezzamento. Se una grandezza raddoppia ogni T unità di tempo, dopo un tempo t ha fatto t/T raddoppi. Se si dimezza ogni T, la base è 1/2."
    ),
    formula(
      "N(t) = N_{0} \\cdot 2^{\\frac{t}{T}} \\qquad N(t) = N_{0} \\cdot \\left(\\frac{1}{2}\\right)^{\\frac{t}{T}} \\qquad N(t) = N_{0} \\cdot e^{kt}"
    ),
    text(
      "Nei modelli scientifici la base è spesso e, con una costante k all’esponente: è la terza formula. Per trovare un tempo o la costante k risolvi un’equazione esponenziale, se serve con i logaritmi."
    ),
    text(
      "Errore tipico: sommare le percentuali. Due anni al 10% non danno il 20%. Il secondo anno l’interesse si calcola anche sugli interessi del primo."
    ),
  ],
  misconceptions: [
    {
      answer: 1210,
      description:
        "Tratti la crescita esponenziale come lineare: sommi le percentuali o moltiplichi il fattore per il tempo",
      id: CRESCITA_LINEARE,
      note: "Ogni anno si moltiplica per 1,10. Dopo due anni: 1000 · 1,10 · 1,10 = 1210, non 1200.",
      question:
        "Un capitale di 1000 € cresce del 10% all’anno, a interesse composto. Quanti euro vale dopo 2 anni?",
    },
  ],
  needs: [
    FUNZIONE_ESPONENZIALE,
    STESSA_BASE,
    AUMENTO_SCONTO,
    EQUAZIONI_CON_LOGARITMI,
  ],
  problems: listed([
    {
      prompt: [
        text(
          "Una quantità aumenta del 5% ogni anno. Per quale numero viene moltiplicata ogni anno?"
        ),
      ],
      steps: [ask("Fattore", tidy(1 + 5 / 100))],
    },
    {
      prompt: [
        text(
          "Una coltura di batteri raddoppia ogni ora. All’inizio ci sono 100 batteri."
        ),
      ],
      steps: [
        ask(
          "Quanti batteri ci sono dopo 3 ore?",
          grown(100, 2, 3),
          linearTrap(100 * 2 * 3)
        ),
      ],
    },
    {
      prompt: [
        text(
          "Una quantità diminuisce del 20% ogni anno. Per quale numero viene moltiplicata ogni anno?"
        ),
      ],
      steps: [ask("Fattore", tidy(1 - 20 / 100))],
    },
    {
      prompt: [
        text(
          "Una sostanza radioattiva si dimezza ogni 8 giorni. All’inizio ce ne sono 160 grammi."
        ),
      ],
      steps: [
        ask("Quanti grammi restano dopo 24 giorni?", grown(160, 1 / 2, 24, 8)),
      ],
    },
    {
      prompt: [
        text(
          "Un capitale di 2000 € cresce del 10% all’anno, a interesse composto."
        ),
      ],
      steps: [
        ask(
          "Quanti euro vale dopo 2 anni?",
          grown(2000, 1 + 10 / 100, 2),
          linearTrap(2000 * (1 + (2 * 10) / 100))
        ),
      ],
    },
    {
      prompt: [
        text(
          "Una coltura di batteri raddoppia ogni 3 ore. All’inizio ci sono 50 batteri."
        ),
      ],
      steps: [
        ask(
          "Quanti batteri ci sono dopo 12 ore?",
          grown(50, 2, 12, 3),
          linearTrap(50 * 2 * (12 / 3))
        ),
      ],
    },
    {
      prompt: [
        text("Un’auto vale 20 000 € e perde il 20% del suo valore ogni anno."),
      ],
      steps: [
        ask(
          "Quanti euro vale dopo 2 anni?",
          grown(20_000, 1 - 20 / 100, 2),
          linearTrap(20_000 * (1 - (2 * 20) / 100))
        ),
      ],
    },
    {
      prompt: [
        text(
          "Una popolazione di batteri segue la legge qui sotto, con t in ore."
        ),
        formula("N(t) = 500 \\cdot 2^{\\frac{t}{4}}"),
      ],
      steps: [
        ask("N(0) =", grown(500, 2, 0, 4)),
        ask("N(12) =", grown(500, 2, 12, 4), linearTrap(500 * 2 * (12 / 4))),
      ],
    },
    {
      prompt: [
        text(
          "Una città ha 1000 abitanti e la popolazione raddoppia ogni 5 anni."
        ),
      ],
      steps: [
        ask(
          "Dopo quanti anni gli abitanti sono 8000?",
          timeTo(1000, 8000, 2, 5)
        ),
      ],
    },
    {
      prompt: [
        text(
          "Un farmaco nel sangue si dimezza ogni 6 ore. La dose iniziale è 80 milligrammi."
        ),
      ],
      steps: [
        ask("Dopo quante ore restano 5 milligrammi?", timeTo(80, 5, 1 / 2, 6)),
      ],
    },
    {
      prompt: [
        text(
          "Una sostanza radioattiva passa da 200 grammi a 25 grammi in 12 giorni."
        ),
      ],
      steps: [
        ask("Numero di dimezzamenti avvenuti", tidy(logOf(1 / 2, 25 / 200))),
        ask(
          "Tempo di dimezzamento, in giorni",
          tidy(12 / logOf(1 / 2, 25 / 200))
        ),
      ],
    },
    {
      prompt: [
        text(
          "Un capitale di 10 000 € diventa 12 100 € in 2 anni, a interesse composto con tasso annuo fisso."
        ),
      ],
      steps: [
        ask("Fattore annuo", tidy((12_100 / 10_000) ** (1 / 2))),
        ask(
          "Tasso annuo, in percentuale",
          tidy(((12_100 / 10_000) ** (1 / 2) - 1) * 100),
          linearTrap(tidy(((12_100 / 10_000 - 1) / 2) * 100))
        ),
      ],
    },
    {
      prompt: [
        text(
          "Un capitale cresce del 10% all’anno, a interesse composto. Dopo quanti anni è raddoppiato? Scrivi il valore esatto usando ln, per esempio ln(3)/ln(1,5)."
        ),
        formula("C_{0} \\cdot 1{,}1^{t} = 2 \\cdot C_{0}"),
      ],
      steps: [askFormula("t =", `ln(2)/ln(${1 + 10 / 100})`)],
    },
    {
      prompt: [
        text(
          "Una popolazione segue la legge qui sotto, con t in anni, e raddoppia in 10 anni. Trova la costante k. Scrivi il valore esatto usando ln."
        ),
        formula("N(t) = N_{0} \\cdot e^{kt}"),
      ],
      steps: [askFormula("k =", "ln(2)/10")],
    },
  ]),
  title: "Crescita e decadimento esponenziale",
  unit: UNIT,
});

export const esponenzialiLogaritmi = [
  funzioneEsponenziale,
  equazioniStessaBase,
  equazioniSostituzione,
  disequazioniEsponenziali,
  numeroE,
  logaritmo,
  logaritmoCalcolo,
  proprieta,
  cambioBase,
  funzioneLogaritmo,
  dominioLogaritmi,
  equazioniLogaritmiche,
  equazioniConLogaritmi,
  disequazioniLogaritmiche,
  crescita,
];
