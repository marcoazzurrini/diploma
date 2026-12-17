import { CodeRunner, isRunnable, runCheck } from "@diploma/grading";
import type { Question } from "@diploma/grading";
import { Effect } from "effect";

import { appRuntime } from "./runtime.ts";

/**
 * Whether every answer is right, by checks and by running code alone. An
 * answer nobody could judge counts as not right.
 */
export const judgeByCode = async (
  questions: readonly Question[],
  answers: readonly string[]
): Promise<boolean> => {
  const verdicts = questions.map((question, index) => {
    const { check } = question;
    const answer = answers[index] ?? "";

    return isRunnable(check) && answer.trim() !== ""
      ? CodeRunner.use((runner) => runner.judge(check, answer)).pipe(
          Effect.map((judgement) => judgement.correct),
          Effect.catch(() => Effect.succeed(false))
        )
      : Effect.succeed(runCheck(check, answer) === "right");
  });

  const right = await appRuntime().runPromise(Effect.all(verdicts));

  return right.every(Boolean);
};
