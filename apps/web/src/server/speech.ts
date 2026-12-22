const base = "https://api.elevenlabs.io/v1";

type Send = (url: string, init: RequestInit) => Promise<Response>;

const tokenFor = async (send: Send, headers: Headers) => {
  const response = await send(
    `${base}/single-use-token/realtime_scribe?max_session_duration_seconds=1800`,
    { method: "POST", headers, signal: AbortSignal.timeout(4500) }
  );

  const timing = {
    "x-voice-provider": String(response.status),
    "cache-control": "no-store",
  };

  if (!response.ok) {
    return new Response(null, { status: 502, headers: timing });
  }

  const { token }: { token: string } = await response.json();

  return Response.json({ token }, { headers: timing });
};

const george = "JBFqnCBsd6RMkjVDRZzb";
const antonio = "uScy1bXtKz8vPzfdFsFw";
const talia = "OZ0L6eISlOejga3XjDFt";

// Delivery instructions belong only in the audio request. The blank line
// marks the start of the exercise, which may have its own scenario.
const performanceText = (text: string, expressive: boolean) => {
  const clean = text.replaceAll(/[<>[\]]/gu, "").trim();
  const pause = expressive ? "[short pause]" : '<break time="0.55s" />';
  const boundary = clean.lastIndexOf("\n\n");
  const lead = boundary === -1 ? "" : clean.slice(0, boundary).trim();
  const prompt = boundary === -1 ? clean : clean.slice(boundary + 2).trim();
  const question = prompt.endsWith("?");
  const index = question ? prompt.lastIndexOf(". ") + 1 : 0;
  const setup = prompt.slice(0, index).trim();
  const line = prompt.slice(index).trim();

  return [
    lead && `${lead} ${pause}`,
    setup && `${setup} ${pause}`,
    expressive && question ? `[curious] ${line}` : line,
  ]
    .filter(Boolean)
    .join("\n");
};

const synthesize = async (
  request: Request,
  headers: Headers,
  voice: string | undefined,
  send: Send
) => {
  const text = await request.text();

  if (!text.trim() || text.length > 3000) {
    return new Response(null, { status: 400 });
  }

  const streaming = request.headers.get("x-voice-stream") === "1";
  const suffix = streaming ? "/stream?output_format=pcm_24000" : "";
  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(25_000)]);
  headers.set("content-type", "application/json");

  const generate = async (id: string, expressive: boolean) =>
    await send(`${base}/text-to-speech/${encodeURIComponent(id)}${suffix}`, {
      headers,
      signal,
      method: "POST",
      body: JSON.stringify({
        model_id: expressive ? "eleven_v3" : "eleven_flash_v2_5",
        language_code: "it",
        text: streaming ? performanceText(text, expressive) : text,
        voice_settings: streaming
          ? {
              stability: expressive ? 0.5 : 0.32,
              similarity_boost: 0.75,
              speed: 1.12,
            }
          : undefined,
      }),
    });

  const requested = request.headers.get("x-voice-profile");
  let profile = streaming ? 1 : 3;
  let rejected = 0;

  if (streaming && (requested === "2" || requested === "3")) {
    profile = Number(requested);
  }

  // Some plans cannot use community voices. Only retry explicit rejections,
  // never a timeout, rate limit or a stream that has already started.
  const attempt = async (current: number): Promise<Response> => {
    const speakers = [voice ?? antonio, talia, voice ?? george];
    const id = speakers[current - 1] ?? george;

    const result = await generate(id, current !== 3);

    if (current < 3 && [400, 401, 403, 404, 422].includes(result.status)) {
      rejected = result.status;
      await result.body?.cancel();
      signal.throwIfAborted();

      return await attempt(current + 1);
    }

    const timing = {
      "x-voice-provider": String(result.status),
      "cache-control": "no-store",
    };

    if (!result.ok) {
      return new Response(null, { status: 502, headers: timing });
    }

    return new Response(result.body, {
      headers: streaming
        ? {
            ...timing,
            "content-type": "application/octet-stream",
            "x-voice-format": "pcm_24000",
            "x-voice-profile": String(current),
            "x-voice-rejected": String(rejected),
          }
        : { ...timing, "content-type": "audio/mpeg" },
    });
  };

  return await attempt(profile);
};

export const speechRequest = async (
  request: Request,
  key: string,
  voice: string | undefined,
  send: Send = fetch
) => {
  const headers = new Headers({ "xi-api-key": key });
  const type = request.headers.get("content-type") ?? "";
  const length = Number(request.headers.get("content-length"));

  if (request.headers.get("x-voice-token") === "1") {
    return await tokenFor(send, headers);
  }

  if (!length || length > 4_000_000) {
    return new Response(null, { status: 413 });
  }

  if (type.startsWith("text/plain")) {
    return await synthesize(request, headers, voice, send);
  }

  if (!/^audio\/(?:webm|mp4|ogg|wav)(?:;|$)/u.test(type)) {
    return new Response(null, { status: 415 });
  }

  const body = new FormData();
  body.set(
    "file",
    await request.blob(),
    `answer.${type.split(";")[0]?.split("/")[1]}`
  );
  body.set("model_id", "scribe_v3");
  body.set("language_code", "ita");

  if (type === "audio/wav") {
    body.append("secondary_language_codes", "eng");
  }

  const result = await send(`${base}/speech-to-text`, {
    body,
    headers,
    method: "POST",
    signal: AbortSignal.any([request.signal, AbortSignal.timeout(25_000)]),
  });

  const timing = {
    "x-voice-provider": String(result.status),
    "cache-control": "no-store",
  };

  if (!result.ok) {
    return new Response(null, { status: 502, headers: timing });
  }

  const data: { text?: string } = await result.json();

  return Response.json({ text: data.text ?? "" }, { headers: timing });
};
