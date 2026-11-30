import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";

import { color } from "./tokens.stylex.ts";

const styles = stylex.create({
  base: {
    backgroundColor: color.primary,
    color: color.primaryFg,
    borderRadius: 9999,
    borderStyle: "none",
    paddingBlock: 10,
    paddingInline: 20,
    fontSize: 15,
    fontWeight: 500,
  },
});

export const Button = (props: ComponentProps<"button">) => (
  <button type="button" {...props} {...stylex.props(styles.base)} />
);
