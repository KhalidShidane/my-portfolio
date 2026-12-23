import mongoose from 'mongoose';
import { validateContent } from '../../../shared/validateContent.js';
import { recordActivity } from '../../services/activityService.js';
import { ApiError } from '../../utils/ApiError.js';
import { sendSuccess } from '../../utils/response.js';
import { toPublic, toPublicList } from '../../utils/serialize.js';

/** Throws 404 for anything that isn't a valid ObjectId. */
export function parseObjectId(id, label = 'Record') {
  if (typeof id !== 'string' || !/^[a-f0-9]{24}$/i.test(id) || !mongoose.isValidObjectId(id)) {
    throw ApiError.notFound(`${label} not found.`);
  }
  return id;
}

/**
 * Build list/get/create/update/remove handlers for a content collection.
 *
 * @param {object} options
 * @param {import('mongoose').Model} options.Model
 * @param {object} options.schema     shared content schema (shared/contentSchemas.js)
 * @param {string} options.resource   activity-log resource name, e.g. 'project'
 * @param {string} options.label      human label, e.g. 'Project'
 */
export function createCrudHandlers({ Model, schema, resource, label }) {
  const labelOf = (doc) => doc?.[schema.labelField] ?? '';

  const validate = (body, partial) => {
    const { value, errors } = validateContent(schema, body, { partial });
    if (Object.keys(errors).length) throw ApiError.validation(errors);
    return value;
  };

  return {
    async list(_req, res) {
      const docs = await Model.find().sort({ order: 1, createdAt: -1 }).select('-__v').lean();
      return sendSuccess(res, toPublicList(docs), { meta: { count: docs.length } });
    },

    async get(req, res) {
      const doc = await Model.findById(parseObjectId(req.params.id, label)).select('-__v').lean();
      if (!doc) throw ApiError.notFound(`${label} not found.`);
      return sendSuccess(res, toPublic(doc));
    },

    async create(req, res) {
      const value = validate(req.body, false);
      // Anything created through the dashboard is real content, never sample data.
      const doc = await Model.create({ ...value, isSample: false });
      await recordActivity({
        action: 'created',
        resource,
        resourceId: doc._id,
        label: labelOf(doc),
        adminId: req.admin.id,
      });
      return sendSuccess(res, toPublic(doc.toObject()), { status: 201 });
    },

    async update(req, res) {
      const value = validate(req.body, true);
      if (!Object.keys(value).length) throw ApiError.badRequest('No changes were provided.');

      const doc = await Model.findById(parseObjectId(req.params.id, label));
      if (!doc) throw ApiError.notFound(`${label} not found.`);

      // Editing a seeded sample makes it the owner's content.
      Object.assign(doc, value, { isSample: false });
      await doc.save(); // full schema validation + hooks (e.g. slug generation)
      await recordActivity({
        action: 'updated',
        resource,
        resourceId: doc._id,
        label: labelOf(doc),
        adminId: req.admin.id,
      });
      return sendSuccess(res, toPublic(doc.toObject()));
    },

    async remove(req, res) {
      const doc = await Model.findByIdAndDelete(parseObjectId(req.params.id, label)).lean();
      if (!doc) throw ApiError.notFound(`${label} not found.`);
      await recordActivity({
        action: 'deleted',
        resource,
        resourceId: doc._id,
        label: labelOf(doc),
        adminId: req.admin.id,
      });
      return sendSuccess(res, { id: String(doc._id) });
    },
  };
}
