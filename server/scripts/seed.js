/* eslint-disable no-console */
/**
 * Optional development seed.
 *
 *   npm run seed                         → add sample data to EMPTY collections only
 *   npm run seed -- --reset-samples      → remove old sample records first (asks to confirm)
 *   npm run seed -- --reset-samples --yes  (non-interactive confirmation)
 *
 * Real records (isSample !== true) and contact messages are never deleted.
 * Refuses to run when NODE_ENV=production unless --allow-production is passed.
 */
import readline from 'node:readline/promises';
import { connectDatabase, disconnectDatabase, redactUri } from '../config/database.js';
import { ConfigError, loadConfig } from '../config/env.js';
import { countSampleRecords, runSeed } from '../seed/runSeed.js';

const args = new Set(process.argv.slice(2));
const resetSamples = args.has('--reset-samples');

async function confirm(question) {
  if (args.has('--yes')) return true;
  if (!process.stdin.isTTY) return false;
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(question);
  rl.close();
  return answer.trim().toLowerCase() === 'yes';
}

async function main() {
  const config = loadConfig();
  if (config.isProduction && !args.has('--allow-production')) {
    throw new ConfigError('Seeding is disabled when NODE_ENV=production (use --allow-production).');
  }

  await connectDatabase(config.mongoUri);
  console.log(`Seeding ${redactUri(config.mongoUri)}\n`);

  let confirmed = false;
  if (resetSamples) {
    const count = await countSampleRecords();
    confirmed =
      count === 0 ||
      (await confirm(
        `This will delete ${count} SAMPLE record(s) (isSample: true). Real data is kept. Type "yes" to continue: `,
      ));
    if (!confirmed) {
      console.log('Aborted — nothing was deleted.');
      return;
    }
  }

  const report = await runSeed({ resetSamples, confirmed });
  console.table(report);
}

main()
  .catch((err) => {
    console.error(
      `\n✖ ${err instanceof ConfigError ? 'Configuration error: ' : ''}${err.message}\n`,
    );
    process.exitCode = 1;
  })
  .finally(() => disconnectDatabase());
