import {
  ask,
  askFormula,
  explain,
  formula,
  fraction,
  ramp,
  recall,
  skill,
  text,
  theory,
} from "./build.ts";
import type { Block, Fraction, StepSpec } from "./build.ts";

/**
 * Unit 18: indefinite integrals. From the definition of primitive to the
 * elementary integrals, composite functions, substitution, integration by
 * parts and rational fractions. A primitive is checked by value, so every
 * problem fixes the constant with a condition such as F(0) = 0. The expected
 * primitive is assembled by code from its pieces and from that condition.
 */

const UNIT = "Integrali indefiniti";

const PRIMITIVA = "mat.int.primitiva";
const DEFINIZIONE = "mat.int.definizione";
const LINEARITA = "mat.int.linearita";
const POTENZE = "mat.int.potenze";
const POLINOMI = "mat.int.polinomi";
const NEGATIVE = "mat.int.potenze-negative";
const UNO_SU_X = "mat.int.uno-su-x";
const ELEMENTARI = "mat.int.elementari";
const COMPOSTE_POTENZA = "mat.int.composte-potenza";
const COMPOSTE_LOGARITMO = "mat.int.composte-logaritmo";
const COMPOSTE_ESPONENZIALE = "mat.int.composte-esponenziale";
const SOSTITUZIONE = "mat.int.sostituzione";
const SOSTITUZIONE_RADICI = "mat.int.sostituzione-radici";
const PARTI = "mat.int.parti";
const PARTI_DIMOSTRAZIONE = "mat.int.parti-dimostrazione";
const PARTI_DOPPIA = "mat.int.parti-doppia";
const RICORSIVI = "mat.int.ricorsivi";
const FRATTE_DIVISIONE = "mat.int.fratte-divisione";
const DELTA_POSITIVO = "mat.int.fratte-delta-positivo";
const DELTA_ZERO = "mat.int.fratte-delta-zero";
const DELTA_NEGATIVO = "mat.int.fratte-delta-negativo";
const SCELTA_METODO = "mat.int.scelta-metodo";

const SENZA_DIVIDERE = `${POTENZE}.senza-dividere`;
const PRODOTTO_INTEGRALI = `${POLINOMI}.prodotto`;
const SENZA_DIVIDERE_RADICI = `${NEGATIVE}.senza-dividere`;
const SEMPRE_LOGARITMO = `${UNO_SU_X}.sempre-logaritmo`;
const SEGNO_SENO = `${ELEMENTARI}.segno-seno`;
const SENZA_INTERNA = `${COMPOSTE_POTENZA}.interna`;
const SENZA_COEFFICIENTE = `${COMPOSTE_LOGARITMO}.coefficiente`;
const ESPONENZIALE_INTERNA = `${COMPOSTE_ESPONENZIALE}.interna`;
const PARTI_PRODOTTO = `${PARTI}.prodotto`;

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

/** A number as a fraction with a small denominator, when it is one. */
const ratio = (value: number): Fraction | undefined => {
  for (let bottom = 1; bottom <= 720; bottom += 1) {
    const top = value * bottom;

    if (Math.abs(top - Math.round(top)) < 1e-9) {
      return fraction(Math.round(top), bottom);
    }
  }

  return undefined;
};

/**
 * One addend of a typed formula: `size · body / under`. An empty body is the
 * number 1, so a term without body and without `under` is a plain number.
 */
interface Term {
  readonly size: number;
  readonly body: string;
  readonly under?: string | undefined;
}

/** An addend of a primitive, with the value of `body / under` at a point. */
interface Piece extends Term {
  readonly at: (value: number) => number;
}

const piece = (
  size: number,
  body: string,
  at: (value: number) => number,
  under?: string
): Piece => ({ at, body, size, under });

const isWritten = (part: string): boolean => part !== "";

/** A term without its sign, as the learner would type it. */
const termBody = (term: Term): string => {
  const size = ratio(Math.abs(term.size)) ?? {
    bottom: 1,
    top: Math.abs(term.size),
  };

  const upper = [
    size.top !== 1 || term.body === "" ? String(size.top) : "",
    term.body,
  ]
    .filter(isWritten)
    .join("*");

  const lower = [
    size.bottom === 1 ? "" : String(size.bottom),
    term.under ?? "",
  ].filter(isWritten);

  if (lower.length === 0) {
    return upper;
  }

  return lower.length === 1
    ? `${upper}/${lower.join("")}`
    : `${upper}/(${lower.join("*")})`;
};

const isKept = (term: Term): boolean => Math.abs(term.size) > 1e-12;

/** Terms that continue a formula: each one with its sign in front. */
const tailPlain = (terms: readonly Term[]): string =>
  terms
    .flatMap((term) =>
      isKept(term) ? [` ${term.size < 0 ? "-" : "+"} ${termBody(term)}`] : []
    )
    .join("");

/** A sum of terms as a typed formula. */
const sumPlain = (terms: readonly Term[]): string => {
  const tail = tailPlain(terms);

  if (tail === "") {
    return "0";
  }

  return tail.startsWith(" + ") ? tail.slice(3) : `-${tail.slice(3)}`;
};

/** Numbers a constant of integration is usually a multiple of. */
const BASES: readonly Term[] = [
  { body: "", size: 1 },
  { body: "ln(2)", size: Math.log(2) },
  { body: "ln(3)", size: Math.log(3) },
  { body: "ln(5)", size: Math.log(5) },
  { body: "e", size: Math.E },
  { body: "pi", size: Math.PI },
  { body: "", size: 1 / Math.log(2), under: "ln(2)" },
  { body: "", size: 1 / Math.log(3), under: "ln(3)" },
];

/** A constant written exactly, as a fraction times a known number. */
const named = (value: number): Term => {
  for (const base of BASES) {
    if (ratio(value / base.size) !== undefined) {
      return { body: base.body, size: value / base.size, under: base.under };
    }
  }

  return { body: "", size: value };
};

/** Adds up the terms that have the same body, so that 1/2 − 1/4 becomes 1/4. */
const merged = (terms: readonly Term[]): readonly Term[] => {
  const totals = new Map<string, Term>();

  for (const term of terms) {
    const key = `${term.body}|${term.under ?? ""}`;
    const before = totals.get(key);

    totals.set(key, { ...term, size: term.size + (before?.size ?? 0) });
  }

  return [...totals.values()];
};

const valueOf = (pieces: readonly Piece[], value: number): number => {
  let result = 0;

  for (const part of pieces) {
    result += part.size * part.at(value);
  }

  return result;
};

/** A point where a primitive is evaluated, with the way it is written. */
interface Point {
  readonly label: string;
  readonly value: number;
}

const spot = (value: number): Point => ({ label: shown(value), value });

const ZERO = spot(0);
const ONE = spot(1);
const LN_2: Point = { label: "ln 2", value: Math.log(2) };
const LN_3: Point = { label: "ln 3", value: Math.log(3) };
const PI: Point = { label: "π", value: Math.PI };
const HALF_PI: Point = { label: "π/2", value: Math.PI / 2 };
const SIXTH_PI: Point = { label: "π/6", value: Math.PI / 6 };
const E: Point = { label: "e", value: Math.E };
const E_SQUARED: Point = { label: "e²", value: Math.E ** 2 };
const ROOT_3: Point = { label: "√3", value: Math.sqrt(3) };

/**
 * One integral to compute. `pieces` is a primitive, any one: the constant is
 * fixed by `from`, the point where the asked primitive is zero. `point` adds
 * a step that asks the value there, `slip` is the primitive a typical
 * mistake gives, `lead` holds steps asked before the primitive.
 */
interface Integral {
  readonly tex: string;
  readonly pieces: readonly Piece[];
  readonly from?: Point | undefined;
  readonly point?: Point | undefined;
  readonly slip?: readonly Piece[] | undefined;
  readonly trap?: string | undefined;
  readonly lead?: readonly StepSpec[] | undefined;
  readonly hint?: readonly Block[] | undefined;
}

/** The primitive that is zero at the starting point, as a typed formula. */
const expectedOf = (entry: Integral): string => {
  const start = (entry.from ?? ZERO).value;

  const constants = entry.pieces.map((part) =>
    named(-part.size * part.at(start))
  );

  return `${sumPlain(entry.pieces)}${tailPlain(merged(constants))}`;
};

const valueStep = (entry: Integral, point: Point): StepSpec => {
  const start = (entry.from ?? ZERO).value;

  const between = (pieces: readonly Piece[]) =>
    valueOf(pieces, point.value) - valueOf(pieces, start);

  return ask(
    `F(${point.label}) =`,
    tidy(between(entry.pieces)),
    trapOn(
      entry.trap,
      entry.slip === undefined ? undefined : between(entry.slip)
    )
  );
};

const integralProblem = (entry: Integral) => ({
  prompt: [
    text(
      `Calcola l’integrale. Scegli la primitiva F con F(${(entry.from ?? ZERO).label}) = 0.`
    ),
    formula(`\\int ${entry.tex}\\,dx`),
    ...(entry.hint ?? []),
  ],
  steps: [
    ...(entry.lead ?? []),
    askFormula("F(x) = (senza + c)", expectedOf(entry)),
    ...(entry.point === undefined ? [] : [valueStep(entry, entry.point)]),
  ],
});

const integrals = (entries: readonly Integral[]) =>
  ramp(entries, integralProblem);

const powerName = (top: number, bottom: number): string => {
  if (bottom === 1) {
    return top === 1 ? "x" : `x^${top}`;
  }

  return top === 1 && bottom === 2 ? "sqrt(x)" : `x^(${top}/${bottom})`;
};

/** The piece `size · x^(top/bottom)`. A negative power goes under the bar. */
const powerPiece = (size: number, top: number, bottom = 1): Piece => {
  const at = (value: number) => value ** (top / bottom);

  if (top === 0) {
    return piece(size, "", at);
  }

  return top > 0
    ? piece(size, powerName(top, bottom), at)
    : piece(size, "", at, powerName(-top, bottom));
};

/** One term of an integrand: `size / over · x^(top/bottom)`. */
interface Power {
  readonly size: number;
  readonly over?: number;
  readonly top: number;
  readonly bottom?: number;
}

/** The primitive of a power: the exponent goes up by 1 and divides the term. */
const integrated = (term: Power): Piece => {
  const bottom = term.bottom ?? 1;
  const raised = term.top + bottom;

  return powerPiece(
    (term.size * bottom) / ((term.over ?? 1) * raised),
    raised,
    bottom
  );
};

/** The mistake of raising the exponent without dividing by the new one. */
const undivided = (term: Power): Piece => {
  const bottom = term.bottom ?? 1;

  return powerPiece(term.size / (term.over ?? 1), term.top + bottom, bottom);
};

/** A polynomial in TeX. Coefficients go from the highest degree down. */
const polyTex = (coefficients: readonly number[]): string => {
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
      const letter = term.degree === 1 ? "x" : `x^{${term.degree}}`;

      const body =
        term.degree === 0 ? String(size) : `${size === 1 ? "" : size}${letter}`;

      const minus = index === 0 ? "-" : " - ";
      const plus = index === 0 ? "" : " + ";

      return `${term.size < 0 ? minus : plus}${body}`;
    })
    .join("");
};

/** A polynomial as it is written in a step label. */
const polyText = (coefficients: readonly number[]): string =>
  polyTex(coefficients).replaceAll("-", "−");

const polyPowers = (coefficients: readonly number[]): readonly Power[] =>
  coefficients.flatMap((size, index) =>
    size === 0 ? [] : [{ size, top: coefficients.length - 1 - index }]
  );

/** A polynomial as a typed formula. */
const polyPlain = (coefficients: readonly number[]): string =>
  sumPlain(
    polyPowers(coefficients).map((term) => powerPiece(term.size, term.top))
  );

const polyAt = (coefficients: readonly number[], value: number): number => {
  let result = 0;

  for (const size of coefficients) {
    result = result * value + size;
  }

  return result;
};

const polyTimes = (
  first: readonly number[],
  second: readonly number[]
): readonly number[] =>
  Array.from({ length: first.length + second.length - 1 }, (_, place) => {
    let total = 0;

    for (const [index, size] of first.entries()) {
      total += size * (second[place - index] ?? 0);
    }

    return total;
  });

const polyPlus = (
  first: readonly number[],
  second: readonly number[]
): readonly number[] => {
  const length = Math.max(first.length, second.length);

  const padded = (coefficients: readonly number[]) => [
    ...Array.from({ length: length - coefficients.length }, () => 0),
    ...coefficients,
  ];

  const other = padded(second);

  return padded(first).map((size, index) => size + (other[index] ?? 0));
};

const primitiva = theory({
  after: ["mat.der.lagrange", "mat.der.linearita"],
  id: PRIMITIVA,
  items: [
    recall(
      `${PRIMITIVA}.nome`,
      "Come si chiama una funzione F la cui derivata è f?",
      "primitiva",
      ["una primitiva", "la primitiva", "primitiva di f", "una primitiva di f"]
    ),
    recall(
      `${PRIMITIVA}.differenza`,
      "Due primitive della stessa funzione in un intervallo differiscono per che cosa?",
      "una costante",
      [
        "costante",
        "per una costante",
        "una costante additiva",
        "costante additiva",
        "un numero",
      ]
    ),
    recall(
      `${PRIMITIVA}.lagrange`,
      "Di quale teorema si usa una conseguenza per dimostrare che due primitive differiscono per una costante?",
      "teorema di Lagrange",
      ["lagrange", "il teorema di lagrange", "di lagrange"]
    ),
    recall(
      `${PRIMITIVA}.derivata-nulla`,
      "Se F e G sono primitive della stessa funzione, quanto vale la derivata di G − F?",
      "0",
      ["zero", "nulla", "è nulla", "è zero", "vale zero", "vale 0"]
    ),
    recall(
      `${PRIMITIVA}.traslazione`,
      "Con quale trasformazione si passa dal grafico di una primitiva a quello di un’altra?",
      "traslazione verticale",
      [
        "una traslazione verticale",
        "traslazione in verticale",
        "una traslazione in verticale",
        "traslazione lungo l'asse y",
        "traslazione lungo y",
        "traslazione",
      ]
    ),
    explain(
      `${PRIMITIVA}.definizione`,
      "Che cos’è una primitiva di una funzione? Fai un esempio.",
      "Una funzione F è una primitiva di f in un intervallo I se F è derivabile in I e F′(x) = f(x) per ogni x di I. Per esempio x² è una primitiva di 2x, perché la derivata di x² è 2x. Anche x² + 5 lo è: una funzione che ha una primitiva ne ha infinite.",
      [
        ["derivata", "Dice che F′(x) = f(x)."],
        ["intervallo", "Dice che l’uguaglianza vale in ogni punto di I."],
        ["esempio", "Porta un esempio corretto, come x² per 2x."],
      ],
      [["infinite", "Osserva che le primitive, se esistono, sono infinite."]]
    ),
    explain(
      `${PRIMITIVA}.proprieta`,
      "Enuncia e dimostra le due proprietà delle primitive.",
      "Prima: se F è una primitiva di f in I, anche F + c lo è per ogni costante c, perché (F + c)′ = F′ + 0 = f. Seconda: se F e G sono primitive di f nello stesso intervallo I, allora G = F + c. Infatti H = G − F ha derivata H′ = f − f = 0 in tutto I. Per la conseguenza del teorema di Lagrange una funzione con derivata nulla in un intervallo è costante, quindi G − F = c.",
      [
        ["prima", "Enuncia: se F è primitiva, anche F + c lo è."],
        ["prova-prima", "Dimostra la prima: la derivata di una costante è 0."],
        ["seconda", "Enuncia: due primitive differiscono per una costante."],
        [
          "prova-seconda",
          "Dimostra la seconda: G − F ha derivata nulla, quindi è costante per la conseguenza di Lagrange.",
        ],
      ],
      [
        ["tutte", "Conclude che tutte le primitive sono F + c, e solo quelle."],
        ["intervallo", "Precisa che serve un intervallo."],
      ]
    ),
    explain(
      `${PRIMITIVA}.geometrico`,
      "Qual è il significato geometrico delle primitive di una funzione?",
      "Le primitive F(x) + c hanno per grafici una famiglia di curve, tutte uguali e traslate in verticale una rispetto all’altra. Nei punti con la stessa ascissa x le tangenti sono parallele, perché il coefficiente angolare è f(x) per tutte. Per ogni punto del piano con ascissa in I passa una sola curva: una condizione come F(0) = 3 fissa la costante.",
      [
        ["famiglia", "Parla di una famiglia di curve traslate in verticale."],
        [
          "tangenti",
          "Dice che a parità di ascissa le tangenti sono parallele, con pendenza f(x).",
        ],
      ],
      [
        [
          "punto",
          "Dice che per un punto passa una sola curva, quindi una condizione fissa c.",
        ],
      ]
    ),
  ],
  lesson: [
    text(
      "Finora sei passato da una funzione alla sua derivata. Ora fai il percorso inverso: conosci la derivata e cerchi la funzione da cui viene."
    ),
    text(
      "Definizione. F è una primitiva di f nell’intervallo I se F è derivabile in I e la sua derivata è f in ogni punto di I."
    ),
    formula("F'(x) = f(x) \\quad \\text{per ogni } x \\in I"),
    text(
      "Esempio. F(x) = x² è una primitiva di f(x) = 2x, perché la derivata di x² è 2x. Anche x² + 5 e x² − 1 lo sono: la derivata di una costante è 0."
    ),
    text(
      "Prima proprietà. Se F è una primitiva di f in I, anche F + c lo è, per ogni numero reale c. Dimostrazione: la derivata di F(x) + c è F′(x) + 0 = f(x)."
    ),
    text(
      "Seconda proprietà. Se F e G sono due primitive di f nello stesso intervallo I, allora differiscono per una costante: G(x) = F(x) + c."
    ),
    text(
      "Dimostrazione. Considera H(x) = G(x) − F(x). La sua derivata è H′(x) = f(x) − f(x) = 0 in tutto I. Per la prima conseguenza del teorema di Lagrange, una funzione con derivata nulla in un intervallo è costante. Quindi G(x) − F(x) = c."
    ),
    text(
      "Insieme, le due proprietà dicono questo: trovata una primitiva F, tutte le primitive di f in I sono le funzioni F(x) + c, e solo quelle."
    ),
    text(
      "Significato geometrico. I grafici di F(x) + c sono una famiglia di curve: la stessa curva traslata in verticale. Nei punti con la stessa ascissa le tangenti sono parallele, perché la pendenza è f(x) per tutte."
    ),
    text(
      "Per ogni punto con ascissa in I passa una sola curva della famiglia. Per questo una condizione come F(0) = 3 fissa la costante: tra le primitive x² + c di 2x, solo x² + 3 vale 3 in x = 0."
    ),
  ],
  title: "La primitiva e le sue proprietà",
  unit: UNIT,
});

