import {
  ask,
  askFraction,
  formula,
  fraction,
  ramp,
  skill,
  text,
} from "./build.ts";
import type { ProblemSpec, StepSpec } from "./build.ts";

/**
 * Unit 14: goniometry, cut down to what the calculus units need. Radians, sine
 * and cosine on the unit circle, their exact values, the tangent, signs in the
 * quadrants, the two graphs, elementary equations and right triangles.
 */

const UNIT = "Goniometria";

const RADIANTI = "mat.g.radianti";
const SENO_COSENO = "mat.g.seno-coseno";
const VALORI = "mat.g.valori-notevoli";
const TANGENTE = "mat.g.tangente";
const RELAZIONE = "mat.g.relazione-fondamentale";
const QUADRANTI = "mat.g.quadranti";
const GRAFICI = "mat.g.grafici";
const EQUAZIONI = "mat.g.equazioni";
const TRIANGOLI = "mat.g.triangoli";

const PI_GIRO = "mat.g.radianti.pi-giro";
const SCAMBIO = "mat.g.seno-coseno.scambio";
const TRENTA_SESSANTA = "mat.g.valori-notevoli.scambio";
const CAPOVOLTA = "mat.g.tangente.capovolta";
const SENZA_QUADRATI = "mat.g.relazione-fondamentale.senza-quadrati";
const SEGNO = "mat.g.quadranti.segno";
const PERIODO_PRODOTTO = "mat.g.grafici.periodo-prodotto";
const REGOLA_COSENO = "mat.g.equazioni.regola-coseno";
const CATETI = "mat.g.triangoli.cateti";

type Exercise = Omit<ProblemSpec, "difficulty">;

/** Problems already written out one by one, listed from easy to hard. */
const listed = (entries: readonly Exercise[]) =>
  ramp(entries, (entry) => entry);

const trapOf = (misconceptionId: string, value: number) => ({
  trap: { misconceptionId, value },
});

/** A problem that asks for the value of one printed expression. */
const evaluate = (
  tex: string,
  value: number,
  options: Parameters<typeof ask>[2] = {}
): Exercise => ({
  prompt: [text("Calcola."), formula(tex)],
  steps: [ask("Risultato", value, options)],
});

const degreesTex = (degrees: number): string => `${degrees}^{\\circ}`;

/** A number given in hundredths, printed with the decimal comma. */
const decimal = (hundredths: number): string =>
  String(hundredths / 100)
    .replace(".", ",")
    .replace("-", "−");

/**
 * An exact value of sine or cosine, written as sign · √root / 2. The five
 * values of the first quadrant are √0/2, √1/2, √2/2, √3/2 and √4/2.
 */
interface Surd {
  readonly sign: number;
  readonly root: number;
}

const FIRST_QUADRANT = [
  [0, 0],
  [30, 1],
  [45, 2],
  [60, 3],
  [90, 4],
] as const;

/** The same angle brought back between 0° and 360°. */
const turn = (degrees: number): number => ((degrees % 360) + 360) % 360;

/** The first-quadrant angle with the same sine and cosine, apart from the sign. */
const referenceOf = (degrees: number): number => {
  const angle = turn(degrees);

  if (angle <= 90) {
    return angle;
  }

  if (angle <= 180) {
    return 180 - angle;
  }

  if (angle <= 270) {
    return angle - 180;
  }

  return 360 - angle;
};

/**
 * The exact sine of a multiple of 30° or 45°. Any other angle gets a root
 * that is not a number, so it never matches a value by mistake.
 */
const sineOf = (degrees: number): Surd => {
  const reference = referenceOf(degrees);

  const root =
    FIRST_QUADRANT.find(([angle]) => angle === reference)?.[1] ?? Number.NaN;

  return { root, sign: turn(degrees) > 180 && root !== 0 ? -1 : 1 };
};

const cosineOf = (degrees: number): Surd => sineOf(degrees + 90);

const valueOf = (surd: Surd): number => (surd.sign * Math.sqrt(surd.root)) / 2;

/** The product of two exact values, as a number. */
const timesOf = (first: Surd, second: Surd): number =>
  (first.sign * second.sign * Math.sqrt(first.root * second.root)) / 4;

const squareOf = (surd: Surd): number => surd.root / 4;

/** tan² of a notable angle. */
const tangentSquared = (degrees: number): number =>
  sineOf(degrees).root / cosineOf(degrees).root;

const tangentOf = (degrees: number): number =>
  sineOf(degrees).sign *
  cosineOf(degrees).sign *
  Math.sqrt(tangentSquared(degrees));

/** The multiples of 15° in one turn: every candidate solution of an equation. */
const ANGLES = Array.from({ length: 24 }, (_unused, index) => index * 15);

// -- Radians ----------------------------------------------------------------

/** k · π as it is written by hand, with k = top / bottom. */
const piTex = (top: number, bottom: number): string => {
  const head = top === 1 ? "\\pi" : `${top}\\pi`;

  return bottom === 1 ? head : `\\frac{${head}}{${bottom}}`;
};

const toRadians = (degrees: number): Exercise => ({
  prompt: [
    text("Trasforma in radianti. Scrivi l’angolo come k · π e trova k."),
    formula(`${degreesTex(degrees)} = k \\cdot \\pi`),
  ],
  steps: [ask("k =", degrees / 180, trapOf(PI_GIRO, degrees / 360))],
});

const toDegrees = (top: number, bottom: number): Exercise => ({
  prompt: [text("Trasforma in gradi."), formula(piTex(top, bottom))],
  steps: [
    ask("Gradi", (top * 180) / bottom, trapOf(PI_GIRO, (top * 360) / bottom)),
  ],
});

const radianti = skill({
  after: ["mat.q.semplificare", "mat.d.proporzioni"],
  example: {
    prompt: [text("Trasforma 240° in radianti.")],
    steps: [
      [
        text("Moltiplica per π e dividi per 180."),
        formula("240^{\\circ} = \\frac{240}{180}\\pi"),
      ],
      [
        text("Riduci la frazione: dividi sopra e sotto per 60."),
        formula("\\frac{240}{180} = \\frac{4}{3}"),
      ],
      [text("Risultato."), formula("240^{\\circ} = \\frac{4}{3}\\pi")],
    ],
  },
  id: RADIANTI,
  lesson: [
    text(
      "Un angolo si misura in gradi: il giro completo vale 360°, mezzo giro 180°, un quarto di giro 90°."
    ),
    text(
      "C’è una seconda unità, il radiante. Prendi una circonferenza di raggio 1. La misura in radianti di un angolo è la lunghezza dell’arco che l’angolo taglia su quella circonferenza."
    ),
    text(
      "La circonferenza di raggio 1 è lunga 2π. Il numero π è fisso e vale circa 3,14. Quindi il giro completo vale 2π radianti e mezzo giro vale π radianti."
    ),
    formula("180^{\\circ} = \\pi \\text{ radianti}"),
    text(
      "Da gradi a radianti: moltiplica per π e dividi per 180. Poi riduci la frazione."
    ),
    formula("60^{\\circ} = \\frac{60}{180}\\pi = \\frac{\\pi}{3}"),
    text("Da radianti a gradi: metti 180° al posto di π."),
    formula(
      "\\frac{3}{4}\\pi = \\frac{3}{4} \\cdot 180^{\\circ} = 135^{\\circ}"
    ),
    text(
      "Errore tipico: pensare che π sia il giro completo. π è mezzo giro, cioè 180°. In analisi gli angoli si misurano sempre in radianti."
    ),
  ],
  misconceptions: [
    {
      answer: 180,
      description: "Prendi π come giro completo, cioè 360°",
      id: PI_GIRO,
      note: "Il giro completo è 2π. Quindi π è mezzo giro: 180°.",
      question: "Quanti gradi misura un angolo di π radianti?",
    },
  ],
  problems: listed([
    toRadians(180),
    toRadians(90),
    toRadians(360),
    toDegrees(1, 3),
    toRadians(45),
    toRadians(30),
    toDegrees(2, 3),
    toRadians(270),
    toDegrees(3, 4),
    toRadians(150),
    toDegrees(7, 6),
    toRadians(225),
    toDegrees(5, 3),
    toRadians(-60),
  ]),
  title: "Angoli in gradi e in radianti",
  unit: UNIT,
});

