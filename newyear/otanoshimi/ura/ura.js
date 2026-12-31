(() => {
"use strict";
// 公開期間（日本時間）
const OPEN = Date.parse("2027-01-01T00:00:00+09:00");
const CLOSE = Date.parse("2027-01-08T00:00:00+09:00");
const TEST = new URLSearchParams(location.search).has("test");
const TAPS = 20;
const WORDS = ["脳汁", "優勝", "勝ち確", "え、まって", "きたぁぁ", "神", "エグい", "バイブス", "あけおめ！！", "ことよろ！！", "アツい", "止まらん"];
const RANKS = [
  ["超絶爆アゲ大大大吉", "今年の主人公はあなた。歩くだけでBGMが流れます。"],
  ["脳汁ドバドバ吉", "推しも単位も財布も、なんか全部うまくいく。"],
  ["バイブス限界突破吉", "テンションだけで1年乗り切れます。寝ろ。"],
  ["通知ゼロからの神吉", "静かだと思ったら、秋にまとめて良いことが来ます。"],
  ["課金せず爆運吉", "無料で引けたのが今年いちばんの幸運かもしれない。"],
  ["二度寝大勝利吉", "起きられなくても、なぜか間に合う一年。"],
  ["大草原不可避吉", "笑いすぎて腹筋が割れる予定です。"],
];
const MISSION = ["元日に水を飲む", "返してないLINEを1件返す", "親にあけおめと言う", "今日は早く寝る", "部屋の床を見える状態にする", "友達をひとり褒める"];

// 元日より前は「年末の運試し」（すぐ引ける）も送れる
let eve = Date.now() < OPEN;
const EVE_WORDS = WORDS.map((w) => ({ "あけおめ！！": "良いお年を！！", "ことよろ！！": "来年よろ！！" })[w] || w);
const EVE_MISSION = ["年越しそばを食べる", "返してないLINEを1件返す", "親に今年もありがとうと言う", "年内に一度は外の空気を吸う", "部屋の床を見える状態にする", "友達に良いお年をと言う"];
const CARDS = [
  ["u1", "N", "風圧MAX犬", "顔のパーツが全部うしろに下がった。"],
  ["u2", "N", "絶叫（あくび）", "本人はただ眠いだけです。"],
  ["u3", "N", "限界ほおぶくろ", "まだ入ると思っている。"],
  ["u8", "N", "無敵の笑顔アルパカ", "悩みがない顔の最高峰。"],
  ["u6", "R", "圧がすごい鳥", "既読スルーした人を見る目。"],
  ["u9", "R", "煽りラクダ", "「え、まだ宿題してないの？」"],
  ["u5", "SR", "液体ねこ", "容器の形に従う生き物。"],
  ["u4", "SR", "イケメンすぎるゴリラ", "目が合ったら好きになる。"],
  ["u7", "UR", "悟りカピバラ", "みかんが落ちない。心も落ちない。"],
  ["v1", "R", "DJパグ", "この曲、サビまで帰れません。"],
  ["v2", "R", "荒ぶるレッサー", "威嚇のつもりがダンスになった。"],
  ["v3", "N", "ドヤ鶏", "朝5時に起こした自覚はない。"],
  ["v4", "N", "寝癖ハリネズミ", "昨日の自分と別人。"],
  ["v5", "N", "白目柴", "通知を見た月曜の朝。"],
  ["v6", "SR", "圧迫面接アザラシ", "近い。とにかく近い。"],
  ["v7", "N", "熱唱ヤギ", "カラオケで譲らないタイプ。"],
  ["v8", "R", "えっ！？ミーアキャット", "提出日が今日だと知った顔。"],
  ["v9", "UR", "後光ナマケモノ", "何もしないで勝つ。究極形。"],
];
let game = "tap";
const $ = (s) => document.querySelector(s);
const app = $("#app"), bgm = $("#bgm"), mute = $("#mute");
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? n.addEventListener(k.slice(2), v) : n.setAttribute(k, v);
  n.append(...kids.filter(Boolean));
  return n;
};
const show = (...kids) => { app.replaceChildren(...kids.filter(Boolean)); scrollTo(0, 0); };
const clean = (s) => String(s || "").replace(/[\u0000-\u001f\u007f\u202a-\u202e]/g, "").trim().slice(0, 12);
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
const lineUrl = (t) => "https://line.me/R/share?text=" + encodeURIComponent(t);
const pageUrl = () => location.origin + location.pathname + (TEST ? "?test=1" : "");
const img = (n) => el("img", { src: n + ".webp", alt: "" });
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let calm = still, timers = [], lastFlash = 0;
const later = (f, ms) => timers.push(setTimeout(f, ms));

// 紙吹雪
const cv = $("#fx"), cx = cv.getContext("2d");
let parts = [], running = false;
function size() { cv.width = innerWidth; cv.height = innerHeight; }
addEventListener("resize", size); size();
function burst(x, y, n) {
  if (still) return;
  for (let i = 0; i < (calm ? n / 3 : n); i++) {
    const a = Math.random() * 7, v = 3 + Math.random() * 11;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, life: 80, s: 6 + Math.random() * 9, c: `hsl(${Math.random() * 360} 100% 60%)` });
  }
  if (!running) { running = true; requestAnimationFrame(tick); }
}
function tick() {
  cx.clearRect(0, 0, cv.width, cv.height);
  parts = parts.filter((p) => p.life-- > 0);
  for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += 0.35; p.vx *= 0.98; cx.fillStyle = p.c; cx.fillRect(p.x, p.y, p.s, p.s * 0.6); }
  parts.length ? requestAnimationFrame(tick) : (running = false);
}
// 光は1秒に2回まで（目への負担をおさえる）。「光ひかえめ」では光らせず、揺らさない
function flash(color) {
  const now = Date.now();
  if (calm || now - lastFlash < 500) return;
  lastFlash = now;
  const f = $("#flash"); f.style.background = color; f.classList.remove("on"); void f.offsetWidth; f.classList.add("on");
}
function shake() { if (calm) return; const b = document.body; b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); }
function float(cls, text, x, y) {
  const n = cls === "pop" ? img(text) : el("div", {}, text);
  n.className = cls; n.style.left = x + "px"; n.style.top = y + "px";
  document.body.append(n); setTimeout(() => n.remove(), 1100);
}
// 効果音
let ac;
function beep(f, len = 0.08, type = "square", vol = 0.08, to = f) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
  } catch (e) { /* 音が出せない端末 */ }
}
// ボタンを押すたびに鳴る音（クラブのノリ）
let stabs = 0;
function stab() {
  const root = [220, 262, 294, 330][stabs++ % 4];
  beep(150, 0.18, "sine", 0.5, 45);
  [1, 1.26, 1.5, 2].forEach((m, i) => beep(root * m, 0.16, "sawtooth", 0.07, root * m * (i === 3 ? 2 : 1.02)));
  beep(900, 0.22, "square", 0.05, 2600);
}
function hype() { if (bgm.paused) { bgm.volume = 0.6; bgm.play().catch(() => {}); } mute.hidden = false; }
document.addEventListener("click", (e) => {
  if (!e.target.closest(".btn, .when button, .sh, .pk-pack") || e.target.closest("#mute")) return;
  stab();
  if (e.target.closest(".when")) { hype(); burst(e.clientX, e.clientY, 40); }
}, true);
const dancers = () => el("div", { class: "dancers", "aria-hidden": "true" }, img("cat"), img("daruma"), img("dog"), img("mochi"));
mute.onclick = () => { bgm.muted = !bgm.muted; mute.textContent = bgm.muted ? "音を出す" : "音を消す"; };

