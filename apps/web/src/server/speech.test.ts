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

test("hands-free speech sends a PCM wave to the Italian transcription endpoint", async () => {
  const result = await speechRequest(
    requestFor("data", "audio/wav"),
    "secret",
    "voice",
    async (url, init) => {
      const form = await new Request(url, init).formData();
      const file = form.get("file");
      expect(file instanceof File && file.name).toBe("answer.wav");
      expect(form.get("model_id")).toBe("scribe_v2");
      expect(form.get("language_code")).toBe("ita");

      return Response.json({ text: "Ripeti" });
    }
  );

  expect(await result.json()).toEqual({ text: "Ripeti" });
});
