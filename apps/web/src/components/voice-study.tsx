import type { LearnerEvent } from "@diploma/core";
import type { Activity } from "@diploma/flows";
import { Button, Text } from "@diploma/ui";
import * as stylex from "@stylexjs/stylex";
import { Headphones, Mic, Square } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

import { ownerId, ownerKey } from "../app/account.ts";
import { readLearner, recordMany } from "../app/learner.ts";
import {
  askTutor,
  assessAnswer,
  microphone,
  playerFor,
  transcribe,
  VoiceError,
} from "../voice/audio.ts";
import { Conversation } from "../voice/conversation.ts";
import { voiceTrace } from "../voice/trace.ts";
import type { Trace } from "../voice/trace.ts";
import { study } from "./study.stylex.ts";

interface Props {
  activity: Extract<Activity, { _tag: "Reading" | "Card" }>;
  upcoming: Props["activity"] | undefined;
  title: string;
  finish: (events: readonly LearnerEvent[]) => void;
  children: ReactNode;
}

const message = (error: Error) => {
  if (error instanceof VoiceError) {
    return error.message;
  }

  if (error instanceof DOMException && error.name === "NotAllowedError") {
    return "Consenti l’accesso al microfono per conversare.";
  }

  return "Audio interrotto. Riprova o continua con il testo.";
};

const styles = stylex.create({
  launch: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
    marginBlockEnd: 20,
    maxWidth: "54rem",
    width: "100%",
  },
  passage: { whiteSpace: "pre-line" },
  indicator: { display: "flex", gap: 10, alignItems: "center" },
});