// -- Sine and cosine on the unit circle ---------------------------------------

/** The point reached after turning by an angle: one step per coordinate. */
const pointOf = (description: string, degrees: number): Exercise => ({
  prompt: [
    text(
      `Sulla circonferenza goniometrica parti da (1; 0). ${description} Dove arrivi?`
    ),
  ],
  steps: [
    ask("x del punto", valueOf(cosineOf(degrees))),
    ask("y del punto", valueOf(sineOf(degrees))),
  ],
});

/** A point of the circle given in hundredths: read cosine and sine off it. */
const readPoint = (across: number, up: number): Exercise => ({
  prompt: [
    text(
      `Girando dell’angolo α arrivi nel punto P = (${decimal(across)}; ${decimal(up)}) della circonferenza goniometrica.`
    ),
  ],
  steps: [
    ask("cos α =", across / 100, trapOf(SCAMBIO, up / 100)),
    ask("sin α =", up / 100, trapOf(SCAMBIO, across / 100)),
  ],
});

/** Sine or cosine of an angle on the axes, with the swap of the two as a trap. */
const onAxis = (name: "sin" | "cos", degrees: number, tex?: string): Exercise =>
  evaluate(
    `\\${name} ${tex ?? degreesTex(degrees)}`,
    valueOf(name === "sin" ? sineOf(degrees) : cosineOf(degrees)),
    trapOf(
      SCAMBIO,
      valueOf(name === "sin" ? cosineOf(degrees) : sineOf(degrees))
    )
  );

const senoCoseno = skill({
  after: ["mat.r.punti"],
  example: {
    prompt: [text("Trova cos 540° e sin 540°.")],
    steps: [
      [
        text("540° è più di un giro. Togli un giro completo."),
        formula("540^{\\circ} - 360^{\\circ} = 180^{\\circ}"),
      ],
      [
        text(
          "Con mezzo giro, partendo da (1; 0), arrivi dalla parte opposta dell’asse x."
        ),
        formula("P = (-1;\\ 0)"),
      ],
      [
        text("Il coseno è la x, il seno è la y."),
        formula("\\cos 540^{\\circ} = -1 \\qquad \\sin 540^{\\circ} = 0"),
      ],
    ],
  },
  id: SENO_COSENO,
  lesson: [
    text(
      "La circonferenza goniometrica è la circonferenza di raggio 1 con il centro nell’origine degli assi."
    ),
    text(
      "Parti dal punto (1; 0), sull’asse x a destra. Gira intorno all’origine di un angolo α, in senso antiorario. Arrivi in un punto P della circonferenza."
    ),
    text("Il coseno di α è la x di P. Il seno di α è la y di P."),
    formula("P = (\\cos \\alpha;\\ \\sin \\alpha)"),
    text(
      "Con un quarto di giro, 90°, arrivi in alto, nel punto (0; 1). Quindi cos 90° = 0 e sin 90° = 1. Con 180° arrivi in (−1; 0), con 270° in (0; −1)."
    ),
    text(
      "P sta sempre sulla circonferenza. Per questo seno e coseno sono sempre compresi tra −1 e 1."
    ),
    text(
      "Un angolo negativo si percorre in senso orario. Un giro in più, 360°, riporta nello stesso punto: sin 450° = sin 90°."
    ),
    text("Errore tipico: scambiarli. Il coseno è la x, il seno è la y."),
  ],
  misconceptions: [
    {
      answer: 1,
      description: "Scambi seno e coseno: prendi il seno come x del punto",
      id: SCAMBIO,
      note: "Il coseno è la x del punto, il seno è la y. A 90° il punto è (0; 1): il seno vale 1.",
      question: "Quanto vale sin 90°?",
    },
  ],
  needs: [RADIANTI],
  problems: listed([
    onAxis("sin", 90),
    onAxis("cos", 0),
    onAxis("cos", 180),
    onAxis("sin", 270),
    pointOf("Giri di 90° in senso antiorario.", 90),
    readPoint(60, 80),
    evaluate(
      "\\sin 90^{\\circ} + \\cos 180^{\\circ}",
      valueOf(sineOf(90)) + valueOf(cosineOf(180))
    ),
    onAxis("sin", 450),
    pointOf("Giri di 90° in senso orario, cioè di −90°.", -90),
    onAxis("cos", 180, "\\pi"),
    evaluate(
      "3 \\sin 270^{\\circ} - 2 \\cos 0^{\\circ}",
      3 * valueOf(sineOf(270)) - 2 * valueOf(cosineOf(0))
    ),
    readPoint(-28, 96),
    evaluate(
      "\\cos \\frac{3\\pi}{2} + \\sin \\frac{3\\pi}{2}",
      valueOf(cosineOf(270)) + valueOf(sineOf(270))
    ),
    pointOf("Fai due giri e mezzo in senso antiorario.", 900),
  ]),
  title: "Seno e coseno sulla circonferenza goniometrica",
  unit: UNIT,
});

// -- Notable angles ----------------------------------------------------------

/** Asks the number under the root in sin or cos of a notable angle. */
const underRoot = (
  name: "sin" | "cos",
  degrees: number,
  tex?: string
): Exercise => {
  const exact = name === "sin" ? sineOf(degrees) : cosineOf(degrees);
  const swapped = name === "sin" ? cosineOf(degrees) : sineOf(degrees);

  return {
    prompt: [
      text("Completa con il numero sotto la radice."),
      formula(`\\${name} ${tex ?? degreesTex(degrees)} = \\frac{\\sqrt{a}}{2}`),
    ],
    steps: [ask("a =", exact.root, trapOf(TRENTA_SESSANTA, swapped.root))],
  };
};

