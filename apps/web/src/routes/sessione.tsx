import {
  buildSession,
  DAY_MS,
  ratingOf,
  replay,
  SESSION_LENGTHS,
} from "@diploma/core";
import type { LearnerEvent, SessionLength } from "@diploma/core";
import { CourseId } from "@diploma/course-format";
import type {
  Course,
  Misconception,
  Problem,
  Topic,
} from "@diploma/course-format";
import {
  currentActivity,
  extendSession,
  finishActivity,
  insertFirst,
  isRight,
  minutesLeft,
  startSession,
} from "@diploma/flows";
import type { Activity, FlowOutput, SessionProgress } from "@diploma/flows";
import { Button, Callout, Card, IconTile, Kbd, Tag, Text } from "@diploma/ui";
import { color, radius, shadow } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Schema } from "effect";
import { Search as SearchIcon } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { curriculum } from "../app/courses.ts";
import { formatLevel, formatMinutes } from "../app/format.ts";
import { readLearner, recordMany, useLearner } from "../app/learner.ts";
import type { Learner } from "../app/learner.ts";
import { markSessionClosed, markSessionOpen } from "../app/open-session.ts";
import {
  eventsOf,
  questionsOfItem,
  questionsOfDiagnostic,
  questionsOfProblem,
} from "../app/session-events.ts";
import { AnswerTask } from "../components/answer-task.tsx";
import { Blocks } from "../components/blocks.tsx";
import { CourseIcon } from "../components/course-icon.tsx";
import { LevelScale } from "../components/level-scale.tsx";
import { SessionChrome } from "../components/session-chrome.tsx";
import { SetupTables, setupOf } from "../components/setup-tables.tsx";

type Ready = Extract<Learner, { status: "ready" }>;

const NONE: readonly Misconception[] = [];

const Search = Schema.Struct({
  materia: Schema.optionalKey(CourseId),
  minuti: Schema.Literals(SESSION_LENGTHS),
  /** Changes when a new session of the same length starts, so the screen starts over. */
  turno: Schema.optionalKey(Schema.Number),
});

const decodeSearch = Schema.decodeUnknownSync(Search);

const styles = stylex.create({
  actions: { alignItems: "center", display: "flex", gap: 12 },
  card: { display: "flex", flexDirection: "column", gap: 24, padding: 40 },
  cardInRow: { flex: 1, minWidth: 0 },
  cardHead: { alignItems: "center", display: "flex", gap: 12 },
  column: { display: "flex", flexDirection: "column", gap: 20, width: "100%" },
  endCard: {
    backgroundColor: color.bg,
    borderRadius: radius.lg,
    boxShadow: `${shadow.ring}, ${shadow["1"]}`,
    display: "flex",
    flex: 1,
    flexDirection: "column",
    gap: 16,
    minWidth: 0,
    padding: 24,
  },
  endCards: { alignItems: "stretch", display: "flex", gap: 16 },
  endHead: { alignItems: "center", display: "flex", gap: 12 },
  endName: { flex: 1 },
  endRow: { alignItems: "baseline", display: "flex", gap: 12, paddingBlock: 4 },
  endRowLabel: {
    color: color.fgMuted,
    flexShrink: 0,
    fontSize: 16,
    lineHeight: "24px",
    whiteSpace: "nowrap",
  },
  endRowValue: {
    flex: 1,
    fontSize: 16,
    fontWeight: 500,
    lineHeight: "24px",
    minWidth: 0,
    textAlign: "end",
  },
  endTitle: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
    paddingBlockEnd: 8,
  },
  grow: { flex: 1 },
  level: { paddingBlockStart: 4, paddingInline: 40 },
  muted: { color: color.fgMuted },
  narrow: { maxWidth: 860 },
  number: {
    alignItems: "center",
    backgroundColor: color.bgMuted,
    borderRadius: radius.full,
    color: color.fgMuted,
    display: "flex",
    flexShrink: 0,
    fontSize: 13,
    fontWeight: 600,
    height: 26,
    justifyContent: "center",
    width: 26,
  },
  panes: {
    alignItems: "stretch",
    display: "flex",
    flexDirection: { "@media (max-width: 1100px)": "column", default: "row" },
    gap: 16,
  },
  lessonEnd: {
    display: "flex",
    justifyContent: "flex-end",
    paddingBlockStart: 12,
  },
  lessonTitle: { paddingBlockEnd: 8 },
  // A lesson sits on the page itself, as wide as one line of its text.
  reading: { maxWidth: 620 },
  regular: { maxWidth: 900 },
  statement: {
    display: "flex",
    flexDirection: "column",
    flexShrink: 0,
    gap: 20,
    padding: 32,
    width: { "@media (max-width: 1100px)": "auto", default: 520 },
  },
  steps: {
    display: "flex",
    flex: 1,
    flexDirection: "column",
    gap: 20,
    minWidth: 0,
    padding: 32,
  },
  wide: { maxWidth: 1400 },
  // The answer stays in sight while the learner scrolls through the tables.
  besideTables: {
    alignSelf: { "@media (max-width: 1100px)": "auto", default: "flex-start" },
    insetBlockStart: 24,
    position: { "@media (max-width: 1100px)": "static", default: "sticky" },
  },
  // As wide as its widest table, with room left for the answer.
  withTables: {
    maxWidth: { "@media (max-width: 1100px)": "none", default: "58%" },
    minWidth: { "@media (max-width: 1100px)": 0, default: 520 },
    width: { "@media (max-width: 1100px)": "auto", default: "min-content" },
  },
  worked: { display: "flex", flexDirection: "column", gap: 16 },
  workedStep: { alignItems: "flex-start", display: "flex", gap: 14 },
});

