import * as stylex from "@stylexjs/stylex";

/**
 * Design tokens, copied from the penna canvas (page Foundations). The canvas
 * is the source of truth: change a value there first, then here.
 */

const DARK = "@media (prefers-color-scheme: dark)";

/** Colours. Text is black or white at fixed opacities, not separate grays. */
export const color = stylex.defineVars({
  accent: { default: "#0075de", [DARK]: "#097fe8" },
  accentFg: "#ffffff",
  accentHover: { default: "#005bab", [DARK]: "#2383e2" },
  accentSubtle: { default: "#f2f9ff", [DARK]: "#00396b80" },
  accentText: { default: "#0075de", [DARK]: "#62aef0" },
  bg: { default: "#ffffff", [DARK]: "#191918" },
  bgActive: { default: "#0000001a", [DARK]: "#ffffff1a" },
  bgHover: { default: "#0000000d", [DARK]: "#ffffff0d" },
  bgMuted: { default: "#f6f5f4", [DARK]: "#2a2a29" },
  bgOverlay: { default: "#00000066", [DARK]: "#000000a6" },
  bgSubtle: { default: "#f9f9f8", [DARK]: "#202020" },
  border: { default: "#00000014", [DARK]: "#ffffff14" },
  borderStrong: { default: "#00000029", [DARK]: "#ffffff29" },
  danger: { default: "#e32d14", [DARK]: "#f77463" },
  dangerSubtle: { default: "#fef3f1", [DARK]: "#6f0d0066" },
  fg: { default: "#000000f2", [DARK]: "#fffffff2" },
  fgBody: { default: "#000000e5", [DARK]: "#ffffffd9" },
  fgInverse: { default: "#ffffff", [DARK]: "#191918" },
  fgMuted: { default: "#0000008a", [DARK]: "#ffffff80" },
  fgSubtle: { default: "#00000066", [DARK]: "#ffffff4d" },
  focus: { default: "#097fe880", [DARK]: "#62aef080" },
  primary: { default: "#000000", [DARK]: "#ffffffe5" },
  primaryFg: { default: "#ffffff", [DARK]: "#191918" },
  primaryHover: { default: "#31302e", [DARK]: "#ffffff" },
  success: { default: "#14832b", [DARK]: "#68ce7e" },
  successSubtle: { default: "#f0faf2", [DARK]: "#0a421666" },
  tagBlueBg: { default: "#e6f3fe", [DARK]: "#00396b" },
  tagBlueFg: { default: "#005bab", [DARK]: "#93cdfe" },
  tagBrownBg: { default: "#f4e9e1", [DARK]: "#4a3420" },
  tagBrownFg: { default: "#744d2d", [DARK]: "#d9b79f" },
  tagGrayBg: { default: "#efeeec", [DARK]: "#31302e" },
  tagGrayFg: { default: "#494744", [DARK]: "#dfdcd9" },
  tagGreenBg: { default: "#d0f4d8", [DARK]: "#0a4216" },
  tagGreenFg: { default: "#0f6220", [DARK]: "#abe5b8" },
  tagOrangeBg: { default: "#ffdec4", [DARK]: "#5c2a05" },
  tagOrangeFg: { default: "#ab4a00", [DARK]: "#ffad71" },
  tagPinkBg: { default: "#ffcdf1", [DARK]: "#481034" },
  tagPinkFg: { default: "#9d2472", [DARK]: "#ffb5eb" },
  tagPurpleBg: { default: "#eadbfa", [DARK]: "#391c57" },
  tagPurpleFg: { default: "#562983", [DARK]: "#d6b6f6" },
  tagRedBg: { default: "#fdd3cd", [DARK]: "#4f0900" },
  tagRedFg: { default: "#b01601", [DARK]: "#ff8b7c" },
  tagYellowBg: { default: "#ffe4af", [DARK]: "#4d3800" },
  tagYellowFg: { default: "#704b00", [DARK]: "#ffd786" },
  warning: { default: "#dd5b00", [DARK]: "#ff8a33" },
  warningSubtle: { default: "#fff5ed", [DARK]: "#79340066" },
});

/** Corner radii. */
export const radius = stylex.defineVars({
  full: "9999px",
  lg: "12px",
  md: "8px",
  sm: "6px",
  xl: "16px",
  xs: "4px",
});

/** Layered shadows. In dark mode a faint ring replaces the soft layers. */
export const shadow = stylex.defineVars({
  "1": {
    default: "0px 0.7px 1.462px 0px #00000004, 0px 3px 9px 0px #00000008",
    [DARK]: "0 0 0 1px #ffffff0f, 0px 3px 9px 0px #00000040",
  },
  "2": {
    default:
      "0px 0.8px 2.925px 0px #00000005, 0px 2.025px 7.847px 0px #00000007, 0px 6px 18px 0px #0000000a",
    [DARK]: "0 0 0 1px #ffffff14, 0px 6px 18px 0px #00000059",
  },
  "3": {
    default:
      "0px 2.933px 7.252px 0px #00000004, 0px 7.2px 14.462px 0px #00000006, 0px 18px 36px 0px #0000000f",
    [DARK]: "0 0 0 1px #ffffff14, 0px 18px 36px 0px #00000080",
  },
  ring: { default: "0 0 0 1px #00000014", [DARK]: "0 0 0 1px #ffffff14" },
});

/** Durations and easing curves. */
export const motion = stylex.defineVars({
  base: "200ms",
  easeOut: "cubic-bezier(0.2, 0, 0, 1)",
  fast: "120ms",
  slow: "320ms",
});

/**
 * Typefaces. Inter and Inter Tight stand in for Notion's own fonts. Libron
 * sets lesson text, which is read at length.
 */
export const font = stylex.defineVars({
  display:
    "'Inter Tight Variable', 'Inter Variable', -apple-system, sans-serif",
  mono: "'JetBrains Mono Variable', Menlo, monospace",
  reading: "Libron, Georgia, serif",
  sans: "'Inter Variable', -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif",
  serif: "'Source Serif 4 Variable', Georgia, serif",
});