const valoriNotevoli = skill({
  after: ["mat.p.radice-quadrata"],
  example: {
    prompt: [
      formula(
        "2 \\cdot \\sin 60^{\\circ} \\cdot \\cos 30^{\\circ} - \\sin 30^{\\circ}"
      ),
    ],
    steps: [
      [
        text("Metti i valori esatti."),
        formula(
          "2 \\cdot \\frac{\\sqrt{3}}{2} \\cdot \\frac{\\sqrt{3}}{2} - \\frac{1}{2}"
        ),
      ],
      [
        text("√3 · √3 fa 3. Il prodotto delle due frazioni è 3/4."),
        formula("2 \\cdot \\frac{3}{4} - \\frac{1}{2}"),
      ],
      [text("Finisci il calcolo."), formula("\\frac{3}{2} - \\frac{1}{2} = 1")],
    ],
  },
  id: VALORI,
  lesson: [
    text(
      "Tre angoli del primo quadrante hanno seno e coseno che si scrivono in modo esatto: 30°, 45° e 60°. Vanno saputi a memoria."
    ),
    formula(
      "\\sin 30^{\\circ} = \\frac{1}{2} \\qquad \\sin 45^{\\circ} = \\frac{\\sqrt{2}}{2} \\qquad \\sin 60^{\\circ} = \\frac{\\sqrt{3}}{2}"
    ),
    formula(
      "\\cos 30^{\\circ} = \\frac{\\sqrt{3}}{2} \\qquad \\cos 45^{\\circ} = \\frac{\\sqrt{2}}{2} \\qquad \\cos 60^{\\circ} = \\frac{1}{2}"
    ),
    text(
      "Trucco per ricordarli. I seni di 0°, 30°, 45°, 60°, 90° sono √0, √1, √2, √3, √4, tutti divisi per 2. I coseni sono gli stessi numeri in ordine inverso."
    ),
    formula(
      "\\frac{\\sqrt{0}}{2} = 0 \\qquad \\frac{\\sqrt{1}}{2} = \\frac{1}{2} \\qquad \\frac{\\sqrt{2}}{2} \\qquad \\frac{\\sqrt{3}}{2} \\qquad \\frac{\\sqrt{4}}{2} = 1"
    ),
    text(
      "A 45° seno e coseno sono uguali. Il punto P sta a metà tra i due assi, sulla retta y = x: la sua x e la sua y coincidono."
    ),
    text("In radianti gli stessi tre angoli sono π/6, π/4 e π/3."),
    text(
      "Errore tipico: scambiare 30° e 60°. Controllo: a 30° il punto P è ancora basso, vicino all’asse x. Quindi il seno è il valore piccolo, 1/2."
    ),
  ],
  misconceptions: [
    {
      answer: 1,
      description: "Scambi i valori di 30° e di 60°",
      id: TRENTA_SESSANTA,
      note: "A 30° il punto è basso: il seno è il valore piccolo, 1/2 = √1/2. Il valore √3/2 è il seno di 60°.",
      question: "sin 30° = √a / 2. Quanto vale a?",
    },
  ],
  needs: [SENO_COSENO],
  problems: listed([
    evaluate("\\sin 30^{\\circ}", valueOf(sineOf(30))),
    evaluate("\\cos 60^{\\circ}", valueOf(cosineOf(60))),
    underRoot("sin", 45),
    underRoot("sin", 60),
    underRoot("cos", 30),
    evaluate(
      "\\sin 30^{\\circ} + \\cos 60^{\\circ}",
      valueOf(sineOf(30)) + valueOf(cosineOf(60))
    ),
    evaluate("\\sin \\frac{\\pi}{6}", valueOf(sineOf(30))),
    underRoot("cos", 30, "\\frac{\\pi}{6}"),
    evaluate("\\sin^{2} 45^{\\circ}", squareOf(sineOf(45))),
    evaluate(
      "\\sin 60^{\\circ} \\cdot \\cos 30^{\\circ}",
      timesOf(sineOf(60), cosineOf(30))
    ),
    evaluate(
      "6 \\sin 30^{\\circ} - 4 \\cos \\frac{\\pi}{3}",
      6 * valueOf(sineOf(30)) - 4 * valueOf(cosineOf(60))
    ),
    evaluate(
      "4 \\cdot \\sin 45^{\\circ} \\cdot \\cos 45^{\\circ}",
      4 * timesOf(sineOf(45), cosineOf(45))
    ),
    evaluate(
      "\\sin^{2} 60^{\\circ} - \\sin^{2} 30^{\\circ}",
      squareOf(sineOf(60)) - squareOf(sineOf(30))
    ),
    evaluate(
      "(\\sin 45^{\\circ} + \\cos 45^{\\circ})^{2}",
      squareOf(sineOf(45)) +
        squareOf(cosineOf(45)) +
        2 * timesOf(sineOf(45), cosineOf(45))
    ),
  ]),
  title: "Gli angoli notevoli",
  unit: UNIT,
});

// -- Tangent -------------------------------------------------------------------

/** Sine and cosine given in tenths: the tangent is their quotient. */
const tangentFrom = (sine: number, cosine: number): Exercise => ({
  prompt: [
    text(
      `Di un angolo α sai che sin α = ${decimal(sine * 10)} e cos α = ${decimal(cosine * 10)}. Calcola la tangente.`
    ),
  ],
  steps: [ask("tan α =", sine / cosine, trapOf(CAPOVOLTA, cosine / sine))],
});

/** The tangent and the cosine are given as fractions: the sine is their product. */
const sineFromTangent = (
  tangent: readonly [number, number],
  cosine: readonly [number, number]
): Exercise => ({
  prompt: [
    text(
      `Di un angolo α sai che tan α = ${tangent[0]}/${tangent[1]} e cos α = ${cosine[0]}/${cosine[1]}. Trova il seno.`
    ),
  ],
  steps: [ask("sin α =", (tangent[0] * cosine[0]) / (tangent[1] * cosine[1]))],
});

const tangente = skill({
  after: ["mat.r.pendenza"],
  contains: [[VALORI, 0.4]],
  example: {
    prompt: [text("Sai che sin α = −0,8 e cos α = 0,6. Calcola tan α.")],
    steps: [
      [
        text("Scrivi il seno sopra e il coseno sotto."),
        formula("\\tan \\alpha = \\frac{-0{,}8}{0{,}6}"),
      ],
      [
        text("Moltiplica sopra e sotto per 10 per togliere le virgole."),
        formula("\\frac{-8}{6}"),
      ],
      [text("Riduci la frazione."), formula("\\tan \\alpha = -\\frac{4}{3}")],
    ],
  },
  id: TANGENTE,
  lesson: [
    text("La tangente di un angolo è il seno diviso il coseno."),
    formula("\\tan \\alpha = \\frac{\\sin \\alpha}{\\cos \\alpha}"),
    text(
      "Esiste solo se il coseno è diverso da 0. Per questo tan 90° e tan 270° non esistono."
    ),
    formula(
      "\\tan 0^{\\circ} = \\frac{0}{1} = 0 \\qquad \\tan 45^{\\circ} = \\frac{\\sqrt{2}/2}{\\sqrt{2}/2} = 1"
    ),
    formula(
      "\\tan 30^{\\circ} = \\frac{1/2}{\\sqrt{3}/2} = \\frac{1}{\\sqrt{3}} = \\frac{\\sqrt{3}}{3} \\qquad \\tan 60^{\\circ} = \\frac{\\sqrt{3}/2}{1/2} = \\sqrt{3}"
    ),
    text(
      "Significato: la retta che passa per l’origine e per il punto P ha coefficiente angolare tan α. Più la retta è ripida, più la tangente è grande."
    ),
    text(
      "La tangente non è limitata tra −1 e 1 come seno e coseno: può valere qualsiasi numero."
    ),
    text(
      "Errore tipico: capovolgere la frazione. Il seno sta sopra, il coseno sta sotto."
    ),
  ],
  misconceptions: [
    {
      answer: 0.75,
      description: "Capovolgi la frazione: dividi il coseno per il seno",
      id: CAPOVOLTA,
      note: "La tangente è seno diviso coseno: 0,6 ÷ 0,8 = 0,75.",
      question: "sin α = 0,6 e cos α = 0,8. Quanto vale tan α?",
    },
  ],
  needs: [VALORI],
  problems: listed([
    evaluate("\\tan 45^{\\circ}", tangentOf(45)),
    evaluate("\\tan 0^{\\circ}", tangentOf(0)),
    tangentFrom(6, 8),
    tangentFrom(8, 6),
    {
      prompt: [
        text("Completa con il numero sotto la radice."),
        formula("\\tan 60^{\\circ} = \\sqrt{a}"),
      ],
      steps: [ask("a =", tangentSquared(60))],
    },
    tangentFrom(-6, 8),
    {
      prompt: [
        text("Completa con il numero sotto la radice."),
        formula("\\tan 30^{\\circ} = \\frac{\\sqrt{a}}{3}"),
      ],
      steps: [ask("a =", (9 * sineOf(30).root) / cosineOf(30).root)],
    },
    {
      prompt: [
        text(
          "Considera gli angoli α con 0° ≤ α < 360°. Per quanti di questi angoli la tangente non esiste?"
        ),
      ],
      steps: [
        ask(
          "Numero di angoli",
          ANGLES.filter((angle) => cosineOf(angle).root === 0).length
        ),
      ],
    },
    sineFromTangent([3, 4], [4, 5]),
    tangentFrom(-8, -6),
    evaluate(
      "\\tan^{2} 60^{\\circ} + \\tan \\frac{\\pi}{4}",
      tangentSquared(60) + tangentOf(45)
    ),
    sineFromTangent([4, 3], [3, 5]),
    evaluate(
      "\\tan 60^{\\circ} \\cdot \\tan 30^{\\circ}",
      Math.sqrt(
        (sineOf(60).root * sineOf(30).root) /
          (cosineOf(60).root * cosineOf(30).root)
      )
    ),
    evaluate(
      "3 \\tan^{2} 30^{\\circ} + \\tan 45^{\\circ}",
      (3 * sineOf(30).root) / cosineOf(30).root + tangentOf(45)
    ),
  ]),
  title: "La tangente",
  unit: UNIT,
});

