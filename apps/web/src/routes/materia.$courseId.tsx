import {
  missingPrerequisites,
  SESSION_LENGTHS,
  topicDueAt,
  topicStage,
  topicStatus,
} from "@diploma/core";
import type { SessionLength, TopicStage, TopicStatus } from "@diploma/core";
import { CourseId } from "@diploma/course-format";
import type { Course, Topic } from "@diploma/course-format";
import { Button, IconTile, Tag, Text } from "@diploma/ui";
import { color, font, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { curriculum } from "../app/courses.ts";
import { useLearner } from "../app/learner.ts";
import type { Learner } from "../app/learner.ts";
import { CourseIcon } from "../components/course-icon.tsx";
import { subjectFill } from "../components/level-scale.tsx";
import { Shell } from "../components/shell.tsx";
import {
  dueText,
  stageLabel,
  stageTag,
  StatusIcon,
} from "../components/topic-bits.tsx";

type Ready = Extract<Learner, { status: "ready" }>;

const styles = stylex.create({
  bar: { alignItems: "center", display: "flex", gap: 3 },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: 32,
    maxWidth: 1000,
    width: "100%",
  },
  dot: { borderRadius: radius.full, flexShrink: 0, height: 8, width: 8 },
  due: {
    color: color.fgMuted,
    flexShrink: 0,
    fontSize: 14,
    textAlign: "end",
    width: 88,
  },
  empty: { paddingBlock: 24 },
  filter: {
    backgroundColor: { ":hover": color.bgActive, default: color.bgMuted },
    borderRadius: radius.full,
    borderStyle: "none",
    color: color.fg,
    cursor: "pointer",
    fontFamily: font.sans,
    fontSize: 14,
    fontWeight: 500,
    lineHeight: "20px",
    paddingBlock: 6,
    paddingInline: 14,
  },
  filterOn: { backgroundColor: color.primary, color: color.primaryFg },
  filters: { alignItems: "center", display: "flex", flexWrap: "wrap", gap: 8 },
  head: { alignItems: "center", display: "flex", gap: 16 },
  legend: { alignItems: "center", display: "flex", flexWrap: "wrap", gap: 20 },
  legendItem: {
    alignItems: "center",
    color: color.fgMuted,
    display: "flex",
    fontSize: 14,
    gap: 6,
  },
  list: { listStyle: "none", margin: 0, padding: 0 },
  pick: { alignItems: "center", display: "flex", gap: 6 },
  row: {
    alignItems: "center",
    borderBlockEndColor: color.border,
    borderBlockEndStyle: "solid",
    borderBlockEndWidth: 1,
    color: color.fg,
    display: "flex",
    gap: 14,
    minHeight: 56,
    paddingBlock: 8,
    textDecoration: "none",
  },
  rowText: { display: "flex", flex: 1, flexDirection: "column", minWidth: 0 },
  segment: (count: number) => ({ flexGrow: count }),
  segmentBase: { borderRadius: radius.full, flexBasis: 0, height: 8 },
  summary: { display: "flex", flexDirection: "column", gap: 12 },
  title: { flex: 1 },
  unit: { display: "flex", flexDirection: "column" },
  unitHead: { alignItems: "center", display: "flex", gap: 12, minHeight: 40 },
});

const tones = stylex.create({
  examReady: { backgroundColor: color.success },
  inProgress: { backgroundColor: color.borderStrong },
  learned: { backgroundColor: color.fgMuted },
  todo: { backgroundColor: color.bgActive },
});

/** The stages in the order of the summary bar, each with the plural used under it. */
const STAGES = [
  { plural: "padroneggiati", stage: "mastered" },
  { plural: "pronti", stage: "examReady" },
  { plural: "appresi", stage: "learned" },
  { plural: "in corso", stage: "inProgress" },
  { plural: "da fare", stage: "todo" },
] as const;

const FILTERS = [
  { id: "all", label: "Tutti" },
  { id: "due", label: "Da ripassare" },
  { id: "started", label: "In corso" },
  { id: "locked", label: "Bloccati" },
] as const;

type Filter = (typeof FILTERS)[number]["id"];

interface Row {
  readonly topic: Topic;
  readonly stage: TopicStage;
  readonly status: TopicStatus;
  readonly dueAt: number | undefined;
  /** Title of the topic a locked topic waits for. */
  readonly waitsFor: string | undefined;
}

const rowsOf = (course: Course, learner: Ready, now: number): readonly Row[] =>
  course.topics.map((topic) => {
    const [missing] = missingPrerequisites(curriculum, learner.state, topic.id);

    return {
      dueAt: topicDueAt(curriculum, learner.state, topic.id),
      stage: topicStage(curriculum, learner.state, topic.id, now),
      status: topicStatus(curriculum, learner.state, topic.id),
      topic,
      waitsFor:
        missing === undefined
          ? undefined
          : curriculum.topics.get(missing)?.title,
    };
  });

