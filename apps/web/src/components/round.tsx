import type { Course } from "@diploma/course-format";
import type { Section } from "@diploma/courses";
import type { RoundResult } from "@diploma/flows";
import { Button, IconTile, Text } from "@diploma/ui";
import { color, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { ArrowRight, Check, RotateCcw } from "lucide-react";

import { CourseIcon } from "./course-icon.tsx";
import { Speech } from "./speech.tsx";
import { study } from "./study.stylex.ts";

const fade = stylex.keyframes({ from: { opacity: 0 }, to: { opacity: 1 } });

const styles = stylex.create({
  show: {
    "@media (prefers-reduced-motion: no-preference)": {
      animationName: fade,
      animationDuration: "180ms",
      animationTimingFunction: "ease-out",
    },
  },
  line: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    overflowWrap: "anywhere",
  },
  row: { display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" },
  recap: {
    display: "grid",
    gap: 16,
    borderRadius: radius.lg,
    padding: 22,
    backgroundColor: color.bgMuted,
  },
  passed: { color: color.success, flexShrink: 0 },
  retry: { color: color.tagOrangeFg, flexShrink: 0 },
});

export const ShortReading = ({
  section,
  finish,
}: {
  readonly section: Section;
  readonly finish: () => void;
}) => (
  <section {...stylex.props(study.column, styles.show)}>
    <div {...stylex.props(study.heading)}>
      <Text variant="overline">Un’idea alla volta</Text>
      <Speech text={`${section.title} ${section.text}`} />
    </div>
    <Text as="h1" variant="h2" style={study.title}>
      {section.title}
    </Text>
    {section.text.split("\n\n").map((line) => (
      <Text variant="lesson" key={line}>
        {line}
      </Text>
    ))}
    <div {...stylex.props(styles.row)}>
      <Button variant="primary" size="large" onClick={finish}>
        Prova a ricordare <ArrowRight size={18} aria-hidden />
      </Button>
    </div>
  </section>
);

const outcomes = {
  independent: "Da solo",
  assisted: "Con aiuto",
  retry: "Da riprovare",
  postponed: "Da riprendere",
};

export const RoundEnd = ({
  course,
  lines,
  next,
  leave,
}: {
  readonly course: Course;
  readonly lines: readonly RoundResult[];
  readonly next: () => void;
  readonly leave: () => void;
}) => (
  <section {...stylex.props(study.column, styles.show)}>
    <div {...stylex.props(styles.line)}>
      <IconTile color={course.color} size={40}>
        <CourseIcon icon={course.icon} />
      </IconTile>
      <Text variant="title">{course.title}</Text>
    </div>
    <Text as="h1" variant="h2" style={study.title}>
      Puoi fermarti qui
    </Text>
    <div {...stylex.props(styles.recap)}>
      {lines.map((line, index) => (
        // oxlint-disable-next-line react/no-array-index-key -- a completed round is immutable
        <div key={index} {...stylex.props(styles.line)}>
          {line.outcome === "independent" ? (
            <Check aria-hidden size={22} {...stylex.props(styles.passed)} />
          ) : (
            <RotateCcw aria-hidden size={20} {...stylex.props(styles.retry)} />
          )}
          <Text variant="body">
            {outcomes[line.outcome]} · {line.label}
          </Text>
        </div>
      ))}
    </div>
    <div {...stylex.props(styles.row)}>
      <Button size="large" variant="primary" onClick={next}>
        Continua <ArrowRight aria-hidden size={18} />
      </Button>
      <Button size="large" onClick={leave}>
        Finisci qui
      </Button>
    </div>
  </section>
);