const definizione = theory({
  after: [PRIMITIVA, "mat.der.derivabilita"],
  id: DEFINIZIONE,
  items: [
    recall(
      `${DEFINIZIONE}.integranda`,
      "Come si chiama la funzione f(x) scritta dopo il segno di integrale?",
      "funzione integranda",
      ["integranda", "la funzione integranda", "l'integranda", "l integranda"]
    ),
    recall(
      `${DEFINIZIONE}.costante`,
      "Come si chiama il numero c nella scrittura F(x) + c?",
      "costante di integrazione",
      [
        "la costante di integrazione",
        "costante arbitraria",
        "costante additiva",
        "costante d'integrazione",
        "costante",
      ]
    ),
    recall(
      `${DEFINIZIONE}.sufficiente`,
      "Quale proprietà di f in un intervallo basta per garantire che f abbia primitive?",
      "continuità",
      [
        "la continuità",
        "continua",
        "essere continua",
        "è continua",
        "f continua",
        "che sia continua",
      ]
    ),
    recall(
      `${DEFINIZIONE}.modulo`,
      "La funzione valore assoluto di x è continua in 0. Quale proprietà le manca in 0?",
      "derivabilità",
      [
        "la derivabilità",
        "derivabile",
        "essere derivabile",
        "non è derivabile",
        "la derivata",
      ]
    ),
    explain(
      `${DEFINIZIONE}.integrale`,
      "Che cos’è l’integrale indefinito di una funzione?",
      "L’integrale indefinito di f è l’insieme di tutte le primitive di f in un intervallo. Si scrive ∫f(x)dx = F(x) + c, dove F è una primitiva qualsiasi e c è un numero reale qualsiasi. La funzione f è la funzione integranda, x la variabile di integrazione, c la costante di integrazione. Derivando l’integrale indefinito si ritrova f.",
      [
        ["insieme", "Dice che è l’insieme di tutte le primitive di f."],
        ["scrittura", "Scrive ∫f(x)dx = F(x) + c con c reale qualsiasi."],
      ],
      [
        ["nomi", "Nomina funzione integranda e costante di integrazione."],
        ["inversa", "Dice che derivare l’integrale restituisce f."],
      ]
    ),
    explain(
      `${DEFINIZIONE}.condizione`,
      "Enuncia la condizione sufficiente di integrabilità.",
      "Una funzione si dice integrabile in un intervallo se in quell’intervallo ammette primitive. Condizione sufficiente: se f è continua in un intervallo, allora ammette primitive in quell’intervallo, cioè è integrabile. La condizione è sufficiente ma non necessaria: la continuità garantisce l’integrabilità, ma non è l’unico caso.",
      [
        ["integrabile", "Definisce integrabile: ammette primitive."],
        ["continua", "Enuncia: f continua in un intervallo è integrabile."],
      ],
      [["sufficiente", "Precisa che la condizione non è necessaria."]]
    ),
    explain(
      `${DEFINIZIONE}.relazioni`,
      "Che relazione c’è tra derivabilità, continuità e integrabilità? Porta i controesempi.",
      "Se una funzione è derivabile in un intervallo allora è continua, e se è continua allora è integrabile. Le implicazioni inverse non valgono. La funzione valore assoluto di x è continua in 0 ma non derivabile: ha un punto angoloso. La funzione che vale 0 per x < 0 e 1 per x ≥ 0 non è continua in 0, eppure è integrabile in [−1; 1]: l’area sotto il suo grafico esiste.",
      [
        [
          "catena",
          "Derivabile implica continua, continua implica integrabile.",
        ],
        [
          "modulo",
          "Controesempio: |x| è continua in 0 ma non derivabile in 0.",
        ],
        [
          "salto",
          "Controesempio: una funzione con un salto è integrabile ma non continua.",
        ],
      ],
      [
        [
          "inverse",
          "Dice esplicitamente che le implicazioni inverse sono false.",
        ],
      ]
    ),
  ],
  lesson: [
    text(
      "Definizione. L’integrale indefinito di f è l’insieme di tutte le primitive di f in un intervallo. Si indica con il segno di integrale."
    ),
    formula("\\int f(x)\\,dx = F(x) + c, \\qquad c \\in \\mathbb{R}"),
    text(
      "Qui F è una primitiva qualsiasi di f. La funzione f(x) si chiama funzione integranda, x è la variabile di integrazione, c è la costante di integrazione."
    ),
    formula("\\int 2x\\,dx = x^{2} + c"),
    text(
      "Integrare e derivare sono operazioni inverse: se derivi l’integrale indefinito ritrovi la funzione integranda."
    ),
    text(
      "Una funzione si dice integrabile in un intervallo se in quell’intervallo ammette primitive. Condizione sufficiente di integrabilità: se f è continua in un intervallo, allora è integrabile in quell’intervallo."
    ),
    text(
      "Le tre proprietà sono in catena. Derivabile implica continua. Continua implica integrabile. Nessuna delle due implicazioni vale al contrario."
    ),
    text(
      "Primo controesempio. La funzione valore assoluto di x è continua in 0, ma in 0 non è derivabile: il grafico ha un punto angoloso. Quindi continua non implica derivabile."
    ),
    text(
      "Secondo controesempio. La funzione che vale 0 per x < 0 e 1 per x ≥ 0 ha un salto in 0: non è continua. Eppure è integrabile in [−1; 1], perché l’area sotto il grafico esiste. Lo vedrai con l’integrale definito. Quindi integrabile non implica continua."
    ),
  ],
  title: "L’integrale indefinito e l’integrabilità",
  unit: UNIT,
});

const linearita = theory({
  after: [DEFINIZIONE, "mat.der.linearita"],
  id: LINEARITA,
  items: [
    recall(
      `${LINEARITA}.nome`,
      "Come si chiama la proprietà che riunisce la regola della somma e quella della costante?",
      "linearità",
      ["la linearità", "linearità dell'integrale", "proprietà di linearità"]
    ),
    recall(
      `${LINEARITA}.somma`,
      "L’integrale di una somma di funzioni è uguale a che cosa?",
      "somma degli integrali",
      [
        "la somma degli integrali",
        "alla somma degli integrali",
        "somma dei due integrali",
        "la somma dei due integrali",
        "alla somma dei due integrali",
      ]
    ),
    recall(
      `${LINEARITA}.fuori`,
      "Dove si può portare una costante che moltiplica la funzione integranda?",
      "fuori dall’integrale",
      [
        "fuori dall'integrale",
        "fuori",
        "fuori dal segno di integrale",
        "davanti all'integrale",
        "davanti al segno di integrale",
        "fuori dal simbolo di integrale",
      ]
    ),
    recall(
      `${LINEARITA}.derivata`,
      "Quale regola di derivazione si usa per dimostrare la prima proprietà?",
      "derivata della somma",
      [
        "la derivata della somma",
        "derivata di una somma",
        "la derivata di una somma",
        "regola della somma",
        "la regola della somma",
        "linearità della derivata",
      ]
    ),
    explain(
      `${LINEARITA}.enunciato`,
      "Enuncia le due proprietà di linearità dell’integrale indefinito.",
      "Prima proprietà: l’integrale di una somma di funzioni integrabili è la somma degli integrali, ∫[f(x) + g(x)]dx = ∫f(x)dx + ∫g(x)dx. Seconda proprietà: una costante k diversa da 0 che moltiplica la funzione si porta fuori dal segno di integrale, ∫k·f(x)dx = k·∫f(x)dx. Insieme: l’integrale di una combinazione lineare è la combinazione lineare degli integrali.",
      [
        [
          "somma",
          "Enuncia: l’integrale della somma è la somma degli integrali.",
        ],
        [
          "costante",
          "Enuncia: la costante moltiplicativa esce dall’integrale.",
        ],
      ],
      [
        ["lineare", "Riunisce le due regole per una combinazione lineare."],
        ["prodotto", "Avverte che per il prodotto non c’è una regola simile."],
      ]
    ),
    explain(
      `${LINEARITA}.dimostrazione`,
      "Dimostra le due proprietà di linearità.",
      "Siano F una primitiva di f e G una primitiva di g. Per la derivata della somma (F + G)′ = F′ + G′ = f + g. Quindi F + G è una primitiva di f + g, e ∫(f + g)dx = F + G + c = ∫f dx + ∫g dx. Per la derivata di una costante per una funzione (k·F)′ = k·F′ = k·f. Quindi k·F è una primitiva di k·f, e ∫k·f dx = k·F + c = k·∫f dx.",
      [
        ["primitive", "Parte da due primitive F di f e G di g."],
        [
          "prova-somma",
          "Deriva F + G e ottiene f + g: F + G è primitiva della somma.",
        ],
        ["prova-costante", "Deriva k·F e ottiene k·f: k·F è primitiva di k·f."],
      ],
      [
        [
          "derivate",
          "Cita le regole di derivazione usate: somma e costante per funzione.",
        ],
      ]
    ),
  ],
  lesson: [
    text(
      "Per integrare una somma o un multiplo non servono regole nuove: bastano due proprietà, che vengono dalle regole di derivazione."
    ),
    text(
      "Prima proprietà. L’integrale di una somma di funzioni integrabili è la somma degli integrali."
    ),
    formula("\\int [f(x) + g(x)]\\,dx = \\int f(x)\\,dx + \\int g(x)\\,dx"),
    text(
      "Dimostrazione. Sia F una primitiva di f e G una primitiva di g. Per la derivata della somma, (F + G)′ = F′ + G′ = f + g. Quindi F + G è una primitiva di f + g, e l’integrale della somma è F + G + c."
    ),
    text(
      "Seconda proprietà. Una costante k diversa da 0 che moltiplica la funzione si porta fuori dal segno di integrale."
    ),
    formula("\\int k \\cdot f(x)\\,dx = k \\cdot \\int f(x)\\,dx"),
    text(
      "Dimostrazione. Se F è una primitiva di f, allora (k·F)′ = k·F′ = k·f. Quindi k·F è una primitiva di k·f, e l’integrale di k·f è k·F + c."
    ),
    text(
      "Le due proprietà insieme si chiamano linearità dell’integrale. Permettono di integrare un termine alla volta."
    ),
    formula(
      "\\int (3x^{2} + 2x)\\,dx = 3\\int x^{2}\\,dx + 2\\int x\\,dx = x^{3} + x^{2} + c"
    ),
    text(
      "Attenzione: per il prodotto non esiste una regola simile. L’integrale di un prodotto non è il prodotto degli integrali."
    ),
  ],
  title: "La linearità dell’integrale",
  unit: UNIT,
});

/** One power to integrate, with the condition and the point of the value step. */
interface PowerEntry {
  readonly tex: string;
  readonly terms: readonly Power[];
  readonly from?: Point;
  readonly point?: Point;
}

const powerIntegral =
  (misconceptionId: string) =>
  (entry: PowerEntry): Integral => ({
    from: entry.from,
    pieces: entry.terms.map(integrated),
    point: entry.point,
    slip: entry.terms.map(undivided),
    tex: entry.tex,
    trap: misconceptionId,
  });

const potenze = skill({
  after: [LINEARITA],
  example: {
    prompt: [
      text("Trova la primitiva F con F(1) = 0, poi calcola F(2)."),
      formula("\\int 4x^{3}\\,dx"),
    ],
    steps: [
      [
        text("Porta fuori il 4. Alza l’esponente da 3 a 4 e dividi per 4."),
        formula("4 \\cdot \\frac{x^{4}}{4} + c = x^{4} + c"),
      ],
      [
        text("Usa la condizione: per x = 1 la primitiva deve valere 0."),
        formula("1^{4} + c = 0 \\quad\\Rightarrow\\quad c = -1"),
      ],
      [
        text("Scrivi F e calcola il valore richiesto."),
        formula("F(x) = x^{4} - 1, \\qquad F(2) = 16 - 1 = 15"),
      ],
    ],
  },
  id: POTENZE,
  lesson: [
    text(
      "Per derivare una potenza abbassi l’esponente di 1 e moltiplichi per il vecchio esponente. Per integrare fai il contrario: alzi l’esponente di 1 e dividi per il nuovo esponente."
    ),
    formula("\\int x^{n}\\,dx = \\frac{x^{n+1}}{n+1} + c"),
    text(
      "In questo argomento n è 0, 1, 2, 3 e così via. Esempio: l’integrale di x² è x³ diviso 3. Controlla derivando: la derivata di x³/3 è 3x²/3 = x²."
    ),
    text(
      "Caso n = 0. L’integrale di 1 è x + c, e l’integrale di una costante k è kx + c."
    ),
    text("Un coefficiente esce dall’integrale, per la linearità."),
    formula("\\int 6x^{2}\\,dx = 6 \\cdot \\frac{x^{3}}{3} + c = 2x^{3} + c"),
    text(
      "L’errore tipico è alzare l’esponente senza dividere. L’integrale di x² non è x³: la derivata di x³ è 3x², non x²."
    ),
    text(
      "Negli esercizi la costante è fissata da una condizione, per esempio F(1) = 0. Scrivi la primitiva con + c, sostituisci x = 1, ricava c. Poi scrivi F con quel numero al posto di c."
    ),
    formula(
      "F(x) = \\frac{x^{3}}{3} + c, \\quad F(1) = 0 \\quad\\Rightarrow\\quad c = -\\frac{1}{3}"
    ),
  ],
  misconceptions: [
    {
      answer: 9,
      description: "Alzi l’esponente di 1 ma non dividi per il nuovo esponente",
      id: SENZA_DIVIDERE,
      note: "Dopo aver alzato l’esponente devi dividere per il nuovo esponente. La primitiva di x² è x³/3, e in x = 3 vale 27/3 = 9.",
      question: "F è la primitiva di x² con F(0) = 0. Quanto vale F(3)?",
    },
  ],
  needs: ["mat.der.potenze"],
  problems: integrals(
    (
      [
        { point: spot(5), terms: [{ size: 1, top: 0 }], tex: "1" },
        { point: spot(4), terms: [{ size: 1, top: 1 }], tex: "x" },
        { point: spot(3), terms: [{ size: 1, top: 2 }], tex: "x^{2}" },
        { point: spot(3), terms: [{ size: 5, top: 0 }], tex: "5" },
        { point: spot(2), terms: [{ size: 1, top: 3 }], tex: "x^{3}" },
        { point: spot(2), terms: [{ size: 6, top: 1 }], tex: "6x" },
        { point: spot(2), terms: [{ size: 6, top: 2 }], tex: "6x^{2}" },
        { point: ONE, terms: [{ size: 1, top: 5 }], tex: "x^{5}" },
        {
          from: ONE,
          point: spot(2),
          terms: [{ size: 8, top: 3 }],
          tex: "8x^{3}",
        },
        {
          point: spot(2),
          terms: [{ over: 2, size: 1, top: 4 }],
          tex: "\\frac{x^{4}}{2}",
        },
        {
          from: spot(2),
          point: ONE,
          terms: [{ size: -3, top: 2 }],
          tex: "\\left(-3x^{2}\\right)",
        },
        {
          from: ONE,
          point: spot(2),
          terms: [{ size: 10, top: 4 }],
          tex: "10x^{4}",
        },
        {
          from: ONE,
          point: spot(2),
          terms: [{ size: 7, top: 6 }],
          tex: "7x^{6}",
        },
        {
          from: spot(-1),
          point: spot(2),
          terms: [{ size: 12, top: 5 }],
          tex: "12x^{5}",
        },
      ] as const
    ).map(powerIntegral(SENZA_DIVIDERE))
  ),
  title: "Integrale di una potenza",
  unit: UNIT,
});

/** A polynomial to integrate. `tex` is given when it is shown as a product. */
interface PolynomialEntry {
  readonly coefficients: readonly number[];
  readonly tex?: string;
  readonly from?: Point;
  readonly point: Point;
  /** What comes out when the two factors are integrated one by one. */
  readonly slip?: readonly Piece[];
}

const polynomialIntegral = (entry: PolynomialEntry): Integral => ({
  from: entry.from,
  pieces: polyPowers(entry.coefficients).map(integrated),
  point: entry.point,
  slip: entry.slip,
  tex: entry.tex ?? `\\left(${polyTex(entry.coefficients)}\\right)`,
  trap: PRODOTTO_INTEGRALI,
});

const polinomi = skill({
  contains: [[POTENZE, 0.8]],
  example: {
    prompt: [
      text("Trova la primitiva F con F(0) = 0, poi calcola F(1)."),
      formula("\\int \\left(6x^{2} - 2x + 5\\right)dx"),
    ],
    steps: [
      [
        text("Integra un termine alla volta."),
        formula(
          "6 \\cdot \\frac{x^{3}}{3} - 2 \\cdot \\frac{x^{2}}{2} + 5x + c = 2x^{3} - x^{2} + 5x + c"
        ),
      ],
      [
        text("Per x = 0 tutti i termini con x valgono 0. Quindi c = 0."),
        formula("F(x) = 2x^{3} - x^{2} + 5x"),
      ],
      [text("Calcola il valore."), formula("F(1) = 2 - 1 + 5 = 6")],
    ],
  },
  id: POLINOMI,
  lesson: [
    text(
      "Un polinomio è una somma di potenze con dei coefficienti. Per la linearità lo integri un termine alla volta, con la regola delle potenze."
    ),
    formula("\\int \\left(3x^{2} - 4x + 5\\right)dx = x^{3} - 2x^{2} + 5x + c"),
    text(
      "Basta una sola costante c per tutto l’integrale: la somma di più costanti è ancora una costante."
    ),
    text(
      "Se la funzione è un prodotto, prima svolgi il prodotto. Poi integri il polinomio che ottieni."
    ),
    formula(
      "\\int x(x + 2)\\,dx = \\int \\left(x^{2} + 2x\\right)dx = \\frac{x^{3}}{3} + x^{2} + c"
    ),
    text(
      "L’errore tipico è integrare i due fattori separatamente e moltiplicare i risultati. L’integrale di un prodotto non è il prodotto degli integrali."
    ),
    text(
      "Lo stesso vale per il quadrato di un binomio: prima sviluppalo, poi integra. Controlla sempre derivando il risultato."
    ),
  ],
  misconceptions: [
    {
      answer: 20.25,
      description:
        "Integri i due fattori di un prodotto separatamente e moltiplichi i risultati",
      id: PRODOTTO_INTEGRALI,
      note: "Prima svolgi il prodotto: x · x² = x³. La primitiva è x⁴/4, e in x = 3 vale 81/4 = 20,25.",
      question: "F è la primitiva di x · x² con F(0) = 0. Quanto vale F(3)?",
    },
  ],
  needs: [POTENZE, "mat.l.polinomio-per-polinomio"],
  problems: integrals(
    (
      [
        { coefficients: [1, 1], point: spot(2) },
        { coefficients: [2, 3], point: spot(2) },
        { coefficients: [1, 1, 0], point: spot(3) },
        { coefficients: [3, -2, 0], point: spot(2) },
        { coefficients: [4, 0, 6, 0], point: ONE },
        { coefficients: [1, -4, 3], point: ONE },
        { coefficients: [6, -4, 1], from: ONE, point: spot(2) },
        {
          coefficients: [1, -3, 0],
          point: spot(2),
          slip: [powerPiece(1 / 4, 4), powerPiece(-3 / 2, 3)],
          tex: "x(x - 3)",
        },
        { coefficients: [1, 2, 1], point: spot(2), tex: "(x + 1)^{2}" },
        {
          coefficients: [1, 0, -4],
          point: spot(3),
          slip: [powerPiece(1 / 4, 4), powerPiece(-4, 2)],
          tex: "(x + 2)(x - 2)",
        },
        { coefficients: [1, -1, 2, -5], point: spot(2) },
        {
          coefficients: [4, -4, 1],
          from: ONE,
          point: spot(2),
          tex: "(2x - 1)^{2}",
        },
        {
          coefficients: [-2, 3, 0, 0],
          from: ONE,
          point: spot(2),
          slip: [powerPiece(1, 4), powerPiece(-1 / 3, 5)],
          tex: "x^{2}(3 - 2x)",
        },
        {
          coefficients: [1, -1, 1, -1],
          point: spot(2),
          slip: [
            powerPiece(1 / 6, 5),
            powerPiece(-1 / 3, 4),
            powerPiece(1 / 2, 3),
            powerPiece(-1, 2),
          ],
          tex: "\\left(x^{2} + 1\\right)(x - 1)",
        },
      ] as const
    ).map(polynomialIntegral)
  ),
  title: "Integrale di un polinomio",
  unit: UNIT,
});

