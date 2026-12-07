'use strict';
/* Undercurrent client. A small single-page app: it renders the approved demo's
   screens, keeps no product state of its own, and asks the server for every
   decision (age gate, sequence, payment, answers, sheets, deletion). */

(() => {
/* Images sit beside this script: at / on the server, at /public/ in the Pages preview. */
const ASSET = new URL('.', document.currentScript.src).href;

/* ---------- visuals (the five symbols and line icons from the approved demo) ---------- */
const G = {
  1: '<circle cx="32" cy="32" r="5" fill="currentColor" stroke="none"/><circle cx="32" cy="32" r="13" stroke-opacity=".75"/><circle cx="32" cy="32" r="22" stroke-opacity=".45"/>',
  2: '<path d="M6 48 q6.5 -6 13 0 t13 0 t13 0 t13 0" stroke-opacity=".45"/><path d="M6 34 q6.5 -12 13 0 t13 0 t13 0 t13 0" stroke-opacity=".75"/><path d="M6 20 q6.5 -18 13 0 t13 0 t13 0 t13 0"/>',
  3: '<circle cx="24" cy="32" r="16"/><circle cx="40" cy="32" r="16"/>',
  4: '<circle cx="32" cy="32" r="21" stroke-dasharray="104 28" transform="rotate(-50 32 32)"/><circle cx="32" cy="32" r="3.5" fill="currentColor" stroke="none"/>',
  5: '<path d="M18 38 a14 14 0 0 1 28 0"/><line x1="6" y1="38" x2="58" y2="38"/><line x1="20" y1="46" x2="44" y2="46" stroke-opacity=".6"/><line x1="27" y1="53" x2="37" y2="53" stroke-opacity=".35"/>',
};
const glyph = (n, s = 64) => `<svg class="g" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">${G[n]}</svg>`;
const I = {
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r=".8"/><circle cx="3.5" cy="12" r=".8"/><circle cx="3.5" cy="18" r=".8"/>',
  shield: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>',
  life: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M5.6 5.6l3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  save: '<path d="M7 4h10v16l-5-4-5 4z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/>',
  nokey: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/><path d="M3 4l18 17"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  phone: '<path d="M6 4h4l2 5-2.5 1.5a11 11 0 0 0 4 4L15 12l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 4 6a2 2 0 0 1 2-2z"/>',
  minus: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>',
  no: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  redo: '<path d="M4 12a8 8 0 0 1 14-5l2-2v6h-6l2.2-2.2A5.5 5.5 0 1 0 17.5 14"/>',
  nobell: '<path d="M6 17h12l-1.5-2V10a4.5 4.5 0 0 0-9 0v5z"/><path d="M10 20a2 2 0 0 0 4 0"/><path d="M4 4l16 16"/>',
  nobars: '<path d="M7 20V12M12 20V5M17 20v-5"/><path d="M3 3l18 18"/>',
  notag: '<path d="M4 4h8l8 8-8 8-8-8z"/><path d="M3 3l18 18"/>',
  nochat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M3 3l18 18"/>',
  nocmp: '<path d="M4 8h14l-3-3M20 16H6l3 3"/><path d="M3 3l18 18"/>',
  eyeoff: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/>',
  out: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>',
};
const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const inr = (paise) => `₹${(paise / 100).toFixed(paise % 100 ? 2 : 0)}`;
const day = (ms) => new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

/* ---------- server ---------- */
async function api(method, url, body) {
  const r = await fetch(url, {
    method,
    credentials: 'same-origin',
    headers: { 'X-Requested-With': 'notebook', ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.message || 'Something went wrong. Please try again.'), { status: r.status, code: data.error });
  return data;
}

/* ---------- state ---------- */
const S = {
  pub: null, session: null, overview: null,
  route: '', parts: [], error: '', busy: false,
  dob: { day: '', month: '', year: '' }, email: '',
  test: null, qIndex: 0, selected: null,
  order: null, reading: null, readIdx: 0, cmp: null, deleteConfirm: false,
};
let lastKey = '';
let screenSeq = 0; // increments on every navigation; async work checks it before rendering
let pollTimer = null;

let navigating = false; // set between go() and the route() it causes, so stale screens are not redrawn
const go = (hash) => {
  navigating = true;
  if (location.hash === hash) route();
  else location.hash = hash;
};
const setErr = (e) => { S.error = e ? e.message || String(e) : ''; render(); };

async function refreshSession() {
  S.session = await api('GET', '/api/session');
}
async function refreshOverview() {
  S.overview = (await api('GET', '/api/overview')).tests;
}
const testItem = (n) => (S.overview || []).find((t) => t.num === n);

/* ---------- routing ---------- */
const NEEDS_USER = new Set(['reflections', 'pay', 'intro', 'q', 'sheet', 'compare', 'account']);

async function route() {
  clearInterval(pollTimer);
  navigating = false;
  const seq = ++screenSeq;
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  let name = parts[0] || 'home';
  S.parts = parts; S.error = ''; S.deleteConfirm = false;

  if (!S.session) await refreshSession().catch(() => (S.session = { adult: false, denied: false, signedIn: false }));
  if (S.session.denied && name !== 'support') name = 'denied';
  if (NEEDS_USER.has(name) && !S.session.signedIn) name = S.session.adult ? 'email' : 'age';
  if (name === 'age' && S.session.adult) name = S.session.signedIn ? 'reflections' : 'email';
  if (name === 'email' && S.session.signedIn) name = 'reflections';
  S.route = name;

  const n = Number(parts[1]);
  try {
    if (name === 'reflections' || name === 'account') {
      loading(); await refreshOverview();
    } else if (name === 'signin') {
      loading(); await signIn(parts[1]); return;
    } else if (name === 'pay') {
      loading(); await startPayment(n, seq); return;
    } else if (name === 'intro' || name === 'q') {
      loading();
      S.test = await api('GET', `/api/tests/${n}`);
      if (!S.test.attempt) return go(`#/sheet/${n}`);
      const answered = Object.keys(S.test.attempt.answers).length;
      S.qIndex = Math.min(answered, S.test.total - 1);
      S.selected = S.test.attempt.answers[S.qIndex + 1] || null;
    } else if (name === 'sheet') {
      loading();
      S.reading = await api('GET', `/api/tests/${n}/reading`);
      // The newest reading first; after a retake that is the retake's.
      S.readIdx = Math.max(0, S.reading.sheets.length - 1);
    } else if (name === 'compare') {
      loading();
      S.cmp = await api('GET', `/api/tests/${n}/comparison`);
    }
  } catch (e) {
    if (e.status === 401) { S.session = null; return go('#/email'); }
    if (e.status === 403 || e.status === 404) return go('#/reflections');
    S.error = e.message;
  }
  if (seq === screenSeq) render();
}

function loading() {
  document.getElementById('app').innerHTML = '<div class="screen"><div class="loading" role="status">Opening…</div></div>';
}

async function signIn(token) {
  try {
    await api('POST', '/api/auth/verify', { token });
    await refreshSession();
    history.replaceState(null, '', '#/reflections');
    route();
  } catch (e) {
    S.route = 'signin_failed'; S.error = e.message; render();
  }
}

/* ---------- payment ---------- */
async function startPayment(n, seq) {
  S.order = null; S.test = { num: n };
  let r;
  try {
    await refreshOverview();
    r = await api('POST', `/api/tests/${n}/purchase`);
  } catch (e) {
    if (e.status === 401) return go('#/email');
    if (e.status === 409) return go('#/reflections');
    S.error = e.message;
    if (seq === screenSeq) render();
    return;
  }
  if (seq !== screenSeq) return;
  if (r.status === 'in_progress') return go(`#/intro/${n}`);
  S.order = r.order;
  render();
  if (!S.order.ready) { setTimeout(() => seq === screenSeq && startPayment(n, seq), 1500); return; }
  pollTimer = setInterval(() => checkOrder(seq), 3000);
}

async function checkOrder(seq) {
  if (!S.order || seq !== screenSeq) return clearInterval(pollTimer);
  try {
    const o = await api('GET', `/api/orders/${S.order.id}`);
    if (seq !== screenSeq) return;
    if (o.status === 'paid' || o.attemptStatus === 'in_progress') {
      clearInterval(pollTimer);
      return go(`#/intro/${o.test}`);
    }
    if (o.status === 'expired' && S.order.status !== 'expired') { clearInterval(pollTimer); S.order = o; render(); }
  } catch { /* keep waiting quietly */ }
}

/* ---------- shared pieces ---------- */
const err = () => `<div class="err" role="alert">${esc(S.error)}</div>`;
const wm = `<div class="wm"><img class="lm" src="${ASSET}logo-mark.webp" alt="">Undercurrent</div>`;
const supportBtn = `<button class="ico-btn" data-a="support" aria-label="Support">${ic('life')}</button>`;
const appnav = (on) => `<div class="apphdr">${wm}<nav class="nav" aria-label="Main">
<button data-a="nav" data-h="#/reflections" class="${on === 'list' ? 'on' : ''}">${ic('list')}<span>Reflections</span></button>
<button data-a="nav" data-h="#/account" class="${on === 'account' ? 'on' : ''}">${ic('shield')}<span>Account</span></button>
<button data-a="support">${ic('life')}<span>Support</span></button></nav></div>`;
const ptop = `<div class="ptop">${wm}${supportBtn}</div>`;
const backrow = (h, withSupport = true) => `<div class="backrow"><button class="ico-btn" data-a="nav" data-h="${h}" aria-label="Back">${ic('back')}</button>${withSupport ? supportBtn : ''}</div>`;
// Quiet progress within one test only. Nothing here counts or shows other tests.
const seg = (n, cur, label = true) => `<div class="seg"${label ? ` role="img" aria-label="Question ${cur + 1} of ${n}"` : ' aria-hidden="true"'}>${Array.from({ length: n }, (_, i) => `<i class="${i < cur ? 'f' : i === cur ? 'n' : ''}"></i>`).join('')}</div>`;
const showWeaveTag = () => S.pub?.dev || S.pub?.previewMode;
const devbar = () => {
  if (S.pub?.previewMode) return '<div class="demobar">Preview · runs only in this browser · test payments</div>';
  if (!S.pub?.dev && !S.pub?.sample) return '';
  const bits = [];
  if (S.pub.dev) bits.push('Development build');
  if (S.pub.mockPayments) bits.push('test payments only');
  if (S.pub.sample) bits.push('sample questions, not the full set');
  return `<div class="demobar">${esc(bits.join(' · '))}</div>`;
};

/* ---------- screens ---------- */
function home() {
  // Sells one product only: the gateway. Nothing here may mention or imply
  // further tests (product spec, "invisible framing").
  const p = S.pub;
  const pv = p.preview;
  const opts = pv.question.options.map((o) => `<div class="o ${o.label === pv.selected ? 's' : ''}"><b>${o.label.toUpperCase()}</b>${esc(o.text)}</div>`).join('');
  const signedIn = S.session?.signedIn;
  const calls = p.support.map((s) => `<a class="call" href="tel:${s.number}">${ic('phone')}<div><b>${esc(s.name)}${s.note ? ` · ${esc(s.note.toLowerCase())}` : ''}</b><span>${s.number}</span></div></a>`).join('');
  return `<div class="screen">${devbar()}
<div class="top"><div class="in">${wm}<div class="tnav"><button class="lk" data-a="scroll" data-t="how">How it works</button><button class="lk" data-a="scroll" data-t="looks">What it looks at</button><button class="lk" data-a="scroll" data-t="privacy">Privacy</button><button class="btn sm" data-a="begin">${signedIn ? 'Your reflections' : 'Begin'}</button></div></div></div>
<main>
<section class="hero"><div class="in"><div>
<img class="herologo" src="${ASSET}logo-full.webp" alt="Undercurrent. What runs beneath, held in private. For adults only.">
<div class="eyebrow">For adults · Private · Nothing explicit</div>
<h1>Reflect, privately, on your relationship with your <span class="hl">sexual self</span>.</h1>
<p class="lead">Undercurrent is a short written reflection for adults. You answer twenty simple multiple-choice questions, one at a time. It gives you back a single reading, in your own terms. No scores, no labels, no advice, and no one else involved.</p>
<div class="ctas"><button class="btn" data-a="begin">${signedIn ? 'Your reflections' : `Begin · ${inr(p.pricePaise)}`} ${ic('arrow')}</button><button class="btn line" data-a="scroll" data-t="how">See how it works</button></div>
<div class="trust"><span class="chip">${ic('shield')}Private</span><span class="chip">${ic('mail')}Email only</span><span class="chip">${ic('nobars')}No scores</span><span class="chip">18+</span></div>
<div class="priceline">${inr(p.pricePaise)} · one complete reflection</div></div>
<div class="pv" role="img" aria-label="Sample of a question and a reading"><div class="sheet"><div class="lab">${glyph(1, 18)}Your reflection</div><p>${esc(pv.sheet)}</p><div class="sv"><span class="chip">${ic('save')}Save privately</span><span class="chip">${ic('trash')}Delete</span></div></div>
<div class="qcard">${seg(pv.total, pv.questionIndex, false)}<div class="q">${esc(pv.question.text)}</div>${opts}</div><span class="tag">Sample</span></div>
</div></section>

<section class="how" id="how"><div class="in"><div class="eyebrow">How it works</div><h2 class="sh">Three simple steps, all in private.</h2>
<div class="steps3">
<div class="st"><div class="n"><span>1</span>Answer</div><div class="mini" aria-hidden="true"><div class="opt2"><i></i><div class="bar w70"></div></div><div class="opt2 s"><i></i><div class="bar s w85"></div></div><div class="opt2"><i></i><div class="bar w55"></div></div></div><h3>Twenty short questions</h3><p>One at a time, four options each. Pick what sits closest to true, even when none is exact.</p></div>
<div class="st"><div class="n"><span>2</span>Read</div><div class="mini p" aria-hidden="true"><div class="bar w100"></div><div class="bar w92"></div><div class="bar w98"></div><div class="bar w60"></div></div><h3>One woven reading</h3><p>Your choices, reflected back to you as flowing prose. Not a result, a mirror.</p></div>
<div class="st"><div class="n"><span>3</span>Keep or delete</div><div class="mini act" aria-hidden="true"><span class="ico-btn">${ic('save')}</span><span class="ico-btn">${ic('trash')}</span><span class="ico-btn">${ic('redo')}</span></div><h3>You decide what stays</h3><p>Save it privately or delete it. Retake once after 14 days and see what has shifted.</p></div></div>
<div class="nots"><div class="not">${ic('nobars')}No scores</div><div class="not">${ic('notag')}No types or labels</div><div class="not">${ic('nochat')}No advice</div><div class="not">${ic('nocmp')}No comparison with others</div></div></div></section>

<section id="looks"><div class="in"><div class="eyebrow">What it looks at</div><h2 class="sh">The whole of your relationship with this part of yourself.</h2><p class="lead">It stands complete on its own. It is about your inner life, never about acts, bodies or technique.</p>
<div class="looks"><div class="lk4"><div class="gl">${ic('check')}</div><h3>How at ease you are</h3></div><div class="lk4"><div class="gl">${ic('clock')}</div><h3>What you learned early</h3></div><div class="lk4"><div class="gl">${ic('eyeoff')}</div><h3>The silence around it</h3></div><div class="lk4"><div class="gl">${glyph(3, 30)}</div><h3>Who you can be honest with</h3></div></div></div></section>

<section class="priv" id="privacy"><div class="in"><div class="eyebrow">Privacy</div><h2 class="sh">Discreet by design, not by policy.</h2><p class="lead">The less we hold, the less there is to expose.</p>
<div class="pg"><div class="pi">${ic('mail')}<h4>Only your email</h4><p>No name, no phone number, no password, no social login.</p></div>
<div class="pi">${ic('receipt')}<h4>Neutral billing</h4><p>Your bank statement never names this product.</p></div>
<div class="pi">${ic('trash')}<h4>Delete everything</h4><p>One tap removes your account and every reading, immediately.</p></div>
<div class="pi">${ic('nobell')}<h4>Nothing sent to you</h4><p>No marketing email, no nudges, no notifications, no sharing buttons.</p></div></div></div></section>

<section class="price"><div class="in"><div><div class="eyebrow">Pricing</div><div class="big">${inr(p.pricePaise)}</div><h2 class="sh mt14">One reflection, complete on its own.</h2><p class="lead">Pay once, take it, keep what you choose. No bundle, no subscription.</p></div>
<div><div class="onetoken"><div class="tok f">${inr(p.pricePaise)}</div><span class="chip">${ic('receipt')}Pay by UPI</span><span class="chip">${ic('eyeoff')}Discreet billing</span></div><button class="btn" data-a="begin">${signedIn ? 'Your reflections' : 'Begin'} ${ic('arrow')}</button></div></div></section>

<div class="sband"><div class="in"><div class="t">${ic('life')}<h3>If any of this brings up something difficult, you don't have to carry it alone.</h3></div>
<div class="calls">${calls}</div></div></div>
</main>
<footer class="ft">Undercurrent · for adults only</footer></div>`;
}

const SCREENS = {
  home,
  age: () => `<div class="screen">${backrow('#/')}<main class="center"><div class="card"><div class="ring18" aria-hidden="true">18+</div><h2 tabindex="-1">Are you an adult?</h2>
<p class="note c">Enter your date of birth. It is checked once and not stored.</p>
<div class="dob" role="group" aria-label="Date of birth"><input data-bind="dob.day" placeholder="DD" inputmode="numeric" autocomplete="bday-day" maxlength="2" aria-label="Day" value="${esc(S.dob.day)}"><input data-bind="dob.month" placeholder="MM" inputmode="numeric" autocomplete="bday-month" maxlength="2" aria-label="Month" value="${esc(S.dob.month)}"><input class="y" data-bind="dob.year" placeholder="YYYY" inputmode="numeric" autocomplete="bday-year" maxlength="4" aria-label="Year" value="${esc(S.dob.year)}"></div>
${err()}<button class="btn" data-a="submit-age" ${S.busy ? 'disabled' : ''}>Continue ${ic('arrow')}</button></div></main></div>`,

  denied: () => `<div class="screen"><main class="center"><div class="c-dim">${glyph(5, 72)}</div><p class="serif-24" tabindex="-1">For adults only. Thank you.</p></main></div>`,

  email: () => `<div class="screen">${backrow('#/')}<main class="center"><div class="card"><div class="c-accent">${ic('mail', 'i-lg')}</div><h2 tabindex="-1">Your email</h2>
<div class="chips center-c"><span class="chip">${ic('mail')}Email only</span><span class="chip">${ic('nokey')}No password</span><span class="chip">${ic('no')}Nothing else</span></div>
<input class="email" type="email" data-bind="email" placeholder="you@example.com" autocomplete="email" aria-label="Email" value="${esc(S.email)}">${err()}
<button class="btn" data-a="send-link" ${S.busy ? 'disabled' : ''}>Send sign-in link ${ic('arrow')}</button>
<p class="note c">We email you a link to sign in. That is the only email we ever send.</p></div></main></div>`,

  sent: () => `<div class="screen">${backrow('#/email')}<main class="center"><div class="card"><div class="c-accent">${ic('mail', 'i-lg')}</div><h2 tabindex="-1">Check your email</h2>
<p class="note c">If the address is right, a sign-in link is on its way. It works once and expires in a few minutes. The email does not name this product.</p>
${S.pub?.dev ? '<p class="note c">Development build: the link is printed in the server log.</p>' : ''}
${S.previewLink ? `<p class="note c">Preview: no email is sent. Use this link instead.</p><button class="btn" data-a="nav" data-h="${esc(S.previewLink)}">Open sign-in link ${ic('arrow')}</button>` : ''}
<button class="linkbtn" data-a="nav" data-h="#/email">Use a different email</button></div></main></div>`,

  signin_failed: () => `<div class="screen"><main class="center"><div class="card"><div class="c-dim">${ic('clock', 'i-lg')}</div><h2 tabindex="-1">This link no longer works</h2>
<p class="note c">${esc(S.error || 'It has expired or was already used.')}</p><button class="btn" data-a="nav" data-h="#/email">Send a new link ${ic('arrow')}</button></div></main></div>`,

  reflections: () => {
    // Only tests the person has completed, plus the single next one. No locks,
    // no counts, nothing further.
    const rows = S.overview.map((t) => {
      if (t.state === 'completed') {
        const retakeActive = t.active && t.active.kind === 'retake';
        const rt = retakeActive
          ? `<button class="cont" data-a="open" data-n="${t.num}">${ic('redo')}Continue retake</button>`
          : t.reading.kept
            ? `<button class="rd" data-a="nav" data-h="#/sheet/${t.num}">${ic('eye')}Read</button>`
            : `<span class="chip">${ic('eyeoff')}Deleted</span>`;
        return `<div class="rc done"><div class="gl">${ic('check')}</div><div class="bd"><h3>${esc(t.title)}</h3></div><div class="rt">${rt}</div></div>`;
      }
      const rt = t.state === 'in_progress'
        ? `<button class="pay" data-a="open" data-n="${t.num}">${t.active.answered ? 'Continue' : 'Begin'}</button>`
        : `<button class="pay" data-a="open" data-n="${t.num}" aria-label="Pay ${inr(t.pricePaise)} for ${esc(t.title)}">${inr(t.pricePaise)}</button>`;
      return `<div class="rc open"><div class="gl">${glyph(t.num, 36)}</div><div class="bd"><h3>${esc(t.title)}</h3></div><div class="rt">${rt}</div></div>`;
    }).join('');
    return `<div class="screen">${appnav('list')}<main class="wrap"><h1 class="lh" tabindex="-1">Your reflections</h1>${err()}${rows}</main></div>`;
  },

  pay: () => {
    const t = testItem(S.test.num) || { num: S.test.num, title: '' };
    const o = S.order;
    let qr;
    if (!o) qr = `<div class="wait">${S.error ? '' : 'Preparing…'}</div>`;
    else if (o.status === 'expired') qr = '<div class="wait">This code has expired.</div>';
    else if (!o.ready) qr = '<div class="wait">Preparing…</div>';
    else qr = `<img src="${o.qrUrl || `/api/orders/${encodeURIComponent(o.id)}/qr`}" alt="UPI QR code for ${inr(o.amountPaise)}">`;
    const actions = !o ? '' : o.status === 'expired'
      ? `<button class="btn" data-a="new-code">Show a new code ${ic('redo')}</button>`
      : `<button class="btn line" data-a="check-paid">I have paid</button>${S.pub.mockPayments ? `<button class="btn" data-a="simulate">Simulate payment (development) ${ic('check')}</button>` : ''}`;
    return `<div class="screen">${appnav('')}${backrow('#/reflections', false)}<main class="center pt8"><div class="c-accent">${glyph(t.num, 56)}</div><h1 class="serif-22" tabindex="-1">${esc(t.title)}</h1><div class="price1">${o ? inr(o.amountPaise) : inr(S.pub.pricePaise)}</div>
<div class="qr">${S.pub.mockPayments ? '<span class="tag2">TEST</span>' : ''}${qr}</div>
<p class="note c">Scan with any UPI app and pay. This page moves on by itself once the payment is confirmed.</p>
<div class="chips center-c"><span class="chip">${ic('minus')}This reflection only</span><span class="chip">${ic('receipt')}Discreet on statements</span></div>
<p class="note c">Your bank statement will show <b>${esc(S.pub.billingDescriptor)}</b>. It does not name this product.</p>
${err()}<div class="acts">${actions}</div></main></div>`;
  },

  intro: () => {
    const t = S.test;
    const started = Object.keys(t.attempt.answers).length > 0;
    return `<div class="screen">${ptop}<main class="pwrap"><div class="bigglyph">${glyph(t.num, 96)}</div><h1 class="ptitle" tabindex="-1">${esc(t.title)}</h1>
<div class="chips center-c"><span class="chip">${ic('list')}${t.total} questions</span><span class="chip">${ic('nobars')}No score</span><span class="chip">18+</span>${t.attempt.kind === 'retake' ? `<span class="chip">${ic('redo')}Retake</span>` : ''}</div>
<details class="about"><summary>${ic('info')}About this reflection</summary>${t.intro.map((p) => `<p>${esc(p)}</p>`).join('')}</details>
<div class="go"><button class="btn" data-a="nav" data-h="#/q/${t.num}">${started ? 'Continue' : 'Begin'} ${ic('arrow')}</button></div></main></div>`;
  },

  q: () => {
    const t = S.test;
    const q = t.questions[S.qIndex];
    const opts = q.options.map((o) => `<button class="opt ${S.selected === o.label ? 'sel' : ''}" data-a="opt" data-l="${o.label}" aria-pressed="${S.selected === o.label}"><span class="l">${o.label}</span>${esc(o.text)}</button>`).join('');
    const last = S.qIndex + 1 >= t.total;
    return `<div class="screen">${ptop}<main class="pwrap">${seg(t.total, S.qIndex)}<h1 class="qtext" tabindex="-1">${esc(q.text)}</h1><div class="opts" role="group" aria-label="Options">${opts}</div>${err()}<div class="go"><button class="btn" data-a="next" ${S.selected && !S.busy ? '' : 'disabled'}>${last ? 'See reflection' : 'Continue'} ${ic('arrow')}</button></div></main></div>`;
  },

  sheet: () => {
    const d = S.reading;
    if (!d.kept) {
      return `<div class="screen">${ptop}<main class="pwrap"><div class="bigglyph">${glyph(d.num, 72)}</div><h1 class="ptitle" tabindex="-1">${esc(d.title)}</h1><p class="quiet">This reading was deleted.</p><div class="acts"><button class="btn" data-a="nav" data-h="#/reflections">${ic('list')}Reflections</button></div></main></div>`;
    }
    const s = d.sheets[S.readIdx];
    const sw = d.sheets.length > 1 ? `<div class="sheet-switch">${d.sheets.map((x, i) => `<button data-a="read-idx" data-i="${i}" class="${i === S.readIdx ? 'on' : ''}">${x.kind === 'retake' ? 'Second time' : 'First time'}</button>`).join('')}</div>` : '';
    const door = d.next
      ? `<div class="door"><button class="btn" data-a="door">${esc(d.next.title)}${d.next.state === 'in_progress' ? '' : ` · ${inr(d.next.pricePaise)}`} ${ic('arrow')}</button></div>`
      : '';
    const keepNote = d.saved ? '' : `<p class="note c">Not saved. Unless you save it, this reading is removed after ${S.pub.unsavedSheetTtlHours} hours, and with it the retake.</p>`;
    return `<div class="screen">${ptop}<main class="pwrap"><div class="bigglyph">${glyph(d.num, 72)}</div><h1 class="ptitle" tabindex="-1">${esc(d.title)}</h1>${sw}<div class="ripple">${glyph(1, 28)}</div>
<p class="lead2">${esc(d.lead)}</p>${s.paragraphs.map((p) => `<p class="sheetp">${esc(p)}</p>`).join('')}${showWeaveTag() ? '<span class="demotag">Weave: first cut</span>' : ''}
${d.quietLine ? `<p class="quiet">${esc(d.quietLine)}</p>${door}` : ''}
${keepNote}${err()}<div class="acts">${d.canCompare ? `<button class="btn line" data-a="nav" data-h="#/compare/${d.num}">${ic('nocmp')}Compare</button>` : ''}<button class="btn line" data-a="save" ${d.saved ? 'disabled' : ''}>${ic(d.saved ? 'check' : 'save')}${d.saved ? 'Saved' : 'Save privately'}</button><button class="btn line" data-a="del-reading">${ic('trash')}Delete</button><button class="btn" data-a="nav" data-h="#/reflections">${ic('list')}Reflections</button></div></main></div>`;
  },

  compare: () => {
    const c = S.cmp;
    const rows = c.rows.map((r) => `<div class="shift"><div class="qq">${esc(r.question)}</div><div class="tt"><em>Then</em><b>${esc(r.then)}</b></div><div class="tt"><em>Now</em><b>${esc(r.now)}</b></div></div>`).join('');
    return `<div class="screen">${ptop}<main class="pwrap"><div class="bigglyph">${glyph(c.num, 72)}</div><h1 class="ptitle" tabindex="-1">${esc(c.title)}</h1><p class="lead2">Two attempts, side by side.</p>
<div class="cmpwrap"><div class="cmpdots" role="img" aria-label="${c.unchanged} unchanged, ${c.shifted} shifted">${c.marks.map((m) => `<i class="${m === 'shifted' ? 's' : ''}"></i>`).join('')}</div>
<div class="legend"><span><i></i><b>${c.unchanged}</b> Unchanged</span><span><i class="s"></i><b>${c.shifted}</b> Shifted</span></div></div>
${c.shifted ? `<details class="about"><summary>${ic('list')}What shifted</summary>${rows}</details>` : '<p class="quiet">Every answer stayed where it was.</p>'}
<div class="acts"><button class="btn line" data-a="nav" data-h="#/sheet/${c.num}">${ic('eye')}Read the new reading</button><button class="btn" data-a="nav" data-h="#/reflections">${ic('list')}Reflections</button></div></main></div>`;
  },

  account: () => {
    // Owned tests only. No placeholders for anything not yet reached.
    const owned = S.overview.filter((t) => t.state === 'completed');
    const tiles = owned.map((t) => {
      let st;
      const r = t.retake;
      if (!t.reading.kept) st = `<span class="st2">${ic('eyeoff')}Deleted</span>`;
      else {
        const read = `<button class="rd" data-a="nav" data-h="#/sheet/${t.num}">${ic('eye')}Read</button>`;
        if (t.canCompare) st = `<div class="acts2">${read}<button class="rd" data-a="nav" data-h="#/compare/${t.num}">${ic('nocmp')}Compare</button></div>`;
        else if (r.status === 'in_progress') st = `<div class="acts2">${read}<button class="rd" data-a="open" data-n="${t.num}">${ic('redo')}Continue retake</button></div>`;
        else if (r.status === 'available') st = `<div class="acts2">${read}<button class="rd" data-a="open" data-n="${t.num}">${ic('redo')}Retake</button></div>`;
        else {
          st = `<div class="acts2">${read}</div><span class="st2">${ic('clock')}Retake from ${day(r.availableAt)}</span>`;
          if (S.pub.dev || S.pub.previewMode) st += `<button class="linkbtn" data-a="skip14" data-n="${t.num}">${S.pub.previewMode ? 'Preview' : 'Development'}: skip 14 days</button>`;
        }
      }
      return `<div class="tile done">${glyph(t.num, 52)}<h4>${esc(t.title)}</h4>${st}</div>`;
    }).join('');
    const body = tiles ? `<div class="grid">${tiles}</div>` : `<div class="empty">${glyph(1, 56)}<p>Nothing here yet.</p></div>`;
    const del = S.deleteConfirm
      ? `<p class="note c">This removes your account, every reading and any unfinished answers, immediately and permanently.</p><button class="btn warnfill" data-a="del-all-yes" ${S.busy ? 'disabled' : ''}>${ic('trash')}Delete forever</button><button class="btn line" data-a="del-all-no">Cancel</button>`
      : `<button class="btn warn" data-a="del-all">${ic('trash')}Delete all data</button>`;
    return `<div class="screen">${appnav('account')}<main class="wrap"><h1 class="lh" tabindex="-1">Account</h1>${body}${err()}<div class="danger">${del}</div>
<div class="acct-foot"><button class="linkbtn" data-a="signout">Sign out</button></div></main></div>`;
  },

  support: () => `<div class="screen"><div class="backrow"><button class="ico-btn" data-a="back" aria-label="Back">${ic('back')}</button></div><main class="center pt8"><div class="c-accent">${ic('life', 'i-xl')}</div><h1 class="serif-26" tabindex="-1">You don't have to carry it alone.</h1>
${(S.pub?.support || []).map((s) => `<a class="sup" href="tel:${s.number}">${ic('phone')}<div><b>${esc(s.name)}</b><span class="n">${s.number}</span>${s.note ? `<small>${esc(s.note)}</small>` : ''}</div></a>`).join('')}</main></div>`,

  deleted: () => `<div class="screen"><main class="center"><div class="c-dim">${glyph(5, 72)}</div><h1 class="serif-24" tabindex="-1">Everything has been deleted.</h1><button class="linkbtn" data-a="nav" data-h="#/">Close</button></main></div>`,
};

function render() {
  const key = S.route + (S.route === 'q' ? S.qIndex : '') + (S.parts[1] || '');
  const app = document.getElementById('app');
  app.innerHTML = (SCREENS[S.route] || home)();
  if (key !== lastKey) {
    app.firstElementChild.classList.add('enter');
    lastKey = key;
    window.scrollTo(0, 0);
    const h = app.querySelector('[tabindex="-1"]');
    if (h && S.route !== 'home') h.focus({ preventScroll: true });
  }
}

/* ---------- actions ---------- */
async function busy(fn) {
  if (S.busy) return;
  S.busy = true; S.error = ''; render();
  try { await fn(); } catch (e) {
    if (e.status === 401) { S.session = null; S.busy = false; return go('#/email'); }
    S.error = e.message;
  } finally { S.busy = false; if (!navigating) render(); }
}

const A = {
  begin: () => go(S.session?.signedIn ? '#/reflections' : S.session?.adult ? '#/email' : '#/age'),
  scroll: (el) => document.getElementById(el.dataset.t)?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
  nav: (el) => go(el.dataset.h),
  support: () => go('#/support'),
  back: () => (history.length > 1 ? history.back() : go('#/')),
  'submit-age': () => busy(async () => {
    const r = await api('POST', '/api/age', S.dob);
    S.session = { ...S.session, adult: r.adult, denied: r.denied };
    S.dob = { day: '', month: '', year: '' };
    go(r.denied ? '#/denied' : '#/email');
  }),
  'send-link': () => busy(async () => {
    const r = await api('POST', '/api/auth/request', { email: S.email });
    S.previewLink = r.previewLink || ''; // only the static preview returns this
    S.email = '';
    go('#/sent');
  }),
  open: (el) => {
    const n = Number(el.dataset.n);
    const t = testItem(n);
    if (t && t.active && t.active.status === 'in_progress') go(`#/intro/${n}`);
    else go(`#/pay/${n}`);
  },
  'check-paid': () => checkOrder(screenSeq),
  'new-code': () => route(),
  simulate: () => busy(async () => {
    await api('POST', `/api/orders/${S.order.id}/simulate`);
    await checkOrder(screenSeq);
  }),
  opt: (el) => { S.selected = el.dataset.l; render(); },
  next: () => submitAnswer(),
  'read-idx': (el) => { S.readIdx = Number(el.dataset.i); render(); },
  door: () => {
    const nx = S.reading.next;
    go(nx.state === 'in_progress' ? `#/intro/${nx.num}` : `#/pay/${nx.num}`);
  },
  save: () => busy(async () => {
    await api('POST', `/api/tests/${S.reading.num}/reading/save`);
    S.reading.saved = true;
  }),
  'del-reading': () => busy(async () => {
    await api('DELETE', `/api/tests/${S.reading.num}/reading`);
    go('#/reflections');
  }),
  skip14: (el) => busy(async () => {
    await api('POST', `/api/tests/${el.dataset.n}/skip-wait`);
    await refreshOverview();
  }),
  'del-all': () => { S.deleteConfirm = true; render(); },
  'del-all-no': () => { S.deleteConfirm = false; render(); },
  'del-all-yes': () => busy(async () => {
    await api('DELETE', '/api/account', { confirm: 'delete-everything' });
    S.session = null; S.overview = null; S.reading = null; S.cmp = null; S.test = null;
    go('#/deleted');
  }),
  signout: () => busy(async () => {
    await api('POST', '/api/auth/signout');
    S.session = null; S.overview = null;
    go('#/');
  }),
};

function submitAnswer() {
  if (!S.selected || S.busy) return;
  const t = S.test;
  const q = t.questions[S.qIndex];
  busy(async () => {
    const r = await api('PUT', `/api/tests/${t.num}/answers/${q.num}`, { label: S.selected });
    t.attempt.answers[q.num] = S.selected;
    if (r.done) return go(r.kind === 'retake' ? `#/compare/${t.num}` : `#/sheet/${t.num}`);
    S.qIndex += 1;
    S.selected = t.attempt.answers[S.qIndex + 1] || null;
  });
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const h = A[el.dataset.a];
  if (h) h(el);
});
document.addEventListener('input', (e) => {
  const b = e.target.dataset && e.target.dataset.bind;
  if (!b) return;
  const v = b.startsWith('dob.') ? e.target.value.replace(/\D/g, '') : e.target.value;
  if (v !== e.target.value) e.target.value = v;
  if (b.startsWith('dob.')) S.dob[b.slice(4)] = v; else S[b] = v;
  if (b === 'dob.day' && v.length === 2) document.querySelector('[data-bind="dob.month"]').focus();
  if (b === 'dob.month' && v.length === 2) document.querySelector('[data-bind="dob.year"]').focus();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.dataset && e.target.dataset.bind) {
    if (S.route === 'age') A['submit-age']();
    else if (S.route === 'email') A['send-link']();
    return;
  }
  if (S.route === 'q' && !e.target.closest('input') && !e.metaKey && !e.ctrlKey && !e.altKey) {
    const k = e.key.toLowerCase();
    if (k.length === 1 && 'abcd'.includes(k)) { S.selected = k; render(); }
    else if (e.key === 'Enter' && S.selected && e.target.tagName !== 'BUTTON') submitAnswer();
  }
});
window.addEventListener('hashchange', route);

(async () => {
  try {
    S.pub = await api('GET', '/api/public');
  } catch {
    document.getElementById('app').innerHTML = '<div class="screen"><div class="loading">This page could not load. Please try again.</div></div>';
    return;
  }
  route();
})();
})();
