'use strict';
// Loads and validates the owner's content. The question text, options and
// implications come only from the content file; nothing here writes copy.

const fs = require('node:fs');

const FULL_QUESTION_COUNT = 20;
const LABELS = ['a', 'b', 'c', 'd'];

function validateTests(tests) {
  const problems = [];
  if (!Array.isArray(tests) || tests.length !== 5) problems.push('Expected exactly five tests.');
  (tests || []).forEach((t, i) => {
    const where = `Test ${i + 1}`;
    if (t.num !== i + 1) problems.push(`${where}: "num" must be ${i + 1}.`);
    if (!t.title || typeof t.title !== 'string') problems.push(`${where}: missing "title".`);
    if (!Array.isArray(t.intro) || t.intro.length === 0 || t.intro.some((p) => typeof p !== 'string' || !p)) problems.push(`${where}: "intro" must be a list of paragraphs.`);
    // Tests 1-4 each end with a quiet line pointing to the next; the last points nowhere.
    const last = i === (tests || []).length - 1;
    if (last && t.quietLine) problems.push(`${where}: the last test must have no quiet line.`);
    if (!last && (!t.quietLine || typeof t.quietLine !== 'string')) problems.push(`${where}: missing "quietLine".`);
    if (!Array.isArray(t.questions) || t.questions.length === 0) {
      problems.push(`${where}: no questions.`);
      return;
    }
    t.questions.forEach((q, j) => {
      const qw = `${where}, question ${j + 1}`;
      if (q.num !== j + 1) problems.push(`${qw}: "num" must be ${j + 1}.`);
      if (!q.text) problems.push(`${qw}: missing text.`);
      const labels = (q.options || []).map((o) => o.label);
      if (labels.join() !== LABELS.join()) problems.push(`${qw}: options must be labelled a, b, c, d.`);
      for (const o of q.options || []) {
        if (!o.text || !o.implication) problems.push(`${qw}, option ${o.label}: needs text and implication.`);
      }
    });
  });
  return problems;
}

function loadContent(cfg) {
  const tests = JSON.parse(fs.readFileSync(cfg.contentFile, 'utf8'));
  const problems = validateTests(tests);
  if (problems.length) throw new Error(`Content file is invalid:\n- ${problems.join('\n- ')}`);

  const short = tests.filter((t) => t.questions.length !== FULL_QUESTION_COUNT);
  const sample = short.length > 0;
  if (sample && cfg.production && !cfg.allowSampleContent) {
    throw new Error(
      `Content is incomplete (${short.map((t) => `test ${t.num}: ${t.questions.length}`).join(', ')} questions; ` +
        `each needs ${FULL_QUESTION_COUNT}). Load the owner's full question set before charging for tests, ` +
        'or set ALLOW_SAMPLE_CONTENT=1 for a staging deployment.'
    );
  }
  const home = JSON.parse(fs.readFileSync(cfg.homeFile, 'utf8'));
  return { tests, home, sample };
}

module.exports = { loadContent, validateTests, FULL_QUESTION_COUNT, LABELS };
