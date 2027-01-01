"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* looping clips play only while visible; one button stops them all */
const wants = () => store.get("still") === null ? calm || !!navigator.connection?.saveData : store.get("still") === "1";
let still = wants();
const loops = $$("video[data-loop]"), seen = new Set();
const run = v => { if (!v.muted && !v.paused) return; if (still || !seen.has(v) || "hold" in v.dataset) v.pause(); else v.play().catch(() => {}); };
const eye = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting) seen.add(v); else { seen.delete(v); if (!v.muted) hush(v); }
  run(v);
}), { rootMargin: "80px" });
/* each still picture loads shortly before its clip comes into view */
const posters = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.poster = e.target.dataset.poster; posters.unobserve(e.target); } }), { rootMargin: "900px" });
loops.forEach(v => { v.muted = true; eye.observe(v); posters.observe(v); });
const motion = $("#clips");
const label = () => { if (motion) motion.textContent = still ? "Play clips" : "Pause clips"; };
motion?.addEventListener("click", () => { still = !still; store.set("still", still ? "1" : "0"); if (still) loops.forEach(v => hush(v)); loops.forEach(run); label(); });
label();
addEventListener("pageshow", e => { if (e.persisted) { still = wants(); loops.forEach(run); label(); } });

/* sound */
const btn = v => v.closest(".shot")?.querySelector(".snd");
function hush(v) { v.muted = true; const b = btn(v); if (b) b.textContent = b.dataset.on; if (still) v.pause(); }
$$(".snd").forEach(b => { b.dataset.on = b.textContent; b.addEventListener("click", () => {
  const v = b.closest(".shot").querySelector("video");
  if (!v.muted) { hush(v); return run(v); }
  loops.forEach(o => { if (o !== v && !o.muted) hush(o); }); $("#reel")?.pause();
  v.muted = false; v.currentTime = 0; v.play().then(() => b.textContent = "Mute", () => hush(v));
}); });
$$(".warn").forEach(b => b.addEventListener("click", () => { const v = b.closest(".shot").querySelector("video"); b.dataset.ask ??= b.textContent;
  if (b.classList.toggle("on")) { delete v.dataset.hold; b.textContent = "Stop this clip"; v.play(); } else { v.dataset.hold = "1"; b.textContent = b.dataset.ask; v.pause(); }
}));

/* reel and its chapter marks */
const reel = $("#reel");
if (reel) {
  const box = reel.closest(".screen"), marks = $$(".marks button"); reel.controls = false;
  const start = t => { loops.forEach(hush); box.classList.add("playing"); reel.controls = true; if (t !== undefined) reel.currentTime = t; reel.play().catch(() => {}); };
  $(".go").addEventListener("click", () => { start(); reel.focus(); });
  marks.forEach(m => m.addEventListener("click", () => { start(+m.dataset.t); box.scrollIntoView({ block: "center" }); }));
  reel.addEventListener("timeupdate", () => { let c = null; marks.forEach(m => { if (+m.dataset.t <= reel.currentTime + .05) c = m; }); marks.forEach(m => m === c ? m.setAttribute("aria-current", "true") : m.removeAttribute("aria-current")); });
}

/* skills: picking one puts the projects that use it first, under a heading of their own, and the rest after them.
   Skill.pick() is the whole choice. With the little Arthur around, he does it: he gets the stone and takes the visitor there (play/buddy.js); without him the page does it alone. */
