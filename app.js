{
const $ = i => document.getElementById(i), ITEMS = window.HEART_ITEMS, by = new Map(ITEMS.map(x => [x.k, x]));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
let E = null; try { E = window.HeartEngine($('gl')); } catch (e) { console.error(e); }
if (!E) $('wait').textContent = 'This browser could not start 3D graphics (WebGL2). Turn on hardware acceleration or try another browser.';
else start();

function start() {
const { S, F, dot, add } = E;
let sel = null, scene = 'whole', view = 'Anterior', labelsOn = true, cut = null, playing = false, tm = 0, rate = 75, quiz = null, dirty = true, drag = null, settle = 0, fly = null, tab = 'parts', beating = false;
const touch = () => { dirty = true; };

// ---------- colours for the 17 segments: base, mid and apical rings share hues round the wall
const AHA = ['#d8574b', '#e08a3c', '#d9b93a', '#4f9d76', '#3e86b8', '#8a63b5', '#e78a80', '#eeb27a', '#e8d27a', '#8cc4a6', '#83b5d6', '#b598d2', '#f1b7b0', '#f0dfa6', '#b9dcc9', '#b8cfe6', '#f4ece6'];
const lin = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255); S.aha = AHA.flatMap(lin);

// ---------- landmarks on the surface (cm, model space), shown as labels only when not hidden behind something
const MARKS = window.HEART_MARKS || [
  { n: 'Apex of the heart', p: [4.47, -4.79, 4.02], d: 'Formed by the left ventricle. The apex beat is normally felt in the left fifth intercostal space near the midclavicular line.' },
  { n: 'Right auricle', p: [-2.23, 2.53, 2.51], d: 'Ear-shaped pouch of the right atrium that overlaps the root of the aorta. Pacing leads are often fixed here.' },
  { n: 'Left auricle', p: [3.43, 1.96, 0.59], d: 'Finger-like pouch of the left atrium beside the pulmonary trunk, also called the left atrial appendage. It is the usual site of clot in atrial fibrillation.' },
  { n: 'Infundibulum', p: [0.12, 1.76, 3.91], d: 'The smooth, funnel-shaped outlet of the right ventricle, also called the conus arteriosus or right ventricular outflow tract. It leads up to the pulmonary valve.' }
];

// ---------- camera
const VIEWS = { Anterior: [-5, 4], Left: [90, 5], Posterior: [180, 5], Right: [-90, 5], Inferior: [5, -80], Superior: [0, 80], 'RAO 30°': [-30, 0], 'LAO 45°': [45, 0], 'LAO cranial': [45, 25] };
const toView = n => { const l = Math.hypot(...n); return { az: Math.atan2(n[0], n[2]) * 180 / Math.PI, el: Math.asin(n[1] / l) * 180 / Math.PI }; };
function go(to, quick) {
  const c = S.cam, a = { az: c.az, el: c.el, dist: c.dist, px: c.pan[0], py: c.pan[1] }, b = { az: to.az ?? c.az, el: to.el ?? c.el, dist: to.dist ?? c.dist, px: to.pan?.[0] ?? c.pan[0], py: to.pan?.[1] ?? c.pan[1] };
  b.az = a.az + ((b.az - a.az + 540) % 360 + 360) % 360 - 180; fly = still || quick ? { a, b, t: 1, s: 1 } : { a, b, t: 0, s: 0 }; clearLabels(); touch();
}
function setView(n) { view = n; go({ az: VIEWS[n][0], el: VIEWS[n][1] }); marks(); }

// ---------- scenes
const G = g => ITEMS.filter(x => x.g === g).map(x => x.k), WALLS = ['lv', 'rv', 'ivs', 'la', 'ra'];
const base = [...G('chambers'), ...G('valves'), ...G('papillary'), ...G('arteries'), ...G('veins'), ...G('great')];
const SEMI = ['avl', 'avr', 'avn', 'pvl', 'pvr', 'pvp'];
const SCENES = {
  whole: { n: 'Whole heart', show: base, cam: { az: -5, el: 4, dist: 50, pan: [0, -.45] } },
  coronary: { n: 'Coronary arteries', show: [...WALLS, 'aao', ...G('arteries')], ghost: WALLS, cam: { az: 20, el: 8, dist: 38, pan: [-.2, 2.2] } },
  venous: { n: 'Cardiac veins', show: [...WALLS, ...G('veins')], ghost: WALLS, cam: { az: 160, el: -15, dist: 38, pan: [.2, 2.3] } },
  valves: { n: 'Valves and chordae', show: [...WALLS, ...G('valves'), ...G('papillary')], ghost: WALLS, cam: { az: -8, el: 8, dist: 37, pan: [-.4, 2.3] } },
  top: { n: 'Valves from above', show: ['lv', 'rv', 'ivs', ...G('valves'), ...G('papillary'), ...G('arteries')], cam: { ...toView(F.axis), dist: 32, pan: [0, 1.4] } },
  pools: { n: 'Blood pools', show: [...G('blood'), 'aao', 'arch', 'pt', 'lpa', 'rpa', 'svc', 'ivc', 'lspv', 'lipv', 'rspv', 'ripv', ...WALLS], ghost: WALLS, cam: { az: -5, el: 5, dist: 42, pan: [0, 0] } },
  conduction: { n: 'Conduction system', show: [...WALLS, 'cond', ...G('papillary')], ghost: WALLS, cam: { az: -8, el: 5, dist: 38, pan: [-.3, 2.2] } },
  // used when an item or the quiz asks for them
  semilunar: { show: ['lv', 'rv', 'ivs', ...G('valves'), ...G('arteries')], cam: { dist: 32, pan: [0, 1] } },
  septals: { show: [...WALLS, 'lad', 'sept', 'diag', 'lm', 'pda'], ghost: WALLS, cam: { dist: 34, pan: [-.4, 2.6] } },
  ch4: { show: base, cut: 'ch4', cam: {} }
};
function setScene(k, cam = {}, quick) {
  const s = SCENES[k]; scene = k; for (const i of ITEMS) { S.show[i.k] = s.show.includes(i.k); S.ghost[i.k] = !!s.ghost?.includes(i.k); }
  if (s.cut) setCut(s.cut, quick); else { if (cut) setCut(null); go({ ...s.cam, ...cam }, quick); }
  view = k === 'whole' && cam.az == null ? 'Anterior' : null; marks(); list(); touch();
}

// ---------- cuts
const x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
let n3 = unit(x(F.axis, add(F.avc, F.apex, -1))); if (n3[0] < 0) n3 = n3.map(v => -v);
const PL = {
  ch4: { n: 'Four-chamber', v: F.ant, o: F.apex, d: 'Contains the long axis of the left ventricle and both atrioventricular valves. Both atria and ventricles are open; compare the thick left wall with the thin right wall.' },
  ch2: { n: 'Two-chamber', v: F.sd.map(v => -v), o: F.apex, d: 'Shows the left atrium and left ventricle only, with the anterior and inferior walls.' },
  ch3: { n: 'Three-chamber', v: n3, o: F.apex, d: 'The parasternal long-axis plane of echocardiography: left atrium, mitral valve, left ventricle and the outflow tract to the aortic valve.' },
  sax: { n: 'Short axis', v: F.axis.map(v => -v), o: add(F.apex, F.axis, F.len * .5), d: 'Seen from the apex, as in MRI and echo. The left ventricle is round and the right ventricle wraps round it. Move the plane from base to apex.' },
  cor: { n: 'Coronal', v: [0, 0, 1], o: [0, 0, .4], d: 'A frontal slice through the body, seen from the front.' },
  tra: { n: 'Transverse', v: [0, -1, 0], o: [0, -1.4, 0], d: 'A CT-style slice seen from below: the patient’s right is on the left of the picture and the front is at the top.' }
};
function setCut(k, quick) {
  if (!k) { cut = null; S.plane = null; $('cutctl').hidden = true; }
  else { cut = { k, f: 1, off: 0 }; $('off').value = 0; $('cutctl').hidden = false; $('cutnote').textContent = PL[k].d; plane(); aim(quick); }
  cuts(); clearLabels(); touch();
}
function plane() { const p = PL[cut.k], n = p.v.map(v => v * cut.f); S.plane = { n, d: dot(p.o, n) + cut.off * cut.f }; $('offv').textContent = (cut.off > 0 ? '+' : '') + (cut.off * 10).toFixed(0) + ' mm'; touch(); }
function aim(quick) { go({ ...toView(S.plane.n), dist: 42, pan: [0, .2] }, quick); view = null; marks(); }
function cuts() { $('planes').innerHTML = Object.entries(PL).map(([k, p]) => `<button data-p="${k}" aria-pressed="${cut?.k === k}">${p.n}</button>`).join(''); }
$('planes').onclick = e => { const k = e.target.dataset.p; if (!k) return; if (Object.keys(SCENES).some(s => s === scene && SCENES[s].ghost)) setScene('whole', {}, true); setCut(k); };
$('off').oninput = e => { cut.off = e.target.value / 10; plane(); clearLabels(); bump(); };
$('flip').onclick = () => { cut.f *= -1; plane(); aim(); }; $('nocut').onclick = () => { setCut(null); setView('Anterior'); };

// ---------- buttons on the stage
$('scenes').innerHTML = Object.entries(SCENES).filter(s => s[1].n).map(([k, s]) => `<button data-s="${k}">${s.n}</button>`).join('');
$('views').innerHTML = Object.keys(VIEWS).map(v => `<button data-v="${v}">${v}</button>`).join('');
function marks() { for (const b of $('scenes').children) b.setAttribute('aria-pressed', b.dataset.s === scene && !cut); for (const b of $('views').children) b.setAttribute('aria-pressed', b.dataset.v === view); }
$('scenes').onclick = e => { const k = e.target.dataset.s; if (k) { stopQuiz(); select(null); setScene(k); } };
$('views').onclick = e => { const v = e.target.dataset.v; if (v) setView(v); };
const zoom = f => { S.cam.dist = Math.max(17, Math.min(75, S.cam.dist * f)); clearLabels(); bump(); touch(); };
$('zin').onclick = () => zoom(.84); $('zout').onclick = () => zoom(1.19);
$('lab').onclick = () => { labelsOn = !labelsOn; $('lab').setAttribute('aria-pressed', labelsOn); clearLabels(); bump(); };

// ---------- selecting
function select(k, move) {
  sel = k; S.hi = k; const it = by.get(k);
  if (it && move && !quiz) { const vis = S.show[k] && !S.ghost[k] && count(k) > 60; if (!vis || move === 2) setScene(it.s, it.v ? { az: it.v[0], el: it.v[1] } : {}); }
  if (it && !S.show[k]) { S.show[k] = true; }
  info(); list(true); touch(); bump();
}
function count(k) { if (fly || dirty) E.render(); const m = E.idmap(), id = E.idOf[k]; let c = 0; if (m) for (let i = 0; i < m.b.length; i += 4) if (m.b[i] === id) c++; return c; }
function info(mark) {
  const it = mark || by.get(sel), el = $('info');
  if (quiz && !quiz.done) { el.hidden = true; return; } el.hidden = false;
  if (!it) { el.innerHTML = '<h2>Click any part of the heart</h2><p>Drag to turn it, scroll or pinch to zoom. You see it as if facing the patient, so the patient’s left is on your right.</p><p class="x">The shape is one real adult heart from the scan-based BodyParts3D model, with the valves, chordae and full coronary tree modelled separately.</p>'; return; }
  el.innerHTML = `<h2>${esc(it.n)}</h2>${it.l ? `<i lang="la">${esc(it.l)}</i>` : ''}<p>${esc(it.d)}</p>${it.x ? `<p class="x">${esc(it.x)}</p>` : ''}` + (mark ? '' : `<div class="row"><button data-a="solo">Isolate</button><button data-a="ghost" aria-pressed="${!!S.ghost[it.k]}">Transparent</button><button data-a="hide">Hide</button></div>`);
}
$('info').onclick = e => {
  const a = e.target.dataset.a; if (!a) return;
  if (a === 'solo') { for (const i of ITEMS) { S.show[i.k] = i.k === sel; S.ghost[i.k] = false; } setCut(null); scene = null; marks(); }
  if (a === 'hide') { S.show[sel] = false; const k = sel; sel = S.hi = null; scene = null; marks(); }
  if (a === 'ghost') S.ghost[sel] = !S.ghost[sel];
  info(); list(); clearLabels(); bump(); touch();
};

// ---------- structure list
function list(scroll) {
  const q = $('q').value.trim().toLowerCase();
  $('list').innerHTML = window.HEART_GROUPS.map(([g, n]) => {
    const r = ITEMS.filter(i => i.g === g && (!q || (i.n + ' ' + i.l).toLowerCase().includes(q))); if (!r.length) return '';
    const any = r.some(i => S.show[i.k]);
    return `<h3><span>${n}</span><button data-g="${g}">${any ? 'Hide' : 'Show'}</button></h3>` + r.map(i => `<div class="${sel === i.k ? 'on' : ''}" data-k="${i.k}"><input type="checkbox" id="c-${i.k}" style="--c:${i.c}" ${S.show[i.k] ? 'checked' : ''} aria-label="Show ${esc(i.n)}"><button data-n>${esc(i.n)}</button><button class="g" aria-pressed="${!!S.ghost[i.k]}" aria-label="Make ${esc(i.n)} transparent">See through</button></div>`).join('');
  }).join('') || '<p>No structure matches that search. Try a shorter word, such as “mitral” or “vein”.</p>';
}
$('q').oninput = () => list();
$('list').onclick = e => {
  const g = e.target.dataset.g, k = e.target.closest('div')?.dataset.k;
  if (g) { const r = ITEMS.filter(i => i.g === g), any = e.target.textContent === 'Hide'; for (const i of r) { S.show[i.k] = !any; } scene = null; marks(); }
  else if (!k) return; else if (e.target.type === 'checkbox') { S.show[k] = e.target.checked; scene = null; marks(); }
  else if (e.target.classList.contains('g')) { S.ghost[k] = !S.ghost[k]; if (S.ghost[k]) S.show[k] = true; }
  else { select(k, 2); return; }
  const id = document.activeElement?.id; list(); if (id) $(id)?.focus(); info(); clearLabels(); bump(); touch();
};
$('all').onclick = () => { $('q').value = ''; select(null); setScene('whole'); };
$('paint').onchange = e => {
  S.mode = +e.target.value; const L = $('legend'); L.hidden = !S.mode; touch();
  if (S.mode) { for (const k of ['lv', 'rv', 'ivs']) { S.show[k] = true; S.ghost[k] = false; } list(); }
  if (S.mode === 1) L.innerHTML = [['#e2503f', 'Left anterior descending'], ['#3d83c4', 'Circumflex'], ['#eab22e', 'Right coronary']].map(([c, n]) => `<p><i style="background:${c}"></i>${n}</p>`).join('');
  if (S.mode === 2) L.innerHTML = bull();
};
function bull() { // bullseye: anterior at the top, septum on the left
  const P = (r, a) => [100 + r * Math.cos(a), 100 - r * Math.sin(a)].map(v => v.toFixed(1)).join(), rad = d => d * Math.PI / 180; let s = '';
  const ring = (r0, r1, n, first, a0) => { for (let i = 0; i < n; i++) { const w = 360 / n, a = rad(a0 + i * w), b = rad(a0 + (i + 1) * w), m = (a + b) / 2, k = first + i; s += `<path d="M${P(r0, a)}A${r0},${r0} 0 0 0 ${P(r0, b)}L${P(r1, b)}A${r1},${r1} 0 0 1 ${P(r1, a)}Z" fill="${AHA[k - 1]}" stroke="#fff"/><text x="${P((r0 + r1) / 2, m).split(',')[0]}" y="${P((r0 + r1) / 2, m).split(',')[1]}">${k}</text>`; } };
  ring(74, 98, 6, 1, 60); ring(48, 74, 6, 7, 60); ring(20, 48, 4, 13, 45);
  return `<svg viewBox="0 0 200 200" role="img" aria-label="AHA 17-segment bullseye" font-size="13" text-anchor="middle" dominant-baseline="central" fill="#2a0c12">${s}<circle cx="100" cy="100" r="20" fill="${AHA[16]}" stroke="#fff"/><text x="100" y="100">17</text></svg><p>Anterior wall at the top, septum on the left</p>`;
}

// ---------- pointer and keys
const cv = $('gl'), ptr = new Map(); let moved = 0, pinch = 0;
cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 1) moved = 0; else moved = 99; pinch = 0; fly = null; $('tip').hidden = true; };
cv.onpointermove = e => {
  const p = ptr.get(e.pointerId);
  if (!p) { if (!playing && !quiz && e.pointerType === 'mouse' && !fly && !dirty) hover(e); return; }
  const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy);
  if (ptr.size === 2) { const o = [...ptr].find(q => q[0] !== e.pointerId)[1], d = Math.hypot(e.clientX - o[0], e.clientY - o[1]); if (pinch) zoom(pinch / d); pinch = d; pan(dx / 2, dy / 2); }
  else if (moved > 4) { if (e.shiftKey || e.buttons & 6) pan(dx, dy); else { S.cam.az -= dx * .4; S.cam.el = Math.max(-89, Math.min(89, S.cam.el + dy * .4)); } if (view) { view = null; marks(); } }
  ptr.set(e.pointerId, [e.clientX, e.clientY]); if (moved > 4) { clearLabels(); bump(); touch(); }
};
const pan = (dx, dy) => { const k = S.cam.dist / cv.clientHeight * .43; S.cam.pan = [S.cam.pan[0] + dx * k, S.cam.pan[1] - dy * k]; };
cv.onpointerup = cv.onpointercancel = e => { ptr.delete(e.pointerId); pinch = 0; if (e.type === 'pointerup' && moved <= 4) { const r = cv.getBoundingClientRect(); if (dirty) { E.render(); } const h = E.idmap()?.at(e.clientX - r.left, e.clientY - r.top); if (quiz && !quiz.done) answer(h?.k); else if (h) select(h.k); else select(null); } };
cv.oncontextmenu = e => e.preventDefault(); cv.onpointerleave = () => $('tip').hidden = true;
cv.addEventListener('wheel', e => { e.preventDefault(); fly = null; zoom(Math.exp(e.deltaY * .0012)); }, { passive: false });
cv.onkeydown = e => { const m = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[e.key]; if (m) { S.cam.az += m[0]; S.cam.el = Math.max(-89, Math.min(89, S.cam.el + m[1])); clearLabels(); bump(); touch(); } else if (e.key === '+' || e.key === '=') zoom(.9); else if (e.key === '-') zoom(1.1); else if (e.key === 'Escape') select(null); else return; e.preventDefault(); };
function hover(e) { const r = cv.getBoundingClientRect(), X = e.clientX - r.left, Y = e.clientY - r.top, h = E.idmap()?.at(X, Y), t = $('tip'); t.hidden = !h; if (h) { t.textContent = by.get(h.k).n; t.style.left = Math.min(X, r.width - t.offsetWidth - 20) + 'px'; t.style.top = Y + 'px'; } }

