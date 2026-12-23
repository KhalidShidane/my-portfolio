import { Education, Experience, Project, Skill } from '../models/index.js';
import { sampleEducation, sampleExperience, sampleProjects, sampleSkills } from './sampleData.js';

const COLLECTIONS = [
  { label: 'projects', Model: Project, docs: sampleProjects },
  { label: 'skills', Model: Skill, docs: sampleSkills },
  { label: 'experience', Model: Experience, docs: sampleExperience },
  { label: 'education', Model: Education, docs: sampleEducation },
];

/**
 * Seed sample data safely.
 *
 * - Inserts samples ONLY into collections that are completely empty.
 * - Never deletes or modifies real (non-sample) records.
 * - `resetSamples` removes previously seeded records (isSample: true) first,
 *   and only when `confirmed` is true.
 * Contact messages are never touched.
 *
 * @returns {Promise<Array<{collection:string, removed:number, inserted:number, skipped?:string}>>}
 */
export async function runSeed({ resetSamples = false, confirmed = false } = {}) {
  if (resetSamples && !confirmed) {
    throw new Error('Refusing to remove sample records without explicit confirmation.');
  }

  const report = [];
  for (const { label, Model, docs } of COLLECTIONS) {
    let removed = 0;
    if (resetSamples) {
      ({ deletedCount: removed } = await Model.deleteMany({ isSample: true }));
    }

    const existing = await Model.countDocuments();
    if (existing > 0) {
      report.push({
        collection: label,
        removed,
        inserted: 0,
        skipped: `already contains ${existing} record(s) — left untouched`,
      });
      continue;
    }

    const inserted = await Model.insertMany(docs);
    report.push({ collection: label, removed, inserted: inserted.length });
  }
  return report;
}

/** Count of records that would be removed by a reset (for confirmation prompts). */
export async function countSampleRecords() {
  const counts = await Promise.all(
    COLLECTIONS.map(({ Model }) => Model.countDocuments({ isSample: true })),
  );
  return counts.reduce((a, b) => a + b, 0);
}
