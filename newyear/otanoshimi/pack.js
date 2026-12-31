// カード開封パック（通常版・裏モード共通）
window.Pack = (() => {
"use strict";
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? n.addEventListener(k.slice(2), v) : n.setAttribute(k, v);
  n.append(...kids.filter(Boolean));
  return n;
};
function rng(seed) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const ORDER = { N: 0, R: 1, SR: 2, UR: 3 };
// 5枚目は R 以上が確定
const ODDS = [["N", 62], ["R", 28], ["SR", 8], ["UR", 2]], LAST = [["R", 60], ["SR", 28], ["UR", 12]];
function draw(cards, seed, first = ODDS, last = LAST) {
  const r = rng(seed);
  return [0, 1, 2, 3, 4].map((i) => {
    const odds = i === 4 ? last : first;
    let x = r() * odds.reduce((s, o) => s + o[1], 0);
    const rare = odds.find((o) => (x -= o[1]) < 0)[0];
    const pool = cards.filter((c) => c[1] === rare);
    const [img, rarity, name, text, meme] = pool[Math.floor(r() * pool.length)];
    return { img, rarity, name, text, meme };
  });
}
// 指を動かしている間、画面（ページ全体）が一緒に動かないようにする
const noScroll = (n) => n.addEventListener("touchmove", (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
// o: cards, base, seed, order・odds（レア度を増やすとき）, names(3つのパック名), alive(), sfx(kind), party(level), done(best, list) → 下に置く要素
function start(box, o) {
  const order = o.order || ORDER;
  const put = (...k) => { box.replaceChildren(...k.filter(Boolean)); scrollTo(0, 0); };
  const face = (c, small) => el("div", { class: "pk-face " + c.rarity + (small ? " small" : "") },
    el("b", { class: "pk-rare" }, c.rarity), c.meme && !small && el("em", { class: "pk-meme" }, c.meme), el("img", { src: o.base + c.img + ".webp", alt: "", draggable: "false" }),
    el("span", { class: "pk-name" }, c.name), !small && el("span", { class: "pk-text" }, c.text));

  function choose() {
    put(el("p", { class: "pk-guide" }, "パックを1つ選んで"), el("div", { class: "pk-shelf" }, ...o.names.map((name, i) =>
      el("button", { type: "button", class: "pk-pack p" + i, onclick: () => { o.sfx("pick"); tear(i); } }, el("img", { src: o.base + (o.faces ? o.faces[i] : o.cards[i][0]) + ".webp", alt: "" }), el("span", {}, name)))));
  }
  function tear(i) {
    const cut = el("div", { class: "pk-cut" }, el("i", {}));
    const pack = el("div", { class: "pk-pack big p" + i }, el("img", { src: o.base + (o.faces ? o.faces[i] : o.cards[i][0]) + ".webp", alt: "" }), el("span", {}, o.names[i]), cut);
    const zone = el("div", { class: "pk-zone" }, pack);
    let from = null, done = false, onPack = false;
    const open = () => {
      if (done) return; done = true; from = null; o.sfx("tear");
      // 切った上の部分が飛んで、中身が出る
      const flap = pack.cloneNode(true);
      flap.classList.add("pk-flap"); flap.removeAttribute("tabindex");
      flap.style.top = pack.offsetTop + "px"; flap.style.left = pack.offsetLeft + "px"; flap.style.width = pack.offsetWidth + "px";
      zone.append(flap); pack.classList.add("torn");
      setTimeout(() => o.alive(box) && reveal(draw(o.cards, o.seed + "|" + i, ...(o.odds || [])), 0), 800);
    };
    noScroll(zone);
    zone.onpointerdown = (e) => { from = e.clientX; onPack = pack.contains(e.target); try { zone.setPointerCapture(e.pointerId); } catch (err) { /* 続けて使える */ } };
    zone.onpointermove = (e) => {
      if (from === null || done) return;
      const dx = e.clientX - from, p = Math.min(1, Math.abs(dx) / (pack.clientWidth * 0.6)), line = cut.firstChild;
      line.style.left = dx < 0 ? "auto" : "0"; line.style.right = dx < 0 ? "0" : "auto";
      line.style.width = p * 100 + "%"; if (p >= 1) open();
    };
    zone.onpointerup = (e) => { if (from !== null && onPack && Math.abs(e.clientX - from) < 8) open(); from = null; };
    zone.onpointercancel = () => { from = null; };
    pack.tabIndex = 0; pack.onkeydown = (e) => { if (e.key === "Enter") open(); };
    put(el("p", { class: "pk-guide" }, "上を横になぞって開封（タップでもOK）"), zone);
  }
  function reveal(list, i) {
    const c = list[i], high = order[c.rarity];
    const tier = o.hint ? o.hint(c) : ""; // 超レアは裏面から光る
    const back = el("div", { class: "pk-back " + tier, tabindex: "0", role: "button", "aria-label": "カードをめくる" }, el("span", {}, "福"));
    noScroll(back);
    if (tier && o.tease) o.tease(tier);
    const card = el("div", { class: "pk-card r" + high + (tier ? " t-" + tier : "") }, face(c), back);
    const guide = el("p", { class: "pk-guide" }, "そっとずらして のぞいてみて");
    let from = null, far = 0, opened = false;
    const open = (dx, dy) => {
      if (opened) return; opened = true;
      back.style.transition = "transform .35s ease-in, opacity .35s";
      back.style.transform = `translate(${dx * 3}px,${dy * 3}px) rotate(${dx / 8}deg)`; back.style.opacity = 0; back.style.pointerEvents = "none";
      card.classList.add("open"); o.sfx(c.rarity); if (high >= 2) o.party(high);
      if (o.show) o.show(c);
      guide.textContent = i < 4 ? "カードをタップで次へ" : "カードをタップで結果へ";
      setTimeout(() => { card.onclick = () => (i < 4 ? reveal(list, i + 1) : finish(list)); }, 300);
    };
    back.onpointerdown = (e) => { from = [e.clientX, e.clientY]; far = 0; back.style.transition = "none"; back.setPointerCapture(e.pointerId); };
    back.onpointermove = (e) => {
      if (!from || opened) return;
      const dx = e.clientX - from[0], dy = e.clientY - from[1];
      far = Math.max(far, Math.hypot(dx, dy));
      back.style.transform = `translate(${dx}px,${dy}px)`;
      card.style.setProperty("--peek", Math.min(1, Math.hypot(dx, dy) / 60));
    };
    back.onpointerup = back.onpointercancel = (e) => {
      if (!from || opened) return;
      const dx = e.clientX - from[0], dy = e.clientY - from[1]; from = null;
      if (far < 8) return open(0, -120);
      if (Math.hypot(dx, dy) > card.clientWidth * 0.45) return open(dx, dy);
      back.style.transition = "transform .25s"; back.style.transform = ""; card.style.setProperty("--peek", 0);
    };
    back.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(0, -120); } };
    put(el("p", { class: "pk-count" }, `${i + 1} / 5`), card, guide);
  }
  function finish(list) {
    const best = list.reduce((a, c) => (order[c.rarity] > order[a.rarity] ? c : a));
    o.sfx("end"); o.party(order[best.rarity]);
    put(el("p", { class: "pk-guide" }, "今回のいちばん"), el("div", { class: "pk-best" }, face(best)), el("div", { class: "pk-grid" }, ...list.map((c) => face(c, true))), ...[].concat(o.done(best, list)));
  }
  choose();
}
return { start };
})();
