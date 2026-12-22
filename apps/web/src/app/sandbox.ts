import type {
  SandboxReplies,
  SandboxReply,
  SandboxRequest,
} from "@diploma/sandbox";
import { createClientOnlyFn } from "@tanstack/react-start";
import { Data } from "effect";

import type { WorkerReply, WorkerRequest } from "./sandbox-worker.ts";

/** How long a learner's code may run. Loading the engines does not count. */
const TIME_LIMIT_MS = 5000;

/** The code was still running when its time was up. */
export class TooSlow extends Data.TaggedError("TooSlow") {}

let worker: Worker | undefined;
let lastId = 0;

/** Requests wait for one another, because the worker holds one PHP engine. */
let queue: Promise<unknown> = Promise.resolve();

/** Client only, so that the engines stay out of the server bundle. */
const startWorker = createClientOnlyFn(
  () =>
    new Worker(new URL("sandbox-worker.ts", import.meta.url), {
      type: "module",
    })
);

const theWorker = (): Worker => {
  worker ??= startWorker();

  return worker;
};

/** Throws the worker away, with whatever still runs in it. */
const dropWorker = () => {
  worker?.terminate();
  worker = undefined;
};

const ask = async (request: SandboxRequest): Promise<SandboxReply> => {
  const target = theWorker();
  lastId += 1;
  const id = lastId;
  const { promise, reject, resolve } = Promise.withResolvers<SandboxReply>();

  let timer = setTimeout(() => {
    dropWorker();
    reject(new Error("Sandbox startup timed out."));
  }, 30_000);

  const onMessage = ({ data }: MessageEvent<WorkerReply>) => {
    if (data.id !== id) {
      return;
    }

    if (data._tag === "Ready") {
      clearTimeout(timer);
      timer = setTimeout(() => {
        dropWorker();
        reject(new TooSlow());
      }, TIME_LIMIT_MS);
    } else if (data._tag === "Result") {
      resolve(data.reply);
    } else {
      dropWorker();
      reject(new Error(data.reason));
    }
  };

  const onError = () => {
    dropWorker();
    reject(new Error("The sandbox could not be loaded."));
  };

  target.addEventListener("message", onMessage);
  target.addEventListener("error", onError);

  try {
    // oxlint-disable-next-line unicorn/require-post-message-target-origin -- a worker has no origin to name
    target.postMessage({ id, request } satisfies WorkerRequest);

    return await promise;
  } finally {
    clearTimeout(timer);
    target.removeEventListener("message", onMessage);
    target.removeEventListener("error", onError);
  }
};

/**
 * Runs a request in the worker, after the ones before it. Code that does not
 * end is stopped, and the next request gets a new worker.
 */
export const runInSandbox = async <Request extends SandboxRequest>(
  request: Request
): Promise<SandboxReplies[Request["_tag"]]> => {
  const before = queue;

  const run = (async () => {
    await before.catch(() => null);

    return await ask(request);
  })();

  queue = run;

  // SAFETY: the worker answers each kind of request with its own kind of reply.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- as above
  return (await run) as SandboxReplies[Request["_tag"]];
};
