import type { Assessment, Reply } from "./dialogue.ts";
import type { RequestData } from "./lesson.ts";
import { LiveInput, cleanTranscript } from "./live.ts";
import { playback } from "./playback.ts";
import type { Log } from "./trace.ts";

export class VoiceError extends Error {
  override name = "VoiceError";
}

const post = async (
  kind: "stt" | "tts" | "tutor" | "token" | "assess",
  body: Blob | string,
  signal: AbortSignal,
  log: Log,
  profile?: string
) => {
  const path =
    kind === "tutor" || kind === "assess" ? "/api/tutor" : "/api/speech";

  const headers = new Headers({ "x-diploma-speech": "1" });

  if (kind === "token") {
    headers.set("x-voice-token", "1");
  }

  if (kind === "tts") {
    headers.set("x-voice-stream", "1");

    if (profile !== undefined) {
      headers.set("x-voice-profile", profile);
    }
  }

  const started = performance.now();
  log(kind);

  let response: Response;

  try {
    response = await fetch(path, {
      method: "POST",
      body,
      headers,
      signal: AbortSignal.any([signal, AbortSignal.timeout(30_000)]),
    });
  } catch (error) {
    log(signal.aborted ? "abort" : "failed", performance.now() - started);
    throw error;
  }

  log(
    "server",
    Number(response.headers.get("x-voice-server-ms")),
    Number(response.headers.get("x-voice-provider"))
  );
  log(kind, performance.now() - started, response.status);

  if (response.headers.get("x-voice-model") === "claude-opus-5-6") {
    log("model", 56, Number(kind === "assess"));
  }

  if (response.status === 429) {
    throw new VoiceError(
      "Limite giornaliero raggiunto. Puoi proseguire con il testo."
    );
  }

  if (response.status === 401) {
    throw new VoiceError("Accedi di nuovo per usare il tutor.");
  }

  if (!response.ok) {
    throw new VoiceError(
      "Tutor non disponibile. Riprova o continua con il testo."
    );
  }

  return response;
};

export const askTutor =
  (log: Log) =>
  async (data: RequestData, signal: AbortSignal): Promise<Reply> => {
    const response = await post("tutor", JSON.stringify(data), signal, log);

    return await response.json();
  };

export const assessAnswer =
  (log: Log) =>
  async (data: RequestData, signal: AbortSignal): Promise<Assessment> => {
    const response = await post("assess", JSON.stringify(data), signal, log);

    return await response.json();
  };

export const transcribe =
  (log: Log) => async (blob: Blob, signal: AbortSignal) => {
    const response = await post("stt", blob, signal, log);
    const result: { text: string } = await response.json();

    return cleanTranscript(result.text);
  };

export const playerFor = (
  context: AudioContext,
  log: Log,
  session: AbortSignal
) => {
  // Keep the same speaker for subsequent turns if the library voice was unavailable.
  let profile: string | undefined;

  return playback(context, log, session, async (text, signal) => {
    const response = await post("tts", text, signal, log, profile);
    signal.throwIfAborted();
    profile = response.headers.get("x-voice-profile") ?? undefined;
    log(
      "voice-profile",
      Number(profile ?? 0),
      Number(response.headers.get("x-voice-rejected"))
    );

    return response;
  });
};

interface Listener {
  interrupt: () => void;
  heard: (audio: Blob, live?: Promise<string | undefined | null>) => void;
  partial: (text: string) => void;
  log: Log;
  fail: (error: Error) => void;
}

const connect = async (listener: Listener, signal: AbortSignal) => {
  try {
    const response = await post("token", "", signal, listener.log);
    const { token }: { token: string } = await response.json();

    if (!token || signal.aborted) {
      return null;
    }

    const url = new URL("wss://api.elevenlabs.io/v1/speech-to-text/realtime");
    url.search = new URLSearchParams({
      model_id: "scribe_v2_realtime",
      language_code: "it",
      secondary_languages: "en",
      audio_format: "pcm_16000",
      commit_strategy: "manual",
      token,
    }).toString();
    const socket = new WebSocket(url);
    const input = new LiveInput(socket, listener.log, listener.partial);
    signal.addEventListener("abort", input.close, { once: true });
    socket.addEventListener("close", (event) => {
      listener.log("socket", event.code);
    });

    return input;
  } catch {
    listener.log("failed");

    return null;
  }
};

export const microphone = async (
  context: AudioContext,
  listener: Listener,
  signal: AbortSignal
) => {
  const { MicVAD: Detector, utils } = await import("@ricky0123/vad-web");
  signal.throwIfAborted();

  let stream: MediaStream | undefined;

  const close = () => {
    for (const track of stream?.getTracks() ?? []) {
      track.stop();
    }
  };

  signal.addEventListener("abort", close, { once: true });
  const base = new URL("/voice/", location.origin).href;

  let live: LiveInput | null = null;

  const detector = await Detector.new({
    audioContext: context,
    baseAssetPath: base,
    onnxWASMBasePath: base,
    model: "v6",
    ortConfig: (ort) => {
      ort.env.wasm.numThreads = 1;
    },
    minSpeechMs: 224,
    redemptionMs: 640,
    preSpeechPadMs: 400,
    getStream: async () => {
      signal.throwIfAborted();
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          autoGainControl: true,
          echoCancellation: true,
          noiseSuppression: true,
          channelCount: 1,
        },
      });

      if (signal.aborted) {
        close();
        signal.throwIfAborted();
      }

      for (const track of stream.getTracks()) {
        track.addEventListener(
          "ended",
          () => {
            listener.fail(
              new VoiceError("Microfono scollegato. Ricollegalo e riprova.")
            );
          },
          { signal }
        );
      }

      return stream;
    },
    onFrameProcessed: (_prob, frame) => {
      live?.frame(frame);
    },
    onVADMisfire: () => {
      listener.log("misfire");
    },
    onSpeechRealStart: () => {
      listener.interrupt();
      live?.start();
    },
    onSpeechEnd: (samples) => {
      if (!signal.aborted) {
        listener.heard(
          new Blob([utils.encodeWAV(samples, 1, 16_000, 1, 16)], {
            type: "audio/wav",
          }),
          live?.commit()
        );
      }
    },
  });

  const release = () => {
    void detector.destroy();
  };

  if (signal.aborted) {
    release();
  } else {
    signal.addEventListener("abort", release, { once: true });

    const open = async () => {
      live = await connect(listener, signal);
    };

    void open();
  }
};
