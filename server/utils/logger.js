/* eslint-disable no-console */
/** Minimal structured logger. Never pass request bodies or secrets to it. */
const silent = () => process.env.NODE_ENV === 'test';
const stamp = () => new Date().toISOString();

export const logger = {
  info: (msg) => !silent() && console.log(`[${stamp()}] INFO  ${msg}`),
  warn: (msg) => !silent() && console.warn(`[${stamp()}] WARN  ${msg}`),
  error: (msg, err) =>
    !silent() && console.error(`[${stamp()}] ERROR ${msg}`, err?.stack ?? err?.message ?? ''),
};
