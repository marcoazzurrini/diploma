import {
  ask,
  formula,
  gcdOf,
  lcmOf,
  productOf,
  ramp,
  skill,
  text,
} from "./build.ts";

/**
 * Unit 1: whole numbers. It assumes only the four operations on whole
 * numbers and builds what fractions need: order of operations, powers,
 * divisors, primes, the greatest common divisor and the least common multiple.
 */

const UNIT = "Numeri naturali";

const ORDINE_PRODOTTO = "mat.n.ordine-prodotto";
const ORDINE_PARENTESI = "mat.n.ordine-parentesi";
const POTENZE = "mat.n.potenze";
const ORDINE_POTENZE = "mat.n.ordine-potenze";
const DIVISIONE_RESTO = "mat.n.divisione-resto";
const DIVISORI = "mat.n.divisori";
const DIVISIBILITA = "mat.n.divisibilita";
const PRIMI = "mat.n.primi";
const FATTORI = "mat.n.fattori";
const MCD = "mat.n.mcd";
const MCM = "mat.n.mcm";
const PROBLEMI = "mat.n.mcd-mcm-problemi";

const SINISTRA = "mat.n.ordine-prodotto.sinistra";
const BASE_PER_ESPONENTE = "mat.n.potenze.prodotto";
const POTENZA_DOPO = "mat.n.ordine-potenze.dopo";
const MCM_PRODOTTO = "mat.n.mcm.prodotto";

/** An expression as it is printed, its value and the value a typical slip gives. */
interface Expression {
  readonly tex: string;
  readonly value: number;
  readonly slip?: number;
}

const expressions = (
  entries: readonly Expression[],
  misconceptionId?: string
) =>
  ramp(entries, (entry) => ({
    prompt: [text("Calcola."), formula(entry.tex)],
    steps: [
      ask(
        "Risultato",
        entry.value,
        entry.slip === undefined || misconceptionId === undefined
          ? {}
          : { trap: { misconceptionId, value: entry.slip } }
      ),
    ],
  }));

const ordineProdotto = skill({
  example: {
    prompt: [formula("30 - 4 \\cdot 5 + 12 \\div 3")],
    steps: [
      [
        text("Fai prima la moltiplicazione e la divisione."),
        formula("30 - 20 + 4"),
      ],
      [
        text("Poi somma e sottrai da sinistra a destra."),
        formula("10 + 4 = 14"),
      ],
    ],
  },
  id: ORDINE_PRODOTTO,
  lesson: [
    text(
      "Scrivi la spesa in una sola espressione. Il 2 è il prezzo del quaderno. Il gruppo 3 × 4 è il costo di tre penne da 4 euro ciascuna."
    ),
    text(
      "Calcola prima prodotti e divisioni. Solo dopo esegui somme e sottrazioni."
    ),
    formula("2 + 3 \\cdot 4 = 2 + 12 = 14"),
    text(
      "Se le operazioni hanno la stessa precedenza, parti da sinistra. Segui prima le due sottrazioni, poi la divisione e il prodotto."
    ),
    formula("20 - 5 - 3 = 15 - 3 = 12"),
    formula("24 \\div 4 \\cdot 2 = 6 \\cdot 2 = 12"),
    text(
      "Se ottieni 20, hai sommato 2 e 3 prima di moltiplicare. Hai moltiplicato per quattro anche il prezzo del quaderno. Rileggi quali oggetti costano 4 euro ciascuno."
    ),
  ],
  misconceptions: [
    {
      answer: 4,
      description:
        "Calcoli da sinistra a destra, senza dare la precedenza a moltiplicazioni e divisioni",
      id: SINISTRA,
      note: "Moltiplicazioni e divisioni vengono prima. In 10 − 2 · 3 si calcola 2 · 3 = 6, poi 10 − 6 = 4.",
      question: "Quanto fa 10 − 2 · 3?",
    },
  ],
  problems: expressions(
    [
      { slip: (2 + 3) * 4, tex: "2 + 3 \\cdot 4", value: 2 + 3 * 4 },
      { slip: (10 - 2) * 3, tex: "10 - 2 \\cdot 3", value: 10 - 2 * 3 },
      { slip: (6 + 8) / 2, tex: "6 + 8 \\div 2", value: 6 + 8 / 2 },
      { tex: "18 - 7 - 4", value: 18 - 7 - 4 },
      { tex: "36 \\div 6 \\cdot 3", value: (36 / 6) * 3 },
      {
        slip: (5 * 4 - 3) * 2,
        tex: "5 \\cdot 4 - 3 \\cdot 2",
        value: 5 * 4 - 3 * 2,
      },
      {
        slip: (20 - 12) / 4 + 1,
        tex: "20 - 12 \\div 4 + 1",
        value: 20 - 12 / 4 + 1,
      },
      {
        slip: (7 + 3) * 5 - 10,
        tex: "7 + 3 \\cdot 5 - 10",
        value: 7 + 3 * 5 - 10,
      },
      { tex: "48 \\div 8 \\div 2", value: 48 / 8 / 2 },
      {
        slip: ((40 - 6) * 5 + 8) / 4,
        tex: "40 - 6 \\cdot 5 + 8 \\div 4",
        value: 40 - 6 * 5 + 8 / 4,
      },
      {
        slip: ((9 * 3 - 15) / 5) * 4,
        tex: "9 \\cdot 3 - 15 \\div 5 \\cdot 4",
        value: 9 * 3 - (15 / 5) * 4,
      },
      {
        slip: (((100 - 8) * 9 + 36) / 6 - 4) * 7,
        tex: "100 - 8 \\cdot 9 + 36 \\div 6 - 4 \\cdot 7",
        value: 100 - 8 * 9 + 36 / 6 - 4 * 7,
      },
    ],
    SINISTRA
  ),
  title: "Prima moltiplicazioni e divisioni",
  unit: UNIT,
});

