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