const potenzeNegative = skill({
  contains: [[POTENZE, 0.5]],
  example: {
    prompt: [
      text("Trova la primitiva F con F(1) = 0."),
      formula("\\int \\left(\\frac{2}{x^{3}} + 6\\sqrt{x}\\right)dx"),
    ],
    steps: [
      [
        text("Riscrivi i due termini come potenze di x."),
        formula("2x^{-3} + 6x^{\\frac{1}{2}}"),
      ],
      [
        text(
          "Alza ogni esponente di 1 e dividi per il nuovo esponente: −2 per il primo, 3/2 per il secondo."
        ),
        formula(
          "2 \\cdot \\frac{x^{-2}}{-2} + 6 \\cdot \\frac{2}{3}x^{\\frac{3}{2}} + c = -\\frac{1}{x^{2}} + 4x\\sqrt{x} + c"
        ),
      ],
      [
        text("Usa la condizione F(1) = 0."),
        formula("-1 + 4 + c = 0 \\quad\\Rightarrow\\quad c = -3"),
      ],
      [
        text("Scrivi la primitiva."),
        formula("F(x) = -\\frac{1}{x^{2}} + 4x\\sqrt{x} - 3"),
      ],
    ],
  },
  id: NEGATIVE,
  lesson: [
    text(
      "La regola delle potenze vale per ogni esponente reale n, tranne n = −1. Quindi vale anche per esponenti negativi e per esponenti frazionari."
    ),
    formula("\\int x^{n}\\,dx = \\frac{x^{n+1}}{n+1} + c \\qquad (n \\neq -1)"),
    text(
      "Primo passo: riscrivi la funzione come potenza di x. Una potenza al denominatore diventa un esponente negativo. Una radice diventa un esponente frazionario."
    ),
    formula(
      "\\frac{1}{x^{2}} = x^{-2} \\qquad \\sqrt{x} = x^{\\frac{1}{2}} \\qquad \\frac{1}{\\sqrt{x}} = x^{-\\frac{1}{2}}"
    ),
    text(
      "Secondo passo: alza l’esponente di 1 e dividi per il nuovo esponente. Attento ai segni: −2 + 1 fa −1."
    ),
    formula(
      "\\int \\frac{1}{x^{2}}\\,dx = \\frac{x^{-1}}{-1} + c = -\\frac{1}{x} + c"
    ),
    text(
      "Dividere per una frazione è moltiplicare per la sua inversa. Dividere per 3/2 è moltiplicare per 2/3."
    ),
    formula(
      "\\int \\sqrt{x}\\,dx = \\frac{x^{\\frac{3}{2}}}{\\frac{3}{2}} + c = \\frac{2}{3}x\\sqrt{x} + c"
    ),
    text(
      "Una frazione con una sola potenza al denominatore si spezza in più termini. Esempio: (x³ + 2)/x² = x + 2/x². Nella risposta puoi scrivere sqrt(x) oppure x^(1/2)."
    ),
  ],
  misconceptions: [
    {
      answer: 0.5,
      description:
        "Alzi l’esponente di 1 ma non dividi per il nuovo esponente, così sbagli segno o coefficiente",
      id: SENZA_DIVIDERE_RADICI,
      note: "Il nuovo esponente è −1 e devi dividere per −1: la primitiva di 1/x² è −1/x + c. Con F(1) = 0 si ha c = 1, quindi F(2) = −1/2 + 1 = 0,5.",
      question: "F è la primitiva di 1/x² con F(1) = 0. Quanto vale F(2)?",
    },
  ],
  needs: [POTENZE, "mat.der.radici"],
  problems: integrals(
    (
      [
        {
          from: ONE,
          point: spot(2),
          terms: [{ size: 1, top: -2 }],
          tex: "\\frac{1}{x^{2}}",
        },
        {
          from: ONE,
          point: spot(3),
          terms: [{ size: 6, top: -2 }],
          tex: "\\frac{6}{x^{2}}",
        },
        {
          from: ONE,
          point: spot(2),
          terms: [{ size: 4, top: -3 }],
          tex: "\\frac{4}{x^{3}}",
        },
        {
          point: spot(4),
          terms: [{ bottom: 2, size: 1, top: 1 }],
          tex: "\\sqrt{x}",
        },
        {
          from: ONE,
          point: spot(4),
          terms: [{ bottom: 2, size: 1, top: -1 }],
          tex: "\\frac{1}{\\sqrt{x}}",
        },
        {
          point: spot(4),
          terms: [{ bottom: 2, size: 1, top: 3 }],
          tex: "x\\sqrt{x}",
        },
        {
          point: spot(8),
          terms: [{ bottom: 3, size: 1, top: 1 }],
          tex: "\\sqrt[3]{x}",
        },
        {
          from: ONE,
          point: spot(2),
          terms: [{ size: 24, top: -4 }],
          tex: "\\frac{24}{x^{4}}",
        },
        {
          from: ONE,
          point: spot(4),
          terms: [
            { bottom: 2, size: 3, top: 1 },
            { size: 2, top: -2 },
          ],
          tex: "\\left(3\\sqrt{x} + \\frac{2}{x^{2}}\\right)",
        },
        {
          from: ONE,
          point: spot(2),
          terms: [
            { size: 1, top: 1 },
            { size: 2, top: -2 },
          ],
          tex: "\\frac{x^{3} + 2}{x^{2}}",
        },
        {
          from: ONE,
          point: spot(8),
          terms: [{ bottom: 3, size: 1, top: -2 }],
          tex: "\\frac{1}{\\sqrt[3]{x^{2}}}",
        },
        {
          from: ONE,
          point: spot(4),
          terms: [
            { bottom: 2, size: 1, top: 1 },
            { bottom: 2, size: 1, top: -1 },
          ],
          tex: "\\frac{x + 1}{\\sqrt{x}}",
        },
        {
          from: ONE,
          point: spot(2),
          terms: [
            { size: 1, top: -2 },
            { size: -4, top: -4 },
          ],
          tex: "\\frac{x^{2} - 4}{x^{4}}",
        },
        {
          point: spot(4),
          terms: [
            { bottom: 2, size: 1, top: 3 },
            { bottom: 2, size: -3, top: 1 },
          ],
          tex: "\\sqrt{x}\\,(x - 3)",
        },
      ] as const
    ).map(powerIntegral(SENZA_DIVIDERE_RADICI))
  ),
  title: "Potenze negative e radici",
  unit: UNIT,
});

const logOfX = (size: number): Piece =>
  piece(size, "ln(abs(x))", (value) => Math.log(Math.abs(value)));

/**
 * A sum of powers with a term in 1/x. `log` is the coefficient of that term.
 * `asked` adds a step on that coefficient, `slip` is what it becomes when
 * every fraction is taken for a logarithm.
 */
interface ReciprocalEntry {
  readonly tex: string;
  readonly log: number;
  readonly terms?: readonly Power[];
  readonly point?: Point;
  readonly asked?: boolean;
  readonly slip?: number;
}

const reciprocalIntegral = (entry: ReciprocalEntry): Integral => ({
  from: ONE,
  lead:
    entry.asked === true
      ? [
          ask(
            "Coefficiente di ln|x| nella primitiva",
            entry.log,
            trapOn(SEMPRE_LOGARITMO, entry.slip)
          ),
        ]
      : [],
  pieces: [logOfX(entry.log), ...(entry.terms ?? []).map(integrated)],
  point: entry.point,
  tex: entry.tex,
});

const unoSuX = skill({
  contains: [[NEGATIVE, 0.5]],
  example: {
    prompt: [
      text("Trova la primitiva F con F(1) = 0."),
      formula("\\int \\frac{4x^{2} + 5}{x}\\,dx"),
    ],
    steps: [
      [
        text("Spezza la frazione: dividi ogni termine del numeratore per x."),
        formula("\\frac{4x^{2} + 5}{x} = 4x + \\frac{5}{x}"),
      ],
      [
        text(
          "Integra i due termini: il primo con la regola delle potenze, il secondo con il logaritmo."
        ),
        formula("2x^{2} + 5\\ln|x| + c"),
      ],
      [
        text("Usa la condizione F(1) = 0. Ricorda che ln 1 = 0."),
        formula("2 + 0 + c = 0 \\quad\\Rightarrow\\quad c = -2"),
      ],
      [text("Scrivi la primitiva."), formula("F(x) = 2x^{2} + 5\\ln|x| - 2")],
    ],
  },
  id: UNO_SU_X,
  lesson: [
    text(
      "La regola delle potenze non funziona per n = −1: dovresti dividere per −1 + 1 = 0. La funzione 1/x ha bisogno di una regola a parte."
    ),
    text(
      "Sai che la derivata di ln x è 1/x. Quindi una primitiva di 1/x è il logaritmo naturale."
    ),
    formula("\\int \\frac{1}{x}\\,dx = \\ln|x| + c"),
    text(
      "Il valore assoluto serve per i valori negativi di x. Per x < 0 la funzione ln(−x) ha derivata 1/x, quindi è lei la primitiva. Con |x| una sola scrittura copre i due casi."
    ),
    text("Un coefficiente esce dall’integrale, come sempre."),
    formula("\\int \\frac{3}{x}\\,dx = 3\\ln|x| + c"),
    text(
      "Solo l’esponente −1 dà il logaritmo. Per 1/x², 1/x³ e le altre potenze vale la regola delle potenze. Errore tipico: scrivere un logaritmo per ogni frazione con x sotto."
    ),
    text(
      "Per calcolare i valori ricorda: ln 1 = 0, ln e = 1, ln e² = 2. Nella risposta puoi scrivere ln(x): la primitiva è controllata per x > 0."
    ),
  ],
  misconceptions: [
    {
      answer: 5,
      description:
        "Scrivi un logaritmo per ogni frazione con x al denominatore, anche per 1/x²",
      id: SEMPRE_LOGARITMO,
      note: "Solo 1/x dà il logaritmo. Il termine 3/x² è 3x⁻², che ha primitiva −3/x. Il coefficiente di ln|x| viene solo da 5/x: è 5.",
      question:
        "Nella primitiva di 3/x² + 5/x, qual è il coefficiente di ln|x|?",
    },
  ],
  needs: [NEGATIVE, "mat.der.elementari"],
  problems: integrals(
    (
      [
        { log: 1, point: E, tex: "\\frac{1}{x}" },
        { log: 3, point: E, tex: "\\frac{3}{x}" },
        { log: -2, point: E_SQUARED, tex: "\\left(-\\frac{2}{x}\\right)" },
        { log: 1 / 2, point: E, tex: "\\frac{1}{2x}" },
        {
          asked: true,
          log: 2,
          terms: [{ size: 1, top: 0 }],
          tex: "\\left(\\frac{2}{x} + 1\\right)",
        },
        {
          asked: true,
          log: 3,
          terms: [{ size: 1, top: 0 }],
          tex: "\\frac{x + 3}{x}",
        },
        {
          asked: true,
          log: 5,
          slip: 8,
          terms: [{ size: 3, top: -2 }],
          tex: "\\left(\\frac{3}{x^{2}} + \\frac{5}{x}\\right)",
        },
        {
          asked: true,
          log: 1,
          terms: [{ size: 1, top: 1 }],
          tex: "\\frac{x^{2} + 1}{x}",
        },
        {
          asked: true,
          log: 2,
          slip: -3,
          terms: [{ size: -5, top: -2 }],
          tex: "\\frac{2x - 5}{x^{2}}",
        },
        {
          asked: true,
          log: 4,
          terms: [
            { size: 1, top: 1 },
            { size: 4, top: 0 },
          ],
          tex: "\\frac{(x + 2)^{2}}{x}",
        },
        {
          asked: true,
          log: -2,
          slip: 2,
          terms: [
            { size: 1, top: 1 },
            { size: 4, top: -2 },
          ],
          tex: "\\frac{x^{3} - 2x + 4}{x^{2}}",
        },
        {
          asked: true,
          log: 4,
          terms: [{ bottom: 2, size: 1, top: -1 }],
          tex: "\\frac{4 + \\sqrt{x}}{x}",
        },
        {
          asked: true,
          log: 3,
          slip: 4,
          terms: [
            { size: -1, top: -2 },
            { size: 2, top: -3 },
          ],
          tex: "\\frac{3x^{2} - x + 2}{x^{3}}",
        },
      ] as const
    ).map(reciprocalIntegral)
  ),
  title: "L’integrale di 1/x",
  unit: UNIT,
});

const expOfX = (size: number): Piece => piece(size, "e^x", Math.exp);
const sinOfX = (size: number): Piece => piece(size, "sin(x)", Math.sin);
const cosOfX = (size: number): Piece => piece(size, "cos(x)", Math.cos);

const elementari = skill({
  after: [UNO_SU_X],
  example: {
    prompt: [
      text("Trova la primitiva F con F(0) = 0."),
      formula("\\int \\left(2e^{x} + 3\\sin x\\right)dx"),
    ],
    steps: [
      [
        text(
          "Integra un termine alla volta. La primitiva di sin x è −cos x: attento al segno."
        ),
        formula("2e^{x} - 3\\cos x + c"),
      ],
      [
        text("Usa la condizione F(0) = 0. Ricorda che e⁰ = 1 e cos 0 = 1."),
        formula("2 - 3 + c = 0 \\quad\\Rightarrow\\quad c = 1"),
      ],
      [text("Scrivi la primitiva."), formula("F(x) = 2e^{x} - 3\\cos x + 1")],
    ],
  },
  id: ELEMENTARI,
  lesson: [
    text(
      "Ogni derivata che conosci, letta al contrario, dà un integrale. La derivata di eˣ è eˣ, quindi anche la sua primitiva è eˣ."
    ),
    formula("\\int e^{x}\\,dx = e^{x} + c"),
    text(
      "La derivata di sin x è cos x, quindi la primitiva di cos x è sin x. La derivata di cos x è −sin x, quindi la primitiva di sin x è −cos x."
    ),
    formula(
      "\\int \\cos x\\,dx = \\sin x + c \\qquad \\int \\sin x\\,dx = -\\cos x + c"
    ),
    text(
      "L’errore tipico è il segno. Nelle derivate il meno compare derivando il coseno. Negli integrali il meno compare integrando il seno."
    ),
    text(
      "Per un esponenziale con base a diversa da e, con a > 0 e a ≠ 1, si divide per ln a. Infatti la derivata di aˣ è aˣ · ln a."
    ),
    formula("\\int a^{x}\\,dx = \\frac{a^{x}}{\\ln a} + c"),
    text(
      "Per calcolare i valori servono: e⁰ = 1, sin 0 = 0, cos 0 = 1, cos π = −1, sin di π/2 = 1. Inoltre e elevato a ln 2 fa 2."
    ),
  ],
  misconceptions: [
    {
      answer: 2,
      description: "Prendi cos x come primitiva di sin x, senza il segno meno",
      id: SEGNO_SENO,
      note: "La primitiva di sin x è −cos x + c. Con F(0) = 0 si ha c = 1, quindi F(π) = −cos π + 1 = 1 + 1 = 2.",
      question: "F è la primitiva di sin x con F(0) = 0. Quanto vale F(π)?",
    },
  ],
  needs: [POLINOMI, "mat.der.elementari"],
  problems: integrals([
    { pieces: [expOfX(1)], point: LN_2, tex: "e^{x}" },
    { pieces: [sinOfX(1)], point: HALF_PI, tex: "\\cos x" },
    {
      pieces: [cosOfX(-1)],
      point: PI,
      slip: [cosOfX(1)],
      tex: "\\sin x",
      trap: SEGNO_SENO,
    },
    { pieces: [expOfX(3)], point: LN_2, tex: "3e^{x}" },
    {
      pieces: [cosOfX(-2)],
      point: HALF_PI,
      slip: [cosOfX(2)],
      tex: "2\\sin x",
      trap: SEGNO_SENO,
    },
    {
      pieces: [expOfX(1), powerPiece(1, 2)],
      tex: "\\left(e^{x} + 2x\\right)",
    },
    {
      pieces: [sinOfX(4), cosOfX(3)],
      point: PI,
      slip: [sinOfX(4), cosOfX(-3)],
      tex: "\\left(4\\cos x - 3\\sin x\\right)",
      trap: SEGNO_SENO,
    },
    {
      pieces: [piece(1, "2^x", (value) => 2 ** value / Math.log(2), "ln(2)")],
      tex: "2^{x}",
    },
    {
      pieces: [cosOfX(-1), sinOfX(1)],
      point: HALF_PI,
      slip: [cosOfX(1), sinOfX(1)],
      tex: "\\left(\\sin x + \\cos x\\right)",
      trap: SEGNO_SENO,
    },
    {
      pieces: [expOfX(1), cosOfX(5)],
      tex: "\\left(e^{x} - 5\\sin x\\right)",
    },
    {
      pieces: [
        piece(1, "3^x", (value) => 3 ** value / Math.log(3), "ln(3)"),
        sinOfX(2),
      ],
      tex: "\\left(3^{x} + 2\\cos x\\right)",
    },
    {
      pieces: [powerPiece(2, 3), sinOfX(-2)],
      tex: "\\left(6x^{2} - 2\\cos x\\right)",
    },
    {
      from: ONE,
      pieces: [expOfX(1), logOfX(1)],
      tex: "\\left(e^{x} + \\frac{1}{x}\\right)",
    },
    {
      pieces: [sinOfX(3), expOfX(-1), powerPiece(1, 4)],
      tex: "\\left(3\\cos x - e^{x} + 4x^{3}\\right)",
    },
  ]),
  title: "Esponenziali, seno e coseno",
  unit: UNIT,
});

/** The piece `size · ln(inner)`, for an inner function that is positive. */
const lnOf = (
  size: number,
  inner: string,
  innerAt: (value: number) => number
): Piece => piece(size, `ln(${inner})`, (value) => Math.log(innerAt(value)));

/** The piece `size · ln|inner|`. */
const lnAbs = (
  size: number,
  inner: string,
  innerAt: (value: number) => number
): Piece =>
  piece(size, `ln(abs(${inner}))`, (value) =>
    Math.log(Math.abs(innerAt(value)))
  );

