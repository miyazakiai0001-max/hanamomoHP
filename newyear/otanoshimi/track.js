// お正月企画の「開かれた・送った・共有した」回数を数える（名前などは送りません。管理画面で見ます）
(() => {
"use strict";
const ura = /\/ura\//.test(location.pathname);
if (new URLSearchParams(location.search).has("test") || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
const mode = ura ? "u" : "n";
const typeOf = (p) => (ura ? ({ p: "p", d: "d", s: "sc", l: "sl", m: "mg", r: "rd", w: "tw" }[p.get("g")] || "tap") : ({ o: "o", u: "u", s: "s", c: "c" }[p.get("t")] || "o"));
const send = (action, type) => {
  try { fetch("/api/ev", { method: "POST", headers: { "content-type": "application/json", "x-hm": "1" }, body: JSON.stringify({ e: mode + "." + action + "." + (type || "-") }), keepalive: true }).catch(() => {}); } catch (e) { /* 数えられなくても遊びには影響なし */ }
};
// 開かれた回数（同じタブで同じページは1回）
const open = () => {
  const p = new URLSearchParams(location.hash.slice(1));
  const got = ura ? p.has("r") : p.has("t");
  const key = "hm_ev:" + location.pathname + location.hash;
  try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, "1"); } catch (e) { /* ignore */ }
  send(got ? "recv" : "view", got ? typeOf(p) : "-");
};
addEventListener("hashchange", open);
open();
// 画面で選ばれている種類（受け取った画面ならリンクの中身）
const current = () => typeOf(new URLSearchParams(location.hash.slice(1)));
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("a, button");
  if (!b) return;
  if (b.closest(".share, .shares")) { if (b.matches(".ln, .x, .cp, .ot, .sh")) send("share", "-"); return; }
  const href = b.getAttribute("href") || "";
  if (href.startsWith("https://line.me/")) {
    let text = "";
    try { text = decodeURIComponent(href); } catch (err) { return; }
    const i = text.lastIndexOf("#");
    const p = new URLSearchParams(i < 0 ? "" : text.slice(i + 1));
    if (ura ? p.has("r") && p.get("r") !== "go" : p.has("t")) send("send", typeOf(p));
    else send("reply", current());
  } else if (b.textContent === "文章をコピー") {
    const t = document.querySelector('.tiles [aria-pressed="true"]');
    send("send", t ? t.dataset.k : "o");
  }
}, true);
})();
