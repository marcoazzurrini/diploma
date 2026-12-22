import type { LearnerEvent } from "@diploma/core";
import type { Activity } from "@diploma/flows";

import { VoiceError } from "./audio.ts";
import {
  commandFor,
  exactReply,
  hintKey,
  lessonFor,
  resolveTurn,
  voiceEvents,
} from "./lesson.ts";
import type { Decision, RequestData, Lesson } from "./lesson.ts";

export interface Transcript {
  teacher: string;
  learner: string;
}

interface Ports {
  say: (speech: string, speed: number, signal: AbortSignal) => Promise<void>;
  hear: (blob: Blob, signal: AbortSignal) => Promise<string>;
  ask: (data: RequestData, signal: AbortSignal) => Promise<Decision>;
  update: (status: string, lines: Transcript) => void;
  finish: (events: readonly LearnerEvent[]) => void;
  stop: (error?: Error) => void;
  storage: Pick<Storage, "getItem" | "setItem" | "removeItem">;
  key: (name: string) => string;
}

type Task = Extract<Activity, { _tag: "Reading" | "Card" }>;

const describe = (task: Task, step: number) =>
  task._tag === "Card"
    ? { topicId: task.topicId, step, itemId: task.itemId }
    : { topicId: task.topicId, step };

// One microphone spans many activities. A new utterance invalidates pending
// transcription, reasoning and playback, even for transports ignoring abort.
export class Conversation {
  private request = new AbortController();
  private task: Task | undefined;
  private step = 0;
  private history: Transcript[] = [];
  private readonly lines = { teacher: "", learner: "" };
  private speed = 1;
  private fragment = "";
  private clips: Promise<string>[] = [];
  private readonly recognition = new AbortController();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private closed = false;
  private pending: (() => void) | undefined;
  private last = "";
  private readonly ports: Ports;

  constructor(ports: Ports) {
    this.ports = ports;
  }

  close = () => {
    this.closed = true;
    this.recognition.abort();
    clearTimeout(this.timer);
    this.request.abort();
  };

