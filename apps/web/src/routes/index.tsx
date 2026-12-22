import {
  buildSession,
  courseLoad,
  courseReadiness,
  placementShare,
} from "@diploma/core";
import type { SessionLength } from "@diploma/core";
import type { Course, CourseId } from "@diploma/course-format";
import { sectionsFor } from "@diploma/courses";
import { currentActivity, roundSize } from "@diploma/flows";
import { Button, IconTile, Text } from "@diploma/ui";
import { color, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { courses, curriculum } from "../app/courses.ts";
import { formatDay, formatMinutes, formatPercent } from "../app/format.ts";
import { useLearner } from "../app/learner.ts";
import type { Learner } from "../app/learner.ts";
import { restore, useOpenSession } from "../app/open-session.ts";
import { CourseIcon } from "../components/course-icon.tsx";
import { subjectFill } from "../components/level-scale.tsx";
import { Shell } from "../components/shell.tsx";

type Ready = Extract<Learner, { status: "ready" }>;

const styles = stylex.create({
  column: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    maxWidth: "64rem",
    minWidth: 0,
    gap: "clamp(2rem, 5dvh, 4rem)",
    paddingBlockStart: "clamp(0px, 8dvh - 60px, 4rem)",
  },
  head: {
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
  },
  date: { fontSize: "1.0625rem", color: color.fgBody },
  focus: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 24,
    backgroundColor: color.bgMuted,
    borderRadius: radius.lg,
    padding: "clamp(1.375rem, 3.5vw, 3rem)",
  },
  context: { display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" },
  kind: { color: color.fgBody, fontSize: "1.0625rem" },
  title: {
    fontSize: "clamp(1.75rem, 1.3rem + 1.35vw, 2.875rem)",
    lineHeight: 1.24,
    letterSpacing: "normal",
    maxWidth: "32ch",
    textWrap: "balance",
    overflowWrap: "anywhere",
  },
  launch: {
    height: 54,
    paddingInline: 26,
    fontSize: "1.125rem",
    gap: 14,
    marginBlockStart: 6,
  },
  section: { display: "flex", flexDirection: "column", gap: 12 },
  list: { listStyle: "none", margin: 0, padding: 0 },
  row: {
    display: "flex",
    alignItems: "center",
    gap: "clamp(.75rem, 2vw, 1.5rem)",
    minHeight: 96,
    paddingBlock: 16,
    borderBlockEndColor: color.border,
    borderBlockEndStyle: "solid",
    borderBlockEndWidth: 1,
  },
  rowText: {
    display: "flex",
    flex: 1,
    flexDirection: "column",
    gap: 5,
    minWidth: 0,
    overflowWrap: "anywhere",
  },
  status: { fontSize: "1rem", lineHeight: 1.5 },
  readiness: {
    display: { default: "flex", "@media (max-width: 760px)": "none" },
    flexDirection: "column",
    gap: 8,
    width: "clamp(8rem, 14vw, 11rem)",
    marginInlineEnd: 12,
  },
  readyBar: {
    backgroundColor: color.bgActive,
    borderRadius: radius.full,
    height: 5,
    overflow: "clip",
  },
  readyFill: (share: number) => ({ width: `${share * 100}%` }),
  readyFillBase: { borderRadius: radius.full, height: "100%" },
  action: { minWidth: 100 },
});

const inputsOf = (learner: Ready) => ({
  curriculum,
  scheduler: learner.scheduler,
  state: learner.state,
});

interface CourseRowProps {
  readonly course: Course;
  readonly learner: Ready;
  readonly now: number;
  readonly onStudy: (courseId: CourseId, minutes: SessionLength) => void;
  /** Opens the placement test of a course that has not been started. */
  readonly onTest: (courseId: CourseId) => void;
}

/** Reviews shown as today's share. A larger backlog is spread over the next days. */
const TODAY_CAP_MINUTES = 60;

const loadText = (dueMinutes: number): string | undefined => {
  if (dueMinutes === 0) {
    return undefined;
  }

  return dueMinutes > TODAY_CAP_MINUTES
    ? `${TODAY_CAP_MINUTES} min oggi`
    : formatMinutes(dueMinutes);
};

