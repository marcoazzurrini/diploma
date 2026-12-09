import {
  add,
  ask,
  askFormula,
  formula,
  fraction,
  fractionTex,
  gcdOf,
  multiply,
  ramp,
  skill,
  subtract,
  text,
} from "./build.ts";
import type { Fraction, ProblemSpec, StepSpec } from "./build.ts";

/**
 * Unit 10: radicals. It starts from the roots of numbers of unit 5 and builds
 * the exact calculation with radicals: existence conditions, moving factors
 * out of and into a root, products, sums, rationalising, fractional exponents
 * and the first irrational equations.
 */

const UNIT = "Radicali";

const DEFINIZIONE = "mat.k.definizione";
const PORTARE_FUORI = "mat.k.portare-fuori";
const PORTARE_DENTRO = "mat.k.portare-dentro";
const PRODOTTO = "mat.k.prodotto";
const SIMILI = "mat.k.simili";
const ESPRESSIONI = "mat.k.espressioni";
const RAZIONALIZZARE = "mat.k.razionalizzare";
const RAZIONALIZZARE_BINOMIO = "mat.k.razionalizzare-binomio";
const ESPONENTE_RAZIONALE = "mat.k.esponente-razionale";
const EQUAZIONI_IRRAZIONALI = "mat.k.equazioni-irrazionali";

const N_FATTORI = "mat.n.fattori";
const Q_SOMMA = "mat.q.somma";
const P_POTENZA_DI_POTENZA = "mat.p.potenza-di-potenza";
const P_ESPONENTE_NEGATIVO = "mat.p.esponente-negativo";
const P_RADICE_CUBICA = "mat.p.radice-cubica";
const P_RADICE_PRODOTTO = "mat.p.radice-prodotto";
const L_MONOMI_SIMILI = "mat.l.monomi-simili";
const L_QUADRATO_BINOMIO = "mat.l.quadrato-binomio";
const L_SOMMA_PER_DIFFERENZA = "mat.l.somma-per-differenza";
const E_CONCETTO = "mat.e.concetto";
const E_DUE_LATI = "mat.e.due-lati";
const E_DISEQUAZIONI_VERSO = "mat.e.disequazioni-verso";
const E_SISTEMI_DISEQUAZIONI = "mat.e.sistemi-disequazioni";
const F_CONDIZIONI = "mat.f.condizioni";

const ZERO_ESCLUSO = `${DEFINIZIONE}.zero`;
const FUORI_INTERO = `${PORTARE_FUORI}.intero`;
const DENTRO_SENZA_POTENZA = `${PORTARE_DENTRO}.senza-potenza`;
const NON_SEMPLIFICATO = `${PRODOTTO}.non-semplificato`;
const SOMMA_RADICANDI = `${SIMILI}.radicandi`;
const DOPPIO_PRODOTTO = `${ESPRESSIONI}.doppio-prodotto`;
const SOLO_DENOMINATORE = `${RAZIONALIZZARE}.solo-denominatore`;
const QUADRATI_SOMMATI = `${RAZIONALIZZARE_BINOMIO}.somma`;
const ESPONENTE_PRODOTTO = `${ESPONENTE_RAZIONALE}.prodotto`;
const SENZA_VERIFICA = `${EQUAZIONI_IRRAZIONALI}.verifica`;

type Problem = Omit<ProblemSpec, "difficulty">;

const same = (entry: Problem): Problem => entry;

/** One radical with its coefficient, as `[coefficient, radicand]`: 3√2 is `[3, 2]`. */
type Term = readonly [coefficient: number, radicand: number];

/** The largest whole number whose power of the given index divides the radicand. */
const outsideOf = (radicand: number, index = 2): number => {
  let best = 1;

  for (let candidate = 2; candidate ** index <= radicand; candidate += 1) {
    if (radicand % candidate ** index === 0) {
      best = candidate;
    }
  }

  return best;
};

/** The exact root of a perfect power; a negative radicand needs an odd index. */
const wholeRoot = (value: number, index: number): number => {
  if (value < 0) {
    return -wholeRoot(-value, index);
  }

  let candidate = 0;

  while (candidate ** index < value) {
    candidate += 1;
  }

  return candidate;
};

const rootTex = (inner: string | number, index = 2): string =>
  index === 2 ? `\\sqrt{${inner}}` : `\\sqrt[${index}]{${inner}}`;

/** A radical with its coefficient as written by hand: `3\sqrt{2}`, `-\sqrt{5}`, `7`. */
const termTex = ([coefficient, radicand]: Term, index = 2): string => {
  if (radicand === 1) {
    return String(coefficient);
  }

  if (coefficient === 1) {
    return rootTex(radicand, index);
  }

  if (coefficient === -1) {
    return `-${rootTex(radicand, index)}`;
  }

  return `${coefficient}${rootTex(radicand, index)}`;
};

/** A sum of radicals as written by hand, with the signs between the terms. */
const sumTex = (terms: readonly Term[]): string =>
  terms
    .map((term, position) => {
      const [coefficient, radicand] = term;

      if (position === 0) {
        return termTex(term);
      }

      return coefficient < 0
        ? `- ${termTex([-coefficient, radicand])}`
        : `+ ${termTex(term)}`;
    })
    .join(" ");

/**
 * A sum of square roots in its simplest writing: every factor is out of its
 * root, like radicals are added, the terms go by rising radicand.
 */
const tidy = (terms: readonly Term[]): readonly Term[] => {
  const sums = new Map<number, number>();

  for (const [coefficient, radicand] of terms) {
    const outside = outsideOf(radicand);
    const inside = radicand / outside ** 2;

    sums.set(inside, (sums.get(inside) ?? 0) + coefficient * outside);
  }

  return [...sums.entries()]
    .flatMap(([inside, coefficient]): Term[] =>
      coefficient === 0 ? [] : [[coefficient, inside]]
    )
    .toSorted((first, second) => first[1] - second[1]);
};

const root = (coefficient: number, radicand: number): readonly Term[] => [
  [coefficient, radicand],
];

const whole = (value: number): readonly Term[] => [[value, 1]];

const plus = (...parts: readonly (readonly Term[])[]): readonly Term[] =>
  tidy(parts.flat());

const times = (
  first: readonly Term[],
  second: readonly Term[]
): readonly Term[] =>
  tidy(
    first.flatMap(([firstCoefficient, firstRadicand]) =>
      second.map(([secondCoefficient, secondRadicand]): Term => [
        firstCoefficient * secondCoefficient,
        firstRadicand * secondRadicand,
      ])
    )
  );

const power = (base: readonly Term[], exponent: number): readonly Term[] =>
  exponent === 1 ? tidy(base) : times(base, power(base, exponent - 1));

/** The coefficient of the root with the given radicand; radicand 1 is the part without root. */
const coefficientOf = (terms: readonly Term[], radicand: number): number => {
  const found = terms.find(([, inside]) => inside === radicand);

  return found === undefined ? 0 : found[0];
};

/** `ax + b` as written by hand; with a negative `a` the constant goes first. */
const linearTex = (slope: number, constant: number): string => {
  const size = Math.abs(slope) === 1 ? "x" : `${Math.abs(slope)}x`;

  if (slope < 0 && constant > 0) {
    return `${constant} - ${size}`;
  }

  const head = slope < 0 ? `-${size}` : size;

  if (constant === 0) {
    return head;
  }

  return constant > 0 ? `${head} + ${constant}` : `${head} - ${-constant}`;
};

const INTEGERS = Array.from(
  { length: 101 },
  (_unused, position) => position - 50
);

const isSmall = (value: number): boolean => Math.abs(value) <= 5;

const rootValue = (index: number, radicand: number): Problem => ({
  prompt: [text("Calcola il radicale."), formula(rootTex(radicand, index))],
  steps: [ask("Risultato", wholeRoot(radicand, index))],
});

const condition = (index: number, slope: number, constant: number): Problem => {
  const allowed = INTEGERS.filter((value) => slope * value + constant >= 0);
  const boundary = -constant / slope;
  const witness = slope > 0 ? (allowed.at(0) ?? 0) : (allowed.at(-1) ?? 0);

  return {
    prompt: [
      text("Trova la condizione di esistenza del radicale."),
      formula(rootTex(linearTex(slope, constant), index)),
    ],
    steps: [
      ask("Valore di x che annulla il radicando", boundary),
      ask(
        slope > 0
          ? "Più piccolo numero intero per cui il radicale esiste"
          : "Più grande numero intero per cui il radicale esiste",
        witness,
        witness === boundary
          ? {
              trap: {
                misconceptionId: ZERO_ESCLUSO,
                value: witness + Math.sign(slope),
              },
            }
          : {}
      ),
    ],
  };
};

