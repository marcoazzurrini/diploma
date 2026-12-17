import type { Question } from "@diploma/grading";
import type { TableInfo } from "@diploma/sandbox";
import * as stylex from "@stylexjs/stylex";
import { useEffect, useState } from "react";

import { runInSandbox } from "../app/sandbox.ts";
import { DataTable } from "./data-table.tsx";

const styles = stylex.create({
  root: { display: "flex", flexDirection: "column", gap: 20, minWidth: 0 },
});

/** The SQL that builds the database the questions work on, or nothing. */
export const setupOf = (questions: readonly Question[]): string =>
  questions
    .map(({ check }) =>
      check?._tag === "Sql" || check?._tag === "Php" ? check.setup : ""
    )
    .find((setup) => setup !== "") ?? "";

const NO_TABLES: readonly TableInfo[] = [];

/** The tables an exercise works on, read from its database. */
const useTables = (setup: string): readonly TableInfo[] => {
  const [tables, setTables] = useState(NO_TABLES);

  useEffect(() => {
    let wanted = true;

    const read = async () => {
      const found = await runInSandbox({ _tag: "Tables", setup }).catch(
        () => NO_TABLES
      );

      if (wanted) {
        setTables(found);
      }
    };

    if (setup !== "") {
      void read();
    }

    return () => {
      wanted = false;
    };
  }, [setup]);

  return tables;
};

export interface SetupTablesProps {
  readonly setup: string;
}

/** The tables an exercise works on, with their rows. Nothing without a setup. */
export const SetupTables = ({ setup }: SetupTablesProps) => {
  const tables = useTables(setup);

  return tables.length === 0 ? null : (
    <div {...stylex.props(styles.root)}>
      {tables.map((table) => (
        <DataTable
          caption={table.name}
          columns={table.columns}
          key={table.name}
          rows={table.rows}
        />
      ))}
    </div>
  );
};
