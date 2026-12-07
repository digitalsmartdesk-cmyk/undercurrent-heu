'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadContent, validateTests } = require('../src/content');
const { weaveSheet } = require('../src/sheet');
const { testConfig } = require('./helpers');

test('the owner content file is valid', () => {
  const { tests } = loadContent(testConfig());
  assert.deepEqual(validateTests(tests), []);
  assert.deepEqual(tests.map((t) => t.title), [
    'The Part You Rarely Discuss', 'The Shape of Wanting', 'What Closeness Asks', 'What Is Never Spoken', 'At Ease With Yourself',
  ]);
});

test('production refuses to start on sample content unless told it is staging', () => {
  assert.throws(() => loadContent(testConfig({ production: true })), /incomplete/);
  assert.equal(loadContent(testConfig({ production: true, allowSampleContent: true })).sample, true);
});

test('weave uses only implication sentences, in question order, without repeats', () => {
  const t = { questions: [
    { num: 1, options: [{ label: 'a', implication: 'One.' }] },
    { num: 2, options: [{ label: 'a', implication: 'Two' }] },
    { num: 3, options: [{ label: 'a', implication: 'One.' }] },
  ] };
  assert.equal(weaveSheet(t, { 1: 'a', 2: 'a', 3: 'a' }), 'Taken together, this is what your answers reflect back: One. Two.');
  assert.throws(() => weaveSheet(t, { 1: 'a' }));
});
