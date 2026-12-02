/* Gym Dost: Shinobi Path — application logic. Offline-first, no server, no accounts. */
'use strict';
(() => {
const KEY = 'gymdost-v1';           // same key as v1, so existing data upgrades in place
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const z = n => String(n).padStart(2, '0');
const ymd = (d = new Date()) => `${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const fmtDate = iso => new Date(iso).toLocaleDateString('en-IN', {weekday:'short', day:'numeric', month:'short'});
const fmtDur = s => { const m = Math.round(s/60); return m >= 60 ? `${Math.floor(m/60)}h ${m%60}m` : `${m} min`; };
const clock = s => `${Math.floor(s/60)}:${z(Math.floor(s%60))}`;
const I = (n, c) => ART.icon(n, c);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ======================= STORE ======================= */
const DEF = () => ({
  v:2, exercises:[], routines:[], workouts:[], body:[], active:null,
  settings:{rest:90, sound:true, introSeen:false},
  profile:{name:'', age:'', gender:'', height:'', weight:''},
  life:{sleepH:7, sleepT:'23:00', wakeT:'07:00', jobH:'', studyH:'', screenH:'', activity:'moderate', freeTime:'', occupation:''},
  goals:{list:[], aspiration:'', weightPref:'none'},
  loc:{type:'gym', equip:['none']},
  exp:{level:'b', history:'', limits:[]},
  sched:{days:[true,false,true,false,true,false,false], time:'evening', dur:45},
  dream:'master', onb:{step:1, done:false},
  plan:null, xp:0, xpLog:[], missions:{}, learned:{}, ach:{}, rankSeen:0, extraXP:{}
});
let S;
function load(){
  let raw = null; try { raw = JSON.parse(localStorage.getItem(KEY)); } catch(e) {}
  const d = DEF();
  if (!raw) { S = d; return; }
  S = Object.assign(d, raw);
  for (const k of ['settings','profile','life','goals','loc','exp','sched','onb']) S[k] = Object.assign(DEF()[k], raw[k] || {});
  if (!raw.v) { // migrate from v1: keep everything, credit past workouts (one per day) as XP
    const days = new Set(S.workouts.map(w => (w.date||'').slice(0,10)));
    S.xp = days.size * 100;
    if (days.size) S.xpLog.push({d: ymd(), a: S.xp, w: `Imported ${days.size} past training day(s)`});
    S.rankSeen = rankIdx(S.xp);
    S.v = 2;
  }
  save();
}
function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e) { toast('Could not save on this device (storage full or blocked).', 'x'); } }

/* ======================= RANK / XP ======================= */
function rankIdx(xp){ let i = 0; RANKS.forEach((r, k) => { if (xp >= r.xp) i = k; }); return i; }
const level = xp => Math.floor(xp / 100) + 1;
function rankProgress(){
  const i = rankIdx(S.xp), cur = RANKS[i], nxt = RANKS[i+1];
  return {i, cur, nxt, pct: nxt ? (S.xp - cur.xp) / (nxt.xp - cur.xp) * 100 : 100, need: nxt ? nxt.xp - S.xp : 0};
}
const dreamIdx = () => Math.max(0, RANKS.findIndex(r => r.id === S.dream));
function addXP(a, why, fromEl){
  if (!a) return;
  const before = rankIdx(S.xp);
  S.xp = Math.max(0, S.xp + a);
  S.xpLog.push({d: ymd(), a, w: why});
  if (S.xpLog.length > 600) S.xpLog = S.xpLog.slice(-600);
  save();
  if (a > 0) floatXP(a, fromEl);
  const after = rankIdx(S.xp);
  if (after > before && after > S.rankSeen) { S.rankSeen = after; save(); setTimeout(() => reveal(after, true), 900); }
  checkAch();
  updateTop();
}
function floatXP(a, el){
  if (reduceMotion) return;
  const r = el ? el.getBoundingClientRect() : {left: innerWidth/2 - 30, top: innerHeight/2};
  const d = document.createElement('div'); d.className = 'xpfloat'; d.textContent = `+${a} XP`;
  d.style.left = Math.min(innerWidth - 110, r.left + 10) + 'px'; d.style.top = (r.top - 10) + 'px';
  document.body.appendChild(d); setTimeout(() => d.remove(), 1300);
  burst(r.left + 30, r.top + 10);
}

/* ======================= ACHIEVEMENTS ======================= */
function streak(){
  const active = new Set();
  for (const [d, m] of Object.entries(S.missions)) if (m.list.some(x => x.done)) active.add(d);
  S.workouts.forEach(w => active.add(ymd(new Date(w.date))));
  let n = 0, d = new Date();
  if (!active.has(ymd(d))) d = addDays(d, -1);
  while (active.has(ymd(d))) { n++; d = addDays(d, -1); }
  return n;
}
function missionCount(id){ return Object.values(S.missions).reduce((t, m) => t + m.list.filter(x => x.done && (!id || id.includes(x.id))).length, 0); }
function checkAch(){
  const has = id => !!S.ach[id], got = [];
  const cond = {
    first_mission: () => missionCount() >= 1,
    first_workout: () => S.workouts.length >= 1,
    consist7: () => streak() >= 7,
    explorer: () => Object.keys(S.learned).length >= 10,
    recovery: () => missionCount(['rest','mobility']) + S.workouts.filter(w => ['recovery','mob'].includes(w.planType)).length >= 5,
    workouts10: () => S.workouts.length >= 10,
    workouts30: () => S.workouts.length >= 30,
    rankup: () => rankIdx(S.xp) >= 1,
    chunin: () => rankIdx(S.xp) >= 2,
    pr: () => !!S.prHit,
    sleep5: () => missionCount(['sleep']) >= 5,
    plan: () => !!S.plan
  };
  for (const a of ACH) if (!has(a.id) && cond[a.id]?.()) { S.ach[a.id] = ymd(); got.push(a); }
  if (got.length) { save(); got.forEach((a, i) => setTimeout(() => toast(`Achievement unlocked: ${a.name}`, a.icon), 1200 + i * 1800)); }
}

/* ======================= MISSIONS ======================= */
function todayMissions(date = ymd()){
  if (!S.plan) return null;
  if (!S.missions[date]) { S.missions[date] = PLAN.missionsFor(S, date); save(); }
  return S.missions[date];
}
function completeMission(id, el, date = ymd()){
  const m = todayMissions(date); if (!m) return;
  const x = m.list.find(q => q.id === id); if (!x || x.done) return;
  x.done = true; save();
  addXP(x.xp, x.title, el);
}
function toggleMission(id, el){
  const m = todayMissions(); const x = m?.list.find(q => q.id === id); if (!x) return;
  if (x.kind === 'auto' && !x.done) { toast(id === 'learn' ? 'Open this exercise in the Library and tap "How to perform".' : 'This completes when you finish the session in the Workout tab.', 'scroll'); return; }
  if (x.done) { ask(`Undo "${x.title}"? The ${x.xp} XP will be removed.`, () => { x.done = false; save(); addXP(-x.xp, 'Undo: ' + x.title); render(); }); return; }
  completeMission(id, el);
  const card = el?.closest('.mission'); if (card) { card.classList.add('done','pop'); card.querySelector('.chk').innerHTML = I('check'); }
  setTimeout(render, 700);
}

/* ======================= UI HELPERS ======================= */
function toast(msg, ic = 'star'){
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role','status');
  t.innerHTML = I(ic) + `<span>${esc(msg)}</span>`;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2800);
}
function modal(html, cls = ''){
  const m = $('#modal'); m.className = 'modal show ' + cls;
  m.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
  m.onclick = e => { if (e.target === m) closeModal(); };
}
function closeModal(){ const m = $('#modal'); m.className = 'modal'; m.innerHTML = ''; stopPlayers(); }
function ask(msg, yes, yesLabel = 'Yes', danger = false){
  const d = $('#dlg'); d.className = 'modal dlg show';
  d.innerHTML = `<div class="sheet" role="alertdialog" aria-modal="true"><p style="font-size:17px">${esc(msg)}</p><div class="row mt"><button class="btn ghost grow" id="dlgNo">Cancel</button><button class="btn ${danger?'red':'pri'} grow" id="dlgYes">${esc(yesLabel)}</button></div></div>`;
  $('#dlgNo').onclick = () => d.className = 'modal';
  $('#dlgYes').onclick = () => { d.className = 'modal'; yes && yes(); };
  $('#dlgYes').focus();
}
const scrollH = (t, sub) => `<div class="scrollh"><h2>${t}</h2>${sub ? `<div class="sub">${sub}</div>` : ''}</div>`;
function beep(){
  if (!S.settings.sound) return;
  try { const c = new (window.AudioContext || window.webkitAudioContext)(); [0, .25].forEach(t => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; o.connect(g); g.connect(c.destination); g.gain.setValueAtTime(.3, c.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + t + .2); o.start(c.currentTime + t); o.stop(c.currentTime + t + .2); }); } catch(e) {}
  try { navigator.vibrate && navigator.vibrate([250, 120, 250]); } catch(e) {}
}

/* ---------- particles (ember burst + ambient canvas) ---------- */
function burst(x, y){
  if (reduceMotion) return;
  const c = document.createElement('canvas'); c.width = 160; c.height = 160;
  Object.assign(c.style, {position:'fixed', left:(x-80)+'px', top:(y-80)+'px', zIndex:94, pointerEvents:'none', width:'160px', height:'160px'});
  document.body.appendChild(c); const g = c.getContext('2d');
  const P = Array.from({length:22}, () => ({x:80, y:80, vx:(Math.random()-.5)*5, vy:(Math.random()-.8)*5, l:1}));
  (function f(){ g.clearRect(0,0,160,160); let alive = false;
    for (const p of P){ p.x += p.vx; p.y += p.vy; p.vy += .12; p.l -= .025; if (p.l > 0){ alive = true; g.fillStyle = `rgba(${p.l>.5?'229,179,65':'245,124,0'},${p.l})`; g.beginPath(); g.arc(p.x, p.y, 2.2, 0, 7); g.fill(); } }
    alive ? requestAnimationFrame(f) : c.remove(); })();
}
function ambient(canvas){
  if (reduceMotion || !canvas) return () => {};
  const g = canvas.getContext('2d'); let w, h, raf;
  const fit = () => { w = canvas.width = canvas.clientWidth; h = canvas.height = canvas.clientHeight; };
  fit(); addEventListener('resize', fit);
  const P = Array.from({length:46}, () => ({x:Math.random(), y:Math.random(), s:Math.random()*2+.6, v:Math.random()*.0012+.0004, d:Math.random()*6.28}));
  (function f(t){ g.clearRect(0,0,w,h);
    for (const p of P){ p.y -= p.v; p.x += Math.sin(t/1400 + p.d) * .0004; if (p.y < -.02){ p.y = 1.02; p.x = Math.random(); }
      g.fillStyle = `rgba(245,${120+Math.round(p.s*30)},40,${.25+p.s*.18})`; g.beginPath(); g.arc(p.x*w, p.y*h, p.s, 0, 7); g.fill(); }
    raf = requestAnimationFrame(f); })(0);
  return () => { cancelAnimationFrame(raf); removeEventListener('resize', fit); };
}
const SCENE = `<svg class="scene" viewBox="0 0 400 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <path d="M0 120 L50 70 L90 105 L140 50 L200 110 L250 60 L300 100 L350 65 L400 95 V180 H0Z" fill="#1b1016"/>
  <path d="M0 150 L40 130 L80 140 L120 120 L170 138 L220 118 L280 140 L330 125 L400 140 V180 H0Z" fill="#140c10"/>
  <g fill="#0d0a0c"><path d="M60 180v-34h8v-6h-14l20-12 20 12h-14v6h8v34z"/><path d="M150 180v-44h10v-8h-18l26-16 26 16h-18v8h10v44z"/><path d="M162 112l10-6 10 6h-6v6h-8v-6z"/>
  <path d="M250 180v-30h8v-6h-12l18-10 18 10h-12v6h8v30z"/><path d="M320 180v-40h9v-7h-16l23-14 23 14h-16v7h9v40z"/><rect x="0" y="168" width="400" height="12"/></g>
  <g stroke="#8B1E24" stroke-width="3" opacity=".8"><path d="M196 180v-26M234 180v-26M190 154h50M192 160h46"/></g></svg>`;

/* ======================= INTRO ======================= */
let stopAmb = () => {};
function intro(){
  const el = $('#cine'); el.className = 'cine';
  el.innerHTML = `<div class="moon"></div><canvas></canvas>${SCENE}<button class="btn sm ghost skip" id="skipIntro">Skip ${I('skip')}</button>
    <div class="inner"><div class="logo">${ART.logo(120)}</div>
      <h1>YOUR <span>SHINOBI</span><br>JOURNEY BEGINS</h1>
      <p class="tagline">Train Your Body. Strengthen Your Mind. Become Stronger Every Day.</p>
      <button class="btn pri" id="startJ" style="min-width:220px;font-size:18px">Start Journey</button>
      <p class="tiny muted mt">Gym Dost · works offline · no account needed</p></div>`;
  stopAmb = ambient(el.querySelector('canvas'));
  const go = () => { S.settings.introSeen = true; save(); el.style.transition = 'opacity .5s'; el.style.opacity = 0; setTimeout(() => { stopAmb(); el.className = ''; el.innerHTML = ''; el.style.opacity = ''; route(); }, 500); };
  $('#startJ').onclick = go; $('#skipIntro').onclick = go;
}
function reveal(i, rankUp){
  const r = RANKS[i], el = $('#cine'); el.className = 'cine reveal';
  el.innerHTML = `<canvas></canvas><div class="inner">
    <div class="rk">${rankUp ? 'NEW RANK UNLOCKED' : 'YOUR JOURNEY BEGINS AS'}</div>
    <div class="portrait">${ART.character(r, {size:280})}</div>
    <h1 style="font-size:clamp(36px,9vw,56px)">${esc(r.rank.toUpperCase())}</h1>
    <p class="tagline" style="margin:4px auto 6px"><b style="color:var(--wh)">${esc(r.name)}</b> · ${esc(r.title)}</p>
    <p class="tagline" style="font-style:italic;margin-top:0">"${esc(r.quote)}"</p>
    <button class="btn pri" id="revOk" style="min-width:200px">${rankUp ? 'Continue the Path' : 'Enter the Dojo'}</button></div>`;
  stopAmb = ambient(el.querySelector('canvas'));
  $('#revOk').onclick = () => { stopAmb(); el.className = ''; el.innerHTML = ''; render(); };
}

/* ======================= ONBOARDING ======================= */
const OPT = (on, label, sub, act) => `<button class="opt ${on?'on':''}" onclick="${act}"><span class="dot"></span><span>${label}${sub?`<small>${sub}</small>`:''}</span></button>`;
const CHIP = (on, label, act) => `<button class="chip ${on?'on':''}" onclick="${act}" aria-pressed="${on}">${label}</button>`;
function onb(){
  const st = S.onb.step, P = S.profile, L = S.life, Gs = S.goals, Lo = S.loc, E = S.exp, Sc = S.sched;
  const minor = PLAN.isMinor(S);
  const titles = ['','Personal Profile','Daily Lifestyle','Fitness Goals','Training Location','Fitness Experience','Training Schedule','Dream Character'];
  let body = '';
  if (st === 1) body = `
    <label class="lbl" for="pName">Name or nickname *</label><input id="pName" type="text" maxlength="30" value="${esc(P.name)}" oninput="G.setv('profile','name',this.value)" autocomplete="nickname">
    <div class="grid2"><div><label class="lbl" for="pAge">Age *</label><input id="pAge" type="number" inputmode="numeric" min="8" max="100" value="${esc(P.age)}" oninput="G.setv('profile','age',this.value)"></div>
    <div><label class="lbl" for="pH">Height (cm)</label><input id="pH" type="number" inputmode="decimal" min="80" max="250" value="${esc(P.height)}" oninput="G.setv('profile','height',this.value)"></div></div>
    <label class="lbl" for="pW">Current weight (kg) · optional</label><input id="pW" type="number" inputmode="decimal" value="${esc(P.weight)}" oninput="G.setv('profile','weight',this.value)">
    <label class="lbl">Gender · optional</label><div class="chips">${['Female','Male','Non-binary','Prefer not to say'].map(g => CHIP(P.gender===g, g, `G.setv('profile','gender','${g}',1)`)).join('')}</div>
    <p class="note mt">Your rank is never based on your weight, size or appearance. It grows only with consistency, learning and recovery.</p>`;
  if (st === 2) body = `
    <label class="lbl">I am a</label><div class="chips">${['Student','Working professional','Self-employed','Other'].map(o => CHIP(L.occupation===o, o, `G.setv('life','occupation','${o}',1)`)).join('')}</div>
    <div class="grid2"><div><label class="lbl" for="lsh">Average sleep (hours)</label><input id="lsh" type="number" step="0.5" min="3" max="12" value="${esc(L.sleepH)}" oninput="G.setv('life','sleepH',this.value)"></div>
    <div><label class="lbl" for="lscr">Daily screen time (hours)</label><input id="lscr" type="number" step="0.5" min="0" max="18" value="${esc(L.screenH)}" oninput="G.setv('life','screenH',this.value)"></div>
    <div><label class="lbl" for="lst">Usual sleeping time</label><input id="lst" type="time" value="${esc(L.sleepT)}" oninput="G.setv('life','sleepT',this.value)"></div>
    <div><label class="lbl" for="lwt">Usual waking time</label><input id="lwt" type="time" value="${esc(L.wakeT)}" oninput="G.setv('life','wakeT',this.value)"></div>
    <div><label class="lbl" for="ljob">Work hours / day</label><input id="ljob" type="number" min="0" max="18" value="${esc(L.jobH)}" oninput="G.setv('life','jobH',this.value)"></div>
    <div><label class="lbl" for="lstu">Study hours / day</label><input id="lstu" type="number" min="0" max="18" value="${esc(L.studyH)}" oninput="G.setv('life','studyH',this.value)"></div></div>
    <label class="lbl" for="lfree">Free time available per day (hours)</label><input id="lfree" type="number" step="0.5" min="0" max="16" value="${esc(L.freeTime)}" oninput="G.setv('life','freeTime',this.value)">
    <label class="lbl">Daily activity level</label>
    ${[['sedentary','Mostly sitting','Desk, study or screen most of the day'],['light','Lightly active','Some walking and standing'],['moderate','Moderately active','On your feet often, some exercise'],['very','Very active','Physical job or daily sport']].map(([k,l,s]) => OPT(L.activity===k, l, s, `G.setv('life','activity','${k}',1)`)).join('')}`;
  if (st === 3) body = `
    <label class="lbl">What do you want to improve? (choose any)</label>
    <div class="chips">${GOALS.map(([k,l]) => CHIP(Gs.list.includes(k), l, `G.togl('goals','list','${k}')`)).join('')}</div>
    <label class="lbl" for="gasp">Your personal aspiration · optional</label><textarea id="gasp" rows="2" maxlength="140" placeholder="e.g. do 10 pull-ups, run with my kids, feel energetic" oninput="G.setv('goals','aspiration',this.value)">${esc(Gs.aspiration)}</textarea>
    ${minor ? `<p class="note mt">Because you are under 18, your plan focuses on healthy movement, strength, skills and recovery. There are no weight-loss or weight-gain targets or diets here. For specific goals, talk to a parent/guardian or a qualified coach.</p>`
      : `<label class="lbl">Body-weight preference · optional</label><div class="chips">${[['none','No preference'],['maintain','Maintain'],['lose','Reduce gradually'],['gain','Increase gradually']].map(([k,l]) => CHIP(Gs.weightPref===k, l, `G.setv('goals','weightPref','${k}',1)`)).join('')}</div>
      <p class="tiny muted mt">Recorded only for your reference. Gym Dost does not promise specific body changes, and weight never affects your rank.</p>`}`;
  if (st === 4) body = `
    <label class="lbl">Where do you want to train?</label>
    ${OPT(Lo.type==='gym', 'Gym training', 'Full access to machines, barbells and dumbbells', `G.setLoc('gym')`)}
    ${OPT(Lo.type==='home', 'Home training', 'Bodyweight and the equipment you have', `G.setLoc('home')`)}
    ${Lo.type === 'home' ? `<label class="lbl">Equipment you have (choose all that apply)</label><div class="chips">${EQUIPMENT.filter(([k]) => !['machine','cable','barbell'].includes(k)).map(([k,l]) => CHIP(Lo.equip.includes(k), l, k==='none' ? '' : `G.togl('loc','equip','${k}')`)).join('')}</div><p class="tiny muted mt">Bodyweight exercises are always included.</p>` : ''}`;
  if (st === 5) body = `
    <label class="lbl">Your training experience</label>
    ${[['cb','Complete beginner','Never trained regularly'],['b','Beginner','Less than 6 months of regular training'],['i','Intermediate','6 months to 2 years, know the main lifts'],['a','Advanced','2+ years of consistent training']].map(([k,l,s]) => OPT(E.level===k, l, s, `G.setv('exp','level','${k}',1)`)).join('')}
    <label class="lbl" for="ehist">Previous exercise experience · optional</label><input id="ehist" type="text" maxlength="100" placeholder="e.g. played cricket, did yoga for a year" value="${esc(E.history)}" oninput="G.setv('exp','history',this.value)">
    <label class="lbl">Any movement limitations? (we will avoid exercises that stress these areas)</label>
    <div class="chips">${LIMITS.map(([k,l]) => CHIP(E.limits.includes(k), l, `G.togl('exp','limits','${k}')`)).join('')}</div>
    <p class="tiny muted mt">This is not medical advice. If you have pain, an injury or a health condition, check with a doctor or physiotherapist before training.</p>`;
  if (st === 6) body = `
    <label class="lbl">Which days can you train? (tap to toggle; unselected days become rest or recovery)</label>
    <div class="daysel">${DAYS.map((d, i) => `<button class="${Sc.days[i]?'on':''}" onclick="G.toglDay(${i})" aria-pressed="${Sc.days[i]}">${d}<small>${Sc.days[i]?'Train':'Rest'}</small></button>`).join('')}</div>
    <label class="lbl">Preferred workout time</label><div class="chips">${[['morning','Morning'],['afternoon','Afternoon'],['evening','Evening'],['night','Night']].map(([k,l]) => CHIP(Sc.time===k, l, `G.setv('sched','time','${k}',1)`)).join('')}</div>
    <label class="lbl">Session duration</label><div class="chips">${[20,30,45,60,75,90].map(m => CHIP(Number(Sc.dur)===m, m + ' min', `G.setv('sched','dur',${m},1)`)).join('')}</div>
    <p class="note mt">We will never force six training days on you. Your plan uses at most ${({cb:3,b:4,i:5,a:6})[E.level]}${minor?' (max 4 under 18)':''} training days for your level and keeps at least one full rest day.</p>`;
  if (st === 7) body = `
    <h2 class="center" style="font-size:34px;color:var(--gold)">WHOM DO YOU ASPIRE TO BECOME?</h2>
    <p class="center muted small">Choose your dream character. It becomes your long-term destination.</p>
    <div class="chargrid mt">${RANKS.map((r) => `<button class="charcard ${S.dream===r.id?'on':''}" onclick="G.setDream('${r.id}')">${ART.character(r, {size:160})}<b>${esc(r.name)}</b><small>${esc(r.rank)}</small></button>`).join('')}</div>
    <div id="dreamMsg" class="card glow mt center" style="${S.dream ? '' : 'display:none'}"><h3 style="color:var(--gold)">YOUR DESTINATION HAS BEEN SELECTED.</h3><p class="muted small">Complete your training missions and progress through every rank to reach your destination.</p></div>`;
  $('#app').innerHTML = `<div class="onb">
    <div class="row between"><div class="row">${ART.logo(36)}<b style="font-family:var(--hd);font-size:22px">GYM <span style="color:var(--or)">DOST</span></b></div>${S._editing ? `<button class="btn sm ghost" onclick="G.cancelEdit()">${I('x')} Cancel</button>` : `<span class="tiny muted">Progress saves automatically</span>`}</div>
    <div class="prog">${[1,2,3,4,5,6,7].map(i => `<i class="${i<=st?'on':''}"></i>`).join('')}</div>
    <div class="stepno">STEP ${st} OF 7</div>
    ${scrollH(titles[st].toUpperCase())}
    <div class="view" style="padding:0">${body}</div>
    <div class="foot"><div>${st>1?`<button class="btn ghost" onclick="G.onbStep(-1)">${I('back')} Back</button>`:''}<button class="btn pri grow" onclick="G.onbStep(1)">${st===7 ? (S._editing===7 ? 'Save Dream Character' : S._editing ? 'Save & Update Plan' : 'Generate My Training Plan') : 'Continue'}</button></div></div></div>`;
  window.scrollTo(0, 0);
}
function onbValid(){
  if (S.onb.step === 1){
    if (!S.profile.name.trim()) { toast('Please enter a name or nickname.', 'x'); $('#pName')?.focus(); return false; }
    const a = Number(S.profile.age); if (!(a >= 8 && a <= 100)) { toast('Please enter your age (8 to 100).', 'x'); $('#pAge')?.focus(); return false; }
  }
  if (S.onb.step === 6 && !S.sched.days.some(Boolean)) { toast('Select at least one training day.', 'x'); return false; }
  return true;
}
function finishOnb(){
  const editing = S._editing; delete S._editing;
  if (editing === 7 && S.plan) { S.onb.done = true; save(); location.hash = '#character'; render(); toast('Dream destination updated.', 'star'); return; }
  const first = !editing;
  S.plan = PLAN.generate(S); S.onb.done = true;
  delete S.missions[ymd()];
  save(); checkAch();
  location.hash = '#plan';
  if (first) planReveal(); else { toast('Your training plan has been updated.', 'map'); render(); }
}
function planReveal(){
  const el = $('#cine'); el.className = 'cine';
  const P = S.plan;
  el.innerHTML = `<canvas></canvas><div class="inner" style="max-width:520px;width:100%">
    <div class="rk" style="font-family:var(--hd);font-size:22px;color:var(--gold);letter-spacing:3px">YOUR TRAINING SCROLL IS READY</div>
    <h1 style="font-size:clamp(32px,8vw,48px)">${P.n}-DAY PATH</h1>
    <div class="card" style="width:100%;text-align:left;margin-top:12px">${P.days.map((d, i) => `<div class="row between" style="padding:6px 0;border-bottom:1px solid var(--line)"><b style="font-family:var(--hd);font-size:20px;width:46px">${DAYS[i]}</b><span class="grow">${esc(d.title)}</span><span class="tiny muted">${d.ex.length ? d.ex.length + ' ex · ~' + PLAN.estMin(d, S) + ' min' : 'Recover'}</span></div>`).join('')}</div>
    <p class="tagline small">You can edit any day later in the Workout tab.</p>
    <button class="btn pri" id="toReveal" style="min-width:220px">Meet Your Character</button></div>`;
  stopAmb = ambient(el.querySelector('canvas'));
  $('#toReveal').onclick = () => { stopAmb(); location.hash = '#home'; reveal(rankIdx(S.xp), false); };
}

/* ======================= ROUTER & SHELL ======================= */
const NAV = [['home','Home','home',1],['missions','Missions','scroll',1],['workout','Workout','fistx',1],['library','Library','book',1],['character','Character','shuriken',0],['progress','Progress','chart',0],['achievements','Achievements','trophy',0],['profile','Profile & Settings','gear',0]];
let players = [];
function stopPlayers(){ players.forEach(p => p.stop()); players = []; }
function route(){
  stopPlayers();
  if (!S.settings.introSeen && !S.onb.done) return intro();
  if (!S.onb.done) return onb();
  render();
}
function current(){ const h = location.hash.slice(1) || 'home'; const [v, a] = h.split('/'); return {v, a}; }
function shell(content, v){
  const tab = ['ex','plan'].includes(v) ? (v === 'ex' ? 'library' : 'workout') : v;
  const rp = rankProgress();
  return `<div class="shell"><header class="topbar"><div class="brand">${ART.logo(32)}<span>GYM <b>DOST</b></span></div>
    <button class="xpchip" onclick="location.hash='#character'" aria-label="Rank ${esc(rp.cur.rank)}, ${S.xp} XP">${ART.badge(rp.i, 26)}<span id="topxp"><b>${S.xp}</b> XP</span></button></header>
    <main class="view" id="main">${content}</main>
    <nav class="nav" aria-label="Main">${NAV.map(([k,l,ic,mob]) => `<button class="${mob?'':'desk'} ${tab===k?'on':''}" onclick="location.hash='#${k}'" ${tab===k?'aria-current="page"':''}>${I(ic)}<span>${l.replace(' & Settings','')}</span></button>`).join('')}
    <button class="mob ${['character','progress','achievements','profile'].includes(tab)?'on':''}" onclick="G.more()">${I('more')}<span>More</span></button></nav></div>`;
}
function updateTop(){ const t = $('#topxp'); if (t) t.innerHTML = `<b>${S.xp}</b> XP`; }
function render(){
  if (!S.onb.done) return onb();
  stopPlayers();
  const {v, a} = current();
  const V = {home, missions, workout, plan: workout, library, ex: () => exDetail(a), character, progress, achievements, profile}[v] || home;
  const y = window.scrollY, same = render._last === location.hash;
  $('#app').innerHTML = shell(V(a), v);
  render._last = location.hash;
  afterRender(v, a);
  if (same) window.scrollTo(0, y); else window.scrollTo(0, 0);
  timerSync();
}

/* ======================= VIEWS ======================= */
function todayPlan(){ const i = PLAN.dayIndex(new Date()); return {i, d: S.plan.days[i]}; }
function weekStrip(){
  const now = new Date(), mon = addDays(now, -PLAN.dayIndex(now));
  return `<div class="week">${DAYS.map((d, i) => { const date = ymd(addDays(mon, i)), pd = S.plan.days[i];
    const trained = S.workouts.some(w => ymd(new Date(w.date)) === date), m = S.missions[date], rested = m && m.list.some(x => (x.id==='rest') && x.done);
    const train = !['rest'].includes(pd.type);
    const cls = trained ? 'ok' : rested ? 'rest' : train ? 't' : '';
    const short = {full:'Full', upper:'Up', lower:'Low', push:'Push', pull:'Pull', legs:'Legs', cond:'Cond', mob:'Mob', recovery:'Rec'}[pd.type] || '·';
    return `<div><div class="d ${cls} ${date===ymd()?'today':''}" title="${esc(pd.title)}">${trained ? I('check') : rested ? I('moon') : train ? short : '·'}</div>${d}</div>`; }).join('')}</div>`;
}
function home(){
  const rp = rankProgress(), di = dreamIdx(), dr = RANKS[di], {d} = todayPlan(), m = todayMissions();
  const done = m.list.filter(x => x.done).length, est = PLAN.estMin(d, S);
  const last7 = Array.from({length:7}, (_, k) => { const ds = ymd(addDays(new Date(), k - 6)); return S.xpLog.filter(x => x.d === ds && x.a > 0).reduce((t, x) => t + x.a, 0); });
  const mx = Math.max(50, ...last7);
  const prs = countPRs();
  return `
  <p class="muted small" style="margin:0 0 8px">${greet()}, <b style="color:var(--wh)">${esc(S.profile.name || 'Shinobi')}</b></p>
  <div class="card glow tap" onclick="location.hash='#character'">
    <div class="hero"><div class="portrait">${ART.character(rp.cur, {size:120})}</div>
    <div><div class="eyebrow">CURRENT RANK</div><div class="rankname">${esc(rp.cur.rank)}<span class="lvl">LV ${level(S.xp)}</span></div>
      <div class="small muted">${esc(rp.cur.name)} · ${esc(rp.cur.title)}</div>
      <div class="xpbar mt"><i data-w="${rp.pct}"></i></div>
      <div class="tiny muted" style="margin-top:4px">${S.xp} XP${rp.nxt ? ` · ${rp.need} XP to ${esc(rp.nxt.rank)}` : ' · Highest rank reached'}</div></div></div>
    <div class="ranks3"><div>Current<b>${esc(rp.cur.rank)}</b></div><div>Next<b>${rp.nxt ? esc(rp.nxt.rank) : '—'}</b></div><div>Dream<b style="color:var(--gold)">${esc(dr.rank)}</b></div></div>
  </div>
  <div class="card">
    <div class="row between"><div><div class="eyebrow">TODAY · ${DAYS_FULL[PLAN.dayIndex(new Date())].toUpperCase()}</div><h3>${esc(d.title)}</h3>
    <div class="small muted">${d.ex.length ? `${d.ex.length} exercises · about ${est} min` : 'Recovery is part of the path. No training planned.'}</div></div>
    ${S.active ? `<button class="btn pri" onclick="location.hash='#workout'">${I('play')} Resume</button>` : d.ex.length ? `<button class="btn pri" onclick="G.startPlan()">${I('play')} Start</button>` : ''}</div>
    ${d.ex.length ? `<div class="scroll-x mt">${d.ex.map(e => `<span class="tag">${esc(EXBYID[e.id]?.n)}</span>`).join('')}</div>` : ''}
  </div>
  <div class="card tap" onclick="location.hash='#missions'">
    <div class="row between"><div><div class="eyebrow">DAILY MISSIONS</div><h3>${done} of ${m.list.length} completed</h3></div><span class="tag or">${m.list.filter(x=>x.done).reduce((t,x)=>t+x.xp,0)} / ${m.list.reduce((t,x)=>t+x.xp,0)} XP</span></div>
    <div class="xpbar mt"><i data-w="${done / m.list.length * 100}"></i></div>
    <div class="mt">${m.list.filter(x => !x.done).slice(0, 2).map(x => `<div class="row small" style="padding:4px 0">${I('scroll')}<span class="grow">${esc(x.title)}</span><span class="tag">+${x.xp}</span></div>`).join('') || '<p class="small" style="color:var(--ok)">All missions complete. Rest well, shinobi.</p>'}</div>
  </div>
  <div class="card">
    <div class="eyebrow">THIS WEEK</div>${weekStrip()}
    <div class="stats mt"><div class="stat"><b>${streak()}</b><span>Day streak</span></div><div class="stat"><b>${S.workouts.length}</b><span>Workouts</span></div><div class="stat"><b>${prs}</b><span>Personal records</span></div></div>
    <div class="eyebrow mt">XP · LAST 7 DAYS</div>
    <div class="bars">${last7.map(v => `<i style="height:${Math.max(2, v / mx * 100)}%" title="${v} XP"></i>`).join('')}</div>
    <div class="bars-l">${last7.map((_, k) => `<span>${DAYS[PLAN.dayIndex(addDays(new Date(), k - 6))].slice(0,2)}</span>`).join('')}</div>
  </div>
  <div class="card tap" onclick="location.hash='#character'">
    <div class="row"><div style="width:76px;flex:none">${ART.character(dr, {size:76, locked: di > rp.i})}</div>
    <div class="grow"><div class="eyebrow">DREAM DESTINATION</div><h3>${esc(dr.name)}</h3><div class="small muted">${esc(dr.rank)} · ${di <= rp.i ? 'Reached!' : `${di - rp.i} rank${di - rp.i > 1 ? 's' : ''} to go · ${dr.xp - S.xp} XP`}</div></div></div>
  </div>`;
}
function greet(){ const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; }
function countPRs(){
  const best = {}; let n = 0;
  [...S.workouts].sort((a, b) => a.date < b.date ? -1 : 1).forEach(w => w.exercises.forEach(e => {
    const top = Math.max(0, ...e.sets.map(s => Number(s.w) || 0)); if (!top) return;
    if (best[e.name] !== undefined && top > best[e.name]) n++;
    best[e.name] = Math.max(best[e.name] || 0, top); }));
  return n;
}

function missions(){
  const m = todayMissions(), done = m.list.filter(x => x.done).length;
  const now = new Date(), mon = addDays(now, -PLAN.dayIndex(now));
  const wk = DAYS.map((d, i) => { const ds = ymd(addDays(mon, i)), mm = S.missions[ds]; return {d, n: mm ? mm.list.filter(x => x.done).length : 0, t: mm ? mm.list.length : 0, today: ds === ymd()}; });
  const planned = S.plan.days.filter(d => !['rest'].includes(d.type) && d.ex.length).length;
  const trained = new Set(S.workouts.filter(w => new Date(w.date) >= new Date(ymd(mon) + 'T00:00:00')).map(w => ymd(new Date(w.date)))).size;
  return `${scrollH('DAILY NINJA MISSIONS', new Date().toLocaleDateString('en-IN', {weekday:'long', day:'numeric', month:'long'}))}
  <div class="card"><div class="row between"><b>${done} / ${m.list.length} missions</b><span class="tag or">${m.list.filter(x=>x.done).reduce((t,x)=>t+x.xp,0)} XP earned today</span></div><div class="xpbar mt"><i data-w="${done/m.list.length*100}"></i></div></div>
  ${m.list.map(x => `<div class="mission ${x.done?'done':''}">
    <button class="chk ${x.kind==='auto'&&!x.done?'auto':''}" onclick="G.tm('${x.id}',this)" aria-label="${x.done?'Completed':'Mark complete'}: ${esc(x.title)}">${x.done ? I('check') : x.kind==='auto' ? I('lock') : ''}</button>
    <div><h4>${esc(x.title)}</h4><div class="small muted">${esc(x.desc)}</div>
    <div class="meta"><span class="tag ${x.diff==='Hard'?'red':x.diff==='Medium'?'gold':''}">${x.diff}</span>${x.dur ? `<span class="tag">${I('clock','')} ${x.dur} min</span>` : ''}<span class="tag or">+${x.xp} XP</span>${x.kind==='auto'?'<span class="tag">Auto</span>':''}
    ${x.id==='learn' && !x.done ? `<button class="btn sm" onclick="location.hash='#ex/${x.ref}'">Open exercise</button>` : ''}${x.id==='workout' && !x.done ? `<button class="btn sm" onclick="${S.active?"location.hash='#workout'":'G.startPlan()'}">${S.active?'Resume':'Start'}</button>` : ''}</div></div></div>`).join('')}
  <div class="card"><div class="eyebrow">WEEKLY MISSION TRACKER</div>
    <div class="week">${wk.map(w => `<div><div class="d ${w.n ? 'ok' : ''} ${w.today?'today':''}">${w.n || '·'}</div>${w.d}</div>`).join('')}</div>
    <div class="stats mt"><div class="stat"><b>${wk.reduce((t,w)=>t+w.n,0)}</b><span>Missions this week</span></div><div class="stat"><b>${trained}/${planned}</b><span>Sessions done</span></div><div class="stat"><b>${streak()}</b><span>Day streak</span></div></div>
    <p class="tiny muted mt">Rest days, illness and missed sessions are never penalised. Streaks count any day you complete a mission, including rest and recovery.</p></div>`;
}

/* ---------- Workout tab: plan + live tracker ---------- */
function workout(){
  if (S.active) return liveWorkout();
  const {i, d} = todayPlan();
  return `${scrollH('TRAINING GROUNDS', 'Your weekly plan and today\'s session')}
  <div class="card glow"><div class="eyebrow">TODAY</div><h3>${esc(d.title)}</h3>
    ${d.ex.length ? `<div class="mt">${d.ex.map(e => exLine(e)).join('')}</div><button class="btn pri full mt" onclick="G.startPlan()">${I('play')} Start Workout · ~${PLAN.estMin(d, S)} min</button>` : `<p class="muted small">Rest day. Your body is rebuilding. You can still log a light session if you want.</p>`}
  </div>
  <div class="card"><div class="row between"><h3>Weekly Plan</h3><button class="btn sm ghost" onclick="G.regen()">${I('swap')} Regenerate</button></div>
    <p class="tiny muted">Tap a day to change its focus or swap exercises.</p>
    ${S.plan.days.map((pd, k) => `<div class="planday ${k===i?'today':''} ${pd.type==='rest'?'restd':''}" onclick="G.editDay(${k})" role="button" tabindex="0"><div class="dn">${DAYS[k]}</div><div><b>${esc(pd.title)}</b><div class="tiny muted">${pd.ex.length ? pd.ex.length + ' exercises · ~' + PLAN.estMin(pd, S) + ' min' : 'Rest & recover'}</div></div>${I('edit')}</div>`).join('')}
  </div>
  <div class="card"><h3>Other sessions</h3>
    <button class="btn full mt" onclick="G.startEmpty()">${I('plus')} Empty workout (pick exercises)</button>
    ${S.routines.map((r, k) => `<button class="btn ghost full mt" style="justify-content:flex-start;white-space:normal;text-align:left" onclick="G.startRoutine(${k})"><span><b>${esc(r.name)}</b><br><span class="tiny muted">${r.exercises.map(esc).join(' · ')}</span></span></button>`).join('')}
    <p class="tiny muted mt">Routines from your previous version of Gym Dost are kept here. Manage them in Profile & Settings.</p>
  </div>`;
}
function rxText(e){ return e.mins ? `${e.mins} min` : e.secs ? `${e.sets} × ${e.secs}s` : `${e.sets} × ${e.reps}`; }
function exLine(e){ const x = EXBYID[e.id]; return `<div class="exrow"><button class="row" style="background:none;border:0;padding:0;text-align:left;cursor:pointer" onclick="location.hash='#ex/${e.id}'"><span style="width:44px;flex:none">${ART.still(x.a, .9)}</span><span><b>${esc(x.n)}</b><br><span class="tiny muted">${esc(x.c)}</span></span></button><span class="tag or">${rxText(e)}</span></div>`; }

function editDay(k){
  const pd = S.plan.days[k], used = new Set(pd.ex.map(e => e.id));
  modal(`<div class="row between"><h2>${DAYS_FULL[k]}</h2><button class="iconbtn" onclick="G.closeModal()" aria-label="Close">${I('x')}</button></div>
    <label class="lbl">Session focus</label>
    <div class="chips">${PLAN.TYPES.map(t => CHIP(pd.type===t, PLAN.SESSION[t].title.replace(' (Chest, Shoulders, Triceps)','').replace(' (Back, Biceps)',''), `G.setType(${k},'${t}')`)).join('')}</div>
    ${pd.ex.length ? `<label class="lbl">Exercises</label>${pd.ex.map((e, j) => `<div class="exrow"><span><b>${esc(EXBYID[e.id].n)}</b><br><span class="tiny muted">${rxText(e)}</span></span>
      <span class="row"><button class="iconbtn" onclick="G.swapEx(${k},${j})" aria-label="Swap ${esc(EXBYID[e.id].n)}" title="Swap for a safe alternative">${I('swap')}</button><button class="iconbtn" onclick="G.rmEx(${k},${j})" aria-label="Remove">${I('x')}</button></span></div>`).join('')}` : '<p class="muted small mt">No exercises on this day.</p>'}
    <button class="btn full mt" onclick="G.addExPicker(${k})">${I('plus')} Add exercise</button>
    <p class="tiny muted mt">Swaps only offer exercises that match your equipment and avoid your listed limitations.</p>`);
}
function startFrom(name, list, planType){
  S.active = {name, planType, start: Date.now(), pausedAt: null, pausedMs: 0, exercises: list.map(newEx)};
  save(); location.hash = '#workout'; render();
}
function newEx(e){
  const x = typeof e === 'string' ? (EX.find(q => q.n === e) || {n:e, t:'reps'}) : EXBYID[e.id];
  const plan = typeof e === 'string' ? null : e;
  const last = lastSetsFor(x.n);
  const n = plan ? plan.sets : last ? last.length : 3;
  return {id: x.id, name: x.n, t: x.t || 'reps', target: plan ? rxText(plan) : '', secs: plan?.secs || (plan?.mins ? plan.mins * 60 : 0), skipped: false,
    sets: Array.from({length: n}, () => ({w:'', r:'', s:'', done:false}))};
}
function lastSetsFor(name){
  for (let i = S.workouts.length - 1; i >= 0; i--) { const ex = S.workouts[i].exercises.find(e => e.name === name); if (ex && ex.sets.length) return ex.sets; }
  return null;
}
function elapsed(){ const A = S.active; if (!A) return 0; const end = A.pausedAt || Date.now(); return Math.max(0, (end - A.start - (A.pausedMs || 0)) / 1000); }
function liveWorkout(){
  const A = S.active; A.exercises.forEach(e => { e.sets = e.sets || []; e.t = e.t || 'reps'; e.target = e.target || ''; if (e.id && !EXBYID[e.id]) e.id = null; if (!e.id) { const m = EX.find(q => q.n === e.name); if (m) e.id = m.id; } });
  const doneSets = A.exercises.reduce((t, e) => t + e.sets.filter(s => s.done).length, 0), allSets = A.exercises.reduce((t, e) => t + (e.skipped ? 0 : e.sets.length), 0);
  return `<div class="livebar"><div class="grow"><div class="tiny muted">${esc(A.name)}${A.pausedAt ? ' · PAUSED' : ''}</div><div class="clock" id="wclock">${clock(elapsed())}</div></div>
    <button class="iconbtn" onclick="G.pauseW()" aria-label="${A.pausedAt?'Resume':'Pause'} workout">${I(A.pausedAt?'play':'pause')}</button>
    <button class="btn pri" onclick="G.finishW()">${I('check')} Finish</button></div>
  <div class="xpbar mb"><i data-w="${allSets ? doneSets / allSets * 100 : 0}"></i></div>
  ${A.exercises.map((e, ei) => exBlock(e, ei)).join('') || '<div class="empty">'+I('fistx')+'<p>No exercises yet. Add one below.</p></div>'}
  <button class="btn full" onclick="G.pickEx()">${I('plus')} Add exercise</button>
  <button class="btn danger full mt" onclick="G.cancelW()">Cancel workout</button>`;
}
function exBlock(e, ei){
  const last = lastSetsFor(e.name), timed = e.t === 'time';
  const lastTxt = last ? 'Last time: ' + last.map(s => timed ? `${s.s||'?'}s` : `${s.w||0}×${s.r}`).join(', ') : 'First time. Focus on form.';
  return `<div class="card exblock ${e.skipped?'skipped':''}">
    <div class="exhead">${e.id ? `<button style="background:none;border:0;padding:0;cursor:pointer" onclick="location.hash='#ex/${e.id}'" aria-label="How to perform ${esc(e.name)}">${ART.still(EXBYID[e.id].a, .9)}</button>` : ''}
      <div class="grow"><h3 style="font-size:21px">${esc(e.name)}</h3><div class="tiny muted">${e.target ? `Plan: ${esc(e.target)} · ` : ''}${lastTxt}</div></div>
      <button class="iconbtn" onclick="G.skipEx(${ei})" aria-label="${e.skipped?'Restore':'Skip'} exercise" title="${e.skipped?'Restore':'Skip'}">${I(e.skipped?'plus':'skip')}</button></div>
    ${e.skipped ? '<p class="tiny muted mt">Skipped. Tap + to bring it back.</p>' : `
    <div class="set" style="margin-top:12px"><div class="n tiny">Set</div><div class="tiny muted center">${timed ? 'Seconds' : 'Weight (kg)'}</div><div class="tiny muted center">${timed ? 'Timer' : 'Reps'}</div><div></div></div>
    ${e.sets.map((s, si) => `<div class="set ${s.done?'done':''}"><div class="n">${si+1}</div>
      ${timed ? `<input type="number" inputmode="numeric" min="0" value="${esc(s.s)}" placeholder="${e.secs || (last&&last[si]?.s) || 30}" onchange="G.sv(${ei},${si},'s',this.value)" aria-label="Seconds set ${si+1}">
        <button class="btn sm" onclick="G.workTimer(${ei},${si})">${I('play')} Go</button>`
      : `<input type="number" inputmode="decimal" step="0.5" min="0" value="${esc(s.w)}" placeholder="${last&&last[si] ? esc(last[si].w||0) : '0'}" onchange="G.sv(${ei},${si},'w',this.value)" aria-label="Weight set ${si+1}">
        <input type="number" inputmode="numeric" min="0" value="${esc(s.r)}" placeholder="${last&&last[si] ? esc(last[si].r) : (e.target.split('× ')[1]||'10')}" onchange="G.sv(${ei},${si},'r',this.value)" aria-label="Reps set ${si+1}">`}
      <button class="tick" onclick="G.ts(${ei},${si})" aria-label="Complete set ${si+1}">${I('check')}</button></div>`).join('')}
    <div class="row mt"><button class="btn sm grow" onclick="G.addSet(${ei})">${I('plus')} Set</button>${e.sets.length > 1 ? `<button class="btn sm ghost" onclick="G.delSet(${ei})">Remove set</button>` : ''}<button class="btn sm ghost" onclick="G.rmWEx(${ei})" aria-label="Remove exercise">${I('x')}</button></div>`}
  </div>`;
}
function finishWorkout(){
  const A = S.active;
  A.exercises.forEach(e => e.sets = e.sets.filter(s => s.done));
  const ex = A.exercises.filter(e => e.sets.length && !e.skipped);
  if (!ex.length) { ask('No sets were completed. End this workout without saving?', () => { S.active = null; save(); timerStop(); render(); }, 'End workout', true); render(); return; }
  const prs = [];
  ex.forEach(e => { const top = Math.max(0, ...e.sets.map(s => Number(s.w) || 0)); const prev = Math.max(0, ...S.workouts.flatMap(w => w.exercises.filter(q => q.name === e.name).flatMap(q => q.sets.map(s => Number(s.w) || 0))));
    if (top > 0 && top > prev && S.workouts.some(w => w.exercises.some(q => q.name === e.name))) prs.push(`${e.name}: ${top} kg`); });
  if (prs.length) S.prHit = true;
  const dur = Math.round(elapsed());
  S.workouts.push({id: Date.now(), date: new Date(A.start).toISOString(), name: A.name, planType: A.planType || '', exercises: ex.map(e => ({id: e.id, name: e.name, sets: e.sets.map(s => ({w: s.w === '' ? 0 : s.w, r: s.r, s: s.s, done: true}))})), durationSec: dur});
  S.active = null; save(); timerStop();
  const m = todayMissions(), wm = m?.list.find(x => x.id === 'workout');
  let xpNote = '';
  if (wm && !wm.done) { completeMission('workout'); xpNote = `Mission complete: +${wm.xp} XP`; }
  else if (!S.extraXP[ymd()]) { S.extraXP[ymd()] = 1; addXP(30, 'Extra training session'); xpNote = '+30 XP for showing up'; }
  else xpNote = 'Session logged. XP rewards consistency, not extra volume, so take care to recover.';
  checkAch();
  location.hash = '#home'; render();
  const vol = ex.reduce((t, e) => t + e.sets.reduce((a, s) => a + (Number(s.w) || 0) * (Number(s.r) || 0), 0), 0);
  modal(`<div class="center"><div style="color:var(--gold)">${I('star')}</div><h2>TRAINING COMPLETE</h2><p class="muted">${esc(xpNote)}</p>
    <div class="stats mt"><div class="stat"><b>${ex.length}</b><span>Exercises</span></div><div class="stat"><b>${ex.reduce((t,e)=>t+e.sets.length,0)}</b><span>Sets</span></div><div class="stat"><b>${fmtDur(dur)}</b><span>Duration</span></div></div>
    ${vol ? `<p class="small muted mt">Total volume: ${Math.round(vol)} kg</p>` : ''}
    ${prs.length ? `<div class="card mt" style="text-align:left"><b style="color:var(--gold)">New personal records</b>${prs.map(p => `<div class="small">${esc(p)}</div>`).join('')}</div>` : ''}
    <button class="btn pri full mt" onclick="G.closeModal()">Continue</button></div>`);
}

/* ---------- Library ---------- */
let libCat = 'All', libQ = '', libMine = false;
function library(){
  const ok = PLAN.filterLibrary(S);
  const list = EX.filter(e => (libCat === 'All' || e.c === libCat) && (!libQ || (e.n + ' ' + e.c + ' ' + e.p.map(m => MUSCLES[m]).join(' ')).toLowerCase().includes(libQ.toLowerCase())) && (!libMine || ok(e.id)));
  return `${scrollH('EXERCISE LIBRARY', `${EX.length} techniques · ${Object.keys(S.learned).length} studied`)}
  <input type="search" placeholder="Search exercise or muscle…" value="${esc(libQ)}" oninput="G.libSearch(this.value)" aria-label="Search exercises" id="libq">
  <div class="scroll-x mt">${['All', ...CATS].map(c => CHIP(libCat===c, c, `G.libCat('${c}')`)).join('')}</div>
  <div class="row mt"><button class="chip ${libMine?'on':''}" onclick="G.libMine()" aria-pressed="${libMine}">${I('check')} Only my equipment</button></div>
  <div class="exgrid mt" id="exgrid">${list.map(e => `<button class="excard" onclick="location.hash='#ex/${e.id}'">${ART.still(e.a, .9)}<b>${esc(e.n)}</b><small>${esc(e.c)} · ${['','Beginner','Intermediate','Advanced'][e.d]}</small>${S.learned[e.id] ? `<div class="learned">${I('check')} Studied</div>` : ''}</button>`).join('') || '<div class="empty">No exercises match.</div>'}</div>`;
}
function exDetail(id){
  const e = EXBYID[id]; if (!e) return `<div class="empty">Exercise not found.</div>`;
  const eqs = e.eq.length ? e.eq.map(q => q.split('|').map(k => (EQUIPMENT.find(x => x[0] === k) || [k,k])[1]).join(' or ')).join(' + ') : 'None (bodyweight)';
  const mus = a => a.length ? a.map(m => MUSCLES[m]).join(', ') : '—';
  return `<button class="btn sm ghost mb" onclick="history.length>1?history.back():location.hash='#library'">${I('back')} Library</button>
  ${scrollH(esc(e.n.toUpperCase()), `${e.c} · ${['','Beginner','Intermediate','Advanced'][e.d]}`)}
  <div class="detail-tabs"><button class="btn pri" id="btnHow" onclick="G.showHow('${e.id}')">${I('play')} How to Perform</button><button class="btn red" id="btnMap" onclick="G.showMap('${e.id}')">${I('body')} Muscle Map</button></div>
  <div class="card mt" id="exPanel">${howPanel(e)}</div>
  <div class="kv"><div><b>Difficulty</b>${['','Beginner','Intermediate','Advanced'][e.d]}</div><div><b>Equipment</b>${esc(eqs)}</div><div><b>Primary muscles</b>${esc(mus(e.p))}</div><div><b>Secondary muscles</b>${esc(mus(e.s))}</div></div>
  <div class="card mt"><h3>Starting Position</h3><p class="small">${esc(e.start)}</p>
    <h3 class="mt">Step-by-Step</h3><ol class="steps small">${e.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
    <h3 class="mt">Breathing</h3><p class="small">${esc(e.br)}</p></div>
  <div class="card"><h3>Common Mistakes</h3><ul class="steps small">${e.mis.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
    <h3 class="mt">Safety Tips</h3><ul class="steps small">${e.saf.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>
  <div class="kv mb"><div><b>Easier variation</b>${esc(e.easy)}</div><div><b>Harder variation</b>${esc(e.hard)}</div></div>`;
}
function howPanel(e){ return `<div class="row between mb"><b>Demonstration</b><span class="row"><button class="btn sm ghost" id="aSlow">Slow</button><button class="iconbtn" id="aPause" aria-label="Pause animation">${I('pause')}</button></span></div><div id="animBox"></div><p class="tiny muted mt">Original looping illustration, side view${ART.A[e.a]?.view==='front'?' (front view)':''}. The bars below show the movement phase.</p>`; }
function mapPanel(e){ return `<b>Muscles worked</b><div class="mt">${ART.muscleMap(e)}</div>
  <div class="legend mt"><span><i style="background:var(--or)"></i>Primary: ${esc(e.p.map(m=>MUSCLES[m]).join(', ')||'—')}</span><span><i style="background:var(--gold)"></i>Secondary: ${esc(e.s.map(m=>MUSCLES[m]).join(', ')||'—')}</span><span><i style="background:repeating-linear-gradient(45deg,#D8C39A 0 2px,#3a3a46 2px 4px)"></i>Supporting: ${esc(e.u.map(m=>MUSCLES[m]).join(', ')||'—')}</span></div>`; }
function startAnim(e){
  const box = $('#animBox'); if (!box) return;
  const pl = ART.player(box, e.a); players.push(pl);
  $('#aPause').onclick = () => { const p = pl.toggle(); $('#aPause').innerHTML = I(p ? 'play' : 'pause'); };
  $('#aSlow').onclick = () => { const s = pl.slow(); $('#aSlow').textContent = s < 1 ? 'Normal' : 'Slow'; };
}
function markLearned(id){
  if (!S.learned[id]) { S.learned[id] = ymd(); save(); }
  const m = todayMissions(), lm = m?.list.find(x => x.id === 'learn');
  if (lm && !lm.done && lm.ref === id) completeMission('learn', $('#btnHow'));
  checkAch();
}

/* ---------- Character ---------- */
function character(){
  const rp = rankProgress(), di = dreamIdx();
  return `${scrollH('CHARACTER PROGRESSION', 'Your power grows with consistency, learning and recovery')}
  <div class="card glow center"><div style="max-width:240px;margin:0 auto">${ART.character(rp.cur, {size:240})}</div>
    <div class="eyebrow mt">CURRENT RANK</div><div class="rankname">${esc(rp.cur.rank)}<span class="lvl">LV ${level(S.xp)}</span></div>
    <p class="small"><b>${esc(rp.cur.name)}</b> · <span class="muted">${esc(rp.cur.title)}</span></p>
    <div class="xpbar mt"><i data-w="${rp.pct}"></i></div><p class="tiny muted">${S.xp} XP${rp.nxt ? ` · ${rp.need} XP to ${esc(rp.nxt.rank)}` : ''}</p>
    <div class="ranks3"><div>Current<b>${esc(rp.cur.rank)}</b></div><div>Next<b>${rp.nxt ? esc(rp.nxt.rank) : '—'}</b></div><div>Dream<b style="color:var(--gold)">${esc(RANKS[di].rank)}</b></div></div></div>
  <div class="card"><h3>The Path of Ranks</h3><p class="tiny muted">Tap any rank to view its character. Future ranks stay locked until you reach their milestone.</p>
    <div class="timeline mt">${RANKS.map((r, k) => `<div class="tl ${k<rp.i?'done':''} ${k===rp.i?'cur':''} ${k>rp.i?'lock':''}" role="button" tabindex="0" onclick="G.viewRank(${k})" style="cursor:pointer">
      <div class="b">${ART.badge(k, 46, k > rp.i)}</div><div><h3>${esc(r.rank)}</h3><div class="tiny muted">${k > rp.i ? `Unlocks at ${r.xp} XP` : esc(r.name)}${k===di ? ' · <span style="color:var(--gold)">Dream</span>' : ''}</div></div>
      <span>${k <= rp.i ? `<span class="tag or">${k===rp.i?'Current':'Unlocked'}</span>` : I('lock')}</span></div>`).join('')}</div></div>
  <div class="card"><h3>How XP is earned</h3><ul class="steps small"><li>Planned workout or recovery session: 60-100 XP (once per day)</li><li>Rest-day mission: 40 XP. Recovery counts!</li><li>Warm-up, sleep, movement and learning missions: 15-30 XP each</li><li>Extra unplanned session: 30 XP, once per day</li></ul><p class="tiny muted">Body weight, appearance and training intensity never affect your rank.</p></div>`;
}
function viewRank(k){
  const r = RANKS[k], rp = rankProgress(), locked = k > rp.i;
  modal(`<div class="row between"><span class="tag ${locked?'':'or'}">${locked ? 'LOCKED · ' + r.xp + ' XP' : 'UNLOCKED'}</span><button class="iconbtn" onclick="G.closeModal()" aria-label="Close">${I('x')}</button></div>
    <div class="center" id="rkArt" style="max-width:260px;margin:0 auto">${ART.character(r, {size:260, locked})}</div>
    ${locked ? `<button class="btn sm ghost full" onclick="G.previewRank(${k})">Preview artwork</button>` : ''}
    <h2 class="center mt">${esc(r.rank.toUpperCase())}</h2><p class="center"><b>${esc(r.name)}</b> · <span class="muted">${esc(r.title)}</span></p>
    <p class="small"><b>Personality:</b> ${esc(r.personality)}</p><p class="small"><b>Background:</b> ${esc(r.background)}</p><p class="small" style="font-style:italic;color:var(--scroll)">"${esc(r.quote)}"</p>
    ${locked ? `<p class="tiny muted">${r.xp - S.xp} more XP to unlock. Keep completing missions.</p>` : ''}
    <button class="btn ${S.dream===r.id?'ghost':'pri'} full mt" onclick="G.setDreamFromRank('${r.id}')">${S.dream===r.id ? 'This is your dream character' : 'Set as dream character'}</button>`);
}

/* ---------- Progress ---------- */
let progEx = null;
function progress(){
  const done = [...new Set(S.workouts.flatMap(w => w.exercises.map(e => e.name)))];
  if (!progEx || !done.includes(progEx)) progEx = done[0] || null;
  const xp14 = Array.from({length:14}, (_, k) => { const ds = ymd(addDays(new Date(), k - 13)); return S.xpLog.filter(x => x.d === ds && x.a > 0).reduce((t, x) => t + x.a, 0); });
  const mx = Math.max(50, ...xp14);
  const best = {}; S.workouts.forEach(w => w.exercises.forEach(e => { const t = Math.max(0, ...e.sets.map(s => Number(s.w) || 0)); if (t) best[e.name] = Math.max(best[e.name] || 0, t); }));
  const weeks = Array.from({length:8}, (_, k) => { const end = addDays(new Date(), -7 * (7 - k)); const start = addDays(end, -6); return S.workouts.filter(w => { const d = new Date(w.date); return d >= new Date(ymd(start)+'T00:00') && d <= new Date(ymd(end)+'T23:59'); }).length; });
  const wmx = Math.max(3, ...weeks);
  return `${scrollH('PROGRESS TRACKER', 'Compare yourself only with your past self')}
  <div class="stats mb"><div class="stat"><b>${S.workouts.length}</b><span>Workouts</span></div><div class="stat"><b>${streak()}</b><span>Day streak</span></div><div class="stat"><b>${S.xp}</b><span>Total XP</span></div></div>
  <div class="card"><h3>Weekly consistency</h3><p class="tiny muted">Workouts per week, last 8 weeks</p><div class="bars mt">${weeks.map(v => `<i style="height:${Math.max(2, v / wmx * 100)}%" title="${v} workouts"></i>`).join('')}</div><div class="bars-l">${weeks.map((_, k) => `<span>${k===7?'Now':'-' + (7-k) + 'w'}</span>`).join('')}</div></div>
  <div class="card"><h3>XP history</h3><p class="tiny muted">Last 14 days</p><div class="bars mt">${xp14.map(v => `<i style="height:${Math.max(2, v / mx * 100)}%" title="${v} XP"></i>`).join('')}</div><div class="bars-l">${xp14.map((_, k) => `<span>${k % 2 ? '' : new Date(addDays(new Date(), k - 13)).getDate()}</span>`).join('')}</div></div>
  <div class="card"><h3>Exercise progress</h3>${progEx ? `<select class="mt" onchange="G.progEx(this.value)" aria-label="Choose exercise">${done.map(e => `<option ${e===progEx?'selected':''}>${esc(e)}</option>`).join('')}</select><div class="mt" style="height:200px"><canvas id="chEx" style="width:100%;height:200px"></canvas></div><p class="tiny muted">Heaviest weight per session (kg)</p>` : '<div class="empty">Finish a workout to see your progress here.</div>'}</div>
  <div class="card"><h3>Personal records</h3>${Object.keys(best).length ? Object.entries(best).sort((a,b)=>b[1]-a[1]).map(([n, w]) => `<div class="exrow"><span>${esc(n)}</span><b>${w} kg</b></div>`).join('') : '<p class="muted small">Your best lifts will appear here.</p>'}</div>
  <div class="card"><h3>Body weight</h3><p class="tiny muted">Optional and private. It never affects your rank.</p><div class="row mt"><input id="bwIn" type="number" inputmode="decimal" step="0.1" placeholder="Today's weight (kg)" aria-label="Today's weight"><button class="btn pri" onclick="G.addBW()">Save</button></div>
    ${S.body.length > 1 ? '<div class="mt" style="height:180px"><canvas id="chBw" style="width:100%;height:180px"></canvas></div>' : ''}${S.body.length ? `<p class="tiny muted">${S.body.slice(-4).reverse().map(b => `${fmtDate(b.date)}: <b>${b.w} kg</b>`).join(' · ')}</p>` : ''}</div>
  <div class="card"><h3>Training history</h3>${S.workouts.length ? S.workouts.slice().reverse().slice(0, 40).map(w => `<details style="border-bottom:1px solid var(--line);padding:10px 0"><summary style="cursor:pointer;list-style:none"><div class="row between"><span><b>${esc(w.name)}</b><br><span class="tiny muted">${fmtDate(w.date)} · ${w.exercises.length} exercises · ${fmtDur(w.durationSec||0)}</span></span>${I('back','')}</div></summary>
    ${w.exercises.map(e => `<div class="small mt"><b>${esc(e.name)}</b><br><span class="muted tiny">${e.sets.map(s => s.s ? `${s.s}s` : `${s.w||0}kg × ${s.r}`).join(' · ')}</span></div>`).join('')}<button class="btn sm danger mt" onclick="G.delW(${w.id})">Delete</button></details>`).join('') : '<p class="muted small">No workouts yet.</p>'}</div>`;
}
function drawChart(cv, data){
  if (!cv || !data.length) return;
  const dpr = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
  const c = cv.getContext('2d'); c.scale(dpr, dpr);
  const pl = 38, pr = 10, pt = 12, pb = 24, vs = data.map(d => d.v);
  let mn = Math.min(...vs), mx = Math.max(...vs); if (mn === mx) { mn -= 1; mx += 1; } const pad = (mx - mn) * .15; mn -= pad; mx += pad;
  const x = i => pl + (data.length === 1 ? (W - pl - pr) / 2 : i * (W - pl - pr) / (data.length - 1)), y = v => pt + (1 - (v - mn) / (mx - mn)) * (H - pt - pb);
  c.font = '11px system-ui'; c.fillStyle = '#a3a3b0'; c.strokeStyle = '#34343f';
  for (let i = 0; i <= 3; i++) { const v = mn + (mx - mn) * i / 3; c.beginPath(); c.moveTo(pl, y(v)); c.lineTo(W - pr, y(v)); c.stroke(); c.fillText(Math.round(v * 10) / 10, 4, y(v) + 4); }
  [0, data.length - 1].forEach(i => { const t = new Date(data[i].d).toLocaleDateString('en-IN', {day:'numeric', month:'short'}); const tw = c.measureText(t).width; c.fillText(t, Math.min(Math.max(x(i) - tw/2, pl), W - pr - tw), H - 6); });
  const g = c.createLinearGradient(0, pt, 0, H - pb); g.addColorStop(0, 'rgba(245,124,0,.35)'); g.addColorStop(1, 'rgba(245,124,0,0)');
  c.beginPath(); data.forEach((d, i) => i ? c.lineTo(x(i), y(d.v)) : c.moveTo(x(i), y(d.v))); c.lineTo(x(data.length-1), H - pb); c.lineTo(x(0), H - pb); c.closePath(); c.fillStyle = g; c.fill();
  c.beginPath(); data.forEach((d, i) => i ? c.lineTo(x(i), y(d.v)) : c.moveTo(x(i), y(d.v))); c.strokeStyle = '#F57C00'; c.lineWidth = 2.5; c.stroke();
  c.fillStyle = '#E5B341'; data.forEach((d, i) => { c.beginPath(); c.arc(x(i), y(d.v), 3.5, 0, 7); c.fill(); });
}

/* ---------- Achievements ---------- */
function achievements(){
  const n = Object.keys(S.ach).length;
  return `${scrollH('ACHIEVEMENTS', `${n} of ${ACH.length} unlocked`)}
  <div class="grid2">${ACH.map(a => { const got = S.ach[a.id]; return `<div class="card center" style="${got ? 'border-color:rgba(229,179,65,.5)' : 'opacity:.6'}">
    <div style="color:${got ? 'var(--gold)' : 'var(--mu)'}">${I(got ? a.icon : 'lock', '')}</div><h3 style="font-size:20px;margin-top:6px">${esc(a.name)}</h3><p class="tiny muted">${esc(a.desc)}</p>${got ? `<span class="tag gold">${fmtDate(got + 'T12:00')}</span>` : ''}</div>`; }).join('')}</div>
  <p class="tiny muted center">No achievement rewards extra or excessive exercise.</p>`;
}

/* ---------- Profile & Settings ---------- */
function profile(){
  const P = S.profile, rp = rankProgress();
  const lvlName = {cb:'Complete beginner', b:'Beginner', i:'Intermediate', a:'Advanced'}[S.exp.level];
  return `${scrollH('PROFILE & SETTINGS')}
  <div class="card"><div class="row"><div style="width:72px;flex:none">${ART.character(rp.cur, {size:72})}</div><div class="grow"><h3>${esc(P.name)}</h3><div class="small muted">${esc(rp.cur.rank)} · Dream: ${esc(RANKS[dreamIdx()].rank)}</div></div></div>
    <div class="kv mt"><div><b>Age</b>${esc(P.age)}</div><div><b>Height</b>${P.height ? esc(P.height) + ' cm' : '—'}</div><div><b>Experience</b>${lvlName}</div><div><b>Training at</b>${S.loc.type === 'gym' ? 'Gym' : 'Home'}</div><div><b>Goals</b>${esc(S.goals.list.map(g => (GOALS.find(x=>x[0]===g)||[g,g])[1]).join(', ') || '—')}</div><div><b>Sessions</b>${S.sched.dur} min · ${S.sched.days.filter(Boolean).length} days available</div></div>
    <div class="row wrap mt"><button class="btn grow" onclick="G.editProfile(1)">${I('edit')} Edit training profile</button><button class="btn grow" onclick="G.editProfile(7)">${I('star')} Change dream character</button></div></div>
  <div class="card"><h3>Rest timer</h3><div class="chips mt">${[45,60,90,120,180].map(s => CHIP(S.settings.rest===s, s < 60 ? s + 's' : (s/60) + ' min', `G.setRest(${s})`)).join('')}</div>
    <label class="row mt" style="cursor:pointer"><input type="checkbox" ${S.settings.sound?'checked':''} onchange="G.setSound(this.checked)" style="width:22px;height:22px"> <span>Sound & vibration when timers finish</span></label></div>
  <div class="card"><h3>My routines</h3>${S.routines.length ? S.routines.map((r, i) => `<div class="exrow"><span><b>${esc(r.name)}</b><br><span class="tiny muted">${r.exercises.map(esc).join(', ')}</span></span><button class="btn sm ghost" onclick="G.editRoutine(${i})">Edit</button></div>`).join('') : '<p class="muted small">No custom routines.</p>'}<button class="btn full mt" onclick="G.editRoutine(-1)">${I('plus')} New routine</button></div>
  <div class="card"><h3>Backup</h3><p class="small muted">All data lives only on this device. Download a backup before changing phones or clearing browser data.</p>
    <div class="row wrap mt"><button class="btn grow" onclick="G.exportData()">Download backup</button><button class="btn grow" onclick="document.getElementById('imp').click()">Restore backup</button><button class="btn grow" onclick="G.copyData()">Copy backup text</button></div>
    <input type="file" id="imp" accept=".json,application/json" hidden onchange="G.importData(this)">
    <button class="btn ghost full mt" onclick="G.pasteImport()">Restore from pasted text</button></div>
  <div class="card"><h3>App</h3><button class="btn ghost full" onclick="G.replayIntro()">Replay introduction</button>
    <button class="btn danger full mt" onclick="G.resetAll()">Reset all progress</button>
    <p class="tiny muted mt">Gym Dost: Shinobi Path. All characters, artwork and symbols are original and inspired by ninja stories in general; not affiliated with any anime or studio. Headings use the Teko font (SIL Open Font License). This app gives general fitness guidance, not medical advice.</p></div>`;
}

/* ======================= AFTER RENDER ======================= */
function afterRender(v, a){
  requestAnimationFrame(() => document.querySelectorAll('.xpbar i[data-w]').forEach(i => i.style.width = Math.min(100, Math.max(0, i.dataset.w)) + '%'));
  if (v === 'ex' && EXBYID[a]) startAnim(EXBYID[a]);
  if (v === 'progress') {
    if (progEx) drawChart($('#chEx'), S.workouts.filter(w => w.exercises.some(e => e.name === progEx)).map(w => ({d: w.date, v: Math.max(0, ...w.exercises.filter(e => e.name === progEx).flatMap(e => e.sets.map(s => Number(s.w) || 0)))})));
    if (S.body.length > 1) drawChart($('#chBw'), S.body.slice(-30).map(b => ({d: b.date, v: b.w})));
  }
}

/* ======================= TIMERS ======================= */
let tEnd = 0, tH = null, tLabel = 'Rest';
function timerStart(sec, label = 'Rest'){ tLabel = label; tEnd = Date.now() + sec * 1000; S._timer = {end: tEnd, label}; clearInterval(tH); tH = setInterval(timerTick, 250); timerTick(); }
function timerSync(){ const el = $('#timer'); if (!el) return; if (tEnd > Date.now()) { el.classList.add('show'); timerTick(); } }
function timerStop(){ clearInterval(tH); tEnd = 0; $('#timer')?.classList.remove('show'); }
function timerTick(){
  const el = $('#timer'), left = Math.max(0, Math.round((tEnd - Date.now()) / 1000));
  el.classList.add('show'); $('#timerL').textContent = tLabel; $('#timerT').textContent = clock(left);
  if (left <= 0) { const was = tLabel; timerStop(); beep(); toast(was === 'Rest' ? 'Rest complete. Next set!' : 'Time! Set complete.', 'bolt');
    if (was !== 'Rest' && pendingWork) { const {ei, si} = pendingWork; pendingWork = null; const s = S.active?.exercises[ei]?.sets[si]; if (s && !s.done) { s.done = true; save(); render(); timerStart(S.settings.rest); } } }
}
let pendingWork = null;
setInterval(() => { const c = $('#wclock'); if (c && S.active) c.textContent = clock(elapsed()); }, 1000);

/* ======================= GLOBAL ACTIONS ======================= */
const G = window.G = {
  closeModal,
  setv(sec, k, v, rerender){ S[sec][k] = v; save(); if (rerender) onb(); },
  togl(sec, k, v){ const a = S[sec][k]; const i = a.indexOf(v); i >= 0 ? a.splice(i, 1) : a.push(v); save(); onb(); },
  setLoc(t){ S.loc.type = t; if (!S.loc.equip.includes('none')) S.loc.equip.push('none'); save(); onb(); },
  toglDay(i){ S.sched.days[i] = !S.sched.days[i]; save(); onb(); },
  setDream(id){ S.dream = id; save(); onb(); setTimeout(() => $('#dreamMsg')?.scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block:'center'}), 50); },
  onbStep(d){ if (d > 0 && !onbValid()) return; if (d > 0 && S.onb.step === 7) return finishOnb(); S.onb.step = Math.min(7, Math.max(1, S.onb.step + d)); save(); onb(); },
  cancelEdit(){ delete S._editing; S.onb.done = true; save(); location.hash = '#profile'; render(); },
  editProfile(step){ S.onb.done = false; S.onb.step = step; S._editing = true; save(); onb(); },
  more(){ modal(`<div class="row between"><h2>More</h2><button class="iconbtn" onclick="G.closeModal()" aria-label="Close">${I('x')}</button></div>${NAV.slice(4).map(([k,l,ic]) => `<button class="opt" onclick="G.closeModal();location.hash='#${k}'">${I(ic)}<span>${l}</span></button>`).join('')}`); },
  tm(id, el){ toggleMission(id, el); },
  startPlan(){ const {d} = todayPlan(); if (!d.ex.length) return G.startEmpty(); startFrom(d.title, d.ex, d.type); },
  startEmpty(){ startFrom('Free Training', [], 'extra'); G.pickEx(); },
  startRoutine(k){ const r = S.routines[k]; startFrom(r.name, r.exercises, 'routine'); },
  regen(){ ask('Regenerate your whole weekly plan from your profile? Manual edits will be replaced.', () => { S.plan = PLAN.generate(S); delete S.missions[ymd()]; save(); render(); toast('New plan generated.', 'map'); }, 'Regenerate'); },
  editDay(k){ editDay(k); },
  setType(k, t){ PLAN.setDayType(S, k, t); delete S.missions[ymd()]; save(); editDay(k); render(); },
  swapEx(k, j){ const pd = S.plan.days[k], used = new Set(pd.ex.map(e => e.id)); const opts = PLAN.swapOptions(S, pd.ex[j].id, used);
    if (!opts.length) return toast('No safe alternative with your equipment.', 'x');
    const cur = pd.ex[j], cd = EXBYID[cur.id].d, gym = S.loc.type === 'gym';
    opts.sort((x, y) => (Math.abs(x.d - cd) - Math.abs(y.d - cd)) || ((gym ? y.eq.length - x.eq.length : x.eq.length - y.eq.length)) || (EX.indexOf(x) - EX.indexOf(y)));
    const nx = opts[(cur.sw || 0) % opts.length]; pd.ex[j] = {...cur, sw: (cur.sw || 0) + 1}; pd.ex[j] = {...pd.ex[j], id: nx.id, ...(nx.t === 'time' && !cur.secs ? {secs:30, reps:undefined} : {}), ...(nx.t !== 'time' && cur.secs ? {reps:'10-12', secs:undefined} : {})};
    save(); editDay(k); render(); toast(`Swapped to ${nx.n}`, 'swap'); },
  rmEx(k, j){ S.plan.days[k].ex.splice(j, 1); save(); editDay(k); render(); },
  addExPicker(k){ picker(id => { const x = EXBYID[id]; S.plan.days[k].ex.push(x.t === 'time' ? {id, sets:2, secs:30} : {id, sets:3, reps:'10-12'}); if (S.plan.days[k].type === 'rest') { S.plan.days[k].type = 'full'; S.plan.days[k].title = 'Custom Session'; } save(); editDay(k); render(); }); },
  pickEx(){ picker(id => { S.active.exercises.push(newEx({id, ...(EXBYID[id].t === 'time' ? {sets:2, secs:30} : {sets: (lastSetsFor(EXBYID[id].n)||[1,1,1]).length, reps:''})})); S.active.exercises[S.active.exercises.length-1].target = ''; save(); closeModal(); render(); setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 60); }, true); },
  sv(ei, si, k, v){ S.active.exercises[ei].sets[si][k] = v === '' ? '' : Number(v); save(); },
  ts(ei, si){ const e = S.active.exercises[ei], s = e.sets[si], last = lastSetsFor(e.name);
    if (!s.done) {
      if (e.t === 'time') { if (s.s === '') s.s = e.secs || last?.[si]?.s || 30; }
      else { if (s.w === '' && last?.[si]) s.w = last[si].w; if (s.r === '' && last?.[si]) s.r = last[si].r; if (s.r === '' || s.r === 0) { const tr = parseInt((e.target.split('× ')[1] || '').split('-')[1] || (e.target.split('× ')[1] || '')); if (tr) s.r = tr; else { toast('Enter your reps first.', 'x'); return; } } if (s.w === '') s.w = 0; }
    }
    s.done = !s.done; save(); render(); if (s.done) timerStart(S.settings.rest); },
  workTimer(ei, si){ const e = S.active.exercises[ei], s = e.sets[si]; const sec = Number(s.s) || e.secs || 30; s.s = sec; save(); pendingWork = {ei, si}; timerStart(sec, 'Work'); },
  addSet(ei){ const sets = S.active.exercises[ei].sets, p = sets[sets.length - 1]; sets.push({w: p ? p.w : '', r: p ? p.r : '', s: p ? p.s : '', done:false}); save(); render(); },
  delSet(ei){ S.active.exercises[ei].sets.pop(); save(); render(); },
  rmWEx(ei){ ask('Remove this exercise from the workout?', () => { S.active.exercises.splice(ei, 1); save(); render(); }, 'Remove'); },
  skipEx(ei){ const e = S.active.exercises[ei]; e.skipped = !e.skipped; save(); render(); },
  pauseW(){ const A = S.active; if (A.pausedAt) { A.pausedMs = (A.pausedMs || 0) + (Date.now() - A.pausedAt); A.pausedAt = null; } else { A.pausedAt = Date.now(); timerStop(); } save(); render(); },
  finishW(){ finishWorkout(); },
  cancelW(){ ask('Cancel this workout? Sets from this session will not be saved.', () => { S.active = null; save(); timerStop(); render(); }, 'Cancel workout', true); },
  libSearch(q){ libQ = q; const pos = $('#libq').selectionStart; render(); const i = $('#libq'); i.focus(); try { i.setSelectionRange(pos, pos); } catch(e) {} },
  libCat(c){ libCat = c; render(); }, libMine(){ libMine = !libMine; render(); },
  showHow(id){ stopPlayers(); $('#exPanel').innerHTML = howPanel(EXBYID[id]); startAnim(EXBYID[id]); markLearned(id); $('#exPanel').scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block:'nearest'}); },
  showMap(id){ stopPlayers(); $('#exPanel').innerHTML = mapPanel(EXBYID[id]); $('#exPanel').scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block:'nearest'}); },
  viewRank, previewRank(k){ $('#rkArt').innerHTML = `<div style="position:relative;opacity:.55;filter:grayscale(.4)">${ART.character(RANKS[k], {size:260})}<span class="tag red" style="position:absolute;top:8px;left:8px">${I('lock')} Preview</span></div>`; },
  setDreamFromRank(id){ S.dream = id; save(); closeModal(); render(); toast('Dream destination updated.', 'star'); },
  progEx(v){ progEx = v; render(); },
  addBW(){ const v = parseFloat($('#bwIn').value); if (!(v > 0)) return toast('Enter a valid weight.', 'x'); const t = ymd(); S.body = S.body.filter(b => b.date !== t); S.body.push({date: t, w: v}); S.body.sort((a, b) => a.date < b.date ? -1 : 1); save(); render(); toast('Weight saved.', 'check'); },
  delW(id){ ask('Delete this workout from history? XP already earned stays.', () => { S.workouts = S.workouts.filter(w => w.id !== id); save(); render(); }, 'Delete', true); },
  setRest(s){ S.settings.rest = s; save(); render(); }, setSound(v){ S.settings.sound = v; save(); },
  editRoutine(i){ routineEditor(i); },
  exportData(){ const blob = new Blob([JSON.stringify(S)], {type:'application/json'}); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `gym-dost-backup-${ymd()}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); toast('Backup downloaded.', 'check'); },
  copyData(){ const t = JSON.stringify(S); (navigator.clipboard?.writeText(t) || Promise.reject()).then(() => toast('Backup copied. Paste it into a note or WhatsApp to yourself.', 'check')).catch(() => modal(`<h3>Copy this backup text</h3><textarea rows="8" readonly onclick="this.select()">${esc(t)}</textarea><button class="btn full mt" onclick="G.closeModal()">Done</button>`)); },
  pasteImport(){ modal(`<h3>Restore from text</h3><p class="small muted">Paste the backup text you saved earlier.</p><textarea id="pasteBox" rows="8"></textarea><div class="row mt"><button class="btn ghost grow" onclick="G.closeModal()">Cancel</button><button class="btn pri grow" onclick="G.doImport(document.getElementById('pasteBox').value)">Restore</button></div>`); },
  importData(inp){ const f = inp.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { G.doImport(r.result); inp.value = ''; }; r.readAsText(f); },
  doImport(txt){ let d; try { d = JSON.parse(txt); if (!d || !Array.isArray(d.workouts)) throw 0; } catch(e) { return toast('That is not a valid Gym Dost backup.', 'x'); }
    ask('Restoring replaces all current data on this device. Continue?', () => { localStorage.setItem(KEY, JSON.stringify(d)); load(); closeModal(); location.hash = '#home'; route(); toast('Backup restored.', 'check'); }, 'Restore', true); },
  replayIntro(){ intro(); },
  resetAll(){ ask('Reset everything? Your profile, plan, workouts, XP and achievements will be permanently deleted from this device. Download a backup first if unsure.', () => { localStorage.removeItem(KEY); load(); location.hash = ''; route(); }, 'Delete everything', true); },
  timerAdd(d){ tEnd += d * 1000; timerTick(); }, timerStop
};
function picker(cb, all){
  const ok = PLAN.filterLibrary(S);
  let q = '', cat = 'All';
  const draw = () => {
    const list = EX.filter(e => (cat === 'All' || e.c === cat) && (!q || e.n.toLowerCase().includes(q.toLowerCase())));
    $('#pkList').innerHTML = list.map(e => `<button class="opt" data-id="${e.id}"><span style="width:44px;flex:none">${ART.still(e.a, .9)}</span><span><b>${esc(e.n)}</b><small>${esc(e.c)}${ok(e.id) ? '' : ' · needs other equipment'}</small></span></button>`).join('') || '<p class="muted">No match.</p>';
    $('#pkList').querySelectorAll('[data-id]').forEach(b => b.onclick = () => { cb(b.dataset.id); });
  };
  modal(`<div class="row between"><h2>Choose exercise</h2><button class="iconbtn" onclick="G.closeModal()" aria-label="Close">${I('x')}</button></div>
    <input type="search" id="pkQ" placeholder="Search…" class="mt" aria-label="Search exercises"><div class="scroll-x mt" id="pkCats">${['All', ...CATS].map(c => `<button class="chip ${c==='All'?'on':''}" data-c="${c}">${c}</button>`).join('')}</div><div id="pkList" class="mt"></div>`);
  $('#pkQ').oninput = e => { q = e.target.value; draw(); };
  $('#pkCats').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { cat = b.dataset.c; $('#pkCats').querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b)); draw(); });
  draw();
}
function routineEditor(i){
  const r = i >= 0 ? {name: S.routines[i].name, ex: [...S.routines[i].exercises]} : {name:'', ex:[]};
  const draw = () => modal(`<div class="row between"><h2>${i >= 0 ? 'Edit routine' : 'New routine'}</h2><button class="iconbtn" onclick="G.closeModal()" aria-label="Close">${I('x')}</button></div>
    <label class="lbl" for="rName">Name</label><input id="rName" type="text" value="${esc(r.name)}" placeholder="e.g. Chest Day">
    <label class="lbl">Exercises (${r.ex.length})</label>${r.ex.map((e, k) => `<div class="exrow"><span>${k+1}. ${esc(e)}</span><button class="iconbtn" data-rm="${k}" aria-label="Remove">${I('x')}</button></div>`).join('')}
    <button class="btn full mt" id="rAdd">${I('plus')} Add exercise</button>
    <div class="row mt">${i >= 0 ? `<button class="btn danger" id="rDel">Delete</button>` : ''}<button class="btn pri grow" id="rSave">Save</button></div>`);
  const bind = () => {
    $('#rName').oninput = e => r.name = e.target.value;
    document.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { r.ex.splice(+b.dataset.rm, 1); draw(); bind(); });
    $('#rAdd').onclick = () => picker(id => { r.ex.push(EXBYID[id].n); draw(); bind(); });
    $('#rSave').onclick = () => { if (!r.name.trim() || !r.ex.length) return toast('Add a name and at least one exercise.', 'x'); const v = {name: r.name.trim(), exercises: r.ex}; i >= 0 ? S.routines[i] = v : S.routines.push(v); save(); closeModal(); render(); };
    if ($('#rDel')) $('#rDel').onclick = () => ask('Delete this routine?', () => { S.routines.splice(i, 1); save(); closeModal(); render(); }, 'Delete', true);
  };
  draw(); bind();
}

/* ======================= BOOT ======================= */
load();
addEventListener('hashchange', () => { closeModal(); render(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); $('#dlg').className = 'modal'; } if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button]')) { e.preventDefault(); e.target.click(); } });
route();
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
