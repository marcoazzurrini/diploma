import { formulaTex, readFormula } from "@diploma/grading";
import type { FormulaProblem } from "@diploma/grading";
import { AnswerField } from "@diploma/ui";
import { color, font, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import type { MouseEvent } from "react";

import { Formula } from "./blocks.tsx";

const styles = stylex.create({
  key: {
    backgroundColor: { ":hover": color.bgActive, default: color.bgMuted },
    borderRadius: radius.sm,
    borderStyle: "none",
    color: color.fg,
    cursor: "pointer",
    fontFamily: font.mono,
    fontSize: 15,
    height: 36,
    minWidth: 36,
    paddingInline: 10,
  },
  keys: { alignItems: "center", display: "flex", flexWrap: "wrap", gap: 6 },
  preview: {
    backgroundColor: color.bgSubtle,
    borderRadius: radius.md,
    minHeight: 58,
    paddingBlock: 14,
    paddingInline: 16,
  },
  problem: { color: color.danger, fontSize: 14, lineHeight: "20px" },
  root: { display: "flex", flexDirection: "column", gap: 10 },
});

/** Symbols that are slow to type, and the text each one adds to the field. */
const KEYS = [
  { adds: "sqrt(", label: "√" },
  { adds: "^2", label: "x²" },
  { adds: "^", label: "xⁿ" },
  { adds: "/", label: "a/b" },
  { adds: "pi", label: "π" },
  { adds: "(", label: "(" },
  { adds: ")", label: ")" },
] as const;

const problems = {
  bracket: "Manca una parentesi",
  empty: "",
  unreadable: "Formula non leggibile",
} as const satisfies Record<FormulaProblem, string>;

/** Stops a symbol button from taking the focus, so typing continues in the field. */
const keepFocus = (event: MouseEvent) => {
  event.preventDefault();
};

/** Whether a typed formula can be handed in. An empty field is not an error yet. */
export const formulaReads = (value: string): boolean =>
  readFormula(value)._tag === "Read";

export interface FormulaFieldProps {
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly onSubmit: () => void;
  readonly locked: boolean;
}

/**
 * A field for a typed formula, with the formula typeset underneath as it is
 * written. When it cannot be read, one line says why.
 */
export const FormulaField = ({
  label,
  locked,
  onChange,
  onSubmit,
  value,
}: FormulaFieldProps) => {
  const reading = readFormula(value);
  const tex = formulaTex(value);
  const problem = reading._tag === "Unread" ? problems[reading.problem] : "";

  /** Adds text where the cursor is, and puts the cursor after it. */
  const insert = (text: string) => {
    const field = document.activeElement;

    const at =
      field instanceof HTMLInputElement
        ? (field.selectionStart ?? value.length)
        : value.length;

    onChange(`${value.slice(0, at)}${text}${value.slice(at)}`);

    if (field instanceof HTMLInputElement) {
      requestAnimationFrame(() => {
        field.setSelectionRange(at + text.length, at + text.length);
      });
    }
  };

  return (
    <div {...stylex.props(styles.root)}>
      <div {...stylex.props(styles.keys)}>
        {KEYS.map((key) => (
          <button
            aria-label={`Inserisci ${key.label}`}
            disabled={locked}
            key={key.label}
            onClick={() => {
              insert(key.adds);
            }}
            onMouseDown={keepFocus}
            type="button"
            {...stylex.props(styles.key)}
          >
            {key.label}
          </button>
        ))}
      </div>
      <AnswerField
        autoFocus
        invalid={problem !== ""}
        label={label}
        locked={locked}
        mono
        onChange={onChange}
        onSubmit={onSubmit}
        value={value}
      />
      {problem === "" ? (
        <div aria-hidden {...stylex.props(styles.preview)}>
          {tex === undefined ? null : <Formula tex={tex} />}
        </div>
      ) : (
        <span role="alert" {...stylex.props(styles.problem)}>
          {problem}
        </span>
      )}
    </div>
  );
};
