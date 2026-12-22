import {
  emptyPlacement,
  nextPlacementTopic,
  placementQuestion,
  placementShare,
} from "@diploma/core";
import type { LearnerEvent } from "@diploma/core";
import { CourseId } from "@diploma/course-format";
import type { Course, Topic } from "@diploma/course-format";
import { Button, Kbd, Text } from "@diploma/ui";
import { color } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { curriculum } from "../app/courses.ts";
import { judgeByCode } from "../app/judge-by-code.ts";
import { record, useLearner } from "../app/learner.ts";
import type { Learner } from "../app/learner.ts";
import { questionsOfItem, questionsOfProblem } from "../app/session-events.ts";
import { AnswerFields, draftKey } from "../components/answer-task.tsx";
import { Blocks } from "../components/blocks.tsx";
import { SessionChrome } from "../components/session-chrome.tsx";
import { SetupTables, setupOf } from "../components/setup-tables.tsx";
import { study } from "../components/study.stylex.ts";

type Ready = Extract<Learner, { status: "ready" }>;

const styles = stylex.create({
  actions: { alignItems: "center", display: "flex", gap: 12 },
  count: {
    display: "flex",
    flex: 1,
    flexDirection: "column",
    gap: 2,
  },
  counts: { alignItems: "stretch", display: "flex", gap: 16 },
  head: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    paddingBlockEnd: 8,
  },
  known: { color: color.success },
  list: { listStyle: "none", margin: 0, paddingBlock: 12, paddingInline: 0 },
  row: {
    alignItems: "center",
    borderBlockEndColor: color.border,
    borderBlockEndStyle: "solid",
    borderBlockEndWidth: 1,
    display: "flex",
    gap: 16,
    minHeight: 48,
  },
  rowMark: { display: "flex", flexShrink: 0, width: 18 },
  start: {
    alignItems: "center",
    display: "flex",
    gap: 12,
    paddingBlock: 20,
  },
  startText: { display: "flex", flex: 1, flexDirection: "column", gap: 4 },
});

const useEnterKey = (handler: () => void) => {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing =
        event.target instanceof HTMLElement &&
        event.target.matches("input, textarea");

      if (event.key === "Enter" && !typing) {
        event.preventDefault();
        handler();
      }
    };

    globalThis.addEventListener("keydown", onKey);

    return () => {
      globalThis.removeEventListener("keydown", onKey);
    };
  }, [handler]);
};

interface QuestionProps {
  readonly topic: Topic;
  readonly canGoBack: boolean;
  readonly onAnswer: (passed: boolean) => void;
  readonly onBack: () => void;
}

/**
 * One placement question. It gives no feedback: the verdict would turn a
 * short test into a lesson. "Non lo so" is always there, so nobody guesses.
 */
const Question = ({ canGoBack, onAnswer, onBack, topic }: QuestionProps) => {
  const asked = useMemo(() => placementQuestion(topic), [topic]);

  const questions = useMemo(() => {
    if (asked === undefined) {
      return [];
    }

    return asked._tag === "Item"
      ? questionsOfItem(asked.item)
      : questionsOfProblem(asked.problem, []);
  }, [asked]);

  const [judging, setJudging] = useState(false);

  if (asked === undefined) {
    return null;
  }

  return (
    <div
      data-task={asked._tag === "Item" ? asked.item.id : asked.problem.id}
      {...stylex.props(study.column)}
    >
      <AnswerFields
        topic={topic.title}
        prompt={
          asked._tag === "Item" ? (
            <Text as="h1" style={study.title} variant="h2">
              {asked.item.prompt}
            </Text>
          ) : (
            <>
              <Blocks blocks={asked.problem.prompt} lesson />
              <SetupTables setup={setupOf(questions)} />
            </>
          )
        }
        grading={judging}
        onConfirm={(answers) => {
          localStorage.removeItem(draftKey(questions));
          setJudging(true);
          void judgeByCode(questions, answers).then(onAnswer);
        }}
        onGiveUp={() => {
          localStorage.removeItem(draftKey(questions));
          onAnswer(false);
        }}
        questions={questions}
        stepPrompts={asked._tag === "Problem"}
      />
      {canGoBack ? (
        <div {...stylex.props(styles.actions)}>
          <Button onClick={onBack} variant="ghost">
            <ArrowLeft aria-hidden size={16} />
            Domanda precedente
          </Button>
        </div>
      ) : null}
    </div>
  );
};

interface ResultProps {
  readonly course: Course;
  readonly known: ReadonlySet<string>;
  readonly onStudy: () => void;
}

