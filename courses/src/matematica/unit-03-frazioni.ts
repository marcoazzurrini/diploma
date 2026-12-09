import {
  add,
  ask,
  askFraction,
  divide,
  formula,
  fraction,
  fractionTex,
  gcd,
  lcmOf,
  multiply,
  ramp,
  skill,
  subtract,
  text,
} from "./build.ts";
import type { Fraction, ProblemSpec, StepSpec } from "./build.ts";

/**
 * Unit 3: fractions. It starts from "a part of a whole" and ends with
 * expressions and word problems. Fractions stay positive until the topic on
 * negative fractions.
 */

const UNIT = "Frazioni";

const CONCETTO = "mat.q.concetto";
const EQUIVALENTI = "mat.q.equivalenti";
const SEMPLIFICARE = "mat.q.semplificare";
const CONFRONTO_SEMPLICE = "mat.q.confronto-semplice";
const DENOMINATORE_COMUNE = "mat.q.denominatore-comune";
const CONFRONTO = "mat.q.confronto";
const SOMMA_STESSO = "mat.q.somma-stesso";
const SOMMA = "mat.q.somma";
const INTERI = "mat.q.interi";
const PRODOTTO = "mat.q.prodotto";
const SEMPLIFICAZIONE_INCROCIATA = "mat.q.semplificazione-incrociata";
const RECIPROCO = "mat.q.reciproco";
const DIVISIONE = "mat.q.divisione";
const NEGATIVE = "mat.q.negative";
const POTENZE = "mat.q.potenze";
const ESPRESSIONI = "mat.q.espressioni";
const FRAZIONE_DI = "mat.q.frazione-di";
const PROBLEMI = "mat.q.problemi";

const PARTI_RIMASTE = "mat.q.concetto.parti-rimaste";
const AGGIUNGERE = "mat.q.equivalenti.aggiungere";
const FERMARSI_PRESTO = "mat.q.semplificare.presto";
const DENOMINATORE_GRANDE = "mat.q.confronto-semplice.denominatore";
const NUMERATORE_FERMO = "mat.q.denominatore-comune.numeratore";
const SOMMA_DENOMINATORI = "mat.q.somma-stesso.denominatori";
const SOPRA_E_SOTTO = "mat.q.somma.sopra-sotto";
const INTERO_AL_NUMERATORE = "mat.q.interi.numeratore";
const IN_CROCE = "mat.q.prodotto.croce";
const INTERO_SOTTO = "mat.q.prodotto.intero-sotto";
const RECIPROCO_DEI_TERMINI = "mat.q.reciproco.somma";
const SENZA_CAPOVOLGERE = "mat.q.divisione.senza-capovolgere";
const MENO_SU_TUTTO = "mat.q.negative.meno-su-tutto";
const SOLO_NUMERATORE = "mat.q.potenze.solo-numeratore";
const SOLO_DIVISIONE = "mat.q.frazione-di.solo-divisione";
const SUL_TOTALE = "mat.q.problemi.sul-totale";

/** A fraction as it is printed in a table: numerator, then denominator. */
type Pair = readonly [top: number, bottom: number];

type Task = Omit<ProblemSpec, "difficulty">;

/** Problems already built one by one, listed from easy to hard. */
const listed = (tasks: readonly Task[]) => ramp(tasks, (task) => task);

const trapOf = (value: number | undefined, misconceptionId: string) =>
  value === undefined ? {} : { trap: { misconceptionId, value } };

/** A known mistake: the wrong fraction it gives and the misconception behind it. */
interface Slip {
  readonly wrong: Fraction;
  readonly misconceptionId: string;
}

/** The two steps that ask for a reduced fraction, with a trap on each term. */
const askReduced = (result: Fraction, slip?: Slip): readonly StepSpec[] =>
  slip === undefined
    ? askFraction(result)
    : [
        ask(
          "Numeratore del risultato ridotto",
          result.top,
          trapOf(slip.wrong.top, slip.misconceptionId)
        ),
        ask(
          "Denominatore del risultato ridotto",
          result.bottom,
          trapOf(slip.wrong.bottom, slip.misconceptionId)
        ),
      ];

/** An expression with fractions: how it is printed and what it is worth. */
interface Term {
  readonly tex: string;
  readonly value: Fraction;
}

const frac = (top: number, bottom: number): Term => ({
  tex: fractionTex(top, bottom),
  value: fraction(top, bottom),
});

const whole = (value: number): Term => ({
  tex: String(value),
  value: fraction(value, 1),
});

/** A table entry as a term: denominator 1 is printed as a whole number. */
const termOf = ([top, bottom]: Pair): Term =>
  bottom === 1 ? whole(top) : frac(top, bottom);

/** A mixed number such as 2 and 1/3. */
const mixed = (units: number, top: number, bottom: number): Term => ({
  tex: `${units}\\,\\frac{${top}}{${bottom}}`,
  value: fraction(units * bottom + top, bottom),
});

const round = (term: Term): Term => ({
  tex: `\\left(${term.tex}\\right)`,
  value: term.value,
});

const square = (term: Term): Term => ({
  tex: `\\left[${term.tex}\\right]`,
  value: term.value,
});

const curly = (term: Term): Term => ({
  tex: `\\left\\{${term.tex}\\right\\}`,
  value: term.value,
});

/*
 * The joins below print no brackets. So a sum or a difference must be
 * wrapped before it enters a product, a quotient or the right of a minus.
 */

const plus = (first: Term, second: Term): Term => ({
  tex: `${first.tex} + ${second.tex}`,
  value: add(first.value, second.value),
});

const minus = (first: Term, second: Term): Term => ({
  tex: `${first.tex} - ${second.tex}`,
  value: subtract(first.value, second.value),
});

const times = (first: Term, second: Term): Term => ({
  tex: `${first.tex} \\cdot ${second.tex}`,
  value: multiply(first.value, second.value),
});

const over = (first: Term, second: Term): Term => ({
  tex: `${first.tex} \\div ${second.tex}`,
  value: divide(first.value, second.value),
});

/** A division written as one tall fraction. */
const stacked = (first: Term, second: Term): Term => ({
  tex: `\\dfrac{\\;${first.tex}\\;}{\\;${second.tex}\\;}`,
  value: divide(first.value, second.value),
});

const raised = (base: Term, exponent: number): Term => ({
  tex: `${base.tex}^{${exponent}}`,
  value: fraction(base.value.top ** exponent, base.value.bottom ** exponent),
});

const opposite = (term: Term): Term => ({
  tex: `-${term.tex}`,
  value: fraction(-term.value.top, term.value.bottom),
});

const REDUCE = "Calcola e riduci ai minimi termini.";
const SIGNED = "Calcola e riduci. Scrivi il segno sul numeratore.";

const WHOLE_RESULT =
  "Se il risultato è un numero intero, scrivi 1 come denominatore.";

/** A problem that shows one formula and asks for a reduced fraction. */
const fractionTask = (
  instruction: string,
  tex: string,
  result: Fraction,
  slip?: Slip
): Task => ({
  prompt: [
    text(result.bottom === 1 ? `${instruction} ${WHOLE_RESULT}` : instruction),
    formula(tex),
  ],
  steps: askReduced(result, slip),
});

const compute = (term: Term, instruction = REDUCE, slip?: Slip): Task =>
  fractionTask(instruction, term.tex, term.value, slip);

const partSteps = (
  top: number,
  bottom: number,
  bottomTrap?: number
): readonly StepSpec[] => [
  ask("Numeratore", top),
  ask("Denominatore", bottom, trapOf(bottomTrap, PARTI_RIMASTE)),
];

const coloured = (parts: number, taken: number): Task => ({
  prompt: [
    text(
      `Una barra è divisa in ${parts} parti uguali. Ne colori ${taken}. Che frazione della barra è colorata?`
    ),
  ],
  steps: partSteps(taken, parts),
});

const twoColours = (taken: number, rest: number): Task => ({
  prompt: [
    text(
      `Una barra ha ${taken} parti colorate e ${rest} parti bianche, tutte uguali. Che frazione della barra è colorata?`
    ),
  ],
  steps: partSteps(taken, taken + rest, rest),
});

const leftOver = (parts: number, taken: number): Task => ({
  prompt: [
    text(
      `Una pizza è tagliata in ${parts} fette uguali. Ne mangi ${taken}. Che frazione della pizza resta?`
    ),
  ],
  steps: partSteps(parts - taken, parts),
});

const exactValue = (top: number, bottom: number): Task => ({
  prompt: [
    text("Quanto vale questa frazione? Fai la divisione."),
    formula(fractionTex(top, bottom)),
  ],
  steps: [ask("Valore", top / bottom)],
});

const shared = (
  things: number,
  people: number,
  tell: (things: number, people: number) => string
): Task => ({
  prompt: [text(tell(things, people))],
  steps: partSteps(things, people),
});

const pieces = (name: string, bottom: number, bars: number): Task => ({
  prompt: [
    text(`Quanti ${name} servono per fare ${bars} barre intere?`),
    formula(`\\frac{?}{${bottom}} = ${bars}`),
  ],
  steps: [ask("Numero di parti", bottom * bars)],
});

const threeColours = (red: number, green: number, white: number): Task => ({
  prompt: [
    text(
      `Una barra ha ${red} parti rosse, ${green} verdi e ${white} bianche, tutte uguali. Che frazione della barra non è bianca?`
    ),
  ],
  steps: partSteps(red + green, red + green + white, white),
});

const concetto = skill({
  after: ["mat.n.divisione-resto"],
  example: {
    prompt: [
      text(
        "Una torta è tagliata in 8 fette uguali. Dopo la festa ne restano 3. Che frazione della torta è stata mangiata?"
      ),
    ],
    steps: [
      [text("Conta le fette mangiate."), formula("8 - 3 = 5")],
      [
        text(
          "Il denominatore è il numero di tutte le fette: 8. Il numeratore è il numero di fette mangiate: 5."
        ),
      ],
      [text("La frazione mangiata è cinque ottavi."), formula("\\frac{5}{8}")],
    ],
  },
  id: CONCETTO,
  lesson: [
    text(
      "Prendi una barra di cioccolato e tagliala in 4 parti uguali. Ne mangi 3. Hai mangiato «tre quarti» della barra."
    ),
    formula("\\frac{3}{4}"),
    text(
      "Questa scrittura è una frazione. Il numero sotto la linea è il denominatore: dice in quante parti uguali è diviso l’intero. Il numero sopra è il numeratore: dice quante parti prendi."
    ),
    text(
      "Il denominatore dà il nome alle parti: mezzi, terzi, quarti, quinti, sesti… Su una riga sola la frazione si scrive 3/4."
    ),
    text(
      "L’errore tipico: il denominatore conta tutte le parti, non solo quelle che restano. Con 3 parti colorate e 5 bianche le parti sono 8."
    ),
    text(
      "Una frazione è anche una divisione: la linea significa «diviso». Tre pizze divise tra 4 persone: ognuno riceve 3/4 di pizza."
    ),
    formula(
      "\\frac{3}{4} = 3 \\div 4 \\qquad \\frac{12}{4} = 12 \\div 4 = 3 \\qquad \\frac{4}{4} = 1"
    ),
    text(
      "Numeratore più piccolo del denominatore: la frazione vale meno di 1 e si dice propria. Numeratore più grande: vale più di 1 e si dice impropria. 5/4 è una barra intera più un quarto."
    ),
    text(
      "Il denominatore non può mai essere 0, perché non si può dividere per 0."
    ),
  ],
  misconceptions: [
    {
      answer: 3 + 5,
      description:
        "Come denominatore prendi le parti che restano, non tutte le parti",
      id: PARTI_RIMASTE,
      note: "Il denominatore conta tutte le parti uguali dell’intero. 3 colorate e 5 bianche fanno 8 parti: la frazione colorata è 3/8, non 3/5.",
      question:
        "Una barra ha 3 parti colorate e 5 bianche, tutte uguali. La frazione colorata ha numeratore 3. Qual è il denominatore?",
    },
  ],
  problems: listed([
    coloured(4, 3),
    coloured(7, 2),
    exactValue(8, 2),
    leftOver(6, 1),
    twoColours(3, 5),
    exactValue(20, 5),
    shared(
      3,
      4,
      (things, people) =>
        `${things} pizze uguali sono divise in parti uguali tra ${people} persone. Che frazione di pizza riceve ogni persona?`
    ),
    leftOver(12, 5),
    twoColours(5, 4),
    pieces("quarti", 4, 3),
    shared(
      5,
      8,
      (things, people) =>
        `Versi ${things} litri di succo in ${people} bicchieri, tutti riempiti allo stesso modo. Che frazione di litro c’è in ogni bicchiere?`
    ),
    exactValue(91, 7),
    pieces("sesti", 6, 4),
    threeColours(2, 3, 6),
  ]),
  title: "La frazione come parte e come divisione",
  unit: UNIT,
});

