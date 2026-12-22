import type { Topic } from "@diploma/course-format";
import { caseFor, connections } from "@diploma/courses";
import { Text, Button } from "@diploma/ui";
import { color, radius, font } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { Blocks } from "./blocks.tsx";
import { Speech } from "./speech.tsx";

const styles = stylex.create({
  panel: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
    maxWidth: 680,
    width: "100%",
  },
  row: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 },
  draft: {
    width: "100%",
    fontFamily: font.sans,
    fontSize: 18,
    lineHeight: 1.55,
    backgroundColor: color.bg,
    color: color.fg,
    borderRadius: radius.md,
    padding: 14,
  },
});

export const Rehearsal = ({ topic }: { readonly topic: Topic }) => {
  const intro = caseFor(topic.id);
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState("");
  const [shown, setShown] = useState(false);

  if (!intro) {
    return null;
  }

  const oral =
    topic.kind === "knowledge"
      ? topic.items.filter((item) => item.kind === "explain")
      : [];

  const link = connections.get(topic.id);
  const review = link ? [intro, link, ...oral] : [intro, ...oral];
  const item = review.at(index) ?? intro;
  const question = oral.find((entry) => entry === item);

  const advance = () => {
    setIndex((index + 1) % review.length);
    setDraft("");
    setShown(false);
  };

  return (
    <section {...stylex.props(styles.panel)}>
      <Text variant="overline">
        {item === link ? "Collega le unità" : "Allenamento senza voto"}
      </Text>
      <Text as="h2" variant="title">
        {item.prompt}
      </Text>
      <Speech
        key={index}
        text={item.prompt}
        write={(value) => {
          setDraft((previous) => [previous, value].filter(Boolean).join(" "));
        }}
      />
      <textarea
        {...stylex.props(styles.draft)}
        rows={3}
        aria-label="La tua risposta"
        placeholder="Rispondi a voce, a mente o qui…"
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value);
        }}
      />
      {shown && (
        <>
          <Text variant="reading">{item.answer}</Text>
          <Speech text={item.answer} />
          {index > 0 && (
            <div>
              {question?.rubric
                ?.filter((point) => point.core)
                .map((point) => (
                  <p key={point.id}>
                    <label>
                      <input type="checkbox" /> {point.text}
                    </label>
                  </p>
                ))}
            </div>
          )}
        </>
      )}
      <div {...stylex.props(styles.row)}>
        <Button
          variant="primary"
          onClick={() => {
            setShown(!shown);
          }}
        >
          {shown ? "Nascondi risposta" : "Confronta la risposta"}
        </Button>
        {review.length > 1 && (
          <Button onClick={advance}>
            {index === review.length - 1
              ? "Torna al caso iniziale"
              : "Altra domanda"}
          </Button>
        )}
      </div>
      <details>
        <summary>Rileggi la spiegazione</summary>
        <Blocks lesson blocks={topic.lesson} boxedFormulas />
      </details>
      {topic.kind === "skill" && (
        <details>
          <summary>Esempio svolto</summary>
          <Blocks blocks={topic.workedExample.prompt} />
          <Blocks blocks={topic.workedExample.steps.flat()} boxedFormulas />
        </details>
      )}
    </section>
  );
};
