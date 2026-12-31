(() => {
"use strict";
// iPhone の消音モードでも鳴るようにする（対応していない端末では何もしない）
try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) { /* 古い端末 */ }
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
  ["w7", "N", "チン待ちねこ", "※電源は切れています。", "あたためますか？"],
  ["w9", "N", "爆走こたつ", "出ないまま移動する技術。", "こたつから出ません"],
  ["x1", "N", "白目アルパカ", "今年の記憶がぜんぶ飛んだ。", "もう大晦日！？"],
  ["x4", "N", "パンかぶりコーギー", "本人はいたって真面目。", "寝坊しました"],
  ["x6", "N", "プリン号泣ブル", "3連プリンなら気絶してた。", "生きててよかった"],
  ["x9", "N", "寿司ラッコ", "今いちばん新鮮。", "俺がネタだ"],
  ["w4", "R", "ブチギレ社長", "「その資料、年内ね」への返事。", "今日31日やぞ！！"],
  ["w5", "R", "号泣グッジョブ", "今年いちばん沁みる「いいね」。", "お前はよくやった"],
  ["w8", "R", "バキバキ鶏", "正月太りと無縁の一年。", "朝5時？余裕"],
  ["x3", "R", "回転ペンギン", "氷の上より回れる。", "除夜の鐘でドロップ"],
  ["x7", "R", "VRパンダ", "現実に帰る予定はない。", "寝正月（激しめ）"],
  ["w1", "SR", "お年玉回収柴", "親戚の集まりで全部もらった顔。", "ごっつぁんです"],
  ["w3", "SR", "鮭ライダー", "宇宙に渋滞はない。", "初詣これで行く"],
  ["w6", "SSR", "花火DJカピバラ", "風呂上がりにこの仕上がり。", "湯冷めとか知らん"],
  ["x5", "SSR", "爆破アヒル", "振り返らないタイプ。", "宿題？知らんな"],
  ["w2", "UR", "覚醒ハム", "3分遅れただけで世界が終わる。", "エサ、まだ？？？"],
  ["x2", "UR", "正月の王", "今年は何もしなくていい権利。", "くるしゅうない"],
  ["x8", "LR", "未年の神", "2027年の主役。拝むと勝つ。", "全員、優勝"],
  ["y1", "N", "爆走ルンバ猫", "掃除はしていない。", "どいてどいてー！！"],
  ["y3", "N", "ピザ持ち逃げパグ", "返す気はゼロ。", "カロリーは来年から"],
  ["y4", "R", "マッチョ亀", "万年鍛えた結果。", "甲羅より腹筋"],
  ["y6", "R", "こたつの主", "一歩も出ないと決めた目。", "ここが実家だ"],
  ["y7", "R", "ヒヨコ番長", "後ろの圧がすごい。", "ついてこい"],
  ["y2", "SR", "DJ柴", "フロアは俺が回す。", "ぶち上げるワン"],
  ["y5", "SR", "飛行ハム", "回し車を卒業した。", "初日の出、先に行く"],
  ["y8", "SSR", "宇宙もちウサギ", "どこまで伸びるのか。", "伸びしろ、無限"],
  ["y9", "LR", "黄金の夢クジラ", "見た人の運は天井知らず。", "今年ぜんぶ叶う"],
  ["z1", "SSR", "札束シャワー猫", "お年玉の概念を超えた。", "金が降ってきた"],
  ["z2", "LR", "虹の柴神", "拝むだけで運が上がる顔。", "全部、叶えたる"],
  ["z3", "UR", "黄金龍ライダーハム", "小さいのに乗り物がでかい。", "出発進行！！"],
  ["z4", "SSR", "激熱ビームカピバラ", "温泉で何かに目覚めた。", "ビーム出た"],
  ["z5", "SSR", "王様パグ", "座っているだけで偉い。", "苦しゅうない、近う寄れ"],
  ["z6", "UR", "銀河爆走ペンギン", "飛べないとは言ってない。", "飛んだ！！！"],
  ["z7", "UR", "ダイヤゴリラ", "まぶしくて直視できない。", "ドラミングで開運"],
  ["z8", "LR", "不死鳥コケコッコー", "元日の朝を一人で呼べる。", "夜明けだああ！！"],
  ["z9", "SSR", "シャンパンアルパカ", "祝う理由は後で考える。", "今夜は祝勝会"],
];
// 曲。[ボタンの名前, ファイル]
const TRACKS = [["ユーロ爆走", "bgm_euro.mp3"], ["和太鼓ドロップ", "bgm_wa.mp3"], ["ガチャ8bit", "bgm_chip.mp3"], ["パリピEDM", "edm.mp3"], ["脳汁コンボ", "bgm_hard.mp3"]];
const FIRST = { tap: 0, pack: 2, dj: 1, sc: 1, sl: 4, mg: 4, rd: 4, tw: 4 };
const GCODE = { pack: "p", dj: "d", sc: "s", sl: "l", mg: "m", rd: "r", tw: "w" }; // リンクに入れる遊び方の記号
const GAME = Object.fromEntries(Object.entries(GCODE).map(([k, v]) => [v, k]));
// 遊び方の一覧 [記号, 名前, ひとこと, 絵, 目印]
const GAMES = [
  ["sl", "爆運スロット", "止めて3つそろえろ", "cards/z2", "NEW"],
  ["mg", "福たたき", "叩いてランキング1位", "cards/x4", "順位あり"],
  ["tw", "福つみタワー", "どこまで積める？", "dog", "順位あり"],
  ["rd", "10秒連打王", "指が燃えるまで叩け", "daruma", "順位あり"],
  ["pack", "ミームパック", "金と虹のレアを引け", "cards/z1", "レア"],
  ["sc", "10枚スクラッチ", "指で削って3つそろえ", "cards/y9", ""],
  ["tap", "連打ガチャ", "ひたすら連打！！", "daruma", ""],
  ["dj", "爆踊りDJ", "ボタンで踊らせろ", "dog", ""],
];
let song = null; // null = 遊び方のおすすめ曲
let game = "tap";
const $ = (s) => document.querySelector(s);
const app = $("#app"), bgm = $("#bgm"), mute = $("#mute"), next = $("#next");
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? n.addEventListener(k.slice(2), v) : n.setAttribute(k, v);
  n.append(...kids.filter(Boolean));
  return n;
};
const show = (...kids) => { app.replaceChildren(...kids.filter(Boolean)); $("#nav").hidden = false; scrollTo(0, 0); };
const clean = (s) => String(s || "").replace(/[\u0000-\u001f\u007f\u202a-\u202e]/g, "").trim().slice(0, 12);
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
const lineUrl = (t) => "https://line.me/R/share?text=" + encodeURIComponent(t);
const pageUrl = () => location.origin + location.pathname + (TEST ? "?test=1" : "");
const playUrl = () => pageUrl() + "#r=go" + (GCODE[game] ? "&g=" + GCODE[game] : ""); // 共有用：開くとすぐ裏モードで遊べる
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
// ボタンを押すたびに鳴る音。音声ファイルなので、iPhoneのマナーモードでも鳴りやすい
const SE = {};
for (const k of ["select", "send", "go", "hit", "sr", "ur", "reach", "atsu", "gold", "rainbow"]) { SE[k] = new Audio("se/" + k + ".wav"); SE[k].preload = "auto"; }
function stab(kind) { const a = SE[kind]; a.currentTime = 0; a.play().catch(() => {}); }
const nowSong = () => (song === null ? FIRST[game] : song);
function setSong(i, vol) {
  if (!bgm.src.endsWith(TRACKS[i][1])) bgm.src = TRACKS[i][1];
  bgm.volume = vol; bgm.play().catch(() => {});
  next.textContent = "曲：" + TRACKS[i][0] + " ▶▶";
}
function hype() { setSong(nowSong(), 0.4); mute.hidden = next.hidden = false; }
document.addEventListener("click", (e) => {
  // 専用の音があるもの（連打・DJ・券）は除いて、押せるものは全部鳴らす
  if (!e.target.closest("button, a, .pk-card, .pk-pack, #boom") || e.target.closest("#hit, .pads, .ticket, .moles, .smash")) return;
  const picked = e.target.closest(".when, .gmenu");
  stab(picked ? "select" : e.target.closest(".line, .sh") ? "send" : "go");
  if (picked) { hype(); burst(e.clientX, e.clientY, 40); }
}, true);
const dancers = () => el("div", { class: "dancers", "aria-hidden": "true" }, img("cat"), img("daruma"), img("dog"), img("mochi"));
next.onclick = () => { song = (nowSong() + 1) % TRACKS.length; setSong(song, bgm.volume || 0.8); if (app.querySelector(".songs")) redraw(); };