/**
 * A fraction in lowest terms, the two factors that give the fraction shown
 * on the left and the one on the right, and which term of the right one is
 * hidden.
 */
type Missing = readonly [
  top: number,
  bottom: number,
  from: number,
  to: number,
  hidden: "top" | "bottom",
];

const equivalenti = skill({
  example: {
    prompt: [
      text("Trova il numero mancante."),
      formula("\\frac{3}{5} = \\frac{?}{40}"),
    ],
    steps: [
      [
        text("Guarda i denominatori: per quanto è stato moltiplicato 5?"),
        formula("40 \\div 5 = 8"),
      ],
      [
        text("Moltiplica anche il numeratore per 8."),
        formula("3 \\cdot 8 = 24"),
      ],
      [
        text("Il numero mancante è 24."),
        formula("\\frac{3}{5} = \\frac{24}{40}"),
      ],
    ],
  },
  id: EQUIVALENTI,
  lesson: [
    text(
      "Taglia una pizza in 2 parti e prendine 1: hai 1/2. Taglia la stessa pizza in 4 parti e prendine 2: hai 2/4. La quantità è la stessa."
    ),
    formula("\\frac{1}{2} = \\frac{2}{4} = \\frac{3}{6}"),
    text("Due frazioni che valgono la stessa quantità si dicono equivalenti."),
    text(
      "Regola. Se moltiplichi numeratore e denominatore per lo stesso numero, diverso da 0, ottieni una frazione equivalente."
    ),
    formula("\\frac{2}{3} = \\frac{2 \\cdot 4}{3 \\cdot 4} = \\frac{8}{12}"),
    text(
      "Vale anche con la divisione: dividi sopra e sotto per lo stesso numero."
    ),
    formula("\\frac{10}{15} = \\frac{10 \\div 5}{15 \\div 5} = \\frac{2}{3}"),
    text(
      "Attenzione: funziona solo con moltiplicazione e divisione. Se aggiungi lo stesso numero sopra e sotto, la frazione cambia. 1/2 non è uguale a 2/3."
    ),
    text(
      "Per trovare un numero mancante, guarda per quanto è stato moltiplicato o diviso il termine che conosci. Fai lo stesso con l’altro."
    ),
  ],
  misconceptions: [
    {
      answer: 1 * 3,
      description:
        "Aggiungi lo stesso numero a numeratore e denominatore, invece di moltiplicare",
      id: AGGIUNGERE,
      note: "Una frazione resta equivalente solo se moltiplichi o dividi sopra e sotto per lo stesso numero. Da 2 a 6 si moltiplica per 3, quindi 1 · 3 = 3.",
      question:
        "Completa: 1/2 = ?/6. Che numero va al posto del punto di domanda?",
    },
  ],
  needs: [CONCETTO],
  problems: ramp(
    [
      [1, 2, 1, 2, "top"],
      [1, 3, 1, 3, "top"],
      [2, 5, 1, 2, "bottom"],
      [3, 4, 1, 5, "top"],
      [2, 3, 4, 1, "top"],
      [5, 6, 1, 4, "bottom"],
      [3, 7, 5, 1, "bottom"],
      [4, 9, 1, 7, "top"],
      [7, 8, 1, 9, "bottom"],
      [2, 3, 2, 3, "top"],
      [3, 4, 3, 5, "bottom"],
      [5, 6, 4, 6, "top"],
      [7, 12, 3, 5, "bottom"],
    ] as const satisfies readonly Missing[],
    ([top, bottom, from, to, hidden]) => {
      const left = fractionTex(top * from, bottom * from);
      const grows = to > from;

      const right =
        hidden === "top"
          ? `\\frac{?}{${bottom * to}}`
          : `\\frac{${top * to}}{?}`;

      const value = hidden === "top" ? top * to : bottom * to;

      // Adding the difference of the known terms instead of scaling.
      const added =
        hidden === "top"
          ? top * from + (bottom * to - bottom * from)
          : bottom * from + (top * to - top * from);

      return {
        prompt: [
          text(
            "Trova il numero mancante: le due frazioni devono essere equivalenti."
          ),
          formula(`${left} = ${right}`),
        ],
        steps: [
          ask(
            "Numero mancante",
            value,
            trapOf(grows ? added : undefined, AGGIUNGERE)
          ),
        ],
      };
    }
  ),
  title: "Frazioni equivalenti",
  unit: UNIT,
});

/** The smallest number above 1 that divides both values, or 1 if none does. */
const smallestCommonDivisor = (first: number, second: number): number => {
  const common = gcd(first, second);

  for (let candidate = 2; candidate <= common; candidate += 1) {
    if (common % candidate === 0) {
      return candidate;
    }
  }

  return 1;
};

const semplificare = skill({
  contains: [
    [EQUIVALENTI, 0.5],
    ["mat.n.mcd", 0.5],
  ],
  example: {
    prompt: [text("Riduci ai minimi termini."), formula("\\frac{84}{126}")],
    steps: [
      [
        text("Tutti e due sono pari: dividi per 2."),
        formula("\\frac{84}{126} = \\frac{42}{63}"),
      ],
      [
        text("42 e 63 si dividono per 3."),
        formula("\\frac{42}{63} = \\frac{14}{21}"),
      ],
      [
        text("14 e 21 si dividono per 7."),
        formula("\\frac{14}{21} = \\frac{2}{3}"),
      ],
      [
        text(
          "2 e 3 non hanno divisori comuni: la frazione è ridotta. In un colpo solo: MCD(84, 126) = 42."
        ),
      ],
    ],
  },
  id: SEMPLIFICARE,
  lesson: [
    text(
      "Ridurre, o semplificare, una frazione vuol dire dividere numeratore e denominatore per un loro divisore comune. Ottieni una frazione equivalente con numeri più piccoli."
    ),
    formula("\\frac{12}{18} = \\frac{6}{9} = \\frac{2}{3}"),
    text(
      "Una frazione è ridotta ai minimi termini quando numeratore e denominatore non hanno più divisori comuni, a parte 1. Cioè quando sono primi tra loro."
    ),
    text("Via veloce: dividi subito tutti e due per il loro MCD."),
    formula(
      "\\text{MCD}(12, 18) = 6 \\qquad \\frac{12 \\div 6}{18 \\div 6} = \\frac{2}{3}"
    ),
    text(
      "Via a piccoli passi: dividi per 2, per 3, per 5… finché puoi. Arrivi allo stesso risultato."
    ),
    text(
      "L’errore tipico è fermarsi troppo presto. 6/9 non è ancora ridotta, perché 6 e 9 si dividono ancora per 3."
    ),
    text("D’ora in poi ogni risultato va scritto ridotto ai minimi termini."),
  ],
  misconceptions: [
    {
      answer: 8 / gcd(8, 12),
      description:
        "Ti fermi dopo una sola divisione, quando la frazione si può ancora ridurre",
      id: FERMARSI_PRESTO,
      note: "Dopo ogni divisione controlla di nuovo. 8/12 diviso per 2 dà 4/6, che si divide ancora per 2: il risultato è 2/3.",
      question: "Riduci 8/12 ai minimi termini. Qual è il numeratore?",
    },
  ],
  needs: [EQUIVALENTI, "mat.n.mcd"],
  problems: ramp(
    [
      [2, 4],
      [3, 9],
      [6, 8],
      [10, 15],
      [8, 20],
      [15, 25],
      [30, 12],
      [35, 49],
      [24, 54],
      [48, 64],
      [60, 84],
      [84, 96],
      [126, 198],
      [132, 156],
    ] as const satisfies readonly Pair[],
    ([top, bottom]) => {
      const once = smallestCommonDivisor(top, bottom);

      return {
        prompt: [
          text("Riduci la frazione ai minimi termini."),
          formula(fractionTex(top, bottom)),
        ],
        steps: askReduced(fraction(top, bottom), {
          misconceptionId: FERMARSI_PRESTO,
          wrong: { bottom: bottom / once, top: top / once },
        }),
      };
    }
  ),
  title: "Ridurre ai minimi termini",
  unit: UNIT,
});

const fractionList = (pairs: readonly Pair[]): string =>
  pairs.map(([top, bottom]) => fractionTex(top, bottom)).join(" \\qquad ");

/** The fraction of the list with the greatest value. */
const greatestOf = (pairs: readonly Pair[]): Pair => {
  let best: Pair = pairs[0] ?? [0, 1];

  for (const pair of pairs) {
    if (pair[0] * best[1] > best[0] * pair[1]) {
      best = pair;
    }
  }

  return best;
};

/** The fraction of the list with the smallest value. */
const smallestOf = (pairs: readonly Pair[]): Pair => {
  let best: Pair = pairs[0] ?? [0, 1];

  for (const pair of pairs) {
    if (pair[0] * best[1] < best[0] * pair[1]) {
      best = pair;
    }
  }

  return best;
};

/** Fractions to compare and which term tells them apart. */
interface Lineup {
  readonly pairs: readonly Pair[];
  readonly differ: "top" | "bottom" | "both";
}

const lineupSteps = ({ pairs, differ }: Lineup): readonly StepSpec[] => {
  const greatest = greatestOf(pairs);
  const smallest = smallestOf(pairs);

  const wanted =
    pairs.length > 2
      ? [
          { name: "più grande", other: smallest, target: greatest },
          { name: "più piccola", other: greatest, target: smallest },
        ]
      : [{ name: "più grande", other: smallest, target: greatest }];

  return wanted.flatMap(({ name, other, target }) => [
    ...(differ === "bottom"
      ? []
      : [ask(`Numeratore della frazione ${name}`, target[0])]),
    ...(differ === "top"
      ? []
      : [
          ask(
            `Denominatore della frazione ${name}`,
            target[1],
            trapOf(
              differ === "bottom" ? other[1] : undefined,
              DENOMINATORE_GRANDE
            )
          ),
        ]),
  ]);
};

