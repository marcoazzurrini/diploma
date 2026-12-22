import type { Question } from "@diploma/grading";
import { AnswerField, Button, Text } from "@diploma/ui";
import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { ownerKey } from "../app/account.ts";
import { runInSandbox } from "../app/sandbox.ts";
import { CodeField } from "./code-field.tsx";
import { SetupTables } from "./setup-tables.tsx";
import { study } from "./study.stylex.ts";

interface PracticeProps {
  readonly finish: () => void;
}

// These examples are scaffolding. Only the subsequent independent problems
// are eligible for a review or a change to the learner's skill rating.
const useExample = (name: string, initial: string) => {
  const key = ownerKey(`example:${name}`);

  const [value, setValue] = useState(
    () => localStorage.getItem(key) ?? initial
  );

  const change = (next: string) => {
    setValue(next);
    localStorage.setItem(key, next);
  };

  return {
    value,
    change,
    clear: () => {
      localStorage.removeItem(key);
    },
  };
};

export const ProductExample = ({ finish }: PracticeProps) => {
  const first = useExample("product", "");
  const total = useExample("sum", "");
  const [hint, setHint] = useState("");
  const stage = useExample("stage", "product");
  const product = stage.value !== "product";
  const solved = stage.value === "done";
  const current = product ? total : first;
  const prompt = product ? "Quanto fa 5 + 12?" : "Quanto fa il prodotto 2 × 6?";

  const check = () => {
    if (!product && Number(first.value) === 12) {
      stage.change("sum");
      setHint("");

      return;
    }

    if (product && Number(total.value) === 17) {
      stage.change("done");

      return;
    }

    if (!product) {
      setHint("Prima moltiplica. Due gruppi da sei fanno 6 + 6.");
    } else if (Number(total.value) === 42) {
      setHint(
        "42 è il risultato di (5 + 2) × 6. Le parentesi farebbero eseguire prima la somma. Qui il prodotto è già 12. Aggiungi solo 5."
      );
    } else {
      setHint("Il prodotto vale 12. Conta altri cinque a partire da 12.");
    }
  };

  return (
    <section {...stylex.props(study.column)}>
      <Text variant="overline">Esempio guidato · Prima il prodotto</Text>
      <Text variant="lesson">
        In 4 + 3 × 5 esegui prima la moltiplicazione. Sostituisci 3 × 5 con 15.
        Rimane 4 + 15 = 19.
      </Text>
      <Text as="h1" variant="h2" style={study.title}>
        5 + 2 × 6
      </Text>
      {solved ? (
        <output>Esatto. 5 + 2 × 6 = 5 + 12 = 17.</output>
      ) : (
        <>
          <Text variant="lesson">{prompt}</Text>
          <AnswerField
            key={prompt}
            label={prompt}
            locked={false}
            rows={1}
            value={current.value}
            onChange={(v) => {
              current.change(v);
              setHint("");
            }}
            onSubmit={check}
          />
          {hint && <output>{hint}</output>}
        </>
      )}
      <div {...stylex.props(study.heading)}>
        {!solved && (
          <Button onClick={check} disabled={!current.value.trim()}>
            Controlla
          </Button>
        )}
        {!solved && (
          <Button
            onClick={() => {
              setHint("2 × 6 = 12. Poi 5 + 12 = 17.");
            }}
          >
            Mostra i passaggi
          </Button>
        )}
        <Button
          variant="primary"
          onClick={() => {
            stage.clear();
            first.clear();
            total.clear();
            finish();
          }}
        >
          Prova senza aiuti
        </Button>
      </div>
    </section>
  );
};

const film = {
  _tag: "Sql",
  setup:
    "CREATE TABLE Film (titolo VARCHAR(60), anno INT, durata INT); INSERT INTO Film VALUES ('Ladri di biciclette',1948,89),('La dolce vita',1960,174);",
  ordered: false,
  probes: [],
  solution: "SELECT titolo, anno FROM Film;",
} as const;

const question: Question = {
  id: "example.select",
  long: false,
  check: film,
  expected: film.solution,
  prompt: "Mostra solo il titolo e l’anno di ogni film, in quest’ordine.",
};

export const SelectExample = ({ finish }: PracticeProps) => {
  const query = useExample("select", "SELECT * FROM Film;");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const check = async () => {
    if (busy || !query.value.trim()) {
      return;
    }

    setBusy(true);

    const result = await runInSandbox({
      _tag: "Judge",
      check: film,
      answer: query.value,
    }).catch(() => null);

    setBusy(false);

    if (!result) {
      setMessage("Verifica non disponibile. Riprova o confronta la soluzione.");

      return;
    }

    setMessage(
      result.correct
        ? "Esatto. Hai tenuto le due colonne richieste per ogni film."
        : (result.reason ??
            "Confronta le colonne del risultato. Servono titolo e anno, senza durata.")
    );
  };

  return (
    <section {...stylex.props(study.column)}>
      <Text variant="overline">Esempio guidato · SELECT</Text>
      <Text as="h1" variant="h2" style={study.title}>
        {question.prompt}
      </Text>
      <Text variant="lesson">
        Dopo SELECT scegli le colonne, separate da virgole. Dopo FROM indica la
        tabella. Esegui la query con * per vedere tutte le colonne, poi
        sostituisci l’asterisco.
      </Text>
      <SetupTables setup={film.setup} />
      <CodeField
        language="sql"
        question={question}
        value={query.value}
        locked={busy}
        onChange={(v) => {
          query.change(v);
          setMessage("");
        }}
        onSubmit={() => {
          void check();
        }}
      />
      {message && <output>{message}</output>}
      <div {...stylex.props(study.heading)}>
        <Button
          disabled={busy || !query.value.trim()}
          onClick={() => {
            void check();
          }}
        >
          Controlla
        </Button>
        <Button
          disabled={busy}
          onClick={() => {
            setMessage(film.solution);
          }}
        >
          Mostra la soluzione
        </Button>
        <Button
          variant="primary"
          onClick={() => {
            query.clear();
            finish();
          }}
        >
          Prova senza aiuti
        </Button>
      </div>
    </section>
  );
};