const compostePotenza = skill({
  after: [ELEMENTARI],
  example: {
    prompt: [
      text("Trova la primitiva F con F(0) = 0."),
      formula("\\int x\\left(x^{2} - 1\\right)^{4}dx"),
    ],
    steps: [
      [
        text(
          "La funzione interna è f(x) = x² − 1. La sua derivata è 2x. Fuori c’è x: manca il fattore 2."
        ),
        formula("x = \\frac{1}{2} \\cdot 2x"),
      ],
      [
        text(
          "Porta fuori 1/2. Ora dentro l’integrale c’è f′ per f alla quarta."
        ),
        formula(
          "\\frac{1}{2}\\int 2x\\left(x^{2} - 1\\right)^{4}dx = \\frac{1}{2} \\cdot \\frac{\\left(x^{2} - 1\\right)^{5}}{5} + c"
        ),
      ],
      [
        text("Usa la condizione F(0) = 0. In x = 0 la parentesi vale −1."),
        formula(
          "\\frac{(-1)^{5}}{10} + c = 0 \\quad\\Rightarrow\\quad c = \\frac{1}{10}"
        ),
      ],
      [
        text("Scrivi la primitiva."),
        formula(
          "F(x) = \\frac{\\left(x^{2} - 1\\right)^{5}}{10} + \\frac{1}{10}"
        ),
      ],
    ],
  },
  id: COMPOSTE_POTENZA,
  lesson: [
    text(
      "Deriva una potenza di una funzione: ottieni l’esponente, la potenza abbassata di 1 e la derivata della funzione interna. Letta al contrario, questa regola dà un integrale."
    ),
    formula(
      "\\int f'(x)\\,[f(x)]^{n}\\,dx = \\frac{[f(x)]^{n+1}}{n+1} + c \\qquad (n \\neq -1)"
    ),
    text(
      "Come riconoscerlo: c’è una funzione f elevata a potenza, e fuori c’è la sua derivata. Allora integri come una potenza semplice, con f al posto di x."
    ),
    formula(
      "\\int 2x\\left(x^{2} + 1\\right)^{3}dx = \\frac{\\left(x^{2} + 1\\right)^{4}}{4} + c"
    ),
    text(
      "Spesso la derivata c’è a meno di un numero. Allora moltiplichi dentro l’integrale per il numero che manca e dividi fuori per lo stesso numero."
    ),
    formula(
      "\\int (2x + 1)^{3}dx = \\frac{1}{2}\\int 2(2x + 1)^{3}dx = \\frac{(2x + 1)^{4}}{8} + c"
    ),
    text(
      "L’errore tipico è dimenticare questo fattore e scrivere (2x + 1)⁴/4. Controlla derivando: la derivata di (2x + 1)⁴/4 è 2(2x + 1)³, il doppio di quello che serve."
    ),
    text(
      "Puoi aggiustare solo un numero, mai un fattore con la x. La regola vale anche per le radici: una radice quadrata è una potenza con esponente 1/2."
    ),
  ],
  misconceptions: [
    {
      answer: 10,
      description:
        "Integri la potenza ma non dividi per la derivata della funzione interna",
      id: SENZA_INTERNA,
      note: "La derivata di 2x + 1 è 2 e nell’integrale non c’è: devi dividere per 2. La primitiva è (2x + 1)⁴/8 + c. Con F(0) = 0 si ha c = −1/8, quindi F(1) = 81/8 − 1/8 = 10.",
      question: "F è la primitiva di (2x + 1)³ con F(0) = 0. Quanto vale F(1)?",
    },
  ],
  needs: [NEGATIVE, "mat.der.composta"],
  problems: integrals([
    {
      pieces: [piece(1 / 4, "(x + 1)^4", (value) => (value + 1) ** 4)],
      point: ONE,
      tex: "(x + 1)^{3}",
    },
    {
      pieces: [piece(1 / 3, "(x^2 + 1)^3", (value) => (value ** 2 + 1) ** 3)],
      point: ONE,
      tex: "2x\\left(x^{2} + 1\\right)^{2}",
    },
    {
      pieces: [piece(1 / 8, "(2*x + 1)^4", (value) => (2 * value + 1) ** 4)],
      point: ONE,
      slip: [piece(1 / 4, "(2*x + 1)^4", (value) => (2 * value + 1) ** 4)],
      tex: "(2x + 1)^{3}",
      trap: SENZA_INTERNA,
    },
    {
      pieces: [piece(1 / 5, "(x^3 + 1)^5", (value) => (value ** 3 + 1) ** 5)],
      point: ONE,
      tex: "3x^{2}\\left(x^{3} + 1\\right)^{4}",
    },
    {
      pieces: [piece(1 / 6, "(x^2 + 3)^3", (value) => (value ** 2 + 3) ** 3)],
      point: ONE,
      slip: [piece(1 / 3, "(x^2 + 3)^3", (value) => (value ** 2 + 3) ** 3)],
      tex: "x\\left(x^{2} + 3\\right)^{2}",
      trap: SENZA_INTERNA,
    },
    {
      pieces: [piece(1 / 15, "(3*x - 2)^5", (value) => (3 * value - 2) ** 5)],
      point: ONE,
      slip: [piece(1 / 5, "(3*x - 2)^5", (value) => (3 * value - 2) ** 5)],
      tex: "(3x - 2)^{4}",
      trap: SENZA_INTERNA,
    },
    {
      pieces: [piece(1 / 3, "sin(x)^3", (value) => Math.sin(value) ** 3)],
      point: HALF_PI,
      tex: "\\cos x \\cdot \\sin^{2} x",
    },
    {
      from: ONE,
      pieces: [piece(1 / 3, "ln(x)^3", (value) => Math.log(value) ** 3)],
      point: E,
      tex: "\\frac{\\ln^{2} x}{x}",
    },
    {
      pieces: [
        piece(1 / 3, "(x^2 + 1)^(3/2)", (value) => (value ** 2 + 1) ** 1.5),
      ],
      point: ROOT_3,
      slip: [
        piece(2 / 3, "(x^2 + 1)^(3/2)", (value) => (value ** 2 + 1) ** 1.5),
      ],
      tex: "x\\sqrt{x^{2} + 1}",
      trap: SENZA_INTERNA,
    },
    {
      pieces: [piece(1, "sqrt(x^2 + 9)", (value) => Math.sqrt(value ** 2 + 9))],
      point: spot(4),
      slip: [piece(2, "sqrt(x^2 + 9)", (value) => Math.sqrt(value ** 2 + 9))],
      tex: "\\frac{x}{\\sqrt{x^{2} + 9}}",
      trap: SENZA_INTERNA,
    },
    {
      pieces: [
        piece(1 / 3, "(e^x + 1)^3", (value) => (Math.exp(value) + 1) ** 3),
      ],
      point: LN_2,
      tex: "e^{x}\\left(e^{x} + 1\\right)^{2}",
    },
    {
      pieces: [piece(-1 / 2, "", (value) => 1 / (2 * value + 1), "(2*x + 1)")],
      point: ONE,
      slip: [piece(-1, "", (value) => 1 / (2 * value + 1), "(2*x + 1)")],
      tex: "\\frac{1}{(2x + 1)^{2}}",
      trap: SENZA_INTERNA,
    },
    {
      pieces: [piece(-1 / 4, "cos(x)^4", (value) => Math.cos(value) ** 4)],
      point: HALF_PI,
      tex: "\\sin x \\cdot \\cos^{3} x",
    },
    {
      pieces: [
        piece(2 / 3, "sqrt(x^3 + 1)", (value) => Math.sqrt(value ** 3 + 1)),
      ],
      point: spot(2),
      slip: [piece(2, "sqrt(x^3 + 1)", (value) => Math.sqrt(value ** 3 + 1))],
      tex: "\\frac{x^{2}}{\\sqrt{x^{3} + 1}}",
      trap: SENZA_INTERNA,
    },
  ]),
  title: "Composte: f′(x) per una potenza di f(x)",
  unit: UNIT,
});

/**
 * An integral with a numeric step on the coefficient k of the primitive.
 * `form` shows where k sits, `slip` is the k of a typical mistake.
 */
interface Scaled {
  readonly tex: string;
  readonly pieces: readonly Piece[];
  readonly from?: Point;
  readonly point?: Point;
  readonly form?: string;
  readonly slip?: number;
  /** The primitive a typical mistake gives, for the value step. */
  readonly wrong?: readonly Piece[];
}

const scaledIntegral =
  (misconceptionId: string) =>
  (entry: Scaled): Integral => {
    const [first] = entry.pieces;

    return {
      from: entry.from,
      hint:
        entry.form === undefined
          ? []
          : [
              text("La primitiva ha questa forma. Trova prima il numero k."),
              formula(`F(x) = ${entry.form} + c`),
            ],
      lead:
        entry.form === undefined
          ? []
          : [ask("k =", first?.size ?? 0, trapOn(misconceptionId, entry.slip))],
      pieces: entry.pieces,
      point: entry.point,
      slip: entry.wrong,
      tex: entry.tex,
      trap: misconceptionId,
    };
  };

const composteLogaritmo = skill({
  contains: [[UNO_SU_X, 0.4]],
  example: {
    prompt: [
      text("Trova la primitiva F con F(0) = 0."),
      formula("\\int \\frac{3x}{x^{2} + 2}\\,dx"),
    ],
    steps: [
      [
        text(
          "Il denominatore è f(x) = x² + 2, con derivata 2x. Al numeratore c’è 3x: riscrivilo con 2x."
        ),
        formula("3x = \\frac{3}{2} \\cdot 2x"),
      ],
      [
        text(
          "Porta fuori 3/2. Resta la derivata del denominatore sopra il denominatore."
        ),
        formula(
          "\\frac{3}{2}\\int \\frac{2x}{x^{2} + 2}\\,dx = \\frac{3}{2}\\ln\\left(x^{2} + 2\\right) + c"
        ),
      ],
      [
        text("Usa la condizione F(0) = 0."),
        formula(
          "\\frac{3}{2}\\ln 2 + c = 0 \\quad\\Rightarrow\\quad c = -\\frac{3}{2}\\ln 2"
        ),
      ],
      [
        text("Scrivi la primitiva."),
        formula(
          "F(x) = \\frac{3}{2}\\ln\\left(x^{2} + 2\\right) - \\frac{3}{2}\\ln 2"
        ),
      ],
    ],
  },
  id: COMPOSTE_LOGARITMO,
  lesson: [
    text(
      "La derivata di ln f(x) è f′(x) diviso f(x). Letta al contrario: una frazione che ha al numeratore la derivata del denominatore si integra con il logaritmo."
    ),
    formula("\\int \\frac{f'(x)}{f(x)}\\,dx = \\ln|f(x)| + c"),
    text(
      "Esempio. Il denominatore x² + 1 ha derivata 2x, che è proprio il numeratore."
    ),
    formula(
      "\\int \\frac{2x}{x^{2} + 1}\\,dx = \\ln\\left(x^{2} + 1\\right) + c"
    ),
    text(
      "Se il denominatore è sempre positivo, come x² + 1, il valore assoluto non serve. Altrimenti va scritto."
    ),
    text(
      "Se il numeratore è la derivata a meno di un numero, aggiusti il numero: moltiplichi dentro e dividi fuori."
    ),
    formula(
      "\\int \\frac{1}{2x + 1}\\,dx = \\frac{1}{2}\\int \\frac{2}{2x + 1}\\,dx = \\frac{1}{2}\\ln|2x + 1| + c"
    ),
    text(
      "L’errore tipico è dimenticare il coefficiente e scrivere solo ln|2x + 1|. Controlla derivando: la derivata di ln|2x + 1| è 2/(2x + 1), non 1/(2x + 1)."
    ),
    text(
      "Per fissare la costante serve il valore di un logaritmo, per esempio ln 2. Lascialo scritto così: ln(2). Nelle risposte scrivi il valore assoluto come abs(...), oppure omettilo se l’argomento è positivo."
    ),
  ],
  misconceptions: [
    {
      answer: 0.5,
      description:
        "Scrivi il logaritmo del denominatore senza aggiustare il coefficiente",
      id: SENZA_COEFFICIENTE,
      note: "La derivata di x² + 1 è 2x, ma al numeratore c’è solo x: è la metà. Quindi k = 1/2.",
      question:
        "La primitiva di x/(x² + 1) è k · ln(x² + 1) + c. Quanto vale k?",
    },
  ],
  needs: [UNO_SU_X, "mat.der.composta-esp-log"],
  problems: integrals(
    (
      [
        {
          form: "k \\cdot \\ln|x + 2|",
          pieces: [lnOf(1, "x + 2", (value) => value + 2)],
          tex: "\\frac{1}{x + 2}",
        },
        {
          form: "k \\cdot \\ln|x + 1|",
          pieces: [lnOf(3, "x + 1", (value) => value + 1)],
          tex: "\\frac{3}{x + 1}",
        },
        {
          form: "k \\cdot \\ln\\left(x^{2} + 1\\right)",
          pieces: [lnOf(1, "x^2 + 1", (value) => value ** 2 + 1)],
          tex: "\\frac{2x}{x^{2} + 1}",
        },
        {
          form: "k \\cdot \\ln|2x + 1|",
          pieces: [lnOf(1 / 2, "2*x + 1", (value) => 2 * value + 1)],
          slip: 1,
          tex: "\\frac{1}{2x + 1}",
        },
        {
          form: "k \\cdot \\ln\\left(x^{2} + 4\\right)",
          pieces: [lnOf(1 / 2, "x^2 + 4", (value) => value ** 2 + 4)],
          slip: 1,
          tex: "\\frac{x}{x^{2} + 4}",
        },
        {
          form: "k \\cdot \\ln|3x + 2|",
          pieces: [lnOf(2, "3*x + 2", (value) => 3 * value + 2)],
          slip: 6,
          tex: "\\frac{6}{3x + 2}",
        },
        {
          form: "k \\cdot \\ln\\left|x^{2} + 3x + 1\\right|",
          pieces: [
            lnAbs(1, "x^2 + 3*x + 1", (value) => value ** 2 + 3 * value + 1),
          ],
          tex: "\\frac{2x + 3}{x^{2} + 3x + 1}",
        },
        {
          form: "k \\cdot \\ln\\left|x^{3} + 8\\right|",
          pieces: [lnOf(1 / 3, "x^3 + 8", (value) => value ** 3 + 8)],
          slip: 1,
          tex: "\\frac{x^{2}}{x^{3} + 8}",
        },
        {
          form: "k \\cdot \\ln\\left(e^{x} + 1\\right)",
          pieces: [lnOf(1, "e^x + 1", (value) => Math.exp(value) + 1)],
          tex: "\\frac{e^{x}}{e^{x} + 1}",
        },
        {
          form: "k \\cdot \\ln(2 + \\sin x)",
          pieces: [lnOf(1, "2 + sin(x)", (value) => 2 + Math.sin(value))],
          tex: "\\frac{\\cos x}{2 + \\sin x}",
        },
        {
          form: "k \\cdot \\ln|\\cos x|",
          pieces: [lnAbs(-1, "cos(x)", Math.cos)],
          slip: 1,
          tex: "\\frac{\\sin x}{\\cos x}",
        },
        {
          form: "k \\cdot \\ln\\left(x^{2} + 2x + 5\\right)",
          pieces: [
            lnOf(1 / 2, "x^2 + 2*x + 5", (value) => value ** 2 + 2 * value + 5),
          ],
          slip: 1,
          tex: "\\frac{x + 1}{x^{2} + 2x + 5}",
        },
        {
          form: "k \\cdot \\ln|\\ln x|",
          from: E,
          pieces: [lnAbs(1, "ln(x)", Math.log)],
          tex: "\\frac{1}{x\\ln x}",
        },
        {
          form: "k \\cdot \\ln\\left(e^{2x} + 3\\right)",
          pieces: [
            lnOf(1 / 2, "e^(2*x) + 3", (value) => Math.exp(2 * value) + 3),
          ],
          slip: 1,
          tex: "\\frac{e^{2x}}{e^{2x} + 3}",
        },
      ] as const
    ).map(scaledIntegral(SENZA_COEFFICIENTE))
  ),
  title: "Composte: f′(x) fratto f(x)",
  unit: UNIT,
});

const composteEsponenziale = skill({
  after: [COMPOSTE_LOGARITMO],
  example: {
    prompt: [
      text("Trova la primitiva F con F(0) = 0."),
      formula("\\int x\\sin\\left(x^{2}\\right)dx"),
    ],
    steps: [
      [
        text(
          "La funzione interna è f(x) = x², con derivata 2x. Fuori c’è x: manca il fattore 2."
        ),
        formula(
          "\\int x\\sin\\left(x^{2}\\right)dx = \\frac{1}{2}\\int 2x\\sin\\left(x^{2}\\right)dx"
        ),
      ],
      [
        text(
          "Integra il seno: la primitiva è meno coseno, con la stessa funzione interna."
        ),
        formula("-\\frac{1}{2}\\cos\\left(x^{2}\\right) + c"),
      ],
      [
        text("Usa la condizione F(0) = 0. Ricorda che cos 0 = 1."),
        formula(
          "-\\frac{1}{2} + c = 0 \\quad\\Rightarrow\\quad c = \\frac{1}{2}"
        ),
      ],
      [
        text("Scrivi la primitiva."),
        formula("F(x) = -\\frac{1}{2}\\cos\\left(x^{2}\\right) + \\frac{1}{2}"),
      ],
    ],
  },
  id: COMPOSTE_ESPONENZIALE,
  lesson: [
    text(
      "La stessa idea vale per esponenziale, seno e coseno. Se fuori c’è la derivata della funzione interna, integri la funzione esterna e lasci l’interna com’è."
    ),
    formula("\\int f'(x)\\,e^{f(x)}\\,dx = e^{f(x)} + c"),
    formula(
      "\\int f'(x)\\cos f(x)\\,dx = \\sin f(x) + c \\qquad \\int f'(x)\\sin f(x)\\,dx = -\\cos f(x) + c"
    ),
    text("Esempio. L’esponente x² ha derivata 2x, che è il fattore davanti."),
    formula("\\int 2x\\,e^{x^{2}}\\,dx = e^{x^{2}} + c"),
    text(
      "Il caso più frequente è una funzione interna del tipo kx. La sua derivata è il numero k, che di solito manca. Allora dividi per k."
    ),
    formula(
      "\\int e^{kx}\\,dx = \\frac{e^{kx}}{k} + c \\qquad \\int \\cos kx\\,dx = \\frac{\\sin kx}{k} + c \\qquad \\int \\sin kx\\,dx = -\\frac{\\cos kx}{k} + c"
    ),
    text(
      "L’errore tipico è dimenticare di dividere per k: l’integrale di e²ˣ non è e²ˣ. Un altro errore è moltiplicare per k, come si fa nelle derivate."
    ),
  ],
  misconceptions: [
    {
      answer: 1.5,
      description:
        "Integri e^(kx), sin kx o cos kx senza dividere per la derivata della funzione interna",
      id: ESPONENZIALE_INTERNA,
      note: "La derivata di 2x è 2: devi dividere per 2. La primitiva è e²ˣ/2 + c. Con F(0) = 0 si ha c = −1/2. In x = ln 2 l’esponenziale vale 4, quindi F = 4/2 − 1/2 = 1,5.",
      question: "F è la primitiva di e²ˣ con F(0) = 0. Quanto vale F(ln 2)?",
    },
  ],
  needs: [ELEMENTARI, "mat.der.composta-esp-log"],
  problems: integrals(
    (
      [
        {
          pieces: [piece(1 / 2, "e^(2*x)", (value) => Math.exp(2 * value))],
          point: LN_2,
          tex: "e^{2x}",
          wrong: [piece(1, "e^(2*x)", (value) => Math.exp(2 * value))],
        },
        {
          pieces: [piece(-1, "e^(-x)", (value) => Math.exp(-value))],
          point: LN_2,
          tex: "e^{-x}",
          wrong: [piece(1, "e^(-x)", (value) => Math.exp(-value))],
        },
        {
          pieces: [piece(1 / 3, "sin(3*x)", (value) => Math.sin(3 * value))],
          point: SIXTH_PI,
          tex: "\\cos 3x",
          wrong: [piece(1, "sin(3*x)", (value) => Math.sin(3 * value))],
        },
        {
          pieces: [piece(-1 / 2, "cos(2*x)", (value) => Math.cos(2 * value))],
          point: HALF_PI,
          tex: "\\sin 2x",
          wrong: [piece(-1, "cos(2*x)", (value) => Math.cos(2 * value))],
        },
        {
          pieces: [piece(1, "e^(x^2)", (value) => Math.exp(value ** 2))],
          tex: "2x\\,e^{x^{2}}",
        },
        {
          form: "k \\cdot e^{3x + 1}",
          pieces: [
            piece(1 / 3, "e^(3*x + 1)", (value) => Math.exp(3 * value + 1)),
          ],
          slip: 1,
          tex: "e^{3x + 1}",
        },
        {
          form: "k \\cdot e^{x^{3}}",
          pieces: [piece(1 / 3, "e^(x^3)", (value) => Math.exp(value ** 3))],
          slip: 1,
          tex: "x^{2}e^{x^{3}}",
        },
        {
          pieces: [
            piece(1, "e^(sin(x))", (value) => Math.exp(Math.sin(value))),
          ],
          point: PI,
          tex: "\\cos x \\cdot e^{\\sin x}",
        },
        {
          form: "k \\cdot \\sin\\left(x^{2}\\right)",
          pieces: [piece(1 / 2, "sin(x^2)", (value) => Math.sin(value ** 2))],
          slip: 1,
          tex: "x\\cos\\left(x^{2}\\right)",
        },
        {
          pieces: [piece(-2, "cos(x/2)", (value) => Math.cos(value / 2))],
          point: PI,
          tex: "\\sin\\left(\\frac{x}{2}\\right)",
          wrong: [piece(-1, "cos(x/2)", (value) => Math.cos(value / 2))],
        },
        {
          form: "k \\cdot e^{\\sqrt{x}}",
          from: ONE,
          pieces: [
            piece(2, "e^(sqrt(x))", (value) => Math.exp(Math.sqrt(value))),
          ],
          slip: 1,
          tex: "\\frac{e^{\\sqrt{x}}}{\\sqrt{x}}",
        },
        {
          form: "k \\cdot \\cos(\\ln x)",
          from: ONE,
          pieces: [
            piece(-1, "cos(ln(x))", (value) => Math.cos(Math.log(value))),
          ],
          tex: "\\frac{\\sin(\\ln x)}{x}",
        },
        {
          form: "k \\cdot e^{\\frac{1}{x}}",
          from: ONE,
          pieces: [piece(-1, "e^(1/x)", (value) => Math.exp(1 / value))],
          tex: "\\frac{e^{\\frac{1}{x}}}{x^{2}}",
        },
      ] as const
    ).map(scaledIntegral(ESPONENZIALE_INTERNA))
  ),
  title: "Composte con esponenziale, seno e coseno",
  unit: UNIT,
});

