"use strict";
/* The name that breaks. The tiles of the name can be knocked off, shaken off, thrown and put back.
   app.js draws the name and leaves the holes; this file owns everything that has come loose.
   All positions here are CSS pixels measured from the top left of the page. */
(() => {
const WORDS = {
  title: "The name that breaks",
  blurb: "Grab a letter and shake it, double-click it, or start with the tile that hangs loose. The little Arthur sweeps it up.",
};
const PULL = 2500, WAIT = 12000, SHOW = 3500, TURN = Math.PI / 8;   /* gravity px/s², time until it repairs itself (only if the site is built without the little Arthur), how long the pile stays at least, one hard step of spin */
/* where each letter sits in name.webp: first and last x, and the line */
const LETTERS = [[0, 266, 0], [266, 522, 0], [522, 730, 0], [730, 998, 0], [998, 1240, 0], [1240, 1800, 0], [0, 227, 1], [227, 475, 1], [475, 585, 1], [585, 850, 1], [850, 1081, 1], [1081, 1339, 1], [1339, 1590, 1], [1590, 1800, 1]], SPLIT = 270;
const LOOSE = [1451, 113];                                      /* the tile that is already hanging: end of the last r in Arthur */

const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.random() * a.length | 0];
let M, hero, ov, c, offs = [], live = false, seen = true;
let geo, cells, ink, pieces, hangs, lift, grab, over, pile, stills;
let raf = 0, last = 0, timer = 0, wob = 0, tap = 0, fixing = false, stale = [], hush = 0, toldAt = 0, told = true, whole = false, muteClick = false, said = false;
const quiet = () => Play.calm || Play.still;

/* ---------- measuring ---------- */
function measure() {
  const h = hero.getBoundingClientRect(), n = M.cv.getBoundingClientRect(), t = hero.querySelector(".who").parentNode.getBoundingClientRect(), r = document.querySelector(".reel .screen").getBoundingClientRect();
  const X = v => v - h.left, Y = v => v + scrollY, beside = t.left > n.right - 4, small = n.width < 600;
  geo = { w: Math.floor(h.width), top: Y(h.top), nx: X(n.left), ny: Y(n.top), nw: n.width, nh: n.height, ledge: Math.round(Y(r.top)), l: X(r.left), r: X(r.right), small,
    wall: beside ? X(t.left) - 10 : 0, wallTop: Y(t.top), cw: M.cell / M.d, ch: M.cell / M.d * 9 / 16, d: M.d };
  geo.h = Math.max(Math.ceil(geo.ledge + Math.min(260, r.height * .42)), innerHeight);      /* down to the bottom of the screen, so tiles come and go under its edge */
  geo.most = beside ? n.height * .62 : Math.max(12, geo.ledge - Y(t.bottom) - 24);      /* how high the pile may get; the rest goes over the edge */
  if (small) { geo.l = 0; geo.r = geo.w; }
  ov.style.top = -geo.top + "px"; ov.style.width = geo.w + "px"; ov.style.height = geo.h + "px";
  ov.width = geo.w * geo.d; ov.height = geo.h * geo.d;
  pile = new Float32Array(Math.ceil(geo.w / 6) + 1);
}
/* which cells carry ink, how much, and to which letter they belong; slivers travel with a neighbour */
function survey() {
  const { cols, rows, cell, cv } = M, ch = cell * 9 / 16, s = document.createElement("canvas"), w = s.width = cv.width, h = s.height = cv.height, n = cols * rows;
  const x = s.getContext("2d", { willReadFrequently: true }); x.drawImage(M.mask, 0, 0, w, h);
  const px = x.getImageData(0, 0, w, h).data, sum = new Float64Array(n), mx = new Float64Array(n), my = new Float64Array(n);
  for (let y = 0, q = 3; y < h; y++) for (let x = 0, row = Math.min(rows - 1, (y + .5) / ch | 0) * cols; x < w; x++, q += 4) if (px[q]) { const i = row + Math.min(cols - 1, (x + .5) / cell | 0); sum[i] += px[q]; mx[i] += px[q] * x; my[i] += px[q] * y; }
  cells = new Array(n); ink = [];
  for (let i = 0; i < n; i++) if (sum[i]) {
    const cx = i % cols, cy = i / cols | 0, u = mx[i] / sum[i] / w * 1800, v = my[i] / sum[i] / h * 548, line = v < SPLIT ? 0 : 1;
    cells[i] = { i, k: M.map[i], v: (cx * 3 + cy * 5) % 4, ink: sum[i] / (255 * cell * ch), x: geo.nx + (cx + .5) * geo.cw, y: geo.ny + (cy + .5) * geo.ch, L: Math.max(0, LETTERS.findIndex(l => l[2] === line && u >= l[0] && u < l[1])), kids: [] };
  }
  cells.forEach(o => {
    if (o.ink >= .34) return void ink.push(o);
    let best = null; for (const dy of [-1, 0, 1]) for (const dx of [-1, 0, 1]) { const m = cells[o.i + dy * cols + dx]; if (m && m !== o && m.ink >= .34 && Math.abs(m.x - o.x) < geo.cw * 1.5 && (!best || ((m.L === o.L) - (best.L === o.L) || m.ink - best.ink) > 0)) best = m; }
    best ? best.kids.push(o.i) : ink.push(o);
  });
}
const there = o => !M.gone[o.i];
const take = (o, out) => { M.gone[o.i] = out ? 1 : 0; o.kids.forEach(i => M.gone[i] = out ? 1 : 0); };
const patch = list => { const all = []; list.forEach(o => all.push(o.i, ...o.kids)); hangs.forEach(h => all.push(...h.under)); all.push(...stale); stale = []; M.patch(all); };
const unhang = h => { hangs.splice(hangs.indexOf(h), 1); clearInterval(h.t); stale.push(...h.under); };

/* ---------- crooked tiles, drawn on the name itself ---------- */
function hang(o, side, step, first) {
  if (hangs.some(h => h.o === o) || !there(o)) return;
  take(o, true); const w = geo.cw * (first ? (geo.small ? 1.8 : 1.75) : 1.25), h = { o, side, step, w, sway: 0, first, under: [] }, R = Math.hypot(w, w) + 3;
  const px = o.x - side * geo.cw / 2, py = o.y - geo.ch / 2; h.px = px; h.py = py;
  for (let y = Math.floor((py - R - geo.ny) / geo.ch); y * geo.ch < py + R - geo.ny; y++) for (let x = Math.floor((px - R - geo.nx) / geo.cw); x * geo.cw < px + R - geo.nx; x++) if (x >= 0 && y >= 0 && x < M.cols && y < M.rows) h.under.push(y * M.cols + x);
  hangs.push(h); patch([o]);
}
const invite = () => {
  const x = geo.nx + LOOSE[0] / 1800 * geo.nw, y = geo.ny + LOOSE[1] / 548 * geo.nh; let best = null, bd = 1e9;
  ink.forEach(o => { const d = Math.hypot(o.x - x, (o.y - y) * 1.6); if (there(o) && o.ink > .42 && d < bd) { bd = d; best = o; } });
  if (best) hang(best, 1, 3, true);
};
const hangAngle = h => h.side * (h.step + h.sway) * .19;
function paintHangs(g) {
  const d = geo.d;
  if (lift) { const b = lift.box; g.clearRect(b.x, b.y, b.w, b.h); g.drawImage(M.base, b.x, b.y, b.w, b.h, b.x, b.y, b.w, b.h); }
  hangs.forEach(h => {
    g.save(); g.translate((h.px - geo.nx) * d, (h.py - geo.ny) * d); g.rotate(hangAngle(h)); g.globalAlpha = M.lum[h.o.k] < .5 ? .3 : 1;
    const w = h.w * d, t = w * 9 / 16, x = h.side > 0 ? 0 : -w, e = d; g.fillStyle = "#f3f5fa"; g.fillRect(x - e, -e, w + 2 * e, t + 2 * e); g.drawImage(M.tiles, h.o.k * 64, h.o.v * 36, 64, 36, x, 0, w, t); g.restore();
  });
}
const hangAt = (x, y, slack) => hangs.find(h => { const a = hangAngle(h), dx = x - h.px, dy = y - h.py, u = (dx * Math.cos(a) + dy * Math.sin(a)) * h.side, v = -dx * Math.sin(a) + dy * Math.cos(a); return u > -slack && u < h.w + slack && v > -slack && v < h.w * 9 / 16 + slack; });
/* one short swing in hard steps */
function sway(h, n = 6) {
  clearInterval(h.t); let i = 0; const seq = [1, 0, -1, 0, 1, 0];
  h.t = setInterval(() => { if (!hangs.includes(h)) return clearInterval(h.t); h.sway = i < n ? seq[i % 6] : 0; patch([]); if (i++ >= n) clearInterval(h.t); }, 90);
}
const wobble = () => { clearTimeout(wob); wob = setTimeout(() => { const h = hangs.find(h => h.first); if (h && seen && !quiet() && !document.hidden && !pieces.length && !lift) sway(h); wobble(); }, rnd(5000, 8000)); };

/* ---------- breaking ---------- */
function piece(o, vx, vy, delay, big) {
  const base = geo.cw, up = geo.small ? 1.25 : 1;
  const p = { o, k: o.k, v: o.v, x: o.x, y: o.y, vx, vy, s: base, fly: big ? clamp(base * 6, 92, 168) : base * rnd(1.9, 3.1) * up, lie: big ? (geo.small ? 46 : clamp(base * 3.7, 54, 112)) : base * rnd(1.55, 2.2) * up, a: 0, turn: pick([-1, 1]) * (big ? 1 : pick([1, 1, 2])), beat: big ? .13 : rnd(.05, .085), tick: 0, delay, st: "fly", hits: 0, slides: 0, big, age: 0 };
  pieces.push(p); return p;
}
function loosen(list, how) {
  if (!list.length) return;
  warm(); list.forEach(o => take(o, true)); const made = list.map(o => { const h = hangs.find(h => h.o === o), p = piece(o, ...how(o)); if (h) unhang(h); return p; });
  patch(list); broken(); return made;
}
function burst(x, y, r, vx, vy, power) {
  const near = ink.filter(o => there(o) && Math.hypot(o.x - x, o.y - y) < r * rnd(.72, 1.12)); if (!near.length) return 0;
  hangs.filter(h => Math.hypot(h.px - x, h.py - y) < r * 1.2).forEach(h => near.push(h.o));
  const kinds = new Set(), stars = new Set(); let left = Math.min(geo.small ? 3 : 5, Math.ceil(near.length / 7));
  near.slice().sort(() => Math.random() - .5).forEach(o => { if (left > 0 && !kinds.has(o.k)) { kinds.add(o.k); stars.add(o); left--; } });
  /* the preview would hide the best part */
  hush = performance.now() + 900; if (over) leave(); M.hold = true; M.show(-1); root.remove("name-loose"); hover.h = null;
  const reach = geo.small ? .62 : 1;
  loosen(near, o => {
    const dx = o.x - x, dy = o.y - y, d = Math.hypot(dx, dy) || 1, f = power * reach * rnd(.55, 1.15), big = stars.has(o);
    return [dx / d * 330 * f + vx * .35 * rnd(.4, 1.2) + rnd(-70, 70), (dy / d * 200 - (big ? rnd(560, 760) : rnd(220, 620))) * (.45 + f * .55) + vy * .2, Math.round(d / r * 3) * .03, big];
  });
  /* the edge of the hole is left hanging */
  let n = 0; ink.filter(o => there(o) && o.ink > .55 && Math.hypot(o.x - x, o.y - y) < r + geo.cw * 1.9).sort(() => Math.random() - .5).forEach(o => { if (n < 5 && hangs.length < 14) { n++; hang(o, o.x < x ? 1 : -1, pick([1, 2, 2, 3])); } });
  return near.length;
}
/* something else on the page ran into the name (or into the pile) */
function struck({ x, y, vx = 0, vy = 0 }) {
  if (!live || !geo || grab?.on) return;
  const p = page(x, y), s = Math.hypot(vx, vy), k = s < 20 ? 1000 : 1, power = clamp(s * k / 1500, .5, 1.35); vx = clamp(vx * k, -1600, 1600); vy = clamp(vy * k, -1600, 1600);
  let best = null, bd = 120; ink.forEach(o => { const d = Math.hypot(o.x - p.x, o.y - p.y); if (there(o) && d < bd) { bd = d; best = o; } });
  if (best) burst(best.x, best.y, geo.cw * (1.9 + power * 1.5), vx, vy, power);
  kick(p.x, p.y, 110, vx, vy);
}
function kick(x, y, r, vx, vy) {
  const hit = pieces.filter(p => p.st === "rest" && Math.hypot(p.x - x, p.y - y) < r); if (!hit.length) return;
  hit.forEach(p => { p.st = "fly"; p.hits = 1; p.slides = 0; p.vx = clamp(vx * .4, -500, 500) + (p.x - x) * 2 + rnd(-90, 90); p.vy = -rnd(160, 460); });
  rebuild(); broken();
}
function broken() {
  const again = whole; told = false; whole = false; clearTimeout(timer);
  /* it broke again while everything was on its way back: those in the air fall once more (the ones he has just swept fly on) */
  const back = again ? pieces.filter(p => p.st === "home") : []; back.forEach(p => { p.st = "fly"; p.hits = 1; p.slides = p.delay = p.vx = p.vy = 0; p.gone = p.y > geo.ledge; p.lie = Math.max(p.lie, p.s); }); if (back.length) rebuild();
  arm(); if (quiet() && Play.calm) return settleNow(); go();
}
/* the name is only whole again once the little Arthur has swept (see "fixed" at the end), however long he is kept from it; and never under the visitor's hand */
const arm = (ms = WAIT, swept) => { if (!swept && Play.ideas.some(i => i.id === "buddy" && i.live)) return; clearTimeout(timer); timer = setTimeout(() => { if (!pieces.length && !hangs.some(h => !h.first)) return; if (over && !swept || grab || lift) return arm(swept ? 400 : 2500, swept); repair(swept); }, ms); };
/* whoever heard that it broke also hears that it is whole again, however that came about */
const allBack = () => { if (!said) return; said = false; fixing = true; Play.emit("fixed"); fixing = false; };
/* reduced motion: straight to where everything comes to lie */
function settleNow() { for (let n = 0; n < 900 && pieces.some(p => p.st === "fly"); n++) move(1 / 60); tell(); draw(); }
function tell() {
  if (told) return; told = true; toldAt = performance.now(); const loose = pieces.filter(p => p.st !== "home"); let lie = loose.filter(p => p.st === "rest"); const h = hero.getBoundingClientRect().left; if (!lie.length) lie = [...loose.map(p => p.o), ...hangs.filter(k => !k.first).map(k => k.o)].map(o => ({ x: o.x, lie: geo.cw })); if (!lie.length) return;      // all of it went over the edge: he sweeps under the holes
  said = true; Play.emit("broke", { left: Math.min(...lie.map(p => p.x - p.lie / 2)) + h, right: Math.max(...lie.map(p => p.x + p.lie / 2)) + h, bottom: geo.ledge - scrollY });
  arm();      // in case he has been sent away meanwhile
}

/* ---------- falling and piling up ---------- */
const bin = x => clamp(x / 6 | 0, 0, pile.length - 1);
const under = (x, half) => { let m = 0; for (let b = bin(x - half), e = bin(x + half); b <= e; b++) m = Math.max(m, pile[b]); return m; };
const deep = p => Math.abs(Math.sin(p.a)) * p.lie / 2 + Math.abs(Math.cos(p.a)) * p.lie * 9 / 32;
function lay(p) {
  const w = p.lie, up = under(p.x, w * .3), slope = under(p.x + w * .5, 4) - under(p.x - w * .5, 4);
  p.a = clamp(Math.round(-Math.atan2(slope, w) / .14), -4, 4) * .14 + pick([-.14, 0, 0, .14]); p.st = "rest"; if (geo.wall) p.x = Math.min(p.x, geo.wall - Math.abs(Math.cos(p.a)) * w / 2 - Math.abs(Math.sin(p.a)) * w * 9 / 32); p.y = geo.ledge - up - (up > 2 ? deep(p) * .62 : deep(p));
  if (geo.small) p.x = clamp(p.x, p.lie * .54, geo.w - p.lie * .54);
  heap(p, up);
}
function heap(p, up) { const w = p.lie; for (let b = bin(p.x - w * .42), e = bin(p.x + w * .42); b <= e; b++) pile[b] = Math.max(pile[b], up + w * .27); }
/* after tiles were taken out of the pile, whatever lost its support falls */
function rebuild() {
  pile.fill(0);
  pieces.filter(p => p.st === "rest").sort((a, b) => b.y - a.y).forEach(p => { const up = under(p.x, p.lie * .3), y = geo.ledge - up - deep(p); if (p.y < y - p.lie * .3) { p.st = "fly"; p.hits = 2; p.slides = 0; p.vx = p.vy = 0; } else heap(p, up); });
}
function move(dt) {
  for (const p of pieces) {
    if (p.st !== "fly") continue;
    if (p.delay > 0) { p.delay -= dt; continue; }
    p.age += dt; p.tick += dt;
    if (p.tick > p.beat) { p.tick = 0; if (p.hits < 3) p.a += p.turn * TURN; const to = p.hits ? p.lie : p.fly; p.s = Math.abs(to - p.s) < 8 ? to : p.s + (to - p.s) * .5; }
    p.vy += PULL * (p.big && p.hits === 0 ? .66 : 1) * dt; const ox = p.x; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.gone) { if (p.y > geo.h + p.s) { p.st = "lost"; } continue; }
    const half = p.s / 2;
    if (p.x < half * .7 && p.vx < 0) { p.x = half * .7; p.vx *= -.5; } else if (p.x > geo.w - half * .7 && p.vx > 0) { p.x = geo.w - half * .7; p.vx *= -.5; }
    /* the column of text next to the name is solid */
    if (geo.wall && p.x + half * .6 > geo.wall) { if (ox + half * .6 <= geo.wall && p.y > geo.wallTop) { p.x = geo.wall - half * .6; p.vx = -Math.abs(p.vx) * .5; } else { p.vx -= 4200 * dt; if (p.y > geo.wallTop - 6 && p.vy > 0) { p.vy = -160; p.y = geo.wallTop - 8; p.vx = Math.min(p.vx, -260); } } }
    if (p.vy <= 0) continue;
    if (p.x < geo.l - 2 || p.x > geo.r + 2) { if (p.y > geo.ledge + 4) p.gone = true; continue; }
    const up = under(p.x, p.lie * .3), low = p.y + deep(p) * (up > 2 ? .62 : 1), floor = geo.ledge - up;
    if (low < floor) continue;
    if (up > geo.most) { /* no more room up here: slide off, or drop over the front edge */
      if (p.slides++ < 3) { p.vx = (under(p.x - p.lie, 8) < under(p.x + p.lie, 8) ? -1 : 1) * rnd(120, 260); p.vy = -rnd(120, 220); p.hits++; } else { p.gone = true; p.vy = -120; }
      continue;
    }
    p.y -= low - floor; p.hits++;
    if (p.vy > 230 && p.hits < 5) { p.vy *= -rnd(.24, .44); p.vx = p.vx * .62 + rnd(-40, 40); p.turn = Math.sign(p.vx || 1); p.beat = Math.min(p.beat * 1.35, .16); continue; }
    const L = under(p.x - p.lie * .62, 5), R = under(p.x + p.lie * .62, 5), steep = p.lie * .36;
    if (p.slides < 9 && up - Math.min(L, R) > steep) { p.slides++; p.vx = (L < R ? -1 : 1) * rnd(70, 150); p.vy = -rnd(40, 90); continue; }
    p.s = p.lie; lay(p);
  }
}

