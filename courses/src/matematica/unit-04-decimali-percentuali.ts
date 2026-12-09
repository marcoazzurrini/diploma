import {
  ask,
  askFraction,
  formula,
  fraction,
  fractionTex,
  ramp,
  skill,
  text,
} from "./build.ts";
import type { ProblemSpec } from "./build.ts";

/**
 * Unit 4: decimal numbers, ratios, proportions and percentages. It builds on
 * fractions and ends with discounts, VAT and successive percentages.
 */

const UNIT = "Decimali, percentuali, proporzioni";

const FRAZIONE = "mat.q.concetto";
const EQUIVALENTI = "mat.q.equivalenti";
const SEMPLIFICARE = "mat.q.semplificare";
const FRAZIONE_DI = "mat.q.frazione-di";
const ORDINE_PARENTESI = "mat.n.ordine-parentesi";

const DECIMALI = "mat.d.decimali";
const OPERAZIONI = "mat.d.decimali-operazioni";
const POTENZE_DIECI = "mat.d.potenze-dieci";
const FRAZIONE_DECIMALE = "mat.d.frazione-decimale";
const DECIMALE_FRAZIONE = "mat.d.decimale-frazione";
const PERIODICI = "mat.d.periodici";
const ARROTONDARE = "mat.d.arrotondare";
const RAPPORTI = "mat.d.rapporti";
const PROPORZIONI = "mat.d.proporzioni";
const DIRETTA = "mat.d.proporzionalita-diretta";
const INVERSA = "mat.d.proporzionalita-inversa";
const PERCENTUALE = "mat.d.percentuale";
const PERCENTUALE_DI = "mat.d.percentuale-di";
const TROVARE_PERCENTUALE = "mat.d.trovare-percentuale";
const TROVARE_TOTALE = "mat.d.trovare-totale";
const AUMENTO_SCONTO = "mat.d.aumento-sconto";
const VARIAZIONE = "mat.d.variazione";

const PIU_CIFRE = "mat.d.decimali.piu-cifre";
const VIRGOLE_ALLINEATE = "mat.d.decimali-operazioni.virgola";
const VERSO = "mat.d.potenze-dieci.verso";
const LINEA_VIRGOLA = "mat.d.frazione-decimale.virgola";
const NON_RIDOTTA = "mat.d.decimale-frazione.non-ridotta";
const DENOMINATORE_DIECI = "mat.d.periodici.dieci";
const TAGLIO = "mat.d.arrotondare.taglio";
const ORDINE_INVERTITO = "mat.d.rapporti.ordine";
const ADDITIVO = "mat.d.proporzionalita-diretta.additivo";
const DIRETTA_PER_INVERSA = "mat.d.proporzionalita-inversa.diretta";
const DIVISO_DIECI = "mat.d.percentuale.dieci";
const DIVIDE_PER_PERCENTO = "mat.d.percentuale-di.divide";
const PARTE_DELLA_PARTE = "mat.d.trovare-totale.parte";
const BASE_FINALE = "mat.d.aumento-sconto.base";
const VARIAZIONE_BASE = "mat.d.variazione.base";
const SOMMA_PERCENTUALI = "mat.d.variazione.somma";

type Draft = Omit<ProblemSpec, "difficulty">;

/** Problems already written out, listed from easy to hard. */
const inOrder = (drafts: readonly Draft[]) => ramp(drafts, (draft) => draft);

/** Removes the floating point dust: answers have two decimals at most. */
const round2 = (value: number): number => Math.round(value * 100) / 100;

/** A number as it is written in an Italian sentence, with the comma. */
const comma = (value: number): string => String(value).replace(".", ",");

/** A number inside a formula, with the comma that TeX does not space out. */
const tex = (value: number): string => String(value).replace(".", "{,}");

/** An amount of money: whole euros, or euros with two decimals. */
const euro = (value: number): string =>
  Number.isInteger(value)
    ? `${value} €`
    : `${value.toFixed(2).replace(".", ",")} €`;

const trapOf = (misconceptionId: string, value: number) => ({
  trap: { misconceptionId, value },
});

const optionalTrap = (misconceptionId: string, value: number | undefined) =>
  value === undefined ? {} : trapOf(misconceptionId, value);

const PLACE = {
  hundredths: { name: "dei centesimi", weight: 1 },
  tenths: { name: "dei decimi", weight: 10 },
  units: { name: "delle unità", weight: 100 },
} as const;

/** Asks for one digit of a number given in hundredths. */
const digitDraft = (hundredths: number, place: keyof typeof PLACE): Draft => ({
  prompt: [text(`Considera il numero ${comma(hundredths / 100)}.`)],
  steps: [
    ask(
      `Cifra ${PLACE[place].name}`,
      Math.floor(hundredths / PLACE[place].weight) % 10
    ),
  ],
});

const countDraft = (count: number, unit: "decimi" | "centesimi"): Draft => ({
  prompt: [text(`Scrivi come numero decimale: ${count} ${unit}.`)],
  steps: [ask("Numero decimale", count / (unit === "decimi" ? 10 : 100))],
});

const listed = (parts: readonly string[]): string =>
  parts.length < 2
    ? parts.join("")
    : `${parts.slice(0, -1).join(", ")} e ${parts.at(-1) ?? ""}`;

/** Asks for the number made of the given tens, units, tenths and hundredths. */
const composeDraft = (
  tens: number,
  units: number,
  tenths: number,
  hundredths: number
): Draft => {
  const named = [
    [tens, "decine"],
    [units, "unità"],
    [tenths, "decimi"],
    [hundredths, "centesimi"],
  ] as const;

  const parts = named.flatMap(([count, name]) =>
    count > 0 ? [`${count} ${name}`] : []
  );

  return {
    prompt: [text(`Scrivi il numero formato da ${listed(parts)}.`)],
    steps: [
      ask(
        "Numero decimale",
        (tens * 1000 + units * 100 + tenths * 10 + hundredths) / 100
      ),
    ],
  };
};

/** Asks for the largest of the numbers; `slip` is the one with more digits. */
const compareDraft = (values: readonly number[], slip?: number): Draft => ({
  prompt: [
    text(
      values.length === 2
        ? "Quale dei due numeri è più grande?"
        : "Trova il numero più grande e il più piccolo."
    ),
    formula(values.map(tex).join(" \\qquad ")),
  ],
  steps: [
    ask(
      "Numero più grande",
      Math.max(...values),
      optionalTrap(PIU_CIFRE, slip)
    ),
    ...(values.length > 2
      ? [ask("Numero più piccolo", Math.min(...values))]
      : []),
  ],
});

const decimali = skill({
  after: [FRAZIONE],
  example: {
    prompt: [
      text("Metti in ordine dal più piccolo al più grande."),
      formula("1{,}3 \\qquad 1{,}28 \\qquad 1{,}09"),
    ],
    steps: [
      [
        text("Pareggia le cifre decimali con uno zero in fondo."),
        formula("1{,}30 \\qquad 1{,}28 \\qquad 1{,}09"),
      ],
      [
        text(
          "La parte intera è 1 per tutti. Confronta i decimi: 3, 2 e 0. Il più piccolo è 1,09, il più grande è 1,30."
        ),
      ],
      [text("Scrivi l’ordine."), formula("1{,}09 < 1{,}28 < 1{,}3")],
    ],
  },
  id: DECIMALI,
  lesson: [
    text(
      "Un numero decimale ha una virgola. A sinistra della virgola c’è la parte intera, a destra la parte decimale."
    ),
    text(
      "La prima cifra dopo la virgola conta i decimi. La seconda conta i centesimi, la terza i millesimi. Un decimo è 1/10, un centesimo è 1/100."
    ),
    formula("3{,}47 = 3 + \\frac{4}{10} + \\frac{7}{100}"),
    text(
      "Gli zeri in fondo alla parte decimale non cambiano il numero: 2,5 e 2,50 sono uguali. Uno zero in mezzo invece conta: 2,05 è diverso da 2,5."
    ),
    text(
      "Per confrontare due decimali guarda prima la parte intera. Se è uguale, confronta i decimi. Se sono uguali anche quelli, confronta i centesimi."
    ),
    formula("2{,}1 > 2{,}09 \\qquad 0{,}8 > 0{,}15"),
    text(
      "L’errore tipico è pensare che più cifre vogliano dire numero più grande. Trucco: pareggia le cifre con gli zeri. 0,8 diventa 0,80, e 80 centesimi sono più di 15 centesimi."
    ),
  ],
  misconceptions: [
    {
      answer: 0.6,
      description:
        "Pensi che il numero con più cifre dopo la virgola sia il più grande",
      id: PIU_CIFRE,
      note: "Conta la posizione delle cifre, non quante sono. 0,6 è 0,60, cioè 60 centesimi: più di 45 centesimi.",
      question: "Qual è il più grande tra 0,6 e 0,45? Scrivi il numero.",
    },
  ],
  problems: inOrder([
    digitDraft(470, "tenths"),
    countDraft(8, "decimi"),
    digitDraft(347, "hundredths"),
    compareDraft([0.5, 0.3]),
    composeDraft(0, 2, 5, 0),
    countDraft(47, "centesimi"),
    compareDraft([0.8, 0.15], 0.15),
    digitDraft(1206, "tenths"),
    composeDraft(0, 6, 0, 4),
    compareDraft([2.09, 2.1], 2.09),
    countDraft(125, "centesimi"),
    composeDraft(3, 0, 0, 7),
    compareDraft([0.7, 0.65, 0.07], 0.65),
    compareDraft([1.5, 1.48, 1.09], 1.48),
  ]),
  title: "Numeri decimali e valore delle cifre",
  unit: UNIT,
});

/** An expression as it is printed, its value and the value a typical slip gives. */
interface Expression {
  readonly tex: string;
  readonly value: number;
  readonly slip?: number;
}

const expressions = (entries: readonly Expression[], misconceptionId: string) =>
  ramp(entries, (entry) => ({
    prompt: [text("Calcola."), formula(entry.tex)],
    steps: [
      ask("Risultato", entry.value, optionalTrap(misconceptionId, entry.slip)),
    ],
  }));

