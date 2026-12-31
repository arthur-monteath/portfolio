"use strict";
/* THE LITTLE ARTHUR: a digitized actor who lives on the page. The top edges of pictures and bands are his ledges, the bottom of the window is his floor.
   All his words are here. Edit freely: each list is said in order, one line at a time, and no line comes back during a visit. */
(() => {
const LINES = {
  hello: ["It looks like you’re reading a portfolio. I’m in it."],                     // the one Clippy joke, once per browser

  /* a role picked */
  music: ["Everything still in color has music or sound by me.", "Music again. My neck will be fine."],
  art: ["The ones in color have my art in them. The brush is not to scale.", "Pink again. It’s the only paint I was given."],
  code: ["These are the ones I programmed. Right now I’m only pretending to type.", "Still typing. Nobody checks what."],
  eng: ["Engineering narrows it down to one. It’s the one with the salt."],

  /* a project in view (he is wearing its costume) */
  babble: ["You win this one by arguing out loud, in Spanish. I brought a taco.", "The stronger argument does more damage. The taco stays neutral."],
  wibblets: ["Each of them sings its own loop. I’m the cardboard one.", "One can sing in 7/8 and another in 4/4. I just hop."],
  soundplate: ["Each tone shakes the salt into a different figure. I’m the shaker.", "Spilled salt slides down into a drawer. Mine won’t."],
  turtle: ["The upgrade marked ??? costs 9999 coins. It’s a laser.", "The turtle is trying to get to the beach. There are buildings."],

  /* the pointer rests on a card in Other work */
  ilha: ["Children make rain in this one. About 80 have tried it."],
  tuna: ["The tuna breathes by moving. Don’t stop."],
  spizzy: ["The mouse wheel rewinds time in that one. Yours just scrolls."],
  menu: ["The food truck has no license. I only did the sound effects."],
  revolving: ["You close your eyes to see the next task. In the game, not here."],
  arcade: ["Point that cabinet at itself and it turns into a tunnel."],
  viridia: ["Tend those plants long enough and they grow mouths."],

  /* what the visitor does */
  warn: ["Flashing cuts. I’ll be behind my hands.", "Tell me when it’s over."],
  sound: ["Sound’s on. Now the headbanging makes sense.", "Louder. I’m two inches tall."],
  reelStop: ["I kept my legs out of the picture."],
  mail: ["That one goes to the full-size version of me."],
  linkedin: ["LinkedIn. Same person, more pixels."],
  itch: ["Some of the games are playable there. I’m only playable here."],
  copy: ["Copied. The pixels don’t come with it."],
  fast: ["Slow down, I’m on foot.", "That was several projects."],
  back: ["You left a tab open. I stayed in it.", "Nothing moved while you were gone. I checked."],
  wake: ["I was checking the floor for bugs.", "Asleep? No. That was a loading screen."],
  end: ["Bottom of the page. The trophy is just my keyboard.", "End of the page again. Same trophy."],

  /* poked, carried, thrown */
  poke: ["Yes, that’s me. Reduced to 56 colors.", "You can also pick me up. Throwing works too.", "I’m 96 pixels tall. Go easy.", "Poking me doesn’t open anything."],
  held: ["Mind the collar. It’s load-bearing."],
  thrown: ["I had a good ledge.", "I’m fine. I’m mostly outline.", "So the edges of the window are solid."],
  paused: ["You paused the clips. I count as a clip."],

  /* the other toys on the page */
  broke: ["That was my name. I’ll get the broom."],
  fixed: ["There. Every letter where it was."],
  note: ["You play, I’ll do the hair."],
  fire: ["That knight has my keyboard."],
  returned: ["I was behind the page. It’s flat back there."],
};
const LABEL = { poke: "Little Arthur, a small figure walking on the page. Press to poke him, left and right to walk him", back: "Bring Arthur back", hide: "Hide Arthur", show: "Show Arthur" };

const LEDGES = ".reel .screen, .band, .shot, .fig figure > img, .next, .kb, body > footer";
const ZONES = ".kb-hit, .fire-box", INNER = ".kb-btns, .fire-box";     // things the visitor is using: he is never in front of these
const TICK = 100, G = .0034, STEP = 22;                       // ten poses a second; gravity in px/ms²; one walking pose = 22 px
const HARD = ".top a, button:not(.go):not(.buddy *):not(.buddy-back), body > footer a, .play a, .go svg, .go span, .open, .ideas, .next strong, .sec a";
const SOFT = "h1:not(.name), h2, h3, h4, p, li, dt, dd, figcaption, .name canvas, .icons, .todo, blockquote";
const calm = Play.calm, even = v => Math.round(v), rnd = n => Math.random() * n | 0, now = () => performance.now(), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mk = (tag, cls, p = {}) => Object.assign(document.createElement(tag), { className: cls }, p);
const session = { get: () => { try { return JSON.parse(sessionStorage.getItem("buddy-said")) || []; } catch { return []; } }, set: v => { try { sessionStorage.setItem("buddy-said", JSON.stringify(v)); } catch {} } };
document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href: Play.root + "buddy.css" }));

/* little pixel pictures for the air around him */
const GLYPH = { note: ["...##..", "...####", "...#.##", "...#..#", "...#...", ".###...", "####...", "####...", ".##...."], pair: ["..#######", "..#######", "..#.....#", "..#.....#", "..#.....#", "###...###", "###...###", "###...###"], z: ["#######", "#######", "....###", "...###.", "..###..", ".###...", "#######", "#######"], star: ["..#..", ".###.", "#####", ".###.", "..#.."], pause: ["###.###", "###.###", "###.###", "###.###", "###.###", "###.###", "###.###", "###.###", "###.###"] };
const PAINT = ["#dc4cec", "#fc5474", "#0cccdc", "#3ccc5c"];

/* a stepped speech tail on a grid of 2 px cells, pointing down and to the left */
const TAIL = (() => { let s = ""; const c = (x, y, w, f) => s += `<rect x="${x * 2}" y="${y * 2}" width="${w * 2}" height="2" fill="${f}"/>`;
  for (let r = 0; r < 7; r++) { const w = 7 - r; if (w > 2) c(1, r, w - 2, "#fff"); if (r) { c(0, r, 1, "#13152b"); c(w - 1, r, 1, "#13152b"); } else { c(0, 0, 1, "#13152b"); c(6, 0, 1, "#13152b"); } } return s; })();

