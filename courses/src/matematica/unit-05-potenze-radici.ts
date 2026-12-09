import {
  add,
  ask,
  askFraction,
  explain,
  formula,
  fraction,
  fractionTex,
  multiply,
  productOf,
  ramp,
  recall,
  skill,
  subtract,
  text,
  theory,
} from "./build.ts";
import type { Fraction, ProblemSpec } from "./build.ts";

/**
 * Unit 5: powers and roots. It starts from the powers of units 1 to 3 and
 * builds the properties of powers, zero and negative exponents, scientific
 * notation and roots. Letters are not taught yet: each property is shown on
 * numbers and then written once with letters as a summary.
 */

const UNIT = "Potenze e radici";

const PRODOTTO = "mat.p.prodotto-stessa-base";
const QUOZIENTE = "mat.p.quoziente-stessa-base";
const POTENZA_DI_POTENZA = "mat.p.potenza-di-potenza";
const STESSO_ESPONENTE = "mat.p.stesso-esponente";
const ESPONENTE_ZERO = "mat.p.esponente-zero";
const ESPONENTE_NEGATIVO = "mat.p.esponente-negativo";
const NEGATIVO_FRAZIONI = "mat.p.esponente-negativo-frazioni";
const MISTE = "mat.p.proprieta-miste";
const NOTAZIONE = "mat.p.notazione-scientifica";
const RADICE_QUADRATA = "mat.p.radice-quadrata";
const RADICE_CUBICA = "mat.p.radice-cubica";
const RADICE_STIMA = "mat.p.radice-stima";
const RADICE_PRODOTTO = "mat.p.radice-prodotto";
const NUMERI_REALI = "mat.p.numeri-reali";

const N_POTENZE = "mat.n.potenze";
const N_ORDINE_POTENZE = "mat.n.ordine-potenze";
const N_FATTORI = "mat.n.fattori";
const Z_POTENZE = "mat.z.potenze";
const Z_RETTA = "mat.z.retta";
const Z_SOMMA_ALGEBRICA = "mat.z.somma-algebrica";
const Q_CONCETTO = "mat.q.concetto";
const Q_POTENZE = "mat.q.potenze";
const Q_RECIPROCO = "mat.q.reciproco";
const Q_ESPRESSIONI = "mat.q.espressioni";
const D_OPERAZIONI = "mat.d.decimali-operazioni";
const D_POTENZE_DIECI = "mat.d.potenze-dieci";
const D_DECIMALE_FRAZIONE = "mat.d.decimale-frazione";
const D_PERIODICI = "mat.d.periodici";

const MOLTIPLICA_ESPONENTI = `${PRODOTTO}.moltiplica`;
const DIVIDE_ESPONENTI = `${QUOZIENTE}.dividi`;
const SOMMA_ESPONENTI = `${POTENZA_DI_POTENZA}.somma`;
const BASI_DIVERSE = `${STESSO_ESPONENTE}.esponenti`;
const ZERO_FA_ZERO = `${ESPONENTE_ZERO}.zero`;
const SEGNO_NEGATIVO = `${ESPONENTE_NEGATIVO}.segno`;
const SEGNO_NEGATIVO_FRAZIONI = `${NEGATIVO_FRAZIONI}.segno`;
const CONTA_ZERI = `${NOTAZIONE}.zeri`;
const RADICE_SOMMA = `${RADICE_QUADRATA}.somma`;
const RADICE_META = `${RADICE_QUADRATA}.meta`;
const RADICE_DIVISA = `${RADICE_CUBICA}.diviso`;
const FUORI_INTERO = `${RADICE_PRODOTTO}.fuori`;

type Problem = Omit<ProblemSpec, "difficulty">;

const sumOf = (values: readonly number[]): number => {
  let total = 0;

  for (const value of values) {
    total += value;
  }

  return total;
};

/** Clears the last binary digits that a decimal product leaves behind. */
const tidy = (value: number): number => Math.round(value * 1e6) / 1e6;

/** A number with the Italian decimal comma. */
const decimalTex = (value: number): string =>
  String(tidy(value)).replace(".", "{,}");

/** A number as the base of a power: a negative one takes brackets. */
const numberTex = (value: number): string =>
  value < 0 ? `(${decimalTex(value)})` : decimalTex(value);

/** A fraction as the base of a power. A whole number is a fraction over 1. */
const baseTex = (base: Fraction): string =>
  base.bottom === 1
    ? numberTex(base.top)
    : `\\left(${fractionTex(base.top, base.bottom)}\\right)`;

/** A power as it is written: exponent 1 is left out. */
const power = (base: string, exponent: number | string): string =>
  exponent === 1 ? base : `${base}^{${exponent}}`;

/** A fraction raised to any whole exponent, also zero or negative. */
const powerOf = (base: Fraction, exponent: number): Fraction =>
  exponent >= 0
    ? fraction(base.top ** exponent, base.bottom ** exponent)
    : fraction(base.bottom ** -exponent, base.top ** -exponent);

const whole = (value: number): Fraction => fraction(value, 1);

const WHOLE_RESULT =
  "Se il risultato è un numero intero, scrivi 1 come denominatore.";

/**
 * Powers of one base, multiplied and divided from left to right. A positive
 * exponent is a factor, a negative one stands for a division by the power
 * with that exponent made positive. `hidden` is the place of the exponent
 * the learner must find; without it the learner finds the final exponent.
 */
interface SameBase {
  readonly base: Fraction;
  readonly exponents: readonly number[];
  readonly hidden?: number;
  readonly stacked?: true;
  readonly value?: true;
}

const sameBaseTex = (entry: SameBase): string => {
  const base = baseTex(entry.base);

  const factors = entry.exponents.map((exponent, index) =>
    power(base, index === entry.hidden ? "n" : Math.abs(exponent))
  );

  const right = power(
    base,
    entry.hidden === undefined ? "n" : sumOf(entry.exponents)
  );

  if (entry.stacked === true) {
    return `\\frac{${factors[0] ?? ""}}{${factors[1] ?? ""}} = ${right}`;
  }

  const left = factors
    .map((factor, index) => {
      if (index === 0) {
        return factor;
      }

      const sign = (entry.exponents[index] ?? 1) < 0 ? "\\div" : "\\cdot";

      return `${sign} ${factor}`;
    })
    .join(" ");

  return `${left} = ${right}`;
};

const sameBaseProblems = (
  entries: readonly SameBase[],
  misconceptionId: string,
  slipOf: (exponents: readonly number[]) => number
) =>
  ramp(entries, (entry): Problem => {
    const total = sumOf(entry.exponents);

    if (entry.hidden !== undefined) {
      return {
        prompt: [
          text("Trova l’esponente che manca."),
          formula(sameBaseTex(entry)),
        ],
        steps: [ask("n =", Math.abs(entry.exponents[entry.hidden] ?? 0))],
      };
    }

    const valueSteps =
      entry.value === true && entry.base.bottom === 1
        ? [ask("Valore della potenza", entry.base.top ** total)]
        : [];

    return {
      prompt: [
        text("Scrivi come una sola potenza: trova n."),
        formula(sameBaseTex(entry)),
      ],
      steps: [
        ask("n =", total, {
          trap: { misconceptionId, value: slipOf(entry.exponents) },
        }),
        ...valueSteps,
      ],
    };
  });

const prodotto = skill({
  after: [Z_POTENZE, Q_POTENZE],
  contains: [[N_POTENZE, 0.3]],
  example: {
    prompt: [
      text("Scrivi come una sola potenza: trova n."),
      formula("7^{3} \\cdot 7 \\cdot 7^{5} = 7^{n}"),
    ],
    steps: [
      [
        text("Il 7 da solo ha esponente 1. Scrivilo."),
        formula("7^{3} \\cdot 7^{1} \\cdot 7^{5}"),
      ],
      [
        text("La base è sempre 7: somma i tre esponenti."),
        formula("3 + 1 + 5 = 9"),
      ],
      [
        text("Il risultato è una sola potenza."),
        formula("7^{9} \\qquad n = 9"),
      ],
    ],
  },
  id: PRODOTTO,
  lesson: [
    text(
      "Conosci già la potenza: 2³ vuol dire 2 · 2 · 2. Ora moltiplichi due potenze che hanno la stessa base."
    ),
    formula(
      "2^{3} \\cdot 2^{2} = (2 \\cdot 2 \\cdot 2) \\cdot (2 \\cdot 2) = 2^{5}"
    ),
    text(
      "In tutto il 2 compare 3 + 2 = 5 volte. Regola: nel prodotto di potenze con la stessa base, la base resta uguale e gli esponenti si sommano."
    ),
    formula("5^{4} \\cdot 5^{6} = 5^{4 + 6} = 5^{10}"),
    text("Un numero scritto senza esponente ha esponente 1."),
    formula("3 \\cdot 3^{4} = 3^{1 + 4} = 3^{5}"),
    text(
      "La regola vale per ogni base, anche negativa o frazionaria. Vale solo se le basi sono uguali: 2³ · 5² non si può unire. In breve, con le lettere: a è una base qualsiasi, m e n sono due esponenti qualsiasi."
    ),
    formula("a^{m} \\cdot a^{n} = a^{m + n}"),
    text(
      "L’errore tipico è moltiplicare gli esponenti. 2³ · 2² fa 2 alla quinta, non 2 alla sesta."
    ),
  ],
  misconceptions: [
    {
      answer: 3 + 2,
      description:
        "Nel prodotto di potenze con la stessa base moltiplichi gli esponenti invece di sommarli",
      id: MOLTIPLICA_ESPONENTI,
      note: "Nel prodotto gli esponenti si sommano: conti quante volte compare la base. 2³ · 2² ha il 2 per 3 + 2 = 5 volte.",
      question:
        "Scrivi 2³ · 2² come una sola potenza di 2. Quanto vale l’esponente?",
    },
  ],
  needs: [N_POTENZE],
  problems: sameBaseProblems(
    [
      { base: whole(2), exponents: [3, 5] },
      { base: whole(3), exponents: [2, 4] },
      { base: whole(10), exponents: [2, 3], value: true },
      { base: whole(5), exponents: [1, 3], value: true },
      { base: whole(7), exponents: [4, 6] },
      { base: whole(2), exponents: [2, 3, 1], value: true },
      { base: whole(-2), exponents: [3, 4] },
      { base: fraction(1, 2), exponents: [2, 3] },
      { base: whole(2), exponents: [3, 7], hidden: 1 },
      { base: whole(10), exponents: [4, 5, 2] },
      { base: whole(-3), exponents: [2, 1, 3], value: true },
      { base: fraction(2, 3), exponents: [4, 1, 5] },
      { base: whole(5), exponents: [6, 4], hidden: 0 },
      { base: whole(3), exponents: [2, 6, 1], hidden: 1 },
    ],
    MOLTIPLICA_ESPONENTI,
    productOf
  ),
  title: "Prodotto di potenze con la stessa base",
  unit: UNIT,
});

