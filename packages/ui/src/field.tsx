import * as stylex from "@stylexjs/stylex";

import { color, font, motion, radius } from "./tokens.stylex.ts";

const styles = stylex.create({
  control: {
    backgroundColor: color.bg,
    borderRadius: radius.md,
    borderStyle: "none",
    boxShadow: {
      ":focus-visible": `inset 0 0 0 1px ${color.borderStrong}, 0 0 0 3px ${color.focus}`,
      default: `inset 0 0 0 1px ${color.borderStrong}`,
    },
    boxSizing: "border-box",
    color: color.fg,
    fontFamily: font.sans,
    fontSize: 18,
    lineHeight: "30px",
    outlineStyle: "none",
    paddingBlock: 11,
    paddingInline: 16,
    resize: "none",
    transitionDuration: motion.fast,
    transitionProperty: "box-shadow",
    width: "100%",
    "::placeholder": { color: color.fgSubtle },
  },
  invalid: {
    boxShadow: {
      ":focus-visible": `inset 0 0 0 1px ${color.danger}, 0 0 0 3px ${color.focus}`,
      default: `inset 0 0 0 1px ${color.danger}`,
    },
  },
  locked: { backgroundColor: color.bgSubtle, color: color.fgMuted },
  mono: { fontFamily: font.mono, fontSize: 16 },
});

export interface AnswerFieldProps {
  /** Names the field for screen readers. It is not shown. */
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly placeholder?: string;
  /** Number of text lines. More than one makes a text area. */
  readonly rows?: number;
  /** Outlines the field when the answer cannot be read, such as a broken formula. */
  readonly invalid?: boolean;
  /** Locks the field while the answer is being graded. */
  readonly locked?: boolean;
  /** Uses the monospaced face, for formulas and code. */
  readonly mono?: boolean;
  readonly autoFocus?: boolean;
  /** Called on Enter in a one-line field, and on Cmd or Ctrl plus Enter in a text area. */
  readonly onSubmit?: () => void;
}

/**
 * The field every task is answered in. It works with the operating system's
 * dictation, so it has no microphone button of its own.
 */
export const AnswerField = ({
  autoFocus = false,
  invalid = false,
  label,
  locked = false,
  mono = false,
  onChange,
  onSubmit,
  placeholder,
  rows = 1,
  value,
}: AnswerFieldProps) => {
  const shared = {
    "aria-invalid": invalid,
    "aria-label": label,
    autoFocus,
    placeholder,
    readOnly: locked,
    value,
    ...stylex.props(
      styles.control,
      mono && styles.mono,
      invalid && styles.invalid,
      locked && styles.locked
    ),
  };

  if (rows > 1) {
    return (
      <textarea
        {...shared}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
            onSubmit?.();
          }
        }}
        rows={rows}
      />
    );
  }

  return (
    <input
      {...shared}
      onChange={(event) => {
        onChange(event.target.value);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          onSubmit?.();
        }
      }}
      type="text"
    />
  );
};
