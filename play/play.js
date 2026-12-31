"use strict";
/* The small shared core. Every idea is a module that registers here, so each can be removed on its own (its script tag is in build.py, IDEAS).
   Play.on(event, fn) / Play.emit(event, data). */
const Play = window.Play = (() => {
  const subs = {}, ideas = [], calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = new URL(".", document.currentScript.src).href, save = (k, v) => { try { localStorage.setItem("play-" + k, v); } catch {} }, read = k => { try { return localStorage.getItem("play-" + k); } catch { return null; } };
  const P = { calm, root, save, read, ideas, home: !!document.querySelector(".hero"), world: null, role: null, reel: false,
    on(n, f) { (subs[n] ??= new Set()).add(f); return () => subs[n].delete(f); },
    emit(n, d) { subs[n]?.forEach(f => { try { f(d); } catch (e) { console.error(n, e); } }); },
    get still() { const s = read0("still"); return s === null ? calm : s === "1"; },
    /* {id, title, blurb, kind: "presence" (only one at a time) or "place", on: default, start(), stop()} */
    add(i) { ideas.push(i); i.live = false; if (i.on) P.turn(i.id, true, true); P.emit("ideas"); },
    turn(id, on, quiet) { const i = ideas.find(o => o.id === id); if (!i || i.live === on) return;
      if (on && i.kind === "presence") ideas.forEach(o => o !== i && o.kind === "presence" && P.turn(o.id, false));
      i.live = on; on ? i.start() : i.stop(); if (!quiet) save(id, on ? "1" : "0"); P.emit("ideas"); } };
  function read0(k) { try { return localStorage.getItem(k); } catch { return null; } }
  return P;
})();

/* what the visitor is doing, told once to whoever listens */
(() => {
  const E = Play.emit, q = s => [...document.querySelectorAll(s)], WORLD = { babble: 1, wibblets: 1, soundplate: 1, turtle: 1 };
  const worldOf = el => el && [...el.classList].find(c => WORLD[c]) || null;
  const setWorld = w => { if (w !== Play.world) { Play.world = w; E("world", w); } };
  const spots = q(".band, .case-top"), look = () => { if (!Play.home) return setWorld(worldOf(document.querySelector(".case-top"))); const m = innerHeight * .55, b = spots.find(s => { const r = s.getBoundingClientRect(); return r.top < m && r.bottom > m; }); setWorld(worldOf(b)); };
  let last = scrollY, lt = performance.now(), fastAt = 0, ended = false;
  addEventListener("scroll", () => { const n = performance.now(), v = (scrollY - last) / Math.max(n - lt, 1); last = scrollY; lt = n; look(); E("scroll", v);
    if (Math.abs(v) > 6 && n - fastAt > 8000) { fastAt = n; E("fast", v); }
    const end = scrollY + innerHeight > document.documentElement.scrollHeight - 60; if (end && !ended) E("end"); ended = end; }, { passive: true });
  let idle; const wake = () => { clearTimeout(idle); if (Play.idle) { Play.idle = false; E("idle", false); } idle = setTimeout(() => { Play.idle = true; E("idle", true); }, 25000); };
  ["pointermove", "pointerdown", "keydown", "scroll"].forEach(n => addEventListener(n, wake, { passive: true })); wake();
  document.addEventListener("visibilitychange", () => E(document.hidden ? "away" : "back"));
  document.addEventListener("copy", () => E("copy", String(getSelection()).slice(0, 80)));
  document.addEventListener("click", e => { const t = e.target.closest("button, a"); if (!t) return;
    if (t.dataset.role) setTimeout(() => { Play.role = t.getAttribute("aria-pressed") === "true" ? t.dataset.role : null; E("role", Play.role); });
    if (t.id === "clips") setTimeout(() => E("still", Play.still));
  }, true);
  /* sound is told from the clips themselves, so it is also heard when one goes quiet by scrolling away or because the reel starts */
  let loud = null; q("video[data-loop]").forEach(v => v.addEventListener("volumechange", () => { const now = q("video[data-loop]").find(o => !o.muted) || null; if (now !== loud) { loud = now; E("sound", !!now); } }));
  q(".warn").forEach(b => { b.addEventListener("pointerenter", () => E("warn", b)); b.addEventListener("pointerleave", () => E("warn", null)); });
  q('footer a, [href^="mailto:"]').forEach(a => { a.addEventListener("pointerenter", () => E("contact", a)); a.addEventListener("pointerleave", () => E("contact", null)); });
  q(".band, .item").forEach(b => b.addEventListener("pointerenter", () => E("over", b)));
  const reel = document.querySelector("#reel"); if (reel) ["play", "pause", "ended"].forEach(n => reel.addEventListener(n, () => { Play.reel = n === "play"; E("reel", Play.reel); }));
  addEventListener("load", () => { look(); E("ready"); });
})();
