import { defineConfig } from "drizzle-kit";

/** Used only to generate SQL migrations. Wrangler applies them to D1. */
export default defineConfig({
  dialect: "sqlite",
  out: "./migrations",
  schema: ["./src/auth-schema.ts", "./src/log-schema.ts"],
});
