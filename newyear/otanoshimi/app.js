(() => {
"use strict";
// 公開期間（日本時間）。変えるときはここだけ。
const OPEN = Date.parse("2027-01-01T00:00:00+09:00");
const CLOSE = Date.parse("2027-01-08T00:00:00+09:00"); // 1月7日（松の内）まで
const VIDEO = "img/open.mp4";
const TEST = new URLSearchParams(location.search).has("test");

const TYPES = {
  o: { icon: "⛩️", name: "おみくじ", verb: "おみくじを引く" },
  u: { icon: "🔮", name: "2027年占い", verb: "運勢を見る" },
  s: { icon: "✨", name: "福スクラッチ", verb: "スクラッチを削る" },
};
const RANKS = [["大大吉", 8], ["大吉", 34], ["中吉", 24], ["小吉", 16], ["吉", 14], ["末吉", 4]];
const WORDS = {
  大大吉: "最高の一年の幕開け！思いきって踏み出すほど、福が追いかけてきます。",
  大吉: "願いがぐんと近づく年。笑顔でいる人のところに、福はやって来ます。",
  中吉: "こつこつ続けたことが花ひらく年。あせらず、自分の歩幅で。",
  小吉: "小さな「うれしい」がたくさん見つかる年。まわりへの一言が運を呼びます。",
  吉: "穏やかで、あたたかい一年。大切な人との時間が力になります。",
  末吉: "後半にかけて運気が上昇。今まいた種が、秋にしっかり実ります。",
};
const WISH = ["思ったより早く叶う", "人の助けで叶う", "あきらめなければ叶う", "言葉にすると叶う", "楽しむほど叶う"];
const LOVE = ["素直な一言が距離を縮める", "いつもの人の良さに気づく", "笑い合える時間が増える", "連絡してみると吉", "新しい出会いの予感"];
const WORK = ["任されることが増える", "得意が認められる", "早めの準備が実を結ぶ", "相談すると道が開く", "新しい挑戦が当たる"];
const COLOR = ["金色", "桜色", "紅色", "若草色", "空色", "藤色", "白", "山吹色"];
const ITEM = ["丸いキーホルダー", "新しいハンカチ", "温かいお茶", "手書きのメモ", "肉球グッズ", "お気に入りの靴下", "小さな鏡", "みかん"];
const PRIZE = [
  ["🏆", "特等 福の神", "今年の運を総取り！何をしても追い風です。", 6],
  ["💰", "一等 金運", "思いがけない「お得」が舞い込む予感。", 18],
  ["💗", "二等 ご縁", "すてきなご縁がつながる一年。", 22],
  ["🌸", "三等 笑顔", "笑った数だけ幸せが増えます。", 26],
  ["🍀", "福引き 健康", "元気いっぱいで過ごせる一年。", 28],
];

const $ = (s) => document.querySelector(s);
const app = $("#app");
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? n.addEventListener(k.slice(2), v) : n.setAttribute(k, v);
  n.append(...kids.filter((k) => k !== null && k !== false));
  return n;
};
const show = (...kids) => { app.replaceChildren(...kids.filter(Boolean)); scrollTo(0, 0); };
const pets = () => el("img", { class: "pets", src: "img/pets.webp", alt: "トイプードルの子犬と子猫", onerror: (e) => e.target.remove() });
const cleanName = (s) => String(s || "").replace(/[\u0000-\u001f\u007f\u202a-\u202e]/g, "").trim().slice(0, 12);

// 同じリンクは何度開いても同じ結果になる乱数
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
const pick = (r, a) => a[Math.floor(r() * a.length)];
const weighted = (r, a, w) => { let x = r() * a.reduce((s, i) => s + w(i), 0); return a.find((i) => (x -= w(i)) < 0) || a[0]; };

// ---------- 花火と紙吹雪 ----------
const cv = $("#fx"), cx = cv.getContext("2d");
let parts = [], running = false;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
function size() { cv.width = innerWidth; cv.height = innerHeight; }
addEventListener("resize", size); size();
function add(p) { if (!still) { parts.push(p); if (!running) { running = true; requestAnimationFrame(tick); } } }
function confetti(n) {
  const c = ["#ffd966", "#fff3c4", "#e8384f", "#ffb7c5", "#d4a017"];
  for (let i = 0; i < n; i++) add({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.6, vx: Math.random() * 2 - 1, vy: 2 + Math.random() * 3, g: 0.01, life: 320, s: 5 + Math.random() * 7, a: Math.random() * 7, c: c[i % c.length], k: 0 });
}
function firework(x, y) {
  const c = ["#ffd966", "#ff7b8a", "#fff", "#9fe8ff", "#ffb347"][Math.floor(Math.random() * 5)];
  for (let i = 0; i < 70; i++) { const a = (i / 70) * Math.PI * 2, v = 2 + Math.random() * 4; add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.05, life: 55 + Math.random() * 25, s: 2.6, c, k: 1 }); }
}
function tick() {
  cx.clearRect(0, 0, cv.width, cv.height);
  parts = parts.filter((p) => p.life-- > 0 && p.y < cv.height + 30);
  for (const p of parts) {
    p.x += p.vx; p.y += p.vy; p.vy += p.g;
    cx.fillStyle = p.c; cx.globalAlpha = Math.min(1, p.life / 30);
    if (p.k) { p.vx *= 0.97; p.vy *= 0.97; cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, 7); cx.fill(); }
    else { p.a += 0.08; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2 * Math.abs(Math.cos(p.a * 2)) + 1); cx.restore(); }
  }
  cx.globalAlpha = 1;
  parts.length ? requestAnimationFrame(tick) : (running = false);
}
function celebrate(level) {
  confetti(level > 1 ? 180 : 90);
  for (let i = 0; i < level * 3; i++) setTimeout(() => firework(cv.width * (0.15 + Math.random() * 0.7), cv.height * (0.12 + Math.random() * 0.4)), i * 380);
}