const SHORT = { pm1: 'Papillary muscle, septal side', pm2: 'Papillary muscle, lateral side', pra: 'Anterior papillary muscle', prp: 'Posterior papillary muscle', prs: 'Septal papillary muscle', mva: 'Mitral, anterior leaflet', mvp: 'Mitral, posterior leaflet', tva: 'Tricuspid, anterior leaflet', tvp: 'Tricuspid, posterior leaflet', tvs: 'Tricuspid, septal leaflet', avl: 'Aortic, left cusp', avr: 'Aortic, right cusp', avn: 'Aortic, non-coronary cusp', pvl: 'Pulmonary, left cusp', pvr: 'Pulmonary, right cusp', pvp: 'Pulmonary, posterior cusp', lad: 'Left anterior descending', ladrv: 'Right ventricular branches', lm: 'Left main coronary', pda: 'Posterior descending' };
// ---------- labels: found from what is really visible in the picture
function clearLabels() { if ($('labels').firstChild) { $('labels').textContent = ''; $('leads').textContent = ''; } }
const bump = () => { settle = performance.now() + 160; };
function label() {
  settle = 0; clearLabels(); if (!labelsOn || playing || fly || quiz && !quiz.done) return; const m = E.idmap(); if (!m) return;
  const W = m.W, H = m.H, st = {}; let x0 = W, x1 = 0;
  for (let y = 0; y < H; y += 2) for (let X = 0; X < W; X += 2) { const id = m.b[(y * W + X) * 4]; if (id) { const s = st[id] ??= [0, 0, 0]; s[0]++; s[1] += X; s[2] += y; if (X < x0) x0 = X; if (X > x1) x1 = X; } }
  for (const id in st) { const s = st[id]; s[1] /= s[0]; s[2] /= s[0]; s[3] = 1e9; }
  for (let y = 0; y < H; y += 2) for (let X = 0; X < W; X += 2) { const id = m.b[(y * W + X) * 4]; if (id) { const s = st[id], d = (X - s[1]) ** 2 + (y - s[2]) ** 2; if (d < s[3]) { s[3] = d; s[4] = X; s[5] = H - 1 - y; } } }
  const top = 66, bot = 122, small = W < 560, fs = small ? 13 : 15, cap = Math.max(3, Math.min(small ? 5 : 12, Math.floor((H - top - bot) / 30)));
  let L = Object.entries(st).filter(([id, s]) => s[0] > 36).map(([id, s]) => { const it = by.get(E.keyOf[id]); return { k: it.k, n: SHORT[it.k] || it.n, x: s[4], y: s[5], w: it.p + Math.min(3, Math.log10(s[0])) + (sel === it.k ? 99 : 0) }; });
  for (const q of MARKS) { const p = E.project(q.p), h = m.at(p[0], p[1]); if (h && Math.abs(h.z - p[2]) < .012 && (!cut || dot(q.p, S.plane.n) < S.plane.d)) L.push({ mark: q, n: q.n, x: p[0], y: p[1], w: 9.4 }); }
  L.sort((a, b) => b.w - a.w); const mid = (x0 + x1) / 2, side = [[], []];
  for (const l of L) { const a = l.x < mid ? 0 : 1; if (side[a].length < cap) side[a].push(l); else if (side[1 - a].length < cap && Math.abs(l.x - mid) < (x1 - x0) * .15) side[1 - a].push(l); }
  let svg = ''; const cx = document.createElement('canvas').getContext('2d'); cx.font = `500 ${fs}px "Alegreya Sans",sans-serif`;
  side.forEach((A, a) => {
    A.sort((p, q) => p.y - q.y); const gap = fs + 9, n = A.length; let y = top; for (const l of A) { l.t = Math.max(y, l.y); y = l.t + gap; } y = H - bot; for (let i = n - 1; i >= 0; i--) { A[i].t = Math.min(A[i].t, y); y = A[i].t - gap; }
    for (const l of A) {
      const tw = cx.measureText(l.n).width + 10, room = W / 2 - 24; let bx = a ? Math.min(W - 10, Math.max(x1 + 26 + tw, W * .5 + tw)) : Math.max(10, Math.min(x0 - 26 - tw, W * .5 - tw)); if (tw > room) l.n = l.n.split(',')[0];
      const b = document.createElement('button'); b.className = (a ? 'r' : 'l') + (l.k && l.k === sel ? ' on' : ''); b.textContent = l.n; b.style.left = bx + 'px'; b.style.top = l.t + 'px'; b.onclick = () => { if (l.mark) { select(null); info(l.mark); } else select(l.k); }; $('labels').append(b);
      const w = b.offsetWidth, ex = a ? bx - w - 2 : bx + w + 2; svg += `<path d="M${ex},${l.t}L${ex + (a ? -10 : 10)},${l.t}L${l.x},${l.y}" fill="none"/><circle cx="${l.x}" cy="${l.y}" r="2.4" stroke="none"/>`;
    }
  }); $('leads').innerHTML = svg;
}

