import { expect, test } from "bun:test";

import { parseAllowedEmails } from "./index.ts";
import { hashPassword, verifyPassword } from "./password.ts";

test("a password verifies against its own hash and no other", async () => {
  const hash = await hashPassword("una frase lunga e segreta");

  expect(
    await verifyPassword({ hash, password: "una frase lunga e segreta" })
  ).toBe(true);
  expect(
    await verifyPassword({ hash, password: "una frase lunga e segretA" })
  ).toBe(false);
});

test("the same password hashes differently each time", async () => {
  expect(await hashPassword("stessa")).not.toBe(await hashPassword("stessa"));
});

test("a malformed hash never verifies", async () => {
  expect(
    await verifyPassword({ hash: "senza-separatore", password: "x" })
  ).toBe(false);
});

test("allowed emails are read from a comma-separated setting", () => {
  expect(parseAllowedEmails(" A@Example.com, b@example.com ,")).toEqual([
    "a@example.com",
    "b@example.com",
  ]);
  expect(parseAllowedEmails(undefined)).toEqual([]);
});