// レア度は6段階。上ほど出にくい（5枚目は R 以上が確定）
const RANK = { N: 0, R: 1, SR: 2, SSR: 3, UR: 4, LR: 5 };
const RATE = [["N", 68], ["R", 25], ["SR", 5.5], ["SSR", 1.1], ["UR", 0.3], ["LR", 0.1]];
const RATE_LAST = [["R", 80], ["SR", 14.5], ["SSR", 4], ["UR", 1.1], ["LR", 0.4]];
// 超レアの光り方：SSR・UR は金、LR は虹
const tierOf = (rarity) => (RANK[rarity] >= RANK.LR ? "rain" : RANK[rarity] >= RANK.SSR ? "gold" : "");

// カードが出た瞬間の全画面演出
function boom(c, rarity, caption) {
  $("#boom")?.remove();
  const lv = RANK[rarity], look = [0, 1, 2, 2, 3, 3][lv];
  const word = ["ドンッ！", "おっ！？", "激アツ！！", "超激アツ！！！", "神引き！！！", "神降臨！！！！"][lv];
  const tier = tierOf(rarity);
  stab(tier === "rain" ? "rainbow" : tier === "gold" ? "gold" : lv >= 2 ? "atsu" : "hit");
  const box = el("div", { id: "boom", class: "lv" + look + " " + rarity + (tier ? " " + tier : "") + (calm ? " calm" : "") },
    el("i", { class: "lines" }),
    look === 3 && !calm && el("p", { class: "wait" }, "……！？"),
    el("p", { class: "word1" }, word),
    el("img", { src: c, alt: "" }),
    el("p", { class: "word2" }, caption),
    el("p", { class: "tapskip" }, "タップで次へ"));
  const close = () => box.remove();
  // 出た直後の指の動きで閉じないように、少し待ってからタップを受け付ける
  setTimeout(() => (box.onclick = close), 450);
  setTimeout(close, [1300, 1600, 2400, 3600, 4600, 6500][lv]);
  // 金・虹は、上からメダルが降りそそぐ
  if (tier && !calm) for (let i = 0; i < (tier === "rain" ? 46 : 28); i++) box.append(el("b", { class: "coin", style: `left:${Math.random() * 100}%;animation-delay:${1 + Math.random() * 2.4}s` }));
  document.body.append(box);
  const wait = look === 3 && !calm ? 1000 : 0;
  later(() => { if (!box.isConnected) return; shake(); flash("#fff200"); for (let i = 0; i <= lv * 2; i++) later(() => burst(innerWidth * Math.random(), innerHeight * 0.35, 45), i * 130); }, wait + 80);
}

// どの画面からでも戻れるボタン
$("#back").onclick = () => { stopAll(); history.pushState(null, "", location.pathname + location.search); route(); };
mute.onclick = () => { bgm.muted = !bgm.muted; mute.textContent = bgm.muted ? "音を出す" : "音を消す"; };

