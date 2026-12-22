import Anthropic, {
  APIConnectionError,
  APIError,
  RateLimitError,
} from "@anthropic-ai/sdk";
import { reserveGradingRequest } from "@diploma/db";
import {
  GRADER_SYSTEM,
  GradingRequest,
  gradingPrompt,
  readVerdicts,
  VERDICTS_JSON_SCHEMA,
} from "@diploma/grading";
import type { Judgement } from "@diploma/grading";
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { env } from "cloudflare:workers";
import { Schema } from "effect";

import { userIdOf } from "../server/auth.ts";

const DEFAULT_MODEL = "claude-opus-5-5";

/** The browser gives up after ten seconds, so the request must not outlive that. */
const TIMEOUT_MS = 9000;

export type GradeReply =
  | { readonly _tag: "Graded"; readonly judgements: readonly Judgement[] }
  | { readonly _tag: "Unavailable"; readonly reason: string };

const unavailable = (reason: string): GradeReply => ({
  _tag: "Unavailable",
  reason,
});

const decodeRequest = Schema.decodeUnknownSync(GradingRequest);

const ask = async (
  apiKey: string,
  request: GradingRequest
): Promise<GradeReply> => {
  const client = new Anthropic({ apiKey, maxRetries: 0, timeout: TIMEOUT_MS });

  // Grading is a short judgement against a rubric, so low effort is enough.
  // If the model declines a request, the API retries it on a fallback model.
  const response = await client.beta.messages.create({
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    max_tokens: 4000,
    messages: [{ content: gradingPrompt(request), role: "user" }],
    model: env.GRADER_MODEL ?? DEFAULT_MODEL,
    output_config: {
      effort: "low",
      format: { schema: VERDICTS_JSON_SCHEMA, type: "json_schema" },
    },
    system: GRADER_SYSTEM,
  });

  if (response.stop_reason !== "end_turn") {
    return unavailable(response.stop_reason ?? "no stop reason");
  }

  const text = response.content.flatMap((block) =>
    block.type === "text" ? [block.text] : []
  );

  const judgements = readVerdicts(request, text.join(""));

  return judgements === undefined
    ? unavailable("unreadable reply")
    : { _tag: "Graded", judgements };
};

/**
 * Grades the answers that code cannot judge. It never throws to the browser:
 * any failure comes back as `Unavailable`, and the learner marks the answer.
 */
export const gradeAnswers = createServerFn({ method: "POST" })
  .validator((data: GradingRequest) => decodeRequest(data))
  .handler(async ({ data }): Promise<GradeReply> => {
    // Grading spends money, so only a signed-in learner may ask for it.
    const owner = await userIdOf(getRequest());

    if (owner === undefined) {
      return unavailable("not signed in");
    }

    const apiKey = env.ANTHROPIC_API_KEY;

    if (apiKey === undefined || apiKey === "") {
      return unavailable("no API key");
    }

    try {
      if (data.asked.length > 25 || JSON.stringify(data).length > 64_000) {
        return unavailable("request too large");
      }

      const limit = Number(env.GRADER_DAILY_LIMIT ?? 100);

      if (!Number.isSafeInteger(limit) || limit < 1) {
        return unavailable("grading disabled");
      }

      const usage = await env.DB.prepare(reserveGradingRequest)
        .bind(owner, limit)
        .first();

      if (usage === null) {
        return unavailable("daily limit");
      }

      return await ask(apiKey, data);
    } catch (error) {
      if (error instanceof RateLimitError) {
        return unavailable("rate limited");
      }

      if (error instanceof APIConnectionError) {
        return unavailable("connection failed");
      }

      if (error instanceof APIError) {
        return unavailable(`API error ${error.status ?? ""}`);
      }

      return unavailable("unexpected error");
    }
  });
