/** Secrets and settings of the Worker that `wrangler types` cannot see. */
declare namespace Cloudflare {
  interface Env {
    /** Key for the Claude API. Without it, grading falls back to the learner. */
    ANTHROPIC_API_KEY?: string;
    /** Overrides the model that grades answers. */
    GRADER_MODEL?: string;
  }
}
