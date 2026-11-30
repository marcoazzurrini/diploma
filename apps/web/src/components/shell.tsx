import { courseLoad } from "@diploma/core";
import { color, font, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { Link } from "@tanstack/react-router";
import { ChartLine, GraduationCap, Settings, Sun } from "lucide-react";
import type { ReactNode } from "react";

import { courses, curriculum } from "../app/courses.ts";
import { formatMinutes } from "../app/format.ts";
import type { Learner } from "../app/learner.ts";
import { CourseIcon } from "./course-icon.tsx";
import { SaveNotice } from "./save-notice.tsx";

const styles = stylex.create({
  brand: {
    alignItems: "center",
    display: "flex",
    gap: 8,
    paddingBlock: 4,
    paddingInline: 8,
  },
  brandMark: {
    alignItems: "center",
    backgroundColor: color.primary,
    borderRadius: radius.sm,
    color: color.primaryFg,
    display: "flex",
    height: 24,
    justifyContent: "center",
    width: 24,
  },
  brandName: { fontSize: 15, fontWeight: 600, lineHeight: "22px" },
  content: {
    display: "flex",
    flex: 1,
    justifyContent: "center",
    minWidth: 0,
    paddingBlock: 88,
    paddingInline: { "@media (max-width: 1100px)": 32, default: 72 },
  },
  count: { color: color.fgSubtle, fontSize: 13 },
  group: { display: "flex", flexDirection: "column", gap: 2 },
  groupTitle: {
    color: color.fgMuted,
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: "0.04em",
    lineHeight: "16px",
    paddingBlockEnd: 6,
    paddingInline: 8,
    textTransform: "uppercase",
  },
  item: {
    alignItems: "center",
    backgroundColor: { ":hover": color.bgHover, default: "transparent" },
    borderRadius: radius.sm,
    color: color.fgMuted,
    display: "flex",
    fontSize: 15,
    fontWeight: 500,
    gap: 8,
    height: 32,
    lineHeight: "22px",
    paddingInline: 8,
    textDecoration: "none",
  },
  itemActive: { backgroundColor: color.bgActive, color: color.fg },
  itemLabel: { flex: 1 },
  main: { display: "flex", flex: 1, flexDirection: "column", minWidth: 0 },
  page: {
    backgroundColor: color.bg,
    color: color.fg,
    display: "flex",
    fontFamily: font.sans,
    minHeight: "100dvh",
  },
  spacer: { flex: 1 },
  sidebar: {
    backgroundColor: color.bgSubtle,
    borderInlineEndColor: color.border,
    borderInlineEndStyle: "solid",
    borderInlineEndWidth: 1,
    display: { "@media (max-width: 860px)": "none", default: "flex" },
    flexDirection: "column",
    flexShrink: 0,
    gap: 24,
    paddingBlock: 16,
    paddingInline: 8,
    width: 248,
  },
});

export interface ShellProps {
  readonly learner: Learner;
  readonly now: number;
  readonly children: ReactNode;
}

/** The app frame outside a session: the sidebar and one page of content. */
export const Shell = ({ children, learner, now }: ShellProps) => (
  <div {...stylex.props(styles.page)}>
    <nav aria-label="Principale" {...stylex.props(styles.sidebar)}>
      <div {...stylex.props(styles.brand)}>
        <span {...stylex.props(styles.brandMark)}>
          <GraduationCap aria-hidden size={15} />
        </span>
        <span {...stylex.props(styles.brandName)}>Diploma</span>
      </div>
      <div {...stylex.props(styles.group)}>
        <Link
          activeProps={stylex.props(styles.item, styles.itemActive)}
          to="/"
          {...stylex.props(styles.item)}
        >
          <Sun aria-hidden size={18} />
          <span {...stylex.props(styles.itemLabel)}>Oggi</span>
        </Link>
        <Link
          activeProps={stylex.props(styles.item, styles.itemActive)}
          to="/progressi"
          {...stylex.props(styles.item)}
        >
          <ChartLine aria-hidden size={18} />
          <span {...stylex.props(styles.itemLabel)}>Progressi</span>
        </Link>
      </div>
      <div {...stylex.props(styles.group)}>
        <span {...stylex.props(styles.groupTitle)}>Materie</span>
        {courses.map((course) => {
          const load =
            learner.status === "ready"
              ? courseLoad(
                  {
                    curriculum,
                    scheduler: learner.scheduler,
                    state: learner.state,
                  },
                  course.id,
                  now
                )
              : undefined;

          return (
            <Link
              activeProps={stylex.props(styles.item, styles.itemActive)}
              key={course.id}
              params={{ courseId: course.id }}
              to="/materia/$courseId"
              {...stylex.props(styles.item)}
            >
              <CourseIcon icon={course.icon} />
              <span {...stylex.props(styles.itemLabel)}>{course.title}</span>
              {load === undefined || load.dueMinutes === 0 ? null : (
                <span {...stylex.props(styles.count)}>
                  {formatMinutes(load.dueMinutes)}
                </span>
              )}
            </Link>
          );
        })}
      </div>
      <span {...stylex.props(styles.spacer)} />
      <Link
        activeProps={stylex.props(styles.item, styles.itemActive)}
        to="/impostazioni"
        {...stylex.props(styles.item)}
      >
        <Settings aria-hidden size={18} />
        <span {...stylex.props(styles.itemLabel)}>Impostazioni</span>
      </Link>
    </nav>
    <div {...stylex.props(styles.main)}>
      <SaveNotice />
      <main {...stylex.props(styles.content)}>{children}</main>
    </div>
  </div>
);
