'use strict';
// The reading and the comparison sheet.
//
// The reading is rule-based on purpose (owner decision): it joins the person's
// own approved implication lines, in question order, into paragraphs of five with
// light connectives. No other words are added, so it cannot carry advice, scores,
// labels or comparisons. This is the demo's first cut of the templating; the
// production templates still need designing and owner review (docs/DECISIONS.md).

const LEAD = 'Taken together, here is what your answers reflect back.';
const CONNECTIVES = ['', ' Alongside that, ', ' And ', ' Beneath that, ', ' '];
const PER_PARAGRAPH = 5;

// Lower-case the first letter after a connective, but leave "I" and "I'm" alone.
const lowerFirst = (s) => (/^I[ '’]/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));

function implicationsFor(test, labels) {
  return test.questions.map((q) => {
    const o = q.options.find((x) => x.label === labels[q.num]);
    if (!o) throw new Error(`Missing answer for question ${q.num}`);
    return String(o.implication).trim();
  });
}

function weaveReading(test, labels) {
  const lines = implicationsFor(test, labels);
  const paragraphs = [];
  for (let i = 0; i < lines.length; i += PER_PARAGRAPH) {
    paragraphs.push(
      lines
        .slice(i, i + PER_PARAGRAPH)
        .map((s, k) => (k === 0 ? s : CONNECTIVES[k] === ' ' ? ` ${s}` : CONNECTIVES[k] + lowerFirst(s)))
        .join('')
    );
  }
  return paragraphs;
}

// Two classes only, by owner decision: same option = unchanged, different = shifted.
function compareAttempts(test, first, second) {
  const text = (q, l) => q.options.find((o) => o.label === l)?.text ?? '';
  const rows = test.questions.map((q) => ({
    num: q.num,
    shifted: first[q.num] !== second[q.num],
    question: q.text,
    then: text(q, first[q.num]),
    now: text(q, second[q.num]),
  }));
  const shifted = rows.filter((r) => r.shifted);
  return {
    marks: rows.map((r) => (r.shifted ? 'shifted' : 'unchanged')),
    unchanged: rows.length - shifted.length,
    shifted: shifted.length,
    rows: shifted.map(({ num, question, then, now }) => ({ num, question, then, now })),
  };
}

module.exports = { weaveReading, compareAttempts, LEAD };
