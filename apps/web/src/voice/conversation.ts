import type { LearnerEvent } from "@diploma/core";
import type { Activity } from "@diploma/flows";
import { normalizeText } from "@diploma/grading";

import { curriculum } from "../app/courses.ts";
import { VoiceError } from "./audio.ts";
import { evidenceFor, validReply } from "./dialogue.ts";
import type { Assessment, Reply } from "./dialogue.ts";
import {
  commandFor,
  exactReply,
  hintKey,
  lessonFor,
  quickCheck,
  voiceEvents,
} from "./lesson.ts";
import type { RequestData, Lesson } from "./lesson.ts";
import { unexpectedScript } from "./live.ts";
import { VoicePlan, explanationFor, needsAnswer } from "./teaching.ts";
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
  ask: (data: RequestData, signal: AbortSignal) => Promise<Reply>;
  assess: (data: RequestData, signal: AbortSignal) => Promise<Assessment>;

  memory: (task: Task) => NonNullable<RequestData["memory"]>;
  record: (events: readonly LearnerEvent[]) => void;
  update: (status: string, lines: Transcript, opening: string) => void;
  finish: (events: readonly LearnerEvent[], plan: VoicePlan) => void;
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
  private nudge: ReturnType<typeof setTimeout> | undefined;
  private followUp = false;
  private readonly plan = new VoicePlan();
  private readonly introduced = new Set<string>();
  private readonly delayedSteps: {
    topic: string;
    step: number;
    after: number;
  }[] = [];
  private returningTo: number | undefined;
  private revisit = false;
  private reviewId = 0;

  private readonly ports: Ports;

  constructor(ports: Ports) {
    this.ports = ports;
  }

  close = () => {
    this.closed = true;
    clearTimeout(this.nudge);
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

    clearTimeout(this.nudge);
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

    if (this.pending && !this.followUp) {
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
    clearTimeout(this.nudge);
    this.history = [];
    this.followUp = false;
    this.revisit = false;
    this.returningTo = undefined;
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
    const due = this.delayedSteps.at(0);

    if (
      task._tag === "Reading" &&
      due &&
      due.topic === task.topicId &&
      due.after <= this.step
    ) {
      this.returningTo = this.step;
      this.step = due.step;
      this.delayedSteps.shift();
      this.ports.log("revisit", this.step);
    }

    const lesson = lessonFor(describe(task, this.step));

    if (!lesson) {
      this.ports.stop(new VoiceError("Questo passaggio richiede il testo."));

      return;
    }

    this.opening =
      this.returningTo === undefined ? lesson.opening : lesson.question;
    this.last = this.opening;
    this.lines.teacher = "";
    this.ports.log(
      "step",
      this.step,
      [...curriculum.topics.keys()].indexOf(task.topicId),
      task._tag === "Card" ? task.itemId : task.topicId
    );
    this.run(async (signal) => {
      if (task._tag === "Card") {
        if (this.plan.seenCard(task)) {
          this.ports.log("revisit");
        } else if (this.shouldIntroduce(task)) {
          await this.explain(task, lesson, signal, true);

          return;
        }
      }

      await this.speak(this.opening, signal);
    });
  };

  private readonly teachingKey = (task: Extract<Task, { _tag: "Card" }>) =>
    this.ports.key(`voice.taught:${task.itemId}`);

  private readonly shouldIntroduce = (
    task: Extract<Task, { _tag: "Card" }>
  ) => {
    const memory = this.ports.memory(task);

    if (
      memory === "review" ||
      this.ports.storage.getItem(this.teachingKey(task)) === "1"
    ) {
      return false;
    }

    return memory === "relearn" || !this.introduced.has(task.topicId);
  };

  private readonly explain = async (
    task: Task,
    lesson: Lesson,
    signal: AbortSignal,
    introduction = false,
    tailored?: string
  ) => {
    this.fragment = "";
    this.ports.log("teach", Number(introduction));
    const explanation = tailored ?? explanationFor(lesson);

    const line =
      introduction && explanation.startsWith("La risposta è")
        ? `${lesson.question} ${explanation}`
        : explanation;

    if (lesson.item) {
      this.ports.storage.setItem(this.aidKey(task), "1");
    }

    if (introduction) {
      this.opening = line;
    }

    this.revisit = true;
    this.pending = () => {
      this.next(task, lesson.total, undefined, "code");
    };

    await this.speak(line, signal);
  };

  private readonly advanceReading = (task: Task, total: number) => {
    if (this.returningTo !== undefined) {
      this.begin(task);

      return true;
    }

    if (this.revisit && this.step + 3 < total) {
      this.delayedSteps.push({
        topic: task.topicId,
        step: this.step,
        after: this.step + 3,
      });
      this.ports.log("defer", this.step);
    }

    if (this.step + 1 < total) {
      this.ports.storage.setItem(this.guideKey(task), String(this.step + 1));
      this.begin(task);

      return true;
    }

    this.introduced.add(task.topicId);
    this.delayedSteps.length = 0;
    this.ports.storage.removeItem(this.guideKey(task));

    return false;
  };

  private readonly next = (
    task: Task,
    total: number,
    correct: boolean | undefined,
    grader: "code" | "model"
  ) => {
    this.ports.log("advance", this.step);
    const { storage } = this.ports;

    if (task._tag === "Reading" && this.advanceReading(task, total)) {
      return;
    }

    if (task._tag === "Card") {
      if (this.revisit && !this.plan.seenCard(task)) {
        this.ports.log("defer");
        storage.setItem(this.teachingKey(task), "1");
      } else if (correct !== undefined) {
        storage.removeItem(this.teachingKey(task));
      }
    }

    this.plan.complete(task, this.revisit);
    storage.removeItem(this.aidKey(task));
    this.task = undefined;
    this.ports.log(
      "finish",
      correct === undefined ? -1 : Number(correct),
      Number(task._tag === "Card")
    );
    this.ports.finish(
      voiceEvents(task, correct, grader, Date.now()),
      this.plan
    );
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

      this.ports.log("script-mismatch", transcript.length, 0, transcript);
    }

    this.ports.log("fallback");
    const recovered = await this.ports.hear(audio, this.recognition.signal);

    if (unexpectedScript(recovered)) {
      this.ports.log("script-mismatch", recovered.length, 1, recovered);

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

      for (const piece of pieces) {
        if (piece !== null && piece) {
          this.ports.log("recognized", piece.length, 0, piece);
        }
      }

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
      this.followUp = this.pending !== undefined;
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

  // Grading can finish before or after playback. Never stall the conversation,
  // and never attach a late result to the next item or a different session.
  private readonly review = (task: Task, lesson: Lesson, text: string) => {
    const at = Date.now();
    this.reviewId += 1;
    const id = this.reviewId;
    let advanced = false;
    let correct: boolean | undefined;
    this.ports.log("answer", this.step, id);
    void this.ports
      .assess(
        {
          ...describe(task, this.step),
          mode: "assess",
          history: [],
          last: this.last,
          text,
        },
        this.recognition.signal
      )
      .then((result) => {
        if (this.closed) {
          return false;
        }

        const outcome = evidenceFor(lesson, text, result);
        this.ports.log(outcome, result.points.length, id);

        if (outcome === "correct" || outcome === "incorrect") {
          correct = outcome === "correct";

          if (!advanced && !correct && this.task === task) {
            this.revisit = true;
          }

          if (advanced) {
            if (task._tag === "Card") {
              this.ports.storage.removeItem(this.teachingKey(task));
            }

            this.ports.record(voiceEvents(task, correct, "model", at));
          }
        }

        return true;
      })
      .catch(() => {
        this.ports.log("no-credit", 0, id);
      });

    return () => {
      advanced = true;
      this.next(task, lesson.total, correct, "model");
    };
  };

  private readonly waitForMore = () => {
    this.status("Ti ascolto…");
    this.nudge = setTimeout(() => {
      this.run(async (signal) => {
        await this.speak(
          "Ti seguo. Vuoi finire il pensiero o ti do un indizio?",
          signal
        );
      });
    }, 5500);
  };

  private readonly remember = (text: string) => {
    this.history = [
      ...this.history,
      { teacher: this.last.slice(-900), learner: text.slice(-900) },
    ].slice(-4);
  };

  private readonly answer = async (
    task: Task,
    lesson: Lesson,
    words: string,
    signal: AbortSignal
  ) => {
    const text = [this.fragment, words].join(" ").trim().slice(-3500);
    this.fragment = text;
    this.lines.learner = text;
    this.status("Ti ascolto…");

    if (!this.pending && needsAnswer(text)) {
      this.ports.log("unknown");
      this.remember(text);
      await this.explain(task, lesson, signal);

      return;
    }

    // Only the original question has a safe local answer key. A follow-up
    // such as "why?" must be understood in the context in which it was asked.
    const direct =
      !this.pending &&
      !text.includes("?") &&
      (this.last === this.opening || this.last === lesson.question)
        ? (exactReply(lesson.item, text.replace(/^(?:eh|mh|uh)[, ]+/iu, "")) ??
          quickCheck(lesson, text))
        : undefined;

    if (direct) {
      this.fragment = "";
      this.ports.log("direct");
      this.ports.log(direct.kind);
      this.remember(text);
      const key = this.aidKey(task);
      const credit = this.ports.storage.getItem(key) !== "1";

      if (lesson.item) {
        this.ports.storage.setItem(key, "1");
      }

      this.revisit = !credit || direct.kind === "incorrect";
      this.pending = () => {
        this.next(
          task,
          lesson.total,
          credit && lesson.item ? direct.kind === "correct" : undefined,
          "code"
        );
      };

      await this.speak(direct.speech, signal);

      return;
    }

    const input = {
      ...describe(task, this.step),
      mode: "dialogue" as const,
      text,
      history: this.history,
      memory: this.ports.memory(task),
      last: this.last,
      interrupted: this.interrupted,
      struggles: this.retries,
    };

    const reply = await this.ports.ask(
      this.pending ? { ...input, followUp: this.last } : input,
      signal
    );

    signal.throwIfAborted();

    if (reply.move === "wait") {
      this.followUp = this.pending !== undefined;
      this.ports.log("waiting");
      this.waitForMore();

      return;
    }

    this.fragment = "";

    const valid = validReply(reply, this.last);

    const move = valid ? reply.move : "park";
    this.ports.log(
      valid ? move : "invalid",
      reply.speech.length,
      reply.speech.split("?").length - 1
    );
    this.remember(text);

    if (this.pending) {
      this.followUp = true;
      await this.speak(
        valid
          ? reply.speech
          : "Vuoi che lo spieghi con un esempio o andiamo avanti?",
        signal
      );

      return;
    }

    await this.teach(
      task,
      lesson,
      text,
      { move, speech: valid ? reply.speech : "" },
      signal
    );
  };

  private readonly teach = async (
    task: Task,
    lesson: Lesson,
    text: string,
    reply: Reply,
    signal: AbortSignal
  ) => {
    const key = this.aidKey(task);
    const { move } = reply;

    const difficulty =
      move === "hint" || move === "clarify" || move === "probe";

    if (difficulty) {
      this.retries += 1;
    }

    const park = move === "park" || (this.retries >= 2 && difficulty);

    if (park) {
      if (move !== "park") {
        this.ports.log("park");
      }

      const tailored =
        move === "park" &&
        reply.speech.length > 0 &&
        !reply.speech.includes("?")
          ? reply.speech
          : undefined;

      await this.explain(task, lesson, signal, false, tailored);

      return;
    }

    const wrap = move === "wrap";

    const assisted =
      this.ports.storage.getItem(key) === "1" || text.includes("?");

    if (lesson.item && ["hint", "explore", "wrap"].includes(move)) {
      this.ports.storage.setItem(key, "1");

      if (!wrap) {
        this.ports.log("assisted");
      }
    }

    if (wrap) {
      this.revisit = assisted;
      this.pending =
        lesson.item && !assisted
          ? this.review(task, lesson, text)
          : () => {
              this.next(task, lesson.total, undefined, "model");
            };
    }

    await this.speak(reply.speech, signal);
  };
}
