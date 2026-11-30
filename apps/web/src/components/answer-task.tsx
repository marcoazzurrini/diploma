import { isRight } from "@diploma/flows";
import type { FlowOutput } from "@diploma/flows";
import type { Question } from "@diploma/grading";
import { AnswerField, Button, Kbd, Text } from "@diploma/ui";
import { color, font, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { Check, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import { useAnswerFlow } from "../app/use-answer-flow.ts";
import type { FlowSnapshot } from "../app/use-answer-flow.ts";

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
  boxGiven: { backgroundColor: color.dangerSubtle },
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
  markWrong: { backgroundColor: color.dangerSubtle, color: color.danger },
  note: {
    alignItems: "center",
    color: color.fgMuted,
    display: "flex",
    fontSize: 13,
    gap: 6,
  },
  stack: { display: "flex", flexDirection: "column", gap: 20 },
  step: { display: "flex", flexDirection: "column", gap: 14 },
  stepBody: {
    display: "flex",
    flex: 1,
    flexDirection: "column",
    gap: 2,
    minWidth: 0,
  },
  stepHead: { alignItems: "center", display: "flex", gap: 14 },
  stepLabel: {
    color: color.fgMuted,
    fontSize: 13,
    fontWeight: 500,
    lineHeight: "18px",
  },
  stepTitle: {
    color: color.fg,
    flex: 1,
    fontSize: 18,
    fontWeight: 600,
    lineHeight: "26px",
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

interface SlotVerdictProps {
  readonly slot: Slot;
  /** Shows the question as a title. A card shows its question above the verdict instead. */
  readonly showPrompt: boolean;
  readonly onContest: () => void;
}

/** The verdict on one answer: right or wrong, what was expected, and who judged. */
const SlotVerdict = ({ onContest, showPrompt, slot }: SlotVerdictProps) => {
  const right = isRight(slot);
  const note = graderNote(slot);
  const answerAsTitle = right && !showPrompt;

  return (
    <div {...stylex.props(styles.step)}>
      <div {...stylex.props(styles.stepHead)}>
        <VerdictMark right={right} />
        <span
          {...stylex.props(
            answerAsTitle ? styles.verdictText : styles.stepTitle
          )}
        >
          {answerAsTitle
            ? slot.question.expected
            : showPrompt && slot.question.prompt}
        </span>
        <Button onClick={onContest} variant="ghost">
          {slot.overruled ? "Annulla" : "Non sono d’accordo"}
        </Button>
      </div>
      {right ? null : (
        <div {...stylex.props(styles.boxes)}>
          {slot.answer.trim() === "" ? null : (
            <div {...stylex.props(styles.box, styles.boxGiven)}>
              <span {...stylex.props(styles.boxLabel)}>Tu</span>
              <span {...stylex.props(styles.boxValue)}>{slot.answer}</span>
            </div>
          )}
          <div {...stylex.props(styles.box, styles.boxExpected)}>
            <span {...stylex.props(styles.boxLabel)}>Atteso</span>
            <span {...stylex.props(styles.boxValue)}>
              {slot.question.expected}
            </span>
          </div>
        </div>
      )}
      {slot.judgement?.reason === undefined ? null : (
        <Text variant="reading">{slot.judgement.reason}</Text>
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
            <span {...stylex.props(styles.boxValue)}>
              {slot.question.expected}
            </span>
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
              <Text variant="reading">{point.text}</Text>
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
        event.target.matches("input, textarea");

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

interface AnsweringProps {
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
const Answering = ({
  grading,
  onConfirm,
  onGiveUp,
  questions,
  stepPrompts,
}: AnsweringProps) => {
  const [answers, setAnswers] = useState<readonly string[]>(() =>
    questions.map(() => "")
  );

  const [at, setAt] = useState(0);
  const single = questions.length === 1;
  const last = at === questions.length - 1;
  const current = answers[at] ?? "";

  const forward = () => {
    if (current.trim() === "" || grading) {
      return;
    }

    if (last) {
      onConfirm(answers);
    } else {
      setAt(at + 1);
    }
  };

  let forwardLabel = last ? "Conferma" : "Avanti";

  if (grading) {
    forwardLabel = "Correzione…";
  }

  return (
    <div {...stylex.props(styles.stack)}>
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
                  <span {...stylex.props(styles.answered)}>{value}</span>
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
              </div>
            ) : null}
            <AnswerField
              autoFocus
              label={question.prompt}
              locked={grading}
              onChange={(next) => {
                setAnswers(
                  answers.map((entry, slot) => (slot === index ? next : entry))
                );
              }}
              onSubmit={forward}
              rows={question.long ? 5 : 1}
              value={value}
            />
          </div>
        );
      })}
      <div {...stylex.props(styles.actions)}>
        <Button disabled={grading} onClick={onGiveUp} size="large">
          Non lo so
        </Button>
        <span {...stylex.props(styles.grow)} />
        <Button
          disabled={current.trim() === "" || grading}
          onClick={forward}
          size="large"
          variant="primary"
        >
          {forwardLabel}
          {grading ? null : <Kbd onPrimary>↵</Kbd>}
        </Button>
      </div>
    </div>
  );
};

export interface AnswerTaskProps {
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
  readonly onFinished: (output: FlowOutput) => void;
}

/**
 * One task from answer to verdict, drawn from the state of its answer flow.
 * The flow decides who grades; this component only shows where it stands.
 */
export const AnswerTask = ({
  asking,
  headline,
  judgedHead,
  onJudging,
  onFinished,
  questions,
  stepPrompts,
}: AnswerTaskProps) => {
  const { dispatch, snapshot } = useAnswerFlow(questions);
  const output = snapshot?.status === "done" ? snapshot.output : undefined;
  const stage = snapshot?.value;

  useEffect(() => {
    if (output !== undefined) {
      onFinished(output);
    }
  }, [output, onFinished]);

  useEnter(stage === "verdict", () => {
    dispatch({ type: "CONTINUE" });
  });

  const judging = stage === "verdict";

  useEffect(() => {
    if (judging) {
      onJudging?.();
    }
  }, [judging, onJudging]);

  if (snapshot === undefined || output !== undefined) {
    return null;
  }

  const { slots, reported } = snapshot.context;

  if (stage === "answering" || stage === "grading") {
    return (
      <div {...stylex.props(styles.stack)}>
        {asking}
        <Answering
          grading={stage === "grading"}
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

  return (
    <div {...stylex.props(styles.stack)}>
      {judgedHead}
      {headline === undefined ? null : (
        <Text as="h1" variant="h2">
          {headline(wrong)}
        </Text>
      )}
      {slots.map((slot, index) => (
        <div key={slot.question.id} {...stylex.props(styles.step)}>
          {index === 0 ? null : <div {...stylex.props(styles.divider)} />}
          <SlotVerdict
            onContest={() => {
              dispatch({ index, type: "CONTEST" });
            }}
            showPrompt={stepPrompts}
            slot={slot}
          />
        </div>
      ))}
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