const lineups: readonly Lineup[] = [
  {
    differ: "top",
    pairs: [
      [2, 5],
      [4, 5],
    ],
  },
  {
    differ: "top",
    pairs: [
      [7, 9],
      [4, 9],
    ],
  },
  {
    differ: "bottom",
    pairs: [
      [1, 3],
      [1, 5],
    ],
  },
  {
    differ: "bottom",
    pairs: [
      [2, 7],
      [2, 3],
    ],
  },
  {
    differ: "top",
    pairs: [
      [6, 11],
      [9, 11],
      [3, 11],
    ],
  },
  {
    differ: "bottom",
    pairs: [
      [3, 8],
      [3, 5],
      [3, 4],
    ],
  },
  {
    differ: "bottom",
    pairs: [
      [5, 9],
      [5, 6],
      [5, 12],
    ],
  },
  {
    differ: "top",
    pairs: [
      [8, 15],
      [13, 15],
      [4, 15],
      [11, 15],
    ],
  },
  {
    differ: "bottom",
    pairs: [
      [4, 9],
      [4, 5],
      [4, 15],
      [4, 7],
    ],
  },
  {
    differ: "bottom",
    pairs: [
      [6, 11],
      [6, 7],
      [6, 13],
      [6, 25],
    ],
  },
  {
    differ: "both",
    pairs: [
      [4, 7],
      [6, 7],
      [4, 9],
    ],
  },
  {
    differ: "both",
    pairs: [
      [5, 12],
      [8, 11],
      [5, 11],
    ],
  },
  {
    differ: "both",
    pairs: [
      [10, 13],
      [7, 20],
      [7, 13],
    ],
  },
];

const confrontoSemplice = skill({
  after: ["mat.z.retta"],
  example: {
    prompt: [
      text("Metti in ordine dalla più piccola alla più grande."),
      formula("\\frac{7}{10} \\qquad \\frac{7}{4} \\qquad \\frac{7}{15}"),
    ],
    steps: [
      [
        text(
          "I numeratori sono uguali: ogni frazione prende 7 parti. Conta la grandezza delle parti."
        ),
      ],
      [
        text(
          "I quindicesimi sono le parti più piccole, i quarti le più grandi."
        ),
      ],
      [
        text("Quindi l’ordine segue i denominatori al contrario."),
        formula("\\frac{7}{15} < \\frac{7}{10} < \\frac{7}{4}"),
      ],
    ],
  },
  id: CONFRONTO_SEMPLICE,
  lesson: [
    text(
      "Confrontare due frazioni vuol dire capire quale vale di più. Si usano i segni < (minore) e > (maggiore), come con i numeri interi."
    ),
    text(
      "Stesso denominatore: le parti sono grandi uguali. Vale di più la frazione che ne prende di più, cioè quella con il numeratore più grande."
    ),
    formula("\\frac{5}{7} > \\frac{3}{7}"),
    text(
      "Stesso numeratore: prendi lo stesso numero di parti, ma di grandezza diversa. Più grande è il denominatore, più piccole sono le parti."
    ),
    formula("\\frac{3}{4} > \\frac{3}{7}"),
    text(
      "Pensa alla pizza. Una fetta di una pizza tagliata in 4 è più grande di una fetta della stessa pizza tagliata in 7."
    ),
    text(
      "L’errore tipico è pensare «numero più grande, frazione più grande» anche per il denominatore. 1/8 è più piccolo di 1/3."
    ),
    text(
      "A volte servono due passaggi. 4/9 < 4/7 per i denominatori. 4/7 < 6/7 per i numeratori. Quindi 4/9 < 6/7."
    ),
  ],
  misconceptions: [
    {
      answer: Math.min(3, 8),
      description:
        "Con lo stesso numeratore scegli come più grande la frazione con il denominatore più grande",
      id: DENOMINATORE_GRANDE,
      note: "Denominatore più grande vuol dire parti più piccole. Un terzo di pizza è più di un ottavo: 1/3 > 1/8.",
      question:
        "Tra 1/3 e 1/8, qual è il denominatore della frazione più grande?",
    },
  ],
  needs: [CONCETTO],
  problems: ramp(lineups, (lineup) => ({
    prompt: [
      text("Confronta le frazioni. Rispondi con i numeri scritti qui."),
      formula(fractionList(lineup.pairs)),
    ],
    steps: lineupSteps(lineup),
  })),
  title: "Confronto con lo stesso denominatore o numeratore",
  unit: UNIT,
});

const ORDINALS = ["prima", "seconda", "terza", "quarta"] as const;

const commonBottom = (pairs: readonly Pair[]): number =>
  lcmOf(pairs.map(([, bottom]) => bottom));

const denominatoreComune = skill({
  contains: [
    [EQUIVALENTI, 0.8],
    ["mat.n.mcm", 0.5],
  ],
  example: {
    prompt: [
      text("Porta le due frazioni allo stesso denominatore."),
      formula("\\frac{5}{6} \\qquad \\frac{3}{8}"),
    ],
    steps: [
      [
        text("Calcola il mcm dei denominatori."),
        formula("\\text{mcm}(6, 8) = 24"),
      ],
      [
        text("Prima frazione: 24 ÷ 6 = 4. Moltiplica sopra e sotto per 4."),
        formula("\\frac{5}{6} = \\frac{5 \\cdot 4}{24} = \\frac{20}{24}"),
      ],
      [
        text("Seconda frazione: 24 ÷ 8 = 3. Moltiplica sopra e sotto per 3."),
        formula("\\frac{3}{8} = \\frac{3 \\cdot 3}{24} = \\frac{9}{24}"),
      ],
    ],
  },
  id: DENOMINATORE_COMUNE,
  lesson: [
    text(
      "Due frazioni con denominatori diversi hanno parti di grandezza diversa. Per confrontarle o sommarle, prima si portano allo stesso denominatore."
    ),
    text(
      "Il denominatore comune deve essere multiplo di tutti i denominatori. Il più comodo è il più piccolo: il mcm dei denominatori."
    ),
    text(
      "Metodo. Uno: calcola il mcm dei denominatori. Due: dividi il mcm per il denominatore della frazione. Tre: moltiplica il numeratore per il numero trovato."
    ),
    formula(
      "\\frac{3}{4} \\text{ e } \\frac{5}{6} \\qquad \\text{mcm}(4, 6) = 12"
    ),
    formula(
      "\\frac{3}{4} = \\frac{3 \\cdot 3}{12} = \\frac{9}{12} \\qquad \\frac{5}{6} = \\frac{5 \\cdot 2}{12} = \\frac{10}{12}"
    ),
    text(
      "Le nuove frazioni sono equivalenti a quelle di partenza: hai moltiplicato sopra e sotto per lo stesso numero."
    ),
    text(
      "L’errore tipico è cambiare il denominatore e lasciare il numeratore com’era. 3/4 non è 3/12."
    ),
  ],
  misconceptions: [
    {
      answer: 2 * (12 / 3),
      description: "Cambi il denominatore ma lasci il numeratore com’era",
      id: NUMERATORE_FERMO,
      note: "Se il denominatore viene moltiplicato per un numero, anche il numeratore va moltiplicato per lo stesso numero. Da 3 a 12 è per 4, quindi 2 · 4 = 8.",
      question: "Porta 2/3 al denominatore 12. Qual è il nuovo numeratore?",
    },
  ],
  needs: [EQUIVALENTI, "mat.n.mcm"],
  problems: ramp(
    [
      [
        [1, 2],
        [1, 3],
      ],
      [
        [1, 2],
        [3, 4],
      ],
      [
        [2, 3],
        [1, 6],
      ],
      [
        [3, 4],
        [2, 5],
      ],
      [
        [1, 4],
        [5, 6],
      ],
      [
        [3, 8],
        [5, 12],
      ],
      [
        [5, 6],
        [4, 9],
      ],
      [
        [7, 10],
        [4, 15],
      ],
      [
        [1, 2],
        [2, 3],
        [3, 4],
      ],
      [
        [5, 12],
        [7, 18],
      ],
      [
        [3, 4],
        [5, 6],
        [7, 8],
      ],
      [
        [7, 15],
        [9, 20],
      ],
      [
        [5, 6],
        [3, 10],
        [4, 15],
      ],
      [
        [11, 24],
        [7, 36],
      ],
    ] as const satisfies readonly (readonly Pair[])[],
    (pairs) => {
      const common = commonBottom(pairs);

      return {
        prompt: [
          text(
            "Porta le frazioni allo stesso denominatore. Usa il più piccolo possibile."
          ),
          formula(fractionList(pairs)),
        ],
        steps: [
          ask("Denominatore comune", common, { topicId: "mat.n.mcm" }),
          ...pairs.map(([top, bottom], index) =>
            ask(
              `Nuovo numeratore della ${ORDINALS[index] ?? "prossima"} frazione`,
              top * (common / bottom),
              trapOf(top, NUMERATORE_FERMO)
            )
          ),
        ],
      };
    }
  ),
  title: "Ridurre allo stesso denominatore",
  unit: UNIT,
});

const confronto = skill({
  contains: [
    [DENOMINATORE_COMUNE, 0.8],
    [CONFRONTO_SEMPLICE, 0.5],
  ],
  example: {
    prompt: [
      text("Quale frazione è più grande?"),
      formula("\\frac{7}{12} \\qquad \\frac{5}{8}"),
    ],
    steps: [
      [text("Denominatore comune."), formula("\\text{mcm}(12, 8) = 24")],
      [
        text("Riscrivi le due frazioni."),
        formula(
          "\\frac{7}{12} = \\frac{14}{24} \\qquad \\frac{5}{8} = \\frac{15}{24}"
        ),
      ],
      [
        text("Confronta i numeratori: 14 < 15."),
        formula("\\frac{7}{12} < \\frac{5}{8}"),
      ],
    ],
  },
  id: CONFRONTO,
  lesson: [
    text(
      "Per confrontare due frazioni qualsiasi, portale allo stesso denominatore. Poi confronta i numeratori."
    ),
    formula(
      "\\frac{2}{3} \\text{ e } \\frac{3}{4} \\qquad \\frac{8}{12} < \\frac{9}{12}"
    ),
    text("Quindi 2/3 < 3/4."),
    text(
      "Non fidarti dei numeri grandi. 5/9 ha numeri più grandi di 2/3, ma vale meno: 5/9 contro 6/9."
    ),
    text(
      "Scorciatoia: confronta con 1/2. Una frazione vale più di 1/2 se il numeratore supera la metà del denominatore."
    ),
    text(
      "Esempio: 4/7 vale più di 1/2, mentre 3/8 vale meno di 1/2. Quindi 4/7 > 3/8, senza altri calcoli."
    ),
    text(
      "Con tre o più frazioni il metodo è lo stesso: un solo denominatore comune per tutte."
    ),
  ],
  needs: [DENOMINATORE_COMUNE, CONFRONTO_SEMPLICE],
  problems: ramp(
    [
      [
        [1, 2],
        [2, 3],
      ],
      [
        [3, 4],
        [2, 3],
      ],
      [
        [2, 5],
        [1, 2],
      ],
      [
        [5, 6],
        [3, 4],
      ],
      [
        [3, 5],
        [2, 3],
      ],
      [
        [3, 8],
        [5, 12],
      ],
      [
        [7, 10],
        [11, 15],
      ],
      [
        [5, 6],
        [7, 9],
      ],
      [
        [2, 3],
        [3, 5],
        [7, 10],
      ],
      [
        [7, 4],
        [5, 3],
      ],
      [
        [5, 12],
        [4, 9],
        [7, 18],
      ],
      [
        [11, 20],
        [8, 15],
        [17, 30],
      ],
      [
        [13, 24],
        [19, 36],
      ],
      [
        [7, 8],
        [5, 6],
        [11, 12],
        [3, 4],
      ],
    ] as const satisfies readonly (readonly Pair[])[],
    (pairs) => ({
      prompt: [
        text(
          "Confronta le frazioni. Per i numeratori rispondi con i numeri scritti qui."
        ),
        formula(fractionList(pairs)),
      ],
      steps: [
        ask("Denominatore comune più piccolo", commonBottom(pairs)),
        ask("Numeratore della frazione più grande", greatestOf(pairs)[0]),
        ...(pairs.length > 2
          ? [ask("Numeratore della frazione più piccola", smallestOf(pairs)[0])]
          : []),
      ],
    })
  ),
  title: "Confrontare due frazioni qualsiasi",
  unit: UNIT,
});

