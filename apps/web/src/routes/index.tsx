import {
  buildSession,
  courseLoad,
  courseReadiness,
  placementShare,
  SESSION_LENGTHS,
} from "@diploma/core";
import type { SessionLength } from "@diploma/core";
import type { Course, CourseId } from "@diploma/course-format";
import { Button, Callout, IconTile, Tag, Text } from "@diploma/ui";
import { color, font, radius, shadow } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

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
  length: {
    backgroundColor: color.bg,
    borderRadius: radius.lg,
    borderStyle: "none",
    boxShadow: {
      ":hover": `${shadow.ring}, ${shadow["2"]}`,
      default: `${shadow.ring}, ${shadow["1"]}`,
    },
    color: color.fg,
    cursor: { ":disabled": "default", default: "pointer" },
    display: "flex",
    flex: 1,
    flexDirection: "column",
    fontFamily: font.sans,
    height: 156,
    justifyContent: "space-between",
    minWidth: 0,
    opacity: { ":disabled": 0.45, default: 1 },
    outlineColor: color.focus,
    outlineOffset: 2,
    outlineStyle: { ":focus-visible": "solid", default: "none" },
    outlineWidth: 3,
    padding: 20,
    textAlign: "start",
    transitionDuration: "200ms",
    transitionProperty: "box-shadow",
  },
  lengthNumber: {
    fontFamily: font.display,
    fontSize: 44,
    fontWeight: 600,
    letterSpacing: "-0.025em",
    lineHeight: "44px",
  },
  lengthTags: {
    alignItems: "flex-start",
    display: "flex",
    flexDirection: "column",
    gap: 4,
  },
  lengthUnit: {
    color: color.fgMuted,
    fontSize: 15,
    fontWeight: 500,
    lineHeight: "22px",
  },
  lengthValue: { alignItems: "baseline", display: "flex", gap: 6 },
  lengths: { alignItems: "center", display: "flex", gap: 12 },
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

/** Subjects a session of this length would cover, in order. */
const subjectsFor = (
  learner: Ready,
  minutes: SessionLength,
  now: number
): readonly Course[] =>
  buildSession(inputsOf(learner), { minutes, now }).blocks.flatMap((block) => {
    const course = curriculum.courses.get(block.courseId);

    return course === undefined ? [] : [course];
  });

interface LengthsProps {
  readonly learner: Ready;
  readonly now: number;
  readonly onPick: (minutes: SessionLength) => void;
}

/** The four session lengths. Picking one starts the session with no further step. */
const Lengths = ({ learner, now, onPick }: LengthsProps) => (
  <div {...stylex.props(styles.lengths)}>
    {SESSION_LENGTHS.map((minutes) => {
      const subjects = subjectsFor(learner, minutes, now);

      return (
        <button
          disabled={subjects.length === 0}
          key={minutes}
          onClick={() => {
            onPick(minutes);
          }}
          type="button"
          {...stylex.props(styles.length)}
        >
          <span {...stylex.props(styles.lengthValue)}>
            <span {...stylex.props(styles.lengthNumber)}>{minutes}</span>
            <span {...stylex.props(styles.lengthUnit)}>min</span>
          </span>
          <span {...stylex.props(styles.lengthTags)}>
            {subjects.map((course) => (
              <Tag color={course.color} key={course.id}>
                {course.title}
              </Tag>
            ))}
          </span>
        </button>
      );
    })}
  </div>
);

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
  const [picking, setPicking] = useState(false);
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
        setPicking(true);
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
  } else if (picking) {
    action = (
      <div {...stylex.props(styles.pick)}>
        {SESSION_LENGTHS.map((minutes) => (
          <Button
            key={minutes}
            onClick={() => {
              onStudy(course.id, minutes);
            }}
          >
            {minutes}
          </Button>
        ))}
      </div>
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

const Today = () => {
  const learner = useLearner();
  const navigate = useNavigate();
  const { now } = Route.useLoaderData();
  const open = useOpenSession(now);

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
  const anyDue = loads.some((load) => load.dueMinutes > 0);

  const openCourse =
    open?.courseId === undefined
      ? undefined
      : curriculum.courses.get(open.courseId)?.title;

  // The heading says the one thing that matters now: where to begin, that
  // today's reviews are done, or simply how much time there is.
  let heading = "Quanto tempo hai?";

  if (!anyStarted) {
    heading = "Da quale materia inizi?";
  } else if (!anyDue) {
    heading = "Ripassi di oggi finiti";
  }

  return (
    <Shell learner={learner} now={now}>
      <div {...stylex.props(styles.column)}>
        <div {...stylex.props(styles.head)}>
          <Text variant="small">{formatDay(now)}</Text>
          <Text variant="h1">Oggi</Text>
        </div>
        {open === undefined ? null : (
          <Callout tone="neutral">
            <div {...stylex.props(styles.resume)}>
              Sessione a metà
              {openCourse === undefined ? "" : ` · ${openCourse}`}
              <Button
                onClick={() => {
                  start(open.minutes, open.courseId);
                }}
                variant="primary"
              >
                Riprendi
              </Button>
            </div>
          </Callout>
        )}
        <div {...stylex.props(styles.grid)}>
          <section
            {...stylex.props(styles.section, !anyStarted && styles.hidden)}
          >
            <Text as="h2" variant="title">
              {heading}
            </Text>
            <Lengths learner={learner} now={now} onPick={start} />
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
              {anyStarted ? "Da fare" : heading}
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
