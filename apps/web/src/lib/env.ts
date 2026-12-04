import { z } from "zod";

const webEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  API_INTERNAL_URL: z.string().url().default("http://127.0.0.1:3000"),
  APP_ORIGIN: z.string().url().default("http://localhost:4321"),
});

export type WebEnv = z.infer<typeof webEnvSchema>;

export function parseWebEnv(raw: Record<string, string | undefined> = process.env): WebEnv {
  const result = webEnvSchema.safeParse(raw);
  if (!result.success) {
    const formatted = result.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid Web environment configuration: ${formatted}`);
  }
  return result.data;
}

export const webEnv = parseWebEnv();