const countExisting = (
  index: number,
  slope: number,
  constant: number
): Problem => ({
  prompt: [
    text(
      "Considera i numeri interi da −5 a 5, estremi compresi. Per quanti di loro il radicale esiste tra i numeri reali?"
    ),
    formula(rootTex(linearTex(slope, constant), index)),
  ],
  steps: [
    ask(
      "Quanti numeri interi",
      INTEGERS.filter(isSmall).filter(
        (value) => index % 2 === 1 || slope * value + constant >= 0
      ).length
    ),
  ],
});

const twoRoots = (
  first: readonly [slope: number, constant: number],
  second: readonly [slope: number, constant: number]
): Problem => {
  const allowed = INTEGERS.filter(
    (value) =>
      first[0] * value + first[1] >= 0 && second[0] * value + second[1] >= 0
  );

  return {
    prompt: [
      text(
        "L’espressione esiste solo se esistono tutti e due i radicali. Trova i numeri interi per cui esiste."
      ),
      formula(
        `${rootTex(linearTex(first[0], first[1]))} + ${rootTex(linearTex(second[0], second[1]))}`
      ),
    ],
    steps: [
      ask("Più piccolo numero intero per cui esiste", allowed.at(0) ?? 0),
      ask("Più grande numero intero per cui esiste", allowed.at(-1) ?? 0),
    ],
  };
};

const rootBelow = (
  numerator: number,
  slope: number,
  constant: number
): Problem => ({
  prompt: [
    text(
      "Qui il radicale sta al denominatore. Trova per quali x l’espressione esiste."
    ),
    formula(`\\frac{${numerator}}{${rootTex(linearTex(slope, constant))}}`),
  ],
  steps: [
    ask("Valore di x che annulla il radicando", -constant / slope),
    ask(
      "Più piccolo numero intero per cui l’espressione esiste",
      INTEGERS.find((value) => slope * value + constant > 0) ?? 0
    ),
  ],
});

const definizione = skill({
  contains: [[E_DISEQUAZIONI_VERSO, 0.3]],
  example: {
    prompt: [
      text("Trova la condizione di esistenza del radicale."),
      formula("\\sqrt{10 - 4x}"),
    ],
    steps: [
      [
        text("L’indice è 2, pari: il radicando non può essere negativo."),
        formula("10 - 4x \\ge 0"),
      ],
      [
        text("Porta 10 a destra. Poi dividi per −4: il verso cambia."),
        formula("-4x \\ge -10 \\quad \\Rightarrow \\quad x \\le 2{,}5"),
      ],
      [
        text(
          "Il radicale esiste per x minore o uguale a 2,5. Il più grande numero intero che va bene è 2."
        ),
      ],
    ],
  },
  id: DEFINIZIONE,
  lesson: [
    text(
      "Un radicale è una radice scritta con il suo segno. Il numero piccolo è l’indice. Quello che sta sotto il segno è il radicando."
    ),
    formula(
      "\\sqrt[n]{a} = b \\quad \\text{vuol dire} \\quad b^{n} = a \\qquad \\sqrt[3]{8} = 2 \\qquad \\sqrt[4]{81} = 3"
    ),
    text(
      "Indice pari: il radicando deve essere maggiore o uguale a 0, e anche il risultato lo è. La radice quadrata di −9 non esiste tra i numeri reali."
    ),
    text(
      "Indice dispari: il radicando può avere qualunque segno. Il risultato ha lo stesso segno del radicando."
    ),
    formula("\\sqrt[3]{-8} = -2 \\qquad \\sqrt[4]{-16} \\ \\text{non esiste}"),
    text(
      "Se nel radicando c’è una lettera, il radicale esiste solo per certi valori. La condizione di esistenza, in breve C.E., dice quali."
    ),
    text(
      "Con indice pari la C.E. è una disequazione: radicando maggiore o uguale a 0. Con indice dispari non c’è nessuna condizione."
    ),
    formula(
      "\\sqrt{x - 3} \\ \\text{esiste se} \\ x - 3 \\ge 0 \\ \\text{cioè} \\ x \\ge 3 \\qquad \\sqrt[3]{x - 3} \\ \\text{esiste sempre}"
    ),
    text(
      "Attenzione: lo zero va bene. Con x = 3 il radicando è 0, e la radice di 0 è 0. L’errore tipico è scrivere «maggiore» al posto di «maggiore o uguale»."
    ),
  ],
  misconceptions: [
    {
      answer: 7,
      description:
        "Escludi il valore che annulla il radicando, come se fosse un denominatore",
      id: ZERO_ESCLUSO,
      note: "Il radicando può essere 0: la radice di 0 è 0. La condizione è «maggiore o uguale a 0». √(x − 7) esiste già per x = 7.",
      question: "Qual è il più piccolo numero intero per cui √(x − 7) esiste?",
    },
  ],
  after: [F_CONDIZIONI],
  needs: [P_RADICE_CUBICA, E_DISEQUAZIONI_VERSO, E_SISTEMI_DISEQUAZIONI],
  problems: ramp(
    [
      rootValue(3, -64),
      rootValue(5, 32),
      condition(2, 1, -3),
      condition(2, 1, 5),
      condition(2, 2, -8),
      countExisting(3, 1, -2),
      condition(2, -1, 6),
      condition(4, 2, -5),
      condition(2, -2, 7),
      countExisting(2, 3, 6),
      countExisting(4, -2, 3),
      twoRoots([1, -2], [-1, 9]),
      twoRoots([2, 5], [-3, 10]),
      rootBelow(3, 2, -6),
    ],
    same
  ),
  title: "Radice n-esima e condizioni di esistenza",
  unit: UNIT,
});

const ordinal = (index: number): string =>
  index === 2 ? "a√b" : "a per la radice cubica di b";

const moveOut = (index: number, radicand: number): Problem => {
  const outside = outsideOf(radicand, index);

  return {
    prompt: [
      text(
        "Porta fuori dalla radice tutti i fattori possibili. Trova a e b, con b il più piccolo possibile."
      ),
      formula(`${rootTex(radicand, index)} = a${rootTex("b", index)}`),
    ],
    steps: [
      ask("a =", outside, {
        trap: { misconceptionId: FUORI_INTERO, value: outside ** index },
      }),
      ask("b =", radicand / outside ** index),
    ],
  };
};

const moveOutLetter = (
  index: number,
  coefficient: number,
  exponent: number
): Problem => {
  const outside = outsideOf(coefficient, index);

  return {
    prompt: [
      text(
        "Qui x è maggiore o uguale a 0. Porta fuori tutti i fattori possibili e trova a, m, b, r."
      ),
      formula(
        `${rootTex(`${coefficient}x^{${exponent}}`, index)} = a\\,x^{m}${rootTex("b\\,x^{r}", index)}`
      ),
    ],
    steps: [
      ask("a =", outside),
      ask("m =", Math.floor(exponent / index)),
      ask("b =", coefficient / outside ** index),
      ask("r =", exponent % index),
    ],
  };
};

