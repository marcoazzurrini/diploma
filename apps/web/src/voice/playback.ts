import type { Log } from "./trace.ts";

// PCM16 samples can straddle two HTTP chunks.
export const pcmDecoder = () => {
  let carry: number | undefined;

  return (bytes: Uint8Array) => {
    const data = new Uint8Array(bytes.length + Number(carry !== undefined));

    if (carry !== undefined) {
      data[0] = carry;
    }

    data.set(bytes, Number(carry !== undefined));
    carry = data.length % 2 === 1 ? data.at(-1) : undefined;
    const samples = new Float32Array(Math.floor(data.length / 2));
    const view = new DataView(data.buffer);

    for (let i = 0; i < samples.length; i += 1) {
      samples[i] = view.getInt16(i * 2, true) / 32_768;
    }

    return samples;
  };
};

const download = async (
  context: AudioContext,
  response: Response,
  append: (audio: AudioBuffer) => void
) => {
  if (
    !response.body ||
    response.headers.get("x-voice-format") !== "pcm_24000"
  ) {
    append(await context.decodeAudioData(await response.arrayBuffer()));

    return;
  }

  const decode = pcmDecoder();
  await response.body.pipeTo(
    new WritableStream<Uint8Array>({
      write(bytes) {
        const samples = decode(bytes);

        if (!samples.length) {
          return;
        }

        const audio = context.createBuffer(1, samples.length, 24_000);
        audio.copyToChannel(samples, 0);
        append(audio);
      },
    })
  );
};

interface Clip {
  text: string;
  buffers: AudioBuffer[];
  loaded: Promise<void>;
  onBuffer?: (audio: AudioBuffer) => void;
  cancel: AbortController;
}

// Keep downloading the current explanation while a possible interruption
// is classified. A different reply or closing the session cancels the stream.
export const playback = (
  context: AudioContext,
  log: Log,
  session: AbortSignal,
  fetchClip: (text: string, signal: AbortSignal) => Promise<Response>
) => {
  let recent: Clip | undefined;
  let offset = 0;

  const load = (text: string) => {
    if (recent?.text === text) {
      return recent;
    }

    recent?.cancel.abort();
    const cancel = new AbortController();
    const signal = AbortSignal.any([session, cancel.signal]);
    const buffers: AudioBuffer[] = [];

    const read = async () => {
      const response = await fetchClip(text, signal);
      await download(context, response, (audio) => {
        buffers.push(audio);
        clip.onBuffer?.(audio);
      });

      if (!buffers.length) {
        throw new Error("Empty speech");
      }
    };

    const clip: Clip = { text, buffers, cancel, loaded: read() };
    recent = clip;

    return clip;
  };

  return async (
    text: string,
    speed: number,
    signal: AbortSignal,
    resume = false
  ) => {
    if (!resume || recent?.text !== text) {
      offset = 0;
    }

    const clip = load(text);
    let position = 0;
    let end = 0;
    let last: Promise<undefined> | undefined;
    const playing = new Map<AudioBufferSourceNode, number>();

    const schedule = (audio: AudioBuffer) => {
      const skip = Math.max(0, offset - position);
      const startAt = position + skip;
      position += audio.duration;

      if (skip >= audio.duration || signal.aborted) {
        return;
      }

      const source = context.createBufferSource();
      source.buffer = audio;
      source.playbackRate.value = speed;
      source.connect(context.destination);

      if (!end) {
        log("playing", offset * 1000);
      }

      const when = Math.max(context.currentTime + (end ? 0 : 0.065), end);
      playing.set(source, when - startAt / speed);
      const ended = Promise.withResolvers<undefined>();
      last = ended.promise;
      source.addEventListener(
        "ended",
        () => {
          playing.delete(source);
          source.disconnect();
          ended.resolve(undefined);
        },
        { once: true }
      );
      source.start(when, skip);
      end = when + (audio.duration - skip) / speed;
    };

    const stop = () => {
      clip.onBuffer = undefined;
      const origin = playing.values().next().value;
      offset =
        origin === undefined
          ? position
          : Math.max(0, (context.currentTime - origin) * speed - 0.18);

      for (const source of playing.keys()) {
        source.stop();
      }
    };

    signal.addEventListener("abort", stop, { once: true });

    try {
      clip.onBuffer = schedule;

      for (const audio of clip.buffers) {
        schedule(audio);
      }

      await clip.loaded;
      signal.throwIfAborted();
      await last;
      signal.throwIfAborted();
      log("ended");
    } finally {
      if (!signal.aborted) {
        stop();
      }

      signal.removeEventListener("abort", stop);
    }
  };
};
