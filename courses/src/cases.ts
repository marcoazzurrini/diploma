import { informaticaCases } from "./informatica/cases.ts";
import { matematicaCases } from "./matematica/cases.ts";
import { storiaCases } from "./storia/cases.ts";

/** An ungraded, spoken entry point. The detailed explanation stays available. */
export interface Case {
  readonly prompt: string;
  readonly answer: string;
}

const cases = new Map([
  ...informaticaCases,
  ...matematicaCases,
  ...storiaCases,
]);

export const caseFor = (id: string) => cases.get(id);