const operazioni = skill({
  after: [ORDINE_PARENTESI],
  example: {
    prompt: [formula("3{,}6 \\cdot 0{,}25")],
    steps: [
      [
        text("Moltiplica senza guardare le virgole."),
        formula("36 \\cdot 25 = 900"),
      ],
      [
        text(
          "Conta le cifre decimali: una in 3,6 e due in 0,25. In tutto tre."
        ),
      ],
      [
        text("Metti la virgola in modo da avere tre cifre decimali."),
        formula("0{,}900 = 0{,}9"),
      ],
    ],
  },
  id: OPERAZIONI,
  lesson: [
    text(
      "Addizione e sottrazione: metti i numeri in colonna con le virgole una sotto l’altra. Se le cifre decimali non sono pari, aggiungi zeri in fondo."
    ),
    formula("2{,}5 + 1{,}75 = 2{,}50 + 1{,}75 = 4{,}25"),
    text(
      "Moltiplicazione: moltiplica come se le virgole non ci fossero. Poi conta le cifre decimali dei due fattori insieme: il risultato ne ha altrettante."
    ),
    formula(
      "1{,}2 \\cdot 0{,}4 \\qquad 12 \\cdot 4 = 48 \\qquad \\text{due cifre decimali: } 0{,}48"
    ),
    text(
      "Attenzione: nella moltiplicazione le virgole non si allineano. 0,3 · 0,2 fa 0,06 e non 0,6, perché le cifre decimali sono una più una, cioè due."
    ),
    text(
      "Divisione per un numero intero: dividi come al solito. Quando arrivi alla virgola del dividendo, metti la virgola anche nel risultato."
    ),
    formula("7{,}2 \\div 3 = 2{,}4 \\qquad 0{,}84 \\div 4 = 0{,}21"),
    text(
      "Nelle espressioni l’ordine è quello che conosci: parentesi, poi moltiplicazioni e divisioni, poi addizioni e sottrazioni."
    ),
  ],
  misconceptions: [
    {
      answer: 0.08,
      description:
        "Nella moltiplicazione tieni le cifre decimali di un solo fattore, come se allineassi le virgole",
      id: VIRGOLE_ALLINEATE,
      note: "Le cifre decimali dei due fattori si sommano. 0,2 · 0,4: 2 · 4 = 8, con due cifre decimali, quindi 0,08.",
      question: "Quanto fa 0,2 · 0,4?",
    },
  ],
  needs: [DECIMALI],
  problems: expressions(
    [
      { tex: "0{,}3 + 0{,}4", value: round2(0.3 + 0.4) },
      { tex: "1{,}5 + 2{,}3", value: round2(1.5 + 2.3) },
      { tex: "5{,}8 - 2{,}3", value: round2(5.8 - 2.3) },
      { tex: "2{,}5 + 1{,}75", value: round2(2.5 + 1.75) },
      { tex: "4 - 1{,}5", value: round2(4 - 1.5) },
      { tex: "0{,}2 \\cdot 3", value: round2(0.2 * 3) },
      { tex: "6{,}05 - 2{,}8", value: round2(6.05 - 2.8) },
      {
        slip: round2(0.3 * 0.2 * 10),
        tex: "0{,}3 \\cdot 0{,}2",
        value: round2(0.3 * 0.2),
      },
      { tex: "7{,}2 \\div 3", value: round2(7.2 / 3) },
      {
        slip: round2(1.2 * 0.4 * 10),
        tex: "1{,}2 \\cdot 0{,}4",
        value: round2(1.2 * 0.4),
      },
      { tex: "0{,}84 \\div 4", value: round2(0.84 / 4) },
      {
        tex: "10 - 3{,}45 + 0{,}8",
        value: round2(10 - 3.45 + 0.8),
      },
      {
        slip: round2(1.5 * 0.6 * 10 - 0.25),
        tex: "1{,}5 \\cdot 0{,}6 - 0{,}25",
        value: round2(1.5 * 0.6 - 0.25),
      },
      {
        tex: "(2{,}4 + 0{,}6) \\cdot 0{,}15",
        value: round2((2.4 + 0.6) * 0.15),
      },
    ],
    VIRGOLE_ALLINEATE
  ),
  title: "Operazioni con i decimali",
  unit: UNIT,
});

/** True for 0,1 and 0,01: the factors that hide a division by 10 or 100. */
const isSmallPower = (value: number): boolean =>
  value === 0.1 || value === 0.01;

const potenzeDieci = skill({
  contains: [[OPERAZIONI, 0.3]],
  example: {
    prompt: [formula("1{,}5 \\div 0{,}06")],
    steps: [
      [
        text(
          "Il divisore 0,06 ha due cifre decimali. Sposta la virgola di due posti a destra in tutti e due i numeri."
        ),
        formula("1{,}5 \\rightarrow 150 \\qquad 0{,}06 \\rightarrow 6"),
      ],
      [
        text("Ora il divisore è intero. Fai la divisione."),
        formula("150 \\div 6 = 25"),
      ],
      [text("Controlla."), formula("25 \\cdot 0{,}06 = 1{,}5")],
    ],
  },
  id: POTENZE_DIECI,
  lesson: [
    text(
      "Moltiplicare per 10 sposta la virgola di un posto a destra. Per 100 di due posti, per 1000 di tre: tanti posti quanti sono gli zeri."
    ),
    formula(
      "3{,}47 \\cdot 10 = 34{,}7 \\qquad 3{,}47 \\cdot 100 = 347 \\qquad 3{,}47 \\cdot 1000 = 3470"
    ),
    text(
      "Se le cifre finiscono, aggiungi zeri. Un numero intero ha la virgola nascosta in fondo: 7 è 7,0."
    ),
    text(
      "Dividere per 10, 100, 1000 sposta la virgola a sinistra, di tanti posti quanti sono gli zeri. Se serve, metti zeri davanti."
    ),
    formula("56 \\div 10 = 5{,}6 \\qquad 8 \\div 100 = 0{,}08"),
    text(
      "0,1 è un decimo. Moltiplicare per 0,1 vuol dire dividere per 10: il numero diventa più piccolo. Moltiplicare per 0,01 vuol dire dividere per 100. L’errore tipico è spostare la virgola a destra."
    ),
    formula("36 \\cdot 0{,}1 = 3{,}6 \\qquad 450 \\cdot 0{,}01 = 4{,}5"),
    text(
      "Divisione per un numero decimale: sposta la virgola a destra dello stesso numero di posti nel dividendo e nel divisore, finché il divisore è intero. Il risultato non cambia."
    ),
    formula("4{,}8 \\div 0{,}6 = 48 \\div 6 = 8"),
  ],
  misconceptions: [
    {
      answer: 8,
      description:
        "Con 0,1 e 0,01 sposti la virgola dalla parte sbagliata, come se fossero 10 e 100",
      id: VERSO,
      note: "0,1 è un decimo: moltiplicare per 0,1 è dividere per 10. 80 · 0,1 = 8, non 800.",
      question: "Quanto fa 80 · 0,1?",
    },
  ],
  needs: [DECIMALI, OPERAZIONI],
  problems: ramp(
    [
      [3.4, "per", 10],
      [0.25, "per", 100],
      [7, "per", 100],
      [56, "diviso", 10],
      [430, "diviso", 100],
      [8, "diviso", 100],
      [0.07, "per", 1000],
      [250, "diviso", 1000],
      [36, "per", 0.1],
      [450, "per", 0.01],
      [2.5, "diviso", 0.1],
      [7.5, "diviso", 0.5],
      [3.6, "diviso", 0.04],
      [0.84, "diviso", 1.2],
    ] as const,
    ([left, operation, right]) => {
      const product = round2(left * right);
      const quotient = round2(left / right);
      const times = operation === "per";

      return {
        prompt: [
          text("Calcola."),
          formula(`${tex(left)} ${times ? "\\cdot" : "\\div"} ${tex(right)}`),
        ],
        steps: [
          ask(
            "Risultato",
            times ? product : quotient,
            isSmallPower(right) ? trapOf(VERSO, times ? quotient : product) : {}
          ),
        ],
      };
    }
  ),
  title: "Moltiplicare e dividere per 10, 100, 1000",
  unit: UNIT,
});

const frazioneDecimale = skill({
  after: [EQUIVALENTI, OPERAZIONI],
  example: {
    prompt: [
      text("Scrivi la frazione come numero decimale."),
      formula("\\frac{7}{8}"),
    ],
    steps: [
      [
        text("Fai 7 ÷ 8. L’8 nel 7 sta 0 volte: scrivi 0 e la virgola."),
        formula("70 \\div 8 = 8 \\text{ resto } 6"),
      ],
      [
        text("Aggiungi uno zero al resto e continua."),
        formula(
          "60 \\div 8 = 7 \\text{ resto } 4 \\qquad 40 \\div 8 = 5 \\text{ resto } 0"
        ),
      ],
      [
        text("Il resto è 0: la divisione è finita."),
        formula("\\frac{7}{8} = 0{,}875"),
      ],
    ],
  },
  id: FRAZIONE_DECIMALE,
  lesson: [
    text(
      "Una frazione è una divisione: numeratore diviso denominatore. Per avere il numero decimale basta fare quella divisione."
    ),
    formula("\\frac{3}{4} = 3 \\div 4 = 0{,}75"),
    text(
      "Quando il dividendo finisce, metti la virgola nel risultato e continua aggiungendo zeri. In 3 ÷ 4: il 4 nel 3 sta 0 volte. Poi 30 ÷ 4 fa 7 con resto 2. Poi 20 ÷ 4 fa 5."
    ),
    text(
      "Scorciatoia: se il denominatore può diventare 10 o 100, passa a una frazione equivalente e leggi subito il decimale."
    ),
    formula(
      "\\frac{3}{5} = \\frac{6}{10} = 0{,}6 \\qquad \\frac{7}{20} = \\frac{35}{100} = 0{,}35"
    ),
    text("Queste conviene saperle a memoria."),
    formula(
      "\\frac{1}{2} = 0{,}5 \\qquad \\frac{1}{4} = 0{,}25 \\qquad \\frac{3}{4} = 0{,}75 \\qquad \\frac{1}{5} = 0{,}2 \\qquad \\frac{1}{10} = 0{,}1"
    ),
    text(
      "Attenzione: 3/4 non è 3,4. La linea di frazione è una divisione, non una virgola. Se il numeratore è più piccolo del denominatore, il numero vale meno di 1."
    ),
  ],
  misconceptions: [
    {
      answer: 0.2,
      description:
        "Scrivi numeratore e denominatore ai due lati della virgola, senza fare la divisione",
      id: LINEA_VIRGOLA,
      note: "La linea di frazione è una divisione. 1/5 è 1 ÷ 5 = 0,2, non 1,5.",
      question: "Scrivi 1/5 come numero decimale.",
    },
  ],
  needs: [FRAZIONE, DECIMALI],
  problems: ramp(
    [
      [1, 2],
      [3, 10],
      [1, 4],
      [1, 5],
      [3, 4],
      [7, 100],
      [2, 5],
      [3, 2],
      [9, 20],
      [7, 4],
      [13, 25],
      [-3, 5],
      [11, 50],
      [27, 20],
    ] as const,
    ([top, bottom]) => ({
      prompt: [
        text("Scrivi la frazione come numero decimale."),
        formula(fractionTex(top, bottom)),
      ],
      steps: [
        ask(
          "Numero decimale",
          round2(top / bottom),
          top > 0 ? trapOf(LINEA_VIRGOLA, Number(`${top}.${bottom}`)) : {}
        ),
      ],
    })
  ),
  title: "Da frazione a numero decimale",
  unit: UNIT,
});