/** An integral solved with a given change of variable t = g(x). */
interface Substitution {
  readonly tex: string;
  /** The change of variable, in TeX. */
  readonly change: string;
  /** The function of t that is left to integrate, as a typed formula. */
  readonly inside: string;
  readonly pieces: readonly Piece[];
  readonly from?: Point;
  readonly point?: Point;
}

const substitutionIntegral = (entry: Substitution): Integral => ({
  from: entry.from,
  hint: [text("Usa questa sostituzione."), formula(entry.change)],
  lead: [askFormula("Funzione di t da integrare (senza dt)", entry.inside)],
  pieces: entry.pieces,
  point: entry.point,
  tex: entry.tex,
});

const sostituzione = skill({
  after: [COMPOSTE_ESPONENZIALE, "mat.g.relazione-fondamentale"],
  example: {
    prompt: [
      text("Calcola l’integrale con la sostituzione t = x + 2."),
      formula("\\int x(x + 2)^{3}\\,dx"),
    ],
    steps: [
      [
        text("Ricava x e dx in funzione di t."),
        formula("x = t - 2, \\qquad dx = dt"),
      ],
      [
        text("Riscrivi tutto l’integrale con t e svolgi il prodotto."),
        formula(
          "\\int (t - 2)\\,t^{3}\\,dt = \\int \\left(t^{4} - 2t^{3}\\right)dt"
        ),
      ],
      [
        text("Integra in t."),
        formula("\\frac{t^{5}}{5} - \\frac{t^{4}}{2} + c"),
      ],
      [
        text("Torna alla variabile x: al posto di t scrivi x + 2."),
        formula("\\frac{(x + 2)^{5}}{5} - \\frac{(x + 2)^{4}}{2} + c"),
      ],
    ],
  },
  id: SOSTITUZIONE,
  lesson: [
    text(
      "Quando un integrale non è immediato, puoi cambiare variabile. Scegli un pezzo scomodo della funzione e chiamalo t. Lo scopo è arrivare a un integrale in t che sai fare."
    ),
    text(
      "Passo 1. Scegli la sostituzione t = g(x). Passo 2. Deriva: dt = g′(x) dx, e da qui ricava dx. Passo 3. Riscrivi tutto con t: non deve restare nessuna x."
    ),
    text(
      "Passo 4. Integra rispetto a t. Passo 5. Torna alla variabile x, scrivendo g(x) al posto di t."
    ),
    text("Esempio con t = x + 1. Allora x = t − 1 e dx = dt."),
    formula(
      "\\int x(x + 1)^{5}dx = \\int (t - 1)\\,t^{5}\\,dt = \\frac{t^{7}}{7} - \\frac{t^{6}}{6} + c"
    ),
    formula("= \\frac{(x + 1)^{7}}{7} - \\frac{(x + 1)^{6}}{6} + c"),
    text(
      "Esempio con t = eˣ. Derivando, dt = eˣ dx. Quindi dx = dt/t. Non dimenticare questo passaggio: dx non diventa mai semplicemente dt, a meno che g′(x) sia 1."
    ),
    text(
      "Se in t ottieni una frazione come t/(t + 1), fai la divisione tra polinomi: t/(t + 1) = 1 − 1/(t + 1). Poi integri i due termini."
    ),
    text(
      "Con le potenze dispari di seno e coseno serve la relazione fondamentale. Per sin³x scrivi sin²x · sin x, poi sin²x = 1 − cos²x, e poni t = cos x."
    ),
  ],
  needs: [COMPOSTE_POTENZA, COMPOSTE_LOGARITMO, "mat.f.divisione-polinomi"],
  problems: integrals(
    (
      [
        {
          change: "t = x + 3",
          from: spot(-3),
          inside: "t^4",
          pieces: [piece(1 / 5, "(x + 3)^5", (value) => (value + 3) ** 5)],
          point: spot(-1),
          tex: "(x + 3)^{4}",
        },
        {
          change: "t = 3x + 2",
          inside: "1/(3*t^2)",
          pieces: [
            piece(-1 / 3, "", (value) => 1 / (3 * value + 2), "(3*x + 2)"),
          ],
          point: ONE,
          tex: "\\frac{1}{(3x + 2)^{2}}",
        },
        {
          change: "t = \\ln x",
          from: ONE,
          inside: "t^3",
          pieces: [piece(1 / 4, "ln(x)^4", (value) => Math.log(value) ** 4)],
          point: E,
          tex: "\\frac{\\ln^{3} x}{x}",
        },
        {
          change: "t = x - 1",
          from: ONE,
          inside: "(t + 1)*t^3",
          pieces: [
            piece(1 / 5, "(x - 1)^5", (value) => (value - 1) ** 5),
            piece(1 / 4, "(x - 1)^4", (value) => (value - 1) ** 4),
          ],
          point: spot(2),
          tex: "x(x - 1)^{3}",
        },
        {
          change: "t = e^{x}",
          inside: "1/(t + 1)^2",
          pieces: [
            piece(-1, "", (value) => 1 / (Math.exp(value) + 1), "(e^x + 1)"),
          ],
          point: LN_3,
          tex: "\\frac{e^{x}}{\\left(e^{x} + 1\\right)^{2}}",
        },
        {
          change: "t = x + 1",
          inside: "(t - 1)/t^2",
          pieces: [
            lnAbs(1, "x + 1", (value) => value + 1),
            piece(1, "", (value) => 1 / (value + 1), "(x + 1)"),
          ],
          tex: "\\frac{x}{(x + 1)^{2}}",
        },
        {
          change: "t = \\ln x",
          from: ONE,
          inside: "1/(t + 2)",
          pieces: [lnAbs(1, "ln(x) + 2", (value) => Math.log(value) + 2)],
          tex: "\\frac{1}{x(\\ln x + 2)}",
        },
        {
          change: "t = 2x + 1",
          inside: "(t - 1)*t^3/4",
          pieces: [
            piece(1 / 20, "(2*x + 1)^5", (value) => (2 * value + 1) ** 5),
            piece(-1 / 16, "(2*x + 1)^4", (value) => (2 * value + 1) ** 4),
          ],
          point: ONE,
          tex: "x(2x + 1)^{3}",
        },
        {
          change: "t = \\cos x",
          inside: "t^2 - 1",
          pieces: [
            piece(1 / 3, "cos(x)^3", (value) => Math.cos(value) ** 3),
            cosOfX(-1),
          ],
          point: PI,
          tex: "\\sin^{3} x",
        },
        {
          change: "t = \\sin x",
          inside: "1 - t^2",
          pieces: [
            sinOfX(1),
            piece(-1 / 3, "sin(x)^3", (value) => Math.sin(value) ** 3),
          ],
          point: HALF_PI,
          tex: "\\cos^{3} x",
        },
        {
          change: "t = e^{x}",
          inside: "t/(t + 1)",
          pieces: [
            expOfX(1),
            lnOf(-1, "e^x + 1", (value) => Math.exp(value) + 1),
          ],
          tex: "\\frac{e^{2x}}{e^{x} + 1}",
        },
        {
          change: "t = x^{2} + 1",
          inside: "(t - 1)*t^3/2",
          pieces: [
            piece(1 / 10, "(x^2 + 1)^5", (value) => (value ** 2 + 1) ** 5),
            piece(-1 / 8, "(x^2 + 1)^4", (value) => (value ** 2 + 1) ** 4),
          ],
          tex: "x^{3}\\left(x^{2} + 1\\right)^{3}",
        },
        {
          change: "t = \\ln x",
          from: ONE,
          inside: "t/(t + 2)",
          pieces: [
            piece(1, "ln(x)", Math.log),
            lnAbs(-2, "ln(x) + 2", (value) => Math.log(value) + 2),
          ],
          tex: "\\frac{\\ln x}{x(\\ln x + 2)}",
        },
        {
          change: "t = e^{x}",
          inside: "t^2/(t + 1)",
          pieces: [
            piece(1 / 2, "e^(2*x)", (value) => Math.exp(2 * value)),
            expOfX(-1),
            lnOf(1, "e^x + 1", (value) => Math.exp(value) + 1),
          ],
          tex: "\\frac{e^{3x}}{e^{x} + 1}",
        },
      ] as const
    ).map(substitutionIntegral)
  ),
  title: "Integrazione per sostituzione",
  unit: UNIT,
});

const rootOf = (inner: string, innerAt: (value: number) => number) => ({
  /** `size · (inner)^(top/2)`, with the square root written as sqrt. */
  power: (size: number, top: number): Piece =>
    piece(
      size,
      top === 1 ? `sqrt(${inner})` : `(${inner})^(${top}/2)`,
      (value) => innerAt(value) ** (top / 2)
    ),
});

const rootPlusOne = rootOf("x + 1", (value) => value + 1);
const rootTwice = rootOf("2*x + 1", (value) => 2 * value + 1);
const rootX = rootOf("x", (value) => value);

const sostituzioneRadici = skill({
  contains: [[SOSTITUZIONE, 0.6]],
  example: {
    prompt: [
      text("Calcola l’integrale con la sostituzione indicata."),
      formula("\\int x\\sqrt{x + 2}\\,dx, \\qquad t = \\sqrt{x + 2}"),
    ],
    steps: [
      [
        text("Eleva al quadrato per ricavare x. Poi deriva per ricavare dx."),
        formula("x = t^{2} - 2, \\qquad dx = 2t\\,dt"),
      ],
      [
        text("Riscrivi tutto con t: la radice è t."),
        formula(
          "\\int \\left(t^{2} - 2\\right) \\cdot t \\cdot 2t\\,dt = \\int \\left(2t^{4} - 4t^{2}\\right)dt"
        ),
      ],
      [
        text("Integra in t."),
        formula("\\frac{2t^{5}}{5} - \\frac{4t^{3}}{3} + c"),
      ],
      [
        text("Torna a x: t è la radice, quindi t⁵ è (x + 2) elevato a 5/2."),
        formula(
          "\\frac{2}{5}(x + 2)^{\\frac{5}{2}} - \\frac{4}{3}(x + 2)^{\\frac{3}{2}} + c"
        ),
      ],
    ],
  },
  id: SOSTITUZIONE_RADICI,
  lesson: [
    text(
      "Quando nell’integrale c’è la radice di un polinomio di primo grado, e l’integrale non è immediato, poni t uguale a tutta la radice. La radice sparisce."
    ),
    formula("t = \\sqrt{x + 1}"),
    text(
      "Per ricavare x eleva al quadrato: t² = x + 1, quindi x = t² − 1. Per ricavare dx deriva questa uguaglianza rispetto a t: dx = 2t dt."
    ),
    formula("x = t^{2} - 1, \\qquad dx = 2t\\,dt"),
    text(
      "Ora riscrivi tutto con t. Ottieni un polinomio o una frazione in t, senza radici."
    ),
    formula(
      "\\int \\frac{x}{\\sqrt{x + 1}}\\,dx = \\int \\frac{t^{2} - 1}{t} \\cdot 2t\\,dt = \\int \\left(2t^{2} - 2\\right)dt"
    ),
    text(
      "Alla fine torna a x. Ricorda: t è la radice, t² è il radicando, t³ è il radicando elevato a 3/2. Nelle risposte scrivi sqrt(x + 1) e (x + 1)^(3/2)."
    ),
    text(
      "Con t = √x vale lo stesso: x = t² e dx = 2t dt. L’errore tipico è dimenticare il fattore 2t e scrivere dx = dt."
    ),
  ],
  needs: [SOSTITUZIONE, NEGATIVE],
  problems: integrals(
    (
      [
        {
          change: "t = \\sqrt{x + 1}",
          inside: "2*t^2",
          pieces: [rootPlusOne.power(2 / 3, 3)],
          point: spot(3),
          tex: "\\sqrt{x + 1}",
        },
        {
          change: "t = \\sqrt{2x + 1}",
          inside: "t^2",
          pieces: [rootTwice.power(1 / 3, 3)],
          point: spot(4),
          tex: "\\sqrt{2x + 1}",
        },
        {
          change: "t = \\sqrt{x + 4}",
          inside: "2",
          pieces: [piece(2, "sqrt(x + 4)", (value) => Math.sqrt(value + 4))],
          point: spot(5),
          tex: "\\frac{1}{\\sqrt{x + 4}}",
        },
        {
          change: "t = \\sqrt{x}",
          inside: "2*(1 + t)",
          pieces: [rootX.power(2, 1), powerPiece(1, 1)],
          point: spot(4),
          tex: "\\frac{1 + \\sqrt{x}}{\\sqrt{x}}",
        },
        {
          change: "t = \\sqrt{x + 1}",
          inside: "2*(t^2 - 1)",
          pieces: [rootPlusOne.power(2 / 3, 3), rootPlusOne.power(-2, 1)],
          point: spot(3),
          tex: "\\frac{x}{\\sqrt{x + 1}}",
        },
        {
          change: "t = \\sqrt{x + 1}",
          inside: "2*t^2 + 2",
          pieces: [rootPlusOne.power(2 / 3, 3), rootPlusOne.power(2, 1)],
          point: spot(3),
          tex: "\\frac{x + 2}{\\sqrt{x + 1}}",
        },
        {
          change: "t = \\sqrt{x + 1}",
          inside: "2*t^2*(t^2 - 1)",
          pieces: [rootPlusOne.power(2 / 5, 5), rootPlusOne.power(-2 / 3, 3)],
          tex: "x\\sqrt{x + 1}",
        },
        {
          change: "t = \\sqrt{2x + 1}",
          inside: "(t^2 - 1)/2",
          pieces: [rootTwice.power(1 / 6, 3), rootTwice.power(-1 / 2, 1)],
          point: spot(4),
          tex: "\\frac{x}{\\sqrt{2x + 1}}",
        },
        {
          change: "t = \\sqrt{x}",
          from: ONE,
          inside: "2/(1 + t)^2",
          pieces: [
            piece(
              -2,
              "",
              (value) => 1 / (1 + Math.sqrt(value)),
              "(1 + sqrt(x))"
            ),
          ],
          point: spot(4),
          tex: "\\frac{1}{\\sqrt{x}\\left(1 + \\sqrt{x}\\right)^{2}}",
        },
        {
          change: "t = \\sqrt{x}",
          from: ONE,
          inside: "2/(t + 1)",
          pieces: [lnOf(2, "sqrt(x) + 1", (value) => Math.sqrt(value) + 1)],
          tex: "\\frac{1}{x + \\sqrt{x}}",
        },
        {
          change: "t = \\sqrt{x}",
          inside: "2*t/(1 + t)",
          pieces: [
            rootX.power(2, 1),
            lnOf(-2, "1 + sqrt(x)", (value) => 1 + Math.sqrt(value)),
          ],
          tex: "\\frac{1}{1 + \\sqrt{x}}",
        },
        {
          change: "t = \\sqrt{x}",
          inside: "2*t^2/(1 + t)",
          pieces: [
            powerPiece(1, 1),
            rootX.power(-2, 1),
            lnOf(2, "1 + sqrt(x)", (value) => 1 + Math.sqrt(value)),
          ],
          tex: "\\frac{\\sqrt{x}}{1 + \\sqrt{x}}",
        },
        {
          change: "t = \\sqrt{x + 1}",
          inside: "2*(t^2 - 1)^2",
          pieces: [
            rootPlusOne.power(2 / 5, 5),
            rootPlusOne.power(-4 / 3, 3),
            rootPlusOne.power(2, 1),
          ],
          tex: "\\frac{x^{2}}{\\sqrt{x + 1}}",
        },
        {
          change: "t = \\sqrt{x + 1}",
          inside: "2*t/(2 + t)",
          pieces: [
            rootPlusOne.power(2, 1),
            lnOf(-4, "sqrt(x + 1) + 2", (value) => Math.sqrt(value + 1) + 2),
          ],
          tex: "\\frac{1}{2 + \\sqrt{x + 1}}",
        },
      ] as const
    ).map(substitutionIntegral)
  ),
  title: "Sostituzione con le radici",
  unit: UNIT,
});

/** An integral by parts: `rest` is f′(x)·g(x), the function left to integrate. */
interface ByParts {
  readonly tex: string;
  readonly rest: string;
  readonly pieces: readonly Piece[];
  readonly from?: Point;
  readonly point?: Point;
  readonly slip?: readonly Piece[];
}

const byPartsIntegral = (entry: ByParts): Integral => ({
  from: entry.from,
  lead: [askFormula("f′(x) · g(x) =", entry.rest)],
  pieces: entry.pieces,
  point: entry.point,
  slip: entry.slip,
  tex: entry.tex,
  trap: PARTI_PRODOTTO,
});

