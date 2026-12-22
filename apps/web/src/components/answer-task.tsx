import { gapPrompt } from "@diploma/courses";
import { isRight } from "@diploma/flows";
import type { FlowOutput, SessionProgress, Verdict } from "@diploma/flows";
import {
  formOf,
  formulaTex,
  MAX_ANSWER_LENGTH,
  readDrawing,
} from "@diploma/grading";
import type { Question } from "@diploma/grading";
import { AnswerField, Button, Callout, Kbd, Text } from "@diploma/ui";
import { color, font, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { Schema } from "effect";
import { Check, CircleDashed, Search, Sparkles, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";

import { ownerKey } from "../app/account.ts";
import { useAnswerFlow } from "../app/use-answer-flow.ts";
import type { FlowSnapshot } from "../app/use-answer-flow.ts";
import { CodeText, Formula } from "./blocks.tsx";
import { CodeField } from "./code-field.tsx";
import { DiagramField, drawingReady } from "./diagram-field.tsx";
import { ErDiagram, layOut } from "./er-diagram.tsx";
import { FormulaField, formulaReads } from "./formula-field.tsx";
import { Repair } from "./repair.tsx";
import { Speech } from "./speech.tsx";
import { study } from "./study.stylex.ts";

type Slot = FlowSnapshot["context"]["slots"][number];

const styles = stylex.create({
  actions: { alignItems: "center", display: "flex", gap: 12 },
  answered: {
    color: color.fg,
    fontFamily: font.mono,
    fontSize: 16,
    lineHeight: "24px",
  },
  box: {
    borderRadius: radius.md,
    display: "flex",
    flex: 1,
    flexDirection: "column",
    gap: 6,
    minWidth: 0,
    paddingBlock: 14,
    paddingInline: 16,
  },
  boxExpected: { backgroundColor: color.successSubtle },
  boxGiven: { backgroundColor: color.bgMuted },
  boxLabel: {
    color: color.fgMuted,
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: "0.04em",
    lineHeight: "16px",
    textTransform: "uppercase",
  },
  boxValue: {
    color: color.fg,
    fontSize: 18,
    fontWeight: 500,
    lineHeight: "26px",
  },
  boxes: { alignItems: "stretch", display: "flex", gap: 10 },
  boxesWide: { flexDirection: "column" },
  check: {
    accentColor: color.primary,
    flexShrink: 0,
    height: 18,
    marginBlockStart: 6,
    width: 18,
  },
  checkRow: {
    alignItems: "flex-start",
    cursor: "pointer",
    display: "flex",
    gap: 12,
  },
  divider: { backgroundColor: color.border, height: 1 },
  grow: { flex: 1 },
  lines: { whiteSpace: "pre-line" },
  mark: {
    alignItems: "center",
    borderRadius: radius.full,
    display: "flex",
    flexShrink: 0,
    fontSize: 13,
    fontWeight: 600,
    height: 26,
    justifyContent: "center",
    width: 26,
  },
  markCurrent: { backgroundColor: color.primary, color: color.primaryFg },
  markDone: { backgroundColor: color.bgMuted, color: color.fgMuted },
  markRight: { backgroundColor: color.successSubtle, color: color.success },
  markWait: { backgroundColor: color.bgMuted, color: color.fgMuted },
  markPartial: { backgroundColor: color.tagOrangeBg, color: color.tagOrangeFg },
  markWrong: { backgroundColor: color.dangerSubtle, color: color.danger },
  note: {
    alignItems: "center",
    color: color.fgMuted,
    display: "flex",
    fontSize: 13,
    gap: 6,
  },
  stack: { display: "flex", flexDirection: "column", gap: 22 },
  step: { display: "flex", flexDirection: "column", gap: 14 },
  stepBody: {
    display: "flex",
    flex: 1,
    flexDirection: "column",
    gap: 2,
    minWidth: 0,
  },
  stepHead: {
    alignItems: "center",
    display: "flex",
    gap: 14,
    flexWrap: "wrap",
  },
  stepLabel: {
    color: color.fgMuted,
    fontSize: 13,
    fontWeight: 500,
    lineHeight: "18px",
  },
  stepTitle: {
    color: color.fg,
    flex: 1,
    fontSize: "clamp(1.1875rem, 1rem + 0.46vw, 1.5rem)",
    fontWeight: 600,
    lineHeight: 1.45,
  },
  stepTitleWait: { color: color.fgMuted, fontWeight: 500 },
  verdictText: {
    flex: 1,
    fontSize: 22,
    fontWeight: 600,
    letterSpacing: "-0.01em",
    lineHeight: "30px",
  },
});

/** The length of an answer is shown once it nears the limit. */
const COUNT_FROM = 1200;

/** Code and diagrams need the full width, so their answers sit one above the other. */
const isWide = (question: Question): boolean => {
  const form = formOf(question);

  return form !== "text" && form !== "formula";
};

interface ShownProps {
  readonly question: Question;
  readonly text: string;
}

/** An answer as the learner should read it: typeset, as code, as a drawing or as text. */
const Shown = ({ question, text }: ShownProps) => {
  const form = formOf(question);

  if (form === "formula") {
    const tex = formulaTex(text);

    return tex === undefined ? text : <Formula tex={tex} />;
  }

  if (form === "diagram") {
    const drawing = readDrawing(text);

    return drawing === undefined ? (
      <span {...stylex.props(styles.lines)}>{text}</span>
    ) : (
      <ErDiagram drawing={drawing} />
    );
  }

  return form === "text" ? text : <CodeText>{text}</CodeText>;
};

interface ExpectedProps {
  readonly question: Question;
}

/** The expected answer. An expected diagram is drawn from its check. */
const Expected = ({ question }: ExpectedProps) =>
  question.check?._tag === "Diagram" ? (
    <ErDiagram drawing={layOut(question.check.expected)} />
  ) : (
    <Shown question={question} text={question.expected} />
  );

/** The keys that hand in each kind of answer. In a drawing, Enter adds an attribute. */
const SUBMIT_KEYS = {
  code: "⌘ ↵",
  diagram: undefined,
  formula: "↵",
  php: "⌘ ↵",
  sql: "⌘ ↵",
  text: "↵",
} as const satisfies Record<ReturnType<typeof formOf>, string | undefined>;

/** Whether an answer can be handed in. An unfinished one is not an error yet. */
const isReady = (question: Question, value: string): boolean => {
  if (value.trim() === "") {
    return false;
  }

  const form = formOf(question);

  if (form === "formula") {
    return formulaReads(value);
  }

  return form !== "diagram" || drawingReady(value);
};

const graderNote = (slot: Slot): string | undefined => {
  if (slot.overruled) {
    return "Corretto da te";
  }

  if (slot.judgement?.grader === "model") {
    return "Corretto dall’AI";
  }

  return slot.judgement?.grader === "self" ? "Valutato da te" : undefined;
};

interface MarkProps {
  readonly right: boolean;
}

const VerdictMark = ({ right }: MarkProps) => (
  <span
    {...stylex.props(styles.mark, right ? styles.markRight : styles.markWrong)}
  >
    {right ? (
      <Check aria-label="Giusto" size={14} />
    ) : (
      <X aria-label="Sbagliato" size={14} />
    )}
  </span>
);

const correctLabel = (slot: Slot) =>
  slot.question.long
    ? "Hai collegato i punti essenziali"
    : slot.question.expected;

const repairPrompt = (slot: Slot): string | undefined => {
  const grade = slot.judgement;

  if (
    !slot.question.long ||
    grade?.criteria?.some((point) => point.status === "present") !== true ||
    grade.criteria.some((point) => point.status === "contradicted")
  ) {
    return undefined;
  }

  const gap = grade.criteria.find((point) => point.status === "missing");

  return gap ? (gapPrompt(gap.id) ?? grade.followUp) : undefined;
};

interface SlotVerdictProps {
  readonly slot: Slot;
  readonly attemptId?: string | undefined;
  /** Shows the question as a title. A card shows its question above the verdict instead. */
  readonly showPrompt: boolean;
  readonly onContest: () => void;
}

const Correction = ({
  slot,
  attemptId,
  followUp,
}: {
  readonly slot: Slot;
  readonly attemptId: string | undefined;
  readonly followUp: string | undefined;
}) => (
  <div
    {...stylex.props(
      styles.boxes,
      slot.question.long && styles.boxesWide,
      isWide(slot.question) && styles.boxesWide
    )}
  >
    {slot.answer.trim() === "" ? null : (
      <div
        {...stylex.props(styles.box, followUp === undefined && styles.boxGiven)}
      >
        <span {...stylex.props(styles.boxLabel)}>Tu</span>
        <div {...stylex.props(styles.boxValue)}>
          <Shown question={slot.question} text={slot.answer} />
        </div>
      </div>
    )}
    {slot.question.long && followUp !== undefined && attemptId !== undefined ? (
      <Repair
        prompt={followUp}
        answer={slot.answer}
        question={slot.question}
        id={attemptId}
      />
    ) : (
      <div {...stylex.props(styles.box, styles.boxExpected)}>
        <span {...stylex.props(styles.boxLabel)}>Atteso</span>
        <div {...stylex.props(styles.boxValue)}>
          <Expected question={slot.question} />
        </div>
      </div>
    )}
  </div>
);

/** The verdict on one answer: right or wrong, what was expected, and who judged. */
const SlotVerdict = ({
  onContest,
  showPrompt,
  slot,
  attemptId,
}: SlotVerdictProps) => {
  const followUp = repairPrompt(slot);
  const right = isRight(slot);
  const note = graderNote(slot);
  const answerAsTitle = right && !showPrompt;

  return (
    <div {...stylex.props(styles.step)}>
      <div {...stylex.props(styles.stepHead)}>
        {followUp !== undefined && !right ? (
          <span {...stylex.props(styles.mark, styles.markPartial)}>
            <CircleDashed aria-label="Da completare" size={16} />
          </span>
        ) : (
          <VerdictMark right={right} />
        )}
        <span
          {...stylex.props(
            answerAsTitle ? styles.verdictText : styles.stepTitle
          )}
        >
          {answerAsTitle
            ? correctLabel(slot)
            : showPrompt && slot.question.prompt}
        </span>
        <Button onClick={onContest} variant="ghost">
          {slot.overruled ? "Annulla" : "Non sono d’accordo"}
        </Button>
      </div>
      {right && slot.question.long && slot.answer.trim() !== "" && (
        <div {...stylex.props(styles.box, styles.boxGiven)}>
          <span {...stylex.props(styles.boxLabel)}>Tu</span>
          <Shown question={slot.question} text={slot.answer} />
        </div>
      )}
      {slot.judgement?.reason !== undefined && (
        <Text variant="lesson">{slot.judgement.reason}</Text>
      )}
      {!right && (
        <Correction slot={slot} attemptId={attemptId} followUp={followUp} />
      )}
      {note === undefined ? null : (
        <span {...stylex.props(styles.note)}>
          {slot.judgement?.grader === "model" && !slot.overruled ? (
            <Sparkles aria-hidden size={14} />
          ) : null}
          {note}
        </span>
      )}
    </div>
  );
};

interface SelfMarkProps {
  readonly slots: readonly Slot[];
  readonly onMark: (marks: readonly boolean[]) => void;
}

/**
 * Shown when no verdict came from code or the model: the expected answer and
 * its points as a checklist. The learner ticks what the answer covered.
 */
const SelfMark = ({ onMark, slots }: SelfMarkProps) => {
  const open = slots.filter((slot) => slot.judgement === undefined);
  const [ticked, setTicked] = useState<ReadonlySet<string>>(new Set());

  const toggle = (id: string) => {
    setTicked((current) => {
      const next = new Set(current);

      if (!next.delete(id)) {
        next.add(id);
      }

      return next;
    });
  };

  const confirm = () => {
    onMark(
      open.map((slot) => {
        const points =
          slot.question.rubric?.filter((point) => point.core) ?? [];

        return points.length === 0
          ? ticked.has(slot.question.id)
          : points.every((point) => ticked.has(point.id));
      })
    );
  };

  return (
    <div {...stylex.props(styles.stack)}>
      {open.map((slot) => (
        <div key={slot.question.id} {...stylex.props(styles.step)}>
          <div {...stylex.props(styles.box, styles.boxExpected)}>
            <span {...stylex.props(styles.boxLabel)}>Atteso</span>
            <div {...stylex.props(styles.boxValue)}>
              <Expected question={slot.question} />
            </div>
          </div>
          {(
            slot.question.rubric ?? [
              { id: slot.question.id, text: "La mia risposta dice questo" },
            ]
          ).map((point) => (
            <label key={point.id} {...stylex.props(styles.checkRow)}>
              <input
                checked={ticked.has(point.id)}
                onChange={() => {
                  toggle(point.id);
                }}
                type="checkbox"
                {...stylex.props(styles.check)}
              />
              <Text variant="lesson">{point.text}</Text>
            </label>
          ))}
        </div>
      ))}
      <div {...stylex.props(styles.actions)}>
        <span {...stylex.props(styles.grow)} />
        <Button onClick={confirm} size="large" variant="primary">
          Conferma
        </Button>
      </div>
    </div>
  );
};

/** Calls `handler` when Enter is pressed outside a text field. */
const useEnter = (active: boolean, handler: () => void) => {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing =
        event.target instanceof HTMLElement &&
        event.target.matches(
          "input, textarea, button, summary, [contenteditable=true]"
        );

      if (active && event.key === "Enter" && !typing) {
        event.preventDefault();
        handler();
      }
    };

    globalThis.addEventListener("keydown", onKey);

    return () => {
      globalThis.removeEventListener("keydown", onKey);
    };
  }, [active, handler]);
};

