import type { Verdict } from "@diploma/flows";
import { answerFlow } from "@diploma/flows";
import type { Question } from "@diploma/grading";
import { createEffectActor, send, snapshots } from "@xstate/effect";
import { Effect, Fiber, Stream } from "effect";
import { useCallback, useEffect, useRef, useState } from "react";
import type { EventFrom, SnapshotFrom } from "xstate";

import { appRuntime } from "./runtime.ts";

export type FlowSnapshot = SnapshotFrom<typeof answerFlow>;

export type FlowEvent = EventFrom<typeof answerFlow>;

type FlowActor = Effect.Success<
  ReturnType<typeof createEffectActor<typeof answerFlow>>
>;

/**
 * Starts an answer flow inside the app's Effect runtime, which gives it the
 * grader and its clock. Returns a function that stops it.
 */
const runFlow = (
  questions: readonly Question[],
  previous: Verdict | undefined,
  onActor: (actor: FlowActor | undefined) => void,
  onSnapshot: (snapshot: FlowSnapshot) => void
) => {
  const runtime = appRuntime();

  const fiber = runtime.runFork(
    Effect.scoped(
      Effect.gen(function* () {
        const actor = yield* createEffectActor(answerFlow, {
          input: { questions },
        });

        onActor(actor);

        if (previous) {
          yield* send(actor, { type: "RESTORE", ...previous });
        }

        yield* Stream.runForEach(snapshots(actor), (next) =>
          Effect.sync(() => {
            onSnapshot(next);
          })
        );
      })
    )
  );

  return () => {
    onActor(undefined);
    runtime.runFork(Fiber.interrupt(fiber));
  };
};

/**
 * Runs one answer flow for the given questions and mirrors its state into
 * React. The questions must keep their identity for the life of the task.
 */
export const useAnswerFlow = (
  questions: readonly Question[],
  saved?: Verdict
) => {
  const initial = useRef(saved);
  const [snapshot, setSnapshot] = useState<FlowSnapshot>();
  const actorRef = useRef<FlowActor>(undefined);

  useEffect(
    () =>
      runFlow(
        questions,
        initial.current,
        (actor) => {
          actorRef.current = actor;
        },
        setSnapshot
      ),
    [questions]
  );

  const dispatch = useCallback((event: FlowEvent) => {
    const actor = actorRef.current;

    if (actor !== undefined) {
      appRuntime().runFork(send(actor, event));
    }
  }, []);

  return { dispatch, snapshot };
};