// -- The fundamental relation --------------------------------------------------

/** The other side of a right triangle with this side and hypotenuse 1 · scale. */
const partner = (side: number, scale: number): number =>
  Math.sqrt(scale * scale - side * side);

const FIRST_TURN = "L’angolo α è compreso tra 0° e 90°.";

/** One of sine and cosine is given as a decimal in hundredths: find the other. */
const completeDecimal = (
  given: "sin" | "cos",
  hundredths: number
): Exercise => {
  const wanted = given === "sin" ? "cos" : "sin";

  return {
    prompt: [
      text(
        `${FIRST_TURN} Sai che ${given} α = ${decimal(hundredths)}. Trova ${wanted} α.`
      ),
    ],
    steps: [
      ask(
        `${wanted} α =`,
        partner(hundredths, 100) / 100,
        trapOf(SENZA_QUADRATI, (100 - hundredths) / 100)
      ),
    ],
  };
};

/** One of sine and cosine is given as a fraction: find the other as a fraction. */
const completeFraction = (
  given: "sin" | "cos",
  top: number,
  bottom: number
): Exercise => {
  const wanted = given === "sin" ? "cos" : "sin";

  return {
    prompt: [
      text(`${FIRST_TURN} Trova ${wanted} α come frazione ridotta.`),
      formula(`\\${given} \\alpha = \\frac{${top}}{${bottom}}`),
    ],
    steps: askFraction(fraction(partner(top, bottom), bottom), {
      misconceptionId: SENZA_QUADRATI,
      top: bottom - top,
    }),
  };
};

/** sin² + cos² for any angle: the relation itself. */
const SUM_OF_SQUARES = 1;

const constant = (tex: string, value: number): Exercise => ({
  prompt: [
    text("Il risultato è un numero, uguale per ogni angolo α. Trovalo."),
    formula(tex),
  ],
  steps: [ask("Risultato", value)],
});

const relazioneFondamentale = skill({
  after: ["mat.r.distanza", "mat.s.pure"],
  contains: [[TANGENTE, 0.3]],
  example: {
    prompt: [
      text("L’angolo α è compreso tra 0° e 90°. Trova cos α."),
      formula("\\sin \\alpha = \\frac{20}{29}"),
    ],
    steps: [
      [
        text("Scrivi la relazione con il coseno da solo."),
        formula(
          "\\cos^{2} \\alpha = 1 - \\sin^{2} \\alpha = 1 - \\frac{400}{841}"
        ),
      ],
      [
        text("Fai la sottrazione."),
        formula("\\cos^{2} \\alpha = \\frac{441}{841}"),
      ],
      [
        text(
          "Fai la radice. Nel primo quadrante il coseno è positivo: prendi il segno più."
        ),
        formula("\\cos \\alpha = \\frac{21}{29}"),
      ],
    ],
  },
  id: RELAZIONE,
  lesson: [
    text(
      "Il punto P = (cos α; sin α) sta sulla circonferenza di raggio 1. Quindi la sua distanza dall’origine vale 1."
    ),
    text(
      "Per la formula della distanza, x² + y² = 1. Al posto di x e y metti coseno e seno: ottieni la relazione fondamentale."
    ),
    formula("\\sin^{2} \\alpha + \\cos^{2} \\alpha = 1"),
    text(
      "La scrittura sin²α significa (sin α)²: prima calcoli il seno, poi lo elevi al quadrato."
    ),
    text(
      "La relazione vale per ogni angolo. Serve a trovare il coseno quando conosci il seno, e viceversa."
    ),
    formula(
      "\\cos^{2} \\alpha = 1 - \\sin^{2} \\alpha \\qquad \\sin^{2} \\alpha = 1 - \\cos^{2} \\alpha"
    ),
    text(
      "Alla fine fai la radice quadrata. Il segno dipende da dove si trova P. Se α è tra 0° e 90°, seno e coseno sono tutti e due positivi."
    ),
    formula(
      "\\sin \\alpha = 0{,}6 \\;\\Rightarrow\\; \\cos^{2} \\alpha = 1 - 0{,}36 = 0{,}64 \\;\\Rightarrow\\; \\cos \\alpha = 0{,}8"
    ),
    text(
      "Errore tipico: dimenticare i quadrati e scrivere sin α + cos α = 1. È falso: 0,6 + 0,8 fa 1,4."
    ),
  ],
  misconceptions: [
    {
      answer: 0.8,
      description:
        "Dimentichi i quadrati: usi sin α + cos α = 1 al posto della relazione fondamentale",
      id: SENZA_QUADRATI,
      note: "La relazione è tra i quadrati: cos²α = 1 − 0,36 = 0,64, quindi cos α = 0,8 e non 0,4.",
      question: "L’angolo α è tra 0° e 90° e sin α = 0,6. Quanto vale cos α?",
    },
  ],
  needs: [SENO_COSENO, TANGENTE],
  problems: listed([
    evaluate("\\sin^{2} 20^{\\circ} + \\cos^{2} 20^{\\circ}", SUM_OF_SQUARES),
    completeDecimal("sin", 60),
    completeDecimal("cos", 60),
    constant("3\\sin^{2} \\alpha + 3\\cos^{2} \\alpha", 3 * SUM_OF_SQUARES),
    {
      prompt: [text("Sai che sin α = 1/2. Trova il quadrato del coseno.")],
      steps: [ask("cos²α =", SUM_OF_SQUARES - (1 / 2) ** 2)],
    },
    completeFraction("sin", 5, 13),
    completeFraction("cos", 8, 17),
    {
      prompt: [
        text("Trova il quadrato del coseno, come frazione ridotta."),
        formula("\\sin \\alpha = \\frac{1}{3}"),
      ],
      steps: askFraction(fraction(3 ** 2 - 1 ** 2, 3 ** 2)),
    },
    {
      prompt: [
        text(
          `${FIRST_TURN} Sai che sin α = 0,8. Trova il coseno e poi la tangente.`
        ),
      ],
      steps: [
        ask(
          "cos α =",
          partner(80, 100) / 100,
          trapOf(SENZA_QUADRATI, (100 - 80) / 100)
        ),
        ask("tan α =", 80 / partner(80, 100), { topicId: TANGENTE }),
      ],
    },
    completeDecimal("cos", 28),
    constant(
      "5 - 2\\sin^{2} \\alpha - 2\\cos^{2} \\alpha",
      5 - 2 * SUM_OF_SQUARES
    ),
    {
      prompt: [
        text(
          "Sai che sin α = 0,6 e che il punto P sta a sinistra dell’asse y: il coseno è negativo. Trova il coseno e poi la tangente."
        ),
      ],
      steps: [
        ask("cos α =", -partner(60, 100) / 100),
        ask("tan α =", -60 / partner(60, 100), { topicId: TANGENTE }),
      ],
    },
    constant(
      "(\\sin \\alpha + \\cos \\alpha)^{2} - 2 \\sin \\alpha \\cos \\alpha",
      SUM_OF_SQUARES
    ),
    constant(
      "\\sin^{4} \\alpha - \\cos^{4} \\alpha + 2\\cos^{2} \\alpha",
      SUM_OF_SQUARES
    ),
  ]),
  title: "La relazione fondamentale",
  unit: UNIT,
});