/* ---------- putting it back ---------- */
function repair(byHim) {
  if (lift || !pieces.length && !hangs.some(h => !h.first)) return; clearTimeout(timer); if (over) leave();
  if (byHim) said = false; else { said = true; allBack(); }
  if (quiet() || !seen || document.hidden) return mend();
  /* crooked tiles straighten up first, then letter after letter, each built from the bottom like bricks */
  hangs.filter(h => !h.first).forEach(straight);
  const q = pieces.filter(p => p.st !== "home").sort((a, b) => a.o.L - b.o.L || b.o.y - a.o.y || a.o.x - b.o.x), span = Math.min(1.4, .3 + q.length * .013);
  q.forEach((p, n) => fly(p, n / q.length * span, rnd(.24, .3))); whole = true; go();
}
const straight = h => { unhang(h); take(h.o, false); patch([h.o]); };
/* his broom has come as far as x: what lies there is flicked up and flies to its place, and what lay on top of it slides down */
function brush(x) {
  if (!live || !geo || whole) return; x -= hero.getBoundingClientRect().left;
  const list = pieces.filter(p => p !== grab?.p && (p.st === "rest" ? p.x < x : p.st === "lost" && p.o.x < x));      // those that went over the edge come back up as he passes under their place
  hangs.filter(h => !h.first && h !== grab?.h && h.px < x).forEach(straight); if (!list.length) return;
  if (list.includes(over)) leave();
  list.forEach(p => { fly(p, rnd(0, .09), rnd(.44, .6)); p.rise = true; p.flick = rnd(24, 60); if (!seen || quiet() || document.hidden) p.u = 1; });
  rebuild(); if (seen) go(); else ride(0);
}
/* he is through: whatever he could not reach goes home now, letter after letter */
function done() {
  if (whole || fixing || !told) return;      // something new has just come loose: he will hear of it as soon as it lies still
  if (pieces.some(p => p.st !== "home") || hangs.some(h => !h.first)) return arm(Math.max(0, toldAt + SHOW - performance.now()), true);
  said = false; if (seen) { whole = true; go(); } else mend();
}
function fly(p, delay, time) { p.st = "home"; p.wait = delay; p.time = time; p.fx = p.x; p.fy = Math.min(p.y, geo.h + 20); p.fs = p.lie; p.fa = Math.round(p.a / TURN) + pick([-4, 4]); if (p.y > geo.ledge) p.time *= 1 + (p.fy - geo.ledge) / 700; p.u = -delay / p.time; }
function ride(dt) {
  const land = [];
  for (const p of pieces) {
    if (p.st !== "home") continue; p.u += dt / p.time;
    if (p.u < 0) continue;
    if (p.u >= 1) { land.push(p); continue; }
    const e = p.rise ? 1 - (1 - p.u) ** 2 : p.u * p.u, f = Math.floor(p.u * 5) / 5; p.x = p.fx + (p.o.x - p.fx) * p.u + (p.flick || 0) * Math.sin(p.u * Math.PI) * (1 - p.u); p.y = p.fy + (p.o.y - p.fy) * e - Math.sin(p.u * Math.PI) * 26; p.s = p.fs + (geo.cw * 1.3 - p.fs) * f; p.a = p.fa * (1 - f) * TURN;
  }
  if (land.length) { const back = land.flatMap(p => p.also ? [p.o, ...p.also] : [p.o]); back.forEach(o => take(o, false)); patch(back); const s = new Set(land); pieces = pieces.filter(p => !s.has(p)); }
}
/* the spell (buddy.js, spell.js): what has come loose trembles, rises and circles around him; then all of it goes home at once, or it is broken and falls */
let orb = null;
const SPELL = {
  lift(o) { if (!live || !geo || whole || !seen || !pieces.length && !hangs.some(h => !h.first)) return; orb = o; warm(); clearTimeout(timer); const low = scrollY + innerHeight; if (low > geo.h) { geo.h = low; ov.style.height = low + "px"; ov.height = low * geo.d; } go(); },
  spots() { const h = hero.getBoundingClientRect().left; return pieces.filter(p => p.st === "float").map(p => [p.x + h, p.y - scrollY]); },
  release(ok) {
    if (!orb) return; orb = null; if (!ok) { pieces.forEach(p => { if (p.st === "float") { p.st = "fly"; p.hits = 1; p.slides = p.delay = 0; p.vx = rnd(-110, 110); p.vy = rnd(-90, 20); p.gone = p.y > geo.ledge; } }); if (pieces.length) broken(); return; }
    if (over) leave(); hangs.filter(h => !h.first).forEach(straight); pieces.forEach(p => { if (p.st !== "held" && p.st !== "home") { fly(p, rnd(0, .2), rnd(.38, .56)); p.flick = rnd(-40, 40); } });
    said = false; told = true; whole = !lift && !pieces.some(p => p.st === "held"); if (!seen || document.hidden) return whole ? mend() : 0; if (!pieces.length) draw(); go();
  } };