interface Parts {
  readonly course: Course;
  readonly topic: Topic;
}

const partsOf = (activity: Activity): Parts | undefined => {
  const course = curriculum.courses.get(activity.courseId);
  const topic = curriculum.topics.get(activity.topicId);

  return course === undefined || topic === undefined
    ? undefined
    : { course, topic };
};

interface TaskProps extends Parts {
  readonly activity: Activity;
  readonly learner: Ready;
  /** Records what the task produced and moves the session on. */
  readonly onDone: (events: readonly LearnerEvent[]) => void;
}

/** A knowledge item: one question, one field. */
const CardTask = ({ activity, course, onDone, topic }: TaskProps) => {
  const item =
    activity._tag === "Card" && topic.kind === "knowledge"
      ? topic.items.find((entry) => entry.id === activity.itemId)
      : undefined;

  const questions = useMemo(
    () => (item === undefined ? [] : questionsOfItem(item)),
    [item]
  );

  const finish = useCallback(
    (output: FlowOutput) => {
      onDone(
        output._tag === "Graded" && activity._tag === "Card"
          ? eventsOf(activity, undefined, output, Date.now())
          : []
      );
    },
    [activity, onDone]
  );

  if (item === undefined) {
    return null;
  }

  const tag = <Tag color={course.color}>{topic.title}</Tag>;

  return (
    <div data-task={item.id} {...stylex.props(styles.column, styles.narrow)}>
      <Card kind="task" style={styles.card}>
        <AnswerTask
          asking={
            <>
              <div {...stylex.props(styles.cardHead)}>{tag}</div>
              <Text as="h1" variant="h2">
                {item.prompt}
              </Text>
            </>
          }
          judgedHead={
            <>
              <div {...stylex.props(styles.cardHead)}>{tag}</div>
              <Text style={styles.muted} variant="reading">
                {item.prompt}
              </Text>
            </>
          }
          onFinished={finish}
          questions={questions}
          stepPrompts={false}
        />
      </Card>
    </div>
  );
};

const headline = (wrong: number): string => {
  if (wrong === 0) {
    return "Tutto giusto";
  }

  return wrong === 1 ? "Un passo da rivedere" : `${wrong} passi da rivedere`;
};

