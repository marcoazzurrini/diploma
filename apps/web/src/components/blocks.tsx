import type { Block } from "@diploma/course-format";
import { Text } from "@diploma/ui";
import { color, font, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { renderToString } from "katex";

import { DataTable } from "./data-table.tsx";
import { ErDiagram, layOut } from "./er-diagram.tsx";

const styles = stylex.create({
  code: {
    backgroundColor: color.bgSubtle,
    borderRadius: radius.md,
    color: color.fgBody,
    fontFamily: font.mono,
    fontSize: 15,
    lineHeight: "24px",
    margin: 0,
    overflowX: "auto",
    paddingBlock: 16,
    paddingInline: 20,
  },
  formula: {
    color: color.fg,
    fontSize: 20,
    lineHeight: "30px",
    overflowX: "auto",
  },
  formulaBox: {
    backgroundColor: color.bgSubtle,
    borderRadius: radius.md,
    paddingBlock: 16,
    paddingInline: 20,
  },
  lessonStack: { gap: 20 },
  stack: { display: "flex", flexDirection: "column", gap: 12 },
});

export interface FormulaProps {
  readonly tex: string;
  /** Sets the formula in a tinted box, as in a problem statement. */
  readonly boxed?: boolean;
}

/** A formula typeset from TeX. A formula that cannot be read is shown as its source. */
export const Formula = ({ boxed = false, tex }: FormulaProps) => {
  const html = renderToString(tex, {
    output: "html",
    throwOnError: false,
  });

  return (
    <div
      {...stylex.props(styles.formula, boxed && styles.formulaBox)}
      // oxlint-disable-next-line react/no-danger -- the markup comes from KaTeX, which escapes the TeX of a validated course package
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export interface CodeTextProps {
  readonly children: string;
}

/** Code as it is written, line by line. */
export const CodeText = ({ children }: CodeTextProps) => (
  <pre {...stylex.props(styles.code)}>{children}</pre>
);

export interface BlocksProps {
  readonly blocks: readonly Block[];
  readonly boxedFormulas?: boolean;
  /** Sets the text as a lesson, in the reading typeface and a short line. */
  readonly lesson?: boolean;
}

/** Study content, each piece in the typeface its kind calls for. */
export const Blocks = ({
  blocks,
  boxedFormulas = false,
  lesson = false,
}: BlocksProps) => (
  <div {...stylex.props(styles.stack, lesson && styles.lessonStack)}>
    {blocks.map((block, index) => {
      const key = `${block._tag}-${index}`;

      switch (block._tag) {
        case "Text": {
          return (
            <Text key={key} variant={lesson ? "lesson" : "reading"}>
              {block.text}
            </Text>
          );
        }

        case "Formula": {
          return <Formula boxed={boxedFormulas} key={key} tex={block.tex} />;
        }

        case "Code": {
          return <CodeText key={key}>{block.code}</CodeText>;
        }

        case "Quote": {
          return (
            <Text key={key} variant="literary">
              {block.text}
            </Text>
          );
        }

        case "Table": {
          return (
            <DataTable
              columns={block.columns.map((name) => ({ name }))}
              key={key}
              rows={block.rows}
              {...(block.caption === undefined
                ? {}
                : { caption: block.caption })}
            />
          );
        }

        case "Diagram": {
          return <ErDiagram drawing={layOut(block.diagram)} key={key} />;
        }

        default: {
          return block satisfies never;
        }
      }
    })}
  </div>
);
