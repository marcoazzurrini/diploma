import { Schema } from "effect";

import { SharedBatch } from "../src/voice/trace.ts";

const id = process.argv
  .slice(2)
  .find((arg) => arg !== "--local" && arg !== "--transcript");

if (id !== undefined && !/^[a-f0-9-]{36}$/u.test(id)) {
  throw new Error("Provide the complete voice session UUID");
}

const includeText = process.argv.includes("--transcript");

if (includeText && id === undefined) {
  throw new Error("Specify a session UUID to view shared transcripts");
}

const filter =
  id === undefined
    ? "(SELECT session_id FROM voice_trace ORDER BY created DESC, rowid DESC LIMIT 1)"
    : `'${id}'`;

const sql = `SELECT session_id as id, ${includeText ? "events" : "(SELECT json_group_array(json_remove(value, '$.text')) FROM json_each(voice_trace.events)) AS events"} FROM voice_trace WHERE created>=unixepoch()-604800 AND session_id=${filter} ORDER BY seq`;

const proc = Bun.spawn(
  [
    "bunx",
    "wrangler",
    "d1",
    "execute",
    "diploma",
    process.argv.includes("--local") ? "--local" : "--remote",
    "--json",
    "--command",
    sql,
  ],
  { stdout: "pipe", stderr: "inherit" }
);

const output = await new Response(proc.stdout).text();

if ((await proc.exited) !== 0) {
  throw new Error("Cannot read trace");
}

const rows = Schema.decodeUnknownSync(
  Schema.fromJsonString(
    Schema.Array(
      Schema.Struct({
        results: Schema.Array(
          Schema.Struct({
            id: Schema.String,
            events: Schema.fromJsonString(SharedBatch.fields.events),
          })
        ),
      })
    )
  )
)(output);

const batches = rows.flatMap((row) => row.results);

process.stdout.write(
  `Session ${batches.at(0)?.id ?? "unavailable"}\n    ms   turn  event             value   ref\n`
);

for (const event of batches.flatMap((batch) => batch.events)) {
  process.stdout.write(
    `${String(event.ms).padStart(7)}  ${String(event.turn).padStart(4)}  ${event.name.padEnd(17)} ${String(event.value).padStart(6)}  ${event.ref}${includeText && event.text !== undefined ? `  ${JSON.stringify(event.text)}` : ""}\n`
  );
}
