/**
 * Appends a course cutoff. Original answers remain available for recovery.
 *
 * Run it from `apps/web`:
 *
 *   bun scripts/reset-course.ts <courseId>            shows what would go
 *   bun scripts/reset-course.ts <courseId> --apply    resets it
 *
 * Add `--user <id>` when more than one user has a log, and `--local` to work
 * on the local development database instead of the deployed one.
 */
import { readHistory, resetEntry } from "@diploma/log";
import { Effect, Schema } from "effect";
import { EventJournal } from "effect/eventlog";

const args = process.argv.slice(2);
const [courseId] = args;
const apply = args.includes("--apply");
const place = args.includes("--local") ? "--local" : "--remote";
const userFlag = args.indexOf("--user");
const askedUser = userFlag === -1 ? undefined : args[userFlag + 1];

/** Reads Wrangler's JSON output: one block of rows per SQL statement. */
const rowsOf = <Row>(row: Schema.Codec<Row>) => {
  const decode = Schema.decodeUnknownSync(
    Schema.Array(Schema.Struct({ results: Schema.Array(row) }))
  );

  return (output: string): readonly Row[] => {
    const parsed: unknown = JSON.parse(output);

    return decode(parsed).flatMap((statement) => statement.results);
  };
};

const readUsers = rowsOf(Schema.Struct({ user_id: Schema.String }));

const readEntries = rowsOf(
  Schema.Struct({ data: Schema.String, sequence: Schema.Number })
);

/** Runs SQL on the database through Wrangler and returns its JSON output. */
const query = async (sql: string): Promise<string> => {
  const run = Bun.spawn(
    [
      "bunx",
      "wrangler",
      "d1",
      "execute",
      "diploma",
      place,
      "--json",
      "--command",
      sql,
    ],
    { stderr: "inherit", stdout: "pipe" }
  );

  const output = await new Response(run.stdout).text();

  if ((await run.exited) !== 0) {
    throw new Error(`wrangler failed on: ${sql}`);
  }

  return output;
};

const bytesOf = (base64: string) =>
  new Uint8Array(Buffer.from(base64, "base64"));

const say = (line: string) => {
  process.stdout.write(`${line}\n`);
};

if (!courseId) {
  throw new Error("usage: bun scripts/reset-course.ts <courseId> [--apply]");
}

const users = readUsers(await query("SELECT DISTINCT user_id FROM log_entry"));

const [onlyUser, ...others] = users;
const userId = askedUser ?? (others.length === 0 ? onlyUser?.user_id : "");

if (userId === undefined || !/^[\w-]+$/u.test(userId)) {
  throw new Error(`${users.length} users have a log: pass --user <id>`);
}

const rows = readEntries(
  await query(
    `SELECT sequence, data FROM log_entry WHERE user_id = '${userId}' ORDER BY sequence`
  )
);

const events = await Effect.runPromise(
  EventJournal.Entry.decodeArray(rows.map((row) => bytesOf(row.data))).pipe(
    Effect.flatMap(readHistory)
  )
);

const count = events.filter((event) => event.courseId === courseId).length;

say(
  `Reset would hide ${count} events for ${courseId}. Other subjects are unchanged.`
);

if (apply && count > 0) {
  const entry = resetEntry(courseId, Date.now());

  const [encoded] = await Effect.runPromise(
    EventJournal.Entry.encodeArray([entry])
  );

  const data = Buffer.from(encoded).toString("base64");
  await query(
    `INSERT INTO log_entry(user_id,entry_id,data) VALUES ('${userId}','${entry.idString}','${data}')`
  );
  say("Reset recorded. Devices follow at their next sync.");
}