/** A problem of a skill topic: the statement on one side, its steps on the other. */
const ProblemTask = ({
  activity,
  course,
  learner,
  onDone,
  topic,
}: TaskProps) => {
  const problem: Problem | undefined =
    activity._tag === "Problem" && topic.kind === "skill"
      ? topic.problems.find((entry) => entry.id === activity.problemId)
      : undefined;

  const misconceptions = topic.kind === "skill" ? topic.misconceptions : NONE;

  const questions = useMemo(
    () =>
      problem === undefined ? [] : questionsOfProblem(problem, misconceptions),
    [misconceptions, problem]
  );

  const [judging, setJudging] = useState(false);

  const showVerdict = useCallback(() => {
    setJudging(true);
  }, []);

  const finish = useCallback(
    (output: FlowOutput) => {
      onDone(
        output._tag === "Graded" && activity._tag === "Problem"
          ? eventsOf(activity, problem, output, Date.now())
          : []
      );
    },
    [activity, onDone, problem]
  );

  if (problem === undefined) {
    return null;
  }

  const setup = setupOf(questions);

  const statement = (
    <>
      <div {...stylex.props(styles.cardHead)}>
        <Tag color={course.color}>{topic.title}</Tag>
        <span {...stylex.props(styles.grow)} />
        <Text variant="caption">
          Difficoltà {formatLevel(problem.difficulty)}
        </Text>
      </div>
      <Blocks blocks={problem.prompt} boxedFormulas />
      <SetupTables setup={setup} />
    </>
  );

  const level =
    activity._tag === "Problem" && activity.mode === "lesson" ? (
      <div {...stylex.props(styles.level)}>
        <LevelScale
          color={course.color}
          rating={ratingOf(learner.state, topic.id)}
        />
      </div>
    ) : null;

  return (
    <div
      data-task={problem.id}
      {...stylex.props(styles.column, judging ? styles.regular : styles.wide)}
    >
      <div {...stylex.props(styles.panes)}>
        {judging ? null : (
          <Card
            kind="task"
            style={[styles.statement, setup !== "" && styles.withTables]}
          >
            {statement}
          </Card>
        )}
        <Card
          kind="task"
          style={
            judging
              ? [styles.card, styles.cardInRow]
              : [styles.steps, setup !== "" && styles.besideTables]
          }
        >
          <AnswerTask
            asking={null}
            headline={headline}
            judgedHead={
              <div {...stylex.props(styles.cardHead)}>
                <Tag color={course.color}>{topic.title}</Tag>
              </div>
            }
            onJudging={showVerdict}
            onFinished={finish}
            questions={questions}
            stepPrompts
          />
        </Card>
      </div>
      {level}
    </div>
  );
};

