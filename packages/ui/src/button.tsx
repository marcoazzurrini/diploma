import { Button as BaseButton } from "@base-ui/react/button";
import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";

import { color, font, motion, radius } from "./tokens.stylex.ts";

const styles = stylex.create({
  accent: {
    backgroundColor: { ":hover": color.accentHover, default: color.accent },
    borderRadius: radius.md,
    color: color.accentFg,
    paddingBlock: 8,
    paddingInline: 16,
  },
  base: {
    alignItems: "center",
    borderStyle: "none",
    cursor: { ":disabled": "default", default: "pointer" },
    display: "inline-flex",
    fontFamily: font.sans,
    fontSize: 15,
    fontWeight: 500,
    gap: 8,
    justifyContent: "center",
    lineHeight: "22px",
    opacity: { ":disabled": 0.4, default: 1 },
    outlineColor: color.focus,
    outlineOffset: 2,
    outlineStyle: { ":focus-visible": "solid", default: "none" },
    outlineWidth: 3,
    scale: { ":active": "0.98", default: null },
    transitionDuration: motion.fast,
    transitionProperty: "background-color, scale, opacity",
    transitionTimingFunction: motion.easeOut,
    whiteSpace: "nowrap",
  },
  ghost: {
    backgroundColor: { ":hover": color.bgHover, default: "transparent" },
    borderRadius: radius.sm,
    color: color.fgMuted,
    paddingBlock: 6,
    paddingInline: 10,
  },
  large: { height: 44, paddingBlock: 0, paddingInline: 22 },
  icon: {
    backgroundColor: { ":hover": color.bgHover, default: "transparent" },
    borderRadius: radius.sm,
    color: color.fgMuted,
    height: 32,
    padding: 0,
    width: 32,
  },
  primary: {
    backgroundColor: { ":hover": color.primaryHover, default: color.primary },
    borderRadius: radius.full,
    color: color.primaryFg,
    paddingBlock: 8,
    paddingInline: 20,
  },
  secondary: {
    backgroundColor: { ":hover": color.bgActive, default: color.bgMuted },
    borderRadius: radius.full,
    color: color.fg,
    paddingBlock: 8,
    paddingInline: 20,
  },
});

export type ButtonVariant = "primary" | "secondary" | "accent" | "ghost";

export interface ButtonProps {
  /** A screen has one primary button at most. */
  readonly variant?: ButtonVariant;
  /** `large` is the 44 pixel button of session screens. */
  readonly size?: "medium" | "large";
  readonly disabled?: boolean;
  readonly type?: "button" | "submit";
  readonly onClick?: () => void;
  readonly style?: stylex.StyleXStyles;
  readonly children: ReactNode;
}

export const Button = ({
  children,
  disabled = false,
  onClick,
  size = "medium",
  style,
  type = "button",
  variant = "secondary",
}: ButtonProps) => (
  <BaseButton
    disabled={disabled}
    onClick={onClick}
    type={type}
    {...stylex.props(
      styles.base,
      styles[variant],
      size === "large" && styles.large,
      style
    )}
  >
    {children}
  </BaseButton>
);

export interface IconButtonProps {
  /** What the button does, for screen readers. It has no visible text. */
  readonly label: string;
  readonly onClick?: () => void;
  readonly children: ReactNode;
}

export const IconButton = ({ children, label, onClick }: IconButtonProps) => (
  <BaseButton
    aria-label={label}
    onClick={onClick}
    type="button"
    {...stylex.props(styles.base, styles.icon)}
  >
    {children}
  </BaseButton>
);

const kbd = stylex.create({
  onPrimary: { backgroundColor: "#ffffff29" },
  root: {
    backgroundColor: color.bgActive,
    borderRadius: 4,
    // A phone has no such key.
    display: { "@media (hover: none)": "none", default: null },
    fontSize: 12,
    lineHeight: "18px",
    paddingInline: 6,
  },
});

export interface KbdProps {
  /** Set inside a primary button, where the chip sits on a dark fill. */
  readonly onPrimary?: boolean;
  readonly children: ReactNode;
}

/** The key that triggers a button, shown inside it. */
export const Kbd = ({ children, onPrimary = false }: KbdProps) => (
  <kbd {...stylex.props(kbd.root, onPrimary && kbd.onPrimary)}>{children}</kbd>
);