// -- Quadrants and associated angles ------------------------------------------

const quadrantOf = (degrees: number): number =>
  Math.floor(turn(degrees) / 90) + 1;

/** Sine or cosine of a notable angle outside the first quadrant. */
const signed = (
  name: "sin" | "cos",
  degrees: number,
  tex?: string
): Exercise => {
  const value = valueOf(name === "sin" ? sineOf(degrees) : cosineOf(degrees));

  return evaluate(
    `\\${name} ${tex ?? degreesTex(degrees)}`,
    value,
    trapOf(SEGNO, -value)
  );
};

/** Asks only the sign that links an angle to its first-quadrant partner. */
const signFactor = (name: "sin" | "cos", degrees: number): Exercise => {
  const exact = name === "sin" ? sineOf(degrees) : cosineOf(degrees);

  return {
    prompt: [
      text("Trova il numero k. Vale 1 oppure −1."),
      formula(
        `\\${name} ${degreesTex(degrees)} = k \\cdot \\${name} ${degreesTex(referenceOf(degrees))}`
      ),
    ],
    steps: [ask("k =", exact.sign, trapOf(SEGNO, -exact.sign))],
  };
};

/** A rounded first-quadrant value is given: move it to another quadrant. */
const carried = (
  name: "sin" | "cos",
  base: number,
  hundredths: number,
  degrees: number
): Exercise => {
  const angle = turn(degrees);
  const sineSign = angle > 180 ? -1 : 1;
  const cosineSign = angle > 90 && angle < 270 ? -1 : 1;
  const value = ((name === "sin" ? sineSign : cosineSign) * hundredths) / 100;

  return {
    prompt: [
      text(
        `Sai che ${name} ${base}° vale circa ${decimal(hundredths)}. Senza calcolatrice, trova ${name} ${degrees}°.`
      ),
    ],
    steps: [ask(`${name} ${degrees}° =`, value, trapOf(SEGNO, -value))],
  };
};

const quadranti = skill({
  contains: [[VALORI, 0.6]],
  example: {
    prompt: [text("Trova sin 330° e cos 330°.")],
    steps: [
      [
        text(
          "330° sta tra 270° e 360°: quarto quadrante. Lì il seno è negativo e il coseno è positivo."
        ),
      ],
      [
        text("Angolo associato: quanto manca al giro completo."),
        formula("360^{\\circ} - 330^{\\circ} = 30^{\\circ}"),
      ],
      [
        text("Prendi i valori di 30° e metti i segni del quadrante."),
        formula(
          "\\sin 330^{\\circ} = -\\frac{1}{2} \\qquad \\cos 330^{\\circ} = \\frac{\\sqrt{3}}{2}"
        ),
      ],
    ],
  },
  id: QUADRANTI,
  lesson: [
    text(
      "Gli assi dividono il piano in quattro quadranti, numerati in senso antiorario. Primo: da 0° a 90°. Secondo: da 90° a 180°. Terzo: da 180° a 270°. Quarto: da 270° a 360°."
    ),
    text(
      "Il segno di coseno e seno è il segno della x e della y di P. Primo quadrante: tutti e due positivi. Secondo: seno positivo, coseno negativo. Terzo: tutti e due negativi. Quarto: seno negativo, coseno positivo."
    ),
    text(
      "Ogni angolo x fuori dal primo quadrante ha un angolo associato α nel primo. È l’angolo tra l’asse x e la semiretta che va dall’origine a P. I valori sono gli stessi di α, cambia solo il segno."
    ),
    formula(
      "\\sin(180^{\\circ} - \\alpha) = \\sin \\alpha \\qquad \\cos(180^{\\circ} - \\alpha) = -\\cos \\alpha"
    ),
    formula(
      "\\sin(180^{\\circ} + \\alpha) = -\\sin \\alpha \\qquad \\cos(180^{\\circ} + \\alpha) = -\\cos \\alpha"
    ),
    formula(
      "\\sin(360^{\\circ} - \\alpha) = -\\sin \\alpha \\qquad \\cos(360^{\\circ} - \\alpha) = \\cos \\alpha"
    ),
    text(
      "Metodo. Trova il quadrante di x. Trova l’angolo associato: 180° − x nel secondo, x − 180° nel terzo, 360° − x nel quarto. Prendi il suo valore e metti il segno del quadrante."
    ),
    formula("\\cos 120^{\\circ} = -\\cos 60^{\\circ} = -\\frac{1}{2}"),
    text(
      "Errore tipico: trovare il valore giusto e dimenticare il segno meno."
    ),
  ],
  misconceptions: [
    {
      answer: -0.5,
      description:
        "Fuori dal primo quadrante prendi il valore dell’angolo associato senza cambiare il segno",
      id: SEGNO,
      note: "120° è nel secondo quadrante: il punto sta a sinistra dell’asse y, quindi il coseno è negativo. cos 120° = −cos 60° = −0,5.",
      question: "Quanto vale cos 120°?",
    },
  ],
  needs: [VALORI, TANGENTE, RELAZIONE],
  problems: listed([
    {
      prompt: [text("In quale quadrante arriva un angolo di 200°?")],
      steps: [ask("Numero del quadrante", quadrantOf(200))],
    },
    {
      prompt: [
        text(
          "Un angolo di 215° sta nel terzo quadrante. Trova il suo angolo associato del primo quadrante."
        ),
      ],
      steps: [ask("Angolo associato, in gradi", referenceOf(215))],
    },
    signed("sin", 150),
    signed("cos", 120),
    signed("sin", 210),
    signed("cos", 300),
    signFactor("cos", 150),
    carried("sin", 20, 34, 160),
    carried("cos", 20, 94, 160),
    evaluate(
      "\\tan 135^{\\circ}",
      tangentOf(135),
      trapOf(SEGNO, -tangentOf(135))
    ),
    carried("sin", 20, 34, 200),
    signed("cos", 240, "\\frac{4\\pi}{3}"),
    evaluate(
      "\\sin 210^{\\circ} \\cdot \\cos 300^{\\circ}",
      timesOf(sineOf(210), cosineOf(300)),
      trapOf(SEGNO, -timesOf(sineOf(210), cosineOf(300)))
    ),
    {
      prompt: [
        text(
          "L’angolo α sta nel terzo quadrante e cos α = −0,6. Trova il seno e poi la tangente."
        ),
      ],
      steps: [
        ask(
          "sin α =",
          -partner(60, 100) / 100,
          trapOf(SEGNO, partner(60, 100) / 100)
        ),
        ask("tan α =", -partner(60, 100) / -60, { topicId: TANGENTE }),
      ],
    },
  ]),
  title: "Segni nei quadranti e angoli associati",
  unit: UNIT,
});

// -- Graphs --------------------------------------------------------------------

/** y = amplitude · name(top/bottom · x) + offset. */
interface Wave {
  readonly name: "sin" | "cos";
  readonly amplitude: number;
  readonly top: number;
  readonly bottom: number;
  readonly offset: number;
}

const wave = (
  name: "sin" | "cos",
  amplitude: number,
  speed: readonly [number, number] = [1, 1],
  offset = 0
): Wave => ({ amplitude, bottom: speed[1], name, offset, top: speed[0] });

const argumentTex = (entry: Wave): string => {
  if (entry.bottom !== 1) {
    return `\\frac{${entry.top === 1 ? "" : entry.top}x}{${entry.bottom}}`;
  }

  return entry.top === 1 ? "x" : `${entry.top}x`;
};

const headTex = (amplitude: number): string => {
  if (amplitude === 1) {
    return "";
  }

  return amplitude === -1 ? "-" : String(amplitude);
};

