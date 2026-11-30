/**
 * A short demonstration course of the knowledge kind. It exists to exercise
 * the harness; it is not the real Storia course.
 */

const text = (value: string) => ({ _tag: "Text" as const, text: value });

const recall = (
  id: string,
  prompt: string,
  answer: string,
  accept: readonly string[] = []
) => ({
  answer,
  check: { _tag: "Exact" as const, accept: [answer, ...accept] },
  id,
  kind: "recall" as const,
  prompt,
});

export const storiaDemo = {
  color: "brown",
  exams: [
    { date: "2027-05-17", id: "storia-demo.preliminare", title: "Preliminare" },
  ],
  icon: "landmark",
  id: "storia-demo",
  title: "Storia",
  topics: [
    {
      encompasses: [],
      id: "sd.giolitti",
      items: [
        recall(
          "sd.giolitti.suffragio",
          "In che anno fu introdotto in Italia il suffragio universale maschile?",
          "1912"
        ),
        recall(
          "sd.giolitti.capo",
          "Chi guidò il governo italiano per gran parte degli anni tra il 1903 e il 1914?",
          "Giovanni Giolitti",
          ["Giolitti"]
        ),
        recall(
          "sd.giolitti.libia",
          "Quale territorio conquistò l’Italia con la guerra del 1911-1912?",
          "Libia",
          ["la Libia"]
        ),
      ],
      kind: "knowledge",
      lesson: [
        text(
          "Tra il 1903 e il 1914 la politica italiana è dominata da Giovanni Giolitti. Per questo il periodo si chiama età giolittiana."
        ),
        text(
          "Giolitti lascia che operai e padroni trattino tra loro, senza usare l’esercito contro gli scioperi. Il Nord si industrializza, il Sud resta povero."
        ),
        text(
          "Nel 1911-1912 l’Italia conquista la Libia. Nel 1912 arriva il suffragio universale maschile: possono votare quasi tutti gli uomini adulti."
        ),
      ],
      prerequisites: [],
      title: "L’età giolittiana",
      unit: "Il primo Novecento",
    },
    {
      encompasses: [],
      id: "sd.guerra",
      items: [
        recall(
          "sd.guerra.sarajevo",
          "In quale città fu ucciso l’arciduca Francesco Ferdinando nel 1914?",
          "Sarajevo"
        ),
        recall(
          "sd.guerra.ingresso",
          "In che anno l’Italia entrò in guerra?",
          "1915"
        ),
        recall(
          "sd.guerra.patto",
          "Con quale accordo segreto l’Italia si impegnò a entrare in guerra?",
          "Patto di Londra",
          ["il Patto di Londra"]
        ),
        recall(
          "sd.guerra.caporetto",
          "Quale grave sconfitta subì l’Italia nell’ottobre del 1917?",
          "Caporetto",
          ["la disfatta di Caporetto", "disfatta di Caporetto"]
        ),
        {
          answer:
            "L’Italia era neutrale nel 1914. Con il Patto di Londra dell’aprile 1915 l’Intesa le promise Trento, Trieste e altri territori in cambio dell’ingresso in guerra contro l’Austria-Ungheria.",
          id: "sd.guerra.perche",
          kind: "explain" as const,
          prompt: "Spiega perché l’Italia entrò in guerra nel 1915.",
          rubric: [
            {
              core: true,
              id: "sd.guerra.perche.patto",
              text: "Nomina il Patto di Londra (1915)",
            },
            {
              core: true,
              id: "sd.guerra.perche.territori",
              text: "Dice che all’Italia furono promessi territori, come Trento e Trieste",
            },
            {
              core: false,
              id: "sd.guerra.perche.neutrale",
              text: "Ricorda che nel 1914 l’Italia era neutrale",
            },
          ],
        },
      ],
      kind: "knowledge",
      lesson: [
        text(
          "Il 28 giugno 1914 a Sarajevo viene ucciso l’arciduca Francesco Ferdinando, erede al trono d’Austria-Ungheria. In poche settimane l’Europa è in guerra."
        ),
        text(
          "L’Italia all’inizio resta neutrale. Nell’aprile 1915 firma in segreto il Patto di Londra: in cambio di Trento, Trieste e altri territori entrerà in guerra a fianco dell’Intesa. Lo fa il 24 maggio 1915."
        ),
        text(
          "Nell’ottobre 1917 l’esercito italiano è travolto a Caporetto e si ritira fino al Piave. La guerra finisce nel novembre 1918."
        ),
      ],
      prerequisites: [{ key: false, topicId: "sd.giolitti" }],
      title: "La Prima guerra mondiale",
      unit: "Il primo Novecento",
    },
    {
      encompasses: [],
      id: "sd.dopoguerra",
      items: [
        recall(
          "sd.dopoguerra.biennio",
          "Come si chiama il periodo di scioperi e occupazioni del 1919-1920?",
          "Biennio rosso",
          ["il Biennio rosso"]
        ),
        recall(
          "sd.dopoguerra.marcia",
          "In che anno avvenne la marcia su Roma?",
          "1922"
        ),
      ],
      kind: "knowledge",
      lesson: [
        text(
          "Dopo la guerra l’Italia è in crisi: prezzi alti, disoccupazione, reduci delusi. Nel 1919-1920 scioperi e occupazioni di fabbriche e terre segnano il Biennio rosso."
        ),
        text(
          "In questo clima cresce il movimento fascista di Benito Mussolini. Nell’ottobre 1922, con la marcia su Roma, Mussolini ottiene dal re l’incarico di formare il governo."
        ),
      ],
      prerequisites: [{ key: false, topicId: "sd.guerra" }],
      title: "Il primo dopoguerra",
      unit: "Il primo Novecento",
    },
  ],
  version: 1,
};