/** The exponent a learner gets by dividing the two exponents of a quotient. */
const dividedExponents = (exponents: readonly number[]): number => {
  const [first = 0, second = 1] = exponents;
  const total = sumOf(exponents);

  if (exponents.length !== 2 || first % second !== 0) {
    return total;
  }

  return first / Math.abs(second);
};

const quoziente = skill({
  after: [Z_POTENZE, Q_POTENZE],
  contains: [[PRODOTTO, 0.4]],
  example: {
    prompt: [
      text("Scrivi come una sola potenza, poi calcola."),
      formula("\\frac{5^{4} \\cdot 5^{6}}{5^{7}}"),
    ],
    steps: [
      [
        text("Sopra c’è un prodotto con la stessa base: somma gli esponenti."),
        formula("5^{4} \\cdot 5^{6} = 5^{10}"),
      ],
      [
        text("Ora è un quoziente con la stessa base: sottrai gli esponenti."),
        formula("\\frac{5^{10}}{5^{7}} = 5^{10 - 7} = 5^{3}"),
      ],
      [text("Calcola la potenza."), formula("5^{3} = 125")],
    ],
  },
  id: QUOZIENTE,
  lesson: [
    text(
      "Dividere due potenze con la stessa base è come semplificare una frazione: i fattori uguali sopra e sotto si cancellano."
    ),
    formula(
      "\\frac{2^{5}}{2^{3}} = \\frac{2 \\cdot 2 \\cdot 2 \\cdot 2 \\cdot 2}{2 \\cdot 2 \\cdot 2} = 2 \\cdot 2 = 2^{2}"
    ),
    text(
      "Dei 5 fattori ne cancelli 3 e ne restano 5 − 3 = 2. Regola: nel quoziente di potenze con la stessa base, la base resta uguale e gli esponenti si sottraggono."
    ),
    formula("7^{9} \\div 7^{4} = 7^{9 - 4} = 7^{5}"),
    text(
      "L’ordine conta: esponente del dividendo meno esponente del divisore. Per ora il primo esponente è più grande del secondo. Con più operazioni vai da sinistra a destra: somma l’esponente dopo un «per», sottrai quello dopo un «diviso»."
    ),
    formula("3^{4} \\cdot 3^{5} \\div 3^{6} = 3^{4 + 5 - 6} = 3^{3}"),
    text("In breve, con le lettere: a è una base diversa da 0."),
    formula("a^{m} \\div a^{n} = a^{m - n}"),
    text(
      "L’errore tipico è dividere gli esponenti: 2 alla sesta diviso 2 alla seconda fa 2 alla quarta, non 2 alla terza."
    ),
  ],
  misconceptions: [
    {
      answer: 6 - 2,
      description:
        "Nel quoziente di potenze con la stessa base dividi gli esponenti invece di sottrarli",
      id: DIVIDE_ESPONENTI,
      note: "Nel quoziente gli esponenti si sottraggono: cancelli i fattori uguali. Da 6 fattori ne togli 2 e ne restano 4.",
      question:
        "2 alla sesta diviso 2 alla seconda è una potenza di 2. Quanto vale il suo esponente?",
    },
  ],
  needs: [N_POTENZE, PRODOTTO],
  problems: sameBaseProblems(
    [
      { base: whole(2), exponents: [5, -3], value: true },
      { base: whole(3), exponents: [6, -2] },
      { base: whole(10), exponents: [7, -4], value: true },
      { base: whole(5), exponents: [8, -4], stacked: true },
      { base: whole(7), exponents: [9, -8], value: true },
      { base: whole(2), exponents: [10, -5], stacked: true, value: true },
      { base: whole(-5), exponents: [6, -4], value: true },
      { base: fraction(2, 3), exponents: [5, -3] },
      { base: whole(3), exponents: [9, -3, -2] },
      { base: whole(2), exponents: [4, 5, -6], value: true },
      { base: whole(7), exponents: [8, -3], hidden: 0 },
      { base: whole(10), exponents: [12, -4], hidden: 1 },
      { base: whole(5), exponents: [7, 3, -4, -5], value: true },
    ],
    DIVIDE_ESPONENTI,
    dividedExponents
  ),
  title: "Quoziente di potenze con la stessa base",
  unit: UNIT,
});

/**
 * A power raised again (`exponents` from the inside out), or a power of a
 * number that is itself a power of a prime, to be rewritten on that prime.
 */
type Tower =
  | {
      readonly kind: "nested";
      readonly base: Fraction;
      readonly exponents: readonly number[];
      readonly hidden?: number;
      readonly value?: true;
    }
  | {
      readonly kind: "rewrite";
      readonly composite: number;
      readonly prime: number;
      readonly exponent: number;
    };

const exponentOf = (value: number, prime: number): number =>
  value % prime === 0 ? 1 + exponentOf(value / prime, prime) : 0;

const nestedTex = (
  base: string,
  exponents: readonly (number | string)[]
): string => {
  let result = base;

  for (const [index, exponent] of exponents.entries()) {
    if (index === 0) {
      result = power(result, exponent);
    } else if (index === 1) {
      result = `\\left(${result}\\right)^{${exponent}}`;
    } else {
      result = `\\left[${result}\\right]^{${exponent}}`;
    }
  }

  return result;
};

const towerProblem = (entry: Tower): Problem => {
  if (entry.kind === "rewrite") {
    const inner = exponentOf(entry.composite, entry.prime);

    return {
      prompt: [
        text(
          `Scrivi ${entry.composite} come potenza di ${entry.prime}, poi trova n.`
        ),
        formula(`${entry.composite}^{${entry.exponent}} = ${entry.prime}^{n}`),
      ],
      steps: [
        ask("n =", inner * entry.exponent, {
          trap: {
            misconceptionId: SOMMA_ESPONENTI,
            value: inner + entry.exponent,
          },
        }),
      ],
    };
  }

  const base = baseTex(entry.base);
  const total = productOf(entry.exponents);

  if (entry.hidden !== undefined) {
    const shown = entry.exponents.map((exponent, index) =>
      index === entry.hidden ? "n" : exponent
    );

    return {
      prompt: [
        text("Trova l’esponente che manca."),
        formula(`${nestedTex(base, shown)} = ${power(base, total)}`),
      ],
      steps: [ask("n =", entry.exponents[entry.hidden] ?? 0)],
    };
  }

  const valueSteps =
    entry.value === true && entry.base.bottom === 1
      ? [ask("Valore della potenza", entry.base.top ** total)]
      : [];

  return {
    prompt: [
      text("Scrivi come una sola potenza: trova n."),
      formula(`${nestedTex(base, entry.exponents)} = ${power(base, "n")}`),
    ],
    steps: [
      ask("n =", total, {
        trap: {
          misconceptionId: SOMMA_ESPONENTI,
          value: sumOf(entry.exponents),
        },
      }),
      ...valueSteps,
    ],
  };
};

const towers: readonly Tower[] = [
  { base: whole(2), exponents: [3, 2], kind: "nested", value: true },
  { base: whole(3), exponents: [2, 2], kind: "nested", value: true },
  { base: whole(10), exponents: [2, 3], kind: "nested", value: true },
  { base: whole(5), exponents: [4, 3], kind: "nested" },
  { base: whole(2), exponents: [5, 2], kind: "nested", value: true },
  { base: whole(7), exponents: [3, 6], kind: "nested" },
  { base: whole(-2), exponents: [3, 2], kind: "nested", value: true },
  { base: fraction(1, 2), exponents: [2, 4], kind: "nested" },
  { base: whole(3), exponents: [5, 4], hidden: 0, kind: "nested" },
  { composite: 4, exponent: 3, kind: "rewrite", prime: 2 },
  { base: whole(2), exponents: [2, 3, 2], kind: "nested", value: true },
  { composite: 9, exponent: 5, kind: "rewrite", prime: 3 },
  { composite: 8, exponent: 4, kind: "rewrite", prime: 2 },
  { composite: 27, exponent: 5, kind: "rewrite", prime: 3 },
];

const potenzaDiPotenza = skill({
  after: [QUOZIENTE, N_FATTORI],
  contains: [[N_POTENZE, 0.3]],
  example: {
    prompt: [
      text("Scrivi come una sola potenza: trova n."),
      formula("\\left[\\left(3^{2}\\right)^{2}\\right]^{5} = 3^{n}"),
    ],
    steps: [
      [
        text("Parti dalla parentesi interna: moltiplica gli esponenti."),
        formula("\\left(3^{2}\\right)^{2} = 3^{2 \\cdot 2} = 3^{4}"),
      ],
      [
        text("Ora la parentesi esterna: moltiplica ancora."),
        formula("\\left(3^{4}\\right)^{5} = 3^{4 \\cdot 5} = 3^{20}"),
      ],
      [
        text("In un colpo solo: il prodotto di tutti gli esponenti."),
        formula("2 \\cdot 2 \\cdot 5 = 20 \\qquad n = 20"),
      ],
    ],
  },
  id: POTENZA_DI_POTENZA,
  lesson: [
    text(
      "Una potenza può essere a sua volta la base di un’altra potenza. Si chiama potenza di potenza."
    ),
    formula(
      "\\left(2^{3}\\right)^{2} = 2^{3} \\cdot 2^{3} = 2^{3 + 3} = 2^{6}"
    ),
    text(
      "L’esponente 3 viene sommato 2 volte: 3 · 2 = 6. Regola: nella potenza di potenza la base resta uguale e gli esponenti si moltiplicano."
    ),
    formula("\\left(5^{4}\\right)^{3} = 5^{4 \\cdot 3} = 5^{12}"),
    text(
      "La regola serve anche al contrario. 8 è 2³, quindi una potenza di 8 si riscrive come potenza di 2."
    ),
    formula("8^{4} = \\left(2^{3}\\right)^{4} = 2^{12}"),
    text("In breve, con le lettere:"),
    formula("\\left(a^{m}\\right)^{n} = a^{m \\cdot n}"),
    text(
      "Non confondere le due regole. Prodotto di potenze: gli esponenti si sommano. Potenza di potenza: gli esponenti si moltiplicano. L’errore tipico è sommarli anche qui."
    ),
  ],
  misconceptions: [
    {
      answer: 3 * 2,
      description:
        "Nella potenza di potenza sommi gli esponenti invece di moltiplicarli",
      id: SOMMA_ESPONENTI,
      note: "(2³)² vuol dire 2³ · 2³: l’esponente 3 compare 2 volte, quindi 3 · 2 = 6. Gli esponenti si sommano solo nel prodotto di potenze.",
      question: "(2³)² è una potenza di 2. Quanto vale il suo esponente?",
    },
  ],
  needs: [PRODOTTO],
  problems: ramp(towers, towerProblem),
  title: "Potenza di potenza",
  unit: UNIT,
});

