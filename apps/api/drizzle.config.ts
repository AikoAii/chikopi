import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "mysql",
  schema: "./src/db/schema/index.ts",
  out: "./src/db/migrations",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "mysql://chikopi_app:chikopi_dev_pass@127.0.0.1:3306/chikopi",
  },
});
