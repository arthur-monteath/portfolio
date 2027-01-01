"use strict";
/* The stones of the role buttons. Pick one up, throw it, and it breaks if it hits something hard enough.
   This file owns the stones: the hand, the flight, the pieces. Only the little Arthur (buddy.js) puts them back: he asks Gems.due() what there is to do.
   While he is kept from it, hidden or paused, they stay where they are. Positions are CSS pixels in the window. */
(() => {
const R = 20, BOX = 44, FINE = 3;                              // the stone's radius and its picture in page pixels; how finely the pieces are drawn
const PULL = 2600, HARD = 1080, FAST = 2800;                   // gravity px/s²; a hit this fast breaks it; no throw is faster than this
const LINGER = 1500, ALONE = 9000;                             // ms on the ground before he comes; when it goes home by itself, only if the site is built without him
const GROUND = ".reel .screen, .band, .shot, .kb, body > footer";   // the same edges he walks on

const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), now = () => performance.now(), root = document.documentElement.classList;
const W = () => document.documentElement.clientWidth, H = () => innerHeight, small = () => W() <= 700, quiet = () => Play.calm || Play.still;
let gems = [], layer, hole, offs = [], raf = 0, last = 0, clock = 0, hand = null, mute = false, tops = [];

/* ---------- pieces: one is a whole stone (pts: null) or a shard of it ---------- */
function body(g, pts) {
  const b = { g, pts: null, c: [0, 0], x: 0, y: 0, vx: 0, vy: 0, a: 0, spin: 0, st: "fly", on: null, off: 0, hits: 0, keep: null }, el = b.el = document.createElement("canvas"), q = el.getContext("2d");
  let half = BOX / 2;
  if (pts) { const n = pts.length; b.c = [pts.reduce((s, p) => s + p[0], 0) / n, pts.reduce((s, p) => s + p[1], 0) / n]; b.pts = pts.map(p => [p[0] - b.c[0], p[1] - b.c[1]]); half = Math.ceil(Math.max(...b.pts.map(p => Math.hypot(...p)))) + 3; }
  b.half = half; el.width = el.height = half * 2 * FINE; el.style.width = el.style.height = half * 2 + "px"; el.className = "gem";
  q.scale(FINE, FINE); q.translate(half, half); q.beginPath(); b.pts ? b.pts.forEach((p, i) => i ? q.lineTo(...p) : q.moveTo(...p)) : q.arc(0, 0, R - .1, 0, 7); q.closePath(); q.save(); q.clip();
  q.imageSmoothingQuality = "high"; q.drawImage(g.pic, -BOX / 2 - b.c[0], -BOX / 2 - b.c[1], BOX, BOX); q.restore();
  /* the broken faces: light where they look up, dark where they look down */
  if (b.pts) { q.lineWidth = 1.1; q.lineCap = "round"; b.pts.forEach((p, i) => { const o = b.pts[(i + 1) % b.pts.length], nx = o[1] - p[1], ny = p[0] - o[0], l = Math.hypot(nx, ny) || 1, up = -(ny / l) * .8 - nx / l * .45; q.strokeStyle = up > 0 ? `rgb(255 255 255 / ${.25 + up * .6})` : `rgb(8 8 20 / ${.3 - up * .35})`; q.beginPath(); q.moveTo(...p); q.lineTo(...o); q.stroke(); }); }
  el.addEventListener("pointerdown", e => press(e, g, b)); el.addEventListener("contextmenu", e => e.preventDefault());
  layer.append(el); g.parts.push(b); return b;
}
const low = b => b.pts ? Math.max(...b.pts.map(p => p[0] * Math.sin(b.a) + p[1] * Math.cos(b.a))) : R;      // from its middle down to what touches the ground
const paint = b => { const s = b.el.style, t = (x, y) => s.transform = `translate(${x - b.half}px,${y - b.half}px) rotate(${b.a}rad)`;
  if (b.st === "carried") return t(...b.at);
  const lies = b.st === "rest", r = lies && b.on?.getBoundingClientRect();
  if (lies && !b.on) { b.x = clamp(b.x, 12, W() - 12); b.y = H() - low(b); s.position = "fixed"; s.top = "100%"; t(b.x, -low(b)); }
  else if (lies) { b.x = r.left + b.off * r.width; b.y = r.top - low(b); s.position = "absolute"; s.top = "0"; t(b.x + scrollX, b.y + scrollY); }
  else { s.position = "fixed"; s.top = "0"; t(b.x, b.y); } };
const discard = b => { b.el.remove(); const i = b.g.parts.indexOf(b); if (i >= 0) b.g.parts.splice(i, 1); };

/* cracks run from a point near the blow to the rim; both sides of a crack share the same bent line, so the pieces fit */
function crack(tx, ty) {
  const n = 7, cx = tx * R * .34, cy = ty * R * .34, turn = rnd(0, 7), rays = [];
  for (let i = 0; i < n; i++) { const a = turn + (i + rnd(-.27, .27)) / n * Math.PI * 2, k = Math.cos(a) * cx + Math.sin(a) * cy, d = -k + Math.sqrt(k * k + R * R - cx * cx - cy * cy), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, m = rnd(.42, .6), w = rnd(-.13, .13) * d; rays.push({ rim: Math.atan2(y, x), mid: [cx + Math.cos(a) * d * m - Math.sin(a) * w, cy + Math.sin(a) * d * m + Math.cos(a) * w] }); }
  const out = [];
  rays.forEach((p, i) => { const q = rays[(i + 1) % n]; let to = q.rim; while (to < p.rim) to += Math.PI * 2; const arc = [], s = Math.max(2, Math.ceil((to - p.rim) / .22)); for (let k = 0; k <= s; k++) { const a = p.rim + (to - p.rim) * k / s; arc.push([Math.cos(a) * R, Math.sin(a) * R]); }
    /* the two widest also break across */
    if (to - p.rim > 1.02) out.push([[cx, cy], p.mid, q.mid], [p.mid, ...arc, q.mid]); else out.push([[cx, cy], p.mid, ...arc, q.mid]); });
  return out;
}
function smash(b, nx, ny, keep) {                              // nx, ny: which way the wall or the floor lies
  const g = b.g, { x, y, vx, vy, a } = b, cos = Math.cos(a), sin = Math.sin(a), hit = Math.min(Math.hypot(vx, vy), 1700); discard(b);
  crack(nx * cos + ny * sin, ny * cos - nx * sin).forEach(p => { const s = body(g, p), [ux, uy] = s.c, ox = ux * cos - uy * sin, oy = ux * sin + uy * cos; s.x = x + ox; s.y = y + oy; s.a = a; s.keep = keep;
    s.vx = vx * (nx ? -.18 : .22) + ox * rnd(5, 11) + rnd(-50, 50); s.vy = (ny ? -hit * rnd(.12, .32) : vy * .3 - rnd(40, 220)) + oy * 5; s.spin = rnd(-11, 11); paint(s); });
  if (!Play.calm) for (let i = 0; i < 6; i++) { const t = rnd(0, 6), c = body(g, [[0, -2.6], [2.4, 1.6], [-2.2, 2]].map(p => [p[0] * rnd(.7, 1.3) + Math.cos(t) * 11, p[1] * rnd(.7, 1.3) + Math.sin(t) * 11])); g.parts.pop(); c.el.classList.add("chip"); c.chip = .5; c.x = x + nx * 14; c.y = y + ny * 14; c.vx = rnd(-260, 260) - nx * 160; c.vy = -rnd(120, 420); c.spin = rnd(-20, 20); chips.push(c); }
  g.rest = 0;
}
let chips = [];
/* the spell (buddy.js, spell.js): every stone that is out trembles, rises and circles around him, each kept together by its own path */
let orb = null;
function charm(g) {
  g.job = orb; const i = gems.indexOf(g), ph = i * 1.57 + rnd(-.3, .3), r = rnd(.5, .66), h = [-.7, .15, -.25, .55][i % 4] + rnd(-.1, .1), w = rnd(1.1, 1.35);
  g.parts.forEach((b, k) => { const q = b.el.getBoundingClientRect(); if (b.st === "rest") { b.x = q.left + q.width / 2; b.y = q.top + q.height / 2; } b.st = "float"; b.on = b.keep = null; b.roll = b.thrown = b.gift = false; b.f = { x: b.x, y: b.y, u: -rnd(0, .3), ph: ph + k * .16, r: r * rnd(.94, 1.06), h: h + rnd(-.09, .09), w, turn: rnd(-2.4, 2.4), j: 0, jx: 0, jy: 0 }; });
}
function hover(b, dt) {
  const f = b.f; f.j -= dt; if (f.j < 0) { f.j = .07; f.jx = rnd(-1, 1) * orb.shake; f.jy = -Math.abs(rnd(0, 1.6)) * orb.shake; }
  if (orb.up) f.u = Math.min(1, f.u + dt / 1.5); const u = clamp(f.u, 0, 1), e = u * u * (3 - 2 * u), q = orb.at(f); b.x = f.x + (q.x - f.x) * e + f.jx * (1 - e); b.y = f.y + (q.y - f.y) * e + f.jy * (1 - e); b.a += f.turn * e * dt * (1 + orb.spin * .3); b.el.style.zIndex = u > .6 && q.z > 0 && !(Math.abs(b.x - orb.cx) < 48 && Math.abs(b.y - orb.cy + 56) < 38) ? 10 : "";      // in front of him, but never of his eyes
}

/* ---------- flight ---------- */
function move(b, dt) {
  const g = b.g, r = b.pts ? b.half - 3 : R; let px = b.x, py = b.y;
  if (b.roll) {                                                // a whole stone rolls out, and off the edge if there is one
    const t = b.on ? b.on.getBoundingClientRect() : null; b.vx -= Math.sign(b.vx) * Math.min(Math.abs(b.vx), (150 + Math.abs(b.vx) * .9) * dt); b.x += b.vx * dt; b.a += b.vx * dt / R; b.y = (t ? t.top : H()) - R;
    if (b.x < R || b.x > W() - R) { b.x = clamp(b.x, R, W() - R); b.vx *= -.5; }
    if (t && (b.x < t.left - 4 || b.x > t.right + 4)) { b.roll = false; b.on = null; b.vy = 0; return; }
    if (Math.abs(b.vx) < 9) lie(b, b.on); return;
  }
  b.vy += PULL * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.spin * dt;
  if (b.chip) return;
  if (b.gift && !b.pts && Math.hypot(b.vx, b.vy) < 1500 && window.Buddy?.wants(b.x, b.y, true)) return give(g, b);
  const wall = b.x < r ? -1 : b.x > W() - r ? 1 : 0;
  if (wall) { b.gift = false; b.x = clamp(b.x, r, W() - r); const v = Math.abs(b.vx); if (!b.pts && v > HARD) return smash(b, wall, 0); b.vx *= -.5; b.spin *= -.6; }
  if (b.keep) { const k = b.keep.getBoundingClientRect(), a = k.left + r, z = k.right - r; if (b.x < a && b.vx < 0 || b.x > z && b.vx > 0) { b.x = clamp(b.x, a, z); b.vx *= -.4; } }
  /* the letters of the name are in the way of a thrown stone, and they give */
  if (b.thrown && !b.pts && Math.hypot(b.x - b.from[0], b.y - b.from[1]) > 50) { const v = Math.hypot(b.vx, b.vy), M = window.Mosaic; if (v > 700 && M?.at && !M.busy && letters(M, b)) { b.thrown = b.gift = false; Play.emit("hit", { x: b.x, y: b.y, vx: b.vx / 1000, vy: b.vy / 1000 }); if (v > HARD) return smash(b, b.vx / v, b.vy / v); b.vx *= -.3; b.vy *= .4; } }
  if (b.vy <= 0) return;
  let on, top = H(), l = low(b); for (const t of tops) if (t.top < top && b.x > t.left - 4 && b.x < t.right + 4 && py + l <= t.top + 3 && b.y + l >= t.top) { top = t.top; on = t.el; }
  if (on && b.pts && g.parts.some(o => o !== b && o.on && !shows(o))) { on = null; top = H(); }      // the rest of it lies further up or down the page: this piece stays with the window, so that all of them can be in sight at once
 
  if (b.y + l < top) return;
  b.y = top - l; b.gift = false; const v = b.vy; if (!b.pts && v > HARD) return smash(b, 0, 1, on);
  b.hits++; b.vx *= b.pts ? .6 : .8; b.spin = b.pts ? rnd(-8, 8) : b.vx / R;
  if (v > 150 && b.hits < (b.pts ? 4 : 7)) { b.vy = -v * (b.pts ? rnd(.22, .38) : .42); return; }
  if (!b.pts) { b.roll = true; b.on = on || null; b.vy = 0; return; }
  /* a shard comes to lie on the flat side that is nearest to the ground */
  b.vx = b.vy = 0; b.on = on || null; b.st = "settle"; let best = 9; b.pts.forEach((p, i) => { const o = b.pts[(i + 1) % b.pts.length]; if (Math.hypot(o[0] - p[0], o[1] - p[1]) < 6) return; let d = Math.atan2(o[0] - p[0], o[1] - p[1]) - Math.PI / 2 - b.a; for (const e of [d, d + Math.PI]) { const w = e - Math.round(e / Math.PI / 2) * Math.PI * 2, was = b.a; b.a = was + w; const deep = low(b), side = b.pts[i][0] * Math.sin(b.a) + b.pts[i][1] * Math.cos(b.a); b.a = was; if (deep - side < 1.2 && Math.abs(w) < Math.abs(best)) best = w; } }); b.to = b.a + (best === 9 ? 0 : best);
}
const letters = (M, b) => { const v = Math.hypot(b.vx, b.vy) || 1; return [0, R].some(k => M.at({ clientX: b.x + b.vx / v * k, clientY: b.y + b.vy / v * k }) >= 0); };
function lie(b, on) { b.st = "rest"; b.roll = false; b.on = on || null; b.vx = b.vy = 0; if (on) { const r = on.getBoundingClientRect(); b.off = (b.x - r.left) / r.width; } paint(b); }
function settle(b, dt) { b.a += (b.to - b.a) * Math.min(1, dt * 22); b.y = (b.on ? b.on.getBoundingClientRect().top : H()) - low(b); if (Math.abs(b.to - b.a) < .02) { b.a = b.to; lie(b, b.on); } }
function ride(b, dt) {                                         // on its own way back into the socket
  const h = b.home, s = h.to ? h.to() : middle(b.g); h.u = Math.min(1, h.u + dt / h.time); if (h.u < 0) return; const e = h.u * h.u * (3 - 2 * h.u); b.x = h.x + (s.x + b.c[0] - h.x) * e; b.y = h.y + (s.y + b.c[1] - h.y) * e - Math.sin(h.u * Math.PI) * 34; b.a = h.a * (1 - e); if (h.u === 1) { if (h.to) { b.st = "held"; h.done(); } else b.st = "there"; }
}
const look = () => { tops = small() ? [] : [...document.querySelectorAll(GROUND)].map(el => { const r = el.getBoundingClientRect(); return { el, top: r.top, left: r.left, right: r.right, h: r.height }; }).filter(t => t.h && t.top > 0 && t.top < H()); };
const busy = b => b.st === "float" || b.st === "fly" || b.st === "settle" || b.st === "home";
function advance(dt) {
  if (orb) out().forEach(charm); look(); for (const g of gems) { for (const b of g.parts.slice()) { if (!g.parts.includes(b)) continue; if (b.st === "fly") move(b, dt); else if (b.st === "settle") settle(b, dt); else if (b.st === "home") ride(b, dt); else if (b.st === "float") orb ? hover(b, dt) : b.st = "fly"; }
    if (g.parts.length && g.parts.every(b => b.st === "there")) seat(g); }
  chips = chips.filter(c => { move(c, dt); c.chip -= dt; if (c.chip > 0) return true; c.el.remove(); return false; });
}
const go = () => { if (!raf) { last = now(); raf = requestAnimationFrame(frame); } };
function frame(t) {
  raf = 0; const dt = clamp((t - last) / 1000, .001, .05); last = t; for (let n = Math.ceil(dt / .012), k = 0; k < n; k++) advance(dt / n);
  let more = chips.length > 0; chips.forEach(paint); gems.forEach(g => g.parts.forEach(b => { if (busy(b)) { more = true; paint(b); } })); if (more) raf = requestAnimationFrame(frame);
}
/* reduced motion: straight to where it all comes to lie */
const rush = () => { for (let n = 0; n < 1500 && gems.some(g => g.parts.some(busy)); n++) advance(1 / 80); gems.forEach(g => g.parts.forEach(paint)); };
const run = () => Play.calm ? rush() : go();

/* ---------- socket ---------- */
const middle = g => { const r = g.img.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; };
const inView = p => p.y > 24 && p.y < H() - 8, shows = b => { const r = b.el.getBoundingClientRect(); return !b.on || r.top > 34 && r.top + b.half < H(); };      // on the floor of the window it always shows
const empty = g => { g.img.src = hole.src; g.btn.classList.add("empty"); g.btn.classList.remove("seated"); };
function seat(g, still) {
  while (g.parts.length) discard(g.parts[0]); g.img.src = g.src; g.btn.classList.remove("empty"); g.kept = false; g.job = null; g.rest = 0; g.tries = 0;
  if (!still) { g.btn.classList.add("seated"); setTimeout(() => g.btn.classList.remove("seated"), 450); }
}
/* only for a site built without the little Arthur */
function goHome(g) {
  g.job = null; if (!g.parts.length) return; if (hand?.b && hand.g === g) return; const s = middle(g); if (quiet() || Play.reel || document.hidden || !inView(s) && !g.parts.some(shows)) return seat(g, true);
  loose(g); g.parts.forEach((b, i) => { b.st = "home"; b.a = Math.atan2(Math.sin(b.a), Math.cos(b.a)); b.home = { x: b.x, y: b.y, a: b.a, u: -i * .09, time: .55 }; }); go();
}
/* whatever hangs from his hand is a thing of its own again, exactly where it was */
function loose(g) { g.parts.forEach(b => { if (b.st === "float") { b.el.style.zIndex = ""; b.st = "fly"; b.vx = rnd(-90, 90); b.vy = rnd(-60, 30); b.hits = 0; b.spin = rnd(-6, 6); return; } if (b.st !== "carried") return; const r = b.el.getBoundingClientRect(); b.x = r.left + r.width / 2; b.y = r.top + r.height / 2; layer.append(b.el); b.st = "fly"; b.vx = rnd(-40, 40); b.vy = 0; b.hits = 0; b.spin = rnd(-3, 3); b.keep = b.on = null; b.roll = b.thrown = false; paint(b); }); }

/* ---------- the visitor's hand ---------- */
function press(e, g, b) {
  if (e.button || hand || b && (b.st === "home" || b.st === "there")) return; mute = false;
  hand = { id: e.pointerId, g, b, touch: e.pointerType === "touch", x: e.clientX, y: e.clientY, t: now(), on: false, ok: !!b, log: [] };
}
function pick(e) {
  const h = hand, g = h.g; if (h.b && (!g.parts.includes(h.b) || h.b.st === "home" || h.b.st === "there")) return void (hand = null);      // it broke under the finger, or is on its way home
  h.on = true; mute = true; root.add("gem-drag"); getSelection()?.removeAllRanges(); try { layer.setPointerCapture(h.id); } catch {}
  if (!h.b) { if (g.parts.length || g.kept) return void (hand = null, root.remove("gem-drag")); const s = middle(g); h.b = body(g, null); h.b.x = s.x; h.b.y = s.y; empty(g); }
  if (g.job) { g.job = null; loose(g); run(); }                // out of his hands
  const b = h.b; h.dx = b.x - h.x; h.dy = b.y - h.y; b.st = "held"; b.roll = false; b.keep = b.on = null; b.el.classList.add("up"); g.rest = 0;
}
function drag(e) {
  const h = hand; if (!h || e.pointerId !== h.id) return; if (!h.touch && !e.buttons) return release(e);
  if (!h.on) { if (!h.ok && h.touch || Math.hypot(e.clientX - h.x, e.clientY - h.y) < 5) return; pick(e); if (!hand) return; }
  const t = now(), b = h.b; h.log.push([t, e.clientX, e.clientY]); while (h.log.length > 2 && t - h.log[0][0] > 90) h.log.shift(); h.dx *= .8; h.dy *= .8;
  b.x = clamp(e.clientX + h.dx, 0, W()); b.y = clamp(e.clientY + h.dy, 0, H()); if (!b.pts && !Play.calm) { const a = h.log[0]; b.a = Math.sin(b.a) * .6 + clamp((e.clientX - a[1]) / Math.max(t - a[0], 16) * .3, -.5, .5) * .4; } paint(b);
  if (!b.pts) Play.emit("offer", { x: b.x, y: b.y });
}
function release(e) {
  const h = hand; if (!h || e.pointerId !== h.id) return; hand = null; if (!h.on) return; root.remove("gem-drag"); setTimeout(() => mute = false); try { layer.releasePointerCapture(h.id); } catch {}
  const b = h.b, g = h.g, a = h.log[0], z = h.log[h.log.length - 1], stale = !a || e.type === "pointercancel" || now() - z[0] > 90, dt = a ? Math.max(z[0] - a[0], 16) / 1000 : 1; let vx = stale ? 0 : (z[1] - a[1]) / dt, vy = stale ? 0 : (z[2] - a[2]) / dt; const v = Math.hypot(vx, vy), k = Math.min(1, FAST / (v || 1)), s = middle(g);
  b.el.classList.remove("up"); Play.emit("offer", null); if (!b.pts && e.type !== "pointercancel" && window.Buddy?.wants(b.x, b.y)) return give(g, b);
  if (!b.pts && Math.hypot(b.x - s.x, b.y - s.y) < 30 && v < 900) return seat(g);      // fitted back by hand
  b.st = "fly"; b.vx = vx * k; b.vy = vy * k; b.hits = 0; b.spin = b.pts ? rnd(-9, 9) : b.vx / R * .35; b.thrown = v > 600; b.gift = v * k < 1500;                  // tossed gently, and it has not touched anything yet: that can be a present
  b.from = [b.x, b.y]; g.rest = 0; g.tries = 0; run();
}
/* put into his hands, or tossed to him gently: he keeps it, and the projects are sorted by it */
const give = (g, b) => { b.st = "held"; window.Skill.pick(g.role, { again: true, hand: true }); };
/* a finger that moves up or down at once is scrolling the page; one that waits a moment, or moves sideways, has the stone */
function swipe(e) { const h = hand; if (!h || !h.touch || h.b && !h.on) return; if (h.on || h.ok) return e.preventDefault(); const t = [...e.changedTouches][0], dx = Math.abs(t.clientX - h.x), dy = Math.abs(t.clientY - h.y); if (now() - h.t > 130 || dx > dy) { h.ok = true; e.preventDefault(); } else hand = null; }

/* ---------- what there is to do ---------- */
/* stones that are out, in sight, and in nobody's hands; and those that have been lying still long enough (longer after each time he had to give up) */
const of = r => gems.find(g => g.role === r), out = () => gems.filter(g => g.parts.length && !g.job && !(hand?.on && hand.g === g) && g.parts.every(b => b.st !== "there" && shows(b)));
const due = () => { const t = now(); gems.forEach(g => { if (!g.parts.length || g.parts.some(b => b.st !== "rest")) g.rest = 0; else g.rest ||= t; }); return out().filter(g => g.rest && t - g.rest > LINGER + Math.min(g.tries, 4) * 700); };
const watch = () => { if (!document.hidden && !Play.ideas.some(i => i.id === "buddy" && i.live)) { due(); gems.forEach(g => { if (g.rest && now() - g.rest > ALONE) goHome(g); }); } };

/* what he can do with one: g.job is his while he has it, and anyone may take it from him */
window.Gems = {
  due, out, broken: g => g.parts.length > 1,
  begin(g, job) { g.job = job; g.tries++; },
  lying: g => g.parts.filter(b => b.st === "rest"),
  take(b, prop, i) { const p = prop.getBoundingClientRect(), r = b.el.getBoundingClientRect(); b.st = "carried"; b.at = [r.left + r.width / 2 - p.left, r.top + r.height / 2 - p.top]; b.el.style.top = "0"; b.el.style.position = ""; b.el.style.transition = "none"; prop.append(b.el); paint(b); b.el.offsetWidth; b.el.style.transition = ""; b.at = b.pts ? [(i % 3 - 1) * 6, (i / 3 | 0) * -5 + 3] : [0, 0]; if (!b.pts) b.a = 0; paint(b); },
  spread(g) { g.parts.forEach(b => { b.at = [b.c[0] * 2.3, b.c[1] * 2.3]; b.a = rnd(-.5, .5); paint(b); }); },
  join(g, i) { const b = g.parts[i]; if (b) { b.at = b.c.slice(); b.a = 0; paint(b); } },
  fuse(g, prop) { while (g.parts.length) discard(g.parts[0]); const b = body(g, null); b.st = "carried"; b.at = [0, 0]; b.el.classList.add("whole-again"); prop.append(b.el); b.el.style.position = ""; paint(b); },
  socket(g) { const s = middle(g); return inView(s) ? s : null; },
  /* from his hand into the socket */
  seat(g) { if (Play.calm) return seat(g); loose(g); g.parts.forEach(b => { b.st = "home"; b.a = 0; const s = middle(g), d = Math.hypot(b.x - s.x, b.y - s.y); b.home = { x: b.x, y: b.y, a: 0, u: 0, time: .07 + d / 900 }; }); go(); },
  drop(g) { g.job = null; loose(g); run(); },
  /* the spell: up they go, and then all of them into their sockets at once; or it is broken, and they fall */
  charm(o) { orb = o; go(); },
  spots: () => gems.flatMap(g => g.parts.filter(b => b.st === "float").map(b => [b.x, b.y])),
  release(ok, gone) { if (!orb) return; const o = orb; orb = null; gems.forEach(g => { if (g.job !== o || !g.parts.some(b => b.st === "float")) return; if (!ok && !(gone && !inView(middle(g)))) return this.drop(g);      // broken because the page was scrolled away: they find their sockets, they do not fall where nobody has thrown them
      g.parts.forEach((b, i) => { b.el.style.zIndex = ""; b.st = "home"; b.a = Math.atan2(Math.sin(b.a), Math.cos(b.a)); b.home = { x: b.x, y: b.y, a: b.a, u: -i * .04, time: .42 }; }); }); go(); },
  /* the stone of the skill that is picked is his to keep: it leaves its socket, and comes back when another one is picked */
  state: r => { const g = of(r); return !g ? "none" : g.kept ? "kept" : g.parts.length ? "out" : "in"; },
  fly(r, to, done, at) { const g = of(r), s = g && (at || middle(g)); if (!g || g.kept || g.parts.length || Play.calm || !inView(s)) return false; const b = body(g, null), p = to(); empty(g); g.job = "gift"; b.st = "home"; b.el.classList.add("up"); b.home = { x: s.x, y: s.y, a: 0, u: 0, time: .16 + Math.hypot(p.x - s.x, p.y - s.y) / 1500, to, done }; go(); return true; },
  hand(r, prop) { const g = of(r); if (!g || g.parts.length > 1) return false; let b = g.parts[0]; if (b && b.st === "rest") return false; if (!b) { b = body(g, null); empty(g); const p = prop.getBoundingClientRect(); b.x = p.left; b.y = p.top; paint(b); } g.job = "gift"; g.kept = false; b.el.classList.remove("up"); this.take(b, prop, 0); return true; },
  keep(r) { const g = of(r); if (!g || g.parts.length && g.job !== "gift") return; while (g.parts.length) discard(g.parts[0]); empty(g); g.job = null; g.kept = true; },
  back(r, from) { const g = of(r); if (!g || !g.kept && g.job !== "gift") return; while (g.parts.length) discard(g.parts[0]); g.kept = false; if (!from || quiet() || !inView(middle(g))) return seat(g, true); const b = body(g, null), s = middle(g); b.x = from.x; b.y = from.y; b.st = "home"; b.home = { x: b.x, y: b.y, a: 0, u: 0, time: .16 + Math.hypot(b.x - s.x, b.y - s.y) / 1500 }; go(); },
};

/* ---------- on and off ---------- */
Play.add({ id: "gems", title: "The loose stones", blurb: "The four round stones of the role buttons can be picked up and thrown. They break, and the little Arthur puts them back together.", kind: "place", on: true,
  start() {
    const btns = [...document.querySelectorAll(".roles button[data-role]")]; if (!btns.length) return;
    document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href: Play.root + "gems.css" }));
    layer = document.createElement("div"); layer.className = "gems"; layer.setAttribute("aria-hidden", "true"); document.body.append(layer);
    hole = new Image(); hole.src = new URL("../img/role-empty.webp", Play.root).href;
    const on = (t, n, f, o) => { t.addEventListener(n, f, o); offs.push(() => t.removeEventListener(n, f, o)); };
    gems = btns.map(btn => { const img = btn.querySelector("img"), g = { btn, img, src: img.getAttribute("src"), role: btn.dataset.role, pic: new Image(), parts: [], job: null, rest: 0, tries: 0 }; g.pic.src = img.src; img.draggable = false;
      on(btn, "pointerdown", e => { const s = middle(g); if (!g.parts.length && !g.kept && Math.hypot(e.clientX - s.x, e.clientY - s.y) < s.w / 2 + 2 && g.pic.complete) press(e, g, null); });
      on(btn, "touchstart", () => { if (hand && !hand.b) hand.touch = true; }, { passive: true }); on(btn, "touchmove", swipe, { passive: false });      // a pen that scrolls counts as a finger
      on(btn, "dragstart", e => e.preventDefault()); on(btn, "contextmenu", e => { if (hand) e.preventDefault(); }); return g; });
    if (Play.role && Play.read("buddy-away") !== "1" && Play.ideas.some(i => i.id === "buddy" && i.live)) window.Gems.keep(Play.role);
    on(window, "pointermove", drag, { passive: true }); on(window, "pointerup", release); on(window, "pointercancel", release);
    on(window, "click", e => { if (mute) { mute = false; e.preventDefault(); e.stopPropagation(); } }, true);
    const ro = new ResizeObserver(() => gems.forEach(g => g.parts.forEach(b => b.st === "rest" && paint(b)))); ro.observe(document.body); offs.push(() => ro.disconnect()); on(window, "resize", () => gems.forEach(g => g.parts.forEach(b => b.st === "rest" && paint(b))));
    on(window, "pageshow", e => { if (e.persisted) gems.forEach(g => { g.job = null; if (g.parts.length) seat(g, true); }); });
    clock = setInterval(watch, 500); offs.push(() => clearInterval(clock)); root.add("gems-on");
    offs.push(Play.on("role", r => gems.forEach(g => { if (g.kept && g.role !== r) window.Gems.back(g.role); })));      // sorted by something else while he was busy: he cannot keep the old one
  },
  stop() { offs.forEach(f => f()); offs = []; cancelAnimationFrame(raf); raf = 0; hand = orb = null; gems.forEach(g => { g.job = null; if (g.parts.length) seat(g, true); }); chips.forEach(c => c.el.remove()); chips = []; layer?.remove(); root.remove("gems-on", "gem-drag"); gems = []; } });
})();