const portareFuori = skill({
  contains: [[P_RADICE_PRODOTTO, 0.8]],
  example: {
    prompt: [
      text("Porta fuori tutti i fattori possibili, con x ≥ 0."),
      formula("\\sqrt[3]{24x^{5}}"),
    ],
    steps: [
      [
        text("L’indice è 3: cerca i cubi. Nel numero c’è 8, che è 2 al cubo."),
        formula("24 = 2^{3} \\cdot 3"),
      ],
      [
        text(
          "Nella lettera dividi l’esponente 5 per l’indice 3: fa 1, resto 2."
        ),
        formula("x^{5} = x^{3} \\cdot x^{2}"),
      ],
      [
        text("I cubi escono senza esponente. Il resto rimane sotto radice."),
        formula(
          "\\sqrt[3]{2^{3} \\cdot x^{3} \\cdot 3x^{2}} = 2x\\sqrt[3]{3x^{2}}"
        ),
      ],
    ],
  },
  id: PORTARE_FUORI,
  lesson: [
    text(
      "Con la radice quadrata lo sai già fare: un quadrato perfetto esce dalla radice. Da 4 esce 2."
    ),
    formula("\\sqrt{12} = \\sqrt{4 \\cdot 3} = 2\\sqrt{3}"),
    text(
      "La regola vale per ogni indice n. Esce un fattore che sotto radice ha esponente n. Qui a e b non sono negativi."
    ),
    formula(
      "\\sqrt[n]{a^{n} \\cdot b} = a\\sqrt[n]{b} \\qquad \\sqrt[3]{40} = \\sqrt[3]{2^{3} \\cdot 5} = 2\\sqrt[3]{5}"
    ),
    text(
      "Con numeri grandi scomponi in fattori primi. Ogni gruppo di n fattori uguali manda fuori un fattore."
    ),
    formula(
      "\\sqrt{360} = \\sqrt{2^{2} \\cdot 3^{2} \\cdot 2 \\cdot 5} = 2 \\cdot 3 \\cdot \\sqrt{10} = 6\\sqrt{10}"
    ),
    text(
      "Con una lettera dividi l’esponente per l’indice. Il quoziente è l’esponente fuori, il resto è l’esponente che rimane dentro. Serve x ≥ 0."
    ),
    formula(
      "\\sqrt{x^{5}} = \\sqrt{x^{4} \\cdot x} = x^{2}\\sqrt{x} \\qquad (5 = 2 \\cdot 2 + 1)"
    ),
    text(
      "L’errore tipico è portare fuori la potenza intera. Da un cubo come 8 esce 2, non 8."
    ),
  ],
  misconceptions: [
    {
      answer: outsideOf(54, 3),
      description:
        "Porti fuori la potenza perfetta intera, senza farne la radice",
      id: FUORI_INTERO,
      note: "Il fattore che esce passa dalla radice. 54 = 27 · 2, e la radice cubica di 27 è 3. Quindi fuori va 3, non 27.",
      question:
        "La radice cubica di 54 è uguale ad a per la radice cubica di 2. Quanto vale a?",
    },
  ],
  needs: [P_RADICE_PRODOTTO, N_FATTORI, DEFINIZIONE],
  problems: ramp(
    [
      moveOut(2, 50),
      moveOut(2, 72),
      moveOut(3, 16),
      moveOut(3, 81),
      moveOut(2, 180),
      moveOut(4, 32),
      moveOut(3, 375),
      moveOutLetter(2, 8, 3),
      moveOut(2, 1200),
      moveOut(3, 432),
      moveOutLetter(2, 27, 5),
      moveOutLetter(3, 16, 4),
      moveOutLetter(2, 48, 7),
      moveOutLetter(3, 54, 8),
    ],
    same
  ),
  title: "Portare un fattore fuori dalla radice",
  unit: UNIT,
});

const coefficientTex = (top: number, bottom: number): string => {
  if (bottom !== 1) {
    return fractionTex(top, bottom);
  }

  if (Math.abs(top) === 1) {
    return top < 0 ? "-" : "";
  }

  return String(top);
};

/** The radicand after a positive factor `top / bottom` has gone under the root. */
const insideOf = (
  top: number,
  bottom: number,
  radicand: number,
  index: number
): number => (Math.abs(top) ** index * radicand) / bottom ** index;

const moveIn = (
  top: number,
  bottom: number,
  radicand: number,
  index = 2
): Problem => ({
  prompt: [
    text(
      top < 0
        ? "Porta il fattore dentro la radice. Il segno meno resta fuori. Trova c."
        : "Porta il fattore dentro la radice. Trova c."
    ),
    formula(
      `${coefficientTex(top, bottom)}${rootTex(radicand, index)} = ${top < 0 ? "-" : ""}${rootTex("c", index)}`
    ),
  ],
  steps: [
    ask("c =", insideOf(top, bottom, radicand, index), {
      trap: {
        misconceptionId: DENTRO_SENZA_POTENZA,
        value: (Math.abs(top) * radicand) / bottom,
      },
    }),
  ],
});

const compare = (first: Term, second: Term): Problem => {
  const firstInside = insideOf(first[0], 1, first[1], 2);
  const secondInside = insideOf(second[0], 1, second[1], 2);

  return {
    prompt: [
      text(
        "Scrivi ciascun numero come una sola radice quadrata. Poi confronta i radicandi."
      ),
      formula(`${termTex(first)} \\qquad ${termTex(second)}`),
    ],
    steps: [
      ask("Radicando del primo numero", firstInside),
      ask("Radicando del secondo numero", secondInside),
      ask(
        "Radicando del numero più grande",
        Math.max(firstInside, secondInside)
      ),
    ],
  };
};

const moveInLetter = (
  coefficient: number,
  radicand: number,
  exponent: number
): Problem => {
  const outer = coefficient === 1 ? "x" : `${coefficient}x`;
  const inner = exponent === 0 ? String(radicand) : `${radicand}x`;

  return {
    prompt: [
      text(
        "Qui x è maggiore o uguale a 0. Porta dentro la radice tutto quello che sta fuori."
      ),
      formula(`${outer}${rootTex(inner)} = \\sqrt{\\ldots}`),
    ],
    steps: [
      askFormula(
        "Radicando",
        `${coefficient ** 2 * radicand}x^${exponent + 2}`
      ),
    ],
  };
};

const portareDentro = skill({
  contains: [[PORTARE_FUORI, 0.3]],
  example: {
    prompt: [
      text("Quale dei due numeri è più grande?"),
      formula("2\\sqrt{6} \\qquad 3\\sqrt{3}"),
    ],
    steps: [
      [
        text("Porta dentro il 2: sotto radice diventa 2² = 4."),
        formula("2\\sqrt{6} = \\sqrt{4 \\cdot 6} = \\sqrt{24}"),
      ],
      [
        text("Porta dentro il 3: sotto radice diventa 3² = 9."),
        formula("3\\sqrt{3} = \\sqrt{9 \\cdot 3} = \\sqrt{27}"),
      ],
      [
        text("27 è più grande di 24. Quindi il secondo numero è più grande."),
        formula(
          "\\sqrt{24} < \\sqrt{27} \\quad \\Rightarrow \\quad 2\\sqrt{6} < 3\\sqrt{3}"
        ),
      ],
    ],
  },
  id: PORTARE_DENTRO,
  lesson: [
    text(
      "È il percorso inverso di «portare fuori». Un fattore positivo entra nella radice elevato all’indice."
    ),
    formula("a\\sqrt[n]{b} = \\sqrt[n]{a^{n} \\cdot b} \\qquad (a \\ge 0)"),
    formula(
      "3\\sqrt{2} = \\sqrt{3^{2} \\cdot 2} = \\sqrt{18} \\qquad 2\\sqrt[3]{5} = \\sqrt[3]{2^{3} \\cdot 5} = \\sqrt[3]{40}"
    ),
    text(
      "Con la radice quadrata un fattore negativo non entra: il segno meno resta fuori. Entra solo il numero senza segno."
    ),
    formula("-2\\sqrt{3} = -\\sqrt{4 \\cdot 3} = -\\sqrt{12}"),
    text(
      "A che cosa serve: a confrontare. Tra due radici con lo stesso indice è più grande quella con il radicando più grande."
    ),
    text(
      "L’errore tipico è moltiplicare senza elevare. 3√2 non è √6: il 3 entra come 9."
    ),
  ],
  misconceptions: [
    {
      answer: insideOf(5, 1, 2, 2),
      description:
        "Moltiplichi il fattore per il radicando senza elevarlo all’indice",
      id: DENTRO_SENZA_POTENZA,
      note: "Il fattore entra elevato all’indice. 5√2 = √(5² · 2) = √50, non √10.",
      question: "5√2 = √c. Quanto vale c?",
    },
  ],
  needs: [PORTARE_FUORI],
  problems: ramp(
    [
      moveIn(2, 1, 3),
      moveIn(3, 1, 5),
      moveIn(10, 1, 2),
      moveIn(2, 1, 5, 3),
      moveIn(-2, 1, 7),
      compare([3, 2], [2, 5]),
      moveIn(1, 2, 8),
      moveIn(3, 1, 2, 3),
      moveIn(2, 3, 18),
      compare([2, 7], [3, 3]),
      moveInLetter(1, 3, 0),
      moveIn(2, 1, 3, 4),
      compare([5, 2], [7, 1]),
      moveInLetter(2, 5, 1),
    ],
    same
  ),
  title: "Portare un fattore dentro la radice",
  unit: UNIT,
});

/** The last line of a product: `coefficient · root(radicand)`, to be simplified. */
const closing = (
  tex: string,
  coefficient: number,
  radicand: number,
  index: number
): Problem => {
  const outside = outsideOf(radicand, index);
  const inside = radicand / outside ** index;

  if (inside === 1) {
    return {
      prompt: [text("Calcola."), formula(tex)],
      steps: [ask("Risultato", coefficient * outside)],
    };
  }

  return {
    prompt: [
      text(
        `Scrivi il risultato nella forma ${ordinal(index)}, con b il più piccolo possibile.`
      ),
      formula(`${tex} = a${rootTex("b", index)}`),
    ],
    steps: [
      ask("a =", coefficient * outside, {
        trap: { misconceptionId: NON_SEMPLIFICATO, value: coefficient },
      }),
      ask("b =", inside),
    ],
  };
};

