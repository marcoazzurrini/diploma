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
| `courses` | Course packages. The two here are short demonstrations |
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