function hoverUp(dt) {
  const left = hero.getBoundingClientRect().left; let fresh = false;
  for (const p of pieces) {
    if (p.st === "rest" || p.st === "lost" || p.st === "fly" && p.hits > 0) { fresh = true; if (p.st === "lost") p.y = geo.h + 20; p.st = "float"; p.f = { x: p.x, y: p.y, a: p.a, u: -rnd(0, .45), ph: rnd(0, 6.283), r: rnd(.55, 1.06), h: rnd(-1, .95), w: rnd(.75, 1.2), turn: pick([-1, 1]) * rnd(.6, 2), j: 0, jx: 0, jy: 0 }; }
    if (p.st !== "float") continue; const f = p.f; f.j -= dt; if (f.j < 0) { f.j = rnd(.06, .1); f.jx = rnd(-1, 1) * orb.shake; f.jy = -rnd(0, 1.6) * orb.shake; }
    if (orb.up) f.u = Math.min(1, f.u + dt / 1.6); const u = Math.max(0, f.u), e = u * u * (3 - 2 * u), q = orb.at(f); p.x = f.x + (q.x - left - f.x) * e + f.jx * (1 - e); p.y = f.y + (q.y + scrollY - f.y) * e + f.jy * (1 - e); f.a += f.turn * e * dt; p.a = Math.round(f.a / .098) * .098;
  }
  if (fresh) { if (over) leave(); rebuild(); }
}
/* at once, without moving anything */
function mend() {
  cancelAnimationFrame(raf); raf = 0; clearTimeout(timer); clearTimeout(tap?.t); hangs.forEach(h => clearInterval(h.t)); pieces = []; hangs = []; lift = null; grab = null; M.busy = whole = false; told = true; pile.fill(0); M.gone.fill(0); if (over) leave(); M.draw(); ov.classList.remove("on"); invite();
}