const product = (first: Term, second: Term, index = 2): Problem =>
  closing(
    `${termTex(first, index)} \\cdot ${termTex(second, index)}`,
    first[0] * second[0],
    first[1] * second[1],
    index
  );

const quotient = (top: Term, bottom: Term, index = 2): Problem =>
  closing(
    `\\frac{${termTex(top, index)}}{${termTex(bottom, index)}}`,
    top[0] / bottom[0],
    top[1] / bottom[1],
    index
  );

const termPower = (base: Term, exponent: number): Problem =>
  closing(
    `\\left(${termTex(base)}\\right)^{${exponent}}`,
    base[0] ** exponent,
    base[1] ** exponent,
    2
  );

const letterProduct = (first: number, second: number): Problem => {
  const outside = outsideOf(first * second);

  return {
    prompt: [
      text(
        "Qui x è maggiore o uguale a 0. Moltiplica e porta fuori tutto il possibile. Trova a e b."
      ),
      formula(
        `${rootTex(`${first}x`)} \\cdot ${rootTex(`${second}x`)} = a\\,x\\sqrt{b}`
      ),
    ],
    steps: [ask("a =", outside), ask("b =", (first * second) / outside ** 2)],
  };
};

const prodotto = skill({
  contains: [
    [PORTARE_FUORI, 0.6],
    [P_RADICE_PRODOTTO, 0.5],
  ],
  example: {
    prompt: [
      text(
        "Scrivi il prodotto nella forma a√b, con b il più piccolo possibile."
      ),
      formula("3\\sqrt{6} \\cdot 2\\sqrt{10}"),
    ],
    steps: [
      [
        text("Moltiplica i numeri fuori tra loro e i radicandi tra loro."),
        formula("3 \\cdot 2 \\cdot \\sqrt{6 \\cdot 10} = 6\\sqrt{60}"),
      ],
      [
        text("Porta fuori: 60 = 4 · 15, e da 4 esce 2."),
        formula("6\\sqrt{60} = 6 \\cdot 2\\sqrt{15}"),
      ],
      [text("Moltiplica i numeri fuori."), formula("12\\sqrt{15}")],
    ],
  },
  id: PRODOTTO,
  lesson: [
    text(
      "Due radicali con lo stesso indice si moltiplicano così: una sola radice, con il prodotto dei radicandi."
    ),
    formula(
      "\\sqrt[n]{a} \\cdot \\sqrt[n]{b} = \\sqrt[n]{a \\cdot b} \\qquad \\sqrt{3} \\cdot \\sqrt{7} = \\sqrt{21}"
    ),
    text(
      "Per il quoziente è uguale: una sola radice, con il quoziente dei radicandi. Il divisore non può essere 0."
    ),
    formula(
      "\\frac{\\sqrt[n]{a}}{\\sqrt[n]{b}} = \\sqrt[n]{\\frac{a}{b}} \\qquad \\frac{\\sqrt{30}}{\\sqrt{6}} = \\sqrt{5}"
    ),
    text(
      "Se davanti ci sono dei numeri, lavora in due parti. Numeri fuori con numeri fuori, radicandi con radicandi."
    ),
    formula("2\\sqrt{3} \\cdot 5\\sqrt{2} = 10\\sqrt{6}"),
    text(
      "Un caso che torna spesso: una radice quadrata moltiplicata per se stessa dà il radicando. √5 · √5 = 5."
    ),
    text(
      "Alla fine controlla sempre se puoi portare fuori un fattore. L’errore tipico è fermarsi prima: √18 va scritto 3√2."
    ),
    text(
      "La regola chiede lo stesso indice. Una radice quadrata e una cubica non si uniscono in questo modo."
    ),
  ],
  misconceptions: [
    {
      answer: outsideOf(2 * 10),
      description:
        "Ti fermi dopo la moltiplicazione, senza portare fuori i fattori dal risultato",
      id: NON_SEMPLIFICATO,
      note: "Il risultato va semplificato. √2 · √10 = √20 = √(4 · 5) = 2√5. Quindi a = 2 e sotto radice resta 5.",
      question:
        "√2 · √10 = a√b, con b il più piccolo possibile. Quanto vale a?",
      remedyTopicId: PORTARE_FUORI,
    },
  ],
  needs: [PORTARE_FUORI],
  problems: ramp(
    [
      product([1, 2], [1, 8]),
      product([2, 3], [4, 5]),
      quotient([1, 50], [1, 2]),
      product([1, 6], [1, 3]),
      quotient([6, 10], [3, 2]),
      termPower([2, 3], 2),
      product([2, 3], [5, 6]),
      product([1, 4], [1, 6], 3),
      quotient([8, 60], [2, 5]),
      termPower([1, 2], 3),
      product([3, 10], [2, 15]),
      quotient([1, 81], [1, 3], 3),
      letterProduct(2, 6),
      letterProduct(3, 15),
    ],
    same
  ),
  title: "Prodotto e quoziente di radicali",
  unit: UNIT,
});

const radicandSum = (terms: readonly Term[]): number => {
  let total = 0;

  for (const [, radicand] of terms) {
    total += radicand;
  }

  return total;
};

const likeSum = (terms: readonly Term[]): Problem => {
  const result = tidy(terms);
  const [single] = result;

  if (result.length === 1 && single !== undefined) {
    return {
      prompt: [
        text(
          "Scrivi il risultato nella forma a√b, con b il più piccolo possibile."
        ),
        formula(`${sumTex(terms)} = a\\sqrt{b}`),
      ],
      steps: [
        ask("a =", single[0]),
        ask(
          "b =",
          single[1],
          terms.every(([coefficient]) => coefficient > 0)
            ? {
                trap: {
                  misconceptionId: SOMMA_RADICANDI,
                  value: radicandSum(terms),
                },
              }
            : {}
        ),
      ],
    };
  }

  return {
    prompt: [
      text(
        "Semplifica ogni radicale, poi somma tra loro solo i radicali simili."
      ),
      formula(sumTex(terms)),
    ],
    steps: result.map(([coefficient, inside]) =>
      ask(`Coefficiente di √${inside} nel risultato`, coefficient)
    ),
  };
};

const simili = skill({
  after: [L_MONOMI_SIMILI],
  contains: [[PORTARE_FUORI, 0.5]],
  example: {
    prompt: [
      text("Scrivi il risultato nella forma a√b."),
      formula("\\sqrt{45} - \\sqrt{20} + \\sqrt{80}"),
    ],
    steps: [
      [
        text("I radicandi sono diversi. Prima porta fuori i fattori."),
        formula(
          "\\sqrt{45} = 3\\sqrt{5} \\qquad \\sqrt{20} = 2\\sqrt{5} \\qquad \\sqrt{80} = 4\\sqrt{5}"
        ),
      ],
      [
        text("Ora sono tutti radicali simili: hanno tutti √5."),
        formula("3\\sqrt{5} - 2\\sqrt{5} + 4\\sqrt{5}"),
      ],
      [
        text("Somma i coefficienti. La radice resta uguale."),
        formula("(3 - 2 + 4)\\sqrt{5} = 5\\sqrt{5}"),
      ],
    ],
  },
  id: SIMILI,
  lesson: [
    text(
      "Due radicali sono simili se hanno lo stesso indice e lo stesso radicando. Può cambiare solo il numero davanti, cioè il coefficiente."
    ),
    text(
      "I radicali simili si sommano come i monomi simili: sommi i coefficienti, la radice resta uguale."
    ),
    formula("3\\sqrt{2} + 5\\sqrt{2} = (3 + 5)\\sqrt{2} = 8\\sqrt{2}"),
    text(
      "Radicali non simili non si sommano. √2 + √3 resta scritto così: non è √5."
    ),
    formula(
      "\\sqrt{9} + \\sqrt{16} = 3 + 4 = 7 \\qquad \\sqrt{9 + 16} = \\sqrt{25} = 5"
    ),
    text(
      "L’esempio qui sopra lo dimostra: la somma di due radici non è la radice della somma. Per lo stesso motivo la radice di a² + b² non è a + b."
    ),
    text(
      "A volte due radicali sembrano diversi ma non lo sono. Porta fuori i fattori, poi guarda di nuovo."
    ),
    formula("\\sqrt{8} + \\sqrt{2} = 2\\sqrt{2} + \\sqrt{2} = 3\\sqrt{2}"),
    text("Ricorda: √2 da sola ha coefficiente 1."),
  ],
  misconceptions: [
    {
      answer: wholeRoot(9, 2) + wholeRoot(16, 2),
      description:
        "Sommi i radicandi, come se la somma di due radici fosse la radice della somma",
      id: SOMMA_RADICANDI,
      note: "Si sommano i coefficienti di radicali simili, mai i radicandi. √9 + √16 = 3 + 4 = 7, mentre √25 = 5.",
      question: "Quanto fa √9 + √16?",
    },
  ],
  needs: [PORTARE_FUORI],
  problems: ramp(
    [
      likeSum([
        [3, 2],
        [5, 2],
      ]),
      likeSum([
        [7, 3],
        [-4, 3],
      ]),
      likeSum([
        [1, 5],
        [6, 5],
        [-2, 5],
      ]),
      likeSum([
        [2, 7],
        [-9, 7],
      ]),
      likeSum([
        [1, 8],
        [1, 2],
      ]),
      likeSum([
        [1, 12],
        [1, 27],
      ]),
      likeSum([
        [1, 50],
        [-1, 18],
      ]),
      likeSum([
        [3, 20],
        [2, 45],
      ]),
      likeSum([
        [2, 3],
        [1, 2],
        [4, 3],
        [-5, 2],
      ]),
      likeSum([
        [1, 75],
        [-2, 12],
        [1, 48],
      ]),
      likeSum([
        [2, 98],
        [-3, 32],
        [1, 72],
      ]),
      likeSum([
        [1, 12],
        [1, 8],
        [1, 27],
        [-1, 2],
      ]),
      likeSum([
        [3, 50],
        [-2, 45],
        [-1, 98],
        [1, 80],
      ]),
    ],
    same
  ),
  title: "Somma di radicali simili",
  unit: UNIT,
});