/** One subject: what it asks today, and a way to study it alone. */
const CourseRow = ({
  course,
  learner,
  now,
  onStudy,
  onTest,
}: CourseRowProps) => {
  const load = courseLoad(inputsOf(learner), course.id, now);

  const next =
    load.nextLesson === undefined
      ? undefined
      : curriculum.topics.get(load.nextLesson);

  const summary = [loadText(load.dueMinutes), next?.title]
    .filter((part) => part !== undefined)
    .join(" · ");

  const idle = load.dueMinutes === 0 && next === undefined;
  const placement = learner.state.placements.get(course.id);
  const testing = !load.started && placement !== undefined;

  let status = "Non iniziata";

  if (load.started) {
    status = summary || "In pari";
  } else if (testing) {
    const share = placementShare(curriculum, course.id, placement);

    status = `Test di ingresso · ${formatPercent(share)}`;
  }

  const share = load.started
    ? courseReadiness(curriculum, learner.state, course.id, now)
    : undefined;

  let action = (
    <Button
      style={styles.action}
      disabled={idle}
      onClick={() => {
        onStudy(course.id, 15);
      }}
    >
      Studia
    </Button>
  );

  if (!load.started) {
    action = (
      <Button
        style={styles.action}
        onClick={() => {
          onTest(course.id);
        }}
      >
        {testing ? "Riprendi il test" : "Fai il test"}
      </Button>
    );
  }

  return (
    <li {...stylex.props(styles.row)}>
      <IconTile color={course.color}>
        <CourseIcon icon={course.icon} size={20} />
      </IconTile>
      <div {...stylex.props(styles.rowText)}>
        <Text variant="title">{course.title}</Text>
        <Text variant="small" style={styles.status}>
          {status}
        </Text>
      </div>
      {share !== undefined && (
        <div {...stylex.props(styles.readiness)}>
          <div {...stylex.props(styles.head)}>
            <Text variant="small">Prontezza</Text>
            <Text variant="label">{formatPercent(share)}</Text>
          </div>
          <div aria-hidden {...stylex.props(styles.readyBar)}>
            <div
              {...stylex.props(
                styles.readyFillBase,
                subjectFill(course.color),
                styles.readyFill(share)
              )}
            />
          </div>
        </div>
      )}
      {action}
    </li>
  );
};

const invitation = (
  count: number | undefined,
  feedback: boolean,
  kind?: string
) => {
  if (feedback) {
    return "Riparti dalla correzione. La prima risposta è salvata.";
  }

  if (kind === "Diagnostic") {
    return "Una verifica mirata.";
  }

  if (count === 1 || kind === "ItemReview" || kind === "ProblemReview") {
    return "Una domanda, poi scegli se continuare.";
  }

  return "Fino a due esercizi. Puoi fermarti dopo il primo.";
};

const objectiveFor = (
  resumed: ReturnType<typeof currentActivity>["activity"],
  lesson: ReturnType<typeof sectionsFor>,
  newLesson: boolean
) => {
  if (resumed?._tag === "Reading") {
    return lesson?.[resumed.section ?? 0]?.title;
  }

  if (resumed?._tag === "Card") {
    return lesson?.find((section) =>
      section.cards.some((id) => resumed.itemId === `${resumed.topicId}.${id}`)
    )?.title;
  }

  return newLesson && !resumed ? lesson?.[0]?.title : undefined;
};

const nextPlacement = (learner: Ready, now: number) => {
  const loads = courses.map((course) =>
    courseLoad(inputsOf(learner), course.id, now)
  );

  return (
    courses.find(
      (course, index) =>
        learner.state.placements.has(course.id) && !loads[index]?.started
    ) ?? courses.find((_, index) => !loads[index]?.started)
  );
};

const studyLabel = (task: boolean, open: boolean, lesson: boolean) => {
  if (open) {
    return "Sessione in pausa";
  }

  if (!task) {
    return "Test di ingresso";
  }

  return lesson ? "Lezione" : "Ripasso";
};

const firstTask = (learner: Ready, now: number) =>
  buildSession(inputsOf(learner), { guided: true, minutes: 15, now })
    .blocks.at(0)
    ?.tasks.at(0);

