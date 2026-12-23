import mongoose from 'mongoose';
import { logger } from '../utils/logger.js';

// Reject unknown query fields and neutralise `$`-operators smuggled into filters.
mongoose.set('strictQuery', true);
mongoose.set('sanitizeFilter', true);

/** Host part of a connection string, with credentials removed — safe to log. */
export function redactUri(uri) {
  try {
    const { protocol, host, pathname } = new URL(uri);
    return `${protocol}//${host}${pathname}`;
  } catch {
    return '[invalid MongoDB URI]';
  }
}

export async function connectDatabase(uri, { autoIndex = true } = {}) {
  mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));
  mongoose.connection.on('reconnected', () => logger.info('MongoDB reconnected'));

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000, autoIndex });
  logger.info(`MongoDB connected → ${redactUri(uri)}`);
  return mongoose.connection;
}

export const disconnectDatabase = () => mongoose.disconnect();

export const isDatabaseConnected = () => mongoose.connection.readyState === 1;
