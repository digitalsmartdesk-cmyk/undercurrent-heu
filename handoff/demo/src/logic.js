/* ---------- visuals ---------- */
const G={
 1:'<circle cx="32" cy="32" r="5" fill="currentColor" stroke="none"/><circle cx="32" cy="32" r="13" stroke-opacity=".75"/><circle cx="32" cy="32" r="22" stroke-opacity=".45"/>',
 2:'<path d="M6 48 q6.5 -6 13 0 t13 0 t13 0 t13 0" stroke-opacity=".45"/><path d="M6 34 q6.5 -12 13 0 t13 0 t13 0 t13 0" stroke-opacity=".75"/><path d="M6 20 q6.5 -18 13 0 t13 0 t13 0 t13 0"/>',
 3:'<circle cx="24" cy="32" r="16"/><circle cx="40" cy="32" r="16"/>',
 4:'<circle cx="32" cy="32" r="21" stroke-dasharray="104 28" transform="rotate(-50 32 32)"/><circle cx="32" cy="32" r="3.5" fill="currentColor" stroke="none"/>',
 5:'<path d="M18 38 a14 14 0 0 1 28 0"/><line x1="6" y1="38" x2="58" y2="38"/><line x1="20" y1="46" x2="44" y2="46" stroke-opacity=".6"/><line x1="27" y1="53" x2="37" y2="53" stroke-opacity=".35"/>'
};
const glyph=(n,s=64)=>`<svg class="g" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">${G[n]}</svg>`;
const I={
 list:'<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r=".8"/><circle cx="3.5" cy="12" r=".8"/><circle cx="3.5" cy="18" r=".8"/>',
 shield:'<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>',
 life:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M5.6 5.6l3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9"/>',
 lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
 back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
 trash:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
 save:'<path d="M7 4h10v16l-5-4-5 4z"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/>',
 key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/><path d="M3 21L21 3" stroke-opacity=".0"/>',
 nokey:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/><path d="M3 4l18 17"/>',
 bars:'<path d="M6 20V10M12 20V4M18 20v-7"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 receipt:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
 phone:'<path d="M6 4h4l2 5-2.5 1.5a11 11 0 0 0 4 4L15 12l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 4 6a2 2 0 0 1 2-2z"/>',
 minus:'<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>',
 no:'<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 redo:'<path d="M4 12a8 8 0 0 1 14-5l2-2v6h-6l2.2-2.2A5.5 5.5 0 1 0 17.5 14"/>'
};
const ic=(n)=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
function qr(){let s=7,c=[];const r=()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff;
 const f=(x,y)=>[[0,0],[18,0],[0,18]].some(([a,b])=>x>=a&&x<a+7&&y>=b&&y<b+7);
 const fr=(x,y)=>{for(const[a,b]of[[0,0],[18,0],[0,18]]){const u=x-a,v=y-b;if(u>=0&&u<7&&v>=0&&v<7)return u==0||u==6||v==0||v==6||(u>=2&&u<=4&&v>=2&&v<=4);}return false};
 for(let y=0;y<25;y++)for(let x=0;x<25;x++){const on=f(x,y)?fr(x,y):(x<8&&y<8)||(x>16&&y<8)||(x<8&&y>16)?false:r()>.52;if(on)c.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`);}
 return `<svg viewBox="-1 -1 27 27" shape-rendering="crispEdges" fill="#2A1820" aria-label="Demo QR code">${c.join('')}</svg>`;}


I.nobell='<path d="M6 17h12l-1.5-2V10a4.5 4.5 0 0 0-9 0v5z"/><path d="M10 20a2 2 0 0 0 4 0"/><path d="M4 4l16 16"/>';
I.nobars='<path d="M7 20V12M12 20V5M17 20v-5"/><path d="M3 3l18 18"/>';
I.notag='<path d="M4 4h8l8 8-8 8-8-8z"/><path d="M3 3l18 18"/>';
I.nochat='<path d="M4 5h16v11H9l-5 4z"/><path d="M3 3l18 18"/>';
I.nocmp='<path d="M4 8h14l-3-3M20 16H6l3 3"/><path d="M3 3l18 18"/>';
I.eyeoff='<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/>';


/* ---------- weave (stand-in for the real weaving engine) ---------- */
const lc=s=>/^I[ '’]/.test(s)?s:s.charAt(0).toLowerCase()+s.slice(1);
const CONN=['',' Alongside that, ',' And ',' Beneath that, ',' '];
function weave(picks,t){
  const imps=picks.map((l,i)=>t.questions[i].options.find(o=>o.label===l).implication);
  const paras=[];
  for(let i=0;i<imps.length;i+=5){
    const chunk=imps.slice(i,i+5);
    paras.push(chunk.map((s,k)=>k===0?s:(CONN[k]===' '?' '+s:CONN[k]+lc(s))).join(''));
  }
  return paras;
}
const LEAD='Taken together, here is what your answers reflect back.';

/* ---------- state ---------- */
const blank=()=>({screen:'home',dobDay:'',dobMonth:'',dobYear:'',email:'',error:'',activeTest:0,qIndex:0,picks:[],attemptNo:1,selectedLabel:null,paid:{},owned:{},previousScreen:'list'});
let state=blank(),lastKey='';
function setState(p,top=true){Object.assign(state,p);render();if(top)window.scrollTo(0,0);}
const done=i=>!!(state.owned[i]&&state.owned[i].done);
const nextAvail=()=>{for(let i=0;i<TESTS.length;i++){if(!done(i)&&(i===0||done(i-1)))return i;}return -1;};
function submitAge(){
  const d=+state.dobDay,m=+state.dobMonth,y=+state.dobYear,now=new Date(),dob=new Date(y,m-1,d);
  const real=String(state.dobYear).length===4&&y>=1900&&dob.getFullYear()===y&&dob.getMonth()===m-1&&dob.getDate()===d&&dob<=now;
  if(!real){setState({error:'Please enter a real date of birth.'},false);return;}
  let age=now.getFullYear()-y;if(now.getMonth()<m-1||(now.getMonth()===m-1&&now.getDate()<d))age--;
  setState({error:'',screen:age>=18?'register':'agegate_fail'});
}
function enter(){if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email.trim())){setState({error:'Please enter a valid email.'},false);return;}setState({error:'',screen:'list'});}
function finish(){
  const i=state.activeTest,t=TESTS[i],picks=state.picks.slice();
  const o=state.owned[i]||{done:false,deleted:false,attempts:[],retakeReady:false,saved:false};
  const attempt={picks,paras:weave(picks,t)};
  if(state.attemptNo===1){o.done=true;o.attempts=[attempt];}else{o.attempts=[o.attempts[0],attempt];}
  const owned=Object.assign({},state.owned);owned[i]=o;
  setState({owned,screen:state.attemptNo===1?'sheet':'compare',selectedLabel:null});
}
function nextQuestion(){
  const picks=state.picks.concat([state.selectedLabel]);if(!state.selectedLabel)return;
  if(picks.length>=TESTS[state.activeTest].questions.length){state.picks=picks;finish();}
  else setState({picks,qIndex:state.qIndex+1,selectedLabel:null});
}
const err=()=>`<div class="err" role="alert">${esc(state.error)}</div>`;
const wm=`<div class="wm"><img class="lm" src="${LOGO_MARK}" alt="">Undercurrent</div>`;
const appnav=on=>`<div class="apphdr">${wm}<div class="nav">
<button data-a="go-list" class="${on==='list'?'on':''}" aria-label="Reflections">${ic('list')}<span>Reflections</span></button>
<button data-a="go-account" class="${on==='account'?'on':''}" aria-label="Account">${ic('shield')}<span>Account</span></button>
<button data-a="support" aria-label="Support">${ic('life')}<span>Support</span></button></div></div>`;
const ptop=`<div class="ptop">${wm}<button class="ico-btn" data-a="support" aria-label="Support">${ic('life')}</button></div>`;
const seg=(n,cur)=>`<div class="seg" role="img" aria-label="Question ${cur+1} of ${n}">${Array.from({length:n},(_,i)=>`<i class="${i<cur?'f':i===cur?'n':''}"></i>`).join('')}</div>`;

function home(){
  const g=TESTS[0],q=g.questions[1];
  const picks=g.questions.slice(0,5).map(()=> 'b'),pv=weave(picks,{questions:g.questions})[0];
  const opts=q.options.map(o=>`<div class="o ${o.label==='b'?'s':''}"><b>${o.label.toUpperCase()}</b>${esc(o.text)}</div>`).join('');
  const bar=Array.from({length:20},(_,i)=>`<i class="${i<1?'f':i===1?'n':''}"></i>`).join('');
  return `<div class="screen">
<div class="demobar">Demo version · no real payments · nothing is stored</div>
<div class="top"><div class="in">${wm}<div class="tnav"><button class="lk" data-a="scroll" data-t="how">How it works</button><button class="lk" data-a="scroll" data-t="looks">What it looks at</button><button class="lk" data-a="scroll" data-t="privacy">Privacy</button><button class="btn sm" data-a="begin">Begin</button></div></div></div>

<section class="hero"><div class="in"><div>
<img class="herologo" src="${LOGO_FULL}" alt="Undercurrent. What runs beneath, held in private. For adults only.">
<div class="eyebrow">For adults · Private · Nothing explicit</div>
<h1>Reflect, privately, on your relationship with your <span class="hl">sexual self</span>.</h1>
<p class="lead">Undercurrent is a short written reflection for adults. You answer twenty simple multiple-choice questions, one at a time. It gives you back a single reading, in your own terms. No scores, no labels, no advice, and no one else involved.</p>
<div class="ctas"><button class="btn" data-a="begin">Begin · ₹99 ${ic('arrow')}</button><button class="btn line" data-a="scroll" data-t="how">See how it works</button></div>
<div class="trust"><span class="chip">${ic('shield')}Private</span><span class="chip">${ic('mail')}Email only</span><span class="chip">${ic('nobars')}No scores</span><span class="chip">18+</span></div>
<div class="priceline">₹99 · one complete reflection</div></div>
<div class="pv" aria-label="Sample of the product"><div class="sheet"><div class="lab">${glyph(1,18)}Your reflection</div><p>${esc(LEAD+' '+pv)}</p><div class="sv"><span class="chip">${ic('save')}Save privately</span><span class="chip">${ic('trash')}Delete</span></div></div>
<div class="qcard"><div class="seg">${bar}</div><div class="q">${esc(q.text)}</div>${opts}</div><span class="tag">Sample</span></div>
</div></section>

<section class="how" id="how"><div class="in"><div class="eyebrow">How it works</div><h2 class="sh">Three simple steps, all in private.</h2>
<div class="steps3">
<div class="st"><div class="n"><span>1</span>Answer</div><div class="mini"><div class="opt2"><i></i><div class="bar" style="width:70%"></div></div><div class="opt2 s"><i></i><div class="bar s" style="width:85%"></div></div><div class="opt2"><i></i><div class="bar" style="width:55%"></div></div></div><h3>Twenty short questions</h3><p>One at a time, four options each. Pick what sits closest to true, even when none is exact.</p></div>
<div class="st"><div class="n"><span>2</span>Read</div><div class="mini p"><div class="bar" style="width:100%"></div><div class="bar" style="width:92%"></div><div class="bar" style="width:98%"></div><div class="bar" style="width:60%"></div></div><h3>One woven reading</h3><p>Your choices, reflected back to you as flowing prose. Not a result, a mirror.</p></div>
<div class="st"><div class="n"><span>3</span>Keep or delete</div><div class="mini act"><span class="ico-btn">${ic('save')}</span><span class="ico-btn">${ic('trash')}</span><span class="ico-btn">${ic('redo')}</span></div><h3>You decide what stays</h3><p>Save it privately or delete it. Retake once after 14 days and see what has shifted.</p></div></div>
<div class="nots"><div class="not">${ic('nobars')}No scores</div><div class="not">${ic('notag')}No types or labels</div><div class="not">${ic('nochat')}No advice</div><div class="not">${ic('nocmp')}No comparison with others</div></div></div></section>

<section id="looks"><div class="in"><div class="eyebrow">What it looks at</div><h2 class="sh">The whole of your relationship with this part of yourself.</h2><p class="lead">It stands complete on its own. It is about your inner life, never about acts, bodies or technique.</p>
<div class="looks"><div class="lk4"><div class="gl">${ic('check')}</div><h3>How at ease you are</h3></div><div class="lk4"><div class="gl">${ic('clock')}</div><h3>What you learned early</h3></div><div class="lk4"><div class="gl">${ic('eyeoff')}</div><h3>The silence around it</h3></div><div class="lk4"><div class="gl">${glyph(3,30)}</div><h3>Who you can be honest with</h3></div></div></div></section>

<section class="priv" id="privacy"><div class="in"><div class="eyebrow">Privacy</div><h2 class="sh">Discreet by design, not by policy.</h2><p class="lead">The less we hold, the less there is to expose.</p>
<div class="pg"><div class="pi">${ic('mail')}<h4>Only your email</h4><p>No name, no phone number, no password, no social login.</p></div>
<div class="pi">${ic('receipt')}<h4>Neutral billing</h4><p>Your bank statement never names this product.</p></div>
<div class="pi">${ic('trash')}<h4>Delete everything</h4><p>One tap removes your account and every reading, immediately.</p></div>
<div class="pi">${ic('nobell')}<h4>Nothing sent to you</h4><p>No marketing email, no nudges, no notifications, no sharing buttons.</p></div></div></div></section>

<section class="price"><div class="in"><div><div class="eyebrow">Pricing</div><div class="big">₹99</div><h2 class="sh" style="margin-top:14px">One reflection, complete on its own.</h2><p class="lead">Pay once, take it, keep what you choose. No bundle, no subscription.</p></div>
<div><div class="onetoken"><div class="tok f">₹99</div><span class="chip">${ic('receipt')}Pay by UPI</span><span class="chip">${ic('eyeoff')}Discreet billing</span></div><button class="btn" data-a="begin">Begin ${ic('arrow')}</button></div></div></section>

<div class="sband"><div class="in"><div class="t">${ic('life')}<h3>If any of this brings up something difficult, you don't have to carry it alone.</h3></div>
<div class="calls"><a class="call" href="tel:14416">${ic('phone')}<div><b>Tele-MANAS · free, 24/7</b><span>14416</span></div></a><a class="call" href="tel:9820466726">${ic('phone')}<div><b>AASRA</b><span>9820466726</span></div></a></div></div></div>
<footer class="ft">Undercurrent · for adults only · demo version</footer></div>`;
}

const SCREENS={
home,
agegate:()=>`<div class="screen"><div class="backrow"><button class="ico-btn" data-a="home" aria-label="Back">${ic('back')}</button></div><div class="center"><div class="card"><div class="ring18">18+</div><h2>Are you an adult?</h2>
<div class="dob"><input data-bind="dobDay" placeholder="DD" inputmode="numeric" maxlength="2" aria-label="Day" value="${esc(state.dobDay)}"><input data-bind="dobMonth" placeholder="MM" inputmode="numeric" maxlength="2" aria-label="Month" value="${esc(state.dobMonth)}"><input class="y" data-bind="dobYear" placeholder="YYYY" inputmode="numeric" maxlength="4" aria-label="Year" value="${esc(state.dobYear)}"></div>
${err()}<button class="btn" data-a="submit-age">Continue ${ic('arrow')}</button></div></div></div>`,
agegate_fail:()=>`<div class="screen"><div class="center"><div style="color:var(--dim)">${glyph(5,72)}</div><p class="serif" style="font-size:24px">For adults only. Thank you.</p></div></div>`,
register:()=>`<div class="screen"><div class="center"><div class="card"><div style="color:var(--accent)"><svg class="i" style="width:52px;height:52px;stroke-width:1.4" viewBox="0 0 24 24">${I.mail}</svg></div><h2>Your email</h2>
<div class="chips center-c"><span class="chip">${ic('mail')}Email only</span><span class="chip">${ic('nokey')}No password</span><span class="chip">${ic('no')}Nothing else</span></div>
<input class="email" type="email" data-bind="email" placeholder="you@example.com" aria-label="Email" value="${esc(state.email)}">${err()}<button class="btn" data-a="enter">Continue ${ic('arrow')}</button></div></div></div>`,
list:()=>{
  const cards=[];
  TESTS.forEach((t,i)=>{
    if(done(i)){const o=state.owned[i];
      cards.push(`<div class="rc done"><div class="gl">${ic('check')}</div><div class="bd"><h3>${esc(t.title)}</h3></div><div class="rt">${o.deleted?`<span class="chip">${ic('eyeoff')}Deleted</span>`:`<button class="rd" data-a="view" data-i="${i}">${ic('eye')}Read</button>`}</div></div>`);}
  });
  const n=nextAvail();
  if(n>=0){const t=TESTS[n];
    cards.push(`<div class="rc open"><div class="gl">${glyph(t.num,36)}</div><div class="bd"><h3>${esc(t.title)}</h3></div><div class="rt">${state.paid[n]?`<button class="pay" data-a="begin-q" data-i="${n}">Begin</button>`:`<button class="pay" data-a="pay" data-i="${n}">₹${t.price}</button>`}</div></div>`);}
  return `<div class="screen">${appnav('list')}<div class="wrap"><h1 class="lh">Your reflections</h1>${cards.join('')}</div></div>`;},
payment:()=>{const t=TESTS[state.activeTest];return `<div class="screen">${appnav('')}<div class="backrow"><button class="ico-btn" data-a="go-list" aria-label="Back">${ic('back')}</button></div><div class="center" style="padding-top:8px"><div style="color:var(--accent)">${glyph(t.num,56)}</div><div class="serif" style="font-size:22px">${esc(t.title)}</div><div class="price1">₹${t.price}</div>
<div class="qr"><span class="tag2">DEMO</span>${qr()}</div><div class="chips center-c"><span class="chip">${ic('minus')}This reflection only</span><span class="chip">${ic('receipt')}Discreet on statements</span></div><button class="btn" data-a="paid">Mark as paid ${ic('check')}</button></div></div>`;},
intro:()=>{const t=TESTS[state.activeTest];return `<div class="screen">${ptop}<div class="pwrap"><div class="bigglyph">${glyph(t.num,96)}</div><h1 class="ptitle">${esc(t.title)}</h1>
<div class="chips center-c"><span class="chip">${ic('list')}${t.questions.length} questions</span><span class="chip">${ic('nobars')}No score</span><span class="chip">18+</span></div>
<details class="about"><summary>${ic('info')}About this reflection</summary><p>${esc(t.intro[0])}</p><p>${esc(t.intro[1])}</p></details><div class="go"><button class="btn" data-a="begin-q" data-i="${state.activeTest}">Begin ${ic('arrow')}</button></div></div></div>`;},
question:()=>{const t=TESTS[state.activeTest],q=t.questions[state.qIndex],n=t.questions.length,has=!!state.selectedLabel,last=state.qIndex+1>=n;
 const opts=q.options.map(o=>`<button class="opt ${state.selectedLabel===o.label?'sel':''}" data-a="opt" data-l="${o.label}"><span class="l">${o.label}</span>${esc(o.text)}</button>`).join('');
 return `<div class="screen">${ptop}<div class="pwrap">${seg(n,state.qIndex)}<p class="qtext">${esc(q.text)}</p><div class="opts">${opts}</div><div class="go"><button class="btn" data-a="next" ${has?'':'disabled'}>${last?'See reflection':'Continue'} ${ic('arrow')}</button></div></div></div>`;},
sheet:()=>{const i=state.activeTest,t=TESTS[i],o=state.owned[i]||{attempts:[],deleted:false,saved:false},a=o.attempts[o.attempts.length-1]||{paras:[]};
 const door=i<TESTS.length-1&&state.attemptNo>=1&&done(i)?`<div class="door"><button class="btn" data-a="pay" data-i="${i+1}">${esc(TESTS[i+1].title)} · ₹${TESTS[i+1].price} ${ic('arrow')}</button></div>`:'';
 return `<div class="screen">${ptop}<div class="pwrap"><div class="bigglyph">${glyph(t.num,72)}</div><h1 class="ptitle">${esc(t.title)}</h1><div class="ripple">${glyph(1,28)}</div><p class="lead2">${LEAD}</p>${a.paras.map(p=>`<p class="sheetp">${esc(p)}</p>`).join('')}<span class="demotag">Demo weave</span>${t.quietLine?`<p class="quiet">${esc(t.quietLine)}</p>`:''}${t.quietLine?door:''}
<div class="acts"><button class="btn line" data-a="save">${ic(o.saved?'check':'save')}${o.saved?'Saved':'Save privately'}</button><button class="btn line" data-a="del-sheet">${ic('trash')}Delete</button><button class="btn" data-a="go-list">${ic('list')}Reflections</button></div></div></div>`;},
compare:()=>{const i=state.activeTest,t=TESTS[i],o=state.owned[i],A=o.attempts[0].picks,B=o.attempts[1].picks;
 const diff=A.map((l,k)=>l!==B[k]),u=diff.filter(x=>!x).length,s=diff.length-u;
 const rows=diff.map((d,k)=>{if(!d)return'';const q=t.questions[k],tx=l=>q.options.find(x=>x.label===l).text;return `<div class="shift"><div class="qq">${esc(q.text)}</div><div class="tt"><em>Then</em><b>${esc(tx(A[k]))}</b></div><div class="tt"><em>Now</em><b>${esc(tx(B[k]))}</b></div></div>`;}).join('');
 return `<div class="screen">${ptop}<div class="pwrap"><div class="bigglyph">${glyph(t.num,72)}</div><h1 class="ptitle">${esc(t.title)}</h1><p class="lead2">Two attempts, side by side.</p>
<div class="cmpwrap"><div class="cmpdots" role="img" aria-label="${u} unchanged, ${s} shifted">${diff.map(d=>`<i class="${d?'s':''}"></i>`).join('')}</div>
<div class="legend"><span><i></i><b>${u}</b> Unchanged</span><span><i class="s"></i><b>${s}</b> Shifted</span></div></div>
${s?`<details class="about"><summary>${ic('list')}What shifted</summary>${rows}</details>`:`<p class="quiet">Every answer stayed where it was.</p>`}
<div class="acts"><button class="btn line" data-a="view" data-i="${i}">${ic('eye')}Read the new reading</button><button class="btn" data-a="go-list">${ic('list')}Reflections</button></div></div></div>`;},
account:()=>{
  const tiles=TESTS.map((t,i)=>{if(!done(i))return'';const o=state.owned[i],n=o.attempts.length;
   let st='';
   if(o.deleted)st=`<span class="st2">${ic('eyeoff')}Deleted</span>`;
   else if(n>=2)st=`<div class="acts2"><button class="rd" data-a="view" data-i="${i}">${ic('eye')}Read</button><button class="rd" data-a="cmp" data-i="${i}">${ic('nocmp').replace('<path d="M3 3l18 18"/>','')}Compare</button></div>`;
   else if(o.retakeReady)st=`<div class="acts2"><button class="rd" data-a="view" data-i="${i}">${ic('eye')}Read</button><button class="rd" data-a="retake" data-i="${i}">${ic('redo')}Retake</button></div>`;
   else st=`<div class="acts2"><button class="rd" data-a="view" data-i="${i}">${ic('eye')}Read</button></div><span class="st2">${ic('clock')}Retake after 14 days</span><button class="linkbtn" data-a="skip14" data-i="${i}">Demo: skip 14 days</button>`;
   return `<div class="tile done">${glyph(t.num,52)}<h4>${esc(t.title)}</h4>${st}</div>`;}).join('');
  const body=tiles?`<div class="grid">${tiles}</div>`:`<div class="empty">${glyph(1,56)}<p>Nothing here yet.</p></div>`;
  const del=state.deleteConfirm?`<button class="btn warnfill" data-a="del-all-yes">${ic('trash')}Delete forever</button><button class="btn line" data-a="del-all-no">Cancel</button>`:`<button class="btn warn" data-a="del-all">${ic('trash')}Delete all data</button>`;
  return `<div class="screen">${appnav('account')}<div class="wrap"><h1 class="lh">Account</h1>${body}<div class="danger">${del}</div></div></div>`;},
support:()=>`<div class="screen"><div class="backrow"><button class="ico-btn" data-a="back-support" aria-label="Back">${ic('back')}</button></div><div class="center" style="padding-top:8px"><div style="color:var(--accent)"><svg class="i" style="width:60px;height:60px;stroke-width:1.3" viewBox="0 0 24 24">${I.life}</svg></div><p class="serif" style="font-size:26px">You don't have to carry it alone.</p>
<a class="sup" href="tel:14416">${ic('phone')}<div><b>Tele-MANAS</b><span class="n">14416</span><small>Free · 24/7</small></div></a><a class="sup" href="tel:9820466726">${ic('phone')}<div><b>AASRA</b><span class="n">9820466726</span></div></a></div></div>`
};
function render(){
  const key=state.screen+(state.screen==='question'?state.qIndex:'')+(['sheet','intro','compare'].includes(state.screen)?state.activeTest:'');
  const app=document.getElementById('app');app.innerHTML=(SCREENS[state.screen]||home)();
  if(key!==lastKey){app.firstElementChild.classList.add('enter');lastKey=key;}
}
const startAttempt=(i,no)=>setState({activeTest:i,attemptNo:no,screen:'question',qIndex:0,picks:[],selectedLabel:null});
const A={
 'begin':()=>setState({screen:'agegate',error:''}),'home':()=>setState({screen:'home'}),'submit-age':submitAge,'enter':enter,
 'scroll':el=>{const t=document.getElementById(el.dataset.t);if(t)t.scrollIntoView({behavior:'smooth',block:'start'});},
 'go-list':()=>setState({screen:'list'}),'go-account':()=>setState({screen:'account',deleteConfirm:false}),
 'support':()=>setState({previousScreen:state.screen,screen:'support'}),'back-support':()=>setState({screen:state.previousScreen||'home'}),
 'paid':()=>{const paid=Object.assign({},state.paid);paid[state.activeTest]=true;setState({paid,screen:'intro'});},
 'begin-q':el=>startAttempt(parseInt(el.dataset.i,10),1),
 'next':nextQuestion,
 'save':()=>{const o=state.owned[state.activeTest];if(o){const ow=Object.assign({},state.owned);ow[state.activeTest]=Object.assign({},o,{saved:true});setState({owned:ow},false);}},
 'del-sheet':()=>{const ow=Object.assign({},state.owned);ow[state.activeTest]=Object.assign({},ow[state.activeTest],{deleted:true,attempts:[]});setState({owned:ow,screen:'list'});},
 'del-all':()=>setState({deleteConfirm:true},false),'del-all-no':()=>setState({deleteConfirm:false},false),
 'del-all-yes':()=>{state=blank();lastKey='';render();window.scrollTo(0,0);}
};
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a,i=parseInt(el.dataset.i,10);
 if(a==='pay'){return state.paid[i]?startAttempt(i,1):setState({activeTest:i,screen:'payment'});}
 if(a==='view')return setState({activeTest:i,screen:'sheet',previousScreen:state.screen});
 if(a==='cmp')return setState({activeTest:i,screen:'compare'});
 if(a==='retake')return startAttempt(i,2);
 if(a==='skip14'){const ow=Object.assign({},state.owned);ow[i]=Object.assign({},ow[i],{retakeReady:true});return setState({owned:ow},false);}
 if(a==='opt')return setState({selectedLabel:el.dataset.l},false);
 const h=A[a];if(h)h(el);});
document.addEventListener('input',e=>{const b=e.target.dataset&&e.target.dataset.bind;if(!b)return;state[b]=e.target.value;
 if(b==='dobDay'&&e.target.value.length===2)document.querySelector('[data-bind=dobMonth]').focus();
 if(b==='dobMonth'&&e.target.value.length===2)document.querySelector('[data-bind=dobYear]').focus();});
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.bind){if(state.screen==='agegate')submitAge();else if(state.screen==='register')enter();return;}
 if(state.screen==='question'&&!e.target.closest('input')){const k=e.key.toLowerCase();if(k.length===1&&'abcd'.includes(k))setState({selectedLabel:k},false);else if(e.key==='Enter'&&state.selectedLabel&&e.target.tagName!=='BUTTON')nextQuestion();}});
render();