/** The radicand of the only root left in a result, or 1 when no root is left. */
const rootLeft = (terms: readonly Term[]): number =>
  terms.find(([, inside]) => inside !== 1)?.[1] ?? 1;

/** The steps for a result `a + b√c`; a result without root is asked as one number. */
const wholeAndRoot = (
  tex: string,
  value: readonly Term[],
  trap?: StepSpec["trap"]
): Problem => {
  const inside = rootLeft(value);

  if (inside === 1) {
    return {
      prompt: [
        text("Calcola. Il risultato è un numero senza radici."),
        formula(tex),
      ],
      steps: [ask("Risultato", coefficientOf(value, 1))],
    };
  }

  return {
    prompt: [
      text("Calcola e scrivi il risultato nella forma indicata. Trova a e b."),
      formula(`${tex} = a + b\\sqrt{${inside}}`),
    ],
    steps: [
      ask("a =", coefficientOf(value, 1)),
      ask(
        "b =",
        coefficientOf(value, inside),
        trap === undefined ? {} : { trap }
      ),
    ],
  };
};

const NO_DOUBLE = { misconceptionId: DOPPIO_PRODOTTO, value: 0 };

const espressioni = skill({
  contains: [
    [PRODOTTO, 0.6],
    [SIMILI, 0.6],
  ],
  example: {
    prompt: [
      text("Calcola e scrivi il risultato nella forma a + b√6."),
      formula("\\left(\\sqrt{6} - 2\\right)\\left(\\sqrt{6} + 5\\right)"),
    ],
    steps: [
      [
        text(
          "Moltiplica ogni termine della prima parentesi per ogni termine della seconda."
        ),
        formula("\\sqrt{6} \\cdot \\sqrt{6} + 5\\sqrt{6} - 2\\sqrt{6} - 10"),
      ],
      [text("√6 · √6 fa 6."), formula("6 + 5\\sqrt{6} - 2\\sqrt{6} - 10")],
      [
        text("Somma i numeri tra loro e i radicali simili tra loro."),
        formula("-4 + 3\\sqrt{6}"),
      ],
    ],
  },
  id: ESPRESSIONI,
  lesson: [
    text(
      "In un’espressione tratta ogni radice come una lettera. Valgono le regole dei polinomi: proprietà distributiva e prodotti notevoli."
    ),
    formula(
      "\\sqrt{2}\\left(\\sqrt{2} + 5\\right) = \\sqrt{2} \\cdot \\sqrt{2} + 5\\sqrt{2} = 2 + 5\\sqrt{2}"
    ),
    text(
      "C’è una cosa in più rispetto alle lettere: una radice quadrata al quadrato dà il radicando, senza radice."
    ),
    text("Quadrato di un binomio: non dimenticare il doppio prodotto."),
    formula(
      "\\left(\\sqrt{5} + 1\\right)^{2} = 5 + 2\\sqrt{5} + 1 = 6 + 2\\sqrt{5}"
    ),
    text(
      "Somma per differenza: il risultato è la differenza dei quadrati, e le radici spariscono."
    ),
    formula(
      "\\left(\\sqrt{7} + 2\\right)\\left(\\sqrt{7} - 2\\right) = 7 - 4 = 3"
    ),
    text(
      "Alla fine somma i numeri con i numeri e i radicali simili tra loro. Un numero e un radicale non si fondono: 2 + 5√2 resta così."
    ),
  ],
  misconceptions: [
    {
      answer: coefficientOf(power(plus(root(1, 3), whole(1)), 2), 3),
      description:
        "Nel quadrato di un binomio con una radice dimentichi il doppio prodotto",
      id: DOPPIO_PRODOTTO,
      note: "(√3 + 1)² = 3 + 2 · √3 · 1 + 1 = 4 + 2√3. Il doppio prodotto è il termine che conserva la radice.",
      question: "(√3 + 1)² = a + b√3. Quanto vale b?",
      remedyTopicId: L_QUADRATO_BINOMIO,
    },
  ],
  needs: [PRODOTTO, SIMILI, L_QUADRATO_BINOMIO, L_SOMMA_PER_DIFFERENZA],
  problems: ramp(
    [
      wholeAndRoot(
        "\\sqrt{3}\\left(\\sqrt{3} + 2\\right)",
        times(root(1, 3), plus(root(1, 3), whole(2)))
      ),
      wholeAndRoot(
        "\\sqrt{2}\\left(\\sqrt{8} - 3\\right)",
        times(root(1, 2), plus(root(1, 8), whole(-3)))
      ),
      wholeAndRoot(
        "\\left(\\sqrt{5} + 2\\right)\\left(\\sqrt{5} - 2\\right)",
        times(plus(root(1, 5), whole(2)), plus(root(1, 5), whole(-2)))
      ),
      wholeAndRoot(
        "\\left(\\sqrt{2} + 3\\right)^{2}",
        power(plus(root(1, 2), whole(3)), 2),
        NO_DOUBLE
      ),
      wholeAndRoot(
        "\\left(\\sqrt{7} - \\sqrt{2}\\right)\\left(\\sqrt{7} + \\sqrt{2}\\right)",
        times(plus(root(1, 7), root(-1, 2)), plus(root(1, 7), root(1, 2)))
      ),
      wholeAndRoot(
        "\\sqrt{2}\\left(\\sqrt{6} + \\sqrt{2}\\right)",
        times(root(1, 2), plus(root(1, 6), root(1, 2)))
      ),
      wholeAndRoot(
        "\\left(2\\sqrt{3} - 1\\right)\\left(\\sqrt{3} + 2\\right)",
        times(plus(root(2, 3), whole(-1)), plus(root(1, 3), whole(2)))
      ),
      wholeAndRoot(
        "\\left(\\sqrt{5} - 3\\right)^{2}",
        power(plus(root(1, 5), whole(-3)), 2),
        NO_DOUBLE
      ),
      wholeAndRoot(
        "\\left(3\\sqrt{2} + 1\\right)\\left(3\\sqrt{2} - 1\\right)",
        times(plus(root(3, 2), whole(1)), plus(root(3, 2), whole(-1)))
      ),
      wholeAndRoot(
        "\\left(\\sqrt{2} + \\sqrt{3}\\right)^{2}",
        power(plus(root(1, 2), root(1, 3)), 2),
        NO_DOUBLE
      ),
      wholeAndRoot(
        "\\left(2\\sqrt{5} - \\sqrt{3}\\right)\\left(\\sqrt{5} + 2\\sqrt{3}\\right)",
        times(plus(root(2, 5), root(-1, 3)), plus(root(1, 5), root(2, 3)))
      ),
      wholeAndRoot(
        "\\left(\\sqrt{3} + 2\\right)^{2} - 4\\left(\\sqrt{3} + 1\\right)",
        plus(
          power(plus(root(1, 3), whole(2)), 2),
          times(whole(-4), plus(root(1, 3), whole(1)))
        )
      ),
      wholeAndRoot(
        "\\left(2\\sqrt{3} - \\sqrt{2}\\right)^{2} + \\sqrt{96}",
        plus(power(plus(root(2, 3), root(-1, 2)), 2), root(1, 96))
      ),
      wholeAndRoot(
        "\\left(1 + \\sqrt{2}\\right)^{3}",
        power(plus(whole(1), root(1, 2)), 3)
      ),
    ],
    same
  ),
  title: "Espressioni con i radicali",
  unit: UNIT,
});