/** Powers with different bases and one exponent, all multiplied or one division. */
interface SameExponent {
  readonly bases: readonly number[];
  readonly divide?: true;
  readonly exponent: number;
}

const sameExponentProblem = (entry: SameExponent): Problem => {
  const [first = 1, second = 1] = entry.bases;

  const base = tidy(
    entry.divide === true ? first / second : productOf(entry.bases)
  );

  const left = entry.bases
    .map((value) => power(numberTex(value), entry.exponent))
    .join(entry.divide === true ? " \\div " : " \\cdot ");

  return {
    prompt: [
      text("Scrivi come una sola potenza: trova a e n. Poi calcola."),
      formula(`${left} = a^{n}`),
    ],
    steps: [
      ask("a =", base),
      ask("n =", entry.exponent, {
        trap: {
          misconceptionId: BASI_DIVERSE,
          value:
            entry.divide === true ? 0 : entry.exponent * entry.bases.length,
        },
      }),
      ask("Valore della potenza", base ** entry.exponent),
    ],
  };
};

const stessoEsponente = skill({
  after: [POTENZA_DI_POTENZA, Z_POTENZE, D_OPERAZIONI],
  contains: [[N_POTENZE, 0.5]],
  example: {
    prompt: [
      text("Scrivi come una sola potenza, poi calcola."),
      formula("15^{4} \\div 5^{4} \\cdot 2^{4}"),
    ],
    steps: [
      [
        text("Vai da sinistra a destra. Stesso esponente: dividi le basi."),
        formula("15^{4} \\div 5^{4} = (15 \\div 5)^{4} = 3^{4}"),
      ],
      [
        text("Ancora lo stesso esponente: moltiplica le basi."),
        formula("3^{4} \\cdot 2^{4} = (3 \\cdot 2)^{4} = 6^{4}"),
      ],
      [text("Calcola la potenza."), formula("6^{4} = 36 \\cdot 36 = 1296")],
    ],
  },
  id: STESSO_ESPONENTE,
  lesson: [
    text(
      "Finora le basi erano uguali. Ora le basi sono diverse, ma l’esponente è lo stesso."
    ),
    formula(
      "2^{3} \\cdot 5^{3} = (2 \\cdot 5) \\cdot (2 \\cdot 5) \\cdot (2 \\cdot 5) = (2 \\cdot 5)^{3} = 10^{3}"
    ),
    text(
      "Regola del prodotto: si moltiplicano le basi e l’esponente resta uguale. Letta al contrario: la potenza di un prodotto è il prodotto delle potenze."
    ),
    formula("(3 \\cdot 10)^{2} = 3^{2} \\cdot 10^{2} = 9 \\cdot 100 = 900"),
    text(
      "Regola del quoziente: si dividono le basi e l’esponente resta uguale."
    ),
    formula("12^{3} \\div 4^{3} = (12 \\div 4)^{3} = 3^{3} = 27"),
    text("In breve, con le lettere. Nel quoziente b è diverso da 0."),
    formula(
      "a^{n} \\cdot b^{n} = (a \\cdot b)^{n} \\qquad a^{n} \\div b^{n} = (a \\div b)^{n}"
    ),
    text(
      "Attenzione: qui gli esponenti non si sommano. 2³ · 5³ fa 10³, non 10 alla sesta. Con la somma non c’è nessuna regola: (2 + 3)² fa 25, mentre 2² + 3² fa 13."
    ),
  ],
  misconceptions: [
    {
      answer: 3,
      description:
        "Con basi diverse e lo stesso esponente sommi o sottrai gli esponenti, come se le basi fossero uguali",
      id: BASI_DIVERSE,
      note: "Gli esponenti si sommano solo quando le basi sono uguali. Qui si moltiplicano le basi e l’esponente resta com’è: 2³ · 5³ = 10³.",
      question:
        "2³ · 5³ si scrive come una potenza di 10. Quanto vale l’esponente?",
    },
  ],
  needs: [N_POTENZE],
  problems: ramp(
    [
      { bases: [2, 5], exponent: 3 },
      { bases: [6, 3], divide: true, exponent: 2 },
      { bases: [5, 2], exponent: 2 },
      { bases: [12, 4], divide: true, exponent: 3 },
      { bases: [4, 25], exponent: 2 },
      { bases: [2, 3, 5], exponent: 2 },
      { bases: [0.5, 2], exponent: 6 },
      { bases: [50, 25], divide: true, exponent: 5 },
      { bases: [-2, 5], exponent: 3 },
      { bases: [1.5, 4], exponent: 3 },
      { bases: [4.5, 1.5], divide: true, exponent: 4 },
      { bases: [0.5, 4, 5], exponent: 3 },
    ],
    sameExponentProblem
  ),
  title: "Potenza di un prodotto e di un quoziente",
  unit: UNIT,
});

/**
 * An expression that contains powers with exponent zero. `result` computes it
 * from the value given to such a power: 1 is right, 0 is the typical mistake.
 */
interface ZeroExpression {
  readonly tex: string;
  readonly result: (zeroth: number) => number;
}

const zeroExpressions: readonly ZeroExpression[] = [
  { result: (zeroth) => zeroth, tex: "5^{0}" },
  { result: (zeroth) => zeroth, tex: "(-3)^{0}" },
  { result: (zeroth) => zeroth + zeroth, tex: "2^{0} + 3^{0}" },
  { result: (zeroth) => 4 * zeroth, tex: "4 \\cdot 7^{0}" },
  { result: (zeroth) => zeroth, tex: "\\left(\\frac{2}{3}\\right)^{0}" },
  { result: (zeroth) => zeroth, tex: "(2 + 5)^{0}" },
  { result: (zeroth) => -zeroth, tex: "-3^{0}" },
  { result: (zeroth) => zeroth * 10 ** 3, tex: "10^{0} \\cdot 10^{3}" },
  { result: (zeroth) => 8 - 2 * zeroth, tex: "8 - 2 \\cdot 6^{0}" },
  { result: (zeroth) => zeroth + 5 + 5 ** 2, tex: "5^{0} + 5^{1} + 5^{2}" },
  { result: (zeroth) => (zeroth + 2) ** 2, tex: "(3^{0} + 2)^{2}" },
  { result: (zeroth) => -zeroth + zeroth + 3, tex: "-4^{0} + (-4)^{0} + 3" },
  {
    result: (zeroth) => (zeroth + zeroth) ** 3,
    tex: "[(4^{2} - 6)^{0} + 3^{0}]^{3}",
  },
];

const esponenteZero = skill({
  after: [Z_POTENZE, Q_POTENZE],
  contains: [[N_ORDINE_POTENZE, 0.3]],
  example: {
    prompt: [formula("5 \\cdot 2^{0} + (4 - 9)^{0} - 6^{0}")],
    steps: [
      [
        text("Calcola la parentesi. La base è −5, diversa da 0."),
        formula("5 \\cdot 2^{0} + (-5)^{0} - 6^{0}"),
      ],
      [
        text("Ogni potenza con esponente 0 vale 1."),
        formula("5 \\cdot 1 + 1 - 1"),
      ],
      [text("Finisci il conto."), formula("5 + 1 - 1 = 5")],
    ],
  },
  id: ESPONENTE_ZERO,
  lesson: [
    text(
      "Che cosa vuol dire elevare a 0? La risposta viene dalla regola del quoziente."
    ),
    formula("2^{3} \\div 2^{3} = 2^{3 - 3} = 2^{0}"),
    text(
      "Ma un numero diviso per se stesso fa 1: 8 ÷ 8 = 1. Quindi 2 elevato a 0 deve valere 1."
    ),
    formula(
      "2^{0} = 1 \\qquad 10^{0} = 1 \\qquad (-7)^{0} = 1 \\qquad \\left(\\frac{3}{4}\\right)^{0} = 1"
    ),
    text(
      "Regola: ogni numero diverso da 0, elevato a 0, fa 1. Invece 0 elevato a 0 non ha significato: verrebbe da 0 ÷ 0. Con le lettere:"
    ),
    formula("a^{0} = 1 \\qquad (a \\neq 0)"),
    text(
      "Attenzione al segno meno senza parentesi: l’esponente riguarda solo il numero, non il segno."
    ),
    formula("-3^{0} = -(3^{0}) = -1 \\qquad (-3)^{0} = 1"),
    text(
      "L’errore tipico è scrivere che il risultato è 0. Elevare a 0 non è moltiplicare per 0."
    ),
  ],
  misconceptions: [
    {
      answer: 1,
      description: "Pensi che un numero elevato a 0 faccia 0",
      id: ZERO_FA_ZERO,
      note: "Un numero diverso da 0 elevato a 0 fa 1, perché è il risultato di una potenza divisa per se stessa: 7² ÷ 7² = 1.",
      question: "Quanto fa 7 elevato a 0?",
    },
  ],
  needs: [QUOZIENTE, N_ORDINE_POTENZE],
  problems: ramp(zeroExpressions, (entry) => ({
    prompt: [text("Calcola."), formula(entry.tex)],
    steps: [
      ask("Risultato", entry.result(1), {
        trap: { misconceptionId: ZERO_FA_ZERO, value: entry.result(0) },
      }),
    ],
  })),
  title: "Esponente zero",
  unit: UNIT,
});

/** The three kinds of problem on negative exponents with a whole base. */
type NegativeExponent =
  | { readonly kind: "power"; readonly base: number; readonly exponent: number }
  | {
      readonly kind: "quotient";
      readonly base: number;
      readonly top: number;
      readonly bottom: number;
    }
  | { readonly kind: "sum"; readonly tex: string; readonly result: Fraction };

const negativeExponentProblem = (entry: NegativeExponent): Problem => {
  if (entry.kind === "quotient") {
    const base = numberTex(entry.base);

    return {
      prompt: [
        text("Scrivi come una sola potenza: trova n."),
        formula(
          `${power(base, entry.top)} \\div ${power(base, entry.bottom)} = ${power(base, "n")}`
        ),
      ],
      steps: [ask("n =", entry.top - entry.bottom)],
    };
  }

  if (entry.kind === "sum") {
    return {
      prompt: [
        text("Calcola. Scrivi il risultato come frazione ridotta."),
        formula(entry.tex),
      ],
      steps: askFraction(entry.result),
    };
  }

  return {
    prompt: [
      text("Scrivi la potenza come frazione ridotta."),
      formula(power(numberTex(entry.base), entry.exponent)),
    ],
    steps: askFraction(powerOf(whole(entry.base), entry.exponent), {
      misconceptionId: SEGNO_NEGATIVO,
      top: -(Math.abs(entry.base) ** -entry.exponent),
    }),
  };
};

