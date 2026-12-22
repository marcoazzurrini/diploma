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
import { sectionsFor, challengeFor } from "@diploma/courses";
import {
  currentActivity,
  finishActivity,
  insertFirst,
  isRight,
  startSession,
  startRounds,
  roundSize,
  stepRound,
} from "@diploma/flows";
import type {
  Activity,
  FlowOutput,
  SessionProgress,
  Verdict,
} from "@diploma/flows";
import { Button, Callout, IconTile, Text } from "@diploma/ui";
import { color } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Schema } from "effect";
import { Search as SearchIcon } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  needsReview,
  checkpoint,
  previousAnswer,
  resultFor,
} from "../app/attempt.ts";
import { curriculum } from "../app/courses.ts";
import { formatLevel, formatMinutes } from "../app/format.ts";
import { readLearner, recordMany, useLearner } from "../app/learner.ts";
import type { Learner } from "../app/learner.ts";
import {
  readOpenSession,
  restore,
  revision,
  markSessionClosed,
  markSessionOpen,
} from "../app/open-session.ts";
import {
  eventsOf,
  questionsOfItem,
  questionsOfDiagnostic,
  questionsOfProblem,
} from "../app/session-events.ts";
import { AnswerTask } from "../components/answer-task.tsx";
import { Blocks } from "../components/blocks.tsx";
import { Challenge } from "../components/challenge.tsx";
import { CourseIcon } from "../components/course-icon.tsx";
import type { GuideResult } from "../components/guided.tsx";
import { Feedback, Guided } from "../components/guided.tsx";
import { LevelScale } from "../components/level-scale.tsx";
import { ProductExample, SelectExample } from "../components/practice.tsx";
import { clearRepair, repaired } from "../components/repair.tsx";
import { RoundEnd, ShortReading } from "../components/round.tsx";
import { SessionChrome } from "../components/session-chrome.tsx";
import { SetupTables, setupOf } from "../components/setup-tables.tsx";
import { study } from "../components/study.stylex.ts";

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
  summary: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
    flex: "1 1 19rem",
    minWidth: 0,
  },
  summaries: { display: "flex", flexWrap: "wrap", gap: 24 },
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
  level: { paddingBlockStart: 8 },
  wide: { maxWidth: "87.5rem" },
  tables: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 34rem), 1fr))",
    alignItems: "start",
    gap: 36,
  },
  steps: { minWidth: 0 },
  besideTables: { position: "sticky", insetBlockStart: 24 },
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
  readonly attempt: SessionProgress["attempt"];
  readonly saveVerdict: (verdict: Verdict) => void;
  readonly activity: Activity;
  readonly learner: Ready;
  /** Records what the task produced and moves the session on. */
  readonly onDone: (
    events: readonly LearnerEvent[],
    result?: GuideResult
  ) => void;
}

/** A knowledge item: one question, one field. */
const CardTask = ({
  learner,
  activity,
  onDone,
  topic,
  attempt,
  saveVerdict,
}: TaskProps) => {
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

  const previous = previousAnswer(learner.events, item.id, attempt?.id);

  const section = sectionsFor(topic.id)?.find((entry) =>
    entry.cards.some((suffix) => item.id === `${topic.id}.${suffix}`)
  );

  return (
    <div data-task={item.id} {...stylex.props(study.column)}>
      <AnswerTask
        attempt={attempt}
        saveVerdict={saveVerdict}
        topic={topic.title}
        asking={
          <Text as="h1" variant="h2" style={study.title}>
            {item.prompt}
          </Text>
        }
        judgedHead={<Text variant="lesson">{item.prompt}</Text>}
        afterVerdict={(wrong) =>
          wrong === 0 &&
          previous === false &&
          attempt?.verdict.slots[0]?.overruled === false
            ? "Questa volta hai recuperato il punto che mancava."
            : ""
        }
        onFinished={finish}
        questions={questions}
        stepPrompts={false}
      />
      {section && attempt && !attempt.verdict.slots.every(isRight) && (
        <details>
          <summary>
            {previous === false
              ? "Rivedi l’esempio per questo passaggio"
              : "Rileggi la spiegazione"}
          </summary>
          <Text variant="lesson">{section.text}</Text>
        </details>
      )}
    </div>
  );
};

const headline = (wrong: number): string => {
  if (wrong === 0) {
    return "Tutto giusto";
  }

  return wrong === 1 ? "Un passo da rivedere" : `${wrong} passi da rivedere`;
};

