import { ContactMessage, Education, Experience, Project, Skill } from '../../models/index.js';
import { recentActivity, recordActivity } from '../../services/activityService.js';
import { sendSuccess } from '../../utils/response.js';

const CONTENT_MODELS = {
  projects: Project,
  skills: Skill,
  experience: Experience,
  education: Education,
};
const DAYS = 14;

/** Messages received per UTC day for the last `DAYS` days (zero-filled). */
async function messagesPerDay() {
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - (DAYS - 1));

  const rows = await ContactMessage.aggregate([
    { $match: { createdAt: { $gte: start } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'UTC' } },
        count: { $sum: 1 },
      },
    },
  ]);
  const byDay = new Map(rows.map((r) => [r._id, r.count]));
  return Array.from({ length: DAYS }, (_, i) => {
    const day = new Date(start);
    day.setUTCDate(start.getUTCDate() + i);
    const date = day.toISOString().slice(0, 10);
    return { date, count: byDay.get(date) ?? 0 };
  });
}

/** GET /api/admin/stats — every number comes straight from the database. */
export async function getStats(_req, res) {
  const [
    projects,
    featuredProjects,
    skills,
    experience,
    education,
    statusRows,
    sampleCounts,
    perDay,
    recentMessages,
    activity,
  ] = await Promise.all([
    Project.countDocuments(),
    Project.countDocuments({ featured: true }),
    Skill.countDocuments(),
    Experience.countDocuments(),
    Education.countDocuments(),
    ContactMessage.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Promise.all(Object.values(CONTENT_MODELS).map((M) => M.countDocuments({ isSample: true }))),
    messagesPerDay(),
    ContactMessage.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email subject status createdAt')
      .lean(),
    recentActivity(8),
  ]);

  const byStatus = { new: 0, read: 0, resolved: 0 };
  for (const { _id, count } of statusRows) if (_id in byStatus) byStatus[_id] = count;
  const messages = Object.values(byStatus).reduce((a, b) => a + b, 0);

  return sendSuccess(res, {
    counts: {
      projects,
      featuredProjects,
      skills,
      experience,
      education,
      messages,
      unreadMessages: byStatus.new,
      sampleRecords: sampleCounts.reduce((a, b) => a + b, 0),
    },
    messagesByStatus: byStatus,
    messagesPerDay: perDay,
    recentMessages: recentMessages.map(({ _id, ...m }) => ({ id: String(_id), ...m })),
    recentActivity: activity,
  });
}

/** DELETE /api/admin/sample-data — removes ONLY seeded records (isSample: true). */
export async function deleteSampleData(req, res) {
  const results = await Promise.all(
    Object.entries(CONTENT_MODELS).map(async ([name, Model]) => [
      name,
      (await Model.deleteMany({ isSample: true })).deletedCount,
    ]),
  );
  const removed = Object.fromEntries(results);
  const total = Object.values(removed).reduce((a, b) => a + b, 0);
  if (total > 0) {
    await recordActivity({
      action: 'deleted',
      resource: 'sample-data',
      label: `${total} sample record(s)`,
      adminId: req.admin.id,
    });
  }
  return sendSuccess(res, { removed, total });
}