const negativeExponents: readonly NegativeExponent[] = [
  { base: 2, exponent: -1, kind: "power" },
  { base: 3, exponent: -2, kind: "power" },
  { base: 10, exponent: -2, kind: "power" },
  { base: 2, exponent: -3, kind: "power" },
  { base: 4, exponent: -2, kind: "power" },
  { base: 2, bottom: 5, kind: "quotient", top: 3 },
  { base: -3, exponent: -2, kind: "power" },
  { base: -2, exponent: -3, kind: "power" },
  { base: 2, exponent: -5, kind: "power" },
  {
    kind: "sum",
    result: multiply(whole(6), powerOf(whole(2), -2)),
    tex: "6 \\cdot 2^{-2}",
  },
  { base: 10, bottom: 6, kind: "quotient", top: 2 },
  {
    kind: "sum",
    result: add(powerOf(whole(2), -1), powerOf(whole(2), -2)),
    tex: "2^{-1} + 2^{-2}",
  },
  {
    kind: "sum",
    result: subtract(powerOf(whole(3), -1), powerOf(whole(3), -2)),
    tex: "3^{-1} - 3^{-2}",
  },
  {
    kind: "sum",
    result: add(powerOf(whole(-2), -2), powerOf(whole(4), -1)),
    tex: "(-2)^{-2} + 4^{-1}",
  },
];

const esponenteNegativo = skill({
  after: [Q_RECIPROCO],
  contains: [[Z_POTENZE, 0.3]],
  example: {
    prompt: [
      text("Scrivi la potenza come frazione ridotta."),
      formula("(-4)^{-3}"),
    ],
    steps: [
      [
        text(
          "L’esponente negativo manda la potenza al denominatore, con esponente positivo."
        ),
        formula("(-4)^{-3} = \\frac{1}{(-4)^{3}}"),
      ],
      [
        text("Calcola la potenza: base negativa, esponente dispari."),
        formula("(-4)^{3} = -64"),
      ],
      [
        text("Il segno meno viene dalla base, non dall’esponente."),
        formula("\\frac{1}{-64} = -\\frac{1}{64}"),
      ],
    ],
  },
  id: ESPONENTE_NEGATIVO,
  lesson: [
    text(
      "Con la regola del quoziente l’esponente può diventare negativo: basta che il secondo esponente sia più grande del primo."
    ),
    formula("2^{3} \\div 2^{5} = 2^{3 - 5} = 2^{-2}"),
    text(
      "La stessa divisione, scritta come frazione e semplificata, dà un quarto."
    ),
    formula(
      "\\frac{2^{3}}{2^{5}} = \\frac{2 \\cdot 2 \\cdot 2}{2 \\cdot 2 \\cdot 2 \\cdot 2 \\cdot 2} = \\frac{1}{2^{2}} = \\frac{1}{4}"
    ),
    text(
      "Quindi 2 elevato a −2 vale 1 fratto 2². Regola: l’esponente negativo manda la potenza al denominatore, e lì l’esponente diventa positivo."
    ),
    formula(
      "3^{-2} = \\frac{1}{3^{2}} = \\frac{1}{9} \\qquad 10^{-3} = \\frac{1}{10^{3}} = \\frac{1}{1000}"
    ),
    text("In breve, con le lettere: a è una base diversa da 0."),
    formula("a^{-n} = \\frac{1}{a^{n}}"),
    text(
      "L’errore tipico è pensare che il risultato sia negativo. Il meno nell’esponente non cambia il segno: 2 elevato a −3 fa un ottavo, non −8. Il segno dipende solo dalla base: (−2) elevato a −3 fa meno un ottavo."
    ),
  ],
  misconceptions: [
    {
      answer: 4 * 0.5,
      description:
        "Pensi che un esponente negativo dia un numero negativo, invece di una frazione",
      id: SEGNO_NEGATIVO,
      note: "L’esponente negativo non tocca il segno: manda la potenza al denominatore. 2 elevato a −1 è un mezzo, quindi 4 · un mezzo = 2.",
      question: "Quanto fa 4 moltiplicato per 2 elevato a −1?",
    },
  ],
  needs: [QUOZIENTE, ESPONENTE_ZERO, Q_CONCETTO, Z_POTENZE],
  problems: ramp(negativeExponents, negativeExponentProblem),
  title: "Esponente negativo",
  unit: UNIT,
});

const fractionPowerTex = (
  top: number,
  bottom: number,
  exponent: number
): string => power(baseTex(fraction(top, bottom)), exponent);

/** A single power of a fraction, or an expression typed out with its result. */
type FractionPower =
  | {
      readonly kind: "power";
      readonly top: number;
      readonly bottom: number;
      readonly exponent: number;
    }
  | { readonly kind: "sum"; readonly tex: string; readonly result: Fraction };

const fractionPowerProblem = (entry: FractionPower): Problem => {
  if (entry.kind === "sum") {
    return {
      prompt: [
        text(
          `Calcola. Scrivi il risultato come frazione ridotta. ${WHOLE_RESULT}`
        ),
        formula(entry.tex),
      ],
      steps: askFraction(entry.result),
    };
  }

  return {
    prompt: [
      text(`Calcola la potenza. ${WHOLE_RESULT}`),
      formula(fractionPowerTex(entry.top, entry.bottom, entry.exponent)),
    ],
    steps: askFraction(
      powerOf(fraction(entry.top, entry.bottom), entry.exponent),
      {
        misconceptionId: SEGNO_NEGATIVO_FRAZIONI,
        top: -(Math.abs(entry.top) ** -entry.exponent),
      }
    ),
  };
};

const fractionPowers: readonly FractionPower[] = [
  { bottom: 2, exponent: -1, kind: "power", top: 1 },
  { bottom: 3, exponent: -1, kind: "power", top: 2 },
  { bottom: 3, exponent: -2, kind: "power", top: 1 },
  { bottom: 3, exponent: -2, kind: "power", top: 2 },
  { bottom: 4, exponent: -2, kind: "power", top: 3 },
  { bottom: 10, exponent: -3, kind: "power", top: 1 },
  { bottom: 2, exponent: -3, kind: "power", top: 5 },
  { bottom: 2, exponent: -3, kind: "power", top: -1 },
  {
    kind: "sum",
    result: powerOf(fraction(1, 2), -2),
    tex: "0{,}5^{-2}",
  },
  { bottom: 2, exponent: -3, kind: "power", top: -3 },
  {
    kind: "sum",
    result: add(powerOf(fraction(1, 2), -2), powerOf(fraction(1, 3), -1)),
    tex: `${fractionPowerTex(1, 2, -2)} + ${fractionPowerTex(1, 3, -1)}`,
  },
  {
    kind: "sum",
    result: multiply(powerOf(fraction(2, 3), -2), powerOf(fraction(3, 2), -1)),
    tex: `${fractionPowerTex(2, 3, -2)} \\cdot ${fractionPowerTex(3, 2, -1)}`,
  },
  {
    kind: "sum",
    result: subtract(powerOf(fraction(3, 4), -1), powerOf(fraction(1, 2), -2)),
    tex: `${fractionPowerTex(3, 4, -1)} - ${fractionPowerTex(1, 2, -2)}`,
  },
  {
    kind: "sum",
    result: powerOf(add(powerOf(whole(2), -1), powerOf(whole(4), -1)), -1),
    tex: "\\left(2^{-1} + 4^{-1}\\right)^{-1}",
  },
];

const negativoFrazioni = skill({
  after: [Q_ESPRESSIONI, D_DECIMALE_FRAZIONE],
  contains: [
    [ESPONENTE_NEGATIVO, 0.6],
    [Q_POTENZE, 0.5],
  ],
  example: {
    prompt: [formula("\\left(-\\frac{2}{5}\\right)^{-3}")],
    steps: [
      [
        text(
          "Capovolgi la frazione e rendi positivo l’esponente. Il segno resta."
        ),
        formula(
          "\\left(-\\frac{2}{5}\\right)^{-3} = \\left(-\\frac{5}{2}\\right)^{3}"
        ),
      ],
      [
        text("Eleva al cubo numeratore e denominatore."),
        formula("\\frac{5^{3}}{2^{3}} = \\frac{125}{8}"),
      ],
      [
        text("Base negativa, esponente dispari: il risultato è negativo."),
        formula("-\\frac{125}{8}"),
      ],
    ],
  },
  id: NEGATIVO_FRAZIONI,
  lesson: [
    text(
      "Il reciproco di una frazione si ottiene scambiando numeratore e denominatore. Dividere per una frazione è moltiplicare per il suo reciproco."
    ),
    formula(
      "\\left(\\frac{2}{3}\\right)^{-1} = \\frac{1}{\\frac{2}{3}} = 1 \\cdot \\frac{3}{2} = \\frac{3}{2}"
    ),
    text(
      "Quindi l’esponente −1 dà il reciproco. Con un altro esponente negativo: capovolgi la frazione e rendi positivo l’esponente."
    ),
    formula(
      "\\left(\\frac{2}{3}\\right)^{-2} = \\left(\\frac{3}{2}\\right)^{2} = \\frac{9}{4}"
    ),
    text("Se la base ha numeratore 1, capovolta diventa un numero intero."),
    formula("\\left(\\frac{1}{2}\\right)^{-3} = 2^{3} = 8"),
    text("In breve, con le lettere: a e b sono diversi da 0."),
    formula(
      "\\left(\\frac{a}{b}\\right)^{-n} = \\left(\\frac{b}{a}\\right)^{n}"
    ),
    text(
      "Capovolgere non cambia il segno: una base negativa resta negativa. Poi conta l’esponente, come sempre: pari dà un risultato positivo, dispari negativo."
    ),
  ],
  misconceptions: [
    {
      answer: 3 ** 2,
      description:
        "Pensi che un esponente negativo renda negativo il risultato, anche con le frazioni",
      id: SEGNO_NEGATIVO_FRAZIONI,
      note: "L’esponente negativo capovolge la base e non tocca il segno. Un terzo elevato a −2 diventa 3² = 9.",
      question: "Quanto fa un terzo elevato a −2?",
      remedyTopicId: ESPONENTE_NEGATIVO,
    },
  ],
  needs: [ESPONENTE_NEGATIVO, Q_POTENZE, Q_RECIPROCO],
  problems: ramp(fractionPowers, fractionPowerProblem),
  title: "Esponente negativo con le frazioni",
  unit: UNIT,
});

