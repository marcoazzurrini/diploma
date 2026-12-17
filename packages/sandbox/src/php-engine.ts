import type { PageRequest } from "@diploma/course-format";
import { Schema } from "effect";

import { PRELUDE } from "./php-prelude.ts";
import type { SqlSession } from "./sql-engine.ts";

/** What the page sent back. */
export interface PageReply {
  readonly html: string;
  /** The page a `Location` header points at. */
  readonly redirect: string | undefined;
  readonly session: ReadonlyMap<string, string>;
  /** The error that stopped the page, if one did. */
  readonly error: string | undefined;
}

/** The part of php-wasm the sandbox uses. */
export interface PhpBinary extends EventTarget {
  readonly run: (code: string) => Promise<number>;
  readonly refresh: () => Promise<number>;
  readonly writeFile: (path: string, data: string) => Promise<void>;
}

export interface PhpEngine {
  readonly open: (
    page: string,
    request: PageRequest,
    database: SqlSession
  ) => Promise<PageReply>;
}

const Report = Schema.Struct({
  headers: Schema.Array(Schema.String),
  session: Schema.Record(Schema.String, Schema.Unknown),
});

type Report = typeof Report.Type;

const readReport = Schema.decodeUnknownSync(Schema.fromJsonString(Report));

declare global {
  // PHP finds these on the global object and calls them by name. Only `var`
  // declares a property of it.
  /* oxlint-disable no-var, vars-on-top */
  var diplomaReport: (json: string) => string;
  var diplomaSql: (sql: string) => string;
  /* oxlint-enable no-var, vars-on-top */
}

const answerSql = (database: SqlSession, sql: string): string => {
  const outcome = database.run(sql);

  if (outcome._tag === "Failed") {
    return JSON.stringify({ error: outcome.message });
  }

  const table = outcome.tables.at(-1);

  return JSON.stringify({
    changed: outcome.changed,
    columns: table?.columns ?? null,
    lastId: outcome.lastId,
    rows: table?.rows ?? [],
  });
};

const FATAL = /(?:PHP )?(?:Fatal|Parse) error: (?<message>[\s\S]*)/u;

/** The first line of a fatal error, with the line of the page it names. */
const fatalError = (output: string): string | undefined => {
  const found = FATAL.exec(output)?.groups?.message;

  return found
    ?.split("\n")
    .at(0)
    ?.replace(/^\s*Uncaught /u, "")
    .replaceAll(" in /pagina.php:", ", riga ")
    .replaceAll(" in /pagina.php on line ", ", riga ")
    .trim();
};

/**
 * Wraps one PHP binary. Pages run one at a time, each from a clean start, so
 * nothing a page defines is there for the next one.
 */
export const phpEngine = (php: PhpBinary): PhpEngine => {
  let output = "";

  const collect = (event: Event) => {
    if ("detail" in event && Array.isArray(event.detail)) {
      output += event.detail.join("");
    }
  };

  php.addEventListener("output", collect);
  php.addEventListener("error", collect);

  return {
    open: async (page, request, database) => {
      let report: Report = { headers: [], session: {} };
      output = "";

      globalThis.diplomaSql = (sql) => answerSql(database, sql);

      globalThis.diplomaReport = (json) => {
        report = readReport(json);

        return "";
      };

      await php.refresh();
      await php.writeFile("/pagina.php", page);
      await php.writeFile("/prelude.php", PRELUDE);

      await php.writeFile(
        "/richiesta.json",
        JSON.stringify({
          get: request.get ?? {},
          post: request.post ?? {},
          session: request.session ?? {},
        })
      );

      await php.run("<?php require '/prelude.php';");
      const html = output;

      // The page reports its headers and session as it shuts down.
      await php.refresh();

      const location = report.headers.find((header) =>
        header.toLowerCase().startsWith("location:")
      );

      return {
        error: fatalError(html),
        html,
        redirect: location?.slice("location:".length).trim(),
        session: new Map(
          Object.entries(report.session).map(([name, value]) => [
            name,
            String(value),
          ])
        ),
      };
    },
  };
};
