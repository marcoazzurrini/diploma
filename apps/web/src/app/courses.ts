import { buildCurriculum } from "@diploma/core";
import { parseCourse } from "@diploma/course-format";
import type { Course } from "@diploma/course-format";
import { coursePackages } from "@diploma/courses";
import { Result } from "effect";

const loaded: Course[] = [];

for (const raw of coursePackages) {
  const parsed = parseCourse(raw);

  if (Result.isSuccess(parsed)) {
    loaded.push(parsed.success);
  } else {
    // A broken package must not take the other courses down with it.
    console.error("Course package refused", parsed.failure);
  }
}

/** The course packages that passed validation. The app knows nothing else about them. */
export const courses: readonly Course[] = loaded;

export const curriculum = buildCurriculum(courses);
