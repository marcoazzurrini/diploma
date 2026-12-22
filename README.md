# Diploma

A study app built as a harness: it knows the format of a course, never its content. A course is a data package of topics, links between them, questions and rubrics. The harness schedules reviews and lessons, grades answers and tracks what the learner knows.

## How it works

- **The answer log is the source of truth.** Every answer is appended to a log in the browser. The learner state (memory cards, ability ratings, credit between topics) is rebuilt from the log, so a threshold can change without losing history.
- **Two kinds of topic.** A knowledge item has one FSRS card. A skill topic has one FSRS card and an ability rating on the scale of problem difficulty; each review serves a fresh problem.
- **Grading.** Code checks run first (text, numbers, formulas compared by value). What code cannot judge goes to a language model. If the model is out of reach, a short answer is self-marked and a long one is postponed.
- **Private, with offline data.** Every page needs a login. An account starts with Google, and only the allowed emails get in; a signed-in user can add passkeys in the settings and sign in with them afterwards. Answers are stored on the device first and synced between devices afterwards.

## Layout

| Path | What it holds |
| --- | --- |
| `apps/web` | The app: TanStack Start on Cloudflare Workers |
| `packages/core` | Learner model, scheduler and session builder. Pure, no I/O |
| `packages/course-format` | The schema of a course package, and its validator |
| `packages/grading` | Code checks and the model grader's prompt and reply reader |
| `packages/flows` | The answer flow (XState with Effect) and session progress |
| `packages/log` | The answer log on Effect's event log, and its HTTP sync |
| `packages/db` | Drizzle schema and migrations for D1 |
| `packages/auth` | Better Auth configuration |
| `packages/ui` | Design tokens and components (Base UI, StyleX) |
| `courses` | Course packages for informatica, matematica and storia |
| `.penna` | The design canvas the screens were built from |

## Commands

```sh
bun install
bun run dev      # the app at http://localhost:3000
bun run check    # format, lint, typecheck and tests
bun run deploy   # build and deploy to Cloudflare
```

## Settings

Set these on the Worker with `bunx wrangler secret put <NAME>`, from `apps/web`. For local runs, put them in `apps/web/.dev.vars`.

| Name | Purpose |
| --- | --- |
| `BETTER_AUTH_SECRET` | Signs session cookies. Without it, nobody can sign in |
| `GOOGLE_CLIENT_ID` | Client id of the OAuth client in Google Cloud |
| `GOOGLE_CLIENT_SECRET` | Client secret of the same OAuth client |
| `ALLOWED_EMAILS` | Comma-separated emails that may create an account. Empty means nobody can |
| `ANTHROPIC_API_KEY` | Lets the server ask Claude to grade. Without it, answers are self-marked or postponed |
| `GRADER_MODEL` | Optional. The model that grades; defaults to `claude-opus-5-5` |

The OAuth client is of type "Web application". Its authorised redirect URI is `<origin>/api/auth/callback/google`, once for the deployed origin and once for `http://localhost:3000`. A local development server without the Google settings runs without login.

A passkey is bound to the host name it was created on, so the deployed app and `localhost` each need their own, and a passkey stops working if the app moves to another address.

The database is D1. Apply migrations with `bunx wrangler d1 migrations apply diploma --remote`.

## Upgrading existing installations

Run `bun run check` and `bun run build` before release. Back up D1, retain the original browser profiles and apply the D1 migrations before deploying the Worker. Migration 0003 adds the grading allowance table. Refresh all open tabs after deployment. Older clients lack the owner header and cannot sync with this release.

The first visit per account on each browser requires a network connection. The app restores server history before showing the learner state. Later navigation in an open session can work offline. In **Impostazioni → Progressi**, the last server contact and outstanding upload count refer to this tab. The JSON export contains active learning events, including any pending local saves. It is a readable copy, not a complete journal backup. Keep exports private.