const decimaleFrazione = skill({
  after: [FRAZIONE_DECIMALE],
  contains: [[SEMPLIFICARE, 0.5]],
  example: {
    prompt: [
      text(
        "Scrivi il numero decimale come frazione ridotta ai minimi termini."
      ),
      formula("0{,}36"),
    ],
    steps: [
      [
        text("Le cifre decimali sono due: il denominatore è 100."),
        formula("0{,}36 = \\frac{36}{100}"),
      ],
      [
        text("Riduci. Il MCD di 36 e 100 è 4."),
        formula("\\frac{36 \\div 4}{100 \\div 4} = \\frac{9}{25}"),
      ],
    ],
  },
  id: DECIMALE_FRAZIONE,
  lesson: [
    text(
      "Per passare da decimale a frazione leggi il numero a voce. 0,7 si legge «7 decimi», quindi è 7/10. 0,25 si legge «25 centesimi», quindi è 25/100."
    ),
    text(
      "Regola. Al numeratore scrivi il numero senza la virgola. Al denominatore scrivi 1 seguito da tanti zeri quante sono le cifre decimali."
    ),
    formula(
      "0{,}7 = \\frac{7}{10} \\qquad 0{,}25 = \\frac{25}{100} \\qquad 1{,}5 = \\frac{15}{10}"
    ),
    text("Poi riduci ai minimi termini, come sai già fare."),
    formula(
      "\\frac{25}{100} = \\frac{1}{4} \\qquad \\frac{15}{10} = \\frac{3}{2}"
    ),
    text(
      "Attenzione agli zeri dopo la virgola: 0,05 ha due cifre decimali, quindi è 5/100 e non 5/10."
    ),
    text(
      "Una frazione con denominatore 10, 100 o 1000 si chiama frazione decimale."
    ),
  ],
  misconceptions: [
    {
      answer: 2,
      description:
        "Ti fermi alla frazione con denominatore 10 o 100 e non la riduci",
      id: NON_RIDOTTA,
      note: "0,5 = 5/10, e 5/10 si riduce dividendo sopra e sotto per 5: viene 1/2.",
      question:
        "Scrivi 0,5 come frazione ridotta ai minimi termini. Qual è il denominatore?",
      remedyTopicId: SEMPLIFICARE,
    },
  ],
  needs: [DECIMALI, SEMPLIFICARE],
  problems: ramp(
    [
      [7, 1],
      [5, 1],
      [25, 2],
      [2, 1],
      [75, 2],
      [15, 1],
      [5, 2],
      [12, 2],
      [24, 1],
      [45, 2],
      [125, 2],
      [375, 2],
      [125, 3],
      [625, 3],
    ] as const,
    ([digits, places]) => ({
      prompt: [
        text(
          "Scrivi il numero decimale come frazione ridotta ai minimi termini."
        ),
        formula(tex(digits / 10 ** places)),
      ],
      steps: askFraction(fraction(digits, 10 ** places), {
        misconceptionId: NON_RIDOTTA,
        top: digits,
      }),
    })
  ),
  title: "Da numero decimale a frazione",
  unit: UNIT,
});

/** A periodic number: whole part, digits before the period, repeating digits. */
interface Periodic {
  readonly whole: number;
  readonly anti: string;
  readonly period: string;
}

/**
 * The fraction a periodic number comes from: all the digits minus the digits
 * before the period, over as many 9 as period digits and as many 0 as
 * antiperiod digits.
 */
const generating = ({ whole, anti, period }: Periodic) =>
  fraction(
    Number(`${whole}${anti}${period}`) - Number(`${whole}${anti}`),
    (10 ** period.length - 1) * 10 ** anti.length
  );

const generatingDraft = (entry: Periodic): Draft => {
  const result = generating(entry);

  // The slip reads the period as a finite decimal: 0,333… taken as 3/10.
  const finite = fraction(
    Number(`${entry.whole}${entry.period}`),
    10 ** entry.period.length
  );

  return {
    prompt: [
      text("Trova la frazione generatrice, ridotta ai minimi termini."),
      formula(`${entry.whole}{,}${entry.anti}\\overline{${entry.period}}`),
    ],
    steps: [
      ask("Numeratore della frazione ridotta", result.top),
      ask(
        "Denominatore della frazione ridotta",
        result.bottom,
        entry.anti === "" ? trapOf(DENOMINATORE_DIECI, finite.bottom) : {}
      ),
    ],
  };
};

/** The digit in the given place after the comma of top ÷ bottom. */
const decimalDigit = (top: number, bottom: number, place: number): number =>
  Math.floor((top * 10 ** place) / bottom) % 10;

const repeatingDraft = (top: number, bottom: number): Draft => ({
  prompt: [
    text(
      `Fai la divisione ${top} ÷ ${bottom} e continua fino alla quarta cifra dopo la virgola.`
    ),
  ],
  steps: [
    ask("Prima cifra dopo la virgola", decimalDigit(top, bottom, 1)),
    ask("Cifra che si ripete", decimalDigit(top, bottom, 4)),
  ],
});

const periodici = skill({
  after: [DECIMALE_FRAZIONE],
  contains: [[SEMPLIFICARE, 0.4]],
  example: {
    prompt: [
      text("Trova la frazione generatrice, ridotta ai minimi termini."),
      formula("1{,}2\\overline{3}"),
    ],
    steps: [
      [
        text(
          "Il periodo è 3, una cifra. L’antiperiodo è 2, una cifra. Prima del periodo leggi 12."
        ),
      ],
      [
        text("Numeratore: tutto il numero senza virgola, meno 12."),
        formula("123 - 12 = 111"),
      ],
      [
        text("Denominatore: un 9 per il periodo, uno 0 per l’antiperiodo."),
        formula("\\frac{111}{90}"),
      ],
      [
        text("Riduci dividendo per 3."),
        formula("\\frac{111}{90} = \\frac{37}{30}"),
      ],
    ],
  },
  id: PERIODICI,
  lesson: [
    text(
      "Alcune divisioni non finiscono mai. In 1 ÷ 3 il resto è sempre 1, quindi la cifra 3 si ripete all’infinito."
    ),
    formula("\\frac{1}{3} = 0{,}333\\ldots = 0{,}\\overline{3}"),
    text(
      "Un numero così si chiama periodico. Le cifre che si ripetono sono il periodo: si scrivono una volta sola, con una lineetta sopra."
    ),
    text(
      "Le cifre tra la virgola e il periodo, se ci sono, formano l’antiperiodo. In 0,1666… l’antiperiodo è 1 e il periodo è 6."
    ),
    formula("\\frac{1}{6} = 0{,}1666\\ldots = 0{,}1\\overline{6}"),
    text(
      "La frazione da cui nasce un numero periodico si chiama frazione generatrice. Numeratore: scrivi il numero senza virgola, fino alla fine del primo periodo. Poi togli il numero formato dalle cifre prima del periodo."
    ),
    text(
      "Denominatore: tanti 9 quante sono le cifre del periodo, seguiti da tanti 0 quante sono le cifre dell’antiperiodo. Alla fine riduci."
    ),
    formula(
      "0{,}\\overline{3} = \\frac{3 - 0}{9} = \\frac{1}{3} \\qquad 0{,}1\\overline{6} = \\frac{16 - 1}{90} = \\frac{15}{90} = \\frac{1}{6}"
    ),
    text(
      "Errore tipico: mettere 10 al denominatore. 0,333… non è 3/10, perché 3/10 fa 0,3 e basta."
    ),
  ],
  misconceptions: [
    {
      answer: 9,
      description:
        "Tratti il numero periodico come un decimale finito e metti 10 o 100 al denominatore",
      id: DENOMINATORE_DIECI,
      note: "Per ogni cifra del periodo al denominatore va un 9. 0,777… = 7/9, mentre 7/10 è 0,7 e basta.",
      question: "Scrivi 0,777… come frazione. Qual è il denominatore?",
    },
  ],
  needs: [FRAZIONE_DECIMALE, SEMPLIFICARE],
  problems: inOrder([
    repeatingDraft(1, 3),
    repeatingDraft(2, 9),
    generatingDraft({ anti: "", period: "3", whole: 0 }),
    generatingDraft({ anti: "", period: "6", whole: 0 }),
    repeatingDraft(7, 6),
    generatingDraft({ anti: "", period: "5", whole: 0 }),
    generatingDraft({ anti: "", period: "27", whole: 0 }),
    generatingDraft({ anti: "1", period: "6", whole: 0 }),
    generatingDraft({ anti: "", period: "3", whole: 1 }),
    generatingDraft({ anti: "8", period: "3", whole: 0 }),
    generatingDraft({ anti: "", period: "45", whole: 0 }),
    generatingDraft({ anti: "2", period: "7", whole: 0 }),
    generatingDraft({ anti: "1", period: "6", whole: 2 }),
    generatingDraft({ anti: "41", period: "6", whole: 0 }),
  ]),
  title: "I numeri periodici",
  unit: UNIT,
});

const ROUNDING_PLACE = ["all’unità", "ai decimi", "ai centesimi"] as const;

/** Rounds a number given in thousandths, so that a final 5 is read exactly. */
const roundDraft = (thousandths: number, places: 0 | 1 | 2): Draft => {
  const kept = thousandths / 10 ** (3 - places);

  return {
    prompt: [
      text(`Arrotonda ${comma(thousandths / 1000)} ${ROUNDING_PLACE[places]}.`),
    ],
    steps: [
      ask(
        "Valore arrotondato",
        Math.round(kept) / 10 ** places,
        trapOf(TAGLIO, Math.floor(kept) / 10 ** places)
      ),
    ],
  };
};

const roundedQuotientDraft = (
  top: number,
  bottom: number,
  places: 0 | 1 | 2
): Draft => {
  const kept = (top * 10 ** places) / bottom;

  return {
    prompt: [
      text(
        `Calcola ${top} ÷ ${bottom} e arrotonda il risultato ${ROUNDING_PLACE[places]}.`
      ),
    ],
    steps: [
      ask(
        "Valore arrotondato",
        Math.round(kept) / 10 ** places,
        trapOf(TAGLIO, Math.floor(kept) / 10 ** places)
      ),
    ],
  };
};