// ---------- heartbeat, times in ms at 75 beats per minute
const at = (c, t) => { for (let i = 1; i < c.length; i++) if (t <= c[i][0]) { const [a, v] = c[i - 1], [b, w] = c[i], u = (t - a) / (b - a); return v + (w - v) * u * u * (3 - 2 * u); } return c.at(-1)[1]; };
const VOL = [[0, 112], [60, 112], [180, 120], [250, 120], [340, 78], [430, 57], [510, 50], [590, 50], [650, 84], [705, 105], [800, 112]];
const LVP = [[0, 7], [120, 11], [200, 10], [250, 80], [350, 119], [400, 120], [470, 107], [510, 94], [550, 36], [592, 6], [640, 4], [800, 7]];
const AOP = [[0, 84], [250, 80], [352, 117], [404, 118], [505, 97], [522, 92], [548, 97], [800, 84]];
const ga = (t, m, s, a) => a * Math.exp(-(((t - m) / s) ** 2)), ecg = t => ga(t, 50, 24, .16) + ga(t, 172, 7, -.12) + ga(t, 190, 9, 1) + ga(t, 210, 8, -.24) + ga(t, 440, 46, .3);
const PH = [[0, 'Diastasis', 'Filling has almost stopped. The mitral and tricuspid valves are still open. The P wave is starting.'], [60, 'Atrial contraction', 'The atria contract and add the last part of ventricular filling, about a fifth at rest. This is lost in atrial fibrillation.'], [200, 'Isovolumetric contraction', 'The ventricles contract. The mitral and tricuspid valves close (first heart sound). All four valves are shut, so volume is fixed while pressure climbs.'], [250, 'Rapid ejection', 'Left ventricular pressure passes aortic pressure and the aortic and pulmonary valves open. Volume falls quickly.'], [360, 'Reduced ejection', 'Flow slows as the ventricles begin to repolarise, seen as the T wave.'], [510, 'Isovolumetric relaxation', 'The aortic and pulmonary valves close (second heart sound). All valves are shut again while pressure falls.'], [590, 'Rapid filling', 'The mitral and tricuspid valves open and blood stored in the atria drops into the ventricles. A third heart sound falls here.'], [705, 'Diastasis', 'Filling slows to a trickle. This phase shortens most when the heart rate rises, which also shortens coronary flow time.']];
const step = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
function pose() {
  const v = (120 - at(VOL, tm)) / 70; S.beat = [v, step(60, 130, tm) * (1 - step(175, 260, tm)), 0, 0];
  S.morph = [step(192, 222, tm) * (1 - step(585, 615, tm)), step(248, 272, tm) * (1 - step(498, 520, tm))]; S.t = tm / 1000; beating = true; touch(); cursor();
}
let ph = -1; function cursor() {
  let i = 0; PH.forEach((p, j) => { if (tm >= p[0]) i = j; }); if (i !== ph) { ph = i; $('phase').textContent = PH[i][1]; $('phasenote').textContent = PH[i][2]; }
  $('time').value = tm; const c = $('cur'); if (c) { const X = 8 + tm / 800 * (cw - 16); c.setAttribute('x1', X); c.setAttribute('x2', X); }
}
let cw = 340; function chart() {
  const el = $('chart'); cw = el.clientWidth || cw; const X = t => 8 + t / 800 * (cw - 16), path = (f, y0, y1, lo, hi) => { let d = ''; for (let t = 0; t <= 800; t += 4) d += (t ? 'L' : 'M') + X(t).toFixed(1) + ',' + (y1 - (f(t) - lo) / (hi - lo) * (y1 - y0)).toFixed(1); return d; };
  let s = PH.slice(1, 7).map((p, i) => i % 2 ? '' : `<rect x="${X(p[0])}" y="0" width="${X(PH[i + 2][0]) - X(p[0])}" height="270" fill="#ffffff12"/>`).join('');
  s += `<g fill="none" stroke-width="2.2" stroke-linejoin="round"><path d="${path(ecg, 8, 58, -.25, 1)}" stroke="#fff3ef"/><path d="${path(t => at(AOP, t), 84, 172, 0, 125)}" stroke="#ff9d8a"/><path d="${path(t => at(LVP, t), 84, 172, 0, 125)}" stroke="#ffd98a"/><path d="${path(t => at(VOL, t), 200, 256, 40, 125)}" stroke="#7fe6dc"/></g>`;
  s += `<text x="${X(560)}" y="28">ECG</text><text x="${X(590)}" y="104">Aorta</text><text x="${X(610)}" y="164" style="fill:#ffd98a">Left ventricle</text><text x="${X(8)}" y="193" style="fill:#7fe6dc">Volume 120 → 50 ml</text><text x="${X(214)}" y="268" text-anchor="middle">S1</text><text x="${X(518)}" y="268" text-anchor="middle">S2</text><line id="cur" y1="0" y2="270" stroke="#fff" stroke-width="1.5"/>`;
  el.innerHTML = s; cursor();
}
const scrub = e => { const r = $('chart').getBoundingClientRect(); play(false); tm = Math.max(0, Math.min(799, (e.clientX - r.left - 8) / (r.width - 16) * 800)); pose(); clearLabels(); bump(); };
$('chart').onpointerdown = e => { $('chart').setPointerCapture(e.pointerId); scrub(e); }; $('chart').onpointermove = e => { if (e.buttons) scrub(e); };
$('time').oninput = e => { play(false); tm = +e.target.value; pose(); clearLabels(); bump(); };
$('rate').value = rate; $('rate').oninput = e => { rate = +e.target.value; $('ratev').textContent = rate + ' per minute'; };
function play(on) { playing = on; $('play').textContent = on ? 'Pause' : 'Play'; $('play2').setAttribute('aria-pressed', on); $('tip').hidden = true; clearLabels(); if (!on) bump(); touch(); }
function rest() { play(false); tm = 0; beating = false; S.beat = [0, 0, 0, 0]; S.morph = [0, 0]; S.t = -1; cursor(); touch(); }
$('play').onclick = () => play(!playing); $('play2').onclick = () => playing ? rest() : play(true); $('rest').onclick = rest;
document.querySelectorAll('[data-look]').forEach(b => b.onclick = () => { const k = b.dataset.look; stopQuiz(); select(null); if (PL[k]) { setScene('whole', {}, true); setCut(k); } else setScene(k); play(true); });