/* ---------- drawing ---------- */
const warm = () => { if (stills) return; stills = []; M.W.forEach((w, k) => { const i = new Image(); i.onload = () => { const s = document.createElement("canvas"); s.width = 336; s.height = 189; const x = s.getContext("2d"); x.imageSmoothingQuality = "high"; const r = Math.max(336 / i.width, 189 / i.height); x.drawImage(i, (336 - i.width * r) / 2, (189 - i.height * r) / 2, i.width * r, i.height * r); stills[k] = s; if (!raf && pieces.length) draw(); }; i.src = w.still; }); };
function stamp(p, ring) {
  const w = p.s, h = w * 9 / 16, e = ring ? 3 : p.s > geo.cw * 1.4 ? 1 : 0, img = p.big && stills?.[p.k];
  c.setTransform(geo.d, 0, 0, geo.d, 0, 0); c.translate(p.x, p.y); c.rotate(p.a);
  if (e) { c.fillStyle = ring ? "#13152b" : "#f3f5fa"; c.fillRect(-w / 2 - e, -h / 2 - e, w + 2 * e, h + 2 * e); }
  img ? c.drawImage(img, -w / 2, -h / 2, w, h) : c.drawImage(M.tiles, p.k * 64, p.v * 36, 64, 36, -w / 2, -h / 2, w, h);
}
function draw() {
  ov.classList.add("on"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, ov.width, ov.height); c.imageSmoothingQuality = "high";
  for (const p of pieces) if (p.st === "rest" && !p.big) stamp(p);
  for (const p of pieces) if (p.st === "rest" && p.big) stamp(p);
  for (const big of [false, true]) for (const p of pieces) if (p.st === "float" && !!p.big === big) stamp(p);
  c.globalAlpha = 1;
  if (over && over.st === "rest") stamp(over, true);
  if (lift) { c.setTransform(geo.d, 0, 0, geo.d, 0, 0); c.translate(lift.gx + lift.ox, lift.gy + lift.oy); c.rotate(lift.tilt * .09); c.drawImage(lift.img, lift.x - lift.gx, lift.y - lift.gy, lift.box.w / geo.d, lift.box.h / geo.d); }
  for (const p of pieces) if ((p.st === "fly" && !p.big && p.delay <= 0) || (p.st === "home" && !p.big)) stamp(p);
  for (const p of pieces) if (p.st === "fly" && p.delay > 0) stamp(p);
  for (const p of pieces) if ((p.st === "fly" && p.big && p.delay <= 0) || (p.st === "home" && p.big) || p.st === "held") stamp(p);
}
const go = () => { if (!raf && seen) { last = performance.now(); raf = requestAnimationFrame(frame); } };
function frame(t) {
  raf = 0; let dt = Math.min((t - last) / 1000, .05); last = t; if (dt < 0) dt = 0;
  for (let n = Math.max(1, Math.ceil(dt / .017)), k = 0; k < n; k++) move(dt / n);
  if (orb) hoverUp(dt); ride(dt); if (lift?.back) snap(dt);
  const loose = lift || orb || pieces.some(p => p.st === "fly" || p.st === "held"), busy = loose || pieces.some(p => p.st === "home");
  if (!busy && whole && !pieces.length) { M.busy = whole = false; ov.classList.remove("on"); pile.fill(0); told = true; M.hold = false; if (!hangs.some(h => h.first)) invite(); return; }
  draw();
  if (!pieces.length) { if (!lift) ov.classList.remove("on"); } else if (!loose) tell();
  if (busy && !raf) raf = requestAnimationFrame(frame);
}

