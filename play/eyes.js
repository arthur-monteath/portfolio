"use strict";
/* THE GOOGLY EYES on the name Wibblets, as on its poster. The pupils look at the mouse (or the last touch), lag and wobble when the page scrolls, and rattle when poked.
   Where they sit is in build.py (EYES), how they look is in type.css (.eye). Without this file, or with reduced motion, they look straight ahead. */
(() => {
  const PULL = 130, DRAG = 7, LAG = 1.6, POKE = 16;      // how hard they look, how soon they calm down, how much a scroll throws them, how hard a poke is
  const eyes = [...document.querySelectorAll(".eye")].map(el => ({ el, x: 0, y: 0, vx: 0, vy: 0, seen: false, loose: .8 + Math.random() * .4 }));
  if (!eyes.length || Play.calm) return;
  let at = null, raf = 0, last = 0;
  const wake = () => { if (!raf && eyes.some(e => e.seen)) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const step = t => {
    const d = Math.min((t - last) / 1000, .033); last = t; let busy = false;
    const live = eyes.filter(e => e.seen), box = live.map(e => at && e.el.getBoundingClientRect());      // measure first, draw after
    live.forEach((e, i) => {
      let tx = 0, ty = 0; if (at) { const b = box[i], dx = at.x - b.left - b.width / 2, dy = at.y - b.top - b.height / 2, far = Math.hypot(dx, dy) || 1, k = Math.min(1, far / b.width) / far; tx = dx * k; ty = dy * k; }
      e.vx += (PULL * (tx - e.x) - DRAG * e.vx) * d; e.vy += (PULL * (ty - e.y) - DRAG * e.vy) * d; e.x += e.vx * d; e.y += e.vy * d;
      const r = Math.hypot(e.x, e.y); if (r > 1) { const nx = e.x / r, ny = e.y / r, out = e.vx * nx + e.vy * ny; e.x = nx; e.y = ny; if (out > 0) { e.vx -= 1.5 * out * nx; e.vy -= 1.5 * out * ny; } }      // the rim: the pupil bounces off it
      if (Math.hypot(e.vx, e.vy) > .02 || Math.hypot(tx - e.x, ty - e.y) > .03 && Math.hypot(e.x, e.y) < .97) busy = true;
      e.el.style.setProperty("--x", e.x.toFixed(3)); e.el.style.setProperty("--y", e.y.toFixed(3));
    });
    raf = busy ? requestAnimationFrame(step) : 0;
  };
  const look = e => { at = { x: e.clientX, y: e.clientY }; wake(); };
  addEventListener("pointermove", look, { passive: true }); addEventListener("pointerdown", look, { passive: true });
  Play.on("scroll", v => { const k = Math.max(-5, Math.min(5, v)) * LAG; eyes.forEach(e => { if (e.seen) { e.vy += k * e.loose; e.vx += k * (e.loose - 1); } }); wake(); });
  eyes.forEach(e => e.el.addEventListener("pointerenter", () => { const a = Math.random() * 7; e.vx += Math.cos(a) * POKE; e.vy += Math.sin(a) * POKE; wake(); }));
  const io = new IntersectionObserver(l => { l.forEach(n => eyes.find(e => e.el === n.target).seen = n.isIntersecting); wake(); }); eyes.forEach(e => io.observe(e.el));
})();
