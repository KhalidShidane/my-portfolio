/* eslint-disable no-console */
/**
 * Copy portfolio content from one MongoDB database to another
 * (typically: local development → MongoDB Atlas before going live).
 *
 *   SOURCE_MONGODB_URI=mongodb://127.0.0.1:27017/developer_portfolio \
 *   TARGET_MONGODB_URI="mongodb+srv://…/developer_portfolio" \
 *   npm run data:copy                     (add -- --include-admins to copy admin accounts)
 *
 * - NON-DESTRUCTIVE: never deletes or overwrites. Documents whose _id already
 *   exists in the target are skipped, so it is safe to run more than once.
 * - Copies content, contact messages, the activity log and uploaded files (GridFS).
 *   Admin accounts are copied only with --include-admins (password hashes, never plain text).
 * - Run `npm run uploads:migrate` first if older uploads still live only on disk.
 */
import mongoose from 'mongoose';
import { redactUri } from '../config/database.js';

const CONTENT = [
  'projects',
  'skills',
  'experiences',
  'educations',
  'contactmessages',
  'activitylogs',
  'uploads.files',
  'uploads.chunks',
];

async function copyCollection(source, target, name) {
  const docs = await source.collection(name).find().toArray();
  if (!docs.length) return { name, source: 0, inserted: 0, skipped: 0 };
  try {
    const result = await target.collection(name).insertMany(docs, { ordered: false });
    return { name, source: docs.length, inserted: result.insertedCount, skipped: 0 };
  } catch (err) {
    // Duplicate _id (E11000) means the document is already there — skip it.
    const inserted = err.result?.insertedCount ?? err.insertedCount ?? 0;
    const nonDuplicate = (err.writeErrors ?? []).filter((e) => e.code !== 11000);
    if (err.code !== 11000 && !err.writeErrors) throw err;
    if (nonDuplicate.length) throw nonDuplicate[0];
    return { name, source: docs.length, inserted, skipped: docs.length - inserted };
  }
}

async function main() {
  const sourceUri = process.env.SOURCE_MONGODB_URI || process.env.MONGODB_URI;
  const targetUri = process.env.TARGET_MONGODB_URI;
  if (!sourceUri || !targetUri) {
    throw new Error('Set SOURCE_MONGODB_URI (or MONGODB_URI) and TARGET_MONGODB_URI.');
  }
  if (sourceUri === targetUri) throw new Error('Source and target are the same database.');

  const collections = process.argv.includes('--include-admins') ? [...CONTENT, 'admins'] : CONTENT;
  const source = await mongoose
    .createConnection(sourceUri, { serverSelectionTimeoutMS: 8000 })
    .asPromise();
  const target = await mongoose
    .createConnection(targetUri, { serverSelectionTimeoutMS: 8000 })
    .asPromise();
  console.log(`From ${redactUri(sourceUri)}\nTo   ${redactUri(targetUri)}\n`);

  try {
    const report = [];
    for (const name of collections) report.push(await copyCollection(source.db, target.db, name));
    console.table(report);
    console.log('Nothing was deleted or overwritten.');
  } finally {
    await Promise.all([source.close(), target.close()]);
  }
}

main().catch((err) => {
  console.error(`\n✖ ${err.message}\n`);
  process.exitCode = 1;
});
