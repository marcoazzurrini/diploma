import { Schema } from "effect";

// Normal diagnostics accept numeric metadata only.
const names = [
  "open",
  "opening-fallback",
  "teach",
  "defer",
  "revisit",
  "model",
  "unknown",
  "ask",
  "probe",
  "explore",
  "clarify",
  "wrap",
  "park",
  "recognized",
  "assess",
  "close",
  "error",
  "step",
  "interrupt",
  "misfire",
  "input",
  "partial",
  "commit",
  "ready",
  "fallback",
  "script-mismatch",
  "socket",
  "resume",
  "speak",
  "playing",
  "ended",
  "finish",
  "advance",
  "abort",
  "failed",
  "server",
  "token",
  "tts",
  "voice-profile",
  "stt",
  "tutor",
  "direct",
  "correct",
  "incorrect",
  "discuss",
  "hint",
  "unfinished",
  "unclear",
  "evidence",
  "rubric",
  "invalid",
  "noise",
  "repeat",
  "back",
  "question",
  "stop",
  "wait",
  "slow",
  "normal",
  "next",
  "talk",
  "hidden",
  "visible",
  "assisted",
  "no-credit",
  "retry",
  "timeout",
  "replay",
  "echo",
  "answer",
  "provider",
  "waiting",
  "skip",
] as const;

export type Name = (typeof names)[number];

const eventFields = {
  seq: Schema.Int,
  ms: Schema.Int,
  turn: Schema.Int,
  name: Schema.Literals(names),
  value: Schema.Int,
  ref: Schema.Int,
};

export const Batch = Schema.Struct({
  id: Schema.String,
  events: Schema.Array(Schema.Struct(eventFields)),
});

export const SharedBatch = Schema.Struct({
  id: Schema.String,
  events: Schema.Array(
    Schema.Struct({ ...eventFields, text: Schema.optionalKey(Schema.String) })
  ),
});

const sharedNames = new Set<Name>([
  "speak",
  "resume",
  "recognized",
  "script-mismatch",
  "step",
]);

export const decodeTrace = (body: string, shared: boolean) => {
  const decoded = shared
    ? Schema.decodeUnknownOption(Schema.fromJsonString(SharedBatch))(body)
    : Schema.decodeUnknownOption(Schema.fromJsonString(Batch))(body);

  if (decoded._tag === "None") {
    return null;
  }

  const batch: typeof SharedBatch.Type = decoded.value;

  if (
    batch.events.some(
      (event) =>
        event.text !== undefined &&
        (!sharedNames.has(event.name) || event.text.length > 3500)
    )
  ) {
    return null;
  }

  return batch;
};

export type Batch = typeof Batch.Type;

type Entry = Batch["events"][number];

export type Log = (
  name: Name,
  value?: number,
  ref?: number,
  localText?: string
) => void;

export const voiceTrace = (sharedBy?: string) => {
  const id = crypto.randomUUID();
  const start = performance.now();
  const details: { entry: Entry; text?: string }[] = [];
  let pending: (typeof SharedBatch.Type.events)[number][] = [];
  let bytes = 0;
  let seq = 0;
  let turn = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let closed = false;

  const flush = () => {
    clearTimeout(timer);
    timer = undefined;

    if (!pending.length) {
      return;
    }

    const body = JSON.stringify({ id, events: pending });
    pending = [];
    bytes = 0;
    void fetch("/api/voice-trace", {
      method: "POST",
      body,
      headers:
        sharedBy === undefined
          ? { "x-diploma-speech": "1" }
          : {
              "x-diploma-speech": "1",
              "x-diploma-transcript": "1",
              "x-diploma-owner": sharedBy,
            },
      keepalive: true,
    }).catch(() => {
      /* Best effort only. */
    });
  };

  const log: Log = (name, value, ref, text) => {
    if (closed) {
      return;
    }

    if (name === "interrupt") {
      turn += 1;
    }

    seq += 1;

    const entry = {
      seq,
      ms: Math.round(performance.now() - start),
      turn,
      name,
      value: Math.round(value ?? 0),
      ref: ref ?? 0,
    };

    details.push({ entry, text });

    if (details.length > 2000) {
      details.shift();
    }

    const remote =
      sharedBy !== undefined && text !== undefined && sharedNames.has(name)
        ? { ...entry, text: text.slice(0, 3500) }
        : entry;

    const size = new TextEncoder().encode(JSON.stringify(remote)).length + 1;

    if (bytes + size > (sharedBy === undefined ? 7900 : 31_000)) {
      flush();
    }

    bytes += size;
    pending.push(remote);

    if (pending.length >= 40) {
      flush();
    } else {
      timer ??= setTimeout(flush, 4000);
    }
  };

  log("open");

  const close = () => {
    log("close");
    closed = true;
    flush();
  };

  const download = () => {
    const link = document.createElement("a");
    link.download = `diploma-voce-${id}.json`;
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify({ id, details }, null, 2)], {
        type: "application/json",
      })
    );
    link.click();
    setTimeout(() => {
      URL.revokeObjectURL(link.href);
    }, 1000);
  };

  return { log, id, close, download, shared: Boolean(sharedBy) };
};

export type Trace = ReturnType<typeof voiceTrace>;