let draft = "";
function maker() {
  const early = Date.now() < OPEN, isEve = early && eve;
  const name = el("input", { maxlength: "12", placeholder: "送る相手の名前（なしでもOK）", "aria-label": "相手の名前", autocomplete: "off" });
  name.value = draft;
  const seed = Math.random().toString(36).slice(2, 8);
  const send = el("a", { class: "btn line", target: "_blank", rel: "noopener" }, "LINEで爆アゲを送りつける");
  const refresh = () => {
    draft = name.value;
    const n = clean(name.value), p = new URLSearchParams({ r: seed }); if (game !== "tap") p.set("g", game === "pack" ? "p" : "d"); if (isEve) p.set("e", "1"); if (n) p.set("n", n);
    send.href = lineUrl(`${n ? n + "、" : ""}${isEve ? "今年もおつかれ！！\n来年の運試し爆アゲ版を送る（今すぐ引ける・無料・音量注意）" : "あけおめ！！\n爆アゲ年賀を送る（無料・音量注意）"}\n${pageUrl()}#${p}`);
  };
  name.oninput = refresh; refresh();
  show(
    el("p", { class: "small" }, "裏モード"),
    el("h1", {}, "ドパガキ", el("br"), "専用年賀"),
    dancers(),
    el("p", {}, "踊れ！叩け！開けろ！2027年の運を爆上げ"),
    el("div", { class: "when three" }, ...[["tap", "連打ガチャ"], ["pack", "やば動物パック"], ["dj", "爆踊りDJ"]].map(([v, label]) => el("button", { type: "button", "aria-pressed": String(v === game), onclick: () => { game = v; maker(); } }, label))),
    early && el("div", { class: "when" }, ...[[true, "年末の運試し（すぐ引ける）"], [false, "年賀（元日に解禁）"]].map(([v, label]) => el("button", { type: "button", "aria-pressed": String(v === eve), onclick: () => { eve = v; maker(); } }, label))),
    name, send,
    el("button", { type: "button", class: "btn sub", onclick: () => { history.pushState(null, "", location.href); gate(clean(name.value) || "はるか", "sample", true, isEve, game); } }, "先に自分で遊ぶ（見本）"),
    el("p", { class: "small" }, isEve ? "相手は今すぐ開けられます（1月7日まで）" : "相手が開けられるのは1月1日から7日まで"),
    Share.row({ text: "爆アゲ運試し、音量注意でやってみてwww", url: pageUrl() }),
    el("p", { class: "small" }, el("a", { href: "../", style: "color:#fff" }, "ふつうの年賀に戻る")),
  );
}