let draft = "";
// 選び直しても画面の位置を変えない（一番上に戻ると、下のボタンまで行けない）
function redraw() { const y = scrollY; maker(); scrollTo(0, y); }
function maker() {
  const early = Date.now() < OPEN, isEve = early && eve;
  const name = el("input", { maxlength: "12", placeholder: "送る相手の名前（なしでもOK）", "aria-label": "相手の名前", autocomplete: "off" });
  name.value = draft;
  const seed = Math.random().toString(36).slice(2, 8);
  const send = el("a", { class: "btn line", target: "_blank", rel: "noopener" }, "LINEで爆アゲを送りつける");
  const refresh = () => {
    draft = name.value;
    const n = clean(name.value), p = new URLSearchParams({ r: seed }); if (game !== "tap") p.set("g", GCODE[game]); if (song !== null) p.set("m", song); if (isEve) p.set("e", "1"); if (n) p.set("n", n);
    send.href = lineUrl(`${n ? n + "、" : ""}${isEve ? "今年もおつかれ！！\n来年の運試し爆アゲ版を送る（今すぐ引ける・無料・音量注意）" : "あけおめ！！\n爆アゲ年賀を送る（無料・音量注意）"}\n${pageUrl()}#${p}`);
  };
  name.oninput = refresh; refresh();
  // 送ったあとは、シェアの枠を目立たせて見せる
  send.addEventListener("click", () => later(() => {
    const s = app.querySelector(".shares"); if (!s) return;
    s.firstChild.textContent = "送った？他の人にもシェアしろ！！"; s.classList.add("hot"); s.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 300));
  show(
    el("p", { class: "small" }, "裏モード"),
    el("h1", { class: "first" }, "ドパガキ", el("br"), "専用年賀"),
    el("div", { class: "pics" }, img("cat"), img("dog")),
    el("p", {}, "削れ！叩け！開けろ！踊れ！2027年の運を爆上げ"),
    el("h2", { class: "pick" }, "どれで遊ぶ？"),
    el("div", { class: "gmenu" }, ...GAMES.map(([v, label, desc, pic, tag]) => el("button", { type: "button", class: "g-" + v, "aria-pressed": String(v === game), onclick: () => { game = v; redraw(); app.querySelector(".btn.go").scrollIntoView({ behavior: "smooth", block: "center" }); } },
      tag && el("em", {}, tag), el("img", { src: pic + ".webp", alt: "" }), el("b", {}, label), el("small", {}, desc)))),
    el("button", { type: "button", class: "btn go", onclick: () => { history.pushState(null, "", location.href); gate(clean(name.value) || "はるか", "sample", true, isEve, game); } }, "▶ " + GAMES.find((g) => g[0] === game)[1] + "で遊ぶ！！"),
    early && el("div", { class: "when" }, ...[[true, "年末の運試し（すぐ引ける）"], [false, "年賀（元日に解禁）"]].map(([v, label]) => el("button", { type: "button", "aria-pressed": String(v === eve), onclick: () => { eve = v; redraw(); } }, label))),
    el("p", { class: "small" }, "曲をえらぶ（押すと流れる）"),
    el("div", { class: "when songs" }, ...TRACKS.map(([label], i) => el("button", { type: "button", "aria-pressed": String(i === nowSong()), onclick: () => { song = i; redraw(); hype(); } }, label))),
    name, send,
    el("p", { class: "small" }, isEve ? "相手は今すぐ開けられます（1月7日まで）" : "相手が開けられるのは1月1日から7日まで"),
    Share.row({ text: "爆アゲ運試し、音量注意でやってみてwww", url: playUrl() }),
    el("p", { class: "small" }, el("a", { href: "../", style: "color:#fff" }, "ふつうの年賀に戻る")),
  );
  $("#nav").hidden = true; // ゲーム一覧では戻るボタンはいらない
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
  const start = (quiet) => { calm = quiet || still; game = g; setSong(nowSong(), 0.8); bgm.currentTime = 0; mute.hidden = next.hidden = false; ({ sc: openScratch, pack: openPack, sl: slot, mg: mole, rd: renda, tw: tower, dj, tap: play })[g](n, seed, demo, isEve); };
  show(
    el("h1", {}, who, el("br"), isEve ? "来年の運試し" : "運を叩き出せ"),
    dancers(),
    el("p", {}, "大きい音が出ます。光と揺れの演出があります。"),
    el("button", { type: "button", class: "btn", onclick: () => start(false) }, "全開で開ける"),
    el("button", { type: "button", class: "btn sub", onclick: () => start(true) }, "光と揺れをひかえて開ける"),
  );
}

function openPack(n, seed, demo, isEve, round = 0) {
  const box = el("div", {});
  show(el("h1", {}, "開けろ！！"), box);
  Pack.start(box, {
    cards: CARDS, order: RANK, odds: [RATE, RATE_LAST], base: "cards/", seed: n + "|" + seed + (round ? "|" + round : ""), names: ["爆笑パック", "カオスパック", "神パック", "深夜テンション", "猛獣パック", "年越しパック"],
    faces: ["x4", "w4", "z2", "z4", "z7", "z1"], hint: (c) => tierOf(c.rarity),
    tease: (t) => { stab("reach"); float("cutin", t === "rain" ? "虹きた！？！？" : "金きた！！", 0, innerHeight * 0.34); document.body.classList.add("hype"); shake(); },
    show: (c) => boom("cards/" + c.img + ".webp", c.rarity, c.meme),
    alive: (node) => node.isConnected,
    sfx: (k) => {
      if (k === "tear") { beep(120, 0.5, "sawtooth", 0.12, 1400); shake(); }
      else if (RANK[k] >= RANK.SR) document.body.classList.add("hype");
    },
    party: (level) => { flash("#fff200"); shake(); for (let i = 0; i < level * 2; i++) later(() => burst(innerWidth * Math.random(), innerHeight * 0.3, 50), i * 180); },
    done: (best) => [
      dancers(),
      el("button", { type: "button", class: "btn", onclick: () => { stopAll(); setSong(nowSong(), 0.8); mute.hidden = next.hidden = false; openPack(n, seed, demo, isEve, round + 1); } }, "もう1パック開ける！！"),
      !demo && el("a", { class: "btn line", target: "_blank", rel: "noopener", href: lineUrl(`爆笑ミームパックで「${best.rarity} ${best.name}」引いたんだがwww\nお前も引け\n${playUrl()}`) }, "結果を送り返して自慢する"),
      el("button", { type: "button", class: "btn", onclick: () => { eve = isEve; game = "pack"; stopAll(); history.pushState(null, "", location.pathname + location.search); route(); } }, demo ? "これを送りつける" : "別のやつに送りつける"),
      Share.row({ text: `爆笑ミームパックで「${best.rarity} ${best.name}」引いたwww お前も引け`, url: playUrl(), title: best.name, sub: `${best.rarity}カード獲得`, pic: "cards/" + best.img + ".webp" }),
      el("p", { class: "small" }, "ネタカードです。賞品や金銭はもらえません。"),
    ].filter(Boolean),
  });
}

function dj(n, seed, demo, isEve) {
  const NEED = 32, faces = ["cat", "dog", "daruma", "mochi", "cards/w2", "cards/x5"];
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
        if (stopped === 2) { note.textContent = "リーチ！！！！"; float("cutin", "リーチ！！！", 0, innerHeight * 0.34); stab("reach"); }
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
  function jackpot(n, seed, demo, isEve, after) {
    const v = el("video", { src: "jackpot.mp4", playsinline: "" }); v.muted = true;
    let done = false;
    bgm.volume = 0.8;
    const end = () => { if (done) return; done = true; box.remove(); after ? after() : result(n, seed, demo, isEve); };
    const box = el("div", { id: "jack" }, v, el("img", { class: "side l", src: "cat.webp", alt: "" }), el("img", { class: "side r", src: "dog.webp", alt: "" }), el("p", { class: "banner" }, "大当たり！！"), el("button", { type: "button", onclick: end }, "スキップ"));
    document.body.append(box);
    v.onended = end; v.onerror = end; v.play().catch(end);
    later(end, 11000);
    for (let i = 0; i < 5; i++) later(() => { burst(innerWidth * Math.random(), innerHeight * 0.3, 50); beep(900 + i * 150, 0.1, "triangle", 0.08, 1800); }, 600 + i * 1200);
  }
  // 最後に出るカード（R以上）。同じリンクなら同じカードになる
  function lastCard(key) {
    let x = hash(key + "|rarity") % 100;
    const rarity = RATE_LAST.find((o) => (x -= o[1]) < 0)[0];
    const pool = CARDS.filter((c) => c[1] === rarity);
    return pool[hash(key + "|card") % pool.length];
  }
  function result(n, seed, demo, isEve) {
    const h = hash(n + "|" + seed);
    const [rank, msg] = RANKS[h % RANKS.length];
    const [pic, rarity, cardName, , meme] = lastCard(n + "|" + seed);
    boom("cards/" + pic + ".webp", rarity, meme);
    const goalScore = 9000 + (h % 1000), score = el("p", { class: "score" }, "脳汁指数 0%");
    let step = 0;
    const roll = () => { step++; score.textContent = "脳汁指数 " + Math.round(goalScore * Math.min(1, step / 30)) + "%"; if (step < 30) { beep(600 + step * 30, 0.03, "square", 0.04); later(roll, 55); } };
    later(roll, 700);
    for (let i = 0; i < 6; i++) later(() => { burst(innerWidth * Math.random(), innerHeight * (0.15 + Math.random() * 0.4), 70); beep(1200 + i * 200, 0.12, "triangle", 0.1, 2400); }, i * 250);
    const again = el("button", { type: "button", class: "btn", onclick: () => { eve = isEve; stopAll(); history.pushState(null, "", location.pathname + location.search); route(); } }, demo ? "これを送りつける" : "別のやつに送りつける");
    const back = !demo && el("a", { class: "btn line", target: "_blank", rel: "noopener", href: lineUrl(`爆アゲ${isEve ? "運試し" : "年賀"}の結果「${rank}」だったんだが？\nお前も引け\n${playUrl()}`) }, "結果を送り返して自慢する");
    show(
      dancers(),
      el("div", { class: "card" },
        el("p", {}, el("span", { class: "ur" }, rarity + "カード獲得")),
        el("img", { class: "got", src: "cards/" + pic + ".webp", alt: cardName }),
        el("p", {}, `${cardName}「${meme}」`),
        el("p", {}, (n ? n : "あなた") + "の2027年"),
        el("p", { class: "rank" }, rank), el("p", {}, msg),
        score,
        el("p", {}, "今日のミッション：" + (isEve ? EVE_MISSION : MISSION)[(h >>> 8) % MISSION.length])),
      back, again,
      Share.row({ text: `爆アゲ${isEve ? "運試し" : "年賀"}で「${rank}」出たwww お前も引け`, url: playUrl(), title: rank, sub: `${rarity}「${cardName}」`, pic: "cards/" + pic + ".webp" }),
      el("p", { class: "small" }, "ネタ占いです。賞品や金銭はもらえません。"),
    );
  }

// 結果画面の下に置く、送る・共有のまとまり（スロット・福たたき）
function tail(isEve, demo, text, pic) {
  return [
    !demo && el("a", { class: "btn line", target: "_blank", rel: "noopener", href: lineUrl(`${text}\nお前も引け\n${playUrl()}`) }, "結果を送り返して自慢する"),
    el("button", { type: "button", class: "btn sub", onclick: () => { eve = isEve; stopAll(); history.pushState(null, "", location.pathname + location.search); route(); } }, demo ? "これを送りつける" : "別のやつに送りつける"),
    Share.row({ text: text + " お前も引け", url: playUrl(), title: "爆アゲ", sub: text.slice(0, 18), pic }),
    el("p", { class: "small" }, "ネタのゲームです。賞品や金銭はもらえません。"),
  ].filter(Boolean);
}

// ---------- 爆運スロット ----------
function slot(n, seed, demo, isEve) {
  // [絵, 名前, そろったときのレア度]
  const SYM = [["z2", "虹の柴神", "LR"], ["z1", "金・札束猫", "UR"], ["z3", "金・黄金龍ハム", "UR"], ["x4", "パンコーギー", "SR"], ["x9", "寿司ラッコ", "SR"], ["w7", "レンジねこ", "SR"], ["y1", "ルンバ猫", "SR"]];
  let spins = 0, wins = 0;
  const pics = [0, 1, 2].map(() => el("img", { src: "cards/x4.webp", alt: "" }));
  const reels = pics.map((p) => el("div", { class: "reel" }, p));
  const note = el("p", { class: "note" }, "まわせ！！"), count = el("p", { class: "small" }), after = el("div", {});
  const btn = el("button", { type: "button", class: "btn stopbtn" }, "まわす！！");
  show(el("h1", {}, "爆運", el("br"), "スロット"), el("div", { class: "reels" }, ...reels), note, btn, count, after);
  let cur = [3, 3, 3], stopped = 3, goal = [], reach = false;
  const set = (i, s) => { cur[i] = s; pics[i].src = "cards/" + SYM[s][0] + ".webp"; };
  const roll = () => {
    if (!btn.isConnected || stopped >= 3) return;
    for (let i = stopped; i < 3; i++) if (!reach || i < 2) set(i, (cur[i] + 1) % SYM.length);
    later(roll, 85);
  };
  const decide = () => {
    const x = Math.random() * 100;
    const any = () => Math.floor(Math.random() * SYM.length);
    if (x < 1) return [0, 0, 0];
    if (x < 6) { const s = 1 + Math.floor(Math.random() * 2); return [s, s, s]; }
    if (x < 20) { const s = 3 + Math.floor(Math.random() * 4); return [s, s, s]; }
    const a = any();
    if (x < 45) return [a, a, (a + 1 + Math.floor(Math.random() * (SYM.length - 1))) % SYM.length]; // はずれリーチ
    const b = (a + 1 + Math.floor(Math.random() * (SYM.length - 1))) % SYM.length;
    return [a, b, any()];
  };
  const stop = () => {
    if (stopped >= 3) return;
    const i = stopped++;
    set(i, goal[i]); reels[i].classList.add("hit"); beep(500 + i * 250, 0.12, "square", 0.12); shake();
    if (i === 1 && goal[0] === goal[1]) {
      reach = true; btn.disabled = true; note.textContent = "リーチ！！！！";
      const rain = goal[0] === 0, gold = goal[0] === 1 || goal[0] === 2;
      stab("reach"); float("cutin", rain ? "虹リーチ！！！" : gold ? "金リーチ！！" : "リーチ！！！", 0, innerHeight * 0.34); document.body.classList.add("hype");
      reels[2].classList.add(rain ? "rain" : gold ? "gold" : "hot");
      // 最後の1個はじらして、ゆっくり止まる
      let k = 0;
      const tease = () => {
        if (!btn.isConnected) return;
        if (++k < 16) { set(2, (cur[2] + 1) % SYM.length); beep(200 + k * 70, 0.06, "square", 0.08); later(tease, 90 + k * 14); } else stop();
      };
      later(tease, 500);
    }
    if (stopped === 3) done();
  };
  const done = () => {
    const win = goal[0] === goal[1] && goal[1] === goal[2];
    spins++; if (win) wins++;
    count.textContent = `回転数 ${spins}回　大当たり ${wins}回`;
    btn.disabled = false; btn.textContent = "もう1回！！";
    if (!win) { note.textContent = reach ? "惜しい！！！もう1回！！" : MISS[Math.floor(Math.random() * MISS.length)]; beep(400, 0.4, "sawtooth", 0.08, 120); return; }
    const [pic, name, rarity] = SYM[goal[0]];
    note.textContent = "大当たりぃぃ！！！";
    later(() => { if (btn.isConnected) boom("cards/" + pic + ".webp", rarity, name + " そろい！！"); }, 450);
    after.replaceChildren(dancers(), ...tail(isEve, demo, `爆運スロットで「${name}」そろえたwww`, "cards/" + pic + ".webp"));
  };
  btn.onclick = () => {
    if (stopped < 3) { if (!reach) stop(); return; }
    goal = decide(); stopped = 0; reach = false; after.replaceChildren();
    reels.forEach((r) => (r.className = "reel")); document.body.classList.remove("hype");
    note.textContent = "タイミングよく止めろ！！"; btn.textContent = "止めろ！！"; stab("select");
    roll();
  };
}

// ---------- 福たたきのランキング ----------
const remember = { get: (k) => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* 保存できない端末 */ } } };
const rankApi = (g, body) => fetch("/api/rank?g=" + g, body ? { method: "POST", headers: { "content-type": "application/json", "x-hm": "1" }, body: JSON.stringify(body) } : {})
  .then((r) => r.json()).then((j) => (j.top ? j : Promise.reject(new Error(j.error || ""))));
