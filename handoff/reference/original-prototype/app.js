'use strict';

const TESTS = [
  {
    num: 1, title: 'The Part You Rarely Discuss', hint: 'Where to begin.', price: 99,
    introP1: "This is about your inner relationship to this part of yourself — not about acts, bodies or technique, and there is nothing explicit anywhere in it. This first test looks at the whole: how at ease you are here, what you learned early, how much silence surrounds it, and who you can be honest with. It stands complete on its own.",
    introP2: "Twenty questions, four options each. Choose whichever sits closest to true, even when none is exact. Nothing here is scored, and nothing you choose is judged. For adults only.",
    quietLine: "Ease or unease is one layer. What you want, underneath it, is the next room.",
    questions: [
      { num: 1, text: 'How easily you speak about this part of yourself, even in your own mind, is closest to:', options: [
        { label: 'a', text: 'Quite Openly', implication: 'You meet this part of yourself without much resistance.' },
        { label: 'b', text: 'With Some Hesitation', implication: 'You approach it carefully, and that carefulness is old.' },
        { label: 'c', text: 'Only in Private', implication: 'This lives quietly, spoken of nowhere but inside you.' },
        { label: 'd', text: 'I Avoid the Subject', implication: 'You keep a wide distance from it, even alone.' }
      ]},
      { num: 2, text: 'When this subject comes up around others, what happens for you is closest to:', options: [
        { label: 'a', text: 'I Feel Comfortable', implication: 'Ease travels with you into the room.' },
        { label: 'b', text: 'I Change the Subject', implication: 'You redirect, gently or otherwise.' },
        { label: 'c', text: 'I Go Quiet', implication: 'A stillness comes over you.' },
        { label: 'd', text: 'I Feel a Flash of Shame', implication: 'Something in you flinches.' }
      ]},
      { num: 3, text: 'Where your ease or unease with this part of yourself mostly came from is closest to:', options: [
        { label: 'a', text: 'How I Was Raised', implication: 'An early voice still speaks here.' },
        { label: 'b', text: 'Something That Happened', implication: 'An experience left its mark.' },
        { label: 'c', text: 'Comparing Myself to Others', implication: 'A measuring crept in early.' },
        { label: 'd', text: "I'm Not Sure", implication: 'The source stays unclear.' }
      ]},
      { num: 4, text: 'How much room you give this part of yourself in an ordinary week is closest to:', options: [
        { label: 'a', text: 'A Fair Amount of Room', implication: 'It has its place among the rest of you.' },
        { label: 'b', text: 'Very Little Room', implication: "It's tucked away, mostly." },
        { label: 'c', text: 'It Comes Up Uninvited', implication: 'It arrives whether you make room or not.' },
        { label: 'd', text: "I Haven't Thought About It", implication: 'The question itself is new.' }
      ]}
    ]
  },
  {
    num: 2, title: 'The Shape of Wanting', hint: 'The inner shape of wanting.', price: 99,
    introP1: "This test stays with desire as an inner experience — how present it is, what wakes or quiets it, and how you feel about having it at all. Variation here is ordinary and human.",
    introP2: "Twenty questions, four options each. Pick what is nearest rather than what is perfect. Nothing is measured, and no answer is treated as the healthy one.",
    quietLine: "Wanting is an inner weather. Closeness is what happens when another person stands in it with you.",
    questions: [
      { num: 1, text: 'Desire, for you, tends to feel more like:', options: [
        { label: 'a', text: 'A Warmth That Builds', implication: 'It gathers slowly.' },
        { label: 'b', text: 'A Sudden Pull', implication: 'It arrives all at once.' },
        { label: 'c', text: 'Something I Rarely Notice', implication: 'It moves quietly, if at all.' },
        { label: 'd', text: 'A Complicated Feeling', implication: 'More than one thing arrives together.' }
      ]},
      { num: 2, text: 'Wanting something and acting on it are, for you:', options: [
        { label: 'a', text: 'Closely Linked', implication: 'One follows the other easily.' },
        { label: 'b', text: 'Often Far Apart', implication: 'The wanting and the doing live separately.' },
        { label: 'c', text: 'Something I Overthink', implication: 'A lot happens in between.' },
        { label: 'd', text: 'Mostly Set Aside', implication: "The wanting doesn't get much say." }
      ]},
      { num: 3, text: 'What wanting is most tangled up with, for you, is closest to:', options: [
        { label: 'a', text: 'A Fear of Being Too Much', implication: 'Wanting feels risky to show.' },
        { label: 'b', text: 'A Fear of Rejection', implication: 'Wanting opens a door to being turned away.' },
        { label: 'c', text: 'Guilt That Arrives Uninvited', implication: 'Wanting comes with a shadow.' },
        { label: 'd', text: 'Very Little Tangle', implication: 'Wanting mostly arrives clean.' }
      ]},
      { num: 4, text: 'When you let yourself want something fully, what follows is closest to:', options: [
        { label: 'a', text: 'Relief', implication: 'The wanting finally has somewhere to go.' },
        { label: 'b', text: 'Anxiety', implication: 'The wanting brings its own worry.' },
        { label: 'c', text: 'Nothing Much', implication: "The letting-go doesn't change much." },
        { label: 'd', text: 'It Rarely Gets That Far', implication: 'The fullness gets interrupted early.' }
      ]}
    ]
  },
  {
    num: 3, title: 'What Closeness Asks', hint: 'What it takes to let someone close.', price: 99,
    introP1: "Closeness asks something of everyone. This test looks at what it asks of you — how much of yourself you let be seen, what you find hardest to ask for, and how well you can say no.",
    introP2: "Twenty questions, four options each. Take the option closest to true; exactness is not the point. There is no score at the end.",
    quietLine: "Closeness asks something of you. The next room holds what closeness rarely lets you say aloud.",
    questions: [
      { num: 1, text: 'Letting someone see this part of you closely is, for you, closest to:', options: [
        { label: 'a', text: 'Something I Can Do', implication: "Closeness doesn't ask too much." },
        { label: 'b', text: 'Something I Manage With Effort', implication: 'It takes real work to arrive there.' },
        { label: 'c', text: 'Something I Rarely Allow', implication: 'The door mostly stays shut.' },
        { label: 'd', text: 'It Depends Entirely on Who', implication: 'Trust decides everything here.' }
      ]},
      { num: 2, text: 'What closeness most requires of you is closest to:', options: [
        { label: 'a', text: 'Trust Already Built', implication: 'You need the ground to be solid first.' },
        { label: 'b', text: 'A Sense of Safety', implication: "You need to know you won't be hurt." },
        { label: 'c', text: 'Letting Go of Control', implication: 'You need to stop steering for a while.' },
        { label: 'd', text: "Honestly, I'm Not Sure", implication: "The requirement isn't clear to you yet." }
      ]},
      { num: 3, text: 'Being truly seen in this part of yourself feels closest to:', options: [
        { label: 'a', text: 'A Relief', implication: 'Being known here lightens something.' },
        { label: 'b', text: 'A Risk Worth Taking', implication: "It's frightening but you choose it anyway." },
        { label: 'c', text: 'Something I Avoid', implication: 'Being seen here stays too much.' },
        { label: 'd', text: "I Haven't Experienced It", implication: 'The question is untested.' }
      ]},
      { num: 4, text: 'What you most wish someone understood about you here is closest to:', options: [
        { label: 'a', text: 'That I Need Time', implication: "Closeness can't be rushed for you." },
        { label: 'b', text: 'That I Need Reassurance', implication: "You need to hear that it's alright." },
        { label: 'c', text: "That I'm Trying", implication: 'The effort itself deserves to be seen.' },
        { label: 'd', text: "I Don't Know What I'd Ask For", implication: "The wish hasn't taken shape." }
      ]}
    ]
  },
  {
    num: 4, title: 'What Is Never Spoken', hint: 'What has never been said aloud.', price: 99,
    introP1: "This is the most careful test in the whole set. It asks about silence and shame — gently, and without asking for any detail about anything that happened. It includes one question about something you may never have told anyone. Shame is a common travelling companion here and an unreliable witness.",
    introP2: "Answer only what you want to. Twenty questions, four options each. Nothing is scored. Support is available at any point from the link on this screen.",
    quietLine: "Speaking the unspoken is one kind of ease. What remains is simply making peace with all of it.",
    questions: [
      { num: 1, text: 'The thing about this part of yourself you have never said aloud to anyone is closest to:', options: [
        { label: 'a', text: 'A Preference I Keep Private', implication: 'Some things stay unnamed by choice.' },
        { label: 'b', text: 'A Shame I Have Carried', implication: 'This one lives with weight attached.' },
        { label: 'c', text: "Something I'm Still Making Sense Of", implication: "The words haven't formed yet." },
        { label: 'd', text: 'Nothing I Keep Unspoken', implication: 'You carry no hidden thing here.' }
      ]},
      { num: 2, text: 'What keeps this thing unspoken is closest to:', options: [
        { label: 'a', text: 'Fear of Being Judged', implication: 'Silence feels safer than that risk.' },
        { label: 'b', text: 'Not Having the Words', implication: "There's no ready shape for it yet." },
        { label: 'c', text: 'No One to Say It To', implication: "The right listener hasn't appeared." },
        { label: 'd', text: 'I Choose the Silence', implication: 'It stays private by preference, not fear.' }
      ]},
      { num: 3, text: 'If you did say it aloud, what you imagine happening is closest to:', options: [
        { label: 'a', text: 'Relief, Eventually', implication: 'The weight would ease, in time.' },
        { label: 'b', text: 'Being Met with Rejection', implication: 'The fear says the words would cost you something.' },
        { label: 'c', text: 'Nothing Much', implication: "The imagining doesn't go very far." },
        { label: 'd', text: "I Can't Quite Picture It", implication: "The scene won't form in your mind." }
      ]},
      { num: 4, text: 'Shame around this part of yourself shows up, for you, mostly as:', options: [
        { label: 'a', text: 'A Voice That Criticizes', implication: 'An inner critic runs commentary.' },
        { label: 'b', text: 'A Wish to Disappear', implication: "You'd rather not be looked at here." },
        { label: 'c', text: 'A Story I Tell Myself', implication: 'A narrative repeats, unexamined.' },
        { label: 'd', text: 'It Rarely Shows Up', implication: "Shame doesn't often visit this part of you." }
      ]}
    ]
  },
  {
    num: 5, title: 'At Ease With Yourself', hint: 'Coming to ease with yourself.', price: 99,
    introP1: "The last question is peace. This test looks at self-acceptance, at bringing this part of yourself in rather than sealing it off, and at the relationship you would want with it — and completes the picture.",
    introP2: "Twenty questions, four options each. Choose the closest fit. Nothing is graded, and no answer is better than another.",
    quietLine: null,
    questions: [
      { num: 1, text: 'Your relationship with this part of yourself, right now, is closest to:', options: [
        { label: 'a', text: 'Fairly at Peace', implication: 'Most days, it sits easily.' },
        { label: 'b', text: 'Still a Work in Progress', implication: "You're getting there, unevenly." },
        { label: 'c', text: 'Mostly Uneasy', implication: 'Ease still feels far off.' },
        { label: 'd', text: "I Haven't Really Looked", implication: 'The question is a new one.' }
      ]},
      { num: 2, text: 'What would help you feel more at ease here is closest to:', options: [
        { label: 'a', text: 'Kinder Self-Talk', implication: 'A gentler inner voice would help.' },
        { label: 'b', text: 'Time and Patience', implication: 'Ease might simply take longer.' },
        { label: 'c', text: 'Someone Who Understands', implication: 'A witness would lighten it.' },
        { label: 'd', text: "Honestly, I'm Not Sure", implication: "The path to ease isn't clear yet." }
      ]},
      { num: 3, text: "What you've come to accept about yourself here, if anything, is closest to:", options: [
        { label: 'a', text: "That I'm Allowed to Want", implication: 'Wanting itself needs no defense.' },
        { label: 'b', text: "That I'm Not Alone in This", implication: 'The feeling is more common than it seems.' },
        { label: 'c', text: "That I'm Still Learning", implication: 'Acceptance is a practice, not a finish line.' },
        { label: 'd', text: "I Haven't Accepted Much Yet", implication: 'The work still feels ahead of you.' }
      ]},
      { num: 4, text: 'If you could offer yourself one sentence of ease about this part of you, it would be closest to:', options: [
        { label: 'a', text: 'You Are Allowed to Feel This', implication: 'Permission, plainly given.' },
        { label: 'b', text: 'This Does Not Define You', implication: 'A boundary drawn around a chapter.' },
        { label: 'c', text: 'You Are Not Behind', implication: 'The timeline was never a race.' },
        { label: 'd', text: "I Wouldn't Know What to Say", implication: "The sentence hasn't found you yet." }
      ]}
    ]
  }
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const state = {
  screen: 'landing',
  dobDay: '', dobMonth: '', dobYear: '',
  email: '',
  activeTest: 0,
  qIndex: 0,
  answers: [],
  selectedLabel: null,
  completed: [false, false, false, false, false],
  sheets: {},
  previousScreen: 'list',
  deleteConfirm: false
};

function setState(patch) {
  Object.assign(state, patch);
  render();
}

/* ---------- actions ---------- */

function goBegin() { setState({ screen: 'agegate' }); }

function submitAge() {
  const d = parseInt(state.dobDay, 10);
  const m = parseInt(state.dobMonth, 10);
  const y = parseInt(state.dobYear, 10);
  if (!d || !m || !y) { setState({ screen: 'agegate_fail' }); return; }
  const dob = new Date(y, m - 1, d);
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const hadBirthday = (now.getMonth() > dob.getMonth()) || (now.getMonth() === dob.getMonth() && now.getDate() >= dob.getDate());
  if (!hadBirthday) age -= 1;
  if (age >= 18) setState({ screen: 'register' });
  else setState({ screen: 'agegate_fail' });
}

function sendMagicLink() {
  if (state.email.trim().length > 0) setState({ screen: 'magiclink' });
}
function simulateMagicClick() { setState({ screen: 'list' }); }

function startPayment(i) { setState({ activeTest: i, screen: 'payment' }); }
function backToList() { setState({ screen: 'list' }); }
function confirmPayment() { setState({ screen: 'intro' }); }
function beginQuestions() { setState({ screen: 'question', qIndex: 0, answers: [], selectedLabel: null }); }

function weave(answers) {
  if (answers.length === 0) return "You stepped away before finishing this one — that's alright. It will be here when you're ready.";
  return 'Taken together, this is what your answers reflect back: ' + answers.join(' ');
}

function selectOption(label) { setState({ selectedLabel: label }); }

function goNextQuestion() {
  const test = TESTS[state.activeTest];
  const currentQuestion = test.questions[state.qIndex];
  const option = currentQuestion.options.find((o) => o.label === state.selectedLabel);
  if (!option) return;
  const newAnswers = state.answers.concat([option.implication]);
  const nextIndex = state.qIndex + 1;
  if (nextIndex >= test.questions.length) {
    const narrative = weave(newAnswers);
    const completed = state.completed.slice();
    completed[state.activeTest] = true;
    const sheets = Object.assign({}, state.sheets);
    sheets[state.activeTest] = { text: narrative, quietLine: test.quietLine, saved: true };
    setState({ completed, sheets, answers: newAnswers, screen: 'sheet', selectedLabel: null });
  } else {
    setState({ answers: newAnswers, qIndex: nextIndex, selectedLabel: null });
  }
}

function saveSheet() {
  const sheets = Object.assign({}, state.sheets);
  if (sheets[state.activeTest]) sheets[state.activeTest] = Object.assign({}, sheets[state.activeTest], { saved: true });
  setState({ sheets });
}

function deleteSheet() {
  const sheets = Object.assign({}, state.sheets);
  delete sheets[state.activeTest];
  setState({ sheets, screen: 'list' });
}

function goToListFromSheet() { setState({ screen: 'list' }); }
function viewSheet(i) { setState({ activeTest: i, screen: 'sheet' }); }

function goAccount() { setState({ screen: 'account' }); }
function openSupport() { setState({ previousScreen: state.screen, screen: 'support' }); }
function backFromSupport() { setState({ screen: state.previousScreen || 'list' }); }

function requestDeleteAll() { setState({ deleteConfirm: true }); }
function cancelDeleteAll() { setState({ deleteConfirm: false }); }
function confirmDeleteAll() {
  setState({
    screen: 'landing', dobDay: '', dobMonth: '', dobYear: '', email: '',
    activeTest: 0, qIndex: 0, answers: [], completed: [false, false, false, false, false],
    sheets: {}, previousScreen: 'list', deleteConfirm: false
  });
}

/* ---------- rendering ---------- */

function renderHeader() {
  return `
    <div class="uc-header">
      <div class="uc-header-title">Undercurrent</div>
      <div class="uc-header-links">
        <a href="javascript:void(0)" data-action="go-account">Account</a>
        <a href="javascript:void(0)" data-action="open-support">Support</a>
      </div>
    </div>`;
}

function renderLanding() {
  return `
    <div class="uc-landing">
      <div class="uc-landing-inner">
        <div class="uc-landing-title">Undercurrent</div>
        <div class="uc-landing-body">A private series of five short reflections on your relationship with your own sexual self — your ease with it, how desire feels from the inside, closeness, silence, and self-acceptance. Introspective, not physical. Nothing explicit appears anywhere in this product.</div>
        <div class="uc-landing-tag">For adults only · Entirely private</div>
        <button class="uc-btn-primary uc-btn-landing" data-action="begin">Begin</button>
      </div>
    </div>`;
}

function renderAgeGate() {
  return `
    <div class="uc-screen-center">
      <div class="uc-card">
        <div class="uc-card-title">Before we continue</div>
        <div class="uc-card-sub">This product is for adults. Please enter your date of birth to continue.</div>
        <div class="uc-dob-row">
          <input class="uc-dob-input uc-dob-day" placeholder="DD" value="${escapeHtml(state.dobDay)}" data-bind="dobDay" />
          <input class="uc-dob-input uc-dob-month" placeholder="MM" value="${escapeHtml(state.dobMonth)}" data-bind="dobMonth" />
          <input class="uc-dob-input uc-dob-year" placeholder="YYYY" value="${escapeHtml(state.dobYear)}" data-bind="dobYear" />
        </div>
        <button class="uc-btn-primary uc-btn-block" data-action="submit-age">Continue</button>
      </div>
    </div>`;
}

function renderAgeFail() {
  return `
    <div class="uc-screen-center">
      <div class="uc-agefail">This product is for adults only.<br />Thank you for your interest.</div>
    </div>`;
}

function renderRegister() {
  return `
    <div class="uc-screen-center">
      <div class="uc-card">
        <div class="uc-card-title">Sign in</div>
        <div class="uc-card-sub">We'll email you a link. That's the whole account.</div>
        <div class="uc-register-points">
          <div class="uc-register-point"><div class="uc-register-dot"></div>Only your email — nothing else</div>
          <div class="uc-register-point"><div class="uc-register-dot"></div>No password to remember</div>
          <div class="uc-register-point"><div class="uc-register-dot"></div>No name, no phone number, no social login</div>
        </div>
        <input class="uc-email-input" type="email" placeholder="you@example.com" value="${escapeHtml(state.email)}" data-bind="email" />
        <button class="uc-btn-primary uc-btn-block" data-action="send-magic-link">Send magic link</button>
      </div>
    </div>`;
}

function renderMagicLink() {
  return `
    <div class="uc-screen-center">
      <div class="uc-magiclink-inner">
        <div class="uc-card-title">Check your email</div>
        <div class="uc-magiclink-body">We sent a link to ${escapeHtml(state.email)}. Click it to continue — no password needed.</div>
        <button class="uc-btn-outline" data-action="simulate-magic-click">Continue — I clicked the link</button>
      </div>
    </div>`;
}

function renderList() {
  const items = TESTS.map((t, i) => {
    const done = !!state.completed[i];
    const locked = i > 0 && !state.completed[i - 1];
    const current = !done && !locked;
    const opacity = locked ? 0.55 : 1;
    let action = '';
    if (locked) {
      action = `
        <div class="uc-lock">
          <div class="uc-lock-icon"></div>
          Locked
        </div>`;
    } else if (done) {
      action = `<button class="uc-btn-link" data-action="view-sheet" data-idx="${i}">Re-read sheet</button>`;
    } else if (current) {
      action = `<button class="uc-btn-primary uc-btn-buy" data-action="start-payment" data-idx="${i}">₹${t.price} — Buy</button>`;
    }
    return `
      <div class="uc-list-item" style="opacity: ${opacity};">
        <div class="uc-list-num">${t.num}</div>
        <div class="uc-list-body">
          <div class="uc-list-item-title">${escapeHtml(t.title)}</div>
          <div class="uc-list-item-hint">${escapeHtml(t.hint)}</div>
        </div>
        ${action}
      </div>`;
  }).join('');

  return `
    ${renderHeader()}
    <div class="uc-list-wrap">
      <div class="uc-list-title">Your reflections</div>
      <div class="uc-list-sub">Five tests, taken in order. ₹99 each, paid individually — no bundle.</div>
      <div class="uc-list-items">${items}</div>
      <div class="uc-list-footer"><a href="javascript:void(0)" data-action="open-support">Support</a></div>
    </div>`;
}

function renderPayment() {
  const t = TESTS[state.activeTest];
  return `
    ${renderHeader()}
    <div class="uc-payment-wrap">
      <button class="uc-btn-plain" style="margin-bottom: 24px;" data-action="back-to-list">‹ Back</button>
      <div class="uc-payment-title">${escapeHtml(t.title)}</div>
      <div class="uc-payment-price">₹${t.price} · one time, this test only</div>
      <div class="uc-qr-wrap">
        <div class="uc-qr-placeholder">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20v.01"/></svg>
          <span>UPI QR code</span>
        </div>
      </div>
      <div class="uc-payment-scan-note">Scan with any UPI app to pay ₹${t.price}.</div>
      <div class="uc-payment-descriptor">Your bank statement will show a discreet, unrelated descriptor — something like "NS*Digital Services" — never the name of this product.</div>
      <button class="uc-btn-primary uc-btn-block" style="margin-bottom: 20px;" data-action="confirm-payment">I've completed payment</button>
      <div class="uc-payment-support"><a href="javascript:void(0)" data-action="open-support">Support</a></div>
    </div>`;
}

function renderIntro() {
  const t = TESTS[state.activeTest];
  return `
    <div class="uc-paper">
      <div class="uc-paper-brand">Undercurrent</div>
      <div class="uc-intro-wrap">
        <div class="uc-intro-eyebrow">Test ${t.num} of 5</div>
        <div class="uc-intro-title">${escapeHtml(t.title)}</div>
        <div class="uc-intro-p1">${escapeHtml(t.introP1)}</div>
        <div class="uc-intro-p2">${escapeHtml(t.introP2)}</div>
        <button class="uc-btn-primary uc-btn-intro" data-action="begin-questions">Begin</button>
        <div class="uc-paper-support"><a href="javascript:void(0)" data-action="open-support">Support</a></div>
      </div>
    </div>`;
}

function renderQuestion() {
  const test = TESTS[state.activeTest];
  const q = test.questions[state.qIndex];
  const totalQ = test.questions.length;
  const hasSelection = !!state.selectedLabel;
  const progressPercent = totalQ ? Math.round((state.qIndex / totalQ) * 100) : 0;
  const continueLabel = (state.qIndex + 1 >= totalQ) ? 'See your reflection' : 'Continue';

  const options = q.options.map((o) => {
    const selected = state.selectedLabel === o.label;
    return `
      <button class="uc-option${selected ? ' uc-option-selected' : ''}" data-action="select-option" data-label="${o.label}">
        <div class="uc-option-circle">${o.label}</div>
        <div class="uc-option-text">${escapeHtml(o.text)}</div>
      </button>`;
  }).join('');

  return `
    <div class="uc-paper">
      <div class="uc-paper-brand">Undercurrent</div>
      <div class="uc-question-wrap">
        <div class="uc-question-count">Question ${q.num} of ${totalQ}</div>
        <div class="uc-question-text">${escapeHtml(q.text)}</div>
        <div class="uc-options">${options}</div>
        <div class="uc-continue-row">
          <button class="uc-btn-continue${hasSelection ? ' uc-btn-continue-active' : ''}" data-action="next-question" ${hasSelection ? '' : 'disabled'}>${continueLabel}</button>
        </div>
        <div class="uc-progress-line">
          <div class="uc-progress-line-fill" style="width: ${progressPercent}%;"></div>
        </div>
        <div class="uc-paper-support"><a href="javascript:void(0)" data-action="open-support">Support</a></div>
      </div>
    </div>`;
}

function renderSheet() {
  const t = TESTS[state.activeTest];
  const sheetEntry = state.sheets[state.activeTest] || { text: '', quietLine: null, saved: false };
  const quietBlock = sheetEntry.quietLine
    ? `<div class="uc-sheet-quiet">${escapeHtml(sheetEntry.quietLine)}</div>`
    : '';
  const saveLabel = sheetEntry.saved ? 'Saved privately' : 'Save privately';

  return `
    <div class="uc-paper">
      <div class="uc-paper-brand">Undercurrent</div>
      <div class="uc-sheet-wrap">
        <div class="uc-sheet-eyebrow">Your reflection</div>
        <div class="uc-sheet-title">${escapeHtml(t.title)}</div>
        <div class="uc-sheet-text">${escapeHtml(sheetEntry.text)}</div>
        ${quietBlock}
        <div class="uc-sheet-actions">
          <button class="uc-btn-sheet-save" data-action="save-sheet">${saveLabel}</button>
          <button class="uc-btn-sheet-delete" data-action="delete-sheet">Delete this reading</button>
          <button class="uc-btn-sheet-back" data-action="go-to-list-from-sheet">Back to list</button>
        </div>
        <div class="uc-paper-support"><a href="javascript:void(0)" data-action="open-support">Support</a></div>
      </div>
    </div>`;
}

function renderAccount() {
  const items = TESTS.map((t, i) => {
    const done = !!state.completed[i];
    const sheet = state.sheets[i];
    let statusText;
    if (!done) statusText = 'Not yet started';
    else if (sheet && sheet.saved) statusText = 'Completed · retake available 14 days after completion';
    else statusText = 'Completed · reading not saved';
    const reread = (done && sheet)
      ? `<button class="uc-btn-link" data-action="view-sheet" data-idx="${i}">Re-read</button>`
      : '';
    return `
      <div class="uc-account-item">
        <div>
          <div class="uc-account-item-title">${escapeHtml(t.title)}</div>
          <div class="uc-account-item-status">${statusText}</div>
        </div>
        ${reread}
      </div>`;
  }).join('');

  const deleteBlock = state.deleteConfirm
    ? `
      <div class="uc-delete-confirm-row">
        <div class="uc-delete-confirm-label">Delete everything permanently?</div>
        <button class="uc-btn-delete-forever" data-action="confirm-delete-all">Delete forever</button>
        <button class="uc-btn-delete-cancel" data-action="cancel-delete-all">Cancel</button>
      </div>`
    : `<button class="uc-btn-delete-request" data-action="request-delete-all">Delete all data</button>`;

  return `
    ${renderHeader()}
    <div class="uc-account-wrap">
      <div class="uc-account-title">Account</div>
      <div class="uc-account-list">${items}</div>
      <div class="uc-account-danger">
        <div class="uc-account-danger-title">Delete everything</div>
        <div class="uc-account-danger-sub">Removes your account, your readings, and all activity. Immediate and permanent.</div>
        ${deleteBlock}
      </div>
    </div>`;
}

function renderSupport() {
  return `
    <div class="uc-support-wrap">
      <button class="uc-btn-plain" style="margin-bottom: 28px;" data-action="back-from-support">‹ Back</button>
      <div class="uc-support-title">Support</div>
      <div class="uc-support-body">If any of this brings up something difficult, you don't have to carry it alone. These resources are here for anyone, any time — no forms, no questions.</div>
      <div class="uc-support-resources">
        <div class="uc-support-resource"><strong>Tele-MANAS</strong> — 14416 <span class="uc-support-resource-note">(free, 24/7)</span></div>
        <div class="uc-support-resource"><strong>AASRA</strong> — 9820466726</div>
      </div>
    </div>`;
}

function renderScreen() {
  switch (state.screen) {
    case 'landing': return renderLanding();
    case 'agegate': return renderAgeGate();
    case 'agegate_fail': return renderAgeFail();
    case 'register': return renderRegister();
    case 'magiclink': return renderMagicLink();
    case 'list': return renderList();
    case 'payment': return renderPayment();
    case 'intro': return renderIntro();
    case 'question': return renderQuestion();
    case 'sheet': return renderSheet();
    case 'account': return renderAccount();
    case 'support': return renderSupport();
    default: return renderLanding();
  }
}

function render() {
  const app = document.getElementById('app');
  app.innerHTML = renderScreen();
}

/* ---------- event delegation ---------- */

const ACTIONS = {
  'begin': goBegin,
  'submit-age': submitAge,
  'send-magic-link': sendMagicLink,
  'simulate-magic-click': simulateMagicClick,
  'back-to-list': backToList,
  'confirm-payment': confirmPayment,
  'begin-questions': beginQuestions,
  'next-question': goNextQuestion,
  'save-sheet': saveSheet,
  'delete-sheet': deleteSheet,
  'go-to-list-from-sheet': goToListFromSheet,
  'go-account': goAccount,
  'open-support': openSupport,
  'back-from-support': backFromSupport,
  'request-delete-all': requestDeleteAll,
  'cancel-delete-all': cancelDeleteAll,
  'confirm-delete-all': confirmDeleteAll
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.getAttribute('data-action');
  if (action === 'start-payment' || action === 'view-sheet') {
    const idx = parseInt(el.getAttribute('data-idx'), 10);
    if (action === 'start-payment') startPayment(idx);
    else viewSheet(idx);
    return;
  }
  if (action === 'select-option') {
    selectOption(el.getAttribute('data-label'));
    return;
  }
  const handler = ACTIONS[action];
  if (handler) handler();
});

document.addEventListener('input', (e) => {
  const bind = e.target.getAttribute && e.target.getAttribute('data-bind');
  if (!bind) return;
  state[bind] = e.target.value;
});

render();