function gate(n, seed, demo, isEve = false, g = "tap") {
  const who = n ? n + "の" : "あなたの";
  const now = Date.now();
  if (!demo && !TEST && now >= CLOSE) return show(el("h1", {}, "閉店"), el("p", {}, "今年の爆アゲは終了しました"), el("a", { class: "btn", href: "../" }, "トップへ"));
  if (!demo && !TEST && !isEve && now < OPEN) {
    const clock = el("h1", {});
    const left = () => {
      const s = Math.ceil((OPEN - Date.now()) / 1000);
      if (s <= 0) return route();
      clock.textContent = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((v) => String(v).padStart(2, "0")).join(":");
      later(left, 1000);
    };
    show(el("p", {}, "まだ早い！！ 元日0時に解禁"), clock, el("div", { class: "pics" }, img("cat"), img("dog")), el("button", { type: "button", class: "btn", onclick: () => { history.pushState(null, "", location.href); clearAll(); gate("", "sample", true, false, g); } }, "がまんできないので見本で遊ぶ"));
    return left();
  }
  const start = (quiet) => { calm = quiet || still; bgm.currentTime = 0; bgm.volume = 0.8; bgm.play().catch(() => {}); mute.hidden = false; ({ pack: openPack, dj, tap: play })[g](n, seed, demo, isEve); };
  show(
    el("h1", {}, who, el("br"), isEve ? "来年の運試し" : "運を叩き出せ"),
    dancers(),
    el("p", {}, "大きい音が出ます。光と揺れの演出があります。"),
    el("button", { type: "button", class: "btn", onclick: () => start(false) }, "全開で開ける"),
    el("button", { type: "button", class: "btn sub", onclick: () => start(true) }, "光と揺れをひかえて開ける"),
  );
}

