import { Schema } from "effect";

import type { Log } from "./trace.ts";

const decode = Schema.decodeUnknownSync(
  Schema.fromJsonString(
    Schema.Struct({
      message_type: Schema.String,
      text: Schema.optionalKey(Schema.String),
    })
  )
);

export const cleanTranscript = (text: string) =>
  text.replaceAll(/\[[^\]]*\]|\([^)]*\)/gu, " ").trim();

// Both supported languages use Latin letters. Ignore punctuation, digits
// and combining accents when deciding whether to recover the original audio.
export const unexpectedScript = (text: string) =>
  /\p{Letter}/u.test(text.replaceAll(/\p{Script=Latin}/gu, ""));

// Send only confirmed speech and a short pre-roll. Keep the local WAV until
// finalization so a disconnected socket can fall back without losing a turn.
export class LiveInput {
  private readonly socket: WebSocket;
  private readonly log: Log;
  private readonly partial: (text: string) => void;
  private ready = false;
  private sending = false;
  private frames: Float32Array[] = [];
  private pending: ((text?: string) => void) | undefined;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private first = true;
  private keepalive: ReturnType<typeof setInterval> | undefined;

  constructor(socket: WebSocket, log: Log, partial: (text: string) => void) {
    this.socket = socket;
    this.log = log;
    this.partial = partial;
    socket.addEventListener("message", this.receive);
    socket.addEventListener("close", this.close);
    socket.addEventListener("error", this.close);
  }

  private readonly receive = (event: MessageEvent<string>) => {
    try {
      const msg = decode(event.data);

      if (msg.message_type === "session_started") {
        this.ready = true;
        // Scribe closes after 15 seconds without client messages. Never send
        // room audio just to keep the socket alive during a long explanation.
        this.keepalive ??= setInterval(() => {
          if (!this.sending && !this.pending) {
            this.send(new Int16Array(1600), false);
          }
        }, 8000);
        this.log("ready");
      } else if (
        msg.message_type === "partial_transcript" &&
        this.sending &&
        msg.text !== undefined
      ) {
        if (this.first) {
          this.log("partial");
          this.first = false;
        }

        const text = cleanTranscript(msg.text);

        if (!unexpectedScript(text)) {
          this.partial(text);
        }
      } else if (msg.message_type === "committed_transcript") {
        if (!this.pending) {
          this.close();

          return;
        }

        this.pending(cleanTranscript(msg.text ?? ""));
      } else if (
        msg.message_type.includes("error") ||
        msg.message_type.includes("exceeded")
      ) {
        this.close();
      }
    } catch {
      this.close();
    }
  };

  close = () => {
    clearInterval(this.keepalive);
    this.socket.removeEventListener("message", this.receive);
    this.socket.removeEventListener("close", this.close);
    this.socket.removeEventListener("error", this.close);
    this.ready = false;
    this.sending = false;
    this.pending?.();
    this.socket.close();
  };

  frame = (frame: Float32Array) => {
    if (!this.ready) {
      return;
    }

    this.frames.push(frame);

    if (this.sending) {
      if (this.frames.length >= 5) {
        this.flush(false);
      }
    } else if (this.frames.length > 20) {
      this.frames.shift();
    }
  };

  start = () => {
    if (!this.ready || this.pending) {
      return;
    }

    this.sending = true;
    this.first = true;
    this.flush(false);
  };

  private readonly flush = (commit: boolean) => {
    const samples = new Int16Array(Math.max(1, this.frames.length) * 512);
    let i = 0;

    for (const frame of this.frames) {
      for (const sample of frame) {
        samples[i] = Math.round(32_767 * Math.min(1, Math.max(-1, sample)));
        i += 1;
      }
    }

    this.frames = [];
    this.send(samples, commit);
  };

  private readonly send = (samples: Int16Array, commit: boolean) => {
    try {
      this.socket.send(
        JSON.stringify({
          message_type: "input_audio_chunk",
          audio_base_64: btoa(
            String.fromCodePoint(...new Uint8Array(samples.buffer))
          ),
          sample_rate: 16_000,
          commit,
        })
      );
    } catch {
      this.close();
    }
  };

  commit = async (): Promise<string | undefined | null> => {
    if (!this.sending) {
      return null;
    }

    this.sending = false;
    this.log("commit");
    const result = Promise.withResolvers<string | undefined>();
    this.pending = (text) => {
      clearTimeout(this.timer);
      this.pending = undefined;
      result.resolve(text);
    };

    this.timer = setTimeout(() => {
      this.log("timeout");
      this.close();
    }, 1400);
    this.flush(true);

    return await result.promise;
  };
}