const parti = skill({
  after: [COMPOSTE_ESPONENZIALE],
  example: {
    prompt: [
      text("Trova la primitiva F con F(0) = 0."),
      formula("\\int (x - 2)\\,e^{x}\\,dx"),
    ],
    steps: [
      [
        text(
          "Scegli f(x) = x − 2, che derivando si semplifica, e g′(x) = eˣ, che sai integrare."
        ),
        formula("f'(x) = 1, \\qquad g(x) = e^{x}"),
      ],
      [
        text("Applica la formula: f per g, meno l’integrale di f′ per g."),
        formula("(x - 2)\\,e^{x} - \\int 1 \\cdot e^{x}\\,dx"),
      ],
      [
        text("Calcola l’integrale rimasto e raccogli eˣ."),
        formula("(x - 2)\\,e^{x} - e^{x} + c = (x - 3)\\,e^{x} + c"),
      ],
      [
        text("Usa la condizione F(0) = 0: −3 + c = 0, quindi c = 3."),
        formula("F(x) = (x - 3)\\,e^{x} + 3"),
      ],
    ],
  },
  id: PARTI,
  lesson: [
    text(
      "L’integrale di un prodotto non è il prodotto degli integrali. Per molti prodotti si usa invece la formula di integrazione per parti."
    ),
    formula("\\int f(x)\\,g'(x)\\,dx = f(x)\\,g(x) - \\int f'(x)\\,g(x)\\,dx"),
    text(
      "Nel prodotto scegli due ruoli. Il fattore f si chiama fattore finito: lo derivi. Il fattore g′ si chiama fattore differenziale: lo integri per trovare g."
    ),
    text(
      "Procedura. 1: scegli f e g′. 2: calcola f′ e g. 3: scrivi f · g meno l’integrale di f′ · g. 4: calcola il nuovo integrale, che deve essere più semplice."
    ),
    text("Esempio. Con f(x) = x e g′(x) = eˣ hai f′(x) = 1 e g(x) = eˣ."),
    formula(
      "\\int x\\,e^{x}\\,dx = x\\,e^{x} - \\int e^{x}\\,dx = x\\,e^{x} - e^{x} + c"
    ),
    text(
      "Come scegliere. Con un polinomio per eˣ, sin x o cos x, il fattore finito è il polinomio: derivando scende di grado. Con un logaritmo, il fattore finito è il logaritmo."
    ),
    text(
      "Per integrare ln x da solo, pensalo come ln x · 1. Fattore finito ln x, fattore differenziale 1, quindi g(x) = x."
    ),
    formula(
      "\\int \\ln x\\,dx = x\\ln x - \\int \\frac{1}{x} \\cdot x\\,dx = x\\ln x - x + c"
    ),
  ],
  misconceptions: [
    {
      answer: -4,
      description:
        "Integri i due fattori separatamente e moltiplichi le primitive, invece di integrare per parti",
      id: PARTI_PRODOTTO,
      note: "Per parti, con f = 2x e g′ = cos x: la primitiva è 2x · sin x + 2cos x + c. Con F(0) = 0 si ha c = −2, quindi F(π) = 0 − 2 − 2 = −4.",
      question:
        "F è la primitiva di 2x · cos x con F(0) = 0. Quanto vale F(π)?",
    },
  ],
  needs: [ELEMENTARI, "mat.der.prodotto"],
  problems: integrals(
    (
      [
        {
          pieces: [
            piece(1, "x*e^x", (value) => value * Math.exp(value)),
            expOfX(-1),
          ],
          point: ONE,
          rest: "e^x",
          tex: "x\\,e^{x}",
        },
        {
          pieces: [
            piece(1, "x*sin(x)", (value) => value * Math.sin(value)),
            cosOfX(1),
          ],
          point: PI,
          rest: "sin(x)",
          slip: [
            piece(1 / 2, "x^2*sin(x)", (value) => value ** 2 * Math.sin(value)),
          ],
          tex: "x\\cos x",
        },
        {
          pieces: [
            piece(-1, "x*cos(x)", (value) => value * Math.cos(value)),
            sinOfX(1),
          ],
          point: HALF_PI,
          rest: "-cos(x)",
          slip: [
            piece(
              -1 / 2,
              "x^2*cos(x)",
              (value) => value ** 2 * Math.cos(value)
            ),
          ],
          tex: "x\\sin x",
        },
        {
          from: ONE,
          pieces: [
            piece(1, "x*ln(x)", (value) => value * Math.log(value)),
            powerPiece(-1, 1),
          ],
          point: E,
          rest: "1",
          tex: "\\ln x",
        },
        {
          pieces: [piece(1, "x*e^x", (value) => value * Math.exp(value))],
          rest: "e^x",
          tex: "(x + 1)\\,e^{x}",
        },
        {
          pieces: [
            piece(-1, "x*e^(-x)", (value) => value * Math.exp(-value)),
            piece(-1, "e^(-x)", (value) => Math.exp(-value)),
          ],
          rest: "-e^(-x)",
          tex: "x\\,e^{-x}",
        },
        {
          pieces: [
            piece(1 / 2, "x*e^(2*x)", (value) => value * Math.exp(2 * value)),
            piece(-1 / 4, "e^(2*x)", (value) => Math.exp(2 * value)),
          ],
          rest: "e^(2*x)/2",
          tex: "x\\,e^{2x}",
        },
        {
          from: ONE,
          pieces: [
            piece(1 / 2, "x^2*ln(x)", (value) => value ** 2 * Math.log(value)),
            powerPiece(-1 / 4, 2),
          ],
          rest: "x/2",
          tex: "x\\ln x",
        },
        {
          pieces: [
            piece(
              1,
              "(2*x + 3)*sin(x)",
              (value) => (2 * value + 3) * Math.sin(value)
            ),
            cosOfX(2),
          ],
          point: PI,
          rest: "2*sin(x)",
          slip: [
            piece(
              1,
              "(x^2 + 3*x)*sin(x)",
              (value) => (value ** 2 + 3 * value) * Math.sin(value)
            ),
          ],
          tex: "(2x + 3)\\cos x",
        },
        {
          pieces: [
            piece(
              -1,
              "(3*x - 1)*cos(x)",
              (value) => (3 * value - 1) * Math.cos(value)
            ),
            sinOfX(3),
          ],
          point: HALF_PI,
          rest: "-3*cos(x)",
          tex: "(3x - 1)\\sin x",
        },
        {
          from: ONE,
          pieces: [
            piece(1 / 3, "x^3*ln(x)", (value) => value ** 3 * Math.log(value)),
            powerPiece(-1 / 9, 3),
          ],
          rest: "x^2/3",
          tex: "x^{2}\\ln x",
        },
        {
          pieces: [
            piece(1 / 2, "x*sin(2*x)", (value) => value * Math.sin(2 * value)),
            piece(1 / 4, "cos(2*x)", (value) => Math.cos(2 * value)),
          ],
          point: HALF_PI,
          rest: "sin(2*x)/2",
          slip: [
            piece(
              1 / 4,
              "x^2*sin(2*x)",
              (value) => value ** 2 * Math.sin(2 * value)
            ),
          ],
          tex: "x\\cos 2x",
        },
        {
          from: ONE,
          pieces: [
            piece(-1, "ln(x)", (value) => Math.log(value) / value, "x"),
            powerPiece(-1, -1),
          ],
          rest: "-1/x^2",
          tex: "\\frac{\\ln x}{x^{2}}",
        },
        {
          from: ONE,
          pieces: [
            piece(
              2 / 3,
              "x^(3/2)*ln(x)",
              (value) => value ** 1.5 * Math.log(value)
            ),
            powerPiece(-4 / 9, 3, 2),
          ],
          rest: "2*sqrt(x)/3",
          tex: "\\sqrt{x}\\,\\ln x",
        },
      ] as const
    ).map(byPartsIntegral)
  ),
  title: "Integrazione per parti",
  unit: UNIT,
});

const partiDimostrazione = theory({
  after: [PARTI, LINEARITA, "mat.der.prodotto"],
  id: PARTI_DIMOSTRAZIONE,
  items: [
    recall(
      `${PARTI_DIMOSTRAZIONE}.regola`,
      "Da quale regola di derivazione si ricava la formula di integrazione per parti?",
      "derivata del prodotto",
      [
        "la derivata del prodotto",
        "derivata di un prodotto",
        "la derivata di un prodotto",
        "regola del prodotto",
        "la regola del prodotto",
        "prodotto",
      ]
    ),
    recall(
      `${PARTI_DIMOSTRAZIONE}.finito`,
      "Nell’integrale di f(x) · g′(x) come si chiama il fattore f(x), quello che viene derivato?",
      "fattore finito",
      ["il fattore finito", "finito"]
    ),
    recall(
      `${PARTI_DIMOSTRAZIONE}.differenziale`,
      "Nell’integrale di f(x) · g′(x) come si chiama il fattore g′(x)dx, quello che viene integrato?",
      "fattore differenziale",
      ["il fattore differenziale", "differenziale"]
    ),
    recall(
      `${PARTI_DIMOSTRAZIONE}.logaritmo`,
      "Nell’integrale di x · ln x, quale dei due fattori conviene prendere come fattore finito?",
      "ln x",
      [
        "lnx",
        "ln(x)",
        "logaritmo",
        "il logaritmo",
        "log x",
        "logx",
        "log(x)",
        "logaritmo di x",
        "il logaritmo di x",
      ]
    ),
    explain(
      `${PARTI_DIMOSTRAZIONE}.enunciato`,
      "Enuncia la formula di integrazione per parti e spiega come si scelgono i due fattori.",
      "Se f e g sono derivabili con derivata continua in un intervallo, allora ∫f(x)g′(x)dx = f(x)g(x) − ∫f′(x)g(x)dx. Il fattore f è il fattore finito e viene derivato, g′(x)dx è il fattore differenziale e viene integrato. Come fattore differenziale si sceglie una funzione che si sa integrare. Come fattore finito una funzione che derivando si semplifica: il polinomio davanti a eˣ, seno o coseno, oppure il logaritmo.",
      [
        ["formula", "Scrive ∫f·g′ dx = f·g − ∫f′·g dx."],
        [
          "ruoli",
          "Distingue fattore finito (derivato) e fattore differenziale (integrato).",
        ],
        [
          "scelta",
          "Dice che il fattore differenziale deve essere integrabile facilmente e il finito deve semplificarsi derivando.",
        ],
      ],
      [
        ["ipotesi", "Cita l’ipotesi: f e g derivabili con derivata continua."],
        [
          "casi",
          "Porta i casi tipici: polinomio come finito, logaritmo come finito.",
        ],
      ]
    ),
    explain(
      `${PARTI_DIMOSTRAZIONE}.dimostrazione`,
      "Dimostra la formula di integrazione per parti.",
      "Parto dalla derivata del prodotto: [f(x)g(x)]′ = f′(x)g(x) + f(x)g′(x). Isolo il secondo addendo: f(x)g′(x) = [f(x)g(x)]′ − f′(x)g(x). Integro i due membri e uso la linearità: ∫f g′ dx = ∫[f g]′ dx − ∫f′ g dx. Una primitiva di [f g]′ è f g, quindi ∫f g′ dx = f g − ∫f′ g dx.",
      [
        ["prodotto", "Scrive la derivata del prodotto f·g."],
        ["isola", "Isola f·g′ = (f·g)′ − f′·g."],
        ["integra", "Integra i due membri usando la linearità."],
        ["primitiva", "Osserva che una primitiva di (f·g)′ è f·g."],
      ],
      [
        [
          "costante",
          "Nota che la costante è compresa nell’integrale che resta.",
        ],
      ]
    ),
  ],
  lesson: [
    text(
      "Teorema. Siano f e g due funzioni derivabili, con derivata continua, in un intervallo. Allora vale la formula di integrazione per parti."
    ),
    formula("\\int f(x)\\,g'(x)\\,dx = f(x)\\,g(x) - \\int f'(x)\\,g(x)\\,dx"),
    text(
      "Il fattore f(x) si chiama fattore finito. Il fattore g′(x)dx si chiama fattore differenziale. Il fattore finito viene derivato, quello differenziale viene integrato."
    ),
    text("Dimostrazione. Parti dalla regola di derivazione del prodotto."),
    formula("[f(x)\\,g(x)]' = f'(x)\\,g(x) + f(x)\\,g'(x)"),
    text("Isola il secondo addendo, portando il primo a sinistra."),
    formula("f(x)\\,g'(x) = [f(x)\\,g(x)]' - f'(x)\\,g(x)"),
    text(
      "Integra i due membri. Per la linearità l’integrale della differenza è la differenza degli integrali. Una primitiva di [f · g]′ è f · g. Ottieni la formula."
    ),
    text(
      "Non serve aggiungere una costante dopo f · g: è già compresa nell’integrale indefinito che resta."
    ),
    text(
      "Come scegliere. Il fattore differenziale deve essere una funzione che sai integrare. Il fattore finito deve semplificarsi derivando. Polinomio per eˣ, sin x o cos x: finito il polinomio. Prodotti con ln x: finito il logaritmo."
    ),
  ],
  title: "La formula di integrazione per parti",
  unit: UNIT,
});

/**
 * An integral whose primitive has a known form with numbers to find, such as
 * eˣ(x² + ax + b). Each unknown is asked before the primitive.
 */
interface Patterned {
  readonly tex: string;
  readonly form: string;
  readonly unknowns: readonly (readonly [name: string, value: number])[];
  readonly pieces: readonly Piece[];
  readonly from?: Point;
}

const patternedIntegral = (entry: Patterned): Integral => ({
  from: entry.from,
  hint: [
    text("La primitiva ha questa forma. Trova prima i numeri indicati."),
    formula(`F(x) = ${entry.form} + c`),
  ],
  lead: entry.unknowns.map(([name, value]) => ask(`${name} =`, tidy(value))),
  pieces: entry.pieces,
  tex: entry.tex,
});

const partiDoppia = skill({
  contains: [[PARTI, 0.8]],
  example: {
    prompt: [formula("\\int x^{2}e^{3x}\\,dx")],
    steps: [
      [
        text(
          "Prima integrazione per parti: fattore finito x², fattore differenziale e³ˣ, che ha primitiva e³ˣ/3."
        ),
        formula(
          "\\frac{x^{2}e^{3x}}{3} - \\int 2x \\cdot \\frac{e^{3x}}{3}\\,dx = \\frac{x^{2}e^{3x}}{3} - \\frac{2}{3}\\int x\\,e^{3x}\\,dx"
        ),
      ],
      [
        text(
          "L’integrale rimasto si fa ancora per parti, con fattore finito x."
        ),
        formula(
          "\\int x\\,e^{3x}\\,dx = \\frac{x\\,e^{3x}}{3} - \\int \\frac{e^{3x}}{3}\\,dx = \\frac{x\\,e^{3x}}{3} - \\frac{e^{3x}}{9}"
        ),
      ],
      [
        text(
          "Sostituisci nel primo risultato. Attento al segno meno davanti alla parentesi."
        ),
        formula(
          "\\frac{x^{2}e^{3x}}{3} - \\frac{2}{3}\\left(\\frac{x\\,e^{3x}}{3} - \\frac{e^{3x}}{9}\\right) + c"
        ),
      ],
      [
        text("Raccogli e³ˣ."),
        formula(
          "e^{3x}\\left(\\frac{x^{2}}{3} - \\frac{2x}{9} + \\frac{2}{27}\\right) + c"
        ),
      ],
    ],
  },
  id: PARTI_DOPPIA,
  lesson: [
    text(
      "A volte dopo un’integrazione per parti il nuovo integrale è ancora un prodotto, ma più semplice. Allora integri per parti una seconda volta."
    ),
    text(
      "Succede con x² per eˣ, sin x o cos x. Ogni passaggio abbassa di 1 il grado del polinomio: da x² a 2x, da 2x a 2. Dopo due passaggi il polinomio è sparito."
    ),
    formula("\\int x^{2}e^{x}\\,dx = x^{2}e^{x} - \\int 2x\\,e^{x}\\,dx"),
    text("Il secondo integrale si fa per parti, con fattore finito 2x."),
    formula(
      "\\int 2x\\,e^{x}\\,dx = 2x\\,e^{x} - \\int 2e^{x}\\,dx = 2x\\,e^{x} - 2e^{x}"
    ),
    text(
      "Metti insieme. Il meno davanti al secondo integrale cambia tutti i suoi segni."
    ),
    formula(
      "\\int x^{2}e^{x}\\,dx = x^{2}e^{x} - 2x\\,e^{x} + 2e^{x} + c = e^{x}\\left(x^{2} - 2x + 2\\right) + c"
    ),
    text(
      "Tieni gli stessi ruoli nei due passaggi: il polinomio è sempre il fattore finito. L’errore tipico è perdere il segno meno quando sostituisci il secondo risultato."
    ),
    text(
      "Anche il quadrato di ln x chiede due passaggi. Fattore finito il quadrato del logaritmo, fattore differenziale 1. Resta l’integrale di 2 ln x, ancora per parti."
    ),
  ],
  needs: [PARTI],
  problems: integrals(
    (
      [
        {
          form: "e^{x}\\left(x^{2} + ax + b\\right)",
          pieces: [
            piece(1, "x^2*e^x", (value) => value ** 2 * Math.exp(value)),
            piece(-2, "x*e^x", (value) => value * Math.exp(value)),
            expOfX(2),
          ],
          tex: "x^{2}e^{x}",
          unknowns: [
            ["a", -2],
            ["b", 2],
          ],
        },
        {
          form: "e^{x}\\left(x^{2} + ax + b\\right)",
          pieces: [
            piece(1, "x^2*e^x", (value) => value ** 2 * Math.exp(value)),
            piece(-2, "x*e^x", (value) => value * Math.exp(value)),
            expOfX(3),
          ],
          tex: "\\left(x^{2} + 1\\right)e^{x}",
          unknowns: [
            ["a", -2],
            ["b", 3],
          ],
        },
        {
          form: "e^{x}\\left(x^{2} + ax + b\\right)",
          pieces: [
            piece(1, "x^2*e^x", (value) => value ** 2 * Math.exp(value)),
            piece(-4, "x*e^x", (value) => value * Math.exp(value)),
            expOfX(4),
          ],
          tex: "\\left(x^{2} - 2x\\right)e^{x}",
          unknowns: [
            ["a", -4],
            ["b", 4],
          ],
        },
        {
          form: "-e^{-x}\\left(x^{2} + ax + b\\right)",
          pieces: [
            piece(-1, "x^2*e^(-x)", (value) => value ** 2 * Math.exp(-value)),
            piece(-2, "x*e^(-x)", (value) => value * Math.exp(-value)),
            piece(-2, "e^(-x)", (value) => Math.exp(-value)),
          ],
          tex: "x^{2}e^{-x}",
          unknowns: [
            ["a", 2],
            ["b", 2],
          ],
        },
        {
          form: "-x^{2}\\cos x + a\\,x\\sin x + b\\cos x",
          pieces: [
            piece(-1, "x^2*cos(x)", (value) => value ** 2 * Math.cos(value)),
            piece(2, "x*sin(x)", (value) => value * Math.sin(value)),
            cosOfX(2),
          ],
          tex: "x^{2}\\sin x",
          unknowns: [
            ["a", 2],
            ["b", 2],
          ],
        },
        {
          form: "x^{2}\\sin x + a\\,x\\cos x + b\\sin x",
          pieces: [
            piece(1, "x^2*sin(x)", (value) => value ** 2 * Math.sin(value)),
            piece(2, "x*cos(x)", (value) => value * Math.cos(value)),
            sinOfX(-2),
          ],
          tex: "x^{2}\\cos x",
          unknowns: [
            ["a", 2],
            ["b", -2],
          ],
        },
        {
          form: "e^{2x}\\left(\\frac{x^{2}}{2} + ax + b\\right)",
          pieces: [
            piece(
              1 / 2,
              "x^2*e^(2*x)",
              (value) => value ** 2 * Math.exp(2 * value)
            ),
            piece(-1 / 2, "x*e^(2*x)", (value) => value * Math.exp(2 * value)),
            piece(1 / 4, "e^(2*x)", (value) => Math.exp(2 * value)),
          ],
          tex: "x^{2}e^{2x}",
          unknowns: [
            ["a", -1 / 2],
            ["b", 1 / 4],
          ],
        },
        {
          form: "x\\ln^{2} x + a\\,x\\ln x + bx",
          from: ONE,
          pieces: [
            piece(1, "x*ln(x)^2", (value) => value * Math.log(value) ** 2),
            piece(-2, "x*ln(x)", (value) => value * Math.log(value)),
            powerPiece(2, 1),
          ],
          tex: "\\ln^{2} x",
          unknowns: [
            ["a", -2],
            ["b", 2],
          ],
        },
        {
          form: "e^{\\frac{x}{2}}\\left(2x^{2} + ax + b\\right)",
          pieces: [
            piece(
              2,
              "x^2*e^(x/2)",
              (value) => value ** 2 * Math.exp(value / 2)
            ),
            piece(-8, "x*e^(x/2)", (value) => value * Math.exp(value / 2)),
            piece(16, "e^(x/2)", (value) => Math.exp(value / 2)),
          ],
          tex: "x^{2}e^{\\frac{x}{2}}",
          unknowns: [
            ["a", -8],
            ["b", 16],
          ],
        },
        {
          form: "\\frac{x^{2}}{2}\\sin 2x + a\\,x\\cos 2x + b\\sin 2x",
          pieces: [
            piece(
              1 / 2,
              "x^2*sin(2*x)",
              (value) => value ** 2 * Math.sin(2 * value)
            ),
            piece(1 / 2, "x*cos(2*x)", (value) => value * Math.cos(2 * value)),
            piece(-1 / 4, "sin(2*x)", (value) => Math.sin(2 * value)),
          ],
          tex: "x^{2}\\cos 2x",
          unknowns: [
            ["a", 1 / 2],
            ["b", -1 / 4],
          ],
        },
        {
          form: "\\frac{x^{2}}{2}\\left(\\ln^{2} x + a\\ln x + b\\right)",
          from: ONE,
          pieces: [
            piece(
              1 / 2,
              "x^2*ln(x)^2",
              (value) => value ** 2 * Math.log(value) ** 2
            ),
            piece(-1 / 2, "x^2*ln(x)", (value) => value ** 2 * Math.log(value)),
            powerPiece(1 / 4, 2),
          ],
          tex: "x\\ln^{2} x",
          unknowns: [
            ["a", -1],
            ["b", 1 / 2],
          ],
        },
        {
          form: "-\\left(x^{2} + 3x\\right)\\cos x + (ax + b)\\sin x + d\\cos x",
          pieces: [
            piece(
              -1,
              "(x^2 + 3*x)*cos(x)",
              (value) => (value ** 2 + 3 * value) * Math.cos(value)
            ),
            piece(
              1,
              "(2*x + 3)*sin(x)",
              (value) => (2 * value + 3) * Math.sin(value)
            ),
            cosOfX(2),
          ],
          tex: "\\left(x^{2} + 3x\\right)\\sin x",
          unknowns: [
            ["a", 2],
            ["b", 3],
            ["d", 2],
          ],
        },
        {
          form: "e^{x}\\left(x^{3} + ax^{2} + bx + d\\right)",
          pieces: [
            piece(1, "x^3*e^x", (value) => value ** 3 * Math.exp(value)),
            piece(-3, "x^2*e^x", (value) => value ** 2 * Math.exp(value)),
            piece(6, "x*e^x", (value) => value * Math.exp(value)),
            expOfX(-6),
          ],
          tex: "x^{3}e^{x}",
          unknowns: [
            ["a", -3],
            ["b", 6],
            ["d", -6],
          ],
        },
      ] as const
    ).map(patternedIntegral)
  ),
  title: "Per parti due volte",
  unit: UNIT,
});

