/* eslint-disable no-console */
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase, redactUri } from './config/database.js';
import { ConfigError, loadConfig } from './config/env.js';
import { logger } from './utils/logger.js';

async function main() {
  let config;
  try {
    config = loadConfig();
  } catch (err) {
    if (err instanceof ConfigError) {
      console.error(`\n✖ Configuration error: ${err.message}\n`);
      process.exit(1);
    }
    throw err;
  }

  try {
    await connectDatabase(config.mongoUri, { autoIndex: !config.isProduction });
  } catch (err) {
    // Log the host only — never the full URI (it may contain credentials).
    console.error(
      `\n✖ Could not connect to MongoDB at ${redactUri(config.mongoUri)}: ${err.message}\n`,
    );
    process.exit(1);
  }

  const server = createApp(config).listen(config.port, () => {
    logger.info(`API listening on http://localhost:${config.port} (${config.nodeEnv})`);
  });

  const shutdown = (signal) => {
    logger.info(`${signal} received — shutting down`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  logger.error('Fatal startup error', err);
  process.exit(1);
});
