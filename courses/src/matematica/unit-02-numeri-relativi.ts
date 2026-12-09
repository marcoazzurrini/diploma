import type { ProblemSpec } from "./build.ts";
import {
  ask,
  bracketed,
  formula,
  productOf,
  ramp,
  skill,
  text,
} from "./build.ts";

/**
 * Unit 2: signed whole numbers. It assumes unit 1 and builds the number line,
 * the absolute value, the four operations with signs, powers with a negative
 * base and the full order of operations.
 */

const UNIT = "Numeri relativi";

const ORDINE_PRODOTTO = "mat.n.ordine-prodotto";
const ORDINE_PARENTESI = "mat.n.ordine-parentesi";
const POTENZE_NATURALI = "mat.n.potenze";
const ORDINE_POTENZE = "mat.n.ordine-potenze";

const RETTA = "mat.z.retta";
const VALORE_ASSOLUTO = "mat.z.valore-assoluto";
const SOMMA = "mat.z.somma";
const SOTTRAZIONE = "mat.z.sottrazione";
const SOMMA_ALGEBRICA = "mat.z.somma-algebrica";
const PRODOTTO = "mat.z.prodotto";
const DIVISIONE = "mat.z.divisione";
const POTENZE = "mat.z.potenze";
const ESPRESSIONI = "mat.z.espressioni";
const PROBLEMI = "mat.z.problemi";

const CONFRONTO_CIFRE = "mat.z.retta.cifre";
const ASSOLUTO_CAMBIA = "mat.z.valore-assoluto.cambia";
const SOMMA_ASSOLUTI = "mat.z.somma.assoluti";
const MENO_IGNORATO = "mat.z.sottrazione.meno-ignorato";
const VERSO_ZERO = "mat.z.sottrazione.verso-zero";
const PRIMO_SEGNO = "mat.z.somma-algebrica.primo-segno";
const MENO_PER_MENO = "mat.z.prodotto.meno-per-meno";
const MENO_DIVISO_MENO = "mat.z.divisione.meno-diviso-meno";
const SENZA_PARENTESI = "mat.z.potenze.senza-parentesi";
const SEMPRE_NEGATIVA = "mat.z.potenze.sempre-negativa";
const SEGNI_NELLA_SOMMA = "mat.z.espressioni.segni-nella-somma";
const QUADRATO_DEL_MENO = "mat.z.espressioni.quadrato-del-meno";

type Task = Omit<ProblemSpec, "difficulty">;

/** A number as it is written inside a sentence, with the typographic minus. */
const spoken = (value: number): string =>
  value < 0 ? `−${-value}` : String(value);

const opposite = (value: number): number => -value;

/** Removes the sign of a zero, which a product with a negative factor can carry. */
const unsigned = (value: number): number => (value === 0 ? 0 : value);

/** The trap of a step, when both the wrong value and its misconception exist. */
const trapOf = (value?: number, misconceptionId?: string) =>
  value === undefined || misconceptionId === undefined
    ? {}
    : { trap: { misconceptionId, value } };

/** An expression as it is printed, its value and the value a typical slip gives. */
interface Expression {
  readonly tex: string;
  readonly value: number;
  readonly slip?: number | undefined;
  /** The misconception behind the slip, when it is not the table's own. */
  readonly slipId?: string;
}

const compute = (entry: Expression, misconceptionId?: string): Task => ({
  prompt: [text("Calcola."), formula(entry.tex)],
  steps: [
    ask(
      "Risultato",
      entry.value,
      trapOf(entry.slip, entry.slipId ?? misconceptionId)
    ),
  ],
});

const expressions = (
  entries: readonly Expression[],
  misconceptionId?: string
) => ramp(entries, (entry) => compute(entry, misconceptionId));

/** The entry of a list that a ranking puts first. */
const pick = (
  values: readonly number[],
  better: (candidate: number, best: number) => boolean
): number => {
  let best = values[0] ?? 0;

  for (const value of values) {
    if (better(value, best)) {
      best = value;
    }
  }

  return best;
};

const listed = (values: readonly number[]): string => values.join(" \\qquad ");

const largest = (values: readonly number[]): Task => ({
  prompt: [text("Qual è il numero più grande?"), formula(listed(values))],
  steps: [
    ask("Il più grande", Math.max(...values), {
      trap: {
        misconceptionId: CONFRONTO_CIFRE,
        value: pick(
          values,
          (candidate, best) => Math.abs(candidate) > Math.abs(best)
        ),
      },
    }),
  ],
});

const smallest = (values: readonly number[]): Task => ({
  prompt: [text("Qual è il numero più piccolo?"), formula(listed(values))],
  steps: [
    ask("Il più piccolo", Math.min(...values), {
      trap: {
        misconceptionId: CONFRONTO_CIFRE,
        value: pick(
          values,
          (candidate, best) => Math.abs(candidate) < Math.abs(best)
        ),
      },
    }),
  ],
});

const following = (value: number): Task => ({
  prompt: [
    text(
      `Sulla retta dei numeri, quale numero intero viene subito dopo ${spoken(value)}?`
    ),
  ],
  steps: [
    ask(
      "Numero successivo",
      value + 1,
      trapOf(value < 0 ? value - 1 : undefined, CONFRONTO_CIFRE)
    ),
  ],
});

const preceding = (value: number): Task => ({
  prompt: [
    text(
      `Sulla retta dei numeri, quale numero intero viene subito prima di ${spoken(value)}?`
    ),
  ],
  steps: [
    ask(
      "Numero precedente",
      value - 1,
      trapOf(value < 0 ? value + 1 : undefined, CONFRONTO_CIFRE)
    ),
  ],
});

const between = (low: number, high: number): Task => ({
  prompt: [
    text(
      `Quanti numeri interi ci sono tra ${spoken(low)} e ${spoken(high)}? Non contare ${spoken(low)} e ${spoken(high)}.`
    ),
  ],
  steps: [ask("Quanti sono", high - low - 1)],
});