The old browser database did not identify its owner. The new app preserves it and never assumes that the current account owns it. If work exists only in the old browser, temporarily set the Worker variable `LEGACY_LOG_OWNER_ID` to the verified original user's D1 ID. Reload that account on the original device and choose **Recupera progressi precedenti** in settings. Only do this on a profile used exclusively by that learner. It reuses original entry IDs, so duplicate uploads are safe. A generation mismatch blocks automatic recovery of superseded logs. Keep those profiles for manual reconciliation. Verify the recovered history on a second device, then remove the variable.

## Operations

- The grader reserves up to 100 requests per account per UTC day by default. Change `GRADER_DAILY_LIMIT` to set a different count or use zero to disable paid calls. Failed provider calls consume a reservation. The cap counts requests, not currency. Tasks exceeding 25 items or 64,000 serialized characters use the existing fallback.
- The email allowlist controls registration. To revoke access, remove the address and revoke existing sessions and login methods. Local browser data survives sign-out. Use separate OS profiles on shared machines.
- For a course reset, run `bun scripts/reset-course.ts <courseId> --local` from `apps/web` to preview a local reset. Omit `--local` for the deployed database. Supply `--user <id>` when needed. Only add `--apply` after inspecting the preview and backing up the journal. Finish open sessions first. A reset appends a cutoff using the operator's clock. Events for that course dated at or before the cutoff remain stored but are excluded from replay, even if uploaded later. Check device clocks. Other subjects are untouched.
- Before a rollback, ensure the target version understands course reset markers and account-scoped journals. Keep a database snapshot and the corresponding Worker version together. Avoid reverting to a client that can discard local databases.

## Guided study and optional audio

Oggi starts a guided round with up to one due review and one eligible topic. The time parameter in old links remains supported. Use Pausa to leave. The browser keeps the queue, current teaching step and typed answers locally per account. A changed event log or course version causes the planner to rebuild the queue. Graded answers are committed on Continua. Guided checks and repair attempts do not change the grade.

Apply D1 migration 0004 before enabling speech. Set ELEVENLABS_API_KEY as a Worker secret and optionally ELEVENLABS_VOICE_ID to a voice available to that account. The authenticated endpoint allows 200 speech requests per account per UTC day, independently of grading. No device speech synthesis is used.

Ascolta sends the displayed text to ElevenLabs Flash v2.5. Detta starts microphone capture. Trascrivi or the one-minute limit sends the recording to ElevenLabs Scribe v3. Review the transcript before submitting. Cancel or leave the screen to discard an unfinished recording. Diploma does not persist the audio. Provider retention settings apply. The text workflow works without audio credentials.

### Studia a voce · Storia

Open a Storia session, tap **Studia a voce**, allow the microphone and use headphones. Speak Italian or English. The tutor replies in Italian. The latest reply stays visible. Expand **Domanda di partenza** to see how the conversation began. Try “indietro” or “no, go back” to return to the explanation or the previous reading step. “Ripeti la domanda” restores the prompt. “Più piano”, “velocità normale”, “fammi pensare”, “dammi un indizio” and “salta” also work. “Pausa” turns off the microphone and returns to text. The session can continue into another guided Storia block automatically. Leaving the page or 110 seconds without a change of state ends capture. Keep the screen on. The browser requests a wake lock when available. Background and locked-screen support depend on the device.

