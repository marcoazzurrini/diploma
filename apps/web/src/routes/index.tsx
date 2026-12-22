import {
  buildSession,
  courseLoad,
  courseReadiness,
  placementShare,
} from "@diploma/core";
import type { SessionLength, Task } from "@diploma/core";
import type { Course, CourseId } from "@diploma/course-format";
import { caseFor } from "@diploma/courses";
import { Button, IconTile, Text } from "@diploma/ui";
import { color, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { courses, curriculum } from "../app/courses.ts";
import {
  formatDay,
  formatExamDay,
  formatMinutes,
  formatPercent,
} from "../app/format.ts";
import { useLearner } from "../app/learner.ts";
import type { Learner } from "../app/learner.ts";
import { useOpenSession } from "../app/open-session.ts";
import { CourseIcon } from "../components/course-icon.tsx";
import { subjectFill } from "../components/level-scale.tsx";
import { Shell } from "../components/shell.tsx";

type Ready = Extract<Learner, { status: "ready" }>;

const styles = stylex.create({
  column: {
    display: "flex",
    flexDirection: "column",
    gap: 48,
    maxWidth: 1240,
    width: "100%",
  },
  examDay: { color: color.fgMuted, fontSize: 14, lineHeight: "20px" },
  examName: { flex: 1, fontSize: 14, fontWeight: 500, lineHeight: "20px" },
  examRow: { alignItems: "center", display: "flex", gap: 12, height: 32 },
  grid: {
    alignItems: "start",
    columnGap: 60,
    display: "grid",
    gridTemplateColumns: {
      "@media (max-width: 1320px)": "1fr",
      default: "minmax(0, 840px) 340px",
    },
    rowGap: 48,
  },
  head: { display: "flex", flexDirection: "column", gap: 4 },
  hidden: { display: "none" },
  panel: {
    backgroundColor: color.bgSubtle,
    borderRadius: radius.lg,
    display: "flex",
    flexDirection: "column",
    gap: 16,
    padding: 20,
  },
  panelTitle: {
    color: color.fgMuted,
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: "0.04em",
    lineHeight: "16px",
    textTransform: "uppercase",
  },
  pick: { alignItems: "center", display: "flex", gap: 6 },
  readyBar: {
    backgroundColor: color.bgActive,
    borderRadius: radius.full,
    height: 6,
    overflow: "hidden",
  },
  readyFill: (share: number) => ({ width: `${share * 100}%` }),
  readyFillBase: { borderRadius: radius.full, height: "100%" },
  readyHead: { alignItems: "center", display: "flex", gap: 12 },
  readyItem: { display: "flex", flexDirection: "column", gap: 8 },
  readyName: { flex: 1, fontSize: 14, fontWeight: 500, lineHeight: "20px" },
  readyValue: { fontSize: 14, fontWeight: 600, lineHeight: "20px" },
  resume: {
    alignItems: "center",
    display: "flex",
    gap: 16,
    justifyContent: "space-between",
  },
  row: {
    alignItems: "center",
    borderBlockEndColor: color.border,
    borderBlockEndStyle: "solid",
    borderBlockEndWidth: 1,
    display: "flex",
    gap: 16,
    minHeight: 72,
  },
  rowText: { display: "flex", flex: 1, flexDirection: "column", minWidth: 0 },
  section: { display: "flex", flexDirection: "column", gap: 14 },
  sectionTight: { display: "flex", flexDirection: "column", gap: 6 },
  side: { marginBlockStart: { "@media (max-width: 1320px)": 0, default: 40 } },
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

  let action = (
    <Button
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
        onClick={() => {
          onTest(course.id);
        }}
      >
        {testing ? "Riprendi il test" : "Inizia"}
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
        <Text variant="small">{status}</Text>
      </div>
      {action}
    </li>
  );
};

const exams = courses
  .flatMap((course) =>
    course.exams.map((exam) => ({ ...exam, course: course.title }))
  )
  .toSorted((first, second) => first.date.localeCompare(second.date));

const list = stylex.create({
  root: { listStyle: "none", margin: 0, padding: 0 },
});

const taskTitle = (first: Task | undefined): string | undefined => {
  if (!first) {
    return undefined;
  }

  const title = curriculum.topics.get(first.topicId)?.title;

  return first._tag === "Lesson"
    ? (caseFor(first.topicId)?.prompt ?? title)
    : title;
};

const Today = () => {
  const learner = useLearner();
  const navigate = useNavigate();
  const { now } = Route.useLoaderData();
  const open = useOpenSession();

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

  const loads = courses.map((course) =>
    courseLoad(inputsOf(learner), course.id, now)
  );

  const anyStarted = loads.some((load) => load.started);

  const first = buildSession(inputsOf(learner), {
    guided: true,
    minutes: 15,
    now,
  })
    .blocks.at(0)
    ?.tasks.at(0);

  const placement =
    courses.find(
      (course) =>
        learner.state.placements.has(course.id) &&
        !courseLoad(inputsOf(learner), course.id, now).started
    ) ?? courses.find((_, index) => !loads[index]?.started);

  const suggestion = taskTitle(first);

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
          <Text variant="small">{formatDay(now)}</Text>
          <Text variant="h1">Oggi</Text>
        </div>
        <div {...stylex.props(styles.grid)}>
          <section {...stylex.props(styles.section)}>
            <Text as="h2" variant="title">
              {open
                ? "Da dove eri rimasto"
                : (suggestion ?? (placement ? placement.title : "Sei in pari"))}
            </Text>
            {open || first || placement ? (
              <>
                <Text variant="body">
                  {open || first
                    ? "Una domanda alla volta. Puoi fermarti quando vuoi."
                    : "Partiamo da una domanda per capire cosa sai già."}
                </Text>
                <div>
                  <Button size="large" variant="primary" onClick={launch}>
                    {open ||
                    (!first &&
                      placement &&
                      learner.state.placements.has(placement.id))
                      ? "Riprendi"
                      : "Inizia"}
                  </Button>
                </div>
              </>
            ) : null}
          </section>
          <aside
            {...stylex.props(
              styles.panel,
              styles.side,
              !anyStarted && styles.hidden
            )}
          >
            <span {...stylex.props(styles.panelTitle)}>Prontezza</span>
            {courses.map((course) => {
              const share = courseReadiness(
                curriculum,
                learner.state,
                course.id,
                now
              );

              return (
                <div key={course.id} {...stylex.props(styles.readyItem)}>
                  <div {...stylex.props(styles.readyHead)}>
                    <span {...stylex.props(styles.readyName)}>
                      {course.title}
                    </span>
                    <span {...stylex.props(styles.readyValue)}>
                      {formatPercent(share)}
                    </span>
                  </div>
                  <div {...stylex.props(styles.readyBar)}>
                    <div
                      {...stylex.props(
                        styles.readyFillBase,
                        subjectFill(course.color),
                        styles.readyFill(share)
                      )}
                    />
                  </div>
                </div>
              );
            })}
          </aside>
          <section {...stylex.props(styles.sectionTight)}>
            <Text as="h2" variant="title">
              Materie
            </Text>
            <ul {...stylex.props(list.root)}>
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
          <aside {...stylex.props(styles.panel, styles.side)}>
            <span {...stylex.props(styles.panelTitle)}>Esami</span>
            <div>
              {exams.map((exam) => (
                <div key={exam.id} {...stylex.props(styles.examRow)}>
                  <span {...stylex.props(styles.examName)}>
                    {exam.title} · {exam.course}
                  </span>
                  <span {...stylex.props(styles.examDay)}>
                    {formatExamDay(exam.date)}
                  </span>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </Shell>
  );
};

export const Route = createFileRoute("/")({
  component: Today,
  loader: () => ({ now: Date.now() }),
});
