import { expect, test } from "bun:test";

import { runCheck } from "./checkers.ts";
import { formulaTex, readFormula, sameFormula } from "./formula.ts";

test("two spellings of one function count as the same formula", () => {
  expect(sameFormula("2x^3 + 4x", "4x + 2x^3")).toBe(true);
  expect(sameFormula("2x^2 + 2x", "2x(x+1)")).toBe(true);
  expect(sameFormula("x^2/2", "0,5 x²")).toBe(true);
  expect(sameFormula("sqrt(x)", "x^(1/2)")).toBe(true);
});

test("a different function is not the same formula", () => {
  expect(sameFormula("2x^3 + 4x", "2x^3 + 4")).toBe(false);
  expect(sameFormula("2x - x^2", "x^2 - 2x")).toBe(false);
});

test("a formula that cannot be read is wrong, and says why", () => {
  expect(readFormula("(x+1")).toEqual({ _tag: "Unread", problem: "bracket" });
  expect(readFormula("")).toEqual({ _tag: "Unread", problem: "empty" });
  expect(readFormula("2 +* x")._tag).toBe("Unread");
  expect(sameFormula("x+1", "(x+1")).toBe(false);
});

test("a readable formula has a preview", () => {
  expect(formulaTex("x^2/2")).toContain("frac");
  expect(formulaTex("(x")).toBeUndefined();
});

test("a formula check runs through the same entry as the other checks", () => {
  const check = { _tag: "Formula", expected: "2x^3 + 4x" } as const;

  expect(runCheck(check, "2x(x^2+2)")).toBe("right");
  expect(runCheck(check, "6x^2")).toBe("wrong");
});

test("letters side by side are a product, and known names stay whole", () => {
  expect(sameFormula("6*a^2*b - 3*a*b", "6a^2b - 3ab")).toBe(true);
  expect(sameFormula("x*y", "yx")).toBe(true);
  expect(sameFormula("x*y", "x+y")).toBe(false);
  expect(sameFormula("x*sqrt(x)", "xsqrt(x)")).toBe(true);
  expect(sameFormula("log(x)", "ln(x)")).toBe(true);
  expect(sameFormula("sin(x) + e^(2x)", "sen(x) + e^(2x)")).toBe(true);
  expect(sameFormula("2*pi*x", "2pi x")).toBe(true);
  expect(sameFormula("log10(x)", "log10(x)")).toBe(true);
});