const below = (values: readonly number[], bound: number): Task => ({
  prompt: [
    text(`Quanti di questi numeri sono minori di ${spoken(bound)}?`),
    formula(listed(values)),
  ],
  steps: [ask("Quanti sono", values.filter((value) => value < bound).length)],
});

const retta = skill({
  after: [ORDINE_PRODOTTO],
  example: {
    prompt: [
      text("Scrivi questi numeri dal più piccolo al più grande."),
      formula("2 \\qquad -6 \\qquad -1 \\qquad 0"),
    ],
    steps: [
      [
        text(
          "I negativi stanno a sinistra dello zero. Tra −6 e −1 è più a sinistra −6, perché è più lontano dallo zero."
        ),
        formula("-6 < -1"),
      ],
      [
        text("Poi viene lo zero, e per ultimo il numero positivo."),
        formula("-6 < -1 < 0 < 2"),
      ],
    ],
  },
  id: RETTA,
  lesson: [
    text(
      "Finora hai usato i numeri naturali: 0, 1, 2, 3… Con loro non puoi fare 3 − 5. Servono numeri che stanno sotto lo zero."
    ),
    text(
      "Un numero negativo si scrive con il segno meno davanti: −1, −2, −3… Esempio: −5 gradi è una temperatura 5 gradi sotto zero."
    ),
    text(
      "I numeri sopra lo zero si dicono positivi. Puoi scriverli anche con il più: +4 è lo stesso numero di 4. Lo zero non è né positivo né negativo. Tutti insieme si chiamano numeri interi relativi."
    ),
    text(
      "Qui il meno è il segno del numero: fa parte del numero stesso. Non è una sottrazione, perché davanti non c’è un altro numero da cui togliere."
    ),
    text(
      "Metti i numeri su una retta. Lo zero sta in mezzo, i positivi a destra, i negativi a sinistra."
    ),
    formula(
      "\\ldots \\quad -3 \\quad -2 \\quad -1 \\quad 0 \\quad +1 \\quad +2 \\quad +3 \\quad \\ldots"
    ),
    text(
      "Regola del confronto: tra due numeri è più grande quello che sta più a destra. Quindi ogni negativo è minore dello zero e di ogni positivo. Il segno < si legge «è minore di»."
    ),
    formula("-7 < -3 \\qquad -3 < 0 \\qquad -3 < 2"),
    text(
      "L’errore tipico è guardare solo le cifre. 7 è più grande di 3, ma −7 è più piccolo di −3: sta più a sinistra."
    ),
  ],
  misconceptions: [
    {
      answer: -5,
      description:
        "Confronti i numeri negativi guardando solo le cifre, come se fossero positivi",
      id: CONFRONTO_CIFRE,
      note: "Tra due negativi è più grande quello più vicino allo zero. −5 sta a destra di −8, quindi −5 è il più grande.",
      question: "Qual è il più grande tra −8 e −5?",
    },
  ],
  problems: ramp(
    [
      largest([3, -2]),
      smallest([-4, 1]),
      following(-5),
      largest([-7, -3]),
      preceding(-1),
      smallest([-6, -9]),
      between(-3, 2),
      largest([-12, -15, -9]),
      preceding(-10),
      smallest([2, -4, 5, -1]),
      below([-5, 3, -1, 0, -8, -2], -2),
      between(-12, -4),
      largest([-20, -17, -25, -31]),
      below([-10, -14, -7, -21, -13, -9], -12),
    ],
    (entry) => entry
  ),
  title: "I numeri negativi sulla retta e il confronto",
  unit: UNIT,
});

const absolute = (value: number): Task => ({
  prompt: [text("Calcola il valore assoluto."), formula(`|${value}|`)],
  steps: [
    ask(
      "Risultato",
      Math.abs(value),
      trapOf(value > 0 ? -value : undefined, ASSOLUTO_CAMBIA)
    ),
  ],
});

const oppositeOf = (value: number): Task => ({
  prompt: [text(`Qual è l’opposto di ${spoken(value)}?`)],
  steps: [ask("Opposto", opposite(value))],
});

const negativeWith = (distance: number): Task => ({
  prompt: [text(`Quale numero negativo ha valore assoluto ${distance}?`)],
  steps: [ask("Numero", -distance)],
});

const closerThan = (bound: number): Task => ({
  prompt: [
    text(`Quanti numeri interi hanno valore assoluto minore di ${bound}?`),
  ],
  steps: [ask("Quanti sono", 2 * bound - 1)],
});

const oppositesApart = (gap: number): Task => ({
  prompt: [
    text(
      `Due numeri opposti distano ${gap} passi l’uno dall’altro sulla retta. Qual è quello positivo?`
    ),
  ],
  steps: [ask("Numero positivo", gap / 2)],
});

