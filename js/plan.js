/* Personalized plan generator & daily missions (runs fully offline) */
'use strict';
const PLAN = (() => {
  const SESSION = {
    full:{title:'Full Body', pats:['squat','push_h','pull_h','hinge','push_v','core','pull_v','lunge']},
    fullB:{title:'Full Body B', pats:['hinge','push_v','pull_v','lunge','push_h','core','calves','pull_h']},
    upper:{title:'Upper Body', pats:['push_h','pull_v','push_v','pull_h','iso_sh','bi','tri']},
    lower:{title:'Lower Body', pats:['squat','hinge','lunge','calves','core','ham_iso','quad_iso']},
    push:{title:'Push (Chest, Shoulders, Triceps)', pats:['push_h','push_v','iso_chest','iso_sh','tri','push_h']},
    pull:{title:'Pull (Back, Biceps)', pats:['pull_v','pull_h','iso_sh','bi','core','pull_h']},
    legs:{title:'Legs & Core', pats:['squat','hinge','lunge','quad_iso','ham_iso','calves','core']},
    cond:{title:'Conditioning', pats:['cond','full','cond','core','cond','core']},
    mob:{title:'Mobility & Flexibility', pats:['mob','mob','mob','mob','core']},
    recovery:{title:'Active Recovery', pats:['walk','mob','mob']},
    rest:{title:'Rest Day', pats:[]}
  };
  const TYPES = Object.keys(SESSION).filter(k=>k!=='fullB');
  const FALLBACK = {pull_v:['pull_h'], pull_h:['pull_v'], push_v:['push_h'], hinge:['squat'], lunge:['squat'], iso_chest:['push_h'], ham_iso:['hinge'], quad_iso:['lunge','squat'], iso_sh:['push_v'], full:['cond'], tri:['push_h'], bi:['pull_h']};

  function avail(S){
    if (!S.loc || S.loc.type === 'gym') return null; // null = everything
    return new Set(['none', ...(S.loc.equip||[])]);
  }
  function eqOK(ex, av){
    if (!av) return true;
    return ex.eq.every(req => req.split('|').some(x => av.has(x)));
  }
  function maxDiff(S){ return {cb:1, b:1, i:2, a:3}[S.exp?.level || 'b'] || 1; }
  function isMinor(S){ return Number(S.profile?.age) > 0 && Number(S.profile.age) < 18; }

  function candidates(S, pat, used){
    const av = avail(S), lim = new Set(S.exp?.limits || []), md = maxDiff(S);
    const id = pat === 'walk' ? ['walk','cycle'] : null;
    return EX.filter(e => (id ? id.includes(e.id) : e.pat === pat) && eqOK(e, av) && !e.st.some(s => lim.has(s)) && e.d <= md && !used.has(e.id))
      .sort((a, b) => (b.d - a.d) || (EX.indexOf(a) - EX.indexOf(b)));
  }
  function pick(S, pat, used, offset=0){
    let c = candidates(S, pat, used);
    if (!c.length) for (const fb of FALLBACK[pat] || []) { c = candidates(S, fb, used); if (c.length) break; }
    return c.length ? c[offset % c.length] : null;
  }
  function rx(S, ex){
    const lvl = S.exp?.level || 'b', goals = S.goals?.list || [];
    const sets = {cb:2, b:3, i:3, a:4}[lvl] || 3;
    const iso = /iso|bi|tri|calves/.test(ex.pat);
    if (ex.id === 'walk' || ex.id === 'cycle') return {sets:1, mins: Math.max(10, Math.min(30, Math.round((S.sched?.dur || 30) * .5)))};
    if (ex.t === 'time'){
      const secs = ex.pat === 'mob' ? 40 : ex.pat === 'cond' ? ({cb:20, b:30, i:40, a:45}[lvl]) : ({cb:20, b:30, i:40, a:60}[lvl]);
      return {sets: ex.pat === 'mob' ? 2 : Math.min(sets, 3), secs};
    }
    let reps = '10-12';
    if (isMinor(S)) reps = '10-15';
    else if (goals.includes('strength') && !iso && lvl !== 'cb') reps = '5-8';
    else if (goals.includes('muscle')) reps = '8-12';
    else if (goals.includes('stamina')) reps = '12-15';
    if (ex.pat === 'core' || ex.pat === 'mob') reps = '10-12';
    return {sets: iso ? Math.min(sets, 3) : sets, reps};
  }
  function count(S){ const d = Number(S.sched?.dur) || 45; return d <= 20 ? 3 : d <= 30 ? 4 : d <= 45 ? 5 : d <= 60 ? 6 : 7; }

  function buildSession(S, type, seed=0){
    if (type === 'rest') return [];
    const def = SESSION[type] || SESSION.full, used = new Set(), out = [];
    const n = type === 'recovery' ? 3 : type === 'mob' ? Math.max(4, count(S)) : count(S);
    for (const pat of def.pats){
      if (out.length >= n) break;
      const e = pick(S, pat, used, seed);
      if (e){ used.add(e.id); out.push({id:e.id, ...rx(S, e)}); }
    }
    return out;
  }
  function estMin(day, S){
    if (!day.ex.length) return 0;
    const rest = (S.settings?.rest || 90) / 60;
    let m = 5; // warm-up
    for (const e of day.ex){ m += e.mins ? e.mins : e.secs ? e.sets * (e.secs/60 + .5) : e.sets * (0.75 + rest); }
    return Math.round(m / 5) * 5;
  }

  function generate(S){
    const lvl = S.exp?.level || 'b', goals = S.goals?.list || [];
    let avDays = (S.sched?.days || []).map((on, i) => on ? i : -1).filter(i => i >= 0);
    if (!avDays.length) avDays = [0, 3];
    let max = {cb:3, b:4, i:5, a:6}[lvl] || 3;
    if (isMinor(S)) max = Math.min(max, 4);
    const n = Math.min(avDays.length, max);
    // spread training days across available ones
    const train = [];
    for (let k = 0; k < n; k++) train.push(avDays[Math.round(k * (avDays.length - 1) / Math.max(1, n - 1))] ?? avDays[k]);
    const tset = [...new Set(train)];
    while (tset.length < n) { const d = avDays.find(x => !tset.includes(x)); if (d === undefined) break; tset.push(d); }
    tset.sort((a, b) => a - b);
    const split = n <= 1 ? ['full'] : n === 2 ? ['full','fullB'] : n === 3 ? ['full','fullB','full'] : n === 4 ? ['upper','lower','upper','lower'] : n === 5 ? ['push','pull','legs','upper','lower'] : ['push','pull','legs','push','pull','legs'];
    const days = Array.from({length:7}, () => ({type:'rest'}));
    tset.forEach((d, i) => days[d] = {type: split[i]});
    // non-training days
    const free = [...Array(7).keys()].filter(d => !tset.includes(d));
    const wantsMob = goals.includes('mobility') || goals.includes('flexibility');
    const wantsCond = (goals.includes('stamina') || goals.includes('athletic')) && n <= 4 && lvl !== 'cb';
    let restLeft = free.length;
    for (const d of free){
      if (restLeft <= 1) break; // always keep at least one full rest day
      if (wantsMob && !days.some(x => x.type === 'mob')) { days[d] = {type:'mob'}; restLeft--; continue; }
      if (wantsCond && !days.some(x => x.type === 'cond') && avDays.includes(d)) { days[d] = {type:'cond'}; restLeft--; continue; }
      if (!days.some(x => x.type === 'recovery')) { days[d] = {type:'recovery'}; restLeft--; continue; }
    }
    const seedFor = {full:0, fullB:1, upper:0, lower:0, push:0, pull:0, legs:0};
    const seen = {};
    days.forEach((d, i) => {
      seen[d.type] = (seen[d.type] || 0) + 1;
      const real = d.type === 'fullB' ? 'fullB' : d.type;
      d.ex = buildSession(S, real, (seedFor[d.type] || 0) + (seen[d.type] - 1));
      d.type = d.type === 'fullB' ? 'full' : d.type;
      d.title = SESSION[real].title;
    });
    return {days, created: new Date().toISOString(), n};
  }
  function setDayType(S, i, type){
    const sameBefore = S.plan.days.slice(0, i).filter(d => d.type === type).length;
    S.plan.days[i] = {type, title: SESSION[type].title, ex: buildSession(S, type, sameBefore)};
  }
  function swapOptions(S, exId, used){
    const ex = EXBYID[exId]; if (!ex) return [];
    const av = avail(S), lim = new Set(S.exp?.limits || []);
    const pats = ex.id === 'walk' || ex.id === 'cycle' ? null : [ex.pat, ...(FALLBACK[ex.pat] || [])];
    return EX.filter(e => e.id !== exId && !used.has(e.id) && eqOK(e, av) && !e.st.some(s => lim.has(s)) && (pats ? pats.includes(e.pat) : ['walk','cycle'].includes(e.id)));
  }
  function filterLibrary(S){ const av = avail(S); return id => eqOK(EXBYID[id], av); }

  /* ---------------- Missions ---------------- */
  function dayIndex(date){ return (date.getDay() + 6) % 7; } // Mon=0
  function missionsFor(S, dateStr){
    const date = new Date(dateStr + 'T12:00:00'), di = dayIndex(date);
    const day = S.plan?.days?.[di] || {type:'rest', ex:[], title:'Rest Day'};
    const lvl = S.exp?.level || 'b', diffWord = {cb:'Easy', b:'Easy', i:'Medium', a:'Hard'}[lvl];
    const M = [];
    const training = !['rest','recovery'].includes(day.type);
    if (training){
      M.push({id:'workout', kind:'auto', title:`Complete today's ${day.title} session`, desc:`${day.ex.length} exercises from your plan. Finish the session in the Workout tab and this mission completes itself.`, diff: day.type==='mob' ? 'Easy' : diffWord, dur: estMin(day, S), xp:100});
      M.push({id:'warmup', kind:'manual', title:'Warm-up ritual', desc:'5 minutes before training: arm circles, marching or easy jumping jacks, and 10 slow bodyweight squats or hip circles.', diff:'Easy', dur:5, xp:20});
    } else if (day.type === 'recovery'){
      M.push({id:'workout', kind:'auto', title:'Active recovery session', desc:'A light walk or easy cycling plus gentle mobility. Start it from the Workout tab. Recovery is training too.', diff:'Easy', dur: estMin(day, S) || 25, xp:60});
    } else {
      M.push({id:'rest', kind:'manual', title:'Honour your rest day', desc:'Muscles grow and joints recover on rest days. Relax, stretch gently if you like, and tick this when your day is done.', diff:'Easy', dur:0, xp:40});
      M.push({id:'mobility', kind:'manual', title:'10-minute mobility flow', desc:'Optional and gentle: Cat-Cow, Hip Flexor Stretch and Hamstring Stretch, slow breathing throughout.', diff:'Easy', dur:10, xp:30});
    }
    // learning mission: pick an exercise not yet studied, prefer today's session
    const pool = [...(day.ex || []).map(e => e.id), ...EX.map(e => e.id)];
    const learnId = pool.find(id => !S.learned?.[id]) || pool[(date.getDate()) % pool.length];
    if (learnId) M.push({id:'learn', kind:'auto', ref:learnId, title:`Study technique: ${EXBYID[learnId].n}`, desc:'Open the exercise in the Library and watch "How to perform". Knowledge keeps you safe and strong.', diff:'Easy', dur:3, xp:20});
    const sh = Number(S.life?.sleepH) || 7;
    M.push({id:'sleep', kind:'manual', title:'Keep your sleep schedule', desc:`Aim for lights-out around ${S.life?.sleepT || '23:00'} and ${sh < 7 ? '7-9 hours (you currently average ' + sh + 'h, even 30 minutes more helps)' : '7-9 hours'}. Tick this tomorrow morning if you managed it.`, diff:'Easy', dur:0, xp:20});
    const sedentary = ['sedentary','light'].includes(S.life?.activity);
    M.push({id:'move', kind:'manual', title: sedentary ? 'Movement goal: 15-minute walk' : 'Movement breaks', desc: sedentary ? 'Take a relaxed 15-minute walk at any time today.' : 'Stand up and move for 2-3 minutes after every hour or two of sitting.', diff:'Easy', dur: sedentary ? 15 : 10, xp:20});
    if (Number(S.life?.screenH) >= 5) M.push({id:'screen', kind:'manual', title:'Screen-free wind-down', desc:'Put the phone away 30 minutes before sleep. Your recovery (and your eyes) will thank you.', diff:'Medium', dur:30, xp:15});
    return {list: M.map(m => ({...m, done:false})), dayType: day.type};
  }
  return { SESSION, TYPES, generate, buildSession, setDayType, estMin, swapOptions, missionsFor, dayIndex, isMinor, filterLibrary, eqOK };
})();