/** An expression that reduces to one power of `base`; `exponent` is that power's exponent. */
interface Mixed {
  readonly tex: string;
  readonly base: number;
  readonly exponent: number;
}

const mixedExpressions: readonly Mixed[] = [
  { base: 2, exponent: 3 + 4 - 5, tex: "2^{3} \\cdot 2^{4} \\div 2^{5}" },
  { base: 3, exponent: 2 * 3 - 4, tex: "(3^{2})^{3} \\div 3^{4}" },
  { base: 5, exponent: 6 - (2 + 3), tex: "5^{6} \\div (5^{2} \\cdot 5^{3})" },
  {
    base: 10,
    exponent: 2 * 4 - 3 * 2,
    tex: "(10^{2})^{4} \\div (10^{3})^{2}",
  },
  { base: 7, exponent: 3 - 5 + 2, tex: "7^{3} \\cdot 7^{-5} \\cdot 7^{2}" },
  { base: 2, exponent: (3 - 1) * 3, tex: "(2^{3} \\cdot 2^{-1})^{3}" },
  { base: 2, exponent: 2 * 3 + 2, tex: "4^{3} \\cdot 2^{2}" },
  { base: 3, exponent: 2 * 2 - 5, tex: "9^{2} \\div 3^{5}" },
  {
    base: 10,
    exponent: (2 * 3 - 4) * 2,
    tex: "[(10^{2})^{3} \\div 10^{4}]^{2}",
  },
  { base: 2, exponent: 5 - 2, tex: "6^{5} \\div 3^{5} \\cdot 2^{-2}" },
  {
    base: 2,
    exponent: -3 * 2 + 3 * 3 - 2,
    tex: "(2^{-3})^{2} \\cdot 8^{3} \\div 4",
  },
  {
    base: 3,
    exponent: (3 * 2 + 2 * -4) * 2 - -1,
    tex: "(27^{2} \\cdot 9^{-4})^{2} \\div 3^{-1}",
  },
  {
    base: 5,
    exponent: (3 * 2 - 4) * 3 - 2 * 4,
    tex: "[(5^{3})^{2} \\cdot 5^{-4}]^{3} \\div 25^{4}",
  },
];

const proprietaMiste = skill({
  after: [NEGATIVO_FRAZIONI],
  contains: [
    [PRODOTTO, 0.7],
    [QUOZIENTE, 0.7],
    [POTENZA_DI_POTENZA, 0.7],
    [ESPONENTE_NEGATIVO, 0.4],
  ],
  example: {
    prompt: [
      text("Scrivi come una sola potenza di 3, poi calcola."),
      formula("(3^{4} \\cdot 9^{-1})^{2} \\div 27"),
    ],
    steps: [
      [
        text("Porta tutto alla base 3."),
        formula("9^{-1} = (3^{2})^{-1} = 3^{-2} \\qquad 27 = 3^{3}"),
      ],
      [
        text("Dentro la parentesi: prodotto, somma gli esponenti."),
        formula("3^{4} \\cdot 3^{-2} = 3^{4 - 2} = 3^{2}"),
      ],
      [
        text("Potenza di potenza: moltiplica gli esponenti."),
        formula("(3^{2})^{2} = 3^{4}"),
      ],
      [
        text("Quoziente: sottrai gli esponenti. Calcola solo ora."),
        formula("3^{4} \\div 3^{3} = 3^{1} = 3"),
      ],
    ],
  },
  id: MISTE,
  lesson: [
    text(
      "Le proprietà delle potenze valgono con tutti gli esponenti interi: positivi, zero e negativi. Qui le usi insieme."
    ),
    formula(
      "a^{m} \\cdot a^{n} = a^{m + n} \\qquad a^{m} \\div a^{n} = a^{m - n} \\qquad (a^{m})^{n} = a^{m \\cdot n}"
    ),
    text(
      "Con gli esponenti negativi fai i conti con le regole dei numeri relativi."
    ),
    formula(
      "7^{3} \\cdot 7^{-5} = 7^{3 + (-5)} = 7^{-2} \\qquad (2^{-3})^{2} = 2^{-6} \\qquad 5^{2} \\div 5^{-1} = 5^{2 - (-1)} = 5^{3}"
    ),
    text(
      "Primo passo: porta tutto alla stessa base. Per esempio 4 = 2², 8 = 2³, 9 = 3², 27 = 3³, 25 = 5²."
    ),
    text(
      "Secondo passo: rispetta l’ordine delle operazioni. Prima le parentesi, poi da sinistra a destra."
    ),
    text(
      "Terzo passo: lavora solo sugli esponenti. Calcola il valore della potenza soltanto alla fine."
    ),
    formula(
      "4^{3} \\cdot 2^{-4} = (2^{2})^{3} \\cdot 2^{-4} = 2^{6} \\cdot 2^{-4} = 2^{2} = 4"
    ),
  ],
  needs: [
    PRODOTTO,
    QUOZIENTE,
    POTENZA_DI_POTENZA,
    STESSO_ESPONENTE,
    ESPONENTE_NEGATIVO,
    Z_SOMMA_ALGEBRICA,
  ],
  problems: ramp(mixedExpressions, (entry): Problem => {
    const valueSteps =
      entry.exponent < 0
        ? askFraction(powerOf(whole(entry.base), entry.exponent))
        : [ask("Valore della potenza", entry.base ** entry.exponent)];

    return {
      prompt: [
        text(
          `Scrivi come una sola potenza di ${entry.base}: trova n. Poi calcola il valore.`
        ),
        formula(`${entry.tex} = ${entry.base}^{n}`),
      ],
      steps: [ask("n =", entry.exponent), ...valueSteps],
    };
  }),
  title: "Espressioni con le proprietà delle potenze",
  unit: UNIT,
});

/** A number as `mantissa · 10^exponent`, not necessarily with the mantissa between 1 and 10. */
type Scaled = readonly [mantissa: number, exponent: number];

/** Moves the comma so that the mantissa lies between 1 and 10. */
const scientific = ([mantissa, exponent]: Scaled): Scaled => {
  const shift = Math.floor(Math.log10(mantissa));

  return [tidy(mantissa / 10 ** shift), exponent + shift];
};

const scaledTex = ([mantissa, exponent]: Scaled): string =>
  `${decimalTex(mantissa)} \\cdot 10^{${exponent}}`;

/**
 * The plain writing of a number given by its significant digits and by the
 * exponent of its scientific notation: `"45"` and 4 give 45 000.
 */
const plainTex = (digits: string, exponent: number): string => {
  if (exponent < 0) {
    return `0{,}${"0".repeat(-exponent - 1)}${digits}`;
  }

  const padded = digits.padEnd(exponent + 1, "0");

  const wholePart = padded
    .slice(0, exponent + 1)
    .replaceAll(/\B(?=(?:\d{3})+$)/gu, String.raw`\,`);

  const rest = padded.slice(exponent + 1);

  return rest === "" ? wholePart : `${wholePart}{,}${rest}`;
};

type Notation =
  | {
      readonly kind: "write";
      readonly digits: string;
      readonly exponent: number;
    }
  | { readonly kind: "read"; readonly number: Scaled }
  | { readonly kind: "adjust"; readonly number: Scaled }
  | {
      readonly kind: "operate";
      readonly first: Scaled;
      readonly second: Scaled;
      readonly divide?: true;
    };

const scientificSteps = ([mantissa, exponent]: Scaled, slip?: number) => [
  ask("Mantissa a =", mantissa),
  ask(
    "Esponente n =",
    exponent,
    slip === undefined
      ? {}
      : { trap: { misconceptionId: CONTA_ZERI, value: slip } }
  ),
];

const notationProblem = (entry: Notation): Problem => {
  if (entry.kind === "write") {
    const mantissa = Number(
      `${entry.digits.slice(0, 1)}.${entry.digits.slice(1)}0`
    );

    // Counting the zeros instead of the places the comma moves.
    const slip =
      entry.exponent < 0
        ? entry.exponent + 1
        : entry.exponent - (entry.digits.length - 1);

    return {
      prompt: [
        text("Scrivi il numero in notazione scientifica."),
        formula(`${plainTex(entry.digits, entry.exponent)} = a \\cdot 10^{n}`),
      ],
      steps: scientificSteps([mantissa, entry.exponent], slip),
    };
  }

  if (entry.kind === "read") {
    const [mantissa, exponent] = entry.number;

    return {
      prompt: [
        text("Scrivi il numero in forma normale, senza potenze di 10."),
        formula(scaledTex(entry.number)),
      ],
      steps: [ask("Numero", tidy(mantissa * 10 ** exponent))],
    };
  }

  if (entry.kind === "adjust") {
    return {
      prompt: [
        text(
          "La mantissa non è tra 1 e 10. Riscrivi il numero in notazione scientifica."
        ),
        formula(`${scaledTex(entry.number)} = a \\cdot 10^{n}`),
      ],
      steps: scientificSteps(scientific(entry.number)),
    };
  }

  const [firstMantissa, firstExponent] = entry.first;
  const [secondMantissa, secondExponent] = entry.second;

  const result: Scaled =
    entry.divide === true
      ? [firstMantissa / secondMantissa, firstExponent - secondExponent]
      : [firstMantissa * secondMantissa, firstExponent + secondExponent];

  const sign = entry.divide === true ? "\\div" : "\\cdot";

  return {
    prompt: [
      text("Calcola e scrivi il risultato in notazione scientifica."),
      formula(
        `(${scaledTex(entry.first)}) ${sign} (${scaledTex(entry.second)}) = a \\cdot 10^{n}`
      ),
    ],
    steps: scientificSteps(scientific(result)),
  };
};

const notations: readonly Notation[] = [
  { digits: "3", exponent: 3, kind: "write" },
  { digits: "7", exponent: 6, kind: "write" },
  { digits: "45", exponent: 4, kind: "write" },
  { kind: "read", number: [2.5, 3] },
  { digits: "2", exponent: -3, kind: "write" },
  { digits: "56", exponent: -4, kind: "write" },
  { kind: "read", number: [4, -2] },
  { digits: "123", exponent: 8, kind: "write" },
  { digits: "307", exponent: -5, kind: "write" },
  { kind: "adjust", number: [25, 3] },
  { kind: "adjust", number: [0.3, -2] },
  { first: [2, 3], kind: "operate", second: [4, 5] },
  { first: [5, 4], kind: "operate", second: [6, 3] },
  { divide: true, first: [1.2, 5], kind: "operate", second: [4, -2] },
];

