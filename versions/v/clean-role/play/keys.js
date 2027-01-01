/* Play Arthur: the photo in About is an instrument. 25 keys sing with his mouth, 8 pads play sounds from his projects. */
(() => {
  "use strict";
  /* every word this adds to the page */
  const WORDS = {
    hint: "This keyboard works.", hint2: "Press the keys and the pads.",
    more: "Your own keyboard works too: A to K for the keys, 1 to 8 for the pads.",
    again: "Play that back", halt: "Stop"
  };
  /* pad 1 to 8: file, project, what you hear, link, colours */
  const PADS = [
    ["wibblets", "Wibblets", "One bar of a song the creatures sing", "work/wibblets.html", "#45c83a", "#0d2411"],
    ["babbleblitz", "BabbleBlitz", "Three cards hitting the table", "work/babbleblitz.html", "#63403a", "#fbeedd"],
    ["soundplate", "Soundplate", "Two of the tones that move the salt", "work/soundplate.html", "#4a3f9c", "#f1efff"],
    ["turtle", "Turtle’s Rampage", "The 9999-coin laser", "work/turtles-rampage.html", "#25b7de", "#0a1f33"],
    ["splat", "Splat!", "One bar of the game’s music", "#splat", "#8ed0d8", "#0b2c33"],
    ["spizzy", "Spizzy’s Life", "One bar of the game’s music", "#spizzy", "#e0a05c", "#33190a"],
    ["wordfinder", "Word Finder", "A found word bursting the board", "#wordfinder", "#46546e", "#ffffff"],
    ["robotaxi", "Robotaxi", "One bar of the song", "#robotaxi", "#2b17a6", "#ffffff"]
  ];

  /* geometry, measured on sing.webp (810 x 1000). The keys live on a flat 1500 x 557 plane that this projection lays on the photo */
  const F = [.273743, -.0000743735, 179.667, -.0199894, .180863, 547, -6.23729e-7, -3.61199e-5], B = [4.05225, -.129577, -657.176, .396868, 5.53149, -3097.03, 1.68623e-5, 1.99716e-4];
  const proj = (m, x, y) => { const w = m[6] * x + m[7] * y + 1; return [(m[0] * x + m[1] * y + m[2]) / w, (m[3] * x + m[4] * y + m[5]) / w]; };
  const EDGE = [-2, 98, 199, 301, 401, 499, 600, 699, 799, 898, 998, 1099, 1199, 1298, 1396, 1500], FRONT = 557, BLACK = 342;
  const DARK = [[62, 116, 0], [182, 236, 1], [361, 414, 3], [473, 525, 4], [584, 637, 5], [763, 815, 7], [880, 931, 8], [1057, 1110, 10], [1171, 1222, 11], [1282, 1334, 12]]; // left, right, the white key before it
  const PAD = [[399.7, 420, 438.3, 417.5, 439.7, 454.2, 401.7, 456.7], [445.8, 416.7, 485, 413.8, 486.7, 450.3, 448, 453], [492.5, 412.8, 531.7, 410.2, 533.8, 446.7, 495, 449.5], [539.2, 409.7, 578.3, 406.7, 581.2, 443.7, 542, 446.7],
    [401.7, 463.3, 440.8, 461.2, 443.7, 499.2, 404.7, 501.7], [449.2, 460, 488.3, 458, 491, 495.8, 452, 498.7], [496.2, 456.2, 535.8, 454, 538.7, 492, 499, 495], [543, 452.8, 583.3, 450.3, 586.7, 488.7, 546, 491.3]];
  const HANDS = "M238 690 240 669 243 656 241 645 239 636 239.5 629 243 627 248 627.5 255 631 261 639 265.500 647 268 657 267 670 263 690ZM305 690 330 657.500 332 645 332.500 632 329.500 624 328 617 329.500 612 333 609 337 610 342.500 613.700 348 618.500 352.500 619.500 358 619.500 364 618.500 369 619.500 372 624 373 629 377 634 379.500 641 381.500 650 382 690ZM405 690 405 652 406 640 407.500 629 410 619 411.500 610 415 605 420 603 425 604 429.500 609 432 616 432.500 622 440 620.500 441 618.500 443.700 612.500 452.500 606 460 599 466 596 471 599 472 605 471 615 466 622.500 463 626.500 466 632.500 469 641 470 648 500 690ZM556 690 556 655 555 652 550 637 546 624 546 614 550 601 556 592.500 562.500 587.500 567.500 586 571.200 588 572 595 571.500 605 573 615 576 625 580 640 582.500 650 590 690Z";
  const HEAD = "M100 -30H660V364.500H531L524 369 516 380 506 389 490 396 470 399 437 401.500 424 403 366 406.500 318 411 300 411 285 404.500 275 408.500 262 408.500 253 402.500 247 392.500 238 385 200 384 100 384Z";
  const REST = "M-10 -30H820V1010H-10ZM100 -30V380H236L250 371 480 362 500 350 538 348 552 366 640 368V-30Z"; // the photo without the head, so the head can move
  const pts = q => q.map(([u, v]) => proj(F, u, v).map(n => n.toFixed(1)).join()).join(" ");

  /* 25 keys, low C to high C */
  const KEYS = (() => {
    const steps = [0, 2, 4, 5, 7, 9, 11], white = i => 48 + 12 * (i / 7 | 0) + steps[i % 7], out = [];
    for (let i = 0; i < 15; i++) { const l = DARK.find(d => d[2] === i - 1), r = DARK.find(d => d[2] === i), a = EDGE[i], b = EDGE[i + 1];
      const shape = (dl, dr, bl, br, f) => [[l ? l[1] + bl : a + dl, 0], [r ? r[0] - br : b - dr, 0], ...(r ? [[r[0] - br, BLACK + 4], [b - dr, BLACK + 4]] : []), [b - dr, f - 6], [b - dr - 6, f], [a + dl + 6, f], [a + dl, f - 6], ...(l ? [[a + dl, BLACK + 4], [l[1] + bl, BLACK + 4]] : [])];
      out.push({ midi: white(i), all: shape(0, 0, 0, 0, FRONT), box: [a + 10, 370, b - 10, 545],
        art: `<polygon fill="#6d6155" points="${pts(shape(0, 0, 0, 0, FRONT))}"/><polygon fill="url(#kb-w)" points="${pts(shape(11, 4, 12, 3, FRONT - 20))}"/>` }); }
    for (const [a, b, i] of DARK) { const q = (x, y, z, w) => [[x, y], [z, y], [z, w], [x, w]];
      out.push({ midi: white(i) + 1, black: true, all: q(a, 0, b, BLACK), box: [a + 4, 60, b - 4, 330],
        art: `<polygon fill="#070707" points="${pts(q(a - 3, 0, b + 5, BLACK + 5))}"/><polygon fill="url(#kb-d)" points="${pts(q(a + 7, 0, b - 5, 322))}"/><polygon fill="#8b857b" points="${pts(q(a + 7, 319, b - 5, 323))}"/>` }); }
    return out.sort((x, y) => x.midi - y.midi);
  })();
  const KEY = new Map(KEYS.map(k => [k.midi, k])), NAMES = ["C", "C sharp", "D", "D sharp", "E", "F", "F sharp", "G", "G sharp", "A", "A sharp", "B"];
  const TYPE = Object.fromEntries("KeyA KeyW KeyS KeyE KeyD KeyF KeyT KeyG KeyY KeyH KeyU KeyJ KeyK KeyO KeyL KeyP Semicolon Quote".split(" ").map((c, i) => [c, 48 + i]));

  const inside = (q, x, y) => { let c = false; for (let i = 0, j = 6; i < 8; j = i, i += 2) if (q[i + 1] > y !== q[j + 1] > y && x < (q[j] - q[i]) * (y - q[i + 1]) / (q[j + 1] - q[i + 1]) + q[i]) c = !c; return c; };
  const keyAt = (x, y) => { let [u, v] = proj(B, x, y); if (u < -12 || u > 1512 || v < -16 || v > 720) return null;
    const d = v < BLACK + 6 && DARK.find(d => u > d[0] - 4 && u < d[1] + 4); if (d) return KEYS.find(k => k.black && k.all[0][0] === d[0]).midi;
    let i = 0; while (i < 14 && u >= EDGE[i + 1]) i++; return KEYS.filter(k => !k.black)[i].midi; };
  const padAt = (x, y) => { const i = PAD.findIndex(q => inside(q, x, y)); return i < 0 ? null : i; };

  /* the voice: two detuned saws through the resonances of a mouth that opens from "oo" to "ah" */
  function room(ctx) { const n = ctx.sampleRate * 1.3 | 0, b = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let s = 0; for (let i = 0; i < n; i++) { s += ((Math.random() * 2 - 1) - s) * .35; d[i] = s * (1 - i / n) ** 3; } } return b; }
  function desk(ctx) { const out = ctx.createDynamicsCompressor(); out.threshold.value = -16; out.ratio.value = 9; out.attack.value = .004; out.release.value = .16; const last = ctx.createDynamicsCompressor(); last.threshold.value = -3; last.knee.value = 0; last.ratio.value = 20; last.attack.value = .001; last.release.value = .1; const trim = ctx.createGain(); trim.gain.value = .58; last.connect(trim).connect(ctx.destination); out.connect(last);
    const pads = ctx.createGain(); pads.gain.value = .9; const soft = ctx.createBiquadFilter(), roof = ctx.createBiquadFilter(); soft.type = "highshelf"; soft.frequency.value = 4200; soft.gain.value = -7; roof.type = "lowpass"; roof.frequency.value = 9000; roof.Q.value = -3; pads.connect(soft).connect(roof).connect(last); /* the recorded cards are sharp */
    const keys = ctx.createGain(), wet = ctx.createConvolver(), w = ctx.createGain(); keys.gain.value = 1.15; w.gain.value = .22; wet.buffer = room(ctx); keys.connect(out); keys.connect(wet).connect(w).connect(out); return { pads, keys }; }
  const OO = [320, 760, 2200], AH = [740, 1160, 2650], AMP = [1.5, .8, .32], Q = [4.5, 7, 9];
  function voice(ctx, to, midi) {
    const f = 440 * 2 ** ((midi - 69) / 12), t = ctx.currentTime + .002, amp = ctx.createGain(), mix = ctx.createGain(), wob = ctx.createOscillator(), deep = ctx.createGain(), body = ctx.createBiquadFilter(), warm = ctx.createGain();
    amp.gain.value = 0; amp.gain.setTargetAtTime(1, t, .016); amp.gain.setTargetAtTime(.78, t + .12, .3); amp.connect(to);
    wob.frequency.value = 5.3; deep.gain.value = 0; deep.gain.setTargetAtTime(17, t + .3, .25); wob.connect(deep); mix.gain.value = .3 * (f / 260) ** -.18;
    const osc = [[-3, 1], [8, .4]].map(([c, l]) => { const g = ctx.createGain(); g.gain.value = l; g.connect(mix); const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.detune.value = c; deep.connect(o.detune); o.connect(g); o.start(t); return o; }); wob.start(t); osc.push(wob);
    body.type = "lowpass"; body.frequency.value = Math.max(330, f * 1.3); warm.gain.value = .5; mix.connect(body).connect(warm).connect(amp);
    const shut = OO.map((h, i) => i ? h : Math.max(h, f)), open = AH.map((h, i) => i ? h : Math.max(h, f * 1.2)), form = shut.map((h, i) => { const b = ctx.createBiquadFilter(), g = ctx.createGain(); b.type = "bandpass"; b.Q.value = Q[i]; b.frequency.value = Math.min(h, open[i]); b.frequency.setTargetAtTime(open[i], t + .012, .035); g.gain.value = AMP[i]; mix.connect(b).connect(g).connect(amp); return b; });
    return { end(cut) { const n = ctx.currentTime, k = cut ? .015 : .06; for (const p of [amp.gain, ...form.map(b => b.frequency)]) { if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(n); else { const v = p.value; p.cancelScheduledValues(n); p.setValueAtTime(v, n); } }
      form.forEach((b, i) => b.frequency.setTargetAtTime(shut[i], n, .05)); amp.gain.setTargetAtTime(0, n, k); osc.forEach(o => o.stop(n + k * 9)); osc[0].onended = () => amp.disconnect(); } };
  }

  let undo = null;
  function start() {
    const sec = document.querySelector("#about"); if (!sec || !Play.home) return;
    const bin = [], on = (t, n, f, o) => { t.addEventListener(n, f, o); bin.push(() => t.removeEventListener(n, f, o)); }, timers = new Set();
    const later = (f, ms) => { const id = setTimeout(() => { timers.delete(id); f(); }, ms); timers.add(id); return id; }, drop = id => { clearTimeout(id); timers.delete(id); };
    const css = Object.assign(document.createElement("link"), { rel: "stylesheet", href: Play.root + "keys.css" }); let gone = false;
    undo = () => { gone = true; bin.splice(0).reverse().forEach(f => f()); timers.forEach(clearTimeout); css.remove(); undo = null; };
    css.onload = () => gone || build(); document.head.append(css);

    function build() {
      const box = document.createElement("div"); box.className = "kb"; const pic = Play.root + "sing.webp", [gx, gy] = proj(F, 750, 0), [hx, hy] = proj(F, 750, FRONT), grad = (id, a, b) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${gx}" y1="${gy}" x2="${hx}" y2="${hy}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
      const place = (x0, y0, x1, y1) => `left:${(x0 / 8.1).toFixed(2)}%;top:${(y0 / 10).toFixed(2)}%;width:${((x1 - x0) / 8.1).toFixed(2)}%;height:${((y1 - y0) / 10).toFixed(2)}%`;
      box.innerHTML = `<i class="kb-mark"></i><div class="kb-say"><div class="kb-bar"><div><p class="kb-big" id="kb-hint">${WORDS.hint}</p><p class="kb-small">${WORDS.hint2}</p></div><button class="kb-again" type="button" hidden>${WORDS.again}</button></div></div>
<div class="kb-photo"><svg viewBox="0 0 810 1000" aria-hidden="true" focusable="false"><defs>${grad("kb-w", "#ddd2c1", "#b9ac9a")}${grad("kb-d", "#3a3734", "#201e1c")}<clipPath id="kb-r"><path clip-rule="evenodd" d="${REST}"/></clipPath><clipPath id="kb-h"><path d="${HEAD}"/></clipPath><clipPath id="kb-a"><path d="M-50 -50H860V372L580 391.500 440 403 310 410.500 190 419.500 -50 436Z"/></clipPath><clipPath id="kb-f"><path d="${HANDS}"/></clipPath></defs>
<g clip-path="url(#kb-r)"><image class="kb-pic" width="810" height="1000"/><image class="kb-shut" x="294" y="303" width="178" height="111"/></g><g clip-path="url(#kb-a)"><g class="kb-head"><g clip-path="url(#kb-h)"><image class="kb-pic" width="810" height="1000"/><image class="kb-shut" x="294" y="303" width="178" height="111"/></g></g></g>
<g class="kb-keys">${KEYS.map(k => `<g data-k="${k.midi}">${k.art}</g>`).join("")}</g><image class="kb-pic" width="810" height="1000" clip-path="url(#kb-f)"/>
<g class="kb-lit">${PAD.map((q, i) => `<polygon data-p="${i}" fill="${i < 4 ? "#e4ffff" : "#ffe9ff"}" points="${q.join(" ")}"/>`).join("")}</g><polygon class="kb-ring2"/><polygon class="kb-ring"/></svg>
<div class="kb-hit"></div><div class="kb-btns" role="group" aria-label="Pads, sounds from projects">${PADS.map((p, i) => { const q = PAD[i]; return `<button type="button" tabindex="${i ? -1 : 0}" data-p="${i}" aria-label="Pad ${i + 1}, ${p[1]}" style="${place(q[0], q[3], q[4], q[7])}"></button>`; }).join("")}</div>
<div class="kb-btns" role="group" aria-label="Keyboard, 25 keys" aria-describedby="kb-hint">${KEYS.map((k, i) => { const a = proj(F, k.box[0], k.box[1]), b = proj(F, k.box[2], k.box[3]); return `<button type="button" tabindex="${i ? -1 : 0}" data-k="${k.midi}" aria-label="${NAMES[k.midi % 12]} ${(k.midi / 12 | 0) - 1}" style="${place(a[0], a[1], b[0], b[1])}"></button>`; }).join("")}</div></div>`;
      const $ = s => box.querySelector(s), $$ = s => [...box.querySelectorAll(s)], photo = $(".kb-photo"), hit = $(".kb-hit"), head = $(".kb-head"), big = $(".kb-big"), small = $(".kb-small"), again = $(".kb-again");
      const keyArt = new Map($$("svg [data-k]").map(g => [+g.dataset.k, g])), padArt = $$("svg [data-p]"), rings = [$(".kb-ring"), $(".kb-ring2")];
      sec.classList.add("kb-on"); sec.querySelector("h2").after(box); bin.push(() => { box.remove(); sec.classList.remove("kb-on"); });

      /* pictures only when the section is near; everything goes quiet when it leaves */
      let seen = false;
      const near = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { near.disconnect(); $$(".kb-pic").forEach(i => i.setAttribute("href", pic)); $$(".kb-shut").forEach(i => i.setAttribute("href", Play.root + "shut.webp")); } }, { rootMargin: "1200px" }); near.observe(box);
      const here = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) { armed = false; hush(); } }); here.observe(photo); const over = new IntersectionObserver(([e]) => box.classList.toggle("stuck", !e.isIntersecting && e.boundingClientRect.top < 0)); over.observe($(".kb-mark")); /* the panel's top is off screen: its words stay, on a plain strip */
      bin.push(() => { near.disconnect(); here.disconnect(); over.disconnect(); });

      /* sound */
      let ctx = null, mix = null, armed = false, first = true; const voices = new Map(), held = new Map(), clips = new Map(), sounding = new Map();
      const wake = () => { if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; ctx = new A({ latencyHint: "interactive" }); mix = desk(ctx); PADS.forEach((_, i) => clip(i)); } if (ctx.state !== "running") ctx.resume().catch(() => {}); return true; };
      const clip = i => { if (!clips.has(i)) clips.set(i, fetch(Play.root + "pads/" + PADS[i][0] + ".mp3").then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(buf => { const d = buf.getChannelData(0); let s = 0; while (s < d.length && Math.abs(d[s]) < .004) s++;
        const hop = buf.sampleRate * .11 | 0, env = []; for (let k = s; k < d.length; k += hop) { let e = 0; for (let j = k; j < Math.min(k + hop, d.length); j++) e += d[j] * d[j]; env.push(Math.sqrt(e / hop)); } const m = Math.max(...env); return { buf, at: s / buf.sampleRate, env: env.map(e => e / m) }; }).catch(() => { clips.delete(i); return null; })); return clips.get(i); };
      bin.push(() => { hush(true); ctx?.close(); });

      /* the photo */
      let shutAt = 0, bob = 0; const still = () => Play.calm;
      /* the head tips and stretches from the chin, so it never comes loose from the keyboard */
      const pose = (deg, up) => deg || up ? head.setAttribute("transform", `translate(392 402) rotate(${deg}) scale(1 ${1 + up / 370}) translate(-392 -402)`) : head.removeAttribute("transform");
      const sing = m => { drop(shutAt); photo.classList.add("sings"); if (still()) return; const d = m < 56 ? -3 : m > 64 ? 3 : 0; drop(bob); pose(d, 13); bob = later(() => pose(d, 6), 95); };
      const rest = () => { drop(shutAt); shutAt = later(() => { photo.classList.remove("sings"); drop(bob); pose(0, 0); }, 80); };

      /* the last ten seconds, for playing back */
      let log = [], tape = null, askAt = 0; const now = () => performance.now(), keep = e => { if (tape) return; log = log.filter(x => now() - x.t < 10000 || (x.k && !x.on && held.has(x.k))); log.push({ t: now(), ...e }); drop(askAt); again.hidden = true;
        askAt = later(() => { if (!held.size && log.filter(x => x.on).length > 3) again.hidden = false; }, 900); };
      const cut = () => { if (!tape) return; tape.forEach(drop); tape = null; [...held].forEach(([m, s]) => s.has("tape") && off(m, "tape")); again.textContent = WORDS.again; };
      on(again, "click", () => { if (tape) { cut(); stopPads(); return; } if (!log.length) return; hush(); wake(); const e = log.slice(), t0 = e[0].t, down = new Set(); tape = [];
        e.forEach(x => { if (x.k && !x.on && !down.has(x.k)) return; if (x.k) x.on ? down.add(x.k) : down.delete(x.k); tape.push(later(() => x.k ? (x.on ? play(x.k, "tape") : off(x.k, "tape")) : pad(x.p, true), x.t - t0 + 120)); });
        tape.push(later(() => cut(), e[e.length - 1].t - t0 + 700)); again.textContent = WORDS.halt; });

      /* keys */
      const begin = src => { armed = true; if (first) { first = false; if (!page) idle(matchMedia("(hover: hover)").matches ? WORDS.more : ""); } };
      function play(m, src) { if (!KEY.has(m)) return; let s = held.get(m); if (s) { s.add(src); return; } if (!wake()) return; held.set(m, new Set([src])); begin(src);
        voices.get(m)?.end(true); if (voices.size > 11) { const [o, v] = voices.entries().next().value; v.end(true); voices.delete(o); } voices.set(m, voice(ctx, mix.keys, m));
        keyArt.get(m).classList.add("down"); sing(m); keep({ k: m, on: 1 }); Play.emit("note", { midi: m, on: true }); }
      function off(m, src) { const s = held.get(m); if (!s) return; s.delete(src); if (s.size) return; held.delete(m); voices.get(m)?.end(); voices.delete(m); keyArt.get(m).classList.remove("down"); keep({ k: m, on: 0 }); if (!held.size) rest(); Play.emit("note", { midi: m, on: false }); }
      function hush(fast) { cut(); [...held.keys()].forEach(m => { held.set(m, new Set(["x"])); off(m, "x"); }); fingers.clear(); if (fast) stopPads(); }

      /* pads */
      let page = null, pageAt = 0;
      const idle = text => { page = null; box.style.removeProperty("--kb"); box.style.removeProperty("--kb-on"); big.textContent = first ? WORDS.hint : ""; small.textContent = text; if (!first && text) { drop(pageAt); pageAt = later(() => { if (!page) small.textContent = ""; }, 9000); } };
      const show = i => { drop(pageAt); if (page === i) return; page = i; const [, name, what, href, a, b] = PADS[i]; box.style.setProperty("--kb", a); box.style.setProperty("--kb-on", b); const l = document.createElement("a"); l.href = href; l.textContent = name; big.replaceChildren(l); small.textContent = what; };
      const leave = () => { drop(pageAt); pageAt = later(() => { if (sounding.size || big.matches(":hover") || big.contains(document.activeElement)) return leave(); idle(""); }, 6000); };
      const lamp = (i, v) => { padArt[i].style.opacity = v; };
      function stopPad(i, n = ctx.currentTime) { const s = sounding.get(i); if (!s) return; sounding.delete(i); drop(s.tick); s.gain.gain.setTargetAtTime(0, n, .008); s.src.stop(n + .06); lamp(i, 0); if (!sounding.size) { if (!held.size) pose(0, 0); leave(); } }
      function stopPads() { [...sounding.keys()].forEach(i => stopPad(i)); }
      async function pad(i, taped) { if (!wake()) return; if (!taped) { cut(); keep({ p: i, on: 1 }); } begin("pad"); lamp(i, 1); show(i); const c = await clip(i); if (gone) return; if (!c) { lamp(i, 0); return leave(); } stopPad(i);
        const src = ctx.createBufferSource(), gain = ctx.createGain(); src.buffer = c.buf; src.connect(gain).connect(mix.pads); src.start(0, c.at); const me = { src, gain, tick: 0 }; sounding.set(i, me); show(i); src.onended = () => { if (sounding.get(i) === me) stopPad(i); };
        let k = 0, was = 0; const step = () => { const e = c.env[k++] ?? 0; lamp(i, still() ? 1 : e > .6 ? 1 : e > .25 ? .62 : .3); if (!still() && !held.size) { const up = e > .6; if (up !== was) pose(0, up ? 0 : 8); was = up; } me.tick = later(step, 110); }; step(); }

      /* pointer: press, slide, several fingers. A finger that is only scrolling past stays silent */
      const fingers = new Map(), at = e => { const r = photo.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 810, (e.clientY - r.top) / r.height * 1000]; }; let lastTouch = -1e9;
      const press = p => { p.live = true; if (p.pad !== null) { padArt[p.pad].classList.add("down"); pad(p.pad); } else if (p.key !== null) play(p.key, p.id); };
      on(hit, "pointerdown", e => { if (e.button) return; const [x, y] = at(e), pd = padAt(x, y), key = pd === null ? keyAt(x, y) : null; if (pd === null && key === null) return; cut(); e.preventDefault(); try { hit.setPointerCapture(e.pointerId); } catch {}
        const p = { id: "f" + e.pointerId, pad: pd, key, drum: pd !== null, live: false, wait: 0 }; fingers.set(e.pointerId, p); if (e.pointerType === "touch" && now() - lastTouch > 6000 && fingers.size < 2) p.wait = later(() => press(p), 80); else press(p); if (e.pointerType === "touch" && p.live) lastTouch = now(); });
      on(hit, "pointermove", e => { const p = fingers.get(e.pointerId); if (!p) { return; } for (const c of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const [x, y] = at(c);
        if (p.drum) { const i = padAt(x, y); if (i !== null && i !== p.pad) { padArt[p.pad]?.classList.remove("down"); p.pad = i; if (p.live) press(p); } }
        else { const k = keyAt(x, y); if (k !== p.key) { if (p.live) { const o = p.key; p.key = k; if (k !== null) play(k, p.id); if (o !== null) off(o, p.id); } else p.key = k; } } } });
      const lift = (e, tap) => { const p = fingers.get(e.pointerId); if (!p) return; fingers.delete(e.pointerId); if (ctx && ctx.state !== "running") ctx.resume().catch(() => {}); if (p.pad !== null) padArt[p.pad].classList.remove("down");
        if (!p.live) { drop(p.wait); if (tap) { press(p); lastTouch = now(); if (p.key !== null) later(() => off(p.key, p.id), 180); if (p.pad !== null) padArt[p.pad].classList.remove("down"); } return; } lastTouch = now(); if (p.key !== null) off(p.key, p.id); };
      on(hit, "pointerup", e => lift(e, true)); on(hit, "pointercancel", e => lift(e, false)); on(hit, "lostpointercapture", e => lift(e, false)); on(hit, "contextmenu", e => fingers.size && e.preventDefault());

      /* the same keys and pads as real buttons, one tab stop for each group */
      const ring = b => { const q = !b ? "" : b.dataset.k ? pts(KEY.get(+b.dataset.k).all) : PAD[b.dataset.p].join(" "); rings.forEach(r => r.setAttribute("points", q)); };
      $$(".kb-btns").forEach(g => { const bs = [...g.children]; let cur = 0;
        on(g, "focusin", e => { armed = true; ring(e.target.matches(":focus-visible") ? e.target : null); cur = bs.indexOf(e.target); bs.forEach((b, i) => b.tabIndex = i === cur ? 0 : -1); });
        on(g, "focusout", e => { ring(null); if (e.target.dataset.k) off(+e.target.dataset.k, "btn"); });
        on(g, "keydown", e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const to = { ArrowRight: cur + 1, ArrowLeft: cur - 1, ArrowDown: g.contains(bs[8]) ? cur - 1 : cur + 4, ArrowUp: g.contains(bs[8]) ? cur + 1 : cur - 4, Home: 0, End: bs.length - 1 }[e.key];
          if (to !== undefined) { e.preventDefault(); bs[to]?.focus({ preventScroll: true }); } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (e.repeat) return; cut(); const b = e.target; b.dataset.k ? play(+b.dataset.k, "btn") : pad(+b.dataset.p); } });
        on(g, "keyup", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (e.target.dataset.k) off(+e.target.dataset.k, "btn"); } });
        on(g, "click", e => { const b = e.target.closest("button"); if (!b) return; cut(); if (b.dataset.k) { const m = +b.dataset.k; play(m, "click"); later(() => off(m, "click"), 420); } else pad(+b.dataset.p); }); });

      /* computer keys, only once the visitor has started playing and while the photo is on screen */
      const typing = t => t instanceof Element && (t.closest("input, textarea, select, [contenteditable]") || (t !== document.body && t !== document.documentElement && !box.contains(t)));
      on(document, "keydown", e => { if (!armed || !seen || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || typing(e.target)) return; const m = TYPE[e.code], p = /^Digit[1-8]$/.test(e.code) ? +e.code[5] - 1 : -1; if (m === undefined && p < 0) return; e.preventDefault(); if (e.repeat) return; cut(); if (m !== undefined) play(m, e.code); else pad(p); if (first === false && small.textContent === WORDS.more) small.textContent = ""; });
      on(document, "keyup", e => { const m = TYPE[e.code]; if (m !== undefined) off(m, e.code); });
      on(document, "pointerdown", e => { if (!box.contains(e.target)) armed = false; }, true); on(document, "focusin", e => { if (!box.contains(e.target)) armed = false; });
      on(window, "blur", () => hush()); on(document, "visibilitychange", () => { if (document.hidden) hush(true); });
    }
  }

  Play.add({ id: "keys", title: "Play Arthur", blurb: "The keyboard in your photo works, and you sing it. Pads play your projects.", kind: "place", on: true, start, stop() { undo?.(); }, voice, desk });
})();
