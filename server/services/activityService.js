import { ActivityLog } from '../models/index.js';
import { logger } from '../utils/logger.js';

/**
 * Record an admin action. Failures are logged but never block the action itself.
 * @param {{action:string, resource:string, resourceId?:string, label?:string, adminId?:string}} entry
 */
export async function recordActivity({ action, resource, resourceId = null, label = '', adminId }) {
  try {
    await ActivityLog.create({
      action,
      resource,
      resourceId: resourceId && String(resourceId),
      label: String(label).slice(0, 200),
      admin: adminId ?? null,
    });
  } catch (err) {
    logger.error('Could not record admin activity', err);
  }
}

export async function recentActivity(limit = 8) {
  const items = await ActivityLog.find().sort({ createdAt: -1 }).limit(limit).lean();
  return items.map(({ _id, action, resource, resourceId, label, createdAt }) => ({
    id: String(_id),
    action,
    resource,
    resourceId,
    label,
    createdAt,
  }));
}