const notazioneScientifica = skill({
  after: [MISTE],
  contains: [
    [D_POTENZE_DIECI, 0.5],
    [PRODOTTO, 0.3],
  ],
  example: {
    prompt: [
      text("Calcola e scrivi il risultato in notazione scientifica."),
      formula("(4 \\cdot 10^{-3}) \\cdot (7{,}5 \\cdot 10^{8})"),
    ],
    steps: [
      [text("Moltiplica le mantisse."), formula("4 \\cdot 7{,}5 = 30")],
      [
        text("Moltiplica le potenze di 10: somma gli esponenti."),
        formula("10^{-3} \\cdot 10^{8} = 10^{-3 + 8} = 10^{5}"),
      ],
      [
        text(
          "30 non è tra 1 e 10. Scrivi 30 come 3 · 10 e unisci le potenze di 10."
        ),
        formula(
          "30 \\cdot 10^{5} = 3 \\cdot 10 \\cdot 10^{5} = 3 \\cdot 10^{6}"
        ),
      ],
    ],
  },
  id: NOTAZIONE,
  lesson: [
    text(
      "I numeri molto grandi o molto piccoli si scrivono in modo compatto con le potenze di 10."
    ),
    text(
      "Notazione scientifica: un numero tra 1 e 10, con 10 escluso, moltiplicato per una potenza di 10. Il primo numero si chiama mantissa."
    ),
    formula("a \\cdot 10^{n} \\qquad 1 \\le a < 10"),
    text(
      "Numero grande: sposta la virgola a sinistra finché resta una sola cifra prima della virgola. L’esponente è il numero di posti."
    ),
    formula("45\\,000 = 4{,}5 \\cdot 10^{4}"),
    text(
      "Numero piccolo: sposta la virgola a destra fino a dopo la prima cifra diversa da 0. L’esponente è il numero di posti, con il segno meno. Conta i posti, non gli zeri."
    ),
    formula("0{,}0032 = 3{,}2 \\cdot 10^{-3}"),
    text(
      "Prodotto e quoziente: lavora sulle mantisse e sulle potenze di 10 separatamente. Se la mantissa esce dall’intervallo tra 1 e 10, sistemala."
    ),
    formula(
      "(5 \\cdot 10^{4}) \\cdot (6 \\cdot 10^{3}) = 30 \\cdot 10^{7} = 3 \\cdot 10^{8}"
    ),
  ],
  misconceptions: [
    {
      answer: 4,
      description:
        "Come esponente prendi il numero di zeri, invece dei posti di cui si sposta la virgola",
      id: CONTA_ZERI,
      note: "L’esponente conta di quanti posti si sposta la virgola. In 45 000 la virgola passa da dopo l’ultimo 0 a dopo il 4: sono 4 posti, anche se gli zeri sono 3.",
      question: "45 000 = 4,5 · 10 elevato a n. Quanto vale n?",
    },
  ],
  needs: [D_POTENZE_DIECI, ESPONENTE_NEGATIVO, PRODOTTO, QUOZIENTE],
  problems: ramp(notations, notationProblem),
  title: "Notazione scientifica",
  unit: UNIT,
});

/** A root whose result is chosen first: the radicand is computed from it. */
type SquareRoot =
  | { readonly kind: "root"; readonly root: number }
  | { readonly kind: "fraction"; readonly top: number; readonly bottom: number }
  | {
      readonly kind: "expression";
      readonly tex: string;
      readonly value: number;
      readonly slip?: number;
    };

const squareRootProblem = (entry: SquareRoot): Problem => {
  if (entry.kind === "root") {
    return {
      prompt: [
        text("Calcola la radice quadrata."),
        formula(`\\sqrt{${decimalTex(entry.root ** 2)}}`),
      ],
      steps: [
        ask("Risultato", entry.root, {
          trap: {
            misconceptionId: RADICE_META,
            value: tidy(entry.root ** 2 / 2),
          },
        }),
      ],
    };
  }

  if (entry.kind === "fraction") {
    return {
      prompt: [
        text("Calcola la radice quadrata della frazione."),
        formula(`\\sqrt{${fractionTex(entry.top ** 2, entry.bottom ** 2)}}`),
      ],
      steps: askFraction(fraction(entry.top, entry.bottom)),
    };
  }

  return {
    prompt: [text("Calcola."), formula(entry.tex)],
    steps: [
      ask(
        "Risultato",
        tidy(entry.value),
        entry.slip === undefined
          ? {}
          : { trap: { misconceptionId: RADICE_SOMMA, value: entry.slip } }
      ),
    ],
  };
};

const squareRoots: readonly SquareRoot[] = [
  { kind: "root", root: 5 },
  { kind: "root", root: 12 },
  { bottom: 3, kind: "fraction", top: 2 },
  { kind: "root", root: 20 },
  { kind: "root", root: 0.5 },
  {
    kind: "expression",
    tex: "\\sqrt{16} + \\sqrt{9}",
    value: Math.sqrt(16) + Math.sqrt(9),
  },
  {
    kind: "expression",
    slip: Math.sqrt(16) + Math.sqrt(9),
    tex: "\\sqrt{16 + 9}",
    value: Math.sqrt(16 + 9),
  },
  { bottom: 10, kind: "fraction", top: 7 },
  { kind: "root", root: 1.2 },
  { kind: "root", root: 15 },
  {
    kind: "expression",
    slip: Math.sqrt(100) - Math.sqrt(36),
    tex: "\\sqrt{100 - 36}",
    value: Math.sqrt(100 - 36),
  },
  {
    kind: "expression",
    tex: "3 \\cdot \\sqrt{49} - \\sqrt{81}",
    value: 3 * Math.sqrt(49) - Math.sqrt(81),
  },
  {
    kind: "expression",
    slip: 5 + 12,
    tex: "\\sqrt{5^{2} + 12^{2}}",
    value: Math.hypot(5, 12),
  },
  {
    kind: "expression",
    tex: "\\sqrt{\\sqrt{81}}",
    value: Math.sqrt(Math.sqrt(81)),
  },
];

const radiceQuadrata = skill({
  after: [Q_POTENZE, D_OPERAZIONI, MISTE],
  contains: [[N_POTENZE, 0.3]],
  example: {
    prompt: [formula("2 \\cdot \\sqrt{169 - 25} - \\sqrt{81}")],
    steps: [
      [
        text("Prima il conto sotto la radice, come dentro una parentesi."),
        formula("2 \\cdot \\sqrt{144} - \\sqrt{81}"),
      ],
      [text("Ora le radici: 12² = 144 e 9² = 81."), formula("2 \\cdot 12 - 9")],
      [text("Moltiplicazione, poi sottrazione."), formula("24 - 9 = 15")],
    ],
  },
  id: RADICE_QUADRATA,
  lesson: [
    text(
      "La radice quadrata è l’operazione inversa dell’elevare al quadrato. La radice quadrata di 25 è il numero non negativo che, al quadrato, dà 25. Il numero sotto il segno di radice si chiama radicando."
    ),
    formula("\\sqrt{25} = 5 \\quad \\text{perché} \\quad 5^{2} = 25"),
    text(
      "Anche (−5)² fa 25, ma il segno di radice indica solo il valore non negativo: √25 è 5, non −5. Un numero negativo non ha radice quadrata, perché nessun quadrato è negativo. Invece √0 = 0."
    ),
    text(
      "I quadrati perfetti sono i quadrati dei numeri interi. Conviene saperli a memoria fino a 15²."
    ),
    formula(
      "1,\\ 4,\\ 9,\\ 16,\\ 25,\\ 36,\\ 49,\\ 64,\\ 81,\\ 100,\\ 121,\\ 144,\\ 169,\\ 196,\\ 225"
    ),
    text(
      "Per una frazione fai la radice del numeratore e del denominatore. Per un decimale pensa alla frazione: 0,25 è 25 centesimi."
    ),
    formula(
      "\\sqrt{\\frac{4}{9}} = \\frac{2}{3} \\qquad \\sqrt{0{,}25} = \\sqrt{\\frac{25}{100}} = \\frac{5}{10} = 0{,}5"
    ),
    text(
      "In un’espressione il segno di radice vale come una parentesi: prima calcoli quello che sta sotto. Attenzione: la radice di una somma non è la somma delle radici."
    ),
    formula(
      "\\sqrt{9 + 16} = \\sqrt{25} = 5 \\qquad \\sqrt{9} + \\sqrt{16} = 3 + 4 = 7"
    ),
  ],
  misconceptions: [
    {
      answer: Math.sqrt(9 + 16),
      description:
        "Spezzi la radice di una somma o di una differenza nella somma o differenza delle radici",
      id: RADICE_SOMMA,
      note: "La radice non si distribuisce su somma e sottrazione. Prima calcoli il radicando: 9 + 16 = 25, poi √25 = 5. Invece √9 + √16 fa 7.",
      question: "Quanto fa √(9 + 16)?",
    },
    {
      answer: Math.sqrt(36),
      description:
        "Dividi il radicando per 2, invece di cercare il numero che al quadrato dà il radicando",
      id: RADICE_META,
      note: "La radice quadrata non è la metà. √36 è 6 perché 6 · 6 = 36; la metà di 36 è 18, e 18 · 18 non fa 36.",
      question: "Quanto fa √36?",
    },
  ],
  needs: [N_POTENZE, N_ORDINE_POTENZE],
  problems: ramp(squareRoots, squareRootProblem),
  title: "La radice quadrata e i quadrati perfetti",
  unit: UNIT,
});

type HigherRoot =
  | { readonly kind: "root"; readonly root: number; readonly index: number }
  | {
      readonly kind: "fraction";
      readonly top: number;
      readonly bottom: number;
      readonly index: number;
    }
  | {
      readonly kind: "expression";
      readonly tex: string;
      readonly value: number;
    };

const higherRootProblem = (entry: HigherRoot): Problem => {
  if (entry.kind === "root") {
    const radicand = tidy(entry.root ** entry.index);

    return {
      prompt: [
        text("Calcola la radice."),
        formula(`\\sqrt[${entry.index}]{${decimalTex(radicand)}}`),
      ],
      steps: [
        ask("Risultato", entry.root, {
          trap: {
            misconceptionId: RADICE_DIVISA,
            value:
              radicand % entry.index === 0
                ? radicand / entry.index
                : entry.root,
          },
        }),
      ],
    };
  }

  if (entry.kind === "fraction") {
    return {
      prompt: [
        text("Calcola la radice della frazione."),
        formula(
          `\\sqrt[${entry.index}]{${fractionTex(entry.top ** entry.index, entry.bottom ** entry.index)}}`
        ),
      ],
      steps: askFraction(fraction(entry.top, entry.bottom)),
    };
  }

  return {
    prompt: [text("Calcola."), formula(entry.tex)],
    steps: [ask("Risultato", tidy(entry.value))],
  };
};

