import * as stylex from "@stylexjs/stylex";

/**
 * Design tokens, copied from the penna canvas (page Foundations). The canvas
 * is the source of truth: change a value there first, then here.
 */

const LIGHT = "@media (prefers-color-scheme: light)";

/** Colours. Text is black or white at fixed opacities, not separate grays. */
export const color = stylex.defineVars({
  accent: { default: "#097fe8", [LIGHT]: "#0075de" },
  accentFg: "#ffffff",
  accentHover: { default: "#2383e2", [LIGHT]: "#005bab" },
  accentSubtle: { default: "#00396b80", [LIGHT]: "#f2f9ff" },
  accentText: { default: "#62aef0", [LIGHT]: "#0075de" },
  bg: { default: "#191918", [LIGHT]: "#ffffff" },
  bgActive: { default: "#ffffff1a", [LIGHT]: "#0000001a" },
  bgHover: { default: "#ffffff0d", [LIGHT]: "#0000000d" },
  bgMuted: { default: "#2a2a29", [LIGHT]: "#f6f5f4" },
  bgOverlay: { default: "#000000a6", [LIGHT]: "#00000066" },
  bgSubtle: { default: "#202020", [LIGHT]: "#f9f9f8" },
  border: { default: "#ffffff14", [LIGHT]: "#00000014" },
  borderStrong: { default: "#ffffff29", [LIGHT]: "#00000029" },
  danger: { default: "#f77463", [LIGHT]: "#e32d14" },
  dangerSubtle: { default: "#6f0d0066", [LIGHT]: "#fef3f1" },
  fg: { default: "#fffffff2", [LIGHT]: "#000000f2" },
  fgBody: { default: "#ffffffd9", [LIGHT]: "#000000e5" },
  fgInverse: { default: "#191918", [LIGHT]: "#ffffff" },
  fgMuted: { default: "#ffffff80", [LIGHT]: "#0000008a" },
  fgSubtle: { default: "#ffffff4d", [LIGHT]: "#00000066" },
  focus: { default: "#62aef080", [LIGHT]: "#097fe880" },
  primary: { default: "#ffffffe5", [LIGHT]: "#000000" },
  primaryFg: { default: "#191918", [LIGHT]: "#ffffff" },
  primaryHover: { default: "#ffffff", [LIGHT]: "#31302e" },
  success: { default: "#68ce7e", [LIGHT]: "#14832b" },
  successSubtle: { default: "#0a421666", [LIGHT]: "#f0faf2" },
  tagBlueBg: { default: "#00396b", [LIGHT]: "#e6f3fe" },
  tagBlueFg: { default: "#93cdfe", [LIGHT]: "#005bab" },
  tagBrownBg: { default: "#4a3420", [LIGHT]: "#f4e9e1" },
  tagBrownFg: { default: "#d9b79f", [LIGHT]: "#744d2d" },
  tagGrayBg: { default: "#31302e", [LIGHT]: "#efeeec" },
  tagGrayFg: { default: "#dfdcd9", [LIGHT]: "#494744" },
  tagGreenBg: { default: "#0a4216", [LIGHT]: "#d0f4d8" },
  tagGreenFg: { default: "#abe5b8", [LIGHT]: "#0f6220" },
  tagOrangeBg: { default: "#5c2a05", [LIGHT]: "#ffdec4" },
  tagOrangeFg: { default: "#ffad71", [LIGHT]: "#ab4a00" },
  tagPinkBg: { default: "#481034", [LIGHT]: "#ffcdf1" },
  tagPinkFg: { default: "#ffb5eb", [LIGHT]: "#9d2472" },
  tagPurpleBg: { default: "#391c57", [LIGHT]: "#eadbfa" },
  tagPurpleFg: { default: "#d6b6f6", [LIGHT]: "#562983" },
  tagRedBg: { default: "#4f0900", [LIGHT]: "#fdd3cd" },
  tagRedFg: { default: "#ff8b7c", [LIGHT]: "#b01601" },
  tagYellowBg: { default: "#4d3800", [LIGHT]: "#ffe4af" },
  tagYellowFg: { default: "#ffd786", [LIGHT]: "#704b00" },
  warning: { default: "#ff8a33", [LIGHT]: "#dd5b00" },
  warningSubtle: { default: "#79340066", [LIGHT]: "#fff5ed" },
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
    default: "0 0 0 1px #ffffff0f, 0px 3px 9px 0px #00000040",
    [LIGHT]: "0px 0.7px 1.462px 0px #00000004, 0px 3px 9px 0px #00000008",
  },
  "2": {
    default: "0 0 0 1px #ffffff14, 0px 6px 18px 0px #00000059",
    [LIGHT]:
      "0px 0.8px 2.925px 0px #00000005, 0px 2.025px 7.847px 0px #00000007, 0px 6px 18px 0px #0000000a",
  },
  "3": {
    default: "0 0 0 1px #ffffff14, 0px 18px 36px 0px #00000080",
    [LIGHT]:
      "0px 2.933px 7.252px 0px #00000004, 0px 7.2px 14.462px 0px #00000006, 0px 18px 36px 0px #0000000f",
  },
  ring: { default: "0 0 0 1px #ffffff14", [LIGHT]: "0 0 0 1px #00000014" },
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
