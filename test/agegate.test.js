'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { checkAge } = require('../src/agegate');

const now = new Date(Date.UTC(2026, 11, 7, 6, 0, 0)); // 7 Dec 2026, 11:30 IST

test('accepts an adult and refuses a minor', () => {
  assert.deepEqual(checkAge({ day: '15', month: '08', year: '1990' }, now), { ok: true, adult: true });
  assert.deepEqual(checkAge({ day: '15', month: '08', year: '2010' }, now), { ok: true, adult: false });
});

test('18th birthday counts in India time', () => {
  assert.equal(checkAge({ day: '7', month: '12', year: '2008' }, now).adult, true);
  assert.equal(checkAge({ day: '8', month: '12', year: '2008' }, now).adult, false);
  // 23:00 UTC on 6 Dec is already 7 Dec in India.
  assert.equal(checkAge({ day: '7', month: '12', year: '2008' }, new Date(Date.UTC(2026, 11, 6, 23, 0))).adult, true);
});

test('rejects two-digit years, impossible dates and future dates', () => {
  for (const dob of [
    { day: '01', month: '01', year: '90' },
    { day: '31', month: '02', year: '1990' },
    { day: '00', month: '01', year: '1990' },
    { day: '01', month: '13', year: '1990' },
    { day: '01', month: '01', year: '1899' },
    { day: '01', month: '01', year: '2027' },
    { day: 'aa', month: '01', year: '1990' },
    {},
  ]) assert.equal(checkAge(dob, now).ok, false, JSON.stringify(dob));
});