const ordineParentesi = skill({
  contains: [[ORDINE_PRODOTTO, 0.8]],
  example: {
    prompt: [formula("[20 - (3 + 2) \\cdot 2] \\div 5")],
    steps: [
      [
        text("Calcola la parentesi tonda."),
        formula("[20 - 5 \\cdot 2] \\div 5"),
      ],
      [
        text("Dentro la quadra, prima la moltiplicazione, poi la sottrazione."),
        formula("[20 - 10] \\div 5 = 10 \\div 5"),
      ],
      [text("Ora la divisione."), formula("10 \\div 5 = 2")],
    ],
  },
  id: ORDINE_PARENTESI,
  lesson: [
    text(
      "Le parentesi cambiano l’ordine: quello che sta dentro una parentesi si calcola per primo."
    ),
    formula("(2 + 3) \\cdot 4 = 5 \\cdot 4 = 20"),
    text(
      "Dentro la parentesi valgono le regole solite: prima moltiplicazioni e divisioni, poi addizioni e sottrazioni."
    ),
    text(
      "Con parentesi una dentro l’altra si parte dalla più interna. Di solito le tonde stanno dentro le quadre, e le quadre dentro le graffe."
    ),
    formula("\\{[(\\ldots)]\\}"),
    text(
      "Quando una parentesi contiene un solo numero, la parentesi si toglie e si va avanti."
    ),
  ],
  needs: [ORDINE_PRODOTTO],
  problems: expressions([
    { tex: "(2 + 3) \\cdot 4", value: (2 + 3) * 4 },
    { tex: "20 - (8 - 3)", value: 20 - (8 - 3) },
    { tex: "(12 + 6) \\div 3", value: (12 + 6) / 3 },
    { tex: "3 \\cdot (10 - 4) + 2", value: 3 * (10 - 4) + 2 },
    { tex: "(7 + 5) \\cdot (9 - 6)", value: (7 + 5) * (9 - 6) },
    { tex: "40 - (4 + 2 \\cdot 3)", value: 40 - (4 + 2 * 3) },
    { tex: "(30 - 6 \\cdot 4) \\cdot 5", value: (30 - 6 * 4) * 5 },
    { tex: "[18 - (4 + 5)] \\cdot 2", value: (18 - (4 + 5)) * 2 },
    {
      tex: "50 - [3 \\cdot (2 + 6) - 4]",
      value: 50 - (3 * (2 + 6) - 4),
    },
    {
      tex: "[(15 - 3) \\div 4 + 7] \\cdot 3",
      value: ((15 - 3) / 4 + 7) * 3,
    },
    {
      tex: "\\{60 - [4 \\cdot (9 - 2) + 2]\\} \\div 6",
      value: (60 - (4 * (9 - 2) + 2)) / 6,
    },
    {
      tex: "\\{[(8 + 4) \\cdot 3 - 6] \\div 5 + 4\\} \\cdot 2",
      value: (((8 + 4) * 3 - 6) / 5 + 4) * 2,
    },
  ]),
  title: "Le parentesi",
  unit: UNIT,
});