const tailTex = (offset: number): string => {
  if (offset === 0) {
    return "";
  }

  return offset > 0 ? ` + ${offset}` : ` - ${-offset}`;
};

const waveTex = (entry: Wave): string => {
  const inside = argumentTex(entry);

  const call =
    inside === "x"
      ? `\\${entry.name} x`
      : `\\${entry.name}\\left(${inside}\\right)`;

  return `y = ${headTex(entry.amplitude)}${call}${tailTex(entry.offset)}`;
};

type Feature = "max" | "min" | "period";

const featureStep = (entry: Wave, feature: Feature): StepSpec => {
  if (feature === "max") {
    return ask("Massimo", entry.offset + Math.abs(entry.amplitude));
  }

  if (feature === "min") {
    return ask("Minimo", entry.offset - Math.abs(entry.amplitude));
  }

  return ask(
    "Periodo = k · π. k =",
    (2 * entry.bottom) / entry.top,
    trapOf(PERIODO_PRODOTTO, (2 * entry.top) / entry.bottom)
  );
};

const waveProblem = (entry: Wave, features: readonly Feature[]): Exercise => ({
  prompt: [text("Considera la funzione."), formula(waveTex(entry))],
  steps: features.map((feature) => featureStep(entry, feature)),
});

/** A wave whose argument is π · top/bottom · x: the period has no π in it. */
const plainPeriod = (tex: string, top: number, bottom: number): Exercise => ({
  prompt: [
    text(
      "Qui dentro il seno c’è già π. Il periodo è un numero senza π: trovalo."
    ),
    formula(tex),
  ],
  steps: [
    ask(
      "Periodo",
      (2 * bottom) / top,
      trapOf(PERIODO_PRODOTTO, (2 * top) / bottom)
    ),
  ],
});

const zerosIn = (holds: (degrees: number) => boolean): number =>
  [...ANGLES, 360].filter(holds).length;

const grafici = skill({
  after: [
    QUADRANTI,
    "mat.fn.concetto",
    "mat.fn.simmetrie",
    "mat.fn.trasformazioni",
  ],
  example: {
    prompt: [
      text("Trova massimo, minimo e periodo della funzione."),
      formula("y = 2\\cos(3x) - 1"),
    ],
    steps: [
      [text("Leggi i tre numeri: A = 2, ω = 3, c = −1.")],
      [
        text(
          "Il coseno va da −1 a 1. Moltiplicato per 2 va da −2 a 2. Poi scende di 1."
        ),
        formula(
          "\\text{massimo} = -1 + 2 = 1 \\qquad \\text{minimo} = -1 - 2 = -3"
        ),
      ],
      [text("Il periodo è 2π diviso ω."), formula("T = \\frac{2\\pi}{3}")],
    ],
  },
  id: GRAFICI,
  lesson: [
    text(
      "Da qui in poi l’angolo si chiama x e si misura in radianti. y = sin x e y = cos x sono due funzioni definite per ogni x reale."
    ),
    text(
      "I loro valori stanno tra −1 e 1. Il grafico è un’onda che sale e scende tra la retta y = −1 e la retta y = 1."
    ),
    text(
      "Dopo un giro completo i valori si ripetono: sin(x + 2π) = sin x. La funzione si dice periodica, con periodo 2π. Il periodo è la lunghezza di un’onda completa."
    ),
    text(
      "Il seno parte da 0, sale a 1 in x = π/2, torna a 0 in x = π, scende a −1 in x = 3π/2 e torna a 0 in x = 2π. Il coseno fa lo stesso percorso ma parte da 1: è il grafico del seno spostato a sinistra di π/2."
    ),
    text(
      "Il seno è una funzione dispari: sin(−x) = −sin x. Il coseno è una funzione pari: cos(−x) = cos x."
    ),
    formula("y = A\\sin(\\omega x) + c \\qquad T = \\frac{2\\pi}{|\\omega|}"),
    text(
      "Il numero A cambia l’altezza dell’onda: l’ampiezza è |A|. Il numero c sposta tutto in verticale. Il massimo è c + |A|, il minimo è c − |A|."
    ),
    text(
      "Il numero ω cambia la velocità. Il periodo T diventa 2π diviso |ω|. Tutto questo vale allo stesso modo per il coseno."
    ),
    text(
      "Errore tipico: moltiplicare invece di dividere. y = sin(2x) corre due volte più veloce, quindi il periodo è la metà: π, non 4π."
    ),
  ],
  misconceptions: [
    {
      answer: 1,
      description:
        "Per il periodo moltiplichi 2π per il coefficiente di x invece di dividere",
      id: PERIODO_PRODOTTO,
      note: "Un coefficiente più grande fa correre l’onda più in fretta: il periodo si accorcia. Per sin(2x) è 2π ÷ 2 = π.",
      question: "Il periodo di y = sin(2x) è k · π. Quanto vale k?",
    },
  ],
  needs: [RADIANTI, SENO_COSENO],
  problems: listed([
    waveProblem(wave("sin", 3), ["max"]),
    waveProblem(wave("cos", 2), ["min"]),
    waveProblem(wave("sin", 1, [2, 1]), ["period"]),
    waveProblem(wave("sin", 2, [1, 1], 1), ["max", "min"]),
    waveProblem(wave("cos", 1, [1, 2]), ["period"]),
    {
      prompt: [
        text(
          "Considera l’intervallo da x = 0 a x = 2π, estremi compresi. Quante volte si annulla ciascuna funzione?"
        ),
      ],
      steps: [
        ask(
          "Zeri di y = sin x",
          zerosIn((angle) => sineOf(angle).root === 0)
        ),
        ask(
          "Zeri di y = cos x",
          zerosIn((angle) => cosineOf(angle).root === 0)
        ),
      ],
    },
    waveProblem(wave("sin", 5, [2, 1]), ["max", "period"]),
    waveProblem(wave("sin", 1, [3, 1]), ["period"]),
    waveProblem(wave("sin", -2, [1, 1], 3), ["max", "min"]),
    {
      prompt: [
        text(
          "Trova il più piccolo x positivo in cui y = sin x raggiunge il massimo, e il più piccolo x positivo in cui y = cos x raggiunge il minimo. Scrivi ciascuno come k · π."
        ),
      ],
      steps: [
        ask(
          "Massimo del seno: k =",
          (ANGLES.find((angle) => valueOf(sineOf(angle)) === 1) ?? 0) / 180
        ),
        ask(
          "Minimo del coseno: k =",
          (ANGLES.find((angle) => valueOf(cosineOf(angle)) === -1) ?? 0) / 180
        ),
      ],
    },
    waveProblem(wave("cos", 4, [4, 1]), ["max", "period"]),
    plainPeriod("y = \\sin(\\pi x)", 1, 1),
    waveProblem(wave("cos", -3, [2, 1], 4), ["max", "min", "period"]),
    waveProblem(wave("sin", 2, [1, 3], -1), ["max", "min", "period"]),
  ]),
  title: "I grafici di seno e coseno: periodo e ampiezza",
  unit: UNIT,
});

// -- Elementary equations ------------------------------------------------------

const matches = (first: Surd, second: Surd): boolean =>
  first.root === second.root && first.sign === second.sign;

const surd = (sign: number, root: number): Surd => ({ root, sign });

/** True when tan of the angle is sign · √(top / bottom). */
const tangentIs = (
  degrees: number,
  sign: number,
  top: number,
  bottom: number
): boolean => {
  const sine = sineOf(degrees);
  const cosine = cosineOf(degrees);

  return (
    cosine.root !== 0 &&
    sine.root * bottom === cosine.root * top &&
    (top === 0 || sine.sign * cosine.sign === sign)
  );
};