/* ---------- the visitor's hand ---------- */
const page = (x, y) => ({ x: x - hero.getBoundingClientRect().left, y: y + scrollY });
const pieceAt = (x, y, slack = 0) => { let hit = null; for (const p of pieces) { if (p.st !== "rest") continue; const dx = x - p.x, dy = y - p.y, u = dx * Math.cos(p.a) + dy * Math.sin(p.a), v = -dx * Math.sin(p.a) + dy * Math.cos(p.a); if (Math.abs(u) < p.s / 2 + slack && Math.abs(v) < p.s * 9 / 32 + slack && !(hit?.big && !p.big)) hit = p; } return hit; };
const root = document.documentElement.classList;
function enter(p, e) { if (over !== p) { over = p; root.add("name-tile"); if (!raf) draw(); } M.hold = true; M.show(p.k, e); M.cv.classList.remove("can"); }
function leave(e) { over = null; root.remove("name-tile"); M.hold = false; M.show(-1, e || {}); if (pieces.length && !raf) draw(); }
/* links, buttons and other figures on the page always win over a tile */
const taken = t => t.closest?.("a, button:not(.go), .ideas") || !(t.closest?.(".hero, .reel, .top") || t.matches?.("html, body, main"));
const free = e => e.target === hero || e.target === M.cv || e.target.closest?.(".name");
function hover(e) {
  if (e.pointerType === "touch" || performance.now() < hush) return;
  const q = page(e.clientX, e.clientY), p = taken(e.target) ? null : pieceAt(q.x, q.y), h = !p && e.target === M.cv && hangAt(q.x, q.y, 3) || null;
  if (p) enter(p, e); else if (over) leave(e);
  if (h !== hover.h) { hover.h = h; root.toggle("name-loose", !!h); if (h) { M.show(-1, e); if (!Play.calm) sway(h, 4); } }
  M.hold = !!(p || h);
}
function down(e) {
  muteClick = false; up.last = null; if (e.button || !geo || grab || whole || taken(e.target)) return;
  const q = page(e.clientX, e.clientY), touch = e.pointerType === "touch", p = pieceAt(q.x, q.y, touch ? 6 : 0), h = !p && free(e) && hangAt(q.x, q.y, touch ? 16 : 4);
  if (!p && !h && !free(e)) return;
  const o = !p && !h && M.at(e) >= 0 ? nearest(q.x, q.y, geo.cw * 1.2) : null;
  grab = { id: e.pointerId, touch, p, h, o, x: q.x, y: q.y, lx: q.x, ly: q.y, t: e.timeStamp, t0: e.timeStamp, vx: 0, vy: 0, on: false, sum: 0 };
}
const nearest = (x, y, r) => { let b = null; ink.forEach(o => { const d = Math.hypot(o.x - x, o.y - y); if (there(o) && d < r) { r = d; b = o; } }); return b; };
function drag(e) {
  if (!grab || e.pointerId !== grab.id) return hover(e);
  if (!e.buttons) return up(e);
  const q = page(e.clientX, e.clientY), dt = Math.max(e.timeStamp - grab.t, 1), G = grab;
  if (!G.on) {
    if (Math.hypot(q.x - G.x, q.y - G.y) < (G.touch ? 12 : 7)) return;
    /* a finger that moves up or down is scrolling the page, whatever it started on */
    if (G.touch && (G.p || Math.abs(q.y - G.y) > Math.abs(q.x - G.x) * .8)) { grab = null; return; }
    G.swipe = G.touch && e.timeStamp - G.t0 < 220;
    G.on = true; root.add("name-drag"); clearTimeout(tap?.t); tap = 0; if (over) leave(e); M.hold = true; M.show(-1, e); getSelection()?.removeAllRanges(); warm();
    if (G.h) { const made = loosen([G.h.o], () => [0, 0, 0, false]); G.p = made[0]; }
    if (G.p) { G.p.st = "held"; G.p.s = Math.max(G.p.lie, geo.cw * 2.4); G.p.a = 0; rebuild(); broken(); }
    else if (G.o) pickUp(G);
  }
  const vx = (q.x - G.lx) / dt, vy = (q.y - G.ly) / dt, jerk = Math.hypot(vx - G.vx, vy - G.vy), step = Math.hypot(q.x - G.lx, q.y - G.ly), speed = Math.hypot(vx, vy);
  if (G.p?.st === "held") { G.p.x = clamp(q.x, 0, geo.w); G.p.y = clamp(q.y, 0, geo.h - 20); G.p.a = Math.round(clamp(vx * 1.2, -2, 2)) * .14; go(); }
  else {
    if (lift) shake(G, q, vx, vy, jerk, step);
    if (speed > 1.15 && !G.swipe) slash(G.lx, G.ly, q.x, q.y, vx, vy);
  }
  G.vx = G.vx * .4 + vx * .6; G.vy = G.vy * .4 + vy * .6; G.lx = q.x; G.ly = q.y; G.t = e.timeStamp;
}
/* a letter comes off the wall and follows the hand */
function pickUp(G) {
  const l = LETTERS[G.o.L], S = M.cv.width / 1800, x = Math.round(l[0] * S), y = l[2] ? Math.round(SPLIT * S) : 0, w = Math.round(l[1] * S) - x, h = (l[2] ? M.cv.height : Math.round(SPLIT * S)) - y;
  hangs.filter(k => k.o.L === G.o.L).forEach(k => { unhang(k); piece(k.o, rnd(-60, 60), -80, 0, false); broken(); }); M.draw();
  const img = document.createElement("canvas"); img.width = w; img.height = h; const g = img.getContext("2d"); g.drawImage(M.full, x, y, w, h, 0, 0, w, h);
  cells.forEach(o => { if (!there(o)) wipe(g, o.i, x, y); });
  lift = { L: G.o.L, box: { x, y, w, h }, img, g, x: geo.nx + x / geo.d, y: geo.ny + y / geo.d, ox: 0, oy: 0, gx: G.x, gy: G.y, tilt: 0, energy: 0, shed: 0 };
  lift.cells = ink.filter(o => o.L === lift.L && there(o)); lift.all = ink.filter(o => o.L === lift.L).length; M.draw(); go();
}
const wipe = (g, i, x, y) => { const a = Math.round(i % M.cols * M.cell) - x, h = M.cell * 9 / 16, b = Math.round((i / M.cols | 0) * h) - y; g.clearRect(a, b, Math.round((i % M.cols + 1) * M.cell) - x - a, Math.round(((i / M.cols | 0) + 1) * h) - y - b); };
function shed(n, vx, vy, spread) {
  const out = [], K = lift; for (; n > 0 && K.cells.length; n--) { let best = -1, bd = -1; for (let t = 0; t < 4; t++) { const j = Math.random() * K.cells.length | 0, o = K.cells[j], d = Math.hypot(o.x - K.gx, o.y - K.gy) * rnd(.6, 1); if (d > bd) { bd = d; best = j; } } out.push(K.cells.splice(best, 1)[0]); }
  out.forEach(o => [o.i, ...o.kids].forEach(i => wipe(K.g, i, K.box.x, K.box.y))); K.shed += out.length; let big = K.shed % 9 < out.length;
  const made = loosen(out, () => { const b = big; big = false; return [vx * rnd(.3, .8) + rnd(-spread, spread), vy * rnd(.2, .6) - rnd(60, 340), 0, b]; });
  made?.forEach(p => { p.x += K.ox; p.y += K.oy; });
}
function shake(G, q, vx, vy, jerk, step) {
  const K = lift; K.back = false; K.ox = q.x - G.x; K.oy = clamp(q.y - G.y, -G.y, geo.h - G.y - 30); K.tilt = Math.round(clamp(vx * 1.3, -2, 2)); const far = Math.hypot(K.ox, K.oy);
  G.sum += step; if (far > 24 || G.sum > 90) K.energy += Math.min(jerk, 5) * 1.15 + step * .022;
  /* a quick swipe of a finger only tugs at the letter; hold on longer and it comes apart */
  if (G.swipe) { if (G.t - G.t0 > 450) G.swipe = false; K.energy = 0; return go(); }
  const n = Math.floor(K.energy); if (n > 0) { K.energy -= n; shed(Math.min(n, 9), clamp(vx * 1000, -1100, 1100), clamp(vy * 1000, -900, 900), 150); }
  if (K.cells.length < K.all * .3) fallApart(vx, vy); go();
}
function fallApart(vx, vy) { const K = lift; shed(K.cells.length, clamp(vx * 900, -1300, 1300), clamp(vy * 900, -1100, 600), 240); lift = null; M.draw(); go(); }
/* let go: back onto the wall in a few hard steps, and the landing shakes a few loose */
function snap(dt) {
  const K = lift; K.clock = (K.clock || 0) + dt; if (K.clock < .033) return; K.clock = 0; K.ox = Math.round(K.ox * .42); K.oy = Math.round(K.oy * .42); K.tilt = 0;
  if (Math.hypot(K.ox, K.oy) > 3) return;
  lift = null; M.draw(); if (K.shed) K.cells.filter(o => o.ink > .55 && !M.gone[o.i]).sort(() => Math.random() - .5).slice(0, Math.min(3, Math.max(0, 14 - hangs.length))).forEach(o => hang(o, pick([-1, 1]), pick([1, 2])));
}
/* a fast stroke with the button held takes tiles with it */
function slash(x0, y0, x1, y1, vx, vy) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / geo.cw) || 1, r = geo.cw * 1.15, out = new Set();
  for (let s = 0; s <= n; s++) { const x = x0 + (x1 - x0) * s / n, y = y0 + (y1 - y0) * s / n; ink.forEach(o => { if (there(o) && o.L !== lift?.L && Math.hypot(o.x - x, (o.y - y) * 1.2) < r) out.add(o); }); }
  hangs.forEach(h => { if (out.size && Math.hypot(h.px - x1, h.py - y1) < 40) out.add(h.o); });
  const list = [...out]; let big = 0; if (list.length) loosen(list, (o) => [clamp(vx * 1000, -1300, 1300) * rnd(.2, .6) + rnd(-90, 90), clamp(vy * 1000, -900, 500) * rnd(.2, .5) - rnd(160, 520), rnd(0, .05), Math.random() < .1 && big++ < 3]);
}
function up(e) {
  const G = grab; if (!G || (e.pointerId !== undefined && e.pointerId !== G.id)) return; grab = null; root.remove("name-drag");
  if (!G.on) { G.p && (up.p = G.p); up.last = G; return; }
  up.last = null; muteClick = true; setTimeout(() => { muteClick = false; }); M.hold = false; const stale = e.timeStamp - G.t > 90, vx = stale ? 0 : G.vx, vy = stale ? 0 : G.vy, speed = Math.hypot(vx, vy);
  if (G.p?.st === "held") {
    const p = G.p, home = Math.hypot(p.x - p.o.x, p.y - p.o.y) < Math.max(26, geo.cw * 1.6);
    if (home && speed < .5) { take(p.o, false); pieces.splice(pieces.indexOf(p), 1); patch([p.o]); if (!pieces.length && !hangs.some(h => !h.first)) { clearTimeout(timer); allBack(); } go(); return; }   /* fitted back by hand */
    p.st = "fly"; p.hits = 0; p.slides = 0; p.gone = false; p.fly = p.s; p.vx = clamp(vx * 900, -1700, 1700); p.vy = clamp(vy * 900, -1500, 900); p.thrown = speed > .7; broken(); if (p.thrown) dart(p);
  } else if (lift) { if (speed > 1.5 && !G.swipe) fallApart(vx, vy); else { lift.back = true; go(); } }
}
/* a thrown tile is as good as a stone */
function dart(p) {
  let x = p.x, y = p.y, vx = p.vx, vy = p.vy; const x0 = x, y0 = y;
  for (let t = 0; t < .5; t += .016) { vy += PULL * .016; x += vx * .016; y += vy * .016; const o = Math.hypot(x - x0, y - y0) > 40 && nearest(x, y, geo.cw); if (o) { const id = setTimeout(() => { if (!live || !pieces.includes(p) || p.st !== "fly") return; burst(o.x, o.y, geo.cw * 2.3, vx, vy, .8); p.vx *= -.25; p.vy = -260; p.hits = 1; }, t * 1000); offs.push(() => clearTimeout(id)); return; } }
}
function click(e) {
  if (muteClick) { muteClick = false; e.preventDefault(); e.stopPropagation(); return; }
  const G = up.last; up.last = null; if (!G || !geo) return; const stop = () => { e.preventDefault(); e.stopPropagation(); };
  if (G.p) {
    if (!pieces.includes(G.p)) return; stop();
    if (G.touch && e.timeStamp - (click.at || 0) < 400 && over) return;      /* a double tap meant for the letters */
    if (G.touch && over !== G.p) { click.at = e.timeStamp; enter(G.p, { clientX: innerWidth / 2 - 154, clientY: Math.max(-14, e.clientY - 250) }); clearTimeout(click.t); click.t = setTimeout(() => { if (over) leave(); }, 4000); return arm(); }     /* first tap shows it, the second opens it */
    const to = M.W[G.p.k].href; leave(e); location.href = to; return;
  }
  if (over && G.touch) leave(e);
  if (G.h) { stop(); if (hangs.includes(G.h)) knock(G.h); return; }
  if (e.target !== M.cv) return;
  /* one click opens the project as always, a quarter of a second later, so that two can break it */
  const k = G.touch ? -1 : M.at(e), x = G.x, y = G.y; stop();
  if (tap && Math.hypot(x - tap.x, y - tap.y) < 30) { clearTimeout(tap.t); tap = 0; burst(x, y, geo.cw * (geo.small ? 3 : 3.3), 0, 0, 1); return; }
  if (tap) clearTimeout(tap.t);
  if (k >= 0 && !click.pre?.has(k)) { (click.pre ??= new Set()).add(k); const to = M.W[k].href; if (to[0] !== "#") document.head.append(Object.assign(document.createElement("link"), { rel: "prefetch", href: to })); }
  tap = { x, y, t: setTimeout(() => { tap = 0; if (k >= 0 && live) location.href = M.W[k].href; }, G.touch ? 320 : 250) };
}
/* the crooked one drops, and its neighbours start to give */
function knock(h) {
  const { o, first } = h; root.remove("name-loose"); hover.h = null; M.hold = false;
  const p = loosen([o], () => [h.side * rnd(20, 70), -190, 0, true])[0]; if (!Play.calm) { p.x = h.px + h.side * h.w * .3; p.y = h.py + h.w * .4; p.a = Math.round(hangAngle(h) / TURN) * TURN; }
  const near = ink.filter(n => there(n) && n.ink > .55 && Math.hypot(n.x - o.x, n.y - o.y) < geo.cw * 1.5).sort(() => Math.random() - .5).slice(0, first ? 2 : 1);
  const id = setTimeout(() => { if (live && !whole && pieces.includes(p)) near.forEach(n => hang(n, pick([-1, 1]), pick([1, 2]))); }, Play.calm ? 0 : 260); offs.push(() => clearTimeout(id));
}

