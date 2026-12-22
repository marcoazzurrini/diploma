import type { Topic } from "@diploma/course-format";
import { caseFor, turnsFor } from "@diploma/courses";
import { Button, Text, Callout } from "@diploma/ui";
import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { ownerKey } from "../app/account.ts";
import { Blocks } from "./blocks.tsx";
import { Speech } from "./speech.tsx";

const styles = stylex.create({
  prediction: { display: "flex", flexDirection: "column", gap: 8 },
  field: {
    fontSize: 18,
    lineHeight: 1.55,
    padding: 12,
    width: "100%",
    boxSizing: "border-box",
  },
  page: {
    display: "flex",
    flexDirection: "column",
    gap: 22,
    maxWidth: 680,
    width: "100%",
  },
  row: { display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" },
});

const Prediction = ({
  step,
  storage,
  next,
}: {
  readonly step: number;
  readonly storage: string;
  readonly next: boolean;
}) => {
  const key = `${storage}.${step}`;
  const previous = localStorage.getItem(`${storage}.${step - 1}`);

  return (
    <>
      {previous !== null && (
        <Text variant="small">La tua previsione · {previous}</Text>
      )}
      {next && (
        <label {...stylex.props(styles.prediction)}>
          Quale passaggio faresti adesso?
          <input
            {...stylex.props(styles.field)}
            placeholder="Prova a mente o scrivi qui"
            defaultValue={localStorage.getItem(key) ?? ""}
            onChange={(event) => {
              localStorage.setItem(key, event.target.value);
            }}
          />
        </label>
      )}
    </>
  );
};

const savedStep = (key: string, length: number) => {
  const value = Number(localStorage.getItem(key));

  return Number.isInteger(value) && value >= 0 && value < length ? value : 0;
};

const Heading = ({
  topic,
  step,
}: {
  readonly topic: Topic;
  readonly step: number;
}) => {
  const intro = caseFor(topic.id);

  if (!intro || step > 0) {
    return (
      <Text as="h1" variant="h2">
        {topic.title}
      </Text>
    );
  }

  return (
    <>
      <Text variant="small">{topic.title}</Text>
      <Text as="h1" variant="h2">
        {intro.prompt}
      </Text>
      <Text variant="reading">{intro.answer}</Text>
    </>
  );
};

const Method = ({ topic }: { readonly topic: Topic }) => (
  <details>
    <summary>Riprendi la regola e i passaggi</summary>
    <Blocks blocks={topic.lesson} boxedFormulas lesson />
  </details>
);

const narration = (topic: Topic, step: number) => {
  const entry = caseFor(topic.id);

  return entry && step === 0 ? [entry.prompt, entry.answer] : [];
};

const Preview = ({
  topic,
  storage,
  advance,
}: {
  readonly topic: Topic;
  readonly storage: string;
  readonly advance: () => void;
}) => {
  if (topic.kind !== "skill") {
    return null;
  }

  const { prompt } = topic.workedExample;

  const spoken = prompt.flatMap((block) =>
    block._tag === "Text" ? [block.text] : []
  );

  return (
    <section {...stylex.props(styles.page)}>
      <Heading topic={topic} step={0} />
      <Text variant="overline">Ora prova il primo passaggio</Text>
      <Blocks blocks={prompt} boxedFormulas />
      <Prediction storage={storage} step={0} next />
      <Button variant="primary" size="large" onClick={advance}>
        Confronta il primo passaggio
      </Button>
      <Method topic={topic} />
      <Speech text={[...narration(topic, 0), ...spoken].join(" ")} />
    </section>
  );
};

const Recall = ({
  prompt,
  answer,
}: {
  readonly prompt: string;
  readonly answer: string;
}) => (
  <>
    <Text variant="title">{prompt}</Text>
    <details>
      <summary>Mostra la risposta</summary>
      <Text variant="reading">{answer}</Text>
      <Speech text={answer} />
    </details>
  </>
);

const ExamplePrompt = ({ topic }: { readonly topic: Topic }) =>
  topic.kind === "skill" ? (
    <>
      <Text variant="overline">Esempio</Text>
      <Blocks blocks={topic.workedExample.prompt} />
    </>
  ) : null;

export const Guided = ({
  topic,
  finish,
}: {
  readonly topic: Topic;
  readonly finish: () => void;
}) => {
  const turns = turnsFor(topic);
  const key = ownerKey(`guide.v2:${topic.id}`);
  const [at, setAt] = useState(() => savedStep(key, turns.length));
  const [picked, setPicked] = useState<number>();

  const turn = turns.at(at);

  if (!turn) {
    return null;
  }

  const { check, blocks, example, recall } = turn;

  const move = (index: number) => {
    setPicked(undefined);

    if (index >= turns.length) {
      localStorage.removeItem(key);

      for (const indexToClear of turns.keys()) {
        localStorage.removeItem(`${key}.${indexToClear}`);
      }

      finish();

      return;
    }

    localStorage.setItem(key, String(index));
    setAt(index);
  };

  if (turn.preview === true) {
    return (
      <Preview
        topic={topic}
        storage={key}
        advance={() => {
          move(at + 1);
        }}
      />
    );
  }

  const spoken = [
    ...narration(topic, at),
    ...blocks.flatMap((block) => (block._tag === "Text" ? [block.text] : [])),
  ].join(" ");

  return (
    <section {...stylex.props(styles.page)}>
      <Heading topic={topic} step={at} />
      {example === true && <ExamplePrompt topic={topic} />}
      <div aria-live="polite">
        <Blocks blocks={blocks} boxedFormulas lesson />
      </div>
      {example === true && (
        <>
          <Method topic={topic} />
          <Prediction
            step={at}
            storage={key}
            next={turns.at(at + 1)?.example === true}
            key={at}
          />
        </>
      )}
      {recall && (
        <Recall key={at} prompt={recall.prompt} answer={recall.answer} />
      )}
      {check && (
        <>
          <Text variant="title">{check.prompt}</Text>
          {picked === undefined ? (
            <div {...stylex.props(styles.row)}>
              {check.choices.map((choice, index) => (
                <Button
                  key={choice}
                  onClick={() => {
                    setPicked(index);
                  }}
                >
                  {choice}
                </Button>
              ))}
            </div>
          ) : (
            <Callout tone="neutral">
              {picked === check.correct ? "Esatto. " : "Rivediamolo. "}
              {check.feedback}
            </Callout>
          )}
        </>
      )}
      {spoken && (
        <Speech
          key={`${at}-${picked}`}
          text={[
            spoken,
            recall?.prompt,
            check?.prompt,
            check?.choices.join(" oppure "),
            picked !== undefined && check?.feedback,
          ]
            .filter(Boolean)
            .join(" ")}
        />
      )}
      <div {...stylex.props(styles.row)}>
        {at > 0 && (
          <Button
            variant="ghost"
            onClick={() => {
              move(at - 1);
            }}
          >
            Indietro
          </Button>
        )}
        {!check || picked !== undefined ? (
          <Button
            variant="primary"
            size="large"
            onClick={() => {
              move(at + 1);
            }}
          >
            {at === turns.length - 1 ? "Prova senza aiuti" : "Avanti"}
          </Button>
        ) : (
          <Button
            variant="ghost"
            onClick={() => {
              setPicked(-1);
            }}
          >
            Mostrami
          </Button>
        )}
      </div>
    </section>
  );
};