function openPack(n, seed, demo, isEve) {
  const box = el("div", {});
  show(el("h1", {}, "開けろ！！"), box);
  Pack.start(box, {
    cards: CARDS, base: "cards/", seed: n + "|" + seed, names: ["爆笑パック", "圧パック", "虚無パック"],
    alive: (node) => node.isConnected,
    sfx: (k) => {
      if (k === "tear") { beep(120, 0.5, "sawtooth", 0.12, 1400); shake(); }
      else if (k === "UR") { document.body.classList.add("hype"); float("cutin", "UR降臨！！！", 0, innerHeight * 0.34); beep(80, 1.2, "sawtooth", 0.14, 1600); }
      else if (k === "SR") { float("cutin", "激アツ！！", 0, innerHeight * 0.34); beep(300, 0.6, "square", 0.1, 1500); }
      else beep(k === "R" ? 900 : 500, 0.1, "square", 0.08, k === "R" ? 1500 : 700);
    },
    party: (level) => { flash("#fff200"); shake(); for (let i = 0; i < level * 2; i++) later(() => burst(innerWidth * Math.random(), innerHeight * 0.3, 50), i * 180); },
    done: (best) => [
      dancers(),
      !demo && el("a", { class: "btn line", target: "_blank", rel: "noopener", href: lineUrl(`やば動物パックで「${best.rarity} ${best.name}」引いたんだがwww\nお前も引け\n${pageUrl()}`) }, "結果を送り返して自慢する"),
      el("button", { type: "button", class: "btn", onclick: () => { eve = isEve; game = "pack"; stopAll(); history.pushState(null, "", location.pathname + location.search); route(); } }, demo ? "これを送りつける" : "別のやつに送りつける"),
      Share.row({ text: `やば動物パックで「${best.rarity} ${best.name}」引いたwww お前も引け`, url: pageUrl(), title: best.name, sub: `${best.rarity}カード獲得`, pic: "cards/" + best.img + ".webp" }),
      el("p", { class: "small" }, "ネタカードです。賞品や金銭はもらえません。"),
    ].filter(Boolean),
  });
}

function dj(n, seed, demo, isEve) {
  const NEED = 32, faces = ["cat", "dog", "daruma", "mochi", "cards/u4", "cards/u7"];
  const sounds = [
    () => beep(160, 0.2, "sine", 0.5, 40),
    () => beep(1800, 0.06, "square", 0.08, 300),
    () => beep(520, 0.22, "sawtooth", 0.12, 1560),
    () => [523, 659, 784].forEach((f) => beep(f, 0.18, "sawtooth", 0.08)),
    () => beep(90, 0.3, "sawtooth", 0.25, 60),
    () => beep(2400, 0.25, "square", 0.07, 700),
  ];
  let hits = 0;
  const floor = el("div", { class: "floor" }), bar = el("i", {}), note = el("p", {}, "パッドを叩いて仲間を呼べ！！");
  const pads = faces.map((face, i) => el("button", { type: "button", "aria-label": "パッド" + (i + 1), onpointerdown: (e) => { e.preventDefault(); tap(face, i, e); } }, img(face)));
  pads.forEach((p, i) => { p.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(faces[i], i, e); } }; });
  function tap(face, i, e) {
    if (hits >= NEED) return;
    hits++; sounds[i](); shake();
    const m = img(face); m.style.left = Math.random() * 78 + "%"; m.style.top = 15 + Math.random() * 55 + "%";
    floor.append(m); if (floor.children.length > 24) floor.firstChild.remove();
    bar.style.width = (hits / NEED) * 100 + "%"; note.textContent = `フロア熱量 ${Math.round((hits / NEED) * 100)}%`;
    if (e.clientX) burst(e.clientX, e.clientY, 18);
    if (hits % 4 === 0) float("word", rnd(isEve ? EVE_WORDS : WORDS), innerWidth * (0.3 + Math.random() * 0.4), innerHeight * (0.2 + Math.random() * 0.3));
    if (hits === NEED / 2) { document.body.classList.add("hype"); float("cutin", "ドロップ来るぞ！！", 0, innerHeight * 0.34); beep(200, 1, "sawtooth", 0.1, 1600); }
    if (hits === NEED) { note.textContent = "フロア爆発！！！！"; flash("#fff200"); float("cutin", "フロア爆発！！", 0, innerHeight * 0.34); later(() => jackpot(n, seed, demo, isEve), 1300); }
  }
  show(el("h1", {}, "爆踊りDJ"), floor, el("div", { class: "meter" }, bar), note, el("div", { class: "pads" }, ...pads));
}