/** A whole coefficient in front of a letter: 1 is not written, −1 is a minus. */
const unitTex = (size: number): string => {
  if (size === 1) {
    return "";
  }

  return size === -1 ? "-" : String(size);
};

/**
 * The recursive integral of e^(rate·x) times sin or cos of speed·x. The
 * primitive is e^(rate·x)·(A sin + B cos), with A and B computed here.
 */
const wave = (rate: number, speed: number, kind: "sin" | "cos"): Patterned => {
  const total = rate ** 2 + speed ** 2;
  const onSine = kind === "sin" ? rate / total : speed / total;
  const onCosine = kind === "sin" ? -speed / total : rate / total;
  const growthTex = `e^{${unitTex(rate)}x}`;
  const angleTex = `${unitTex(speed)}x`;
  const growth = rate === 1 ? "e^x" : `e^(${rate}*x)`;
  const angle = speed === 1 ? "x" : `${speed}*x`;

  return {
    form: `${growthTex}\\left(A\\sin ${angleTex} + B\\cos ${angleTex}\\right)`,
    pieces: [
      piece(
        onSine,
        `${growth}*sin(${angle})`,
        (value) => Math.exp(rate * value) * Math.sin(speed * value)
      ),
      piece(
        onCosine,
        `${growth}*cos(${angle})`,
        (value) => Math.exp(rate * value) * Math.cos(speed * value)
      ),
    ],
    tex: `${growthTex}\\${kind} ${angleTex}`,
    unknowns: [
      ["A", onSine],
      ["B", onCosine],
    ],
  };
};

const ricorsivi = skill({
  contains: [[PARTI, 0.5]],
  example: {
    prompt: [formula("I = \\int e^{x}\\cos 2x\\,dx")],
    steps: [
      [
        text(
          "Per parti con fattore finito cos 2x e fattore differenziale eˣ. La derivata di cos 2x è −2 sin 2x."
        ),
        formula("I = e^{x}\\cos 2x + 2\\int e^{x}\\sin 2x\\,dx"),
      ],
      [
        text(
          "Ancora per parti, con gli stessi ruoli: fattore finito sin 2x. Ricompare l’integrale di partenza I."
        ),
        formula("\\int e^{x}\\sin 2x\\,dx = e^{x}\\sin 2x - 2I"),
      ],
      [
        text("Sostituisci. Ottieni un’equazione nell’incognita I."),
        formula("I = e^{x}\\cos 2x + 2e^{x}\\sin 2x - 4I"),
      ],
      [
        text("Porta 4I a sinistra, dividi per 5 e aggiungi la costante."),
        formula("I = \\frac{e^{x}\\left(2\\sin 2x + \\cos 2x\\right)}{5} + c"),
      ],
    ],
  },
  id: RICORSIVI,
  lesson: [
    text(
      "In alcuni integrali, dopo due integrazioni per parti, ricompare l’integrale di partenza. Non è un vicolo cieco: l’integrale diventa l’incognita di un’equazione."
    ),
    text(
      "Esempio. Chiama I l’integrale di eˣ · sin x. Prima volta: fattore finito sin x, fattore differenziale eˣ."
    ),
    formula("I = e^{x}\\sin x - \\int e^{x}\\cos x\\,dx"),
    text(
      "Seconda volta, con gli stessi ruoli: fattore finito cos x, la cui derivata è −sin x."
    ),
    formula(
      "\\int e^{x}\\cos x\\,dx = e^{x}\\cos x + \\int e^{x}\\sin x\\,dx = e^{x}\\cos x + I"
    ),
    text("Sostituisci e risolvi l’equazione rispetto a I."),
    formula(
      "I = e^{x}\\sin x - e^{x}\\cos x - I \\quad\\Rightarrow\\quad I = \\frac{e^{x}(\\sin x - \\cos x)}{2} + c"
    ),
    text(
      "Tieni gli stessi ruoli nei due passaggi. Se la seconda volta li scambi, torni al punto di partenza e ottieni 0 = 0. La costante c si aggiunge alla fine."
    ),
    text(
      "Lo stesso metodo vale per il quadrato del seno. Per parti con sin x · sin x ottieni −sin x cos x più l’integrale di cos²x. Poi scrivi cos²x = 1 − sin²x: ricompare I, e 2I = x − sin x cos x."
    ),
  ],
  needs: [PARTI_DOPPIA, "mat.g.relazione-fondamentale"],
  problems: integrals(
    [
      wave(1, 1, "sin"),
      wave(1, 1, "cos"),
      {
        form: "ax + b\\sin x\\cos x",
        pieces: [
          powerPiece(1 / 2, 1),
          piece(
            -1 / 2,
            "sin(x)*cos(x)",
            (value) => Math.sin(value) * Math.cos(value)
          ),
        ],
        tex: "\\sin^{2} x",
        unknowns: [
          ["a", 1 / 2],
          ["b", -1 / 2],
        ],
      } satisfies Patterned,
      {
        form: "ax + b\\sin x\\cos x",
        pieces: [
          powerPiece(1 / 2, 1),
          piece(
            1 / 2,
            "sin(x)*cos(x)",
            (value) => Math.sin(value) * Math.cos(value)
          ),
        ],
        tex: "\\cos^{2} x",
        unknowns: [
          ["a", 1 / 2],
          ["b", 1 / 2],
        ],
      } satisfies Patterned,
      wave(-1, 1, "sin"),
      wave(2, 1, "cos"),
      wave(1, 2, "sin"),
      wave(2, 2, "sin"),
      wave(-1, 2, "cos"),
      wave(3, 1, "sin"),
      wave(1, 3, "cos"),
      wave(3, 4, "cos"),
      {
        form: "x\\left[A\\sin(\\ln x) + B\\cos(\\ln x)\\right]",
        from: ONE,
        pieces: [
          piece(
            1 / 2,
            "x*sin(ln(x))",
            (value) => value * Math.sin(Math.log(value))
          ),
          piece(
            -1 / 2,
            "x*cos(ln(x))",
            (value) => value * Math.cos(Math.log(value))
          ),
        ],
        tex: "\\sin(\\ln x)",
        unknowns: [
          ["A", 1 / 2],
          ["B", -1 / 2],
        ],
      } satisfies Patterned,
      {
        form: "x\\left[A\\sin(\\ln x) + B\\cos(\\ln x)\\right]",
        from: ONE,
        pieces: [
          piece(
            1 / 2,
            "x*sin(ln(x))",
            (value) => value * Math.sin(Math.log(value))
          ),
          piece(
            1 / 2,
            "x*cos(ln(x))",
            (value) => value * Math.cos(Math.log(value))
          ),
        ],
        tex: "\\cos(\\ln x)",
        unknowns: [
          ["A", 1 / 2],
          ["B", 1 / 2],
        ],
      } satisfies Patterned,
    ].map(patternedIntegral)
  ),
  title: "Integrali ricorsivi",
  unit: UNIT,
});

const scaledPoly = (
  size: number,
  coefficients: readonly number[]
): readonly number[] => coefficients.map((entry) => size * entry);

/** The piece `size · ln|polynomial|`. */
const logOfPoly = (size: number, coefficients: readonly number[]): Piece =>
  lnAbs(size, polyPlain(coefficients), (value) => polyAt(coefficients, value));

const polyPieces = (coefficients: readonly number[]): readonly Piece[] =>
  polyPowers(coefficients).map(integrated);

const ratioTex = (top: readonly number[], bottomTex: string): string =>
  `\\frac{${polyTex(top)}}{${bottomTex}}`;

const quotientStep = (coefficients: readonly number[]): StepSpec =>
  askFormula("Quoziente Q(x) =", polyPlain(coefficients));

/**
 * A fraction whose numerator is built backwards as quotient · divisor + rest.
 * The rest is a number, or a multiple of x over a divisor x² + q, so that the
 * fraction left after the division is a multiple of f′/f.
 */
interface Division {
  readonly quotient: readonly number[];
  readonly rest: readonly number[];
  readonly divisor: readonly number[];
}

const divisionIntegral = (entry: Division): Integral => {
  const [lead = 0] = entry.rest;
  const [first = 1] = entry.divisor;

  return {
    lead: [
      quotientStep(entry.quotient),
      entry.rest.length === 1
        ? ask("Resto R =", lead)
        : askFormula("Resto R(x) =", polyPlain(entry.rest)),
    ],
    pieces: [
      ...polyPieces(entry.quotient),
      logOfPoly(lead / ((entry.divisor.length - 1) * first), entry.divisor),
    ],
    tex: ratioTex(
      polyPlus(polyTimes(entry.quotient, entry.divisor), entry.rest),
      polyTex(entry.divisor)
    ),
  };
};

const fratteDivisione = skill({
  contains: [
    [COMPOSTE_LOGARITMO, 0.4],
    [POLINOMI, 0.4],
  ],
  example: {
    prompt: [formula("\\int \\frac{x^{2} + 5x + 7}{x + 3}\\,dx")],
    steps: [
      [
        text(
          "Il numeratore ha grado 2, il denominatore grado 1: prima dividi. Il quoziente è x + 2, il resto è 1."
        ),
        formula("x^{2} + 5x + 7 = (x + 3)(x + 2) + 1"),
      ],
      [
        text("Riscrivi la frazione come quoziente più resto fratto divisore."),
        formula("\\frac{x^{2} + 5x + 7}{x + 3} = x + 2 + \\frac{1}{x + 3}"),
      ],
      [
        text(
          "Integra: il polinomio con le potenze, la frazione con il logaritmo."
        ),
        formula("\\frac{x^{2}}{2} + 2x + \\ln|x + 3| + c"),
      ],
    ],
  },
  id: FRATTE_DIVISIONE,
  lesson: [
    text(
      "Una funzione razionale fratta è un polinomio N(x) diviso un polinomio D(x). Prima domanda da farti: il grado del numeratore è maggiore o uguale a quello del denominatore?"
    ),
    text(
      "Se sì, il primo passo è sempre la divisione tra polinomi. Trovi un quoziente Q(x) e un resto R(x), con il resto di grado minore del divisore."
    ),
    formula("N(x) = D(x) \\cdot Q(x) + R(x)"),
    text(
      "Dividendo tutto per D(x), la frazione diventa un polinomio più una frazione più semplice."
    ),
    formula("\\frac{N(x)}{D(x)} = Q(x) + \\frac{R(x)}{D(x)}"),
    text(
      "Il quoziente è un polinomio e si integra termine per termine. Con un denominatore di primo grado il resto è un numero, e la frazione che resta si integra con il logaritmo."
    ),
    formula(
      "\\int \\frac{x + 3}{x + 1}\\,dx = \\int \\left(1 + \\frac{2}{x + 1}\\right)dx = x + 2\\ln|x + 1| + c"
    ),
    text(
      "Se il denominatore è mx + q, ricorda il coefficiente: l’integrale di 1/(mx + q) è ln|mx + q| diviso m."
    ),
    text(
      "L’errore tipico è cercare un logaritmo senza dividere prima. La regola f′/f vale solo se al numeratore c’è proprio la derivata del denominatore, a meno di un numero."
    ),
  ],
  needs: [COMPOSTE_LOGARITMO, "mat.f.divisione-polinomi"],
  problems: integrals(
    (
      [
        { divisor: [1, 1], quotient: [1], rest: [2] },
        { divisor: [1, 2], quotient: [2], rest: [1] },
        { divisor: [1, 1], quotient: [1], rest: [-1] },
        { divisor: [1, 1], quotient: [1, -1], rest: [1] },
        { divisor: [1, 1], quotient: [1, 2], rest: [3] },
        { divisor: [2, 1], quotient: [2], rest: [1] },
        { divisor: [1, 2], quotient: [1, -6], rest: [13] },
        { divisor: [1, 1], quotient: [2, -1], rest: [2] },
        { divisor: [1, 1], quotient: [1, -1, 1], rest: [-1] },
        { divisor: [1, 0, 1], quotient: [1, 0], rest: [-1, 0] },
        { divisor: [2, 1], quotient: [2, -1], rest: [2] },
        { divisor: [1, 2], quotient: [1, 0, 1], rest: [1] },
        { divisor: [1, 0, 1], quotient: [1, 1], rest: [2, 0] },
        { divisor: [1, 0, 4], quotient: [2, 0], rest: [-9, 0] },
      ] as const
    ).map(divisionIntegral)
  ),
  title: "Razionali fratte: la divisione",
  unit: UNIT,
});

/**
 * A fraction with two distinct linear factors below, built backwards from
 * its decomposition A / first + B / second (plus a quotient, if any).
 */
interface TwoFactors {
  readonly first: readonly [slope: number, shift: number];
  readonly second: readonly [slope: number, shift: number];
  readonly a: number;
  readonly b: number;
  readonly quotient?: readonly number[];
}

const twoFactorsIntegral = (entry: TwoFactors): Integral => {
  const divisor = polyTimes(entry.first, entry.second);

  const rest = polyPlus(
    scaledPoly(entry.a, entry.second),
    scaledPoly(entry.b, entry.first)
  );

  const quotient = entry.quotient ?? [0];

  return {
    from: entry.first[1] === 0 || entry.second[1] === 0 ? ONE : ZERO,
    lead: [
      ...(entry.quotient === undefined ? [] : [quotientStep(entry.quotient)]),
      ask(`A (sopra ${polyText(entry.first)})`, entry.a),
      ask(`B (sopra ${polyText(entry.second)})`, entry.b),
    ],
    pieces: [
      ...polyPieces(quotient),
      logOfPoly(entry.a / entry.first[0], entry.first),
      logOfPoly(entry.b / entry.second[0], entry.second),
    ],
    tex: ratioTex(
      polyPlus(polyTimes(quotient, divisor), rest),
      polyTex(divisor)
    ),
  };
};

const fratteDeltaPositivo = skill({
  contains: [[FRATTE_DIVISIONE, 0.4]],
  example: {
    prompt: [formula("\\int \\frac{3x + 7}{x^{2} + 5x + 6}\\,dx")],
    steps: [
      [
        text(
          "Il discriminante del denominatore è 25 − 24 = 1, positivo. Gli zeri sono −2 e −3: scomponi."
        ),
        formula("x^{2} + 5x + 6 = (x + 2)(x + 3)"),
      ],
      [
        text(
          "Scrivi la frazione come somma di due fratti semplici e togli i denominatori."
        ),
        formula(
          "\\frac{3x + 7}{(x + 2)(x + 3)} = \\frac{A}{x + 2} + \\frac{B}{x + 3} \\quad\\Rightarrow\\quad 3x + 7 = A(x + 3) + B(x + 2)"
        ),
      ],
      [
        text("Sostituisci gli zeri. Con x = −2 trovi A, con x = −3 trovi B."),
        formula("1 = A, \\qquad -2 = -B \\quad\\Rightarrow\\quad B = 2"),
      ],
      [
        text("Integra i due fratti semplici."),
        formula("\\ln|x + 2| + 2\\ln|x + 3| + c"),
      ],
    ],
  },
  id: DELTA_POSITIVO,
  lesson: [
    text(
      "Ora il denominatore è di secondo grado e il numeratore ha grado minore. Se non è così, prima dividi. Poi guarda il discriminante del denominatore: decide il metodo."
    ),
    text(
      "Con discriminante positivo il denominatore ha due zeri distinti x₁ e x₂ e si scompone in due fattori di primo grado."
    ),
    formula("ax^{2} + bx + c = a(x - x_{1})(x - x_{2})"),
    text(
      "La frazione si scrive allora come somma di due fratti semplici, con due numeri A e B da trovare."
    ),
    formula(
      "\\frac{px + q}{(x - x_{1})(x - x_{2})} = \\frac{A}{x - x_{1}} + \\frac{B}{x - x_{2}}"
    ),
    text(
      "Per trovare A e B moltiplica i due membri per il denominatore comune. Ottieni un’uguaglianza tra polinomi che vale per ogni x. Sostituisci x = x₁ e poi x = x₂: ogni volta un addendo si annulla."
    ),
    formula(
      "\\frac{1}{(x + 1)(x + 2)} = \\frac{A}{x + 1} + \\frac{B}{x + 2} \\quad\\Rightarrow\\quad 1 = A(x + 2) + B(x + 1)"
    ),
    text(
      "Qui x = −1 dà A = 1 e x = −2 dà B = −1. Ogni fratto semplice si integra con il logaritmo: il risultato è ln|x + 1| − ln|x + 2| + c."
    ),
    text(
      "Scrivi sempre il valore assoluto, abs(...) nella risposta: i fattori cambiano segno. Con un fattore come 2x + 1 ricorda di dividere per 2 il logaritmo."
    ),
  ],
  needs: [FRATTE_DIVISIONE, "mat.s.scomposizione"],
  problems: integrals(
    (
      [
        { a: 1, b: -1, first: [1, 1], second: [1, 2] },
        { a: 1, b: -1, first: [1, 0], second: [1, 1] },
        { a: 1, b: 1, first: [1, 1], second: [1, 3] },
        { a: 2, b: 1, first: [1, 2], second: [1, 3] },
        { a: 1, b: -1, first: [1, 0], second: [1, 3] },
        { a: 3, b: -2, first: [1, 1], second: [1, 4] },
        { a: 2, b: 3, first: [1, 0], second: [1, 2] },
        { a: 1, b: 2, first: [1, 1], second: [1, -4] },
        { a: -1, b: 4, first: [1, 1], second: [1, 2] },
        { a: 3, b: 1, first: [1, 2], second: [1, -5] },
        { a: 4, b: -1, first: [2, 1], second: [1, 2] },
        { a: 3, b: 2, first: [3, 1], second: [1, 1] },
        { a: 1, b: -4, first: [1, 1], second: [1, 2], quotient: [1] },
        { a: 1, b: 2, first: [1, 1], second: [1, 2], quotient: [1, 0] },
      ] as const
    ).map(twoFactorsIntegral)
  ),
  title: "Razionali fratte: discriminante positivo",
  unit: UNIT,
});

