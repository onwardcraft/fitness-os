import { defineConfig } from "drizzle-kit";

export default defineConfig({
  // schema.ts re-exports auth-schema.ts's tables, so listing schema.ts alone is enough.
  schema: "./src/db/schema.ts",
  out: "./migrations",
  dialect: "sqlite",
});