const valoreAssoluto = skill({
  example: {
    prompt: [text("Trova il valore assoluto e l’opposto di −12.")],
    steps: [
      [
        text("Sulla retta −12 dista 12 passi dallo zero."),
        formula("|-12| = 12"),
      ],
      [
        text(
          "L’opposto ha lo stesso valore assoluto e l’altro segno. Si scrive con un meno davanti alla parentesi."
        ),
        formula("-(-12) = 12"),
      ],
      [
        text(
          "Qui i due risultati sono uguali, perché −12 è negativo. Per 12 sarebbero diversi."
        ),
        formula("|12| = 12 \\qquad -(12) = -12"),
      ],
    ],
  },
  id: VALORE_ASSOLUTO,
  lesson: [
    text(
      "Il valore assoluto di un numero è la sua distanza dallo zero sulla retta. Una distanza non è mai negativa."
    ),
    formula("|-5| = 5 \\qquad |5| = 5 \\qquad |0| = 0"),
    text(
      "Si scrive mettendo il numero tra due barre verticali. In pratica: togli il segno e tieni le cifre."
    ),
    text(
      "Due numeri sono opposti se hanno lo stesso valore assoluto e segno diverso. L’opposto di 5 è −5. L’opposto di −5 è 5. L’opposto di 0 è 0."
    ),
    text(
      "Per scrivere l’opposto metti un meno davanti. Se il numero è già negativo servono le parentesi, per non scrivere due meno attaccati."
    ),
    formula("-(-5) = 5"),
    text(
      "Ora il confronto tra negativi si dice così: tra due numeri negativi è più grande quello con il valore assoluto più piccolo."
    ),
    text(
      "Errore tipico: pensare che il valore assoluto cambi il segno. Non lo cambia: lo toglie. Il valore assoluto di 6 è 6, non −6."
    ),
  ],
  misconceptions: [
    {
      answer: 6,
      description:
        "Tratti il valore assoluto come un cambio di segno, e a un numero positivo metti il meno",
      id: ASSOLUTO_CAMBIA,
      note: "Il valore assoluto è una distanza dallo zero: non è mai negativo. Un numero positivo resta com’è.",
      question: "Quanto vale il valore assoluto di 6?",
    },
  ],
  needs: [RETTA],
  problems: ramp(
    [
      absolute(-7),
      absolute(4),
      oppositeOf(6),
      oppositeOf(-9),
      absolute(-15),
      compute({ tex: "-(-8)", value: opposite(-8) }),
      absolute(23),
      compute({
        tex: "|-3| + |-5|",
        value: Math.abs(-3) + Math.abs(-5),
      }),
      negativeWith(14),
      compute({ tex: "-|-4|", value: opposite(Math.abs(-4)) }),
      compute({
        tex: "|-12| - |7|",
        value: Math.abs(-12) - Math.abs(7),
      }),
      closerThan(4),
      oppositesApart(18),
      compute({
        tex: "-(-|-6|)",
        value: opposite(opposite(Math.abs(-6))),
      }),
    ],
    (entry) => entry
  ),
  title: "Valore assoluto e opposto",
  unit: UNIT,
});

/** What you get by adding the absolute values of two numbers of different sign. */
const absoluteSum = (first: number, second: number): number =>
  (first + second < 0 ? -1 : 1) * (Math.abs(first) + Math.abs(second));

const somma = skill({
  after: [RETTA],
  example: {
    prompt: [formula("-14 + 6")],
    steps: [
      [
        text("I segni sono diversi: sottrai i valori assoluti."),
        formula("14 - 6 = 8"),
      ],
      [
        text(
          "Il valore assoluto più grande è 14, e appartiene a −14. Il risultato è negativo."
        ),
        formula("-14 + 6 = -8"),
      ],
      [
        text(
          "Controllo sulla retta: parti da −14, fai 6 passi a destra e arrivi a −8."
        ),
      ],
    ],
  },
  id: SOMMA,
  lesson: [
    text(
      "Sommare vuol dire spostarsi sulla retta. Parti dal primo numero. Se aggiungi un positivo vai a destra. Se aggiungi un negativo vai a sinistra."
    ),
    formula("-2 + 5 = 3 \\qquad 4 + (-6) = -2"),
    text(
      "Nota la scrittura: un numero negativo dopo un segno di operazione va tra parentesi. Il + è l’operazione. Il − dentro la parentesi è il segno del numero."
    ),
    text(
      "Regola 1, segni uguali. Somma i valori assoluti e tieni il segno comune."
    ),
    formula("-3 + (-5) = -8"),
    text(
      "Regola 2, segni diversi. Sottrai il valore assoluto più piccolo dal più grande. Il segno è quello del numero con il valore assoluto più grande."
    ),
    formula("-8 + 3 = -5 \\qquad 8 + (-3) = 5"),
    text(
      "Due numeri opposti hanno somma zero: 7 + (−7) = 0. Sommare zero non cambia il numero."
    ),
    text(
      "Errore tipico con i segni diversi: sommare lo stesso i valori assoluti. −8 + 3 non fa −11."
    ),
  ],
  misconceptions: [
    {
      answer: -5,
      description:
        "Con due numeri di segno diverso sommi i valori assoluti, invece di sottrarli",
      id: SOMMA_ASSOLUTI,
      note: "Con segni diversi i due spostamenti vanno in versi opposti e in parte si annullano: si sottraggono i valori assoluti. −8 + 3 = −5.",
      question: "Quanto fa −8 + 3?",
    },
  ],
  needs: [VALORE_ASSOLUTO],
  problems: ramp(
    [
      [-2, -3],
      [5, -2],
      [-4, 6],
      [-7, 3],
      [-6, -9],
      [4, -10],
      [-12, 12],
      [-15, 8],
      [-9, 0],
      [23, -40],
      [-37, -25],
      [-48, 19],
      [64, -100],
      [-125, 78],
    ] as const,
    ([first, second]) => ({
      prompt: [
        text("Calcola la somma."),
        formula(`${first} + ${bracketed(second)}`),
      ],
      steps: [
        ask(
          "Risultato",
          first + second,
          trapOf(
            first * second < 0 ? absoluteSum(first, second) : undefined,
            SOMMA_ASSOLUTI
          )
        ),
      ],
    })
  ),
  title: "Addizione di numeri relativi",
  unit: UNIT,
});

/** The misconception that turns `first - second` into `first + second`, if any. */
const subtractionSlip = (first: number, second: number): string | undefined => {
  if (second < 0) {
    return MENO_IGNORATO;
  }

  if (first < 0 && second > 0) {
    return VERSO_ZERO;
  }

  return undefined;
};

