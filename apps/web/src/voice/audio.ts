import type { Decision, RequestData } from "./lesson.ts";

export class VoiceError extends Error {
  override name = "VoiceError";
}

const post = async (path: string, body: Blob | string, signal: AbortSignal) => {
  const response = await fetch(path, {
    method: "POST",
    body,
    headers: { "x-diploma-speech": "1" },
    signal: AbortSignal.any([signal, AbortSignal.timeout(30_000)]),
  });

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

export const askTutor = async (
  data: RequestData,
  signal: AbortSignal
): Promise<Decision> => {
  const response = await post("/api/tutor", JSON.stringify(data), signal);

  return await response.json();
};

export const transcribe = async (blob: Blob, signal: AbortSignal) => {
  const response = await post("/api/speech", blob, signal);
  const result: { text: string } = await response.json();

  return result.text.replaceAll(/\[[^\]]*\]|\([^)]*\)/gu, " ").trim();
};

// Keep only the last clip in memory. Repeating or slowing the same
// explanation should start immediately without spending another request.
export const playerFor = (context: AudioContext) => {
  let recent: { text: string; buffer: AudioBuffer } | undefined;

  const load = async (text: string, signal: AbortSignal) => {
    if (recent?.text === text) {
      return recent.buffer;
    }

    const audio = await post("/api/speech", text, signal);
    const buffer = await context.decodeAudioData(await audio.arrayBuffer());
    signal.throwIfAborted();
    recent = { text, buffer };

    return buffer;
  };

  return async (text: string, speed: number, signal: AbortSignal) => {
    const buffer = await load(text, signal);
    signal.throwIfAborted();
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = speed;
    source.connect(context.destination);
    const ended = Promise.withResolvers<undefined>();
    source.addEventListener(
      "ended",
      () => {
        ended.resolve(undefined);
      },
      { once: true }
    );

    const cancel = () => {
      source.stop();
      ended.resolve(undefined);
    };

    signal.addEventListener("abort", cancel);
    source.start();
    await ended.promise;
    signal.removeEventListener("abort", cancel);
    source.disconnect();
  };
};

interface Listener {
  interrupt: () => void;
  heard: (audio: Blob) => void;
  fail: (error: Error) => void;
}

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

  const detector = await Detector.new({
    audioContext: context,
    baseAssetPath: base,
    onnxWASMBasePath: base,
    model: "v6",
    ortConfig: (ort) => {
      ort.env.wasm.numThreads = 1;
    },
    minSpeechMs: 160,
    redemptionMs: 1450,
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
    onSpeechRealStart: listener.interrupt,
    onSpeechEnd: (samples) => {
      if (!signal.aborted) {
        listener.heard(
          new Blob([utils.encodeWAV(samples, 1, 16_000, 1, 16)], {
            type: "audio/wav",
          })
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
  }
};