function play(n, seed, demo, isEve) {
  let taps = 0, last = 0;
  const bar = el("i", {}), count = el("p", {}, "連打しろ！！ 0 / " + TAPS);
  const face = img("cat");
  const hit = el("button", { type: "button", id: "hit", "aria-label": "連打する" }, face);
  hit.onpointerdown = (e) => {
    e.preventDefault();
    if (taps >= TAPS || Date.now() - last < 40) return;
    last = Date.now(); taps++;
    const b = hit.getBoundingClientRect(), x = e.clientX || b.left + b.width / 2, y = e.clientY || b.top + b.height / 2;
    bar.style.width = (taps / TAPS) * 100 + "%"; count.textContent = `${taps} コンボ！！`;
    face.src = ["cat", "dog", "daruma", "mochi"][Math.floor(taps / 5) % 4] + ".webp";
    burst(x, y, 26); shake(); beep(220 + taps * 45, 0.09, "square", 0.07, 440 + taps * 60);
    if (taps % 2 === 0) float("word", rnd(isEve ? EVE_WORDS : WORDS), innerWidth * (0.3 + Math.random() * 0.4), innerHeight * (0.12 + Math.random() * 0.55));
    if (taps % 3 === 0) float("pop", rnd(["cat", "dog", "daruma", "mochi"]), Math.random() * innerWidth, innerHeight * 0.5);
    if (taps % 5 === 0) flash(rnd(["#fff200", "#00e5ff", "#ff2e93"]));
    if (taps === 10) { document.body.classList.add("hype"); float("cutin", "FEVER突入！！", 0, innerHeight * 0.34); beep(300, 0.6, "sawtooth", 0.1, 1200); }
    if (taps === TAPS) later(slot, 500);
  };
  hit.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") hit.onpointerdown(e); };
  show(el("h1", {}, "叩け！！"), hit, el("div", { class: "meter" }, bar), count);

  // 目押し風スロット。3回目は必ずそろう
  function slot() {
    const faces = ["cat", "dog", "daruma", "mochi"], goal = faces[hash(seed + n) % 4];
    const reels = [0, 1, 2].map((i) => { const m = img(faces[i]); return { m, k: i, on: true, box: el("div", { class: "reel" }, m) }; });
    let stopped = 0, ready = true;
    const note = el("p", { class: "note" }, "3回押して止めろ！！");
    const set = (reel, face) => { reel.m.src = face + ".webp"; };
    const spin = () => { reels.forEach((r) => { if (r.on) set(r, faces[++r.k % 4]); }); later(spin, calm ? 220 : 90); };
    const stop = (reel) => {
      reel.on = false; set(reel, goal); reel.box.classList.add("hit"); stopped++;
      beep(500 + stopped * 250, 0.18, "square", 0.12, 900 + stopped * 300); shake();
      const b = reel.box.getBoundingClientRect(); burst(b.x + b.width / 2, b.y + b.height / 2, 40);
    };
    const go = el("button", { type: "button", class: "btn", onclick: () => {
      if (!ready || stopped >= 3) return;
      if (stopped < 2) {
        stop(reels[stopped]);
        if (stopped === 2) { note.textContent = "リーチ！！！！"; float("cutin", "リーチ！！！", 0, innerHeight * 0.34); beep(120, 1.2, "sawtooth", 0.12, 900); }
        return;
      }
      ready = false; go.textContent = "たのむ……！！";
      later(() => { stop(reels[2]); note.textContent = "そろったぁぁぁ！！！"; flash("#fff200"); later(() => jackpot(n, seed, demo, isEve), 1100); }, 1400);
    } }, "止めろ！！");
    show(el("h1", {}, "そろえろ！！"), el("div", { class: "reels" }, ...reels.map((r) => r.box)), note, go);
    spin();
  }
}

