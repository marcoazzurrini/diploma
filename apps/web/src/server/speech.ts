export const speechRequest = async (
  request: Request,
  key: string,
  voice: string,
  send: (url: string, init: RequestInit) => Promise<Response> = fetch
) => {
  const headers = new Headers({ "xi-api-key": key });
  const base = "https://api.elevenlabs.io/v1";
  const type = request.headers.get("content-type") ?? "";
  const length = Number(request.headers.get("content-length"));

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
    if (!/^audio\/(?:webm|mp4|ogg)(?:;|$)/u.test(type)) {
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
  }

  const result = await send(
    speaking
      ? `${base}/text-to-speech/${encodeURIComponent(voice)}`
      : `${base}/speech-to-text`,
    {
      body,
      headers,
      method: "POST",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(25_000)]),
    }
  );

  if (!result.ok) {
    return new Response(null, { status: 502 });
  }

  if (speaking) {
    return new Response(result.body, {
      headers: { "cache-control": "no-store", "content-type": "audio/mpeg" },
    });
  }

  const data: { text?: string } = await result.json();

  return Response.json(
    { text: data.text ?? "" },
    { headers: { "cache-control": "no-store" } }
  );
};
