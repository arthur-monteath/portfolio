(() => {
  if (window.top !== window) return;
  const me = document.currentScript, ROOT = me.dataset.root, DRAFT = me.dataset.draft, KEY = "dev-menu-place";
  const abs = p => new URL(p, location.origin).pathname, here = decodeURIComponent(location.pathname);
  let list = [], host, box, at = 0, from = null, mouse = { x: innerWidth / 2, y: innerHeight / 3 };
  const url = v => abs(v.draft ? DRAFT : ROOT + v.dir + "/");
  const now = () => list.filter(v => here.startsWith(url(v))).sort((a, b) => url(b).length - url(a).length)[0];

  // the same place in another version: the last section above the middle of the window, and how far into it
  const STOPS = ["main", ".who", ".reel", ".band.babble", ".band.wibblets", ".band.soundplate", ".band.turtle", "#more", "#about", ".fire", "footer", ".case-top", ".facts", ".next"];
  const marks = () => [...STOPS.map(s => [s, document.querySelector(s)]), ...[...document.querySelectorAll(".item[id]")].map(e => ["#" + CSS.escape(e.id), e]), ...[...document.querySelectorAll("main .sec")].map((e, i) => ["sec" + i, e])]
    .filter(m => m[1] && m[1].getClientRects().length).map(([s, e]) => { const r = e.getBoundingClientRect(); return { s, top: r.top + scrollY, h: Math.max(1, r.height) }; }).sort((a, b) => a.top - b.top || b.h - a.h);
  const place = () => { if (scrollY < 40) return null; const y = scrollY + innerHeight * .4, m = marks().filter(m => m.top <= y).reduce((a, b) => !a || b.top > a.top + 4 || b.top > a.top - 4 && b.h < a.h * .7 ? b : a, null); return m && { s: m.s, part: Math.min(1, (y - m.top) / m.h) }; };
  const back = p => { const m = marks().find(m => m.s === p.s); if (m) scrollTo({ top: m.top + p.part * m.h - innerHeight * .4, behavior: "instant" }); };
  try {
    const p = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY);
    if (p && p.for === here) { let stop = false; ["wheel", "pointerdown", "keydown", "touchstart"].forEach(n => addEventListener(n, () => stop = true, { once: true, passive: true, capture: true })); const go = () => stop || back(p); go(); addEventListener("load", go); document.fonts?.ready.then(go); setTimeout(go, 500); }
  } catch {}

  function pick(v, tab) {
    const cur = now(), rest = cur ? here.slice(url(cur).length) : "", to = url(v) + (/^(index\.html|work\/[\w-]+\.html)$/.test(rest) ? rest : "index.html");
    if (tab) { window.open(to, "_blank"); return close(); }
    if (v === cur) return close();
    const p = place(); try { p ? sessionStorage.setItem(KEY, JSON.stringify({ ...p, for: to })) : sessionStorage.removeItem(KEY); } catch {}
    location.href = to;
  }
  function close(refocus = true) { if (!box || box.hidden) return; host.shadowRoot.activeElement?.blur(); box.hidden = true; if (refocus) from?.focus?.({ preventScroll: true }); from = null; }
  function focus(i) { const b = [...box.querySelectorAll("button, a")]; at = (i + b.length) % b.length; b[at].focus({ preventScroll: true }); }
  async function build() {
    const t = await (await fetch(ROOT + "versions.js", { cache: "no-store" })).text(); list = Function("window", t + ";return window.VERSIONS")({});
    if (!list.some(v => v.draft)) list = [{ k: "draft", draft: true, name: "Newest" }, ...list];
    if (!host) { try { document.fonts.add(await new FontFace("DevHand", `url(/fonts/arthur-hand.woff2)`, { weight: "400 900" }).load()); } catch {} host = document.createElement("div"); host.id = "dev-menu"; host.style.cssText = "all:initial"; host.attachShadow({ mode: "open" }).innerHTML = `<style>
[hidden]{display:none!important}
.m{position:fixed;z-index:2147483647;width:268px;max-width:calc(100vw - 16px);max-height:calc(100vh - 16px);overflow:auto;box-sizing:border-box;padding:6px;background:#fff;color:#13152b;border:2px solid #13152b;font:400 15px/1.3 system-ui,sans-serif}
button,a{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:12px;width:100%;min-height:38px;padding:4px 10px;cursor:pointer;color:inherit}
button{font:650 22px/1.2 DevHand,system-ui,sans-serif}
i{font:400 13px/1 system-ui,sans-serif;width:1ch;color:#5a5f73}
em{font:400 13px/1 system-ui,sans-serif;margin-left:auto;color:#5a5f73}
button:hover,a:hover{background:#e9ebf3}button:focus,a:focus{background:#13152b;color:#fff}button:focus :is(i,em){color:#d5d8e6}
a{border-top:1px solid #c9cddb;margin-top:6px}</style><div class="m" role="menu" aria-label="Versions of the site" hidden></div>`;
      box = host.shadowRoot.querySelector(".m");
      box.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { e.preventDefault(); pick(list[+b.dataset.i], e.ctrlKey || e.metaKey); } });
      box.addEventListener("auxclick", e => { const b = e.target.closest("button"); if (b && e.button === 1) { e.preventDefault(); pick(list[+b.dataset.i], true); } });
      box.addEventListener("pointermove", e => { const b = e.target.closest("button, a"); if (b && host.shadowRoot.activeElement !== b) focus([...box.querySelectorAll("button, a")].indexOf(b)); });
      ["pointerdown", "pointerup", "mousedown", "wheel", "touchstart"].forEach(n => host.addEventListener(n, e => e.stopPropagation(), { passive: true })); document.documentElement.append(host); }
    const cur = now();
    box.innerHTML = list.map((v, i) => `<button type="button" role="menuitemradio" aria-checked="${v === cur}" data-i="${i}"><i>${i < 9 ? i + 1 : ""}</i><span></span>${v === cur ? "<em>here</em>" : ""}</button>`).join("");
    box.querySelectorAll("span").forEach((s, i) => s.textContent = list[i].menu || list[i].name);
    return Math.max(0, list.indexOf(cur));
  }
  async function open() {
    if (box && !box.hidden) return close();
    from = document.activeElement; const { x, y } = mouse; let i; try { i = await build(); } catch { return console.warn("dev menu: the list of versions did not load"); }
    box.hidden = false; box.style.left = box.style.top = "0"; const r = box.getBoundingClientRect();
    box.style.left = Math.max(8, Math.min(x + 4, innerWidth - r.width - 8)) + "px"; box.style.top = Math.max(8, Math.min(y + 4, innerHeight - r.height - 8)) + "px"; focus(i);
  }
  addEventListener("pointermove", e => mouse = { x: e.clientX, y: e.clientY }, { passive: true, capture: true });
  addEventListener("pointerdown", e => { mouse = { x: e.clientX, y: e.clientY }; if (box && !box.hidden && !e.composedPath().includes(host)) close(false); }, { passive: true, capture: true });
  // while it is open the menu has the keyboard to itself
  addEventListener("keydown", e => {
    if (!box || box.hidden) return; const d = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: -1, Tab: at + (e.shiftKey ? -1 : 1) }[e.key];
    e.stopImmediatePropagation();
    if (d !== undefined) { e.preventDefault(); focus(d); }
    else if (e.key === "Escape" || e.code === "KeyP") { e.preventDefault(); close(); }
    else if (/^[1-9]$/.test(e.key) && list[e.key - 1] && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); pick(list[e.key - 1]); }
  }, true);
  // last in line on purpose: when the piano has taken P as a note, it has already said so
  addEventListener("keydown", e => {
    if (e.code !== "KeyP" && e.key?.toLowerCase() !== "p" || e.repeat || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
    const t = e.composedPath()[0]; if (!e.altKey && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    e.preventDefault(); open();
  });
})();