interface Equation {
  readonly tex: string;
  readonly holds: (degrees: number) => boolean;
  /** A sine equation with two solutions, where the cosine rule gives a wrong one. */
  readonly sine?: boolean;
  /** Ask the solutions as multiples of π instead of in degrees. */
  readonly radians?: boolean;
}

const RANGE_DEGREES = "Considera solo gli angoli con 0° ≤ x < 360°.";

const RANGE_RADIANS =
  "Considera solo gli angoli con 0 ≤ x < 2π e scrivi ogni soluzione come k · π.";

const equationSteps = (entry: Equation): readonly StepSpec[] => {
  const solutions = ANGLES.filter(entry.holds);
  const smallest = solutions.at(0) ?? 0;
  const largest = solutions.at(-1) ?? 0;
  const count = ask("Quante soluzioni ci sono?", solutions.length);

  if (solutions.length === 0) {
    return [count];
  }

  if (solutions.length === 1) {
    return [ask("Soluzione, in gradi", smallest), count];
  }

  if (entry.radians === true) {
    return [
      ask("Soluzione più piccola: k =", smallest / 180),
      ask("Soluzione più grande: k =", largest / 180),
      count,
    ];
  }

  return [
    ask("Soluzione più piccola, in gradi", smallest),
    ask(
      "Soluzione più grande, in gradi",
      largest,
      entry.sine === true ? trapOf(REGOLA_COSENO, 360 - smallest) : {}
    ),
    count,
  ];
};

const equations: readonly Equation[] = [
  { holds: (x) => matches(sineOf(x), surd(1, 4)), tex: "\\sin x = 1" },
  { holds: (x) => matches(cosineOf(x), surd(-1, 4)), tex: "\\cos x = -1" },
  {
    holds: (x) => matches(sineOf(x), surd(1, 1)),
    sine: true,
    tex: "\\sin x = \\frac{1}{2}",
  },
  {
    holds: (x) => matches(cosineOf(x), surd(1, 1)),
    tex: "\\cos x = \\frac{1}{2}",
  },
  { holds: (x) => valueOf(sineOf(x)) === 2, tex: "\\sin x = 2" },
  { holds: (x) => tangentIs(x, 1, 1, 1), tex: "\\tan x = 1" },
  {
    holds: (x) => matches(sineOf(x), surd(1, 2)),
    sine: true,
    tex: "\\sin x = \\frac{\\sqrt{2}}{2}",
  },
  {
    holds: (x) => matches(cosineOf(x), surd(-1, 1)),
    tex: "\\cos x = -\\frac{1}{2}",
  },
  {
    holds: (x) => matches(sineOf(x), surd(-1, 1)),
    tex: "\\sin x = -\\frac{1}{2}",
  },
  {
    holds: (x) => matches(cosineOf(x), surd(1, 3)),
    tex: "2\\cos x - \\sqrt{3} = 0",
  },
  { holds: (x) => tangentIs(x, -1, 1, 1), tex: "\\tan x = -1" },
  {
    holds: (x) => matches(sineOf(x), surd(1, 3)),
    radians: true,
    tex: "\\sin x = \\frac{\\sqrt{3}}{2}",
  },
  { holds: (x) => sineOf(x).root === 1, tex: "\\sin^{2} x = \\frac{1}{4}" },
  {
    holds: (x) => matches(sineOf(2 * x), surd(1, 3)),
    tex: "\\sin(2x) = \\frac{\\sqrt{3}}{2}",
  },
];

const equazioni = skill({
  after: [TANGENTE, "mat.e.due-passi"],
  contains: [
    [VALORI, 0.6],
    [QUADRANTI, 0.6],
  ],
  example: {
    prompt: [
      text("Risolvi, con 0° ≤ x < 360°."),
      formula("2\\sin x + \\sqrt{3} = 0"),
    ],
    steps: [
      [
        text("Isola il seno, come in un’equazione di primo grado."),
        formula("\\sin x = -\\frac{\\sqrt{3}}{2}"),
      ],
      [
        text(
          "Il valore √3/2 è il seno di 60°. Il seno è negativo nel terzo e nel quarto quadrante."
        ),
      ],
      [
        text("Costruisci i due angoli con angolo associato 60°."),
        formula(
          "x = 180^{\\circ} + 60^{\\circ} = 240^{\\circ} \\qquad x = 360^{\\circ} - 60^{\\circ} = 300^{\\circ}"
        ),
      ],
    ],
  },
  id: EQUAZIONI,
  lesson: [
    text(
      "Un’equazione goniometrica elementare chiede: per quali angoli x il seno, il coseno o la tangente vale un numero dato m?"
    ),
    text(
      "sin x = m. Cerchi i punti della circonferenza con y = m. Se m è tra −1 e 1 sono due: uno ad angolo α e uno ad angolo 180° − α."
    ),
    formula(
      "\\sin x = \\frac{1}{2}: \\qquad x = 30^{\\circ} \\qquad x = 180^{\\circ} - 30^{\\circ} = 150^{\\circ}"
    ),
    text(
      "cos x = m. Cerchi i punti con x = m. Sono uno sopra e uno sotto l’asse x: uno ad angolo α e uno ad angolo 360° − α."
    ),
    formula(
      "\\cos x = \\frac{1}{2}: \\qquad x = 60^{\\circ} \\qquad x = 360^{\\circ} - 60^{\\circ} = 300^{\\circ}"
    ),
    text(
      "tan x = m. Ha soluzioni per qualsiasi m. Le soluzioni distano 180° l’una dall’altra: α e α + 180°."
    ),
    text(
      "Se m è maggiore di 1 o minore di −1, sin x = m e cos x = m non hanno soluzioni. Se m vale 1 o −1 i due punti coincidono: una sola soluzione per giro."
    ),
    text(
      "Ogni soluzione si ripete a ogni giro. Tutte le soluzioni si ottengono sommando k · 360°, con k intero. Per la tangente si somma k · 180°."
    ),
    text(
      "Errore tipico: usare per il seno la regola del coseno. La seconda soluzione di sin x = m è 180° − α, non 360° − α."
    ),
  ],
  misconceptions: [
    {
      answer: 150,
      description:
        "Per il seno prendi come seconda soluzione 360° − α, che è la regola del coseno",
      id: REGOLA_COSENO,
      note: "Due angoli con lo stesso seno stanno alla stessa altezza, a destra e a sinistra dell’asse y: α e 180° − α. Qui 180° − 30° = 150°.",
      question:
        "sin x = 1/2 ha due soluzioni tra 0° e 360°. Una è 30°. Quanto vale l’altra, in gradi?",
    },
  ],
  needs: [VALORI, QUADRANTI],
  problems: ramp(equations, (entry) => ({
    prompt: [
      text(
        `Risolvi l’equazione. ${entry.radians === true ? RANGE_RADIANS : RANGE_DEGREES}`
      ),
      formula(entry.tex),
    ],
    steps: equationSteps(entry),
  })),
  title: "Equazioni goniometriche elementari",
  unit: UNIT,
});

// -- Right triangles -----------------------------------------------------------

/** A length times a value given in hundredths. */
const scaled = (length: number, hundredths: number): number =>
  (length * hundredths) / 100;

const TRIANGLE = "In un triangolo rettangolo, α è uno degli angoli acuti.";

/** The notable angle whose sine is opposite / hypotenuse. */
const angleWithSine = (opposite: number, hypotenuse: number): number =>
  [30, 45, 60].find(
    (angle) =>
      sineOf(angle).root * hypotenuse * hypotenuse === 4 * opposite * opposite
  ) ?? 0;

