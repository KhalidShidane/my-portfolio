/* eslint-disable no-console */
/**
 * Create the dashboard administrator (there is no public registration).
 *
 *   npm run admin:create                                   → prompts for email + password
 *   npm run admin:create -- --email you@example.com        → prompts for password only
 *   npm run admin:create -- --email you@example.com --reset-password
 *
 * Non-interactive (CI / hosting shell): set ADMIN_EMAIL and ADMIN_PASSWORD in the
 * environment for this one command. Passwords are NEVER accepted as CLI arguments
 * (they would end up in shell history) and are never printed.
 */
import readline from 'node:readline';
import { connectDatabase, disconnectDatabase, redactUri } from '../config/database.js';
import { ConfigError, loadConfig } from '../config/env.js';
import { AdminAccountError, upsertAdmin } from '../services/adminAccountService.js';
import { PASSWORD_MIN_LENGTH } from '../validators/auth.validator.js';

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(name);
const option = (name) => {
  const index = argv.indexOf(name);
  return index !== -1 ? argv[index + 1] : undefined;
};

/** Ask a question; when `hidden`, typed characters are not echoed. */
function ask(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true,
    });
    let muted = false;
    // Documented way to mask readline input (prevents echoing the password).
    rl._writeToOutput = (text) => {
      if (!muted) rl.output.write(text);
      else if (/[\r\n]/.test(text)) rl.output.write('\n');
    };
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
    muted = hidden;
  });
}

async function main() {
  if (argv.some((arg) => arg.startsWith('--password'))) {
    throw new AdminAccountError(
      'Do not pass passwords as arguments. Use the prompt or the ADMIN_PASSWORD env variable.',
    );
  }

  const config = loadConfig();
  const interactive = process.stdin.isTTY;
  const resetPassword = flag('--reset-password');

  let email = option('--email') ?? process.env.ADMIN_EMAIL;
  let password = process.env.ADMIN_PASSWORD;
  const name = option('--name') ?? process.env.ADMIN_NAME ?? '';

  if (!email) {
    if (!interactive) throw new AdminAccountError('Provide --email or ADMIN_EMAIL.');
    email = await ask('Admin email: ');
  }
  if (!password) {
    if (!interactive)
      throw new AdminAccountError('Set ADMIN_PASSWORD when not running interactively.');
    console.log(`Password: at least ${PASSWORD_MIN_LENGTH} characters, with letters and numbers.`);
    password = await ask('Password: ', { hidden: true });
    const confirm = await ask('Confirm password: ', { hidden: true });
    if (password !== confirm) throw new AdminAccountError('Passwords do not match.');
  }

  await connectDatabase(config.mongoUri);
  console.log(`Database: ${redactUri(config.mongoUri)}`);

  const result = await upsertAdmin({ email, password, name, resetPassword });
  console.log(
    result.action === 'created'
      ? `\n✔ Admin account created for ${result.email}. Sign in at /admin/login\n`
      : `\n✔ Password reset for ${result.email}. Existing sessions were signed out.\n`,
  );
}

main()
  .catch((err) => {
    const known = err instanceof AdminAccountError || err instanceof ConfigError;
    console.error(`\n✖ ${known ? err.message : `Unexpected error: ${err.message}`}\n`);
    process.exitCode = 1;
  })
  .finally(() => disconnectDatabase());
