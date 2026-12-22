import { informatica } from "./informatica/index.ts";
import { matematica } from "./matematica/index.ts";
import { storia } from "./storia/index.ts";

/**
 * Every course package the app can load, as raw data. The harness checks each
 * one with `parseCourse` before use.
 */
export const coursePackages = [informatica, matematica, storia];

export { turnsFor } from "./guides.ts";

export { caseFor } from "./cases.ts";

export { connections } from "./storia/connections.ts";

export {
  challengeFor,
  gapPrompt,
  sectionsFor,
  type Section,
} from "./rounds.ts";