const sottrazione = skill({
  contains: [[SOMMA, 0.8]],
  example: {
    prompt: [formula("-7 - (-12)")],
    steps: [
      [
        text("Sottrarre −12 vuol dire sommare il suo opposto, che è 12."),
        formula("-7 - (-12) = -7 + 12"),
      ],
      [
        text(
          "Ora è un’addizione con segni diversi: sottrai i valori assoluti. Il più grande è 12, positivo."
        ),
        formula("12 - 7 = 5"),
      ],
      [text("Il risultato è positivo."), formula("-7 - (-12) = 5")],
    ],
  },
  id: SOTTRAZIONE,
  lesson: [
    text(
      "Sottrarre un numero vuol dire sommare il suo opposto. Così ogni sottrazione diventa un’addizione, che sai già fare."
    ),
    formula("a - b = a + (-b)"),
    formula("3 - 5 = 3 + (-5) = -2"),
    text(
      "Ora anche 3 − 5 ha un risultato. Con i numeri relativi la sottrazione si può fare sempre."
    ),
    text(
      "Sottrarre un negativo vuol dire sommare un positivo. I due meno vicini diventano un più."
    ),
    formula("4 - (-6) = 4 + 6 = 10"),
    text(
      "Attenzione ai due meno. In 4 − (−6) il primo è l’operazione, il secondo è il segno del numero. Chi dimentica il secondo calcola 4 − 6 = −2, che è sbagliato."
    ),
    text(
      "Secondo errore tipico. In −5 − 3 parti da −5 e togli 3: vai ancora più a sinistra. Fa −8, non −2."
    ),
    formula("-5 - 3 = -5 + (-3) = -8"),
  ],
  misconceptions: [
    {
      answer: 9,
      description:
        "Quando sottrai un numero negativo ignori il suo segno e sottrai il valore assoluto",
      id: MENO_IGNORATO,
      note: "Sottrarre un negativo è sommare il suo opposto. 2 − (−7) = 2 + 7 = 9.",
      question: "Quanto fa 2 − (−7)?",
    },
    {
      answer: -8,
      description:
        "Partendo da un numero negativo e sottraendo un positivo ti avvicini allo zero, invece di allontanarti",
      id: VERSO_ZERO,
      note: "Sottrarre un positivo sposta a sinistra. Da −6 togli 2 e arrivi a −8: −6 − 2 = −6 + (−2).",
      question: "Quanto fa −6 − 2?",
    },
  ],
  needs: [SOMMA],
  problems: ramp(
    [
      [2, 6],
      [-2, 4],
      [5, -3],
      [-6, -2],
      [0, 7],
      [-9, 6],
      [10, -10],
      [-4, -11],
      [12, 30],
      [-25, 15],
      [18, -27],
      [-40, -65],
      [-33, 48],
      [-70, -28],
    ] as const,
    ([first, second]) => ({
      prompt: [
        text("Calcola la differenza."),
        formula(`${first} - ${bracketed(second)}`),
      ],
      steps: [
        ask(
          "Risultato",
          first - second,
          trapOf(first + second, subtractionSlip(first, second))
        ),
      ],
    })
  ),
  title: "Sottrazione: sommare l’opposto",
  unit: UNIT,
});

const sommaAlgebrica = skill({
  contains: [
    [SOTTRAZIONE, 0.8],
    [SOMMA, 0.8],
  ],
  example: {
    prompt: [formula("9 - (5 - 11) + (-4)")],
    steps: [
      [
        text("Calcola la parentesi che contiene due numeri."),
        formula("5 - 11 = -6"),
      ],
      [text("Riscrivi l’espressione."), formula("9 - (-6) + (-4)")],
      [
        text(
          "Togli le parentesi: meno e meno diventano più, più e meno diventano meno."
        ),
        formula("9 + 6 - 4"),
      ],
      [text("Somma."), formula("15 - 4 = 11")],
    ],
  },
  id: SOMMA_ALGEBRICA,
  lesson: [
    text(
      "Una somma algebrica è una fila di addizioni e sottrazioni tra numeri relativi. Si calcola in due passi."
    ),
    text(
      "Passo 1: togli le parentesi attorno ai singoli numeri. Più e meno vicini diventano meno. Meno e meno vicini diventano più."
    ),
    formula("5 + (-3) - (-4) - (+2) = 5 - 3 + 4 - 2"),
    text(
      "Passo 2: ogni numero viaggia con il segno che ha davanti. Somma tutti i positivi, somma tutti i negativi, poi fai l’ultimo conto. Puoi anche andare da sinistra a destra: il risultato è lo stesso."
    ),
    formula("5 - 3 + 4 - 2 = (5 + 4) - (3 + 2) = 9 - 5 = 4"),
    text(
      "Parentesi con più numeri: calcola prima il contenuto, come sempre. Oppure togli la parentesi. Se davanti c’è +, i segni dentro restano. Se davanti c’è −, tutti i segni dentro cambiano."
    ),
    formula("10 - (4 - 6) = 10 - 4 + 6 = 12"),
    text(
      "Errore tipico: cambiare solo il primo segno. 10 − (4 − 6) non è 10 − 4 − 6."
    ),
  ],
  misconceptions: [
    {
      answer: 10,
      description:
        "Davanti a una parentesi preceduta dal meno cambi solo il segno del primo numero",
      id: PRIMO_SEGNO,
      note: "Il meno davanti alla parentesi vale per tutto il contenuto. 8 − (3 − 5) = 8 − 3 + 5 = 10. Controllo: la parentesi vale −2, e 8 − (−2) = 10.",
      question: "Quanto fa 8 − (3 − 5)?",
    },
  ],
  needs: [SOTTRAZIONE, ORDINE_PARENTESI],
  problems: expressions(
    [
      { tex: "4 - 7 + 2", value: 4 - 7 + 2 },
      { tex: "-3 + 9 - 4", value: -3 + 9 - 4 },
      { tex: "5 + (-2) - (-6)", value: 5 + -2 - -6 },
      { tex: "-8 - (+3) + (-4)", value: -8 - 3 + -4 },
      { tex: "6 - 9 - 4 + 10 - 1", value: 6 - 9 - 4 + 10 - 1 },
      { slip: 12 - 5 + 9, tex: "12 - (5 + 9)", value: 12 - (5 + 9) },
      { slip: 7 - 2 - 8, tex: "7 - (2 - 8)", value: 7 - (2 - 8) },
      { tex: "-5 + (3 - 10) - 2", value: -5 + (3 - 10) - 2 },
      {
        slip: -4 + 6 + 1 + 3,
        tex: "-4 - (-6 + 1) + 3",
        value: -4 - (-6 + 1) + 3,
      },
      {
        slip: 15 - 4 - 9 - 7 - 2,
        tex: "15 - (4 - 9) - (7 - 2)",
        value: 15 - (4 - 9) - (7 - 2),
      },
      {
        slip: -8 - 12 + (-3 - 5) + 6,
        tex: "-(8 - 12) + (-3 - 5) - (-6)",
        value: -(8 - 12) + (-3 - 5) - -6,
      },
      {
        tex: "20 - [6 - (9 - 14)] + (-7)",
        value: 20 - (6 - (9 - 14)) + -7,
      },
      {
        tex: "-[3 - (2 - 7)] - [-(4 - 10) - 1]",
        value: -(3 - (2 - 7)) - (-(4 - 10) - 1),
      },
    ],
    PRIMO_SEGNO
  ),
  title: "Somme con più termini e parentesi",
  unit: UNIT,
});

