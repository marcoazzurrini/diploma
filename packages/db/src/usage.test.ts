import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { reserveGradingRequest, reserveSpeechRequest } from "./index.ts";

test("grading reservations enforce the account and UTC day limit", () => {
  const db = new Database(":memory:");
  const dir = path.join(import.meta.dir, "../migrations");

  try {
    for (const name of readdirSync(dir)
      .filter((f) => f.endsWith(".sql"))
      .toSorted()) {
      db.run(readFileSync(path.join(dir, name), "utf-8"));
    }

    db.run(
      "INSERT INTO user(id,name,email) VALUES ('a','a','a'),('b','b','b')"
    );
    const speech = db.query(reserveSpeechRequest);
    expect(speech.get("a", 1)).toEqual({ requests: 1 });
    expect(speech.get("a", 1)).toBeNull();
    const reserve = db.query(reserveGradingRequest);
    expect(reserve.get("a", 2)).toEqual({ requests: 1 });
    expect(reserve.get("a", 2)).toEqual({ requests: 2 });
    expect(reserve.get("a", 2)).toBeNull();
    expect(reserve.get("b", 2)).toEqual({ requests: 1 });
    db.run("UPDATE grading_usage SET day=day-1");
    expect(reserve.get("a", 2)).toEqual({ requests: 1 });
  } finally {
    db.close();
  }
});
