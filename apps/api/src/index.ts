import { createApp } from "./app.js";
import { closeDatabasePool } from "./config/database.js";
import { env } from "./config/env.js";
import { logger } from "./middleware/request-id.js";

const app = createApp().listen(env.API_PORT);

logger.info({ port: env.API_PORT, env: env.NODE_ENV }, "ChiKopi API server started");

let isShuttingDown = false;

async function shutdown(signal: string) {
  if (isShuttingDown) return;
  isShuttingDown = true;

  logger.info({ signal }, "Shutting down ChiKopi API server");
  try {
    await app.stop();
    await closeDatabasePool();
    logger.info("Graceful shutdown complete");
    process.exit(0);
  } catch (err) {
    logger.error({ err }, "Error during graceful shutdown");
    process.exit(1);
  }
}

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
