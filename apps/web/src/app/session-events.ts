import { AnswerId } from "@diploma/core";
import type { LearnerEvent } from "@diploma/core";
import { MisconceptionId } from "@diploma/course-format";
import type { Item, Misconception, Problem } from "@diploma/course-format";
import { isRight } from "@diploma/flows";
import type { Activity, FlowOutput } from "@diploma/flows";
import type { Question } from "@diploma/grading";

type QuestionDraft = { -readonly [Key in keyof Question]: Question[Key] };

/** The one question of a knowledge item. An explanation counts as a long answer. */
export const questionsOfItem = (item: Item): readonly Question[] => {
  const question: QuestionDraft = {
    expected: item.answer,
    id: item.id,
    long: item.kind === "explain",
    prompt: item.prompt,
  };

  if (item.check !== undefined) {
    question.check = item.check;
  }

  if (item.rubric !== undefined) {
    question.rubric = item.rubric;
  }

  return [question];
};

/**
 * One question per graded step of a problem. Each carries the misconceptions
 * of the problem's topic, so a wrong answer can be matched to one of them.
 */
export const questionsOfProblem = (
  problem: Problem,
  misconceptions: readonly Misconception[]
): readonly Question[] =>
  problem.steps.map((step) => {
    const question: QuestionDraft = {
      expected: step.expected,
      id: step.id,
      long: false,
      prompt: step.prompt,
    };

    if (step.check !== undefined) {
      question.check = step.check;
    }

    if (step.form !== undefined) {
      question.form = step.form;
    }

    if (step.rubric !== undefined) {
      question.rubric = step.rubric;
    }

    if (step.traps !== undefined && step.traps.length > 0) {
      question.traps = step.traps;
    }

    if (misconceptions.length > 0) {
      question.misconceptions = misconceptions.map((entry) => ({
        description: entry.description,
        id: entry.id,
      }));
    }

    return question;
  });

/** The follow-up question of a misconception. */
export const questionsOfDiagnostic = (
  misconception: Misconception
): readonly Question[] => {
  const question: QuestionDraft = {
    expected: misconception.diagnostic.answer,
    id: misconception.id,
    long: false,
    prompt: misconception.diagnostic.prompt,
  };

  if (misconception.diagnostic.check !== undefined) {
    question.check = misconception.diagnostic.check;
  }

  return [question];
};

type Graded = Extract<FlowOutput, { _tag: "Graded" }>;

const graderOf = (output: Graded) => {
  const graders = new Set(output.slots.map((slot) => slot.judgement?.grader));

  if (graders.has("model")) {
    return "model" as const;
  }

  return graders.has("self") ? ("self" as const) : ("code" as const);
};

/**
 * The log events for one graded task. The answer is recorded as it was first
 * judged; an override or a report is a separate event, so the log shows how
 * often verdicts were contested.
 */
export const eventsOf = (
  activity: Extract<Activity, { _tag: "Card" | "Problem" }>,
  problem: Problem | undefined,
  output: Graded,
  at: number
): readonly LearnerEvent[] => {
  const answerId = AnswerId.make(crypto.randomUUID());
  const base = { at, courseId: activity.courseId };
  const events: LearnerEvent[] = [];

  if (activity._tag === "Card") {
    const [slot] = output.slots;

    events.push({
      ...base,
      _tag: "ItemAnswered",
      answerId,
      correct: slot?.judgement?.correct ?? false,
      grader: graderOf(output),
      itemId: activity.itemId,
      topicId: activity.topicId,
    });

    if (slot?.overruled) {
      events.push({
        ...base,
        _tag: "VerdictOverruled",
        answerId,
        at: at + 1,
        correct: isRight(slot),
      });
    }
  } else if (problem !== undefined) {
    const [first, ...rest] = problem.steps.map((step, index) => ({
      core: step.core,
      correct: output.slots[index]?.judgement?.correct ?? false,
      difficulty: step.difficulty ?? problem.difficulty,
      stepId: step.id,
      topicId: step.topicId,
    }));

    if (first !== undefined) {
      events.push({
        ...base,
        _tag: "ProblemAnswered",
        answerId,
        grader: graderOf(output),
        mode: activity.mode,
        problemId: activity.problemId,
        steps: [first, ...rest],
        topicId: activity.topicId,
      });
    }

    for (const [index, step] of problem.steps.entries()) {
      const slot = output.slots[index];

      if (slot?.overruled) {
        events.push({
          ...base,
          _tag: "VerdictOverruled",
          answerId,
          at: at + 1 + index,
          correct: isRight(slot),
          stepId: step.id,
        });
      }
    }
  }

  const suspected = new Set(
    output.slots.flatMap((slot) =>
      slot.judgement?.misconceptionId === undefined || isRight(slot)
        ? []
        : [slot.judgement.misconceptionId]
    )
  );

  for (const id of suspected) {
    events.push({
      ...base,
      _tag: "MisconceptionSuspected",
      at: at + 50,
      misconceptionId: MisconceptionId.make(id),
      topicId: activity.topicId,
    });
  }

  if (output.reported) {
    events.push({
      ...base,
      _tag: "ContentSuspended",
      at: at + 100,
      contentId:
        activity._tag === "Card" ? activity.itemId : activity.problemId,
    });
  }

  return events;
};