const potenze = skill({
  after: [ORDINE_PRODOTTO],
  example: {
    prompt: [formula("3^{4}")],
    steps: [
      [
        text("La base è 3, l’esponente è 4. Scrivi 3 per quattro volte."),
        formula("3 \\cdot 3 \\cdot 3 \\cdot 3"),
      ],
      [
        text("Moltiplica un passo alla volta."),
        formula("9 \\cdot 3 \\cdot 3 = 27 \\cdot 3 = 81"),
      ],
    ],
  },
  id: POTENZE,
  lesson: [
    text(
      "Una potenza è una moltiplicazione ripetuta: lo stesso numero moltiplicato per se stesso più volte."
    ),
    formula("2^{3} = 2 \\cdot 2 \\cdot 2 = 8"),
    text(
      "Il numero in basso è la base: è il numero che si ripete. Il numero in alto è l’esponente: dice quante volte la base compare."
    ),
    text(
      "Attenzione: 2³ non è 2 · 3. La base non si moltiplica per l’esponente."
    ),
    text("Tre casi da ricordare."),
    formula(
      "a^{1} = a \\qquad 1^{n} = 1 \\qquad 10^{n} = 1\\underbrace{0\\ldots0}_{n}"
    ),
    text("Esponente 2 si legge «al quadrato», esponente 3 si legge «al cubo»."),
  ],
  misconceptions: [
    {
      answer: 25,
      description: "Moltiplichi la base per l’esponente",
      id: BASE_PER_ESPONENTE,
      note: "L’esponente conta le volte, non è un fattore. 5² significa 5 · 5 = 25, non 5 · 2.",
      question: "Quanto fa 5²?",
    },
  ],
  problems: ramp(
    [
      [3, 2],
      [2, 3],
      [10, 2],
      [7, 1],
      [4, 3],
      [2, 5],
      [1, 9],
      [10, 4],
      [3, 4],
      [6, 3],
      [2, 8],
      [5, 4],
    ] as const,
    ([base, exponent]) => ({
      prompt: [text("Calcola la potenza."), formula(`${base}^{${exponent}}`)],
      steps: [
        ask("Risultato", base ** exponent, {
          trap: {
            misconceptionId: BASE_PER_ESPONENTE,
            value: base * exponent,
          },
        }),
      ],
    })
  ),
  title: "Le potenze",
  unit: UNIT,
});

const ordinePotenze = skill({
  contains: [
    [ORDINE_PARENTESI, 0.8],
    [POTENZE, 0.8],
  ],
  example: {
    prompt: [formula("(1 + 2)^{2} + 4 \\cdot 5^{2}")],
    steps: [
      [text("Prima la parentesi."), formula("3^{2} + 4 \\cdot 5^{2}")],
      [text("Poi le potenze."), formula("9 + 4 \\cdot 25")],
      [
        text("Poi la moltiplicazione, infine la somma."),
        formula("9 + 100 = 109"),
      ],
    ],
  },
  id: ORDINE_POTENZE,
  lesson: [
    text("Con le potenze l’ordine completo delle operazioni è questo."),
    text("1. Parentesi, dalla più interna."),
    text("2. Potenze."),
    text("3. Moltiplicazioni e divisioni, da sinistra a destra."),
    text("4. Addizioni e sottrazioni, da sinistra a destra."),
    formula("2 \\cdot 3^{2} = 2 \\cdot 9 = 18"),
    text(
      "L’esponente riguarda solo il numero a cui è attaccato. In 2 · 3² il quadrato è solo del 3. Per elevare tutto il prodotto servono le parentesi."
    ),
    formula("(2 \\cdot 3)^{2} = 6^{2} = 36"),
  ],
  misconceptions: [
    {
      answer: 48,
      description:
        "Fai la moltiplicazione prima della potenza, come se l’esponente valesse per tutto il prodotto",
      id: POTENZA_DOPO,
      note: "La potenza viene prima della moltiplicazione. In 3 · 4² si calcola 4² = 16, poi 3 · 16 = 48.",
      question: "Quanto fa 3 · 4²?",
    },
  ],
  needs: [ORDINE_PARENTESI, POTENZE],
  problems: expressions(
    [
      { slip: (2 * 3) ** 2, tex: "2 \\cdot 3^{2}", value: 2 * 3 ** 2 },
      { tex: "5 + 2^{3}", value: 5 + 2 ** 3 },
      { slip: (3 * 4) ** 2, tex: "3 \\cdot 4^{2}", value: 3 * 4 ** 2 },
      { tex: "(2 + 3)^{2}", value: (2 + 3) ** 2 },
      { tex: "2^{4} - 3^{2}", value: 2 ** 4 - 3 ** 2 },
      {
        slip: (5 * 2) ** 3 - 10,
        tex: "5 \\cdot 2^{3} - 10",
        value: 5 * 2 ** 3 - 10,
      },
      { tex: "(10 - 7)^{3} + 1", value: (10 - 7) ** 3 + 1 },
      { tex: "6^{2} \\div 4 + 3^{2}", value: 6 ** 2 / 4 + 3 ** 2 },
      {
        slip: (2 * (1 + 4)) ** 2,
        tex: "2 \\cdot (1 + 4)^{2}",
        value: 2 * (1 + 4) ** 2,
      },
      {
        tex: "100 - 3 \\cdot (2^{3} + 2^{4})",
        value: 100 - 3 * (2 ** 3 + 2 ** 4),
      },
      {
        tex: "[5^{2} - (2 + 1)^{2}] \\div 2^{3}",
        value: (5 ** 2 - (2 + 1) ** 2) / 2 ** 3,
      },
      {
        tex: "\\{[(3^{2} - 5)^{2} + 2 \\cdot 7] \\div 10\\}^{3}",
        value: (((3 ** 2 - 5) ** 2 + 2 * 7) / 10) ** 3,
      },
    ],
    POTENZA_DOPO
  ),
  title: "Le potenze nelle espressioni",
  unit: UNIT,
});