const sumOf = (values: readonly number[]): number => {
  let total = 0;

  for (const value of values) {
    total += value;
  }

  return total;
};

/** A chain of sums and differences: a negative numerator prints as a minus. */
const chainOf = (pairs: readonly Pair[]): Term => {
  let result = termOf(pairs[0] ?? [0, 1]);

  for (const [top, bottom] of pairs.slice(1)) {
    result =
      top < 0
        ? minus(result, termOf([-top, bottom]))
        : plus(result, termOf([top, bottom]));
  }

  return result;
};

const sommaStesso = skill({
  after: [CONFRONTO_SEMPLICE],
  contains: [[SEMPLIFICARE, 0.5]],
  example: {
    prompt: [formula("\\frac{5}{12} + \\frac{11}{12} - \\frac{7}{12}")],
    steps: [
      [
        text(
          "Il denominatore è lo stesso: resta 12. Lavora solo sui numeratori."
        ),
        formula("\\frac{5 + 11 - 7}{12} = \\frac{9}{12}"),
      ],
      [
        text("Riduci: 9 e 12 si dividono per 3."),
        formula("\\frac{9}{12} = \\frac{3}{4}"),
      ],
    ],
  },
  id: SOMMA_STESSO,
  lesson: [
    text(
      "Sommare frazioni con lo stesso denominatore è come contare fette uguali. 2 settimi più 3 settimi fanno 5 settimi."
    ),
    formula("\\frac{2}{7} + \\frac{3}{7} = \\frac{2 + 3}{7} = \\frac{5}{7}"),
    text("Regola. Si sommano i numeratori. Il denominatore resta uguale."),
    text(
      "La sottrazione funziona allo stesso modo: si sottraggono i numeratori."
    ),
    formula("\\frac{7}{9} - \\frac{2}{9} = \\frac{5}{9}"),
    text(
      "L’errore tipico è sommare anche i denominatori. 1/5 + 2/5 non fa 3/10: le fette restano quinti."
    ),
    text("Alla fine riduci il risultato ai minimi termini."),
    formula("\\frac{3}{8} + \\frac{1}{8} = \\frac{4}{8} = \\frac{1}{2}"),
  ],
  misconceptions: [
    {
      answer: 5,
      description: "Sommi anche i denominatori",
      id: SOMMA_DENOMINATORI,
      note: "Il denominatore dice la grandezza delle fette e nella somma non cambia. 1/5 + 2/5 = 3/5, non 3/10.",
      question:
        "1/5 + 2/5 dà una frazione con numeratore 3. Qual è il suo denominatore?",
    },
  ],
  needs: [SEMPLIFICARE],
  problems: ramp(
    [
      [5, [1, 2]],
      [7, [2, 3]],
      [9, [7, -2]],
      [8, [3, 1]],
      [11, [9, -4]],
      [10, [3, 5]],
      [6, [5, -1]],
      [12, [5, 11]],
      [15, [4, 7, -2]],
      [9, [8, -5, 4]],
      [20, [13, -7, 9]],
      [18, [17, -5, -7]],
      [24, [19, 11, -14]],
      [30, [29, -11, 7, -4]],
    ] as const,
    ([bottom, tops]) => {
      const term = chainOf(tops.map((top): Pair => [top, bottom]));
      const onlySums = tops.every((top) => top > 0);

      return compute(
        term,
        REDUCE,
        onlySums
          ? {
              misconceptionId: SOMMA_DENOMINATORI,
              wrong: fraction(sumOf(tops), bottom * tops.length),
            }
          : undefined
      );
    }
  ),
  title: "Somma e sottrazione con lo stesso denominatore",
  unit: UNIT,
});

const somma = skill({
  contains: [
    [SOMMA_STESSO, 1],
    [DENOMINATORE_COMUNE, 0.8],
    [SEMPLIFICARE, 0.5],
  ],
  example: {
    prompt: [formula("\\frac{7}{10} - \\frac{4}{15} + \\frac{1}{6}")],
    steps: [
      [text("Denominatore comune."), formula("\\text{mcm}(10, 15, 6) = 30")],
      [
        text("Riscrivi ogni frazione con denominatore 30."),
        formula("\\frac{21}{30} - \\frac{8}{30} + \\frac{5}{30}"),
      ],
      [
        text("Calcola con i numeratori."),
        formula("\\frac{21 - 8 + 5}{30} = \\frac{18}{30}"),
      ],
      [
        text("Riduci: 18 e 30 si dividono per 6."),
        formula("\\frac{18}{30} = \\frac{3}{5}"),
      ],
    ],
  },
  id: SOMMA,
  lesson: [
    text(
      "Con denominatori diversi non puoi sommare subito i numeratori: le parti non sono uguali."
    ),
    text(
      "Metodo. Uno: porta le frazioni allo stesso denominatore, il mcm. Due: somma o sottrai i numeratori. Tre: riduci il risultato."
    ),
    formula(
      "\\frac{1}{2} + \\frac{1}{3} = \\frac{3}{6} + \\frac{2}{6} = \\frac{5}{6}"
    ),
    formula(
      "\\frac{3}{4} - \\frac{1}{6} = \\frac{9}{12} - \\frac{2}{12} = \\frac{7}{12}"
    ),
    text(
      "L’errore tipico è sommare numeratore con numeratore e denominatore con denominatore. 1/2 + 1/3 non fa 2/5."
    ),
    text(
      "Controllo: 2/5 è meno di 1/2. Ma aggiungendo qualcosa a 1/2 il risultato deve crescere."
    ),
    text("Con tre frazioni cerca un solo denominatore comune per tutte."),
    formula(
      "\\frac{1}{2} + \\frac{1}{3} + \\frac{1}{4} = \\frac{6 + 4 + 3}{12} = \\frac{13}{12}"
    ),
  ],
  misconceptions: [
    {
      answer: (1 + 1) / 2,
      description:
        "Sommi numeratore con numeratore e denominatore con denominatore",
      id: SOPRA_E_SOTTO,
      note: "Prima serve il denominatore comune, poi si sommano solo i numeratori. Due metà fanno un intero: 1/2 + 1/2 = 2/2 = 1, non 2/4.",
      question: "Quanto fa 1/2 + 1/2?",
    },
  ],
  needs: [SOMMA_STESSO, DENOMINATORE_COMUNE],
  problems: ramp(
    [
      [
        [1, 2],
        [1, 4],
      ],
      [
        [1, 3],
        [1, 6],
      ],
      [
        [2, 3],
        [1, 4],
      ],
      [
        [3, 4],
        [-1, 2],
      ],
      [
        [1, 2],
        [1, 5],
      ],
      [
        [5, 6],
        [-1, 4],
      ],
      [
        [3, 8],
        [5, 12],
      ],
      [
        [7, 9],
        [-1, 6],
      ],
      [
        [3, 10],
        [4, 15],
      ],
      [
        [1, 2],
        [2, 3],
        [-1, 4],
      ],
      [
        [5, 6],
        [-3, 8],
        [1, 4],
      ],
      [
        [11, 12],
        [-5, 18],
      ],
      [
        [7, 15],
        [9, 20],
        [-5, 12],
      ],
      [
        [13, 24],
        [7, 36],
        [-5, 18],
      ],
    ] as const satisfies readonly (readonly Pair[])[],
    (pairs) => {
      const onlySums = pairs.every(([top]) => top > 0);

      return compute(
        chainOf(pairs),
        REDUCE,
        onlySums
          ? {
              misconceptionId: SOPRA_E_SOTTO,
              wrong: fraction(
                sumOf(pairs.map(([top]) => top)),
                sumOf(pairs.map(([, bottom]) => bottom))
              ),
            }
          : undefined
      );
    }
  ),
  title: "Somma e sottrazione con denominatori diversi",
  unit: UNIT,
});

const wholeAs = (value: number, bottom: number): Task => ({
  prompt: [
    text(`Scrivi ${value} come frazione con denominatore ${bottom}.`),
    formula(`${value} = \\frac{?}{${bottom}}`),
  ],
  steps: [ask("Numeratore", value * bottom)],
});

const toImproper = (units: number, top: number, bottom: number): Task => ({
  prompt: [
    text("Trasforma il numero misto in una frazione impropria."),
    formula(mixed(units, top, bottom).tex),
  ],
  steps: [
    ask(
      "Numeratore",
      units * bottom + top,
      trapOf(units + top, INTERO_AL_NUMERATORE)
    ),
    ask("Denominatore", bottom),
  ],
});

const toMixed = (top: number, bottom: number): Task => ({
  prompt: [
    text("Trasforma la frazione impropria in un numero misto."),
    formula(fractionTex(top, bottom)),
  ],
  steps: [
    ask("Parte intera", Math.floor(top / bottom)),
    ask("Numeratore della parte frazionaria", top % bottom),
  ],
});

/** A whole number plus or minus a fraction, with the slip of touching only the numerator. */
const wholeAnd = (
  value: number,
  sign: 1 | -1,
  top: number,
  bottom: number
): Task =>
  compute(
    sign === 1
      ? plus(whole(value), frac(top, bottom))
      : minus(whole(value), frac(top, bottom)),
    REDUCE,
    {
      misconceptionId: INTERO_AL_NUMERATORE,
      wrong: { bottom, top: value + sign * top },
    }
  );

const interi = skill({
  contains: [[SOMMA, 0.5]],
  example: {
    prompt: [formula("5 - 2\\,\\frac{3}{4}")],
    steps: [
      [
        text("Trasforma il numero misto: 2 interi sono 8 quarti."),
        formula(
          "2\\,\\frac{3}{4} = \\frac{8}{4} + \\frac{3}{4} = \\frac{11}{4}"
        ),
      ],
      [text("Scrivi 5 con denominatore 4."), formula("5 = \\frac{20}{4}")],
      [
        text("Sottrai i numeratori."),
        formula("\\frac{20}{4} - \\frac{11}{4} = \\frac{9}{4}"),
      ],
    ],
  },
  id: INTERI,
  lesson: [
    text(
      "Ogni numero intero è una frazione con denominatore 1. Poi puoi passare a qualunque altro denominatore."
    ),
    formula("3 = \\frac{3}{1} = \\frac{6}{2} = \\frac{12}{4}"),
    text(
      "Così sommi un intero e una frazione: scrivi l’intero con lo stesso denominatore della frazione."
    ),
    formula("2 + \\frac{1}{3} = \\frac{6}{3} + \\frac{1}{3} = \\frac{7}{3}"),
    text(
      "L’errore tipico è sommare l’intero al numeratore. 2 + 1/3 non fa 3/3: 3/3 vale 1, che è meno di 2."
    ),
    text(
      "Un numero misto è un intero seguito da una frazione propria. Tra i due c’è un «più» nascosto."
    ),
    formula("2\\,\\frac{1}{3} = 2 + \\frac{1}{3} = \\frac{7}{3}"),
    text(
      "Al contrario, da frazione impropria a numero misto: fai la divisione con resto. Il quoziente è la parte intera, il resto è il nuovo numeratore."
    ),
    formula(
      "\\frac{17}{5} \\qquad 17 = 5 \\cdot 3 + 2 \\qquad \\frac{17}{5} = 3\\,\\frac{2}{5}"
    ),
  ],
  misconceptions: [
    {
      answer: 2 * 3 + 1,
      description:
        "Sommi il numero intero al numeratore, senza portarlo allo stesso denominatore",
      id: INTERO_AL_NUMERATORE,
      note: "Prima l’intero diventa una frazione: 2 = 6/3. Poi sommi i numeratori: 6/3 + 1/3 = 7/3.",
      question:
        "Scrivi 2 + 1/3 come una sola frazione con denominatore 3. Qual è il numeratore?",
    },
  ],
  needs: [SOMMA, "mat.n.divisione-resto"],
  problems: listed([
    wholeAs(2, 3),
    wholeAs(5, 4),
    wholeAnd(1, 1, 1, 2),
    toMixed(7, 2),
    wholeAnd(2, 1, 3, 5),
    toImproper(3, 4, 5),
    toMixed(23, 6),
    wholeAnd(3, -1, 1, 4),
    wholeAnd(1, -1, 5, 9),
    toMixed(47, 8),
    toImproper(6, 5, 7),
    wholeAnd(4, -1, 7, 3),
    compute(plus(mixed(2, 1, 2), mixed(1, 2, 3))),
    compute(minus(mixed(4, 1, 6), mixed(2, 3, 4))),
  ]),
  title: "Frazioni, numeri interi e numeri misti",
  unit: UNIT,
});