const nextStudy = (
  learner: Ready,
  saved: ReturnType<typeof useOpenSession>,
  now: number
) => {
  const progress = restore(learner, saved);

  const resumed =
    progress && currentActivity(curriculum, learner.state, progress).activity;

  const open = resumed ? saved : undefined;

  const first = firstTask(learner, now);
  const placement = nextPlacement(learner, now);
  const task = resumed ?? first;
  const featured = task ? curriculum.courses.get(task.courseId) : placement;
  const topic = task && curriculum.topics.get(task.topicId);

  const continuing = Boolean(
    open ?? (!task && placement && learner.state.placements.has(placement.id))
  );

  const kind = studyLabel(
    Boolean(task),
    Boolean(open),
    first?._tag === "Lesson"
  );

  const action = continuing ? "Riprendi" : "Inizia";

  const count = progress ? roundSize(progress) : undefined;
  const lesson = topic && sectionsFor(topic.id);

  const title =
    objectiveFor(resumed, lesson, first?._tag === "Lesson") ??
    topic?.title ??
    "Scopri da dove partire";

  const hint = invitation(count, progress?.attempt !== undefined, task?._tag);

  return { open, first, placement, task, featured, title, hint, kind, action };
};

const Today = () => {
  const learner = useLearner();
  const navigate = useNavigate();
  const { now } = Route.useLoaderData();
  const saved = useOpenSession();

  if (learner.status !== "ready") {
    return (
      <Shell learner={learner} now={now}>
        <div {...stylex.props(styles.column)}>
          <div {...stylex.props(styles.head)}>
            <Text variant="h1">Oggi</Text>
            {learner.status === "failed" ? (
              <Text variant="body">
                Non riesco ad aprire i tuoi dati su questo dispositivo.
              </Text>
            ) : null}
          </div>
        </div>
      </Shell>
    );
  }

  const start = (minutes: SessionLength, courseId?: CourseId) => {
    void navigate({
      search: { materia: courseId, minuti: minutes },
      to: "/sessione",
    });
  };

  const { open, first, placement, task, featured, title, hint, kind, action } =
    nextStudy(learner, saved, now);

  const launch = () => {
    if (open) {
      start(open.minutes, open.courseId);
    } else if (first) {
      start(15);
    } else if (placement) {
      void navigate({
        params: { courseId: placement.id },
        to: "/test/$courseId",
      });
    }
  };

  return (
    <Shell learner={learner} now={now}>
      <div {...stylex.props(styles.column)}>
        <div {...stylex.props(styles.head)}>
          <Text variant="h1">Oggi</Text>
          <Text variant="small" style={styles.date}>
            {formatDay(now)}
          </Text>
        </div>
        <section {...stylex.props(styles.focus)}>
          {featured ? (
            <>
              <div {...stylex.props(styles.context)}>
                <IconTile color={featured.color} size={40}>
                  <CourseIcon icon={featured.icon} size={22} />
                </IconTile>
                <Text variant="title">{featured.title}</Text>
                <Text variant="body" style={styles.kind}>
                  · {kind}
                </Text>
              </div>
              <Text as="h2" variant="h2" style={styles.title}>
                {title}
              </Text>
              {task && <Text variant="body">{hint}</Text>}
              <Button
                style={styles.launch}
                size="large"
                variant="primary"
                onClick={launch}
              >
                {task ? action : `${action} il test`}{" "}
                <ArrowRight size={20} aria-hidden />
              </Button>
            </>
          ) : (
            <Text as="h2" variant="h2" style={styles.title}>
              Sei in pari
            </Text>
          )}
        </section>
        <section {...stylex.props(styles.section)}>
          <Text as="h2" variant="h3">
            Materie
          </Text>
          <ul {...stylex.props(styles.list)}>
            {courses.map((course) => (
              <CourseRow
                course={course}
                key={course.id}
                learner={learner}
                now={now}
                onStudy={(courseId, minutes) => {
                  start(minutes, courseId);
                }}
                onTest={(courseId) => {
                  void navigate({
                    params: { courseId },
                    to: "/test/$courseId",
                  });
                }}
              />
            ))}
          </ul>
        </section>
      </div>
    </Shell>
  );
};

export const Route = createFileRoute("/")({
  component: Today,
  loader: () => ({ now: Date.now() }),
});