function rankTable(top, me, unit) {
  if (!top.length) return el("p", {}, "まだ記録なし。1位を取るなら今！！");
  return el("ol", { class: "ranking" }, ...top.map((x, i) => el("li", { class: (i < 3 ? "top" + (i + 1) : "") + (me && x.n === me.n && x.s === me.s ? " me" : "") },
    el("i", {}, String(i + 1)), el("span", {}, x.n), el("b", {}, x.s + unit))));
}

// ランキング表と、記録を載せる入力欄
function ranking(game, unit = "点") {
  let top1 = null;
  const board = el("div", { class: "board" }, el("p", {}, "ランキングを読み込み中……")), slot = el("div", {});
  const showBoard = (top, me) => { top1 = top.length ? top[0].s : 0; board.replaceChildren(el("h2", {}, "ランキング TOP10"), rankTable(top, me, unit)); };
  rankApi(game).then((j) => { if (board.isConnected) showBoard(j.top); }).catch(() => board.replaceChildren(el("p", { class: "small" }, "ランキングは今は表示できません。")));
  const offer = (score) => {
    if (!score) return slot.replaceChildren();
    const name = el("input", { maxlength: "8", placeholder: "ニックネーム（8文字まで）", "aria-label": "ニックネーム", autocomplete: "off" });
    name.value = remember.get("hm_mole_name");
    const msg = el("p", { class: "small" }, "名前と記録はみんなに公開されます。本名は入れないでね。");
    const post = el("button", { type: "button", class: "btn post", onclick: () => {
      const n = clean(name.value).slice(0, 8);
      if (!n) { msg.textContent = "名前を入れてね！！"; return; }
      post.disabled = true; msg.textContent = "送信中……";
      rankApi(game, { n, s: score }).then((j) => {
        if (!board.isConnected) return;
        remember.set("hm_mole_name", n);
        showBoard(j.top, { n, s: score });
        msg.textContent = j.rank === 1 ? "全国1位！！！ハイスコア更新！！！" : j.rank ? `全国${j.rank}位にランクイン！！` : "TOP20まであと少し！！もう1回！！";
        post.hidden = name.hidden = true;
        if (j.rank === 1) { stab("rainbow"); flash("#fff"); float("cutin", "全国1位！！！", 0, innerHeight * 0.34); for (let i = 0; i < 10; i++) later(() => burst(innerWidth * Math.random(), innerHeight * 0.3, 60), i * 200); }
        else if (j.rank) stab("gold");
      }).catch((e) => { post.disabled = false; msg.textContent = e.message || "送れませんでした。もう一度押してね。"; });
    } }, "ランキングに載せる！！");
    slot.replaceChildren(el("div", { class: "entry" }, el("p", {}, `${score}${unit}を記録する？`), name, post, msg));
  };
  return { board, slot, offer, beats: (s) => top1 !== null && s > top1 };
}
const celebrate = (big) => { stab(big ? "gold" : "ur"); for (let i = 0; i < 5; i++) later(() => burst(innerWidth * Math.random(), innerHeight * 0.3, 60), i * 200); };