// 大当たりムービー
  function jackpot(n, seed, demo, isEve) {
    const v = el("video", { src: "jackpot.mp4", playsinline: "" }); v.muted = true;
    let done = false;
    const end = () => { if (done) return; done = true; box.remove(); result(n, seed, demo, isEve); };
    const box = el("div", { id: "jack" }, v, el("img", { class: "side l", src: "cat.webp", alt: "" }), el("img", { class: "side r", src: "dog.webp", alt: "" }), el("p", { class: "banner" }, "大当たり！！"), el("button", { type: "button", onclick: end }, "スキップ"));
    document.body.append(box);
    v.onended = end; v.onerror = end; v.play().catch(end);
    later(end, 11000);
    for (let i = 0; i < 5; i++) later(() => { burst(innerWidth * Math.random(), innerHeight * 0.3, 50); beep(900 + i * 150, 0.1, "triangle", 0.08, 1800); }, 600 + i * 1200);
  }
  function result(n, seed, demo, isEve) {
    const h = hash(n + "|" + seed);
    const [rank, msg] = RANKS[h % RANKS.length];
    flash("#fff");
    const goalScore = 9000 + (h % 1000), score = el("p", { class: "score" }, "脳汁指数 0%");
    let step = 0;
    const roll = () => { step++; score.textContent = "脳汁指数 " + Math.round(goalScore * Math.min(1, step / 30)) + "%"; if (step < 30) { beep(600 + step * 30, 0.03, "square", 0.04); later(roll, 55); } };
    later(roll, 700);
    for (let i = 0; i < 6; i++) later(() => { burst(innerWidth * Math.random(), innerHeight * (0.15 + Math.random() * 0.4), 70); beep(1200 + i * 200, 0.12, "triangle", 0.1, 2400); }, i * 250);
    const again = el("button", { type: "button", class: "btn", onclick: () => { eve = isEve; stopAll(); history.pushState(null, "", location.pathname + location.search); route(); } }, demo ? "これを送りつける" : "別のやつに送りつける");
    const back = !demo && el("a", { class: "btn line", target: "_blank", rel: "noopener", href: lineUrl(`爆アゲ${isEve ? "運試し" : "年賀"}の結果「${rank}」だったんだが？\nお前も引け\n${pageUrl()}`) }, "結果を送り返して自慢する");
    show(
      dancers(),
      el("div", { class: "card" },
        el("p", {}, el("span", { class: "ur" }, "UR確定")),
        el("p", {}, (n ? n : "あなた") + "の2027年"),
        el("p", { class: "rank" }, rank), el("p", {}, msg),
        score,
        el("p", {}, "今日のミッション：" + (isEve ? EVE_MISSION : MISSION)[(h >>> 8) % MISSION.length])),
      back, again,
      Share.row({ text: `爆アゲ${isEve ? "運試し" : "年賀"}で「${rank}」出たwww お前も引け`, url: pageUrl(), title: rank, sub: `脳汁指数 ${goalScore}%`, pic: "cat.webp" }),
      el("p", { class: "small" }, "ネタ占いです。賞品や金銭はもらえません。"),
    );
  }

function stopAll() { bgm.pause(); mute.hidden = true; document.body.classList.remove("hype", "shake"); }
function clearAll() { timers.forEach(clearTimeout); timers = []; parts = []; $("#jack")?.remove(); stopAll(); }
function route() {
  clearAll();
  const p = new URLSearchParams(location.hash.slice(1));
  p.get("r") ? gate(clean(p.get("n")), p.get("r"), false, p.get("e") === "1", p.get("g") === "p" ? "pack" : p.get("g") === "d" ? "dj" : "tap") : maker();
}
addEventListener("popstate", route);
addEventListener("hashchange", route);
route();
})();