const arrotondare = skill({
  after: [PERIODICI],
  example: {
    prompt: [text("Arrotonda 7,385 ai centesimi, poi ai decimi.")],
    steps: [
      [
        text(
          "Ai centesimi tieni 7,38. La prima cifra eliminata è 5: l’ultima cifra tenuta aumenta di 1."
        ),
        formula("7{,}385 \\approx 7{,}39"),
      ],
      [
        text(
          "Ai decimi riparti dal numero di partenza e tieni 7,3. La prima cifra eliminata è 8: il 3 diventa 4."
        ),
        formula("7{,}385 \\approx 7{,}4"),
      ],
    ],
  },
  id: ARROTONDARE,
  lesson: [
    text(
      "Arrotondare vuol dire sostituire un numero con uno vicino che ha meno cifre. Decidi tu l’ultima cifra da tenere: unità, decimi o centesimi."
    ),
    text(
      "Regola. Guarda solo la prima cifra che elimini. Se è 0, 1, 2, 3 o 4, l’ultima cifra tenuta resta uguale. Se è 5, 6, 7, 8 o 9, l’ultima cifra tenuta aumenta di 1."
    ),
    formula("3{,}42 \\approx 3{,}4 \\qquad 3{,}47 \\approx 3{,}5"),
    text(
      "Il segno ≈ si legge «circa uguale». Nel primo caso hai arrotondato per difetto, nel secondo per eccesso."
    ),
    text(
      "Se la cifra da aumentare è 9, diventa 0 e aumenta di 1 la cifra alla sua sinistra."
    ),
    formula("2{,}96 \\approx 3{,}0 = 3"),
    text(
      "Si guarda una sola cifra, una sola volta. 0,449 ai decimi fa 0,4, perché la prima cifra eliminata è 4. Non arrotondare a tappe: passare da 0,449 a 0,45 e poi a 0,5 è sbagliato."
    ),
    text(
      "Errore tipico: tagliare le cifre senza guardarle. 4,78 ai decimi fa 4,8 e non 4,7."
    ),
  ],
  misconceptions: [
    {
      answer: 4.8,
      description:
        "Tagli le cifre in più senza guardare la prima cifra eliminata",
      id: TAGLIO,
      note: "La prima cifra eliminata è 8, che è almeno 5: l’ultima cifra tenuta aumenta di 1. 4,78 diventa 4,8.",
      question: "Arrotonda 4,78 ai decimi.",
    },
  ],
  needs: [DECIMALI, FRAZIONE_DECIMALE],
  problems: inOrder([
    roundDraft(3700, 0),
    roundDraft(6200, 0),
    roundDraft(3470, 1),
    roundDraft(3420, 1),
    roundDraft(8500, 0),
    roundDraft(2718, 2),
    roundDraft(12_050, 1),
    roundDraft(1250, 1),
    roundDraft(2960, 1),
    roundDraft(449, 1),
    roundedQuotientDraft(10, 3, 2),
    roundedQuotientDraft(2, 3, 2),
    roundDraft(9995, 2),
    roundedQuotientDraft(20, 7, 1),
  ]),
  title: "Arrotondare",
  unit: UNIT,
});

const ratioValueDraft = (first: number, second: number): Draft => ({
  prompt: [
    text("Calcola il valore del rapporto."),
    formula(`${first} : ${second}`),
  ],
  steps: [ask("Valore", round2(first / second))],
});

/**
 * Asks for a ratio in lowest terms. With a story the order of the two terms
 * comes from the words, so swapping them is trapped.
 */
const ratioDraft = (first: number, second: number, story?: string): Draft => {
  const reduced = fraction(first, second);

  return {
    prompt:
      story === undefined
        ? [
            text("Riduci il rapporto ai minimi termini."),
            formula(`${first} : ${second}`),
          ]
        : [text(story)],
    steps: [
      ask(
        "Primo termine del rapporto ridotto",
        reduced.top,
        story === undefined ? {} : trapOf(ORDINE_INVERTITO, reduced.bottom)
      ),
      ask("Secondo termine del rapporto ridotto", reduced.bottom),
    ],
  };
};

const CM_PER_M = 100;
const CM_PER_KM = 100_000;

const rapporti = skill({
  after: [FRAZIONE, PERIODICI],
  contains: [[SEMPLIFICARE, 0.4]],
  example: {
    prompt: [
      text(
        "In un parcheggio ci sono 24 auto e 16 moto. Scrivi il rapporto tra auto e moto, ridotto ai minimi termini, e calcola il suo valore."
      ),
    ],
    steps: [
      [
        text("Le auto sono nominate per prime: vanno al primo posto."),
        formula("24 : 16"),
      ],
      [
        text("Riduci come una frazione. Il MCD di 24 e 16 è 8."),
        formula("24 : 16 = 3 : 2"),
      ],
      [text("Il valore è il quoziente."), formula("3 \\div 2 = 1{,}5")],
    ],
  },
  id: RAPPORTI,
  lesson: [
    text(
      "Il rapporto tra due numeri a e b, con b diverso da 0, è il quoziente a ÷ b. Dice quante volte il primo contiene il secondo."
    ),
    formula("a : b = \\frac{a}{b} \\qquad (b \\neq 0)"),
    text(
      "Nei rapporti i due punti si leggono «sta a». Il primo termine si chiama antecedente, il secondo conseguente."
    ),
    text(
      "Un rapporto è una frazione. Quindi ha un valore e si può ridurre ai minimi termini."
    ),
    formula("6 : 4 = \\frac{6}{4} = \\frac{3}{2} = 1{,}5"),
    text(
      "L’ordine conta: 6 : 4 vale 1,5, mentre 4 : 6 vale 2/3. Leggi bene quale grandezza viene nominata per prima."
    ),
    text(
      "Per confrontare due misure servono unità uguali. Con 50 cm e 2 m scrivi prima 2 m come 200 cm. Poi 50 : 200 = 1 : 4."
    ),
    text(
      "La scala di una mappa è un rapporto. Scala 1 : 1000 vuol dire che 1 cm sulla mappa vale 1000 cm nella realtà, cioè 10 m."
    ),
  ],
  misconceptions: [
    {
      answer: 4,
      description: "Scrivi i due termini del rapporto nell’ordine sbagliato",
      id: ORDINE_INVERTITO,
      note: "La grandezza nominata per prima va al primo posto. Bambini rispetto ad adulti: 8 : 2 = 4.",
      question:
        "In un gruppo ci sono 2 adulti e 8 bambini. Quanto vale il rapporto tra bambini e adulti?",
    },
  ],
  needs: [SEMPLIFICARE, FRAZIONE_DECIMALE],
  problems: inOrder([
    ratioValueDraft(6, 2),
    ratioValueDraft(10, 4),
    ratioDraft(8, 12),
    ratioDraft(
      12,
      8,
      "In una classe ci sono 12 ragazze e 8 ragazzi. Scrivi il rapporto tra ragazze e ragazzi, ridotto ai minimi termini."
    ),
    ratioDraft(15, 25),
    ratioValueDraft(3, 4),
    ratioDraft(
      8,
      12 + 8,
      "In una classe ci sono 12 ragazze e 8 ragazzi. Scrivi il rapporto tra i ragazzi e il totale degli alunni, ridotto ai minimi termini."
    ),
    ratioDraft(
      50,
      2 * CM_PER_M,
      "Un nastro è lungo 50 cm, un altro 2 m. Scrivi il rapporto tra il primo e il secondo, con la stessa unità e ridotto ai minimi termini."
    ),
    ratioDraft(
      45,
      2 * 60,
      "Un film dura 45 minuti, un altro 2 ore. Scrivi il rapporto tra il primo e il secondo, con la stessa unità e ridotto ai minimi termini."
    ),
    {
      prompt: [
        text(
          "Su una mappa in scala 1 : 1000 due case distano 5 cm. Ricorda: 1 m = 100 cm."
        ),
      ],
      steps: [ask("Distanza reale in metri", (5 * 1000) / CM_PER_M)],
    },
    ratioDraft(
      18,
      18 + 6,
      "Un anello contiene 18 g di oro e 6 g di rame. Scrivi il rapporto tra l’oro e il peso totale, ridotto ai minimi termini."
    ),
    {
      prompt: [
        text(
          "Su una carta in scala 1 : 50 000 due paesi distano 4 cm. Ricorda: 1 km = 100 000 cm."
        ),
      ],
      steps: [ask("Distanza reale in km", (4 * 50_000) / CM_PER_KM)],
    },
    {
      prompt: [
        text(
          "Due paesi distano 3 km. Li disegni su una carta in scala 1 : 25 000. Ricorda: 1 km = 100 000 cm."
        ),
      ],
      steps: [ask("Distanza sulla carta in cm", (3 * CM_PER_KM) / 25_000)],
    },
  ]),
  title: "I rapporti",
  unit: UNIT,
});

type Terms = readonly [number, number, number, number];

/** The term of a proportion a : b = c : d found from the other three. */
const missingTerm = ([a, b, c, d]: Terms, unknown: number): number => {
  const solved = [(b * c) / d, (a * d) / c, (a * d) / b, (b * c) / a];

  return round2(solved[unknown] ?? 0);
};

const proporzioni = skill({
  after: [EQUIVALENTI, OPERAZIONI],
  example: {
    prompt: [text("Trova x."), formula("12 : x = 8 : 6")],
    steps: [
      [
        text(
          "La x è un medio. Moltiplica gli estremi e dividi per l’altro medio."
        ),
        formula("x = \\frac{12 \\cdot 6}{8}"),
      ],
      [text("Calcola."), formula("x = \\frac{72}{8} = 9")],
      [
        text("Controlla con la proprietà fondamentale."),
        formula("12 \\cdot 6 = 72 \\qquad 9 \\cdot 8 = 72"),
      ],
    ],
  },
  id: PROPORZIONI,
  lesson: [
    text(
      "Una proporzione è l’uguaglianza di due rapporti. Si legge «a sta a b come c sta a d»."
    ),
    formula("a : b = c : d"),
    text(
      "I termini esterni, a e d, sono gli estremi. I termini interni, b e c, sono i medi."
    ),
    text(
      "Proprietà fondamentale: il prodotto dei medi è uguale al prodotto degli estremi."
    ),
    formula(
      "a \\cdot d = b \\cdot c \\qquad\\qquad 2 : 3 = 8 : 12 \\quad 2 \\cdot 12 = 3 \\cdot 8 = 24"
    ),
    text(
      "Con questa proprietà trovi un termine che manca. Se manca un estremo: moltiplica i medi e dividi per l’altro estremo. Se manca un medio: moltiplica gli estremi e dividi per l’altro medio."
    ),
    formula("x : 6 = 10 : 4 \\qquad x = \\frac{6 \\cdot 10}{4} = 15"),
    text(
      "Controlla sempre rimettendo il numero trovato al posto di x: i due prodotti devono venire uguali."
    ),
  ],
  needs: [RAPPORTI],
  problems: ramp(
    [
      [[1, 2, 5, 10], 2],
      [[2, 3, 8, 12], 3],
      [[3, 5, 6, 10], 0],
      [[3, 4, 9, 12], 1],
      [[4, 6, 6, 9], 2],
      [[5, 2, 15, 6], 3],
      [[6, 8, 15, 20], 0],
      [[7, 2, 21, 6], 1],
      [[9, 12, 15, 20], 2],
      [[3, 4, 7.5, 10], 2],
      [[2.5, 5, 4, 8], 3],
      [[1.5, 0.6, 5, 2], 0],
      [[1.5, 2, 4.5, 6], 1],
      [[0.4, 1.2, 3, 9], 3],
    ] as const,
    ([terms, unknown]) => {
      const shown = terms.map((term, index) =>
        index === unknown ? "x" : tex(term)
      );

      return {
        prompt: [
          text("Trova x."),
          formula(
            `${shown[0] ?? ""} : ${shown[1] ?? ""} = ${shown[2] ?? ""} : ${shown[3] ?? ""}`
          ),
        ],
        steps: [ask("x =", missingTerm(terms, unknown))],
      };
    }
  ),
  title: "Le proporzioni",
  unit: UNIT,
});