const Skill = window.Skill = (() => {
  const SAID = { music: "Projects with music or SFX by me", art: "Projects with art by me", code: "Projects I programmed", eng: "Projects with engineering by me" };
  const work = $("#work"), more = $("#more"), btns = $$(".roles [data-role]"), all = work && more ? $$("[data-roles]") : [], keep = { get: () => { try { return sessionStorage.getItem("skill"); } catch { return null; } }, set: v => { try { v ? sessionStorage.setItem("skill", v) : sessionStorage.removeItem("skill"); } catch {} } };
  const S = { role: SAID[keep.get()] ? keep.get() : null, home: !!all.length, bar: null, sort, pick, go, keep(r) { S.role = r; keep.set(r); } };
  if (!S.home) return S;
  /* the usual order, to go back to */
  const usual = all.map(p => ({ p, box: p.parentNode, wide: p.classList.contains("wide") })), has = (p, r) => p.dataset.roles.split(" ").includes(r), mk = (tag, cls) => Object.assign(document.createElement(tag), { className: cls });
  const bar = S.bar = mk("header", "sorted"), title = mk("h2", "big"), undo = Object.assign(mk("button", ""), { type: "button", textContent: "Back to the usual order" }), also = mk("section", "more also"), alsoGrid = mk("div", "grid"), rest = mk("div", "rest"), restGrid = mk("div", "grid"), big = $("header .big", more), groups = $$(":scope > .group, :scope > .grid", more);
  title.tabIndex = -1; bar.id = "sorted"; bar.append(title, undo); also.append(alsoGrid); also.setAttribute("aria-label", "More with this skill"); undo.addEventListener("click", () => { pick(null); if (document.activeElement === document.body) work.focus({ preventScroll: true }); }); work.tabIndex = -1;
  const lay = r => {
    all.forEach(p => { const h = $("h2, h3, h4", p); if (h) r ? h.setAttribute("aria-level", 3) : h.removeAttribute("aria-level"); });
    if (!r) { usual.forEach(({ p, box, wide }) => { p.classList.toggle("wide", wide); box.append(p); }); [bar, also, rest, restGrid].forEach(e => e.remove()); groups.forEach(g => g.hidden = false); big.textContent = "Other work"; return; }
    const [yes, no] = [true, false].map(v => usual.map(u => u.p).filter(p => has(p, r) === v)), band = p => p.matches(".band"); all.forEach(p => p.classList.remove("wide"));
    title.textContent = SAID[r]; work.before(bar); work.append(...yes.filter(band)); alsoGrid.append(...yes.filter(p => !band(p))); alsoGrid.childElementCount ? work.after(also) : also.remove();
    groups.forEach(g => g.hidden = true); big.textContent = "Everything else"; rest.append(...no.filter(band)); restGrid.append(...no.filter(p => !band(p))); more.append(rest, restGrid);
  };
  const show = () => { btns.forEach(o => o.setAttribute("aria-pressed", String(o.dataset.role === S.role))); $$(".roles .say").forEach(s => s.textContent = S.role ? `Sorted with ${{ music: "music and SFX", art: "art", code: "programming", eng: "engineering" }[S.role]} first.` : s.dataset.rest); };
  /* r: a skill or null. o.then runs when everything has its new place, before anything moves on screen */
  function sort(r, o = {}) {
    if (r === S.role) return o.then?.(); const y = p => p.getBoundingClientRect(), H = innerHeight, was = new Map(all.map(p => [p, y(p)])), mid = all.filter(p => { const q = was.get(p); return q.bottom > 0 && q.top < H; }).sort((a, b) => Math.abs(was.get(a).top + was.get(a).height / 2 - H / 2) - Math.abs(was.get(b).top + was.get(b).height / 2 - H / 2))[0];
    S.role = r; keep.set(r); lay(r); show(); loops.forEach(run);
    if (mid && !o.then) scrollBy({ top: y(mid).top - was.get(mid).top, behavior: "instant" });      // what he was looking at stays where it is
    o.then?.(); if (calm || window.Play?.still) return;
    all.forEach(p => { const a = was.get(p), b = y(p), near = q => q.bottom > -H * .3 && q.top < H * 1.3; if (!near(a) && !near(b)) return; const c = v => Math.max(-H, Math.min(H, v)), dx = a.left - b.left, dy = c(a.top - b.top); if (Math.abs(dx) + Math.abs(dy) > 2) p.animate([{ transform: `translate(${p.matches(".band") ? 0 : dx}px,${dy}px)` }, { transform: "none" }], { duration: 480, easing: "cubic-bezier(.2,.9,.25,1)" }); });
  }
  const goal = S.goal = () => bar.getBoundingClientRect().top + scrollY;
  function go(keys) { scrollTo({ top: goal(), behavior: calm ? "instant" : "smooth" }); if (keys) title.focus({ preventScroll: true }); }
  function pick(r, o = {}) { if (r === S.role && !o.again) r = null; if (window.Buddy?.pick(r, o)) return; sort(r); window.Play?.emit("role", r); if (r) go(o.keys); }
  S.focus = () => title.focus({ preventScroll: true });
  btns.forEach(b => b.addEventListener("click", e => pick(b.dataset.role, { keys: e.detail === 0 })));
  if (S.role) { lay(S.role); show(); } if (location.hash === "#sorted" && S.role) addEventListener("load", () => go());
  return S;
})();

