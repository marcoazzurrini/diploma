import {
  add,
  ask,
  askFormula,
  divide,
  explain,
  formula,
  fraction,
  lcmOf,
  multiply,
  ramp,
  recall,
  skill,
  subtract,
  text,
  theory,
} from "./build.ts";
import type { Fraction, ProblemSpec, StepSpec, TrapSpec } from "./build.ts";

/**
 * Unit 7: equations and inequalities of the first degree. Every equation is
 * built backwards: a table chooses the solution, the code computes the last
 * constant, and the answer is then found again by solving the printed
 * equation. The same pieces print the TeX and give the numbers.
 */

const UNIT = "Equazioni e disequazioni di primo grado";

const CONCETTO = "mat.e.concetto";
const PRINCIPI = "mat.e.principi";
const UN_PASSO = "mat.e.un-passo";
const DUE_PASSI = "mat.e.due-passi";
const DUE_LATI = "mat.e.due-lati";
const PARENTESI = "mat.e.parentesi";
const FRAZIONI = "mat.e.frazioni";
const IMPOSSIBILI = "mat.e.impossibili";
const FORMULE = "mat.e.formule";
const PROBLEMI = "mat.e.problemi";
const INTERVALLI = "mat.e.intervalli";
const DISEQUAZIONI = "mat.e.disequazioni";
const VERSO = "mat.e.disequazioni-verso";
const DISEQUAZIONI_FRAZIONI = "mat.e.disequazioni-frazioni";
const SISTEMI = "mat.e.sistemi-disequazioni";
const VALORE_ASSOLUTO = "mat.e.valore-assoluto";

const UN_PASSO_SEGNO = "mat.e.un-passo.segno";
const UN_PASSO_SOTTRAI = "mat.e.un-passo.sottrai";
const DUE_PASSI_SEGNO = "mat.e.due-passi.segno";
const DUE_LATI_SEGNO = "mat.e.due-lati.segno";
const PARENTESI_SEGNO = "mat.e.parentesi.segno";
const FRAZIONI_SEGNO = "mat.e.frazioni.segno";
const FRAZIONI_INTERO = "mat.e.frazioni.intero";
const INDETERMINATA = "mat.e.impossibili.zero";
const ESTREMO = "mat.e.intervalli.estremo";
const DISEQUAZIONI_SEGNO = "mat.e.disequazioni.segno";
const VERSO_FERMO = "mat.e.disequazioni-verso.verso";
const FRAZIONI_VERSO = "mat.e.disequazioni-frazioni.verso";
const FRAZIONI_MENO = "mat.e.disequazioni-frazioni.segno";
const UNIONE = "mat.e.sistemi-disequazioni.unione";
const UNA_SOLA = "mat.e.valore-assoluto.una";

type Problem = Omit<ProblemSpec, "difficulty">;

const ZERO = fraction(0, 1);

/** The answer of an equation that has no single solution: it fails the check on purpose. */
const NONE: Fraction = { bottom: 1, top: Number.NaN };

const whole = (value: number): Fraction => fraction(value, 1);

const valueOf = (value: Fraction): number => value.top / value.bottom;

/** A number as printed in running text: real minus sign, decimal comma. */
const printed = (value: number): string =>
  String(value).replace("-", "−").replace(".", ",");

/** A number as printed in TeX, with the decimal comma. */
const decimalTex = (value: number): string => String(value).replace(".", "{,}");

/** Joins signed terms: `["2x", "-3"]` becomes `2x - 3`. Nothing at all is 0. */
const joined = (parts: readonly string[]): string => {
  if (parts.length === 0) {
    return "0";
  }

  return parts
    .map((part, index) => {
      if (index === 0) {
        return part;
      }

      return part.startsWith("-") ? ` - ${part.slice(1)}` : ` + ${part}`;
    })
    .join("");
};

/** A whole multiplier in front of something: 1 is not written, -1 is a bare minus. */
const prefixed = (k: number, body: string): string => {
  if (k === 1) {
    return body;
  }

  if (k === -1) {
    return `-${body}`;
  }

  return `${k}${body}`;
};

const lineParts = (a: number, b: number): readonly string[] => [
  ...(a === 0 ? [] : [prefixed(a, "x")]),
  ...(b === 0 ? [] : [String(b)]),
];

/** The expression ax + b as it is written by hand. */
const lineTex = (a: number, b: number): string => joined(lineParts(a, b));

/**
 * One addend of a side of an equation, worth k·(ax + b)/den. A plain piece is
 * printed as ax + b, a group as k(ax + b), a fraction as k times (ax + b)/den.
 */
interface Piece {
  readonly look: "plain" | "group" | "over";
  readonly k: number;
  readonly a: number;
  readonly b: number;
  readonly den: number;
}

const plain = (a: number, b: number): Piece => ({
  a,
  b,
  den: 1,
  k: 1,
  look: "plain",
});

const group = (k: number, a: number, b: number): Piece => ({
  a,
  b,
  den: 1,
  k,
  look: "group",
});

const over = (k: number, a: number, b: number, den: number): Piece => ({
  a,
  b,
  den,
  k,
  look: "over",
});

const pieceParts = (piece: Piece): readonly string[] => {
  if (piece.look === "plain") {
    return lineParts(piece.a, piece.b);
  }

  const inner = lineTex(piece.a, piece.b);

  return [
    prefixed(
      piece.k,
      piece.look === "group" ? `(${inner})` : `\\frac{${inner}}{${piece.den}}`
    ),
  ];
};

const sideTex = (pieces: readonly Piece[]): string =>
  joined(pieces.flatMap(pieceParts));

/** A side reduced to the form ax + b, with exact coefficients. */
interface Line {
  readonly a: Fraction;
  readonly b: Fraction;
}

/** How a piece is expanded: the right way, or the way a typical slip does it. */
type Reading = (piece: Piece) => Line;

const exact: Reading = (piece) => {
  const k = fraction(piece.k, piece.den);

  return { a: multiply(k, whole(piece.a)), b: multiply(k, whole(piece.b)) };
};

/** The slip of changing only the first sign after a minus: −2(x − 3) read as −2x − 6. */
const minusOnFirst: Reading = (piece) => {
  const right = exact(piece);

  if (piece.look === "plain" || piece.k > 0) {
    return right;
  }

  return { a: right.a, b: subtract(ZERO, right.b) };
};

/** The slip of clearing denominators without multiplying the terms that have none. */
const wholeForgotten =
  (multiple: number): Reading =>
  (piece) => {
    const right = exact(piece);

    if (piece.look !== "over") {
      return right;
    }

    return {
      a: multiply(right.a, whole(multiple)),
      b: multiply(right.b, whole(multiple)),
    };
  };

const total = (pieces: readonly Piece[], read: Reading = exact): Line => {
  let a = ZERO;
  let b = ZERO;

  for (const piece of pieces) {
    const part = read(piece);

    a = add(a, part.a);
    b = add(b, part.b);
  }

  return { a, b };
};

interface Equation {
  readonly left: readonly Piece[];
  readonly right: readonly Piece[];
}

const lineAt = (line: Line, x: Fraction): Fraction =>
  add(multiply(line.a, x), line.b);

/**
 * Builds an equation backwards. The right side gets the constant that makes
 * the chosen number the solution (or the boundary, for an inequality).
 */
const through = (
  left: readonly Piece[],
  right: readonly Piece[],
  top: number,
  bottom = 1
): Equation => {
  const x = fraction(top, bottom);
  const gap = subtract(lineAt(total(left), x), lineAt(total(right), x));

  return { left, right: [...right, plain(0, valueOf(gap))] };
};

const swapped = (equation: Equation): Equation => ({
  left: equation.right,
  right: equation.left,
});

/** Solves the equation as printed. Undefined when x cancels out. */
const rootOf = (
  equation: Equation,
  read: Reading = exact
): Fraction | undefined => {
  const left = total(equation.left, read);
  const right = total(equation.right, read);
  const a = subtract(left.a, right.a);

  if (a.top === 0) {
    return undefined;
  }

  return divide(subtract(right.b, left.b), a);
};

/**
 * What comes out when a term changes side without changing sign. With x on
 * one side only, the slip is on the number next to it; with x on both sides,
 * it is on the x term.
 */
const transportSlip = (equation: Equation): Fraction | undefined => {
  const left = total(equation.left);
  const right = total(equation.right);
  const constants = add(left.b, right.b);

  if (right.a.top === 0) {
    return left.a.top === 0 ? undefined : divide(constants, left.a);
  }

  if (left.a.top === 0) {
    return divide(constants, right.a);
  }

  const letters = add(left.a, right.a);

  return letters.top === 0
    ? undefined
    : divide(subtract(right.b, left.b), letters);
};

/** A trap, unless the wrong value does not exist or cannot be typed as a simple number. */
const trapFor = (
  value: Fraction | undefined,
  misconceptionId: string
): { readonly trap?: TrapSpec } =>
  value === undefined || 600 % value.bottom !== 0
    ? {}
    : { trap: { misconceptionId, value: valueOf(value) } };

const equationTex = (equation: Equation, sign = "="): string =>
  `${sideTex(equation.left)} ${sign} ${sideTex(equation.right)}`;

const solutionStep = (
  equation: Equation,
  trap: { readonly trap?: TrapSpec } = {}
): StepSpec => ask("x =", valueOf(rootOf(equation) ?? NONE), trap);

const solveProblem = (
  equation: Equation,
  trap: { readonly trap?: TrapSpec } = {}
): Problem => ({
  prompt: [text("Risolvi l’equazione."), formula(equationTex(equation))],
  steps: [solutionStep(equation, trap)],
});

// ---------------------------------------------------------------------------
// Equation, solution, check

/** Two sides ax + b, and either a number to substitute or a list to search. */
interface Trial {
  readonly left: readonly [number, number];
  readonly right: readonly [number, number];
  readonly probe?: number;
  readonly among?: readonly number[];
}

const sideAt = ([a, b]: readonly [number, number], x: number): number =>
  a * x + b;

const trialProblem = (entry: Trial): Problem => {
  const shown = formula(
    `${lineTex(...entry.left)} = ${lineTex(...entry.right)}`
  );

  if (entry.probe !== undefined) {
    return {
      prompt: [
        text(`Sostituisci x = ${printed(entry.probe)} nei due membri.`),
        shown,
      ],
      steps: [
        ask("Valore del primo membro", sideAt(entry.left, entry.probe)),
        ask("Valore del secondo membro", sideAt(entry.right, entry.probe)),
      ],
    };
  }

  const among = entry.among ?? [];

  return {
    prompt: [
      text(
        `Uno solo tra questi numeri è soluzione: ${among.map(printed).join("; ")}. Trovalo con la verifica.`
      ),
      shown,
    ],
    steps: [
      ask(
        "Soluzione",
        among.find(
          (candidate) =>
            sideAt(entry.left, candidate) === sideAt(entry.right, candidate)
        ) ?? Number.NaN
      ),
    ],
  };
};