/** The slip a product of two table entries invites, if any. */
const productSlip = (
  [firstTop, firstBottom]: Pair,
  [secondTop, secondBottom]: Pair
): Slip => {
  if (firstBottom === 1) {
    return {
      misconceptionId: INTERO_SOTTO,
      wrong: { bottom: firstTop * secondBottom, top: firstTop * secondTop },
    };
  }

  if (secondBottom === 1) {
    return {
      misconceptionId: INTERO_SOTTO,
      wrong: { bottom: secondTop * firstBottom, top: secondTop * firstTop },
    };
  }

  return {
    misconceptionId: IN_CROCE,
    wrong: fraction(firstTop * secondBottom, firstBottom * secondTop),
  };
};

const productOfPairs = (first: Pair, second: Pair): Task =>
  compute(
    times(termOf(first), termOf(second)),
    REDUCE,
    productSlip(first, second)
  );

const prodotto = skill({
  contains: [[SEMPLIFICARE, 0.5]],
  example: {
    prompt: [formula("\\frac{5}{6} \\cdot \\frac{9}{10}")],
    steps: [
      [
        text("Numeratore per numeratore, denominatore per denominatore."),
        formula("\\frac{5 \\cdot 9}{6 \\cdot 10} = \\frac{45}{60}"),
      ],
      [
        text("Riduci: MCD(45, 60) = 15."),
        formula("\\frac{45}{60} = \\frac{3}{4}"),
      ],
    ],
  },
  id: PRODOTTO,
  lesson: [
    text(
      "Per moltiplicare due frazioni: numeratore per numeratore, denominatore per denominatore."
    ),
    formula(
      "\\frac{2}{3} \\cdot \\frac{4}{5} = \\frac{2 \\cdot 4}{3 \\cdot 5} = \\frac{8}{15}"
    ),
    text(
      "Non serve il denominatore comune. Quello serve solo per somma e sottrazione."
    ),
    text(
      "Perché funziona: 1/2 · 1/3 vuol dire «la metà di un terzo». Taglia in due un terzo di pizza: ogni pezzo è un sesto."
    ),
    formula("\\frac{1}{2} \\cdot \\frac{1}{3} = \\frac{1}{6}"),
    text(
      "Con un numero intero: scrivilo con denominatore 1. In pratica l’intero moltiplica solo il numeratore."
    ),
    formula(
      "3 \\cdot \\frac{2}{5} = \\frac{3}{1} \\cdot \\frac{2}{5} = \\frac{6}{5}"
    ),
    text(
      "Due errori tipici. Uno: moltiplicare in croce, numeratore per denominatore. Due: moltiplicare per l’intero anche il denominatore."
    ),
    text("Alla fine riduci il risultato ai minimi termini."),
  ],
  misconceptions: [
    {
      answer: 2 * 2,
      description:
        "Moltiplichi in croce: il numeratore di una frazione per il denominatore dell’altra",
      id: IN_CROCE,
      note: "Nel prodotto si moltiplica in linea: sopra con sopra, sotto con sotto. 1/2 · 1/2 = 1/4, la metà di una metà.",
      question:
        "1/2 · 1/2 è una frazione con numeratore 1. Qual è il denominatore?",
    },
    {
      answer: 3,
      description:
        "Moltiplichi per il numero intero sia il numeratore sia il denominatore",
      id: INTERO_SOTTO,
      note: "L’intero ha denominatore 1, quindi moltiplica solo il numeratore. 2 · 1/3 = 2/3. Con 2/6 torneresti a 1/3: nulla sarebbe cambiato.",
      question:
        "2 · 1/3 è una frazione con numeratore 2. Qual è il denominatore?",
    },
  ],
  needs: [SEMPLIFICARE, INTERI],
  problems: listed([
    productOfPairs([1, 2], [1, 5]),
    productOfPairs([2, 3], [1, 5]),
    productOfPairs([3, 4], [5, 7]),
    productOfPairs([2, 1], [3, 7]),
    productOfPairs([2, 3], [3, 5]),
    productOfPairs([4, 1], [2, 9]),
    productOfPairs([5, 6], [3, 4]),
    productOfPairs([3, 8], [4, 9]),
    productOfPairs([7, 10], [5, 1]),
    productOfPairs([9, 4], [2, 3]),
    productOfPairs([6, 1], [5, 12]),
    compute(times(times(frac(1, 2), frac(2, 3)), frac(3, 4))),
    compute(times(times(frac(4, 5), frac(3, 8)), frac(10, 9))),
    compute(times(mixed(2, 1, 3), mixed(1, 1, 2))),
  ]),
  title: "Moltiplicazione di frazioni",
  unit: UNIT,
});

/** A product where the learner first names the number each diagonal is divided by. */
const crossTask = (first: Pair, second: Pair): Task => {
  const term = times(termOf(first), termOf(second));

  const diagonals = [
    [first[0], second[1]],
    [second[0], first[1]],
  ] as const;

  return {
    prompt: [text("Semplifica in croce, poi moltiplica."), formula(term.tex)],
    steps: [
      ...diagonals.flatMap(([top, bottom]) =>
        gcd(top, bottom) > 1
          ? [
              ask(
                `Divisore comune più grande di ${top} e ${bottom}`,
                gcd(top, bottom)
              ),
            ]
          : []
      ),
      ...askFraction(term.value),
    ],
  };
};

const semplificazioneIncrociata = skill({
  contains: [
    [PRODOTTO, 1],
    [SEMPLIFICARE, 0.5],
    ["mat.n.mcd", 0.3],
  ],
  example: {
    prompt: [formula("\\frac{14}{15} \\cdot \\frac{25}{21}")],
    steps: [
      [
        text("14 sopra e 21 sotto si dividono per 7: diventano 2 e 3."),
        formula("\\frac{2}{15} \\cdot \\frac{25}{3}"),
      ],
      [
        text("25 sopra e 15 sotto si dividono per 5: diventano 5 e 3."),
        formula("\\frac{2}{3} \\cdot \\frac{5}{3}"),
      ],
      [
        text("Ora moltiplica. Il risultato è già ridotto."),
        formula("\\frac{2 \\cdot 5}{3 \\cdot 3} = \\frac{10}{9}"),
      ],
    ],
  },
  id: SEMPLIFICAZIONE_INCROCIATA,
  lesson: [
    text(
      "In un prodotto di frazioni conviene semplificare prima di moltiplicare. I numeri restano piccoli e il risultato esce già ridotto."
    ),
    text(
      "Regola. Puoi dividere per lo stesso numero un numeratore qualsiasi e un denominatore qualsiasi, anche di due frazioni diverse."
    ),
    formula(
      "\\frac{4}{9} \\cdot \\frac{3}{8} = \\frac{1}{3} \\cdot \\frac{1}{2} = \\frac{1}{6}"
    ),
    text(
      "Qui 4 e 8 si dividono per 4: diventano 1 e 2. Poi 3 e 9 si dividono per 3: diventano 1 e 3."
    ),
    text(
      "Funziona perché il prodotto è una sola frazione: tutti i numeratori sopra, tutti i denominatori sotto."
    ),
    formula(
      "\\frac{4}{9} \\cdot \\frac{3}{8} = \\frac{4 \\cdot 3}{9 \\cdot 8}"
    ),
    text(
      "Attenzione: sempre un numero sopra con un numero sotto. Mai due numeratori tra loro, mai due denominatori tra loro."
    ),
    text(
      "Vale solo nella moltiplicazione. In una somma di frazioni non si semplifica in croce."
    ),
  ],
  needs: [PRODOTTO],
  problems: listed([
    crossTask([2, 3], [3, 5]),
    crossTask([3, 4], [4, 7]),
    crossTask([5, 6], [3, 5]),
    crossTask([2, 9], [3, 4]),
    crossTask([8, 15], [5, 12]),
    crossTask([9, 10], [5, 6]),
    crossTask([12, 1], [5, 18]),
    crossTask([7, 12], [18, 35]),
    crossTask([16, 27], [9, 20]),
    crossTask([21, 40], [16, 49]),
    crossTask([25, 36], [27, 40]),
    crossTask([33, 50], [35, 44]),
    compute(
      times(times(frac(2, 3), frac(9, 4)), frac(5, 6)),
      "Semplifica in croce, poi moltiplica."
    ),
    compute(
      times(times(frac(24, 35), frac(49, 36)), frac(15, 28)),
      "Semplifica in croce, poi moltiplica."
    ),
  ]),
  title: "Semplificare prima di moltiplicare",
  unit: UNIT,
});

const flipped = (value: Fraction): Fraction =>
  fraction(value.bottom, value.top);

const FLIP = "Trova il reciproco e scrivilo ridotto ai minimi termini.";
const FLIP_AFTER = "Calcola, poi trova il reciproco del risultato. Riducilo.";

const FLIP_TO_ONE =
  "Per quale numero devi moltiplicare questo numero per ottenere 1?";

const reciprocalTask = (term: Term, instruction = FLIP, slip?: Slip): Task =>
  fractionTask(instruction, term.tex, flipped(term.value), slip);

/** The reciprocal of a sum, with the slip of flipping each term on its own. */
const reciprocalOfSum = (first: Pair, second: Pair): Task =>
  reciprocalTask(plus(termOf(first), termOf(second)), FLIP_AFTER, {
    misconceptionId: RECIPROCO_DEI_TERMINI,
    wrong: add(fraction(first[1], first[0]), fraction(second[1], second[0])),
  });

