/** Secrets and settings of the Worker that `wrangler types` cannot see. */
declare namespace Cloudflare {
  interface Env {
    ELEVENLABS_API_KEY?: string;
    ELEVENLABS_VOICE_ID?: string;
    /** Key for the Claude API. Without it, grading falls back to the learner. */
    ANTHROPIC_API_KEY?: string;
    /** Signs session cookies. Without it, nobody can sign in. */
    BETTER_AUTH_SECRET?: string;
    /** Client id of the app's OAuth client in Google Cloud. */
    GOOGLE_CLIENT_ID?: string;
    /** Client secret of the app's OAuth client in Google Cloud. */
    GOOGLE_CLIENT_SECRET?: string;
    /** Comma-separated emails that may create an account. Empty means nobody. */
    ALLOWED_EMAILS?: string;
    /** Overrides the model that grades answers. */
    GRADER_MODEL?: string;
    VOICE_TRACE_OWNER_ID?: string;
    GRADER_DAILY_LIMIT?: string;
    LEGACY_LOG_OWNER_ID?: string;
  }
}