const rationalise = (top: Term, bottom: Term): Problem => {
  const outside = outsideOf(top[1] * bottom[1]);
  const inside = (top[1] * bottom[1]) / outside ** 2;
  const result = fraction(top[0] * outside, bottom[0] * bottom[1]);
  const tex = `\\frac{${termTex(top)}}{${termTex(bottom)}}`;

  const trap =
    top[1] === 1
      ? { trap: { misconceptionId: SOLO_DENOMINATORE, value: 1 } }
      : {};

  if (result.bottom === 1) {
    return {
      prompt: [
        text(
          "Razionalizza il denominatore. Il risultato non ha più denominatore: trova a e b, con b il più piccolo possibile."
        ),
        formula(`${tex} = a\\sqrt{b}`),
      ],
      steps: [ask("a =", result.top), ask("b =", inside, trap)],
    };
  }

  return {
    prompt: [
      text(
        "Razionalizza il denominatore. Trova a, b, c: frazione ridotta ai minimi termini e b il più piccolo possibile."
      ),
      formula(`${tex} = \\frac{a\\sqrt{b}}{c}`),
    ],
    steps: [
      ask("a =", result.top),
      ask("b =", inside, trap),
      ask("c =", result.bottom),
    ],
  };
};

const rationaliseSum = (top: readonly Term[], radicand: number): Problem => {
  const expanded = times(top, root(1, radicand));

  return wholeAndRoot(
    `\\frac{${sumTex(top)}}{${rootTex(radicand)}}`,
    expanded.map(([coefficient, inside]): Term => [
      coefficient / radicand,
      inside,
    ])
  );
};

const razionalizzare = skill({
  contains: [[PRODOTTO, 0.4]],
  example: {
    prompt: [
      text("Razionalizza il denominatore e riduci la frazione."),
      formula("\\frac{12}{5\\sqrt{6}}"),
    ],
    steps: [
      [
        text("Moltiplica numeratore e denominatore per √6."),
        formula(
          "\\frac{12}{5\\sqrt{6}} \\cdot \\frac{\\sqrt{6}}{\\sqrt{6}} = \\frac{12\\sqrt{6}}{5 \\cdot 6}"
        ),
      ],
      [
        text("Al denominatore √6 · √6 ha dato 6: la radice è sparita."),
        formula("\\frac{12\\sqrt{6}}{30}"),
      ],
      [
        text("Riduci 12 e 30: dividi tutti e due per 6."),
        formula("\\frac{2\\sqrt{6}}{5}"),
      ],
    ],
  },
  id: RAZIONALIZZARE,
  lesson: [
    text(
      "Razionalizzare vuol dire riscrivere una frazione senza radici al denominatore. Il valore della frazione non cambia."
    ),
    text(
      "L’idea: √b · √b = b. Allora moltiplichi sopra e sotto per la stessa radice del denominatore."
    ),
    formula(
      "\\frac{a}{\\sqrt{b}} = \\frac{a}{\\sqrt{b}} \\cdot \\frac{\\sqrt{b}}{\\sqrt{b}} = \\frac{a\\sqrt{b}}{b}"
    ),
    formula(
      "\\frac{3}{\\sqrt{5}} = \\frac{3\\sqrt{5}}{5} \\qquad \\frac{6}{\\sqrt{3}} = \\frac{6\\sqrt{3}}{3} = 2\\sqrt{3}"
    ),
    text(
      "Funziona perché moltiplichi per una frazione che vale 1. Dopo, riduci la frazione tra i numeri fuori dalla radice."
    ),
    text(
      "Se il denominatore ha anche un numero davanti, basta moltiplicare per la sola radice. Il numero resta dov’è."
    ),
    formula(
      "\\frac{1}{2\\sqrt{3}} = \\frac{\\sqrt{3}}{2 \\cdot 3} = \\frac{\\sqrt{3}}{6}"
    ),
    text(
      "Conviene semplificare prima la radice del denominatore: √12 = 2√3. I conti restano piccoli."
    ),
    text(
      "L’errore tipico è moltiplicare solo il denominatore. Così 3/√5 diventerebbe 3/5, che è un altro numero."
    ),
  ],
  misconceptions: [
    {
      answer: 5 ** 2 / 5,
      description:
        "Moltiplichi per la radice solo il denominatore, e il numeratore resta senza radice",
      id: SOLO_DENOMINATORE,
      note: "Devi moltiplicare sopra e sotto. 5/√5 = 5√5/5 = √5, non 5/5 = 1. E il quadrato di √5 è 5.",
      question: "Quanto vale il quadrato di 5/√5?",
    },
  ],
  needs: [PRODOTTO],
  problems: ramp(
    [
      rationalise([1, 1], [1, 2]),
      rationalise([3, 1], [1, 3]),
      rationalise([2, 1], [1, 5]),
      rationalise([10, 1], [1, 5]),
      rationalise([1, 1], [2, 3]),
      rationalise([4, 1], [3, 2]),
      rationalise([6, 1], [1, 12]),
      rationalise([1, 2], [1, 3]),
      rationalise([15, 1], [2, 5]),
      rationalise([9, 1], [1, 18]),
      rationalise([3, 2], [1, 6]),
      rationaliseSum(
        [
          [2, 1],
          [1, 2],
        ],
        2
      ),
      rationalise([5, 3], [2, 10]),
      rationaliseSum(
        [
          [3, 5],
          [-10, 1],
        ],
        5
      ),
    ],
    same
  ),
  title: "Razionalizzare: denominatore con una radice",
  unit: UNIT,
});

const LETTERS = ["a", "b"] as const;

const conjugateProblem = (
  top: readonly Term[],
  bottom: readonly [Term, Term]
): Problem => {
  const [first, second] = bottom;
  const firstSquare = first[0] ** 2 * first[1];
  const secondSquare = second[0] ** 2 * second[1];
  const sign = firstSquare > secondSquare ? 1 : -1;
  const expanded = times(top, [first, [-second[0], second[1]]]);

  const common = gcdOf([
    firstSquare - secondSquare,
    ...expanded.map(([coefficient]) => coefficient),
  ]);

  const divisor = (sign * (firstSquare - secondSquare)) / common;

  const pattern = expanded
    .map(
      ([, inside], position) =>
        `${LETTERS[position] ?? "b"}${inside === 1 ? "" : rootTex(inside)}`
    )
    .join(" + ");

  const steps = expanded.map(([coefficient], position) =>
    ask(`${LETTERS[position] ?? "b"} =`, (sign * coefficient) / common)
  );

  const tex = `\\frac{${sumTex(top)}}{${sumTex(bottom)}}`;

  if (divisor === 1) {
    return {
      prompt: [
        text(
          "Razionalizza il denominatore. Il risultato non ha più denominatore: trova a e b."
        ),
        formula(`${tex} = ${pattern}`),
      ],
      steps,
    };
  }

  return {
    prompt: [
      text(
        "Razionalizza il denominatore. Trova a, b, d: d positivo e frazione ridotta ai minimi termini."
      ),
      formula(`${tex} = \\frac{${pattern}}{d}`),
    ],
    steps: [
      ...steps,
      ask(
        "d =",
        divisor,
        common === 1
          ? {
              trap: {
                misconceptionId: QUADRATI_SOMMATI,
                value: firstSquare + secondSquare,
              },
            }
          : {}
      ),
    ],
  };
};