interface FieldProps {
  readonly question: Question;
  readonly value: string;
  readonly locked: boolean;
  readonly onChange: (value: string) => void;
  readonly onSubmit: () => void;
}

/** The field that suits the question: a line, a formula, code or a drawing. */
const Field = ({ locked, onChange, onSubmit, question, value }: FieldProps) => {
  const form = formOf(question);

  switch (form) {
    case "formula": {
      return (
        <FormulaField
          label={question.prompt}
          locked={locked}
          onChange={onChange}
          onSubmit={onSubmit}
          value={value}
        />
      );
    }

    case "diagram": {
      return <DiagramField locked={locked} onChange={onChange} value={value} />;
    }

    case "code":
    case "php":
    case "sql": {
      return (
        <CodeField
          language={form}
          locked={locked}
          onChange={onChange}
          onSubmit={onSubmit}
          question={question}
          value={value}
        />
      );
    }

    case "text": {
      return (
        <AnswerField
          autoFocus
          label={question.prompt}
          locked={locked}
          onChange={(next) => {
            onChange(next.slice(0, MAX_ANSWER_LENGTH));
          }}
          onSubmit={onSubmit}
          rows={question.long ? 5 : 1}
          value={value}
        />
      );
    }

    default: {
      return form satisfies never;
    }
  }
};