const reciproco = skill({
  after: [PRODOTTO],
  example: {
    prompt: [text("Trova il reciproco."), formula("2\\,\\frac{3}{4}")],
    steps: [
      [
        text("Prima scrivi il numero misto come una sola frazione."),
        formula(
          "2\\,\\frac{3}{4} = \\frac{8}{4} + \\frac{3}{4} = \\frac{11}{4}"
        ),
      ],
      [text("Ora capovolgi."), formula("\\frac{4}{11}")],
      [
        text("Controllo: il prodotto deve fare 1."),
        formula("\\frac{11}{4} \\cdot \\frac{4}{11} = \\frac{44}{44} = 1"),
      ],
    ],
  },
  id: RECIPROCO,
  lesson: [
    text(
      "Il reciproco di una frazione si ottiene scambiando numeratore e denominatore. Si dice anche «capovolgere» la frazione."
    ),
    formula("\\frac{3}{4} \\;\\rightarrow\\; \\frac{4}{3}"),
    text("Un numero moltiplicato per il suo reciproco dà sempre 1."),
    formula("\\frac{3}{4} \\cdot \\frac{4}{3} = \\frac{12}{12} = 1"),
    text(
      "Per un intero: scrivilo con denominatore 1 e capovolgi. Il reciproco di 5 è 1/5. Il reciproco di 1/5 è 5."
    ),
    text(
      "Lo 0 non ha reciproco: avrebbe denominatore 0. Il reciproco di 1 è 1."
    ),
    text(
      "Non confondere reciproco e opposto. L’opposto cambia il segno: l’opposto di 3 è −3. Il reciproco capovolge: il reciproco di 3 è 1/3."
    ),
    text(
      "Con una somma o un numero misto, prima calcola una sola frazione, poi capovolgi. Il reciproco di 1/2 + 1/3 non è 2 + 3."
    ),
  ],
  misconceptions: [
    {
      answer: 2 / (1 + 1),
      description:
        "Capovolgi ogni termine di una somma, invece di calcolare prima la somma",
      id: RECIPROCO_DEI_TERMINI,
      note: "Prima la somma, poi il reciproco. 1/2 + 1/2 = 1 e il reciproco di 1 è 1. Capovolgendo i termini otterresti 2 + 2 = 4.",
      question: "Qual è il reciproco di 1/2 + 1/2?",
    },
  ],
  needs: [INTERI],
  problems: listed([
    reciprocalTask(frac(2, 3)),
    reciprocalTask(frac(5, 7)),
    reciprocalTask(frac(1, 4)),
    reciprocalTask(whole(6)),
    reciprocalTask(frac(9, 2)),
    reciprocalTask(frac(6, 8)),
    reciprocalTask(mixed(1, 1, 2)),
    reciprocalTask(frac(8, 5), FLIP_TO_ONE),
    reciprocalTask(mixed(3, 2, 5)),
    reciprocalOfSum([1, 2], [1, 4]),
    reciprocalOfSum([1, 3], [1, 6]),
    reciprocalTask(minus(whole(2), frac(3, 4)), FLIP_AFTER),
    reciprocalTask(times(frac(3, 4), frac(2, 9)), FLIP_AFTER),
    reciprocalOfSum([2, 3], [3, 4]),
  ]),
  title: "Il reciproco",
  unit: UNIT,
});

/** A division of two table entries, with the slip of not flipping the second. */
const quotientOfPairs = (first: Pair, second: Pair): Task => {
  const term = over(termOf(first), termOf(second));

  return compute(term, REDUCE, {
    misconceptionId: SENZA_CAPOVOLGERE,
    wrong: multiply(termOf(first).value, termOf(second).value),
  });
};

const divisione = skill({
  contains: [
    [RECIPROCO, 1],
    [SEMPLIFICAZIONE_INCROCIATA, 0.8],
    [PRODOTTO, 0.8],
  ],
  example: {
    prompt: [formula("\\frac{9}{10} \\div \\frac{3}{4}")],
    steps: [
      [
        text(
          "La prima frazione resta. Il ÷ diventa ·. La seconda si capovolge."
        ),
        formula("\\frac{9}{10} \\cdot \\frac{4}{3}"),
      ],
      [
        text("Semplifica in croce: 9 e 3 per 3, 4 e 10 per 2."),
        formula("\\frac{3}{5} \\cdot \\frac{2}{1}"),
      ],
      [text("Moltiplica."), formula("\\frac{6}{5}")],
    ],
  },
  id: DIVISIONE,
  lesson: [
    text(
      "Dividere per una frazione vuol dire moltiplicare per il suo reciproco."
    ),
    formula(
      "\\frac{2}{3} \\div \\frac{4}{5} = \\frac{2}{3} \\cdot \\frac{5}{4} = \\frac{10}{12} = \\frac{5}{6}"
    ),
    text(
      "Tre mosse. La prima frazione resta uguale. Il segno ÷ diventa ·. La seconda frazione si capovolge."
    ),
    text(
      "Perché funziona: 2 ÷ 1/4 chiede «quanti quarti stanno in 2 interi?». Sono 8, cioè 2 · 4."
    ),
    text(
      "Due errori tipici. Uno: non capovolgere e moltiplicare e basta. Due: capovolgere la prima frazione invece della seconda."
    ),
    text("Con un intero: scrivilo con denominatore 1, poi capovolgi."),
    formula(
      "\\frac{3}{4} \\div 2 = \\frac{3}{4} \\cdot \\frac{1}{2} = \\frac{3}{8}"
    ),
    text(
      "Una frazione con frazioni sopra e sotto è una divisione scritta in verticale. Quella sopra diviso quella sotto."
    ),
    formula(
      "\\dfrac{\\;\\frac{2}{3}\\;}{\\;\\frac{5}{6}\\;} = \\frac{2}{3} \\div \\frac{5}{6} = \\frac{2}{3} \\cdot \\frac{6}{5} = \\frac{4}{5}"
    ),
  ],
  misconceptions: [
    {
      answer: (1 * 4) / (2 * 1),
      description: "Moltiplichi le due frazioni senza capovolgere la seconda",
      id: SENZA_CAPOVOLGERE,
      note: "Dividere è moltiplicare per il reciproco. 1/2 ÷ 1/4 = 1/2 · 4 = 2: in una metà stanno due quarti.",
      question: "Quanto fa 1/2 ÷ 1/4?",
    },
  ],
  needs: [RECIPROCO, SEMPLIFICAZIONE_INCROCIATA],
  problems: listed([
    quotientOfPairs([1, 2], [3, 4]),
    quotientOfPairs([2, 3], [5, 7]),
    quotientOfPairs([3, 5], [2, 1]),
    quotientOfPairs([3, 1], [1, 2]),
    quotientOfPairs([4, 9], [2, 3]),
    quotientOfPairs([5, 6], [10, 9]),
    quotientOfPairs([7, 12], [14, 15]),
    quotientOfPairs([6, 1], [9, 4]),
    quotientOfPairs([15, 16], [9, 8]),
    compute(over(mixed(2, 1, 3), mixed(1, 3, 4))),
    compute(
      over(over(frac(3, 4), frac(1, 2)), whole(3)),
      "Calcola da sinistra a destra e riduci ai minimi termini."
    ),
    compute(stacked(frac(4, 15), frac(8, 5))),
    compute(
      times(over(frac(8, 9), frac(4, 3)), frac(1, 2)),
      "Calcola da sinistra a destra e riduci ai minimi termini."
    ),
    compute(stacked(whole(6), frac(3, 8))),
  ]),
  title: "Divisione di frazioni",
  unit: UNIT,
});

/** A fraction printed exactly as given, with the signs where the table puts them. */
const rawFraction = (top: number, bottom: number): Term => ({
  tex: `\\frac{${top}}{${bottom}}`,
  value: fraction(top, bottom),
});

/** A sum that opens with a negative fraction, with the slip of negating the whole sum. */
const minusFirst = (first: Pair, second: Pair): Task =>
  compute(plus(frac(-first[0], first[1]), termOf(second)), SIGNED, {
    misconceptionId: MENO_SU_TUTTO,
    wrong: fraction(
      -(first[0] * second[1] + second[0] * first[1]),
      first[1] * second[1]
    ),
  });

const negative = skill({
  contains: [
    [SOMMA, 0.5],
    [DIVISIONE, 0.5],
  ],
  example: {
    prompt: [formula("-\\frac{5}{6} - \\left(-\\frac{3}{4}\\right)")],
    steps: [
      [
        text("Sottrarre un numero negativo vuol dire sommare il suo opposto."),
        formula("-\\frac{5}{6} + \\frac{3}{4}"),
      ],
      [
        text("Denominatore comune 12. Ogni numeratore tiene il suo segno."),
        formula("\\frac{-10 + 9}{12}"),
      ],
      [text("Somma i numeratori."), formula("-\\frac{1}{12}")],
    ],
  },
  id: NEGATIVE,
  lesson: [
    text(
      "Anche le frazioni possono essere negative, come i numeri interi. Sulla retta −1/2 sta a metà tra 0 e −1."
    ),
    text("Il segno meno si può scrivere in tre posti. Il valore è lo stesso."),
    formula("-\\frac{3}{4} = \\frac{-3}{4} = \\frac{3}{-4}"),
    text(
      "Nelle risposte metti il segno sul numeratore e tieni il denominatore positivo. Due segni meno si cancellano: (−3)/(−4) = 3/4."
    ),
    text(
      "Somma e sottrazione: denominatore comune, poi somma i numeratori con il loro segno."
    ),
    formula("-\\frac{1}{2} + \\frac{1}{3} = \\frac{-3 + 2}{6} = -\\frac{1}{6}"),
    text(
      "Prodotto e divisione: trova prima il segno con la regola dei segni. Poi lavora con le frazioni senza segno."
    ),
    formula(
      "\\left(-\\frac{2}{3}\\right) \\cdot \\left(-\\frac{3}{4}\\right) = +\\frac{6}{12} = \\frac{1}{2}"
    ),
    text(
      "L’errore tipico: in −1/2 + 1/3 il meno vale solo per la prima frazione. Non è −(1/2 + 1/3)."
    ),
  ],
  misconceptions: [
    {
      answer: (-1 + 1) / 2,
      description: "Applichi il meno della prima frazione a tutta la somma",
      id: MENO_SU_TUTTO,
      note: "Il meno davanti riguarda solo la prima frazione. −1/2 + 1/2 = 0: togli una metà e la rimetti. Non è −(1/2 + 1/2) = −1.",
      question: "Quanto fa −1/2 + 1/2?",
    },
  ],
  needs: [
    SOMMA,
    DIVISIONE,
    "mat.z.somma-algebrica",
    "mat.z.prodotto",
    "mat.z.divisione",
  ],
  problems: listed([
    compute(
      rawFraction(3, -5),
      "Riscrivi con il segno sul numeratore e il denominatore positivo."
    ),
    compute(
      rawFraction(-10, -15),
      "Riscrivi ridotta, con il segno sul numeratore e il denominatore positivo."
    ),
    minusFirst([1, 4], [3, 4]),
    compute(times(frac(-2, 3), frac(1, 5)), SIGNED),
    compute(minus(frac(1, 3), frac(1, 2)), SIGNED),
    minusFirst([1, 2], [1, 5]),
    compute(times(frac(-3, 4), round(frac(-2, 9))), SIGNED),
    compute(over(frac(-5, 6), frac(2, 3)), SIGNED),
    compute(minus(frac(-1, 2), frac(2, 3)), SIGNED),
    compute(minus(frac(3, 8), round(frac(-1, 6))), SIGNED),
    compute(over(frac(-4, 9), round(frac(-8, 3))), SIGNED),
    compute(minus(plus(frac(-2, 3), frac(3, 4)), frac(5, 6)), SIGNED),
    compute(
      minus(minus(frac(-7, 10), round(frac(-4, 15))), frac(1, 6)),
      SIGNED
    ),
    compute(
      over(times(round(frac(-3, 5)), frac(10, 9)), round(frac(-4, 3))),
      SIGNED
    ),
  ]),
  title: "Frazioni negative",
  unit: UNIT,
});