/**
 * A word problem on two proportional quantities: a known pair of values, the
 * new value of the first quantity and the question about the second.
 */
interface Linked {
  readonly story: string;
  readonly question: string;
  readonly pair: readonly [number, number];
  readonly target: number;
  /** True when adding the same difference gives a believable wrong answer. */
  readonly additive?: boolean;
}

const direct = ({ pair: [first, second], target }: Linked): number =>
  round2((second * target) / first);

const inverse = ({ pair: [first, second], target }: Linked): number =>
  round2((first * second) / target);

const directStories: readonly Linked[] = [
  {
    pair: [1, 2],
    additive: true,
    question: "Quanti euro costano 3 kg?",
    story: "1 kg di mele costa 2 €.",
    target: 3,
  },
  {
    pair: [2, 3],
    additive: true,
    question: "Quanti euro costano 6 quaderni?",
    story: "2 quaderni costano 3 €.",
    target: 6,
  },
  {
    pair: [5, 9],
    additive: true,
    question: "Quanti euro costano 10 litri?",
    story: "5 litri di benzina costano 9 €.",
    target: 10,
  },
  {
    pair: [3, 12],
    additive: true,
    question: "Quanti euro costano 5 kg?",
    story: "3 kg di arance costano 12 €.",
    target: 5,
  },
  {
    pair: [1, 60],
    question: "Quanti km percorre in 2,5 ore?",
    story: "Un’auto va a velocità costante e percorre 60 km in 1 ora.",
    target: 2.5,
  },
  {
    pair: [4, 300],
    question: "Quanti grammi di riso servono per 6 persone?",
    story: "Una ricetta per 4 persone chiede 300 g di riso.",
    target: 6,
  },
  {
    pair: [4, 10],
    additive: true,
    question: "Quanto vale y quando x vale 6?",
    story: "y è direttamente proporzionale a x. Quando x vale 4, y vale 10.",
    target: 6,
  },
  {
    pair: [8, 60],
    question: "Quanti euro costano 3 m?",
    story: "8 m di stoffa costano 60 €.",
    target: 3,
  },
  {
    pair: [30, 12],
    question: "Quanti minuti servono per 45 pagine?",
    story:
      "Una stampante stampa 30 pagine in 12 minuti, sempre allo stesso ritmo.",
    target: 45,
  },
  {
    pair: [100, 6],
    question: "Quanti litri consuma in 350 km?",
    story: "Un’auto consuma 6 litri di benzina ogni 100 km.",
    target: 350,
  },
  {
    pair: [250, 6],
    question: "Quanti euro costano 400 g?",
    story: "250 g di prosciutto costano 6 €.",
    target: 400,
  },
  {
    pair: [7.5, 3],
    question: "Quanti kg di pane compri con 20 €?",
    story: "3 kg di pane costano 7,50 €.",
    target: 20,
  },
  {
    pair: [2, 5],
    additive: true,
    question: "Quanti km corrispondono a 7 cm?",
    story: "Su una mappa 2 cm corrispondono a 5 km.",
    target: 7,
  },
  {
    pair: [7, 98],
    question: "Quanti euro guadagna in 25 ore?",
    story: "In 7 ore di lavoro Luca guadagna 98 €. La paga oraria è fissa.",
    target: 25,
  },
];

const proporzionalitaDiretta = skill({
  contains: [[PROPORZIONI, 0.6]],
  example: {
    prompt: [
      text("6 biglietti del cinema costano 51 €. Quanto costano 4 biglietti?"),
    ],
    steps: [
      [
        text(
          "Più biglietti, più euro, nello stesso rapporto: è proporzionalità diretta. Trova il prezzo di 1 biglietto."
        ),
        formula("51 \\div 6 = 8{,}5"),
      ],
      [text("Moltiplica per 4."), formula("8{,}5 \\cdot 4 = 34")],
      [
        text("Stesso risultato con la proporzione."),
        formula("6 : 51 = 4 : x \\qquad x = \\frac{51 \\cdot 4}{6} = 34"),
      ],
    ],
  },
  id: DIRETTA,
  lesson: [
    text(
      "Due grandezze sono direttamente proporzionali se, quando una raddoppia, raddoppia anche l’altra. Se una triplica, l’altra triplica. Se una si dimezza, l’altra si dimezza."
    ),
    text(
      "Esempio: il pane costa 4 € al kg. 2 kg costano 8 €, 3 kg costano 12 €."
    ),
    text(
      "Il rapporto tra le due grandezze resta sempre uguale. Questo numero fisso si chiama costante di proporzionalità e si indica con k."
    ),
    formula("\\frac{y}{x} = k \\qquad y = k \\cdot x"),
    text(
      "Primo metodo, il valore unitario: trova quanto vale 1 unità, poi moltiplica. 3 kg costano 12 €, quindi 1 kg costa 4 € e 5 kg costano 20 €."
    ),
    text(
      "Secondo metodo, la proporzione: scrivi le due coppie nello stesso ordine e trova x."
    ),
    formula("3 : 12 = 5 : x \\qquad x = \\frac{12 \\cdot 5}{3} = 20"),
    text(
      "Errore tipico: aggiungere invece di moltiplicare. Da 3 kg a 5 kg i chili aumentano di 2, ma il prezzo non aumenta di 2 €."
    ),
  ],
  misconceptions: [
    {
      answer: 18,
      description:
        "Aggiungi la stessa differenza alle due grandezze, invece di moltiplicare per lo stesso numero",
      id: ADDITIVO,
      note: "Le penne sono il triplo, quindi anche il prezzo è il triplo: 6 · 3 = 18 €. Aggiungere 6 non mantiene il rapporto.",
      question: "3 penne costano 6 €. Quanti euro costano 9 penne?",
    },
  ],
  needs: [PROPORZIONI],
  problems: ramp(directStories, (entry) => ({
    prompt: [text(entry.story)],
    steps: [
      ask(
        entry.question,
        direct(entry),
        entry.additive === true
          ? trapOf(
              ADDITIVO,
              round2(entry.pair[1] + entry.target - entry.pair[0])
            )
          : {}
      ),
    ],
  })),
  title: "Proporzionalità diretta",
  unit: UNIT,
});

const inverseStories: readonly Linked[] = [
  {
    pair: [2, 6],
    question: "Quante ore servono a 4 rubinetti?",
    story: "2 rubinetti uguali riempiono una vasca in 6 ore.",
    target: 4,
  },
  {
    pair: [3, 8],
    question: "Quanti giorni servono a 6 operai?",
    story: "3 operai finiscono un lavoro in 8 giorni.",
    target: 6,
  },
  {
    pair: [60, 2],
    question: "Quante ore dura a 120 km/h?",
    story: "A 60 km/h un viaggio dura 2 ore.",
    target: 120,
  },
  {
    pair: [4, 15],
    question: "Quanti euro a testa pagano se sono in 6?",
    story: "4 amici dividono una spesa e pagano 15 € a testa.",
    target: 6,
  },
  {
    pair: [5, 12],
    question: "Quante ore servono a 3 macchine?",
    story: "5 macchine uguali finiscono una produzione in 12 ore.",
    target: 3,
  },
  {
    pair: [80, 3],
    question: "Quante ore dura a 60 km/h?",
    story: "A 80 km/h un viaggio dura 3 ore.",
    target: 60,
  },
  {
    pair: [4, 9],
    question: "Quanto vale y quando x vale 12?",
    story: "x e y sono inversamente proporzionali. Quando x vale 4, y vale 9.",
    target: 12,
  },
  {
    pair: [10, 18],
    question: "Per quanti giorni basta a 15 galline?",
    story: "Una scorta di mangime basta a 10 galline per 18 giorni.",
    target: 15,
  },
  {
    pair: [6, 5],
    question: "Quante ore servono a 4 pompe?",
    story: "6 pompe uguali svuotano una cisterna in 5 ore.",
    target: 4,
  },
  {
    pair: [8, 4.5],
    question: "Quanti cm è alto il secondo rettangolo?",
    story:
      "L’area di un rettangolo è base per altezza. Un rettangolo ha base 8 cm e altezza 4,5 cm. Un secondo rettangolo ha la stessa area e base 12 cm.",
    target: 12,
  },
  {
    pair: [2, 90],
    question: "A quanti km/h devi andare perché duri 1,5 ore?",
    story: "A 90 km/h un viaggio dura 2 ore.",
    target: 1.5,
  },
  {
    pair: [15, 8],
    question: "Quanti operai servono per finirlo in 10 giorni?",
    story: "8 operai finiscono un lavoro in 15 giorni.",
    target: 10,
  },
  {
    pair: [0.75, 400],
    question: "Quanti passi servono con passi da 0,6 m?",
    story: "Con passi lunghi 0,75 m servono 400 passi per fare un percorso.",
    target: 0.6,
  },
];