export const draftKey = (questions: readonly Question[]) =>
  ownerKey(`draft:${JSON.stringify(questions.map((q) => [q.id, q.prompt]))}`);

export interface AnswerFieldsProps {
  readonly topic?: string | undefined;
  readonly prompt?: ReactNode;
  readonly questions: readonly Question[];
  readonly stepPrompts: boolean;
  /** Locked while the answer is being graded. */
  readonly grading: boolean;
  readonly onConfirm: (answers: readonly string[]) => void;
  readonly onGiveUp: () => void;
}

/**
 * The answer fields, one step at a time. Earlier steps stay on screen and can
 * be changed until the last one is confirmed. Every task has the same two
 * actions: confirm, or "Non lo so".
 */
export const AnswerFields = ({
  topic,
  prompt,
  grading,
  onConfirm,
  onGiveUp,
  questions,
  stepPrompts,
}: AnswerFieldsProps) => {
  const key = draftKey(questions);

  const [answers, setAnswers] = useState<readonly string[]>(() => {
    try {
      const draft = Schema.decodeUnknownSync(
        Schema.fromJsonString(Schema.Array(Schema.String))
      )(localStorage.getItem(key));

      if (draft.length === questions.length) {
        return draft;
      }
    } catch {
      // A missing or unreadable draft starts with blank fields.
    }

    return questions.map(() => "");
  });

  const [at, setAt] = useState(() => {
    const index = answers.findIndex((value) => !value.trim());

    return index === -1 ? Math.max(0, answers.length - 1) : index;
  });

  const change = (index: number, next: string) => {
    const updated = answers.map((entry, slot) =>
      slot === index ? next : entry
    );

    setAnswers(updated);
    localStorage.setItem(key, JSON.stringify(updated));
  };

  const single = questions.length === 1;
  const last = at === questions.length - 1;
  const current = answers[at] ?? "";

  const currentQuestion = questions[at];

  const ready =
    currentQuestion !== undefined && isReady(currentQuestion, current);

  const forward = () => {
    if (!ready || grading) {
      return;
    }

    if (last) {
      onConfirm(answers);
    } else {
      setAt(at + 1);
    }
  };

  const asked = questions.at(at);
  const keys = asked === undefined ? undefined : SUBMIT_KEYS[formOf(asked)];

  const speech = asked && formOf(asked) === "text" && !grading && (
    <Speech
      key={asked.id}
      text={asked.prompt}
      write={(transcript) => {
        change(at, [current, transcript].filter(Boolean).join(" "));
      }}
    />
  );

  let forwardLabel = last ? "Conferma" : "Avanti";

  if (grading) {
    forwardLabel = "Correzione…";
  }

  return (
    <div {...stylex.props(styles.stack)}>
      {topic !== undefined && (
        <div {...stylex.props(study.heading)}>
          <Text variant="label" style={study.topic}>
            {topic}
          </Text>
          {speech}
        </div>
      )}
      {prompt}
      {questions.map((question, index) => {
        const isCurrent = index === at;
        const value = answers[index] ?? "";

        if (!isCurrent) {
          const done = index < at;

          return (
            <div key={question.id} {...stylex.props(styles.stepHead)}>
              <span
                {...stylex.props(
                  styles.mark,
                  done ? styles.markDone : styles.markWait
                )}
              >
                {index + 1}
              </span>
              {done ? (
                <div {...stylex.props(styles.stepBody)}>
                  <span {...stylex.props(styles.stepLabel)}>
                    {question.prompt}
                  </span>
                  <div {...stylex.props(styles.answered)}>
                    <Shown question={question} text={value} />
                  </div>
                </div>
              ) : (
                <span {...stylex.props(styles.stepTitle, styles.stepTitleWait)}>
                  {question.prompt}
                </span>
              )}
              {done && !grading ? (
                <Button
                  onClick={() => {
                    setAt(index);
                  }}
                  variant="ghost"
                >
                  Modifica
                </Button>
              ) : null}
            </div>
          );
        }

        return (
          <div key={question.id} {...stylex.props(styles.step)}>
            {stepPrompts ? (
              <div {...stylex.props(styles.stepHead)}>
                {single ? null : (
                  <span {...stylex.props(styles.mark, styles.markCurrent)}>
                    {index + 1}
                  </span>
                )}
                <span {...stylex.props(styles.stepTitle)}>
                  {question.prompt}
                </span>
                {topic === undefined && speech}
              </div>
            ) : null}
            <Field
              locked={grading}
              onChange={(next) => {
                change(index, next);
              }}
              onSubmit={forward}
              question={question}
              value={value}
            />
            {!isWide(question) && value.length >= COUNT_FROM ? (
              <span {...stylex.props(styles.stepLabel)}>
                {value.length} / {MAX_ANSWER_LENGTH}
              </span>
            ) : null}
          </div>
        );
      })}
      <div {...stylex.props(styles.actions)}>
        <Button disabled={grading} onClick={onGiveUp} size="large">
          Non lo so
        </Button>
        <span {...stylex.props(styles.grow)} />
        <Button
          disabled={!ready || grading}
          onClick={forward}
          size="large"
          variant="primary"
        >
          {forwardLabel}
          {grading || keys === undefined ? null : <Kbd onPrimary>{keys}</Kbd>}
        </Button>
      </div>
    </div>
  );
};