// ---------- 10秒連打王 ----------
function renda(n, seed, demo, isEve) {
  const SEC = 10;
  let count = 0, left = SEC, playing = false, best = Number(remember.get("hm_renda_best")) || 0;
  const num = el("p", { class: "bignum" }, "0"), info = el("p", { class: "note" }, "10秒で何回叩ける？"), after = el("div", {});
  const pad = el("button", { type: "button", class: "smash" }, el("img", { src: "daruma.webp", alt: "" }), el("span", {}, "叩け！！"));
  const rk = ranking("renda", "回");
  show(el("h1", {}, "10秒連打王"), info, num, pad, rk.slot, rk.board, after);
  const end = () => {
    playing = false; pad.classList.remove("playing"); pad.disabled = true;
    const record = count > best; best = Math.max(best, count); remember.set("hm_renda_best", String(best));
    info.textContent = rk.beats(count) ? `${count}回！！ ハイスコア更新！！` : `${count}回！！ ${count >= 100 ? "人間やめてる" : count >= 70 ? "指が光速" : count >= 45 ? "いい連打" : "本気出せ！！"}`;
    rk.offer(count); celebrate(count >= 70); document.body.classList.remove("hype");
    after.replaceChildren(dancers(), ...tail(isEve, demo, `10秒連打王で${count}回出たwww`, "daruma.webp"));
    later(() => { pad.disabled = false; pad.lastChild.textContent = record ? "自己ベスト！もう1回！！" : "もう1回！！"; }, 1200);
  };
  const tick = () => { if (!pad.isConnected) return; if (left <= 0) return end(); info.textContent = `のこり${left}秒！！`; left--; later(tick, 1000); };
  pad.onpointerdown = (e) => {
    e.preventDefault();
    if (pad.disabled) return;
    if (!playing) { playing = true; pad.classList.add("playing"); count = 0; left = SEC; after.replaceChildren(); rk.slot.replaceChildren(); pad.lastChild.textContent = "叩け叩け！！"; hype(); tick(); }
    count++; num.textContent = count;
    beep(250 + (count % 20) * 60, 0.05, "square", 0.1);
    if (count % 5 === 0) burst(e.clientX, e.clientY, 18);
    if (count % 10 === 0) { float("word", rnd(WORDS), innerWidth / 2, innerHeight * 0.3); shake(); }
    if (count === 40 || count === 70) { stab("atsu"); flash("#fff200"); document.body.classList.add("hype"); }
  };
}

