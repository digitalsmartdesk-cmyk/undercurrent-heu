'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadContent, validateTests } = require('../src/content');
const { weaveReading, compareAttempts } = require('../src/sheet');
const { testConfig } = require('./helpers');

test('the owner content file is valid and complete', () => {
  const { tests, sample } = loadContent(testConfig());
  assert.deepEqual(validateTests(tests), []);
  assert.equal(sample, false);
  assert.deepEqual(tests.map((t) => t.title), [
    'The Part You Rarely Discuss', 'The Shape of Wanting', 'What Closeness Asks', 'What Is Never Spoken', 'At Ease With Yourself',
  ]);
  for (const t of tests) {
    assert.equal(t.questions.length, 20);
    for (const q of t.questions) assert.equal(q.options.length, 4);
  }
  assert.deepEqual(tests.map((t) => !!t.quietLine), [true, true, true, true, false]);
});

// Owner decision: option lengths within a question may differ by at most 13
// characters (the spread accepted in the current content). Flags future edits.
test('option lengths stay within the accepted spread', () => {
  const { tests } = loadContent(testConfig());
  const over = [];
  for (const t of tests) for (const q of t.questions) {
    const L = q.options.map((o) => o.text.length);
    if (Math.max(...L) - Math.min(...L) > 13) over.push(`T${t.num} Q${q.num}`);
  }
  assert.deepEqual(over, []);
});

test('the content holds no comparison to other people in implications', () => {
  const { tests } = loadContent(testConfig());
  const hits = [];
  for (const t of tests) for (const q of t.questions) for (const o of q.options) {
    if (/many people|most people|others feel|far more widely|very common/i.test(o.implication)) hits.push(`T${t.num} Q${q.num}${o.label}`);
  }
  assert.deepEqual(hits, []);
});

test('production refuses to start on incomplete content unless told it is staging', () => {
  const { tests } = loadContent(testConfig());
  const fs = require('node:fs');
  const path = require('node:path');
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'uc-'));
  const short = tests.map((t) => ({ ...t, questions: t.questions.slice(0, 4) }));
  fs.writeFileSync(path.join(dir, 't.json'), JSON.stringify(short));
  const cfg = testConfig({ production: true, contentFile: path.join(dir, 't.json') });
  assert.throws(() => loadContent(cfg), /incomplete/);
  assert.equal(loadContent({ ...cfg, allowSampleContent: true }).sample, true);
});

test('weave: paragraphs of five, connectives only, lines otherwise unchanged', () => {
  const qs = Array.from({ length: 10 }, (_, i) => ({ num: i + 1, options: [{ label: 'a', implication: `Line ${i + 1}.` }] }));
  qs[1].options[0].implication = "I'm here.";
  const labels = Object.fromEntries(qs.map((q) => [q.num, 'a']));
  assert.deepEqual(weaveReading({ questions: qs }, labels), [
    "Line 1. Alongside that, I'm here. And line 3. Beneath that, line 4. Line 5.",
    'Line 6. Alongside that, line 7. And line 8. Beneath that, line 9. Line 10.',
  ]);
  assert.throws(() => weaveReading({ questions: qs }, { 1: 'a' }));
});

test('comparison: unchanged or shifted, nothing else', () => {
  const qs = [1, 2].map((n) => ({ num: n, text: `Q${n}`, options: ['a', 'b'].map((l) => ({ label: l, text: `${l.toUpperCase()}${n}` })) }));
  const r = compareAttempts({ questions: qs }, { 1: 'a', 2: 'a' }, { 1: 'a', 2: 'b' });
  assert.deepEqual(r, { marks: ['unchanged', 'shifted'], unchanged: 1, shifted: 1, rows: [{ num: 2, question: 'Q2', then: 'A2', now: 'B2' }] });
});