const razionalizzareBinomio = skill({
  contains: [[ESPRESSIONI, 0.5]],
  example: {
    prompt: [
      text("Razionalizza il denominatore."),
      formula("\\frac{4}{\\sqrt{7} + \\sqrt{5}}"),
    ],
    steps: [
      [
        text(
          "Moltiplica sopra e sotto per il denominatore con il segno cambiato in mezzo."
        ),
        formula(
          "\\frac{4}{\\sqrt{7} + \\sqrt{5}} \\cdot \\frac{\\sqrt{7} - \\sqrt{5}}{\\sqrt{7} - \\sqrt{5}}"
        ),
      ],
      [
        text("Sotto hai una somma per differenza: differenza dei quadrati."),
        formula(
          "\\left(\\sqrt{7} + \\sqrt{5}\\right)\\left(\\sqrt{7} - \\sqrt{5}\\right) = 7 - 5 = 2"
        ),
      ],
      [
        text("Riduci 4 con 2."),
        formula(
          "\\frac{4\\left(\\sqrt{7} - \\sqrt{5}\\right)}{2} = 2\\sqrt{7} - 2\\sqrt{5}"
        ),
      ],
    ],
  },
  id: RAZIONALIZZARE_BINOMIO,
  lesson: [
    text(
      "Se il denominatore ha due termini, moltiplicare per la radice non basta: nel prodotto la radice ricompare."
    ),
    text(
      "Serve la somma per differenza. Moltiplichi sopra e sotto per lo stesso binomio con il segno in mezzo cambiato. Si chiama coniugato."
    ),
    formula(
      "\\left(\\sqrt{a} + \\sqrt{b}\\right)\\left(\\sqrt{a} - \\sqrt{b}\\right) = a - b"
    ),
    text(
      "Nel risultato ci sono solo quadrati di radici: le radici spariscono dal denominatore."
    ),
    formula(
      "\\frac{1}{\\sqrt{3} - 1} = \\frac{\\sqrt{3} + 1}{\\left(\\sqrt{3} - 1\\right)\\left(\\sqrt{3} + 1\\right)} = \\frac{\\sqrt{3} + 1}{3 - 1} = \\frac{\\sqrt{3} + 1}{2}"
    ),
    text(
      "Attenzione al quadrato di un termine come 3√2: fa 9 · 2 = 18. Si eleva anche il numero davanti."
    ),
    text(
      "Se il denominatore viene negativo, cambia segno a tutto il numeratore e al denominatore. Poi riduci, se un numero divide tutti i termini."
    ),
    text(
      "L’errore tipico è sommare i quadrati al denominatore. È una differenza: primo quadrato meno secondo quadrato."
    ),
  ],
  misconceptions: [
    {
      answer: 5 - 2 ** 2,
      description:
        "Al denominatore sommi i due quadrati, invece di fare la differenza",
      id: QUADRATI_SOMMATI,
      note: "Somma per differenza dà la differenza dei quadrati. (√5 + 2)(√5 − 2) = 5 − 4 = 1, non 9.",
      question: "Quanto fa (√5 + 2)(√5 − 2)?",
      remedyTopicId: L_SOMMA_PER_DIFFERENZA,
    },
  ],
  needs: [RAZIONALIZZARE, ESPRESSIONI, L_SOMMA_PER_DIFFERENZA],
  problems: ramp(
    [
      conjugateProblem(whole(1), [
        [1, 2],
        [1, 1],
      ]),
      conjugateProblem(whole(1), [
        [1, 3],
        [-1, 1],
      ]),
      conjugateProblem(whole(1), [
        [2, 1],
        [1, 3],
      ]),
      conjugateProblem(whole(2), [
        [1, 5],
        [-1, 3],
      ]),
      conjugateProblem(whole(4), [
        [3, 1],
        [-1, 5],
      ]),
      conjugateProblem(whole(3), [
        [1, 1],
        [-1, 2],
      ]),
      conjugateProblem(whole(9), [
        [1, 6],
        [-1, 3],
      ]),
      conjugateProblem(whole(5), [
        [4, 1],
        [-1, 6],
      ]),
      conjugateProblem(whole(10), [
        [3, 2],
        [2, 1],
      ]),
      conjugateProblem(root(1, 2), [
        [1, 2],
        [1, 1],
      ]),
      conjugateProblem(plus(root(1, 3), whole(1)), [
        [1, 3],
        [-1, 1],
      ]),
      conjugateProblem(
        [
          [1, 5],
          [-1, 2],
        ],
        [
          [1, 5],
          [1, 2],
        ]
      ),
      conjugateProblem(root(2, 3), [
        [3, 3],
        [-5, 1],
      ]),
    ],
    same
  ),
  title: "Razionalizzare: denominatore con due termini",
  unit: UNIT,
});

const powerValue = (base: number, top: number, bottom: number): Problem => ({
  prompt: [
    text("Calcola la potenza."),
    formula(`${base}^{${fractionTex(top, bottom)}}`),
  ],
  steps: [
    ask("Risultato", wholeRoot(base, bottom) ** top, {
      trap: {
        misconceptionId: ESPONENTE_PRODOTTO,
        value: (base * top) / bottom,
      },
    }),
  ],
});

const half = fraction(1, 2);
const third = fraction(1, 3);
const quarter = fraction(1, 4);

const singlePower = (tex: string, exponent: Fraction): Problem => ({
  prompt: [
    text(
      "Qui x è positivo. Scrivi l’espressione come una sola potenza di x. Trova m e n, con la frazione ridotta ai minimi termini."
    ),
    formula(`${tex} = x^{\\frac{m}{n}}`),
  ],
  steps: [ask("m =", exponent.top), ask("n =", exponent.bottom)],
});

const esponenteRazionale = skill({
  after: [PRODOTTO],
  example: {
    prompt: [text("Calcola la potenza."), formula("27^{\\frac{4}{3}}")],
    steps: [
      [
        text(
          "Il denominatore 3 è l’indice della radice. Il numeratore 4 è l’esponente."
        ),
        formula("27^{\\frac{4}{3}} = \\left(\\sqrt[3]{27}\\right)^{4}"),
      ],
      [
        text("Fai prima la radice: i numeri restano piccoli."),
        formula("\\sqrt[3]{27} = 3"),
      ],
      [text("Poi la potenza."), formula("3^{4} = 81")],
    ],
  },
  id: ESPONENTE_RAZIONALE,
  lesson: [
    text(
      "Un esponente può essere una frazione. È un altro modo di scrivere una radice. La base a deve essere positiva."
    ),
    formula(
      "a^{\\frac{1}{n}} = \\sqrt[n]{a} \\qquad 25^{\\frac{1}{2}} = \\sqrt{25} = 5 \\qquad 8^{\\frac{1}{3}} = \\sqrt[3]{8} = 2"
    ),
    text(
      "Con numeratore m: il denominatore è l’indice della radice, il numeratore è l’esponente del radicando."
    ),
    formula(
      "a^{\\frac{m}{n}} = \\sqrt[n]{a^{m}} = \\left(\\sqrt[n]{a}\\right)^{m} \\qquad 8^{\\frac{2}{3}} = \\left(\\sqrt[3]{8}\\right)^{2} = 2^{2} = 4"
    ),
    text(
      "Tutte le proprietà delle potenze restano valide. Nel prodotto sommi gli esponenti, nel quoziente li sottrai, nella potenza di potenza li moltiplichi."
    ),
    formula(
      "\\sqrt{x} \\cdot \\sqrt[4]{x} = x^{\\frac{1}{2}} \\cdot x^{\\frac{1}{4}} = x^{\\frac{1}{2} + \\frac{1}{4}} = x^{\\frac{3}{4}}"
    ),
    text(
      "Così puoi moltiplicare anche radici con indici diversi: le scrivi come potenze e sommi le frazioni."
    ),
    text(
      "Esponente negativo: come sempre, vuol dire reciproco. 4 elevato a −1/2 è 1 diviso √4, cioè 1/2."
    ),
    text(
      "L’errore tipico è moltiplicare la base per la frazione. 8 elevato a 2/3 fa 4, non 16/3."
    ),
  ],
  misconceptions: [
    {
      answer: wholeRoot(16, 2),
      description: "Moltiplichi la base per l’esponente frazionario",
      id: ESPONENTE_PRODOTTO,
      note: "L’esponente 1/2 è una radice quadrata, non «la metà». 16 elevato a 1/2 è √16 = 4, non 8.",
      question: "Quanto fa 16 elevato a 1/2?",
    },
  ],
  needs: [DEFINIZIONE, P_POTENZA_DI_POTENZA, P_ESPONENTE_NEGATIVO, Q_SOMMA],
  problems: ramp(
    [
      powerValue(25, 1, 2),
      powerValue(8, 1, 3),
      powerValue(27, 2, 3),
      singlePower("\\sqrt[3]{x^{2}}", fraction(2, 3)),
      powerValue(16, 3, 4),
      singlePower("\\sqrt{x^{3}}", fraction(3, 2)),
      powerValue(4, -1, 2),
      singlePower("\\sqrt[4]{x^{2}}", fraction(2, 4)),
      powerValue(32, 3, 5),
      singlePower("\\sqrt{x} \\cdot \\sqrt[3]{x}", add(half, third)),
      powerValue(8, -2, 3),
      singlePower("\\frac{x}{\\sqrt{x}}", subtract(fraction(1, 1), half)),
      singlePower("\\sqrt{\\sqrt[3]{x}}", multiply(half, third)),
      singlePower(
        "\\frac{\\left(\\sqrt{x}\\right)^{3} \\cdot \\sqrt[4]{x}}{x}",
        subtract(add(multiply(fraction(3, 1), half), quarter), fraction(1, 1))
      ),
    ],
    same
  ),
  title: "Potenze con esponente frazionario",
  unit: UNIT,
});

