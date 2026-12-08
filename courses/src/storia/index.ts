import { belleEpoque } from "./unit-01-belle-epoque.ts";

/**
 * The Storia course of the fifth year. It follows the programme of the
 * school, one unit per file, in the order the programme lists them.
 */
export const storia = {
  color: "brown",
  exams: [
    { date: "2027-05-17", id: "storia.preliminare", title: "Preliminare" },
  ],
  icon: "landmark",
  id: "storia",
  title: "Storia",
  topics: [...belleEpoque],
  version: 1,
};