// ---------- quiz
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const short = i => i.n;
function quizHome() { $('quiz').innerHTML = `<h2>Test yourself</h2><p>Ten questions. In half you click a named structure on the heart; in half you name the one that is lit up. Labels are off while you answer.</p><label class="pick" for="qg">Topic<select id="qg"><option value="">Everything</option>${window.HEART_GROUPS.filter(g => !['conduction', 'blood'].includes(g[0])).map(g => `<option value="${g[0]}">${g[1]}</option>`).join('')}</select></label><button class="main" id="qs">Start quiz</button>`; $('qs').onclick = () => begin($('qg').value); }
function begin(g) { rest(); setCut(null); const pool = shuffle(ITEMS.filter(i => i.k !== 'cond' && i.g !== 'blood' && (g ? i.g === g : i.p >= 5))).slice(0, 10); quiz = { pool, i: 0, ok: 0, miss: [], g }; ask(); }
function ask() {
  const q = quiz, it = q.pool[q.i]; q.t = it; q.locked = false; select(null); setScene(it.s, it.v ? { az: it.v[0], el: it.v[1] } : {}, true); stepFly(1e9); E.render();
  const seen = count(it.k); q.find = q.i % 2 === 0 && seen > 150; if (!q.find) { S.hi = it.k; touch(); }
  const opts = q.find ? null : shuffle([it, ...shuffle(ITEMS.filter(o => o.g === it.g && o.k !== it.k)).slice(0, 3)]);
  $('quiz').innerHTML = `<p class="small">Question ${q.i + 1} of ${q.pool.length}. ${q.ok} right so far.</p><div class="bar"><b style="width:${q.i / q.pool.length * 100}%"></b></div><h2 style="margin-top:14px">${q.find ? 'Click the ' + esc(low(it.n)) : 'What is the highlighted structure?'}</h2><div class="grid" id="opts">${opts ? opts.map(o => `<button data-o="${o.k}">${esc(o.n)}</button>`).join('') : '<p>Turn and zoom the heart as you need, then click.</p>'}</div><div id="fb" aria-live="polite"></div>`;
  $('opts').onclick = e => { const o = e.target.dataset.o; if (o) answer(o); }; info(); clearLabels();
}
const low = n => /^(LAD|Left ventricular|Right)/.test(n) ? n[0].toLowerCase() + n.slice(1) : n[0].toLowerCase() + n.slice(1);
function answer(k) {
  const q = quiz; if (!q || q.locked || !k) return; q.locked = true; const it = q.t, ok = k === it.k; if (ok) q.ok++; else q.miss.push(it); S.hi = it.k; touch();
  for (const b of $('opts').querySelectorAll('button')) { b.disabled = true; if (b.dataset.o === it.k) b.className = 'good'; else if (b.dataset.o === k) b.className = 'bad'; }
  $('fb').innerHTML = `<h2>${ok ? 'Correct' : q.find ? 'Not quite. You clicked the ' + esc(low(by.get(k).n)) + '; the right one is now lit.' : 'Not quite. It is the ' + esc(low(it.n)) + '.'}</h2><p>${esc(it.d)}</p><button class="main" id="nx">${q.i + 1 < q.pool.length ? 'Next question' : 'See result'}</button>`;
  $('nx').onclick = () => { q.i++; q.i < q.pool.length ? ask() : done(); }; $('nx').focus({ preventScroll: true });
}
function done() {
  const q = quiz; q.done = true; select(null); setScene('whole');
  $('quiz').innerHTML = `<h2>${q.ok} of ${q.pool.length} right</h2>` + (q.miss.length ? `<p>Review what you missed:</p><div class="grid" id="rv">${q.miss.map(i => `<button data-r="${i.k}">${esc(i.n)}</button>`).join('')}</div>` : '<p>A clean sheet. Try another topic.</p>') + '<div class="row"><button class="main" id="ag">New quiz</button></div>';
  $('ag').onclick = () => { quiz = null; quizHome(); info(); }; if ($('rv')) $('rv').onclick = e => { const r = e.target.dataset.r; if (r) select(r, 2); };
}
function stopQuiz() { if (quiz) { quiz = null; S.hi = sel; quizHome(); info(); bump(); } }