/** A positive fraction in brackets raised to a power, with the slip of raising only the numerator. */
const powerTask = (top: number, bottom: number, exponent: number): Task =>
  compute(raised(round(frac(top, bottom)), exponent), SIGNED, {
    misconceptionId: SOLO_NUMERATORE,
    wrong: fraction(top ** exponent, bottom),
  });

const potenze = skill({
  contains: [
    [PRODOTTO, 0.5],
    ["mat.z.potenze", 0.5],
  ],
  example: {
    prompt: [formula("\\left(-\\frac{2}{5}\\right)^{3}")],
    steps: [
      [
        text(
          "Prima il segno: base negativa ed esponente dispari, risultato negativo."
        ),
      ],
      [
        text("Eleva il numeratore e il denominatore."),
        formula("2^{3} = 8 \\qquad 5^{3} = 125"),
      ],
      [text("Metti insieme."), formula("-\\frac{8}{125}")],
    ],
  },
  id: POTENZE,
  lesson: [
    text(
      "La potenza di una frazione è la frazione moltiplicata per se stessa più volte."
    ),
    formula(
      "\\left(\\frac{2}{3}\\right)^{2} = \\frac{2}{3} \\cdot \\frac{2}{3} = \\frac{4}{9}"
    ),
    text("Regola. Si eleva il numeratore e si eleva il denominatore."),
    formula(
      "\\left(\\frac{a}{b}\\right)^{n} = \\frac{a^{n}}{b^{n}} \\qquad \\left(\\frac{1}{2}\\right)^{3} = \\frac{1}{8}"
    ),
    text(
      "Le parentesi contano. Senza parentesi l’esponente riguarda solo il numero a cui è attaccato. L’errore tipico è elevare solo il numeratore."
    ),
    formula(
      "\\frac{2^{2}}{3} = \\frac{4}{3} \\qquad \\left(\\frac{2}{3}\\right)^{2} = \\frac{4}{9}"
    ),
    text(
      "Base negativa: esponente pari, risultato positivo. Esponente dispari, risultato negativo."
    ),
    formula(
      "\\left(-\\frac{1}{2}\\right)^{2} = \\frac{1}{4} \\qquad \\left(-\\frac{1}{2}\\right)^{3} = -\\frac{1}{8}"
    ),
    text(
      "Se il meno sta fuori dalla parentesi, resta fuori: −(1/2)² = −1/4. Prima la potenza, poi il segno."
    ),
  ],
  misconceptions: [
    {
      answer: 3 ** 2,
      description:
        "Elevi a potenza solo il numeratore e lasci il denominatore com’era",
      id: SOLO_NUMERATORE,
      note: "L’esponente fuori dalla parentesi vale per tutta la frazione. (1/3)² = 1/3 · 1/3 = 1/9.",
      question:
        "(1/3)² è una frazione con numeratore 1. Qual è il denominatore?",
    },
  ],
  needs: [PRODOTTO, NEGATIVE, "mat.z.potenze"],
  problems: listed([
    powerTask(1, 2, 2),
    powerTask(3, 4, 2),
    powerTask(1, 3, 3),
    compute(raised(round(frac(-1, 3)), 2), SIGNED),
    powerTask(3, 2, 3),
    compute(raised(round(frac(-2, 3)), 3), SIGNED),
    compute({ tex: "\\frac{3^{2}}{5}", value: fraction(3 ** 2, 5) }, SIGNED),
    powerTask(1, 2, 5),
    compute(opposite(raised(round(frac(3, 4)), 2)), SIGNED),
    compute(raised(round(frac(-1, 10)), 3), SIGNED),
    compute(raised(round(rawFraction(4, 6)), 2), SIGNED),
    compute(raised(round(mixed(2, 1, 2)), 2), SIGNED),
    compute(raised(round(frac(-2, 3)), 4), SIGNED),
    compute(opposite(raised(round(frac(-3, 5)), 3)), SIGNED),
  ]),
  title: "Potenze di frazioni",
  unit: UNIT,
});

const half = frac(1, 2);

const espressioni = skill({
  contains: [
    [SOMMA, 0.8],
    [DIVISIONE, 0.8],
    [NEGATIVE, 0.5],
    [POTENZE, 0.5],
  ],
  example: {
    prompt: [
      formula(
        "\\left(\\frac{3}{4} - \\frac{1}{6}\\right) \\div \\left(\\frac{1}{2} + \\frac{2}{3}\\right)"
      ),
    ],
    steps: [
      [
        text("Prima parentesi, denominatore 12."),
        formula("\\frac{9}{12} - \\frac{2}{12} = \\frac{7}{12}"),
      ],
      [
        text("Seconda parentesi, denominatore 6."),
        formula("\\frac{3}{6} + \\frac{4}{6} = \\frac{7}{6}"),
      ],
      [
        text("Ora la divisione: capovolgi la seconda e semplifica in croce."),
        formula(
          "\\frac{7}{12} \\div \\frac{7}{6} = \\frac{7}{12} \\cdot \\frac{6}{7} = \\frac{1}{2}"
        ),
      ],
    ],
  },
  id: ESPRESSIONI,
  lesson: [
    text(
      "Con le frazioni l’ordine delle operazioni è quello che conosci: parentesi, potenze, moltiplicazioni e divisioni, addizioni e sottrazioni."
    ),
    text(
      "Lavora un passo alla volta e riscrivi tutta l’espressione a ogni passo. Riduci ogni risultato intermedio: i numeri restano piccoli."
    ),
    formula(
      "\\frac{1}{2} + \\frac{1}{3} \\cdot \\frac{3}{4} = \\frac{1}{2} + \\frac{1}{4} = \\frac{3}{4}"
    ),
    text(
      "Qui la moltiplicazione viene prima della somma, anche se è scritta dopo."
    ),
    formula(
      "\\left(\\frac{1}{2} + \\frac{1}{3}\\right) \\cdot \\frac{3}{4} = \\frac{5}{6} \\cdot \\frac{3}{4} = \\frac{5}{8}"
    ),
    text("Con le parentesi si calcola prima la somma. Il risultato cambia."),
    text(
      "Il denominatore comune serve solo per somme e sottrazioni. Nei prodotti e nelle divisioni semplifica in croce."
    ),
    text(
      "Controlla il segno a ogni passo. Scrivi il risultato finale ridotto, con il segno sul numeratore."
    ),
  ],
  needs: [POTENZE, "mat.z.espressioni"],
  problems: listed(
    [
      plus(half, times(half, frac(1, 3))),
      plus(times(frac(2, 3), frac(3, 4)), frac(1, 4)),
      times(round(plus(half, frac(1, 4))), frac(2, 3)),
      minus(whole(1), times(frac(1, 3), frac(3, 5))),
      over(frac(3, 5), round(plus(half, frac(2, 5)))),
      plus(raised(round(half), 2), frac(3, 8)),
      over(round(minus(frac(2, 3), half)), frac(5, 6)),
      minus(half, times(frac(3, 4), round(plus(frac(2, 3), frac(2, 9))))),
      minus(
        times(raised(round(minus(whole(1), frac(1, 3))), 2), frac(9, 8)),
        frac(1, 4)
      ),
      over(
        round(minus(frac(3, 4), frac(5, 6))),
        round(minus(frac(1, 3), half))
      ),
      over(
        square(
          minus(times(round(plus(half, frac(1, 3))), frac(6, 5)), frac(1, 4))
        ),
        frac(3, 8)
      ),
      plus(
        raised(round(frac(-1, 2)), 3),
        over(
          raised(round(minus(frac(2, 3), frac(1, 6))), 2),
          round(plus(whole(1), half))
        )
      ),
      over(
        curly(
          minus(
            whole(2),
            square(
              plus(
                times(
                  round(minus(frac(3, 4), half)),
                  round(plus(whole(1), frac(1, 3)))
                ),
                frac(1, 6)
              )
            )
          )
        ),
        raised(round(minus(whole(1), frac(1, 4))), 2)
      ),
    ].map((term) => compute(term, SIGNED))
  ),
  title: "Espressioni con le frazioni",
  unit: UNIT,
});

const partOf = (top: number, bottom: number, amount: number): number =>
  (amount / bottom) * top;

/** The trap of stopping after the division by the denominator. */
const onlyDivided = (top: number, bottom: number, amount: number) =>
  trapOf(top === 1 ? undefined : amount / bottom, SOLO_DIVISIONE);

const fractionOf = (top: number, bottom: number, amount: number): Task => ({
  prompt: [
    text("Calcola la frazione della quantità."),
    formula(`${fractionTex(top, bottom)} \\text{ di } ${amount}`),
  ],
  steps: [
    ask(
      "Risultato",
      partOf(top, bottom, amount),
      onlyDivided(top, bottom, amount)
    ),
  ],
});

const fractionOfStory = (
  top: number,
  bottom: number,
  amount: number,
  tell: (part: string, amount: number) => string,
  label: string
): Task => ({
  prompt: [text(tell(`${top}/${bottom}`, amount))],
  steps: [
    ask(label, partOf(top, bottom, amount), onlyDivided(top, bottom, amount)),
  ],
});

const fractionOfFraction = (first: Pair, second: Pair): Task =>
  fractionTask(
    "Calcola la frazione della frazione e riduci ai minimi termini.",
    `${termOf(first).tex} \\text{ di } ${termOf(second).tex}`,
    multiply(termOf(first).value, termOf(second).value)
  );

const whichFraction = (part: number, total: number): Task => ({
  prompt: [
    text(
      `Che frazione di ${total} è ${part}? Scrivila ridotta ai minimi termini.`
    ),
  ],
  steps: askFraction(fraction(part, total)),
});

const frazioneDi = skill({
  contains: [[PRODOTTO, 0.5]],
  example: {
    prompt: [text("Quanto valgono i 5/8 di 72 euro?")],
    steps: [
      [
        text("Dividi per il denominatore: trovi un ottavo."),
        formula("72 \\div 8 = 9"),
      ],
      [
        text("Moltiplica per il numeratore: trovi cinque ottavi."),
        formula("9 \\cdot 5 = 45"),
      ],
      [text("I 5/8 di 72 euro sono 45 euro.")],
    ],
  },
  id: FRAZIONE_DI,
  lesson: [
    text("«I 3/4 di 20» vuol dire: dividi 20 in 4 parti uguali e prendine 3."),
    formula("20 \\div 4 = 5 \\qquad 5 \\cdot 3 = 15"),
    text(
      "Regola. Dividi la quantità per il denominatore, poi moltiplica per il numeratore."
    ),
    text("La parola «di» corrisponde a una moltiplicazione."),
    formula(
      "\\frac{3}{4} \\text{ di } 20 = \\frac{3}{4} \\cdot 20 = \\frac{60}{4} = 15"
    ),
    text(
      "L’errore tipico è fermarsi alla divisione. 20 ÷ 4 = 5 è un solo quarto: i tre quarti sono 15."
    ),
    text(
      "Vale anche per la frazione di una frazione. «La metà di 2/3» è 1/2 · 2/3 = 1/3."
    ),
    text(
      "Domanda inversa: che frazione di 20 è 15? Metti la parte sopra e il tutto sotto, poi riduci: 15/20 = 3/4."
    ),
    text(
      "Con le unità di misura passa prima all’unità più piccola. I 2/3 di un’ora sono i 2/3 di 60 minuti: 40 minuti."
    ),
  ],
  misconceptions: [
    {
      answer: (12 / 3) * 2,
      description:
        "Dividi per il denominatore e ti fermi, senza moltiplicare per il numeratore",
      id: SOLO_DIVISIONE,
      note: "La divisione dà una sola parte. 12 ÷ 3 = 4 è un terzo. I due terzi sono 4 · 2 = 8.",
      question: "Quanto valgono i 2/3 di 12?",
    },
  ],
  needs: [PRODOTTO],
  problems: listed([
    fractionOf(1, 2, 10),
    fractionOf(1, 3, 12),
    fractionOf(3, 4, 12),
    fractionOf(2, 5, 30),
    fractionOfStory(
      5,
      6,
      24,
      (part, amount) =>
        `Una classe ha ${amount} studenti. I ${part} sono presenti. Quanti studenti sono presenti?`,
      "Studenti presenti"
    ),
    fractionOf(7, 10, 150),
    whichFraction(18, 24),
    fractionOfStory(
      3,
      4,
      60,
      (part, amount) =>
        `Un’ora ha ${amount} minuti. Quanti minuti sono i ${part} di un’ora?`,
      "Minuti"
    ),
    fractionOfFraction([2, 3], [3, 5]),
    fractionOf(5, 4, 36),
    whichFraction(36, 60),
    fractionOfStory(
      3,
      8,
      480,
      (part, amount) =>
        `Un televisore costa ${amount} euro. Paghi subito i ${part} del prezzo. Quanti euro paghi subito?`,
      "Euro pagati subito"
    ),
    fractionOfFraction([3, 4], [8, 9]),
    fractionOfStory(
      7,
      20,
      3 * 100,
      (part, amount) =>
        `Quanti centimetri sono i ${part} di ${amount / 100} metri? Un metro è 100 centimetri.`,
      "Centimetri"
    ),
  ]),
  title: "La frazione di una quantità",
  unit: UNIT,
});