const proporzionalitaInversa = skill({
  after: [DIRETTA],
  example: {
    prompt: [
      text(
        "A 100 km/h un viaggio dura 3 ore. Quanto dura lo stesso viaggio a 75 km/h?"
      ),
    ],
    steps: [
      [
        text(
          "Più piano vai, più tempo serve: è proporzionalità inversa. Il prodotto resta uguale."
        ),
        formula("100 \\cdot 3 = 300"),
      ],
      [
        text("Dividi il prodotto per la nuova velocità."),
        formula("300 \\div 75 = 4"),
      ],
      [text("Il viaggio dura 4 ore: più di prima, come ci si aspetta.")],
    ],
  },
  id: INVERSA,
  lesson: [
    text(
      "Due grandezze sono inversamente proporzionali se, quando una raddoppia, l’altra si dimezza. Se una triplica, l’altra diventa un terzo."
    ),
    text(
      "Esempio: 6 operai finiscono un lavoro in 10 giorni. 12 operai ci mettono 5 giorni. A 3 operai servono 20 giorni."
    ),
    text(
      "Qui resta uguale il prodotto delle due grandezze, non il rapporto. Questo prodotto fisso è la costante k."
    ),
    formula("x \\cdot y = k \\qquad y = \\frac{k}{x}"),
    text(
      "Metodo: moltiplica la coppia che conosci e trovi k. Poi dividi k per il nuovo valore. Con 4 operai:"
    ),
    formula("6 \\cdot 10 = 60 \\qquad 60 \\div 4 = 15 \\text{ giorni}"),
    text(
      "Prima di calcolare chiediti: se una grandezza cresce, l’altra cresce o cala? Se cala, è proporzionalità inversa. Più operai, meno giorni."
    ),
    text(
      "Errore tipico: usare la proporzione diretta. Con il doppio degli operai i giorni non raddoppiano: si dimezzano."
    ),
  ],
  misconceptions: [
    {
      answer: 3,
      description:
        "Tratti come diretta una proporzionalità inversa: fai crescere insieme le due grandezze",
      id: DIRETTA_PER_INVERSA,
      note: "Il doppio degli operai impiega la metà del tempo. Il prodotto resta 4 · 6 = 24, quindi 24 ÷ 8 = 3 giorni.",
      question:
        "4 operai finiscono un lavoro in 6 giorni. Quanti giorni servono a 8 operai?",
    },
  ],
  needs: [OPERAZIONI],
  problems: ramp(inverseStories, (entry) => ({
    prompt: [text(entry.story)],
    steps: [
      ask(
        entry.question,
        inverse(entry),
        trapOf(DIRETTA_PER_INVERSA, direct(entry))
      ),
    ],
  })),
  title: "Proporzionalità inversa",
  unit: UNIT,
});

const percentToDecimal = (percent: number): Draft => ({
  prompt: [
    text("Scrivi la percentuale come numero decimale."),
    formula(`${percent}\\%`),
  ],
  steps: [
    ask(
      "Numero decimale",
      round2(percent / 100),
      percent < 10 ? trapOf(DIVISO_DIECI, round2(percent / 10)) : {}
    ),
  ],
});

const decimalToPercent = (value: number): Draft => ({
  prompt: [
    text("Scrivi il numero decimale come percentuale."),
    formula(tex(value)),
  ],
  steps: [
    ask(
      "Percentuale (%)",
      round2(value * 100),
      trapOf(DIVISO_DIECI, round2(value * 10))
    ),
  ],
});

const fractionToPercent = (top: number, bottom: number): Draft => ({
  prompt: [
    text("Scrivi la frazione come percentuale."),
    formula(fractionTex(top, bottom)),
  ],
  steps: [ask("Percentuale (%)", round2((top * 100) / bottom))],
});

const percentToFraction = (percent: number): Draft => ({
  prompt: [
    text("Scrivi la percentuale come frazione ridotta ai minimi termini."),
    formula(`${percent}\\%`),
  ],
  steps: askFraction(fraction(percent, 100)),
});

const percentuale = skill({
  after: [SEMPLIFICARE],
  contains: [
    [FRAZIONE_DECIMALE, 0.5],
    [POTENZE_DIECI, 0.3],
  ],
  example: {
    prompt: [
      text("Scrivi la frazione come percentuale."),
      formula("\\frac{9}{25}"),
    ],
    steps: [
      [
        text("Porta il denominatore a 100: moltiplica sopra e sotto per 4."),
        formula("\\frac{9}{25} = \\frac{36}{100}"),
      ],
      [
        text("36 centesimi: come decimale è 0,36, come percentuale è 36%."),
        formula("\\frac{36}{100} = 0{,}36 = 36\\%"),
      ],
    ],
  },
  id: PERCENTUALE,
  lesson: [
    text(
      "Percento vuol dire «su cento». Una percentuale è una frazione con denominatore 100."
    ),
    formula("25\\% = \\frac{25}{100} = 0{,}25 = \\frac{1}{4}"),
    text(
      "Da percentuale a decimale: dividi per 100, cioè sposta la virgola di due posti a sinistra. 7% diventa 0,07. Da decimale a percentuale fai il contrario: moltiplica per 100. 0,4 diventa 40%."
    ),
    text(
      "Da frazione a percentuale: prima trasforma la frazione in decimale, poi moltiplica per 100."
    ),
    formula("\\frac{3}{5} = 0{,}6 = 60\\%"),
    text(
      "Da percentuale a frazione: scrivi il numero su 100 e riduci. 20% è 20/100, cioè 1/5. Queste conviene saperle a memoria."
    ),
    formula(
      "50\\% = \\frac{1}{2} \\qquad 25\\% = \\frac{1}{4} \\qquad 75\\% = \\frac{3}{4} \\qquad 20\\% = \\frac{1}{5} \\qquad 10\\% = \\frac{1}{10} \\qquad 100\\% = 1"
    ),
    text(
      "Errore tipico: scrivere 5% come 0,5. Ma 0,5 è 50%, mentre 5% è 0,05. Una percentuale può anche superare 100: 150% è 1,5."
    ),
  ],
  misconceptions: [
    {
      answer: 0.03,
      description:
        "Sposti la virgola di un solo posto: per te 5% è 0,5 e 0,08 è 0,8%",
      id: DIVISO_DIECI,
      note: "Percento vuol dire diviso 100: la virgola si sposta di due posti. 3% = 3/100 = 0,03.",
      question: "Scrivi 3% come numero decimale.",
    },
  ],
  needs: [FRAZIONE_DECIMALE, DECIMALE_FRAZIONE, POTENZE_DIECI],
  problems: inOrder([
    percentToDecimal(50),
    percentToDecimal(25),
    decimalToPercent(0.3),
    fractionToPercent(1, 2),
    percentToDecimal(7),
    decimalToPercent(0.08),
    percentToFraction(20),
    fractionToPercent(3, 4),
    percentToDecimal(120),
    fractionToPercent(2, 5),
    percentToFraction(35),
    decimalToPercent(1.5),
    fractionToPercent(7, 20),
    fractionToPercent(3, 8),
  ]),
  title: "Percentuali, frazioni e decimali",
  unit: UNIT,
});

/**
 * A percentage of an amount. Without a story the problem is the bare
 * calculation. `slip` marks the entries where dividing by the percentage
 * gives a clean wrong number.
 */
interface Share {
  readonly percent: number;
  readonly amount: number;
  readonly story?: string;
  readonly question?: string;
  readonly slip?: boolean;
}

const shares: readonly Share[] = [
  { amount: 80, percent: 50 },
  { amount: 250, percent: 10 },
  { amount: 40, percent: 25, slip: true },
  { amount: 150, percent: 20, slip: true },
  { amount: 600, percent: 1 },
  { amount: 60, percent: 5, slip: true },
  {
    amount: 200,
    percent: 15,
    question: "Quanti euro vale lo sconto?",
    story: "Un negozio fa uno sconto del 15% su una bici da 200 €.",
  },
  {
    amount: 2400,
    percent: 75,
    question: "Quanti elettori votano?",
    story: "Un paese ha 2400 elettori. Va a votare il 75%.",
  },
  {
    amount: 150,
    percent: 22,
    question: "Quanti euro di IVA si pagano?",
    story:
      "Un prodotto costa 150 € senza IVA. L’IVA è il 22% di questo prezzo.",
  },
  { amount: 45, percent: 8 },
  {
    amount: 1500,
    percent: 3,
    question: "Quanti euro di interesse ricevi dopo un anno?",
    story: "Metti in banca 1500 €. L’interesse è il 3% all’anno.",
  },
  { amount: 37.5, percent: 12 },
  { amount: 840, percent: 2.5 },
  { amount: 65, percent: 120 },
];

const percentualeDi = skill({
  after: [OPERAZIONI],
  contains: [[FRAZIONE_DI, 0.4]],
  example: {
    prompt: [text("Calcola."), formula("35\\% \\text{ di } 240")],
    steps: [
      [
        text("Moltiplica la quantità per la percentuale."),
        formula("240 \\cdot 35 = 8400"),
      ],
      [text("Dividi per 100."), formula("8400 \\div 100 = 84")],
      [
        text(
          "Controllo con le scorciatoie: il 10% è 24, il 30% è 72, il 5% è 12."
        ),
        formula("72 + 12 = 84"),
      ],
    ],
  },
  id: PERCENTUALE_DI,
  lesson: [
    text(
      "Per calcolare la percentuale di una quantità usi la frazione di una quantità, che conosci già. Il 20% di 150 è i 20/100 di 150."
    ),
    formula("20\\% \\text{ di } 150 = 150 \\cdot \\frac{20}{100} = 30"),
    text(
      "In pratica: moltiplica la quantità per la percentuale e dividi per 100. Oppure moltiplica per il decimale: 150 · 0,20 = 30."
    ),
    text(
      "Scorciatoie. Il 50% è la metà. Il 25% è un quarto. Il 10% si trova dividendo per 10. L’1% si trova dividendo per 100."
    ),
    text(
      "Da queste ne costruisci altre. Il 5% è la metà del 10%. Il 15% è il 10% più il 5%. Il 20% è il doppio del 10%."
    ),
    formula("15\\% \\text{ di } 80 = 8 + 4 = 12"),
    text(
      "L’IVA è una tassa che si aggiunge al prezzo. In Italia di solito è il 22%: su 100 € di prezzo l’IVA vale 22 €."
    ),
    text(
      "Errore tipico: per il 5% dividere per 5. Dividere per 5 dà un quinto, cioè il 20%. Il 5% di 60 è 3, non 12."
    ),
  ],
  misconceptions: [
    {
      answer: 8,
      description:
        "Per trovare il p% dividi la quantità per p, invece di moltiplicare per p e dividere per 100",
      id: DIVIDE_PER_PERCENTO,
      note: "Dividere per 4 dà un quarto, cioè il 25%. Il 4% di 200 è 200 · 4 ÷ 100 = 8.",
      question: "Quanto è il 4% di 200?",
    },
  ],
  needs: [PERCENTUALE, FRAZIONE_DI],
  problems: ramp(shares, (entry) => ({
    prompt:
      entry.story === undefined
        ? [
            text("Calcola."),
            formula(
              `${tex(entry.percent)}\\% \\text{ di } ${tex(entry.amount)}`
            ),
          ]
        : [text(entry.story)],
    steps: [
      ask(
        entry.question ?? "Risultato",
        round2((entry.amount * entry.percent) / 100),
        entry.slip === true
          ? trapOf(DIVIDE_PER_PERCENTO, round2(entry.amount / entry.percent))
          : {}
      ),
    ],
  })),
  title: "La percentuale di una quantità",
  unit: UNIT,
});