  private readonly status = (label: string) => {
    this.ports.update(label, { ...this.lines });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.ports.stop(
        new VoiceError("Conversazione in pausa. Riprendi quando vuoi.")
      );
    }, 110_000);
  };

  private readonly run = (action: (signal: AbortSignal) => Promise<void>) => {
    if (this.closed) {
      return;
    }

    this.request.abort();
    this.request = new AbortController();
    const { signal } = this.request;
    void this.perform(action, signal);
  };

  private async perform(
    action: (signal: AbortSignal) => Promise<void>,
    signal: AbortSignal
  ) {
    try {
      await action(signal);
    } catch (error) {
      if (!signal.aborted) {
        this.ports.stop(error instanceof Error ? error : new Error("Audio"));
      }
    }
  }

  interrupt = () => {
    if (this.closed) {
      return;
    }

    this.request.abort();
    this.status("Ti ascolto…");
  };

  private readonly speak = async (text: string, signal: AbortSignal) => {
    this.last = text;
    this.lines.teacher = text;
    this.status("Tutor");
    await this.ports.say(text, this.speed, signal);
    signal.throwIfAborted();

    if (this.pending) {
      const advance = this.pending;
      this.pending = undefined;
      advance();
    } else {
      this.status("Tocca a te");
    }
  };

  private readonly guideKey = (task: Task) =>
    this.ports.key(`guide.v2:${task.topicId}`);
  private readonly aidKey = (task: Task) =>
    this.ports.key(
      task._tag === "Card"
        ? hintKey(task.itemId)
        : `voice.lesson:${task.topicId}`
    );

  begin = (task: Task) => {
    if (this.closed) {
      return;
    }

    this.task = task;
    this.pending = undefined;
    this.fragment = "";
    this.lines.learner = "";
    this.clips = [];

    const stored =
      task._tag === "Reading"
        ? Number(this.ports.storage.getItem(this.guideKey(task)))
        : 0;

    this.step = lessonFor(describe(task, stored)) ? stored : 0;
    const lesson = lessonFor(describe(task, this.step));

    if (!lesson) {
      this.ports.stop(new VoiceError("Questo passaggio richiede il testo."));

      return;
    }

    this.run(async (signal) => {
      await this.speak(lesson.opening, signal);
    });
  };

  private readonly next = (
    task: Task,
    total: number,
    correct: boolean | undefined,
    grader: "code" | "model"
  ) => {
    const { storage } = this.ports;

    if (task._tag === "Reading" && this.step + 1 < total) {
      storage.setItem(this.guideKey(task), String(this.step + 1));
      this.begin(task);

      return;
    }

    if (task._tag === "Reading") {
      storage.removeItem(this.guideKey(task));
    }

    storage.removeItem(this.aidKey(task));
    this.task = undefined;
    this.ports.finish(voiceEvents(task, correct, grader, Date.now()));
  };

  heard = (audio: Blob) => {
    if (!this.task || this.closed) {
      return;
    }

    if (this.clips.length >= 4) {
      this.ports.stop(
        new VoiceError("Troppi interventi sovrapposti. Riproviamo.")
      );

      return;
    }

    this.run(async (signal) => {
      this.status("Trascrivo…");
      this.clips.push(this.ports.hear(audio, this.recognition.signal));

      // If the learner continued while transcription was in flight, recover
      // both pieces in order instead of grading only the last phrase.
      const pieces = await Promise.all(this.clips);

      signal.throwIfAborted();
      this.clips = [];
      const last = pieces.at(-1) ?? "";
      await this.respond(
        commandFor(last) === "stop" ? last : pieces.join(" ").trim(),
        signal
      );
    });
  };

  private readonly respond = async (words: string, signal: AbortSignal) => {
    const { task } = this;

    if (!task) {
      return;
    }

    const cmd = commandFor(words);

    if (cmd === "stop") {
      this.ports.stop();

      return;
    }

    if (cmd === "wait") {
      this.status("Ti ascolto…");

      return;
    }

    if (cmd === "slow") {
      this.speed = 0.84;
    }

    if (cmd === "normal") {
      this.speed = 1;
    }

    if (
      cmd === "slow" ||
      cmd === "normal" ||
      cmd === "repeat" ||
      (this.pending && cmd === "next")
    ) {
      await this.speak(this.last, signal);

      return;
    }

    const input = describe(task, this.step);
    const lesson = lessonFor(input);

    if (!lesson) {
      throw new VoiceError("Lezione non disponibile.");
    }

    if (cmd === "next") {
      this.fragment = "";

      if (lesson.item && !/salta|prossima|passo/iu.test(words)) {
        await this.speak(lesson.question, signal);
      } else {
        this.next(task, lesson.total, undefined, "model");
      }

      return;
    }

    await this.answer(task, lesson, words, signal);
  };

  private readonly answer = async (
    task: Task,
    lesson: Lesson,
    words: string,
    signal: AbortSignal
  ) => {
    const input = describe(task, this.step);
    const text = [this.fragment, words].join(" ").trim().slice(-3500);
    this.fragment = text;
    this.lines.learner = text;
    this.status("Ci penso…");

    if (this.pending) {
      const follow = await this.ports.ask(
        { ...input, text, history: this.history, followUp: this.last },
        signal
      );

      signal.throwIfAborted();
      this.fragment = "";
      await this.speak(
        follow.kind === "discuss" &&
          follow.speech.trim() &&
          follow.speech.length <= 700
          ? follow.speech
          : this.last,
        signal
      );

      return;
    }

    const direct = exactReply(lesson.item, text);

    const decision =
      direct ??
      (await this.ports.ask({ ...input, text, history: this.history }, signal));

    signal.throwIfAborted();

    if (decision.kind === "unfinished") {
      this.status("Ti ascolto…");

      return;
    }

    this.fragment = "";
    const key = this.aidKey(task);

    const result = resolveTurn(
      lesson,
      text,
      decision,
      this.ports.storage.getItem(key) === "1"
    );

    // If playback is interrupted after revealing the answer, a switch to
    // text (or reload) must not turn it into an independent success.
    if ((result.assisted || result.advance) && lesson.item) {
      this.ports.storage.setItem(key, "1");
    }

    this.history = [
      ...this.history,
      { teacher: this.lines.teacher, learner: text.slice(-900) },
    ].slice(-4);

    if (result.advance) {
      this.pending = () => {
        this.next(
          task,
          lesson.total,
          result.correct,
          direct ? "code" : "model"
        );
      };
    }

    await this.speak(result.speech, signal);
  };
}
