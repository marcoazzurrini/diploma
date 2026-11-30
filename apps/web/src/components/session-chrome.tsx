import type { BlockProgress } from "@diploma/flows";
import { Button } from "@diploma/ui";
import { color, font, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { X } from "lucide-react";
import type { ReactNode } from "react";

import { curriculum } from "../app/courses.ts";
import { formatMinutes } from "../app/format.ts";
import { subjectFill } from "./level-scale.tsx";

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

export interface SessionChromeProps {
  /** The subject blocks of the session. Empty while there is no session to show. */
  readonly blocks: readonly BlockProgress[];
  readonly onExit: () => void;
  readonly children: ReactNode;
}

/**
 * The frame of every session screen: a way out and the subject blocks, and
 * nothing else. There is no sidebar, so nothing competes with the task.
 */
export const SessionChrome = ({
  blocks,
  children,
  onExit,
}: SessionChromeProps) => (
  <div {...stylex.props(styles.page)}>
    <header {...stylex.props(styles.bar)}>
      <Button onClick={onExit} variant="ghost">
        <X aria-hidden size={16} />
        Esci
      </Button>
      <div {...stylex.props(styles.blocks)}>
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
    <main {...stylex.props(styles.body)}>{children}</main>
  </div>
);