/** A part and the whole it is measured against, with an optional story. */
interface Portion {
  readonly part: number;
  readonly total: number;
  readonly story?: string;
  readonly question?: string;
}

const portions: readonly Portion[] = [
  { part: 5, total: 10 },
  { part: 20, total: 100 },
  { part: 3, total: 12 },
  { part: 9, total: 30 },
  { part: 6, total: 8 },
  {
    part: 17,
    question: "Percentuale di risposte giuste (%)",
    story: "In un compito hai dato 17 risposte giuste su 20.",
    total: 20,
  },
  {
    part: 540,
    question: "Percentuale di voti del candidato (%)",
    story: "Alle elezioni votano 1200 persone. Un candidato prende 540 voti.",
    total: 1200,
  },
  {
    part: 12,
    question: "Percentuale di sconto (%)",
    story: "Una giacca da 80 € viene scontata di 12 €.",
    total: 80,
  },
  { part: 7, total: 56 },
  {
    part: 12,
    question: "Percentuale di ragazze sul totale degli alunni (%)",
    story: "In una classe ci sono 12 ragazze e 13 ragazzi.",
    total: 12 + 13,
  },
  {
    part: 36,
    question: "Tasso di interesse annuo (%)",
    story: "Un capitale di 1200 € rende 36 € di interesse in un anno.",
    total: 1200,
  },
  { part: 45, total: 36 },
  {
    part: 480,
    question: "Percentuale dello stipendio che va in affitto (%)",
    story: "Guadagni 1500 € al mese e paghi 480 € di affitto.",
    total: 1500,
  },
  { part: 3, total: 400 },
];

const trovarePercentuale = skill({
  after: [PERCENTUALE_DI, RAPPORTI],
  contains: [[PERCENTUALE, 0.5]],
  example: {
    prompt: [
      text(
        "In una scatola ci sono 40 viti. 14 sono difettose. Che percentuale delle viti è difettosa?"
      ),
    ],
    steps: [
      [
        text("La parte è 14, il totale è 40. Dividi la parte per il totale."),
        formula("\\frac{14}{40} = 0{,}35"),
      ],
      [text("Moltiplica per 100."), formula("0{,}35 \\cdot 100 = 35\\%")],
    ],
  },
  id: TROVARE_PERCENTUALE,
  lesson: [
    text(
      "Domanda tipica: 12 è quale percentuale di 48? Cerchi quanto vale la parte rispetto al totale, scritta come percentuale."
    ),
    text("Regola: dividi la parte per il totale, poi moltiplica per 100."),
    formula(
      "\\text{percentuale} = \\frac{\\text{parte}}{\\text{totale}} \\cdot 100"
    ),
    formula("\\frac{12}{48} = 0{,}25 = 25\\%"),
    text(
      "Il totale è la quantità che fa da 100%. Di solito viene dopo le parole «di», «su», «rispetto a». Va sempre al denominatore."
    ),
    text(
      "Se la parte è più grande del totale, la percentuale supera 100. 60 rispetto a 40 è il 150%."
    ),
    text(
      "Errore tipico: sbagliare il totale. Con 12 ragazze e 13 ragazzi il totale degli alunni è 25, non 13."
    ),
  ],
  needs: [PERCENTUALE],
  problems: ramp(portions, (entry) => ({
    prompt: [
      text(entry.story ?? `Che percentuale di ${entry.total} è ${entry.part}?`),
    ],
    steps: [
      ask(
        entry.question ?? "Percentuale (%)",
        round2((entry.part * 100) / entry.total)
      ),
    ],
  })),
  title: "Trovare la percentuale",
  unit: UNIT,
});

/**
 * A whole to be found from one of its parts. The table holds the chosen
 * solution; the part shown to the learner is computed from it.
 */
interface Whole {
  readonly percent: number;
  readonly total: number;
  readonly story?: (part: string) => string;
  readonly question?: string;
}

const wholes: readonly Whole[] = [
  { percent: 50, total: 40 },
  { percent: 10, total: 70 },
  { percent: 25, total: 60 },
  { percent: 20, total: 250 },
  { percent: 1, total: 400 },
  { percent: 5, total: 240 },
  { percent: 30, total: 120 },
  {
    percent: 40,
    question: "Quanti sono gli iscritti in tutto?",
    story: (part) =>
      `In un corso le donne sono ${part}. Sono il 40% degli iscritti.`,
    total: 45,
  },
  {
    percent: 15,
    question: "Prezzo del viaggio (€)",
    story: (part) =>
      `Per prenotare un viaggio versi un acconto di ${part} €. L’acconto è il 15% del prezzo.`,
    total: 800,
  },
  {
    percent: 22,
    question: "Prezzo senza IVA (€)",
    story: (part) =>
      `Su una fattura l’IVA vale ${part} €. L’IVA è il 22% del prezzo senza IVA.`,
    total: 300,
  },
  {
    percent: 35,
    question: "Quanti sono i voti validi in tutto?",
    story: (part) =>
      `Un candidato prende ${part} voti, che sono il 35% dei voti validi.`,
    total: 4000,
  },
  {
    percent: 4,
    question: "Capitale (€)",
    story: (part) =>
      `In un anno un capitale rende ${part} € di interesse. Il tasso è il 4% all’anno.`,
    total: 750,
  },
  { percent: 12.5, total: 72 },
  { percent: 150, total: 60 },
];

/** «L’» before a percentage that starts with a vowel sound, «Il» otherwise. */
const withArticle = (percent: number): string =>
  percent === 1 || percent === 8
    ? `L’${comma(percent)}%`
    : `Il ${comma(percent)}%`;

const trovareTotale = skill({
  after: [TROVARE_PERCENTUALE, PROPORZIONI],
  contains: [[PERCENTUALE_DI, 0.3]],
  example: {
    prompt: [text("Il 35% di un numero è 84. Qual è il numero?")],
    steps: [
      [
        text("Trova l’1%: dividi la parte per la percentuale."),
        formula("84 \\div 35 = 2{,}4"),
      ],
      [
        text("Il totale è il 100%: moltiplica per 100."),
        formula("2{,}4 \\cdot 100 = 240"),
      ],
      [
        text("Controlla: il 35% di 240 deve fare 84."),
        formula("240 \\cdot 35 \\div 100 = 84"),
      ],
    ],
  },
  id: TROVARE_TOTALE,
  lesson: [
    text(
      "Problema inverso: conosci una parte e la sua percentuale, cerchi il totale. Esempio: il 20% di un numero è 30. Qual è il numero?"
    ),
    text("Regola: dividi la parte per la percentuale e moltiplica per 100."),
    formula(
      "\\text{totale} = \\frac{\\text{parte} \\cdot 100}{\\text{percentuale}} \\qquad \\frac{30 \\cdot 100}{20} = 150"
    ),
    text(
      "Perché funziona: passa dall’1%. Se il 20% vale 30, l’1% vale 30 ÷ 20 = 1,5. Il 100% vale 1,5 · 100 = 150."
    ),
    text(
      "Controllo: calcola la percentuale del totale trovato. Il 20% di 150 è 30: torna."
    ),
    text(
      "Se la percentuale è meno di 100, il totale è più grande della parte. Se trovi un numero più piccolo della parte, hai sbagliato."
    ),
    text(
      "Errore tipico: calcolare il 20% di 30, che fa 6. Così trovi una parte della parte, non il totale."
    ),
  ],
  misconceptions: [
    {
      answer: 50,
      description:
        "Calcoli la percentuale della parte, invece di risalire al totale",
      id: PARTE_DELLA_PARTE,
      note: "5 è già il 10% del numero. Il numero intero è dieci volte tanto: 5 · 100 ÷ 10 = 50.",
      question: "Il 10% di un numero è 5. Qual è il numero?",
    },
  ],
  needs: [PERCENTUALE_DI],
  problems: ramp(wholes, (entry) => {
    const part = round2((entry.total * entry.percent) / 100);

    return {
      prompt: [
        text(
          entry.story === undefined
            ? `${withArticle(entry.percent)} di un numero è ${comma(part)}. Qual è il numero?`
            : entry.story(comma(part))
        ),
      ],
      steps: [
        ask(
          entry.question ?? "Numero",
          round2((part * 100) / entry.percent),
          trapOf(PARTE_DELLA_PARTE, round2((part * entry.percent) / 100))
        ),
      ],
    };
  }),
  title: "Trovare il totale",
  unit: UNIT,
});

/**
 * A price that goes up (`sign` 1) or down (`sign` -1) by a percentage. The
 * sentence is built as «`opening` 80 €. `event` 20%.».
 */
interface Change {
  readonly sign: 1 | -1;
  readonly percent: number;
  readonly start: number;
  readonly opening: string;
  readonly event: string;
}

/**
 * The same change read backwards: the final price is shown and the starting
 * one is asked. The sentence is «`event` 20% `subject` 80 €.».
 */
interface Backward {
  readonly sign: 1 | -1;
  readonly percent: number;
  readonly start: number;
  readonly event: string;
  readonly subject: string;
  readonly question: string;
}

const changes: readonly Change[] = [
  {
    event: "C’è uno sconto del",
    opening: "Un paio di scarpe costa",
    percent: 10,
    sign: -1,
    start: 100,
  },
  {
    event: "C’è uno sconto del",
    opening: "Un libro costa",
    percent: 20,
    sign: -1,
    start: 50,
  },
  {
    event: "Il prezzo aumenta del",
    opening: "Un corso di inglese costa",
    percent: 5,
    sign: 1,
    start: 200,
  },
  {
    event: "C’è uno sconto del",
    opening: "Una giacca costa",
    percent: 25,
    sign: -1,
    start: 80,
  },
  {
    event: "C’è uno sconto del",
    opening: "Uno zaino costa",
    percent: 30,
    sign: -1,
    start: 60,
  },
  {
    event: "Si aggiunge l’IVA del",
    opening: "Una stampante costa, senza IVA,",
    percent: 22,
    sign: 1,
    start: 250,
  },
  {
    event: "Da gennaio il prezzo aumenta del",
    opening: "Un abbonamento annuale ai mezzi costa",
    percent: 3,
    sign: 1,
    start: 600,
  },
  {
    event: "C’è uno sconto del",
    opening: "Una lampada costa",
    percent: 15,
    sign: -1,
    start: 45,
  },
  {
    event: "C’è uno sconto del",
    opening: "Una maglietta costa",
    percent: 40,
    sign: -1,
    start: 24.5,
  },
];

