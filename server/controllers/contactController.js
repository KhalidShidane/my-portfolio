import { createContactMessage } from '../services/contactService.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/response.js';
import { validateContact } from '../validators/contact.validator.js';

/** POST /api/contact — 201 only after the message is stored. */
export async function submitContact(req, res) {
  const { value, errors } = validateContact(req.body);
  if (errors) throw ApiError.validation(errors);

  const saved = await createContactMessage(value);
  return sendSuccess(res, saved, { status: 201 });
}
