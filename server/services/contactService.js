import { ContactMessage } from '../models/index.js';

/** Persist a validated, sanitised contact message. Returns only non-sensitive fields. */
export async function createContactMessage(value) {
  const doc = await ContactMessage.create(value);
  return { id: String(doc._id), createdAt: doc.createdAt };
}