const slash = ([top, bottom]: Pair): string => `${top}/${bottom}`;

/** What is left of 1 after taking away the fractions of the list. */
const restOf = (parts: readonly Pair[]): Fraction => {
  let rest = fraction(1, 1);

  for (const [top, bottom] of parts) {
    rest = subtract(rest, fraction(top, bottom));
  }

  return rest;
};

/** The whole number a fraction of an amount is worth. */
const amountOf = (part: Fraction, amount: number): number =>
  (amount * part.top) / part.bottom;

/** Direct problem: a total, the fraction used, and the amount left. */
const leftAfter = (
  total: number,
  used: Pair,
  tell: (total: number, used: string) => string,
  label: string
): Task => ({
  prompt: [text(tell(total, slash(used)))],
  steps: [ask(label, amountOf(restOf([used]), total))],
});

/** Inverse problem: a known part, the fraction it is, and the total. */
const totalFrom = (
  part: number,
  share: Pair,
  tell: (part: number, share: string) => string,
  label: string
): Task => ({
  prompt: [text(tell(part, slash(share)))],
  steps: [ask(label, amountOf(flipped(fraction(share[0], share[1])), part))],
});

/** Two fractions of the same whole are used: which fraction is left. */
const fractionLeft = (
  first: Pair,
  second: Pair,
  tell: (first: string, second: string) => string
): Task => ({
  prompt: [text(tell(slash(first), slash(second)))],
  steps: askFraction(restOf([first, second])),
});

/** A fraction of the total goes, then a fraction of what is left. */
const twoRounds = (
  total: number,
  first: Pair,
  second: Pair,
  tell: (total: number, first: string, second: string) => string,
  label: string
): Task => {
  const kept = multiply(restOf([first]), restOf([second]));

  return {
    prompt: [text(tell(total, slash(first), slash(second)))],
    steps: [
      ask(
        label,
        amountOf(kept, total),
        trapOf(amountOf(restOf([first, second]), total), SUL_TOTALE)
      ),
    ],
  };
};

/** The amount left is known, after one or two fractions of the total went: find the total. */
const totalFromRest = (
  left: number,
  used: readonly Pair[],
  tell: (left: number, used: readonly string[]) => string,
  label: string
): Task => ({
  prompt: [text(tell(left, used.map(slash)))],
  steps: [ask(label, amountOf(flipped(restOf(used)), left))],
});

/** Two taps fill the same tank: the time they take together, in the unit given by `scale`. */
const together = (
  first: number,
  second: number,
  scale: number,
  tell: (first: number, second: number) => string,
  label: string
): Task => ({
  prompt: [text(tell(first, second))],
  steps: [
    ask(
      label,
      amountOf(flipped(add(fraction(1, first), fraction(1, second))), scale)
    ),
  ],
});

/** The amount left is known after two rounds: find the total. */
const totalFromTwoRounds = (
  left: number,
  first: Pair,
  second: Pair,
  tell: (left: number, first: string, second: string) => string,
  label: string
): Task => {
  const kept = multiply(restOf([first]), restOf([second]));

  return {
    prompt: [text(tell(left, slash(first), slash(second)))],
    steps: [
      ask("Numeratore della frazione che resta", kept.top),
      ask("Denominatore della frazione che resta", kept.bottom),
      ask(label, amountOf(flipped(kept), left)),
    ],
  };
};

const problemi = skill({
  contains: [
    [FRAZIONE_DI, 0.8],
    [SOMMA, 0.5],
    [DIVISIONE, 0.3],
  ],
  example: {
    prompt: [
      text(
        "Marta ha letto i 2/5 di un libro. Le restano 90 pagine. Quante pagine ha il libro?"
      ),
    ],
    steps: [
      [
        text("Trova la frazione che resta."),
        formula("1 - \\frac{2}{5} = \\frac{3}{5}"),
      ],
      [
        text("I 3/5 del libro sono 90 pagine. Un quinto è 90 ÷ 3."),
        formula("90 \\div 3 = 30"),
      ],
      [text("Il libro intero è 5 quinti."), formula("30 \\cdot 5 = 150")],
    ],
  },
  id: PROBLEMI,
  lesson: [
    text(
      "Nei problemi con le frazioni l’intero, cioè il tutto, vale 1. Se ne usi 2/5, ne restano 3/5."
    ),
    formula("1 - \\frac{2}{5} = \\frac{5}{5} - \\frac{2}{5} = \\frac{3}{5}"),
    text(
      "Problema diretto: conosci il totale e cerchi una parte. Calcola la frazione del totale. I 2/5 di 60 sono 24."
    ),
    text(
      "Problema inverso: conosci una parte e cerchi il totale. Dividi la parte per il numeratore: trovi una sola fetta. Poi moltiplica per il denominatore."
    ),
    formula(
      "\\frac{3}{5} \\text{ del totale} = 12 \\qquad 12 \\div 3 = 4 \\qquad 4 \\cdot 5 = 20"
    ),
    text(
      "È lo stesso che dividere la parte per la frazione: 12 ÷ 3/5 = 12 · 5/3 = 20."
    ),
    text(
      "Frazioni una dopo l’altra: «spendi 1/3, poi 1/4 di quello che resta». La seconda frazione si calcola sul resto, non sul totale di partenza."
    ),
    text(
      "Lavori insieme: un rubinetto che riempie una vasca in 3 ore ne riempie 1/3 in un’ora. Somma le parti riempite in un’ora, poi prendi il reciproco."
    ),
    text(
      "Controllo: una parte è sempre più piccola del totale. Se trovi il contrario, hai scambiato problema diretto e inverso."
    ),
  ],
  misconceptions: [
    {
      answer: 60 * (1 / 2) * (2 / 3),
      description:
        "Calcoli la seconda frazione sul totale di partenza, invece che su quello che resta",
      id: SUL_TOTALE,
      note: "Dopo la prima spesa restano 30 euro. Un terzo di 30 è 10, quindi restano 20 euro. Un terzo di 60 sarebbe sbagliato.",
      question:
        "Hai 60 euro. Ne spendi 1/2, poi spendi 1/3 di quello che resta. Quanti euro ti restano?",
    },
  ],
  needs: [FRAZIONE_DI, DIVISIONE, SOMMA],
  problems: listed([
    leftAfter(
      20,
      [1, 4],
      (total, used) =>
        `Hai ${total} euro e ne spendi ${used}. Quanti euro ti restano?`,
      "Euro rimasti"
    ),
    fractionLeft(
      [1, 4],
      [1, 2],
      (first, second) =>
        `Mangi ${first} di una torta. Un amico ne mangia ${second}. Che frazione della torta resta? Scrivila ridotta.`
    ),
    totalFrom(
      16,
      [2, 3],
      (part, share) =>
        `I ${share} degli studenti di una classe sono ${part} studenti. Quanti studenti ha la classe?`,
      "Studenti della classe"
    ),
    leftAfter(
      240,
      [5, 8],
      (total, used) =>
        `Un viaggio è lungo ${total} km. Hai già percorso i ${used} del viaggio. Quanti km mancano?`,
      "Km che mancano"
    ),
    fractionLeft(
      [1, 3],
      [2, 5],
      (first, second) =>
        `In un orto ${first} del terreno è a pomodori e ${second} è a insalata. Il resto è libero. Che frazione del terreno è libera? Scrivila ridotta.`
    ),
    totalFrom(
      45,
      [3, 7],
      (part, share) =>
        `I ${share} di un serbatoio sono ${part} litri. Quanti litri contiene il serbatoio pieno?`,
      "Litri del serbatoio pieno"
    ),
    totalFromRest(
      100,
      [[3, 8]],
      (left, used) =>
        `Hai letto i ${used[0] ?? ""} di un libro. Ti mancano ${left} pagine. Quante pagine ha il libro?`,
      "Pagine del libro"
    ),
    twoRounds(
      120,
      [1, 3],
      [1, 4],
      (total, first, second) =>
        `Hai ${total} euro. Spendi ${first} per una giacca. Poi spendi ${second} di quello che resta per un libro. Quanti euro ti restano?`,
      "Euro rimasti"
    ),
    together(
      3,
      6,
      1,
      (first, second) =>
        `Un rubinetto riempie una vasca in ${first} ore. Un secondo rubinetto la riempie in ${second} ore. In quante ore la riempiono insieme?`,
      "Ore"
    ),
    totalFromRest(
      28,
      [
        [2, 5],
        [1, 3],
      ],
      (left, used) =>
        `Un ciclista percorre i ${used[0] ?? ""} della strada la mattina e ${used[1] ?? ""} della strada il pomeriggio. Gli mancano ${left} km. Quanti km è lunga la strada?`,
      "Km della strada"
    ),
    twoRounds(
      900,
      [2, 5],
      [5, 9],
      (total, first, second) =>
        `Un serbatoio contiene ${total} litri. Il primo giorno si consumano i ${first}. Il secondo giorno si consumano i ${second} di quello che resta. Quanti litri restano?`,
      "Litri rimasti"
    ),
    together(
      2,
      3,
      60,
      (first, second) =>
        `Una pompa svuota una cisterna in ${first} ore. Una seconda pompa la svuota in ${second} ore. In quanti minuti la svuotano insieme?`,
      "Minuti"
    ),
    totalFromTwoRounds(
      810,
      [1, 4],
      [2, 5],
      (left, first, second) =>
        `Spendi ${first} dello stipendio per l’affitto. Poi spendi i ${second} di quello che resta per la spesa. Ti restano ${left} euro. Quanto è lo stipendio?`,
      "Euro di stipendio"
    ),
  ]),
  title: "Problemi con le frazioni",
  unit: UNIT,
});

export const frazioni = [
  concetto,
  equivalenti,
  semplificare,
  confrontoSemplice,
  denominatoreComune,
  confronto,
  sommaStesso,
  somma,
  interi,
  prodotto,
  semplificazioneIncrociata,
  reciproco,
  divisione,
  negative,
  potenze,
  espressioni,
  frazioneDi,
  problemi,
];
