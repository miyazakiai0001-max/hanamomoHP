(() => {
"use strict";
// iPhone の消音モードでも鳴るようにする（対応していない端末では何もしない）
try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) { /* 古い端末 */ }
// 公開期間（日本時間）。変えるときはここだけ。
const OPEN = Date.parse("2027-01-01T00:00:00+09:00");
const CLOSE = Date.parse("2027-01-08T00:00:00+09:00"); // 1月7日（松の内）まで
const TEST = new URLSearchParams(location.search).has("test");

const TYPES = {
  o: { name: "おみくじ", img: "img/o.webp", act: "おみくじを引く" },
  u: { name: "新年の運勢", img: "img/u.webp", act: "運勢をひらく" },
  s: { name: "スクラッチ", img: "img/s.webp", act: "" },
  c: { name: "カード開封", img: "img/cards/n8.webp", act: "" },
};
const CARDS = [
  ["n1", "N", "柴の子", "まっすぐな目で、来年も元気。"],
  ["n2", "N", "白い子猫", "ふわっと良いことが寄ってくる。"],
  ["n3", "N", "ほおぶくろハム", "こつこつ貯まる一年。"],
  ["n5", "N", "子うさぎ", "ぴょんと一歩ふみ出せる。"],
  ["n4", "R", "どっしりゴリラ", "何があってもどっしり構えて吉。"],
  ["n6", "R", "もこもこプードル", "人に恵まれる一年。"],
  ["n7", "SR", "初日の出の柴", "出だしから追い風。"],
  ["n8", "SR", "金屏風の白猫", "金運がにっこりほほえむ。"],
  ["n9", "UR", "暁の王者ゴリラ", "今年はあなたが主役。勝負どころで必ず強い。"],
  ["n10", "N", "三毛の子猫", "小さな幸運が三つ重なる。"],
  ["n11", "N", "ふわふわポメ", "笑顔が伝わる一年。"],
  ["n12", "N", "おしゃべりインコ", "いい知らせが耳に入る。"],
  ["n15", "N", "ごきげんコーギー", "足どり軽く進める。"],
  ["n13", "R", "まんまるハリネズミ", "身を守る勘がさえる。"],
  ["n14", "R", "紅葉色のレッサーパンダ", "新しい楽しみが見つかる。"],
  ["n16", "SR", "白銀のふくろう", "苦労知らずの福が来る。"],
  ["n17", "SR", "昇り錦鯉", "努力がぐんと上向く。"],
  ["n18", "UR", "黄金の未神", "2027年の福をまるごと授かる。"],
];
// スクラッチに出る動物と、そろったときの運
const SYMBOLS = [
  ["n1", "柴犬", "仲間運", "心強い味方が増える一年。"],
  ["n2", "子猫", "恋愛運", "うれしい出来事が寄ってくる一年。"],
  ["n3", "ハムスター", "金運", "お得な話がぽんと舞い込む一年。"],
  ["n4", "ゴリラ", "勝負運", "ここぞで力が出る一年。"],
  ["n5", "うさぎ", "飛躍運", "大きく一歩跳べる一年。"],
  ["n6", "プードル", "癒やし運", "笑って過ごせる時間が増える一年。"],
  ["n10", "三毛猫", "招福運", "思わぬ所から福が来る一年。"],
  ["n11", "ポメラニアン", "笑顔運", "まわりが明るくなる一年。"],
  ["n12", "インコ", "会話運", "話すほど縁が広がる一年。"],
  ["n13", "ハリネズミ", "厄よけ運", "危ないことを上手によける一年。"],
  ["n14", "レッサーパンダ", "趣味運", "夢中になれるものに出会う一年。"],
  ["n17", "錦鯉", "出世運", "一段上へのぼる一年。"],
];
const RANKS = [["大大吉", 8], ["大吉", 34], ["中吉", 24], ["小吉", 16], ["吉", 14], ["末吉", 4]];
const POEMS = {
  大大吉: "初日さす　ひらく扉の　その先に　思いを超える　福の来たれり",
  大吉: "梅の香の　ほころぶ朝に　願いごと　笑う門より　かなひ始めん",
  中吉: "こつこつと　積みし日々こそ　若松の　枝を伸ばして　花となるらん",
  小吉: "さりげなき　ひと言そえる　優しさに　小さき福の　重なりてゆく",
  吉: "風凪ぎて　水面に映る　富士のごと　心しづかに　年を歩まん",
  末吉: "冬をへて　遅れて咲ける　花ほどに　香り深しと　待つぞ楽しき",
};
const WORDS = {
  大大吉: "最高の一年の幕開けです。思いきって踏み出すほど、福が追いかけてきます。",
  大吉: "願いがぐんと近づく年。笑顔でいる人のところに、福はやって来ます。",
  中吉: "続けてきたことが花ひらく年。あせらず、自分の歩幅で。",
  小吉: "小さな「うれしい」がたくさん見つかる年。まわりへの一言が運を呼びます。",
  吉: "穏やかで、あたたかい一年。大切な人との時間が力になります。",
  末吉: "後半にかけて運気が上がります。今まいた種が、秋にしっかり実ります。",
};
const WISH = ["思ったより早く叶う", "人の助けで叶う", "あきらめなければ叶う", "言葉にすると叶う", "楽しむほど叶う"];
const LOVE = ["素直なひと言が距離を縮める", "身近な人の良さに気づく", "笑い合える時間が増える", "自分から連絡すると吉", "新しい出会いの予感"];
const WORK = ["任されることが増える", "得意が認められる", "早めの準備が実を結ぶ", "相談すると道がひらく", "新しい挑戦が当たる"];
const COLOR = ["金色", "桜色", "紅色", "若草色", "空色", "藤色", "白", "山吹色"];
const ITEM = ["丸いキーホルダー", "新しいハンカチ", "温かいお茶", "手書きのメモ", "肉球の小物", "お気に入りの靴下", "小さな鏡", "みかん"];
const KIND = ["初日の出", "宝船", "若竹", "紅梅", "鶴", "福まねき猫"];

const $ = (s) => document.querySelector(s);
const app = $("#app");
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? n.addEventListener(k.slice(2), v) : n.setAttribute(k, v);
  n.append(...kids.filter((k) => k !== null && k !== false && k !== undefined));
  return n;
};
const show = (...kids) => { app.replaceChildren(...kids.filter(Boolean)); scrollTo(0, 0); };
const cleanName = (s) => String(s || "").replace(/[\u0000-\u001f\u007f\u202a-\u202e]/g, "").trim().slice(0, 12);
const store = {
  get: (k) => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* 保存できない端末では何もしない */ } },
};
const lineUrl = (text) => "https://line.me/R/share?text=" + encodeURIComponent(text);
const pageUrl = () => location.origin + location.pathname + (TEST ? "?test=1" : "");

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