const useEnterKey = (handler: () => void) => {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Enter") {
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

/** The lesson of a knowledge topic. Reading it to the end opens its items. */
const ReadingTask = ({ activity, onDone, topic }: TaskProps) => {
  const finish = useCallback(() => {
    onDone([
      {
        _tag: "LessonRead",
        at: Date.now(),
        courseId: activity.courseId,
        topicId: topic.id,
      },
    ]);
  }, [activity.courseId, onDone, topic.id]);

  useEnterKey(finish);

  return (
    <div {...stylex.props(styles.column, styles.reading)}>
      <Text as="h1" style={styles.lessonTitle} variant="h2">
        {topic.title}
      </Text>
      <Blocks blocks={topic.lesson} lesson />
      <div {...stylex.props(styles.lessonEnd)}>
        <Button onClick={finish} size="large" variant="primary">
          Continua
          <Kbd onPrimary>↵</Kbd>
        </Button>
      </div>
    </div>
  );
};

/** The first half of a skill lesson: the idea and one worked example. */
const ExampleTask = ({ course, learner, onDone, topic }: TaskProps) => {
  const finish = useCallback(() => {
    onDone([]);
  }, [onDone]);

  useEnterKey(finish);

  if (topic.kind !== "skill") {
    return null;
  }

  return (
    <div {...stylex.props(styles.column, styles.regular)}>
      <Card kind="task" style={styles.card}>
        <div {...stylex.props(styles.cardHead)}>
          <Tag color={course.color}>{course.title}</Tag>
        </div>
        <Text as="h1" variant="h2">
          {topic.title}
        </Text>
        <Blocks blocks={topic.lesson} boxedFormulas lesson />
        <Text variant="overline">Esempio</Text>
        <Blocks blocks={topic.workedExample.prompt} />
        <div {...stylex.props(styles.worked)}>
          {topic.workedExample.steps.map((step, index) => (
            // oxlint-disable-next-line react/no-array-index-key -- the steps of a worked example never reorder
            <div key={index} {...stylex.props(styles.workedStep)}>
              <span {...stylex.props(styles.number)}>{index + 1}</span>
              <div {...stylex.props(styles.grow)}>
                <Blocks blocks={step} />
              </div>
            </div>
          ))}
        </div>
        <div {...stylex.props(styles.actions)}>
          <span {...stylex.props(styles.grow)} />
          <Button onClick={finish} size="large" variant="primary">
            Ora tocca a te
            <Kbd onPrimary>↵</Kbd>
          </Button>
        </div>
      </Card>
      <div {...stylex.props(styles.level)}>
        <LevelScale
          color={course.color}
          rating={ratingOf(learner.state, topic.id)}
        />
      </div>
    </div>
  );
};

/** The follow-up question of a misconception. A wrong answer confirms it. */
const DiagnosticTask = ({ activity, course, onDone, topic }: TaskProps) => {
  const misconception =
    activity._tag === "Diagnostic" && topic.kind === "skill"
      ? topic.misconceptions.find(
          (entry) => entry.id === activity.misconceptionId
        )
      : undefined;

  const questions = useMemo(
    () =>
      misconception === undefined ? [] : questionsOfDiagnostic(misconception),
    [misconception]
  );

  const finish = useCallback(
    (output: FlowOutput) => {
      const [slot] = output._tag === "Graded" ? output.slots : [];

      onDone(
        slot === undefined || misconception === undefined
          ? []
          : [
              {
                _tag: "DiagnosticAnswered",
                at: Date.now(),
                correct: isRight(slot),
                courseId: activity.courseId,
                misconceptionId: misconception.id,
                topicId: topic.id,
              },
            ]
      );
    },
    [activity.courseId, misconception, onDone, topic.id]
  );

  const noteIfWrong = useCallback(
    (wrong: number) => (wrong === 0 ? "" : (misconception?.note ?? "")),
    [misconception]
  );

  if (misconception === undefined) {
    return null;
  }

  const tag = <Tag color={course.color}>{topic.title}</Tag>;

  return (
    <div
      data-task={misconception.id}
      {...stylex.props(styles.column, styles.narrow)}
    >
      <Card kind="task" style={styles.card}>
        <AnswerTask
          afterVerdict={noteIfWrong}
          asking={
            <>
              <div {...stylex.props(styles.cardHead)}>{tag}</div>
              <Text as="h1" variant="h2">
                {misconception.diagnostic.prompt}
              </Text>
            </>
          }
          judgedHead={
            <>
              <div {...stylex.props(styles.cardHead)}>{tag}</div>
              <Text style={styles.muted} variant="reading">
                {misconception.diagnostic.prompt}
              </Text>
            </>
          }
          onFinished={finish}
          questions={questions}
          stepPrompts={false}
        />
      </Card>
    </div>
  );
};

const tasks = {
  Card: CardTask,
  Diagnostic: DiagnosticTask,
  Example: ExampleTask,
  Problem: ProblemTask,
  Reading: ReadingTask,
} as const;

interface Summary {
  readonly course: Course;
  readonly minutes: number;
  readonly answers: number;
  readonly learned: readonly string[];
  readonly toReview: readonly string[];
}

/** What happened in each subject since the session began, read from the log. */
const summarize = (
  learner: Ready,
  progress: SessionProgress,
  spent: ReadonlyMap<string, number>
) => {
  const during = learner.events.filter(
    (event) => event.at >= progress.startedAt
  );

  const before = replay(
    curriculum,
    learner.scheduler,
    learner.events.filter((event) => event.at < progress.startedAt)
  );

  return progress.blocks.flatMap((block): readonly Summary[] => {
    const course = curriculum.courses.get(block.courseId);

    if (course === undefined) {
      return [];
    }

    const answers = during.filter(
      (event) =>
        event.courseId === course.id &&
        (event._tag === "ItemAnswered" || event._tag === "ProblemAnswered")
    );

    const learned = course.topics.filter((topic) => {
      if (topic.kind === "knowledge") {
        return (
          before.knowledge.get(topic.id)?.studiedAt === undefined &&
          learner.state.knowledge.get(topic.id)?.studiedAt !== undefined
        );
      }

      return (
        before.skills.get(topic.id)?.phase !== "review" &&
        learner.state.skills.get(topic.id)?.phase === "review"
      );
    });

    const failed = new Set(
      answers.flatMap((event) => {
        if (event._tag === "ItemAnswered") {
          return event.correct ? [] : [event.topicId];
        }

        return event._tag === "ProblemAnswered" &&
          event.steps.some((step) => !step.correct)
          ? [event.topicId]
          : [];
      })
    );

    return [
      {
        answers: answers.length,
        course,
        learned: learned.map((topic) => topic.title),
        minutes: (spent.get(course.id) ?? 0) / 60_000,
        toReview: course.topics
          .filter((topic) => failed.has(topic.id))
          .map((topic) => topic.title),
      },
    ];
  });
};

interface EndProps {
  readonly learner: Ready;
  readonly progress: SessionProgress;
  readonly spent: ReadonlyMap<string, number>;
  readonly onHome: () => void;
  /** Starts another session. Absent when there is nothing left to study now. */
  readonly onMore: (() => void) | undefined;
  /** No task was ever served: the session had nothing to offer. */
  readonly empty: boolean;
}

/** The end of a session: what was done and what was postponed, with no remark on pace. */
const End = ({ empty, learner, onHome, onMore, progress, spent }: EndProps) => {
  const summaries = summarize(learner, progress, spent);

  /** Misconceptions a follow-up question confirmed during this session. */
  const confirmed = [...learner.state.misconceptions.values()].flatMap(
    (entry) => {
      const topic = curriculum.topics.get(entry.topicId);

      const known =
        topic?.kind === "skill"
          ? topic.misconceptions.find(
              (found) => found.id === entry.misconceptionId
            )
          : undefined;

      const now =
        entry.status === "confirmed" &&
        (entry.askedAt ?? 0) >= progress.startedAt;

      return known !== undefined && now ? [known.description] : [];
    }
  );

  const totalMinutes = summaries.reduce(
    (sum, summary) => sum + summary.minutes,
    0
  );

  return (
    <div {...stylex.props(styles.column, styles.regular)}>
      <div {...stylex.props(styles.endTitle)}>
        {empty ? null : (
          <Text variant="small">{formatMinutes(totalMinutes)}</Text>
        )}
        <Text variant="h1">
          {empty ? "Niente da studiare adesso" : "Sessione finita"}
        </Text>
      </div>
      <div {...stylex.props(styles.endCards)}>
        {summaries.map((summary) => (
          <div key={summary.course.id} {...stylex.props(styles.endCard)}>
            <div {...stylex.props(styles.endHead)}>
              <IconTile color={summary.course.color} size={36}>
                <CourseIcon icon={summary.course.icon} />
              </IconTile>
              <Text style={styles.endName} variant="title">
                {summary.course.title}
              </Text>
              <Text variant="small">{formatMinutes(summary.minutes)}</Text>
            </div>
            <div>
              <div {...stylex.props(styles.endRow)}>
                <span {...stylex.props(styles.endRowLabel)}>Risposte</span>
                <span {...stylex.props(styles.endRowValue)}>
                  {summary.answers}
                </span>
              </div>
              {summary.learned.length === 0 ? null : (
                <div {...stylex.props(styles.endRow)}>
                  <span {...stylex.props(styles.endRowLabel)}>Appreso</span>
                  <span {...stylex.props(styles.endRowValue)}>
                    {summary.learned.join(", ")}
                  </span>
                </div>
              )}
              {summary.toReview.length === 0 ? null : (
                <div {...stylex.props(styles.endRow)}>
                  <span {...stylex.props(styles.endRowLabel)}>Da rivedere</span>
                  <span {...stylex.props(styles.endRowValue)}>
                    {summary.toReview.join(", ")}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      {confirmed.map((text) => (
        <Callout
          icon={<SearchIcon aria-hidden size={18} />}
          key={text}
          tone="warning"
        >
          Errore ricorrente: {text}
        </Callout>
      ))}
      {progress.postponed === 0 ? null : (
        <Text variant="body">
          {progress.postponed === 1
            ? "1 ripasso rimandato alla prossima sessione."
            : `${progress.postponed} ripassi rimandati alla prossima sessione.`}
        </Text>
      )}
      <div {...stylex.props(styles.actions)}>
        <Button onClick={onHome} size="large">
          Torna a Oggi
        </Button>
        {onMore === undefined ? null : (
          <>
            <span {...stylex.props(styles.grow)} />
            <Button onClick={onMore} size="large" variant="primary">
              Altri 15 minuti
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

interface RunningProps {
  readonly learner: Ready;
  readonly minutes: SessionLength;
  readonly courseId: CourseId | undefined;
  /** When the session screen was opened. */
  readonly startedAt: number;
}

interface Running {
  readonly progress: SessionProgress;
  readonly activity: Activity | undefined;
  /** Counts finished activities, so two tasks in a row never share a key. */
  readonly turn: number;
  /** Milliseconds studied so far, by course. */
  readonly spent: ReadonlyMap<string, number>;
  /** Another session would have something to offer. */
  readonly more: boolean;
}

/** Whether a further 15 minutes would hold any task. */
const offersMore = (
  learner: Ready,
  state: Ready["state"],
  courseId: CourseId | undefined,
  now: number
): boolean =>
  buildSession(
    { curriculum, scheduler: learner.scheduler, state },
    { courseId, minutes: 15, now }
  ).blocks.length > 0;

const begin = ({
  courseId,
  learner,
  minutes,
  startedAt,
}: RunningProps): Running => {
  const inputs = {
    curriculum,
    scheduler: learner.scheduler,
    state: learner.state,
  };

  const plan = buildSession(inputs, { courseId, minutes, now: startedAt });
  const begun = startSession(curriculum, plan, minutes, startedAt);
  const first = currentActivity(curriculum, learner.state, begun);

  return {
    activity: first.activity,
    more: offersMore(learner, learner.state, courseId, startedAt),
    progress: first.progress,
    spent: new Map(),
    turn: 0,
  };
};

/**
 * A running session. The activity on screen is fixed when it starts: the next
 * one is chosen only after it ends, from the state its answer left behind.
 */
const RunningSession = (props: RunningProps) => {
  const { courseId, learner, startedAt } = props;
  const navigate = useNavigate();
  const since = useRef(startedAt);
  const hidden = useRef(0);
  useEffect(() => {
    const visibility = () => {
      if (document.hidden) {
        hidden.current = Date.now();
      } else if (hidden.current) {
        since.current += Date.now() - hidden.current;
        hidden.current = 0;
      }
    };

    visibility();
    document.addEventListener("visibilitychange", visibility);

    return () => {
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  const [running, setRunning] = useState<Running>(() => begin(props));
  const { activity, more, progress, spent, turn } = running;

  const done = useCallback(
    (events: readonly LearnerEvent[]) => {
      const now = Date.now();

      const elapsed = Math.max(
        0,
        Math.min((hidden.current || now) - since.current, DAY_MS)
      );

      const nextSpent = new Map(spent);

      if (activity !== undefined) {
        nextSpent.set(
          activity.courseId,
          (spent.get(activity.courseId) ?? 0) + elapsed
        );
      }

      since.current = now;

      if (hidden.current) {
        hidden.current = now;
      }

      recordMany(
        activity && elapsed > 0
          ? [
              ...events,
              {
                _tag: "StudyTimeLogged",
                at: now,
                courseId: activity.courseId,
                minutes: elapsed / 60_000,
              },
            ]
          : events
      );

      const latest = readLearner();
      const state = latest.status === "ready" ? latest.state : learner.state;
      let finished = finishActivity(progress);

      // A suspicion is followed up at once, by its question, before anything else.
      for (const event of events) {
        if (event._tag === "MisconceptionSuspected") {
          finished = insertFirst(finished, {
            _tag: "Diagnostic",
            courseId: event.courseId,
            misconceptionId: event.misconceptionId,
            topicId: event.topicId,
          });
        }
      }

      let next = currentActivity(curriculum, state, finished);

      // When the queue runs out with time to spare, plan the rest: a lesson
      // may have unlocked the next topic since the session began.
      const lastCourse = next.progress.blocks.at(-1)?.courseId;
      const spare = minutesLeft(next.progress);

      if (
        next.activity === undefined &&
        lastCourse !== undefined &&
        spare >= 5
      ) {
        const rest = buildSession(
          { curriculum, scheduler: learner.scheduler, state },
          { courseId: lastCourse, minutes: spare, now }
        );

        next = currentActivity(
          curriculum,
          state,
          extendSession(curriculum, next.progress, rest)
        );
      }

      // While tasks remain, remember the session so it can be offered again
      // if the tab closes. Once it is over there is nothing to resume.
      if (next.activity === undefined) {
        markSessionClosed();
      } else {
        markSessionOpen(
          courseId === undefined
            ? { at: now, minutes: props.minutes }
            : { at: now, courseId, minutes: props.minutes }
        );
      }

      setRunning({
        activity: next.activity,
        more: offersMore(learner, state, courseId, now),
        progress: next.progress,
        spent: nextSpent,
        turn: turn + 1,
      });
    },
    [activity, courseId, learner, progress, props.minutes, spent, turn]
  );

  const exit = () => {
    markSessionClosed();

    void navigate({ to: "/" });
  };

  const parts = activity === undefined ? undefined : partsOf(activity);

  if (activity === undefined || parts === undefined) {
    return (
      <SessionChrome blocks={progress.blocks} onExit={exit}>
        <End
          empty={turn === 0}
          learner={learner}
          onHome={exit}
          onMore={
            more
              ? () => {
                  void navigate({
                    search: {
                      materia: courseId,
                      minuti: 15,
                      turno: Date.now(),
                    },
                    to: "/sessione",
                  });
                }
              : undefined
          }
          progress={progress}
          spent={spent}
        />
      </SessionChrome>
    );
  }

  const TaskView = tasks[activity._tag];

  return (
    <SessionChrome
      blocks={progress.blocks}
      onExit={exit}
      reading={activity._tag === "Reading"}
    >
      <TaskView
        activity={activity}
        course={parts.course}
        key={turn}
        learner={learner}
        onDone={done}
        topic={parts.topic}
      />
    </SessionChrome>
  );
};

const Session = () => {
  const search = Route.useSearch();
  const { openedAt } = Route.useLoaderData();
  const learner = useLearner();
  const navigate = useNavigate();

  if (learner.status !== "ready") {
    return (
      <SessionChrome
        blocks={[]}
        onExit={() => {
          void navigate({ to: "/" });
        }}
      >
        {null}
      </SessionChrome>
    );
  }

  return (
    <RunningSession
      courseId={search.materia}
      key={`${search.minuti}-${search.materia ?? ""}-${search.turno ?? 0}`}
      learner={learner}
      minutes={search.minuti}
      startedAt={openedAt}
    />
  );
};

// The router infers the search type from `validateSearch`, so it must come
// before the options that read it.
/* oxlint-disable sort-keys */
export const Route = createFileRoute("/sessione")({
  validateSearch: (search) => decodeSearch(search),
  loaderDeps: ({ search }) => search,
  loader: () => ({ openedAt: Date.now() }),
  component: Session,
});
/* oxlint-enable sort-keys */
