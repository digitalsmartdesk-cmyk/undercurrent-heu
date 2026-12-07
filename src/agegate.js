'use strict';
// Date-of-birth check. The date is used only for this calculation and is never stored.

function checkAge({ day, month, year }, now = new Date()) {
  const ds = String(day ?? '').trim();
  const ms = String(month ?? '').trim();
  const ys = String(year ?? '').trim();
  if (!/^\d{1,2}$/.test(ds) || !/^\d{1,2}$/.test(ms) || !/^\d{4}$/.test(ys)) return { ok: false };
  const d = Number(ds), m = Number(ms), y = Number(ys);
  if (y < 1900) return { ok: false };
  const dob = new Date(Date.UTC(y, m - 1, d));
  if (dob.getUTCFullYear() !== y || dob.getUTCMonth() !== m - 1 || dob.getUTCDate() !== d) return { ok: false };
  // Compare as calendar dates in India time, so the answer does not depend on the server's zone.
  const ist = new Date(now.getTime() + 330 * 60 * 1000);
  const ty = ist.getUTCFullYear(), tm = ist.getUTCMonth() + 1, td = ist.getUTCDate();
  if (y > ty || (y === ty && (m > tm || (m === tm && d > td)))) return { ok: false };
  let age = ty - y;
  if (tm < m || (tm === m && td < d)) age--;
  return { ok: true, adult: age >= 18 };
}

module.exports = { checkAge };