const divisioneResto = skill({
  example: {
    prompt: [formula("47 \\div 6")],
    steps: [
      [
        text("Cerca il multiplo di 6 più grande che non supera 47."),
        formula("6 \\cdot 7 = 42 \\qquad 6 \\cdot 8 = 48 \\text{ è troppo}"),
      ],
      [
        text("Il quoziente è 7. Il resto è quello che avanza."),
        formula("47 - 42 = 5"),
      ],
      [text("Controlla."), formula("6 \\cdot 7 + 5 = 47")],
    ],
  },
  id: DIVISIONE_RESTO,
  lesson: [
    text(
      "Non sempre una divisione tra numeri naturali «viene giusta». 17 diviso 5 fa 3, e avanzano 2."
    ),
    formula("17 = 5 \\cdot 3 + 2"),
    text(
      "17 è il dividendo, 5 è il divisore, 3 è il quoziente e 2 è il resto."
    ),
    formula(
      "\\text{dividendo} = \\text{divisore} \\cdot \\text{quoziente} + \\text{resto}"
    ),
    text(
      "Il resto è sempre più piccolo del divisore. Se il resto è 0, la divisione è esatta."
    ),
  ],
  problems: ramp(
    [
      [17, 5],
      [23, 4],
      [30, 6],
      [47, 6],
      [58, 9],
      [75, 8],
      [100, 7],
      [91, 13],
      [124, 11],
      [200, 12],
      [365, 7],
      [1000, 15],
    ] as const,
    ([dividend, divisor]) => ({
      prompt: [
        text("Fai la divisione con resto."),
        formula(`${dividend} \\div ${divisor}`),
      ],
      steps: [
        ask("Quoziente", Math.floor(dividend / divisor)),
        ask("Resto", dividend % divisor),
      ],
    })
  ),
  title: "La divisione con resto",
  unit: UNIT,
});

const divisorsOf = (value: number): readonly number[] =>
  Array.from({ length: value }, (_unused, index) => index + 1).filter(
    (candidate) => value % candidate === 0
  );

const divisori = skill({
  example: {
    prompt: [text("Trova tutti i divisori di 18.")],
    steps: [
      [
        text("Prova i numeri in ordine e scrivi le coppie che danno 18."),
        formula("1 \\cdot 18 \\qquad 2 \\cdot 9 \\qquad 3 \\cdot 6"),
      ],
      [
        text(
          "4 e 5 non dividono 18. Dopo arriva 6, che c’è già: puoi fermarti."
        ),
      ],
      [text("I divisori sono sei."), formula("1,\\ 2,\\ 3,\\ 6,\\ 9,\\ 18")],
    ],
  },
  id: DIVISORI,
  lesson: [
    text(
      "Un numero è divisore di un altro se lo divide con resto 0. 4 è divisore di 12, perché 12 ÷ 4 = 3 esatto. 5 non lo è."
    ),
    text(
      "La stessa cosa si dice al contrario: 12 è multiplo di 4. I multipli di 4 sono i numeri della sua tabellina."
    ),
    formula("4,\\ 8,\\ 12,\\ 16,\\ 20,\\ \\ldots"),
    text(
      "I divisori di un numero sono pochi e finiscono. I multipli non finiscono mai."
    ),
    text(
      "Ogni numero ha tra i divisori 1 e se stesso. I divisori vanno a coppie: se 2 divide 18, anche 18 ÷ 2 = 9 lo divide."
    ),
  ],
  needs: [DIVISIONE_RESTO],
  problems: ramp(
    [6, 10, 12, 15, 9, 20, 16, 28, 36, 45, 60, 72] as const,
    (value) => {
      const divisors = divisorsOf(value);

      return {
        prompt: [text(`Considera i divisori di ${value}.`)],
        steps: [
          ask(`Quanti divisori ha ${value}?`, divisors.length),
          ask(
            `Qual è il divisore più grande di ${value}, escluso ${value}?`,
            divisors.at(-2) ?? 1
          ),
        ],
      };
    }
  ),
  title: "Multipli e divisori",
  unit: UNIT,
});