function live() {
  const ac = new AbortController(), listen = (t, n, f, o = {}) => t.addEventListener(n, f, { ...o, signal: ac.signal }), subs = [], hear = (n, f) => subs.push(Play.on(n, f)), timers = new Set();
  const later = (ms, f) => { const t = setTimeout(() => { timers.delete(t); f(); }, ms); timers.add(t); return t; }, never = t => { clearTimeout(t); timers.delete(t); };
  let F, A, shape = [], ready = false, dead = false;
  const W = () => document.documentElement.clientWidth, H = () => innerHeight, small = () => W() <= 700, sink = () => small() ? 84 : 0;

  /* ---------------------------------------------------------------- body */
  const el = mk("div", "buddy", { hidden: true }), pic = mk("div", "buddy-pic"), fx = mk("canvas", "buddy-fx", { width: 130, height: 150 }), hit = mk("button", "buddy-hit", { type: "button" }), ring = mk("div", "buddy-ring");
  const bub = mk("div", "buddy-say", { hidden: true }), tail = document.createElementNS("http://www.w3.org/2000/svg", "svg"), aloud = mk("p", "vh");
  tail.setAttribute("class", "buddy-tail"); tail.setAttribute("viewBox", "0 0 16 14"); tail.innerHTML = TAIL; tail.toggleAttribute("hidden", true);
  hit.setAttribute("aria-label", LABEL.poke); aloud.setAttribute("role", "status"); [pic, fx, bub, tail, ring].forEach(e => e.setAttribute("aria-hidden", "true"));
  fx.style.cssText = "width:260px;height:300px;left:-130px;top:-270px";
  el.append(pic, fx, hit, ring, bub, tail); const layer = mk("div", "buddy-layer"); layer.append(el); document.body.append(layer, aloud);
  const nav = document.querySelector(".top .right"), menu = mk("button", "buddy-menu", { type: "button" }); nav?.append(menu);
  let backBtn = null;

  let mode = "out", ledge = null, x = 0, y = 0, rel = .5, dy = 0, face = 1, anim = "stand", fi = 0, rot = 0, crop = false, suit = null;
  let vx = 0, vy = 0, thrown = false, goal = null, bounced = false, airT = 0, leapt = false;
  let script = null, next = null, thaw = false, gone = Play.read("buddy-away") === "1";
  const paused = () => Play.still && !(calm && localStorage.getItem("still") === null), frozen = () => paused() && !thaw;

  const draw = () => {
    if (!F) return;
    const n = A[anim][fi % A[anim].length], [sx, sy, w, h, ax, ay] = F[n], flip = face < 0, L = flip ? w - ax : ax;
    let left = -L * 2, top = -ay * 2 + dy, turn = "";
    if (mode === "air") { top = -(h - 2) * 2; left = -w; if (rot) turn = `rotate(${rot * 90}deg) `; }
    else if (rot) { left = -w; top = -w - h + 4; turn = `rotate(${rot * 90}deg) `; }                    // lying flat on whatever he hit
    const box = `left:${left}px;top:${top}px;width:${w * 2}px;height:${h * 2}px;transform:${turn}${flip ? "scaleX(-1)" : "none"}`.replace(/(rotate\(\d+deg\)) none/, "$1");
    const key = box + n + crop; if (key === drawn) return; drawn = key;
    pic.style.cssText = `${box};background-image:url(${Play.root}arthur.webp);background-size:${atlasW * 2}px auto;background-position:${-sx * 2}px ${-sy * 2}px${crop ? `;clip-path:inset(0 0 ${Math.max(0, (h - ay) * 2 + dy)}px 0)` : ""}`;
    hit.style.cssText = `${box};clip-path:${shape[n]}`; ring.style.cssText = `left:${left - 6}px;top:${top - 6}px;width:${w * 2 + 12}px;height:${h * 2 + 12}px`;
    cur = { l: left, t: top, r: left + w * 2, b: top + h * 2 }; if (!bub.hidden && mode === "on" && Math.abs(cur.t - laidT) > 26) lay(bub.textContent);      // he stood up or sat down while talking
  };
  let drawn = "", cur = { l: -34, t: -194, r: 34, b: 0 }, atlasW = 1024;
  const set = (a, i = 0, r = 0) => { if (a === anim && i === fi && r === rot && mode !== "air") return draw(); anim = a; fi = i; rot = r; draw(); };

  /* ---------------------------------------------------------------- the level */
  const FLOOR = { kind: "floor" }, NAME = { kind: "name" }, cv = document.querySelector(".name canvas"); let hills = null, lines2 = [];
  /* the letters of his name are ground too: the first inked pixel in every column */
  const survey = () => { hills = null; if (!cv || !cv.parentNode.classList.contains("drawn") || !cv.width) return;
    try { const w = Math.round(cv.clientWidth / 4), h = Math.round(cv.clientHeight / 4), c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(cv, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h).data; hills = { w, h, d, top: Array.from({ length: w }, (_, i) => { for (let j = 0; j < h; j++) if (d[(j * w + i) * 4 + 3] > 120) return j * 4; return -1; }) };
      lines2 = [[0, h >> 1], [h >> 1, h]].map(([a, b]) => { let l = w, r = 0; for (let j = a + 2; j < b - 2; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 120) { if (i < l) l = i; if (i > r) r = i; } return [l * 4, r * 4 + 4, a * 4, b * 4]; }).filter(q => q[1] > q[0]); } catch { hills = null; } };
  const hill = px => { let t = 1e9; const c = px / 4 | 0; for (let i = c - 3; i <= c + 3; i++) { const v = hills.top[i]; if (v >= 0 && v < t) t = v; } return t < 1e9 ? t : null; };
  const ink = (px, py) => { const i = px / 4 | 0, j = py / 4 | 0; return hills && i >= 0 && j >= 0 && i < hills.w && j < hills.h && hills.d[(j * hills.w + i) * 4 + 3] > 120; };
  const line = (l, at) => {                                                                          // where that ledge is in the window right now
    if (l.kind === "floor") return { top: H() + sink(), left: 0, right: W() };
    if (l.kind === "point") return { top: l.y - scrollY, left: l.left - scrollX, right: l.right - scrollX };
    if (l.kind === "name") { if (!hills) return null; const r = cv.getBoundingClientRect(), t = hill(at - r.left); return t === null ? null : { top: r.top + t, left: r.left, right: r.right }; }
    const r = l.el.getBoundingClientRect(); return r.height ? { top: r.top, left: r.left, right: r.right } : null;
  };
  const ledges = () => [...document.querySelectorAll(LEDGES)].map(e => ({ kind: "el", el: e }));

  const place = () => {
    if (mode === "on") { const p = line(ledge, x); if (!p) return fall(); y = p.top;
      if (ledge.kind === "floor") el.style.cssText = `position:fixed;top:100%;transform:translate(${even(x)}px,${sink()}px)`;
      else el.style.cssText = `position:absolute;top:0;transform:translate(${even(x + scrollX)}px,${even(y + scrollY)}px)`;
    } else el.style.cssText = `position:fixed;top:0;transform:translate(${even(x)}px,${even(y)}px)`;
  };
  const attach = (l, at) => { const p = line(l, at); if (!p) return false; ledge = l; mode = "on"; x = clamp(at, Math.max(p.left, 0) + 8, Math.min(p.right, W()) - 8); x = clamp(x, 34, W() - 34); rel = (x - p.left) / (p.right - p.left); vx = vy = 0; el.hidden = false; place(); return true; };
  const slide = to => { x = to; const p = line(ledge, x); if (p) { rel = (x - p.left) / (p.right - p.left); y = p.top; } place(); if (!bub.hidden && (Math.abs(x - laidX) > 60 || x + bubL < 4 || x + bubR > W() - 4)) lay(bub.textContent); };
  const relayout = () => { survey(); if (mode !== "on") return; if (ledge.kind !== "point") { const p = ledge.kind === "name" ? cv.getBoundingClientRect() : line(ledge, x); if (p && p.right > p.left) x = clamp(p.left + rel * (p.right - p.left), 34, W() - 34); } place(); };
  const seen = () => mode !== "out" && !el.hidden && y > 20 && y - 190 < H() + sink();

  /* what is written where, so that he can keep out of the way */
  const boxes = () => { const out = [], R = document.createRange(), add = (sel, hard) => document.querySelectorAll(sel).forEach(e => { if (e.closest(INNER)) return; let r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > H() + 40 || !r.width) return; if (e === cv && hills) return lines2.forEach(q => out.push({ l: r.left + q[0], r: r.left + q[1], t: r.top + q[2], b: r.top + q[3], e }));
      if (!hard && e !== cv && e.className !== "todo") { R.selectNodeContents(e); for (const q of R.getClientRects()) if (q.width > 2 && q.bottom > 0 && q.top < H() + 40) out.push({ l: q.left, t: q.top, r: q.right, b: q.bottom, e }); return; } out.push({ l: r.left, t: r.top, r: r.right, b: r.bottom, hard, e }); }); add(HARD, true); add(SOFT, false);
    document.querySelectorAll(ZONES).forEach(e => { const r = e.getBoundingClientRect(), k = e.className === "kb-hit"; if (!r.width || r.bottom < 0 || r.top > H() + 40) return; out.push({ l: r.left + (k ? r.width * .218 : 0) - 40, r: r.right - (k ? r.width * .25 : 0) + 40, t: r.top + (k ? r.height * .398 : 0) - 8, b: r.bottom - (k ? r.height * .3 : 0) + 8, zone: true, e }); }); return out; };
  const cover = (q, bs, skip) => { let c = 0; const area = (q.r - q.l) * (q.b - q.t); for (const b of bs) { if (b.e === skip) continue; const w = Math.min(q.r, b.r) - Math.max(q.l, b.l), h = Math.min(q.b, b.b) - Math.max(q.t, b.t); if (w > 0 && h > 0) c += b.zone ? 40 : b.hard ? 10 : w * h / area * 3; } return c; };
  const bodyAt = (l, at, top, sit) => ({ l: at - 38, r: at + 38, t: top - (sit ? 114 : 194), b: sit && l.kind !== "floor" ? top + 82 : top });
  let ptr = { x: -999, y: -999 };
  const spots = (only) => { const bs = boxes(), out = [], w = W(), h = H(), try1 = (l, at, extra) => { const p = line(l, at); if (!p) return; const top = p.top;
      if (l.kind !== "floor" && (top < 118 || top > h - 60)) return;
      /* on his own name his legs would hide a letter when he sits, so sitting there counts as covering words; standing only counts the line above */
      const over = l.kind === "name" ? bs.filter(q => q.e !== cv || q.b < top + 30) : bs, base = l.kind === "floor" ? h : top, a = cover(bodyAt(l, at, base, true), bs), b = small() || top < 196 ? 99 : cover(bodyAt(l, at, base, false), over), near = Math.abs(ptr.x - at) < 110 && Math.abs(ptr.y - (base - 90)) < 170 ? 1.5 : 0;
      out.push({ l, x: at, sit: a, stand: b, top, text: Math.min(a, b), cost: Math.min(a, b + .1) * 2 + (b < 99 ? Math.min(Math.max(a, b), 3) * .3 : 0) + near + extra }); };
    const span = (l, a, b, extra) => { for (let at = Math.max(a, 0) + 52; at <= Math.min(b, w) - 52; at += 46) try1(l, at, extra); };
    if (only) { const p = line(only, x); if (p && only.kind !== "name") span(only, p.left, p.right, 0); return out; }
    if (!small()) { for (const l of ledges()) { const p = line(l); if (p) span(l, p.left, p.right, l.el.matches(".stage .shot, .band, .screen") ? -.1 : 0); }
      if (hills) { const r = cv.getBoundingClientRect(); for (let c = 24; c < r.width - 24; c += 12) { const t = hill(c); if (t !== null && Math.abs((hill(c - 10) ?? 999) - t) < 6 && Math.abs((hill(c + 10) ?? 999) - t) < 6) try1(NAME, r.left + c, -.5 - t / 900); } } }
    span(FLOOR, 0, w, .35); return out; };
  const best = (list, wild = .5) => { let b = null, bc = 1e9; for (const s of list) { const c = s.cost + Math.random() * wild; if (c < bc) { bc = c; b = s; } } return b; };

  const upright = at => cover({ l: at - 42, r: at + 42, t: H() + sink() - 206, b: H() }, boxes());      // standing at full height on the floor
  const barred = to => { const b = line(ledge, x)?.top, a = Math.min(x, to) - 20, c = Math.max(x, to) + 20; return boxes().some(z => z.zone && z.l < c && z.r > a && z.t < b && z.b > b - 194); };

  /* ---------------------------------------------------------------- the air around him */
  let bits = [], fxT = 0; const g = fx.getContext("2d");
  const disc = (X, Y, r, c) => { if (r <= 0) return; g.fillStyle = c; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j + r * .8)); g.fillRect(X - w, Y + j, w * 2 + 1, 1); } };
  const paintFx = () => { g.clearRect(0, 0, 130, 150); const at = b => [Math.round(b.x + 65), Math.round(b.y + 135)], puffs = bits.filter(b => b.k === "puff");
    /* all outlines first, then all the shade, then all the white: many discs read as one cloud */
    for (const b of puffs) disc(...at(b), b.r[b.t] ?? 0, "#13152b"); for (const b of puffs) disc(...at(b), (b.r[b.t] ?? 0) - 1, "#b9c0d8"); for (const b of puffs) { const [X, Y] = at(b); disc(X - 1, Y - 1, (b.r[b.t] ?? 0) - 2, "#fff"); }
    for (const b of bits) { const [X, Y] = at(b);
      if (b.k !== "puff") { const m = GLYPH[b.k]; for (const o of [1, 0]) { g.fillStyle = o ? "#fff" : b.c; m.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === "#") o ? g.fillRect(X + i - 1, Y + j - 1, 3, 3) : g.fillRect(X + i, Y + j, 1, 1); })); } } } };
  const fxStep = () => { fxT = 0; bits.forEach(b => { b.t++; b.x += b.vx || 0; b.y += b.vy || 0; }); bits = bits.filter(b => b.t < b.life); paintFx(); if (bits.length) fxT = later(85, fxStep); };
  const spark = (...b) => { if (calm) return; bits.push(...b.map(o => ({ t: 0, life: 6, ...o }))); if (bits.length > 40) bits.splice(0, bits.length - 40); paintFx(); if (!fxT) fxT = later(85, fxStep); };
  const poof = () => spark(...[[-16, -20], [15, -24], [-20, -48], [18, -54], [0, -36], [-12, -76], [13, -80], [0, -62], [0, -92]].map(([a, b], i) => ({ k: "puff", x: a, y: b, vx: a / 12, vy: -1.5, r: [15, 20, 18, 14, 8].map(r => r + (i % 3) * 2 - 2), life: 5 })));
  const dust = (p = 1) => spark(...[-1, 1].flatMap(s => [{ k: "puff", x: s * 14, y: -3, vx: s * 4 * p, vy: -.6, r: [3, 5, 4, 2], life: 4 }, { k: "puff", x: s * 9, y: -2, vx: s * 2.4 * p, vy: -1.6, r: [2, 4, 3, 1], life: 4 }]));
  const tune = () => spark({ k: Math.random() < .5 ? "note" : "pair", c: PAINT[rnd(4)], x: (Math.random() < .5 ? -1 : 1) * (22 + rnd(12)), y: -62 - rnd(18), vx: rnd(3) - 1, vy: -3, life: 9 });
  const clearFx = () => { bits = []; g.clearRect(0, 0, 130, 150); };

  /* ---------------------------------------------------------------- speech */
  let said = session.get(), lastSaid = -1e9, count = 0, acted = false, bubT = 0, talkTill = 0, menuHint = 0;
  const hush = () => { never(bubT); bub.hidden = true; tail.toggleAttribute("hidden", true); talkTill = 0; };
  const speak = (text, direct) => {
    if (!seen() || gone) return false; lay(text);
    if (direct) aloud.textContent = text; talkTill = now() + Math.min(1500, 300 + text.length * 26); never(bubT); bubT = later(1500 + text.length * 62, hush); return true;
  };
  let bubL = 0, bubR = 0, laidT = 0, laidX = 0, laidAs = -1; const lay = text => { const again = !bub.hidden && bub.textContent === text; laidT = cur.t; laidX = x;
    bub.textContent = text; bub.style.cssText = ""; bub.style.maxWidth = Math.min(236, W() - 40) + "px"; bub.hidden = false; tail.toggleAttribute("hidden", false);
    const R = document.createRange(); R.selectNodeContents(bub); const w = Math.ceil(R.getBoundingClientRect().width / 2) * 2 + 32, h = (bub.style.width = w + "px", Math.ceil(bub.offsetHeight / 2) * 2), bs = boxes(), py = mode === "on" ? line(ledge, x).top : y, head = Math.max(cur.t, -206);
    /* above him or beside his head, wherever it hides the fewest words */
    const opt = []; for (const s of [face, -face]) { for (const up of [14, 32]) for (const d of [-22, 6, -w / 2, -w * .75, 22 - w]) opt.push({ s, side: 0, l: s > 0 ? d : -d - w, t: head - h - up }); for (const d of [6, 40, 14 - h]) opt.push({ s, side: 1, l: s > 0 ? Math.min(cur.r, 74) + 16 : Math.max(cur.l, -74) - 16 - w, t: head + d }); }
    let b = null, bc = 1e9; opt.forEach((o, i) => { o.l = clamp(o.l, 8 - x, W() - 8 - w - x); o.t = clamp(o.t, 8 - py, H() - 8 - h - py); const q = { l: x + o.l, t: py + o.t, r: x + o.l + w, b: py + o.t + h }, me = Math.max(0, Math.min(o.l + w, cur.r) - Math.max(o.l, cur.l)) * Math.max(0, Math.min(o.t + h, cur.b) - Math.max(o.t, head));
      const c = cover(q, bs) * 4 + (me ? 20 + me / 900 : 0) + (again && i === laidAs ? 0 : .06 + i * .01) + (o.side ? .06 : 0); if (c < bc) { bc = c; b = o; b.i = i; } });
    laidAs = b.i; const L = b.l, T = b.t; bubL = L; bubR = L + w; bub.style.left = even(L) + "px"; bub.style.top = even(T) + "px"; bub.style.width = w + "px";
    if (b.side) { const ty = even(clamp(head + 19, T + 6, T + h - 22)); tail.style.cssText = b.s > 0 ? `left:${even(L) - 13}px;top:${ty}px;transform:rotate(90deg)` : `left:${even(L + w) - 3}px;top:${ty}px;transform:rotate(-90deg) scaleX(-1)`; }
    else { const tx = clamp(b.s > 0 ? 6 : -20, L + 8, L + w - 24); tail.style.cssText = `left:${even(tx)}px;top:${even(T + h) - 2}px;transform:${b.s > 0 ? "none" : "scaleX(-1)"}`; }
  };
  const say = (key, direct = false) => {
    const list = LINES[key]; if (!list || gone || reelOn) return false;
    if (!direct && (!acted || lit || paused() || now() - lastSaid < Math.min(12000 + count * 2500, 32000))) return false;      // quieter the longer you stay
    const t = list.find(s => !said.includes(s)); if (!t || !speak(t, direct)) return false;
    said.push(t); session.set(said); lastSaid = now(); count++; return true;
  };
  const sayWorld = w => { if (Play.read("buddy-nod") !== "1" && Play.home && say("hello")) return Play.save("buddy-nod", "1"); say(w); };

  /* ---------------------------------------------------------------- moves: small scripts, one step per tick */
  const wait = function* (n) { while (n-- > 0) yield; };
  const hold = function* (a, i, n) { set(a, i); yield* wait(n); };
  const loop = function* (a, n, every = 2, each) { for (let t = 0; t < n; t++) { set(a, calm ? 0 : t / every | 0); if (each && !calm) each(t); yield; } };
  const stand = function* (n) { let b = 14 + rnd(25); for (let t = 0; t < n; t++) { if (now() < talkTill) set("talk", calm ? 0 : t / 2 | 0); else if (--b < 0 && !calm) { set("blink"); b = 18 + rnd(28); } else set("stand"); yield; } };
  /* phones: if words are under him wherever he goes, only his head stays above the edge */
  let low = 0; const crowd = () => { if (!small() || ledge.kind !== "floor") return low = 0; const s = nearest(); return low = s && s.sit > .3 ? 58 : 0; };
  const head = at => cover({ l: at - 26, r: at + 26, t: H() - 52, b: H() }, boxes()), peep = () => { let b = { c: 1e9, x }; for (let at = 40; at < W() - 39; at += 16) { const c = head(at) + Math.abs(at - x) / 1e4; if (c < b.c) b = { c, x: at }; } return b; };
  const sitting = function* (n) { dy = -sink() + low; let look = 0, t = 20 + rnd(20); while (n-- > 0) { if (--t < 0 && !calm) { look = 1 - look; t = look ? 14 + rnd(12) : 26 + rnd(30); } set("sit", now() < talkTill ? 0 : look); yield; } dy = 0; };
  const dress = function* (w) { if (suit === w) return; dy = 0; if (!calm) { poof(); yield; } suit = w; set(w || "stand", 0); if (!calm) yield* wait(3); };
  const walk = function* (to) {
    if (calm || Math.abs(to - x) < 6) return; dy = 0; let k = 0, wadd = suit; face = to > x ? 1 : -1;
    while (Math.abs(to - x) > 1) { if (over) { set(wadd || "stand"); face = 1; yield; face = to > x ? 1 : -1; continue; }
      const s = Math.min(wadd ? 10 : STEP, Math.abs(to - x)); slide(x + face * s);
      if (wadd) { dy = k % 2 ? -6 : 0; const f = face; face = k % 4 < 2 ? 1 : -1; set(wadd, 0); face = f; } else set("walk", k); k++; yield; }
    dy = 0; set(suit || "stand");
  };
  const fly = (dx, dyv, o = {}) => { mode = "air"; vx = dx; vy = dyv; thrown = !!o.thrown; goal = o.goal || null; bounced = false; airT = now(); leapt = !!o.leap; rot = 0; dy = 0; crop = false; lastT = 0; place(); };
  const go = function* (s) {                                                                         // get to a spot, however the level allows
    if (s.l === ledge || (s.l.kind === "el" && ledge?.el === s.l.el) || (s.l.kind === ledge?.kind && s.l.kind === "floor")) return yield* barred(s.x) && !calm ? hop(s.x) : walk(s.x);
    if (calm) { attach(s.l, s.x); return; }
    if (suit) yield* dress(null); let p = line(s.l, s.x); if (!p) return;
    const wide = ledge.kind !== "name", here = line(ledge, x);
    if (p.top < y - 110) {                                                                           // up: walk under it, jump, grab the edge, pull himself over
      if (wide) yield* walk(clamp(s.x, here.left + 20, here.right - 20)); if (Math.abs(s.x - x) < 260) { p = line(s.l, x); if (!p) return; face = 1; yield* hold("laugh", 0, 2);
        const rise = Math.max(y - 190 - p.top, 8) + 14; fly((s.x - x) / (Math.sqrt(2 * rise / G) || 1), -Math.sqrt(2 * G * rise), { leap: true, goal: { ...s, grab: true } }); yield;
        yield* hold("hang", 0, 5); dy = -34; yield* hold("climb", 1, 1); dy = -84; yield* hold("climb", 0, 1); dy = 0; dust(.6); yield* hold("laugh", 0, 2); set("stand"); return; } }
    else if (p.top > y + 210 && ledge.kind === "el") {                                                // down: hang off the edge first, then let go
      const l = Math.max(p.left, here.left) + 40, r = Math.min(p.right, here.right) - 40; if (l < r) { yield* walk(clamp(s.x, l, r)); face = 1; yield* hold("hang", 0, 7); y += 206; fly(0, 0, { goal: { ...s, x } }); yield; return; } }
    p = line(s.l, s.x); if (!p) return; const up = Math.max(0, y - p.top) + 60, T = Math.sqrt(2 * up / G) + Math.sqrt(2 * (up + p.top - y) / G); face = s.x > x ? 1 : -1; yield* hold("laugh", 0, 1); fly((s.x - x) / T, -Math.sqrt(2 * G * up), { leap: true, goal: s }); yield;
  };
  /* past the keyboard or the dialogue box he goes under the page, not in front of it */
  const hop = function* (to) { hush(); set("stand"); if (ledge.kind === "floor") yield* duck(208); else { poof(); yield; } attach(ledge, to); if (dy) yield* rise(); else poof(); };
  const leave = function* () { plain(); if (!calm) { if (ledge.kind === "floor") { set("stand"); yield* duck(208); } else { poof(); yield; } } vanish(); };
  /* before a pose that needs his full height: somewhere without words under it, or not at all */
  const tidy = function* () {
    if (small()) { if (upright(x) < .1) return true; let to = null; for (let at = 48; at < W() - 47; at += 21) if (upright(at) < .1 && (to === null || Math.abs(at - x) < Math.abs(to - x))) to = at; if (to === null) return false; yield* go({ l: FLOOR, x: to }); return true; }
    const n = nearest(); if (n ? n.stand < .1 : ledge.kind === "name" && y > 196) return true; const s = best(spots().filter(q => q.stand < .1), .2); if (!s) return false; yield* go(s); return true; };
  const duck = function* (to) { while (dy < to) { dy = Math.min(to, dy + 28); set(anim, fi); yield; } };
  const rise = function* () { while (dy > 0) { dy = Math.max(0, dy - 28); set("stand"); yield; } };

  /* what he does when nobody asks anything of him */
  let placed = -1e9, busyAt = 0, wore = null;
  const onName = () => ledge.kind === "name" && y > 196;
  const nearest = () => ledge.kind === "name" ? null : spots(ledge).reduce((a, b) => !a || Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a, null);
  const rest = function* () {
    dy = 0; crop = false; rot = 0; { const n = nearest(); if (n && n.text >= 30) { const s = best(spots().filter(q => q.text < 1), .2); if (!s) return yield* leave(); yield* go(s); } }
    if (calm) { if (suit && (!Play.world || !small() && y < 196)) suit = null; if (suit) set(suit); else if (onName()) set("stand"); else { dy = -sink(); set("sit"); } for (;;) yield* wait(50); }
    if (small() && ledge.kind !== "floor") { yield* stand(14); const s = best(spots(FLOOR), .1); if (!s || s.text >= 10) return yield* leave(); yield* go(s); plain(); }      // a phone has no room for him on the ledges
    crowd(); if (low) { plain(); if (anim !== "sit") yield* duck(low); for (;;) yield* sitting(90); }
    if (Play.world && wore !== Play.world) yield* wear();
    if (suit) { yield* wait(8); yield* dress(null); }
    const here = nearest(); if (!here || here.stand <= here.sit + .4) yield* stand(14 + rnd(16)); let moves = 0;
    for (;;) {
      const s = nearest();
      if (ledge.kind !== "point" && !onName() && (!s || s.sit <= s.stand + .5 || small())) yield* sitting(moves ? 70 + rnd(80) : 40 + rnd(40)); else yield* stand(moves ? 60 + rnd(60) : 40);
      if (small() || moves > 3 && now() - busyAt > 12000) { yield* stand(20); continue; }
      moves++; const d = Math.random(), held = now() - placed < 30000;
      if (d < .3 && ledge.kind !== "name") { const near = best(spots(ledge).filter(q => Math.abs(q.x - x) > 70 && Math.abs(q.x - x) < 380 && q.cost < .8 && !barred(q.x))); if (near) { set("stand"); yield; yield* walk(near.x); } yield* stand(8); }
      else if (d < .58 && !held) { const far = best(spots().filter(q => (q.l.el !== ledge.el || q.l.kind !== ledge.kind) && Math.abs(q.x - x) < 640 && q.cost < .7)); if (far) { yield* stand(3); yield* go(far); } yield* stand(10); }
      else if (d < .74 && Play.world) { yield* dress(Play.world); yield* turnOut(2); yield* dress(null); }
      else if (d < .86) { yield* loop(Math.random() < .5 ? "rock" : "back", 26, 2, t => t % 6 === 3 && tune()); yield* stand(8); }
    }
  };
  const turnOut = function* (n) { while (n-- > 0) { yield* hold(suit, 0, 5); if (calm) return; yield* hold(suit, 1, 5); } set(suit, 0); };
  const wear = function* () { const w = Play.world; if (!w) return; wore = w; const n = calm || small() ? null : nearest(); const bs = n && boxes(), wide = at => cover({ l: at - 78, r: at + 78, t: n.top - 204, b: n.top }, bs, ledge.kind === "name" ? cv : null);      // costumes throw their arms out
    if (n && (n.stand > .2 || wide(x) > .01)) { const by = (a, b) => Math.abs(a.x - x) - Math.abs(b.x - x), all = spots(ledge).filter(q => q.stand < .1).sort(by), c = all.find(q => wide(q.x) < .01) || (n.stand <= .2 ? null : all[0]) || (n.stand <= .2 ? null : best(spots().filter(q => q.stand < .1), .2)); if (c && Math.abs(c.x - x) < 700) yield* go(c); } yield* dress(w); sayWorld(w); yield* turnOut(4); yield* hold(w, 0, 14); };

  const JOB = { music: ["rock", 2], art: ["art", 4], code: ["code", 2], eng: ["eng", 3] };
  const plain = () => { if (suit) { suit = null; poof(); } dy = 0; crop = false; rot = 0; face = 1; };
  const job = r => function* () { plain(); say(r); const [a, e] = JOB[r]; yield* loop(a, 64, e, t => r === "music" && t % 5 === 2 && tune()); };
  const loud = () => [...document.querySelectorAll("video[data-loop]")].some(v => !v.muted && !v.paused);
  const rock = function* () { plain(); say("sound"); let n = 0; yield* loop("rock", 12, 2, t => t % 4 === 2 && tune()); while (loud()) { const a = ["rock", "rock", "back", "solo"][n++ % 4]; yield* loop(a, a === "solo" ? 10 : 24, 2, t => t % 5 === 2 && tune()); } };
  const pointAt = a => function* () { plain(); const r = a.getBoundingClientRect(); face = r.left + r.width / 2 > x ? 1 : -1; set("point"); say(a.href.startsWith("mailto") ? "mail" : a.href.includes("linkedin") ? "linkedin" : "itch"); while (contact === a) yield; yield* wait(5); face = 1; };
  const nap = function* () { plain(); if (!small()) yield* stand(6); if (onName()) { const s = best(spots().filter(q => q.l.kind !== "name" && q.sit < .3), .2); if (s) yield* go(s); } dy = -sink(); yield* hold("sit", 1, 14); let t = 0; for (;;) { set("sleep", t / 14 | 0); if (t % 22 === 8) spark({ k: "z", c: "#13152b", x: 12, y: -58 - sink() / 2, vx: 1, vy: -2.4, life: 13 }); t++; yield; } };
  const watch = function* () {
    hush(); plain(); const s = { l: { kind: "el", el: document.querySelector(".reel .screen") }, x: 0 }, r = s.l.el.getBoundingClientRect();
    const on = ledge.el === s.l.el, up = spots(s.l).sort((a, b) => a.sit - b.sit || b.x - a.x)[0];
    if (!on && !calm) { if (ledge.kind === "floor") { set("stand"); yield* duck(200); } else { poof(); yield; drawn = ""; pic.style.visibility = "hidden"; yield* wait(5); } }
    if (r.top < 56 || r.top > H() - 60 || small() || !reelOn && !on) { vanish(); return; }
    /* never across the picture: he comes up from behind the screen and looks down at it */
    s.x = up ? up.x : Math.min(r.right, W()) - 70; if (on) yield* walk(s.x); else { attach(s.l, s.x); crop = true; dy = calm ? 0 : 116; set("sit"); while (dy > 0) { yield; dy = Math.max(0, dy - 29); set("sit"); } }
    crop = true; let t = 0; while (reelOn) { set("sit", calm ? 1 : (t++ / 26 | 0) % 4 === 3 ? 0 : 1); yield; } crop = false; set("sit"); yield* wait(6); if (say("reelStop")) yield* sitting(40);
  };
  const jam = function* () { plain(); say("note"); let n = notes, k = 0; while (now() - noteAt < 1300) { if (notes !== n) { n = notes; k++; tune(); } set("rock", k); yield; } };
  const watchFire = function* () { const c = document.querySelector(".fire canvas")?.getBoundingClientRect(); if (!c || small()) return; face = c.left + c.width * .65 > x ? 1 : -1; yield* hold("point", 0, 9); face = 1; };
  const crash = function* () { placed = now(); yield* wait(9); rot = 0; yield* hold("laugh", 0, 4); set("shrug"); say("thrown", true); yield* wait(12); };
  const sweepUp = function* () {
    const m = mess, l = { kind: "point", y: m.bottom, left: m.left - 60, right: m.right + 60 }, p = line(l); plain();
    if (p.top < 100 || p.top > H() + 4 || calm) { if (calm) { set("sweep"); say("broke"); yield* wait(9); } mess = null; Play.emit("fixed"); return; }
    say("broke", true); yield* hold("hide", 0, 9); yield* stand(8); const a = clamp(m.left - scrollX - 20, 40, W() - 40), bs = boxes(); let b = clamp(m.right - scrollX + 10, 40, W() - 40); while (b > a + 60 && cover(bodyAt(l, b, p.top, false), bs, cv) > .02) b -= 10;      // he stops where the words begin
    if (Math.abs(line(ledge, x).top - p.top) < 6) { attach(l, x); yield* walk(a); } else yield* go({ l, x: a });
    if (mess !== m) return; const st = Math.max(9, (b - a) / 34); let t = 0; face = 1; while (x < b - 1) { slide(Math.min(b, x + st)); set("sweep", t / 2 | 0); if (t % 4 === 1) dust(.7); t++; yield; }
    mess = null; Play.emit("fixed"); yield* hold("up", 0, 8); say("fixed", true); soon(3600); yield* stand(36);
  };
  let pokes = 0, lying = false;
  const poke = function* () {
    const n = pokes++ % 3; rot = 0; crop = false;
    if (paused()) { dy = 0; set("shrug"); say("paused", true) || n < 2 || say("poke", true); yield* wait(12); return; }
    if (suit && n === 0) { yield* hold(suit, 1, 9); set(suit, 0); return; }
    plain(); if (n === 0) { yield* calm ? hold("laugh", 0, 9) : shake("laugh", 10); } else if (n === 1) yield* hold("shrug", 0, 11); else { const ok = say("poke", true); if (ok) yield* stand(34); else yield* hold("up", 0, 10); }
  };
  const shake = function* (a, n) { while (n-- > 0) { dy = n % 2 ? -4 : 0; set(a); yield; } dy = 0; };
  const once = (a, n, key) => function* () { plain(); set(a); if (key) say(key); yield* wait(n); };

  /* ---------------------------------------------------------------- the clock */
  let raf = 0, tm = 0, lastT = 0, over = false;
  const beat = () => { cancelAnimationFrame(raf); clearTimeout(tm); if (dead || gone || !ready || document.hidden || mode === "out") return; if (mode === "on") { if (!frozen()) tm = setTimeout(tick, TICK); } else raf = requestAnimationFrame(frame); };
  const act = (gen, o = {}) => { if (!ready || gone || dead) return; if (paused() && !o.direct) return; if (mode !== "on") { if (!o.now) next = { gen, t: now() }; return; } if (reelOn && !o.reel && !o.direct) return; clearSleep(); thaw = !!o.direct && paused(); script = gen(); step(); };
  const clearSleep = () => { if (bits.some(b => b.k === "pause")) clearFx(); };
  /* the sign of a paused game, over his head */
  const mark = () => { bits = mode === "on" ? [{ k: "pause", c: "#13152b", x: -4, y: Math.round(cur.t / 2) - 14, t: 0, life: 9 }] : []; paintFx(); };
  const step = () => { if (mode !== "on") return beat(); if (!script) { script = next && now() - next.t < 5000 ? next.gen() : mess ? sweepUp() : reelOn ? watch() : rest(); next = null; }
    const r = script.next(); if (r.done && mode !== "air") { script = null; if (thaw) { thaw = false; if (paused()) { set(anim, fi); mark(); return; } } } beat(); };
  const tick = () => { step(); };

  const boom = (px, py) => { Play.emit("hit", { x: px, y: py, vx, vy }); };
  let inkAt = 0;
  const frame = t => {
    const dt = lastT ? Math.min(t - lastT, 34) : 16; lastT = t;
    if (mode === "held") { place(); const calmHold = now() - moved > 260; anim = "held"; fi = calmHold || calm ? 0 : 1; if (!calmHold) face = Math.abs(hvx) > .05 ? (hvx > 0 ? -1 : 1) : (now() / 160 | 0) % 2 ? 1 : -1; draw(); return beat(); }
    vy = Math.min(vy + G * dt, 3.2); const py = y; x += vx * dt; y += vy * dt; const sp = Math.hypot(vx, vy), w = W();
    if (x < 34 || x > w - 34) { const side = x < 34 ? 0 : w; if (thrown && Math.abs(vx) > .7) { boom(side, y - 96); spark({ k: "star", c: "#fc5474", x: side ? 14 : -18, y: -50, vx: side ? -1 : 1, vy: -2, life: 5 }, { k: "star", c: "#0cccdc", x: side ? 12 : -16, y: -40, vx: side ? -2 : 2, vy: 1, life: 4 }); } x = clamp(x, 34, w - 34); vx = goal ? 0 : -vx * .55; }
    if (thrown && sp > .8 && hills && t - inkAt > 80) { const r = cv.getBoundingClientRect(); for (const [a, b] of [[0, -96], [Math.sign(vx) * 40, -96], [0, -20], [0, -170]]) if (ink(x + a - r.left, y + b - r.top)) { inkAt = t; boom(x + a, y + b); vx *= .86; break; } }
    if (thrown) { anim = "held"; fi = 1; rot = (now() - airT) / 85 & 3; if (vx < 0) rot = (4 - rot) % 4; } else if (leapt) { anim = "walk"; fi = 0; } else { anim = "held"; fi = 1; face = (now() - airT) / 140 & 1 ? 1 : -1; }
    if (goal?.grab) { const p = line(goal.l, x); if (!p) goal = null; else if (y - 190 <= p.top || vy > .2) { const s = goal; goal = null; attach(s.l, x); set("hang"); return beat(); } }
    else if (vy > 0) { const all = goal ? [goal.l] : [...ledges(), NAME, FLOOR]; let hitL = null, ht = 1e9;
      for (const l of all) { const p = line(l, x); if (!p) { if (goal) goal = null; continue; } if (p.top < 0 && !goal) continue; if (x < p.left - 8 || x > p.right + 8) { if (goal) goal = null; continue; } if ((py <= p.top + 2 || l.kind === "floor") && y >= p.top && p.top < ht) { ht = p.top; hitL = l; } }
      if (hitL) return land(hitL); }
    place(); draw(); beat();
  };
  const land = l => {
    const hard = thrown && vy > .9; if (hard) boom(x, line(l, x)?.top ?? y);
    if (hard && !bounced && vy > 1.5) { const p = line(l, x); if (p) { bounced = true; y = p.top - 1; vy *= -.36; vx *= .6; dust(1.4); return beat(); } }
    const back = vx < 0; if (!leapt) face = 1; if (!attach(l, x)) { beat(); return; } goal = null; const wasThrown = thrown; thrown = false; const mine = script && leapt; if (wasThrown) dust(1.4); else if (!calm) dust();
    if (paused()) { set("stand"); script = null; thaw = false; mark(); return beat(); }
    const n = nearest(), busy = n && n.text >= 30;                                                      // dropped on the keyboard or the dialogue box: up and away at once
    if (busy) { next = null; if (wasThrown) { face = 1; set("held", 0, back ? 3 : 1); } script = (function* () { yield* wait(wasThrown ? 5 : 1); yield* rest(); })(); }
    else if (wasThrown) { face = 1; set("held", 0, back ? 3 : 1); script = crash(); } else if (next && now() - next.t < 5000) { script = next.gen(); next = null; } else { const s = script; script = (function* () { if (!calm) yield* hold("laugh", 0, 2); set("stand"); if (s) yield* s; })(); }
    beat();
  };
  const fall = () => { if (mode !== "on") return; script = null; hush(); mode = "air"; fly(0, 0); beat(); };
  const vanish = () => { mode = "out"; el.hidden = true; script = null; hush(); clearFx(); suit = null; over = false; };

  /* arriving: dropped in from above, or up over the bottom edge of the window */
  const enter = (first) => {
    if (gone || dead || !ready || mode !== "out" || document.hidden || paused() && !first) return; survey(); const every = spots(), tall = Play.world ? every.filter(q => q.stand < .6) : [], all = tall.length ? tall : every; let s = best(all, .35); if (!s) return; if (reelOn) { const r = document.querySelector(".reel .screen").getBoundingClientRect(); if (r.top < 56 || r.top > H() - 60 || small()) return; }
    if (small() ? s.sit > .3 && (s = { l: FLOOR, ...peep() }).c > .3 : s.text >= 30) return;            // no free place, no visit
    face = 1; dy = 0; rot = 0; crop = false; suit = null; clearFx();
    if (calm || paused()) { attach(s.l, s.x); if (Play.world) suit = Play.world; script = null; dy = 0; set("stand"); return step(); }
    if (small()) { attach(FLOOR, s.x); dy = 112; set("stand"); script = rise(); return beat(); }
    if (s.l.kind === "floor") { attach(FLOOR, s.x); script = (function* () { for (let i = 0; i < 6; i++) { dy = -26 - i * 28; set("climb", i % 2); yield; yield; } dy = 0; dust(.6); yield* hold("laugh", 0, 2); set("stand"); })(); dy = -26; set("climb"); return beat(); }
    x = s.x; y = -8; el.hidden = false; fly(0, .5, { goal: s }); draw(); beat();
  };
  let settleT = 0, moving = 0;
  const settled = () => {
    if (gone || paused() || mode === "air" || mode === "held") return; survey(); if (mode === "out") return enter();
    if (reelOn) { script = watch(); return step(); }
    const cost = (() => { const q = small() ? { l: x - 38, r: x + 38, t: H() - 112, b: H() } : { l: x + cur.l, r: x + cur.r, t: y + cur.t, b: y + cur.b }; return cover(q, boxes(), ledge.kind === "name" ? cv : null); })(); if (cost < 40 && (contact || warn || loud())) return;
    if (small() && ledge.kind !== "floor") return mess ? 0 : act(rest);
    if (small()) { crowd(); moving = cost > .3 ? now() + 1500 : 0; if (cost <= .3 && !low) { if (anim === "sit" && !suit) { dy = -sink(); set("sit", fi); } return; }
      const s = best(spots(FLOOR).filter(q => q.sit < .3), .1); if (s) return act(function* () { plain(); yield* walk(s.x); crowd(); });
      /* words everywhere: only his head, in a gap between them, or he is gone until the next picture */
      const p = peep(); if (p.c > .3) return act(leave); if (head(x) > .3) return act(function* () { plain(); set("stand"); yield* duck(208); attach(FLOOR, p.x); crowd(); }); if (anim !== "sit" || dy !== low - sink()) act(rest); return; }
    const cut = ledge.kind !== "floor" && (y < 112 || y > H() - 6); if (!cut && cost < .25) return;
    if (calm) { vanish(); return enter(); }
    const s = best(spots().filter(q => cut ? q.text < 10 : q.text < 3 && q.text < cost - .2), .2); if (s) act(function* () { yield* wait(3); yield* go(s); yield* stand(6); }); else if (cost >= 30) act(leave);
  };

  /* ---------------------------------------------------------------- the visitor's hand */
  let grab = null, moved = 0, hvx = 0;
  listen(hit, "pointerenter", e => { if (e.pointerType !== "touch") over = true; }); listen(hit, "pointerleave", () => { over = false; });
  listen(hit, "mousedown", e => e.preventDefault()); listen(hit, "contextmenu", e => e.preventDefault()); listen(hit, "dragstart", e => e.preventDefault());
  listen(hit, "pointerdown", e => { if (e.button) return; acted = true; hit.setPointerCapture(e.pointerId); grab = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false, log: [], touch: e.pointerType === "touch" }; });
  listen(hit, "pointermove", e => { if (!grab || e.pointerId !== grab.id) return;
    if (!grab.on) { if (Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 6) return; grab.on = true; script = null; next = null; thaw = false; hush(); clearFx(); suit = null; dy = 0; rot = 0; crop = false; mode = "held"; el.classList.add("held"); lastT = 0; }
    const t = now(); grab.log.push([t, e.clientX, e.clientY]); while (grab.log.length > 2 && t - grab.log[0][0] > 90) grab.log.shift(); const a = grab.log[0]; hvx = t > a[0] ? (e.clientX - a[1]) / (t - a[0]) : 0; moved = t; x = e.clientX; y = e.clientY + 6; place(); beat(); });
  const letGo = e => { if (!grab || e.pointerId !== grab.id) return; const q = grab; grab = null; over = false;
    if (!q.on) { if (e.type === "pointerup") { act(poke, { direct: true }); } return; }
    el.classList.remove("held"); const a = q.log[0], b = q.log[q.log.length - 1], dt = Math.max(b[0] - a[0], 16), quiet = calm || paused() || now() - b[0] > 90; let ux = quiet ? 0 : (b[1] - a[1]) / dt, uy = quiet ? 0 : (b[2] - a[2]) / dt; const s = Math.hypot(ux, uy), m = Math.min(1, 2.7 / (s || 1));
    y = Math.min(y + 162, H() + sink() - 1); x = clamp(x, 34, W() - 34); placed = now(); const t = s > .75; if (!t && !said.includes(LINES.held[0])) next = { gen: function* () { yield* hold("laugh", 0, 2); say("held", true); yield* stand(30); }, t: now() }; fly(ux * m, uy * m, { thrown: t }); beat(); };
  listen(hit, "pointerup", letGo); listen(hit, "pointercancel", letGo);
  listen(hit, "click", e => { if (e.detail === 0) { acted = true; act(poke, { direct: true }); } });
  listen(hit, "keydown", e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); acted = true; if (paused() || calm || mode !== "on" || ledge.kind === "name") return; const p = line(ledge, x), to = clamp(x + d * 88, Math.max(p.left, 0) + 34, Math.min(p.right, W()) - 34); placed = now(); act(function* () { plain(); yield* walk(to); yield* stand(20); }, { direct: true }); });

  /* sending him away, and back */
  const label = () => { menu.textContent = gone ? LABEL.show : LABEL.hide; };
  const drop = () => { backBtn?.remove(); backBtn = null; };
  const away = () => { gone = true; Play.save("buddy-away", "1"); label(); hush(); cancelAnimationFrame(raf); clearTimeout(tm); script = null; drawn = ""; pic.style.visibility = hit.style.visibility = "hidden"; const had = document.activeElement === hit; if (mode === "out") el.hidden = true; else { poof(); later(520, () => { if (gone) vanish(); }); } if (mess) { mess = null; Play.emit("fixed"); }
    drop(); backBtn = mk("button", "buddy-back", { type: "button" }); const f = mk("span", ""); f.style.background = `url(${Play.root}face.webp) -168px -112px`; backBtn.append(f, LABEL.back); backBtn.addEventListener("click", home); document.body.append(backBtn); if (had) backBtn.focus({ preventScroll: true }); const go = () => { if (!backBtn) return; if (backBtn.matches(":focus-visible, :hover")) return later(3000, go); drop(); }; later(9000, go); };
  const home = () => { const keys = backBtn?.matches(":focus-visible"); drop(); if (keys) later(60, () => hit.focus({ preventScroll: true })); gone = false; Play.save("buddy-away", "0"); label(); vanish(); acted = true; enter(true); next = { gen: function* () { say("returned", true); yield* stand(30); }, t: now() }; };
  listen(menu, "click", () => gone ? home() : away()); label();

  /* ---------------------------------------------------------------- the world talks to him */
  let reelOn = Play.reel, lit = false, contact = null, warn = null, mess = null, notes = 0, noteAt = 0, worldT = 0, overT = 0, fastAt = 0;
  const did = () => { acted = true; busyAt = now(); };
  ["pointerdown", "keydown"].forEach(n => listen(window, n, did, { passive: true, capture: true })); listen(window, "pointermove", e => { ptr = { x: e.clientX, y: e.clientY }; busyAt = now(); }, { passive: true });
  hear("scroll", () => { did(); never(settleT); settleT = later(420, settled); if (mode === "on" && ledge.kind !== "floor") { const p = line(ledge, x); if (p) { y = p.top; if (y < -6 || y - 196 > H()) { if (paused()) return; if (ledge.kind === "point" && mess) { mess = null; Play.emit("fixed"); } vanish(); } } } });
  hear("role", r => { if (r) act(job(r)); });
  hear("world", w => { never(worldT); worldT = later(650, () => { if (!w) { wore = null; if (suit && mode === "on") calm ? (suit = script = null, step()) : act(function* () { yield* dress(null); }); return; } if (calm) { if (mode === "on") { suit = Play.world; script = null; step(); } return; } if (Play.world === w && wore !== w && mode === "on" && !contact && !warn && !loud() && !mess && now() > moving) act(wear); }); });
  hear("warn", b => { warn = b; if (b) act(function* () { plain(); set("hide"); say("warn"); while (warn) yield; yield* wait(6); }); });
  hear("sound", s => { if (s) act(rock); }); hear("contact", a => { contact = a; if (a && a.closest("footer")) act(pointAt(a)); });
  hear("reel", r => { if (r === reelOn) return; reelOn = r; if (r) { hush(); if (mode === "on") act(watch, { reel: true }); } else if (mode === "out") { never(settleT); settleT = later(600, settled); } });
  hear("copy", t => { if (t.trim()) act(once("up", 24, "copy")); });
  hear("fast", () => { fastAt = now(); next = { gen: function* () { set("laugh"); say("fast"); yield* wait(12); yield* stand(12); }, t: now() }; });
  hear("back", () => { beat(); if (bits.length && !fxT) fxStep(); if (mode === "out") enter(); else act(once("up", 22, "back")); }); hear("away", () => { cancelAnimationFrame(raf); clearTimeout(tm); });
  hear("idle", v => { if (v) { if (!calm && !contact && !loud()) act(nap); } else if (anim === "sleep") act(function* () { plain(); yield* hold("blink", 0, 3); set("stand"); say("wake"); yield* stand(26); }); });
  hear("end", () => { const g = function* () { plain(); if (!(yield* tidy())) return; set("trophy"); say("end"); yield* wait(calm ? 30 : 6); if (!calm) { for (let i = 0; i < 6; i++) { dy = i % 2 ? 0 : -14; set("trophy"); yield; } yield* wait(16); } }; next = { gen: g, t: now() + 1500 }; if (mode === "on") later(500, () => { if (next?.gen === g) { next = null; act(g); } }); });
  const soon = (ms = 420) => { never(settleT); settleT = later(ms, settled); };
  hear("over", b => { never(overT); if (!LINES[b.id]) return; overT = later(900, () => { if (!b.matches(":hover") || contact || warn || !seen() || mode !== "on" || now() - lastSaid < 12000 || said.includes(LINES[b.id][0])) return; act(function* () { plain(); const r = b.getBoundingClientRect(); face = r.left + r.width / 2 > x ? 1 : -1; if (x > r.left - 20 && x < r.right + 20) set("up"); else set("point"); say(b.id); yield* wait(18); face = 1; yield* stand(20); }); }); });
  hear("still", s => { if (paused()) { thaw = false; if (mode === "air") { const l = { kind: "point", y: y + scrollY, left: x - 60, right: x + 60 }; const px = x; attach(l, px); if (anim === "held") dy = -162; draw(); } never(fxT); fxT = 0; hush(); mark(); beat(); }
    else if (!s) { clearFx(); fxT = 0; if (mode === "on" && ledge.kind === "point" && !mess) { dy = 0; if (seen()) fall(); else { vanish(); never(settleT); settleT = later(200, settled); } } else { if (mode === "on") { dy = 0; if (!seen()) vanish(); } never(settleT); settleT = later(200, settled); beat(); } } });
  hear("broke", b => { mess = { left: b.left + scrollX, right: b.right + scrollX, bottom: b.bottom + scrollY }; if (gone || mode === "out" || paused()) { mess = null; later(700, () => Play.emit("fixed")); return; } survey(); if (mode === "on" && ledge.kind === "name") fall(); else if (mode === "on") act(sweepUp); });
  hear("fixed", () => { mess = null; later(100, survey); }); hear("note", n => { if (!n?.on) return; notes++; noteAt = now(); if (mode === "on" && anim !== "rock") act(jam); }); 
  /* while the knight talks he keeps quiet; his remark waits until the fire is out */
  hear("fire", f => { lit = f; if (f) { hush(); act(function* () { plain(); yield; yield* tidy(); yield* watchFire(); }); } else act(function* () { plain(); yield* stand(6); if (say("fire")) yield* stand(36); }); if (mode === "out" || small()) soon(f ? 700 : 900); });
  listen(window, "resize", () => { relayout(); never(settleT); settleT = later(420, settled); }); const ro = new ResizeObserver(() => { if (mode === "on") { relayout(); soon(); } }); ro.observe(document.body);

  /* ---------------------------------------------------------------- waking up */
  const img = new Image(); img.fetchPriority = "high"; img.src = Play.root + "arthur.webp";
  Promise.all([fetch(Play.root + "arthur.json", { priority: "high" }).then(r => r.json()), img.decode()]).then(([j]) => {
    if (dead) return; F = j.frames; A = j.anims; atlasW = img.naturalWidth;
    /* his outline, in strips six pixels high */
    let d = null; const c = document.createElement("canvas"); c.width = atlasW; c.height = img.naturalHeight; try { const q = c.getContext("2d", { willReadFrequently: true }); q.drawImage(img, 0, 0); d = q.getImageData(0, 0, c.width, c.height).data; } catch {}
    shape = F.map(([X, Y, w, h]) => { if (!d) return `inset(0 ${w * .5}px)`; const L = [], R = []; for (let j = 0; j < h; j += 6) { let a = w, b = 0; for (let k = j; k < Math.min(j + 6, h); k++) for (let i = 0; i < w; i++) if (d[((Y + k) * atlasW + X + i) * 4 + 3] > 40) { if (i < a) a = i; if (i + 1 > b) b = i + 1; } if (b > a) { const e = Math.min(j + 6, h) * 2; L.push(`${a * 2}px ${j * 2}px`, `${a * 2}px ${e}px`); R.unshift(`${b * 2}px ${e}px`, `${b * 2}px ${j * 2}px`); } } return `polygon(${[...L, ...R].join()})`; });
    ready = true; let n = 0; const first = () => { if (dead || gone) return; survey(); if (window.Mosaic?.busy) return later(150, first); if (cv && !hills && !small() && scrollY < 200 && n++ < 24) return later(150, first); enter(true); }; later(calm ? 100 : 700, first);
  }).catch(() => {});

  window.Buddy = { get x() { return x; }, get y() { return mode === "on" ? line(ledge, x)?.top ?? y : y; }, get mode() { return mode; }, el, say: t => speak(String(t), true), goTo: to => act(function* () { plain(); yield* walk(clamp(to, 40, W() - 40)); yield* stand(10); }, { now: true }), pose: (n, ms = 1500) => { if (A?.[n]) act(function* () { plain(); yield* loop(n, Math.ceil(ms / TICK), 2); }); } };

  return () => { dead = true; ac.abort(); subs.forEach(f => f()); timers.forEach(clearTimeout); cancelAnimationFrame(raf); clearTimeout(tm); ro.disconnect(); drop(); layer.remove(); aloud.remove(); menu.remove(); if (mess) Play.emit("fixed"); delete window.Buddy; };
}

let off = null;
Play.add({ id: "buddy", title: "The little Arthur", blurb: "A tiny you lives on the page. He walks its edges, dresses up for each project, talks a little, and can be picked up and thrown.", kind: "presence", on: true,
  start() { off = live(); }, stop() { off?.(); off = null; Play.save("buddy-away", "0"); } });
})();