// ---------- 音（お琴ふうの短い旋律） ----------
let ac;
function chime(notes, step = 0.12) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    ac.resume();
    notes.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * step;
      o.type = "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.75);
    });
  } catch (e) { /* 音が出せない端末では無音 */ }
}
const FANFARE = [587, 659, 784, 880, 1175, 1319, 1568];

// ---------- 開封ムービー ----------
function movie(done) {
  const box = $("#movie"), v = $("#video");
  let ended = false;
  const finish = () => { if (ended) return; ended = true; clearTimeout(guard); v.pause(); box.hidden = true; done(); };
  const guard = setTimeout(() => { if (v.currentTime === 0) finish(); }, 6000);
  v.onended = finish; v.onerror = finish; $("#skip").onclick = finish;
  box.hidden = false;
  v.src = VIDEO;
  v.play().catch(() => { v.muted = true; v.play().catch(finish); });
}

// ---------- 作る画面 ----------
function maker() {
  let type = "o";
  const btns = Object.entries(TYPES).map(([k, t]) => el("button", { type: "button", "aria-pressed": k === type, onclick: () => { type = k; btns.forEach((b, i) => b.setAttribute("aria-pressed", Object.keys(TYPES)[i] === k)); out.hidden = true; } }, el("span", {}, t.icon), t.name));
  const to = el("input", { id: "to", maxlength: "12", placeholder: "例：はるか", autocomplete: "off" });
  const from = el("input", { id: "from", maxlength: "12", placeholder: "例：ゆうき", autocomplete: "off" });
  const err = el("p", { class: "err", role: "alert" });
  const out = el("div", { hidden: "" });
  const make = () => {
    const t = cleanName(to.value), f = cleanName(from.value);
    if (!t && !f) { err.textContent = "どちらかの名前を入れてください"; return; }
    err.textContent = "";
    const p = new URLSearchParams({ t: type, r: Math.random().toString(36).slice(2, 8) });
    if (t) p.set("n", t);
    if (f) p.set("f", f);
    const url = location.origin + location.pathname + (TEST ? "?test=1" : "") + "#" + p;
    const text = `🎍お正月のお届けもの🎍\n${t ? t + "さんへ\n" : ""}${f ? f + "より\n" : ""}【${TYPES[type].name}】をタップして開けてね✨\n${url}`;
    const copy = el("button", { type: "button", class: "btn sub", onclick: async () => { try { await navigator.clipboard.writeText(text); copy.textContent = "コピーしました ✓"; } catch (e) { prompt("長押しでコピーしてください", text); } } }, "メッセージをコピー");
    out.replaceChildren(
      el("a", { class: "btn line pulse", href: "https://line.me/R/share?text=" + encodeURIComponent(text), target: "_blank", rel: "noopener" }, "LINEで送る"),
      copy,
      el("a", { class: "btn sub", href: url, target: "_blank" }, "どう見えるか確認する"),
    );
    out.hidden = false;
    celebrate(1); chime(FANFARE);
    out.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };
  to.oninput = from.oninput = () => { out.hidden = true; };
  show(
    el("h1", {}, "お正月", el("br"), "スペシャル"),
    el("p", { class: "lead" }, "下の名前を入れて、LINEで福を届けよう"),
    pets(),
    el("div", { class: "card" },
      el("h2", {}, "① 何を送る？"),
      el("div", { class: "types" }, ...btns),
      el("h2", {}, "② 名前を入れる"),
      el("label", { for: "to" }, "相手の下の名前 ", el("small", {}, "（片方だけでもOK）")), to,
      el("label", { for: "from" }, "あなたの下の名前"), from,
      err,
      el("button", { type: "button", class: "btn", onclick: make }, "③ お届けものを作る"),
      out,
      el("p", { class: "note" }, "開けられるのは2027年1月1日〜1月7日。名前は送るリンクの中にだけ入り、当サイトには保存されません。"),
    ),
    el("p", { class: "foot" }, el("a", { href: "/newyear/" }, "お正月スタンプ特集を見る ›")),
  );
}