/** Only table exercises need a separate reference column. */
const ProblemTask = ({
  attempt,
  saveVerdict,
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
      <div {...stylex.props(study.heading)}>
        <Text variant="label" style={study.topic}>
          {topic.title}
        </Text>
        <span {...stylex.props(styles.grow)} />
        <Text variant="caption">
          Difficoltà {formatLevel(problem.difficulty)}
        </Text>
      </div>
      <Blocks blocks={problem.prompt} lesson />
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

  const tables = !judging && setup !== "";

  return (
    <div
      data-task={problem.id}
      {...stylex.props(study.column, tables && styles.wide)}
    >
      <div {...stylex.props(tables ? styles.tables : study.column)}>
        {!judging && <div {...stylex.props(study.column)}>{statement}</div>}
        <div
          {...stylex.props(
            styles.steps,
            !judging && !tables && study.divider,
            tables && styles.besideTables
          )}
        >
          <AnswerTask
            attempt={attempt}
            saveVerdict={saveVerdict}
            topic={topic.title}
            asking={null}
            headline={headline}
            judgedHead={null}
            onJudging={showVerdict}
            onFinished={finish}
            questions={questions}
            stepPrompts
          />
        </div>
      </div>
      {level}
    </div>
  );
};

const ReadingTask = ({ activity, onDone, topic }: TaskProps) => {
  const sections = sectionsFor(topic.id);
  const index = activity._tag === "Reading" ? activity.section : undefined;
  const part = index === undefined ? undefined : sections?.[index];

  if (part && sections) {
    return (
      <ShortReading
        section={part}
        finish={() => {
          onDone(
            index === sections.length - 1
              ? [
                  {
                    _tag: "LessonRead",
                    courseId: activity.courseId,
                    topicId: topic.id,
                    at: Date.now(),
                  },
                ]
              : []
          );
        }}
      />
    );
  }

  return (
    <Guided
      topic={topic}
      finish={(result) => {
        onDone(
          [
            {
              _tag: "LessonRead",
              at: Date.now(),
              courseId: activity.courseId,
              topicId: topic.id,
            },
          ],
          result
        );
      }}
    />
  );
};

const ExampleTask = ({ topic, onDone }: TaskProps) => {
  const finish = () => {
    onDone([]);
  };

  if (topic.id === "mat.n.ordine-prodotto") {
    return <ProductExample finish={finish} />;
  }

  if (topic.id === "inf.sel.select") {
    return <SelectExample finish={finish} />;
  }

  return (
    <Guided
      topic={topic}
      finish={(result) => {
        onDone([], result);
      }}
    />
  );
};

/** The follow-up question of a misconception. A wrong answer confirms it. */
const DiagnosticTask = ({ activity, onDone, topic }: TaskProps) => {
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

  return (
    <div data-task={misconception.id} {...stylex.props(study.column)}>
      <AnswerTask
        topic={topic.title}
        afterVerdict={noteIfWrong}
        asking={
          <Text as="h1" variant="h2" style={study.title}>
            {misconception.diagnostic.prompt}
          </Text>
        }
        judgedHead={
          <Text variant="lesson">{misconception.diagnostic.prompt}</Text>
        }
        onFinished={finish}
        questions={questions}
        stepPrompts={false}
      />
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
  readonly challenge: string | undefined;
  readonly toReview: readonly string[];
}

/** What happened in each subject since the session began, read from the log. */
const summarize = (learner: Ready, progress: SessionProgress) => {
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
      answers.flatMap((event) =>
        needsReview(event, during) && "topicId" in event ? [event.topicId] : []
      )
    );

    const covered = course.topics.filter(
      (topic) =>
        challengeFor(topic.id) !== undefined &&
        answers.some(
          (answer) => "topicId" in answer && answer.topicId === topic.id
        ) &&
        (topic.kind === "skill" ||
          learner.state.knowledge.get(topic.id)?.studiedAt !== undefined)
    );

    const challenge = (
      covered.find((topic) => failed.has(topic.id)) ?? covered.at(-1)
    )?.id;

    let minutes = 0;

    for (const event of during) {
      if (event._tag === "StudyTimeLogged" && event.courseId === course.id) {
        minutes += event.minutes;
      }
    }

    return [
      {
        answers: answers.length,
        course,
        learned: learned.map((topic) => topic.title),
        minutes,
        challenge,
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
  readonly onHome: () => void;
  /** Starts another session. Absent when there is nothing left to study now. */
  readonly onMore: (() => void) | undefined;
  /** No task was ever served: the session had nothing to offer. */
  readonly empty: boolean;
}

/** The end of a session: what was done and what was postponed, with no remark on pace. */
const End = ({ empty, learner, onHome, onMore, progress }: EndProps) => {
  const summaries = summarize(learner, progress);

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
    <div {...stylex.props(study.column)}>
      <div {...stylex.props(styles.endTitle)}>
        {empty ? null : (
          <Text variant="small">{formatMinutes(totalMinutes)}</Text>
        )}
        <Text variant="h1" style={study.title}>
          {empty ? "Niente da studiare adesso" : "Sessione finita"}
        </Text>
      </div>
      <div {...stylex.props(styles.summaries)}>
        {summaries.map((summary) => (
          <div
            key={summary.course.id}
            {...stylex.props(styles.summary, study.divider)}
          >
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
                  <span {...stylex.props(styles.endRowLabel)}>Studiato</span>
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
      {summaries.map(
        (summary) =>
          summary.challenge !== undefined && (
            <Challenge key={summary.challenge} topicId={summary.challenge} />
          )
      )}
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
              Continua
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
  readonly summary?: SessionProgress["round"];
  readonly progress: SessionProgress;
  readonly activity: Activity | undefined;
  /** Counts finished activities, so two tasks in a row never share a key. */
  readonly turn: number;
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

  const plan = buildSession(inputs, {
    guided: true,
    courseId,
    minutes: 15,
    now: startedAt,
  });

  const saved = readOpenSession();

  const begun =
    restore(learner, saved?.courseId === courseId ? saved : undefined) ??
    startRounds(
      startSession(curriculum, plan, minutes, startedAt),
      sectionsFor
    );

  const first = currentActivity(curriculum, learner.state, begun);

  return {
    activity: first.activity,
    more: offersMore(learner, learner.state, courseId, startedAt),
    progress: first.progress,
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
  const { activity, more, progress, turn } = running;

  useEffect(() => {
    if (activity) {
      markSessionOpen({
        at: Date.now(),
        minutes: props.minutes,
        courseId,
        progress: JSON.stringify(progress),
        revision: revision(learner),
      });
    } else {
      markSessionClosed();
    }
  }, [activity, progress, courseId, props.minutes, learner]);

  const lastVerdict = useRef(progress.attempt);

  const saveVerdict = useCallback(
    (verdict: Verdict) => {
      if (!activity || lastVerdict.current?.verdict === verdict) {
        return;
      }

      const saved = checkpoint(
        activity,
        lastVerdict.current,
        verdict,
        Date.now()
      );

      if (!saved) {
        return;
      }

      lastVerdict.current = saved.attempt;
      recordMany(saved.events);
      setRunning((current) => ({
        ...current,
        progress: { ...current.progress, attempt: saved.attempt },
      }));
    },
    [activity]
  );

  const [result, setResult] = useState<GuideResult>();
  const notice = result && <Feedback result={result} final />;

  const done = useCallback(
    (events: readonly LearnerEvent[], feedback?: GuideResult) => {
      setResult(feedback);
      const now = Date.now();

      const elapsed = Math.max(
        0,
        Math.min((hidden.current || now) - since.current, DAY_MS)
      );

      since.current = now;

      if (hidden.current) {
        hidden.current = now;
      }

      const attempt = lastVerdict.current;
      lastVerdict.current = undefined;

      const remaining = attempt
        ? events.filter(
            (e) =>
              e._tag !== "ItemAnswered" &&
              e._tag !== "ProblemAnswered" &&
              e._tag !== "VerdictOverruled"
          )
        : events;

      recordMany(
        activity && elapsed > 0
          ? [
              ...remaining,
              {
                _tag: "StudyTimeLogged",
                at: now,
                courseId: activity.courseId,
                minutes: elapsed / 60_000,
              },
            ]
          : remaining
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

      const next = currentActivity(curriculum, state, finished);

      const round = stepRound(
        progress,
        next,
        activity
          ? resultFor(activity, attempt, !!attempt && repaired(attempt.id))
          : undefined
      );

      if (attempt) {
        clearRepair(attempt.id);
      }

      setRunning({
        summary: round.summary,
        activity: next.activity,
        more: offersMore(learner, state, courseId, now),
        progress: round.progress,
        turn: turn + 1,
      });
    },
    [activity, courseId, learner, progress, turn]
  );

  const exit = () => {
    void navigate({ to: "/" });
  };

  const parts = activity === undefined ? undefined : partsOf(activity);

  if (activity === undefined || parts === undefined) {
    return (
      <SessionChrome notice={notice} blocks={progress.blocks} onExit={exit}>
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
        />
      </SessionChrome>
    );
  }

  const TaskView = tasks[activity._tag];
  const count = roundSize(progress);
  const completed = progress.round?.length ?? 0;
  const reading = activity._tag === "Reading" || activity._tag === "Example";

  const label = reading
    ? "In breve"
    : `Domanda ${Math.min(completed + 1, count)} di ${count}`;

  if (running.summary) {
    return (
      <SessionChrome
        blocks={[]}
        onExit={exit}
        bar={{
          label: `${parts.course.title} · Completato`,
          share: 1,
          color: parts.course.color,
        }}
      >
        <RoundEnd
          course={parts.course}
          lines={running.summary}
          next={() => {
            since.current = Date.now();
            setRunning({ ...running, summary: undefined });
          }}
          leave={exit}
        />
      </SessionChrome>
    );
  }

  const caption = activity._tag === "Diagnostic" ? "Verifica" : label;

  return (
    <SessionChrome
      blocks={[]}
      bar={{
        label: `${parts.course.title} · ${caption}`,
        color: parts.course.color,
        share: Math.min(
          1,
          (completed + (progress.attempt ? 1 : 0)) / Math.max(1, count)
        ),
      }}
      onExit={exit}
      exitLabel="Pausa"
      notice={notice}
    >
      <TaskView
        attempt={progress.attempt}
        saveVerdict={saveVerdict}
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
