import { MESSAGE_STATUSES } from '../../../shared/contentSchemas.js';
import { ContactMessage } from '../../models/index.js';
import { recordActivity } from '../../services/activityService.js';
import { ApiError } from '../../utils/ApiError.js';
import { sendSuccess } from '../../utils/response.js';
import { toPublic, toPublicList } from '../../utils/serialize.js';
import { parseObjectId } from './crudController.js';

const QUERY_KEYS = new Set(['status', 'q', 'page', 'limit']);
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function parseListQuery(query) {
  const unknown = Object.keys(query).filter((key) => !QUERY_KEYS.has(key));
  if (unknown.length)
    throw ApiError.badRequest(`Unknown query parameter(s): ${unknown.join(', ')}`);

  const { status, q } = query;
  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 20);
  if (!Number.isInteger(page) || page < 1) throw ApiError.badRequest('"page" must be ≥ 1.');
  if (!Number.isInteger(limit) || limit < 1 || limit > 100)
    throw ApiError.badRequest('"limit" must be between 1 and 100.');

  const filter = {};
  if (status !== undefined) {
    if (!MESSAGE_STATUSES.includes(status)) throw ApiError.badRequest('Invalid "status".');
    filter.status = status;
  }
  if (q !== undefined) {
    if (typeof q !== 'string' || q.length > 100) throw ApiError.badRequest('Invalid "q".');
    const term = q.trim();
    if (term) {
      const pattern = new RegExp(escapeRegex(term), 'i');
      filter.$or = [{ name: pattern }, { email: pattern }, { subject: pattern }];
    }
  }
  return { filter, page, limit };
}

async function statusCounts() {
  const rows = await ContactMessage.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const counts = Object.fromEntries(MESSAGE_STATUSES.map((s) => [s, 0]));
  for (const { _id, count } of rows) if (_id in counts) counts[_id] = count;
  counts.all = Object.values(counts).reduce((a, b) => a + b, 0);
  return counts;
}

/** GET /api/admin/messages?status=&q=&page=&limit= */
export async function listMessages(req, res) {
  const { filter, page, limit } = parseListQuery(req.query);
  const [items, total, counts] = await Promise.all([
    ContactMessage.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('-__v')
      .lean(),
    ContactMessage.countDocuments(filter),
    statusCounts(),
  ]);
  return sendSuccess(res, toPublicList(items), {
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)), counts },
  });
}

/** GET /api/admin/messages/:id */
export async function getMessage(req, res) {
  const doc = await ContactMessage.findById(parseObjectId(req.params.id, 'Message'))
    .select('-__v')
    .lean();
  if (!doc) throw ApiError.notFound('Message not found.');
  return sendSuccess(res, toPublic(doc));
}

/** PATCH /api/admin/messages/:id  { status: 'new' | 'read' | 'resolved' } */
export async function updateMessageStatus(req, res) {
  const body = req.body ?? {};
  const unknown = Object.keys(body).filter((key) => key !== 'status');
  if (unknown.length || !MESSAGE_STATUSES.includes(body.status)) {
    throw ApiError.validation({
      status: `Status must be one of: ${MESSAGE_STATUSES.join(', ')}.`,
    });
  }

  const doc = await ContactMessage.findByIdAndUpdate(
    parseObjectId(req.params.id, 'Message'),
    { status: body.status },
    { new: true, runValidators: true },
  )
    .select('-__v')
    .lean();
  if (!doc) throw ApiError.notFound('Message not found.');

  await recordActivity({
    action: 'status-changed',
    resource: 'message',
    resourceId: doc._id,
    label: `${doc.subject} → ${body.status === 'new' ? 'unread' : body.status}`,
    adminId: req.admin.id,
  });
  return sendSuccess(res, toPublic(doc));
}

/** DELETE /api/admin/messages/:id */
export async function deleteMessage(req, res) {
  const doc = await ContactMessage.findByIdAndDelete(
    parseObjectId(req.params.id, 'Message'),
  ).lean();
  if (!doc) throw ApiError.notFound('Message not found.');
  await recordActivity({
    action: 'deleted',
    resource: 'message',
    resourceId: doc._id,
    label: doc.subject,
    adminId: req.admin.id,
  });
  return sendSuccess(res, { id: String(doc._id) });
}