const VerdictSpeech = ({ slot }: { readonly slot: Slot }) =>
  formOf(slot.question) === "text" &&
  !(
    slot.question.long &&
    !isRight(slot) &&
    slot.judgement?.followUp !== undefined
  ) && (
    <Speech
      text={
        slot.judgement?.reason ??
        (isRight(slot) ? "Esatto." : slot.question.expected)
      }
    />
  );

export interface AnswerTaskProps {
  readonly attempt?: SessionProgress["attempt"];
  readonly saveVerdict?: (verdict: Verdict) => void;
  readonly topic: string;
  readonly questions: readonly Question[];
  /**
   * Shows each question's own prompt beside its field and verdict. A problem
   * needs this for its steps; a card shows its one question above instead.
   */
  readonly stepPrompts: boolean;
  /** What is shown above the fields while answering: the prompt or statement. */
  readonly asking: ReactNode;
  /** What is shown above the verdict. */
  readonly judgedHead: ReactNode;
  /** A title for the verdict, from the number of wrong answers. */
  readonly headline?: (wrong: number) => string;
  /** Called when the verdict comes on screen. */
  readonly onJudging?: () => void;
  /** A note under the verdict, from the number of wrong answers. Empty for none. */
  readonly afterVerdict?: (wrong: number) => string;
  readonly onFinished: (output: FlowOutput) => void;
}

