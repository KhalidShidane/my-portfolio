import mongoose from 'mongoose';

/**
 * Deny-list of JWT ids that were logged out before expiring.
 * MongoDB's TTL monitor deletes each entry once the token would have expired anyway.
 */
const revokedTokenSchema = new mongoose.Schema({
  jti: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true },
});

revokedTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RevokedToken = mongoose.model('RevokedToken', revokedTokenSchema);