// ---------- tabs, theme, loop
const TABS = ['parts', 'cut', 'beat', 'quiz'];
function show(t) { tab = t; for (const k of TABS) { $(k).hidden = k !== t; $('t-' + k).setAttribute('aria-selected', k === t); $('t-' + k).tabIndex = k === t ? 0 : -1; } if (t !== 'quiz') stopQuiz(); if (t === 'beat') chart(); }
for (const k of TABS) { $('t-' + k).onclick = () => show(k); $('t-' + k).onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = TABS[(TABS.indexOf(k) + d + 4) % 4]; show(n); $('t-' + n).focus(); } }; }
function theme() { const c = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g).map(Number); S.bg = c.slice(0, 3).map(v => v / 255); S.dark = c[0] < 128; touch(); }
const themeMo = new MutationObserver(theme); themeMo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);
const sizeRo = new ResizeObserver(() => { clearLabels(); bump(); touch(); if (tab === 'beat') chart(); }); sizeRo.observe($('stage'));
document.fonts?.ready.then(bump);
function stepFly(dt) { if (!fly) return; fly.t = Math.min(1, fly.t + dt / 750); const u = fly.t, e = u * u * (3 - 2 * u), { a, b } = fly, m = k => a[k] + (b[k] - a[k]) * e; Object.assign(S.cam, { az: m('az'), el: m('el'), dist: m('dist'), pan: [m('px'), m('py')] }); if (fly.t >= 1) { fly = null; bump(); } touch(); }
let last = performance.now(); function frame(now) {
  const dt = Math.min(60, now - last); last = now; stepFly(dt);
  if (playing) { tm = (tm + dt * rate / 75) % 800; pose(); }
  if (dirty) { dirty = false; E.render(); }
  if (settle && now > settle && !fly && !ptr.size) label();
  requestAnimationFrame(frame);
}
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); $('wait').hidden = false; $('wait').textContent = 'The graphics were interrupted. Reload the page to continue.'; });

quizHome(); cuts(); cursor(); theme();
const boot = d => { setScene(SCENES[d.scene] ? d.scene : 'whole', d.cam || {}, true); if (d.cut && PL[d.cut]) setCut(d.cut, true); if (by.has(d.sel)) select(d.sel); show(TABS.includes(d.tab) ? d.tab : 'parts'); info(); $('wait').hidden = true; requestAnimationFrame(frame); };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ scene, cam: { ...S.cam }, cut: cut?.k, sel, tab }));
if (hot?.ready) hot.ready(boot); else boot(hot?.data ?? {});
window.HEART = { E, S, setScene, setCut, setView, select, play, show, pose: t => { tm = t; pose(); } };
}
}
