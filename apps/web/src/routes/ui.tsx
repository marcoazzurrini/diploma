import {
  AnswerField,
  Button,
  Callout,
  Card,
  IconButton,
  IconTile,
  Progress,
  Tag,
  Text,
} from "@diploma/ui";
import * as stylex from "@stylexjs/stylex";
import { createFileRoute } from "@tanstack/react-router";
import { Landmark, Lightbulb, X } from "lucide-react";
import { useState } from "react";

const styles = stylex.create({
  card: {
    display: "flex",
    flexDirection: "column",
    gap: 20,
    padding: 32,
    width: 560,
  },
  page: { display: "flex", flexDirection: "column", gap: 32, padding: 48 },
  row: { alignItems: "center", display: "flex", flexWrap: "wrap", gap: 16 },
  stack: { display: "flex", flexDirection: "column", gap: 8, width: 320 },
});

/** Every component of the UI package on one page, to check it against the canvas. */
const Gallery = () => {
  const [answer, setAnswer] = useState("");

  return (
    <main {...stylex.props(styles.page)}>
      <Text variant="h2">Componenti</Text>
      <div {...stylex.props(styles.row)}>
        <Button variant="primary">Conferma</Button>
        <Button>Non lo so</Button>
        <Button variant="accent">Salva</Button>
        <Button variant="ghost">Contesta</Button>
        <Button disabled variant="primary">
          Correzione…
        </Button>
        <IconButton label="Esci">
          <X size={18} />
        </IconButton>
      </div>
      <div {...stylex.props(styles.row)}>
        <Tag color="brown">Storia</Tag>
        <Tag color="blue">Matematica</Tag>
        <Tag color="accent">12 da ripassare</Tag>
        <Tag color="success">Pronto</Tag>
        <IconTile color="brown">
          <Landmark size={22} />
        </IconTile>
      </div>
      <div {...stylex.props(styles.stack)}>
        <Progress label="Livello" marks={[5, 7]} max={10} value={6.2} />
        <Progress
          label="Pronto per l’esame"
          max={100}
          tone="success"
          value={42}
        />
      </div>
      <Card kind="task" style={styles.card}>
        <Text variant="h3">Perché l’Italia entrò in guerra nel 1915?</Text>
        <AnswerField
          label="Risposta"
          onChange={setAnswer}
          placeholder="Scrivi la risposta"
          value={answer}
        />
        <AnswerField
          invalid
          label="Formula"
          mono
          onChange={setAnswer}
          value="(x+1"
        />
        <div {...stylex.props(styles.row)}>
          <Button>Non lo so</Button>
          <Button variant="primary">Conferma</Button>
        </div>
      </Card>
      <Callout icon={<Lightbulb size={20} />} tone="warning">
        Collega sempre un evento alla sua causa.
      </Callout>
      <Text variant="reading">
        Il 28 giugno 1914 lo studente bosniaco Gavrilo Princip uccise a Sarajevo
        l’arciduca Francesco Ferdinando.
      </Text>
      <Text variant="literary">
        {
          "Spesso il male di vivere ho incontrato:\nera il rivo strozzato che gorgoglia"
        }
      </Text>
      <Text variant="code">
        SELECT materia, COUNT(*) FROM carte GROUP BY materia;
      </Text>
    </main>
  );
};

export const Route = createFileRoute("/ui")({ component: Gallery });
