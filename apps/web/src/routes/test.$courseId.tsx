import {
  emptyPlacement,
  nextPlacementTopic,
  placementQuestion,
  placementShare,
} from "@diploma/core";
import type { LearnerEvent } from "@diploma/core";
import { CourseId } from "@diploma/course-format";
import type { Course, Topic } from "@diploma/course-format";
import { Button, Card, Kbd, Tag, Text } from "@diploma/ui";
import { color, radius, shadow } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, CircleHelp, ListChecks, Pause } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { curriculum } from "../app/courses.ts";
import { judgeByCode } from "../app/judge-by-code.ts";
import { record, useLearner } from "../app/learner.ts";
import type { Learner } from "../app/learner.ts";
import { questionsOfItem, questionsOfProblem } from "../app/session-events.ts";
import { AnswerFields } from "../components/answer-task.tsx";
import { Blocks } from "../components/blocks.tsx";
import { SessionChrome } from "../components/session-chrome.tsx";
import { SetupTables, setupOf } from "../components/setup-tables.tsx";

type Ready = Extract<Learner, { status: "ready" }>;

const styles = stylex.create({
  actions: { alignItems: "center", display: "flex", gap: 12 },
  card: { display: "flex", flexDirection: "column", gap: 24, padding: 40 },
  column: { display: "flex", flexDirection: "column", gap: 20, width: "100%" },
  count: {
    backgroundColor: color.bg,
    borderRadius: radius.lg,
    boxShadow: `${shadow.ring}, ${shadow["1"]}`,
    display: "flex",
    flex: 1,
    flexDirection: "column",
    gap: 2,
    padding: 24,
  },
  counts: { alignItems: "stretch", display: "flex", gap: 16 },
  fact: {
    alignItems: "center",
    color: color.fgMuted,
    display: "flex",
    gap: 14,
  },
  facts: { display: "flex", flexDirection: "column", gap: 14 },
  grow: { flex: 1 },
  head: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    paddingBlockEnd: 8,
  },
  intro: { maxWidth: 760 },
  known: { color: color.success },
  list: { listStyle: "none", margin: 0, paddingBlock: 12, paddingInline: 28 },
  question: { maxWidth: 860 },
  result: { maxWidth: 900 },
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
    backgroundColor: color.bg,
    borderRadius: radius.xl,
    boxShadow: `${shadow.ring}, ${shadow["1"]}`,
    display: "flex",
    gap: 12,
    paddingBlock: 20,
    paddingInline: 28,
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

interface IntroProps {
  readonly course: Course;
  readonly onStart: () => void;
  readonly onSkip: () => void;
}

/** What the test is, in three facts, and the two ways forward. */
const Intro = ({ course, onSkip, onStart }: IntroProps) => {
  useEnterKey(onStart);

  return (
    <div {...stylex.props(styles.column, styles.intro)}>
      <Card kind="task" style={styles.card}>
        <div {...stylex.props(styles.actions)}>
          <Tag color={course.color}>{course.title}</Tag>
        </div>
        <Text variant="h1">Test di ingresso</Text>
        <div {...stylex.props(styles.facts)}>
          <div {...stylex.props(styles.fact)}>
            <ListChecks aria-hidden size={20} />
            <Text variant="reading">
              Al massimo {course.topics.length} domande
            </Text>
          </div>
          <div {...stylex.props(styles.fact)}>
            <CircleHelp aria-hidden size={20} />
            <Text variant="reading">Se non sai, scegli «Non lo so»</Text>
          </div>
          <div {...stylex.props(styles.fact)}>
            <Pause aria-hidden size={20} />
            <Text variant="reading">Puoi interrompere e riprendere</Text>
          </div>
        </div>
        <div {...stylex.props(styles.actions)}>
          <Button onClick={onSkip} size="large" variant="ghost">
            Parti da zero
          </Button>
          <span {...stylex.props(styles.grow)} />
          <Button onClick={onStart} size="large" variant="primary">
            Inizia
            <Kbd onPrimary>↵</Kbd>
          </Button>
        </div>
      </Card>
    </div>
  );
};

interface QuestionProps {
  readonly course: Course;
  readonly topic: Topic;
  readonly canGoBack: boolean;
  readonly onAnswer: (passed: boolean) => void;
  readonly onBack: () => void;
}

/**
 * One placement question. It gives no feedback: the verdict would turn a
 * short test into a lesson. "Non lo so" is always there, so nobody guesses.
 */
const Question = ({
  canGoBack,
  course,
  onAnswer,
  onBack,
  topic,
}: QuestionProps) => {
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
      {...stylex.props(styles.column, styles.question)}
    >
      <Card kind="task" style={styles.card}>
        <div {...stylex.props(styles.actions)}>
          <Tag color={course.color}>{topic.title}</Tag>
        </div>
        {asked._tag === "Item" ? (
          <Text as="h1" variant="h2">
            {asked.item.prompt}
          </Text>
        ) : (
          <>
            <Blocks blocks={asked.problem.prompt} boxedFormulas />
            <SetupTables setup={setupOf(questions)} />
          </>
        )}
        <AnswerFields
          grading={judging}
          onConfirm={(answers) => {
            setJudging(true);
            void judgeByCode(questions, answers).then(onAnswer);
          }}
          onGiveUp={() => {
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
      </Card>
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
    <div {...stylex.props(styles.column, styles.result)}>
      <div {...stylex.props(styles.head)}>
        <div {...stylex.props(styles.actions)}>
          <Tag color={course.color}>{course.title}</Tag>
        </div>
        <Text variant="h1">Ecco da dove parti</Text>
      </div>
      <div {...stylex.props(styles.counts)}>
        <div {...stylex.props(styles.count)}>
          <Text variant="h1">{known.size}</Text>
          <Text variant="small">Già noti</Text>
        </div>
        <div {...stylex.props(styles.count)}>
          <Text variant="h1">{course.topics.length - known.size}</Text>
          <Text variant="small">Da imparare</Text>
        </div>
      </div>
      <Card kind="task">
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
      </Card>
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
  const [begun, setBegun] = useState(answered);
  const topicId = nextPlacementTopic(curriculum, course.id, progress);

  const topic =
    topicId === undefined ? undefined : curriculum.topics.get(topicId);

  // A topic with no question code can check is counted as not known.
  const unaskable =
    topic !== undefined && placementQuestion(topic) === undefined;

  useEffect(() => {
    if (unaskable && topic !== undefined && begun && !placed) {
      record({
        ...stampFor(course.id),
        _tag: "PlacementAnswered",
        passed: false,
        topicId: topic.id,
      });
    }
  }, [begun, course.id, placed, topic, unaskable]);

  const leave = () => {
    void navigate({ to: "/" });
  };

  const study = (events: readonly LearnerEvent[]) => {
    for (const event of events) {
      record(event);
    }

    void navigate({
      search: { materia: course.id, minuti: 30 },
      to: "/sessione",
    });
  };

  if (placed || (begun && topic === undefined)) {
    return (
      <SessionChrome blocks={[]} exitLabel="Indietro" onExit={leave}>
        <Result
          course={course}
          known={progress.known}
          onStudy={() => {
            study(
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

  if (!begun || topic === undefined) {
    return (
      <SessionChrome blocks={[]} exitLabel="Indietro" onExit={leave}>
        <Intro
          course={course}
          onSkip={() => {
            study([
              { ...stampFor(course.id), _tag: "PlacementCompleted", known: [] },
            ]);
          }}
          onStart={() => {
            setBegun(true);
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
      <Question
        canGoBack={answered}
        course={course}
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
