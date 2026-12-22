import { MAX_ANSWER_LENGTH } from "@diploma/grading";
import type { Question } from "@diploma/grading";
import { AnswerField, Button, Text } from "@diploma/ui";
import { color, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { useState, useRef, useEffect } from "react";

import { ownerKey } from "../app/account.ts";
import { gradeAnswers } from "../app/grade.ts";
import { Speech } from "./speech.tsx";

const styles = stylex.create({
  root: {
    display: "grid",
    gap: 14,
    backgroundColor: color.accentSubtle,
    borderRadius: radius.lg,
    padding: 20,
    minWidth: 0,
  },
  actions: { display: "flex", alignItems: "center", flexWrap: "wrap", gap: 12 },
  answer: { whiteSpace: "pre-wrap", overflowWrap: "anywhere" },
});

const repairKey = (id: string) => ownerKey(`repair:${id}`);

const complete = "Ora la risposta è completa. La riproverai senza aiuto.";

export const repaired = (id: string) =>
  localStorage.getItem(`${repairKey(id)}.result`) === "complete";

export const clearRepair = (id: string) => {
  localStorage.removeItem(repairKey(id));
  localStorage.removeItem(`${repairKey(id)}.result`);
};

export const Repair = ({
  id,
  question,
  answer,
  prompt,
}: {
  readonly id: string;
  readonly question: Question;
  readonly answer: string;
  readonly prompt: string;
}) => {
  const key = repairKey(id);

  const [addition, setAddition] = useState(
    () => localStorage.getItem(key) ?? ""
  );

  const [busy, setBusy] = useState(false);

  const [result, setResult] = useState(() =>
    localStorage.getItem(`${key}.result`)
  );

  const [error, setError] = useState(false);
  const active = useRef(true);
  useEffect(() => {
    active.current = true;

    return () => {
      active.current = false;
    };
  }, []);

  const change = (value: string) => {
    const next = value.slice(0, MAX_ANSWER_LENGTH);
    setAddition(next);
    localStorage.setItem(key, next);
  };

  const finish = (message: "complete" | "revealed") => {
    setResult(message);
    localStorage.setItem(`${key}.result`, message);
  };

  const check = async () => {
    if (!addition.trim() || busy || result !== null) {
      return;
    }

    setBusy(true);
    setError(false);

    const reply = await gradeAnswers({
      data: { asked: [{ answer, question, addition }] },
    }).catch(() => null);

    setBusy(false);

    const judgement =
      reply?._tag === "Graded" ? reply.judgements[0] : undefined;

    if (!active.current) {
      return;
    }

    if (!judgement) {
      setError(true);

      return;
    }

    finish(judgement.correct ? "complete" : "revealed");
  };

  return (
    <div {...stylex.props(styles.root)}>
      <Text variant="label">Completa la risposta</Text>
      <Text variant="lesson">{prompt}</Text>
      {result === null ? (
        <>
          <AnswerField
            label={prompt}
            locked={busy}
            value={addition}
            onChange={change}
            rows={2}
            onSubmit={() => {
              void check();
            }}
          />
          <div {...stylex.props(styles.actions)}>
            <Button
              variant="primary"
              disabled={!addition.trim() || busy}
              onClick={() => {
                void check();
              }}
            >
              {busy ? "Verifica…" : "Verifica aggiunta"}
            </Button>
            <Button
              disabled={busy}
              onClick={() => {
                finish("revealed");
              }}
            >
              Non lo so
            </Button>
            {!busy && <Speech text={prompt} write={change} />}
          </div>
        </>
      ) : (
        <>
          <span {...stylex.props(styles.answer)}>{addition}</span>
          <output>
            {result === "complete" ? complete : question.expected}
          </output>
        </>
      )}
      {error && result === null && (
        <output>
          Verifica non disponibile. Riprova o confronta la soluzione.
        </output>
      )}
      <Text variant="small">
        È un esercizio guidato. La prima valutazione resta invariata.
      </Text>
    </div>
  );
};
