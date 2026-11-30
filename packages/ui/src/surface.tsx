import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";

import { color, font, radius, shadow } from "./tokens.stylex.ts";

const card = stylex.create({
  lg: { boxShadow: `${shadow.ring}, ${shadow["3"]}` },
  md: { boxShadow: `${shadow.ring}, ${shadow["1"]}` },
  root: {
    backgroundColor: color.bg,
    borderRadius: radius.lg,
    boxSizing: "border-box",
    color: color.fg,
    fontFamily: font.sans,
  },
  task: { borderRadius: radius.xl },
});

export interface CardProps {
  /** `task` is the raised card that holds the one task of a session screen. */
  readonly kind?: "panel" | "task";
  readonly style?: stylex.StyleXStyles;
  readonly children: ReactNode;
}

export const Card = ({ children, kind = "panel", style }: CardProps) => (
  <div
    {...stylex.props(
      card.root,
      kind === "task" ? [card.task, card.lg] : card.md,
      style
    )}
  >
    {children}
  </div>
);

const callout = stylex.create({
  danger: { backgroundColor: color.dangerSubtle },
  icon: { display: "flex", flexShrink: 0, paddingTop: 3 },
  iconDanger: { color: color.danger },
  iconNeutral: { color: color.fgMuted },
  iconSuccess: { color: color.success },
  iconWarning: { color: color.warning },
  neutral: { backgroundColor: color.bgMuted },
  root: {
    borderRadius: radius.md,
    color: color.fgBody,
    display: "flex",
    fontFamily: font.sans,
    fontSize: 16,
    gap: 12,
    lineHeight: "26px",
    paddingBlock: 16,
    paddingInlineEnd: 16,
    paddingInlineStart: 14,
  },
  success: { backgroundColor: color.successSubtle },
  text: { flex: 1, minWidth: 0 },
  warning: { backgroundColor: color.warningSubtle },
});

const iconTone = {
  danger: callout.iconDanger,
  neutral: callout.iconNeutral,
  success: callout.iconSuccess,
  warning: callout.iconWarning,
} as const;

export interface CalloutProps {
  readonly tone?: "neutral" | "success" | "warning" | "danger";
  readonly icon?: ReactNode;
  readonly children: ReactNode;
}

/** A notice set apart from the task. Colour says what kind of notice it is. */
export const Callout = ({ children, icon, tone = "neutral" }: CalloutProps) => (
  <div {...stylex.props(callout.root, callout[tone])}>
    {icon === undefined ? null : (
      <span {...stylex.props(callout.icon, iconTone[tone])}>{icon}</span>
    )}
    <div {...stylex.props(callout.text)}>{children}</div>
  </div>
);
