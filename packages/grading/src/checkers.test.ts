import { expect, test } from "bun:test";

import { parseNumber, runCheck } from "./checkers.ts";
import { normalizeText } from "./text.ts";

test("text is compared without case, accents or punctuation", () => {
  expect(normalizeText("  Il Patto di Londra. ")).toBe("il patto di londra");
  expect(normalizeText("Perché?")).toBe("perche");
});

test("an exact check accepts any listed answer, however it is cased", () => {
  const check = {
    _tag: "Exact",
    accept: ["Giovanni Giolitti", "Giolitti"],
  } as const;

  expect(runCheck(check, "giolitti")).toBe("right");
  expect(runCheck(check, "GIOVANNI GIOLITTI")).toBe("right");
  expect(runCheck(check, "Crispi")).toBe("wrong");
});

test("numbers are read with a comma, a point, a fraction or a minus sign", () => {
  expect(parseNumber("3,5")).toBe(3.5);
  expect(parseNumber(" -4 ")).toBe(-4);
  expect(parseNumber("−4")).toBe(-4);
  expect(parseNumber("4/3")).toBeCloseTo(1.3333);
  expect(parseNumber("1/0")).toBeUndefined();
  expect(parseNumber("x = 3")).toBeUndefined();
});

test("a numeric check allows its tolerance and nothing more", () => {
  const check = { _tag: "Numeric", tolerance: 0.01, value: 1.3333 } as const;
  expect(runCheck(check, "4/3")).toBe("right");
  expect(runCheck(check, "1,33")).toBe("right");
  expect(runCheck(check, "1,4")).toBe("wrong");
  expect(runCheck(check, "tanto")).toBe("wrong");
});

test("an empty answer is wrong, and a missing check is undecided", () => {
  expect(runCheck(undefined, "   ")).toBe("wrong");
  expect(runCheck(undefined, "una spiegazione")).toBe("undecided");
});
