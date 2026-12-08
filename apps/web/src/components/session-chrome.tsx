import type { BlockProgress } from "@diploma/flows";
import { Button } from "@diploma/ui";
import { color, font, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { X } from "lucide-react";
import type { ReactNode } from "react";

import { curriculum } from "../app/courses.ts";
import { formatMinutes } from "../app/format.ts";
import { subjectFill } from "./level-scale.tsx";
import type { SubjectColor } from "./level-scale.tsx";
import { SaveNotice } from "./save-notice.tsx";

const styles = stylex.create({
  bar: {
    alignItems: "center",
    display: "flex",
    gap: 24,
    height: 72,
    justifyContent: "space-between",
    paddingInline: 32,
  },
  block: (minutes: number) => ({ flexBasis: 0, flexGrow: minutes }),
  blockBase: { display: "flex", flexDirection: "column", gap: 8, minWidth: 96 },
  blocks: {
    alignItems: "flex-start",
    display: "flex",
    flex: 1,
    gap: 6,
    maxWidth: 720,
  },
  body: {
    display: "flex",
    flex: 1,
    justifyContent: "center",
    paddingBlockEnd: 96,
    paddingBlockStart: { "@media (max-height: 900px)": 48, default: 112 },
    paddingInline: 32,
  },
  // A lesson is a page of text, not a task: it starts right under the bar.
  bodyReading: { paddingBlockStart: 32 },
  fill: (share: number) => ({ width: `${share * 100}%` }),
  fillBase: { height: "100%" },
  label: {
    alignItems: "center",
    display: "flex",
    fontSize: 13,
    gap: 6,
    lineHeight: "18px",
  },
  minutes: { color: color.fgMuted },
  name: { color: color.fg, fontWeight: 600 },
  page: {
    backgroundColor: color.bgSubtle,
    display: "flex",
    flexDirection: "column",
    fontFamily: font.sans,
    minHeight: "100dvh",
  },
  spacer: { width: 76 },
  track: {
    backgroundColor: color.bgActive,
    borderRadius: radius.full,
    height: 4,
    overflow: "hidden",
  },
});

/** One labelled progress bar, for a flow that is not split into subjects. */
export interface ChromeBar {
  readonly label: string;
  readonly share: number;
  readonly color: SubjectColor;
}

export interface SessionChromeProps {
  /** The subject blocks of the session. Empty while there is no session to show. */
  readonly blocks: readonly BlockProgress[];
  /** A single bar shown in place of the blocks, as in a placement test. */
  readonly bar?: ChromeBar;
  /** The word on the way out. A session says "Esci". */
  readonly exitLabel?: string;
  readonly onExit: () => void;
  /** Starts the content right under the bar, for a lesson read at length. */
  readonly reading?: boolean;
  readonly children: ReactNode;
}

/**
 * The frame of every session screen: a way out and the subject blocks, and
 * nothing else. There is no sidebar, so nothing competes with the task.
 */
export const SessionChrome = ({
  bar,
  blocks,
  children,
  exitLabel = "Esci",
  onExit,
  reading = false,
}: SessionChromeProps) => (
  <div {...stylex.props(styles.page)}>
    <header {...stylex.props(styles.bar)}>
      <Button onClick={onExit} variant="ghost">
        <X aria-hidden size={16} />
        {exitLabel}
      </Button>
      <div {...stylex.props(styles.blocks)}>
        {bar === undefined ? null : (
          <div {...stylex.props(styles.blockBase, styles.block(1))}>
            <div {...stylex.props(styles.track)}>
              <div
                {...stylex.props(
                  styles.fillBase,
                  subjectFill(bar.color),
                  styles.fill(bar.share)
                )}
              />
            </div>
            <div {...stylex.props(styles.label)}>
              <span {...stylex.props(styles.name)}>{bar.label}</span>
            </div>
          </div>
        )}
        {blocks.map((block) => {
          const course = curriculum.courses.get(block.courseId);

          return course === undefined ? null : (
            <div
              key={block.courseId}
              {...stylex.props(styles.blockBase, styles.block(block.minutes))}
            >
              <div {...stylex.props(styles.track)}>
                <div
                  {...stylex.props(
                    styles.fillBase,
                    subjectFill(course.color),
                    styles.fill(
                      block.total === 0 ? 1 : block.done / block.total
                    )
                  )}
                />
              </div>
              <div {...stylex.props(styles.label)}>
                <span {...stylex.props(styles.name)}>{course.title}</span>
                <span {...stylex.props(styles.minutes)}>
                  {formatMinutes(block.minutes)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <div {...stylex.props(styles.spacer)} />
    </header>
    <SaveNotice />
    <main {...stylex.props(styles.body, reading && styles.bodyReading)}>
      {children}
    </main>
  </div>
);