// 画面を切り替えたら、予約した演出は止める
let timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const stopTimers = () => { timers.forEach(clearTimeout); timers = []; };

// ---------- 金箔と花火 ----------
const cv = $("#fx"), cx = cv.getContext("2d");
let parts = [], running = false, W = 0, H = 0;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
function size() { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); }
addEventListener("resize", size); size();
function add(p) { if (!still) { parts.push(p); if (!running) { running = true; requestAnimationFrame(tick); } } }
function foil(n, x, y) {
  for (let i = 0; i < n; i++) {
    const burst = x !== undefined;
    add({ k: 0, x: burst ? x : Math.random() * W, y: burst ? y : -20 - Math.random() * H * 0.7, vx: (Math.random() - 0.5) * (burst ? 7 : 1), vy: burst ? (Math.random() - 0.7) * 6 : 1 + Math.random() * 2, g: burst ? 0.18 : 0.008, life: burst ? 50 : 380, s: 3 + Math.random() * (burst ? 5 : 8), a: Math.random() * 7, w: 0.04 + Math.random() * 0.1 });
  }
}
function firework(x, y) {
  const hue = [44, 36, 352, 48, 330][Math.floor(Math.random() * 5)];
  for (let i = 0; i < 110; i++) {
    const a = Math.random() * Math.PI * 2, v = i % 3 ? 4.5 + Math.random() * 0.8 : Math.random() * 3.5;
    add({ k: 1, x, y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.045, life: 60 + Math.random() * 35, s: 1.8, hue });
  }
}
function tick() {
  cx.clearRect(0, 0, W, H);
  parts = parts.filter((p) => p.life-- > 0 && p.y < H + 30);
  for (const p of parts) {
    p.px = p.x - p.vx * 4; p.py = p.y - p.vy * 4;
    p.x += p.vx; p.y += p.vy; p.vy += p.g;
    cx.globalAlpha = Math.min(1, p.life / 40);
    if (p.k) {
      p.vx *= 0.96; p.vy *= 0.96;
      cx.strokeStyle = `hsl(${p.hue} 100% ${p.life % 7 < 2 ? 92 : 68}%)`; cx.lineWidth = p.s;
      cx.beginPath(); cx.moveTo(p.px, p.py); cx.lineTo(p.x, p.y); cx.stroke();
    } else {
      p.a += p.w; const t = Math.cos(p.a * 1.7);
      cx.fillStyle = `hsl(43 ${70 + 20 * t}% ${58 + 30 * t}%)`;
      cx.save(); cx.translate(p.x + Math.sin(p.a) * 6, p.y); cx.rotate(p.a * 0.6); cx.fillRect(-p.s / 2, -p.s / 2 * t, p.s, p.s * t + 0.8); cx.restore();
    }
  }
  cx.globalAlpha = 1;
  parts.length ? requestAnimationFrame(tick) : (running = false);
}
function celebrate(level) {
  foil(level > 1 ? 170 : 80);
  for (let i = 0; i < level * 2; i++) later(() => { firework(W * (0.15 + Math.random() * 0.7), H * (0.1 + Math.random() * 0.3)); boom(); }, 200 + i * 520);
}