const prodotto = skill({
  after: [SOMMA_ALGEBRICA],
  example: {
    prompt: [formula("(-4) \\cdot 3 \\cdot (-5)")],
    steps: [
      [
        text("Moltiplica i valori assoluti."),
        formula("4 \\cdot 3 \\cdot 5 = 60"),
      ],
      [
        text(
          "Conta i segni meno: sono due, un numero pari. Il prodotto è positivo."
        ),
        formula("(-4) \\cdot 3 \\cdot (-5) = 60"),
      ],
    ],
  },
  id: PRODOTTO,
  lesson: [
    text(
      "Per moltiplicare due numeri relativi fai due cose separate. Moltiplica i valori assoluti. Poi decidi il segno."
    ),
    text(
      "Regola dei segni. Segni uguali: il prodotto è positivo. Segni diversi: il prodotto è negativo."
    ),
    formula(
      "(+) \\cdot (+) = + \\qquad (-) \\cdot (-) = + \\qquad (+) \\cdot (-) = - \\qquad (-) \\cdot (+) = -"
    ),
    formula("3 \\cdot (-4) = -12 \\qquad (-3) \\cdot (-4) = 12"),
    text(
      "Perché 3 · (−4) = −12? È −4 sommato tre volte. Perché (−3) · (−4) = 12? Moltiplicare per −3 dà l’opposto di 3 · (−4), cioè l’opposto di −12."
    ),
    text(
      "Con più fattori conta i segni meno. Se sono in numero pari, il prodotto è positivo. Se sono in numero dispari, è negativo."
    ),
    formula("(-2) \\cdot (-3) \\cdot (-5) = -30"),
    text("Moltiplicare per −1 dà l’opposto. Moltiplicare per 0 dà sempre 0."),
    text(
      "Errore tipico: «meno per meno fa meno». No: due meno si annullano. (−4) · (−5) fa 20."
    ),
  ],
  misconceptions: [
    {
      answer: 20,
      description: "Dai segno negativo al prodotto di due numeri negativi",
      id: MENO_PER_MENO,
      note: "Segni uguali danno un prodotto positivo. (−4) · (−5) è l’opposto di 4 · (−5) = −20, quindi fa 20.",
      question: "Quanto fa (−4) · (−5)?",
    },
  ],
  needs: [VALORE_ASSOLUTO],
  problems: ramp(
    [
      [3, -2],
      [-4, 5],
      [-3, -6],
      [-7, -1],
      [8, -5],
      [-9, -4],
      [0, -12],
      [-6, 7],
      [-11, -8],
      [-12, -15],
      [2, -3, 4],
      [-3, -4, -2],
      [-5, 2, -6],
      [-2, -3, -2, -5],
    ] as const,
    (factors) => {
      const product = unsigned(productOf(factors));
      const minusSigns = factors.filter((factor) => factor < 0).length;

      return {
        prompt: [
          text("Calcola il prodotto."),
          formula(factors.map(bracketed).join(" \\cdot ")),
        ],
        steps: [
          ask(
            "Risultato",
            product,
            trapOf(
              minusSigns > 0 && minusSigns % 2 === 0 ? -product : undefined,
              MENO_PER_MENO
            )
          ),
        ],
      };
    }
  ),
  title: "Moltiplicazione e regola dei segni",
  unit: UNIT,
});

/** An exact division built from its divisor and its quotient. */
const exactDivision = (divisor: number, quotient: number): Expression => {
  const dividend = unsigned(divisor * quotient);

  return {
    slip: dividend < 0 && divisor < 0 ? -quotient : undefined,
    tex: `${bracketed(dividend)} \\div ${bracketed(divisor)}`,
    value: quotient,
  };
};