// ---------- 福つみタワー ----------
function tower(n, seed, demo, isEve) {
  const W = 360, H = 460, BH = 34;
  const cv2 = el("canvas", { class: "tower", "aria-label": "タップで積む" });
  cv2.width = W; cv2.height = H;
  const g = cv2.getContext("2d"), info = el("p", { class: "note" }, "タップで積め！！ ぴったりで大量点"), after = el("div", {});
  const btn = el("button", { type: "button", class: "btn" }, "スタート！！");
  const rk = ranking("tower");
  show(el("h1", {}, "福つみタワー"), info, cv2, btn, rk.slot, rk.board, after);
  const top = new Image(); top.src = "dog.webp";
  let blocks, cur, score, perfect, playing = false, last = 0;
  const reset = () => { blocks = [{ x: 90, w: 180, h: 45 }]; score = 0; perfect = 0; next1(); };
  const next1 = () => { const p = blocks[blocks.length - 1]; cur = { x: 0, w: p.w, dir: 1, v: 150 + blocks.length * 9, h: (p.h + 27) % 360 }; };
  const draw = () => {
    g.clearRect(0, 0, W, H);
    const lift = Math.max(0, (blocks.length + 1) * BH - H * 0.7);
    const box = (b, i) => { const y = H - (i + 1) * BH + lift; if (y > H) return; g.fillStyle = `hsl(${b.h} 100% 58%)`; g.fillRect(b.x, y, b.w, BH - 3); g.lineWidth = 3; g.strokeStyle = "#000"; g.strokeRect(b.x, y, b.w, BH - 3); g.fillStyle = "rgba(255,255,255,.45)"; g.fillRect(b.x + 4, y + 4, Math.max(0, b.w - 8), 6); };
    blocks.forEach(box);
    if (playing) { box(cur, blocks.length); if (top.complete) g.drawImage(top, cur.x + cur.w / 2 - 28, H - (blocks.length + 1) * BH + lift - 54, 56, 56); }
  };
  const loop = (t) => {
    if (!playing || !cv2.isConnected) return;
    const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    cur.x += cur.dir * cur.v * dt;
    if (cur.x + cur.w > W) { cur.x = W - cur.w; cur.dir = -1; } else if (cur.x < 0) { cur.x = 0; cur.dir = 1; }
    draw(); requestAnimationFrame(loop);
  };
  const end = () => {
    playing = false; cv2.classList.remove("playing"); draw(); btn.hidden = false; btn.textContent = "もう1回！！"; document.body.classList.remove("hype");
    info.textContent = rk.beats(score) ? `${score}点！！ ハイスコア更新！！` : `${score}点！！ ${blocks.length - 1}段`;
    beep(500, 0.7, "sawtooth", 0.12, 60); shake();
    rk.offer(score); if (score >= 150) celebrate(true);
    after.replaceChildren(dancers(), ...tail(isEve, demo, `福つみタワーで${score}点（${blocks.length - 1}段）出たwww`, "dog.webp"));
  };
  cv2.onpointerdown = (e) => {
    e.preventDefault();
    if (!playing) return;
    const p = blocks[blocks.length - 1];
    let x = cur.x, w = cur.w;
    const off = x - p.x;
    if (Math.abs(off) <= 7) { // ぴったり
      perfect++; x = p.x; w = Math.min(180, w + (perfect % 3 === 0 ? 20 : 0)); score += 10 + Math.min(perfect, 10) * 5;
      beep(600 + perfect * 80, 0.18, "square", 0.14, 1600); flash("#fff"); float("word", perfect > 1 ? `ぴったり×${perfect}！！` : "ぴったり！！", W / 2, innerHeight * 0.28); burst(innerWidth / 2, e.clientY, 60);
      if (perfect === 3) { stab("atsu"); document.body.classList.add("hype"); }
      if (perfect === 6) { stab("rainbow"); float("cutin", "神タワー！！！", 0, innerHeight * 0.34); }
    } else {
      perfect = 0; const lo = Math.max(x, p.x), hi = Math.min(x + w, p.x + p.w);
      if (hi - lo <= 2) return end();
      x = lo; w = hi - lo; score += 10; beep(220 + blocks.length * 14, 0.1, "square", 0.12); shake();
    }
    blocks.push({ x, w, h: cur.h }); info.textContent = `${score}点　${blocks.length - 1}段`;
    if ((blocks.length - 1) % 10 === 0) { stab("gold"); burst(innerWidth / 2, innerHeight * 0.3, 90); }
    next1();
  };
  btn.onclick = () => { reset(); playing = true; cv2.classList.add("playing"); last = 0; btn.hidden = true; after.replaceChildren(); rk.slot.replaceChildren(); info.textContent = "タップで積め！！"; hype(); cv2.scrollIntoView({ block: "center" }); requestAnimationFrame(loop); };
  reset(); draw();
}