/** Where the learner starts: what is already known, what is left, and the first lesson. */
const Result = ({ course, known, onStudy }: ResultProps) => {
  const first = course.topics.find((topic) => !known.has(topic.id));

  useEnterKey(onStudy);

  return (
    <div {...stylex.props(study.column)}>
      <div {...stylex.props(styles.head)}>
        <div {...stylex.props(styles.actions)}>
          <Text variant="label" style={study.topic}>
            {course.title}
          </Text>
        </div>
        <Text variant="h1" style={study.title}>
          Ecco da dove parti
        </Text>
      </div>
      <div {...stylex.props(styles.counts)}>
        <div {...stylex.props(styles.count, study.divider)}>
          <Text variant="h1">{known.size}</Text>
          <Text variant="small">Già noti</Text>
        </div>
        <div {...stylex.props(styles.count, study.divider)}>
          <Text variant="h1">{course.topics.length - known.size}</Text>
          <Text variant="small">Da imparare</Text>
        </div>
      </div>

      <ul {...stylex.props(styles.list)}>
        {course.topics.map((topic) => (
          <li key={topic.id} {...stylex.props(styles.row)}>
            <span {...stylex.props(styles.rowMark, styles.known)}>
              {known.has(topic.id) ? (
                <Check aria-label="Già noto" size={18} />
              ) : null}
            </span>
            <Text variant="body">{topic.title}</Text>
          </li>
        ))}
      </ul>

      <div {...stylex.props(styles.start)}>
        <div {...stylex.props(styles.startText)}>
          {first === undefined ? null : (
            <>
              <Text variant="overline">Si parte da</Text>
              <Text variant="title">{first.title}</Text>
            </>
          )}
        </div>
        <Button onClick={onStudy} size="large" variant="primary">
          Inizia a studiare
          <Kbd onPrimary>↵</Kbd>
        </Button>
      </div>
    </div>
  );
};

/** The fields every placement event shares, stamped when it is recorded. */
const stampFor = (courseId: CourseId) => ({ at: Date.now(), courseId });

interface TestProps {
  readonly course: Course;
  readonly learner: Ready;
}

const Test = ({ course, learner }: TestProps) => {
  const navigate = useNavigate();
  const progress = learner.state.placements.get(course.id) ?? emptyPlacement;
  const answered = progress.known.size + progress.unknown.size > 0;
  const placed = learner.state.placedCourses.has(course.id);

  const topicId = nextPlacementTopic(curriculum, course.id, progress);

  const topic =
    topicId === undefined ? undefined : curriculum.topics.get(topicId);

  // A topic with no question code can check is counted as not known.
  const unaskable =
    topic !== undefined && placementQuestion(topic) === undefined;

  useEffect(() => {
    if (unaskable && topic !== undefined && !placed) {
      record({
        ...stampFor(course.id),
        _tag: "PlacementAnswered",
        passed: false,
        topicId: topic.id,
      });
    }
  }, [course.id, placed, topic, unaskable]);

  const leave = () => {
    void navigate({ to: "/" });
  };

  const startStudy = (events: readonly LearnerEvent[]) => {
    for (const event of events) {
      record(event);
    }

    void navigate({
      search: { materia: course.id, minuti: 30 },
      to: "/sessione",
    });
  };

  if (placed || topic === undefined) {
    return (
      <SessionChrome blocks={[]} exitLabel="Indietro" onExit={leave}>
        <Result
          course={course}
          known={progress.known}
          onStudy={() => {
            startStudy(
              placed
                ? []
                : [
                    {
                      ...stampFor(course.id),
                      _tag: "PlacementCompleted",
                      known: [...progress.known],
                    },
                  ]
            );
          }}
        />
      </SessionChrome>
    );
  }

  return (
    <SessionChrome
      bar={{
        color: course.color,
        label: `Test di ingresso · ${course.title}`,
        share: placementShare(curriculum, course.id, progress),
      }}
      blocks={[]}
      exitLabel="Interrompi"
      onExit={leave}
    >
      <div {...stylex.props(study.column)}>
        <Text variant="small">
          Questa domanda serve a saltare ciò che sai già.
        </Text>
        <Question
          canGoBack={answered}
          key={topic.id}
          onAnswer={(passed) => {
            record({
              ...stampFor(course.id),
              _tag: "PlacementAnswered",
              passed,
              topicId: topic.id,
            });
          }}
          onBack={() => {
            record({ ...stampFor(course.id), _tag: "PlacementRetracted" });
          }}
          topic={topic}
        />
        <Button
          variant="ghost"
          onClick={() => {
            startStudy([
              {
                ...stampFor(course.id),
                _tag: "PlacementCompleted",
                known: [...progress.known],
              },
            ]);
          }}
        >
          {answered
            ? "Termina il test e studia"
            : "Salta il test e parti da zero"}
        </Button>
      </div>
    </SessionChrome>
  );
};

const Placement = () => {
  const { courseId } = Route.useParams();
  const learner = useLearner();
  const navigate = useNavigate();
  const course = curriculum.courses.get(CourseId.make(courseId));

  if (learner.status !== "ready" || course === undefined) {
    return (
      <SessionChrome
        blocks={[]}
        exitLabel="Indietro"
        onExit={() => {
          void navigate({ to: "/" });
        }}
      >
        {null}
      </SessionChrome>
    );
  }

  return <Test course={course} learner={learner} />;
};

export const Route = createFileRoute("/test/$courseId")({
  component: Placement,
});
