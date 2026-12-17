import type { PageRequest } from "@diploma/course-format";
import { MAX_CODE_LENGTH } from "@diploma/grading";
import type { Question } from "@diploma/grading";
import type { Trial } from "@diploma/sandbox";
import { Button, Callout, Text } from "@diploma/ui";
import { color, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { createClientOnlyFn } from "@tanstack/react-start";
import { Play } from "lucide-react";
import { lazy, Suspense, useState } from "react";

import { runInSandbox, TooSlow } from "../app/sandbox.ts";
import type { CodeLanguage } from "./code-editor.tsx";
import { DataTable } from "./data-table.tsx";

/** Client only, so that the editor stays out of the server bundle. */
const CodeEditor = lazy(
  createClientOnlyFn(async () => {
    const { CodeEditor: component } = await import("./code-editor.tsx");

    return { default: component };
  })
);

const styles = stylex.create({
  page: {
    backgroundColor: "#ffffff",
    borderColor: color.border,
    borderRadius: radius.md,
    borderStyle: "solid",
    borderWidth: 1,
    height: 220,
    width: "100%",
  },
  placeholder: {
    backgroundColor: color.bgSubtle,
    borderRadius: radius.md,
    height: 156,
  },
  request: { display: "flex", flexDirection: "column", gap: 2 },
  root: { display: "flex", flexDirection: "column", gap: 14, minWidth: 0 },
  run: { alignItems: "center", display: "flex", gap: 12 },
  tables: { display: "flex", flexWrap: "wrap", gap: 20 },
});

/** Runs the code as it stands. A run that breaks down is a result too. */
const runTrial = async (
  code: string,
  setup: string,
  request: PageRequest | undefined
): Promise<Trial> => {
  try {
    return await runInSandbox(
      request === undefined
        ? { _tag: "TrySql", code, setup }
        : { _tag: "TryPhp", code, request, setup }
    );
  } catch (error) {
    return {
      _tag: "Stopped",
      message:
        error instanceof TooSlow
          ? "Il codice non finisce mai. Controlla i cicli."
          : "Non riesco a eseguire il codice in questo momento.",
    };
  }
};

/** The fields a PHP page receives in its first request, as PHP would write them. */
const fieldsOf = (request: PageRequest): readonly string[] =>
  (
    [
      ["$_GET", request.get],
      ["$_POST", request.post],
      ["$_SESSION", request.session],
    ] as const
  ).flatMap(([name, fields]) =>
    Object.entries(fields ?? {}).map(
      ([field, value]) => `${name}["${field}"] = "${value}"`
    )
  );

interface TrialOutputProps {
  readonly trial: Trial;
}

/** What a trial run gave: the rows, the page, or why it stopped. */
const TrialOutput = ({ trial }: TrialOutputProps) => {
  switch (trial._tag) {
    case "Stopped": {
      return <Callout tone="warning">{trial.message}</Callout>;
    }

    case "Page": {
      return (
        <div {...stylex.props(styles.root)}>
          {/* An empty sandbox attribute lets the page do nothing but show itself. */}
          <iframe
            sandbox=""
            srcDoc={trial.html}
            title="La tua pagina"
            {...stylex.props(styles.page)}
          />
          {trial.redirect === "" ? null : (
            <Text variant="small">Va a {trial.redirect}</Text>
          )}
        </div>
      );
    }

    case "Rows": {
      return trial.tables.length === 0 ? (
        <Text variant="small">Eseguito. Nessuna riga da mostrare.</Text>
      ) : (
        <div {...stylex.props(styles.tables)}>
          {trial.tables.map((table, index) => (
            <DataTable
              columns={table.columns.map((name) => ({ name }))}
              // oxlint-disable-next-line react/no-array-index-key -- the results of one run never move
              key={index}
              rows={table.rows}
            />
          ))}
        </div>
      );
    }

    default: {
      return trial satisfies never;
    }
  }
};

export interface CodeFieldProps {
  readonly language: CodeLanguage;
  readonly locked: boolean;
  readonly onChange: (value: string) => void;
  readonly onSubmit: () => void;
  readonly question: Question;
  readonly value: string;
}

/**
 * A field for an answer in code. SQL and PHP can be tried before they are handed in; a trial is never graded.
 */
export const CodeField = ({
  language,
  locked,
  onChange,
  onSubmit,
  question,
  value,
}: CodeFieldProps) => {
  const { check } = question;
  const runs = check?._tag === "Sql" || check?._tag === "Php";
  const setup = runs ? check.setup : "";
  const [trial, setTrial] = useState<Trial>();
  const [trying, setTrying] = useState(false);
  const request = check?._tag === "Php" ? check.requests[0] : undefined;
  const fields = request === undefined ? [] : fieldsOf(request);

  const attempt = async () => {
    setTrying(true);
    const result = await runTrial(value, setup, request);
    setTrial(result);
    setTrying(false);
  };

  return (
    <div {...stylex.props(styles.root)}>
      <Suspense fallback={<div {...stylex.props(styles.placeholder)} />}>
        <CodeEditor
          label={question.prompt}
          language={language}
          locked={locked}
          maxLength={MAX_CODE_LENGTH}
          onChange={onChange}
          onSubmit={onSubmit}
          value={value}
        />
      </Suspense>
      {runs ? (
        <div {...stylex.props(styles.run)}>
          <Button
            disabled={locked || trying || value.trim() === ""}
            onClick={() => {
              void attempt();
            }}
          >
            <Play aria-hidden size={15} />
            Esegui
          </Button>
          {fields.length === 0 ? null : (
            <div {...stylex.props(styles.request)}>
              {fields.map((field) => (
                <Text key={field} variant="code">
                  {field}
                </Text>
              ))}
            </div>
          )}
        </div>
      ) : null}
      {trial === undefined ? null : <TrialOutput trial={trial} />}
    </div>
  );
};
