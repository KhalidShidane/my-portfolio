import mongoose from 'mongoose';

export const ACTIVITY_ACTIONS = Object.freeze(['created', 'updated', 'deleted', 'status-changed']);
export const ACTIVITY_RESOURCES = Object.freeze([
  'project',
  'skill',
  'experience',
  'education',
  'message',
  'sample-data',
]);

/** Audit trail of admin changes — powers "Recent content updates". Kept for 180 days. */
const activityLogSchema = new mongoose.Schema(
  {
    action: { type: String, enum: ACTIVITY_ACTIONS, required: true },
    resource: { type: String, enum: ACTIVITY_RESOURCES, required: true },
    resourceId: { type: String, default: null },
    label: { type: String, maxlength: 200, default: '' },
    admin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

activityLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 180 * 24 * 60 * 60 });

export const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