/* ---------- arriving: the pictures fly up and form the name ---------- */
function assemble() {
  /* on every visit and reload, but not when coming back from a project page */
  const how = performance.getEntriesByType("navigation")[0]?.type, inside = document.referrer.startsWith(location.origin + "/");
  if (M.cv.parentNode.classList.contains("drawn") || how === "back_forward" || how !== "reload" && inside || quiet() || document.hidden || scrollY > 20 || location.hash.length > 1) return false;
  /* on a very wide screen one picture brings its neighbours along, so there are never more than about 800 in the air */
  const each = Math.ceil(ink.length / 800);
  ink.forEach((o, n) => { take(o, true); if (n % each) return; const p = piece(o, 0, 0, 0, false); p.also = ink.slice(n + 1, n + each); p.a = 0;
    /* thrown up from under the screen, fanned out over its whole width */
    const across = (o.x - geo.nx) / geo.nw; p.lie = p.s = geo.cw * rnd(1.8, 4); p.x = clamp((o.x + across * geo.w) / 2 + rnd(-150, 150), 10, geo.w - 10); p.y = geo.h + p.lie + rnd(0, 120);
    fly(p, across * .6 + (geo.ny + geo.nh - o.y) / geo.nh * .14 + rnd(0, .12), 1); p.rise = true; p.fy = p.y; p.time = rnd(.5, .68); p.u = -p.wait / p.time;
  });
  M.draw(); M.busy = whole = true; go(); return true;
}