/**
 * A fraction over the square of slope·x + shift, built backwards from its
 * decomposition A / (…) + B / (…)². `open` shows the square expanded.
 */
interface DoubleFactor {
  readonly slope: number;
  readonly shift: number;
  readonly a: number;
  readonly b: number;
  readonly quotient?: readonly number[];
  readonly open?: boolean;
  readonly point?: Point;
}

const doubleFactorIntegral = (entry: DoubleFactor): Integral => {
  const factor = [entry.slope, entry.shift];
  const square = polyTimes(factor, factor);
  const rest = polyPlus(scaledPoly(entry.a, factor), [entry.b]);
  const quotient = entry.quotient ?? [0];
  const plain = entry.a === 0 && entry.quotient === undefined;

  return {
    lead: plain
      ? []
      : [
          ...(entry.quotient === undefined
            ? []
            : [quotientStep(entry.quotient)]),
          ask(`A (sopra ${polyText(factor)})`, entry.a),
          ask(`B (sopra (${polyText(factor)})²)`, entry.b),
        ],
    pieces: [
      ...polyPieces(quotient),
      logOfPoly(entry.a / entry.slope, factor),
      piece(
        -entry.b / entry.slope,
        "",
        (value) => 1 / polyAt(factor, value),
        `(${polyPlain(factor)})`
      ),
    ],
    point: entry.point,
    tex: ratioTex(
      polyPlus(polyTimes(quotient, square), rest),
      entry.open === true ? polyTex(square) : `(${polyTex(factor)})^{2}`
    ),
  };
};

const fratteDeltaZero = skill({
  contains: [[COMPOSTE_POTENZA, 0.4]],
  example: {
    prompt: [formula("\\int \\frac{2x + 7}{x^{2} + 6x + 9}\\,dx")],
    steps: [
      [
        text(
          "Il discriminante del denominatore è 36 − 36 = 0. Il denominatore è il quadrato di un binomio."
        ),
        formula("x^{2} + 6x + 9 = (x + 3)^{2}"),
      ],
      [
        text("Scrivi i due fratti semplici e togli i denominatori."),
        formula(
          "\\frac{2x + 7}{(x + 3)^{2}} = \\frac{A}{x + 3} + \\frac{B}{(x + 3)^{2}} \\quad\\Rightarrow\\quad 2x + 7 = A(x + 3) + B"
        ),
      ],
      [
        text(
          "Confronta i coefficienti. Quello di x dà A = 2. Il termine noto dà 3A + B = 7, quindi B = 1."
        ),
        formula("A = 2, \\qquad B = 1"),
      ],
      [
        text(
          "Integra: il primo fratto dà un logaritmo, il secondo è una potenza con esponente −2."
        ),
        formula("2\\ln|x + 3| - \\frac{1}{x + 3} + c"),
      ],
    ],
  },
  id: DELTA_ZERO,
  lesson: [
    text(
      "Con discriminante nullo il denominatore ha un solo zero x₁, contato due volte. Il denominatore è un quadrato."
    ),
    formula("ax^{2} + bx + c = a(x - x_{1})^{2}"),
    text(
      "Caso più semplice: al numeratore c’è solo un numero. È una potenza con esponente −2 di una funzione di primo grado, che sai già integrare."
    ),
    formula("\\int \\frac{1}{(x + 1)^{2}}\\,dx = -\\frac{1}{x + 1} + c"),
    text(
      "Se al numeratore c’è anche la x, scomponi in due fratti semplici: uno con il fattore, uno con il suo quadrato."
    ),
    formula(
      "\\frac{px + q}{(x - x_{1})^{2}} = \\frac{A}{x - x_{1}} + \\frac{B}{(x - x_{1})^{2}}"
    ),
    text(
      "Togli i denominatori: px + q = A(x − x₁) + B. Il coefficiente di x dà subito A = p. Poi sostituisci x = x₁ e trovi B."
    ),
    text(
      "Il primo fratto dà A · ln|x − x₁|. Il secondo dà −B/(x − x₁). L’errore tipico è scrivere un logaritmo anche per il secondo fratto."
    ),
    text(
      "Con un fattore come 2x + 1 dividi per 2 in tutti e due gli integrali: è la derivata della funzione interna."
    ),
  ],
  needs: [DELTA_POSITIVO, COMPOSTE_POTENZA, "mat.f.quadrato-binomio"],
  problems: integrals(
    (
      [
        { a: 0, b: 1, point: ONE, shift: 1, slope: 1 },
        { a: 0, b: 3, point: ONE, shift: 2, slope: 1 },
        { a: 0, b: 1, open: true, point: spot(2), shift: 2, slope: 1 },
        { a: 0, b: 4, open: true, point: ONE, shift: 1, slope: 2 },
        { a: 1, b: 2, shift: 1, slope: 1 },
        { a: 2, b: -1, open: true, shift: 1, slope: 1 },
        { a: 1, b: -2, open: true, shift: 2, slope: 1 },
        { a: 3, b: 1, open: true, shift: 3, slope: 1 },
        { a: 2, b: -5, open: true, shift: 2, slope: 1 },
        { a: 2, b: 3, open: true, shift: 1, slope: 2 },
        { a: 2, b: -1, open: true, shift: 1, slope: 3 },
        { a: -2, b: 1, quotient: [1], shift: 1, slope: 1 },
        { a: 1, b: -1, quotient: [1], shift: 2, slope: 1 },
        { a: 3, b: -1, open: true, quotient: [1, -2], shift: 1, slope: 1 },
      ] as const
    ).map(doubleFactorIntegral)
  ),
  title: "Razionali fratte: discriminante nullo",
  unit: UNIT,
});

/**
 * A fraction over (x + h)² + a², which has no real zero, with numerator
 * m·x + n (plus a quotient, if any). The primitive is a logarithm, when
 * m is not zero, plus an arctangent.
 */
interface NoZeros {
  readonly h: number;
  readonly a: number;
  readonly m: number;
  readonly n: number;
  readonly quotient?: readonly number[];
}

const noZerosIntegral = (entry: NoZeros): Integral => {
  const divisor = [1, 2 * entry.h, entry.h ** 2 + entry.a ** 2];
  const moved = [1, entry.h];
  const quotient = entry.quotient ?? [0];
  const onArc = (entry.n - entry.m * entry.h) / entry.a;

  const angle =
    entry.a === 1 ? polyPlain(moved) : `(${polyPlain(moved)})/${entry.a}`;

  const angleTex =
    entry.a === 1
      ? `(${polyTex(moved)})`
      : `\\frac{${polyTex(moved)}}{${entry.a}}`;

  const arc = `q\\arctan${entry.h === 0 && entry.a === 1 ? " x" : angleTex}`;
  const write = text("Scrivi l’arcotangente come arctan(...).");

  const logPart =
    entry.m === 0
      ? []
      : [
          lnOf(entry.m / 2, polyPlain(divisor), (value) =>
            polyAt(divisor, value)
          ),
        ];

  const squareSteps =
    entry.m === 0 && entry.h !== 0
      ? [ask("h =", entry.h), ask("k =", entry.a ** 2)]
      : [];

  const squareHint =
    entry.m === 0 && entry.h !== 0
      ? [formula(`${polyTex(divisor)} = (x + h)^{2} + k`)]
      : [];

  const patternHint =
    entry.m === 0
      ? []
      : [
          formula(
            `F(x) = Q(x) + p\\ln\\left(${polyTex(divisor)}\\right) + ${arc} + c`.replace(
              "Q(x) + ",
              entry.quotient === undefined ? "" : "Q(x) + "
            )
          ),
        ];

  const arcHint =
    entry.m === 0 && entry.h === 0
      ? [
          formula(
            `F(x) = ${entry.quotient === undefined ? "" : "Q(x) + "}${arc} + c`
          ),
        ]
      : [];

  return {
    from: spot(-entry.h),
    hint: [write, ...squareHint, ...patternHint, ...arcHint],
    lead: [
      ...(entry.quotient === undefined ? [] : [quotientStep(entry.quotient)]),
      ...squareSteps,
      ...(entry.m === 0 ? [] : [ask("p =", tidy(entry.m / 2))]),
      ...(entry.m !== 0 || entry.h === 0 ? [ask("q =", tidy(onArc))] : []),
    ],
    pieces: [
      ...polyPieces(quotient),
      ...logPart,
      piece(onArc, `atan(${angle})`, (value) =>
        Math.atan((value + entry.h) / entry.a)
      ),
    ],
    tex: ratioTex(
      polyPlus(polyTimes(quotient, divisor), [entry.m, entry.n]),
      polyTex(divisor)
    ),
  };
};

const fratteDeltaNegativo = skill({
  contains: [[COMPOSTE_LOGARITMO, 0.4]],
  example: {
    prompt: [formula("\\int \\frac{2x + 5}{x^{2} + 4x + 13}\\,dx")],
    steps: [
      [
        text(
          "Il discriminante è 16 − 52, negativo. La derivata del denominatore è 2x + 4: spezza il numeratore."
        ),
        formula("2x + 5 = (2x + 4) + 1"),
      ],
      [
        text("Il primo pezzo è f′ fratto f e dà un logaritmo."),
        formula(
          "\\int \\frac{2x + 4}{x^{2} + 4x + 13}\\,dx = \\ln\\left(x^{2} + 4x + 13\\right)"
        ),
      ],
      [
        text("Per il secondo pezzo completa il quadrato al denominatore."),
        formula("x^{2} + 4x + 13 = (x + 2)^{2} + 9 = (x + 2)^{2} + 3^{2}"),
      ],
      [
        text(
          "Usa la formula dell’arcotangente con a = 3 e somma i due risultati."
        ),
        formula(
          "\\ln\\left(x^{2} + 4x + 13\\right) + \\frac{1}{3}\\arctan\\frac{x + 2}{3} + c"
        ),
      ],
    ],
  },
  id: DELTA_NEGATIVO,
  lesson: [
    text(
      "Serve una funzione nuova. L’arcotangente di x, scritta arctan x, è l’angolo compreso tra −π/2 e π/2 che ha tangente x. Esempi: arctan 0 = 0 e arctan 1 = π/4."
    ),
    text(
      "Fatto da ricordare: la derivata di arctan x è 1/(1 + x²). Letto al contrario dà un integrale fondamentale."
    ),
    formula("\\int \\frac{1}{x^{2} + 1}\\,dx = \\arctan x + c"),
    text(
      "Con discriminante negativo il denominatore non ha zeri e non si scompone. Lo scrivi come un quadrato più un numero positivo: si chiama completare il quadrato."
    ),
    formula("x^{2} + 2x + 5 = (x + 1)^{2} + 4 = (x + 1)^{2} + 2^{2}"),
    text(
      "Per un denominatore di questa forma vale la formula generale, con a > 0."
    ),
    formula(
      "\\int \\frac{1}{(x + h)^{2} + a^{2}}\\,dx = \\frac{1}{a}\\arctan\\frac{x + h}{a} + c"
    ),
    text(
      "Se al numeratore c’è anche la x, spezzalo in due. Un pezzo è un multiplo della derivata del denominatore e dà un logaritmo. L’altro pezzo è un numero e dà un’arcotangente."
    ),
    text(
      "Il denominatore è sempre positivo: nel logaritmo il valore assoluto non serve. L’errore tipico è dimenticare il fattore 1/a davanti all’arcotangente."
    ),
  ],
  needs: [DELTA_ZERO, COMPOSTE_LOGARITMO, "mat.s.discriminante"],
  problems: integrals(
    (
      [
        { a: 1, h: 0, m: 0, n: 1 },
        { a: 2, h: 0, m: 0, n: 1 },
        { a: 3, h: 0, m: 0, n: 6 },
        { a: 1, h: 1, m: 0, n: 1 },
        { a: 2, h: 1, m: 0, n: 2 },
        { a: 3, h: 3, m: 0, n: 3 },
        { a: 3, h: -2, m: 0, n: 1 },
        { a: 1, h: 0, m: 0, n: -1, quotient: [1] },
        { a: 1, h: 1, m: 2, n: 3 },
        { a: 2, h: 1, m: 1, n: 3 },
        { a: 3, h: 1, m: 1, n: 0 },
        { a: 2, h: -1, m: 2, n: -1 },
        { a: 2, h: 2, m: 4, n: 1 },
        { a: 1, h: 1, m: 0, n: -2, quotient: [1] },
      ] as const
    ).map(noZerosIntegral)
  ),
  title: "Razionali fratte: discriminante negativo",
  unit: UNIT,
});

const sceltaMetodo = skill({
  contains: [
    [COMPOSTE_LOGARITMO, 0.3],
    [COMPOSTE_ESPONENZIALE, 0.3],
    [PARTI, 0.4],
    [SOSTITUZIONE_RADICI, 0.3],
    [DELTA_POSITIVO, 0.3],
    [DELTA_ZERO, 0.3],
    [DELTA_NEGATIVO, 0.4],
    [RICORSIVI, 0.3],
  ],
  example: {
    prompt: [
      text(
        "Tre integrali che si assomigliano. Per ognuno serve un metodo diverso."
      ),
      formula(
        "\\int \\frac{x}{x^{2} + 9}\\,dx \\qquad \\int \\frac{1}{x^{2} + 9}\\,dx \\qquad \\int \\frac{x^{2}}{x^{2} + 9}\\,dx"
      ),
    ],
    steps: [
      [
        text(
          "Nel primo il numeratore è la derivata del denominatore, a meno del fattore 2: logaritmo."
        ),
        formula("\\frac{1}{2}\\ln\\left(x^{2} + 9\\right) + c"),
      ],
      [
        text(
          "Nel secondo il numeratore è un numero e il denominatore non ha zeri: arcotangente con a = 3."
        ),
        formula("\\frac{1}{3}\\arctan\\frac{x}{3} + c"),
      ],
      [
        text(
          "Nel terzo i gradi sono uguali: prima la divisione. Poi usi il risultato del secondo."
        ),
        formula(
          "\\frac{x^{2}}{x^{2} + 9} = 1 - \\frac{9}{x^{2} + 9} \\quad\\Rightarrow\\quad x - 3\\arctan\\frac{x}{3} + c"
        ),
      ],
    ],
  },
  id: SCELTA_METODO,
  lesson: [
    text(
      "Nel compito nessuno ti dice il metodo. Fatti le domande sempre nello stesso ordine e fermati alla prima che ha risposta sì."
    ),
    text(
      "Domanda 1. Posso semplificare con l’algebra? Svolgi i prodotti, spezza le frazioni con un solo termine sotto, semplifica i fattori comuni. Spesso resta un integrale elementare."
    ),
    text(
      "Domanda 2. Vedo una funzione interna con la sua derivata accanto, a meno di un numero? Allora è una composta: potenza, logaritmo, esponenziale, seno o coseno."
    ),
    text(
      "Domanda 3. È una frazione di polinomi? Se il grado sopra non è minore, dividi. Poi guarda il discriminante del denominatore: positivo, nullo, negativo."
    ),
    text(
      "Domanda 4. È un prodotto di due funzioni di tipo diverso, come polinomio per esponenziale, o c’è un logaritmo da solo? Allora integra per parti."
    ),
    text(
      "Domanda 5. Niente di tutto questo? Prova una sostituzione. Con la radice di un polinomio di primo grado, chiama t la radice. Con eˣ ripetuto, chiama t = eˣ."
    ),
    text(
      "Attento alle coppie che si assomigliano. x · e^(x²) è una composta, x · eˣ va per parti. ln x diviso x è una composta, ln x da solo va per parti."
    ),
    text(
      "Controlla sempre derivando il risultato. In questo argomento, se serve, scrivi l’arcotangente come arctan(...)."
    ),
  ],
  needs: [SOSTITUZIONE_RADICI, RICORSIVI, DELTA_NEGATIVO],
  problems: integrals([
    {
      pieces: polyPieces([1, -1, 1]),
      point: spot(2),
      tex: "\\frac{x^{3} + 1}{x + 1}",
    },
    {
      pieces: [lnOf(1 / 2, "x^2 + 1", (value) => value ** 2 + 1)],
      tex: "\\frac{x}{x^{2} + 1}",
    },
    {
      pieces: [piece(1 / 2, "sin(x)^2", (value) => Math.sin(value) ** 2)],
      point: HALF_PI,
      tex: "\\sin x\\cos x",
    },
    {
      from: ONE,
      pieces: [piece(1 / 2, "ln(x)^2", (value) => Math.log(value) ** 2)],
      point: E,
      tex: "\\frac{\\ln x}{x}",
    },
    {
      pieces: [piece(-1 / 2, "e^(-x^2)", (value) => Math.exp(-(value ** 2)))],
      tex: "x\\,e^{-x^{2}}",
    },
    {
      pieces: [
        lnAbs(1 / 2, "x + 2", (value) => value + 2),
        lnAbs(-1 / 2, "x + 4", (value) => value + 4),
      ],
      tex: "\\frac{1}{x^{2} + 6x + 8}",
    },
    {
      pieces: [piece(-1, "", (value) => 1 / (value + 3), "(x + 3)")],
      point: spot(3),
      tex: "\\frac{1}{x^{2} + 6x + 9}",
    },
    {
      from: spot(-3),
      pieces: [piece(1, "atan(x + 3)", (value) => Math.atan(value + 3))],
      tex: "\\frac{1}{x^{2} + 6x + 10}",
    },
    {
      pieces: [
        piece(1 / 3, "x*e^(3*x)", (value) => value * Math.exp(3 * value)),
        piece(-1 / 9, "e^(3*x)", (value) => Math.exp(3 * value)),
      ],
      tex: "x\\,e^{3x}",
    },
    {
      pieces: [powerPiece(1, 1), piece(2, "atan(x)", Math.atan)],
      tex: "\\frac{x^{2} + 3}{x^{2} + 1}",
    },
    {
      pieces: [
        piece(2 / 3, "(x + 4)^(3/2)", (value) => (value + 4) ** 1.5),
        piece(-8, "sqrt(x + 4)", (value) => Math.sqrt(value + 4)),
      ],
      point: spot(5),
      tex: "\\frac{x}{\\sqrt{x + 4}}",
    },
    {
      from: ONE,
      pieces: [
        piece(
          2,
          "sqrt(x)*ln(x)",
          (value) => Math.sqrt(value) * Math.log(value)
        ),
        piece(-4, "sqrt(x)", Math.sqrt),
      ],
      point: E_SQUARED,
      tex: "\\frac{\\ln x}{\\sqrt{x}}",
    },
    {
      pieces: [piece(1, "atan(e^x)", (value) => Math.atan(Math.exp(value)))],
      tex: "\\frac{e^{x}}{e^{2x} + 1}",
    },
    {
      pieces: [
        piece(
          1 / 10,
          "e^x*sin(3*x)",
          (value) => Math.exp(value) * Math.sin(3 * value)
        ),
        piece(
          -3 / 10,
          "e^x*cos(3*x)",
          (value) => Math.exp(value) * Math.cos(3 * value)
        ),
      ],
      tex: "e^{x}\\sin 3x",
    },
  ]),
  title: "Scegliere il metodo",
  unit: UNIT,
});

export const integraliIndefiniti = [
  primitiva,
  definizione,
  linearita,
  potenze,
  polinomi,
  potenzeNegative,
  unoSuX,
  elementari,
  compostePotenza,
  composteLogaritmo,
  composteEsponenziale,
  sostituzione,
  sostituzioneRadici,
  parti,
  partiDimostrazione,
  partiDoppia,
  ricorsivi,
  fratteDivisione,
  fratteDeltaPositivo,
  fratteDeltaZero,
  fratteDeltaNegativo,
  sceltaMetodo,
];
