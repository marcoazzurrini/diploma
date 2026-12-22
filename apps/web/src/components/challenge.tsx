import { challengeFor } from "@diploma/courses";
import { AnswerField, Button, Text } from "@diploma/ui";
import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { ownerKey } from "../app/account.ts";
import { study } from "./study.stylex.ts";

export const Challenge = ({ topicId }: { readonly topicId: string }) => {
  const challenge = challengeFor(topicId);
  const key = ownerKey(`challenge:${topicId}`);
  const [value, setValue] = useState(() => localStorage.getItem(key) ?? "");
  const [show, setShow] = useState(false);

  if (!challenge) {
    return null;
  }

  const reveal = () => {
    if (value.trim()) {
      setShow(true);
      localStorage.removeItem(key);
    }
  };

  return (
    <details {...stylex.props(study.divider)}>
      <summary>Una domanda d’esame facoltativa</summary>
      <div {...stylex.props(study.column)}>
        <Text variant="lesson">{challenge.prompt}</Text>
        <AnswerField
          label={challenge.prompt}
          value={value}
          rows={3}
          locked={show}
          onChange={(v) => {
            setValue(v);
            localStorage.setItem(key, v);
          }}
          onSubmit={reveal}
        />
        {show ? (
          <output>{challenge.answer}</output>
        ) : (
          <Button disabled={!value.trim()} onClick={reveal}>
            Confronta la risposta
          </Button>
        )}
        <Text variant="small">
          È una prova libera. Non cambia il prossimo ripasso.
        </Text>
      </div>
    </details>
  );
};
