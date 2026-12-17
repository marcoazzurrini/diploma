import type { PageRequest, PhpCheck, SqlCheck } from "@diploma/course-format";
import type { SqlJsStatic } from "sql.js";

import { judgePhp } from "./judge-php.ts";
import { judgeSql } from "./judge-sql.ts";
import type { Verdict } from "./judge-sql.ts";
import type { PhpEngine } from "./php-engine.ts";
import { openSql } from "./sql-engine.ts";
import type { ResultTable, TableInfo } from "./sql-engine.ts";

/** Something to run away from the page, in a worker. */
export type SandboxRequest =
  | {
      readonly _tag: "Judge";
      readonly answer: string;
      readonly check: PhpCheck | SqlCheck;
    }
  | { readonly _tag: "Tables"; readonly setup: string }
  | { readonly _tag: "TrySql"; readonly code: string; readonly setup: string }
  | {
      readonly _tag: "TryPhp";
      readonly code: string;
      readonly request: PageRequest;
      readonly setup: string;
    };

/** What a trial run gave: rows, a page, or the reason it stopped. */
export type Trial =
  | { readonly _tag: "Rows"; readonly tables: readonly ResultTable[] }
  | { readonly _tag: "Page"; readonly html: string; readonly redirect: string }
  | { readonly _tag: "Stopped"; readonly message: string };

/** The reply each kind of request gets. */
export interface SandboxReplies {
  readonly Judge: Verdict;
  readonly Tables: readonly TableInfo[];
  readonly TryPhp: Trial;
  readonly TrySql: Trial;
}

export type SandboxReply = SandboxReplies[SandboxRequest["_tag"]];

/** How to load each engine. The browser and the tests load them differently. */
export interface Engines {
  readonly php: () => Promise<PhpEngine>;
  readonly sql: () => Promise<SqlJsStatic>;
}

/** Loads a thing the first time it is asked for, and keeps it. */
const once = <Value>(load: () => Promise<Value>): (() => Promise<Value>) => {
  let loading: Promise<Value> | undefined;

  return async () => {
    loading ??= load();

    return await loading;
  };
};

const needsPhp = (request: SandboxRequest): boolean =>
  request._tag === "TryPhp" ||
  (request._tag === "Judge" && request.check._tag === "Php");

export interface Sandbox {
  /** Loads the engines a request needs. Loading is not the learner's fault, so it has no time limit. */
  readonly prepare: (request: SandboxRequest) => Promise<void>;
  readonly handle: (request: SandboxRequest) => Promise<SandboxReply>;
}

/** Runs learners' code. It never touches the page, the log or the network. */
export const createSandbox = (engines: Engines): Sandbox => {
  const loadSql = once(engines.sql);
  const loadPhp = once(engines.php);

  return {
    handle: async (request) => {
      const sql = await loadSql();

      switch (request._tag) {
        case "Judge": {
          const { answer, check } = request;

          return check._tag === "Sql"
            ? judgeSql(sql, check, answer)
            : await judgePhp(sql, await loadPhp(), check, answer);
        }

        case "Tables": {
          const session = openSql(sql, request.setup);
          const tables = session.tables();
          session.close();

          return tables;
        }

        case "TrySql": {
          const session = openSql(sql, request.setup);
          const outcome = session.run(request.code);
          session.close();

          return outcome._tag === "Done"
            ? { _tag: "Rows", tables: outcome.tables }
            : { _tag: "Stopped", message: outcome.message };
        }

        case "TryPhp": {
          const session = openSql(sql, request.setup);
          const php = await loadPhp();
          const reply = await php.open(request.code, request.request, session);
          session.close();

          return reply.error === undefined
            ? {
                _tag: "Page",
                html: reply.html,
                redirect: reply.redirect ?? "",
              }
            : { _tag: "Stopped", message: reply.error };
        }

        default: {
          return request satisfies never;
        }
      }
    },
    prepare: async (request) => {
      await Promise.all([loadSql(), needsPhp(request) ? loadPhp() : undefined]);
    },
  };
};