const divisione = skill({
  contains: [[PRODOTTO, 0.5]],
  example: {
    prompt: [formula("(-56) \\div (-7) \\div (-2)")],
    steps: [
      [
        text(
          "Vai da sinistra a destra. Prima divisione: segni uguali, quoziente positivo."
        ),
        formula("(-56) \\div (-7) = 8"),
      ],
      [
        text("Seconda divisione: segni diversi, quoziente negativo."),
        formula("8 \\div (-2) = -4"),
      ],
      [
        text(
          "Controllo: i segni meno sono tre, un numero dispari. Il risultato deve essere negativo."
        ),
      ],
    ],
  },
  id: DIVISIONE,
  lesson: [
    text(
      "La divisione segue la stessa regola dei segni della moltiplicazione. Dividi i valori assoluti, poi decidi il segno."
    ),
    text(
      "Segni uguali: il quoziente è positivo. Segni diversi: il quoziente è negativo."
    ),
    formula(
      "(-12) \\div (-4) = 3 \\qquad (-12) \\div 4 = -3 \\qquad 12 \\div (-4) = -3"
    ),
    text(
      "Controllo: quoziente per divisore deve ridare il dividendo. Infatti (−3) · 4 = −12."
    ),
    text(
      "Zero diviso un numero diverso da zero fa zero. Dividere per zero invece non si può: nessun numero moltiplicato per 0 dà −12."
    ),
    text(
      "In una fila di moltiplicazioni e divisioni si va da sinistra a destra, come con i numeri naturali."
    ),
    formula("(-24) \\div 6 \\cdot (-2) = (-4) \\cdot (-2) = 8"),
    text(
      "Errore tipico: «meno diviso meno fa meno». No: segni uguali danno sempre un risultato positivo."
    ),
  ],
  misconceptions: [
    {
      answer: 6,
      description: "Dai segno negativo al quoziente di due numeri negativi",
      id: MENO_DIVISO_MENO,
      note: "Segni uguali danno un quoziente positivo. Controllo: 6 · (−3) = −18, quindi (−18) ÷ (−3) = 6.",
      question: "Quanto fa (−18) ÷ (−3)?",
    },
  ],
  needs: [PRODOTTO],
  problems: expressions(
    [
      exactDivision(2, -4),
      exactDivision(-3, 5),
      exactDivision(-5, -4),
      exactDivision(-6, 3),
      exactDivision(7, -6),
      exactDivision(-9, 0),
      exactDivision(-1, 13),
      exactDivision(-8, -9),
      exactDivision(-12, 7),
      exactDivision(15, -6),
      {
        slip: -(-48 / 6 / -2),
        tex: "(-48) \\div 6 \\div (-2)",
        value: -48 / 6 / -2,
      },
      {
        slip: -((-5 * 12) / -10),
        tex: "(-5) \\cdot 12 \\div (-10)",
        value: (-5 * 12) / -10,
      },
      { tex: "(-72) \\div (-8) \\div (-3)", value: -72 / -8 / -3 },
      {
        tex: "(-6) \\cdot (-10) \\div (-4) \\div (-5)",
        value: (-6 * -10) / -4 / -5,
      },
    ],
    MENO_DIVISO_MENO
  ),
  title: "Divisione di numeri relativi",
  unit: UNIT,
});

/** A power whose base is negative: the brackets hold the minus. */
const powerOfNegative = (base: number, exponent: number): Expression => ({
  slip: -(base ** exponent),
  slipId: SEMPRE_NEGATIVA,
  tex: `(-${base})^{${exponent}}`,
  value: (-base) ** exponent,
});

/** The opposite of a power: no brackets, so the minus stays outside. */
const oppositeOfPower = (base: number, exponent: number): Expression => ({
  slip: (-base) ** exponent,
  slipId: SENZA_PARENTESI,
  tex: `-${base}^{${exponent}}`,
  value: -(base ** exponent),
});

const oppositeOfNegativePower = (
  base: number,
  exponent: number
): Expression => ({
  tex: `-(-${base})^{${exponent}}`,
  value: -((-base) ** exponent),
});

const potenze = skill({
  contains: [[POTENZE_NATURALI, 0.5]],
  example: {
    prompt: [formula("(-5)^{3}")],
    steps: [
      [
        text(
          "La base è −5. L’esponente 3 è dispari, quindi il risultato è negativo."
        ),
      ],
      [text("Calcola la potenza del valore assoluto."), formula("5^{3} = 125")],
      [text("Metti il segno."), formula("(-5)^{3} = -125")],
    ],
  },
  id: POTENZE,
  lesson: [
    text(
      "Una potenza con base negativa è un prodotto di fattori negativi tutti uguali. La base va scritta tra parentesi."
    ),
    formula("(-2)^{3} = (-2) \\cdot (-2) \\cdot (-2) = -8"),
    text(
      "Il segno dipende dall’esponente, perché l’esponente conta i segni meno. Esponente pari: risultato positivo. Esponente dispari: risultato negativo."
    ),
    formula("(-3)^{2} = 9 \\qquad (-3)^{3} = -27"),
    text(
      "Senza parentesi cambia tutto. In −3² l’esponente è attaccato solo al 3. Prima calcoli 3², poi metti il meno: è l’opposto di 3²."
    ),
    formula(
      "-3^{2} = -(3 \\cdot 3) = -9 \\qquad (-3)^{2} = (-3) \\cdot (-3) = 9"
    ),
    text(
      "Caso utile: le potenze di −1 valgono 1 con esponente pari e −1 con esponente dispari."
    ),
    text(
      "Errori tipici: leggere −3² come (−3)², oppure credere che una base negativa dia sempre un risultato negativo."
    ),
  ],
  misconceptions: [
    {
      answer: -25,
      description:
        "Leggi una potenza con il meno fuori, senza parentesi, come se il meno facesse parte della base",
      id: SENZA_PARENTESI,
      note: "Senza parentesi l’esponente vale solo per il numero. −5² è l’opposto di 5², cioè −25. Per avere 25 serve scrivere (−5)².",
      question: "Quanto fa −5²?",
    },
    {
      answer: 16,
      description:
        "Dai sempre segno negativo a una potenza con base negativa, anche con esponente pari",
      id: SEMPRE_NEGATIVA,
      note: "Con esponente pari i segni meno si annullano a coppie. (−2)⁴ ha quattro fattori negativi: fa 16.",
      question: "Quanto fa (−2)⁴?",
    },
  ],
  needs: [PRODOTTO, POTENZE_NATURALI],
  problems: expressions([
    powerOfNegative(2, 2),
    powerOfNegative(10, 3),
    powerOfNegative(5, 2),
    oppositeOfPower(4, 2),
    powerOfNegative(1, 7),
    powerOfNegative(4, 3),
    oppositeOfPower(1, 8),
    powerOfNegative(10, 4),
    oppositeOfPower(6, 2),
    powerOfNegative(1, 30),
    powerOfNegative(3, 4),
    oppositeOfPower(2, 6),
    oppositeOfNegativePower(2, 3),
    oppositeOfNegativePower(5, 2),
  ]),
  title: "Potenze con base negativa",
  unit: UNIT,
});

