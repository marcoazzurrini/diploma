import type { LearnerEvent } from "@diploma/core";
import type { Activity } from "@diploma/flows";
import { normalizeText } from "@diploma/grading";

import { curriculum } from "../app/courses.ts";
import { VoiceError } from "./audio.ts";
import {
  commandFor,
  exactReply,
  hintKey,
  lessonFor,
  resolveTurn,
  quickCheck,
  voiceEvents,
} from "./lesson.ts";
import type { Decision, RequestData, Lesson } from "./lesson.ts";
import { unexpectedScript } from "./live.ts";
import type { Log } from "./trace.ts";

export interface Transcript {
  teacher: string;
  learner: string;
}

interface Ports {
  log: Log;
  say: (
    speech: string,
    speed: number,
    signal: AbortSignal,
    resume?: boolean
  ) => Promise<void>;
  hear: (blob: Blob, signal: AbortSignal) => Promise<string>;
  ask: (data: RequestData, signal: AbortSignal) => Promise<Decision>;
  update: (status: string, lines: Transcript, opening: string) => void;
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
  private clips: Promise<string | null>[] = [];
  private readonly recognition = new AbortController();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private closed = false;
  private pending: (() => void) | undefined;
  private last = "";
  private opening = "";
  private speaking = false;
  private interrupted = false;
  private previous = "";
  private retries = 0;
  private started = 0;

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
    this.ports.update(label, { ...this.lines }, this.opening);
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
        this.ports.log("error");
        this.ports.stop(error instanceof Error ? error : new Error("Audio"));
      }
    }
  }

  interrupt = () => {
    if (this.closed) {
      return;
    }

    this.ports.log("interrupt", Number(this.speaking));
    this.interrupted ||= this.speaking;
    this.speaking = false;
    this.request.abort();
    this.status("Ti ascolto…");
  };

  partial = (text: string) => {
    if (!this.closed && this.task) {
      this.ports.update(
        "Ti ascolto…",
        { ...this.lines, learner: text },
        this.opening
      );
    }
  };

  private readonly speak = async (
    text: string,
    signal: AbortSignal,
    resume = false
  ) => {
    this.ports.log(resume ? "resume" : "speak", text.length, 0, text);
    this.speaking = true;
    this.interrupted = false;
    this.last = text;
    this.lines.teacher = text;
    this.status("Tutor");
    await this.ports.say(text, this.speed, signal, resume);
    signal.throwIfAborted();
    this.speaking = false;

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

    this.interrupted = false;
    this.previous = this.opening;
    this.retries = 0;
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

    this.opening = lesson.opening;
    this.ports.log(
      "step",
      this.step,
      [...curriculum.topics.keys()].indexOf(task.topicId),
      task._tag === "Card" ? task.itemId : task.topicId
    );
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
    this.ports.log("advance", this.step);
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
    this.ports.log(
      "finish",
      correct === undefined ? -1 : Number(correct),
      Number(task._tag === "Card")
    );
    this.ports.finish(voiceEvents(task, correct, grader, Date.now()));
  };

  private readonly recognize = async (
    audio: Blob,
    live?: Promise<string | undefined | null>
  ) => {
    const transcript = await live;
    this.recognition.signal.throwIfAborted();

    if (transcript !== undefined && transcript !== null) {
      if (!unexpectedScript(transcript)) {
        return transcript;
      }

      this.ports.log("script-mismatch", transcript.length);
    }

    this.ports.log("fallback");
    const recovered = await this.ports.hear(audio, this.recognition.signal);

    if (unexpectedScript(recovered)) {
      this.ports.log("script-mismatch", recovered.length, 1);

      return null;
    }

    return recovered;
  };

  heard = (audio: Blob, live?: Promise<string | undefined | null>) => {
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
      this.started = performance.now();
      this.ports.log("input", Math.round(audio.size / 32));
      this.clips.push(this.recognize(audio, live));

      // If the learner continued while transcription was in flight, recover
      // both pieces in order instead of grading only the last phrase.
      const pieces = await Promise.all(this.clips);

      signal.throwIfAborted();
      this.clips = [];

      if (!this.interrupted && pieces.every((piece) => piece === null)) {
        await this.speak(
          "La trascrizione è in un’altra lingua. Puoi ripetere la risposta?",
          signal
        );

        return;
      }

      const last = pieces.at(-1) ?? "";
      await this.respond(
        commandFor(last) !== "talk" && commandFor(last) !== "noise"
          ? last
          : pieces.join(" ").trim(),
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
    this.ports.log(cmd, performance.now() - this.started, words.length, words);

    if (cmd === "talk") {
      const lesson = lessonFor(describe(task, this.step));

      if (!lesson) {
        throw new VoiceError("Lezione non disponibile.");
      }

      const text = normalizeText(words);

      if (
        this.interrupted &&
        text.length > 24 &&
        normalizeText(this.last).includes(text)
      ) {
        this.ports.log("echo");
        await this.resume(signal);

        return;
      }

      await this.answer(task, lesson, words, signal);

      return;
    }

    await this.control(task, cmd, signal);
  };

  private readonly resume = async (signal: AbortSignal) => {
    if (this.interrupted) {
      await this.speak(this.last, signal, true);
    } else if (this.fragment) {
      const { task } = this;
      const lesson = task && lessonFor(describe(task, this.step));

      if (task && lesson) {
        await this.answer(task, lesson, "", signal);
      }
    } else {
      this.status("Tocca a te");
    }
  };

  private readonly control = async (
    task: Task,
    cmd: ReturnType<typeof commandFor>,
    signal: AbortSignal
  ) => {
    if (cmd === "stop") {
      this.ports.stop();

      return;
    }

    if (cmd === "noise") {
      await this.resume(signal);

      return;
    }

    if (cmd === "wait") {
      this.status("Ti ascolto…");

      return;
    }

    this.fragment = "";

    if (cmd === "slow") {
      this.speed = 0.84;
    }

    if (cmd === "normal") {
      this.speed = 1;
    }

    if (cmd === "back" || cmd === "question") {
      this.pending = undefined;
      this.lines.learner = "";

      if (cmd === "question") {
        const question =
          lessonFor(describe(task, this.step))?.question ?? this.opening;

        this.ports.log("replay", 1);
        await this.speak(question, signal);

        return;
      }

      const current = this.last !== this.opening;

      if (!current && task._tag === "Reading" && this.step > 0) {
        this.ports.storage.setItem(this.guideKey(task), String(this.step - 1));
        this.ports.log("replay", this.step - 1);
        this.begin(task);

        return;
      }

      const replay =
        current || task._tag === "Reading"
          ? this.opening
          : this.previous || this.opening;

      this.ports.log("replay", Number(current));
      await this.speak(replay, signal);

      if (replay !== this.opening) {
        await this.speak(this.opening, signal);
      }

      return;
    }

    if (cmd === "skip" || cmd === "next") {
      await this.proceed(task, cmd === "skip", signal);

      return;
    }

    await this.speak(this.last, signal);
  };

  private readonly proceed = async (
    task: Task,
    skip: boolean,
    signal: AbortSignal
  ) => {
    if (this.pending) {
      const advance = this.pending;
      this.pending = undefined;
      advance();

      return;
    }

    if (this.interrupted && !skip) {
      await this.resume(signal);

      return;
    }

    const lesson = lessonFor(describe(task, this.step));

    if (!lesson) {
      throw new VoiceError("Lezione non disponibile.");
    }

    if (lesson.item && !skip) {
      await this.speak(lesson.question, signal);
    } else {
      this.next(task, lesson.total, undefined, "model");
    }
  };

  private readonly followUp = async (
    data: RequestData,
    signal: AbortSignal
  ) => {
    const follow = await this.ports.ask(data, signal);
    signal.throwIfAborted();
    this.fragment = "";
    this.ports.log(follow.kind);

    const useful =
      follow.kind === "discuss" &&
      follow.speech.trim().length > 0 &&
      follow.speech.length <= 700;

    await this.speak(useful ? follow.speech : this.last, signal, !useful);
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
    this.status("Ti ascolto…");

    if (this.pending) {
      await this.followUp(
        { ...input, text, history: this.history, followUp: this.last },
        signal
      );

      return;
    }

    const direct = exactReply(lesson.item, text) ?? quickCheck(lesson, text);

    if (direct) {
      this.ports.log("direct");
    }

    const decision =
      direct ??
      (await this.ports.ask({ ...input, text, history: this.history }, signal));

    signal.throwIfAborted();

    this.ports.log(
      decision.kind,
      decision.points.length,
      decision.quote.length
    );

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

    if (
      this.interrupted &&
      result.advance &&
      !direct &&
      !decision.quote.trim()
    ) {
      this.ports.log("evidence");
      await this.resume(signal);

      return;
    }

    if (result.reason) {
      this.ports.log(result.reason);
      this.retries += 1;

      if (this.interrupted) {
        await this.resume(signal);
      } else if (this.retries === 1) {
        await this.speak(result.speech, signal);
      } else {
        this.ports.log("retry", this.retries);
        await this.speak(
          "Possiamo ripartire dalla spiegazione. Di’ ripeti la domanda, oppure salta per proseguire.",
          signal
        );
      }

      return;
    }

    this.retries = 0;

    if (result.assisted) {
      this.ports.log("assisted");
    }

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