const matches = (row: Row, filter: Filter, now: number): boolean => {
  if (filter === "due") {
    return row.dueAt !== undefined && row.dueAt <= now;
  }

  if (filter === "started") {
    return row.stage === "inProgress" || row.status === "relearning";
  }

  return filter === "locked" ? row.status === "locked" : true;
};

interface TopicRowProps {
  readonly row: Row;
  readonly now: number;
}

const TopicRow = ({ now, row }: TopicRowProps) => (
  <li>
    <Link
      params={{ topicId: row.topic.id }}
      to="/argomento/$topicId"
      {...stylex.props(styles.row)}
    >
      <StatusIcon stage={row.stage} status={row.status} />
      <span {...stylex.props(styles.rowText)}>
        <Text variant="label">{row.topic.title}</Text>
        {row.status === "locked" && row.waitsFor !== undefined ? (
          <Text variant="caption">Aspetta: {row.waitsFor}</Text>
        ) : null}
      </span>
      {row.stage === "todo" ? null : (
        <Tag color={stageTag[row.stage]}>{stageLabel[row.stage]}</Tag>
      )}
      <span {...stylex.props(styles.due)}>{dueText(row.dueAt, now)}</span>
    </Link>
  </li>
);

interface SubjectProps {
  readonly course: Course;
  readonly learner: Ready;
  readonly now: number;
}

const Subject = ({ course, learner, now }: SubjectProps) => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Filter>("all");
  const [picking, setPicking] = useState(false);
  const rows = rowsOf(course, learner, now);
  const shown = rows.filter((row) => matches(row, filter, now));
  const units = Map.groupBy(shown, (row) => row.topic.unit ?? "");

  const countOf = (stage: TopicStage) =>
    rows.filter((row) => row.stage === stage).length;

  const study = (minutes: SessionLength) => {
    void navigate({
      search: { materia: course.id, minuti: minutes },
      to: "/sessione",
    });
  };

  return (
    <div {...stylex.props(styles.column)}>
      <div {...stylex.props(styles.head)}>
        <IconTile color={course.color} size={48}>
          <CourseIcon icon={course.icon} size={24} />
        </IconTile>
        <Text style={styles.title} variant="h1">
          {course.title}
        </Text>
        {picking ? (
          <div {...stylex.props(styles.pick)}>
            {SESSION_LENGTHS.map((minutes) => (
              <Button
                key={minutes}
                onClick={() => {
                  study(minutes);
                }}
                size="large"
              >
                {minutes}
              </Button>
            ))}
          </div>
        ) : (
          <Button
            onClick={() => {
              setPicking(true);
            }}
            size="large"
            variant="primary"
          >
            Studia
          </Button>
        )}
      </div>
      <div {...stylex.props(styles.summary)}>
        <div aria-hidden {...stylex.props(styles.bar)}>
          {STAGES.map(({ stage }) =>
            countOf(stage) === 0 ? null : (
              <span
                key={stage}
                {...stylex.props(
                  styles.segmentBase,
                  stage === "mastered"
                    ? subjectFill(course.color)
                    : tones[stage],
                  styles.segment(countOf(stage))
                )}
              />
            )
          )}
        </div>
        <div {...stylex.props(styles.legend)}>
          {STAGES.map(({ plural, stage }) => (
            <span key={stage} {...stylex.props(styles.legendItem)}>
              <span
                {...stylex.props(
                  styles.dot,
                  stage === "mastered"
                    ? subjectFill(course.color)
                    : tones[stage]
                )}
              />
              {countOf(stage)} {plural}
            </span>
          ))}
        </div>
      </div>
      <div {...stylex.props(styles.filters)}>
        {FILTERS.map((entry) => (
          <button
            aria-pressed={filter === entry.id}
            key={entry.id}
            onClick={() => {
              setFilter(entry.id);
            }}
            type="button"
            {...stylex.props(
              styles.filter,
              filter === entry.id && styles.filterOn
            )}
          >
            {entry.label}
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <Text style={styles.empty} variant="body">
          Nessun argomento in questo elenco.
        </Text>
      ) : (
        [...units].map(([unit, unitRows]) => (
          <section key={unit} {...stylex.props(styles.unit)}>
            {unit === "" ? null : (
              <div {...stylex.props(styles.unitHead)}>
                <Text as="h2" style={styles.title} variant="title">
                  {unit}
                </Text>
              </div>
            )}
            <ul {...stylex.props(styles.list)}>
              {unitRows.map((row) => (
                <TopicRow key={row.topic.id} now={now} row={row} />
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
};

const SubjectPage = () => {
  const { courseId } = Route.useParams();
  const { now } = Route.useLoaderData();
  const learner = useLearner();
  const course = curriculum.courses.get(CourseId.make(courseId));

  return (
    <Shell learner={learner} now={now}>
      {learner.status === "ready" && course !== undefined ? (
        <Subject course={course} learner={learner} now={now} />
      ) : null}
    </Shell>
  );
};

export const Route = createFileRoute("/materia/$courseId")({
  component: SubjectPage,
  loader: () => ({ now: Date.now() }),
});
