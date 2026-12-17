import { createSandbox, phpEngine } from "@diploma/sandbox";
import type { SandboxReply, SandboxRequest } from "@diploma/sandbox";
import { PhpBase } from "php-wasm/PhpBase";
import initSqlJs from "sql.js";
import sqlEngineUrl from "sql.js/dist/sql-wasm-browser.wasm?url";

/** What the page sends: one request at a time, with a number to match the reply. */
export interface WorkerRequest {
  readonly id: number;
  readonly request: SandboxRequest;
}

/** What the worker sends back: first that the engines are loaded, then the result. */
export type WorkerReply =
  | { readonly _tag: "Ready"; readonly id: number }
  | {
      readonly _tag: "Result";
      readonly id: number;
      readonly reply: SandboxReply;
    }
  | { readonly _tag: "Broken"; readonly id: number; readonly reason: string };

// php-wasm ships one engine for browsers, built for a page. As it starts it
// looks up these two, which a worker does not have, and then never uses them.
Object.assign(globalThis, { document: {}, window: globalThis });

const sandbox = createSandbox({
  php: async () => {
    const php = new PhpBase(import("php-wasm/php8.4-web.mjs"), {
      version: "8.4",
    });

    await php.binary;

    return phpEngine(php);
  },
  sql: async () => await initSqlJs({ locateFile: () => sqlEngineUrl }),
});

const send = (reply: WorkerReply) => {
  // oxlint-disable-next-line unicorn/require-post-message-target-origin -- a worker talks only to the page that made it
  globalThis.postMessage(reply);
};

const serve = async ({ id, request }: WorkerRequest) => {
  try {
    await sandbox.prepare(request);
    send({ _tag: "Ready", id });
    send({ _tag: "Result", id, reply: await sandbox.handle(request) });
  } catch (error) {
    send({ _tag: "Broken", id, reason: String(error) });
  }
};

globalThis.addEventListener("message", (event: MessageEvent<WorkerRequest>) => {
  void serve(event.data);
});
