/**
 * Removes one course from a learner's log on the server, so the course starts
 * again from its placement test. Every browser then drops its own copy of the
 * log and reads the server's, because the log's generation goes up.
 *
 * Run it from `apps/web`:
 *
 *   bun scripts/reset-course.ts <courseId>            shows what would go
 *   bun scripts/reset-course.ts <courseId> --apply    removes it
 *
 * Add `--user <id>` when more than one user has a log, and `--local` to work
 * on the local development database instead of the deployed one.
 */
import { Recorded } from "@diploma/log";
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

const payloadSchema = Recorded.events.LearnerEvent?.payloadSchemaBinary;

if (courseId === undefined || payloadSchema === undefined) {
  throw new Error("usage: bun scripts/reset-course.ts <courseId> [--apply]");
}

const decodePayload = Schema.decodeUnknownEffect(payloadSchema);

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
    Effect.flatMap((entries) =>
      Effect.all(entries.map((entry) => decodePayload(entry.payload)))
    )
  )
);

const doomed = rows.flatMap((row, index) => {
  const event = events[index];

  return event?.courseId === courseId ? [{ event, row }] : [];
});

for (const { event, row } of doomed) {
  say(
    `remove  ${row.sequence}  ${event._tag}  ${new Date(event.at).toISOString()}`
  );
}

say(`${doomed.length} of ${rows.length} entries belong to ${courseId}.`);

if (apply && doomed.length > 0) {
  const sequences = doomed.map(({ row }) => row.sequence).join(",");

  await query(
    `DELETE FROM log_entry WHERE user_id = '${userId}' AND sequence IN (${sequences});
     INSERT INTO log_generation (user_id, generation) VALUES ('${userId}', 1)
       ON CONFLICT (user_id) DO UPDATE SET generation = generation + 1`
  );

  say("Removed. Browsers follow at their next sync.");
} else if (!apply) {
  say("Nothing was changed. Add --apply to remove them.");
}