export const VoiceStudy = ({
  activity,
  upcoming,
  title,
  finish,
  children,
}: Props) => {
  const [view, setView] = useState({
    status: "",
    teacher: "",
    learner: "",
    opening: "",
  });

  const [share, setShare] = useState(false);
  const [error, setError] = useState("");
  const [diagnostic, setDiagnostic] = useState<Trace>();
  const dispose = useRef<(() => void) | undefined>(undefined);
  const current = useRef({ activity, upcoming, finish });
  const active = useRef<Conversation | undefined>(undefined);

  useLayoutEffect(() => {
    current.current = { activity, upcoming, finish };
  }, [activity, upcoming, finish]);

  useLayoutEffect(() => {
    active.current?.begin(activity);
  }, [activity]);
  useLayoutEffect(
    () => () => {
      dispose.current?.();
    },
    []
  );

  const stop = (reason?: Error) => {
    dispose.current?.();
    setView({ status: "", teacher: "", learner: "", opening: "" });
    setError(reason ? message(reason) : "");
  };

  const start = async () => {
    dispose.current?.();
    setError("");
    setView({
      status: "Preparo il microfono…",
      teacher: "",
      learner: "",
      opening: "",
    });
    const trace = voiceTrace(share ? ownerId() : undefined);
    setShare(false);
    setDiagnostic(trace);
    const { log } = trace;
    const controller = new AbortController();
    const { signal } = controller;

    const fail = (reason?: Error) => {
      if (!signal.aborted) {
        if (reason) {
          log("failed");
        }

        stop(reason);
      }
    };

    try {
      const context = new AudioContext();

      const session = new Conversation({
        log,
        ask: askTutor(log),
        assess: assessAnswer(log),
        upcoming: () => current.current.upcoming,
        record: recordMany,
        memory: (task) => {
          const learner = readLearner();

          if (task._tag === "Card" && learner.status === "ready") {
            const reviews = learner.state.items.get(task.itemId)?.memory
              ?.reviews;

            if (reviews && reviews.length > 0) {
              return reviews.at(-1)?.rating === "again" ? "relearn" : "review";
            }
          }

          return "new";
        },
        hear: transcribe(log),
        key: ownerKey,
        storage: localStorage,
        say: playerFor(context, log, signal),
        update: (status, lines, opening) => {
          setView({ status, ...lines, opening });
        },
        stop: fail,
        finish: (events) => {
          current.current.finish(events);
        },
      });

      dispose.current = () => {
        active.current = undefined;
        trace.close();
        session.close();
        controller.abort();
        void context.close();
        dispose.current = undefined;
      };

      document.addEventListener(
        "visibilitychange",
        () => {
          log(document.hidden ? "hidden" : "visible");
        },
        { signal }
      );
      globalThis.addEventListener(
        "pagehide",
        () => {
          fail();
        },
        { signal }
      );
      await context.resume();
      await microphone(
        context,
        {
          heard: session.heard,
          interrupt: session.interrupt,
          fail,
          partial: session.partial,
          log,
        },
        signal
      );

      if (!signal.aborted) {
        active.current = session;
        session.begin(current.current.activity);
      }
    } catch (error_) {
      fail(error_ instanceof Error ? error_ : new Error("Audio"));
    }
  };

  const live = Boolean(view.status);
  useEffect(() => {
    let lock: WakeLockSentinel | undefined;
    let closed = false;

    const wake = async () => {
      if (document.hidden || closed) {
        return;
      }

      let handle: WakeLockSentinel;

      try {
        handle = await navigator.wakeLock.request("screen");
      } catch {
        return;
      }

      if (closed) {
        await handle.release();
      } else {
        lock = handle;
      }
    };

    const visible = () => {
      void wake();
    };

    if (live && "wakeLock" in navigator) {
      visible();
      document.addEventListener("visibilitychange", visible);
    }

    return () => {
      closed = true;
      document.removeEventListener("visibilitychange", visible);
      void lock?.release();
    };
  }, [live]);

  if (!view.status) {
    return (
      <>
        <div {...stylex.props(styles.launch)}>
          <Button
            onClick={() => {
              void start();
            }}
          >
            <Headphones size={18} aria-hidden />
            Studia a voce
          </Button>
          <label {...stylex.props(styles.indicator)}>
            <input
              type="checkbox"
              checked={share}
              onChange={(event) => {
                setShare(event.currentTarget.checked);
              }}
            />
            <Text variant="small">
              Condividi il dialogo di questa sessione con chi gestisce Diploma
              per la diagnostica. Solo testo, 7 giorni.
            </Text>
          </label>
          {diagnostic && (
            <details>
              <summary>Diagnostica vocale</summary>
              <Text variant="small">Sessione {diagnostic.id}</Text>
              <Button
                variant="ghost"
                onClick={() => {
                  diagnostic.download();
                }}
              >
                Scarica registro con trascrizioni
              </Button>
            </details>
          )}
          {error && <output>{error}</output>}
        </div>
        {children}
      </>
    );
  }

  return (
    <section aria-label="Conversazione" {...stylex.props(study.column)}>
      <div {...stylex.props(study.heading)}>
        <output {...stylex.props(styles.indicator)}>
          <Mic size={20} aria-hidden />
          {view.status}
        </output>
        <Button
          onClick={() => {
            stop();
          }}
        >
          <Square size={16} aria-hidden />
          Torna al testo
        </Button>
      </div>
      <Text as="h1" variant="h2" style={study.title}>
        {title}
      </Text>
      {view.teacher && (
        <Text variant="lesson" style={styles.passage}>
          {view.teacher}
        </Text>
      )}
      {view.opening &&
        view.teacher !== view.opening &&
        !view.opening.endsWith(view.teacher) && (
          <details>
            <summary>Domanda di partenza</summary>
            <Text variant="body" style={styles.passage}>
              {view.opening}
            </Text>
          </details>
        )}
      {view.learner && (
        <div {...stylex.props(study.divider)}>
          <Text variant="body">Tu · {view.learner}</Text>
        </div>
      )}
      <Text variant="small">
        Puoi interrompermi, chiedere un esempio o dire “ripeti la domanda”,
        “continua” o “pausa”.
        {diagnostic?.shared === true && " · Trascrizione condivisa"}
      </Text>
    </section>
  );
};
