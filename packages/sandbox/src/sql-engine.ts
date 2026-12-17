import type { Cell } from "@diploma/course-format";
import type { Database, SqlJsStatic, SqlValue } from "sql.js";

import { dateFunctions } from "./date-functions.ts";
import { toStatements } from "./dialect.ts";
import { explainSqlError } from "./sql-errors.ts";

/** The rows one query gave. */
export interface ResultTable {
  readonly columns: readonly string[];
  readonly rows: readonly (readonly Cell[])[];
}

export type SqlOutcome =
  | {
      readonly _tag: "Done";
      /** One entry per query of the script, in order. */
      readonly tables: readonly ResultTable[];
      /** Rows the last INSERT, UPDATE or DELETE touched. */
      readonly changed: number;
      /** The last number an AUTO_INCREMENT column gave out. */
      readonly lastId: number;
    }
  | { readonly _tag: "Failed"; readonly message: string };

export interface TableColumn {
  readonly name: string;
  readonly key: boolean;
  /** The table and column a foreign key points at. */
  readonly refersTo?: string;
}

/** A table of the database, as shown beside an exercise. */
export interface TableInfo {
  readonly name: string;
  readonly columns: readonly TableColumn[];
  readonly rows: readonly (readonly Cell[])[];
}

/** More rows than this are never useful on screen, and may be a runaway join. */
const MAX_ROWS = 1000;

const cell = (value: SqlValue): Cell =>
  value instanceof Uint8Array ? "" : value;

const query = (database: Database, sql: string): ResultTable => {
  const statement = database.prepare(sql);

  try {
    const rows: (readonly Cell[])[] = [];

    while (rows.length < MAX_ROWS && statement.step()) {
      rows.push(statement.get().map(cell));
    }

    return { columns: statement.getColumnNames(), rows };
  } finally {
    statement.free();
  }
};

/** A name quoted so that it is never read as a keyword. */
const quoted = (name: string): string => `"${name.replaceAll('"', '""')}"`;

const tableNames = (database: Database): readonly string[] =>
  query(
    database,
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid"
  ).rows.map(([name]) => String(name));

/**
 * The first foreign key that points at a table which does not exist. MySQL
 * refuses to create such a table; SQLite would only complain later.
 */
const danglingReference = (database: Database): string | undefined => {
  const names = tableNames(database);
  const known = new Set(names.map((name) => name.toLowerCase()));

  return names
    .flatMap((name) =>
      query(database, `PRAGMA foreign_key_list(${quoted(name)})`).rows.map(
        (row) => String(row[2])
      )
    )
    .find((target) => !known.has(target.toLowerCase()));
};

const runAll = (database: Database, script: string): SqlOutcome => {
  const tables: ResultTable[] = [];

  try {
    for (const sql of toStatements(script)) {
      const result = query(database, sql);

      if (result.columns.length > 0) {
        tables.push(result);
      }

      if (/^CREATE TABLE/iu.test(sql)) {
        const missing = danglingReference(database);

        if (missing !== undefined) {
          return {
            _tag: "Failed",
            message: `La tabella ${missing} non esiste ancora. Creala prima.`,
          };
        }
      }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    return { _tag: "Failed", message: explainSqlError(message) };
  }

  const [counts] = query(
    database,
    "SELECT changes(), last_insert_rowid()"
  ).rows;

  return {
    _tag: "Done",
    changed: Number(counts?.[0] ?? 0),
    lastId: Number(counts?.[1] ?? 0),
    tables,
  };
};

/** A fresh in-memory database that speaks the MySQL of the course. */
export interface SqlSession {
  readonly run: (script: string) => SqlOutcome;
  readonly tables: () => readonly TableInfo[];
  /** Makes a query without ORDER BY give its rows the other way round. */
  readonly reverseScans: () => void;
  readonly close: () => void;
}

/** The course wrote the setup, so a setup that fails is a fault of the course. */
export class BrokenSetupError extends Error {
  override readonly name = "BrokenSetupError";
}

/** Opens a database and fills it with the setup script. */
export const openSql = (engine: SqlJsStatic, setup: string): SqlSession => {
  const database = new engine.Database();

  for (const [name, run] of Object.entries(dateFunctions)) {
    database.create_function(name, run);
  }

  database.run("PRAGMA foreign_keys = ON");
  const ready = runAll(database, setup);

  if (ready._tag === "Failed") {
    database.close();
    throw new BrokenSetupError(ready.message);
  }

  return {
    close: () => {
      database.close();
    },
    reverseScans: () => {
      database.run("PRAGMA reverse_unordered_selects = ON");
    },
    run: (script) => runAll(database, script),
    tables: () =>
      tableNames(database).map((name): TableInfo => {
        const links = new Map(
          query(database, `PRAGMA foreign_key_list(${quoted(name)})`).rows.map(
            (row) => [String(row[3]), String(row[2])]
          )
        );

        const columns = query(
          database,
          `PRAGMA table_info(${quoted(name)})`
        ).rows.map((row): TableColumn => {
          const target = links.get(String(row[1]));
          const base = { key: Number(row[5]) > 0, name: String(row[1]) };

          return target === undefined ? base : { ...base, refersTo: target };
        });

        return {
          columns,
          name,
          rows: query(database, `SELECT * FROM ${quoted(name)}`).rows,
        };
      }),
  };
};