/* ---------- on and off ---------- */
/* the window changed its size while the name was broken: the same places stay empty, and the tiles lie under them */
function lost() { if (!geo || whole || !pieces) return null; const o = [...pieces, ...hangs.filter(h => !h.first)].map(p => p.o); return o.length ? { w: geo.cw / geo.nw, at: o.map(o => [(o.x - geo.nx) / geo.nw, (o.y - geo.ny) / geo.nw]) } : null; }
function relay(was) { if (!was) return; const r = Math.max(was.w, geo.cw / geo.nw) * .55, list = ink.filter(o => { const u = (o.x - geo.nx) / geo.nw, v = (o.y - geo.ny) / geo.nw; return was.at.some(q => Math.abs(q[0] - u) < r && Math.abs(q[1] - v) < r * .5625); }); let big = 0; loosen(list, () => [rnd(-60, 60), 0, 0, Math.random() < .12 && big++ < 5]); if (list.length) settleNow(); }
function setup(keep) {
  cancelAnimationFrame(raf); raf = 0; clearTimeout(timer); hangs?.forEach(h => clearInterval(h.t)); pieces = []; hangs = []; lift = grab = over = null; M.busy = whole = false; told = true; M.hold = false; M.gone.fill(0); ov.classList.remove("on"); root.remove("name-tile", "name-loose", "name-drag"); clearTimeout(tap?.t); tap = 0; if (!keep) allBack(); measure(); survey();
}
function begin() {
  if (!live || M) return; M = window.Mosaic; if (!M) return;
  hero = document.querySelector(".hero"); ov = Object.assign(document.createElement("canvas"), { className: "name-fall" }); ov.setAttribute("aria-hidden", "true"); c = ov.getContext("2d");
  hero.append(ov); root.add("name-live");
  setup(); M.spell = SPELL; M.after = paintHangs; M.laid = () => { const was = lost(); setup(was); invite(); relay(was); };
  if (!assemble()) { M.draw(); invite(); } M.reveal(); wobble();
  const on = (t, n, f, o) => { t.addEventListener(n, f, o); offs.push(() => t.removeEventListener(n, f, o)); };
  on(window, "pointermove", drag, { capture: true, passive: true }); on(window, "pointerdown", down, true); on(window, "pointerup", up, true); on(window, "pointercancel", e => { if (grab && e.pointerId === grab.id) { const G = grab; G.t = -1e9; up(e); up.last = null; } }, true); on(window, "click", click, true);
  on(window, "mousedown", e => { if (grab) e.preventDefault(); }, true); on(M.cv, "dragstart", e => e.preventDefault());
  on(window, "pageshow", e => { if (e.persisted) mend(); });
  const io = new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen) { if (pieces.length || lift) go(); } else { cancelAnimationFrame(raf); raf = 0; if (whole) mend(); } }); io.observe(hero); offs.push(() => io.disconnect());
  let hh = hero.offsetHeight; const ro = new ResizeObserver(() => { if (hero.offsetHeight === hh && hero.clientWidth === geo.w) return; hh = hero.offsetHeight; const o = geo; if (Math.abs(M.cv.width / M.d - M.cv.clientWidth) > 1) return void (hh = 0);      /* the tiles are laid anew in a moment, and then it all comes again through M.laid */
    measure();
    /* the name kept its size and only the text next to it grew: every place in it moves along, and the pile moves with the reel */
    if (o.w === geo.w && Math.abs(o.nw - geo.nw) + Math.abs(o.nh - geo.nh) < 1) { const dx = geo.nx - o.nx, dy = geo.ny - o.ny; cells.forEach(k => { k.x += dx; k.y += dy; }); hangs.forEach(h => { h.px += dx; h.py += dy; }); if (lift) { lift.x += dx; lift.y += dy; }
      pieces.forEach(p => { if (p.st === "rest") p.y += geo.ledge - o.ledge; }); rebuild(); if (pieces.length || lift) go(); return; }
    geo = o; const was = lost(); setup(was); M.draw(); invite(); relay(was); }); ro.observe(hero); offs.push(() => ro.disconnect());
  offs.push(Play.on("hit", struck), Play.on("sweep", brush), Play.on("fixed", done));
}
Play.add({ id: "name", title: WORDS.title, blurb: WORDS.blurb, kind: "place", on: true,
  start() {
    if (!Play.home) return; live = true;
    if (!document.querySelector("link[data-name]")) { const l = Object.assign(document.createElement("link"), { rel: "stylesheet", href: Play.root + "name.css" }); l.dataset.name = ""; l.onload = begin; document.head.append(l); } else begin();
    addEventListener("mosaic", begin); offs.push(() => removeEventListener("mosaic", begin));
  },
  stop() {
    live = false; orb = null; offs.forEach(f => f()); offs = []; clearTimeout(wob); if (!M) return; setup(); clearTimeout(tap?.t); tap = 0; M.after = M.laid = M.spell = null; M.draw(); ov.remove(); root.remove("name-live"); M = null; geo = null;
  } });
})();
