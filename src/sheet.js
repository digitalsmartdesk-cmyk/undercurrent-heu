'use strict';
// Builds the choice sheet: one paragraph that reflects the selections back.
// Rule-based on purpose: it only uses the owner's "implication" sentences, so it
// cannot add advice, scores, labels or comparisons. (Whether to replace this with
// model-written prose is an open owner decision; see docs/DECISIONS.md.)

const LEAD_IN = 'Taken together, this is what your answers reflect back:';

function sentence(s) {
  const t = String(s).trim().replace(/\s+/g, ' ');
  if (!t) return '';
  return /[.!?…]$/.test(t) ? t : `${t}.`;
}

function weaveSheet(test, labelsByQuestion) {
  const seen = new Set();
  const parts = [];
  for (const q of test.questions) {
    const label = labelsByQuestion[q.num];
    const opt = q.options.find((o) => o.label === label);
    if (!opt) throw new Error(`Missing answer for question ${q.num}`);
    const s = sentence(opt.implication);
    if (s && !seen.has(s)) {
      seen.add(s);
      parts.push(s);
    }
  }
  return `${LEAD_IN} ${parts.join(' ')}`;
}

module.exports = { weaveSheet, LEAD_IN };