const COUNT_PROMPT = "Quante soluzioni accettabili ha l’equazione?";

const countStep = (accepted: boolean): StepSpec =>
  ask(COUNT_PROMPT, accepted ? 1 : 0, {
    trap: { misconceptionId: SENZA_VERIFICA, value: 1 },
  });

const SOLVE = "Risolvi l’equazione e fai la verifica.";

/** `factor · √(slope·x + b) + shift = right`, built so that squaring gives `solution`. */
const rootEqualsNumber = (
  slope: number,
  solution: number,
  rootIs: number,
  factor = 1,
  shift = 0
): Problem => {
  const inner = rootTex(linearTex(slope, rootIs ** 2 - slope * solution));
  const scaled = factor === 1 ? inner : `${factor}${inner}`;

  const left =
    shift === 0
      ? scaled
      : `${scaled} ${shift > 0 ? "+" : "-"} ${Math.abs(shift)}`;

  return {
    prompt: [text(SOLVE), formula(`${left} = ${factor * rootIs + shift}`)],
    steps: [
      ask("Elevando al quadrato trovi x =", solution),
      ask(
        "Valore del primo membro per quella x",
        factor * Math.abs(rootIs) + shift
      ),
      countStep(rootIs >= 0),
    ],
  };
};

/** `∛(slope·x + b) = right`: an odd index needs no verification. */
const cubeRootEquation = (
  slope: number,
  solution: number,
  right: number
): Problem => ({
  prompt: [
    text("Risolvi l’equazione. L’indice è dispari: eleva al cubo."),
    formula(
      `${rootTex(linearTex(slope, right ** 3 - slope * solution), 3)} = ${right}`
    ),
  ],
  steps: [ask("x =", solution)],
});

/** `√(first·x + b) = √(second·x + d)`: both radicands take `common` at the candidate. */
const rootEqualsRoot = (
  first: number,
  second: number,
  solution: number,
  common: number
): Problem => ({
  prompt: [
    text(SOLVE),
    formula(
      `${rootTex(linearTex(first, common - first * solution))} = ${rootTex(linearTex(second, common - second * solution))}`
    ),
  ],
  steps: [
    ask("Elevando al quadrato trovi x =", solution),
    ask("Valore dei due radicandi per quella x", common),
    countStep(common >= 0),
  ],
});

const quadraticTex = (middle: number, constant: number): string => {
  const size = Math.abs(middle) === 1 ? "x" : `${Math.abs(middle)}x`;
  const middlePart = middle === 0 ? "" : ` ${middle > 0 ? "+" : "-"} ${size}`;

  return `x^{2}${middlePart} ${constant > 0 ? "+" : "-"} ${Math.abs(constant)}`;
};

/** `√(x² + middle·x + q) = x + shift`: the squares cancel and a first-degree equation is left. */
const rootEqualsBinomial = (
  middle: number,
  shift: number,
  solution: number
): Problem => {
  const constant = (solution + shift) ** 2 - solution ** 2 - middle * solution;

  return {
    prompt: [
      text(SOLVE),
      formula(
        `${rootTex(quadraticTex(middle, constant))} = ${linearTex(1, shift)}`
      ),
    ],
    steps: [
      ask("Elevando al quadrato trovi x =", solution),
      ask("Valore del primo membro per quella x", Math.abs(solution + shift)),
      ask("Valore del secondo membro per quella x", solution + shift),
      countStep(solution + shift >= 0),
    ],
  };
};

const equazioniIrrazionali = skill({
  contains: [[E_DUE_LATI, 0.4]],
  example: {
    prompt: [text(SOLVE), formula("2\\sqrt{3x + 4} - 1 = 7")],
    steps: [
      [
        text("Isola la radice: porta −1 a destra, poi dividi per 2."),
        formula(
          "2\\sqrt{3x + 4} = 8 \\quad \\Rightarrow \\quad \\sqrt{3x + 4} = 4"
        ),
      ],
      [
        text("A destra c’è un numero positivo: puoi elevare al quadrato."),
        formula("3x + 4 = 16"),
      ],
      [
        text("Risolvi l’equazione di primo grado."),
        formula("3x = 12 \\quad \\Rightarrow \\quad x = 4"),
      ],
      [
        text(
          "Verifica nell’equazione di partenza: i due membri sono uguali, x = 4 è accettabile."
        ),
        formula("2\\sqrt{3 \\cdot 4 + 4} - 1 = 2 \\cdot 4 - 1 = 7"),
      ],
    ],
  },
  id: EQUAZIONI_IRRAZIONALI,
  lesson: [
    text(
      "Un’equazione è irrazionale se l’incognita sta sotto una radice. Per togliere la radice quadrata si elevano al quadrato i due membri."
    ),
    formula(
      "\\sqrt{x + 1} = 3 \\quad \\Rightarrow \\quad x + 1 = 9 \\quad \\Rightarrow \\quad x = 8"
    ),
    text(
      "Metodo. 1: isola la radice da una parte. 2: eleva al quadrato tutti e due i membri. 3: risolvi. 4: fai la verifica nell’equazione di partenza."
    ),
    text(
      "La verifica è obbligatoria. Elevare al quadrato può creare soluzioni false, perché numeri opposti hanno lo stesso quadrato: 3² = (−3)²."
    ),
    formula(
      "\\sqrt{x + 1} = -3 \\quad \\Rightarrow \\quad x + 1 = 9 \\quad \\Rightarrow \\quad x = 8 \\quad \\text{ma} \\quad \\sqrt{8 + 1} = 3 \\ne -3"
    ),
    text(
      "Qui x = 8 non è accettabile e l’equazione è impossibile. Si vedeva subito: una radice quadrata non è mai negativa."
    ),
    text(
      "Se a destra c’è un binomio, elevalo con la regola del quadrato di un binomio. In questi esercizi i termini con x² si cancellano."
    ),
    formula(
      "\\sqrt{x^{2} + 7} = x + 1 \\quad \\Rightarrow \\quad x^{2} + 7 = x^{2} + 2x + 1 \\quad \\Rightarrow \\quad x = 3"
    ),
    text(
      "Con la radice cubica elevi al cubo. L’indice è dispari: non nascono soluzioni false e la verifica non serve."
    ),
  ],
  misconceptions: [
    {
      answer: 0,
      description:
        "Accetti il valore trovato dopo aver elevato al quadrato, senza fare la verifica",
      id: SENZA_VERIFICA,
      note: "Il valore trovato va provato nell’equazione di partenza. √(x + 4) = −5 dà x = 21, ma √25 = 5 e non −5: nessuna soluzione.",
      question: "Quante soluzioni ha l’equazione √(x + 4) = −5?",
    },
  ],
  needs: [DEFINIZIONE, E_CONCETTO, E_DUE_LATI, L_QUADRATO_BINOMIO],
  problems: ramp(
    [
      rootEqualsNumber(1, 7, 3),
      rootEqualsNumber(2, 12, 5),
      rootEqualsNumber(1, 8, -2),
      rootEqualsNumber(3, 6, 4),
      cubeRootEquation(2, 13, 3),
      rootEqualsNumber(1, 15, 4, 2, -3),
      rootEqualsRoot(3, 1, 4, 13),
      rootEqualsNumber(4, 0, -3, 1, 5),
      cubeRootEquation(1, -13, -2),
      rootEqualsRoot(2, 1, -2, -5),
      rootEqualsBinomial(0, 1, 2),
      rootEqualsNumber(2, 5, 3, 3, 4),
      rootEqualsBinomial(-3, -4, 2),
      rootEqualsBinomial(2, 3, -1),
    ],
    same
  ),
  title: "Equazioni irrazionali semplici",
  unit: UNIT,
});

export const radicali = [
  definizione,
  portareFuori,
  portareDentro,
  prodotto,
  simili,
  espressioni,
  razionalizzare,
  razionalizzareBinomio,
  esponenteRazionale,
  equazioniIrrazionali,
];
