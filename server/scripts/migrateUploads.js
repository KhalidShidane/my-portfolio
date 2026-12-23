/* eslint-disable no-console */
/**
 * Copy files from the legacy upload folder (server/uploads) into MongoDB GridFS.
 *
 *   npm run uploads:migrate
 *
 * - NON-DESTRUCTIVE: disk files are never deleted or modified.
 * - Idempotent: files already in GridFS are skipped.
 * - Point MONGODB_URI at the database you want to fill (e.g. your Atlas database)
 *   to take uploaded files with you to production.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { connectDatabase, disconnectDatabase, redactUri } from '../config/database.js';
import { loadConfig } from '../config/env.js';
import {
  findFile,
  MIME_BY_EXTENSION,
  saveFile,
  UPLOAD_NAME_PATTERN,
} from '../services/fileStorage.js';

async function main() {
  const config = loadConfig();
  const names = (await readdir(config.uploads.dir).catch(() => [])).filter((n) =>
    UPLOAD_NAME_PATTERN.test(n),
  );
  await connectDatabase(config.mongoUri);
  console.log(
    `Copying ${names.length} file(s) from ${config.uploads.dir} → ${redactUri(config.mongoUri)}`,
  );

  let copied = 0;
  let skipped = 0;
  for (const name of names) {
    if (await findFile(name)) {
      skipped += 1;
      continue;
    }
    const buffer = await readFile(join(config.uploads.dir, name));
    await saveFile(name, buffer, MIME_BY_EXTENSION[name.split('.').pop()]);
    copied += 1;
  }
  console.log(`Done: ${copied} copied, ${skipped} already present. Disk files were left in place.`);
}

main()
  .catch((err) => {
    console.error(`\n✖ ${err.message}\n`);
    process.exitCode = 1;
  })
  .finally(() => disconnectDatabase());