/* the name, built from tiles of every project */
const cv = $(".name canvas");
if (cv) {
  const W = JSON.parse($("#wall").textContent), g = cv.getContext("2d"), peek = $(".peek"), TW = 80, TH = 45, ROW = 18;
  const parsed = new Promise(ok => addEventListener("DOMContentLoaded", ok));
  const load = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
  Promise.all([load("img/tiles.webp"), load("img/name.webp")]).then(([tiles, mask]) => {
    const sheet = () => { const c = document.createElement("canvas"); return [c, c.getContext("2d")]; };
    const [off, o] = sheet(), [full, fc] = sheet(), [base, bc] = sheet();
    let cols, rows, cell, map, pic, hot = -1, lum = W.map(() => 1), raf = 0, was = "";
    /* play/name.js can take tiles out: gone[i] = 1 leaves a hole, patch() redraws only the cells given, after() draws on top */
    const M = { cv, W, tiles, mask, stamp: (c, n, x, y, w, h) => c.drawImage(tiles, n % ROW * TW + .5, (n / ROW | 0) * TH + .5, TW - 1, TH - 1, x, y, w, h), gone: null, hold: false, after: null, laid: null };
    const lay = () => {
      const w = cv.clientWidth, d = Math.min(devicePixelRatio || 1, 2); if (!w || was === w + "@" + d) return; was = w + "@" + d;
      for (const c of [cv, off, full, base]) { c.width = Math.round(w * d); c.height = Math.round(w * d * mask.height / mask.width); }
      cols = Math.round(w < 600 ? w / 17 : w / Math.max(28, w / 38)); cell = cv.width / cols; rows = Math.ceil(cv.height / (cell * 9 / 16));
      /* every picture is used once before one comes back, and then far from its twin; pictures of one project keep apart. The layout is the same on every visit */
      map = new Uint8Array(cols * rows); pic = new Uint16Array(cols * rows); let s = 7;
      const r = n => (s = (s * 1103515245 + 12345) & 0x7fffffff, (s >> 8) % n), deck = W.flatMap((p, k) => Array.from({ length: p.n }, () => k)), used = deck.map(() => []), near = W.map(() => []);
      const see = document.createElement("canvas"); see.width = cols * 4; see.height = rows * 4; const sc = see.getContext("2d", { willReadFrequently: true }); sc.drawImage(mask, 0, 0, see.width, cv.height / (cell * 9 / 16) * 4);
      const px = sc.getImageData(0, 0, see.width, see.height).data, cover = i => { let a = 0; for (let v = 0; v < 4; v++) for (let u = 0; u < 4; u++) a += px[(((i / cols | 0) * 4 + v) * see.width + i % cols * 4 + u) * 4 + 3] > 90; return a; };
      const plain = [], slim = []; for (let i = 0; i < map.length; i++) { const a = cover(i); if (a > 4) plain.push(i); else if (a) slim.push(i); else map[i] = deck[pic[i] = r(deck.length)]; }
      for (const i of plain.concat(slim)) {
        const x = i % cols, y = i / cols | 0, far = (l, m, q) => { for (const [a, b] of l) m = Math.min(m, Math.hypot(a - x, (b - y) * q)); return m; }, own = near.map(l => far(l, 4.5, .8)); let best = 0, top = -1e9;
        deck.forEach((k, n) => { const v = (own[k] < 1.5 ? -200 : own[k] * 5) + far(used[n], 14, 1) * 1.4 - used[n].length * 26 + r(100) / 16; if (v > top) { top = v; best = n; } });
        pic[i] = best; map[i] = deck[best]; used[best].push([x, y]); near[map[i]].push([x, y]);
      }
      Object.assign(M, { cols, rows, cell, map, pic, d, gone: new Uint8Array(map.length), lum });
      mosaic(fc, true); bc.fillStyle = "#cfd4e4"; bc.fillRect(0, 0, base.width, base.height); bc.globalCompositeOperation = "destination-in"; bc.drawImage(mask, 0, 0, base.width, base.height);
      M.laid?.(); draw();
    };
    const mosaic = (c, all) => {
      const h = cell * 9 / 16; c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.clearRect(0, 0, cv.width, cv.height); c.imageSmoothingQuality = "high";
      for (let i = 0; i < map.length; i++) { if (!all && M.gone[i]) continue; const k = map[i], x = i % cols, y = i / cols | 0; c.globalAlpha = all ? 1 : lum[k]; M.stamp(c, pic[i], x * cell, y * h, cell + .6, h + .6); }
      c.globalAlpha = 1; c.globalCompositeOperation = "destination-in"; c.drawImage(mask, 0, 0, cv.width, cv.height);
    };
    const dimmed = () => lum.some(v => v < .99);
    const blit = i => {
      const h = cell * 9 / 16, x = Math.round(i % cols * cell), y = Math.round((i / cols | 0) * h), w = Math.round((i % cols + 1) * cell) - x, t = Math.min(Math.round(((i / cols | 0) + 1) * h), cv.height) - y;
      if (w > 0 && t > 0) { const a = M.gone[i] ? 0 : lum[map[i]]; g.clearRect(x, y, w, t); if (a < .99) g.drawImage(base, x, y, w, t, x, y, w, t); if (a) { g.globalAlpha = a; g.drawImage(full, x, y, w, t, x, y, w, t); g.globalAlpha = 1; } }
    };
    const draw = () => {
      g.clearRect(0, 0, cv.width, cv.height);
      if (dimmed()) { mosaic(o, false); g.drawImage(base, 0, 0); g.drawImage(off, 0, 0); }
      else { g.drawImage(full, 0, 0); M.gone.forEach((v, i) => v && blit(i)); }
      M.after?.(g);
    };
    M.patch = cells => { if (raf) return; cells.forEach(blit); M.after?.(g); };
    Object.assign(M, { full, base, draw });
    const step = () => {
      let more = false;
      W.forEach((p, i) => { const to = hot >= 0 ? (i === hot ? 1 : .16) : 1, d = to - lum[i]; if (Math.abs(d) > .01 && !calm) { lum[i] += d * .24; more = true; } else lum[i] = to; });
      draw(); raf = more ? requestAnimationFrame(step) : 0;
    };
    const paint = M.paint = () => { if (!raf) raf = requestAnimationFrame(step); };
    const ink = document.createElement("canvas"); ink.width = mask.width; ink.height = mask.height; const ic = ink.getContext("2d", { willReadFrequently: true }); ic.drawImage(mask, 0, 0);
    const at = e => {
      const b = cv.getBoundingClientRect(), u = (e.clientX - b.left) / b.width, v = (e.clientY - b.top) / b.height;
      if (u < 0 || v < 0 || u >= 1 || v >= 1 || ic.getImageData(u * mask.width | 0, v * mask.height | 0, 1, 1).data[3] < 90) return -1;
      const i = (v * cv.height / (cell * 9 / 16) | 0) * cols + (u * cols | 0); return M.gone[i] ? -1 : map[i];
    };
    const show = M.show = (k, e) => {
      cv.classList.toggle("can", k >= 0);
      if (k >= 0) { const w = 260, x = e.clientX + 24 + w > innerWidth ? e.clientX - w - 24 : e.clientX + 24; peek.style.transform = `translate(${x}px,${Math.min(e.clientY + 22, innerHeight - 200)}px)`; }
      if (k !== hot) { hot = k; if (k >= 0) { $("img", peek).src = W[k].still; $("span", peek).textContent = W[k].title; } peek.classList.toggle("on", k >= 0); paint(); }
    };
    cv.addEventListener("pointermove", e => { if (e.pointerType !== "touch" && !M.hold) show(at(e), e); });
    cv.addEventListener("pointerleave", () => { if (M.hold) return; hot = -1; peek.classList.remove("on"); paint(); });
    let finger = false; cv.addEventListener("pointerdown", e => finger = e.pointerType === "touch");
    cv.addEventListener("click", e => { const k = finger ? -1 : at(e); if (k >= 0) location.href = W[k].href; });
    /* play/name.js lets the tiles fly in, so it decides when the name appears; without it, or if it is late, the name just appears */
    M.reveal = () => cv.parentNode.classList.add("drawn");
    M.at = at; M.ic = ic; window.Mosaic = M; lay(); dispatchEvent(new Event("mosaic"));
    new ResizeObserver(lay).observe(cv);
    const go = () => { if (!M.after) window.Play?.ideas.some(i => i.id === "name" && i.live) ? setTimeout(M.reveal, 2500) : M.reveal(); };
    parsed.then(go);
  }).catch(() => cv.parentNode.classList.add("plain"));
}
