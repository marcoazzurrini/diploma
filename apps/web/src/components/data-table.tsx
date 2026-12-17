import type { Cell } from "@diploma/course-format";
import { color, font, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { KeyRound, Link2 } from "lucide-react";

const styles = stylex.create({
  box: {
    borderColor: color.border,
    borderRadius: radius.md,
    borderStyle: "solid",
    borderWidth: 1,
    maxHeight: 300,
    maxWidth: "100%",
    overflow: "auto",
    width: "fit-content",
  },
  caption: {
    color: color.fg,
    fontSize: 15,
    fontWeight: 600,
    lineHeight: "22px",
  },
  cell: {
    borderBlockStartColor: color.border,
    borderBlockStartStyle: "solid",
    borderBlockStartWidth: 1,
    color: color.fgBody,
    paddingBlock: 6,
    paddingInline: 10,
    textAlign: "start",
    whiteSpace: "nowrap",
  },
  empty: { color: color.fgSubtle },
  head: {
    backgroundColor: color.bgMuted,
    color: color.fg,
    fontWeight: 600,
    insetBlockStart: 0,
    paddingBlock: 6,
    paddingInline: 10,
    position: "sticky",
    textAlign: "start",
    whiteSpace: "nowrap",
  },
  headInner: { alignItems: "center", display: "inline-flex", gap: 6 },
  number: { fontVariantNumeric: "tabular-nums", textAlign: "end" },
  root: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    margin: 0,
    maxWidth: "100%",
    minWidth: 0,
  },
  table: {
    borderCollapse: "collapse",
    fontFamily: font.mono,
    fontSize: 14,
    lineHeight: "20px",
  },
});

export interface DataColumn {
  readonly name: string;
  readonly key?: boolean;
  /** The table a foreign key points at. */
  readonly refersTo?: string;
}

export interface DataTableProps {
  readonly caption?: string;
  readonly columns: readonly DataColumn[];
  readonly rows: readonly (readonly Cell[])[];
}

/** Rows of a database table or of a query result, with its keys marked. */
export const DataTable = ({ caption, columns, rows }: DataTableProps) => (
  <figure {...stylex.props(styles.root)}>
    {caption === undefined ? null : (
      <figcaption {...stylex.props(styles.caption)}>{caption}</figcaption>
    )}
    <div {...stylex.props(styles.box)}>
      <table {...stylex.props(styles.table)}>
        <thead>
          <tr>
            {columns.map((column, index) => (
              // oxlint-disable-next-line react/no-array-index-key -- two columns of a result may share a name, and columns never move
              <th key={index} scope="col" {...stylex.props(styles.head)}>
                <span {...stylex.props(styles.headInner)}>
                  {column.key === true ? (
                    <KeyRound aria-label="Chiave primaria" size={13} />
                  ) : null}
                  {column.refersTo === undefined ? null : (
                    <Link2
                      aria-label={`Chiave esterna verso ${column.refersTo}`}
                      size={13}
                    />
                  )}
                  {column.name}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            // oxlint-disable-next-line react/no-array-index-key -- rows have no id of their own and never move
            <tr key={index}>
              {row.map((value, at) => (
                <td
                  // oxlint-disable-next-line react/no-array-index-key -- as above
                  key={at}
                  {...stylex.props(
                    styles.cell,
                    Number.isFinite(value) && styles.number,
                    value === null && styles.empty
                  )}
                >
                  {value ?? "NULL"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </figure>
);