const higherRoots: readonly HigherRoot[] = [
  { index: 3, kind: "root", root: 2 },
  { index: 3, kind: "root", root: 10 },
  { index: 4, kind: "root", root: 2 },
  { index: 3, kind: "root", root: -2 },
  { index: 3, kind: "root", root: 3 },
  { index: 4, kind: "root", root: 3 },
  { index: 5, kind: "root", root: 2 },
  { bottom: 2, index: 3, kind: "fraction", top: 1 },
  { index: 3, kind: "root", root: 0.1 },
  { index: 3, kind: "root", root: 6 },
  { index: 5, kind: "root", root: -1 },
  { bottom: 3, index: 3, kind: "fraction", top: 2 },
  {
    kind: "expression",
    tex: "\\sqrt[3]{-64} + \\sqrt{64}",
    value: Math.cbrt(-64) + Math.sqrt(64),
  },
  {
    kind: "expression",
    tex: "\\sqrt[4]{81} \\cdot \\sqrt[3]{-8}",
    value: Math.sqrt(Math.sqrt(81)) * Math.cbrt(-8),
  },
];

const radiceCubica = skill({
  after: [Q_POTENZE],
  contains: [[RADICE_QUADRATA, 0.3]],
  example: {
    prompt: [formula("\\sqrt[3]{-125} + \\sqrt[4]{16}")],
    steps: [
      [
        text("Indice 3, dispari: il radicando può essere negativo."),
        formula(
          "\\sqrt[3]{-125} = -5 \\quad \\text{perché} \\quad (-5)^{3} = -125"
        ),
      ],
      [
        text("Indice 4: cerca il numero positivo che alla quarta dà 16."),
        formula("\\sqrt[4]{16} = 2 \\quad \\text{perché} \\quad 2^{4} = 16"),
      ],
      [text("Somma i due risultati."), formula("-5 + 2 = -3")],
    ],
  },
  id: RADICE_CUBICA,
  lesson: [
    text(
      "La radice cubica è l’operazione inversa dell’elevare al cubo. La radice cubica di 8 è il numero che, al cubo, dà 8."
    ),
    formula("\\sqrt[3]{8} = 2 \\quad \\text{perché} \\quad 2^{3} = 8"),
    text(
      "Il numero piccolo scritto sul segno di radice si chiama indice. Nella radice quadrata l’indice è 2 e non si scrive."
    ),
    text(
      "Radice di indice n, con n intero e almeno 2: è il numero che, elevato a n, dà il radicando."
    ),
    formula(
      "\\sqrt[4]{81} = 3 \\quad \\text{perché} \\quad 3^{4} = 81 \\qquad \\sqrt[5]{32} = 2 \\quad \\text{perché} \\quad 2^{5} = 32"
    ),
    text(
      "Indice dispari: il radicando può essere negativo, e la radice ha lo stesso segno del radicando."
    ),
    formula("\\sqrt[3]{-8} = -2 \\quad \\text{perché} \\quad (-2)^{3} = -8"),
    text(
      "Indice pari: il radicando non può essere negativo, e la radice è il valore non negativo. È la stessa regola della radice quadrata."
    ),
    text(
      "L’errore tipico è dividere il radicando per l’indice. La radice cubica di 27 è 3, non 9."
    ),
  ],
  misconceptions: [
    {
      answer: Math.cbrt(27),
      description:
        "Dividi il radicando per l’indice, invece di cercare il numero che elevato all’indice dà il radicando",
      id: RADICE_DIVISA,
      note: "La radice cubica di 27 è il numero che al cubo dà 27: 3 · 3 · 3 = 27, quindi è 3. Dividere 27 per 3 non c’entra.",
      question: "Quanto fa la radice cubica di 27?",
    },
  ],
  needs: [RADICE_QUADRATA, Z_POTENZE],
  problems: ramp(higherRoots, higherRootProblem),
  title: "Radice cubica e radici di indice n",
  unit: UNIT,
});

/**
 * What is asked about a root that is not a whole number: the two whole
 * numbers around it, the nearest whole number, or its first decimal digit.
 */
type Estimate =
  | {
      readonly kind: "between";
      readonly radicand: number;
      readonly index: 2 | 3;
    }
  | { readonly kind: "nearest"; readonly radicand: number }
  | { readonly kind: "decimal"; readonly radicand: number };

const estimateProblem = (entry: Estimate): Problem => {
  if (entry.kind === "between") {
    const below = Math.floor(
      entry.index === 2 ? Math.sqrt(entry.radicand) : Math.cbrt(entry.radicand)
    );

    const sign = entry.index === 2 ? "\\sqrt" : "\\sqrt[3]";

    return {
      prompt: [
        text("Tra quali due numeri interi consecutivi sta la radice?"),
        formula(`a < ${sign}{${entry.radicand}} < b`),
      ],
      steps: [ask("a =", below), ask("b =", below + 1)],
    };
  }

  if (entry.kind === "nearest") {
    return {
      prompt: [
        text("Qual è il numero intero più vicino alla radice?"),
        formula(`\\sqrt{${entry.radicand}}`),
      ],
      steps: [ask("Intero più vicino", Math.round(Math.sqrt(entry.radicand)))],
    };
  }

  return {
    prompt: [
      text(
        "Trova il più grande numero con una sola cifra decimale il cui quadrato non supera il radicando."
      ),
      formula(`\\sqrt{${entry.radicand}}`),
    ],
    steps: [
      ask(
        "Radice con una cifra decimale",
        Math.floor(Math.sqrt(entry.radicand) * 10) / 10
      ),
    ],
  };
};

const estimates: readonly Estimate[] = [
  { index: 2, kind: "between", radicand: 5 },
  { index: 2, kind: "between", radicand: 20 },
  { index: 2, kind: "between", radicand: 40 },
  { index: 2, kind: "between", radicand: 75 },
  { index: 2, kind: "between", radicand: 110 },
  { index: 3, kind: "between", radicand: 20 },
  { kind: "nearest", radicand: 30 },
  { index: 2, kind: "between", radicand: 200 },
  { kind: "nearest", radicand: 60 },
  { index: 3, kind: "between", radicand: 100 },
  { kind: "decimal", radicand: 2 },
  { kind: "nearest", radicand: 140 },
  { kind: "decimal", radicand: 10 },
  { kind: "decimal", radicand: 7 },
];

const radiceStima = skill({
  after: [D_PERIODICI],
  contains: [[RADICE_QUADRATA, 0.5]],
  example: {
    prompt: [
      text(
        "Tra quali interi sta √55? A quale è più vicina? Qual è la sua prima cifra decimale?"
      ),
    ],
    steps: [
      [
        text("Cerca i due quadrati perfetti attorno a 55."),
        formula("49 < 55 < 64 \\quad \\text{quindi} \\quad 7 < \\sqrt{55} < 8"),
      ],
      [
        text("Confronta con il numero a metà, 7,5."),
        formula("7{,}5^{2} = 56{,}25 > 55"),
      ],
      [
        text("√55 è sotto 7,5: è più vicina a 7. Ora prova 7,4."),
        formula("7{,}4^{2} = 54{,}76 < 55"),
      ],
      [
        text("√55 sta tra 7,4 e 7,5: la prima cifra decimale è 4."),
        formula("\\sqrt{55} = 7{,}4\\ldots"),
      ],
    ],
  },
  id: RADICE_STIMA,
  lesson: [
    text(
      "Quasi tutti i numeri interi non sono quadrati perfetti. Che numero è allora √20?"
    ),
    text(
      "Cercalo tra due quadrati perfetti vicini. 20 sta tra 16 e 25, quindi √20 sta tra 4 e 5."
    ),
    formula("16 < 20 < 25 \\quad \\text{quindi} \\quad 4 < \\sqrt{20} < 5"),
    text(
      "Per sapere a quale intero è più vicina, prova il numero a metà: 4,5² = 20,25 supera 20. Quindi √20 è sotto 4,5, più vicina a 4."
    ),
    text("Per la prima cifra decimale prova i decimali tra 4 e 4,5."),
    formula(
      "4{,}4^{2} = 19{,}36 \\qquad 4{,}5^{2} = 20{,}25 \\quad \\text{quindi} \\quad 4{,}4 < \\sqrt{20} < 4{,}5"
    ),
    text(
      "Puoi continuare così quanto vuoi, ma il conto non finisce mai: √20 ha infinite cifre decimali, senza un periodo."
    ),
    text(
      "Un numero così non si può scrivere come frazione e si chiama numero irrazionale. La radice quadrata di un intero che non è un quadrato perfetto è sempre irrazionale."
    ),
    text(
      "Lo stesso metodo vale per le radici cubiche, con i cubi perfetti: 1, 8, 27, 64, 125."
    ),
  ],
  needs: [RADICE_QUADRATA, RADICE_CUBICA, D_OPERAZIONI],
  problems: ramp(estimates, estimateProblem),
  title: "Stimare una radice: i numeri irrazionali",
  unit: UNIT,
});

/** The largest whole number whose square divides the radicand. */
const outsideOf = (radicand: number): number =>
  Array.from(
    { length: Math.floor(Math.sqrt(radicand)) },
    (_unused, index) => index + 1
  ).findLast((candidate) => radicand % candidate ** 2 === 0) ?? 1;

/** A square root as it is printed and the whole number under the single root it equals. */
interface RootProduct {
  readonly tex: string;
  readonly radicand: number;
}

const rootProducts: readonly RootProduct[] = [
  { radicand: 4 * 9, tex: "\\sqrt{4 \\cdot 9}" },
  { radicand: 25 * 4, tex: "\\sqrt{25 \\cdot 4}" },
  { radicand: 12, tex: "\\sqrt{12}" },
  { radicand: 18, tex: "\\sqrt{18}" },
  { radicand: 2 * 8, tex: "\\sqrt{2} \\cdot \\sqrt{8}" },
  { radicand: 50, tex: "\\sqrt{50}" },
  { radicand: 45, tex: "\\sqrt{45}" },
  { radicand: 75 / 3, tex: "\\frac{\\sqrt{75}}{\\sqrt{3}}" },
  { radicand: 72, tex: "\\sqrt{72}" },
  { radicand: 3 * 6, tex: "\\sqrt{3} \\cdot \\sqrt{6}" },
  { radicand: 200, tex: "\\sqrt{200}" },
  { radicand: 180, tex: "\\sqrt{180}" },
  { radicand: 5 * 15, tex: "\\sqrt{5} \\cdot \\sqrt{15}" },
  { radicand: 6 * 10, tex: "\\sqrt{6} \\cdot \\sqrt{10}" },
];

