import { ratingOf, topicDueAt, topicStage, topicStatus } from "@diploma/core";
import { TopicId } from "@diploma/course-format";
import type { Course, Topic } from "@diploma/course-format";
import { Button, Callout, Tag, Text } from "@diploma/ui";
import { color, radius, shadow } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronRight, Search } from "lucide-react";

import { curriculum } from "../app/courses.ts";
import { useLearner } from "../app/learner.ts";
import type { Learner } from "../app/learner.ts";
import { LevelScale } from "../components/level-scale.tsx";
import { Rehearsal } from "../components/rehearsal.tsx";
import { Shell } from "../components/shell.tsx";
import {
  dueText,
  stageLabel,
  stageTag,
  StatusIcon,
} from "../components/topic-bits.tsx";

type Ready = Extract<Learner, { status: "ready" }>;

const styles = stylex.create({
  column: {
    display: "flex",
    flexDirection: "column",
    gap: 32,
    maxWidth: 1000,
    width: "100%",
  },
  crumb: {
    alignItems: "center",
    color: color.fgMuted,
    display: "flex",
    fontSize: 14,
    gap: 6,
    textDecoration: "none",
  },
  head: { display: "flex", flexDirection: "column", gap: 12 },
  level: {
    backgroundColor: color.bgSubtle,
    borderRadius: radius.lg,
    padding: 24,
  },
  link: {
    alignItems: "center",
    color: color.fg,
    display: "flex",
    gap: 12,
    minHeight: 40,
    textDecoration: "none",
  },
  list: { listStyle: "none", margin: 0, padding: 0 },
  meta: { alignItems: "center", display: "flex", gap: 10 },
  panel: {
    borderRadius: radius.lg,
    boxShadow: shadow.ring,
    display: "flex",
    flex: 1,
    flexDirection: "column",
    gap: 8,
    minWidth: 0,
    padding: 24,
  },
  panels: { alignItems: "stretch", display: "flex", gap: 16 },
  titleRow: { alignItems: "flex-start", display: "flex", gap: 16 },
  titleText: { display: "flex", flex: 1, flexDirection: "column", gap: 10 },
});

interface LinkedProps {
  readonly title: string;
  readonly topics: readonly Topic[];
  readonly learner: Ready;
  readonly now: number;
}

/** Topics linked to this one, each with its own state. */
const Linked = ({ learner, now, title, topics }: LinkedProps) => (
  <section {...stylex.props(styles.panel)}>
    <Text variant="overline">{title}</Text>
    <ul {...stylex.props(styles.list)}>
      {topics.map((topic) => (
        <li key={topic.id}>
          <Link
            params={{ topicId: topic.id }}
            to="/argomento/$topicId"
            {...stylex.props(styles.link)}
          >
            <StatusIcon
              size={18}
              stage={topicStage(curriculum, learner.state, topic.id, now)}
              status={topicStatus(curriculum, learner.state, topic.id)}
            />
            <Text variant="label">{topic.title}</Text>
          </Link>
        </li>
      ))}
    </ul>
  </section>
);

interface DetailProps {
  readonly course: Course;
  readonly topic: Topic;
  readonly learner: Ready;
  readonly now: number;
}

const Detail = ({ course, learner, now, topic }: DetailProps) => {
  const navigate = useNavigate();
  const stage = topicStage(curriculum, learner.state, topic.id, now);
  const status = topicStatus(curriculum, learner.state, topic.id);
  const due = dueText(topicDueAt(curriculum, learner.state, topic.id), now);

  const dependsOn = topic.prerequisites.flatMap((link) => {
    const found = curriculum.topics.get(link.topicId);

    return found === undefined ? [] : [found];
  });

  const unlocks = (curriculum.dependents.get(topic.id) ?? []).flatMap((id) => {
    const found = curriculum.topics.get(id);

    return found === undefined ? [] : [found];
  });

  const confirmed =
    topic.kind === "skill"
      ? topic.misconceptions.filter(
          (entry) =>
            learner.state.misconceptions.get(entry.id)?.status === "confirmed"
        )
      : [];

  return (
    <div {...stylex.props(styles.column)}>
      <div {...stylex.props(styles.head)}>
        <Link
          params={{ courseId: course.id }}
          to="/materia/$courseId"
          {...stylex.props(styles.crumb)}
        >
          {course.title}
          {topic.unit === undefined ? null : (
            <>
              <ChevronRight aria-hidden size={14} />
              {topic.unit}
            </>
          )}
        </Link>
        <div {...stylex.props(styles.titleRow)}>
          <div {...stylex.props(styles.titleText)}>
            <Text variant="h1">{topic.title}</Text>
            <div {...stylex.props(styles.meta)}>
              <Tag color={status === "locked" ? "gray" : stageTag[stage]}>
                {status === "locked" ? "Bloccato" : stageLabel[stage]}
              </Tag>
              {due === "" ? null : <Text variant="small">Ripasso: {due}</Text>}
            </div>
          </div>
          <Button
            disabled={status === "locked"}
            onClick={() => {
              void navigate({
                search: { materia: course.id, minuti: 15 },
                to: "/sessione",
              });
            }}
            size="large"
            variant="primary"
          >
            Studia la materia
          </Button>
        </div>
      </div>
      <Rehearsal key={topic.id} topic={topic} />
      {topic.kind === "skill" ? (
        <div {...stylex.props(styles.level)}>
          <LevelScale
            color={course.color}
            rating={ratingOf(learner.state, topic.id)}
          />
        </div>
      ) : null}
      {dependsOn.length + unlocks.length === 0 ? null : (
        <div {...stylex.props(styles.panels)}>
          {dependsOn.length === 0 ? null : (
            <Linked
              learner={learner}
              now={now}
              title="Dipende da"
              topics={dependsOn}
            />
          )}
          {unlocks.length === 0 ? null : (
            <Linked
              learner={learner}
              now={now}
              title="Sblocca"
              topics={unlocks}
            />
          )}
        </div>
      )}
      {confirmed.map((entry) => (
        <Callout
          icon={<Search aria-hidden size={18} />}
          key={entry.id}
          tone="warning"
        >
          Errore ricorrente: {entry.description}
        </Callout>
      ))}
    </div>
  );
};

const TopicPage = () => {
  const { topicId } = Route.useParams();
  const { now } = Route.useLoaderData();
  const learner = useLearner();
  const topic = curriculum.topics.get(TopicId.make(topicId));

  const courseId =
    topic === undefined ? undefined : curriculum.courseOf.get(topic.id);

  const course =
    courseId === undefined ? undefined : curriculum.courses.get(courseId);

  return (
    <Shell learner={learner} now={now}>
      {learner.status === "ready" &&
      topic !== undefined &&
      course !== undefined ? (
        <Detail course={course} learner={learner} now={now} topic={topic} />
      ) : null}
    </Shell>
  );
};

export const Route = createFileRoute("/argomento/$topicId")({
  component: TopicPage,
  loader: () => ({ now: Date.now() }),
});
