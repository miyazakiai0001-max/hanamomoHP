// 拡散ボタンと結果画像（名前は入れない）
window.Share = (() => {
"use strict";
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) k.startsWith("on") ? n.addEventListener(k.slice(2), v) : n.setAttribute(k, v);
  n.append(...kids.filter(Boolean));
  return n;
};
const TAG = "#爆アゲ運試し #大晦日 #年末年始 #お正月";
const load = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
function fit(g, text, y, size, color, max = 960) {
  do { g.font = `${size}px "Dela Gothic One", sans-serif`; size -= 4; } while (g.measureText(text).width > max && size > 24);
  g.lineWidth = 14; g.strokeStyle = "#000"; g.lineJoin = "round"; g.strokeText(text, 540, y); g.fillStyle = color; g.fillText(text, 540, y);
}
// ストーリー向けの縦長画像
async function card(title, sub, pic, url) {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1920;
  const g = c.getContext("2d"), colors = ["#ff2e93", "#3b0a7a", "#00c8ff", "#3b0a7a"];
  for (let i = 0; i < 40; i++) { g.fillStyle = colors[i % 4]; g.beginPath(); g.moveTo(540, 900); g.arc(540, 900, 1500, (i / 40) * Math.PI * 2, ((i + 1) / 40) * Math.PI * 2); g.fill(); }
  const [p] = await Promise.all([load(pic), document.fonts.load('80px "Dela Gothic One"').catch(() => {})]);
  g.textAlign = "center";
  fit(g, "爆アゲ運試し", 220, 120, "#fff200");
  if (p) { g.fillStyle = "#fff"; g.fillRect(150, 320, 780, 780); g.drawImage(p, 170, 340, 740, 740); }
  fit(g, title, 1300, 130, "#ff2e93");
  fit(g, sub, 1440, 58, "#fff");
  fit(g, "お前も引け！！", 1660, 90, "#00e5ff");
  fit(g, url.replace(/^https?:\/\//, "").replace(/\?.*$/, ""), 1780, 40, "#fff");
  return new Promise((ok) => c.toBlob(ok, "image/png"));
}
// o: text（拡散する文）, url, title, sub, pic（画像がないときは画像ボタンを出さない）
function row(o) {
  const msg = `${o.text}\n${TAG}`;
  const link = (cls, label, href) => el("a", { class: "sh " + cls, target: "_blank", rel: "noopener", href }, label);
  const copy = el("button", { type: "button", class: "sh copy", onclick: async () => { try { await navigator.clipboard.writeText(`${msg}\n${o.url}`); copy.textContent = "コピーした！"; } catch (e) { prompt("長押しでコピー", `${msg}\n${o.url}`); } } }, "文をコピー");
  const buttons = [
    link("ln", "LINE", "https://line.me/R/share?text=" + encodeURIComponent(`${msg}\n${o.url}`)),
    link("x", "X（旧Twitter）", "https://twitter.com/intent/tweet?text=" + encodeURIComponent(msg) + "&url=" + encodeURIComponent(o.url)),
    copy,
  ];
  if (navigator.share) buttons.push(el("button", { type: "button", class: "sh other", onclick: () => navigator.share({ text: msg, url: o.url }).catch(() => {}) }, "ほかのアプリ"));
  const out = el("div", { class: "shares" }, el("p", {}, "拡散しろ！！"), el("div", { class: "sh-grid" }, ...buttons));
  if (o.pic) {
    const make = el("button", { type: "button", class: "btn", onclick: async () => {
      make.disabled = true; make.textContent = "作ってる！！";
      const blob = await card(o.title, o.sub, o.pic, o.url);
      const file = new File([blob], "bakuage.png", { type: "image/png" }), src = URL.createObjectURL(blob);
      const send = navigator.canShare && navigator.canShare({ files: [file] }) && el("button", { type: "button", class: "btn", onclick: () => navigator.share({ files: [file], text: `${msg}\n${o.url}` }).catch(() => {}) }, "この画像をシェア");
      make.replaceWith(el("div", {}, ...[el("img", { class: "sh-img", src, alt: "結果の画像" }), send, el("a", { class: "btn sub", href: src, download: "bakuage.png" }, "画像を保存")].filter(Boolean)));
    } }, "ストーリー用の画像を作る");
    out.append(make);
  }
  return out;
}
return { row };
})();
