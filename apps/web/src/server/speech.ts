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

export const speechRequest = async (
  request: Request,
  key: string,
  voice: string,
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

  const speaking = type.startsWith("text/plain");
  let body: FormData | string;

  if (speaking) {
    const text = await request.text();

    if (!text.trim() || text.length > 3000) {
      return new Response(null, { status: 400 });
    }

    headers.set("content-type", "application/json");
    body = JSON.stringify({
      model_id: "eleven_flash_v2_5",
      language_code: "it",
      text,
    });
  } else {
    if (!/^audio\/(?:webm|mp4|ogg|wav)(?:;|$)/u.test(type)) {
      return new Response(null, { status: 415 });
    }

    body = new FormData();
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
  }

  const streaming = speaking && request.headers.get("x-voice-stream") === "1";
  const suffix = streaming ? "/stream?output_format=pcm_24000" : "";

  const result = await send(
    speaking
      ? `${base}/text-to-speech/${encodeURIComponent(voice)}${suffix}`
      : `${base}/speech-to-text`,
    {
      body,
      headers,
      method: "POST",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(25_000)]),
    }
  );

  const timing = {
    "x-voice-provider": String(result.status),
    "cache-control": "no-store",
  };

  if (!result.ok) {
    return new Response(null, { status: 502, headers: timing });
  }

  if (speaking) {
    return new Response(result.body, {
      headers: streaming
        ? {
            ...timing,
            "content-type": "application/octet-stream",
            "x-voice-format": "pcm_24000",
          }
        : { ...timing, "content-type": "audio/mpeg" },
    });
  }

  const data: { text?: string } = await result.json();

  return Response.json({ text: data.text ?? "" }, { headers: timing });
};
