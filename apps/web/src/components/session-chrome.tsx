import type { BlockProgress } from "@diploma/flows";
import { Button } from "@diploma/ui";
import { color, font, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { X } from "lucide-react";
import type { ReactNode } from "react";

import { curriculum } from "../app/courses.ts";
import { subjectFill } from "./level-scale.tsx";
import type { SubjectColor } from "./level-scale.tsx";
import { SaveNotice } from "./save-notice.tsx";

const styles = stylex.create({
  bar: {
    alignItems: "center",
    display: { default: "flex", "@media (min-width: 64rem)": "grid" },
    gridTemplateColumns:
      "minmax(100px, 1fr) minmax(0, 54rem) minmax(100px, 1fr)",
    justifyItems: "start",
    gap: 24,
    height: 72,
    justifyContent: "space-between",
    paddingInline: "clamp(1rem, 4vw, 2rem)",
  },
  block: (minutes: number) => ({ flexBasis: 0, flexGrow: minutes }),
  blockBase: { display: "flex", flexDirection: "column", gap: 8, minWidth: 96 },
  blocks: {
    alignItems: "flex-start",
    display: "flex",
    flex: 1,
    gap: 6,
    justifySelf: "stretch",
    minWidth: 0,
    maxWidth: "54rem",
  },
  body: {
    display: "flex",
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    paddingBlock: 32,
    "::before": { content: '""', flexGrow: 2 },
    "::after": { content: '""', flexGrow: 3 },
    paddingInline: "clamp(1rem, 4vw, 2rem)",
  },
  fill: (share: number) => ({ width: `${share * 100}%` }),
  fillBase: {
    borderRadius: radius.full,
    height: 6,
    "@media (prefers-reduced-motion: no-preference)": {
      transitionProperty: "width",
      transitionDuration: "240ms",
      transitionTimingFunction: "ease-out",
    },
  },
  label: {
    alignItems: "center",
    display: "flex",
    fontSize: 15,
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
  spacer: { width: "clamp(0px, 30vw - 130px, 76px)" },
  track: {
    backgroundColor: color.bgActive,
    borderRadius: radius.full,
    height: 6,
    overflow: "clip",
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
  readonly notice?: ReactNode;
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
  notice,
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
              </div>
            </div>
          );
        })}
      </div>
      <div {...stylex.props(styles.spacer)} />
    </header>
    <SaveNotice />
    <main {...stylex.props(styles.body)}>
      {notice}
      {children}
    </main>
  </div>
);