// ---------- 受け取る画面 ----------
function receiver(p) {
  const type = TYPES[p.get("t")] ? p.get("t") : "o";
  const n = cleanName(p.get("n")), f = cleanName(p.get("f"));
  const r = rng([type, n, f, p.get("r") || ""].join("|"));
  const who = n ? n + "さん" : "あなた";
  const again = () => el("button", { type: "button", class: "btn", onclick: () => { history.pushState(null, "", location.pathname + location.search); route(); } }, "わたしも誰かに送る 🎁");
  const head = [n && el("h1", {}, n + "さんへ"), !n && el("h1", {}, "あけまして", el("br"), "おめでとう"), f && el("p", { class: "lead" }, f + "さんから お届けものです")];

  const now = Date.now();
  if (!TEST && now >= CLOSE) return show(...head, pets(), el("div", { class: "card" }, el("h2", {}, "今年のお正月企画は終了しました"), el("p", {}, "開けられるのは1月7日まででした。また来年お楽しみに！"), el("a", { class: "btn", href: "/newyear/" }, "お正月特集を見る")));
  if (!TEST && now < OPEN) {
    const clock = el("p", { class: "rank", style: "font-size:2.4rem" });
    const left = () => {
      const s = Math.ceil((OPEN - Date.now()) / 1000);
      if (s <= 0) return route();
      clock.textContent = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((v) => String(v).padStart(2, "0")).join(":");
      timer = setTimeout(left, 1000);
    };
    show(...head, pets(), el("div", { class: "card" }, el("h2", {}, "🔒 元日まで開けられません"), clock, el("p", {}, "1月1日 0:00 になったら開きます。お楽しみに！")));
    return left();
  }

  const open = el("button", { type: "button", class: "btn pulse", onclick: () => { chime([784, 1047]); movie(play); } }, "🎍 タップして開ける");
  show(...head, pets(), el("div", { class: "card" }, el("h2", {}, TYPES[type].icon + " " + TYPES[type].name), el("p", {}, "音が出ます。マナーモードの確認をどうぞ。"), open));

  function result(level, ...body) {
    show(...head, el("div", { class: "card pop" }, ...body), pets(), el("div", {}, again()), el("p", { class: "foot" }, el("a", { href: "/newyear/" }, "お正月スタンプ特集を見る ›")));
    celebrate(level); chime(FANFARE);
  }
  function play() {
    celebrate(1);
    if (type === "o") omikuji(); else if (type === "u") uranai(); else scratch();
  }
  function omikuji() {
    const tube = el("div", { class: "tube" }, "おみくじ");
    const go = el("button", { type: "button", class: "btn pulse", onclick: () => {
      go.disabled = true; go.textContent = "ガラガラ…"; tube.classList.add("shake");
      chime([220, 247, 220, 247, 220, 247, 220, 247], 0.2);
      setTimeout(() => { tube.classList.remove("shake"); tube.classList.add("out"); }, 1800);
      setTimeout(() => {
        const [rank] = weighted(r, RANKS, (x) => x[1]);
        result(rank.startsWith("大") ? 3 : 2,
          el("h2", {}, who + "の2027年"), el("p", { class: "rank big" }, rank), el("p", {}, WORDS[rank]),
          el("dl", {}, el("dt", {}, "願い事"), el("dd", {}, pick(r, WISH)), el("dt", {}, "恋愛"), el("dd", {}, pick(r, LOVE)), el("dt", {}, "仕事・学び"), el("dd", {}, pick(r, WORK)), el("dt", {}, "福の色"), el("dd", {}, pick(r, COLOR))));
      }, 2700);
    } }, TYPES.o.verb);
    show(...head, el("div", { class: "card" }, el("h2", {}, "心の中で願い事をしてね"), tube, el("p", { style: "height:30px" }), go));
  }
  function uranai() {
    const stars = () => { const s = weighted(r, [3, 4, 5], (v) => (v === 3 ? 2 : v === 4 ? 4 : 4)); return el("dd", { class: "star" }, "★".repeat(s) + "☆".repeat(5 - s)); };
    const type2 = pick(r, ["ひらめきの福ねこ", "みんなを照らす初日の出", "こつこつ実る稲穂", "しなやかな若竹", "幸せを運ぶ宝船", "凛と咲く梅の花"]);
    const month = 1 + Math.floor(r() * 12);
    const body = [el("h2", {}, who + "の2027年は"), el("p", { class: "rank big", style: "font-size:1.9rem" }, type2 + "タイプ"),
      el("dl", {}, el("dt", {}, "総合運"), stars(), el("dt", {}, "金運"), stars(), el("dt", {}, "恋愛運"), stars(), el("dt", {}, "健康運"), stars(), el("dt", {}, "仕事運"), stars(),
        el("dt", {}, "開運の月"), el("dd", {}, month + "月"), el("dt", {}, "福の色"), el("dd", {}, pick(r, COLOR)), el("dt", {}, "福アイテム"), el("dd", {}, pick(r, ITEM)), el("dt", {}, "ひとこと"), el("dd", {}, pick(r, LOVE))),
      el("p", { class: "note" }, "※お正月のお楽しみ占いです")];
    const wait = el("p", { class: "rank" }, "🔮");
    show(...head, el("div", { class: "card" }, el("h2", {}, who + "の運勢を占っています…"), wait));
    wait.classList.add("pulse");
    chime([523, 659, 784, 1047, 784, 1047, 1319], 0.3);
    setTimeout(() => result(3, ...body), 2600);
  }
  function scratch() {
    const [icon, name, msg, w] = weighted(r, PRIZE, (x) => x[3]);
    const cover = el("canvas", { "aria-label": "指でこすって削る" });
    const box = el("div", { class: "scratch" }, el("div", { class: "prize" }, el("i", {}, icon), el("b", {}, name), el("p", {}, msg)), cover);
    let done = false, down = false, last = null;
    const reveal = () => {
      if (done) return; done = true; cover.style.opacity = 0; cover.style.pointerEvents = "none"; skip.remove();
      box.after(again()); celebrate(w < 20 ? 3 : 2); chime(FANFARE);
    };
    const skip = el("button", { type: "button", class: "btn sub", onclick: reveal }, "一気に削る");
    show(...head, el("div", { class: "card" }, el("h2", {}, who + "の福を指で削ってね"), box, skip, el("p", { class: "note" }, "※お楽しみ用です。実際の賞品や金銭はもらえません。")), pets());
    const W = (cover.width = 400), H = (cover.height = 300), g = cover.getContext("2d");
    const grad = g.createLinearGradient(0, 0, W, H);
    ["#b8860b", "#ffe9a0", "#c99a1c", "#fff3c4", "#a87908"].forEach((c, i) => grad.addColorStop(i / 4, c));
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
    g.fillStyle = "#7d0b16"; g.textAlign = "center"; g.font = "bold 46px serif"; g.fillText("福", W / 2, H / 2 - 6); g.font = "bold 26px sans-serif"; g.fillText("ここを削ってね", W / 2, H / 2 + 46);
    g.globalCompositeOperation = "destination-out"; g.lineWidth = 56; g.lineCap = "round";
    const pos = (e) => { const b = cover.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
    const rub = (e) => { const [x, y] = pos(e); g.beginPath(); g.moveTo(...(last || [x, y])); g.lineTo(x + 0.1, y); g.stroke(); last = [x, y]; };
    const check = () => { const d = g.getImageData(0, 0, W, H).data; let c = 0, t = 0; for (let i = 3; i < d.length; i += 64) { t++; if (d[i] === 0) c++; } if (c / t > 0.45) reveal(); };
    cover.onpointerdown = (e) => { down = true; last = null; cover.setPointerCapture(e.pointerId); rub(e); };
    cover.onpointermove = (e) => { if (down) rub(e); };
    cover.onpointerup = cover.onpointercancel = () => { down = false; check(); };
  }
}

let timer;
function route() {
  clearTimeout(timer);
  const p = new URLSearchParams(location.hash.slice(1));
  p.get("t") ? receiver(p) : maker();
}
addEventListener("hashchange", route);
addEventListener("popstate", route);
route();
})();
