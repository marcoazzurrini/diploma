import * as stylex from "@stylexjs/stylex";
import { useId } from "react";

import { color, font, motion, radius } from "./tokens.stylex.ts";

const styles = stylex.create({
  input: {
    backgroundColor: color.bg,
    borderRadius: radius.sm,
    borderStyle: "none",
    boxShadow: {
      ":focus-visible": `inset 0 0 0 1px ${color.borderStrong}, 0 0 0 3px ${color.focus}`,
      default: `inset 0 0 0 1px ${color.borderStrong}`,
    },
    boxSizing: "border-box",
    color: color.fg,
    fontFamily: font.sans,
    fontSize: 16,
    height: 40,
    lineHeight: "24px",
    outlineStyle: "none",
    paddingInline: 12,
    transitionDuration: motion.fast,
    transitionProperty: "box-shadow",
    width: "100%",
  },
  label: { color: color.fg, fontSize: 14, fontWeight: 500, lineHeight: "20px" },
  root: {
    display: "flex",
    flexDirection: "column",
    fontFamily: font.sans,
    gap: 8,
  },
});

export interface TextFieldProps {
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly type?: "text" | "email" | "password";
  /** Tells the browser what the field holds, so it can fill it in. */
  readonly autoComplete?: "email" | "current-password" | "new-password" | "off";
  readonly autoFocus?: boolean;
}

/** A labelled one-line field for forms, such as the login form. */
export const TextField = ({
  autoComplete = "off",
  autoFocus = false,
  label,
  onChange,
  type = "text",
  value,
}: TextFieldProps) => {
  const id = useId();

  return (
    <div {...stylex.props(styles.root)}>
      <label htmlFor={id} {...stylex.props(styles.label)}>
        {label}
      </label>
      <input
        autoComplete={autoComplete}
        // oxlint-disable-next-line jsx-a11y/no-autofocus -- set only for a field the learner just asked for
        autoFocus={autoFocus}
        id={id}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        type={type}
        value={value}
        {...stylex.props(styles.input)}
      />
    </div>
  );
};