const backwards: readonly Backward[] = [
  {
    event: "Dopo uno sconto del",
    percent: 20,
    question: "Prezzo prima dello sconto (€)",
    sign: -1,
    start: 150,
    subject: "un paio di cuffie costa",
  },
  {
    event: "Dopo un aumento del",
    percent: 10,
    question: "Prezzo prima dell’aumento (€)",
    sign: 1,
    start: 50,
    subject: "un biglietto costa",
  },
  {
    event: "Con l’IVA del",
    percent: 22,
    question: "Prezzo senza IVA (€)",
    sign: 1,
    start: 200,
    subject: "una bicicletta costa",
  },
  {
    event: "Dopo uno sconto del",
    percent: 15,
    question: "Prezzo prima dello sconto (€)",
    sign: -1,
    start: 60,
    subject: "un paio di jeans costa",
  },
  {
    event: "Dopo uno sconto del",
    percent: 30,
    question: "Prezzo prima dello sconto (€)",
    sign: -1,
    start: 85,
    subject: "una valigia costa",
  },
];

/** The price after a rise or a cut of the given percentage. */
const changed = (start: number, sign: number, percent: number): number =>
  round2((start * (100 + sign * percent)) / 100);

const forwardDraft = (entry: Change): Draft => ({
  prompt: [
    text(
      `${entry.opening} ${euro(entry.start)}. ${entry.event} ${entry.percent}%.`
    ),
  ],
  steps: [
    ask(
      entry.sign < 0 ? "Sconto (€)" : "Aumento (€)",
      round2((entry.start * entry.percent) / 100),
      { topicId: PERCENTUALE_DI }
    ),
    ask("Prezzo finale (€)", changed(entry.start, entry.sign, entry.percent)),
  ],
});

const backwardDraft = (entry: Backward): Draft => {
  const final = changed(entry.start, entry.sign, entry.percent);

  return {
    prompt: [
      text(`${entry.event} ${entry.percent}% ${entry.subject} ${euro(final)}.`),
    ],
    steps: [
      ask(
        entry.question,
        round2((final * 100) / (100 + entry.sign * entry.percent)),
        // The slip undoes the change on the final price instead of the first.
        trapOf(BASE_FINALE, changed(final, -entry.sign, entry.percent))
      ),
    ],
  };
};

const aumentoSconto = skill({
  contains: [
    [PERCENTUALE_DI, 0.8],
    [TROVARE_TOTALE, 0.3],
  ],
  example: {
    prompt: [
      text("Un telefono costa 350 €. C’è uno sconto del 12%. Quanto lo paghi?"),
    ],
    steps: [
      [
        text("Calcola lo sconto: il 12% di 350."),
        formula("350 \\cdot 12 \\div 100 = 42"),
      ],
      [text("Togli lo sconto dal prezzo."), formula("350 - 42 = 308")],
      [
        text("Controllo con la scorciatoia: resta l’88% del prezzo."),
        formula("350 \\cdot 0{,}88 = 308"),
      ],
    ],
  },
  id: AUMENTO_SCONTO,
  lesson: [
    text(
      "Sconto: calcoli la percentuale del prezzo e la togli dal prezzo. Aumento: la calcoli allo stesso modo e la aggiungi."
    ),
    formula("80 - 20\\% \\text{ di } 80 = 80 - 16 = 64"),
    text(
      "Scorciatoia. Dopo uno sconto del 20% resta l’80% del prezzo: moltiplichi per 0,80. Dopo un aumento del 20% hai il 120%: moltiplichi per 1,20."
    ),
    formula("80 \\cdot 0{,}80 = 64 \\qquad 80 \\cdot 1{,}20 = 96"),
    text(
      "Con l’IVA al 22% il prezzo diventa il 122%: moltiplichi per 1,22. Un prezzo di 50 € diventa 61 €."
    ),
    text(
      "Problema inverso: conosci il prezzo finale e cerchi quello iniziale. Dopo uno sconto del 20% un oggetto costa 80 €. Allora 80 € è l’80% del prezzo iniziale."
    ),
    formula(
      "80 \\cdot 100 \\div 80 = 100 \\qquad \\text{oppure} \\qquad 80 \\div 0{,}80 = 100"
    ),
    text(
      "Errore tipico: aggiungere a 80 il suo 20% e trovare 96. È sbagliato: lo sconto era il 20% del prezzo iniziale, non di 80."
    ),
  ],
  misconceptions: [
    {
      answer: 20,
      description:
        "Per tornare al prezzo iniziale calcoli la percentuale sul prezzo finale",
      id: BASE_FINALE,
      note: "Dopo uno sconto del 50% resta metà del prezzo. Se la metà è 10 €, il prezzo intero era 20 €, non 15 €.",
      question:
        "Dopo uno sconto del 50% un libro costa 10 €. Quanti euro costava prima?",
    },
  ],
  needs: [PERCENTUALE_DI, TROVARE_TOTALE],
  problems: inOrder([
    ...changes.map(forwardDraft),
    ...backwards.map(backwardDraft),
  ]),
  title: "Aumenti e sconti",
  unit: UNIT,
});

/** Asks by what percentage a value changed, with the sign. */
const variationDraft = (
  subject: string,
  start: number,
  end: number,
  money = false
): Draft => {
  const shown = money ? euro : comma;

  return {
    prompt: [
      text(`${subject} passa da ${shown(start)} a ${shown(end)}.`),
      text(
        "Calcola la variazione percentuale. Scrivila negativa se è una diminuzione."
      ),
    ],
    steps: [
      ask(
        "Variazione (%)",
        round2(((end - start) * 100) / start),
        trapOf(VARIAZIONE_BASE, round2(((end - start) * 100) / end))
      ),
    ],
  };
};

const changeWords = (percent: number, again = false): string => {
  const more = again ? " ancora" : "";

  return percent > 0
    ? `aumenta${more} del ${percent}%`
    : `diminuisce${more} del ${-percent}%`;
};

/** Two percentage changes in a row on the same price. */
const successiveDraft = (
  start: number,
  first: number,
  second: number
): Draft => {
  const factor = (100 + first) * (100 + second);

  return {
    prompt: [
      text(
        `Un prezzo è ${euro(start)}. Prima ${changeWords(first)}, poi ${changeWords(second, first * second > 0)}.`
      ),
    ],
    steps: [
      ask("Prezzo finale (€)", round2((start * factor) / 10_000)),
      ask(
        "Variazione totale (%), negativa se è una diminuzione",
        (factor - 10_000) / 100,
        trapOf(SOMMA_PERCENTUALI, first + second)
      ),
    ],
  };
};

const variazione = skill({
  contains: [
    [TROVARE_PERCENTUALE, 0.6],
    [AUMENTO_SCONTO, 0.6],
  ],
  example: {
    prompt: [
      text(
        "Uno stipendio di 2000 € aumenta del 5%. L’anno dopo aumenta ancora del 4%. Di quanto è aumentato in tutto, in percentuale?"
      ),
    ],
    steps: [
      [
        text("Primo aumento, sul valore di partenza."),
        formula("2000 \\cdot 1{,}05 = 2100"),
      ],
      [
        text("Secondo aumento, sul nuovo valore."),
        formula("2100 \\cdot 1{,}04 = 2184"),
      ],
      [
        text("Variazione totale rispetto al valore iniziale."),
        formula("\\frac{2184 - 2000}{2000} \\cdot 100 = 9{,}2\\%"),
      ],
      [text("Non è 5 + 4 = 9: il secondo aumento parte da una base più alta.")],
    ],
  },
  id: VARIAZIONE,
  lesson: [
    text(
      "La variazione percentuale dice di quanto è cambiato un valore, in percentuale del valore iniziale."
    ),
    formula(
      "\\text{variazione} = \\frac{\\text{finale} - \\text{iniziale}}{\\text{iniziale}} \\cdot 100"
    ),
    text(
      "Se il risultato è positivo è un aumento, se è negativo è una diminuzione. Da 80 a 100 la differenza è 20, e 20 su 80 è il 25%."
    ),
    text(
      "Al denominatore va sempre il valore iniziale. Da 100 a 80 la differenza è ancora 20, ma 20 su 100 è il 20%. Salire del 25% e poi scendere del 20% riporta al punto di partenza."
    ),
    text(
      "Percentuali successive: ogni percentuale si calcola sul valore appena ottenuto, non su quello di partenza. Per questo non si sommano."
    ),
    formula(
      "100 \\;\\xrightarrow{+10\\%}\\; 110 \\;\\xrightarrow{+10\\%}\\; 121"
    ),
    text(
      "Due aumenti del 10% danno in tutto il 21%, non il 20%. Con i moltiplicatori: 1,1 · 1,1 = 1,21."
    ),
    text(
      "Un aumento del 20% seguito da uno sconto del 20% non riporta al punto di partenza: 1,2 · 0,8 = 0,96. Alla fine hai perso il 4%."
    ),
  ],
  misconceptions: [
    {
      answer: 21,
      description: "Sommi due percentuali successive",
      id: SOMMA_PERCENTUALI,
      note: "Il secondo 10% si calcola su 110, non su 100. 100 diventa 110, poi 121: in tutto +21%.",
      question:
        "Un prezzo aumenta del 10% e poi ancora del 10%. Di quanto per cento è aumentato in tutto?",
    },
    {
      answer: 25,
      description:
        "Dividi la differenza per il valore finale invece che per quello iniziale",
      id: VARIAZIONE_BASE,
      note: "La base è il valore iniziale. La differenza è 10, e 10 su 40 è il 25%.",
      question:
        "Un prezzo passa da 40 € a 50 €. Di quanto per cento è aumentato?",
    },
  ],
  needs: [TROVARE_PERCENTUALE, AUMENTO_SCONTO],
  problems: inOrder([
    variationDraft("Un valore", 50, 60),
    variationDraft("Un valore", 200, 250),
    variationDraft("Un valore", 80, 60),
    variationDraft("Un valore", 60, 75),
    variationDraft("Un valore", 150, 120),
    variationDraft("Il numero di abitanti di un paese", 2500, 2600),
    successiveDraft(100, 10, 10),
    variationDraft("Il prezzo di un litro di benzina", 1.6, 1.84, true),
    successiveDraft(200, 20, -20),
    successiveDraft(50, 10, 20),
    successiveDraft(80, -50, 50),
    successiveDraft(400, -10, -10),
    successiveDraft(150, 20, 5),
    successiveDraft(250, -30, -20),
  ]),
  title: "Variazione percentuale e percentuali successive",
  unit: UNIT,
});

export const decimaliPercentuali = [
  decimali,
  operazioni,
  potenzeDieci,
  frazioneDecimale,
  decimaleFrazione,
  periodici,
  arrotondare,
  rapporti,
  proporzioni,
  proporzionalitaDiretta,
  proporzionalitaInversa,
  percentuale,
  percentualeDi,
  trovarePercentuale,
  trovareTotale,
  aumentoSconto,
  variazione,
];