const digitSum = (value: number): number =>
  value < 10 ? value : (value % 10) + digitSum(Math.floor(value / 10));

const TESTED = [2, 3, 5, 9, 10] as const;

const divisibilita = skill({
  example: {
    prompt: [text("Per quali tra 2, 3, 5, 9 e 10 è divisibile 135?")],
    steps: [
      [
        text(
          "Ultima cifra 5: è divisibile per 5. Non è pari, quindi non per 2 e non per 10."
        ),
      ],
      [text("Somma delle cifre."), formula("1 + 3 + 5 = 9")],
      [
        text(
          "9 è divisibile per 3 e per 9, quindi lo è anche 135. In tutto tre numeri: 3, 5 e 9."
        ),
      ],
    ],
  },
  id: DIVISIBILITA,
  lesson: [
    text(
      "Per sapere se un numero è divisibile per un altro spesso non serve fare la divisione. Bastano le cifre."
    ),
    text("Per 2: l’ultima cifra è pari, cioè 0, 2, 4, 6 oppure 8."),
    text("Per 5: l’ultima cifra è 0 oppure 5."),
    text("Per 10: l’ultima cifra è 0."),
    text("Per 3: la somma delle cifre è divisibile per 3."),
    text("Per 9: la somma delle cifre è divisibile per 9."),
    formula("234 \\;\\rightarrow\\; 2 + 3 + 4 = 9"),
    text(
      "9 è divisibile per 3 e per 9, quindi anche 234 lo è. L’ultima cifra è 4, quindi 234 è divisibile anche per 2."
    ),
  ],
  needs: [DIVISORI],
  problems: ramp(
    [24, 35, 50, 81, 111, 90, 126, 205, 372, 495, 1011, 7290] as const,
    (value) => ({
      prompt: [text(`Usa i criteri di divisibilità sul numero ${value}.`)],
      steps: [
        ask("Somma delle cifre", digitSum(value)),
        ask(
          `Quanti tra 2, 3, 5, 9 e 10 dividono ${value}?`,
          TESTED.filter((divisor) => value % divisor === 0).length
        ),
      ],
    })
  ),
  title: "I criteri di divisibilità",
  unit: UNIT,
});

const smallestPrimeFactor = (value: number): number =>
  divisorsOf(value).find((divisor) => divisor > 1) ?? value;

const primi = skill({
  example: {
    prompt: [text("91 è primo? Trova il suo più piccolo divisore primo.")],
    steps: [
      [
        text(
          "Non è pari. Somma delle cifre 10: non è divisibile per 3. Non finisce per 0 o 5: non è divisibile per 5."
        ),
      ],
      [text("Prova 7."), formula("91 \\div 7 = 13")],
      [
        text(
          "La divisione è esatta: 91 = 7 · 13 non è primo. Il suo più piccolo divisore primo è 7."
        ),
      ],
    ],
  },
  id: PRIMI,
  lesson: [
    text(
      "Un numero primo ha esattamente due divisori: 1 e se stesso. Non si può scrivere come prodotto di due numeri più piccoli."
    ),
    formula("2,\\ 3,\\ 5,\\ 7,\\ 11,\\ 13,\\ 17,\\ 19,\\ 23,\\ 29,\\ \\ldots"),
    text(
      "1 non è primo, perché ha un solo divisore. 2 è l’unico primo pari: ogni altro numero pari è divisibile per 2."
    ),
    text("Un numero che non è primo si chiama composto. Esempio: 15 = 3 · 5."),
    text(
      "Per capire se un numero è primo, prova a dividerlo per i primi in ordine: 2, 3, 5, 7, 11… Puoi fermarti quando il primo, moltiplicato per se stesso, supera il numero."
    ),
    text(
      "Esempio: per 97 basta provare 2, 3, 5 e 7, perché 11 · 11 = 121 supera 97. Nessuno lo divide, quindi 97 è primo."
    ),
  ],
  needs: [DIVISIBILITA],
  problems: ramp(
    [15, 21, 49, 55, 29, 77, 87, 91, 119, 97, 143, 221] as const,
    (value) => ({
      prompt: [
        text(
          `Trova il più piccolo divisore primo di ${value}. Se ${value} è primo, la risposta è ${value} stesso.`
        ),
      ],
      steps: [ask("Divisore primo più piccolo", smallestPrimeFactor(value))],
    })
  ),
  title: "I numeri primi",
  unit: UNIT,
});

