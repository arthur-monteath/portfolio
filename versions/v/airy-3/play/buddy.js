"use strict";
/* THE LITTLE ARTHUR: a digitized actor who lives on the page. The top edges of pictures and bands are his ledges, the bottom of the window is his floor.
   All his words are here. Edit freely: each list is said in order, one line at a time, and no line comes back during a visit. */
(() => {
const LINES = {
  hello: ["Woah... is this page about me?"],                                           // once per browser

  /* a stone of the roles */
  gift: ["For me?! Come on, I know just the place.", "Shiny! Okay, follow me."],
  fan: ["Which me do you want today?", "Pick one, any one!"],
  free: ["Free again! Now what do I do with my hands?", "Back to being everything at once."],
  fanBroke: ["That one’s in pieces... I’m on it!"],
  music: ["Is it still a solo if I’m the whole band?", "If a loop never ends, did it ever start?"],
  art: ["Is it finished? Is art ever finished? ...Okay, it’s finished.", "I just keep painting until it looks back at me."],
  code: ["It works and I don’t know why. Nobody touch it.", "If I debug myself, who’s typing?"],
  eng: ["Does it do anything? No. Does it have a lamp? YES.", "This stone only has one project... but it plays with salt!"],

  /* a project in view (he is wearing its costume) */
  babble: ["You win this one by arguing out loud, in Spanish! I brought a taco.", "Creative and coherent arguments do more damage!"],
  wibblets: ["I love my Wibblets :D", "Man... I wish I had a tophat."],
  soundplate: ["Each frequency shakes the salt into a different pattern. I like shaking :)", "The salt slides down into a drawer, which you pull out to put more salt on top!"],
  turtle: ["You should totally buy the mystery upgrade 👀", "The turtle is trying to get to the beach. It’s the city’s fault it’s in the way 🙄"],

  /* the pointer rests on a card in Other work */
  ilha: ["Children learn about water in this one. About 80 have tried it in my city!"],
  tuna: ["Tuna breathe by moving. Do. Not. Stop."],
  spizzy: ["Unlike here, the mouse wheel rewinds time in Spizzy’s Life!"],
  menu: ["I did the sound effects for this one, don’t ask me about the eating sounds..."],
  revolving: ["You have to close your eyes to see the next task. In the game! Keep them open here."],
  arcade: ["Point that cabinet at itself and it becomes a tunnel. Woah..."],
  viridia: ["Careful with growing seeds of dubious provenance..."],

  /* what the visitor does */
  warn: ["Flashing cuts! I’ll just be behind my hands...", "Is it over? Tell me when it’s over."],
  sound: ["Sound’s on! Headbanging time 😎", "Is it still a concert if the crowd is one person?"],
  reelStop: ["I tried really hard to keep my legs out of the shot."],
  mail: ["That one goes to the full-size version of me."],
  linkedin: ["LinkedIn! Same person, more pixels."],
  itch: ["My games are playable there. I’m only playable here."],
  copy: ["What you copying that for?"],
  fast: ["Wait up! My legs are tiny!", "Woah... that was like five projects."],
  back: ["You left a tab open. Don’t worry, I kept it safe :3", "Did time pass while you were gone? I can’t tell in here."],
  wake: ["Asleep? No. You’re laggy."],
  end: ["That’s the whole page! The trophy is just my keyboard.", "The end... or the beginning, if you scroll up."],

  /* poked, carried, thrown */
  poke: ["Yup, that’s me. In all my 56 glorious colors.", "You can pick me up... Just be gentle please.", "I’m 96 pixels tall, and every one of them is trying its best.", "If I’m the small one... who’s the big one?"],
  held: ["Hey, nice view up there."],
  thrown: ["Ow... I said GENTLE.", "I’m fine! Pixels don’t bruise.", "So the window has walls... What’s outside?"],
  paused: ["You paused the clips. Rules are rules."],

  /* the other toys on the page */
  broke: ["Welp... guess I’ll get the broom.", "Uhh... I can clean that!"],
  fixed: ["Yay!! Name’s back :D"],
  gemBroke: ["Nobody move! I need all the pieces.", "Is it one broken stone now, or a bunch of tiny ones?", "Okay. Breathe. It’s just a puzzle."],
  gemFell: ["I think you dropped this.", "This goes back up there, right?"],
  gemFixed: ["Good as new! Don’t look too closely.", "There you go."],
  gemTaken: ["Uhh... I guess it’s yours."],
  split: ["This is a job for two of me!", "Okay, don’t panic... I’ll just be two people."],
  wizard: ["I’m really not supposed to use the hat indoors...", "Okay... nobody tell the broom about this."],      // one time in three, instead of the split
  wizardEnd: ["If I could always do that... why do I own a broom?", "What hat?"],
  fused: ["Oof... Note to self: Don’t split yourself again."],
  note: ["You play, I’ll do the hair!"],
  fire: ["Hey... that knight has my keyboard."],
  returned: ["Oh gosh, so much better... Not a lot of space back there."],
};
const LABEL = { poke: "Little Arthur, a small figure walking on the page. Press to pick a skill, left and right to walk him", fan: "Which skill first?", back: "Bring Arthur back", hide: "Hide Arthur", show: "Show Arthur" };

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

/* the skills: their stones, how much room he needs for each (half the width, the height), and what he does with it, in his poses and ticks */
const SKILL = { music: "Music/SFX", art: "Art", code: "Programming", eng: "Engineering" }, ROOM = { music: [46, 208], art: [66, 200], code: [62, 164], eng: [68, 180] };
/* a stepped speech tail on a grid of 2 px cells, pointing down and to the left */
/* where he holds something, in pixels of each frame (frame number: x, y); in any other pose it is in front of his chest */
const HANDS = { 0: [27, 57], 5: [10, -4], 6: [58, 13], 8: [3, 46], 9: [45, 47], 10: [38, 54], 11: [18, 58], 12: [27, 54], 13: [45, 47], 14: [34, 54], 15: [14, 57], 16: [38, 50], 21: [17, 2], 25: [7, -1], 38: [26, 37], 39: [26, 35] };
const TAIL = (() => { let s = ""; const c = (x, y, w, f) => s += `<rect x="${x * 2}" y="${y * 2}" width="${w * 2}" height="2" fill="${f}"/>`;
  for (let r = 0; r < 7; r++) { const w = 7 - r; if (w > 2) c(1, r, w - 2, "#fff"); if (r) { c(0, r, 1, "#13152b"); c(w - 1, r, 1, "#13152b"); } else { c(0, 0, 1, "#13152b"); c(6, 0, 1, "#13152b"); } } return s; })();

/* shared by him and, when there is too much to do, his two halves */
let mess = null, atlas = null;                                 // the fallen tiles of the name; his frames, loaded once
const FATE = { wizard: "wizard", split: "split" }[Play.read("fate") || new URLSearchParams(location.search).get("fate")];      // index.html?fate=wizard: always the hat
const HALF = .5, MANY = 4, WIDE = 60;                          // the size of a half; this many things to do and he splits; how far from the middle each half ends up
/* the split and the fusion are drawn pictures (split.webp, made by delight/rubber.py), fetched when it looks as if he will need them */
let goo = null; const getGoo = () => { if (goo) return; const g = goo = { ready: false, pic: new Image() }; g.pic.src = Play.root + "split.webp"; Promise.all([fetch(Play.root + "split.json").then(r => r.json()), g.pic.decode()]).then(([j]) => { g.sheet = j; g.ready = true; }).catch(() => { goo = null; }); };

/* the other way: the hat. Its pictures (wizard.webp, made by delight/wizard.py) and the magic itself (spell.js) are fetched only when the coin has chosen it */
const CHANCE = 1 / 3, POSE = { back: 0, hip: 1, lift: 2, brim: 3, bow: 4, eyes: 5, toes: 6, rise: 7, float: 8, left: 9, right: 10, raise: 11, fists: 12, fling: 13, fall: 14, blind: 15 };
let hat = null; const getHat = () => { if (hat) return; const g = hat = { ready: false, pic: new Image() }, js = document.createElement("script"); g.pic.src = Play.root + "wizard.webp"; js.src = Play.root + "spell.js";
  Promise.all([fetch(Play.root + "wizard.json").then(r => r.json()), g.pic.decode(), window.Spell || new Promise((ok, no) => { js.onload = ok; js.onerror = no; document.head.append(js); })]).then(([j]) => { g.sheet = j; g.shape = outline(g.pic, j.frames); g.ready = true; }).catch(() => { js.remove(); hat = null; }); };
/* his outline in every picture, in strips six pixels high */
const outline = (img, frames) => { let d = null; const c = document.createElement("canvas"), aw = c.width = img.naturalWidth; c.height = img.naturalHeight; try { const q = c.getContext("2d", { willReadFrequently: true }); q.drawImage(img, 0, 0); d = q.getImageData(0, 0, aw, c.height).data; } catch {}
  return frames.map(([X, Y, w, h]) => { if (!d) return `inset(0 ${w * .5}px)`; const L = [], R = []; for (let j = 0; j < h; j += 6) { let a = w, b = 0; for (let k = j; k < Math.min(j + 6, h); k++) for (let i = 0; i < w; i++) if (d[((Y + k) * aw + X + i) * 4 + 3] > 40) { if (i < a) a = i; if (i + 1 > b) b = i + 1; } if (b > a) { const e = Math.min(j + 6, h) * 2; L.push(`${a * 2}px ${j * 2}px`, `${a * 2}px ${e}px`); R.unshift(`${b * 2}px ${e}px`, `${b * 2}px ${j * 2}px`); } } return `polygon(${[...L, ...R].join()})`; }); };

function live(o = {}) {
  const crew = o.crew || null, tiny = !!crew; let Z = 1;       // his size right now
  const ac = new AbortController(), listen = (t, n, f, o = {}) => t.addEventListener(n, f, { ...o, signal: ac.signal }), subs = [], hear = (n, f) => { if (!tiny) subs.push(Play.on(n, f)); }, both = (n, f) => subs.push(Play.on(n, f)), timers = new Set();
  const later = (ms, f) => { const t = setTimeout(() => { timers.delete(t); f(); }, ms); timers.add(t); return t; }, never = t => { clearTimeout(t); timers.delete(t); };
  let F, A, shape = [], ready = false, dead = false;
  const W = () => document.documentElement.clientWidth, H = () => innerHeight, small = () => W() <= 700, sink = () => small() ? 84 * Z : 0;

  /* ---------------------------------------------------------------- body */
  const el = mk("div", "buddy", { hidden: true }), pic = mk("div", "buddy-pic"), fx = mk("canvas", "buddy-fx", { width: 130, height: 210 }), hit = mk("button", "buddy-hit", { type: "button" }), ring = mk("div", "buddy-ring");
  const bub = mk("div", "buddy-say", { hidden: true }), tail = document.createElementNS("http://www.w3.org/2000/svg", "svg"), aloud = mk("p", "vh");
  tail.setAttribute("class", "buddy-tail"); tail.setAttribute("viewBox", "0 0 16 14"); tail.innerHTML = TAIL; tail.toggleAttribute("hidden", true);
  hit.setAttribute("aria-label", LABEL.poke); aloud.setAttribute("role", "status"); [pic, fx, bub, tail, ring].forEach(e => e.setAttribute("aria-hidden", "true"));
  fx.style.cssText = "width:260px;height:420px;left:-130px;top:-390px";
  const prop = mk("div", "buddy-prop"); prop.setAttribute("aria-hidden", "true");
  el.append(pic, fx, hit, prop, ring, bub, tail); const layer = mk("div", "buddy-layer"); layer.append(el); document.body.append(layer, aloud);
  const nav = document.querySelector(".top .right"), menu = mk("button", "buddy-menu", { type: "button" }); if (!tiny) nav?.append(menu);
  let backBtn = null;

  let mode = "out", ledge = null, x = 0, y = 0, rel = .5, dy = 0, face = 1, anim = "stand", fi = 0, rot = 0, crop = false, suit = null;
  let vx = 0, vy = 0, thrown = false, goal = null, bounced = false, airT = 0, leapt = false;
  let script = null, next = null, thaw = false, gone = Play.read("buddy-away") === "1";
  const paused = () => Play.still && !(calm && localStorage.getItem("still") === null), frozen = () => paused() && !thaw;

  const draw = () => {
    if (!F) return; if (morph) { if (mode === "on" && script?.tag?.melt) return; solid(); }      // whoever interrupts him gets him in one piece
    const n = A[anim][fi % A[anim].length], [sx, sy, w, h, ax, ay, other] = F[n], flip = face < 0, L = flip ? w - ax : ax;
    let left = -L * 2, top = -ay * 2 + dy, turn = "";
    if (mode === "air") { top = -(h - 2) * 2; left = -w; if (rot) turn = `rotate(${rot * 90}deg) `; }
    else if (rot) { left = -w; top = -w - h + 4; turn = `rotate(${rot * 90}deg) `; }                    // lying flat on whatever he hit
    const box = `left:${left}px;top:${top}px;width:${w * 2}px;height:${h * 2}px;transform:${turn}${flip ? "scaleX(-1)" : "none"}`.replace(/(rotate\(\d+deg\)) none/, "$1");
    const key = box + n + crop; if (key === drawn) return; drawn = key;
    pic.style.cssText = `${box};background-image:url(${Play.root}${other ? "wizard" : "arthur"}.webp);background-size:${(other || atlasW) * 2}px auto;background-position:${-sx * 2}px ${-sy * 2}px${crop ? `;clip-path:inset(0 0 ${Math.max(0, (h - ay) * 2 + dy)}px 0)` : ""}`;
    hit.style.cssText = `${box};clip-path:${shape[n]}`; ring.style.cssText = `left:${left - 6}px;top:${top - 6}px;width:${w * 2 + 12}px;height:${h * 2 + 12}px`;
    const [hx, hy] = HANDS[n] || [w / 2, 48]; prop.style.transform = `translate(${left + (flip ? w - hx : hx) * 2}px,${top + hy * 2}px) scale(${1 / Z})`;
    cur = { l: left, t: top, r: left + w * 2, b: top + h * 2 }; if (!bub.hidden && mode === "on" && Math.abs(cur.t - laidT) > 26) lay(bub.textContent);      // he stood up or sat down while talking
  };
  /* while he comes apart, or together again, one picture holds both; it has its own pace */
  let morph = null;
  const drawMelt = () => { const { i, whole } = morph, S = goo.sheet, seq = whole ? S.fuse : S.split, [sx, sy, w, h, l, t] = S.frames[seq[i]], up = whole ? Math.min(1, .5 + i * .1, (seq.length - 1 - i) / 4) : Math.min(1, i / 4), top = t - (small() && ledge.kind === "floor" ? even(84 * Math.max(0, up)) : 0);
    drawn = "melt"; pic.style.cssText = `left:${l}px;top:${top}px;width:${w}px;height:${h}px;background-image:url(${Play.root}split.webp);background-size:${S.width}px auto;background-position:${-sx}px ${-sy}px`;
    const box = `left:-92px;top:${top - t - 194}px;width:184px;height:194px`; hit.style.cssText = box; ring.style.cssText = box; cur = { l: -92, t: top - t - 194, r: 92, b: 0 }; };
  const solid = () => { morph = null; drawn = ""; pic.classList.remove("rubber"); };                      // back to being a sprite
  const STARS = [[20, -70, 3, -2, "#0cccdc"], [-22, -66, -3, -2, "#dc4cec"], [0, -98, 0, -3, "#3ccc5c"]].map(([x, y, vx, vy, c]) => ({ k: "star", c, x, y, vx, vy, life: 6 }));
  const melt = function* (whole) { const me = morph = { i: 0, whole }, S = goo.sheet, n = (whole ? S.fuse : S.split).length; pic.classList.add("rubber");
    for (; me.i < n; me.i++) { drawMelt(); if (whole ? me.i === S.slam : me.i === 7) dust(whole ? 1.5 : .8); if (whole ? me.i === S.slam : me.i === S.snap) spark(...STARS.map(q => whole ? q : { ...q, y: q.y / 2 - 6, life: 4 })); yield; } me.i = n - 1; };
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
      if (ledge.kind === "floor") el.style.cssText = `position:fixed;top:100%;transform:translate(${even(x)}px,${sink()}px)${size()}`;
      else el.style.cssText = `position:absolute;top:0;transform:translate(${even(x + scrollX)}px,${even(y + scrollY)}px)${size()}`;
    } else el.style.cssText = `position:fixed;top:0;transform:translate(${even(x)}px,${even(y)}px)${size()}`;
  };
  const size = () => Z === 1 ? "" : ` scale(${Z})`;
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
      out.push({ l, x: at, sit: a, stand: b, top, text: Math.min(a, b), cost: Math.min(a, b + .1) * 2 + (b < 99 ? Math.min(Math.max(a, b), 3) * .3 : 0) + near + extra + (l.kind === "el" && a < .01 && cover({ l: at - 60, r: at + 60, t: base - 150, b: base }, bs) > 0 ? .6 : 0) }); };      // elbow room: an open stretch of an edge before a slot between two things
    const span = (l, a, b, extra) => { for (let at = Math.max(a, 0) + 52; at <= Math.min(b, w) - 52; at += 46) try1(l, at, extra); };
    if (only) { const p = line(only, x); if (p && only.kind !== "name") span(only, p.left, p.right, 0); return out; }
    if (!small()) { for (const l of ledges()) { const p = line(l); if (p) span(l, p.left, p.right, l.el.matches(".stage .shot, .band, .screen") ? -.1 : 0); }
      if (hills) { const r = cv.getBoundingClientRect(); for (let c = 24; c < r.width - 24; c += 12) { const t = hill(c); if (t !== null && Math.abs((hill(c - 10) ?? 999) - t) < 6 && Math.abs((hill(c + 10) ?? 999) - t) < 6) try1(NAME, r.left + c, -.9 + t / 900); } } }
    span(FLOOR, 0, w, .35); return out; };
  const best = (list, wild = .5) => { let b = null, bc = 1e9; for (const s of list) { const c = s.cost + Math.random() * wild; if (c < bc) { bc = c; b = s; } } return b; };

  const upright = at => cover({ l: at - 42, r: at + 42, t: H() + sink() - 206, b: H() }, boxes());      // standing at full height on the floor
  const barred = to => { const b = line(ledge, x)?.top, a = Math.min(x, to) - 20, c = Math.max(x, to) + 20; return boxes().some(z => z.zone && z.l < c && z.r > a && z.t < b && z.b > b - 194); };

  /* ---------------------------------------------------------------- the air around him */
  let bits = [], fxT = 0; const g = fx.getContext("2d");
  const disc = (X, Y, r, c) => { if (r <= 0) return; g.fillStyle = c; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j + r * .8)); g.fillRect(X - w, Y + j, w * 2 + 1, 1); } };
  const paintFx = () => { g.clearRect(0, 0, 130, 210); const at = b => [Math.round(b.x + 65), Math.round(b.y + 195)], puffs = bits.filter(b => b.k === "puff");
    /* all outlines first, then all the shade, then all the white: many discs read as one cloud */
    for (const b of puffs) disc(...at(b), b.r[b.t] ?? 0, b.dark ? "#6b3fd0" : "#13152b"); for (const b of puffs) disc(...at(b), (b.r[b.t] ?? 0) - 1, b.dark ? "#241640" : "#b9c0d8"); for (const b of puffs) { const [X, Y] = at(b); disc(X - 1, Y - 1, (b.r[b.t] ?? 0) - 2, b.dark ? "#130b24" : "#fff"); }
    for (const b of bits) { const [X, Y] = at(b);
      if (b.k !== "puff") { const m = GLYPH[b.k]; for (const o of [1, 0]) { g.fillStyle = o ? "#fff" : b.c; m.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === "#") o ? g.fillRect(X + i - 1, Y + j - 1, 3, 3) : g.fillRect(X + i, Y + j, 1, 1); })); } } } };
  const fxStep = () => { fxT = 0; bits.forEach(b => { b.t++; b.x += b.vx || 0; b.y += b.vy || 0; }); bits = bits.filter(b => b.t < b.life); paintFx(); if (bits.length) fxT = later(85, fxStep); };
  const spark = (...b) => { if (calm) return; bits.push(...b.map(o => ({ t: 0, life: 6, ...o }))); if (bits.length > 40) bits.splice(0, bits.length - 40); paintFx(); if (!fxT) fxT = later(85, fxStep); };
  let poofAt = -1e9; const puff = () => { if (now() - poofAt > 400) poof(); }; const poof = (dark, up = 0) => { poofAt = now(); spark(...[[-16, -20], [15, -24], [-20, -48], [18, -54], [0, -36], [-12, -76], [13, -80], [0, -62], [0, -92]].map(([a, b], i) => ({ k: "puff", dark, x: a, y: b + up, vx: a / 12, vy: -1.5, r: [15, 20, 18, 14, 8].map(r => r + (i % 3) * 2 - 2), life: 5 }))); };
  const dust = (p = 1) => spark(...[-1, 1].flatMap(s => [{ k: "puff", x: s * 14, y: -3, vx: s * 4 * p, vy: -.6, r: [3, 5, 4, 2], life: 4 }, { k: "puff", x: s * 9, y: -2, vx: s * 2.4 * p, vy: -1.6, r: [2, 4, 3, 1], life: 4 }]));
  const tune = () => spark({ k: Math.random() < .5 ? "note" : "pair", c: PAINT[rnd(4)], x: (Math.random() < .5 ? -1 : 1) * (22 + rnd(12)), y: -62 - rnd(18), vx: rnd(3) - 1, vy: -3, life: 9 });
  const clearFx = () => { bits = []; g.clearRect(0, 0, 130, 210); };

  /* ---------------------------------------------------------------- speech */
  let said = session.get(), lastSaid = -1e9, count = 0, acted = false, bubT = 0, talkTill = 0, menuHint = 0;
  const hush = () => { never(bubT); bub.hidden = true; tail.toggleAttribute("hidden", true); talkTill = 0; };
  const speak = (text, direct) => {
    if (!seen() || gone || tiny) return false; lay(text);
    if (direct) aloud.textContent = text; talkTill = now() + Math.min(1500, 300 + text.length * 26); never(bubT); bubT = later(1500 + text.length * 62, hush); return true;
  };
  let bubL = 0, bubR = 0, laidT = 0, laidX = 0, laidAs = -1; const lay = text => { const again = !bub.hidden && bub.textContent === text; laidT = cur.t; laidX = x;
    bub.textContent = text; bub.style.cssText = ""; bub.style.maxWidth = Math.min(236, W() - 40) + "px"; bub.hidden = false; tail.toggleAttribute("hidden", false);
    const R = document.createRange(); R.selectNodeContents(bub); const w = Math.ceil(R.getBoundingClientRect().width / 2) * 2 + 32, h = (bub.style.width = w + "px", Math.ceil(bub.offsetHeight / 2) * 2), bs = boxes(), py = mode === "on" ? line(ledge, x).top : y, head = Math.max(cur.t, -206 + (mode === "on" ? Math.min(0, dy) : 0)) - (prop.querySelector(".gem") ? 40 : 0);
    /* above him or beside his head, wherever it hides the fewest words */
    const opt = []; for (const s of [face, -face]) { for (const up of [14, 32]) for (const d of [-22, 6, -w / 2, -w * .75, 22 - w]) opt.push({ s, side: 0, l: s > 0 ? d : -d - w, t: head - h - up }); for (const d of [6, 40, 14 - h]) opt.push({ s, side: 1, l: s > 0 ? Math.min(cur.r, 74) + 16 : Math.max(cur.l, -74) - 16 - w, t: head + d }); }
    if (fan) opt.splice(0, 99, { s: 1, side: 0, l: fan.mid - w / 2, t: fan.top - h - 14 - py });      // over the fan
    let b = null, bc = 1e9; opt.forEach((o, i) => { o.l = clamp(o.l, 8 - x, W() - 8 - w - x); o.t = clamp(o.t, 8 - py, H() - 8 - h - py); const q = { l: x + o.l, t: py + o.t, r: x + o.l + w, b: py + o.t + h }, me = Math.max(0, Math.min(o.l + w, cur.r) - Math.max(o.l, cur.l)) * Math.max(0, Math.min(o.t + h, cur.b) - Math.max(o.t, head));
      const c = cover(q, bs) * 4 + (me ? 20 + me / 900 : 0) + (again && i === laidAs ? 0 : .06 + i * .01) + (o.side ? .06 : 0); if (c < bc) { bc = c; b = o; b.i = i; } });
    laidAs = b.i; const L = b.l, T = b.t; bubL = L; bubR = L + w; bub.style.left = even(L) + "px"; bub.style.top = even(T) + "px"; bub.style.width = w + "px";
    if (b.side) { const ty = even(clamp(head + 19, T + 6, T + h - 22)); tail.style.cssText = b.s > 0 ? `left:${even(L) - 13}px;top:${ty}px;transform:rotate(90deg)` : `left:${even(L + w) - 3}px;top:${ty}px;transform:rotate(-90deg) scaleX(-1)`; }
    else { const tx = clamp(fan ? fan.mid - 8 : b.s > 0 ? 6 : -20, L + 8, L + w - 24); tail.style.cssText = `left:${even(tx)}px;top:${even(T + h) - 2}px;transform:${b.s > 0 ? "none" : "scaleX(-1)"}`; }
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
    if (calm || Math.abs(to - x) < 6) return; dy = foot(); let k = 0, wadd = suit; face = to > x ? 1 : -1;
    while (Math.abs(to - x) > 1) { if (over && !errand && !tiny && !script?.tag?.melt) { set(wadd || "stand"); face = 1; yield; face = to > x ? 1 : -1; continue; }
      const s = Math.min(wadd ? 10 : tiny ? 15 : STEP, Math.abs(to - x)); slide(x + face * s);
      if (wadd) { dy = k % 2 ? -6 : 0; const f = face; face = k % 4 < 2 ? 1 : -1; set(wadd, 0); face = f; } else set("walk", k); k++; yield; }
    dy = foot(); set(suit || "stand");
  };
  const foot = () => errand && small() ? -56 : 0;
  const fly = (dx, dyv, o = {}) => { mode = "air"; vx = dx; vy = dyv; thrown = !!o.thrown; goal = o.goal || null; bounced = false; airT = now(); leapt = !!o.leap; rot = 0; dy = 0; crop = false; lastT = 0; place(); };

  const go = function* (s) {                                                                         // get to a spot, however the level allows
    if (s.l === ledge || (s.l.kind === "el" && ledge?.el === s.l.el) || (s.l.kind === ledge?.kind && s.l.kind === "floor")) return yield* barred(s.x) && !calm ? hop(s.x) : walk(s.x);
    if (calm) { attach(s.l, s.x); return; }
    if (suit) yield* dress(null); let p = line(s.l, s.x); if (!p) return;
    const wide = ledge.kind !== "name", here = line(ledge, x);
    if (p.top < y - 110 * Z) {                                                                           // up: walk under it, jump, grab the edge, pull himself over
      if (wide) yield* walk(clamp(s.x, here.left + 20, here.right - 20)); if (Math.abs(s.x - x) < 260) { p = line(s.l, x); if (!p) return; face = 1; yield* hold("laugh", 0, 2);
        const rise = Math.max(y - 190 * Z - p.top, 8) + 14; fly((s.x - x) / (Math.sqrt(2 * rise / G) || 1), -Math.sqrt(2 * G * rise), { leap: true, goal: { ...s, grab: true } }); yield;
        yield* hold("hang", 0, 5); dy = -34; yield* hold("climb", 1, 1); dy = -84; yield* hold("climb", 0, 1); dy = 0; dust(.6); yield* hold("laugh", 0, 2); set("stand"); return; } }
    else if (p.top > y + 210 * Z && ledge.kind === "el") {                                                // down: hang off the edge first, then let go
      const l = Math.max(p.left, here.left) + 40, r = Math.min(p.right, here.right) - 40; if (l < r) { yield* walk(clamp(s.x, l, r)); face = 1; yield* hold("hang", 0, 7); y += 206 * Z; fly(0, 0, { goal: { ...s, x } }); yield; return; } }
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
    if (Play.role && (!small() || ledge.kind === "floor")) yield* work();
    if (calm) { if (suit && (!Play.world || !small() && y < 196)) suit = null; if (suit) set(suit); else if (onName()) set("stand"); else { dy = -sink(); set("sit"); } for (;;) yield* wait(50); }
    if (small() && ledge.kind !== "floor") { yield* stand(14); const s = best(spots(FLOOR), .1); if (!s || s.text >= 10) return yield* leave(); yield* go(s); plain(); if (Play.role) yield* work(); }      // a phone has no room for him on the ledges
    crowd(); if (low) { plain(); if (anim !== "sit") yield* duck(low); for (;;) yield* sitting(90); }
    if (Play.world && wore !== Play.world && !Play.role) yield* wear();
    if (suit) { yield* wait(8); yield* dress(null); }
    const here = nearest(); if (!here || here.stand <= here.sit + .4) yield* stand(14 + rnd(16)); let moves = 0;
    for (;;) {
      const s = nearest();
      if (ledge.kind !== "point" && !onName() && (!s || s.sit <= s.stand + .5 || small())) yield* sitting(moves ? 70 + rnd(80) : 40 + rnd(40)); else yield* stand(moves ? 60 + rnd(60) : 40);
      if (small() || moves > 3 && now() - busyAt > 12000) { yield* stand(20); continue; }
      moves++; const d = Math.random(), held = now() - placed < 30000;
      if (d < .4 && ledge.kind === "name") { const near = best(spots().filter(q => q.l.kind === "name" && Math.abs(q.top - y) < 40 && Math.abs(q.x - x) > 70 && Math.abs(q.x - x) < 380)); if (near) { set("stand"); yield; yield* walk(near.x); } yield* stand(8); }
      else if (d < .3 && ledge.kind !== "name") { const near = best(spots(ledge).filter(q => Math.abs(q.x - x) > 70 && Math.abs(q.x - x) < 380 && q.cost < .8 && !barred(q.x))); if (near) { set("stand"); yield; yield* walk(near.x); } yield* stand(8); }
      else if (d < .58 && !held) { const far = best(spots().filter(q => (q.l.el !== ledge.el || q.l.kind !== ledge.kind) && Math.abs(q.x - x) < 640 && q.cost < .7)); if (far) { yield* stand(3); yield* go(far); } yield* stand(10); }
      else if (d < .74 && Play.world && !Play.role) { yield* dress(Play.world); yield* turnOut(2); yield* dress(null); }
      else if (d < .86) { yield* loop(Math.random() < .5 ? "rock" : "back", 26, 2, t => t % 6 === 3 && tune()); yield* stand(8); }
    }
  };
  const turnOut = function* (n) { while (n-- > 0) { yield* hold(suit, 0, 5); if (calm) return; yield* hold(suit, 1, 5); } set(suit, 0); };
  const wear = function* () { const w = Play.world; if (!w) return; wore = w; const n = calm || small() ? null : nearest(); const bs = n && boxes(), wide = at => cover({ l: at - 78, r: at + 78, t: n.top - 204, b: n.top }, bs, ledge.kind === "name" ? cv : null);      // costumes throw their arms out
    if (n && (n.stand > .2 || wide(x) > .01)) { const by = (a, b) => Math.abs(a.x - x) - Math.abs(b.x - x), all = spots(ledge).filter(q => q.stand < .1).sort(by), c = all.find(q => wide(q.x) < .01) || (n.stand <= .2 ? null : all[0]) || (n.stand <= .2 ? null : best(spots().filter(q => q.stand < .1), .2)); if (c && Math.abs(c.x - x) < 700) yield* go(c); } yield* dress(w); sayWorld(w); yield* turnOut(4); yield* hold(w, 0, 14); };

  const plain = () => { if (suit) { suit = null; poof(); } dy = 0; crop = false; rot = 0; face = 1; };
  /* ---------------------------------------------------------------- the skill he was given: what he does all day while it is picked */
  const roomAt = (r, l, at, bs) => { const p = l.kind === "name" ? null : line(l, at); if (!p || at - 40 < p.left || at + 40 > p.right) return 99; const [w, h] = ROOM[r]; if (l.kind !== "floor" && (p.top < h + 4 || p.top > H() - 4)) return 99; return cover({ l: at - w, r: at + w, t: p.top - h, b: Math.min(p.top, H()) }, bs) + (at < w || at > W() - w ? .3 : 0); };
  const place4 = (r, list) => { const bs = boxes(); let b = null, bc = small() ? .4 : .12; for (const q of list) { const c = roomAt(r, q.l, q.x, bs); if (c >= bc) continue; const d = c + (same(q.l) ? 0 : .02) + Math.abs(q.x - x) / 5e4; if (d < bc) { bc = d; b = q; } } return b; };
  const steps = function* (a, list) { for (const [i, n] of list) { set(a, i); yield* wait(n); } };
  const type = function* (n) { for (let t = 0; t < n; t++) { set("type", [0, 8, 2, 8, 1, 9, 2, 9][t & 7]); yield; } };
  const brush = function* (i, n, pace = 2) { const b = { 1: 8, 4: 9, 6: 10 }[i]; for (let t = 0; t < n; t++) { set("paint", (t / pace | 0) & 1 ? b : i); yield; } };      // to and fro
  const SHIFT = {
    music: function* () { const n = t => t % 5 === 2 && tune(); yield* loop("rock", 32, 2, n); yield* loop("back", 18, 2, n); say("music"); yield* loop("rock", 20, 2, n); yield* loop("solo", 12, 2, n); },
    art: function* () { puff(); yield* steps("paint", [[0, 3]]); yield* brush(1, 10); yield* steps("paint", [[2, 5], [3, 5]]); yield* brush(4, 10); yield* steps("paint", [[5, 9]]); yield* brush(4, 6); yield* steps("paint", [[5, 6]]); yield* brush(6, 12, 1); say("art"); spark({ k: "star", c: "#dc4cec", x: 30, y: -84, vx: 1, vy: -2, life: 6 }, { k: "star", c: "#0cccdc", x: 14, y: -92, vx: -1, vy: -2, life: 6 }); yield* steps("paint", [[7, 18]]); },
    code: function* () { yield* type(34); yield* steps("type", [[3, 13]]); yield* type(22); yield* steps("type", [[4, 13]]); say("code"); yield* type(18); yield* steps("type", [[5, 15]]); yield* type(26); yield* steps("type", [[6, 9]]); yield* type(20); yield* steps("type", [[7, 13]]); },
    eng: function* () { for (let i = 0; i < 9; i++) yield* steps("build", [[i & 1, 3]]); yield* steps("build", [[2, 15]]); spark({ k: "star", c: "#fc5474", x: 26, y: -44, vx: 2, vy: -2, life: 5 }, { k: "star", c: "#0cccdc", x: 18, y: -46, vx: -1, vy: -3, life: 5 }); yield* steps("build", [[3, 7], [4, 14], [5, 3], [0, 2], [5, 3], [0, 2], [5, 4]]); yield* steps("build", [[6, 13]]); say("eng"); yield* steps("build", [[7, 22]]); } };
  const STILL = { music: ["rock", 0], art: ["paint", 5], code: ["type", 0], eng: ["build", 0] };
  /* off the words, with room for what he holds; without such a place he just rests */
  const work = function* () {
    const r = Play.role; if (roomAt(r, ledge, x, boxes()) >= (small() ? .4 : .12)) { const s = place4(r, spots()); if (!s) return; yield* go(s); if (mode !== "on") return; }
    plain(); puff(); if (calm) { set(...STILL[r]); for (;;) yield* wait(50); }
    while (Play.role === r) yield* SHIFT[r]();
  };
  /* ---------------------------------------------------------------- a stone given to him. He takes the visitor to the projects, sorted by it, and keeps it */
  let icons = null, gift = null, trip = null, offer = null, fan = null, toldAt = -1e9;
  const mine = () => { const r = gift; gift = trip = null; Play.role === r ? Gems.keep(r) : Gems.back(r); };                    // whatever happens to him on the way, the stone is his
  const hand = () => { const q = prop.getBoundingClientRect(); return { x: q.left, y: q.top }; };
  const free = () => mode === "on" && ready && !gone && !dead && !split && !morph && !spell && !reelOn && !el.hidden;
  const wants = (px, py, tossed) => free() && !gift && !(tossed && (errand || fan)) && px > x + cur.l - 18 && px < x + cur.r + 18 && py > y + cur.t - 18 && py < Math.min(H(), y + cur.b) + 4;
  const pick = (r, o) => {
    if (!free()) return false; if (!window.Skill.home) { Skill.keep(r); if (r) location.href = new URL("../index.html#sorted", Play.root).href; else { closeFan(true); act(rest, { direct: true }); } return true; }
    const old = Play.role, from = old && hand(); closeFan(true); acted = true; if (gift) mine(); if (old && old !== r) Gems.back(old, from);
    if (!r) { Skill.sort(null); Play.emit("role", null); act(function* () { plain(); set("shrug"); say("free", true); yield* wait(16); yield* stand(14); }, { direct: true }); return true; }
    hush(); clearSleep(); next = null; gift = r; act(() => carry(r, o), { direct: true, tag: { own: true, gift: r } }); return true;
  };
  const carry = function* (r, o) {
    plain(); dy = foot(); set("up"); let there = false; if (!o.hand && Gems.fly(r, hand, () => there = true, o.at)) for (let n = 0; n < 16 && !there; n++) yield;
    const got = Gems.hand(r, prop), told = got && now() - toldAt > 20000; if (told) { toldAt = now(); say("gift", true); } yield* got ? bob(told ? 13 : 5) : wait(3); hush(); set("laugh"); if (!calm) yield* wait(2);
    yield* take(r); if (o.keys) Skill.focus(); yield* bob(4); say(r, true); if (!calm) poof(); if (gift) mine();      // and out of the smoke comes what he needs for it
    if (paused()) set(...STILL[r]);
 
  };
  const bob = function* (n) { for (let t = 0; t < n; t++) { const k = calm ? 9 : t % 7; dy = foot() - ([0, 12, 14, 6][k] || 0); set(k ? "up" : "laugh"); yield; } dy = foot(); set("up"); };      // a little hop with it
  /* down (or up) the page: he jumps, the page scrolls with him, and he lands on the first of them */
  const take = function* (r) {
    const y0 = y + dy, from = scrollY; let to = from, s = null;
    Skill.sort(r, { then() { Play.emit("role", r); const most = document.documentElement.scrollHeight - H(); to = Math.min(Skill.goal(), most); scrollTo({ top: to, behavior: "instant" }); survey();
      if (small()) { const at = to; for (const d of [0, 24, -40, -80, -120, -160, -200, -240, -280, 44]) { to = clamp(at + d, 0, most); scrollTo({ top: to, behavior: "instant" }); if (s = place4(r, spots(FLOOR))) break; } if (!s) scrollTo({ top: to = at, behavior: "instant" }); }      // a phone: stop where the clip and not the text is behind him
     
      const first = document.querySelector("#work .band"), all = small() ? spots(FLOOR) : spots(), near = small() ? [] : all.filter(q => q.l.el === first).sort((a, b) => Math.abs(a.x - W() + 216) - Math.abs(b.x - W() + 216)), bs = boxes(); s ||= near.find(q => roomAt(r, q.l, q.x, bs) < .12) || place4(r, all) || near.sort((a, b) => a.stand - b.stand)[0] || best(all) || { l: FLOOR, x }; scrollTo({ top: calm ? to : from, behavior: "instant" }); } });
    if (calm || paused()) { scrollTo({ top: to, behavior: "instant" }); attach(s.l, s.x); return; }
    y = y0; fly(0, 0, { leap: true }); aloft = "up"; trip = { l: s.l, x0: x, x1: s.x, y0, from, to, t0: now(), T: clamp(560 + Math.abs(to - from) / 3.2, 700, 1500), top: Math.max(y0 - 70, Math.min(y0 - 14, 232)) }; fastAt = now(); yield;
  };
  /* he takes off, hangs over the page while it runs by under him, and then really falls the last stretch. The page is there before he is */
  const ride = () => {
    const q = trip, t = now() - q.t0, ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(2 - 2 * u, 3) / 2, e = ease(Math.min(1, t / q.T / .8)); scrollTo({ top: q.from + (q.to - q.from) * e, behavior: "instant" }); x = q.x0 + (q.x1 - q.x0) * e;
    const p = line(q.l, q.x1); if (!p) { trip = null; return false; } const end = p.top - (q.l.kind === "floor" ? 0 : q.to - scrollY), drop = clamp(end - 216, 44, 100), tf = Math.sqrt(2 * drop / G), up = q.T * .24, mid = q.T - tf, f = t - mid;
    if (t < up) { y = q.top + (q.y0 - q.top) * Math.pow(1 - t / up, 2); aloft = "up"; } else if (f < 0) { const u = (t - up) / (mid - up); y = q.top + (end - drop - q.top) * u * u * (3 - 2 * u); aloft = "held"; } else { y = end - drop + .5 * G * f * f; aloft = "up"; }
    if (t < q.T) return true; trip = null; fastAt = now(); y = p.top; land(q.l, 1.5); return true; };
  /* he reaches for a stone that is held out to him */
  const reach = function* () { plain(); while (offer && !gift) { const far = Math.abs(offer.x - x); face = offer.x > x ? 1 : -1; if (far > 330) break; far < 90 ? (face = 1, set("up")) : set("point"); yield; } face = 1; set("stand"); yield* wait(3); };
  hear("offer", p => { offer = p; if (p && free() && !errand && !gift && !fan && !script?.tag?.own && !script?.tag?.reach && Math.abs(p.x - x) < 280 && p.y > y - 320 && p.y < y + 60) act(reach, { tag: { reach: true } }); });
  hear("role", () => { later(560, () => { if (mode !== "on" || trip) return; relayout(); if (!paused() && !seen()) vanish(); settled(); });      // the projects slide for half a second, and his ledge with them
    if (!gift && mode === "on" && !errand && !split) act(rest); });
  /* ---- the fan: pressed, he opens his hands and the four stones come out, like the menu in Wibblets: all at once, a little too far and back */
  const closeFan = (picked) => { const f = fan; if (!f) return; fan = null; f.picked = !!picked; if (f.el.contains(document.activeElement)) hit.focus({ preventScroll: true }); f.el.classList.remove("open"); f.el.inert = true; hit.setAttribute("aria-expanded", "false"); setTimeout(() => f.el.remove(), calm ? 0 : 340); };
  const openFan = keys => { hush();
    const f = fan = { el: mk("div", "buddy-fan"), y: scrollY, picked: false }, names = Object.keys(SKILL), n = names.length; f.el.setAttribute("role", "group"); f.el.setAttribute("aria-label", LABEL.fan); hit.setAttribute("aria-expanded", "true");
    act(function* () { plain(); set("shrug"); yield* wait(4); if (fan === f && f.top > 76) say("fan", true); while (fan === f) yield; if (!f.picked) { say("poke", true); yield* stand(26); } }, { direct: true, tag: { own: true, fan: f } }); if (fan !== f) return;
    const cx = x, cy = y + cur.t + 70, half = 182, R = Math.min(128, W() / 2 - 62), top = y + cur.t; let mid = clamp(cx, Math.min(half, W() / 2), Math.max(W() - half, W() / 2)), up = Math.max(cy, R + 40, (document.querySelector(".top")?.getBoundingClientRect().bottom || 0) + 142);
    /* at the edge of the window the four move over: above his head, or beside him when there is no room above */
    if (Math.abs(mid - cx) > 14) { if (top - 44 > R + 40) up = top - 44; else mid = cx + (mid < cx ? -1 : 1) * (R + 84); } f.mid = mid - cx; f.top = up - R * .95 - 34;
    f.el.style.cssText = `left:${even(cx)}px;top:${even(cy)}px`;
    names.forEach((r, i) => { const a = Math.PI * (.94 - .88 * i / (n - 1)), b = mk("button", "", { type: "button" }), im = mk("img", "", { alt: "", src: new URL(`../img/role-${Gems.state(r) === "out" ? "empty" : r}.webp`, Play.root).href, width: 52, height: 52, draggable: false, decoding: "sync" }), on = Play.role === r;
      b.style.cssText = `--x:${even(mid + Math.cos(a) * R - cx)}px;--y:${even(up - Math.sin(a) * R - cy)}px`; b.setAttribute("aria-pressed", String(on)); b.tabIndex = on || !Play.role && !i ? 0 : -1; b.append(im, mk("span", "", { textContent: SKILL[r] }));
      b.addEventListener("click", e => { if (Gems.state(r) === "out") { const f = fan; say("fanBroke", true); later(1600, () => { if (fan === f) closeFan(true); }); return; } const q = im.getBoundingClientRect(); if (!on && !calm) im.style.visibility = "hidden"; Skill.pick(r, { keys: e.detail === 0, at: { x: q.left + q.width / 2, y: q.top + q.height / 2 } }); }); f.el.append(b); });
    f.el.addEventListener("keydown", e => { const all = [...f.el.children], i = all.indexOf(document.activeElement), d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (e.key === "Escape" || e.key === "Tab") closeFan(); else if (d) { all[(i + d + n) % n].focus({ preventScroll: true }); e.preventDefault(); } });
    layer.append(f.el); f.el.offsetWidth; f.el.classList.add("open"); setTimeout(() => { if (fan === f) f.el.classList.add("live"); }, 260); if (keys) f.el.querySelector('[tabindex="0"]').focus({ preventScroll: true });
  };
  const tap = keys => { if (spell) return; if (tiny || !free()) return act(poke, { direct: true }); fan ? closeFan() : openFan(keys); };
  if (!tiny) { listen(document, "pointerdown", e => { if (fan && !e.target.closest(".buddy-fan, .buddy-hit")) closeFan(); }, { capture: true }); listen(document, "keydown", e => { if (fan && e.key === "Escape") closeFan(); });
    ["wheel", "touchmove", "keydown"].forEach(t => listen(window, t, e => { if (trip && !(t === "keydown" && !/^(Arrow|Page|Home|End| )/.test(e.key))) { trip = null; vy = .4; leapt = false; aloft = null; } }, { passive: true })); hit.setAttribute("aria-expanded", "false"); }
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
  /* tiles that fell and can be reached; out of sight they wait until the visitor comes back */
  const messy = () => { if (!mess) return false; const t = mess.bottom - scrollY; return t >= 100 && t <= H() + 4; };
  const sweep = () => mark(sweepUp(), { sweep: true });
  const swept = () => { mess = null; if (script?.tag) script.tag.sweep = false; Play.emit("fixed"); };
  const sweepUp = function* () {
    const m = mess, l = { kind: "point", y: m.bottom, left: m.left - 60, right: m.right + 60 }, p = line(l); plain();
    if (calm) { set("sweep"); say("broke"); yield* wait(9); if (mess === m) swept(); return; }
    if (!tiny) { say("broke", true); yield* hold("hide", 0, 9); yield* stand(8); } const a = clamp(m.left - scrollX - 20, 40, W() - 40), bs = boxes(); let b = clamp(m.right - scrollX + 10, 40, W() - 40); while (b > a + 60 && cover(bodyAt(l, b, p.top, false), bs, cv) > .02) b -= 10;      // he stops where the words begin
    if (Math.abs(line(ledge, x).top - p.top) < 6) { attach(l, x); yield* walk(a); } else yield* go({ l, x: a });
    if (mess !== m || !messy()) return; if (!same(l)) { poof(); yield; if (!attach(l, a)) return; poof(); } const st = Math.max(9, (b - a) / 34); let t = 0; face = 1; while (x < b - 1) { slide(Math.min(b, x + st)); set("sweep", t / 2 | 0); m.left = x + scrollX; Play.emit("sweep", x + (tiny ? 14 : 24)); if (t % 4 === 1) dust(.7); t++; yield; }
    if (mess !== m) return; swept(); yield* hold("up", 0, tiny ? 5 : 8); if (tiny) return; say("fixed", true); soon(3600); yield* stand(36);
  };
  /* ---------------------------------------------------------------- a stone that came out of its socket (gems.js)
     errand is the stone he is busy with; the script that does it carries the same mark, so whatever interrupts him makes him drop it (see beat) */
  let errand = null, aloft = null, onTop = null, split = null, spell = null, fate = null, swamped = false;
  const mark = (s, tag) => { s.tag = tag; return s; };
  const lose = () => { const e = errand; errand = aloft = onTop = null; if (e && e.g.job === e) { if (e.seated) e.g.job = null; else Gems.drop(e.g); } };
  const begin = g => { const e = { g, seated: false }; errand = e; Gems.begin(g, e); return script = mark(errandRun(e), { errand: e }); };
  const errandRun = function* (e) {
    const s = mendStone(e); let r; while (e.g.job === e && !(r = s.next()).done) yield;
    if (errand === e) { errand = aloft = onTop = null; if (script?.tag) script.tag.errand = null; } dy = 0; const mine = e.g.job === e; if (mine) e.g.job = null;
    if (!mine) { if (e.had && !e.seated) { set("shrug"); say("gemTaken", true); yield* wait(12); } }
    else if (r.value) { set("up"); say("gemFixed", true); yield* wait(10); }
    else Gems.drop(e.g); if (tiny) return; yield* stand(16);
    const n = small() ? null : nearest(); if (n && n.text > .2) { const s = best(spots().filter(q => q.text < .2), .2); if (s) { hush(); yield* go(s); } } soon(2500); yield* stand(8);      // out of the way of what he stood in front of
  };
  const same = l => ledge.kind === l.kind && ledge.el === l.el;
  const reachFor = function* (l, to) {
    const p = line(l, to); if (!p || p.top < 30 || p.top > H() + sink() + 2) return false; to = clamp(to, Math.max(p.left + 8, 34), Math.min(p.right - 8, W() - 34));
    if (!calm) { yield* go({ l, x: to }); if (mode === "on" && same(l)) yield* walk(to); }
    if (!same(l) || Math.abs(x - to) > 8) { if (!calm) { poof(); yield; } if (!attach(l, to)) return false; if (!calm) poof(); } dy = foot(); return true;
  };
  const mendStone = function* (e) {
    const g = e.g, broken = Gems.broken(g), ground = q => q.on ? { kind: "el", el: q.on } : FLOOR; plain();
    if (!tiny) { yield* hold(broken ? "hide" : "stand", 0, 5); say(broken ? "gemBroke" : "gemFell", true); yield* loop("talk", 9); }
    /* every piece, the nearest first, those on his own ledge before the others */
    for (let n = 0; ;) { const at = q => { const r = q.el.getBoundingClientRect(); return r.left + r.width / 2; }, far = q => Math.abs(at(q) - x) + (same(ground(q)) ? 0 : 5000), q = Gems.lying(g).sort((a, b) => far(a) - far(b))[0]; if (!q) break;
      const to = at(q); if (!(yield* reachFor(ground(q), to))) return false; face = face > 0 ? -1 : 1; set("laugh"); yield; e.had = true;
      Gems.lying(g).filter(o => o === q || o.on === q.on && Math.abs(at(o) - to) < 36).forEach(o => Gems.take(o, prop, n++)); yield* wait(2); face = 1; }
    if (broken) {                                                                                    // kneel down where he hides the fewest words, and fit them together
      const here = tiny ? null : nearest(); if (!calm && !small() && here && here.sit > .15) { const s = best(spots(ledge).filter(q => q.sit < .1 && Math.abs(q.x - x) < 460 && !barred(q.x)), .1); if (s) yield* walk(s.x); }
      face = 1; dy = small() ? -84 : 0; set("eng"); Gems.spread(g); yield* wait(4);
      for (let i = 0; i < g.parts.length; i++) { set("eng", calm ? 0 : i % 2); Gems.join(g, i); yield* wait(i > 5 ? 1 : 2); }
      Gems.fuse(g, prop); spark({ k: "star", c: "#0cccdc", x: 18, y: -56, vx: 2, vy: -2, life: 5 }, { k: "star", c: "#dc4cec", x: -14, y: -58, vx: -2, vy: -2, life: 5 }); yield* wait(6);
    }
    dy = foot(); set("stand"); yield;
    const put = () => { if (g.job !== e) return; e.seated = true; Gems.seat(g); }; let s = Gems.socket(g);
    if (!s) { face = 1; set("point"); yield* wait(2); put(); yield* wait(5); return true; }          // the socket has scrolled away: he throws it there
    /* the ground right under the socket */
    const under = small() ? [] : ledges().map(l => ({ l, p: line(l) })).filter(q => q.p && q.p.left < s.x - 10 && q.p.right > s.x + 10 && q.p.top > s.y + 50 && q.p.top < H() - 4).sort((a, b) => a.p.top - b.p.top), l = under[0]?.l || FLOOR;
    const need = () => (line(l, s.x).top - s.y) / Z + foot();                                          // in his own pixels
    if (calm || need() < 225) {                                                                      // within reach: with his hand out, with a straight arm, or with both hands over his head; he stands beside it
      const [a, h, off] = [["walk", 98, 46], ["point", 168, 82], ["hang", 202, 2]].sort((p, q) => Math.abs(p[1] - need()) - Math.abs(q[1] - need()))[0], left = s.x - off * Z > 40; if (!(yield* reachFor(l, left ? s.x - off * Z : s.x + off * Z))) return false;
      face = left ? 1 : -1; dy = a === "hang" ? foot() - 202 : foot(); set(a); yield* wait(3); put(); yield* wait(4); face = 1; dy = 0; set("stand"); return true;
    }
    if (!(yield* reachFor(l, s.x))) return false; face = 1; yield* hold("laugh", 0, 2); dy = foot() - 202; yield* hold("hang", 0, 1);
    s = Gems.socket(g); if (!s) { put(); return true; } const up = Math.max((need() - 202) * Z, 4); y += foot() * Z; fly((s.x - x) / Math.sqrt(2 * up / G), -Math.sqrt(2 * G * up), { leap: true, goal: { l, x: s.x } }); aloft = "hang"; onTop = put; yield; return true;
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
  const beat = () => { if (gift && script?.tag?.gift !== gift) mine(); if (fan && script?.tag?.fan !== fan) closeFan(true); if (errand && script?.tag?.errand !== errand) lose(); if (spell && script?.tag?.spell !== spell) unspell(); cancelAnimationFrame(raf); clearTimeout(tm); if (dead || gone || !ready || document.hidden || mode === "out") return; if (mode === "on") { if (!frozen()) tm = setTimeout(tick, morph && script?.tag?.melt ? goo.sheet.tick : tiny ? 62 : TICK); } else raf = requestAnimationFrame(frame); };
  const act = (gen, o = {}) => { if (!ready || gone || dead || split || tiny && !o.direct) return; if (paused() && !o.direct) return; if (mode !== "on") { if (!o.now) next = { gen, t: now() }; return; } if ((reelOn || errand || morph || spell) && !o.reel && !o.direct) return; clearSleep(); thaw = !!o.direct && paused(); script = mark(gen(), o.tag || { own: !!o.direct }); step(); };
  const clearSleep = () => { if (bits.some(b => b.k === "pause")) clearFx(); };
  /* the sign of a paused game, over his head */
  const sign = () => { bits = mode === "on" ? [{ k: "pause", c: "#13152b", x: -4, y: Math.round(cur.t / 2) - 14, t: 0, life: 9 }] : []; paintFx(); };
  const step = () => { if (mode !== "on") return beat(); if (!script) { script = tiny ? chore() : next && now() - next.t < 5000 ? next.gen() : reelOn ? watch() : messy() ? sweep() : rest(); next = null; }
    const r = script.next(); if (r.done && mode !== "air") { script = null; if (thaw) { thaw = false; if (paused()) { set(anim, fi); sign(); return; } } } beat(); };
  const tick = () => { step(); };

  const boom = (px, py) => { Play.emit("hit", { x: px, y: py, vx, vy }); };
  let inkAt = 0;
  const frame = t => {
    const dt = lastT ? Math.min(t - lastT, 34) : 16; lastT = t;
    if (mode === "held") { place(); const calmHold = now() - moved > 260; anim = "held"; fi = calmHold || calm ? 0 : 1; if (!calmHold) face = Math.abs(hvx) > .05 ? (hvx > 0 ? -1 : 1) : (now() / 160 | 0) % 2 ? 1 : -1; draw(); return beat(); }
    if (trip && ride()) { if (!trip) return; anim = aloft; fi = aloft === "held" ? 1 : 0; rot = 0; place(); draw(); return beat(); }
    vy = Math.min(vy + G * dt, 3.2); const py = y; x += vx * dt; y += vy * dt; const sp = Math.hypot(vx, vy), w = W();
    if (x < 34 || x > w - 34) { const side = x < 34 ? 0 : w; if (thrown && Math.abs(vx) > .7) { boom(side, y - 96); spark({ k: "star", c: "#fc5474", x: side ? 14 : -18, y: -50, vx: side ? -1 : 1, vy: -2, life: 5 }, { k: "star", c: "#0cccdc", x: side ? 12 : -16, y: -40, vx: side ? -2 : 2, vy: 1, life: 4 }); } x = clamp(x, 34, w - 34); vx = goal ? 0 : -vx * .55; }
    if (thrown && sp > .8 && hills && t - inkAt > 80) { const r = cv.getBoundingClientRect(); for (const [a, b] of [[0, -96], [Math.sign(vx) * 40, -96], [0, -20], [0, -170]]) if (ink(x + a - r.left, y + b - r.top)) { inkAt = t; boom(x + a, y + b); vx *= .86; break; } }
    if (thrown) { anim = "held"; fi = 1; rot = (now() - airT) / 85 & 3; if (vx < 0) rot = (4 - rot) % 4; } else if (leapt) { anim = aloft || "walk"; fi = 0; } else { anim = "held"; fi = 1; face = (now() - airT) / 140 & 1 ? 1 : -1; }
    if (onTop && vy >= 0) { const f = onTop; onTop = null; place(); draw(); f(); }
    if (goal?.grab) { const p = line(goal.l, x); if (!p) goal = null; else if (y - 190 * Z <= p.top || vy > .2) { const s = goal; goal = null; attach(s.l, x); set("hang"); return beat(); } }
    else if (vy > 0) { if (goal && y > H() + sink() + 60) goal = null;      // the page was scrolled under him: down to the floor
      const all = goal ? [goal.l] : [...ledges(), NAME, FLOOR]; let hitL = null, ht = 1e9;
      for (const l of all) { const p = line(l, x); if (!p) { if (goal) goal = null; continue; } if (p.top < 0 && !goal) continue; if (x < p.left - 8 || x > p.right + 8) { if (goal) goal = null; continue; } if ((py <= p.top + 2 || l.kind === "floor") && y >= p.top && p.top < ht) { ht = p.top; hitL = l; } }
      if (hitL) return land(hitL); }
    place(); draw(); beat();
  };
  const land = (l, p = 1) => {
    const hard = thrown && vy > .9; if (hard) boom(x, line(l, x)?.top ?? y);
    if (hard && !bounced && vy > 1.5) { const p = line(l, x); if (p) { bounced = true; y = p.top - 1; vy *= -.36; vx *= .6; dust(1.4); return beat(); } }
    const back = vx < 0; if (!leapt) face = 1; if (!attach(l, x)) { beat(); return; } goal = aloft = null; const wasThrown = thrown; thrown = false; const mine = script && leapt; if (wasThrown) dust(1.4); else if (!calm) dust(p);
    if (paused()) { set("stand"); script = null; thaw = false; sign(); return beat(); }
    const n = nearest(), busy = !tiny && n && n.text >= 30;                                                      // dropped on the keyboard or the dialogue box: up and away at once
    if (busy) { next = null; if (wasThrown) { face = 1; set("held", 0, back ? 3 : 1); } script = (function* () { yield* wait(wasThrown ? 5 : 1); yield* rest(); })(); }
    else if (wasThrown) { face = 1; set("held", 0, back ? 3 : 1); script = mark(crash(), { own: true }); } else if (next && now() - next.t < 5000) { script = next.gen(); next = null; } else { const s = script; script = mark((function* () { if (!calm) yield* hold("laugh", 0, 2); set("stand"); if (s) yield* s; })(), s?.tag); }
    beat();
  };
  const fall = () => { if (mode !== "on") return; script = null; hush(); mode = "air"; fly(0, 0); beat(); };
  const vanish = () => { lose(); unspell(true); if (gift) mine(); closeFan(true); mode = "out"; el.hidden = true; script = null; hush(); clearFx(); suit = null; over = false; if (tiny) later(0, crew.end); };

  /* arriving: dropped in from above, or up over the bottom edge of the window */
  const enter = (first) => {
    if (gone || dead || !ready || split || mode !== "out" || document.hidden || paused() && !first) return; survey(); const every = spots(), tall = Play.world && !Play.role ? [.02, .6].map(m => every.filter(q => q.stand < m)).find(l => l.length) || [] : [], all = tall.length ? tall : every; let s = best(all, .35); if (!s) return; if (reelOn) { const r = document.querySelector(".reel .screen").getBoundingClientRect(); if (r.top < 56 || r.top > H() - 60 || small()) return; }
    if (small() ? s.sit > .3 && (s = { l: FLOOR, ...peep() }).c > .3 : s.text >= 30) return;            // no free place, no visit
    face = 1; dy = 0; rot = 0; crop = false; suit = null; clearFx();
    if (calm || paused()) { attach(s.l, s.x); if (Play.world && !Play.role) suit = Play.world; script = null; dy = 0; set("stand"); return step(); }
    if (small()) { attach(FLOOR, s.x); dy = 112; set("stand"); script = rise(); return beat(); }
    if (s.l.kind === "floor") { attach(FLOOR, s.x); script = (function* () { for (let i = 0; i < 6; i++) { dy = -26 - i * 28; set("climb", i % 2); yield; yield; } dy = 0; dust(.6); yield* hold("laugh", 0, 2); set("stand"); })(); dy = -26; set("climb"); return beat(); }
    x = s.x; y = -8; el.hidden = false; fly(0, .5, { goal: s }); draw(); beat();
  };
  let settleT = 0, moving = 0;
  const settled = () => {
    if (tiny || split) return; if ((errand || morph || gift || fan || spell) && mode === "on") return soon(1500); if (gone || paused() || mode === "air" || mode === "held") return; survey(); if (mode === "out") return enter();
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
    if (!q.on) { if (e.type === "pointerup") tap(); return; }
    el.classList.remove("held"); const a = q.log[0], b = q.log[q.log.length - 1], dt = Math.max(b[0] - a[0], 16), quiet = calm || paused() || now() - b[0] > 90; let ux = quiet ? 0 : (b[1] - a[1]) / dt, uy = quiet ? 0 : (b[2] - a[2]) / dt; const s = Math.hypot(ux, uy), m = Math.min(1, 2.7 / (s || 1));
    y = Math.min(y + 162 * Z, H() + sink() - 1); x = clamp(x, 34, W() - 34); placed = now(); const t = s > .75; if (!t && !said.includes(LINES.held[0])) next = { gen: function* () { yield* hold("laugh", 0, 2); say("held", true); yield* stand(30); }, t: now() }; fly(ux * m, uy * m, { thrown: t }); beat(); };
  listen(hit, "pointerup", letGo); listen(hit, "pointercancel", letGo);
  listen(hit, "click", e => { if (e.detail === 0) { acted = true; tap(true); } });
  listen(hit, "keydown", e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); acted = true; if (paused() || calm || spell || mode !== "on" || ledge.kind === "name") return; const p = line(ledge, x), to = clamp(x + d * 88, Math.max(p.left, 0) + 34, Math.min(p.right, W()) - 34); placed = now(); act(function* () { plain(); yield* walk(to); yield* stand(20); }, { direct: true }); });

  /* sending him away, and back */
  const label = () => { menu.textContent = gone ? LABEL.show : LABEL.hide; };
  const drop = () => { backBtn?.remove(); backBtn = null; };
  const away = () => { split?.end(); lose(); unspell(); gone = true; Play.save("buddy-away", "1"); label(); hush(); cancelAnimationFrame(raf); clearTimeout(tm); script = null; drawn = ""; pic.style.visibility = hit.style.visibility = "hidden"; const had = document.activeElement === hit; if (mode === "out") el.hidden = true; else { poof(); later(520, () => { if (gone) vanish(); }); }
    drop(); if (gift) mine(); if (Play.role) Gems.back(Play.role); backBtn = mk("button", "buddy-back", { type: "button" }); const f = mk("span", ""); f.style.background = `url(${Play.root}face.webp) -168px -112px`; backBtn.append(f, LABEL.back); backBtn.addEventListener("click", home); document.body.append(backBtn); if (had) backBtn.focus({ preventScroll: true }); const go = () => { if (!backBtn) return; if (backBtn.matches(":focus-visible, :hover")) return later(3000, go); drop(); }; later(9000, go); };
  const home = () => { const keys = backBtn?.matches(":focus-visible"); drop(); if (keys) later(60, () => hit.focus({ preventScroll: true })); gone = false; Play.save("buddy-away", "0"); label(); if (Play.role) Gems.keep(Play.role); vanish(); acted = true; enter(true); next = { gen: function* () { say("returned", true); yield* stand(30); }, t: now() }; };
  if (!tiny) { listen(menu, "click", () => gone ? home() : away()); label(); }

  /* ---------------------------------------------------------------- the world talks to him */
  let reelOn = Play.reel, lit = false, contact = null, warn = null, notes = 0, noteAt = 0, worldT = 0, overT = 0, fastAt = 0;
  const did = () => { acted = true; busyAt = now(); };
  ["pointerdown", "keydown"].forEach(n => listen(window, n, did, { passive: true, capture: true })); listen(window, "pointermove", e => { ptr = { x: e.clientX, y: e.clientY }; busyAt = now(); }, { passive: true });
  both("scroll", () => { did(); if (fan && Math.abs(scrollY - fan.y) > 12) closeFan(true); never(settleT); settleT = later(420, settled); if (mode === "on" && ledge.kind !== "floor") { const p = line(ledge, x); if (p) { y = p.top; if (y < -6 || y - 196 > H()) { if (paused()) return; vanish(); } } } });
    hear("world", w => { never(worldT); worldT = later(650, () => { if (!w) { wore = null; if (suit && mode === "on") calm ? (suit = script = null, step()) : act(function* () { yield* dress(null); }); return; } if (Play.role) return; if (calm) { if (mode === "on") { suit = Play.world; script = null; step(); } return; } if (Play.world === w && wore !== w && mode === "on" && !contact && !warn && !loud() && !mess && !errand && now() > moving) act(wear); }); });
  hear("warn", b => { warn = b; if (b) act(function* () { plain(); set("hide"); say("warn"); while (warn) yield; yield* wait(6); }); });
  hear("sound", s => { if (s) act(rock); }); hear("contact", a => { contact = a; if (a && a.closest("footer")) act(pointAt(a)); });
  hear("reel", r => { if (r === reelOn) return; reelOn = r; if (r) split?.end(); if (r) { hush(); if (mode === "on") act(watch, { reel: true }); } else if (mode === "out") { never(settleT); settleT = later(600, settled); } });
  hear("copy", t => { if (t.trim()) act(once("up", 24, "copy")); });
  hear("fast", () => { if (trip || now() - fastAt < 2500) return; fastAt = now(); next = { gen: function* () { set("laugh"); say("fast"); yield* wait(12); yield* stand(12); }, t: now() }; });
  hear("back", () => { beat(); if (bits.length && !fxT) fxStep(); if (mode === "out") enter(); else act(once("up", 22, "back")); }); both("away", () => { cancelAnimationFrame(raf); clearTimeout(tm); }); if (tiny) both("back", beat);
  hear("idle", v => { if (v) { if (!calm && !contact && !loud() && !Play.role) act(nap); } else if (anim === "sleep") act(function* () { plain(); yield* hold("blink", 0, 3); set("stand"); say("wake"); yield* stand(26); }); });
  hear("end", () => { const g = function* () { plain(); if (!(yield* tidy())) return; set("trophy"); say("end"); yield* wait(calm ? 30 : 6); if (!calm) { for (let i = 0; i < 6; i++) { dy = i % 2 ? 0 : -14; set("trophy"); yield; } yield* wait(16); } }; next = { gen: g, t: now() + 1500 }; if (mode === "on") later(500, () => { if (next?.gen === g) { next = null; act(g); } }); });
  const soon = (ms = 420) => { never(settleT); settleT = later(ms, settled); };
  hear("over", b => { never(overT); if (!LINES[b.id]) return; overT = later(900, () => { if (!b.matches(":hover") || contact || warn || !seen() || mode !== "on" || now() - lastSaid < 12000 || said.includes(LINES[b.id][0])) return; act(function* () { plain(); const r = b.getBoundingClientRect(); face = r.left + r.width / 2 > x ? 1 : -1; if (x > r.left - 20 && x < r.right + 20) set("up"); else set("point"); say(b.id); yield* wait(18); face = 1; yield* stand(20); }); }); });
  both("still", s => { if (paused()) { thaw = false; trip = null; if (spell) { unspell(); script = null; dy = 0; rot = 0; set("stand"); } if (mode === "air") { const l = { kind: "point", y: y + scrollY, left: x - 60, right: x + 60 }; const px = x; attach(l, px); if (anim === "held") dy = -162; draw(); } never(fxT); fxT = 0; hush(); sign(); beat(); }
    else if (!s) { clearFx(); fxT = 0; if (mode === "on" && ledge.kind === "point" && ledge.y !== mess?.bottom) { dy = 0; if (seen()) fall(); else { vanish(); never(settleT); settleT = later(200, settled); } } else { if (mode === "on") { dy = 0; if (!seen()) vanish(); } never(settleT); settleT = later(200, settled); beat(); } } });
  hear("broke", b => { mess = { left: b.left + scrollX, right: b.right + scrollX, bottom: b.bottom + scrollY }; }); both("broke", () => { survey(); if (mode === "on" && ledge.kind === "name" && !paused()) fall(); });
  both("fixed", () => { mess = null; later(100, survey); }); hear("note", n => { if (!n?.on) return; notes++; noteAt = now(); if (mode === "on" && anim !== "rock") act(jam); }); 
  /* ---------------------------------------------------------------- what needs doing: fallen tiles, stones out of their sockets. Nobody but him does it, so he keeps coming back to it */
  let tried = 0; const todo = () => messy() + (window.Gems?.out().length || 0), nearestDue = () => { const at = g => { const r = Gems.lying(g)[0].el.getBoundingClientRect(); return Math.abs(r.left - x); }; return (window.Gems?.due() || []).sort((a, b) => at(a) - at(b))[0]; };
  const mind = () => {
    if (gift || fan || dead || gone || !ready || split || document.hidden || paused() || reelOn || lit || warn || contact || grab) return; const n = todo(); if (!n && !errand) return void (swamped = false, fate = null); if (n > 1 && !calm) { fate ??= FATE || (Math.random() < CHANCE ? "wizard" : "split"); fate === "wizard" ? getHat() : getGoo(); }
    if (mode === "out") { if (now() - tried > 1500) { tried = now(); enter(); } return; }
    if (mode !== "on" || script?.tag?.own) return; const all = n + (errand ? 1 : 0);
    if (!calm && (all >= MANY || swamped && all > 1) && (messy() || nearestDue())) { if (errand?.had) swamped = true; else { lose(); swamped = false; hush(); clearSleep(); next = null; const tag = { own: true, melt: true }, magic = fate === "wizard"; fate = null; script = mark(magic ? conjure(tag) : divide(), tag); return step(); } }
    if (errand || script?.tag?.sweep) return;
    if (messy()) { hush(); next = null; return act(sweepUp, { tag: { sweep: true } }); }
    const g = nearestDue(); if (g) { hush(); clearSleep(); next = null; begin(g); step(); }
  };
  if (!tiny) { const t = setInterval(mind, 300); ac.signal.addEventListener("abort", () => clearInterval(t)); }
  /* or, one time in three, he does not split: he takes out the hat, floats, and everything goes home by itself.
     spell is open while the page is dark; it carries the mark of its script like an errand does, so whatever interrupts him ends it (see beat): the light comes back, and what still floats falls down */
  const unspell = gone => { const s = spell; if (!s) return; spell = null; s.fx.close(true); if (!s.done) { window.Gems?.release(false, gone); window.Mosaic?.spell?.release(false); if (mode !== "out" && !el.hidden) poof(true); } };
  const stage = () => { let b = null, bc = 1e9; for (const q of [...spots(), { l: FLOOR, x: W() / 2, top: H() }]) { if (q.l.kind === "name" || !wide(q.l, q.x)) continue; const c = Math.abs(q.x - x) + Math.abs(q.x - W() / 2) * (small() ? 1.5 : .5) + (same(q.l) ? 0 : 160) + (q.l.kind !== "floor" && q.top < 340 ? 600 : 0); if (c < bc) { bc = c; b = q; } } return b ? { l: b.l, x: b.x } : { l: FLOOR, x: W() / 2 }; };      // room to float, near the middle
  const conjure = function* (tag) {
    getHat(); plain(); set("stand"); for (let n = 0; n < 30 && hat && !hat.ready; n++) yield; if (!hat?.ready) return yield* divide();
    if (!A.wizard) { A.wizard = hat.sheet.frames.map((f, i) => { shape.push(hat.shape[i]); return F.push([...f, hat.sheet.width]) - 1; }); }
    const s = stage(); if (!same(s.l) || Math.abs(s.x - x) > 8) yield* reachFor(s.l, s.x); if (mode !== "on") return; face = 1; const low = small() && ledge.kind === "floor" ? -84 : 0; while (dy > low) { dy = Math.max(low, dy - 28); set("stand"); yield; } dy = low;
    const z = p => set("wizard", POSE[p]), pose = function* (p, n) { z(p); yield* wait(n); }, up = clamp(line(ledge, x).top + low - 226, 36, small() ? 96 : 124);
    if (say("wizard", true)) yield* loop("talk", 17); else yield* wait(4); for (let n = 0; n < 6; n++) { dy = low - (n & 1) * 2; z("back"); yield; } dy = low; spark({ k: "puff", x: 26, y: -34, vx: 2, vy: -1, r: [3, 6, 5, 3], life: 4 }, { k: "puff", x: 32, y: -24, vx: 3, vy: 0, r: [2, 5, 4, 2], life: 4 }); yield* pose("hip", 5); yield* pose("lift", 4); hush();
    /* from here the page goes dark */
    let t = 0, r0 = 0, f0 = 0, top = 0; const eyes = () => { const n = anim === "wizard" && hat.sheet.eyes[fi]; if (!n) return null; const f = hat.sheet.frames[fi], y0 = line(ledge, x)?.top ?? y; return [x + (n[0] - f[4]) * 2 + 1, y0 + dy + (n[1] - f[5]) * 2 + 1]; };
    const me = spell = tag.spell = { done: false }, S = me.fx = window.Spell.open(() => ({ x, y: line(ledge, x)?.top ?? y, d: dy, eyes: eyes() }), dt => {      // he rises and falls with every picture, not in his ten steps a second
      t += dt; if (spell !== me || mode !== "on") return; let to = dy;
      if (f0) { const q = (t - f0) * 1000; to = Math.min(low, top + .5 * G * q * q); if (to === low) f0 = 0; } else if (r0) { const u = Math.min(1, (t - r0) / 1.7), k = u * u * u * (u * (u * 6 - 15) + 10); to = low - up * k + Math.sin((t - r0) * 2.3) * 5 * k; }
      to = even(to / 2) * 2; if (to !== dy) { dy = to; draw(); } });
    S.spots = () => [...Gems.spots(), ...(window.Mosaic?.spell?.spots() || [])]; const O = S.orb; Gems.charm(O); window.Mosaic?.spell?.lift(O);
    z("brim"); S.dark(); for (let n = 0; n < 8; n++) { O.shake = n * .12; yield; }
    poof(true, low / 2); yield; yield; z("bow"); for (let n = 0; n < 8; n++) { S.rune = (n + 1) / 7; O.shake = .9 + n * .12; yield; }
    z("eyes"); S.ignite(); for (let n = 0; n < 8; n++) { O.shake = 2; yield; }
    S.power = .45; yield* pose("toes", 3); O.up = true; r0 = t; z("rise"); for (let n = 0; n < 6; n++) { S.sigil = n / 14; S.power = .5 + n * .05; yield; }
    const wind = ["float", "left", "left", "float", "right", "right"]; for (let n = 0; n < 19; n++) { z(wind[(n >> 1) % 6]); S.sigil = Math.min(1, (n + 6) / 14); S.power = Math.min(1, .8 + n * .02); O.spin = .5 + n * n * .009; yield; }
    z("raise"); for (let n = 0; n < 7; n++) { O.spin = 3.6 + n * .35; yield; }
    z("fists"); S.pull = 1; O.tight = 1; for (let n = 0; n < 8; n++) { O.spin = Math.max(.15, 5 - n * 1.7); yield; }      // everything holds its breath
    me.done = true; z("fling"); S.slam(); Gems.release(true); window.Mosaic?.spell?.release(true); if (mess) swept(); O.up = false; O.shake = 0; for (let n = 0; n < 8; n++) { S.rune = 1 - n / 6; S.sigil = 1 - n / 5; yield; }
    /* and then it is over, also for him */
    S.eyes = false; r0 = 0; poof(true, Math.max(-76, dy / 2)); z("fall"); yield* wait(10); top = dy; f0 = t;      // for a moment he hangs there and has noticed
    for (let n = 0; n < 12 && f0; n++) yield; dy = low; dust(1.5); spell = null; tag.spell = null; S.close();
    for (let n = 0; n < 11; n++) { face = n > 4 && n < 8 ? -1 : 1; z("blind"); yield; } face = 1; yield* pose("lift", 6); yield* pose("hip", 4); yield* pose("back", 7);
    tag.own = tag.melt = false; set("stand"); say("wizardEnd", true); soon(3600); if (low) { for (const d of [-56, -28, 0]) { yield* stand(d ? 9 : 1); dy = d; } } yield* stand(24);
  };
  /* too much for one: he splits into two of half his size, who share the work and then become one again */
  const divide = function* () {
    getGoo(); plain(); set("stand"); const s = roomy(); if (!same(s.l) || Math.abs(s.x - x) > 8) yield* reachFor(s.l, s.x); face = 1; set("stand"); say("split", true); yield* loop("talk", 9); for (let n = 0; n < 25 && goo && !goo.ready; n++) yield; hush();
    if (goo?.ready) yield* melt(); const l = ledge, at = x, men = [], c = { spot: null, men };
    c.end = () => { if (split !== c) return; split = null; men.forEach(m => m()); never(settleT); settleT = later(300, settled); };
    c.fuse = (l, at) => { if (split !== c) return; split = null; men.forEach(m => m()); face = 1; if (!attach(l, at)) { soon(100); return; } const tag = { own: true, melt: true }; script = mark((function* () { if (goo?.ready) yield* melt(true); solid(); tag.own = tag.melt = false; yield* hold("up", 0, 5); say("fused", true); soon(3200); yield* stand(24); })(), tag); step(); };
    split = c; [-1, 1].forEach(side => men.push(live({ crew: c, side, l, x: at }))); mode = "out"; el.hidden = true; script = null; if (morph) solid(); clearFx();
  };
  /* splitting takes room on both sides: the nearest level place where two can stand next to each other, off the words if possible */
  const wide = (l, at) => { const p = line(l, at); return !!p && at > 100 && at < W() - 100 && [-WIDE, WIDE].every(d => { const q = line(l, at + d); return q && Math.abs(q.top - p.top) < 5 && at + d > p.left + 9 && at + d < p.right - 9; }); };
  const roomy = () => { let b = null, bc = 1e9; for (const q of spots()) { if (!wide(q.l, q.x)) continue; const c = Math.min(q.stand, 1) * 260 + Math.abs(q.x - x) + (same(q.l) ? 0 : 160) + (q.top < 218 ? 400 : 0); if (c < bc) { bc = c; b = q; } } return b ? { l: b.l, x: b.x } : { l: FLOOR, x: clamp(x, 101, Math.max(101, W() - 101)) }; };
  /* ---- one of the halves */
  const mates = () => crew.men.filter(m => m.me !== me), me = { free: () => mode === "on" && !!script?.tag?.free, there: () => mode === "on" && !!script?.tag?.there, sweeps: () => !!script?.tag?.sweep };
  const chore = () => {
    if (messy() && !mates().some(m => m.me.sweeps())) return sweep(); const g = nearestDue(); if (g) return begin(g);
    if (!todo() && mates().every(m => m.me.free())) { crew.spot ||= roomy(); return meet(); }
    return mark((function* () { yield* loop(Math.random() < .3 ? "blink" : "stand", 3); })(), { free: true });
  };
  const meet = () => { const tag = { free: true, there: false }; return mark((function* () {
    const s = crew.spot, off = () => { if (!todo() && crew.spot === s) return false; crew.spot = null; return true; }; if (!(yield* reachFor(s.l, s.x + o.side * WIDE)) || off()) return void (crew.spot = null);
    tag.there = true; face = 1; set("stand"); for (let n = 0; !mates().every(m => m.me.there()); n++) { if (off() || n > 200) return void (crew.spot = null); yield; }
    crew.fuse(s.l, s.x);
  })(), tag); };
  const born = function* () { for (let i = small() && ledge.kind === "floor" ? 4 : 0; i >= 0; i--) { dy = -21 * i; set("stand"); yield; } yield* wait(o.side < 0 ? 1 : 5); yield* hold("laugh", 0, 3); };
  /* while the knight talks he keeps quiet; his remark waits until the fire is out */
  hear("fire", f => { lit = f; if (f) { hush(); act(function* () { plain(); yield; yield* tidy(); yield* watchFire(); }); } else act(function* () { plain(); yield* stand(6); if (say("fire")) yield* stand(36); }); if (mode === "out" || small()) soon(f ? 700 : 900); });
  listen(window, "resize", () => { relayout(); never(settleT); settleT = later(420, settled); }); const ro = new ResizeObserver(() => { if (mode === "on") { relayout(); soon(); } }); ro.observe(document.body);

  /* ---------------------------------------------------------------- waking up */
  const wake = () => { [F, A, atlasW, shape] = atlas; ready = true; };
  if (tiny) { wake(); survey(); face = 1; Z = HALF; attach(o.l, o.x + o.side * WIDE); dy = small() && o.l.kind === "floor" ? -84 : 0; set("stand"); script = mark(born(), { own: true }); beat(); return Object.assign(() => { lose(); dead = true; ac.abort(); subs.forEach(f => f()); timers.forEach(clearTimeout); cancelAnimationFrame(raf); clearTimeout(tm); ro.disconnect(); layer.remove(); aloud.remove(); if (grab) grab = null; }, { me }); }
  const img = new Image(); img.fetchPriority = "high"; img.src = Play.root + "arthur.webp";
  Promise.all([fetch(Play.root + "arthur.json", { priority: "high" }).then(r => r.json()), img.decode()]).then(([j]) => {
    if (dead) return; F = j.frames; A = j.anims; atlasW = img.naturalWidth;
    shape = outline(img, F);
    atlas = [F, A, atlasW, shape]; ready = true; icons = ["empty", ...Object.keys(SKILL)].map(r => { const i = new Image(); i.src = new URL(`../img/role-${r}.webp`, Play.root).href; return i; });      // the fan comes out with all of its stones
    let n = 0; const first = () => { if (dead || gone) return; survey(); if (window.Mosaic?.busy) return later(150, first); if (cv && !hills && !small() && scrollY < 200 && n++ < 24) return later(150, first); enter(true); }; later(calm ? 100 : 700, first);
  }).catch(() => {});

  if (!tiny) window.Buddy = { pick, wants, get split() { return split; }, get spell() { return spell; }, get chores() { return messy() + (window.Gems?.out().length || 0); }, get x() { return x; }, get y() { return mode === "on" ? line(ledge, x)?.top ?? y : y; }, get mode() { return mode; }, el, say: t => speak(String(t), true), goTo: to => act(function* () { plain(); yield* walk(clamp(to, 40, W() - 40)); yield* stand(10); }, { now: true }), pose: (n, ms = 1500) => { if (A?.[n]) act(function* () { plain(); yield* loop(n, Math.ceil(ms / TICK), 2); }); } };

  return () => { split?.end(); lose(); unspell(); dead = true; ac.abort(); subs.forEach(f => f()); timers.forEach(clearTimeout); cancelAnimationFrame(raf); clearTimeout(tm); ro.disconnect(); drop(); layer.remove(); aloud.remove(); menu.remove(); if (mess) { mess = null; Play.emit("fixed"); } delete window.Buddy; };
}

let off = null;
Play.add({ id: "buddy", title: "The little Arthur", blurb: "A tiny you lives on the page. He walks its edges, dresses up for each project, talks a little, and can be picked up and thrown.", kind: "presence", on: true,
  start() { off = live(); }, stop() { off?.(); off = null; Play.save("buddy-away", "0"); } });
})();