// ---------- 福たたき（20秒。コンボで点が増える） ----------
function mole(n, seed, demo, isEve) {
  const SEC = 20;
  let score = 0, combo = 0, max = 0, left = SEC, playing = false, best = Number(remember.get("hm_mole_best")) || 0;
  const holes = Array.from({ length: 9 }, () => el("button", { type: "button", class: "hole", "aria-label": "たたく" }));
  const grid = el("div", { class: "moles" }, ...holes);
  const info = el("p", { class: "note" }, "出てきたら叩け！！"), comboEl = el("p", { class: "combo" }), after = el("div", {});
  const btn = el("button", { type: "button", class: "btn" }, "スタート！！");
  const rk = ranking("mole");
  show(el("h1", {}, "福たたき"), el("p", { class: "small" }, "金は5点、虹は20点。続けて叩くとコンボ！"), info, comboEl, grid, btn, rk.slot, rk.board, after);
  const clear = (h) => { h.replaceChildren(); h.kind = null; h.className = "hole"; };
  const pop = () => {
    if (!playing || !grid.isConnected) return;
    const empty = holes.filter((h) => !h.kind);
    if (empty.length) {
      const h = rnd(empty), x = Math.random();
      h.kind = x < 0.03 ? "rain" : x < 0.13 ? "gold" : "n";
      h.className = "hole " + h.kind;
      h.append(img("cards/" + (h.kind === "rain" ? "z2" : h.kind === "gold" ? "z1" : rnd(["x1", "x4", "x6", "x9", "w7", "y3", "y7"]))));
      const mine = h.firstChild;
      later(() => { if (h.firstChild === mine) { clear(h); if (playing) { combo = 0; comboEl.textContent = ""; } } }, h.kind === "n" ? 1100 : 750);
    }
    later(pop, Math.max(230, 620 - (SEC - left) * 22));
  };
  holes.forEach((h) => (h.onpointerdown = (e) => {
    e.preventDefault();
    if (!playing || !h.kind) return;
    const kind = h.kind; combo++; max = Math.max(max, combo);
    const pt = (kind === "rain" ? 20 : kind === "gold" ? 5 : 1) * (1 + Math.floor(combo / 5));
    score += pt; h.kind = null; h.className = "hole bonk";
    later(() => { if (!h.kind) clear(h); }, 160);
    beep(Math.min(2000, 300 + combo * 60), 0.09, "square", 0.12);
    float("word", "+" + pt, e.clientX, e.clientY - 40); burst(e.clientX, e.clientY, kind === "n" ? 10 : 70);
    comboEl.textContent = combo >= 3 ? combo + "コンボ！！" : "";
    info.textContent = `${score}点　のこり${left}秒`;
    if (kind === "rain") { stab("rainbow"); flash("#fff"); shake(); float("cutin", "虹ゲット！！！", 0, innerHeight * 0.34); }
    else if (kind === "gold") { stab("gold"); shake(); }
    if (combo === 10 || combo === 20) { stab("atsu"); document.body.classList.add("hype"); }
  }));
  const tick = () => {
    if (!grid.isConnected) return;
    info.textContent = `${score}点　のこり${left}秒`;
    if (left-- > 0) return later(tick, 1000);
    playing = false; grid.classList.remove("playing"); holes.forEach(clear); comboEl.textContent = "";
    const rank = score >= 400 ? "神の手" : score >= 200 ? "爆アゲ名人" : score >= 70 ? "いい腕してる" : "まだ寝てる？";
    const record = score > best; best = Math.max(best, score); remember.set("hm_mole_best", String(best));
    info.textContent = `${score}点！！ ${rank}`;
    btn.hidden = false; btn.textContent = record ? "自己ベスト！もう1回！！" : `もう1回！！（ベスト${best}点）`;
    stab(score >= 200 ? "gold" : "ur"); for (let i = 0; i < 5; i++) later(() => burst(innerWidth * Math.random(), innerHeight * 0.3, 60), i * 200);
    if (rk.beats(score)) info.textContent = `${score}点！！ ハイスコア更新！！`;
    rk.offer(score);
    after.replaceChildren(dancers(), ...tail(isEve, demo, `福たたきで${score}点（最大${max}コンボ）出たwww`, "cards/x2.webp"));
  };
  btn.onclick = () => {
    score = combo = max = 0; left = SEC; playing = true; btn.hidden = true; after.replaceChildren(); rk.slot.replaceChildren(); document.body.classList.remove("hype");
    grid.classList.add("playing"); hype(); tick(); pop();
  };
}

// ---------- 10枚から選ぶドパガキスクラッチ ----------
// [確率%, 名前, レア度, そろうカード, ひとこと]
const PRIZES = [
  [4, "超絶大当たり", "LR", ["x8", "y9", "z2", "z8"], "今年の運、全部持ってった！！"],
  [12, "大当たり", "UR", ["w2", "x2", "z3", "z6", "z7"], "脳汁ドバドバ！！"],
  [24, "当たり", "SR", ["w1", "w3", "w6", "x5", "y2", "y5", "y8"], "ふつうに勝ち！！"],
];
const MISS = ["ハズレwww", "逆にすごい", "運をためてるだけ", "もう1枚いっとけ"];

function ticket(key) {
  let x = hash(key + "|prize") % 100;
  const prize = PRIZES.find((p) => (x -= p[0]) < 0) || null;
  let k = 0;
  const rand = (m) => hash(key + "|" + k++) % m;
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const win = prize && prize[3][rand(prize[3].length)];
  // はずれのマスは、同じ絵を2枚までにする（3枚そろうのは当たりの絵だけ）
  const rest = shuffle(CARDS.filter((c) => c[0] !== win && (c[1] === "N" || c[1] === "R")).flatMap((c) => [c[0], c[0]])).slice(0, prize ? 6 : 9);
  return { prize, win, cells: shuffle((win ? [win, win, win] : []).concat(rest)) };
}

function openScratch(n, seed, demo, isEve, used = []) {
  show(
    el("h1", {}, "1枚えらべ！！"),
    el("p", {}, "同じ絵が3つそろえば当たり"),
    el("div", { class: "tickets" }, ...Array.from({ length: 10 }, (_, i) => el("button", {
      type: "button", class: "ticket t" + (i % 5), ...(used.includes(i) ? { disabled: "" } : {}),
      onclick: () => { stab("select"); hype(); shake(); scratchOne(n, seed, demo, isEve, used.concat(i), i); },
    }, el("span", {}, used.includes(i) ? "削り済み" : "No." + (i + 1))))),
  );
}