const PRIMES = [2, 3, 5, 7, 11] as const;
const LETTERS = ["a", "b", "c", "d", "e"] as const;

const exponentOf = (value: number, prime: number): number =>
  value % prime === 0 ? 1 + exponentOf(value / prime, prime) : 0;

const fattori = skill({
  contains: [
    [PRIMI, 0.5],
    [POTENZE, 0.3],
  ],
  example: {
    prompt: [text("Scomponi 60 in fattori primi.")],
    steps: [
      [
        text("Dividi per 2 finché puoi."),
        formula("60 \\div 2 = 30 \\qquad 30 \\div 2 = 15"),
      ],
      [
        text("15 non è pari. Passa a 3, poi a 5."),
        formula("15 \\div 3 = 5 \\qquad 5 \\div 5 = 1"),
      ],
      [
        text("Hai diviso due volte per 2, una per 3 e una per 5."),
        formula("60 = 2^{2} \\cdot 3 \\cdot 5"),
      ],
    ],
  },
  id: FATTORI,
  lesson: [
    text(
      "Ogni numero composto si scrive come prodotto di numeri primi. Questa scrittura si chiama scomposizione in fattori primi."
    ),
    formula("12 = 2 \\cdot 2 \\cdot 3 = 2^{2} \\cdot 3"),
    text(
      "Metodo. Dividi il numero per il primo più piccolo che lo divide. Ripeti con il risultato, finché arrivi a 1."
    ),
    text(
      "I primi usati sono i fattori. Un fattore che compare più volte si scrive come potenza."
    ),
    text(
      "Qualunque strada tu prenda, la scomposizione finale è sempre la stessa. Controllo: moltiplica i fattori e ritrova il numero."
    ),
  ],
  needs: [PRIMI, POTENZE],
  problems: ramp(
    [12, 18, 20, 45, 36, 72, 84, 150, 126, 360, 495, 1400] as const,
    (value) => {
      const present = PRIMES.filter((prime) => value % prime === 0);

      const pattern = present
        .map((prime, index) => `${prime}^{${LETTERS[index] ?? "n"}}`)
        .join(" \\cdot ");

      return {
        prompt: [
          text("Scomponi in fattori primi e trova gli esponenti."),
          formula(`${value} = ${pattern}`),
        ],
        steps: present.map((prime, index) =>
          ask(`${LETTERS[index] ?? "n"} =`, exponentOf(value, prime))
        ),
      };
    }
  ),
  title: "La scomposizione in fattori primi",
  unit: UNIT,
});

const mcd = skill({
  contains: [[FATTORI, 0.5]],
  example: {
    prompt: [text("Calcola MCD(36, 60).")],
    steps: [
      [
        text("Scomponi i due numeri."),
        formula("36 = 2^{2} \\cdot 3^{2} \\qquad 60 = 2^{2} \\cdot 3 \\cdot 5"),
      ],
      [
        text(
          "Fattori comuni: 2 e 3. Il 5 sta solo in 60 e non conta. Prendi l’esponente più piccolo di ciascuno."
        ),
        formula("2^{2} \\cdot 3^{1}"),
      ],
      [text("Moltiplica."), formula("\\text{MCD}(36, 60) = 12")],
    ],
  },
  id: MCD,
  lesson: [
    text(
      "Il massimo comune divisore di due numeri, in breve MCD, è il più grande numero che li divide entrambi."
    ),
    text(
      "Con numeri piccoli si elencano i divisori. Divisori di 12: 1, 2, 3, 4, 6, 12. Divisori di 18: 1, 2, 3, 6, 9, 18. Il più grande in comune è 6."
    ),
    formula("\\text{MCD}(12, 18) = 6"),
    text(
      "Con numeri grandi si usa la scomposizione: si prendono solo i fattori primi comuni, ciascuno con l’esponente più piccolo."
    ),
    text(
      "Se non c’è nessun fattore primo in comune, il MCD è 1. I due numeri si dicono allora primi tra loro. Esempio: 8 e 15."
    ),
  ],
  needs: [FATTORI],
  problems: ramp(
    [
      [6, 9],
      [8, 12],
      [10, 25],
      [12, 18],
      [8, 15],
      [24, 36],
      [45, 60],
      [28, 42],
      [72, 120],
      [12, 18, 30],
      [84, 126],
      [60, 90, 150],
    ] as const,
    (values) => ({
      prompt: [formula(`\\text{MCD}(${values.join(",\\ ")})`)],
      steps: [ask("MCD", gcdOf(values))],
    })
  ),
  title: "Il massimo comune divisore",
  unit: UNIT,
});

