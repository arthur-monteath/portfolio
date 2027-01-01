"use strict";
/* THE SPELL: what the page looks like while the little Arthur has the hat on. buddy.js fetches this file only when he is going to need it, and tells it what to do;
   the stones (gems.js) and the tiles (name.js) ask orb.at() where to float. Everything here is drawn in his own pixels, two by two, and nothing takes the pointer.
   Nothing blinks: the dark comes and goes once, slowly. */
window.Spell = (() => {
const PX = 2, INK = [15, 7, 34], C = ["#ffffff", "#dcc8ff", "#a77bff", "#6b3fd0", "#3a2080"];
const RUNES = ["..#..|.###.|#.#.#|..#..|..#..", "#...#|##.##|#.#.#|#...#|#...#", "..##.|..#.#|..#..|###..|###..", "#....|###..|#####|###..|#....", "..#..|.#...|#....|.#...|..#..", "..#..|...#.|....#|...#.|..#..", ".###.|#...#|#.#.#|#...#|.###.", "#.#.#|.###.|..#..|..#..|.###.", "####.|#..#.|####.|#....|#....", "..#..|.#.#.|#...#|.#.#.|#.#.#"].map(r => r.split("|"));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), smooth = u => u * u * (3 - 2 * u);
const W = () => document.documentElement.clientWidth, H = () => innerHeight;

/* who(): { x, y: the ground under him, d: how far up he is (negative), eyes: [x, y] or null } in window pixels; each(dt): called before every picture */
function open(who, each) {
  const mk = (z, css = "") => { const c = document.createElement("canvas"); c.className = "spell"; c.setAttribute("aria-hidden", "true"); c.style.cssText = `position:fixed;left:0;top:0;z-index:${z};pointer-events:none;image-rendering:pixelated;max-width:none;${css}`; document.body.append(c); return c; };
  const veil = mk(3, "opacity:0;transition:opacity 1.1s steps(9)"), back = mk(3), front = mk(10), b = back.getContext("2d"), f = front.getContext("2d");
  let w = 0, h = 0, raf = 0, last = 0, t = 0, bits = [], over = 0, waves = [], flare = 0, lit = 0, gone = false;
  /* the dark: five shades, one dithered into the next, thinnest around him */
  const fit = () => { w = Math.ceil(W() / PX); h = Math.ceil(H() / PX); for (const c of [veil, back, front]) { c.width = w; c.height = h; c.style.width = w * PX + "px"; c.style.height = h * PX + "px"; }
    const p = who(), cx = p.x / PX, cy = (p.y - 190) / PX, far = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)), g = veil.getContext("2d"), im = g.createImageData(w, h), d = im.data;
    for (let y = 0, q = 0; y < h; y++) for (let x = 0; x < w; x++, q += 4) { const v = clamp((Math.hypot(x - cx, (y - cy) * 1.15) - 46) / (far * .8 - 46), 0, 1) ** .7 * 4, i = Math.min(4, Math.floor(v + BAYER[(y & 3) * 4 + (x & 3)] / 16)); d[q] = INK[0]; d[q + 1] = INK[1]; d[q + 2] = INK[2]; d[q + 3] = [196, 215, 229, 239, 247][i]; }
    g.putImageData(im, 0, 0); };
  const S = {
    eyes: false, rune: 0, sigil: 0, power: 0, pull: 0,
    /* where the loose things are: they shake while up is false, then each f = {ph, r, h, w} has its own path around him */
    orb: { up: false, shake: 0, a: 0, spin: .5, tight: 0, grip: 0, cx: 0, cy: 0, rx: 0, ry: 0,
      at(q) { const a = q.ph + this.a * q.w, k = 1 - this.grip * .52; return { x: this.cx + Math.cos(a) * this.rx * q.r * k, y: this.cy + q.h * this.ry * k + Math.sin(a) * this.rx * .2 * q.r * k, z: Math.sin(a) }; } },
    spots: () => [],
    dark() { veil.offsetWidth; veil.style.opacity = "1"; },
    ignite() { S.eyes = true; flare = 1; },
    /* it is done: a ring runs out over the page and takes the dark with it */
    slam() { waves.push({ t: 0, k: 1 }, { t: -.09, k: .6 }); veil.style.transition = "opacity .9s steps(9)"; veil.style.opacity = "0"; S.power = S.pull = 0; const p = mid(); for (let i = 0; i < 70; i++) { const a = rnd(0, 6.3), v = rnd(60, 330); bits.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 2.4, t: 0, life: rnd(.4, 1.1), big: Math.random() < .3 }); } },
    close(fast) { if (gone) return; gone = true; const ms = fast ? 380 : 700; for (const c of [veil, back, front]) { c.style.transition = `opacity ${ms}ms steps(6)`; c.offsetWidth; c.style.opacity = "0"; } setTimeout(kill, ms + 40); },
    kill,
  };
  function kill() { gone = true; cancelAnimationFrame(raf); removeEventListener("resize", fit); [veil, back, front].forEach(c => c.remove()); }
  const mid = () => { const p = who(); return { x: p.x, y: p.y + p.d - 116 }; };
  const dot = (g, x, y, c, s = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), s, s); };
  const ring = (g, cx, cy, rx, ry, c, from = 0, part = 1, skip = 0) => { const n = Math.ceil(Math.max(rx, ry) * 6.6); g.fillStyle = c; for (let i = 0; i < n * part; i++) { if (skip && i % skip === 0) continue; const a = from + i / n * Math.PI * 2; g.fillRect(Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), 1, 1); } };
  const line = (g, x0, y0, x1, y1, c, part = 1) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))); g.fillStyle = c; for (let i = 0; i <= n * part; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1); };
  const rune = (g, x, y, i, c) => { g.fillStyle = c; RUNES[i % RUNES.length].forEach((r, j) => { for (let k = 0; k < 5; k++) if (r[k] === "#") g.fillRect(Math.round(x) + k - 2, Math.round(y) + j - 2, 1, 1); }); };
  const age = (u, a = 0) => C[Math.min(4, a + Math.floor(u * (5 - a)))];
  let seed = 0;
  function paint(dt) {
    const p = who(), cx = p.x / PX, gy = Math.min(p.y - 6, H() - 34) / PX, m = mid(), my = m.y / PX, near = Math.min(1, W() / 520);
    b.clearRect(0, 0, w, h); f.clearRect(0, 0, w, h); if (S.eyes) lit = Math.min(1, lit + dt * 3); else lit = Math.max(0, lit - dt * 4);
    /* behind him a wheel of signs, once he floats */
    if (S.sigil > 0) { const R = Math.round(84 * near), k = smooth(clamp(S.sigil, 0, 1)), a = t * .22, c = S.pull ? C[2] : C[3]; ring(b, cx, my, R, R, c, a, k); ring(b, cx, my, R - 1, R - 1, C[4], a, k); ring(b, cx, my, R - 13, R - 13, c, -a, k, 6);
      const P = [...Array(7)].map((_, i) => [cx + Math.cos(-a * 1.3 + i / 7 * 6.2832) * (R - 14), my + Math.sin(-a * 1.3 + i / 7 * 6.2832) * (R - 14)]); if (k > .5) P.forEach((q, i) => line(b, ...q, ...P[(i + 3) % 7], C[4], (k - .5) * 2));
      for (let i = 0; i < 14 * k; i++) { const q = a + i / 14 * 6.2832; rune(b, cx + Math.cos(q) * (R - 7), my + Math.sin(q) * (R - 7), i, S.pull ? C[1] : C[2]); } }
    /* on the ground the circle he drew it all from */
    if (S.rune > 0) { const k = clamp(S.rune, 0, 1), R = Math.round(62 * near), a = -t * .5; for (const [d, c] of [[0, C[2]], [1, C[3]], [13, C[3]]]) ring(b, cx, gy, R - d, (R - d) * .23, c, a, k); for (let i = 0; i < 10 * k; i++) { const q = a + i / 10 * 6.2832; rune(b, cx + Math.cos(q) * (R - 6.5), gy + Math.sin(q) * (R - 6.5) * .23, i + 3, Math.sin(q) > 0 ? C[1] : C[2]); }
      if (S.power && Math.random() < dt * 40) { const q = rnd(0, 6.28); bits.push({ x: p.x + Math.cos(q) * R * PX, y: p.y - 6 + Math.sin(q) * R * .23 * PX, vx: 0, vy: -rnd(40, 130), t: 0, life: rnd(.6, 1.5), back: true }); } }
    /* embers from the whole floor, dust from everything that floats, and at the end all of it drawn into his fists */
    seed += dt; if (seed > .033) { seed = 0;
      if (S.power) for (let i = 0; i < 1 + S.power * w / 260; i++) bits.push({ x: rnd(0, W()), y: H() + rnd(-30, 6), vx: rnd(-14, 14), vy: -rnd(50, 190) * S.power, t: 0, life: rnd(1, 2.6), back: Math.random() < .7, big: Math.random() < .18 });
      if (S.orb.up || S.orb.shake) { const all = S.spots(); for (let i = 0; i < Math.min(7, all.length); i++) { const q = all[Math.random() * all.length | 0]; bits.push({ x: q[0] + rnd(-8, 8), y: q[1] + rnd(-5, 8), vx: rnd(-8, 8), vy: rnd(8, 34) * (S.orb.up ? 1 : -1), t: 0, life: rnd(.35, .9), back: true, big: Math.random() < .35 }); } }
      if (S.pull) for (let i = 0; i < 7; i++) { const a = rnd(0, 6.28), r = rnd(120, 300); bits.push({ x: m.x + Math.cos(a) * r, y: m.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 3, vy: -Math.sin(a) * r * 3, t: 0, life: .32, big: true }); }
      if (p.eyes && lit > .3) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) bits.push({ x: p.eyes[0] + s * rnd(10, 14), y: p.eyes[1] + rnd(-3, 1), vx: s * rnd(14, 44) * (1 + S.power), vy: -rnd(24, 78), t: 0, life: rnd(.25, .75), back: Math.random() < .5, big: Math.random() < .4 });
      if (bits.length > 420) bits.splice(0, bits.length - 420); }
    bits = bits.filter(q => { q.t += dt; if (q.t > q.life) return false; if (q.drag) { const k = Math.exp(-q.drag * dt); q.vx *= k; q.vy *= k; } q.x += q.vx * dt; q.y += q.vy * dt; const u = q.t / q.life; dot(q.back ? b : f, q.x / PX, q.y / PX, age(u, q.drag ? 0 : 1), q.big && u < .6 ? 2 : 1); return true; });
    /* the eyes themselves are in his pictures. Around them a streak that is long when they open and then breathes, and behind his head the glow */
    if (p.eyes && lit > 0) { flare = Math.max(0, flare - dt * 1.7); const ex = p.eyes[0] / PX, ey = p.eyes[1] / PX, L = (7 + Math.sin(t * 3) * 2 + smooth(flare) * 46 + S.pull * 9) * lit; for (const [r, o] of [[24, .14], [17, .2], [11, .34]]) { b.globalAlpha = o * lit * (1 + flare); b.fillStyle = C[2]; const R = r + Math.round(flare * 6); const V = Math.round(R * .8); for (let j = -V; j <= V; j++) { const k = Math.floor(Math.sqrt(V * V - j * j) * 1.5); b.fillRect(Math.round(ex) - k, Math.round(ey) + j, k * 2, 1); } } b.globalAlpha = 1;
      for (let i = -Math.round(L); i <= L; i++) { const u = Math.abs(i) / L; if (Math.abs(i) > 6) dot(f, ex + i, ey, C[u < .5 ? 1 : u < .75 ? 2 : 3]); } }
    waves = waves.filter(q => { q.t += dt; if (q.t < 0) return true; const u = q.t / .85; if (u >= 1) return false; const r = (1 - (1 - u) ** 2.2) * Math.hypot(w, h) * .8; for (let i = 0; i < 4; i++) if (r - i * 2 > 0) ring(f, cx, my, r - i * 2, (r - i * 2) * .82, C[Math.min(4, i + Math.floor(u * 3))], 0, 1, u > .4 ? 3 - (u > .7) : 0); return true; });
  }
  function frame(n) {
    raf = requestAnimationFrame(frame); const dt = clamp((n - last) / 1000, .001, .05); last = n; t += dt; over += dt; each(dt);
    const p = who(), o = S.orb; o.a += o.spin * dt; o.grip += (o.tight - o.grip) * (1 - Math.exp(-dt * 14)); o.cx = p.x; o.cy = Math.min(p.y + p.d - 118, H() - 130); o.rx = Math.min(W() * .44, 470); o.ry = clamp(H() * .24, 90, 190); if (over > .015) { paint(Math.min(over, .05)); over = 0; }
  }
  fit(); addEventListener("resize", fit); last = performance.now(); raf = requestAnimationFrame(frame); return S;
}
return { open };
})();
