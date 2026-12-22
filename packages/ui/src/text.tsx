import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";

import { color, font } from "./tokens.stylex.ts";

/** The type scale of the canvas (Foundations, Type/*). */
const variants = stylex.create({
  body: {
    color: color.fgBody,
    fontSize: 16,
    fontWeight: 400,
    lineHeight: "26px",
  },
  caption: {
    color: color.fgMuted,
    fontSize: 13,
    fontWeight: 500,
    lineHeight: "18px",
  },
  code: {
    color: color.fgBody,
    fontFamily: font.mono,
    fontSize: 15,
    fontWeight: 400,
    lineHeight: "24px",
  },
  display: {
    fontFamily: font.display,
    fontSize: 54,
    fontWeight: 600,
    letterSpacing: "-0.03em",
    lineHeight: "56px",
  },
  h1: {
    fontFamily: font.display,
    fontSize: 40,
    fontWeight: 600,
    letterSpacing: "-0.025em",
    lineHeight: "48px",
  },
  h2: {
    fontFamily: font.display,
    fontSize: 30,
    fontWeight: 600,
    letterSpacing: "-0.02em",
    lineHeight: "38px",
  },
  h3: {
    fontSize: 22,
    fontWeight: 600,
    letterSpacing: "-0.01em",
    lineHeight: "30px",
  },
  label: { fontSize: 15, fontWeight: 500, lineHeight: "22px" },
  // Lesson text, read at length: about 60 characters to a line.
  lesson: {
    color: color.fgBody,
    fontSize: "clamp(1.1875rem, 1rem + 0.46vw, 1.5rem)",
    fontWeight: 400,
    lineHeight: 1.62,
    overflowWrap: "anywhere",
  },
  literary: {
    color: color.fgBody,
    fontFamily: font.serif,
    fontSize: 19,
    fontWeight: 400,
    lineHeight: "32px",
    whiteSpace: "pre-line",
  },
  overline: {
    color: color.fgMuted,
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: "0.04em",
    lineHeight: "16px",
    textTransform: "uppercase",
  },
  reading: {
    color: color.fgBody,
    fontSize: 18,
    fontWeight: 400,
    lineHeight: "30px",
    maxWidth: "68ch",
  },
  small: {
    color: color.fgMuted,
    fontSize: 14,
    fontWeight: 400,
    lineHeight: "20px",
  },
  title: { fontSize: 18, fontWeight: 600, lineHeight: "26px" },
});

const base = stylex.create({
  root: { color: color.fg, fontFamily: font.sans, margin: 0 },
});

export type TextVariant = keyof typeof variants;

const tags = {
  body: "p",
  caption: "span",
  code: "code",
  display: "h1",
  h1: "h1",
  h2: "h2",
  h3: "h3",
  label: "span",
  lesson: "p",
  literary: "p",
  overline: "span",
  reading: "p",
  small: "span",
  title: "p",
} as const satisfies Record<TextVariant, string>;

export interface TextProps {
  readonly variant: TextVariant;
  /** HTML element to render, when the default for the variant does not fit. */
  readonly as?: "h1" | "h2" | "h3" | "p" | "span" | "div" | "code" | "label";
  readonly style?: stylex.StyleXStyles;
  readonly children: ReactNode;
}

/** Text in one step of the type scale. */
export const Text = ({ as, children, style, variant }: TextProps) => {
  const Tag = as ?? tags[variant];

  return (
    <Tag {...stylex.props(base.root, variants[variant], style)}>{children}</Tag>
  );
};
