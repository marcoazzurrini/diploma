import { expect, test } from "bun:test";

import { speechRequest } from "./speech.ts";

const requestFor = (body: string, type: string) =>
  new Request("https://example.test/api/speech", {
    method: "POST",
    body,
    headers: { "content-type": type, "content-length": String(body.length) },
  });

test("speech uses the configured voice and keeps the key server side", async () => {
  const response = await speechRequest(
    requestFor("Ciao", "text/plain"),
    "secret",
    "voice",
    async (url, init) => {
      expect(url).toEndWith("/text-to-speech/voice");
      expect(new Headers(init?.headers).get("xi-api-key")).toBe("secret");
      expect(await new Request(url, init).text()).toContain(
        "eleven_flash_v2_5"
      );

      return new Response("audio");
    }
  );

  expect(await response.text()).toBe("audio");
});

test("dictation sends Italian speech and returns only editable text", async () => {
  const response = await speechRequest(
    requestFor("audio", "audio/webm;codecs=opus"),
    "secret",
    "voice",
    async (url, init) => {
      expect(url).toEndWith("/speech-to-text");
      const data = await new Request(url, init).formData();

      expect(data.get("model_id")).toBe("scribe_v3");
      expect(data.get("language_code")).toBe("ita");

      return Response.json({ text: "La borghesia", other: "private" });
    }
  );

  expect(await response.json()).toEqual({ text: "La borghesia" });
});

test("unexpected input is rejected before contacting the provider", async () => {
  const response = await speechRequest(
    requestFor("bad", "application/json"),
    "secret",
    "voice",
    () => {
      throw new Error("unexpected request");
    }
  );

  expect(response.status).toBe(415);
});

test("hands-free fallback limits recognition to Italian and English", async () => {
  const result = await speechRequest(
    requestFor("data", "audio/wav"),
    "secret",
    "voice",
    async (url, init) => {
      const form = await new Request(url, init).formData();
      const file = form.get("file");
      expect(file instanceof File && file.name).toBe("answer.wav");
      expect(form.get("model_id")).toBe("scribe_v3");
      expect(form.get("language_code")).toBe("ita");
      expect(form.getAll("secondary_language_codes")).toEqual(["eng"]);

      return Response.json({ text: "Ripeti" });
    }
  );

  expect(await result.json()).toEqual({ text: "Ripeti" });
});

test("a realtime connection receives a limited single-use token and no credentials", async () => {
  const request = requestFor("", "text/plain");
  request.headers.set("x-voice-token", "1");

  const result = await speechRequest(
    request,
    "private",
    "voice",
    async (url, init) => {
      expect(url).toEndWith(
        "/single-use-token/realtime_scribe?max_session_duration_seconds=1800"
      );
      expect(new Headers(init.headers).get("xi-api-key")).toBe("private");

      return await Promise.resolve(
        Response.json({ token: "once", private: "secret" })
      );
    }
  );

  expect(result.headers.get("cache-control")).toBe("no-store");
  expect(await result.json()).toEqual({ token: "once" });
});

test("the tutor forwards PCM chunks without waiting for the end of the utterance", async () => {
  const request = requestFor("Ciao", "text/plain");
  request.headers.set("x-voice-stream", "1");

  const result = await speechRequest(
    request,
    "private",
    "voice",
    async (url) => {
      expect(url).toEndWith("/voice/stream?output_format=pcm_24000");

      return await Promise.resolve(new Response("audio"));
    }
  );

  expect(result.headers.get("x-voice-format")).toBe("pcm_24000");
  expect(await result.text()).toBe("audio");
});

test("the spoken lesson cues the question separately from the example in one Italian stream", async () => {
  const text =
    "La fiducia nel progresso.\n\nImmagina un medico. Come si chiama questa corrente?";

  const request = requestFor(text, "text/plain");
  request.headers.set("x-voice-stream", "1");

  const result = await speechRequest(
    request,
    "key",
    undefined,
    async (url, init) => {
      expect(url).toContain("/uScy1bXtKz8vPzfdFsFw/stream?");
      expect(await new Request(url, init).json()).toMatchObject({
        model_id: "eleven_v3",
        voice_settings: { speed: 1.12 },
        language_code: "it",
        text: "La fiducia nel progresso. [short pause]\nImmagina un medico. [short pause]\n[curious] Come si chiama questa corrente?",
      });

      return new Response("pcm");
    }
  );

  expect(result.headers.get("x-voice-profile")).toBe("1");
});

test("restricted community voices fall back once and subsequent turns keep the same speaker", async () => {
  const urls: string[] = [];

  const play = async (profile: string) => {
    const request = requestFor("Chi vota?", "text/plain");
    request.headers.set("x-voice-stream", "1");
    request.headers.set("x-voice-profile", profile);

    return await speechRequest(request, "key", undefined, async (url, init) => {
      urls.push(url);
      expect(await new Request(url, init).json()).toMatchObject({
        text: "[curious] Chi vota?",
      });

      return new Response("pcm", { status: urls.length === 1 ? 403 : 200 });
    });
  };

  const result = await play("unexpected");
  expect(result.headers.get("x-voice-rejected")).toBe("403");
  const selected = result.headers.get("x-voice-profile") ?? "";
  expect(selected).toBe("2");
  await play(selected);
  expect(urls).toHaveLength(3);
  expect(urls[2]).toBe(urls[1]);
});

test("a rate limit does not cause a second synthesis request", async () => {
  const request = requestFor("Ciao", "text/plain");
  request.headers.set("x-voice-stream", "1");
  let calls = 0;

  const response = await speechRequest(request, "key", undefined, async () => {
    calls += 1;

    return await Promise.resolve(new Response(null, { status: 429 }));
  });

  expect(calls).toBe(1);
  expect(response.status).toBe(502);
});

test("the Flash fallback uses a timed break without speaking v3 stage directions", async () => {
  const request = requestFor("Un esempio.\n\nChi vota?", "text/plain");
  request.headers.set("x-voice-stream", "1");
  let calls = 0;

  const result = await speechRequest(
    request,
    "key",
    undefined,
    async (url, init) => {
      calls += 1;

      if (calls < 3) {
        return new Response(null, { status: 404 });
      }

      expect(await new Request(url, init).json()).toMatchObject({
        model_id: "eleven_flash_v2_5",
        text: 'Un esempio. <break time="0.55s" />\nChi vota?',
      });

      return new Response("pcm");
    }
  );

  expect(result.headers.get("x-voice-profile")).toBe("3");
});
