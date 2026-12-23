import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { ContactMessage, Education, Experience, Project, Skill } from '../models/index.js';
import { countSampleRecords, runSeed } from '../seed/runSeed.js';
import { startTestServer, validContact } from './helpers.js';

let api;
before(async () => {
  api = await startTestServer();
});
after(() => api.stop());

describe('seed script', () => {
  it('only inserts into empty collections and keeps real data', async () => {
    const real = await Project.create({
      title: 'My Real Project',
      description: 'Real.',
      category: 'Web',
    });
    await ContactMessage.create(validContact());

    const report = await runSeed();
    const projects = report.find((r) => r.collection === 'projects');
    assert.equal(projects.inserted, 0);
    assert.match(projects.skipped, /left untouched/);
    assert.ok(await Project.findById(real._id), 'real project kept');
    assert.equal(await Project.countDocuments(), 1);

    assert.ok((await Skill.countDocuments()) > 0);
    assert.ok((await Experience.countDocuments()) > 0);
    assert.ok((await Education.countDocuments()) > 0);
    assert.equal(await ContactMessage.countDocuments(), 1, 'contact messages untouched');
  });

  it('marks every seeded record as sample data', async () => {
    for (const Model of [Skill, Experience, Education]) {
      const docs = await Model.find().lean();
      assert.ok(docs.every((d) => d.isSample === true));
    }
    const labelled = await Experience.find({ position: /^\[Sample\]/ }).countDocuments();
    assert.equal(labelled, await Experience.countDocuments());
  });

  it('is idempotent — running again inserts nothing', async () => {
    const before = await Skill.countDocuments();
    const report = await runSeed();
    assert.ok(report.every((r) => r.inserted === 0));
    assert.equal(await Skill.countDocuments(), before);
  });

  it('refuses to reset samples without confirmation', async () => {
    await assert.rejects(runSeed({ resetSamples: true }), /explicit confirmation/);
    assert.ok((await countSampleRecords()) > 0, 'nothing deleted');
  });

  it('reset removes only sample records', async () => {
    const real = await Skill.create({ name: 'Real Skill', category: 'tools' });
    const report = await runSeed({ resetSamples: true, confirmed: true });
    assert.ok(report.find((r) => r.collection === 'skills').removed > 0);
    assert.ok(await Skill.findById(real._id), 'real skill kept');
    assert.ok(await Project.findOne({ title: 'My Real Project' }), 'real project kept');
    assert.equal(
      await Skill.countDocuments({ isSample: true }),
      0,
      'no samples re-added next to real data',
    );
  });
});
