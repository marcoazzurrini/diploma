CREATE TABLE voice_trace (
  user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL,
  seq INTEGER NOT NULL,
  created INTEGER NOT NULL DEFAULT (unixepoch()),
  events TEXT NOT NULL,
  PRIMARY KEY (user_id, session_id, seq)
);
CREATE INDEX voice_trace_time ON voice_trace(created);