const mcm = skill({
  after: [MCD],
  contains: [[FATTORI, 0.5]],
  example: {
    prompt: [text("Calcola mcm(12, 18).")],
    steps: [
      [
        text("Scomponi i due numeri."),
        formula("12 = 2^{2} \\cdot 3 \\qquad 18 = 2 \\cdot 3^{2}"),
      ],
      [
        text(
          "Prendi tutti i fattori, 2 e 3, ciascuno con l’esponente più grande."
        ),
        formula("2^{2} \\cdot 3^{2}"),
      ],
      [text("Moltiplica."), formula("\\text{mcm}(12, 18) = 36")],
    ],
  },
  id: MCM,
  lesson: [
    text(
      "Il minimo comune multiplo di due numeri, in breve mcm, è il più piccolo numero che è multiplo di entrambi."
    ),
    text(
      "Con numeri piccoli si elencano i multipli. Multipli di 4: 4, 8, 12, 16… Multipli di 6: 6, 12, 18… Il primo in comune è 12."
    ),
    formula("\\text{mcm}(4, 6) = 12"),
    text(
      "Con numeri grandi si usa la scomposizione: si prendono tutti i fattori primi, comuni e non comuni, ciascuno con l’esponente più grande."
    ),
    text(
      "Il prodotto dei due numeri è sempre un multiplo comune, ma spesso non è il più piccolo: 4 · 6 = 24, mentre il mcm è 12. Il prodotto è il mcm solo quando i due numeri sono primi tra loro."
    ),
    text(
      "Il mcm servirà subito con le frazioni: è il denominatore comune più comodo."
    ),
  ],
  misconceptions: [
    {
      answer: 24,
      description:
        "Prendi come mcm il prodotto dei due numeri, anche quando hanno fattori in comune",
      id: MCM_PRODOTTO,
      note: "Il prodotto è un multiplo comune, ma non sempre il più piccolo. 8 e 12 hanno in comune il fattore 4: il mcm è 24, non 96.",
      question: "Quanto vale mcm(8, 12)?",
    },
  ],
  needs: [FATTORI],
  problems: ramp(
    [
      [2, 3],
      [4, 6],
      [3, 9],
      [6, 8],
      [5, 7],
      [10, 15],
      [12, 18],
      [9, 12],
      [2, 3, 4],
      [20, 30],
      [24, 36],
      [6, 10, 15],
    ] as const,
    (values) => ({
      prompt: [formula(`\\text{mcm}(${values.join(",\\ ")})`)],
      steps: [
        ask("mcm", lcmOf(values), {
          trap: {
            misconceptionId: MCM_PRODOTTO,
            value: productOf(values),
          },
        }),
      ],
    })
  ),
  title: "Il minimo comune multiplo",
  unit: UNIT,
});

/** A word problem, the numbers it turns on and which of the two tools solves it. */
interface Story {
  readonly story: string;
  readonly question: string;
  readonly tool: "mcd" | "mcm";
  readonly values: readonly number[];
}

