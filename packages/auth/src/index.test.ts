import { expect, test } from "bun:test";

import { parseAllowedEmails } from "./index.ts";

test("allowed emails are read from a comma-separated setting", () => {
  expect(parseAllowedEmails(" A@Example.com, b@example.com ,")).toEqual([
    "a@example.com",
    "b@example.com",
  ]);
  expect(parseAllowedEmails(undefined)).toEqual([]);
});