const useTaskFlow = ({
  questions,
  attempt,
  saveVerdict,
  onFinished,
  onJudging,
}: {
  readonly questions: readonly Question[];
  readonly attempt: AnswerTaskProps["attempt"];
  readonly saveVerdict: AnswerTaskProps["saveVerdict"];
  readonly onFinished: AnswerTaskProps["onFinished"];
  readonly onJudging: AnswerTaskProps["onJudging"];
}) => {
  const { dispatch, snapshot } = useAnswerFlow(questions, attempt?.verdict);
  const output = snapshot?.status === "done" ? snapshot.output : undefined;
  const stage = snapshot?.value;

  const postponed = output?._tag === "Postponed";

  useEffect(() => {
    if (output?._tag === "Graded") {
      localStorage.removeItem(draftKey(questions));

      onFinished(output);
    }
  }, [output, onFinished, questions]);

  const skip = useCallback(() => {
    if (output !== undefined) {
      onFinished(output);
    }
  }, [output, onFinished]);

  useEnter(postponed, skip);

  useEnter(stage === "verdict", () => {
    dispatch({ type: "CONTINUE" });
  });

  const judging = stage === "verdict";
  const verdict = judging ? snapshot?.context : undefined;
  useEffect(() => {
    if (verdict && verdict !== attempt?.verdict) {
      saveVerdict?.(verdict);
    }
  }, [verdict, saveVerdict, attempt]);

  useEffect(() => {
    if (judging) {
      onJudging?.();
    }
  }, [judging, onJudging]);

  return { dispatch, snapshot, output, stage, skip, postponed };
};