// ---------- 音（琴・太鼓・鈴を合成） ----------
let ac;
function audio() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) { ac = null; } return ac; }
function koto(f, at = 0, vol = 0.32) {
  if (!audio()) return;
  const rate = ac.sampleRate, n = Math.round(rate / f), buf = ac.createBuffer(1, rate * 1.6, rate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = i < n ? Math.random() * 2 - 1 : 0.498 * (d[i - n] + d[i - n + 1]);
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; g.gain.value = vol; s.connect(g).connect(ac.destination); s.start(ac.currentTime + at);
}
function drum(at, from, to, len, vol) {
  if (!audio()) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
}
const boom = () => drum(0, 90, 38, 0.5, 0.25);
const rattle = (at) => { for (let i = 0; i < 4; i++) drum(at + i * 0.045, 1500 - i * 130, 500, 0.04, 0.12); };
const bgm = $("#bgm"), sound = $("#sound");
// クリック音。音声ファイルなので iPhone でも鳴りやすい（種類えらびは琴の音が鳴るので除く）
const click = new Audio("ura/se/select.wav"); click.preload = "auto";
document.addEventListener("click", (e) => {
  if (!e.target.closest("button, a, .pk-card, .pk-pack, .gift") || e.target.closest("[data-k]")) return;
  click.currentTime = 0; click.play().catch(() => {});
}, true);
function music() { bgm.volume = 0.7; bgm.currentTime = 0; bgm.play().catch(() => {}); sound.hidden = false; }
sound.onclick = () => { bgm.muted = !bgm.muted; sound.textContent = bgm.muted ? "音を出す" : "音を消す"; };
function fanfare() { drum(0, 160, 55, 0.6, 0.6); if (!bgm.paused) return; [293.7, 392, 440, 587.3, 659.3, 784, 880, 1174.7].forEach((f, i) => koto(f, 0.12 + i * 0.09)); }

// ---------- 開封ムービー ----------
function movie(done) {
  const box = $("#movie"), v = $("#video");
  let ended = false;
  const finish = () => { if (ended) return; ended = true; clearTimeout(guard); v.pause(); box.hidden = true; done(); };
  const guard = setTimeout(() => { if (v.currentTime === 0) finish(); }, 6000);
  stopMovie = () => { ended = true; clearTimeout(guard); v.pause(); box.hidden = true; };
  v.onended = finish; v.onerror = finish; $("#skip").onclick = finish;
  box.hidden = false;
  v.src = "img/open.mp4";
  v.muted = true;
  v.play().catch(finish);
}
let stopMovie = () => {};

// ---------- ほかの人へのシェア（名前は入れない） ----------
function shareBox(title, again) {
  const TAGS = "#大晦日 #年末年始 #お正月";
  const url = pageUrl(), text = "LINEで贈れる、おみくじ・スクラッチ・カード開封（無料）。大切な人にもどうぞ。";
  const link = (cls, label, href) => el("a", { class: cls, target: "_blank", rel: "noopener", href }, label);
  const copy = el("button", { type: "button", class: "cp", onclick: async () => { try { await navigator.clipboard.writeText(text + "\n" + TAGS + "\n" + url); copy.textContent = "コピーしました"; } catch (e) { prompt("長押しでコピーしてください", text + "\n" + url); } } }, "文章をコピー");
  return el("div", { class: "share" },
    el("p", {}, title),
    el("div", {},
      link("ln", "LINE", lineUrl(text + "\n" + url)),
      link("x", "X（旧Twitter）", "https://twitter.com/intent/tweet?text=" + encodeURIComponent(text + "\n" + TAGS) + "&url=" + encodeURIComponent(url)),
      copy,
      navigator.share && el("button", { type: "button", class: "ot", onclick: () => navigator.share({ text, url }).catch(() => {}) }, "ほかのアプリ")),
    again && el("button", { type: "button", class: "btn", onclick: again }, "別の人にも贈る"));
}

// 裏モードの入口（黒金ボタン）
const uraButton = () => el("a", { class: "ura", href: "ura/" + (TEST ? "?test=1" : "") }, el("small", {}, "押すと音と光がはじける"), el("b", {}, "裏ボタン", el("br"), "フィーバータイム"), el("small", {}, "爆運スロット・レアカード・福たたき ▶"));

// ---------- 贈る画面 ----------
let chosen = "o", draft = "";
// 元日より前は「年末の運試し」（すぐ開ける）も贈れる
let eve = Date.now() < OPEN;
const typeName = (k, isEve) => (isEve && k === "u" ? "来年の運勢" : TYPES[k].name);
function maker() {
  const early = Date.now() < OPEN, isEve = early && eve;
  const seed = Math.random().toString(36).slice(2, 8);
  const to = el("input", { class: "field", maxlength: "12", placeholder: "相手の下の名前（なくても送れます）", "aria-label": "相手の下の名前", autocomplete: "off" });
  const from = el("input", { class: "field", maxlength: "12", placeholder: "あなたの下の名前", "aria-label": "あなたの下の名前", autocomplete: "off" });
  to.value = draft;
  from.value = store.get("hm_from");
  from.hidden = !from.value;
  const names = () => [cleanName(to.value), cleanName(from.value)];
  const message = () => {
    const [n, f] = names();
    const p = new URLSearchParams({ t: chosen, r: seed });
    if (isEve) p.set("e", "1");
    if (n) p.set("n", n);
    if (f) p.set("f", f);
    const body = isEve ? `今年もありがとう。\n来年の運試し【${typeName(chosen, true)}】を贈ります。今すぐ開けられるよ（無料）。` : `あけましておめでとう。\n【${TYPES[chosen].name}】を贈ります。開けてみてね（無料）。`;
    return `${n ? n + "さんへ\n" : ""}${body}${f ? "\n" + f + "より" : ""}\n${pageUrl()}#${p}`;
  };
  const after = el("div", {});
  const sent = () => {
    after.replaceChildren(shareBox("送ったら、ほかの人にもシェア！", () => { draft = ""; maker(); }));
    later(() => after.scrollIntoView({ behavior: "smooth", block: "center" }), 300);
  };
  const send = el("a", { class: "btn line", target: "_blank", rel: "noopener", onclick: () => { store.set("hm_from", names()[1]); fanfare(); foil(70); sent(); } }, "LINEで無料で贈る");
  const refresh = () => send.setAttribute("href", lineUrl(message()));
  const tiles = Object.entries(TYPES).map(([k, t]) => el("button", { type: "button", "data-k": k, "aria-pressed": k === chosen, onclick: () => {
    chosen = k; tiles.forEach((b) => b.setAttribute("aria-pressed", b.dataset.k === k)); koto(k === "o" ? 587.3 : k === "u" ? 659.3 : 784); refresh();
  } }, el("img", { src: t.img, alt: "" }), typeName(k, isEve)));
  to.oninput = from.oninput = () => { draft = to.value; store.set("hm_from", cleanName(from.value)); refresh(); };
  refresh();
  const video = el("video", { src: "img/open.mp4#t=2", poster: "img/poster.jpg", muted: "", loop: "", playsinline: "", autoplay: "" });
  video.muted = true;
  const copy = el("button", { type: "button", onclick: async () => { try { await navigator.clipboard.writeText(message()); copy.textContent = "コピーしました"; sent(); } catch (e) { prompt("長押しでコピーしてください", message()); } } }, "文章をコピー");
  const addFrom = el("button", { type: "button", onclick: () => { from.hidden = false; addFrom.hidden = true; from.focus(); } }, "自分の名前を添える");
  addFrom.hidden = !from.hidden;
  show(
    el("header", {}, el("p", { class: "badge" }, "無料で送れる・登録不要"), el("h1", { class: "foil" }, isEve ? "年末の運試し" : "迎春の贈りもの"), el("p", { class: "sub" }, isEve ? "年が明ける前に、来年の運を引いてもらおう" : "今年の新年のあいさつは、遊べる贈りもので")),
    early && el("div", { class: "when", role: "group", "aria-label": "贈る時期" }, ...[[true, "年末の運試し", "今すぐ開ける"], [false, "お正月のあいさつ", "元日に開く"]].map(([v, label, note]) => el("button", { type: "button", "aria-pressed": v === eve, onclick: () => { eve = v; maker(); } }, label, el("small", {}, note)))),
    el("button", { type: "button", class: "stage", onclick: () => sample(names()) }, video, el("span", {}, "見本を見る（受け取る人の画面）")),
    uraButton(),
    el("div", {},
      el("p", { class: "rule" }, isEve ? "来年の運を試してもらおう" : "新年のあいさつをしよう"), el("div", { class: "tiles" }, ...tiles),
      to, from, send, after,
      el("p", { class: "cheer" }, "ひさしぶりの人にも、いつもの人にも。\n無料で、ひと押しで届きます。"),
      el("div", { class: "links" }, addFrom, copy),
      el("p", { class: "fine" }, (isEve ? "相手は今すぐ開けられます（1月7日まで）。" : "相手が開けられるのは 1月1日から7日まで。") + "名前は送るリンクの中にだけ入り、当サイトには保存されません。")),
    el("div", { class: "links" }, el("a", { href: "/newyear/" }, "お正月スタンプ特集へ")),
  );
  video.play().catch(() => {});
}

// ---------- 見本 ----------
function sample([n, f]) {
  history.pushState({ demo: true }, "", location.href);
  const bar = el("div", { id: "sample" }, "これは見本です（本番の結果は別）", el("button", { type: "button", onclick: () => history.back() }, "戻る"));
  document.body.append(bar);
  const p = new URLSearchParams({ t: chosen, n: n || "はるか", f: f || "ゆうき", r: "sample" });
  if (eve && Date.now() < OPEN) p.set("e", "1");
  receiver(p, true);
}

// ---------- 受け取る画面 ----------
function receiver(p, demo = false) {
  const type = TYPES[p.get("t")] ? p.get("t") : "o";
  const n = cleanName(p.get("n")), f = cleanName(p.get("f"));
  const r = rng([type, n, f, p.get("r") || ""].join("|"));
  const isEve = p.get("e") === "1";
  const who = n ? n + "さん" : "あなた";
  const head = () => el("header", {}, el("h1", { class: "foil name" }, n ? n + "さんへ" : isEve ? "年末の運試し" : "謹賀新年"), el("p", { class: "sub" }, (f ? f + "さんからの" : "") + (isEve ? "来年の運試しです" : f ? "贈りものです" : "新年の贈りものです")));
  const sendToo = () => el("div", {}, el("button", { type: "button", class: "btn", onclick: () => { chosen = type; eve = isEve; history.pushState(null, "", location.pathname + location.search); route(); } }, demo ? "この贈りものを無料で送る" : f ? "お返しを無料で贈る" : "わたしも無料で贈る"), !demo && uraButton());
  const invite = () => el("p", { class: "cheer" }, isEve ? (demo ? "大切な人にも、来年の運試しを。" : "あなたも、来年の運試しを贈ろう。") : demo ? "大切な人に、新年のあいさつをしませんか。" : "あなたも、新年のあいさつをしよう。");

  const now = Date.now();
  if (!demo && !TEST && now >= CLOSE) return show(head(), el("div", { class: "paper" }, el("h2", {}, "今年の受付は終了しました"), el("p", {}, "開けられるのは1月7日まででした。また来年お楽しみに。")), el("a", { class: "btn", href: "/newyear/" }, "お正月特集を見る"));
  if (!demo && !TEST && !isEve && now < OPEN) {
    const clock = el("p", { class: "kuji small" });
    const left = () => {
      const s = Math.ceil((OPEN - Date.now()) / 1000);
      if (s <= 0) return route();
      const d = Math.floor(s / 86400);
      clock.textContent = (d ? d + "日 " : "") + [Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].map((v) => String(v).padStart(2, "0")).join(":");
      later(left, 1000);
    };
    show(head(), gift(null), el("div", { class: "paper" }, el("h2", {}, "元日の0時にひらきます"), clock), el("button", { type: "button", class: "btn ghost", onclick: () => { chosen = type; eve = false; sample(["", ""]); } }, "それまで見本で楽しむ"));
    return left();
  }

  show(head(), gift(() => movie(play)), el("p", { class: "sub" }, "包みに触れてひらく（音が出ます）"));

  function gift(onopen) {
    const g = el("button", { type: "button", class: "gift", "aria-label": "贈りものをひらく" }, el("img", { src: "img/noshi.webp", alt: "" }), el("span", { class: "omote" }, isEve ? "運試" : "迎春"), el("span", { class: "atena" }, typeName(type, isEve)));
    if (onopen) g.onclick = () => {
      g.onclick = null; g.classList.add("opening"); music(); drum(0, 160, 55, 0.6, 0.5);
      const b = g.getBoundingClientRect(); foil(90, b.left + b.width / 2, b.top + b.height / 2);
      later(onopen, 850);
    };
    return g;
  }
  function result(level, main, text) {
    const share = !demo && f && el("a", { class: "btn line", target: "_blank", rel: "noopener", href: lineUrl(`${f}さん、ありがとう。\n${typeName(type, isEve)}の結果は「${text}」でした。\nあなたもどうぞ。\n${pageUrl()}`) }, "結果をLINEで知らせる");
    show(head(), main, el("div", {}, share, invite(), sendToo(), !demo && shareBox("ほかの人にもシェア！"), el("div", { class: "links" }, el("a", { href: "/newyear/" }, "お正月スタンプ特集へ"))));
    fanfare(); celebrate(level);
  }
  function play() {
    foil(60);
    if (type === "o") omikuji(); else if (type === "u") uranai(); else if (type === "c") pack(); else scratch();
  }
  function ritual(title, cls, ms, sound, done) {
    const tool = el("div", { class: "tool" }, el("img", { src: TYPES[type].img, alt: "" }));
    const go = el("button", { type: "button", class: "btn", onclick: () => { go.disabled = true; go.style.visibility = "hidden"; tool.classList.add(cls); sound(); later(done, ms); } }, TYPES[type].act);
    show(head(), el("p", { class: "rule" }, title), tool, go);
  }
  function omikuji() {
    ritual("願いを思い浮かべて", "shake", 2600, () => { for (let i = 0; i < 9; i++) rattle(i * 0.27); }, () => {
      const [rank] = weighted(r, RANKS, (x) => x[1]);
      result(rank.startsWith("大") ? 3 : 2, el("div", { class: "paper" },
        el("h2", {}, who + "の丁未おみくじ"), el("div", { class: "seal" }, "花桃", el("br"), "之印"),
        el("p", { class: "kuji" }, rank), el("p", { class: "poem" }, POEMS[rank].split("　").map((s, i) => s + (i === 2 ? "\n" : "　")).join("").trim()),
        el("dl", {}, el("dt", {}, "運勢"), el("dd", {}, WORDS[rank]), el("dt", {}, "願い事"), el("dd", {}, pick(r, WISH)), el("dt", {}, "恋愛"), el("dd", {}, pick(r, LOVE)), el("dt", {}, "仕事学業"), el("dd", {}, pick(r, WORK)), el("dt", {}, "福の色"), el("dd", {}, pick(r, COLOR)))), rank);
    });
  }
  function uranai() {
    ritual("扇をひらいて運勢をみる", "spin", 2800, () => [392, 440, 523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7].forEach((v, i) => koto(v, i * 0.28, 0.25)), () => {
      const kind = pick(r, KIND);
      const bar = (label) => { const v = 60 + Math.floor(r() * 41); return [el("dt", {}, label), el("dd", { class: "gauge", "aria-label": v + "点" }, el("i", { style: "width:" + v + "%" }))]; };
      result(3, el("div", { class: "paper" },
        el("h2", {}, who + "の2027年は"), el("p", { class: "kuji small" }, kind + "の相"),
        el("dl", {}, ...bar("総合運"), ...bar("金運"), ...bar("恋愛運"), ...bar("健康運"), ...bar("仕事運"),
          el("dt", {}, "開運の月"), el("dd", {}, 1 + Math.floor(r() * 12) + "月"), el("dt", {}, "福の色"), el("dd", {}, pick(r, COLOR)), el("dt", {}, "福の品"), el("dd", {}, pick(r, ITEM)), el("dt", {}, "ひと言"), el("dd", {}, pick(r, LOVE))),
        el("p", { class: "fine" }, "お正月のお楽しみ占いです")), kind + "の相");
    });
  }
  function pack() {
    const box = el("div", {});
    show(head(), box);
    Pack.start(box, {
      cards: CARDS, base: "img/cards/", seed: [n, f, p.get("r") || ""].join("|"), names: ["寿パック", "福パック", "夢パック"],
      alive: (node) => node.isConnected,
      sfx: (k) => {
        if (k === "tear") { rattle(0); drum(0.1, 160, 55, 0.5, 0.5); }
        else if (k === "UR") { fanfare(); [1174.7, 1318.5, 1568].forEach((v, i) => koto(v, 0.3 + i * 0.12)); }
        else if (k === "SR") [587.3, 784, 880, 1174.7].forEach((v, i) => koto(v, i * 0.09));
        else koto(k === "R" ? 784 : 587.3);
      },
      party: (level) => celebrate(Math.max(1, level)),
      done: (best) => {
        const share = !demo && f && el("a", { class: "btn line", target: "_blank", rel: "noopener", href: lineUrl(`${f}さん、ありがとう。\nカード開封で「${best.rarity} ${best.name}」が出ました。\nあなたもどうぞ。\n${pageUrl()}`) }, "結果をLINEで知らせる");
        return el("div", {}, ...[share, invite(), sendToo(), !demo && shareBox("ほかの人にもシェア！"), el("p", { class: "fine" }, "お楽しみ用のカードです。賞品や金銭はもらえません。")].filter(Boolean));
      },
    });
  }
  function scratch() {
    const cards = [1, 2, 3, 4, 5, 6].map((no) => el("button", { type: "button", "aria-label": no + "番の券を選ぶ", onclick: () => { koto(587.3); koto(880, 0.1); peel(no); } }, String(no)));
    show(head(), el("p", { class: "rule" }, "運試し 一枚だけ選んで"), el("div", { class: "deck silver" }, ...cards), el("p", { class: "sub" }, "同じ動物が三つそろえば大当たり"));
  }
  function peel(no) {
    // 券の中身はリンクと番号で決まる。当たりは約4割
    const q = rng([n, f, p.get("r") || "", no].join("|"));
    const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(q() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const win = q() < 0.4, order = shuffle([...SYMBOLS.keys()]);
    const cells = win
      ? shuffle([order[0], order[0], order[0], order[1], order[1], order[2], order[2], order[3], order[4]])
      : shuffle([order[0], order[0], order[1], order[1], order[2], order[2], order[3], order[4], order[5]]);
    const [, animal, luck, msg] = SYMBOLS[order[0]];
    const headline = win ? "大当たり" : "あと少し";
    const comment = win ? `${animal}が三つそろいました。${luck}が大当たり。${msg}` : "リーチ止まり。来年は自分の手でそろえる一年。小吉です。";
    const grid = el("div", { class: "grid" }, ...cells.map((k) => el("span", { class: win && k === order[0] ? "match" : "" }, el("img", { src: "img/cards/" + SYMBOLS[k][0] + ".webp", alt: SYMBOLS[k][1] }))));
    const verdict = el("div", { class: "verdict" }, el("b", {}, headline), el("p", {}, comment));
    const w = win ? 1 : 30;
    const cover = el("canvas", { "aria-label": "指でこすって削る" });
    const box = el("div", { class: "scratch silver" }, grid, cover);
    let done = false, down = false, last = null, sound = 0;
    const after = el("div", {});
    // 削っている間、画面が一緒に動かないようにする（枠の少し外に指が出ても止める）
    const zone = el("div", { class: "scratch-zone" }, box);
    for (const type of ["touchstart", "touchmove"]) zone.addEventListener(type, (e) => { if (!done && e.cancelable) e.preventDefault(); }, { passive: false });
    const reveal = () => {
      if (done) return; done = true; cover.style.opacity = 0; cover.style.pointerEvents = "none";
      const share = !demo && f && el("a", { class: "btn line", target: "_blank", rel: "noopener", href: lineUrl(`${f}さん、ありがとう。\nスクラッチは「${headline}${win ? " " + luck : ""}」でした。\nあなたもどうぞ。\n${pageUrl()}`) }, "結果をLINEで知らせる");
      box.classList.add("done"); zone.classList.add("done"); after.replaceChildren(...[verdict, share, invite(), sendToo(), !demo && shareBox("ほかの人にもシェア！")].filter(Boolean)); fanfare(); celebrate(w < 20 ? 3 : 2);
    };
    const all = el("button", { type: "button", onclick: reveal }, "一度にひらく");
    after.append(el("div", { class: "links" }, all));
    show(head(), el("p", { class: "rule" }, "銀を指でけずる"), zone, after, el("p", { class: "fine" }, "お楽しみ用です。実際の賞品や金銭はもらえません。"), el("div", { class: "tool mini" }, el("img", { src: TYPES.s.img, alt: "" })));
    const w0 = (cover.width = 600), h0 = (cover.height = 600), g = cover.getContext("2d");
    const grad = g.createLinearGradient(0, 0, w0, h0);
    ["#7d838c", "#e9edf2", "#a5acb6", "#ffffff", "#8b929c", "#cfd4db"].forEach((c, i) => grad.addColorStop(i / 5, c));
    g.fillStyle = grad; g.fillRect(0, 0, w0, h0);
    for (let i = 0; i < 2600; i++) { g.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,.55)" : "rgba(60,65,75,.25)"; g.fillRect(Math.random() * w0, Math.random() * h0, 3, 3); }
    g.strokeStyle = "rgba(70,76,88,.3)"; g.lineWidth = 2;
    for (let y = 40; y < h0 + 60; y += 34) for (let x = (y / 34) % 2 ? 0 : 40; x < w0 + 40; x += 80) for (const rad of [38, 26, 14]) { g.beginPath(); g.arc(x, y, rad, Math.PI, 0); g.stroke(); }
    // 削る目安の線（マスの区切りと、こする場所の点線）
    for (const [color, width] of [["rgba(60,66,78,.85)", 12], ["#fff", 4]]) {
      g.strokeStyle = color; g.lineWidth = width;
      for (const p of [200, 400]) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h0); g.moveTo(0, p); g.lineTo(w0, p); g.stroke(); }
    }
    g.strokeStyle = "rgba(60,66,78,.8)"; g.lineWidth = 5; g.setLineDash([14, 10]);
    for (let i = 0; i < 9; i++) g.strokeRect((i % 3) * 200 + 24, Math.floor(i / 3) * 200 + 24, 152, 152);
    g.setLineDash([]);
    g.fillStyle = "#3c424d"; g.textAlign = "center"; g.font = '46px "Yuji Syuku", serif';
    for (let i = 0; i < 9; i++) g.fillText("けずる", (i % 3) * 200 + 100, Math.floor(i / 3) * 200 + 116);
    g.globalCompositeOperation = "destination-out"; g.strokeStyle = "#000"; g.lineWidth = 100; g.lineCap = "round";
    const pos = (e) => { const b = cover.getBoundingClientRect(); return [(e.clientX - b.left) * w0 / b.width, (e.clientY - b.top) * h0 / b.height]; };
    const rub = (e) => {
      const [x, y] = pos(e); g.beginPath(); g.moveTo(...(last || [x, y])); g.lineTo(x + 0.1, y); g.stroke(); last = [x, y];
      foil(2, e.clientX, e.clientY);
      if (Date.now() - sound > 90) { sound = Date.now(); drum(0, 2400, 900, 0.03, 0.05); }
    };
    const check = () => { const d = g.getImageData(0, 0, w0, h0).data; let c = 0, t = 0; for (let i = 3; i < d.length; i += 64) { t++; if (d[i] === 0) c++; } if (c / t > 0.45) reveal(); };
    cover.onpointerdown = (e) => { down = true; last = null; cover.setPointerCapture(e.pointerId); rub(e); };
    cover.onpointermove = (e) => { if (down) rub(e); };
    cover.onpointerup = cover.onpointercancel = () => { down = false; check(); };
  }
}

// 受け取った画面から、最初の画面に戻るボタン
const home = el("button", { type: "button", id: "home", onclick: () => { history.pushState(null, "", location.pathname + location.search); route(); } }, "← 最初の画面に戻る");
home.hidden = true;
document.body.append(home);
function route() {
  stopTimers(); stopMovie(); parts = []; bgm.pause(); sound.hidden = true;
  $("#sample")?.remove();
  const p = new URLSearchParams(location.hash.slice(1));
  home.hidden = !p.get("t");
  p.get("t") ? receiver(p) : maker();
}
addEventListener("hashchange", route);
addEventListener("popstate", route);
route();
})();