const espressioni = skill({
  contains: [
    [SOMMA_ALGEBRICA, 0.8],
    [PRODOTTO, 0.8],
    [DIVISIONE, 0.6],
    [POTENZE, 0.6],
    [ORDINE_POTENZE, 0.5],
  ],
  example: {
    prompt: [formula("-2^{2} - [3 - (-5) \\cdot 2] \\div (-13)")],
    steps: [
      [
        text(
          "Dentro la quadra viene prima il prodotto: (−5) · 2 = −10. Poi 3 − (−10) = 13."
        ),
        formula("-2^{2} - 13 \\div (-13)"),
      ],
      [
        text("Potenza: −2² è l’opposto di 2², cioè −4."),
        formula("-4 - 13 \\div (-13)"),
      ],
      [
        text("Divisione: segni diversi, quoziente negativo."),
        formula("-4 - (-1)"),
      ],
      [text("Sottrarre −1 è sommare 1."), formula("-4 + 1 = -3")],
    ],
  },
  id: ESPRESSIONI,
  lesson: [
    text("Con i numeri relativi l’ordine delle operazioni non cambia."),
    text(
      "1. Parentesi, dalla più interna. 2. Potenze. 3. Moltiplicazioni e divisioni, da sinistra a destra. 4. Addizioni e sottrazioni."
    ),
    text(
      "In più, a ogni operazione decidi il segno. Per prodotti, divisioni e potenze vale la regola dei segni. Per le somme valgono le regole dell’addizione."
    ),
    formula("-2 \\cdot (-3) - 4 \\cdot 5 = 6 - 20 = -14"),
    text(
      "Non mescolare le due regole. In −3 − 5 non c’è nessun prodotto: «meno per meno fa più» qui non vale. Fa −8."
    ),
    text("Ricorda le potenze: −3² vale −9, mentre (−3)² vale 9."),
    formula("-3^{2} + (-2)^{3} = -9 + (-8) = -17"),
    text(
      "Consiglio: scrivi un passaggio per riga e fai una cosa sola per volta. Gli errori di segno nascono dai conti fatti a mente."
    ),
  ],
  misconceptions: [
    {
      answer: -10,
      description:
        "Usi la regola dei segni del prodotto in una somma: da due numeri negativi ottieni un positivo",
      id: SEGNI_NELLA_SOMMA,
      note: "La regola «meno per meno fa più» vale solo per prodotti e divisioni. −4 − 6 è una somma di due negativi: fa −10.",
      question: "Quanto fa −4 − 6?",
      remedyTopicId: SOTTRAZIONE,
    },
    {
      answer: 6,
      description:
        "Dentro un’espressione leggi −a² come (−a)² e ottieni un quadrato positivo",
      id: QUADRATO_DEL_MENO,
      note: "Senza parentesi il meno resta fuori dalla potenza. −2² = −4, quindi −2² + 10 = 6.",
      question: "Quanto fa −2² + 10?",
      remedyTopicId: POTENZE,
    },
  ],
  needs: [SOMMA_ALGEBRICA, DIVISIONE, POTENZE, ORDINE_POTENZE],
  problems: expressions(
    [
      { tex: "2 \\cdot (-3) + 4", value: 2 * -3 + 4 },
      { tex: "-5 - 3 \\cdot 2", value: -5 - 3 * 2 },
      { tex: "-4 \\cdot (-2) - 10", value: -4 * -2 - 10 },
      {
        slip: 6 + 4 + -12 / 3,
        tex: "-6 - 4 + (-12) \\div 3",
        value: -6 - 4 + -12 / 3,
      },
      {
        slip: (-3) ** 2 + 10,
        slipId: QUADRATO_DEL_MENO,
        tex: "-3^{2} + 10",
        value: -(3 ** 2) + 10,
      },
      {
        tex: "(-2)^{3} - 3 \\cdot (-4)",
        value: (-2) ** 3 - 3 * -4,
      },
      {
        tex: "(4 - 9) \\cdot (-2 - 1)",
        value: (4 - 9) * (-2 - 1),
      },
      {
        tex: "18 \\div (-3) - 2 \\cdot (-5)^{2}",
        value: 18 / -3 - 2 * (-5) ** 2,
      },
      {
        slip: (-2) ** 4 - (-3) ** 2 * 2,
        slipId: QUADRATO_DEL_MENO,
        tex: "-2^{4} - (-3)^{2} \\cdot 2",
        value: -(2 ** 4) - (-3) ** 2 * 2,
      },
      {
        tex: "[-7 - 3 \\cdot (-4)] \\cdot (-2) + 1",
        value: (-7 - 3 * -4) * -2 + 1,
      },
      {
        slip: (12 + 8) / -5 - (-3) ** 3,
        tex: "(-12 - 8) \\div (-5) - (-3)^{3}",
        value: (-12 - 8) / -5 - (-3) ** 3,
      },
      {
        tex: "[(-6)^{2} \\div (-4) - 3] \\cdot (-2) - 5^{2}",
        value: ((-6) ** 2 / -4 - 3) * -2 - 5 ** 2,
      },
      {
        tex: "\\{-4 - [2 - (-3)^{2}] \\cdot (-2)\\} \\div (-6)",
        value: (-4 - (2 - (-3) ** 2) * -2) / -6,
      },
    ],
    SEGNI_NELLA_SOMMA
  ),
  title: "Espressioni con i numeri relativi",
  unit: UNIT,
});

