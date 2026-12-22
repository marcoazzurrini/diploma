import { Button } from "@diploma/ui";
import { color, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { Volume2, Square, Hourglass } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const styles = stylex.create({
  player: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" },
  speaker: {
    backgroundColor: {
      default: color.bgActive,
      "@media (hover: hover) and (pointer: fine)": {
        ":hover": color.accentSubtle,
      },
      ":active": color.bgHover,
    },
    color: color.fg,
    borderStyle: "none",
    borderRadius: radius.full,
    cursor: "pointer",
    inlineSize: 48,
    blockSize: 48,
    display: "grid",
    placeItems: "center",
    outlineStyle: { default: null, ":focus-visible": "solid" },
    outlineOffset: 3,
    outlineColor: color.accentText,
  },
});

export const Speech = ({
  text,
  write,
}: {
  readonly text: string;
  readonly write?: (value: string) => void;
}) => {
  const [status, setStatus] = useState("");
  const [message, setMessage] = useState("");
  const pending = useRef<AbortController | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);

  const stop = useCallback(() => {
    pending.current?.abort();
    pending.current = null;
    recorder.current = null;
    setStatus("");
  }, []);

  useEffect(() => {
    const hide = () => {
      if (document.hidden) {
        stop();
      }
    };

    document.addEventListener("visibilitychange", hide);

    return () => {
      document.removeEventListener("visibilitychange", hide);
      pending.current?.abort();
    };
  }, [stop]);

  const run = async (record: boolean) => {
    stop();
    setMessage("");
    const controller = new AbortController();
    pending.current = controller;
    const { signal } = controller;
    setStatus(record ? "Microfono…" : "Preparazione…");

    const perform = async () => {
      let body: Blob | string = text;

      if (record) {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });

        const close = () => {
          for (const track of stream.getTracks()) {
            track.stop();
          }
        };

        if (signal.aborted) {
          close();

          return;
        }

        signal.addEventListener("abort", close);

        const captureAudio = async () => {
          const mic = new MediaRecorder(stream);
          recorder.current = mic;
          setStatus("In ascolto");
          const capture = Promise.withResolvers<Blob>();
          const chunks: Blob[] = [];
          mic.addEventListener("dataavailable", (event) => {
            chunks.push(event.data);
          });
          mic.addEventListener("error", capture.reject);
          mic.addEventListener("stop", () => {
            capture.resolve(new Blob(chunks, { type: mic.mimeType }));
          });
          mic.start();

          const timer = setTimeout(() => {
            if (mic.state === "recording") {
              mic.stop();
            }
          }, 60_000);

          mic.addEventListener("stop", () => {
            clearTimeout(timer);
          });

          return await capture.promise;
        };

        body = await captureAudio().finally(close);

        if (signal.aborted) {
          return;
        }

        recorder.current = null;
        setStatus("Trascrizione…");
      }

      const response = await fetch("/api/speech", {
        body,
        headers: { "x-diploma-speech": "1" },
        method: "POST",
        signal,
      });

      if (!response.ok) {
        setMessage(
          response.status === 503
            ? "Voce non configurata. Puoi continuare con il testo."
            : "Audio non disponibile. Riprova o continua con il testo."
        );

        return;
      }

      if (record) {
        const data: { text: string } = await response.json();

        if (!signal.aborted && data.text.trim()) {
          write?.(data.text.trim());
        }

        setMessage(
          data.text.trim()
            ? "Controlla la trascrizione prima di inviare."
            : "Non ho sentito la risposta. Riprova."
        );
      } else {
        const url = URL.createObjectURL(await response.blob());

        if (signal.aborted) {
          URL.revokeObjectURL(url);

          return;
        }

        const player = new Audio(url);

        const release = () => {
          player.pause();
          URL.revokeObjectURL(url);
        };

        signal.addEventListener("abort", release);
        setStatus("Riproduzione");
        const playback = Promise.withResolvers<undefined>();
        player.addEventListener("ended", () => {
          playback.resolve(undefined);
        });
        player.addEventListener("error", playback.reject);
        signal.addEventListener("abort", () => {
          playback.resolve(undefined);
        });
        player.play().catch(playback.reject);
        await playback.promise.finally(release);
      }
    };

    await perform()
      .catch(() => {
        if (!signal.aborted) {
          setMessage("Audio non disponibile. Puoi continuare con il testo.");
        }
      })
      .finally(() => {
        if (!signal.aborted) {
          stop();
        }
      });
  };

  const preparing = status === "Preparazione…";
  const playing = status === "Riproduzione";
  const label = preparing ? "Annulla preparazione audio" : "Interrompi audio";
  const action = status ? label : "Ascolta";

  return (
    <div {...stylex.props(styles.player)}>
      {status && !playing && !preparing ? (
        <>
          <output>{status}</output>
          {status === "In ascolto" && (
            <Button onClick={() => recorder.current?.stop()}>Trascrivi</Button>
          )}
          <Button onClick={stop}>Annulla</Button>
        </>
      ) : (
        <>
          <button
            type="button"
            aria-label={action}
            title={action}
            {...stylex.props(styles.speaker)}
            onClick={() => {
              if (status) {
                stop();
              } else {
                void run(false);
              }
            }}
          >
            {preparing && <Hourglass aria-hidden size={22} />}
            {playing && <Square aria-hidden size={19} fill="currentColor" />}
            {!status && <Volume2 aria-hidden size={24} />}
          </button>
          {write && !status && (
            <Button
              variant="ghost"
              onClick={() => {
                void run(true);
              }}
            >
              <span title="Dettatura via ElevenLabs">Detta</span>
            </Button>
          )}
        </>
      )}
      {message && <output>{message}</output>}
    </div>
  );
};