function scratchOne(n, seed, demo, isEve, used, no) {
  const t = ticket(n + "|" + seed + "|" + no);
  const cells = t.cells.map((c) => el("span", {}, el("img", { src: "cards/" + c + ".webp", alt: "" })));
  const cover = el("canvas", { "aria-label": "指でこすって削る" });
  const box = el("div", { class: "uscratch" }, el("div", { class: "ugrid" }, ...cells), cover);
  const zone = el("div", { class: "uzone" }, box);
  const after = el("div", {});
  let done = false, down = false, last = null, sound = 0, checked = 0, reach = false;
  for (const type of ["touchstart", "touchmove"]) zone.addEventListener(type, (e) => { if (!done && e.cancelable) e.preventDefault(); }, { passive: false });
  const note = el("p", { class: "note" }, "指でゴシゴシ削れ！！");
  const all = el("button", { type: "button", class: "btn sub", onclick: () => finish() }, "一気にひらく");
  after.append(all);
  show(el("h1", {}, "削れ！！"), note, zone, after);

  const W = 600, g = ((cover.width = cover.height = W), cover.getContext("2d"));
  const grad = g.createLinearGradient(0, 0, W, W);
  ["#8b929c", "#ffffff", "#ff9ed2", "#fff6a8", "#9fe8ff", "#aab1bb"].forEach((c, i) => grad.addColorStop(i / 5, c));
  g.fillStyle = grad; g.fillRect(0, 0, W, W);
  for (const [color, width] of [["#14002b", 14], ["#fff200", 5]]) {
    g.strokeStyle = color; g.lineWidth = width;
    for (const p of [200, 400]) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, W); g.moveTo(0, p); g.lineTo(W, p); g.stroke(); }
  }
  g.strokeStyle = "#14002b"; g.lineWidth = 5; g.setLineDash([14, 10]);
  for (let i = 0; i < 9; i++) g.strokeRect((i % 3) * 200 + 24, Math.floor(i / 3) * 200 + 24, 152, 152);
  g.setLineDash([]); g.fillStyle = "#14002b"; g.textAlign = "center"; g.font = '48px "Dela Gothic One", sans-serif';
  for (let i = 0; i < 9; i++) g.fillText("削れ", (i % 3) * 200 + 100, Math.floor(i / 3) * 200 + 118);
  g.globalCompositeOperation = "destination-out"; g.strokeStyle = "#000"; g.lineWidth = 100; g.lineCap = "round";

  // マスごとの削れ具合を見て、2つそろったらリーチ、全部開いたら結果
  const check = () => {
    if (done) return;
    const d = g.getImageData(0, 0, W, W).data;
    const open = cells.map((_, i) => {
      let c = 0, all = 0;
      for (let y = Math.floor(i / 3) * 200 + 30; y < Math.floor(i / 3) * 200 + 170; y += 10)
        for (let x = (i % 3) * 200 + 30; x < (i % 3) * 200 + 170; x += 10) { all++; if (d[(y * W + x) * 4 + 3] === 0) c++; }
      return c / all > 0.45;
    });
    const count = {};
    open.forEach((o, i) => { if (o) count[t.cells[i]] = (count[t.cells[i]] || 0) + 1; });
    const total = open.filter(Boolean).length;
    if (!reach && total < 8 && Object.values(count).includes(2)) {
      reach = true; note.textContent = "リーチ！！！！"; document.body.classList.add("hype");
      float("cutin", "リーチ！！！", 0, innerHeight * 0.34); stab("reach"); shake();
    }
    if (total >= 8 || (t.win && count[t.win] === 3)) finish();
  };
  const rub = (e) => {
    const b = cover.getBoundingClientRect(), x = (e.clientX - b.left) * W / b.width, y = (e.clientY - b.top) * W / b.height;
    g.beginPath(); g.moveTo(...(last || [x, y])); g.lineTo(x + 0.1, y); g.stroke(); last = [x, y];
    burst(e.clientX, e.clientY, 3);
    if (Date.now() - sound > 90) { sound = Date.now(); beep(300 + Math.random() * 600, 0.05, "square", 0.04); }
    if (Date.now() - checked > 150) { checked = Date.now(); check(); }
  };
  cover.onpointerdown = (e) => { down = true; last = null; cover.setPointerCapture(e.pointerId); rub(e); };
  cover.onpointermove = (e) => { if (down) rub(e); };
  cover.onpointerup = cover.onpointercancel = () => { down = false; check(); };

  function finish() {
    if (done) return; done = true;
    cover.style.opacity = 0; cover.style.pointerEvents = "none"; zone.classList.add("done"); all.remove();
    const p = t.prize;
    if (p) cells.forEach((c, i) => c.classList.add(t.cells[i] === t.win ? "match" : "dim"));
    const name = p ? p[1] : MISS[hash(n + seed + no) % MISS.length];
    note.textContent = p ? "そろったぁぁぁ！！！" : "そろわず……！！";
    const result = () => {
      if (!box.isConnected) return;
      after.replaceChildren(...[
        el("p", { class: "uresult" + (p ? " win" : "") }, name),
        p && el("p", {}, p[4]),
        p && dancers(),
        p && !demo && el("a", { class: "btn line", target: "_blank", rel: "noopener", href: lineUrl(`爆アゲスクラッチで「${name}」出たんだがwww\nお前も引け\n${playUrl()}`) }, "結果を送り返して自慢する"),
        used.length < 10 && el("button", { type: "button", class: "btn", onclick: () => openScratch(n, seed, demo, isEve, used) }, `別の券を削る（あと${10 - used.length}枚）`),
        el("button", { type: "button", class: "btn sub", onclick: () => { eve = isEve; game = "sc"; stopAll(); history.pushState(null, "", location.pathname + location.search); route(); } }, demo ? "これを送りつける" : "別のやつに送りつける"),
        p && Share.row({ text: `爆アゲスクラッチで「${name}」出たwww お前も引け`, url: playUrl(), title: name, sub: p[2] + "級", pic: "cards/" + t.win + ".webp" }),
        el("p", { class: "small" }, "ネタのくじです。賞品や金銭はもらえません。"),
      ].filter(Boolean));
      if (p) for (let i = 0; i < 6; i++) later(() => burst(innerWidth * Math.random(), innerHeight * 0.3, 60), i * 220);
    };
    if (!p) { beep(400, 0.8, "sawtooth", 0.1, 90); shake(); later(result, 600); return; }
    // そろったマスを見せてから豪華演出。大当たり以上は爆踊りムービーも流す
    flash("#fff200"); shake(); stab("atsu");
    for (let i = 0; i < 5; i++) later(() => burst(innerWidth * Math.random(), innerHeight * 0.35, 60), i * 160);
    const show1 = () => { boom("cards/" + t.win + ".webp", p[2], name + "！！"); result(); };
    later(() => { if (box.isConnected) p[2] === "SR" ? show1() : jackpot(n, seed, demo, isEve, show1); }, 1100);
  }
}

function stopAll() { bgm.pause(); mute.hidden = next.hidden = true; $("#boom")?.remove(); document.body.classList.remove("hype", "shake"); }
function clearAll() { timers.forEach(clearTimeout); timers = []; parts = []; $("#jack")?.remove(); stopAll(); }
function route() {
  clearAll();
  const p = new URLSearchParams(location.hash.slice(1));
  if (p.get("m") !== null && TRACKS[+p.get("m")]) song = +p.get("m");
  p.get("r") ? gate(clean(p.get("n")), p.get("r") === "go" ? Math.random().toString(36).slice(2, 8) : p.get("r"), false, p.get("e") === "1" || (p.get("r") === "go" && Date.now() < OPEN), GAME[p.get("g")] || "tap") : maker();
}
addEventListener("popstate", route);
addEventListener("hashchange", route);
route();
})();
