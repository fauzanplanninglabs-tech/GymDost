/* Gym Dost: Shinobi Path — original procedural artwork (SVG). No external assets. */
'use strict';
const ART = (() => {
  const D2R = Math.PI / 180;
  const dir = a => [Math.sin(a * D2R), Math.cos(a * D2R)];
  const f = n => Math.round(n * 10) / 10;

  /* ---------------- Icons ---------------- */
  const ICONS = {
    home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    scroll:'<path d="M6 4h11a3 3 0 0 1 0 6h-1v8a3 3 0 0 1-3 3H6a3 3 0 0 1 0-6h1V7a3 3 0 0 0-1-3z"/><path d="M9 9h5M9 13h5"/>',
    fist:'<path d="M3 10h3v4H3zM18 10h3v4h-3zM6 8h2v8H6zM16 8h2v8h-2zM8 11h8v2H8z"/>',
    book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7"/>',
    shuriken:'<path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/><circle cx="12" cy="12" r="2"/>',
    chart:'<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>',
    trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6v4H9z"/>',
    gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    flame:'<path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7z"/>',
    star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    lotus:'<path d="M12 20c-4 0-8-2-9-6 3 0 6 1 9 4 3-3 6-4 9-4-1 4-5 6-9 6zM12 18c-2-3-2-7 0-11 2 4 2 8 0 11z"/>',
    shield:'<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',
    map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
    play:'<path d="M7 4l13 8-13 8z"/>', pause:'<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>',
    check:'<path d="M4 12l5 5L20 6"/>', lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', x:'<path d="M6 6l12 12M18 6L6 18"/>',
    skip:'<path d="M5 4l10 8-10 8zM17 4h2v16h-2z"/>', back:'<path d="M15 5l-7 7 7 7"/>', plus:'<path d="M12 5v14M5 12h14"/>',
    edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>', swap:'<path d="M4 8h13l-3-3M20 16H7l3 3"/>', body:'<circle cx="12" cy="5" r="2.5"/><path d="M12 8v7M7 10h10M9 22l3-7 3 7"/>',
    fistx:'<path d="M7 11V7a1.5 1.5 0 0 1 3 0v3M10 10V6a1.5 1.5 0 0 1 3 0v4M13 10V7a1.5 1.5 0 0 1 3 0v4M16 11V9a1.5 1.5 0 0 1 3 0v4a7 7 0 0 1-7 7h-1a6 6 0 0 1-6-6v-1a2 2 0 0 1 2-2z"/>'
  };
  const icon = (n, cls='') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]||''}</svg>`;

  /* ---------------- Logo (original emblem) ---------------- */
  function logo(size=96){
    return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-label="Gym Dost emblem">
      <defs><radialGradient id="lg-g" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#F57C00" stop-opacity=".55"/><stop offset="1" stop-color="#F57C00" stop-opacity="0"/></radialGradient></defs>
      <circle cx="50" cy="50" r="49" fill="url(#lg-g)"/>
      <circle cx="50" cy="50" r="38" fill="#101014" stroke="#E5B341" stroke-width="2.5"/>
      <circle cx="50" cy="50" r="32" fill="none" stroke="#8B1E24" stroke-width="1.5" stroke-dasharray="3 4"/>
      <path d="M50 16 L57 43 L84 50 L57 57 L50 84 L43 57 L16 50 L43 43Z" fill="#F57C00"/>
      <path d="M50 16 L57 43 L50 50Z M84 50 L57 57 L50 50Z M50 84 L43 57 L50 50Z M16 50 L43 43 L50 50Z" fill="#C25E00"/>
      <circle cx="50" cy="50" r="9" fill="#101014" stroke="#E5B341" stroke-width="2"/>
      <path d="M50 44c3 3 4 5 2 8-1 1.5-3 2-4 1 1-1 1-2.5 0-3.5-1.5 1.5-3 2-3 4 0 0-2-3 0-5 1.5-1.5 4-2 5-4.5z" fill="#E5B341"/>
    </svg>`;
  }

  /* ---------------- Character portraits ---------------- */
  let uid = 0;
  function character(c, opts={}){
    const L = c.look, id = 'c' + (++uid), locked = !!opts.locked, sz = opts.size || 220;
    const sk = locked ? '#1b1b22' : L.skin, hr = locked ? '#121216' : L.hair, o1 = locked ? '#16161b' : L.outfit,
          o2 = locked ? '#101014' : L.outfit2, ac = locked ? '#24242c' : L.accent, au = L.aura;
    const ex = n => L.extra.includes(n);
    const shade = 'rgba(0,0,0,.18)';
    let back = '', front = '', body = '', deco = '';

    // aura & background motif
    deco += `<circle cx="100" cy="112" r="92" fill="url(#${id}a)"/>`;
    deco += `<g opacity="${locked?.25:.5}" stroke="${au}" fill="none" stroke-width="1.2"><circle cx="100" cy="112" r="80" stroke-dasharray="2 6"/><circle cx="100" cy="112" r="66"/></g>`;
    if (ex('dragon') && !locked) deco += `<path d="M30 170c10-50 40-90 70-96 30 6 55 40 66 76-14-18-30-30-44-30 10 10 12 22 6 32-6-14-18-20-28-20s-22 6-28 20c-6-10-4-22 6-32-14 0-30 12-48 50z" fill="${au}" opacity=".18"/>`;
    if (ex('crane') && !locked) deco += `<path d="M40 70c20 6 40 4 60-8 20 12 40 14 60 8-16 14-38 20-60 16-22 4-44-2-60-16z" fill="${au}" opacity=".2"/>`;
    if (c.id==='legend' && !locked) deco += `<path d="M150 40l-14 26h12l-16 30 26-36h-12l12-20z M52 44l-10 20h9l-12 22 20-28h-9l9-14z" fill="${au}" opacity=".35"/>`;

    // hair behind head
    const hb = {
      long:`<path d="M58 70c-6 40-4 80 6 112h72c10-32 12-72 6-112-10-24-74-24-84 0z" fill="${hr}"/>`,
      flow:`<path d="M54 66c-10 44-8 90 4 128 14 6 28-4 42-4s28 10 42 4c12-38 14-84 4-128-14-30-78-30-92 0z" fill="${hr}"/>`,
      ponytail:`<path d="M128 52c26 6 40 30 34 64-4 22-16 40-30 52 8-22 12-44 6-64-4-14-12-24-22-30z" fill="${hr}"/>`,
      braid:`<path d="M66 80c-8 30-6 56 4 76" stroke="${hr}" stroke-width="14" fill="none" stroke-linecap="round"/><g fill="${hr}">${[96,112,128,144,160].map(y=>`<ellipse cx="${f(66+ (y-96)*0.08)}" cy="${y}" rx="9" ry="8"/>`).join('')}</g><circle cx="${f(66+64*0.08)}" cy="170" r="4" fill="${ac}"/>`,
      bob:`<path d="M60 64c-6 22-6 44 2 62h76c8-18 8-40 2-62-12-28-68-28-80 0z" fill="${hr}"/>`,
      topknot:`<ellipse cx="100" cy="30" rx="14" ry="12" fill="${hr}"/><rect x="92" y="38" width="16" height="6" rx="2" fill="${ac}"/>`
    }[L.hairStyle] || '';
    back += hb;

    // body / outfit
    body += `<path d="M30 240c0-38 22-58 52-64h36c30 6 52 26 52 64z" fill="${o1}"/>`;
    body += `<path d="M30 240c0-38 22-58 52-64l18 30 18-30c30 6 52 26 52 64z" fill="${o2}" opacity=".55"/>`;
    // collar / gi cross
    body += `<path d="M82 176l18 40 18-40" fill="none" stroke="${ex('robe')?'#f5f5f5':ac}" stroke-width="5" stroke-linejoin="round"/>`;
    if (ex('belt')) body += `<rect x="62" y="226" width="76" height="10" rx="2" fill="${locked?'#222':'#3b2a18'}"/>`;
    if (ex('pauldron')) body += `<path d="M36 206c4-18 18-28 36-30l-6 26c-10 0-20 2-30 4z" fill="${ac}" stroke="${o2}" stroke-width="2"/><path d="M46 196l18-6M44 204l20-6" stroke="${o2}" stroke-width="2"/>`;
    if (ex('armguard')) body += `<path d="M38 222l22-8 4 12-22 8z M162 222l-22-8-4 12 22 8z" fill="${ac}" opacity=".8"/>`;
    if (ex('armor')) body += `<path d="M70 196h60l-6 36H76z" fill="${o2}" stroke="${ac}" stroke-width="2.5"/><path d="M78 208h44M80 220h40" stroke="${ac}" stroke-width="1.5" opacity=".7"/>`;
    if (ex('cloak')) body += `<path d="M24 240c2-30 14-52 40-62l-8-18c-14 10-22 20-24 32zM176 240c-2-30-14-52-40-62l8-18c14 10 22 20 24 32z" fill="${o2}"/><path d="M60 162l22 14M140 162l-22 14" stroke="${ac}" stroke-width="2.5"/>`;
    if (ex('shoulders')) body += `<path d="M28 208c2-22 16-34 40-34l-4 30c-14 0-26 2-36 4z M172 208c-2-22-16-34-40-34l4 30c14 0 26 2 36 4z" fill="${o2}" stroke="${ac}" stroke-width="2.5"/><path d="M36 196l26-8M164 196l-26-8" stroke="${ac}" stroke-width="1.6"/>`;
    if (ex('robe')) body += `<path d="M30 240c0-38 22-58 52-64l-8 64z M170 240c0-38-22-58-52-64l8 64z" fill="#f5f5f5" opacity=".9"/><path d="M74 240l8-64M126 240l-8-64" stroke="${ac}" stroke-width="2"/>`;
    if (ex('crest')) body += `<circle cx="100" cy="222" r="9" fill="none" stroke="${locked?'#333':'#8B1E24'}" stroke-width="2.5"/><path d="M100 215v14M93 222h14" stroke="${locked?'#333':'#8B1E24'}" stroke-width="2"/>`;
    if (ex('crane') ) body += `<path d="M126 214c6-4 14-4 20 2-6 0-10 2-14 6 2-4 0-6-6-8z" fill="${ac}"/>`;
    // neck
    body += `<path d="M86 150h28v30c-8 6-20 6-28 0z" fill="${sk}"/><path d="M86 168c8 6 20 6 28 0v6c-8 6-20 6-28 0z" fill="${shade}"/>`;
    if (ex('scarf')) body += `<path d="M76 170c16 12 32 12 48 0l4 14c-18 12-38 12-56 0z" fill="${ac}"/><path d="M118 180l14 40-10 2-12-34z" fill="${ac}" opacity=".9"/>`;

    // head
    const head = `<path d="M66 92c0-30 14-48 34-48s34 18 34 48c0 26-14 52-34 56-20-4-34-30-34-56z" fill="${sk}"/>
      <ellipse cx="66" cy="102" rx="6" ry="9" fill="${sk}"/><ellipse cx="134" cy="102" rx="6" ry="9" fill="${sk}"/>`;
    // face
    let face = '';
    if (!locked) {
      const eye = (x, s) => `<g><path d="M${x-9} 100c4-6 14-6 18 0-4 6-14 6-18 0z" fill="#fff"/><circle cx="${x+s}" cy="100" r="5" fill="${c.id==='legend'?'#2a5bd7':c.id==='master'?'#b8861f':c.id==='sjonin'?'#1f8a8a':'#3a2414'}"/><circle cx="${x+s}" cy="100" r="2.4" fill="#101014"/><circle cx="${x+s+1.6}" cy="98.4" r="1.3" fill="#fff"/><path d="M${x-10} 99c5-8 15-8 20 0" fill="none" stroke="#101014" stroke-width="2.2" stroke-linecap="round"/></g>`;
      face += eye(84, 1) + eye(116, -1);
      const browY = c.id==='jonin'||c.id==='chunin' ? 88 : 89;
      face += `<path d="M74 ${browY}l18-2M126 ${browY}l-18-2" stroke="${hr==='#f2ede0'?'#bfb7a2':hr}" stroke-width="3" stroke-linecap="round"/>`;
      face += `<path d="M100 104l-2 10h4" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1.6" stroke-linecap="round"/>`;
      face += c.id==='academy' ? `<path d="M90 124c6 6 14 6 20 0" fill="#7a2b1c" stroke="#5a1d12" stroke-width="1.5"/>`
            : c.id==='jonin' ? `<path d="M92 126h14" stroke="#5a2b1c" stroke-width="2.2" stroke-linecap="round"/>`
            : `<path d="M92 125c5 3 11 3 16 0" fill="none" stroke="#7a3b2c" stroke-width="2.2" stroke-linecap="round"/>`;
      if (ex('scar')) face += `<path d="M120 80l6 26" stroke="#9c5a48" stroke-width="2" stroke-linecap="round"/><path d="M119 88l6-1M121 96l6-1" stroke="#9c5a48" stroke-width="1.4"/>`;
      face += `<ellipse cx="80" cy="114" rx="6" ry="3" fill="#e57373" opacity=".25"/><ellipse cx="120" cy="114" rx="6" ry="3" fill="#e57373" opacity=".25"/>`;
    }

    // hair front
    const hf = {
      messy:`<path d="M62 92c-4-34 14-56 38-56 26 0 44 22 38 56-4-12-10-20-16-22 2 6 0 12-4 16-2-10-8-16-14-18 0 8-4 14-10 16 0-8-4-14-8-16-4 6-10 10-16 10 2-6 2-10 0-14-4 6-6 18-8 28z" fill="${hr}"/>`,
      bob:`<path d="M64 96c-2-36 14-54 36-54s38 18 36 54c-4-14-8-22-14-26h-44c-6 4-10 12-14 26z" fill="${hr}"/><path d="M66 86h68" stroke="${shade}" stroke-width="2"/>`,
      topknot:`<path d="M64 94c-2-32 14-50 36-50s38 18 36 50c-6-14-16-26-36-26s-30 12-36 26z" fill="${hr}"/>`,
      braid:`<path d="M64 98c-2-36 14-56 36-56s38 20 36 56c-8-18-20-30-36-30-4 10-14 18-28 22 0-4 0-8 2-12-4 6-8 12-10 20z" fill="${hr}"/>`,
      spiky:`<path d="M62 94c-6-22-2-40 8-50l-4-18 16 12 6-20 10 16 10-18 6 18 14-14-2 20c12 8 16 26 10 54-6-14-14-24-24-28l2 10-12-8-4 10-8-10-6 10-4-10c-8 4-14 12-18 26z" fill="${hr}"/>` + (ex('streak') && !locked ? `<path d="M100 22l6 18-8 4z" fill="#c62828"/>` : ''),
      ponytail:`<path d="M64 96c-2-34 14-54 36-54 24 0 38 20 36 54-6-14-14-24-26-28-10 6-24 10-40 10-2 6-4 12-6 18z" fill="${hr}"/>`,
      long:`<path d="M62 100c-4-38 14-60 38-60s42 22 38 60c-4-16-10-28-20-34-8 6-26 8-40 2-8 8-12 18-16 32z" fill="${hr}"/><path d="M64 96c-2 20 0 40 4 56M136 96c2 20 0 40-4 56" stroke="${hr}" stroke-width="8" stroke-linecap="round"/>`,
      flow:`<path d="M62 100c-6-40 14-62 38-62s44 22 38 62c-6-18-14-30-26-36-10 8-26 10-38 6-6 8-10 18-12 30z" fill="${hr}"/><path d="M62 96c-4 24-2 50 6 70M138 96c4 24 2 50-6 70" stroke="${hr}" stroke-width="9" stroke-linecap="round"/>`
    }[L.hairStyle] || '';
    front += hf;
    if (ex('ornament') && !locked) front += `<path d="M126 58l10-8 2 12z" fill="${ac}"/><circle cx="134" cy="56" r="3" fill="#fff"/>`;
    if (ex('dragon') && !locked) front += `<path d="M86 46l14-10 14 10-14 4z" fill="#E5B341" stroke="#b8861f"/><circle cx="100" cy="44" r="3" fill="#8B1E24"/>`;
    // headband with original "ember" emblem
    if (L.band) {
      front += `<path d="M64 80c24-8 48-8 72 0v12c-24-8-48-8-72 0z" fill="${locked?'#1a1a20':'#20222b'}"/>`;
      front += `<rect x="86" y="76" width="28" height="16" rx="3" fill="${locked?'#22222a':'#b9bcc6'}" stroke="${locked?'#2a2a32':'#7d808a'}" stroke-width="1.4"/>`;
      if (!locked) front += `<path d="M100 79l5 5-5 6-5-6z" fill="none" stroke="#4a4d57" stroke-width="1.6"/><circle cx="100" cy="84.5" r="1.6" fill="#4a4d57"/>`;
      if (c.id==='genin' && !locked) front += `<path d="M136 82l14 6-12 4z" fill="#20222b"/>`;
    }
    const lockIcon = locked ? `<g transform="translate(84 92)" fill="none" stroke="${au}" stroke-width="3" opacity=".9"><rect x="2" y="12" width="28" height="22" rx="4"/><path d="M8 12V7a8 8 0 0 1 16 0v5"/></g>` : '';
    const glow = locked ? `<path d="M30 240c0-38 22-58 52-64h36c30 6 52 26 52 64" fill="none" stroke="${au}" stroke-opacity=".35" stroke-width="2"/>` : '';
    return `<svg class="char-svg" width="${sz}" height="${f(sz*1.1)}" viewBox="0 0 200 240" role="img" aria-label="${locked?'Locked character':c.name+', '+c.rank}">
      <defs><radialGradient id="${id}a" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="${au}" stop-opacity="${locked?.12:.45}"/><stop offset=".7" stop-color="${au}" stop-opacity="${locked?.04:.12}"/><stop offset="1" stop-color="${au}" stop-opacity="0"/></radialGradient></defs>
      ${deco}${back}${body}${head}${face}${front}${glow}${lockIcon}</svg>`;
  }

  /* ---------------- Exercise figure animator ---------------- */
  const LEN = {T:28, UA:16, FA:14, TH:24, SH:24, FT:7, NECK:3, HEAD:6.5};
  function ik(ax, ay, bx, by, l1, l2, bend){
    let dx = bx-ax, dy = by-ay, d = Math.hypot(dx, dy) || 0.001;
    const maxd = l1 + l2 - 0.01;
    if (d > maxd){ dx *= maxd/d; dy *= maxd/d; bx = ax+dx; by = ay+dy; d = maxd; }
    const a = (l1*l1 - l2*l2 + d*d) / (2*d), h = Math.sqrt(Math.max(0, l1*l1 - a*a));
    const mx = ax + dx*a/d, my = ay + dy*a/d;
    return [[mx + bend*(-dy)*h/d, my + bend*(dx)*h/d], [bx, by]];
  }
  // pose: {x,y,t, h:[x,y], h2, hb, f:[x,y], f2, fb, fa, sp, hd}
  function solve(p){
    const hip = [p.x, p.y], td = dir(p.t), sh = [p.x + td[0]*LEN.T, p.y + td[1]*LEN.T];
    const hd = dir(p.t + (p.hd||0)), head = [sh[0] + hd[0]*(LEN.NECK+LEN.HEAD+2), sh[1] + hd[1]*(LEN.NECK+LEN.HEAD+2)];
    const arm = (t, b) => ik(sh[0], sh[1], t[0], t[1], LEN.UA, LEN.FA, b);
    const leg = (t, b) => ik(hip[0], hip[1], t[0], t[1], LEN.TH, LEN.SH, b);
    return { hip, sh, head, td,
      a1: arm(p.h, p.hb ?? 1), a2: arm(p.h2 || p.h, p.hb2 ?? p.hb ?? 1),
      l1: leg(p.f, p.fb ?? -1), l2: leg(p.f2 || p.f, p.fb2 ?? p.fb ?? -1) };
  }
  const lerp = (a, b, k) => a + (b-a)*k;
  function mix(A, B, k){
    const o = {};
    for (const key of new Set([...Object.keys(A), ...Object.keys(B)])){
      const a = A[key] ?? B[key], b = B[key] ?? A[key];
      if (Array.isArray(a)) o[key] = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
      else if (typeof a === 'number') o[key] = lerp(a, b, k);
      else o[key] = k < .5 ? a : b;
    }
    return o;
  }
  const line = (sh, an, rest={}) => { // straight body from shoulder to ankle
    const dx = sh[0]-an[0], dy = sh[1]-an[1], d = Math.hypot(dx, dy), k = LEN.T/d;
    const x = sh[0] - dx*k, y = sh[1] - dy*k;
    return Object.assign({x, y, t: Math.atan2(dx, dy)/D2R, f: an}, rest);
  };
  const tor = (hip, shT, rest={}) => Object.assign({x:hip[0], y:hip[1], t: Math.atan2(shT[0]-hip[0], shT[1]-hip[1])/D2R}, rest);
  const ST = (rest={}) => Object.assign({x:60, y:52.5, t:180, h:[61,54], f:[61,100], f2:[59,100]}, rest);

  const PROPS = {
    bench:'<rect x="26" y="78" width="72" height="5" rx="2" class="pr"/><rect x="34" y="83" width="4" height="17" class="pr2"/><rect x="86" y="83" width="4" height="17" class="pr2"/>',
    incline:'<path d="M40 80h22l-2 5H40z" class="pr"/><path d="M55 82l24-26 4 3-24 26z" class="pr"/><rect x="46" y="85" width="4" height="15" class="pr2"/>',
    box:'<rect x="84" y="78" width="22" height="22" rx="2" class="pr"/>',
    seat:'<rect x="38" y="76" width="26" height="5" rx="2" class="pr"/><rect x="48" y="81" width="4" height="19" class="pr2"/><rect x="66" y="64" width="14" height="5" rx="2" class="pr"/>',
    pullbar:'<rect x="34" y="-9" width="56" height="3" rx="1.5" class="pr"/><rect x="34" y="-9" width="3" height="109" class="pr2"/><rect x="87" y="-9" width="3" height="109" class="pr2"/>',
    dipbar:'<rect x="48" y="49" width="30" height="3" rx="1.5" class="pr"/><rect x="74" y="49" width="3" height="51" class="pr2"/>',
    lowbench:'<rect x="16" y="70" width="30" height="5" rx="2" class="pr"/><rect x="20" y="75" width="4" height="25" class="pr2"/><rect x="38" y="75" width="4" height="25" class="pr2"/>',
    step:'<rect x="70" y="86" width="26" height="14" rx="2" class="pr"/>',
    legpress:'<path d="M30 92l18-22h8l-16 24z" class="pr"/><rect x="30" y="92" width="34" height="5" class="pr"/>',
    legext:'<rect x="40" y="72" width="26" height="5" rx="2" class="pr"/><rect x="42" y="44" width="5" height="30" rx="2" class="pr"/><rect x="50" y="77" width="4" height="23" class="pr2"/>',
    curlbench:'<rect x="22" y="86" width="74" height="5" rx="2" class="pr"/><rect x="30" y="91" width="4" height="9" class="pr2"/><rect x="86" y="91" width="4" height="9" class="pr2"/>',
    bike:'<circle cx="28" cy="86" r="13" class="prl"/><circle cx="94" cy="86" r="13" class="prl"/><path d="M28 86L50 60l12 26zM50 60h30l14 26M80 60l4-14M78 46h10M50 60l-4-6h8" class="prl"/>'
  };
  // Animation library: keyframes (side view unless view:'front')
  const A = {
    pushup:{props:[], k:[line([88,70],[18,100],{h:[88,100],hb:1}), line([93,90],[18,100],{h:[88,100],hb:1})]},
    incpush:{props:['box'], k:[line([84,50],[22,100],{h:[90,78],hb:1}), line([94,66],[22,100],{h:[90,78],hb:1})]},
    plank:{props:[], ms:1400, k:[line([84,84],[12,100],{h:[98,99],hb:-1}), line([84,82.5],[12,99.5],{h:[98,99],hb:-1})]},
    bench:{props:['bench','bar'], k:[{x:50,y:75,t:90,h:[78,46],hb:1,f:[38,100],fb:1}, {x:50,y:75,t:90,h:[76,66],hb:1,f:[38,100],fb:1}]},
    inclinepress:{props:['incline','db'], k:[{x:50,y:76,t:138,h:[70,50],hb:1,f:[72,100],fb:-1}, {x:50,y:76,t:138,h:[72,26],hb:1,f:[72,100],fb:-1}]},
    fly:{props:['bench','db'], k:[{x:50,y:75,t:90,h:[79,47],hb:-1,f:[38,100],fb:1}, {x:50,y:75,t:90,h:[86,70],hb:-1,f:[38,100],fb:1}]},
    dips:{props:['dipbar'], k:[tor([57,48],[60,20],{h:[63,50],hb:1,f:[46,84],fb:1}), tor([55,63],[61,36],{h:[63,50],hb:1,f:[44,98],fb:1})]},
    benchdip:{props:['lowbench'], k:[tor([50,69],[46,41],{h:[44,70],hb:1,f:[84,100],fb:-1}), tor([51,84],[47,56],{h:[44,70],hb:1,f:[84,100],fb:-1})]},
    pullup:{props:['pullbar'], k:[tor([59,50],[60,22],{h:[62,-6],hb:1,f:[55,96],fb:1}), tor([58,31],[60,3],{h:[62,-6],hb:1,f:[52,78],fb:1})]},
    pulldown:{props:['seat','cable'], k:[tor([52,72],[48,44],{h:[57,14],hb:1,f:[74,100],fb:-1}), tor([52,72],[48,44],{h:[58,42],hb:1,f:[74,100],fb:-1})]},
    row:{props:['db'], k:[{x:50,y:54,t:118,h:[76,70],hb:1,f:[56,100],fb:-1}, {x:50,y:54,t:118,h:[64,57],hb:1,f:[56,100],fb:-1}]},
    seatedrow:{props:['band'], anchor:[100,95], k:[{x:40,y:94,t:182,h:[68,70],hb:1,f:[84,97],fb:-1}, {x:40,y:94,t:176,h:[50,74],hb:1,f:[84,97],fb:-1}]},
    superman:{props:[], k:[{x:54,y:95,t:90,h:[110,96],hb:-1,f:[8,96],fb:1}, {x:54,y:96,t:100,h:[108,86],hb:-1,f:[8,90],fb:1}]},
    deadlift:{props:['bb'], k:[{x:44,y:70,t:118,h:[70,88],hb:1,f:[64,100],fb:-1}, ST({x:58,t:180,h:[60,54],f:[61,100],f2:[59,100]})]},
    rdl:{props:['db'], k:[ST({h:[61,54]}), {x:47,y:54,t:112,h:[74,73],hb:1,f:[60,100],f2:[58,100],fb:-1}]},
    press:{props:['db'], k:[ST({h:[66,22],hb:1}), ST({h:[62,-5],hb:1})]},
    pike:{props:[], k:[tor([58,57],[82,72],{h:[88,100],hb:1,f:[38,100],fb:1}), tor([60,60],[86,86],{h:[88,100],hb:1,f:[38,100],fb:1})]},
    frontraise:{props:['db'], k:[ST({h:[62,54],hb:1}), ST({h:[89,22],hb:1})]},
    facepull:{props:['band'], anchor:[112,18], k:[ST({h:[89,22],hb:-1}), ST({h:[70,14],hb:-1})]},
    curl:{props:['db'], k:[ST({h:[61,54],hb:1}), ST({h:[67,27],hb:1})]},
    pushdown:{props:['band'], anchor:[74,-12], k:[ST({h:[70,36],hb:1}), ST({h:[63,54],hb:1})]},
    skull:{props:['bench','db'], k:[{x:50,y:75,t:90,h:[79,46],hb:1,f:[38,100],fb:1}, {x:50,y:75,t:90,h:[91,62],hb:1,f:[38,100],fb:1}]},
    squat:{props:[], k:[ST({h:[90,26],hb:1}), {x:48,y:72,t:150,h:[92,48],hb:1,f:[62,100],f2:[60,100],fb:-1}]},
    goblet:{props:['db1'], k:[ST({h:[66,33],hb:1}), {x:48,y:72,t:150,h:[70,56],hb:1,f:[62,100],f2:[60,100],fb:-1}]},
    legpress:{props:['legpress','plate'], k:[tor([44,88],[30,64],{h:[52,92],hb:1,f:[96,62],fb:-1}), tor([44,88],[30,64],{h:[52,92],hb:1,f:[74,52],fb:-1})]},
    lunge:{props:['db'], k:[ST({x:60,y:53,h:[61,55],f:[72,100],f2:[48,100]}), {x:58,y:70,t:180,h:[59,72],f:[76,100],f2:[30,99],fb:-1,fb2:-1}]},
    bridge:{props:[], k:[{x:50,y:94,t:90,h:[54,97],hb:-1,f:[32,100],fb:1}, line([76,94],[32,100],{x:50,y:82,t:100,h:[54,97],hb:-1,f:[32,100],fb:1})]},
    legext:{props:['legext'], k:[tor([50,70],[44,42],{h:[56,72],hb:1,f:[66,100],fb:-1}), tor([50,70],[44,42],{h:[56,72],hb:1,f:[96,66],fb:-1})]},
    legcurl:{props:['curlbench'], k:[{x:50,y:82,t:90,h:[94,90],hb:-1,f:[4,82],fb:1}, {x:50,y:82,t:90,h:[94,90],hb:-1,f:[30,58],fb:1}]},
    calf:{props:[], k:[ST({h:[61,54]}), ST({y:47.5,h:[61,49],f:[61,95],f2:[59,95],fa:55})]},
    crunch:{props:[], k:[{x:52,y:94,t:90,h:[86,86],hb:-1,f:[34,100],fb:1}, {x:52,y:94,t:118,h:[82,74],hb:-1,f:[34,100],fb:1}]},
    deadbug:{props:[], k:[{x:52,y:94,t:90,h:[80,64],hb:1,f:[36,70],fb:1}, {x:52,y:94,t:90,h:[108,88],h2:[80,64],hb:1,f:[8,86],f2:[36,70],fb:1}]},
    legraise:{props:[], k:[{x:52,y:94,t:90,h:[54,97],hb:-1,f:[5,94],fb:1}, {x:52,y:94,t:90,h:[54,97],hb:-1,f:[54,46],fb:1}]},
    burpee:{props:[], ms:900, k:[ST({h:[62,-4]}), {x:50,y:80,t:130,h:[76,95],hb:1,f:[62,100],f2:[60,100],fb:-1}, line([80,70],[12,100],{h:[80,100],hb:1}), {x:50,y:80,t:130,h:[76,95],hb:1,f:[62,100],f2:[60,100],fb:-1}]},
    thruster:{props:['db'], k:[{x:48,y:72,t:150,h:[66,46],hb:1,f:[62,100],f2:[60,100],fb:-1}, ST({h:[62,-5],hb:1})]},
    catcow:{props:[], ms:1500, k:[{x:52,y:74,t:90,h:[82,100],hb:1,f:[28,100],fb:-1,sp:-5,hd:-25}, {x:52,y:74,t:90,h:[82,100],hb:1,f:[28,100],fb:-1,sp:7,hd:30}]},
    hipflexor:{props:[], ms:1600, k:[{x:58,y:74,t:180,h:[59,76],f:[80,100],f2:[26,99],fb:-1,fb2:-1}, {x:64,y:76,t:182,h:[65,78],f:[80,100],f2:[26,99],fb:-1,fb2:-1}]},
    hamstretch:{props:['step'], ms:1600, k:[ST({x:56,y:54,h:[57,56],f:[82,86],f2:[54,100],fb:1,fb2:-1}), {x:54,y:56,t:128,h:[76,74],hb:1,f:[82,86],f2:[54,100],fb:1,fb2:-1}]},
    highknees:{props:[], ms:380, k:[ST({h:[52,44],h2:[72,36],f:[70,74],f2:[58,100],fb:-1}), ST({h:[72,36],h2:[52,44],f:[60,100],f2:[70,74],fb:-1})]},
    climber:{props:[], ms:420, k:[line([82,70],[16,100],{h:[82,100],hb:1,f2:[56,96],fb2:-1}), line([82,70],[16,100],{h:[82,100],hb:1,f:[56,96],f2:[16,100],fb:-1})]},
    walk:{props:[], ms:620, k:[ST({h:[68,52],h2:[52,52],f:[70,100],f2:[50,100]}), ST({h:[52,52],h2:[68,52],f:[50,100],f2:[70,100]})]},
    cycle:{props:['bike'], ms:300, k:[0,60,120,180,240,300].map(a=>({x:50,y:57,t:148,h:[80,46],hb:1,f:[62+9*Math.cos(a*D2R),88+9*Math.sin(a*D2R)],f2:[62-9*Math.cos(a*D2R),88-9*Math.sin(a*D2R)],fb:-1}))},
    // front-view
    lateral:{view:'front', props:['db'], k:[{a:10,e:0},{a:88,e:-6}]},
    pullapart:{view:'front', props:['bandf'], k:[{a:62,e:0,ls:.45},{a:90,e:0,ls:1}]},
    jacks:{view:'front', ms:420, k:[{a:8,e:0,lg:3,y:0},{a:165,e:0,lg:17,y:-3}]},
    armcircle:{view:'front', ms:500, k:[{a:80,e:0},{a:92,e:8},{a:100,e:0},{a:90,e:-8}]}
  };

  function drawSide(p, an){
    const s = solve(p);
    const pt = q => `${f(q[0])},${f(q[1])}`;
    const limb = (root, seg, cls) => `<polyline class="${cls}" points="${pt(root)} ${pt(seg[0])} ${pt(seg[1])}"/>`;
    const foot = (seg, fa) => { const knee = seg[0], an = seg[1]; const sa = Math.atan2(an[0]-knee[0], an[1]-knee[1])/D2R; const d = dir(fa ?? (sa + 90)); return `<line class="ft" x1="${f(an[0])}" y1="${f(an[1])}" x2="${f(an[0]+d[0]*LEN.FT)}" y2="${f(an[1]+d[1]*LEN.FT)}"/>`; };
    let torso;
    if (p.sp){ const mx=(s.hip[0]+s.sh[0])/2, my=(s.hip[1]+s.sh[1])/2, nx=s.td[1], ny=-s.td[0]; torso = `<path class="bd" d="M${pt(s.hip)} Q${f(mx - nx*p.sp*2)},${f(my - ny*p.sp*2)} ${pt(s.sh)}"/>`; }
    else torso = `<line class="bd" x1="${f(s.hip[0])}" y1="${f(s.hip[1])}" x2="${f(s.sh[0])}" y2="${f(s.sh[1])}"/>`;
    const hand = s.a1[1], hand2 = s.a2[1];
    let props = '';
    for (const pr of an.props||[]){
      if (pr==='db') props += `<rect class="wt" x="${f(hand[0]-5)}" y="${f(hand[1]-2.5)}" width="10" height="5" rx="1.5"/>` + (Math.hypot(hand[0]-hand2[0],hand[1]-hand2[1])>2?`<rect class="wt" x="${f(hand2[0]-5)}" y="${f(hand2[1]-2.5)}" width="10" height="5" rx="1.5" opacity=".6"/>`:'');
      else if (pr==='db1') props += `<rect class="wt" x="${f(hand[0]-3)}" y="${f(hand[1]-7)}" width="6" height="14" rx="2"/>`;
      else if (pr==='bar' || pr==='bb') props += `<circle class="wt" cx="${f(hand[0])}" cy="${f(hand[1])}" r="${pr==='bb'?10:7}"/><circle cx="${f(hand[0])}" cy="${f(hand[1])}" r="2" fill="#101014"/>`;
      else if (pr==='band') { const a = an.anchor||[100,90]; props += `<line class="band" x1="${f(hand[0])}" y1="${f(hand[1])}" x2="${a[0]}" y2="${a[1]}"/>`; }
      else if (pr==='plate') { const ft = s.l1[1]; props += `<line class="prl" style="stroke-width:4" x1="${f(ft[0]-7)}" y1="${f(ft[1]-9)}" x2="${f(ft[0]+9)}" y2="${f(ft[1]+7)}"/>`; }
      else if (pr==='cable') props += `<line class="band" x1="${f(hand[0])}" y1="${f(hand[1])}" x2="${f(hand[0])}" y2="-14"/><rect class="wt" x="${f(hand[0]-16)}" y="${f(hand[1]-1.5)}" width="32" height="3" rx="1.5"/>`;
      else if (PROPS[pr]) props = PROPS[pr] + props;
    }
    return props.replace(/^/, '') +
      limb(s.hip, s.l2, 'lmb far') + foot(s.l2, p.fa) +
      limb(s.sh, s.a2, 'lmb far') +
      torso + `<circle class="hd" cx="${f(s.head[0])}" cy="${f(s.head[1])}" r="${LEN.HEAD}"/>` +
      `<path class="band-h" d="M${f(s.head[0]-6)},${f(s.head[1]-2)} L${f(s.head[0]+6)},${f(s.head[1]-2)}"/>` +
      limb(s.hip, s.l1, 'lmb') + foot(s.l1, p.fa) +
      limb(s.sh, s.a1, 'lmb');
  }
  function drawFront(p, an){
    const y0 = p.y || 0, hy = 52 + y0, shy = 24 + y0, ls = p.ls ?? 1;
    let out = '', hands = [];
    for (const s of [-1, 1]){
      const sh = [60 + 10*s, shy], d1 = dir(p.a), el = [sh[0] + s*d1[0]*LEN.UA*ls, sh[1] + d1[1]*LEN.UA], d2 = dir(p.a + (p.e||0)), hd = [el[0] + s*d2[0]*LEN.FA*ls, el[1] + d2[1]*LEN.FA];
      hands.push(hd);
      out += `<polyline class="lmb" points="${f(sh[0])},${f(sh[1])} ${f(el[0])},${f(el[1])} ${f(hd[0])},${f(hd[1])}"/>`;
      const hp = [60 + 6*s, hy], dl = dir(p.lg || 2), kn = [hp[0] + s*dl[0]*LEN.TH, hp[1] + dl[1]*LEN.TH], ft = [kn[0] + s*dl[0]*LEN.SH, kn[1] + dl[1]*LEN.SH];
      out += `<polyline class="lmb" points="${f(hp[0])},${f(hp[1])} ${f(kn[0])},${f(kn[1])} ${f(ft[0])},${f(ft[1])}"/><line class="ft" x1="${f(ft[0])}" y1="${f(ft[1])}" x2="${f(ft[0]+s*5)}" y2="${f(ft[1])}"/>`;
    }
    let props = '';
    if ((an.props||[]).includes('db')) props += hands.map(h=>`<rect class="wt" x="${f(h[0]-2.5)}" y="${f(h[1]-5)}" width="5" height="10" rx="1.5"/>`).join('');
    if ((an.props||[]).includes('bandf')) props += `<line class="band" x1="${f(hands[0][0])}" y1="${f(hands[0][1])}" x2="${f(hands[1][0])}" y2="${f(hands[1][1])}"/>`;
    return out + `<path class="bd" d="M50 ${shy} L70 ${shy} L66 ${hy} L54 ${hy}Z" fill="currentColor"/><circle class="hd" cx="60" cy="${f(shy-12)}" r="${LEN.HEAD}"/><path class="band-h" d="M54 ${f(shy-14)} L66 ${f(shy-14)}"/>` + props;
  }
  function frame(animId, k){ // k in [0, n) continuous
    const an = A[animId]; if (!an) return '';
    const K = an.k, n = K.length; k = ((k % n) + n) % n; const i = Math.floor(k) % n, j = (i+1) % n, t = k - Math.floor(k);
    const e = t < .5 ? 2*t*t : 1 - Math.pow(-2*t+2, 2)/2;
    const p = mix(K[i], K[j], e);
    return an.view === 'front' ? drawFront(p, an) : drawSide(p, an);
  }
  const svgWrap = inner => `<svg class="fig" viewBox="0 -14 120 122" aria-hidden="true"><line class="floor" x1="0" y1="100.5" x2="120" y2="100.5"/>${inner}</svg>`;

  // Animated player. Returns controller.
  function player(el, animId){
    const an = A[animId]; if (!an){ el.innerHTML = '<p class="muted">Animation not available.</p>'; return {stop(){}}; }
    const n = an.k.length, ms = an.ms || 1100, frames = 6;
    el.innerHTML = `<div class="anim-stage">${svgWrap(frame(animId,0))}</div><div class="anim-frames" aria-hidden="true">${Array.from({length:frames},(_, i)=>`<span></span>`).join('')}</div>`;
    const stage = el.querySelector('.anim-stage'), dots = el.querySelectorAll('.anim-frames span');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf, t0 = performance.now(), paused = false, pAt = 0, speed = 1;
    const total = ms * n * (n === 2 ? 1 : 1);
    function tick(now){
      const el2 = Math.max(0, paused ? pAt : (now - t0) * speed);
      const k = (el2 / ms) % n;
      // for 2-key anims: go A->B->A (n=2 covers it via wrap)
      stage.innerHTML = svgWrap(frame(animId, k));
      const fi = Math.floor(((el2 % total) / total) * frames);
      dots.forEach((d, i) => d.classList.toggle('on', i === fi));
      raf = requestAnimationFrame(tick);
    }
    if (!reduce) raf = requestAnimationFrame(tick); else { stage.innerHTML = svgWrap(frame(animId, .5)); }
    return {
      stop(){ cancelAnimationFrame(raf); },
      toggle(){ if (paused){ t0 = performance.now() - pAt/speed; paused = false; } else { pAt = (performance.now()-t0)*speed; paused = true; } return paused; },
      slow(){ const cur = (performance.now()-t0)*speed; speed = speed === 1 ? .45 : 1; t0 = performance.now() - cur/speed; return speed; }
    };
  }
  const still = (animId, k=0.5) => svgWrap(frame(animId, k));

  /* ---------------- Muscle map ---------------- */
  // Each muscle: list of shapes for the left side (mirrored automatically) on front (F) or back (B) figure.
  const M = {
    F:{
      traps:['P 43,29 36,35 44,35'],
      front_delts:['E 33,41 5.5 7.5'],
      side_delts:['E 27.5,44 3.6 8'],
      chest:['P 37,40 49,40 49,56 41,57 35,50'],
      biceps:['E 25.5,60 4.6 10'],
      forearms:['E 21.5,84 4.4 12 10'],
      abs:['R 44,59 5.4 9 1.5','R 44,69.5 5.4 9 1.5','R 44,80 5.4 10 1.5'],
      obliques:['P 36,60 42.5,60 42.5,92 38,86'],
      hip_flexors:['E 43,98 3.6 5 -20'],
      quads:['E 40,124 7.8 21 -3'],
      adductors:['E 47,114 2.8 12'],
      calves:['E 38.5,170 3.8 13']
    },
    B:{
      traps:['P 50,28 43,31 36,36 50,48'],
      rear_delts:['E 31,42 6 7'],
      upper_back:['P 40,40 49,46 49,60 41,56'],
      lats:['P 35,48 41,57 49,62 46,82 38,72'],
      triceps:['E 25,61 4.8 10'],
      forearms:['E 21.5,84 4.4 12 10'],
      lower_back:['R 45,66 4.4 26 2'],
      glutes:['E 42.5,104 7.5 9'],
      hamstrings:['E 41,132 7 19 -3'],
      adductors:['E 47.5,118 2.5 10'],
      calves:['E 39.5,168 5.5 14']
    }
  };
  function shape(s, mirror){
    const [k, ...rest] = s.split(' ');
    const mx = x => mirror ? 100 - x : x;
    if (k === 'E'){ const [c, rx, ry, rot=0] = rest; const [cx, cy] = c.split(',').map(Number); return `<ellipse cx="${mx(cx)}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${mirror?-rot:rot} ${mx(cx)} ${cy})"/>`; }
    if (k === 'P') return `<polygon points="${rest.map(p=>{const [x,y]=p.split(',').map(Number);return mx(x)+','+y;}).join(' ')}"/>`;
    if (k === 'R'){ const [c, w, h, r] = rest; const [x, y] = c.split(',').map(Number); return `<rect x="${mirror ? 100 - x - Number(w) : x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`; }
    return '';
  }
  const SIL = `<g class="sil"><ellipse cx="50" cy="15" rx="9.5" ry="11.5"/><rect x="45" y="24" width="10" height="8" rx="2"/>
    <path d="M37 31h26l8 9-2 19-5 38-3 4H39l-3-4-5-38-2-19z"/>
    <path d="M29 36c-5 2-7 8-7 14l-2 22-4 28 5 1 6-28 4-20z"/><path d="M71 36c5 2 7 8 7 14l2 22 4 28-5 1-6-28-4-20z"/>
    <circle cx="16" cy="104" r="4"/><circle cx="84" cy="104" r="4"/>
    <path d="M38 98h11l-1 48-2 50h-7l-3-50z"/><path d="M62 98H51l1 48 2 50h7l3-50z"/>
    <path d="M39 196h8v5h-10z"/><path d="M61 196h-8v5h10z"/></g>`;
  function muscleMap(ex){
    const lvl = {};
    (ex.u||[]).forEach(m => lvl[m] = 'mu');
    (ex.s||[]).forEach(m => lvl[m] = 'ms');
    (ex.p||[]).forEach(m => lvl[m] = 'mp');
    const fig = (side, ox) => {
      let g = `<g transform="translate(${ox} 4)">${SIL}`;
      for (const [m, shapes] of Object.entries(M[side])) {
        const cls = lvl[m] || 'mn';
        g += `<g class="${cls}" data-m="${m}">${shapes.map(s=>shape(s,false)+shape(s,true)).join('')}</g>`;
      }
      return g + `<text x="50" y="216" text-anchor="middle" class="mm-label">${side==='F'?'FRONT':'BACK'}</text></g>`;
    };
    return `<svg class="mmap" viewBox="0 0 215 226" role="img" aria-label="Muscle map for ${ex.n}">
      <defs><pattern id="mm-stripe" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="#3a3a46"/><rect width="2" height="4" fill="#D8C39A"/></pattern></defs>
      ${fig('F', 2)}${fig('B', 113)}</svg>`;
  }

  /* ---------------- Rank badge ---------------- */
  function badge(i, size=40, locked=false){
    const col = locked ? '#3a3a46' : ['#b49a6c','#c9ccd4','#7fae5a','#4fb3aa','#8B1E24','#d84315','#4aa8ff','#E5B341'][i];
    return `<svg width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2l15 8v13c0 8-7 13-15 15C12 36 5 31 5 23V10z" fill="#101014" stroke="${col}" stroke-width="2.5"/><text x="20" y="25" text-anchor="middle" font-family="Teko, sans-serif" font-size="16" font-weight="700" fill="${col}">${i+1}</text></svg>`;
  }

  return { icon, logo, character, player, still, muscleMap, badge, A };
})();
