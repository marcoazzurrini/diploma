import { Schema } from "effect";

import { Batch } from "../src/voice/trace.ts";

const id = process.argv.slice(2).find((arg) => arg !== "--local");

if (id !== undefined && !/^[a-f0-9-]{36}$/u.test(id)) {
  throw new Error("Provide the complete voice session UUID");
}

const filter =
  id === undefined
    ? "(SELECT session_id FROM voice_trace ORDER BY created DESC, rowid DESC LIMIT 1)"
    : `'${id}'`;

const sql = `SELECT session_id as id, events FROM voice_trace WHERE created>=unixepoch()-604800 AND session_id=${filter} ORDER BY seq`;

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
            events: Schema.fromJsonString(Batch.fields.events),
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
    `${String(event.ms).padStart(7)}  ${String(event.turn).padStart(4)}  ${event.name.padEnd(17)} ${String(event.value).padStart(6)}  ${event.ref}\n`
  );
}