- Set Worker secrets `ELEVENLABS_API_KEY` and `ANTHROPIC_API_KEY`. The app requests a single-use token for [Scribe Realtime](https://elevenlabs.io/docs/api-reference/speech-to-text/v-1-speech-to-text-realtime). The browser streams speech directly to ElevenLabs after local Silero detection, including a short lead-in. Idle keepalives use synthetic silence. About 640 ms of quiet triggers finalization. If the socket is unavailable or finalization times out, the Worker transcribes the completed WAV via Scribe v3. Both paths specify Italian with English as the secondary language. If a live transcript contains non-Latin letters, the app retries the original WAV once before grading. A second script mismatch leaves the turn ungraded. Each token, WAV and synthesis request consumes one speech reservation. A live connection can carry many turns.
- Partial transcripts are for display. Commands and exact checks run locally on the final transcript. Open conversations and silent assessment use the grading allowance and Claude Opus 5.6 via the Anthropic API at low effort. The tutor accepts the structured text response even when thinking blocks precede it. The tutor receives course material, the transcript and up to four exchanges from this objective. Each opening uses the actual course question. Previous questions and answers are excluded when a new objective starts. Playback starts from streamed PCM. For hands-free study, the Worker requests Eleven v3 with Antonio Farina or the configured voice. A short pause separates the example from the question. On a voice or model rejection it tries Talia, then Flash with the configured or legacy voice. The browser keeps the working profile for that session. Conversational speech requests use 1.12× speed. The browser can resume or repeat the current clip from memory. Provider retention policies apply.
- The voice tutor can explore a question, probe an incomplete explanation, change examples, or offer a hint. New or last-missed cards get an explanation first, unless just introduced during the lesson or previously taught. Saying “non lo so” or “I don’t know” immediately gives a course explanation without grading or a model call. The tutor schedules one retry after two other activities when space permits. Reading questions can recur after two other steps within the same lesson. If you interrupt feedback with a question, say “continua” when ready. An unfinished phrase gets a gentle prompt after 5.5 seconds of silence.
- Reading advances the existing lesson checkpoint. Storia uses knowledge items. The same planner and FSRS journal serve both modes. The tutor sees whether a card is new, previously recalled or last missed. Only completed independent card attempts update memory. A separate silent assessment runs during feedback for open answers. It receives the current prompt, course key, rubric and answer without the conversation history. An uncertain result, unsupported quote, missing required point on a positive assessment, or interrupted session before grading finishes leaves memory unchanged. Dialogue and assessments each use one grading reservation. Course openings and direct answers use none. A local assistance flag prevents a hint or an interrupted correction from being counted as unaided recall after switching to text. Assisted and skipped items remain eligible for review.

### Voice diagnostics

Apply migration 0005 before deploying. After stopping, **Diagnostica vocale** shows the session ID. **Scarica registro con trascrizioni** exports the last 2,000 events including recognized words and tutor lines from this tab's memory. Download before starting another session or leaving the page. Keep the file private.

From `apps/web`, run `bun scripts/voice-trace.ts` for the latest production timeline or append a session UUID to select one. Use `--local` for local D1. The authenticated endpoint accepts numeric fields and predefined event names by default. For this personal deployment, the Worker secret `VOICE_TRACE_OWNER_ID` identifies the one account that automatically shares recognized words, rejected script mismatches, tutor playback text and step IDs. The server verifies the authenticated owner on each shared batch. Removing this secret disables automatic transcript collection. Diploma diagnostics never store audio. Recognition is an estimate, and playback can be interrupted. The seven-day window applies to Diploma diagnostics. [Anthropic documents a separate retention requirement for Opus 5.6](https://platform.claude.com/docs/en/models/opus-5-6/overview). For a shared session, use `bun scripts/voice-trace.ts <session-uuid> --transcript` to see these fields. Without that flag the query strips the text before returning results. Uploads are best effort, capped at 2,000 batches per account per day. Queries cover the last seven days. New writes and an hourly Worker trigger delete older batches.

- Read rows in sequence. Times are milliseconds since launch. Each confirmed interruption starts a turn. A step records the reading index and topic ordinal. Input records clip duration. A command or talk records recognition time after the clip and character count.
- Teach marks an explanation, defer schedules a later attempt and revisit marks the return. Model 56 means the provider reported Opus 5.6.
- Token, STT, tutor and TTS events appear at request start and again with round-trip milliseconds and HTTP status. The adjacent server event carries Worker milliseconds to response headers and the upstream HTTP status when available. Playing records the playback offset. Compare its timestamp with input to measure the delay to scheduled playback.
- The voice-profile event records the audio path (1 for the preferred voice, 2 for Talia, 3 for Flash). The reference column shows the last rejected HTTP status if the server switched voices.
- Ready and partial indicate live recognition. Look for socket close codes, timeout and fallback before a slow turn. Noise and resume indicate a false interruption. Match answer and assessment outcomes by the reference number, even if a later step has begun. Evidence, rubric and no-credit explain skipped grades. Advance and finish show when the learner moved on.
