import { Schema } from "effect";

// Telemetry is an allowlist. The local export can include exact turns, but
// there is deliberately no field for free-form text in the remote contract.
const names = [
  "open",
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

export const Batch = Schema.Struct({
  id: Schema.String,
  events: Schema.Array(
    Schema.Struct({
      seq: Schema.Int,
      ms: Schema.Int,
      turn: Schema.Int,
      name: Schema.Literals(names),
      value: Schema.Int,
      ref: Schema.Int,
    })
  ),
});

export type Batch = typeof Batch.Type;

type Entry = Batch["events"][number];

export type Log = (
  name: Name,
  value?: number,
  ref?: number,
  localText?: string
) => void;

export const voiceTrace = () => {
  const id = crypto.randomUUID();
  const start = performance.now();
  const details: { entry: Entry; text?: string }[] = [];
  let pending: Entry[] = [];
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
    void fetch("/api/voice-trace", {
      method: "POST",
      body,
      headers: { "x-diploma-speech": "1" },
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

    pending.push(entry);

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

  return { log, id, close, download };
};

export type Trace = ReturnType<typeof voiceTrace>;
