import type { Block, Topic } from "@diploma/course-format";

import { caseFor } from "./cases.ts";
import { connections } from "./storia/connections.ts";

interface Checkpoint {
  readonly prompt: string;
  readonly spokenPrompt?: string;
  readonly choices: readonly [string, string];
  readonly correct: number;
  readonly acceptedAnswers?: readonly string[];
  readonly feedback: string;
}

const checks = new Map<string, readonly Checkpoint[]>(
  Object.entries({
    "s00.borghesia": [
      {
        prompt:
          "Per votare serve ricchezza. Chi ha più probabilità di poter votare?",
        spokenPrompt:
          "Se per votare serve un certo reddito, chi ha più probabilità di votare, l’industriale o l’operaio?",
        choices: ["Un industriale", "Un operaio salariato"],
        correct: 0,
        feedback:
          "L’industriale possiede la fabbrica. La ricchezza può dargli anche potere politico.",
      },
      {
        prompt:
          "Un avvocato lavora in proprio. A quale gruppo appartiene nella società descritta?",
        spokenPrompt:
          "Pensa a un avvocato che lavora in proprio. Tu in quale classe sociale lo collocheresti?",
        choices: ["Al proletariato", "Alla borghesia"],
        correct: 1,
        feedback:
          "La borghesia comprende anche professionisti come avvocati e medici.",
      },
      {
        prompt:
          "Un medico crede che la ricerca possa migliorare la società. Che cosa esprime?",
        spokenPrompt:
          "Immagina un medico convinto che la ricerca possa migliorare la società. Come si chiama questa corrente di pensiero?",
        choices: ["Fiducia nel progresso", "Difesa del libero scambio"],
        acceptedAnswers: [
          "Positivismo",
          "Positivism",
          "Fiducia nella scienza e nel progresso",
        ],
        correct: 0,
        feedback:
          "La fiducia nella scienza e nel progresso caratterizza il positivismo.",
      },
      {
        prompt:
          "Se un operaio si ammala e non può lavorare, cosa rischia di perdere?",
        spokenPrompt:
          "Un operaio si ammala e non può andare in fabbrica. Che cosa rischia di perdere?",
        choices: ["La fabbrica", "Il salario"],
        correct: 1,
        feedback:
          "L’operaio vive del salario e non ha tutele in caso di malattia.",
      },
      {
        prompt:
          "Gli operai vogliono ridurre l’orario di lavoro. Chi tratta con il padrone?",
        spokenPrompt:
          "Gli operai vogliono un orario più breve. Chi può trattare con il padrone per conto loro?",
        choices: ["Il sindacato", "La società di mutuo soccorso"],
        correct: 0,
        feedback:
          "Il sindacato tratta gli orari. La cassa comune aiuta chi si ammala.",
      },
      {
        prompt:
          "Quale organizzazione porta le richieste degli operai in politica?",
        spokenPrompt:
          "E se gli operai vogliono cambiare una legge, chi porta le loro richieste in politica?",
        choices: ["La cassa comune", "Il partito socialista"],
        correct: 1,
        feedback:
          "Con i partiti socialisti gli operai si organizzano anche sul piano politico.",
      },
    ],
    "mat.n.ordine-prodotto": [
      {
        prompt: "In 5 + 2 × 6 cosa calcoli per primo?",
        choices: ["5 + 2", "2 × 6"],
        correct: 1,
        feedback: "Prima il prodotto. Ottieni 5 + 12, cioè 17.",
      },
      {
        prompt: "Quanto fa 18 − 6 − 2?",
        choices: ["10", "14"],
        correct: 0,
        feedback: "Procedi da sinistra. 18 meno 6 fa 12, poi togli 2.",
      },
      {
        prompt: "Quando ottieni 20?",
        choices: ["2 + 3 × 4", "(2 + 3) × 4"],
        correct: 1,
        feedback: "Solo le parentesi fanno eseguire prima la somma.",
      },
    ],
    "inf.db.dati": [
      {
        prompt: "In una colonna trovi 12, 14 e 16. Sai se sono prezzi o età?",
        choices: ["Sì, sono prezzi", "Manca il contesto"],
        correct: 1,
        feedback:
          "Gli stessi numeri possono indicare euro o anni. Cerca il nome della colonna.",
      },
      {
        prompt: "Cosa trasforma 38 in un’informazione?",
        choices: ["Sapere che è la temperatura di Anna", "Scriverlo due volte"],
        correct: 0,
        feedback: "Il contesto dà significato al dato.",
      },
      {
        prompt: "Quale colonna contiene 36,5?",
        choices: ["nome", "temperatura"],
        correct: 1,
        feedback: "La colonna temperatura indica come interpretare il numero.",
      },
    ],
  })
);

export interface Turn {
  readonly blocks: readonly Block[];
  readonly check?: Checkpoint | undefined;
  readonly example?: boolean;
  readonly preview?: boolean;
  readonly recall?: { readonly prompt: string; readonly answer: string };
}

export const turnsFor = (topic: Topic): Turn[] => {
  const turns: Turn[] = [];

  const boundaries = new Map(
    Object.entries({
      "inf.db.dati": [1, 3, 5],
      "mat.n.ordine-prodotto": [3, 6, 7],
      "s00.borghesia": [1, 2, 3, 4, 5, 6],
    })
  );

  let from = 0;
  let words = 0;

  for (const [i, block] of topic.lesson.entries()) {
    const count = block._tag === "Text" ? block.text.split(/\s+/u).length : 0;
    const splits = boundaries.get(topic.id);

    if (!splits && i > from && count && (words + count > 65 || i - from >= 4)) {
      turns.push({ blocks: topic.lesson.slice(from, i) });
      from = i;
      words = 0;
    }

    words += count;

    if (splits?.includes(i + 1) === true || i === topic.lesson.length - 1) {
      turns.push({
        blocks: topic.lesson.slice(from, i + 1),
        check: checks.get(topic.id)?.[turns.length],
      });
      from = i + 1;
    }
  }

  if (topic.kind === "skill") {
    // The short case teaches the first move. Keep the complete derivation
    // beside the example instead of making it a series of reading gates.
    if (!checks.has(topic.id) && caseFor(topic.id)) {
      turns.splice(0, turns.length, { blocks: topic.lesson, preview: true });
    }

    for (const step of topic.workedExample.steps) {
      turns.push({ blocks: step, example: true });
    }
  }

  if (topic.kind === "knowledge" && !checks.has(topic.id)) {
    const remaining = new Set(
      topic.items.filter((item) => item.kind === "recall")
    );

    const connection = connections.get(topic.id);

    return turns.map((turn, index) => {
      if (connection && index === turns.length - 1) {
        return { ...turn, recall: connection };
      }

      const text = turn.blocks
        .flatMap((block) => (block._tag === "Text" ? [block.text] : []))
        .join(" ")
        .toLocaleLowerCase("it");

      for (const item of remaining) {
        if (
          item.answer.length >= 4 &&
          text.includes(item.answer.toLocaleLowerCase("it"))
        ) {
          remaining.delete(item);

          return {
            ...turn,
            recall: { prompt: item.prompt, answer: item.answer },
          };
        }
      }

      return turn;
    });
  }

  return turns;
};
