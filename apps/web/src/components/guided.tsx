import type { Topic } from "@diploma/course-format";
import { caseFor, turnsFor } from "@diploma/courses";
import { Button, Text } from "@diploma/ui";
import { color, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { useRef, useState } from "react";

import { ownerKey } from "../app/account.ts";
import { Blocks } from "./blocks.tsx";
import { Speech } from "./speech.tsx";
import { study } from "./study.stylex.ts";

const styles = stylex.create({
  question: {
    display: "grid",
    gap: 16,
  },
  prompt: { fontWeight: 600, lineHeight: 1.45, color: color.fg },
  choice: {
    flex: "1 1 17rem",
    whiteSpace: "normal",
    textAlign: "start",
    justifyContent: "flex-start",
    fontSize: "inherit",
    lineHeight: 1.45,
    borderRadius: radius.lg,
    paddingBlock: 16,
    paddingInline: 20,
    boxShadow: `inset 0 0 0 1px ${color.borderStrong}`,
    overflowWrap: "anywhere",
  },
  letter: {
    fontSize: "1rem",
    fontWeight: 600,
    backgroundColor: color.bgActive,
    display: "grid",
    placeItems: "center",
    borderRadius: radius.md,
    inlineSize: 32,
    blockSize: 32,
    flexShrink: 0,
    marginInlineEnd: 6,
  },
  result: {
    paddingInline: 20,
    paddingBlock: 14,
    backgroundColor: color.accentSubtle,
    borderRadius: radius.lg,
    color: color.fgBody,
    fontSize: "clamp(1.1875rem, 1rem + 0.46vw, 1.5rem)",
    lineHeight: 1.55,
  },
  correct: { backgroundColor: color.successSubtle },
  final: {
    alignSelf: "center",
    inlineSize: "min(54rem, 100%)",
    marginBlockEnd: 22,
    boxSizing: "border-box",
  },
  prediction: { display: "flex", flexDirection: "column", gap: 8 },
  field: {
    fontSize: 18,
    lineHeight: 1.55,
    padding: 12,
    width: "100%",
    boxSizing: "border-box",
  },
  page: {
    fontSize: "clamp(1.1875rem, 1rem + 0.46vw, 1.5rem)",
    lineHeight: 1.55,
    color: color.fgBody,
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

export interface GuideResult {
  readonly verdict: "Esatto." | "Rivediamolo." | "Ecco perché.";
  readonly explanation: string;
}

export const Feedback = ({
  result,
  final = false,
}: {
  readonly result: GuideResult;
  readonly final?: boolean;
}) => (
  <output
    {...stylex.props(
      styles.result,
      result.verdict === "Esatto." && styles.correct,
      final && styles.final
    )}
  >
    <strong>{result.verdict}</strong> {result.explanation}
  </output>
);

const Heading = ({
  topic,
  step,
  spoken,
}: {
  readonly topic: Topic;
  readonly step: number;
  readonly spoken: string;
}) => {
  const intro = step === 0 ? caseFor(topic.id) : undefined;

  return (
    <>
      <div {...stylex.props(study.heading)}>
        {intro ? (
          <Text variant="label" style={study.topic}>
            {topic.title}
          </Text>
        ) : (
          <Text as="h1" variant="h2" style={study.title}>
            {topic.title}
          </Text>
        )}
        {spoken && <Speech key={step} text={spoken} />}
      </div>
      {intro && (
        <>
          <Text as="h1" variant="h2" style={study.title}>
            {intro.prompt}
          </Text>
          <Text variant="lesson">{intro.answer}</Text>
        </>
      )}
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
    <section {...stylex.props(study.column, styles.page)}>
      <Heading
        topic={topic}
        step={0}
        spoken={[...narration(topic, 0), ...spoken].join(" ")}
      />
      <Text variant="overline">Ora prova il primo passaggio</Text>
      <Blocks blocks={prompt} lesson boxedFormulas />
      <Prediction storage={storage} step={0} next />
      <Button variant="primary" size="large" onClick={advance}>
        Confronta il primo passaggio
      </Button>
      <Method topic={topic} />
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
    <Text variant="lesson" style={styles.prompt}>
      {prompt}
    </Text>
    <details>
      <summary>Mostra la risposta</summary>
      <Text variant="lesson">{answer}</Text>
      <Speech text={answer} />
    </details>
  </>
);

const ExamplePrompt = ({ topic }: { readonly topic: Topic }) =>
  topic.kind === "skill" ? (
    <>
      <Text variant="overline">Esempio</Text>
      <Blocks blocks={topic.workedExample.prompt} lesson />
    </>
  ) : null;

const describeTurn = (
  topic: Topic,
  at: number,
  turn: ReturnType<typeof turnsFor>[number],
  result: GuideResult | undefined
) => {
  const { blocks, check } = turn;

  return [
    result?.verdict,
    result?.explanation,
    ...narration(topic, at),
    ...blocks.flatMap((block) => (block._tag === "Text" ? [block.text] : [])),

    check?.prompt,
    check?.choices.join(" oppure "),
  ]
    .filter(Boolean)
    .join(" ");
};

export const Guided = ({
  topic,
  finish,
}: {
  readonly topic: Topic;
  readonly finish: (result?: GuideResult) => void;
}) => {
  const turns = turnsFor(topic);
  const key = ownerKey(`guide.v2:${topic.id}`);
  const [at, setAt] = useState(() => savedStep(key, turns.length));
  const [result, setResult] = useState<GuideResult>();
  const [testing, setTesting] = useState(false);
  const page = useRef<HTMLElement>(null);

  const turn = turns.at(at);

  if (!turn) {
    return null;
  }

  const { check, blocks, example, recall } = turn;

  const move = (index: number, feedback?: GuideResult) => {
    setTesting(false);
    setResult(feedback);
    page.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });

    if (index >= turns.length) {
      localStorage.removeItem(key);

      for (const indexToClear of turns.keys()) {
        localStorage.removeItem(`${key}.${indexToClear}`);
      }

      finish(feedback);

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

  const choose = (index?: number) => {
    if (!check) {
      return;
    }

    let verdict: GuideResult["verdict"] = "Ecco perché.";

    if (index !== undefined) {
      verdict = index === check.correct ? "Esatto." : "Rivediamolo.";
    }

    move(at + 1, { verdict, explanation: check.feedback });
  };

  const spoken = describeTurn(topic, at, turn, result);

  return (
    <section
      ref={page}
      tabIndex={-1}
      aria-label={topic.title}
      {...stylex.props(study.column, styles.page)}
    >
      <Heading
        topic={topic}
        step={at}
        spoken={testing && recall ? recall.prompt : spoken}
      />
      {!testing && result && <Feedback result={result} />}
      {example === true && <ExamplePrompt topic={topic} />}
      <div aria-live="polite" hidden={testing}>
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
        <Button
          onClick={() => {
            setTesting(!testing);
          }}
        >
          {testing ? "Rileggi" : "Prova a ricordare"}
        </Button>
      )}
      {recall && testing && (
        <Recall key={at} prompt={recall.prompt} answer={recall.answer} />
      )}
      {check && (
        <div {...stylex.props(study.divider, styles.question)} key={at}>
          <Text as="h2" variant="lesson" style={styles.prompt}>
            {check.prompt}
          </Text>
          <div {...stylex.props(styles.row)}>
            {check.choices.map((choice, index) => (
              <Button
                key={choice}
                style={styles.choice}
                onClick={() => {
                  choose(index);
                }}
              >
                <span aria-hidden {...stylex.props(styles.letter)}>
                  {index === 0 ? "A" : "B"}
                </span>
                {choice}
              </Button>
            ))}
          </div>
        </div>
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
        {check ? (
          <Button
            variant="ghost"
            onClick={() => {
              choose();
            }}
          >
            Mostrami
          </Button>
        ) : (
          <Button
            variant="primary"
            size="large"
            onClick={() => {
              move(at + 1);
            }}
          >
            {at === turns.length - 1 ? "Prova senza aiuti" : "Avanti"}
          </Button>
        )}
      </div>
    </section>
  );
};
