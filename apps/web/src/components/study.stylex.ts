import { color } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";

export const study = stylex.create({
  column: {
    display: "flex",
    flexDirection: "column",
    gap: 22,
    width: "100%",
    maxWidth: "54rem",
    minWidth: 0,
  },
  divider: {
    borderBlockStartStyle: "solid",
    borderBlockStartWidth: 1,
    borderBlockStartColor: color.borderStrong,
    paddingBlockStart: 22,
  },
  heading: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 16,
  },
  title: {
    fontSize: "clamp(1.65rem, 1.2rem + 1.25vw, 2.5rem)",
    lineHeight: 1.25,
    letterSpacing: "normal",
    textWrap: "balance",
  },
  topic: { fontSize: "1.0625rem", lineHeight: 1.45, color: color.fgBody },
});