const trials: readonly Trial[] = [
  { left: [1, 3], probe: 5, right: [0, 8] },
  { left: [2, 0], probe: 4, right: [0, 10] },
  { among: [3, 4, 5, 6], left: [1, 4], right: [0, 9] },
  { left: [3, -1], probe: 4, right: [0, 11] },
  { among: [2, 3, 4, 5], left: [2, 1], right: [0, 9] },
  { left: [-1, 5], probe: 3, right: [2, -4] },
  { among: [2, 3, 4, 5], left: [3, -2], right: [1, 6] },
  { left: [4, 7], probe: -3, right: [1, -2] },
  { among: [-4, -3, -2, -1], left: [5, 8], right: [2, -1] },
  { left: [-2, 3], probe: -1, right: [6, 11] },
  { among: [-3, -2, 2, 3], left: [-3, 7], right: [2, 17] },
  { among: [-5, -4, 4, 5], left: [4, -9], right: [9, 11] },
];

const concetto = skill({
  after: ["mat.z.espressioni"],
  example: {
    prompt: [
      text("Verifica se x = −2 è soluzione dell’equazione."),
      formula("3x + 10 = -x + 2"),
    ],
    steps: [
      [
        text("Sostituisci −2 nel primo membro. Usa le parentesi."),
        formula("3 \\cdot (-2) + 10 = -6 + 10 = 4"),
      ],
      [
        text("Sostituisci −2 nel secondo membro."),
        formula("-(-2) + 2 = 2 + 2 = 4"),
      ],
      [
        text(
          "I due membri valgono tutti e due 4. Quindi −2 è soluzione dell’equazione."
        ),
      ],
    ],
  },
  id: CONCETTO,
  lesson: [
    text(
      "Un’equazione è un’uguaglianza che contiene una lettera, di solito x. La lettera si chiama incognita: è un numero che non conosci ancora."
    ),
    formula("2x + 1 = 7"),
    text(
      "Quello che sta a sinistra del segno = è il primo membro. Quello che sta a destra è il secondo membro."
    ),
    text(
      "Una soluzione è un numero che, messo al posto di x, rende uguali i due membri. Qui la soluzione è 3."
    ),
    formula("2 \\cdot 3 + 1 = 7"),
    text(
      "4 invece non è soluzione: il primo membro vale 2 · 4 + 1 = 9, il secondo vale 7."
    ),
    text(
      "Questo controllo si chiama verifica: sostituisci il numero nei due membri e confronti i risultati. Risolvere un’equazione vuol dire trovare tutte le sue soluzioni."
    ),
    text(
      "Attenzione: sostituisci in ogni punto in cui compare x, anche nel secondo membro. Un numero negativo va messo tra parentesi."
    ),
  ],
  needs: ["mat.l.lettere"],
  problems: ramp(trials, trialProblem),
  title: "Equazione, soluzione e verifica",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// The two principles (theory)

const principi = theory({
  after: [CONCETTO],
  id: PRINCIPI,
  items: [
    recall(
      `${PRINCIPI}.equivalenti`,
      "Come si chiamano due equazioni che hanno le stesse soluzioni?",
      "equivalenti",
      ["equazioni equivalenti", "equivalente"]
    ),
    recall(
      `${PRINCIPI}.zero`,
      "Per quale numero non si possono moltiplicare o dividere i due membri di un’equazione?",
      "zero",
      ["0", "lo zero", "per zero", "per 0", "lo 0"]
    ),
    recall(
      `${PRINCIPI}.trasporto`,
      "Come si chiama la regola che sposta un termine da un membro all’altro cambiandogli il segno?",
      "regola del trasporto",
      ["trasporto", "del trasporto", "la regola del trasporto"]
    ),
    recall(
      `${PRINCIPI}.secondo`,
      "Quale dei due principi di equivalenza permette di dividere i due membri per lo stesso numero?",
      "il secondo",
      [
        "secondo",
        "secondo principio",
        "il secondo principio",
        "2",
        "il 2",
        "secondo principio di equivalenza",
        "il secondo principio di equivalenza",
      ]
    ),
    explain(
      `${PRINCIPI}.primo-enunciato`,
      "Che cosa sono due equazioni equivalenti? Enuncia il primo principio di equivalenza e la regola del trasporto.",
      "Due equazioni sono equivalenti quando hanno esattamente le stesse soluzioni. Il primo principio dice che, se si aggiunge o si toglie lo stesso numero o la stessa espressione a tutti e due i membri, si ottiene un’equazione equivalente. Ne segue la regola del trasporto: un termine può passare da un membro all’altro, purché gli si cambi il segno. Ad esempio da x + 2 = 5 si passa a x = 5 − 2.",
      [
        [
          "equivalenti",
          "Due equazioni sono equivalenti se hanno le stesse soluzioni",
        ],
        [
          "principio",
          "Aggiungendo o togliendo la stessa quantità a tutti e due i membri si ottiene un’equazione equivalente",
        ],
        [
          "trasporto",
          "Un termine può passare all’altro membro cambiando segno",
        ],
      ],
      [
        ["esempio", "Fa un esempio corretto, come x + 2 = 5 che diventa x = 3"],
        [
          "cancellazione",
          "Due termini uguali, uno per membro, si possono cancellare",
        ],
      ]
    ),
    explain(
      `${PRINCIPI}.secondo-enunciato`,
      "Enuncia il secondo principio di equivalenza. Perché lo zero è escluso?",
      "Il secondo principio dice che, se si moltiplicano o si dividono tutti e due i membri per lo stesso numero diverso da zero, si ottiene un’equazione equivalente. Lo zero è escluso perché dividere per zero non ha significato, e moltiplicare per zero trasforma ogni equazione in 0 = 0, che è vera per ogni x: le soluzioni cambierebbero. Dal principio seguono due regole: si possono cambiare tutti i segni, e si possono eliminare i denominatori moltiplicando per il loro mcm.",
      [
        [
          "principio",
          "Moltiplicando o dividendo tutti e due i membri per lo stesso numero si ottiene un’equazione equivalente",
        ],
        ["diverso-da-zero", "Il numero deve essere diverso da zero"],
        [
          "motivo",
          "Per zero non si può dividere, e moltiplicando per zero si ottiene 0 = 0, che non ha le stesse soluzioni",
        ],
      ],
      [
        [
          "segni",
          "Si possono cambiare i segni di tutti i termini, cioè moltiplicare per −1",
        ],
        [
          "denominatori",
          "Si possono eliminare i denominatori moltiplicando tutti i termini per il loro mcm",
        ],
      ]
    ),
  ],
  lesson: [
    text(
      "Due equazioni sono equivalenti quando hanno esattamente le stesse soluzioni. Esempio: x + 2 = 5 e x = 3 hanno tutte e due la sola soluzione 3."
    ),
    text(
      "Per risolvere un’equazione la trasformi, un passo alla volta, in equazioni equivalenti più semplici, fino alla forma x = numero. I due principi di equivalenza dicono quali trasformazioni sono permesse."
    ),
    text(
      "Primo principio di equivalenza. Se si aggiunge o si toglie lo stesso numero, o la stessa espressione, a tutti e due i membri di un’equazione, si ottiene un’equazione equivalente."
    ),
    formula(
      "x + 2 = 5 \\;\\Longrightarrow\\; x + 2 - 2 = 5 - 2 \\;\\Longrightarrow\\; x = 3"
    ),
    text(
      "Dal primo principio segue la regola del trasporto: un termine può passare da un membro all’altro, purché gli si cambi il segno. Segue anche la regola di cancellazione: due termini uguali, uno per membro, si possono cancellare."
    ),
    text(
      "Secondo principio di equivalenza. Se si moltiplicano o si dividono tutti e due i membri di un’equazione per lo stesso numero diverso da zero, si ottiene un’equazione equivalente."
    ),
    formula(
      "3x = 12 \\;\\Longrightarrow\\; \\frac{3x}{3} = \\frac{12}{3} \\;\\Longrightarrow\\; x = 4"
    ),
    text(
      "Lo zero è escluso per due motivi. Dividere per zero non ha significato. Moltiplicare per zero trasforma ogni equazione in 0 = 0, che è vera per ogni x: le soluzioni cambiano."
    ),
    text(
      "Dal secondo principio seguono due regole. Si possono cambiare i segni di tutti i termini: equivale a moltiplicare per −1. Si possono eliminare i denominatori numerici: basta moltiplicare tutti i termini per il loro mcm."
    ),
  ],
  title: "I due principi di equivalenza",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// One step

/** x + a = b, a·x = b or x/a = b, with the solution chosen first. */
type OneStep = readonly [
  kind: "plus" | "times" | "over",
  a: number,
  top: number,
  bottom?: number,
];

const solvePrompt = (tex: string) => [
  text("Risolvi l’equazione."),
  formula(tex),
];

const oneStepProblem = ([kind, a, top, bottom = 1]: OneStep): Problem => {
  const x = fraction(top, bottom);

  if (kind === "plus") {
    const b = valueOf(add(x, whole(a)));

    return {
      prompt: solvePrompt(`${lineTex(1, a)} = ${b}`),
      steps: [
        ask("x =", b - a, {
          trap: { misconceptionId: UN_PASSO_SEGNO, value: b + a },
        }),
      ],
    };
  }

  if (kind === "times") {
    const b = valueOf(multiply(x, whole(a)));

    return {
      prompt: solvePrompt(`${lineTex(a, 0)} = ${b}`),
      steps: [
        ask("x =", valueOf(fraction(b, a)), {
          trap: { misconceptionId: UN_PASSO_SOTTRAI, value: b - a },
        }),
      ],
    };
  }

  const b = valueOf(divide(x, whole(a)));

  return {
    prompt: solvePrompt(
      `${sideTex([over(Math.sign(a), 1, 0, Math.abs(a))])} = ${b}`
    ),
    steps: [ask("x =", b * a)],
  };
};

const unPasso = skill({
  after: [PRINCIPI, "mat.z.divisione"],
  example: {
    prompt: [text("Risolvi l’equazione."), formula("-4x = 18")],
    steps: [
      [
        text("La x è moltiplicata per −4. Dividi i due membri per −4."),
        formula("x = \\frac{18}{-4}"),
      ],
      [
        text("Riduci la frazione e scrivi il segno davanti."),
        formula("x = -\\frac{9}{2}"),
      ],
      [
        text("Verifica: sostituisci nel primo membro."),
        formula("-4 \\cdot \\left(-\\frac{9}{2}\\right) = 18"),
      ],
    ],
  },
  id: UN_PASSO,
  lesson: [
    text(
      "Risolvere un’equazione vuol dire arrivare alla forma x = numero. Per isolare la x fai, su tutti e due i membri, l’operazione inversa di quella che la accompagna."
    ),
    text(
      "Se a x è sommato un numero, lo togli da tutti e due i membri. In pratica il numero passa dall’altra parte con il segno cambiato: è la regola del trasporto."
    ),
    formula("x + 5 = 12 \\;\\Longrightarrow\\; x = 12 - 5 = 7"),
    formula("x - 4 = -1 \\;\\Longrightarrow\\; x = -1 + 4 = 3"),
    text(
      "Se x è moltiplicata per un numero, dividi i due membri per quel numero. Qui il segno non cambia: stai dividendo, non trasportando."
    ),
    formula("3x = -12 \\;\\Longrightarrow\\; x = \\frac{-12}{3} = -4"),
    text(
      "Se x è divisa per un numero, moltiplichi i due membri per quel numero."
    ),
    formula("\\frac{x}{4} = 5 \\;\\Longrightarrow\\; x = 5 \\cdot 4 = 20"),
    text(
      "L’errore tipico è trasportare senza cambiare il segno: da x + 5 = 12 scrivere x = 12 + 5. Controlla sempre con la verifica."
    ),
  ],
  misconceptions: [
    {
      answer: 7,
      description:
        "Sposti un numero dall’altra parte dell’uguale senza cambiargli il segno",
      id: UN_PASSO_SEGNO,
      note: "Un termine che cambia membro cambia segno. Da x + 5 = 12 si passa a x = 12 − 5 = 7.",
      question: "Risolvi x + 5 = 12. Quanto vale x?",
    },
    {
      answer: 4,
      description:
        "Quando x è moltiplicata per un numero, lo sottrai invece di dividere",
      id: UN_PASSO_SOTTRAI,
      note: "3x vuol dire 3 · x. L’operazione inversa della moltiplicazione è la divisione: x = 12 ÷ 3 = 4.",
      question: "Risolvi 3x = 12. Quanto vale x?",
    },
  ],
  needs: [CONCETTO],
  problems: ramp(
    [
      ["plus", 3, 5],
      ["plus", -4, 10],
      ["times", 2, 7],
      ["over", 3, 12],
      ["plus", 9, -2],
      ["times", 5, -3],
      ["plus", -6, -5],
      ["times", -4, 6],
      ["over", -2, 14],
      ["times", 6, 3, 2],
      ["times", -1, -8],
      ["times", 8, -3, 4],
      ["times", -9, 2, 3],
    ] as const,
    oneStepProblem
  ),
  title: "Equazioni a un passo",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Two steps

const dueSteps: readonly Equation[] = [
  through([plain(2, 1)], [], 3),
  through([plain(3, -2)], [], 4),
  through([plain(4, 5)], [], 5),
  through([plain(5, -8)], [], 2),
  through([plain(2, 9)], [], -3),
  through([plain(-3, 4)], [], -5),
  swapped(through([plain(4, -9)], [], 5)),
  through([plain(-1, -6)], [], -8),
  through([plain(6, 7)], [], 1, 2),
  through([over(1, 1, 0, 3), plain(0, 2)], [], 12),
  through([plain(-2, 1)], [], -7, 2),
  swapped(through([plain(9, 1)], [], -2, 3)),
  through([over(-1, 1, 0, 4), plain(0, -3)], [], -8),
  through([plain(8, -5)], [], -3, 4),
];

const duePassi = skill({
  contains: [[UN_PASSO, 0.8]],
  example: {
    prompt: [text("Risolvi l’equazione."), formula("-3x + 5 = 17")],
    steps: [
      [
        text("Trasporta il 5 nel secondo membro: diventa −5."),
        formula("-3x = 17 - 5 = 12"),
      ],
      [
        text("Dividi i due membri per −3, con il suo segno."),
        formula("x = \\frac{12}{-3} = -4"),
      ],
      [
        text("Verifica nell’equazione di partenza."),
        formula("-3 \\cdot (-4) + 5 = 12 + 5 = 17"),
      ],
    ],
  },
  id: DUE_PASSI,
  lesson: [
    text(
      "In 2x + 3 = 11 la x ha subìto due operazioni: prima è stata moltiplicata per 2, poi è stato aggiunto 3."
    ),
    text(
      "Per isolarla le disfi in ordine inverso. Primo passo: trasporta il numero che è sommato, cambiandogli il segno."
    ),
    formula("2x + 3 = 11 \\;\\Longrightarrow\\; 2x = 11 - 3 = 8"),
    text("Secondo passo: dividi i due membri per il coefficiente di x."),
    formula("2x = 8 \\;\\Longrightarrow\\; x = \\frac{8}{2} = 4"),
    text("Verifica: 2 · 4 + 3 = 11. La soluzione è giusta."),
    text(
      "Se il coefficiente è negativo, dividi per il numero con il suo segno. Da −3x = 12 ottieni x = −4."
    ),
    text(
      "Se la soluzione non è intera, lasciala come frazione ridotta. Da 4x = 6 ottieni x = 3/2."
    ),
  ],
  misconceptions: [
    {
      answer: 3,
      description:
        "Sposti il numero dall’altra parte dell’uguale senza cambiargli il segno",
      id: DUE_PASSI_SEGNO,
      note: "Il 4 passa nel secondo membro come −4: 2x = 10 − 4 = 6, quindi x = 3.",
      question: "Risolvi 2x + 4 = 10. Quanto vale x?",
    },
  ],
  needs: [UN_PASSO],
  problems: ramp(dueSteps, (equation) =>
    solveProblem(equation, trapFor(transportSlip(equation), DUE_PASSI_SEGNO))
  ),
  title: "Equazioni a due passi",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// The unknown on both sides

const bothSides: readonly Equation[] = [
  through([plain(3, 0)], [plain(1, 0)], 4),
  through([plain(5, 0)], [plain(2, 0)], 3),
  through([plain(4, 1)], [plain(3, 0)], 5),
  through([plain(6, -5)], [plain(4, 0)], 4),
  through([plain(2, 7)], [plain(5, 0)], 2),
  through([plain(7, 2)], [plain(3, 0)], -3),
  through([plain(1, -8)], [plain(4, 0)], -4),
  through([plain(-2, 5)], [plain(3, 0)], 4),
  through([plain(9, -4)], [plain(5, 0)], 3, 2),
  through([plain(-4, 3)], [plain(2, 0)], -2, 3),
  through([plain(5, 6)], [plain(-1, 0)], 1, 2),
  through([plain(-7, -1)], [plain(-3, 0)], -5, 2),
  through([plain(8, -11)], [plain(2, 0)], -2, 3),
];

const dueLati = skill({
  contains: [[DUE_PASSI, 0.8]],
  example: {
    prompt: [text("Risolvi l’equazione."), formula("2x + 9 = 5x - 6")],
    steps: [
      [
        text("Porta 5x a sinistra e 9 a destra. Tutti e due cambiano segno."),
        formula("2x - 5x = -6 - 9"),
      ],
      [text("Riduci i termini simili."), formula("-3x = -15")],
      [text("Dividi per −3."), formula("x = \\frac{-15}{-3} = 5")],
      [
        text("Verifica: i due membri valgono tutti e due 19."),
        formula("2 \\cdot 5 + 9 = 19 \\qquad 5 \\cdot 5 - 6 = 19"),
      ],
    ],
  },
  id: DUE_LATI,
  lesson: [
    text(
      "Se x compare in tutti e due i membri, raccogli i termini con la x da una parte e i numeri dall’altra."
    ),
    text(
      "Usa la regola del trasporto: ogni termine che cambia membro cambia segno. Vale anche per i termini con la x."
    ),
    formula("5x - 3 = 2x + 9 \\;\\Longrightarrow\\; 5x - 2x = 9 + 3"),
    text("Ora riduci i termini simili in ogni membro, poi dividi."),
    formula("3x = 12 \\;\\Longrightarrow\\; x = 4"),
    text(
      "Verifica nell’equazione di partenza: 5 · 4 − 3 = 17 e 2 · 4 + 9 = 17. I due membri sono uguali."
    ),
    text(
      "L’errore tipico è spostare un termine senza cambiargli il segno, per esempio scrivere 5x + 2x. I termini che restano al loro posto invece non cambiano segno."
    ),
  ],
  misconceptions: [
    {
      answer: 4,
      description:
        "Porti un termine con la x nell’altro membro senza cambiargli il segno",
      id: DUE_LATI_SEGNO,
      note: "Anche il termine con la x cambia segno: 5x − 2x = 12, cioè 3x = 12 e x = 4.",
      question: "Risolvi 5x = 2x + 12. Quanto vale x?",
    },
  ],
  needs: [DUE_PASSI, "mat.l.monomi-simili"],
  problems: ramp(bothSides, (equation) =>
    solveProblem(equation, trapFor(transportSlip(equation), DUE_LATI_SEGNO))
  ),
  title: "L’incognita da tutte e due le parti",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Brackets

const bracketed: readonly Equation[] = [
  through([group(2, 1, 3)], [], 4),
  through([group(3, 1, -1)], [], 5),
  through([group(4, 1, 2)], [plain(2, 0)], 3),
  through([group(5, 1, -2)], [plain(3, 0)], 7),
  through([group(2, 1, 1), group(3, 1, -2)], [], 3),
  through([plain(0, 10), group(-1, 1, -4)], [], 5),
  through([group(3, 2, -1)], [group(4, 1, 2)], 6),
  through([plain(0, 7), group(-2, 1, 3)], [plain(1, 0)], -2),
  through([group(4, 1, -3), group(-1, 2, -5)], [], 6),
  through([group(2, 3, 1), group(-3, 1, -4)], [plain(1, 0)], -3),
  through([group(5, 1, -1), group(-2, 2, -3)], [group(3, 1, 1)], 1, 2),
  through([plain(6, 0), group(-3, 1, -2)], [group(2, 4, 1)], -4, 5),
  through([group(-2, 3, -4), plain(0, 5)], [group(-3, 1, -1)], 2, 3),
];

const parentesi = skill({
  contains: [
    [DUE_LATI, 0.8],
    ["mat.l.monomio-per-polinomio", 0.4],
  ],
  example: {
    prompt: [text("Risolvi l’equazione."), formula("5 - 2(x - 3) = 3(x + 2)")],
    steps: [
      [
        text(
          "Togli le parentesi. Il −2 moltiplica tutti e due i termini: −2 · (−3) = +6."
        ),
        formula("5 - 2x + 6 = 3x + 6"),
      ],
      [
        text(
          "Riduci a sinistra, poi porta le x a sinistra e i numeri a destra."
        ),
        formula("-2x - 3x = 6 - 11"),
      ],
      [
        text("Riduci e dividi per −5."),
        formula("-5x = -5 \\;\\Longrightarrow\\; x = 1"),
      ],
      [
        text("Verifica: i due membri valgono tutti e due 9."),
        formula("5 - 2 \\cdot (1 - 3) = 9 \\qquad 3 \\cdot (1 + 2) = 9"),
      ],
    ],
  },
  id: PARENTESI,
  lesson: [
    text(
      "Se l’incognita sta dentro una parentesi, prima togli la parentesi. Usi la proprietà distributiva: il numero davanti moltiplica ogni termine dentro."
    ),
    formula("3(x + 2) = 3x + 6"),
    text(
      "Poi l’equazione si risolve come sai: le x da una parte, i numeri dall’altra."
    ),
    formula(
      "3(x + 2) = 18 \\;\\Longrightarrow\\; 3x + 6 = 18 \\;\\Longrightarrow\\; 3x = 12 \\;\\Longrightarrow\\; x = 4"
    ),
    text(
      "Se davanti alla parentesi c’è un numero negativo, cambia il segno di tutti i termini dentro."
    ),
    formula("-2(x - 3) = -2x + 6"),
    text(
      "Un meno da solo davanti alla parentesi vale −1: cambia tutti i segni."
    ),
    formula("-(x - 4) = -x + 4"),
    text(
      "L’errore tipico è cambiare il segno solo al primo termine: scrivere −2(x − 3) = −2x − 6. Controlla sempre anche il secondo termine."
    ),
  ],
  misconceptions: [
    {
      answer: 4,
      description:
        "Con un meno davanti alla parentesi cambi il segno solo al primo termine",
      id: PARENTESI_SEGNO,
      note: "Il meno cambia tutti i segni dentro: 10 − (x − 2) = 10 − x + 2. Quindi 12 − x = 8 e x = 4.",
      question: "Risolvi 10 − (x − 2) = 8. Quanto vale x?",
    },
  ],
  needs: [DUE_LATI, "mat.l.monomio-per-polinomio"],
  problems: ramp(bracketed, (equation) =>
    solveProblem(
      equation,
      trapFor(rootOf(equation, minusOnFirst), PARENTESI_SEGNO)
    )
  ),
  title: "Equazioni con le parentesi",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Fractional coefficients

const denominatorsOf = (equation: Equation): readonly number[] =>
  [...equation.left, ...equation.right].flatMap((piece) =>
    piece.look === "over" ? [piece.den] : []
  );

const withFractions: readonly Equation[] = [
  through([over(1, 1, 0, 2), plain(0, 1)], [], 6),
  through([over(1, 1, 0, 2), over(1, 1, 0, 3)], [], 6),
  through([over(1, 1, 0, 3), over(-1, 1, 0, 4)], [], 12),
  through([over(1, 2, 0, 3), plain(0, 1)], [], 6),
  through([over(1, 1, 1, 2)], [], 5),
  through([over(1, 1, 0, 2), over(1, 1, 0, 5)], [], 10),
  through([over(1, 1, -1, 3), over(1, 1, 0, 2)], [], 4),
  through([over(1, 1, 2, 3)], [over(1, 1, -1, 2)], 7),
  through([over(1, 1, 3, 2), over(-1, 1, -1, 4)], [], 5),
  through([over(1, 2, -1, 3), over(-1, 1, 2, 2)], [], -4),
  through([over(1, 1, 0, 2), over(-1, 1, -3, 5)], [over(1, 1, 0, 10)], 2),
  through([over(1, 3, -1, 4), over(-1, 1, -2, 6)], [], 5),
  through([over(1, 1, 1, 2), over(-1, 2, -1, 3)], [over(1, 1, 0, 6)], -1, 2),
  through([plain(0, 2), over(-1, 1, -4, 3)], [over(1, 1, 1, 2)], 1),
];

/** The sign slip where a minus stands before a fraction, otherwise the forgotten whole term. */
const fractionTrap = (equation: Equation): { readonly trap?: TrapSpec } => {
  const right = rootOf(equation);
  const signSlip = rootOf(equation, minusOnFirst);

  if (signSlip !== undefined && valueOf(signSlip) !== valueOf(right ?? NONE)) {
    return trapFor(signSlip, FRAZIONI_SEGNO);
  }

  return trapFor(
    rootOf(equation, wholeForgotten(lcmOf(denominatorsOf(equation)))),
    FRAZIONI_INTERO
  );
};

const frazioni = skill({
  contains: [
    [PARENTESI, 0.6],
    ["mat.n.mcm", 0.3],
  ],
  example: {
    prompt: [
      text("Risolvi l’equazione."),
      formula("\\frac{x + 1}{2} - \\frac{x - 2}{3} = 1"),
    ],
    steps: [
      [
        text(
          "Il mcm di 2 e 3 è 6. Moltiplica ogni termine per 6 e metti i numeratori tra parentesi."
        ),
        formula("3(x + 1) - 2(x - 2) = 6"),
      ],
      [
        text("Togli le parentesi. Il −2 cambia tutti e due i segni."),
        formula("3x + 3 - 2x + 4 = 6"),
      ],
      [
        text("Riduci e trasporta il 7."),
        formula("x + 7 = 6 \\;\\Longrightarrow\\; x = -1"),
      ],
      [
        text("Verifica nell’equazione di partenza."),
        formula("\\frac{0}{2} - \\frac{-3}{3} = 0 + 1 = 1"),
      ],
    ],
  },
  id: FRAZIONI,
  lesson: [
    text(
      "Quando un’equazione ha dei denominatori, il primo passo è eliminarli. Lo permette il secondo principio: puoi moltiplicare i due membri per lo stesso numero diverso da zero."
    ),
    text(
      "Moltiplica ogni termine per il mcm dei denominatori. Ogni denominatore si semplifica e sparisce."
    ),
    formula(
      "\\frac{x}{2} + \\frac{x}{3} = 5 \\;\\Longrightarrow\\; 3x + 2x = 30 \\;\\Longrightarrow\\; x = 6"
    ),
    text(
      "Vanno moltiplicati tutti i termini, anche quelli senza denominatore. Nell’esempio il 5 è diventato 30."
    ),
    text(
      "Se un numeratore ha più termini, mettilo tra parentesi quando togli il denominatore. La linea di frazione vale come una parentesi."
    ),
    formula(
      "x - \\frac{x - 1}{2} = 3 \\;\\Longrightarrow\\; 2x - (x - 1) = 6 \\;\\Longrightarrow\\; 2x - x + 1 = 6"
    ),
    text(
      "Attenzione al meno davanti a una frazione: cambia il segno di tutti i termini del numeratore. Nell’esempio −(x − 1) è diventato −x + 1, e la soluzione è x = 5."
    ),
  ],
  misconceptions: [
    {
      answer: 5,
      description:
        "Con un meno davanti a una frazione cambi il segno solo al primo termine del numeratore",
      id: FRAZIONI_SEGNO,
      note: "Moltiplica per 2 e usa la parentesi: 2x − (x − 1) = 6, cioè 2x − x + 1 = 6. Quindi x = 5.",
      question: "Risolvi x − (x − 1)/2 = 3. Quanto vale x?",
    },
    {
      answer: 6,
      description:
        "Togli i denominatori senza moltiplicare i termini che non ne hanno",
      id: FRAZIONI_INTERO,
      note: "Si moltiplica ogni termine dei due membri. Per 2: x + 2 = 8, quindi x = 6.",
      question: "Risolvi x/2 + 1 = 4. Quanto vale x?",
    },
  ],
  needs: [PARENTESI, "mat.n.mcm"],
  problems: ramp(withFractions, (equation) => ({
    prompt: [text("Risolvi l’equazione."), formula(equationTex(equation))],
    steps: [
      ask("mcm dei denominatori", lcmOf(denominatorsOf(equation))),
      solutionStep(equation, fractionTrap(equation)),
    ],
  })),
  title: "Equazioni con coefficienti frazionari",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Determinate, impossible, indeterminate

const IMPOSSIBLE = 0;
const DETERMINATE = 1;
const INDETERMINATE = 2;

const classOf = (equation: Equation): number => {
  const left = total(equation.left);
  const right = total(equation.right);

  if (subtract(left.a, right.a).top !== 0) {
    return DETERMINATE;
  }

  return subtract(left.b, right.b).top === 0 ? INDETERMINATE : IMPOSSIBLE;
};

const classified: readonly Equation[] = [
  { left: [plain(1, 2)], right: [plain(1, 5)] },
  { left: [plain(2, 1)], right: [plain(0, 7)] },
  { left: [plain(3, 4)], right: [plain(3, 4)] },
  { left: [plain(2, 6)], right: [group(2, 1, 3)] },
  { left: [plain(4, -1)], right: [plain(1, 8)] },
  { left: [group(3, 1, 2)], right: [plain(1, 10)] },
  { left: [plain(5, -2)], right: [plain(3, -2)] },
  { left: [group(2, 1, -1), plain(0, 3)], right: [plain(2, 1)] },
  { left: [group(4, 1, 1), plain(-1, 0)], right: [plain(3, -2)] },
  { left: [group(5, 1, 1), plain(-2, 0)], right: [group(3, 1, 2)] },
  {
    left: [group(2, 3, -1), plain(-4, 0)],
    right: [group(2, 1, 1), plain(0, -4)],
  },
  { left: [group(3, 1, 4), plain(0, -5)], right: [group(2, 1, 1)] },
  { left: [over(1, 1, 3, 2)], right: [over(1, 1, 0, 2), plain(0, 1)] },
  { left: [over(1, 2, 4, 2), plain(-1, 0)], right: [plain(0, 2)] },
];

const impossibili = skill({
  contains: [[PARENTESI, 0.5]],
  example: {
    prompt: [
      text("Riduci l’equazione e di’ quante soluzioni ha."),
      formula("2(x + 3) - x = x + 1"),
    ],
    steps: [
      [text("Togli la parentesi e riduci."), formula("x + 6 = x + 1")],
      [
        text("Porta le x a sinistra e i numeri a destra."),
        formula("x - x = 1 - 6 \\;\\Longrightarrow\\; 0 \\cdot x = -5"),
      ],
      [
        text(
          "Le x sono sparite ed è rimasta un’uguaglianza falsa: 0 non è −5. L’equazione è impossibile: nessuna soluzione."
        ),
      ],
    ],
  },
  id: IMPOSSIBILI,
  lesson: [
    text(
      "Dopo aver ridotto, ogni equazione di primo grado prende la forma a · x = b, dove a e b sono numeri. Ci sono tre casi."
    ),
    text(
      "Caso 1: a è diverso da zero. C’è una sola soluzione, x = b/a. L’equazione si dice determinata. Anche x = 0 è una soluzione normale."
    ),
    text(
      "Caso 2: le x spariscono e resta un’uguaglianza falsa. Nessun numero va bene: l’equazione si dice impossibile."
    ),
    formula("2x + 3 = 2x + 5 \\;\\Longrightarrow\\; 0 \\cdot x = 2"),
    text(
      "Caso 3: le x spariscono e resta un’uguaglianza vera. Ogni numero è soluzione: l’equazione si dice indeterminata. Si chiama anche identità."
    ),
    formula("3(x + 1) = 3x + 3 \\;\\Longrightarrow\\; 0 \\cdot x = 0"),
    text(
      "Non confondere i tre casi: 0 · x = 0 è indeterminata, 0 · x = 2 è impossibile, 2x = 0 è determinata e ha soluzione 0."
    ),
  ],
  misconceptions: [
    {
      answer: 2,
      description:
        "Quando le x spariscono rispondi sempre «impossibile», anche se resta un’uguaglianza vera",
      id: INDETERMINATA,
      note: "Se resta 0 = 0 l’uguaglianza è vera per ogni x: le soluzioni sono infinite. È impossibile solo se resta un’uguaglianza falsa, come 0 = 2.",
      question:
        "Riducendo 3x + 6 = 3(x + 2) resta 0 = 0. Quante soluzioni ha? Scrivi 0 se nessuna, 1 se una sola, 2 se infinite.",
    },
  ],
  needs: [PARENTESI],
  problems: ramp(classified, (equation) => {
    const found = classOf(equation);

    return {
      prompt: [
        text(
          "Riduci l’equazione. Quante soluzioni ha? Scrivi 0 se è impossibile, 1 se è determinata, 2 se è indeterminata (infinite soluzioni). Se è determinata, scrivi anche la soluzione."
        ),
        formula(equationTex(equation)),
      ],
      steps: [
        ask(
          "Quante soluzioni? (0, 1, oppure 2 per infinite)",
          found,
          found === INDETERMINATE
            ? { trap: { misconceptionId: INDETERMINATA, value: IMPOSSIBLE } }
            : {}
        ),
        ...(found === DETERMINATE ? [solutionStep(equation)] : []),
      ],
    };
  }),
  title: "Equazioni determinate, impossibili, indeterminate",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Inverse formulas

/** A formula, the letter to isolate, and numbers to try the result on. */
interface Law {
  readonly about: string;
  readonly law: string;
  readonly unknown: string;
  readonly expected: string;
  readonly given: string;
  readonly value: number;
}

const laws: readonly Law[] = [
  {
    about: "Area di un rettangolo di base b e altezza h.",
    expected: "A/b",
    given: "A = 24 e b = 6",
    law: "A = b \\cdot h",
    unknown: "h",
    value: 24 / 6,
  },
  {
    about: "Spazio percorso a velocità costante v in un tempo t.",
    expected: "s/v",
    given: "s = 150 e v = 60",
    law: "s = v \\cdot t",
    unknown: "t",
    value: 150 / 60,
  },
  {
    about: "Velocità media: spazio s diviso per il tempo t.",
    expected: "v*t",
    given: "v = 80 e t = 3",
    law: "v = \\frac{s}{t}",
    unknown: "s",
    value: 80 * 3,
  },
  {
    about: "Perimetro di un rettangolo di base b e altezza h.",
    expected: "(P - 2h)/2",
    given: "P = 30 e h = 4",
    law: "P = 2b + 2h",
    unknown: "b",
    value: (30 - 2 * 4) / 2,
  },
  {
    about: "Equazione di una retta.",
    expected: "(y - q)/m",
    given: "y = 11, q = 3 e m = 2",
    law: "y = mx + q",
    unknown: "x",
    value: (11 - 3) / 2,
  },
  {
    about: "Area di un triangolo di base b e altezza h.",
    expected: "2A/b",
    given: "A = 20 e b = 8",
    law: "A = \\frac{b \\cdot h}{2}",
    unknown: "h",
    value: (2 * 20) / 8,
  },
  {
    about: "Velocità media: spazio s diviso per il tempo t.",
    expected: "s/v",
    given: "s = 120 e v = 80",
    law: "v = \\frac{s}{t}",
    unknown: "t",
    value: 120 / 80,
  },
  {
    about: "Lunghezza di una circonferenza di raggio r.",
    expected: "C/(2*pi)",
    given: "C = 10π",
    law: "C = 2\\pi r",
    unknown: "r",
    value: (10 * Math.PI) / (2 * Math.PI),
  },
  {
    about: "Equazione di una retta.",
    expected: "(y - q)/x",
    given: "y = 7, q = −2 e x = 3",
    law: "y = mx + q",
    unknown: "m",
    value: (7 - -2) / 3,
  },
  {
    about:
      "Velocità finale v di un corpo che parte con velocità u e accelera di a per un tempo t.",
    expected: "(v - u)/a",
    given: "v = 20, u = 5 e a = 3",
    law: "v = u + a \\cdot t",
    unknown: "t",
    value: (20 - 5) / 3,
  },
  {
    about: "Area di un trapezio con basi b e c e altezza h.",
    expected: "2A/(b + c)",
    given: "A = 30, b = 4 e c = 6",
    law: "A = \\frac{(b + c) \\cdot h}{2}",
    unknown: "h",
    value: (2 * 30) / (4 + 6),
  },
  {
    about: "Da gradi Celsius C a gradi Fahrenheit F.",
    expected: "5*(F - 32)/9",
    given: "F = 68",
    law: "F = \\frac{9}{5}C + 32",
    unknown: "C",
    value: (5 * (68 - 32)) / 9,
  },
  {
    about: "Area di un trapezio con basi b e c e altezza h.",
    expected: "2A/h - c",
    given: "A = 30, h = 6 e c = 4",
    law: "A = \\frac{(b + c) \\cdot h}{2}",
    unknown: "b",
    value: (2 * 30) / 6 - 4,
  },
  {
    about:
      "Interesse I prodotto da un capitale C al tasso r per cento in t anni.",
    expected: "100*I/(C*t)",
    given: "I = 120, C = 2000 e t = 3",
    law: "I = \\frac{C \\cdot r \\cdot t}{100}",
    unknown: "r",
    value: (100 * 120) / (2000 * 3),
  },
];

const formule = skill({
  after: ["mat.l.lettere"],
  contains: [[DUE_PASSI, 0.4]],
  example: {
    prompt: [
      text("Dalla formula del perimetro del rettangolo ricava h."),
      formula("P = 2(b + h)"),
    ],
    steps: [
      [
        text("L’incognita è h. Tratta P e b come numeri. Dividi per 2."),
        formula("\\frac{P}{2} = b + h"),
      ],
      [
        text("Trasporta b nel primo membro: cambia segno."),
        formula("\\frac{P}{2} - b = h"),
      ],
      [
        text("Leggi l’uguaglianza da destra a sinistra."),
        formula("h = \\frac{P}{2} - b"),
      ],
      [
        text(
          "Prova con P = 20 e b = 6: viene h = 4. Infatti 2 · (6 + 4) = 20."
        ),
      ],
    ],
  },
  id: FORMULE,
  lesson: [
    text(
      "Una formula è un’equazione con più lettere. Per esempio l’area del rettangolo: A = b · h."
    ),
    text(
      "Ricavare una lettera vuol dire isolarla: scrivere la formula nella forma «lettera = tutto il resto». Il risultato si chiama formula inversa."
    ),
    text(
      "Si fa come per risolvere un’equazione. La lettera scelta è l’incognita. Le altre lettere si trattano come numeri."
    ),
    formula("A = b \\cdot h \\;\\Longrightarrow\\; h = \\frac{A}{b}"),
    text(
      "Qui h era moltiplicata per b, quindi hai diviso i due membri per b. Si può fare solo se b è diverso da zero."
    ),
    text(
      "Con due operazioni, disfale in ordine inverso: prima trasporta il termine sommato, poi dividi."
    ),
    formula(
      "y = 3x + 2 \\;\\Longrightarrow\\; y - 2 = 3x \\;\\Longrightarrow\\; x = \\frac{y - 2}{3}"
    ),
    text(
      "Quando scrivi la risposta su una riga, metti tra parentesi un numeratore o un denominatore con più termini: (y − 2)/3."
    ),
  ],
  needs: [DUE_PASSI],
  problems: ramp(laws, (entry) => ({
    prompt: [
      text(entry.about),
      formula(entry.law),
      text(
        `Ricava ${entry.unknown}. Poi calcola il suo valore per ${entry.given}.`
      ),
    ],
    steps: [
      askFormula(`${entry.unknown} =`, entry.expected),
      ask(`Valore di ${entry.unknown}`, entry.value),
    ],
  })),
  title: "Formule inverse",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Word problems

interface Story {
  readonly story: string;
  readonly steps: readonly StepSpec[];
}

const stories: readonly Story[] = [
  {
    steps: [ask("Il numero", (31 - 7) / 2)],
    story: "Pensa a un numero. Il suo doppio, aumentato di 7, fa 31.",
  },
  {
    steps: [ask("Il numero", (16 + 5) / 3)],
    story: "Il triplo di un numero, diminuito di 5, fa 16.",
  },
  {
    steps: [ask("Il numero più piccolo", (41 - 1) / 2)],
    story: "La somma di due numeri interi consecutivi è 41.",
  },
  {
    steps: [ask("Ore di lavoro", (130 - 30) / 25)],
    story:
      "Un idraulico chiede 30 € per la chiamata, più 25 € per ogni ora di lavoro. Il conto è di 130 €.",
  },
  {
    steps: [
      ask("Età di Marta", (30 - 4) / 2),
      ask("Età di Luca", (30 - 4) / 2 + 4),
    ],
    story: "Luca ha 4 anni più di Marta. Insieme hanno 30 anni.",
  },
  {
    steps: [ask("Il numero", (27 * 2) / 3)],
    story: "Un numero, sommato alla sua metà, dà 27.",
  },
  {
    steps: [
      ask("Altezza in cm", (46 / 2 - 5) / 2),
      ask("Base in cm", (46 / 2 - 5) / 2 + 5),
    ],
    story:
      "Un rettangolo ha il perimetro di 46 cm. La base supera l’altezza di 5 cm.",
  },
  {
    steps: [ask("Il numero più piccolo", (72 - 1 - 2) / 3)],
    story: "La somma di tre numeri interi consecutivi è 72.",
  },
  {
    steps: [ask("Anni da aspettare", (40 - 3 * 10) / (3 - 1))],
    story:
      "Un padre ha 40 anni e suo figlio 10. Tra quanti anni l’età del padre sarà il triplo di quella del figlio?",
  },
  {
    steps: [ask("Numero di auto", (100 - 2 * 30) / (4 - 2))],
    story:
      "In un parcheggio ci sono solo auto e moto: 30 veicoli in tutto, con 100 ruote. Un’auto ha 4 ruote, una moto 2.",
  },
  {
    steps: [
      ask("Minuti", 2000 / (30 - 10)),
      ask(
        "Costo in euro, uguale per le due tariffe",
        (30 * 2000) / (30 - 10) / 100
      ),
    ],
    story:
      "La tariffa A costa 20 € fissi più 10 centesimi al minuto. La tariffa B non ha costi fissi e costa 30 centesimi al minuto. Per quanti minuti di chiamate le due tariffe costano uguale?",
  },
  {
    steps: [ask("Prezzo iniziale in euro", (84 * 100) / (100 + 20))],
    story: "Dopo un aumento del 20% un prezzo è diventato 84 €.",
  },
  {
    steps: [ask("Euro all’inizio", (25 * 12) / (12 - 4 - 3))],
    story:
      "Sara spende un terzo dei suoi soldi in libri e un quarto in musica. Le restano 25 €.",
  },
  {
    steps: [
      ask("Ore di viaggio della seconda auto", (60 * 2) / (90 - 60)),
      ask(
        "Chilometri percorsi al momento del sorpasso",
        (90 * 60 * 2) / (90 - 60)
      ),
    ],
    story:
      "Un’auto parte e viaggia a 60 km/h. Due ore dopo, dallo stesso punto, parte una seconda auto a 90 km/h sulla stessa strada. Dopo quante ore di viaggio la seconda raggiunge la prima?",
  },
];

const problemi = skill({
  after: [FRAZIONI],
  contains: [
    [DUE_LATI, 0.5],
    [PARENTESI, 0.3],
  ],
  example: {
    prompt: [
      text(
        "Un rettangolo ha la base doppia dell’altezza e il perimetro di 54 cm. Trova l’altezza e la base."
      ),
    ],
    steps: [
      [
        text(
          "Chiama x l’altezza in centimetri. La base è il doppio, quindi 2x."
        ),
      ],
      [
        text("Il perimetro è due volte la somma di base e altezza."),
        formula("2(2x + x) = 54"),
      ],
      [text("Risolvi."), formula("6x = 54 \\;\\Longrightarrow\\; x = 9")],
      [
        text(
          "L’altezza è 9 cm, la base 18 cm. Controllo sul testo: 2 · (18 + 9) = 54."
        ),
      ],
    ],
  },
  id: PROBLEMI,
  lesson: [
    text("Un problema si risolve con un’equazione in cinque passi."),
    text(
      "1. Scegli l’incognita: di solito è la quantità chiesta. Chiamala x e scrivi che cosa rappresenta."
    ),
    text(
      "2. Scrivi le altre quantità usando x. Se un numero supera x di 4, è x + 4. Se è il doppio di x, è 2x."
    ),
    text(
      "3. Traduci la frase del testo in un’equazione. Parole come «fa», «è», «in tutto» diventano il segno =."
    ),
    text(
      "Esempio: «il triplo di un numero, diminuito di 4, fa 11» diventa 3x − 4 = 11."
    ),
    text("4. Risolvi l’equazione."),
    text(
      "5. Controlla la soluzione sul testo del problema, non sull’equazione. Poi rispondi alla domanda: a volte chiede una quantità diversa da x."
    ),
  ],
  needs: [PARENTESI],
  problems: ramp(stories, (entry) => ({
    prompt: [text(entry.story)],
    steps: entry.steps,
  })),
  title: "Problemi di primo grado",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Inequalities and intervals

/** A set of numbers on the line. A missing end means infinity on that side. */
interface Span {
  readonly low?: number;
  readonly high?: number;
  readonly lowIn: boolean;
  readonly highIn: boolean;
  /** Printed as a condition on x instead of as an interval. */
  readonly chain: boolean;
}

const spanTex = (span: Span): string => {
  const low = span.low === undefined ? "-\\infty" : decimalTex(span.low);
  const high = span.high === undefined ? "+\\infty" : decimalTex(span.high);

  if (!span.chain) {
    return `${span.lowIn ? "[" : "("}${low};\\, ${high}${span.highIn ? "]" : ")"}`;
  }

  if (span.high === undefined) {
    return `x ${span.lowIn ? "\\ge" : ">"} ${low}`;
  }

  const upper = `x ${span.highIn ? "\\le" : "<"} ${high}`;

  return span.low === undefined
    ? upper
    : `${low} ${span.lowIn ? "\\le" : "<"} ${upper}`;
};

/** The first whole number inside the set, going away from an end. */
const wholeNextTo = (end: number, included: boolean, step: 1 | -1): number => {
  if (Number.isInteger(end)) {
    return included ? end : end + step;
  }

  return step === 1 ? Math.ceil(end) : Math.floor(end);
};

const endTrap = (
  end: number,
  included: boolean
): { readonly trap?: TrapSpec } =>
  !included && Number.isInteger(end)
    ? { trap: { misconceptionId: ESTREMO, value: end } }
    : {};

const spanProblem = (span: Span): Problem => {
  const smallest =
    span.low === undefined
      ? []
      : [
          ask(
            "Più piccolo numero intero dell’insieme",
            wholeNextTo(span.low, span.lowIn, 1),
            endTrap(span.low, span.lowIn)
          ),
        ];

  const largest =
    span.high === undefined
      ? []
      : [
          ask(
            "Più grande numero intero dell’insieme",
            wholeNextTo(span.high, span.highIn, -1),
            endTrap(span.high, span.highIn)
          ),
        ];

  const count =
    span.low === undefined || span.high === undefined
      ? []
      : [
          ask(
            "Quanti numeri interi contiene",
            wholeNextTo(span.high, span.highIn, -1) -
              wholeNextTo(span.low, span.lowIn, 1) +
              1
          ),
        ];

  return {
    prompt: [
      text(
        span.chain
          ? "Considera i numeri x che rispettano questa condizione."
          : "Considera questo intervallo."
      ),
      formula(spanTex(span)),
    ],
    steps: [...smallest, ...largest, ...count],
  };
};

const spans: readonly Span[] = [
  { chain: true, highIn: false, low: 3, lowIn: false },
  { chain: true, high: 7, highIn: true, lowIn: false },
  { chain: true, highIn: false, low: -2, lowIn: true },
  { chain: true, high: 0, highIn: false, lowIn: false },
  { chain: false, high: 5, highIn: true, low: 1, lowIn: true },
  { chain: false, high: 6, highIn: false, low: 2, lowIn: false },
  { chain: false, highIn: false, low: 4, lowIn: false },
  { chain: false, high: -3, highIn: true, lowIn: false },
  { chain: true, high: 3, highIn: false, low: -2, lowIn: true },
  { chain: false, high: 1, highIn: true, low: -4, lowIn: false },
  { chain: true, highIn: false, low: 2.5, lowIn: false },
  { chain: false, high: -1.5, highIn: false, lowIn: false },
  { chain: false, high: 2, highIn: false, low: -3.5, lowIn: true },
  { chain: false, high: 0.5, highIn: false, low: -0.5, lowIn: false },
];

const intervalli = skill({
  after: [CONCETTO],
  example: {
    prompt: [
      text("Quanti numeri interi contiene questo intervallo?"),
      formula("(-3;\\, 2]"),
    ],
    steps: [
      [
        text(
          "A sinistra la parentesi è tonda: −3 è escluso. Il più piccolo intero dell’intervallo è −2."
        ),
      ],
      [
        text(
          "A destra la parentesi è quadra: 2 è compreso. Il più grande intero è 2."
        ),
      ],
      [
        text("Conta gli interi da −2 a 2: sono cinque."),
        formula("-2,\\ -1,\\ 0,\\ 1,\\ 2"),
      ],
    ],
  },
  id: INTERVALLI,
  lesson: [
    text(
      "Una disuguaglianza confronta due numeri. I segni sono quattro: < minore, > maggiore, ≤ minore o uguale, ≥ maggiore o uguale."
    ),
    text(
      "Scrivere x > 2 indica tutti i numeri più grandi di 2: non solo 3, 4, 5, ma anche 2,1 oppure 7/2. Il 2 è escluso. Con x ≥ 2 il 2 è compreso."
    ),
    text(
      "Sulla retta questi numeri formano una semiretta. Con due condizioni, come −1 ≤ x < 4, formano un segmento. Insiemi così si chiamano intervalli."
    ),
    text(
      "Per scriverli si usano le parentesi. Tonda: l’estremo è escluso. Quadra: l’estremo è compreso. Il simbolo ∈ si legge «appartiene a»."
    ),
    formula("-1 \\le x < 4 \\;\\Longleftrightarrow\\; x \\in [-1;\\, 4)"),
    text(
      "Se l’intervallo non finisce, si scrive il simbolo di infinito: +∞ a destra, −∞ a sinistra. Dalla parte dell’infinito la parentesi è sempre tonda."
    ),
    formula(
      "x > 2 \\;\\Longleftrightarrow\\; x \\in (2;\\, +\\infty) \\qquad x \\le 5 \\;\\Longleftrightarrow\\; x \\in (-\\infty;\\, 5]"
    ),
    text(
      "Attenzione all’estremo escluso. Il più piccolo intero di (2; +∞) è 3, non 2. Il più piccolo intero di [2; +∞) è 2."
    ),
  ],
  misconceptions: [
    {
      answer: 4,
      description:
        "Conti tra i numeri dell’intervallo anche un estremo escluso",
      id: ESTREMO,
      note: "La parentesi tonda esclude l’estremo: 3 non appartiene a (3; 8]. Il primo intero dentro è 4.",
      question: "Qual è il più piccolo numero intero dell’intervallo (3; 8]?",
    },
  ],
  needs: ["mat.z.retta"],
  problems: ramp(spans, spanProblem),
  title: "Disuguaglianze e intervalli",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Linear inequalities

type Verse = "<" | "\\le" | ">" | "\\ge";

interface Inequality {
  readonly sides: Equation;
  readonly verse: Verse;
}

/** An inequality whose boundary number is chosen first, like `through`. */
const bounded = (
  left: readonly Piece[],
  right: readonly Piece[],
  verse: Verse,
  top: number,
  bottom = 1
): Inequality => ({ sides: through(left, right, top, bottom), verse });

/** The solutions of an inequality: the numbers above or below a boundary. */
interface Ray {
  readonly bound: Fraction;
  readonly up: boolean;
  readonly closed: boolean;
}

/**
 * Solves the inequality. With `turning` off, the verse is kept even when the
 * coefficient of x is negative: the result of the classic slip.
 */
const rayOf = (
  inequality: Inequality,
  options: { readonly turning?: boolean; readonly read?: Reading } = {}
): Ray => {
  const left = total(inequality.sides.left, options.read);
  const right = total(inequality.sides.right, options.read);
  const a = subtract(left.a, right.a);
  const up = inequality.verse === ">" || inequality.verse === "\\ge";
  const turns = a.top < 0 && (options.turning ?? true);

  return {
    bound: a.top === 0 ? NONE : divide(subtract(right.b, left.b), a),
    closed: inequality.verse === "\\le" || inequality.verse === "\\ge",
    up: turns ? !up : up,
  };
};

const holds = (ray: Ray, candidate: number): boolean => {
  const gap = candidate * ray.bound.bottom - ray.bound.top;

  if (gap === 0) {
    return ray.closed;
  }

  return ray.up ? gap > 0 : gap < 0;
};

/** How many whole numbers from −reach to reach satisfy every ray. */
const countWithin = (rays: readonly Ray[], reach: number): number =>
  Array.from(
    { length: 2 * reach + 1 },
    (_unused, index) => index - reach
  ).filter((candidate) => rays.every((ray) => holds(ray, candidate))).length;

/** The whole solution nearest to the boundary: the smallest one, or the largest. */
const edgeOf = (ray: Ray): number =>
  wholeNextTo(valueOf(ray.bound), ray.closed, ray.up ? 1 : -1);

const edgePrompt = (ray: Ray): string =>
  ray.up
    ? "Più piccolo numero intero che è soluzione"
    : "Più grande numero intero che è soluzione";

const inequalityTex = (inequality: Inequality): string =>
  equationTex(inequality.sides, inequality.verse);

const upward: readonly Inequality[] = [
  bounded([plain(1, 2)], [], ">", 3),
  bounded([plain(1, -4)], [], "<", 5),
  bounded([plain(2, 0)], [], "\\ge", 4),
  bounded([plain(3, 0)], [], "\\le", -2),
  bounded([plain(2, 1)], [], ">", 3),
  bounded([plain(4, -3)], [], "\\le", 3),
  bounded([plain(5, 2)], [plain(3, 0)], "<", 4),
  bounded([plain(3, -5)], [plain(1, 0)], "\\ge", 3),
  bounded([plain(2, 7)], [], ">", -4),
  bounded([plain(6, -1)], [plain(2, 0)], "<", 5, 2),
  bounded([plain(7, 3)], [plain(4, 0)], "\\ge", -7, 3),
  bounded([plain(4, 5)], [plain(1, 0)], ">", 4, 3),
  bounded([plain(5, -2)], [plain(3, 0)], "\\le", -5, 2),
];

const disequazioni = skill({
  contains: [[DUE_LATI, 0.5]],
  example: {
    prompt: [text("Risolvi la disequazione."), formula("4x + 1 \\le x + 10")],
    steps: [
      [
        text("Porta x a sinistra e 1 a destra, cambiando i segni."),
        formula("4x - x \\le 10 - 1"),
      ],
      [
        text("Riduci, poi dividi per 3. È positivo: il verso resta."),
        formula("3x \\le 9 \\;\\Longrightarrow\\; x \\le 3"),
      ],
      [
        text(
          "Il numero di confine è 3 ed è compreso, perché il segno è ≤. Il più grande intero che è soluzione è 3."
        ),
        formula("x \\in (-\\infty;\\, 3]"),
      ],
    ],
  },
  id: DISEQUAZIONI,
  lesson: [
    text(
      "Una disequazione è una disuguaglianza con un’incognita, per esempio 2x + 1 > 7. Risolverla vuol dire trovare tutti i numeri che la rendono vera."
    ),
    text(
      "Le soluzioni non sono un numero solo: sono infinite e formano un intervallo."
    ),
    text(
      "Si risolve come un’equazione. Puoi trasportare un termine cambiandogli il segno. Puoi dividere i due membri per un numero positivo. Il verso, cioè il simbolo < o >, resta lo stesso."
    ),
    formula(
      "2x + 1 > 7 \\;\\Longrightarrow\\; 2x > 6 \\;\\Longrightarrow\\; x > 3"
    ),
    text(
      "Il numero trovato, qui 3, è il numero di confine: separa le soluzioni dagli altri numeri. Con > e < il confine è escluso, con ≥ e ≤ è compreso."
    ),
    formula("x > 3 \\;\\Longleftrightarrow\\; x \\in (3;\\, +\\infty)"),
    text(
      "Controllo: prova un numero dalla parte delle soluzioni, per esempio 4. Viene 9 > 7, vero. Prova anche 0: viene 1 > 7, falso."
    ),
    text(
      "In questi esercizi porta le x a sinistra: il loro coefficiente resta positivo. Il caso del coefficiente negativo arriva nella prossima lezione."
    ),
  ],
  misconceptions: [
    {
      answer: 3,
      description:
        "Sposti un termine dall’altra parte del simbolo senza cambiargli il segno",
      id: DISEQUAZIONI_SEGNO,
      note: "Il trasporto funziona come nelle equazioni: 2x > 10 − 4, cioè 2x > 6 e x > 3.",
      question: "Risolvi 2x + 4 > 10. Qual è il numero di confine?",
    },
  ],
  needs: [INTERVALLI, DUE_LATI],
  problems: ramp(upward, (inequality) => {
    const ray = rayOf(inequality);

    return {
      prompt: [
        text("Risolvi la disequazione."),
        formula(inequalityTex(inequality)),
      ],
      steps: [
        ask(
          "Numero di confine",
          valueOf(ray.bound),
          trapFor(transportSlip(inequality.sides), DISEQUAZIONI_SEGNO)
        ),
        ask(edgePrompt(ray), edgeOf(ray)),
      ],
    };
  }),
  title: "Disequazioni lineari",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// When the verse turns

const REACH = 5;

const COUNT_PROMPT = `Quanti numeri interi da −${REACH} a ${REACH} (compresi) sono soluzioni?`;

/** Boundary, then a count that does not give the verse away. */
const countProblem = (
  inequality: Inequality,
  verseTrap: string,
  boundTrap: { readonly trap?: TrapSpec } = {}
): Problem => {
  const right = countWithin([rayOf(inequality)], REACH);
  const unturned = countWithin([rayOf(inequality, { turning: false })], REACH);

  return {
    prompt: [
      text("Risolvi la disequazione."),
      formula(inequalityTex(inequality)),
    ],
    steps: [
      ask("Numero di confine", valueOf(rayOf(inequality).bound), boundTrap),
      ask(COUNT_PROMPT, right, {
        trap: { misconceptionId: verseTrap, value: unturned },
      }),
    ],
  };
};

const turning: readonly Inequality[] = [
  bounded([plain(-1, 0)], [], "<", -2),
  bounded([plain(-2, 0)], [], ">", -3),
  bounded([plain(-3, 0)], [], "\\le", -3),
  bounded([plain(4, 0)], [], "\\le", -2),
  bounded([plain(-1, 3)], [], ">", 2),
  bounded([plain(-2, -1)], [], "\\ge", -3),
  bounded([plain(-5, 2)], [], "<", 2),
  bounded([plain(1, 6)], [plain(4, 0)], "<", 1),
  bounded([plain(3, -2)], [plain(5, 0)], "\\ge", -1),
  bounded([plain(3, 1)], [plain(1, 0)], ">", -3),
  bounded([plain(-4, 1)], [], "\\le", -3, 2),
  bounded([plain(2, -3)], [plain(6, 0)], ">", 1, 2),
  bounded([plain(-1, -4)], [plain(2, 0)], "\\ge", -7, 3),
  bounded([plain(-3, 5)], [plain(-2, 0)], "<", 4),
];

const verso = skill({
  contains: [[DISEQUAZIONI, 0.8]],
  example: {
    prompt: [text("Risolvi la disequazione."), formula("-4x + 3 \\ge 11")],
    steps: [
      [
        text("Trasporta il 3. Il trasporto non cambia il verso."),
        formula("-4x \\ge 11 - 3 \\;\\Longrightarrow\\; -4x \\ge 8"),
      ],
      [
        text("Dividi per −4. È negativo: il verso si gira, ≥ diventa ≤."),
        formula("x \\le \\frac{8}{-4} \\;\\Longrightarrow\\; x \\le -2"),
      ],
      [
        text(
          "Controllo con x = −3: −4 · (−3) + 3 = 15, e 15 ≥ 11 è vero. Tra −5 e 5 le soluzioni intere sono quattro."
        ),
        formula("-5,\\ -4,\\ -3,\\ -2"),
      ],
    ],
  },
  id: VERSO,
  lesson: [
    text(
      "Finora hai diviso solo per numeri positivi. Con un numero negativo c’è una regola in più."
    ),
    text(
      "Parti da una disuguaglianza vera: 2 < 5. Moltiplica i due membri per −1: ottieni −2 e −5. Ma −2 è più grande di −5. Il verso si è girato."
    ),
    formula("2 < 5 \\qquad \\text{ma} \\qquad -2 > -5"),
    text(
      "Regola. Se moltiplichi o dividi i due membri di una disequazione per un numero negativo, devi cambiare il verso: < diventa >, ≤ diventa ≥, e viceversa."
    ),
    formula(
      "-2x < 6 \\;\\Longrightarrow\\; x > \\frac{6}{-2} \\;\\Longrightarrow\\; x > -3"
    ),
    text(
      "Controllo con x = 0, che è maggiore di −3: −2 · 0 = 0, e 0 < 6 è vero. Senza girare il verso avresti x < −3, e lo 0 resterebbe fuori."
    ),
    text(
      "Il trasporto di un termine non cambia mai il verso. Lo cambia solo moltiplicare o dividere per un numero negativo. Anche cambiare tutti i segni vuol dire moltiplicare per −1: il verso si gira."
    ),
    formula("-x \\ge 4 \\;\\Longrightarrow\\; x \\le -4"),
  ],
  misconceptions: [
    {
      answer: -4,
      description:
        "Dividi una disequazione per un numero negativo senza cambiare il verso",
      id: VERSO_FERMO,
      note: "Dividendo per −2 il verso si gira: x < −3. Il più grande intero minore di −3 è −4.",
      question:
        "Risolvi −2x > 6. Qual è il più grande numero intero che è soluzione?",
    },
  ],
  needs: [DISEQUAZIONI, "mat.z.divisione"],
  problems: ramp(turning, (inequality) =>
    countProblem(inequality, VERSO_FERMO)
  ),
  title: "Quando il verso cambia",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Inequalities with brackets and fractions

const harder: readonly Inequality[] = [
  bounded([group(2, 1, 1)], [], ">", 3),
  bounded([group(3, 1, -2)], [], "\\le", 1),
  bounded([group(-2, 1, -1)], [], "<", -2),
  bounded([over(1, 1, 0, 2)], [], ">", 2),
  bounded([over(1, 1, 0, 3), plain(0, 1)], [], "\\le", 3),
  bounded([group(4, 1, -1)], [group(2, 1, 1)], "\\ge", 2),
  bounded([plain(0, 5), group(-2, 1, 1)], [], ">", 4),
  bounded([over(1, 1, 1, 2)], [over(1, 1, 5, 4)], "<", 3),
  bounded([over(1, 1, 0, 2), over(-1, 1, 1, 3)], [], "\\ge", -4),
  bounded([group(3, 1, -1), group(-5, 1, 1)], [], "<", -1),
  bounded([over(1, 2, -1, 3), plain(-1, 0)], [], ">", 2),
  bounded([over(1, 1, -3, 4), over(-1, 1, -1, 2)], [], "\\le", 3),
  bounded(
    [over(1, 1, 2, 3), over(-1, 1, -1, 2)],
    [over(1, 1, 0, 6)],
    ">",
    1,
    2
  ),
  bounded([plain(0, 1), over(-1, 1, -2, 3)], [over(1, 1, 1, 2)], "\\le", -1),
];

const disequazioniFrazioni = skill({
  contains: [
    [VERSO, 0.8],
    [FRAZIONI, 0.5],
  ],
  example: {
    prompt: [
      text("Risolvi la disequazione."),
      formula("\\frac{x + 1}{2} - \\frac{2x - 1}{3} \\ge 1"),
    ],
    steps: [
      [
        text(
          "Moltiplica ogni termine per il mcm, 6. È positivo: il verso resta."
        ),
        formula("3(x + 1) - 2(2x - 1) \\ge 6"),
      ],
      [
        text("Togli le parentesi e riduci."),
        formula("3x + 3 - 4x + 2 \\ge 6 \\;\\Longrightarrow\\; -x + 5 \\ge 6"),
      ],
      [
        text("Trasporta il 5, poi cambia tutti i segni e gira il verso."),
        formula("-x \\ge 1 \\;\\Longrightarrow\\; x \\le -1"),
      ],
      [
        text("Tra −5 e 5 le soluzioni intere sono cinque."),
        formula("-5,\\ -4,\\ -3,\\ -2,\\ -1"),
      ],
    ],
  },
  id: DISEQUAZIONI_FRAZIONI,
  lesson: [
    text(
      "Una disequazione con parentesi o frazioni si prepara come un’equazione. Poi si risolve con le regole delle disequazioni."
    ),
    text(
      "Parentesi: toglile con la proprietà distributiva. Un meno davanti cambia tutti i segni dentro."
    ),
    formula("2(x - 1) > 6 \\;\\Longrightarrow\\; 2x - 2 > 6"),
    text(
      "Frazioni: moltiplica ogni termine per il mcm dei denominatori. Il mcm è positivo, quindi il verso non cambia."
    ),
    formula(
      "\\frac{x}{2} - 1 < \\frac{x}{3} \\;\\Longrightarrow\\; 3x - 6 < 2x"
    ),
    text(
      "Alla fine arrivi alla forma a · x > b, o con un altro dei quattro simboli. Solo qui guardi il segno di a: se è negativo, dividendo giri il verso."
    ),
    formula("-3x > 6 \\;\\Longrightarrow\\; x < -2"),
    text(
      "Due punti delicati: il meno davanti a una parentesi o a una frazione, e il verso nell’ultimo passo. Controlla la risposta provando un numero."
    ),
  ],
  misconceptions: [
    {
      answer: 1,
      description:
        "Nell’ultimo passo dividi per un numero negativo senza cambiare il verso",
      id: FRAZIONI_VERSO,
      note: "Da 6 − 2x > 2 ottieni −2x > −4. Dividendo per −2 il verso si gira: x < 2. Il più grande intero è 1.",
      question:
        "Risolvi 2(3 − x) > 2. Qual è il più grande numero intero che è soluzione?",
      remedyTopicId: VERSO,
    },
    {
      answer: 6,
      description:
        "Con un meno davanti a una parentesi o a una frazione cambi il segno solo al primo termine",
      id: FRAZIONI_MENO,
      note: "Il meno cambia tutti i segni: 10 − x + 2 > 6, cioè −x > −6. Il numero di confine è 6.",
      question: "Risolvi 10 − (x − 2) > 6. Qual è il numero di confine?",
      remedyTopicId: PARENTESI,
    },
  ],
  needs: [VERSO, FRAZIONI],
  problems: ramp(harder, (inequality) =>
    countProblem(
      inequality,
      FRAZIONI_VERSO,
      trapFor(rayOf(inequality, { read: minusOnFirst }).bound, FRAZIONI_MENO)
    )
  ),
  title: "Disequazioni con parentesi e frazioni",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Systems of inequalities

type Pair = readonly [Inequality, Inequality];

const WIDE = 60;

const systemProblem = ([first, second]: Pair): Problem => {
  const one = rayOf(first);
  const two = rayOf(second);

  const bounds = [
    ask("Numero di confine della prima disequazione", valueOf(one.bound)),
    ask("Numero di confine della seconda disequazione", valueOf(two.bound)),
  ];

  const prompt = [
    text("Risolvi il sistema di disequazioni."),
    formula(
      `\\begin{cases} ${inequalityTex(first)} \\\\ ${inequalityTex(second)} \\end{cases}`
    ),
  ];

  if (one.up !== two.up) {
    return {
      prompt,
      steps: [
        ...bounds,
        ask(
          "Quanti numeri interi sono soluzioni del sistema?",
          countWithin([one, two], WIDE)
        ),
      ],
    };
  }

  // Both rays point the same way: the common part is the narrower one.
  const narrow = holds(one, edgeOf(two)) ? two : one;
  const loose = narrow === one ? two : one;

  return {
    prompt,
    steps: [
      ...bounds,
      ask(`${edgePrompt(narrow)} del sistema`, edgeOf(narrow), {
        trap: { misconceptionId: UNIONE, value: edgeOf(loose) },
      }),
    ],
  };
};

const pairs: readonly Pair[] = [
  [bounded([plain(1, 0)], [], ">", 1), bounded([plain(1, 0)], [], "<", 5)],
  [
    bounded([plain(1, 0)], [], "\\ge", -2),
    bounded([plain(1, 0)], [], "\\le", 3),
  ],
  [bounded([plain(1, 1)], [], ">", 2), bounded([plain(1, -2)], [], "<", 6)],
  [
    bounded([plain(2, 0)], [], "\\ge", 3),
    bounded([plain(1, 1)], [], "\\le", 7),
  ],
  [bounded([plain(1, 0)], [], ">", 2), bounded([plain(1, 0)], [], ">", 5)],
  [bounded([plain(1, 0)], [], "<", 4), bounded([plain(1, 0)], [], "\\le", 1)],
  [bounded([plain(3, -1)], [], "\\ge", 2), bounded([plain(2, 3)], [], "<", 7)],
  [bounded([plain(1, 3)], [], "<", -1), bounded([plain(2, 0)], [], ">", 3)],
  [
    bounded([plain(-1, 0)], [], "<", -3),
    bounded([plain(2, -1)], [], "\\le", 3),
  ],
  [bounded([plain(-2, 1)], [], "\\ge", 3), bounded([plain(3, 2)], [], ">", -3)],
  [
    bounded([plain(4, -3)], [plain(2, 0)], ">", 2),
    bounded([plain(-3, 0)], [], "\\ge", 7),
  ],
  [
    bounded([plain(2, 5)], [], "\\le", -5, 2),
    bounded([plain(1, 4)], [], ">", -4),
  ],
  [
    bounded([plain(3, -2)], [plain(1, 0)], "<", 7, 2),
    bounded([plain(-1, 0)], [plain(2, 0)], "\\le", -4, 3),
  ],
  [bounded([plain(-2, 5)], [], "<", 2), bounded([plain(-1, -1)], [], "<", 3)],
];

const sistemi = skill({
  contains: [
    [VERSO, 0.6],
    [INTERVALLI, 0.5],
  ],
  example: {
    prompt: [
      text("Risolvi il sistema di disequazioni."),
      formula("\\begin{cases} 2x - 1 > 3 \\\\ x + 4 \\le 9 \\end{cases}"),
    ],
    steps: [
      [
        text("Risolvi la prima."),
        formula("2x > 4 \\;\\Longrightarrow\\; x > 2"),
      ],
      [
        text("Risolvi la seconda."),
        formula("x \\le 9 - 4 \\;\\Longrightarrow\\; x \\le 5"),
      ],
      [
        text(
          "Devono valere insieme: i numeri maggiori di 2 e, nello stesso tempo, non più grandi di 5."
        ),
        formula("2 < x \\le 5 \\;\\Longleftrightarrow\\; x \\in (2;\\, 5]"),
      ],
      [text("Le soluzioni intere sono tre: 3, 4 e 5.")],
    ],
  },
  id: SISTEMI,
  lesson: [
    text(
      "Un sistema di disequazioni è formato da due o più disequazioni che devono essere vere insieme. Si scrive con una parentesi graffa."
    ),
    formula("\\begin{cases} x > 1 \\\\ x \\le 4 \\end{cases}"),
    text(
      "Metodo. Risolvi ogni disequazione per conto suo. Poi tieni solo i numeri che sono soluzione di tutte: è la parte comune, detta intersezione."
    ),
    text(
      "Aiutati con la retta: segna i due numeri di confine e guarda dove le due soluzioni si sovrappongono. Qui restano i numeri tra 1 e 4."
    ),
    formula("1 < x \\le 4 \\;\\Longleftrightarrow\\; x \\in (1;\\, 4]"),
    text(
      "Se le due soluzioni vanno dalla stessa parte, resta la più stretta. Con x > 2 e x > 5 restano i numeri maggiori di 5."
    ),
    text(
      "Se le due soluzioni non hanno numeri in comune, il sistema è impossibile. Con x < 1 e x > 3 nessun numero va bene."
    ),
    text(
      "L’errore tipico è prendere tutti i numeri che soddisfano almeno una delle due. Servono quelli che le soddisfano tutte e due."
    ),
  ],
  misconceptions: [
    {
      answer: 6,
      description:
        "Tieni i numeri che soddisfano almeno una disequazione, invece di quelli che le soddisfano tutte e due",
      id: UNIONE,
      note: "Devono valere insieme. Il 3 soddisfa x > 2 ma non x > 5. Restano i numeri maggiori di 5: il più piccolo intero è 6.",
      question:
        "Il sistema chiede x > 2 e x > 5 insieme. Qual è il più piccolo numero intero che è soluzione?",
    },
  ],
  needs: [VERSO],
  problems: ramp(pairs, systemProblem),
  title: "Sistemi di disequazioni",
  unit: UNIT,
});

// ---------------------------------------------------------------------------
// Absolute value equations

/** c·|ax + b| + d on the left; the right side is c·k + d, so that |ax + b| = k. */
type Modulus = readonly [
  a: number,
  b: number,
  k: number,
  c?: number,
  d?: number,
];

const modulusRoots = (a: number, b: number, k: number): readonly Fraction[] => {
  if (k < 0) {
    return [];
  }

  if (k === 0) {
    return [fraction(-b, a)];
  }

  return [fraction(k - b, a), fraction(-k - b, a)].toSorted(
    (first, second) => valueOf(first) - valueOf(second)
  );
};

const modulusProblem = ([a, b, k, c = 1, d = 0]: Modulus): Problem => {
  const roots = modulusRoots(a, b, k);
  const [low, high] = roots;
  const bars = prefixed(c, `\\left|${lineTex(a, b)}\\right|`);
  const left = joined([bars, ...(d === 0 ? [] : [String(d)])]);

  const count = ask(
    "Quante soluzioni ha?",
    roots.length,
    roots.length === 2 ? { trap: { misconceptionId: UNA_SOLA, value: 1 } } : {}
  );

  const values = (): readonly StepSpec[] => {
    if (low === undefined) {
      return [];
    }

    if (high === undefined) {
      return [ask("x =", valueOf(low))];
    }

    return [
      ask("Soluzione più piccola", valueOf(low)),
      ask("Soluzione più grande", valueOf(high)),
    ];
  };

  return {
    prompt: [
      text("Risolvi l’equazione con il valore assoluto."),
      formula(`${left} = ${c * k + d}`),
    ],
    steps: [count, ...values()],
  };
};

const valoreAssoluto = skill({
  contains: [[DUE_PASSI, 0.5]],
  example: {
    prompt: [
      text("Risolvi l’equazione con il valore assoluto."),
      formula("\\left|2x - 3\\right| = 7"),
    ],
    steps: [
      [
        text("Quello che sta dentro vale 7 oppure −7. Scrivi due equazioni."),
        formula("2x - 3 = 7 \\quad\\text{oppure}\\quad 2x - 3 = -7"),
      ],
      [
        text("Risolvi la prima."),
        formula("2x = 10 \\;\\Longrightarrow\\; x = 5"),
      ],
      [
        text("Risolvi la seconda."),
        formula("2x = -4 \\;\\Longrightarrow\\; x = -2"),
      ],
      [
        text("Verifica tutte e due le soluzioni."),
        formula(
          "\\left|2 \\cdot 5 - 3\\right| = \\left|7\\right| = 7 \\qquad \\left|2 \\cdot (-2) - 3\\right| = \\left|-7\\right| = 7"
        ),
      ],
    ],
  },
  id: VALORE_ASSOLUTO,
  lesson: [
    text(
      "Il valore assoluto di un numero è la sua distanza da zero sulla retta. Non è mai negativo: |5| = 5 e |−5| = 5."
    ),
    text(
      "Per questo |x| = 5 ha due soluzioni: i due numeri che distano 5 da zero."
    ),
    formula(
      "\\left|x\\right| = 5 \\;\\Longrightarrow\\; x = 5 \\quad\\text{oppure}\\quad x = -5"
    ),
    text(
      "Se dentro il valore assoluto c’è un’espressione, il ragionamento è lo stesso. L’espressione vale il numero oppure il suo opposto. Risolvi due equazioni."
    ),
    formula(
      "\\left|x - 2\\right| = 3 \\;\\Longrightarrow\\; x - 2 = 3 \\quad\\text{oppure}\\quad x - 2 = -3"
    ),
    text("Le soluzioni sono 5 e −1. Verifica: |5 − 2| = 3 e |−1 − 2| = 3."),
    text(
      "Se il secondo membro è 0 c’è una sola equazione, quindi una sola soluzione. Se è negativo non ci sono soluzioni: un valore assoluto non può essere negativo."
    ),
    text(
      "Se il valore assoluto non è da solo, prima isolalo. Da |x| + 2 = 6 ottieni |x| = 4."
    ),
    text(
      "L’errore tipico è fermarsi alla prima equazione e dimenticare il caso con il segno opposto."
    ),
  ],
  misconceptions: [
    {
      answer: 2,
      description:
        "Togli il valore assoluto e risolvi una sola equazione, dimenticando il caso con il segno opposto",
      id: UNA_SOLA,
      note: "Due numeri distano 5 da zero: 5 e −5. Con un secondo membro positivo le soluzioni sono sempre due.",
      question: "Quante soluzioni ha l’equazione |x| = 5?",
    },
  ],
  needs: [DUE_PASSI, "mat.z.valore-assoluto"],
  problems: ramp(
    [
      [1, 0, 4],
      [1, -2, 5],
      [1, 3, 1],
      [1, -4, 0],
      [1, 1, -3],
      [2, 0, 10],
      [2, -1, 7],
      [3, 6, 9],
      [1, -5, 4, 1, 2],
      [1, 1, 6, 2],
      [-2, 5, 3],
      [4, -2, 8],
      [1, -2, 3, 3, -4],
      [2, 3, -3, 1, 5],
    ] as const,
    modulusProblem
  ),
  title: "Equazioni con il valore assoluto",
  unit: UNIT,
});

export const equazioniPrimoGrado = [
  concetto,
  principi,
  unPasso,
  duePassi,
  dueLati,
  parentesi,
  frazioni,
  impossibili,
  formule,
  problemi,
  intervalli,
  disequazioni,
  verso,
  disequazioniFrazioni,
  sistemi,
  valoreAssoluto,
];