const triangoli = skill({
  after: [RELAZIONE, "mat.e.un-passo", "mat.r.distanza"],
  contains: [[VALORI, 0.4]],
  example: {
    prompt: [
      text(
        "In un triangolo rettangolo l’ipotenusa misura 12 e un angolo acuto α misura 30°. Trova i due cateti."
      ),
    ],
    steps: [
      [
        text("Cateto opposto ad α: ipotenusa per seno."),
        formula("12 \\cdot \\sin 30^{\\circ} = 12 \\cdot \\frac{1}{2} = 6"),
      ],
      [
        text("Cateto adiacente ad α: ipotenusa per coseno."),
        formula(
          "12 \\cdot \\cos 30^{\\circ} = 12 \\cdot \\frac{\\sqrt{3}}{2} = 6\\sqrt{3}"
        ),
      ],
    ],
  },
  id: TRIANGOLI,
  lesson: [
    text(
      "In un triangolo rettangolo il lato più lungo, di fronte all’angolo retto, è l’ipotenusa. Gli altri due lati sono i cateti."
    ),
    text(
      "Scegli uno dei due angoli acuti e chiamalo α. Il cateto di fronte ad α è il cateto opposto. Il cateto che tocca α è il cateto adiacente."
    ),
    formula(
      "\\sin \\alpha = \\frac{\\text{opposto}}{\\text{ipotenusa}} \\qquad \\cos \\alpha = \\frac{\\text{adiacente}}{\\text{ipotenusa}} \\qquad \\tan \\alpha = \\frac{\\text{opposto}}{\\text{adiacente}}"
    ),
    text(
      "Esempio con i lati 3, 4 e 5. Se il cateto opposto ad α misura 3, allora sin α = 3/5 = 0,6, cos α = 4/5 = 0,8 e tan α = 3/4 = 0,75."
    ),
    text("Le stesse formule, girate, danno i lati."),
    formula(
      "\\text{opposto} = \\text{ipotenusa} \\cdot \\sin \\alpha \\qquad \\text{adiacente} = \\text{ipotenusa} \\cdot \\cos \\alpha \\qquad \\text{opposto} = \\text{adiacente} \\cdot \\tan \\alpha"
    ),
    text(
      "Come scegliere: guarda quale lato conosci e quale cerchi. Ipotenusa e cateto opposto: seno. Ipotenusa e cateto adiacente: coseno. I due cateti: tangente."
    ),
    text(
      "Errore tipico: scambiare cateto opposto e cateto adiacente. Opposto vuol dire di fronte all’angolo, senza toccarlo."
    ),
  ],
  misconceptions: [
    {
      answer: 0.6,
      description:
        "Scambi cateto opposto e cateto adiacente: usi il seno al posto del coseno o viceversa",
      id: CATETI,
      note: "Il seno usa il cateto di fronte all’angolo: sin α = opposto ÷ ipotenusa = 3 ÷ 5 = 0,6.",
      question:
        "In un triangolo rettangolo il cateto opposto ad α misura 3, quello adiacente 4 e l’ipotenusa 5. Quanto vale sin α?",
    },
  ],
  needs: [VALORI, TANGENTE],
  problems: listed([
    {
      prompt: [
        text(
          `${TRIANGLE} Il cateto opposto ad α misura 3, il cateto adiacente 4 e l’ipotenusa 5.`
        ),
      ],
      steps: [ask("sin α =", 3 / 5, trapOf(CATETI, 4 / 5))],
    },
    {
      prompt: [
        text(
          `${TRIANGLE} Il cateto opposto ad α misura 6, il cateto adiacente 8 e l’ipotenusa 10.`
        ),
      ],
      steps: [
        ask("cos α =", 8 / 10, trapOf(CATETI, 6 / 10)),
        ask("tan α =", 6 / 8, trapOf(CATETI, 8 / 6)),
      ],
    },
    {
      prompt: [
        text(
          `${TRIANGLE} L’ipotenusa misura 10 e α = 30°. Trova il cateto opposto ad α.`
        ),
      ],
      steps: [ask("Cateto opposto", 10 * valueOf(sineOf(30)))],
    },
    {
      prompt: [
        text(
          `${TRIANGLE} L’ipotenusa misura 8 e α = 60°. Trova il cateto adiacente ad α.`
        ),
      ],
      steps: [ask("Cateto adiacente", 8 * valueOf(cosineOf(60)))],
    },
    {
      prompt: [
        text(
          `${TRIANGLE} Il cateto adiacente ad α misura 7 e α = 45°. Trova il cateto opposto.`
        ),
      ],
      steps: [ask("Cateto opposto", 7 * tangentOf(45))],
    },
    {
      prompt: [
        text(
          `${TRIANGLE} Il cateto opposto ad α misura 6 e α = 30°. Trova l’ipotenusa.`
        ),
      ],
      steps: [ask("Ipotenusa", 6 / valueOf(sineOf(30)))],
    },
    {
      prompt: [
        text(
          `${TRIANGLE} L’ipotenusa misura 20, sin α = 0,6 e cos α = 0,8. Trova i due cateti.`
        ),
      ],
      steps: [
        ask(
          "Cateto opposto ad α",
          scaled(20, 60),
          trapOf(CATETI, scaled(20, 80))
        ),
        ask(
          "Cateto adiacente ad α",
          scaled(20, 80),
          trapOf(CATETI, scaled(20, 60))
        ),
      ],
    },
    {
      prompt: [
        text(
          "Una scala lunga 5 m è appoggiata a un muro verticale. Forma con il pavimento un angolo di 60°. Quanto dista dal muro il piede della scala?"
        ),
      ],
      steps: [ask("Distanza in metri", 5 * valueOf(cosineOf(60)))],
    },
    {
      prompt: [
        text(
          `${TRIANGLE} Il cateto adiacente ad α misura 12 e tan α = 0,75. Trova il cateto opposto.`
        ),
      ],
      steps: [ask("Cateto opposto", scaled(12, 75))],
    },
    {
      prompt: [
        text(
          "In un triangolo rettangolo i cateti misurano 6 e 8. Chiama α l’angolo opposto al cateto che misura 6. Trova l’ipotenusa e poi sin α."
        ),
      ],
      steps: [
        ask("Ipotenusa", Math.hypot(6, 8), { topicId: "mat.r.distanza" }),
        ask(
          "sin α =",
          6 / Math.hypot(6, 8),
          trapOf(CATETI, 8 / Math.hypot(6, 8))
        ),
      ],
    },
    {
      prompt: [
        text(
          `${TRIANGLE} Il cateto opposto ad α misura 4 e l’ipotenusa 8. Quanto misura α?`
        ),
      ],
      steps: [ask("α in gradi", angleWithSine(4, 8))],
    },
    {
      prompt: [
        text(
          "Un palo verticale fa un’ombra lunga 50 m sul terreno piano. I raggi del sole formano con il terreno un angolo di 35°. Usa tan 35° ≈ 0,7. Quanto è alto il palo?"
        ),
      ],
      steps: [ask("Altezza in metri", scaled(50, 70))],
    },
    {
      prompt: [
        text(
          "Una rampa rettilinea è lunga 50 m e forma con il piano orizzontale un angolo di 20°. Usa sin 20° ≈ 0,34. Di quanti metri si sale percorrendola tutta?"
        ),
      ],
      steps: [ask("Dislivello in metri", scaled(50, 34))],
    },
    {
      prompt: [
        text(
          `${TRIANGLE} Il cateto opposto ad α misura 9, sin α = 0,6 e cos α = 0,8. Trova l’ipotenusa e poi il cateto adiacente.`
        ),
      ],
      steps: [
        ask("Ipotenusa", (9 * 100) / 60),
        ask("Cateto adiacente", scaled((9 * 100) / 60, 80)),
      ],
    },
  ]),
  title: "Triangoli rettangoli",
  unit: UNIT,
});

export const goniometria = [
  radianti,
  senoCoseno,
  valoriNotevoli,
  tangente,
  relazioneFondamentale,
  quadranti,
  grafici,
  equazioni,
  triangoli,
];
