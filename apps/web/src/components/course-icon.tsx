import type { Icon } from "@diploma/course-format";
import {
  BookOpen,
  Code,
  Database,
  GraduationCap,
  HeartPulse,
  Kanban,
  Landmark,
  Languages,
  Network,
  Sigma,
} from "lucide-react";

const icons = {
  "book-open": BookOpen,
  code: Code,
  database: Database,
  "graduation-cap": GraduationCap,
  "heart-pulse": HeartPulse,
  kanban: Kanban,
  landmark: Landmark,
  languages: Languages,
  network: Network,
  sigma: Sigma,
} as const satisfies Record<Icon, typeof Sigma>;

export interface CourseIconProps {
  readonly icon: Icon;
  readonly size?: number;
}

/** Draws the icon a course named for its subject. */
export const CourseIcon = ({ icon, size = 18 }: CourseIconProps) => {
  const Glyph = icons[icon];

  return <Glyph aria-hidden size={size} />;
};
