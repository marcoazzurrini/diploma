/** Secrets and settings of the Worker that `wrangler types` cannot see. */
declare namespace Cloudflare {
  interface Env {
    /** Key for the Claude API. Without it, grading falls back to the learner. */
    ANTHROPIC_API_KEY?: string;
    /** Signs session cookies. Without it, login and sync are switched off. */
    BETTER_AUTH_SECRET?: string;
    /** Comma-separated emails that may create an account. Empty means nobody. */
    ALLOWED_EMAILS?: string;
    /** Overrides the model that grades answers. */
    GRADER_MODEL?: string;
  }
}