/**
 * One task from answer to verdict, drawn from the state of its answer flow.
 * The flow decides who grades; this component only shows where it stands.
 */
export const AnswerTask = ({
  attempt,
  saveVerdict,
  topic,
  afterVerdict,
  asking,
  headline,
  judgedHead,
  onJudging,
  onFinished,
  questions,
  stepPrompts,
}: AnswerTaskProps) => {
  const { dispatch, snapshot, output, stage, skip, postponed } = useTaskFlow({
    questions,
    attempt,
    saveVerdict,
    onFinished,
    onJudging,
  });

  if (postponed) {
    return (
      <div {...stylex.props(styles.stack)}>
        {asking}
        <Callout tone="neutral">
          La correzione non è disponibile ora. Questa domanda torna più tardi.
        </Callout>
        <div {...stylex.props(styles.actions)}>
          <span {...stylex.props(styles.grow)} />
          <Button onClick={skip} size="large" variant="primary">
            Continua
            <Kbd onPrimary>↵</Kbd>
          </Button>
        </div>
      </div>
    );
  }

  if (snapshot === undefined || output !== undefined) {
    return null;
  }

  const { slots, reported } = snapshot.context;

  if (stage === "answering" || stage === "running" || stage === "grading") {
    return (
      <div {...stylex.props(styles.stack)}>
        <AnswerFields
          topic={stepPrompts ? undefined : topic}
          prompt={asking}
          grading={stage !== "answering"}
          onConfirm={(answers) => {
            dispatch({ answers: [...answers], type: "CONFIRM" });
          }}
          onGiveUp={() => {
            dispatch({ type: "GIVE_UP" });
          }}
          questions={questions}
          stepPrompts={stepPrompts}
        />
      </div>
    );
  }

  if (stage === "selfMark") {
    return (
      <div {...stylex.props(styles.stack)}>
        {asking}
        <SelfMark
          onMark={(marks) => {
            dispatch({ marks: [...marks], type: "MARK" });
          }}
          slots={slots}
        />
      </div>
    );
  }

  const wrong = slots.filter((slot) => !isRight(slot)).length;

  const note = afterVerdict?.(wrong) ?? "";

  const suspected = [
    ...new Set(
      slots.flatMap((slot) => {
        const known = slot.question.misconceptions?.find(
          (entry) => entry.id === slot.judgement?.misconceptionId
        );

        return known === undefined || isRight(slot) ? [] : [known.description];
      })
    ),
  ];

  return (
    <div {...stylex.props(styles.stack)}>
      <div {...stylex.props(study.heading)}>
        <Text variant="label" style={study.topic}>
          {topic}
        </Text>
        {!stepPrompts && slots.length > 0 && <VerdictSpeech slot={slots[0]} />}
      </div>
      {judgedHead}
      {headline === undefined ? null : (
        <Text as="h1" variant="h2" style={study.title}>
          {headline(wrong)}
        </Text>
      )}
      {slots.map((slot, index) => (
        <div key={slot.question.id} {...stylex.props(styles.step)}>
          {index === 0 ? null : <div {...stylex.props(styles.divider)} />}
          {stepPrompts && <VerdictSpeech slot={slot} />}
          <SlotVerdict
            attemptId={attempt?.id}
            onContest={() => {
              dispatch({ index, type: "CONTEST" });
            }}
            showPrompt={stepPrompts}
            slot={slot}
          />
        </div>
      ))}
      {suspected.map((text) => (
        <Callout
          icon={<Search aria-hidden size={18} />}
          key={text}
          tone="warning"
        >
          Possibile errore ricorrente: {text}
        </Callout>
      ))}
      {note === "" ? null : <Callout tone="neutral">{note}</Callout>}
      <div {...stylex.props(styles.actions)}>
        <Button
          onClick={() => {
            dispatch({ type: "REPORT" });
          }}
          variant="ghost"
        >
          {reported ? "Domanda sospesa · Annulla" : "Segnala"}
        </Button>
        <span {...stylex.props(styles.grow)} />
        <Button
          onClick={() => {
            dispatch({ type: "CONTINUE" });
          }}
          size="large"
          variant="primary"
        >
          Continua
          <Kbd onPrimary>↵</Kbd>
        </Button>
      </div>
    </div>
  );
};
