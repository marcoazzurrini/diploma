import { courseReadiness, topicStage } from "@diploma/core";
import type { LearnerEvent } from "@diploma/core";
import type { Course } from "@diploma/course-format";
import { IconTile, Text } from "@diploma/ui";
import { color, radius, shadow } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { createFileRoute } from "@tanstack/react-router";

import { courses, curriculum } from "../app/courses.ts";
import { formatExamDay, formatPercent } from "../app/format.ts";
import { useLearner } from "../app/learner.ts";
import type { Learner } from "../app/learner.ts";
import { CourseIcon } from "../components/course-icon.tsx";
import { subjectFill } from "../components/level-scale.tsx";
import { Shell } from "../components/shell.tsx";

type Ready = Extract<Learner, { status: "ready" }>;

const styles = stylex.create({
  bar: {
    backgroundColor: color.bgActive,
    borderRadius: radius.full,
    height: 8,
    overflow: "hidden",
  },
  card: {
    backgroundColor: color.bg,
    borderRadius: radius.lg,
    boxShadow: `${shadow.ring}, ${shadow["1"]}`,
    display: "flex",
    flexDirection: "column",
    gap: 16,
    padding: 24,
  },
  cards: {
    display: "grid",
    gap: 16,
    gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
  },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: 40,
    maxWidth: 1000,
    width: "100%",
  },
  fill: (share: number) => ({ width: `${share * 100}%` }),
  fillBase: { borderRadius: radius.full, height: "100%" },
  head: { alignItems: "center", display: "flex", gap: 12 },
  name: { flex: 1 },
  row: { alignItems: "baseline", display: "flex", gap: 12, paddingBlock: 4 },
  rowLabel: { color: color.fgMuted, flex: 1, fontSize: 16, lineHeight: "24px" },
  rowValue: { fontSize: 16, fontWeight: 500, lineHeight: "24px" },
  section: { display: "flex", flexDirection: "column", gap: 16 },
});

interface Accuracy {
  /** Answers graded by code, a model or the learner. */
  readonly answers: number;
  /** Verdicts the learner overruled. A high share means the grading is off. */
  readonly overruled: number;
  /** Explicit reviews that followed credit from another topic, and how many passed. */
  readonly audited: number;
  readonly auditPassed: number;
}

const accuracyOf = (
  learner: Ready,
  events: readonly LearnerEvent[]
): Accuracy => {
  const skills = [...learner.state.skills.values()];

  return {
    answers: events.filter(
      (event) =>
        event._tag === "ItemAnswered" || event._tag === "ProblemAnswered"
    ).length,
    auditPassed: skills.reduce((sum, skill) => sum + skill.auditPasses, 0),
    audited: skills.reduce((sum, skill) => sum + skill.auditCases, 0),
    overruled: new Set(
      events.flatMap((event) =>
        event._tag === "VerdictOverruled" ? [event.answerId] : []
      )
    ).size,
  };
};

interface CourseCardProps {
  readonly course: Course;
  readonly learner: Ready;
  readonly now: number;
}

/** Readiness of one subject: the share of topics known today, and where the rest stand. */
const CourseCard = ({ course, learner, now }: CourseCardProps) => {
  const share = courseReadiness(curriculum, learner.state, course.id, now);

  const stages = course.topics.map((topic) =>
    topicStage(curriculum, learner.state, topic.id, now)
  );

  const count = (wanted: readonly string[]) =>
    stages.filter((stage) => wanted.includes(stage)).length;

  return (
    <div {...stylex.props(styles.card)}>
      <div {...stylex.props(styles.head)}>
        <IconTile color={course.color} size={36}>
          <CourseIcon icon={course.icon} />
        </IconTile>
        <Text style={styles.name} variant="title">
          {course.title}
        </Text>
        <Text variant="title">{formatPercent(share)}</Text>
      </div>
      {course.exams.map((exam) => (
        <div key={exam.id} {...stylex.props(styles.row)}>
          <span {...stylex.props(styles.rowLabel)}>{exam.title}</span>
          <time dateTime={exam.date}>{formatExamDay(exam.date)}</time>
        </div>
      ))}
      <div aria-hidden {...stylex.props(styles.bar)}>
        <div
          {...stylex.props(
            styles.fillBase,
            subjectFill(course.color),
            styles.fill(share)
          )}
        />
      </div>
      <div>
        <div {...stylex.props(styles.row)}>
          <span {...stylex.props(styles.rowLabel)}>Pronti per l’esame</span>
          <span {...stylex.props(styles.rowValue)}>
            {count(["mastered", "examReady"])}
          </span>
        </div>
        <div {...stylex.props(styles.row)}>
          <span {...stylex.props(styles.rowLabel)}>Appresi</span>
          <span {...stylex.props(styles.rowValue)}>{count(["learned"])}</span>
        </div>
        <div {...stylex.props(styles.row)}>
          <span {...stylex.props(styles.rowLabel)}>Da fare</span>
          <span {...stylex.props(styles.rowValue)}>
            {count(["inProgress", "todo"])}
          </span>
        </div>
      </div>
    </div>
  );
};

const Progress = () => {
  const learner = useLearner();
  const { now } = Route.useLoaderData();

  if (learner.status !== "ready") {
    return (
      <Shell learner={learner} now={now}>
        {null}
      </Shell>
    );
  }

  const accuracy = accuracyOf(learner, learner.events);

  return (
    <Shell learner={learner} now={now}>
      <div {...stylex.props(styles.column)}>
        <Text variant="h1">Progressi</Text>
        <div {...stylex.props(styles.cards)}>
          {courses.map((course) => (
            <CourseCard
              course={course}
              key={course.id}
              learner={learner}
              now={now}
            />
          ))}
        </div>
        <section {...stylex.props(styles.section)}>
          <Text as="h2" variant="title">
            Affidabilità
          </Text>
          <div {...stylex.props(styles.card)}>
            <div>
              <div {...stylex.props(styles.row)}>
                <span {...stylex.props(styles.rowLabel)}>
                  Risposte valutate
                </span>
                <span {...stylex.props(styles.rowValue)}>
                  {accuracy.answers}
                </span>
              </div>
              <div {...stylex.props(styles.row)}>
                <span {...stylex.props(styles.rowLabel)}>
                  Verdetti che hai contestato
                </span>
                <span {...stylex.props(styles.rowValue)}>
                  {accuracy.overruled}
                </span>
              </div>
              <div {...stylex.props(styles.row)}>
                <span {...stylex.props(styles.rowLabel)}>
                  Ripassi superati dopo un credito indiretto
                </span>
                <span {...stylex.props(styles.rowValue)}>
                  {accuracy.audited === 0
                    ? "—"
                    : `${accuracy.auditPassed} su ${accuracy.audited}`}
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Shell>
  );
};

export const Route = createFileRoute("/progressi")({
  component: Progress,
  loader: () => ({ now: Date.now() }),
});