const stories: readonly Story[] = [
  {
    question: "Dopo quanti minuti ripartono insieme?",
    story:
      "Due autobus partono insieme dal capolinea. Il primo riparte ogni 6 minuti, il secondo ogni 8.",
    tool: "mcm",
    values: [6, 8],
  },
  {
    question: "Quanti sacchetti si possono fare al massimo?",
    story:
      "Hai 12 caramelle alla menta e 18 alla frutta. Vuoi fare sacchetti tutti uguali, senza avanzi.",
    tool: "mcd",
    values: [12, 18],
  },
  {
    question: "Dopo quanti secondi lampeggiano di nuovo insieme?",
    story:
      "Due luci lampeggiano insieme. Poi una lampeggia ogni 4 secondi, l’altra ogni 10.",
    tool: "mcm",
    values: [4, 10],
  },
  {
    question: "Quanti centimetri è lungo ogni pezzo?",
    story:
      "Due nastri sono lunghi 24 cm e 40 cm. Vuoi tagliarli in pezzi tutti uguali, i più lunghi possibile, senza avanzi.",
    tool: "mcd",
    values: [24, 40],
  },
  {
    question: "Dopo quanti giorni vanno di nuovo in piscina lo stesso giorno?",
    story:
      "Anna va in piscina ogni 3 giorni, Bruno ogni 4. Oggi ci sono andati tutti e due.",
    tool: "mcm",
    values: [3, 4],
  },
  {
    question:
      "Quanti centimetri misura il lato della piastrella più grande possibile?",
    story:
      "Un pavimento rettangolare misura 180 cm per 120 cm. Vuoi coprirlo con piastrelle quadrate intere, tutte uguali.",
    tool: "mcd",
    values: [180, 120],
  },
  {
    question: "Dopo quanti giorni cadono di nuovo nello stesso giorno?",
    story:
      "Tre controlli si ripetono ogni 4, ogni 6 e ogni 9 giorni. Oggi sono caduti tutti insieme.",
    tool: "mcm",
    values: [4, 6, 9],
  },
  {
    question: "Quante squadre si possono formare al massimo?",
    story:
      "In palestra ci sono 36 ragazzi e 48 ragazze. Si formano squadre tutte con lo stesso numero di ragazzi e lo stesso numero di ragazze, senza lasciare fuori nessuno.",
    tool: "mcd",
    values: [36, 48],
  },
  {
    question: "Quanti denti deve girare la prima ruota?",
    story:
      "Due ruote dentate ingranate hanno 12 e 20 denti. Parti da una posizione segnata e aspetti che tornino tutte e due in quella posizione.",
    tool: "mcm",
    values: [12, 20],
  },
  {
    question: "Quanti mazzi si possono fare al massimo?",
    story:
      "Un fioraio ha 60 rose, 84 tulipani e 108 margherite. Fa mazzi tutti uguali e usa tutti i fiori.",
    tool: "mcd",
    values: [60, 84, 108],
  },
];

const problemi = skill({
  contains: [
    [MCD, 0.8],
    [MCM, 0.8],
  ],
  example: {
    prompt: [
      text(
        "Due campane suonano insieme a mezzogiorno. Poi una suona ogni 10 minuti, l’altra ogni 15. Dopo quanti minuti suonano di nuovo insieme?"
      ),
    ],
    steps: [
      [
        text(
          "La risposta è un tempo che contiene un numero intero di giri da 10 e da 15: è un multiplo di tutti e due. Serve il mcm."
        ),
      ],
      [
        text("Scomponi e prendi tutti i fattori con l’esponente più grande."),
        formula(
          "10 = 2 \\cdot 5 \\qquad 15 = 3 \\cdot 5 \\qquad 2 \\cdot 3 \\cdot 5 = 30"
        ),
      ],
      [text("Suonano di nuovo insieme dopo 30 minuti.")],
    ],
  },
  id: PROBLEMI,
  lesson: [
    text(
      "Nei problemi il difficile è capire quale dei due strumenti serve. La domanda aiuta."
    ),
    text(
      "Serve il mcm quando più cose si ripetono con ritmi diversi e chiedi quando capitano di nuovo insieme. La risposta è più grande dei numeri dati."
    ),
    text(
      "Serve il MCD quando dividi più quantità in gruppi o pezzi uguali, i più grandi possibile, senza avanzi. La risposta è più piccola dei numeri dati."
    ),
    text(
      "Controllo veloce: una risposta più grande dei dati non può essere un MCD, e una più piccola non può essere un mcm."
    ),
  ],
  needs: [MCD, MCM],
  problems: ramp(stories, (entry) => ({
    prompt: [text(entry.story)],
    steps: [
      ask(
        entry.question,
        entry.tool === "mcd" ? gcdOf(entry.values) : lcmOf(entry.values)
      ),
    ],
  })),
  title: "Problemi con MCD e mcm",
  unit: UNIT,
});

export const numeriNaturali = [
  ordineProdotto,
  ordineParentesi,
  potenze,
  ordinePotenze,
  divisioneResto,
  divisori,
  divisibilita,
  primi,
  fattori,
  mcd,
  mcm,
  problemi,
];
