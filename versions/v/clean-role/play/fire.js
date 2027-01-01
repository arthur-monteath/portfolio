"use strict";
(() => {
/* ------------------------------------------------------------------ words
   Everything he says, and everything the visitor can answer. All drafts: edit freely.
   {email} is filled in from the page's footer. Keep a line under about 95 letters. */
const LINES = {
  wake: "This is the bottom of the page. I'm supposed to keep the fire going. You see how that went.",
  again: "You again. The ashes were still warm.",
  root: "What else? This song has no ending, so there is time.",
  reach: "There is no raven. There is {email}. Or try a side door.",
  start: "Depends. What are you after?",
  sound: "Singing creatures, or salt that dances?",
  turtle: "Turtle's Rampage. It runs in your browser. The turtle does the damage, you do the clicking.",
  wibblets: "Wibblets. Every creature sings its own loop. Stack a few and they turn into one song.",
  soundplate: "Soundplate. A tone shakes the salt, the salt draws the tone. There's a drawer for what falls off.",
  babble: "BabbleBlitz. You argue out loud, in Spanish, with an AI. Losing also counts as practice.",
  rest: "Mind the step on your way out. It's a footer.",
  idle: "Take your time. The fire is 24 frames on a loop. It isn't going anywhere.",
  mute: "Quiet, then. I'll keep moving my hands.",
  armor: "That's armor. You're tapping on armor.",
  hot: "It's orange squares, but I still wouldn't.",
  lost: "No page here. If there was one, I burned it to stay warm. It didn't last.",
  found: "Thank you. It still isn't a page."
};
const WORDS = {
  name: "Arthur of the Footer", light: "Light the fire", mute: "Mute", unmute: "Unmute",
  scene: "A ruined stone hall at the end of the page. The fire is out, and Arthur, dressed as a knight, is asleep over his small keyboard.",
  lit: "The fire is lit. Arthur is awake and playing.", out: "The fire is out. Arthur is asleep again."
};
/* answer: [words, where it leads]. "to:" another line, "go:" a real link found on this page */
const ASK = {
  root: [["How do I reach you?", "to:reach"], ["What do I open first?", "to:start"], ["Put the fire out", "to:rest"]],
  reach: [["Email", "go:email"], ["LinkedIn", "go:linkedin"], ["itch.io", "go:itch"], ["Something else", "to:root"]],
  start: [["A game I can play now", "to:turtle"], ["Something with sound", "to:sound"], ["An argument", "to:babble"], ["Something else", "to:root"]],
  sound: [["Singing creatures", "to:wibblets"], ["Dancing salt", "to:soundplate"], ["Back", "to:start"]],
  turtle: [["Open Turtle's Rampage", "go:turtle"], ["Pick again", "to:start"], ["Something else", "to:root"]],
  wibblets: [["Open Wibblets", "go:wibblets"], ["Pick again", "to:start"], ["Something else", "to:root"]],
  soundplate: [["Open Soundplate", "go:soundplate"], ["Pick again", "to:start"], ["Something else", "to:root"]],
  babble: [["Open BabbleBlitz", "go:babble"], ["Pick again", "to:start"], ["Something else", "to:root"]],
  rest: [],
  lost: [["Go to the home page", "go:home"]]
};
ASK.wake = ASK.again = ASK.root; ASK.found = ASK.lost;
const LINKS = { email: 'footer [href^="mailto:"]', linkedin: 'footer [href*="linkedin.com"]', itch: 'footer [href*="itch.io"]',
  turtle: ".band.turtle", wibblets: ".band.wibblets", soundplate: ".band.soundplate", babble: ".band.babble" };

/* ------------------------------------------------------------------ the letters
   A bitmap font, drawn here, turned into a real font when the page loads: the words stay
   selectable, translatable and readable by screen readers. Rows run from the top of a capital. */
const LETTERS = `
A B C D E F G H I J K L M
.###. ####. .#### ####. ##### ##### .#### ##.## #### ...## ##..## ##... ##...##
##.## ##.## ##... ##.## ##... ##... ##... ##.## .##. ...## ##.##. ##... ###.###
##.## ##.## ##... ##.## ##... ##... ##... ##.## .##. ...## ####.. ##... #######
##### ####. ##... ##.## ####. ####. ##.## ##### .##. ...## ###... ##... ##.#.##
##.## ##.## ##... ##.## ##... ##... ##.## ##.## .##. ...## ####.. ##... ##...##
##.## ##.## ##... ##.## ##... ##... ##.## ##.## .##. ##.## ##.##. ##... ##...##
##.## ####. .#### ####. ##### ##... .#### ##.## #### .###. ##..## ##### ##...##

N O P Q R S T U V W X Y Z
##..## .###. ####. .###.. ####. .#### ###### ##.## ##.## ##...## ##.## ##..## #####
###.## ##.## ##.## ##.##. ##.## ##... ..##.. ##.## ##.## ##...## ##.## ##..## ...##
###### ##.## ##.## ##.##. ##.## ##... ..##.. ##.## ##.## ##...## ##.## ##..## ..##.
##.### ##.## ####. ##.##. ####. .###. ..##.. ##.## ##.## ##.#.## .###. .####. .##..
##..## ##.## ##... ##.##. ##.## ...## ..##.. ##.## ##.## ####### ##.## ..##.. ##...
##..## ##.## ##... ##.##. ##.## ...## ..##.. ##.## .###. ###.### ##.## ..##.. ##...
##..## .###. ##... .##### ##.## ####. ..##.. .###. ..#.. ##...## ##.## ..##.. #####

a b c d e f g h i j k l m
..... ##... ..... ...## ..... .### ..... ##... ## .## ##... ##. ........
..... ##... ..... ...## ..... ##.. ..... ##... .. ... ##... ##. ........
.###. ####. .#### .#### .###. #### .#### ####. ## .## ##.## ##. #######.
...## ##.## ##... ##.## ##.## ##.. ##.## ##.## ## .## ####. ##. ##.##.##
.#### ##.## ##... ##.## ##### ##.. ##.## ##.## ## .## ###.. ##. ##.##.##
##.## ##.## ##... ##.## ##... ##.. ##.## ##.## ## .## ####. ##. ##.##.##
.#### ####. .#### .#### .#### ##.. .#### ##.## ## .## ##.## .## ##.##.##
..... ..... ..... ..... ..... .... ...## ..... .. .## ..... ... ........
..... ..... ..... ..... ..... .... ####. ..... .. ##. ..... ... ........

n o p q r s t u v w x y z
..... ..... ..... ..... .... ..... ##.. ..... ..... ........ ..... ..... .....
..... ..... ..... ..... .... ..... ##.. ..... ..... ........ ..... ..... .....
####. .###. ####. .#### ##.# .#### #### ##.## ##.## ##.##.## ##.## ##.## #####
##.## ##.## ##.## ##.## #### ##... ##.. ##.## ##.## ##.##.## ##.## ##.## ...##
##.## ##.## ##.## ##.## ##.. .###. ##.. ##.## ##.## ##.##.## .###. ##.## .###.
##.## ##.## ##.## ##.## ##.. ...## ##.. ##.## .###. ##.##.## ##.## ##.## ##...
##.## .###. ####. .#### ##.. ####. .### .#### ..#.. .######. ##.## .#### #####
..... ..... ##... ...## .... ..... .... ..... ..... ........ ..... ...## .....
..... ..... ##... ...## .... ..... .... ..... ..... ........ ..... ####. .....

0 1 2 3 4 5 6 7 8 9 & @ % $ ?
.###. .##. ####. ####. ##.## ##### .###. ##### .###. .###. .###.. .#####. ##..# ..#.. ####.
##.## ###. ...## ...## ##.## ##... ##... ...## ##.## ##.## ##.##. ##...## ##.#. .#### ...##
##.## .##. ...## ...## ##.## ##... ##... ...## ##.## ##.## .###.. ##.#### ...#. #.#.. ...##
##.## .##. .###. .###. ##### ####. ####. ..##. .###. .#### .##.## ##.#.## ..#.. .###. ..##.
##.## .##. ##... ...## ...## ...## ##.## .##.. ##.## ...## ##.##. ##.#### .#... ..#.# .##..
##.## .##. ##... ...## ...## ...## ##.## .##.. ##.## ...## ##.##. ##..... .#.## ####. .....
.###. #### ##### ####. ...## ####. .###. .##.. .###. .###. .###.# .#####. #..## ..#.. .##..

. , : ; ! ' " ’ ‘ “ ” - – — ( ) / + … ☞ ♪
.. .. .. .. ## ## ##.## .## ##. .##.## ##.##. .... ..... ....... .## ##. ...## ...... ........ ..###...... ..#####
.. .. .. .. ## ## ##.## .## ##. ##.##. .##.## .... ..... ....... ##. .## ...## ...... ........ #.######### ..#...#
.. .. ## ## ## #. #..#. ##. .## ...... ...... .... ..... ....... ##. .## ..##. ..##.. ........ #.######### ..#...#
.. .. ## ## ## .. ..... ... ... ...... ...... #### ##### ####### ##. .## ..##. ###### ........ #.#####.... ..#...#
.. .. .. .. ## .. ..... ... ... ...... ...... .... ..... ....... ##. .## .##.. ..##.. ........ #.######... .##..##
## ## ## ## .. .. ..... ... ... ...... ...... .... ..... ....... ##. .## ##... ...... ##.##.## #.#####.... ###.###
## ## ## ## ## .. ..... ... ... ...... ...... .... ..... ....... .## ##. ##... ...... ##.##.## ..###...... ##..##.
.. #. .. #. .. .. ..... ... ... ...... ...... .... ..... ....... ... ... ..... ...... ........ ........... .......
`;
const ACCENTS = { "´": ["...#.", "..#.."], "`": [".#...", "..#.."], "^": ["..#..", ".#.#."], "~": [".#.#.", "#.#.."] };
const MADE = "á´a é´e í´i ó´o ú´u à`a â^a ê^e ô^o ã~a õ~o";
const FACE = "Keeper";
function glyphs() {
  const G = { " ": ["..."] };
  for (const block of LETTERS.trim().split(/\n\n/)) { const [head, ...rows] = block.split("\n").map(r => r.split(" ")); head.forEach((c, i) => G[c] = rows.map(r => r[i])); }
  for (const m of MADE.split(" ")) { const base = G[m[2]].slice(), top = ACCENTS[m[1]]; base[0] = top[0].slice(m[2] === "i" ? 1 : 0, m[2] === "i" ? 4 : 5); base[1] = top[1].slice(m[2] === "i" ? 1 : 0, m[2] === "i" ? 4 : 5); if (m[2] === "i") for (let i = 2; i < base.length; i++) base[i] = "." + base[i]; G[m[0]] = base; }
  G["ç"] = [...G.c.slice(0, 7), "..##.", ".##.."]; G["\u00a0"] = G[" "];
  return G;
}
/* a minimal TrueType file: every run of ink becomes a rectangle, 100 units to a pixel, 10 pixels to the em */
function fontFile() {
  const G = glyphs(), chars = Object.keys(G).sort((a, b) => a.charCodeAt(0) - b.charCodeAt(0)), U = 100;
  const u16 = (...v) => v.flatMap(n => [n >> 8 & 255, n & 255]), u32 = (...v) => v.flatMap(n => [n >>> 24, n >> 16 & 255, n >> 8 & 255, n & 255]);
  const outline = rows => {
    const open = [], done = [];
    [...rows, ""].forEach((r, y) => { const runs = [...r.matchAll(/#+/g)].map(m => [m.index, m.index + m[0].length]);
      for (let i = open.length; i--;) { const k = runs.findIndex(q => q[0] === open[i][0] && q[1] === open[i][1]); if (k < 0) done.push([...open.splice(i, 1)[0], y]); else runs.splice(k, 1); }
      runs.forEach(q => open.push([...q, y])); });
    return done.map(([a, b, y0, y1]) => [a * U, (7 - y1) * U, b * U, (7 - y0) * U]);
  };
  const glyf = [], loca = [0], hmtx = []; let most = 0;
  const put = (rects, adv) => {
    if (rects.length) {
      const pts = rects.flatMap(([a, b, c, d]) => [[a, b], [a, d], [c, d], [c, b]]), X = pts.map(p => p[0]), Y = pts.map(p => p[1]); most = Math.max(most, rects.length);
      glyf.push(...u16(rects.length, Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y), ...rects.map((_, i) => i * 4 + 3), 0), ...pts.map(() => 1),
        ...u16(...X.map((x, i) => x - (X[i - 1] || 0))), ...u16(...Y.map((y, i) => y - (Y[i - 1] || 0))));
      while (glyf.length % 4) glyf.push(0);
    }
    loca.push(glyf.length); hmtx.push(...u16(adv, rects.length ? Math.min(...rects.map(r => r[0])) : 0));
  };
  put([[0, 0, 400, 700]], 500); chars.forEach(c => put(outline(G[c]), (G[c][0].length + 1) * U));
  const n = chars.length + 1, seg = n, codes = chars.map(c => c.charCodeAt(0)), pow = 2 ** Math.floor(Math.log2(seg)), text = s => [...s].flatMap(c => u16(c.charCodeAt(0)));
  const cmap = u16(4, 16 + seg * 8, 0, seg * 2, pow * 2, Math.log2(pow), (seg - pow) * 2, ...codes, 0xffff, 0, ...codes, 0xffff, ...codes.map((c, i) => i + 1 - c), 1, ...Array(seg).fill(0));
  const names = [[1, FACE], [2, "Regular"], [3, FACE + " 1"], [4, FACE], [6, FACE]], strs = names.map(s => text(s[1])); let at = 0;
  const T = {
    "OS/2": [...u16(0, 600, 400, 5, 0, 650, 600, 0, 75, 650, 600, 0, 350, 50, 300, 0), ...Array(10).fill(0), ...Array(16).fill(0), ...text("  "), ...u16(64, codes[0], codes.at(-1), 800, -200, 0, 900, 200)],
    cmap: [...u16(0, 1, 3, 1), ...u32(12), ...cmap], glyf,
    head: [...u32(0x10000, 0x10000, 0, 0x5f0f3cf5), ...u16(11, 1000), ...Array(16).fill(0), ...u16(0, -200, 1100, 700, 0, 8, 2, 1, 0)],
    hhea: [...u32(0x10000), ...u16(800, -200, 0, 1200, 0, 0, 1100, 1, 0, 0, 0, 0, 0, 0, 0, n)], hmtx, loca: u32(...loca),
    maxp: [...u32(0x10000), ...u16(n, most * 4, most, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0)],
    name: [...u16(0, names.length, 6 + names.length * 12), ...names.flatMap(([id], i) => { const r = u16(3, 1, 0x409, id, strs[i].length, at); at += strs[i].length; return r; }), ...strs.flat()],
    post: [...u32(0x30000, 0), ...u16(-100, 100), ...u32(0, 0, 0, 0, 0)]
  };
  const tags = Object.keys(T).sort(), k = 2 ** Math.floor(Math.log2(tags.length)), dir = [...u32(0x10000), ...u16(tags.length, k * 16, Math.log2(k), (tags.length - k) * 16)], body = []; let off = 12 + tags.length * 16;
  for (const t of tags) { const d = T[t].slice(), len = d.length; while (d.length % 4) d.push(0); let sum = 0; for (let i = 0; i < d.length; i += 4) sum = sum + (d[i] * 16777216 + (d[i + 1] << 16) + (d[i + 2] << 8) + d[i + 3]) >>> 0; dir.push(...[...t].map(c => c.charCodeAt(0)), ...u32(sum, off, len)); off += d.length; for (const b of d) body.push(b); }
  return new Uint8Array([...dir, ...body]);
}
let face; const font = () => face ??= new FontFace(FACE, fontFile()).load().then(f => document.fonts.add(f)).catch(() => {});

/* ------------------------------------------------------------------ the tune
   D dorian in a slow six. Each phrase is four bars: a small figure, the figure again over a new chord,
   an answer, a cadence. Chords follow a short table, so it wanders and always finds the way home. */
function minstrel(ctx, onNote) {
  const rate = ctx.sampleRate, R = Math.random, pick = a => a[R() * a.length | 0], out = ctx.createGain(), wet = ctx.createGain(), room = ctx.createConvolver(), strings = {};
  const noise = (sec, f) => { const b = ctx.createBuffer(1, rate * sec | 0, rate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = f(i / d.length, i); return b; };
  room.buffer = noise(1.7, t => (R() * 2 - 1) * (1 - t) ** 3.2); wet.gain.value = .3; out.gain.value = 0; wet.connect(room); room.connect(out);
  /* wood and stone, no hiss: the top is turned down and anything below hearing is taken out */
  const eq = (type, f, gain) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.gain.value = gain; return n; }, low = eq("highpass", 35, 0), high = eq("highshelf", 3800, -10); out.connect(low); low.connect(high); high.connect(ctx.destination);
  /* one plucked string per pitch (Karplus and Strong's averaging loop) */
  const string = m => strings[m] ??= (() => {
    const f = 440 * 2 ** ((m - 69) / 12), N = Math.floor(rate / f - .5), len = rate * 2.4 | 0, b = ctx.createBuffer(1, len, rate), d = b.getChannelData(0); let low = 0;
    for (let i = 0; i < N; i++) { low += ((R() * 2 - 1) - low) * .42; d[i] = low; }
    const mean = d.slice(0, N).reduce((a, v) => a + v, 0) / N, pluck = Math.round(N * .18); for (let i = 0; i < N; i++) d[i] -= mean; const raw = d.slice(0, N); for (let i = 0; i < N; i++) d[i] = raw[i] - .8 * raw[(i + N - pluck) % N];
    const keep = .9965 ** (220 / f); let top = 0; for (let i = N; i < len; i++) d[i] = keep * .5 * (d[i - N] + (i > N ? d[i - N - 1] : 0)); for (let i = 0; i < N * 3; i++) top = Math.max(top, Math.abs(d[i])); for (let i = 0; i < len; i++) d[i] *= Math.min(1, (len - i) / 3000) / top;
    return { b, tune: f * (N + .5) / rate };
  })();
  const pluck = (m, at, vol, show) => { const s = string(m), n = ctx.createBufferSource(), g = ctx.createGain(); n.buffer = s.b; n.playbackRate.value = s.tune; g.gain.value = vol; n.connect(g); g.connect(out); g.connect(wet); n.start(Math.max(at, ctx.currentTime)); if (show) onNote?.(at, m); };
  const burst = (at, sec, freq, vol, type = "bandpass", q = 1) => { const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = hush; n.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; if (sec > .3) { g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .012); } else g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.0001, at + sec); n.connect(f); f.connect(g); g.connect(out); n.start(at, R() * 1.5); n.stop(at + sec + .02); };
  const hush = noise(2, () => R() * 2 - 1); let brown = 0; const bed = ctx.createBufferSource(), bg = ctx.createGain(); bed.buffer = noise(4, () => brown = brown * .985 + (R() * 2 - 1) * .06); { const d = bed.buffer.getChannelData(0), n = d.length, gap = d[n - 1] - d[0]; for (let i = 0; i < n; i++) d[i] -= gap * i / n; } bed.loop = true; bg.gain.value = .1; bed.connect(bg); bg.connect(out); bed.start();

  const SCALE = [0, 2, 3, 5, 7, 9, 10], note = d => 62 + 12 * Math.floor(d / 7) + SCALE[(d % 7 + 7) % 7];
  const NEXT = { 0: [6, 3, 4, 2], 6: [0, 2, 3], 3: [0, 6], 4: [0, 3], 2: [6, 3] }, BEATS = [[0, 3], [0, 2, 3], [0, 3, 5], [0, 1, 2, 3], [0, 2, 4], [0, 4, 5]];
  const E = .35, chordNear = (c, d) => { let best = c, gap = 99; for (let o = -7; o <= 14; o += 7) for (const k of [0, 2, 4]) { const g = Math.abs(c + k + o - d); if (g < gap && c + k + o >= 0 && c + k + o <= 11) { gap = g; best = c + k + o; } } return best; };
  let at = 0, pop = 0, phrase = 0, fig = null, place = 4;
  const figure = () => { const beats = pick(BEATS); return beats.map((b, i) => [b, i ? pick([-1, 1, 1, -1, 2, -2]) : 0]); };
  const write = () => {
    let c = 0; const rests = phrase % 4 === 3, a = fig && R() < .6 ? fig : figure(), b = figure(); fig = a;
    for (let bar = 0; bar < 4; bar++) {
      if (bar) c = bar === 3 ? (phrase % 2 ? 0 : pick([4, 6])) : pick(NEXT[c]);
      const t = at + bar * 6 * E, j = () => R() * .018, root = note(c) - (c > 3 ? 24 : 12), fifth = note(c + 4) - 12 - (c > 3 ? 12 : 0), third = note(c + 2) - (c > 4 ? 12 : 0);
      pluck(root, t + j(), .3); pluck(fifth, t + 2 * E + j(), .14); pluck(R() < .5 ? root + 12 : third, t + (R() < .75 ? 4 : 3) * E + j(), .13); if (R() < .3) pluck(fifth, t + 5 * E + j(), .1);
      if (rests && bar !== 3) continue;
      if (bar === 3) { place = chordNear(c, place > 6 ? place - 2 : place); pluck(note(place), t + j(), .3, 1); if (R() < .4) pluck(note(place + 1), t + 4 * E, .16, 1); continue; }
      place = chordNear(c, Math.max(2, Math.min(9, place + pick([-2, 0, 1, 2]))));
      for (const [beat, step] of bar === 2 ? b : a) { place += place + step > 10 || place + step < 0 ? -step : step; pluck(note(beat === 3 ? place = chordNear(c, place) : place), t + beat * E + j(), beat ? .2 + R() * .06 : .32, 1); }
    }
    at += 24 * E + (phrase % 2 ? E * 3 : 0); phrase++;
  };
  const crackle = until => { while (pop < until) { const near = R(); burst(pop, .008 + R() * .03, 900 + R() * 3800, .05 + near ** 5 * .5, "bandpass", 1.4); pop += R() < .35 ? .02 + R() * .06 : .1 + R() * .7; } };
  return {
    begin(t = ctx.currentTime) { at = t + 1.1; pop = t + .2; out.gain.setValueAtTime(.65, t); this.more(); },
    more(ahead = 2.5) { const now = ctx.currentTime; if (at < now) at = now + .1; if (pop < now) pop = now; if (at < now + ahead) write(); crackle(now + ahead); },
    strike(t = ctx.currentTime) { out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(.65, t); burst(t, .05, 3600, .5); burst(t + .2, .07, 3000, .6); burst(t + .42, .5, 500, .55, "lowpass"); },
    strum(t = ctx.currentTime) { [0, 2, 4, 7].forEach((d, i) => pluck(note(d + pick([0, 0, 2])), t + i * .055, .24, 1)); },
    hiss(t = ctx.currentTime) { burst(t, .9, 5200, .22, "highpass", .4); },
    level(v, sec = .15) { const t = ctx.currentTime; out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(v, t, sec / 3); }
  };
}

/* ------------------------------------------------------------------ the hall */
const P = window.Play || { calm: matchMedia("(prefers-reduced-motion: reduce)").matches, root: new URL(".", document.currentScript.src).href, on: () => () => {}, emit() {}, read(k) { try { return localStorage.getItem("play-" + k); } catch { return null; } }, save(k, v) { try { localStorage.setItem("play-" + k, v); } catch {} }, get still() { return this.calm; } };
const BLOCK = 8, SHOW = { ember: ["#fff0b0", "#ffb53e", "#f0641e", "#a5301a"], pads: ["#e08cf5", "#63e07c", "#ffc75a"] };
const Z = ["####", "..#.", ".#..", "####"], TUNE = [".###", ".#.#", ".#.#", "##.#", "##.#", "..##"];
const TORCH = ["....r....", "...ro....", "..royo...", "..royor..", ".royyyo..", ".roywyo..", "..oywo...", "...bbb...", "...bdb...", "....bd...", "....bd...", ".....bd..", ".....bd..", "......bd.", "......bd."], INK = { r: "#c2361a", o: "#ff8a24", y: "#ffd257", w: "#fff6d8", b: "#a4714a", d: "#5a3626" };
const roll = (x, y) => { let h = Math.imul(x + 37, 374761393) ^ Math.imul(y + 11, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const picture = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => i.decode().then(() => ok(i), () => ok(i)); i.onerror = no; i.src = src; });

function hall(host, lost) {
  const undo = [], listen = (o, n, f, x) => { o.addEventListener(n, f, x); undo.push(() => o.removeEventListener(n, f, x)); }, hear = (n, f) => undo.push(P.on(n, f)), clean = () => { clearTimeout(frameT); clearTimeout(typeT); clearTimeout(laterT); clearInterval(tuneT); };
  let frameT, typeT, laterT, tuneT, dead = false, seen = false, lit = false, busy = false, visits = 0, still = P.still, frame = 0, tick = 0, ash, fire, warm = false, typing = null, here = lost ? "lost" : "root", muted = P.read("fire-mute") === "1", playing = false, yours = false;
  let S = 4, w = 320, R = 180, top = 0, left = 0, dpr = 1, under = false, depth = 4, shade = null;
  const bits = [], due = [];
  const home = host.querySelector("a")?.getAttribute("href");      // on the 404 page: where the plain link pointed
  host.innerHTML = `<canvas aria-hidden="true"></canvas><p class="vh fire-state" role="status"></p><button type="button" class="fire-light">${WORDS.light}</button>
<div class="fire-side"><div class="fire-box" role="group" aria-label="${WORDS.name}" tabindex="-1" hidden><div class="fire-head"><p>${WORDS.name}</p><button type="button" class="fire-mute"></button></div><p class="fire-say"><span class="vh" role="status"></span><span aria-hidden="true"></span></p><ul></ul></div></div>`;
  const q = s => host.querySelector(s), cv = q("canvas"), g = cv.getContext("2d"), box = q(".fire-box"), side = q(".fire-side"), light = q(".fire-light"), muteB = q(".fire-mute"), list = q("ul"), [aloud, shown] = q(".fire-say").children, state = q(".fire-state");
  const css = getComputedStyle(document.documentElement), PAGE = css.getPropertyValue("--page").trim() || "#f3f5fa", FLOOR = css.getPropertyValue("--ink").trim() || "#13152b";
  const hrefs = { home }; if (!lost) for (const k in LINKS) hrefs[k] = document.querySelector(LINKS[k])?.getAttribute("href");
  const email = (hrefs.email || "").replace(/^mailto:/, "").split("?")[0], words = k => LINES[k].replace("{email}", email);
  state.textContent = lost ? "" : WORDS.scene; muteB.textContent = muted ? WORDS.unmute : WORDS.mute; if (lost) q(".fire-head p").textContent = "404";

  /* ---- sizes: every art pixel is a whole number of screen pixels */
  const answers = k => ASK[k].filter(([, to]) => to.startsWith("to:") || hrefs[to.slice(3)]).map(([say, to]) => {
    const li = document.createElement("li"), el = document.createElement(to.startsWith("go:") ? "a" : "button"); el.textContent = say; if (el.href !== undefined) el.href = hrefs[to.slice(3)]; else { el.type = "button"; el.dataset.to = to.slice(3); } li.append(el); return li; });
  const setT = t => { host.style.setProperty("--t", t / dpr + "px"); frameArt(t); };
  function tallest() {
    const keep = [...list.childNodes], text = shown.innerHTML, was = box.hidden; box.hidden = false; box.style.minHeight = ""; let h = 0;
    for (const k in LINES) { if (lost !== (k === "lost" || k === "found")) continue; shown.textContent = words(k); list.replaceChildren(...answers(ASK[k] ? k : "root")); h = Math.max(h, box.offsetHeight); }
    shown.innerHTML = text; list.replaceChildren(...keep); box.hidden = was; return h;
  }
  const clamp = (a, v, b) => Math.max(a, Math.min(b, v));
  /* the hall and the footer share one window: the picture gives up rows above his head and below his boots before it gets cut off */
  function lay() {
    dpr = devicePixelRatio || 1; const cw = host.clientWidth, W = Math.round(cw * dpr), H = innerHeight * dpr, small = cw < 700, spare = H - (lost ? 0 : host.nextElementSibling?.offsetHeight || 0) * dpr; if (!W) return;
    S = lost ? Math.max(Math.ceil(W / 320), Math.min(Math.floor(W / 160), Math.ceil(H / 180))) : small ? Math.max(Math.ceil(W / 320), Math.min(Math.floor(W / 160), Math.floor(H * .95 / 172))) : Math.max(Math.ceil(W * .7 / 320), Math.min(Math.floor(W / 160), Math.floor(spare / 132)));
    w = Math.ceil(W / S); left = Math.round(w < 230 ? clamp(0, 177 - w / 2, 320 - w) : w > 320 ? (320 - w) * .78 : (320 - w) / 2);
    const s = S / dpr, gut = Math.round(clamp(12, cw * .04, 64)), rows = n => { R = n; top = R - 180 + (R < 180 ? lost ? Math.min(10, 180 - R) : Math.min(14, Math.round((180 - R) * .3)) : 0); };
    rows(lost ? Math.min(180, Math.ceil(H / S)) : clamp(132, Math.floor(spare / S), 190)); host.style.setProperty("--s", s + "px");
    /* the box goes left of the fire, or above it, or below the picture: the first that fits, with the largest letters */
    under = true; const fits = (room, tall, foot, how) => { if (under && room >= 400) for (const t of [4, 3, 2]) { const real = Math.round(t * dpr) / dpr, wide = Math.min(room, real * 215); if (real * 185 > room && t > 2) continue;
      host.classList.remove("under"); setT(Math.round(t * dpr)); box.style.cssText = `width:${Math.floor(wide)}px`; const h = tallest(); if (h > tall) continue;
      box.style.minHeight = h + "px"; side.style.cssText = `left:${gut}px;top:${lid}px;bottom:${foot}px;justify-content:${how}`; under = false; break; } };
    const lid = lost ? 12 : Math.round((8 + Math.max(0, top)) * s), flame = (103 + top) * s; if (!lost) fits((94 - left) * s - gut, R * s - lid - 8 * s, 8 * s, "center"); fits((163 - left) * s - gut, flame - lid, R * s - flame, "flex-end");
    if (under) { host.classList.add("under"); box.style.cssText = side.style.cssText = ""; let h; for (const t of small ? [2] : [3, 2]) { setT(Math.max(1, Math.round(t * dpr))); h = tallest(); if (h * dpr + 132 * S <= H) break; } box.style.minHeight = h + "px"; if (!lost) rows(clamp(132, Math.floor((H - h * dpr) / S), 190)); }
    cv.width = w; cv.height = R; cv.style.width = w * s + "px"; cv.style.height = R * s + "px"; dark();
    const gone = light.hidden; light.hidden = false; const lw = light.offsetWidth, x = clamp(12, (124 - left) * s - lw / 2, cw - lw - 12); light.style.left = Math.round(x * dpr) / dpr + "px"; light.style.top = Math.round(((lost ? 134 : small ? 146 : 132) + top) * s * dpr) / dpr - light.offsetHeight + cv.offsetTop + "px"; light.hidden = gone;
    reveal(); draw();
  }
  /* wider windows than the picture: its walls go on, mirrored, into the dark */
  function dark() {
    shade = null; if (w <= 320) return; shade = document.createElement("canvas"); shade.width = w; shade.height = 180; const x = shade.getContext("2d"), D = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; x.fillStyle = "#0a0a12";
    for (let i = 0; i < w; i++) { const out = Math.max(-left - i, i + left - 319), v = (out + 24) / 100; if (v > 0) for (let j = 0; j < 180; j++) if ((D[(j & 3) * 4 + (i & 3)] + .5) / 16 < v) x.fillRect(i, j, 1, 1); }
  }
  function scene(img, sx, sy) {
    const a = Math.max(0, left), ww = Math.min(w, 320 - a), l = Math.max(0, -left), r = w - l - 320; g.drawImage(img, sx + a, sy, ww, 180, l, top, ww, 180); if (!shade) return;
    g.save(); g.scale(-1, 1); if (l) g.drawImage(img, sx, sy, l, 180, -l, top, l, 180); if (r > 0) g.drawImage(img, sx + 320 - r, sy, r, 180, -w, top, r, 180); g.restore(); g.drawImage(shade, 0, top);
  }
  /* ---- the frame around the words, drawn at the size of the letters */
  function frameArt(t) {
    const n = 19, c = document.createElement("canvas"), x = c.getContext("2d"); c.width = c.height = n * t; const px = (col, a, b, ww, hh) => { x.fillStyle = col; x.fillRect(a * t, b * t, ww * t, hh * t); }, ring = (col, d) => { px(col, d, d, n - 2 * d, n - 2 * d); };
    ring("#07070f", 0); ring("#d9c391", 1); ring("#94703f", 2); ring("#07070f", 3); ring("#0f1022", 4);
    for (const [a, b] of [[0, 0], [n - 7, 0], [0, n - 7], [n - 7, n - 7]]) { px("#07070f", a, b, 7, 7); px("#d9c391", a + 1, b + 1, 5, 5); px("#94703f", a + 2, b + 2, 4, 4); px("#07070f", a + 2, b + 2, 3, 3); px("#ff8a24", a + 3, b + 3, 1, 1); }
    host.style.setProperty("--frame", `url(${c.toDataURL()})`); host.style.setProperty("--slice", 7 * t);
  }
  /* ---- the page comes apart in squares as you reach the end of it */
  function reveal() { const r = host.getBoundingClientRect(), p = P.calm ? 1 : Math.max(0, Math.min(1, (innerHeight - r.top) / Math.min(r.height, innerHeight) * 1.15 - .1)); const low = 1 + clamp(0, (R - 132) / 24, 2), d = Math.round((13 - (13 - low) * p) * 4) / 4; if (d === depth) return false; depth = d; return true; }
  const onHead = (bx, by) => { const x = bx * BLOCK + left, y = by * BLOCK - top; return depth < 5 && x > 186 && x < 240 && y > 28 && y < 70; };
  const isPage = (bx, by) => !onHead(bx, by) && by + 4.4 * (roll(bx, by) - .5) + 1.6 * (roll(bx, 99) - .5) - Math.max(0, top) / BLOCK * .5 < depth - .6;
  const stamp = (rows, x, y, col) => { g.fillStyle = col; rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== ".") g.fillRect(x + i, y + j, 1, 1); }); };
  function draw() {
    g.fillStyle = "#0a0a12"; g.fillRect(0, 0, w, R);
    if (lit && fire) scene(fire, frame % 6 * 320, (frame / 6 | 0) * 180); else if (ash) scene(ash, 0, 0);
    if (!lit && (warm || busy)) for (let i = 0; i < 9; i++) { const a = roll(i, tick), b = roll(i + 40, tick); g.fillStyle = SHOW.ember[1 + (i + tick) % 3]; g.fillRect(118 - left + (a * 12 | 0), 141 + top + (b * 5 | 0), a > .7 ? 2 : 1, 1); }
    if (lost && under) { g.fillStyle = "#0a0a12"; for (let k = 0; k < 4; k++) for (let bx = 0; bx * 4 < w; bx++) { if (roll(bx, k + 300) > k * .27 + .06) g.fillRect(bx * 4, R - (k + 1) * 4, 4, 4); if (roll(bx, k + 500) > k * .27 + .06) g.fillRect(bx * 4, k * 4, 4, 4); } }
    if (!lost) {
      for (let by = 0; by < 17; by++) for (let bx = 0; bx * BLOCK < w; bx++) if (isPage(bx, by)) { g.fillStyle = lit && by > 0 && !isPage(bx, by + 1) && roll(bx, by + 7) < .85 - Math.abs(bx * BLOCK + left - 124) / 120 ? ((tick + bx) % 5 < 3 ? "#ffd9a0" : "#ffe6bf") : PAGE; g.fillRect(bx * BLOCK, by * BLOCK, BLOCK, BLOCK); }
      const n = Math.ceil(R / 4); g.fillStyle = FLOOR; for (let k = 0; k < 4; k++) for (let bx = 0; bx * 4 < w; bx++) if (roll(bx, k + 300) > k * .27 + .06) g.fillRect(bx * 4, R - (k + 1) * 4, 4, 4);
    }
    for (const b of bits) { const x = Math.round(b.x), y = Math.round(b.y); if (b.rows) { if (!isPage(x / BLOCK | 0, y / BLOCK | 0)) stamp(b.rows, x, y, b.col); } else { g.fillStyle = b.cols[Math.min(b.cols.length - 1, b.age * b.cols.length / b.life | 0)]; g.fillRect(x, y, b.size, b.size); } }
  }
  /* ---- one clock, six frames a second, asleep whenever nobody is looking */
  const awake = () => seen && !dead && !document.hidden && !still;
  function step() {
    tick++; if (lit) frame = (frame + 1) % 24;
    for (let i = bits.length; i--;) { const b = bits[i]; b.x += b.vx + (Math.random() - .5) * b.sway; b.y += b.vy; if (++b.age > b.life || b.y < -8) bits.splice(i, 1); }
    if (lit && Math.random() < .55) ember();
    if (!lit && !busy && tick % 11 === 0) bits.push({ x: 236 - left, y: 50 + top, vx: .9, vy: -1.4, sway: 1, age: 0, life: 12, rows: Z, col: "#aeb9d8" });
    const now = sound?.ctx.currentTime; while (due.length && due[0].at <= now) { const n = due.shift(); if (lit && !muted) bits.push({ x: 172 - left + (n.m * 5 % 26), y: 88 + top, vx: -.6, vy: -2.6, sway: 2.4, age: 0, life: 13, rows: TUNE, col: SHOW.pads[n.m % 3] }); }
  }
  const ember = (burst) => bits.push({ x: 116 - left + Math.random() * 16, y: 122 + top - Math.random() * 10, vx: burst ? (Math.random() - .5) * 5 : .3, vy: burst ? -3 - Math.random() * 6 : -3 - Math.random() * 2.5, sway: 3, age: 0, life: burst ? 8 + Math.random() * 10 : 18 + Math.random() * 14, size: Math.random() < .3 ? 2 : 1, cols: SHOW.ember });
  function run() { clearTimeout(frameT); if (!awake()) return; frameT = setTimeout(() => { step(); draw(); run(); }, 1000 / 6); }

  /* ---- sound starts only from the visitor's own click, tap or key */
  let sound = null;
  function wakeSound() { if (sound) return sound.ctx.resume(); const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const ctx = new A(); sound = { ctx, m: minstrel(ctx, (at, m) => { due.push({ at, m }); due.sort((a, b) => a.at - b.at); }) }; }
  /* he stops for the reel, for a clip with sound, and while the visitor plays the big keyboard */
  const noisy = () => yours || [...document.querySelectorAll("video")].some(v => !v.paused && !v.muted), loud = () => lit && !muted && seen && !document.hidden && !noisy(), check = () => { if (loud() !== playing) mix(); };
  let restT; function mix() { clearInterval(tuneT); clearTimeout(restT); if (!sound) return; if (playing = loud()) { sound.ctx.resume(); sound.m.level(.65); sound.m.more(); tuneT = setInterval(() => sound.m.more(), 400); } else { sound.m.level(0); restT = setTimeout(() => { if (!loud() && !busy) sound?.ctx.suspend(); }, 900); } }
  undo.push(() => { clearTimeout(restT); sound?.ctx.close(); sound = null; });

  /* ---- talking */
  const finish = () => { if (!typing) return; clearTimeout(typeT); const { text, then } = typing; typing = null; shown.textContent = text; then?.(); };
  function say(k, then) {
    finish(); const text = words(k); aloud.textContent = text;
    if (P.calm) { shown.textContent = text; return then?.(); }
    typing = { text, then }; let n = 0; const rest = document.createElement("i"), stop = () => /[.?!]/.test(text[n - 1]) && text[n] === " ", go = () => { n += 1; if (!stop()) n += 1; if (n >= text.length) return finish(); shown.textContent = text.slice(0, n); rest.textContent = text.slice(n); shown.append(rest); typeT = setTimeout(go, stop() ? 170 : 24); }; go();
  }
  const mark = el => list.querySelectorAll("a, button").forEach(o => o.classList.toggle("on", o === el));
  function visit(k) {
    here = k; clearTimeout(laterT); const mine = host.contains(document.activeElement); if (mine) box.focus({ preventScroll: true }); list.replaceChildren();
    say(k, () => {
      list.replaceChildren(...answers(k)); const first = list.querySelector("a, button"); mark(first);
      if (first && document.activeElement === box) first.focus({ preventScroll: true });
      if (k === "rest") laterT = setTimeout(putOut, 1500);
    });
  }
  const aside = k => { if (here === "rest" || busy || typing) return finish(); say(k); };
  function kindle() {
    if (lit || busy) return finish(); busy = true; const mine = host.contains(document.activeElement);
    wakeSound(); if (sound && !muted && !noisy()) sound.m.strike(); light.hidden = true; if (mine || lost) box.hidden || box.focus({ preventScroll: true });
    const flash = P.calm || still ? 0 : 420; if (flash) { [0, 140, 280].forEach(t => setTimeout(() => { if (dead || lit) return; tick++; if (t !== 140) for (let i = 0; i < 6; i++) ember(true); draw(); }, t)); }
    laterT = setTimeout(async () => {
      fire ??= await picture(P.root + "fire.webp").catch(() => null); if (dead) return;
      busy = false; lit = true; warm = false; frame = 0; for (let i = bits.length; i--;) if (bits[i].rows) bits.splice(i, 1); if (!still) for (let i = 0; i < 26; i++) ember(true); draw(); run();
      host.classList.add("lit"); state.textContent = WORDS.lit; if (sound) { sound.m.begin(); mix(); } P.emit("fire", true);
      box.hidden = false; if (mine) box.focus({ preventScroll: true }); visit(lost ? "found" : visits++ ? "again" : "wake");
    }, flash);
  }
  function putOut() {
    if (!lit) return; clearTimeout(laterT); lit = false; const mine = host.contains(document.activeElement); due.length = 0; bits.length = 0; state.textContent = WORDS.out;
    if (sound) { clearInterval(tuneT); sound.m.level(muted ? 0 : .5, .05); if (!muted) sound.m.hiss(); laterT = setTimeout(mix, 700); }
    if (!still) for (let i = 0; i < 26; i++) bits.push({ x: 114 - left + Math.random() * 19, y: 138 + top - Math.random() * 16, vx: .4, vy: -2.6 - Math.random() * 3, sway: 3, age: 0, life: 14 + Math.random() * 12, size: Math.random() < .5 ? 3 : 2, cols: ["#c9cede", "#8f96ac", "#565c72", "#33384a"] });
    host.classList.remove("lit"); box.hidden = true; light.hidden = false; if (mine) light.focus({ preventScroll: true }); draw(); run(); P.emit("fire", false);
  }

  /* ---- hands */
  const spot = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * w / r.width + left, y = (e.clientY - r.top) * R / r.height - top;
    return Math.hypot(x - 123, y - (lit ? 136 : 146)) < (lit ? 26 : 34) ? "fire" : lit && x > 166 && x < 235 && y > 92 && y < 132 ? "keys" : lit && x > 178 && x < 262 && y > 38 && y < 172 ? "him" : null; };
  listen(cv, "click", e => { const k = spot(e); if (!lit) { if (k) kindle(); return; } if (typing) return finish(); if (k === "keys" && !lost) { if (!muted) { wakeSound(); sound?.m.strum(); } } else if (k && !lost) aside(k === "fire" ? "hot" : "armor"); });
  listen(cv, "pointermove", e => { const k = spot(e); cv.className = k ? k === "fire" && !lit ? "torch" : "can" : ""; glow(k === "fire" && !lit); }); listen(cv, "pointerleave", () => glow(false));
  const glow = on => { if (warm !== on) { warm = on; if (!lit) draw(); } };
  for (const n of ["pointerenter", "focus"]) listen(light, n, () => glow(true)); for (const n of ["pointerleave", "blur"]) listen(light, n, () => glow(false));
  listen(light, "click", kindle);
  listen(muteB, "click", e => { e.stopPropagation(); muted = !muted; P.save("fire-mute", muted ? "1" : "0"); muteB.textContent = muted ? WORDS.unmute : WORDS.mute; if (lit && !muted) wakeSound(); due.length = 0; mix(); if (muted && lit && !lost) aside("mute"); });
  listen(box, "click", e => { const b = e.target.closest("[data-to]"); if (b) return visit(b.dataset.to); if (e.target.closest("a")) return; if (typing) finish(); else if (here === "rest") putOut(); });
  listen(list, "pointerover", e => { const el = e.target.closest("a, button"); if (el && e.pointerType === "mouse") mark(el); if (el?.matches("a")) P.emit("contact", /^(mailto|https)/.test(el.getAttribute("href")) ? el : null); });
  listen(list, "pointerleave", () => { P.emit("contact", null); const f = list.querySelector(":focus"); if (f) mark(f); });
  listen(list, "focusin", e => mark(e.target));
  listen(host, "pointerdown", () => host.classList.add("mouse"), true); listen(window, "keydown", () => host.classList.remove("mouse"), true);
  listen(box, "keydown", e => {
    if (typing && ["Enter", " ", "ArrowDown", "ArrowUp"].includes(e.key) && !e.target.closest(".fire-mute")) { e.preventDefault(); return finish(); }
    if (here === "rest" && ["Enter", " "].includes(e.key) && !e.target.closest(".fire-mute")) { e.preventDefault(); return putOut(); }
    const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { const all = [...list.querySelectorAll("a, button")]; if (!all.length) return; e.preventDefault(); const at = all.indexOf(document.activeElement); all[at < 0 ? 0 : (at + d + all.length) % all.length].focus({ preventScroll: true }); }
    if (e.key === "Escape" && lit && !lost) { e.preventDefault(); ["root", "wake", "again"].includes(here) ? putOut() : visit("root"); }
  });

  /* ---- the rest of the page */
  let size = ""; listen(window, "resize", () => { const now = innerWidth + "/" + devicePixelRatio + (matchMedia("(pointer: coarse)").matches ? "" : "/" + innerHeight); if (now !== size) { size = now; lay(); } });
  listen(matchMedia("(pointer: coarse)"), "change", () => lay());
  if (!lost) listen(window, "scroll", () => { if (seen && reveal() && !P.calm) draw(); }, { passive: true });
  listen(document, "visibilitychange", () => { mix(); run(); });
  const eye = new IntersectionObserver(es => { seen = es.at(-1).isIntersecting; if (seen) { reveal(); draw(); } mix(); run(); }); eye.observe(host); undo.push(() => eye.disconnect());
  const early = new IntersectionObserver(es => { if (!es.at(-1).isIntersecting) return; early.disconnect(); picture(P.root + "fire.webp").then(i => { fire ??= i; }, () => {}); picture(P.root + "ash.webp").then(i => { if (dead) return; ash = i; draw(); }, () => {}); }, { rootMargin: "1200px" }); early.observe(host); undo.push(() => early.disconnect());
  hear("still", v => { still = v; if (still) bits.length = 0; draw(); run(); }); let yoursT; hear("note", () => { yours = true; check(); clearTimeout(yoursT); yoursT = setTimeout(() => { yours = false; check(); }, 2500); }); undo.push(() => clearTimeout(yoursT)); for (const n of ["play", "pause", "volumechange"]) listen(document, n, check, true);
  hear("idle", v => { if (v && lit && seen && !typing && ["root", "wake", "again"].includes(here)) say("idle"); });
  { const c = document.createElement("canvas"), x = c.getContext("2d"), k = 3; c.width = 9 * k; c.height = 15 * k; TORCH.forEach((r, j) => [...r].forEach((ch, i) => { if (INK[ch]) { x.fillStyle = INK[ch]; x.fillRect(i * k, j * k, k, k); } })); host.style.setProperty("--torch", `url(${c.toDataURL()}) 13 2, pointer`); }
  if (lost) { box.hidden = false; shown.textContent = aloud.textContent = words("lost"); list.replaceChildren(...answers("lost")); mark(list.querySelector("a")); }
  lay(); font().then(() => { if (!dead) lay(); }); document.fonts.ready.then(() => { if (!dead) lay(); });
  return () => { dead = true; if (lit) P.emit("fire", false); clean(); undo.forEach(f => f()); host.replaceChildren(); };
}

/* the page that is not there uses the same hall */
const gone = document.querySelector("#lost"); if (gone) { hall(gone, true); return; }
if (!window.Play) return;
let leave = null;
Play.add({
  id: "fire", title: "The fire at the bottom", blurb: "The page ends in an old game. Light the fire, he wakes up and points people to you or to a project.", kind: "place", on: true,
  start() {
    const foot = document.querySelector("footer#contact"); if (!Play.home || !foot) return;
    const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href: Play.root + "fire.css" }), host = document.createElement("section"); host.className = "fire"; host.setAttribute("aria-label", "The end of the page"); foot.before(host);
    let end = null, off = false; const go = () => { if (!off && !end) end = hall(host, false); }; link.onload = go; link.onerror = () => host.remove(); document.head.append(link);
    leave = () => { off = true; end?.(); host.remove(); link.remove(); };
  },
  stop() { leave?.(); leave = null; }
});
})();