/** A word problem and its answer, computed from the numbers in the story. */
interface Story {
  readonly story: string;
  readonly question: string;
  readonly value: number;
}

const stories: readonly Story[] = [
  {
    question: "Quanti gradi segna a mezzogiorno?",
    story:
      "Alle 6 del mattino il termometro segna −4 gradi. A mezzogiorno la temperatura è salita di 9 gradi.",
    value: -4 + 9,
  },
  {
    question: "Qual è il saldo del conto, in euro?",
    story: "Sul conto hai 30 euro. Paghi con la carta una spesa di 45 euro.",
    value: 30 - 45,
  },
  {
    question: "A che piano arriva?",
    story:
      "Un ascensore è al piano −2, il secondo piano interrato. Sale di 7 piani.",
    value: -2 + 7,
  },
  {
    question: "Di quanti gradi è salita la temperatura?",
    story: "Di notte la temperatura era −7 gradi. Di giorno è 4 gradi.",
    value: 4 - -7,
  },
  {
    question: "A che quota si trova ora, in metri?",
    story:
      "Un sub si trova a quota −12 metri rispetto al livello del mare. Scende di altri 9 metri.",
    value: -12 - 9,
  },
  {
    question: "Qual è la differenza reti?",
    story:
      "Una squadra ha segnato 18 gol e ne ha subiti 25. La differenza reti è: gol fatti meno gol subiti.",
    value: 18 - 25,
  },
  {
    question: "Quanti gradi ci sono dopo 6 ore?",
    story: "La temperatura è 3 gradi e scende di 2 gradi ogni ora.",
    value: 3 + 6 * -2,
  },
  {
    question: "Qual è il nuovo saldo, in euro?",
    story:
      "Il saldo del conto è −80 euro. Arrivano un accredito di 250 euro e un addebito di 95 euro.",
    value: -80 + 250 - 95,
  },
  {
    question:
      "Quanti metri di dislivello ci sono tra il paese e il fondo del lago?",
    story:
      "Un paese si trova a quota 350 metri sul livello del mare. Il fondo di un lago si trova a quota −40 metri.",
    value: 350 - -40,
  },
  {
    question: "Qual è la media delle quattro temperature?",
    story:
      "In quattro giorni le temperature minime sono state −6, −2, 1 e −5 gradi. La media è la somma dei valori divisa per il loro numero.",
    value: (-6 + -2 + 1 + -5) / 4,
  },
  {
    question: "Quanti punti ha Luca?",
    story:
      "Un quiz dà 3 punti per ogni risposta giusta e toglie 2 punti per ogni risposta sbagliata. Luca dà 7 risposte giuste e 12 sbagliate.",
    value: 7 * 3 + 12 * -2,
  },
  {
    question: "Dopo quanti minuti arriva a −18 gradi?",
    story:
      "Un congelatore appena acceso è a 18 gradi. La sua temperatura scende di 4 gradi ogni 10 minuti.",
    value: ((-18 - 18) / -4) * 10,
  },
  {
    question: "Qual è il risultato totale dei sei mesi, in euro?",
    story:
      "Un negozio chiude tre mesi con questi risultati: −2500 euro, +1800 euro, −900 euro. Nei tre mesi seguenti perde 400 euro al mese.",
    value: -2500 + 1800 - 900 + 3 * -400,
  },
];

const problemi = skill({
  after: [ESPRESSIONI],
  contains: [
    [SOTTRAZIONE, 0.5],
    [SOMMA, 0.5],
  ],
  example: {
    prompt: [
      text(
        "Alle 20 la temperatura è 2 gradi. Scende di 3 gradi ogni ora fino alle 24. Poi all’alba risale di 5 gradi. Quanti gradi ci sono all’alba?"
      ),
    ],
    steps: [
      [
        text(
          "Dalle 20 alle 24 passano 4 ore. Ogni ora vale −3 gradi: è un prodotto."
        ),
        formula("4 \\cdot (-3) = -12"),
      ],
      [text("Temperatura a mezzanotte."), formula("2 + (-12) = -10")],
      [text("La risalita vale +5."), formula("-10 + 5 = -5")],
      [text("All’alba ci sono −5 gradi.")],
    ],
  },
  id: PROBLEMI,
  lesson: [
    text(
      "Nei problemi i numeri negativi indicano quantità sotto un livello zero: temperature sotto zero, debiti, piani interrati, quote sotto il livello del mare."
    ),
    text(
      "Primo passo: decidi che cosa è positivo e che cosa è negativo. Un’entrata è +, una spesa è −. Una salita è +, una discesa è −."
    ),
    text(
      "La variazione è il valore finale meno il valore iniziale. Se è negativa, la quantità è scesa."
    ),
    formula("\\text{variazione} = \\text{finale} - \\text{iniziale}"),
    text(
      "Esempio: da −3 gradi a 5 gradi la variazione è 5 − (−3) = 8 gradi. Da 2 gradi a −6 gradi è −6 − 2 = −8 gradi."
    ),
    text(
      "Al contrario: valore finale = valore iniziale + variazione. Un cambiamento che si ripete uguale è un prodotto: 4 discese da 3 metri fanno 4 · (−3) = −12 metri."
    ),
    text(
      "Alla fine rileggi la domanda. Se chiede «di quanti gradi è scesa», la risposta è un numero positivo: il verso è già nelle parole."
    ),
  ],
  needs: [SOMMA_ALGEBRICA, PRODOTTO, DIVISIONE],
  problems: ramp(stories, (entry) => ({
    prompt: [text(entry.story)],
    steps: [ask(entry.question, entry.value)],
  })),
  title: "Problemi con i numeri relativi",
  unit: UNIT,
});

export const numeriRelativi = [
  retta,
  valoreAssoluto,
  somma,
  sottrazione,
  sommaAlgebrica,
  prodotto,
  divisione,
  potenze,
  espressioni,
  problemi,
];