const radiceProdotto = skill({
  after: [RADICE_STIMA],
  contains: [
    [RADICE_QUADRATA, 0.5],
    [N_FATTORI, 0.3],
  ],
  example: {
    prompt: [
      text(
        "Scrivi il prodotto nella forma a√b, con b il più piccolo possibile."
      ),
      formula("\\sqrt{6} \\cdot \\sqrt{15}"),
    ],
    steps: [
      [
        text("Unisci le due radici in una sola."),
        formula(
          "\\sqrt{6} \\cdot \\sqrt{15} = \\sqrt{6 \\cdot 15} = \\sqrt{90}"
        ),
      ],
      [
        text("Cerca il quadrato perfetto più grande che divide 90: è 9."),
        formula("\\sqrt{90} = \\sqrt{9 \\cdot 10}"),
      ],
      [
        text("Spezza la radice. Da 9 esce 3."),
        formula("\\sqrt{9} \\cdot \\sqrt{10} = 3\\sqrt{10}"),
      ],
    ],
  },
  id: RADICE_PRODOTTO,
  lesson: [
    text(
      "La radice va d’accordo con moltiplicazione e divisione. La radice di un prodotto è il prodotto delle radici. La radice di un quoziente è il quoziente delle radici."
    ),
    formula(
      "\\sqrt{4 \\cdot 9} = \\sqrt{4} \\cdot \\sqrt{9} = 2 \\cdot 3 = 6 \\qquad \\sqrt{\\frac{9}{16}} = \\frac{\\sqrt{9}}{\\sqrt{16}} = \\frac{3}{4}"
    ),
    text(
      "In breve, con le lettere: a e b non sono negativi, e nel quoziente b è diverso da 0."
    ),
    formula(
      "\\sqrt{a \\cdot b} = \\sqrt{a} \\cdot \\sqrt{b} \\qquad \\sqrt{\\frac{a}{b}} = \\frac{\\sqrt{a}}{\\sqrt{b}}"
    ),
    text(
      "Uso principale: portare fuori un fattore. Scrivi il radicando come quadrato perfetto per un altro numero, poi fai la radice del quadrato."
    ),
    formula(
      "\\sqrt{12} = \\sqrt{4 \\cdot 3} = \\sqrt{4} \\cdot \\sqrt{3} = 2\\sqrt{3}"
    ),
    text(
      "2√3 vuol dire 2 · √3. Scegli il quadrato perfetto più grande possibile: sotto radice non deve restare nessun fattore quadrato. Il fattore esce come radice: da 4 esce 2, non 4."
    ),
    text(
      "Letta al contrario, la regola unisce due radici: √2 · √8 = √16 = 4. Con somma e sottrazione la regola non vale."
    ),
  ],
  misconceptions: [
    {
      answer: outsideOf(20),
      description:
        "Porti fuori dalla radice il quadrato perfetto intero, senza farne la radice",
      id: FUORI_INTERO,
      note: "Il fattore che esce passa dalla radice: √20 = √4 · √5, e √4 fa 2. Quindi √20 = 2√5, non 4√5.",
      question: "√20 = a · √5. Quanto vale a?",
    },
  ],
  needs: [RADICE_QUADRATA, N_FATTORI],
  problems: ramp(rootProducts, (entry): Problem => {
    const outside = outsideOf(entry.radicand);
    const inside = entry.radicand / outside ** 2;

    if (inside === 1) {
      return {
        prompt: [
          text("Calcola con le proprietà delle radici."),
          formula(entry.tex),
        ],
        steps: [ask("Risultato", outside)],
      };
    }

    return {
      prompt: [
        text(
          "Scrivi nella forma a√b, con b il più piccolo possibile: trova a e b."
        ),
        formula(`${entry.tex} = a\\sqrt{b}`),
      ],
      steps: [
        ask("a =", outside, {
          trap: { misconceptionId: FUORI_INTERO, value: outside ** 2 },
        }),
        ask("b =", inside),
      ],
    };
  }),
  title: "Radice di un prodotto e di un quoziente",
  unit: UNIT,
});

const numeriReali = theory({
  after: [RADICE_STIMA, D_PERIODICI, Z_RETTA, Q_CONCETTO],
  id: NUMERI_REALI,
  items: [
    recall(
      `${NUMERI_REALI}.lettera-razionali`,
      "Con quale lettera si indica l’insieme dei numeri razionali?",
      "Q",
      ["la Q", "lettera Q", "la lettera Q"]
    ),
    recall(
      `${NUMERI_REALI}.nome-irrazionale`,
      "Come si chiama un numero reale che non si può scrivere come frazione di due interi?",
      "irrazionale",
      [
        "numero irrazionale",
        "un numero irrazionale",
        "irrazionali",
        "numeri irrazionali",
      ]
    ),
    recall(
      `${NUMERI_REALI}.insieme-meno-cinque`,
      "Qual è il più piccolo tra gli insiemi N, Z, Q, R che contiene −5? Scrivi la lettera.",
      "Z",
      ["la Z", "insieme Z", "interi", "numeri interi", "gli interi"]
    ),
    recall(
      `${NUMERI_REALI}.insieme-radice-due`,
      "Qual è il più piccolo tra gli insiemi N, Z, Q, R che contiene √2? Scrivi la lettera.",
      "R",
      ["la R", "insieme R", "reali", "numeri reali", "i reali"]
    ),
    recall(
      `${NUMERI_REALI}.forma-decimale`,
      "La forma decimale di un numero razionale è finita oppure…?",
      "periodica",
      ["periodico", "infinita periodica", "illimitata periodica", "è periodica"]
    ),
    explain(
      `${NUMERI_REALI}.razionale`,
      "Che cos’è un numero razionale? Come si riconosce dalla forma decimale?",
      "Un numero razionale è un numero che si può scrivere come frazione di due numeri interi, con il denominatore diverso da 0. L’insieme dei razionali si indica con Q. In forma decimale un razionale è un decimale finito oppure periodico. Per esempio tre quarti è 0,75 e un terzo è 0,333… con periodo 3. Anche gli interi sono razionali: −5 è −5 fratto 1.",
      [
        ["frazione", "Si può scrivere come frazione di due numeri interi"],
        ["denominatore", "Il denominatore è diverso da 0"],
        ["decimale", "La forma decimale è finita oppure periodica"],
      ],
      [
        ["esempio", "Dà almeno un esempio corretto"],
        ["interi", "Dice che anche gli interi sono razionali"],
      ]
    ),
    explain(
      `${NUMERI_REALI}.irrazionale`,
      "Che cos’è un numero irrazionale? Fai un esempio.",
      "Un numero irrazionale è un numero reale che non si può scrivere come frazione di due interi. La sua forma decimale ha infinite cifre e non è periodica. Un esempio è √2, che vale 1,414… e non finisce mai. Altri esempi sono π e la radice quadrata di ogni intero che non è un quadrato perfetto.",
      [
        ["non-frazione", "Non si può scrivere come frazione di due interi"],
        ["decimale", "La forma decimale è infinita e non periodica"],
        ["esempio", "Dà un esempio corretto, come √2 oppure π"],
      ],
      [
        [
          "radici",
          "Dice che la radice di un intero non quadrato perfetto è irrazionale",
        ],
      ]
    ),
    explain(
      `${NUMERI_REALI}.insiemi`,
      "Descrivi gli insiemi numerici N, Z, Q, R e di’ come sono contenuti l’uno nell’altro.",
      "N è l’insieme dei numeri naturali: 0, 1, 2, 3 e così via. Z è l’insieme dei numeri interi: i naturali e i loro opposti. Q è l’insieme dei numeri razionali, cioè le frazioni di interi con denominatore diverso da 0. R è l’insieme dei numeri reali: i razionali e gli irrazionali insieme, e corrisponde a tutti i punti della retta. Ogni insieme è contenuto nel successivo: N in Z, Z in Q, Q in R.",
      [
        ["naturali", "N: i numeri naturali 0, 1, 2, 3…"],
        ["interi", "Z: i naturali e i loro opposti"],
        ["razionali", "Q: le frazioni di interi con denominatore diverso da 0"],
        [
          "reali",
          "R: razionali e irrazionali insieme, con N in Z, Z in Q, Q in R",
        ],
      ],
      [
        ["retta", "I numeri reali corrispondono ai punti della retta"],
        [
          "esempi",
          "Dà un esempio di numero che sta in un insieme ma non nel precedente",
        ],
      ]
    ),
  ],
  lesson: [
    text(
      "I numeri che hai incontrato finora formano quattro insiemi, uno dentro l’altro. Un insieme è una raccolta di oggetti, qui di numeri."
    ),
    text(
      "N è l’insieme dei numeri naturali: 0, 1, 2, 3… In N puoi sempre sommare e moltiplicare, ma non sempre sottrarre: 3 − 5 non è un naturale."
    ),
    text(
      "Z è l’insieme dei numeri interi: i naturali e i loro opposti, cioè … −2, −1, 0, 1, 2 … In Z puoi sempre sottrarre, ma non sempre dividere: 3 ÷ 4 non è un intero."
    ),
    text(
      "Q è l’insieme dei numeri razionali: i numeri che si possono scrivere come frazione di due interi, con denominatore diverso da 0. In forma decimale un razionale è finito oppure periodico."
    ),
    formula(
      "\\frac{3}{4} = 0{,}75 \\qquad \\frac{1}{3} = 0{,}\\overline{3} \\qquad -5 = \\frac{-5}{1}"
    ),
    text(
      "Un numero irrazionale non si può scrivere come frazione di due interi. La sua forma decimale è infinita e non periodica. Esempi: √2, √3, π."
    ),
    text(
      "R è l’insieme dei numeri reali: i razionali e gli irrazionali insieme. A ogni punto della retta corrisponde un numero reale, e a ogni numero reale un punto."
    ),
    text(
      "Ogni insieme contiene i precedenti: ogni naturale è un intero, ogni intero è un razionale, ogni razionale è un reale. Il simbolo nella formula si legge «è contenuto in»."
    ),
    formula(
      "\\mathbb{N} \\subset \\mathbb{Z} \\subset \\mathbb{Q} \\subset \\mathbb{R}"
    ),
    text(
      "Esempi. −5 è intero, razionale e reale, ma non naturale. 0,75 è razionale e reale, ma non intero. √2 è reale, ma non razionale."
    ),
  ],
  title: "Gli insiemi numerici: N, Z, Q, R",
  unit: UNIT,
});

export const potenzeRadici = [
  prodotto,
  quoziente,
  potenzaDiPotenza,
  stessoEsponente,
  esponenteZero,
  esponenteNegativo,
  negativoFrazioni,
  proprietaMiste,
  notazioneScientifica,
  radiceQuadrata,
  radiceCubica,
  radiceStima,
  radiceProdotto,
  numeriReali,
];
