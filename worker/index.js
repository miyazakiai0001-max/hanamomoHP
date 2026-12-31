// hanamomo ブログ：記事の表示（サーバー側で完成したHTMLを返す＝検索エンジンに読まれやすい）と、管理画面API。
// 記事・画像は Cloudflare KV（バインド名 BLOG）に保存。パスワードはシークレット ADMIN_PASSWORD。
import { HEADER, FOOTER, CSSV } from "./layout.js";
import { ADMIN_HTML } from "./admin.js";
import { SEED, STICKERS, ITEMS } from "./seed.js";

const SITE = "https://hanamomo-pets.com";
const PAGE = 12;
const SESSION_DAYS = 365;
const RESERVED = ["page", "tag", "img", "feed.xml", "latest.json"];
const DEFAULT_IMG = SITE + "/images/hero.webp";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const html = (b, status = 200, h = {}) => new Response(b, { status, headers: { "content-type": "text/html; charset=utf-8", ...h } });
const json = (o, status = 200, h = {}) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...h } });

// ---------- 日付（日本時間） ----------
const jst = (iso) => new Date(new Date(iso).getTime() + 9 * 3600e3);
const fmtDate = (iso) => { const d = jst(iso); return `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日`; };
const ymd = (iso) => { const d = jst(iso); return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`; };

// ---------- 本文（かんたん記法）→ HTML ----------
function inline(t) {
  let s = esc(t);
  s = s.replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)/g, (m, a, u) => `<a href="${u}"${u.startsWith("/") ? "" : ' rel="noopener" target="_blank"'}>${a}</a>`);
  s = s.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  return s;
}
function stickerCard(id) {
  const k = STICKERS[id];
  const u = `https://store.line.me/stickershop/product/${id}/ja`;
  const title = k ? k.t : "LINEスタンプ";
  const img = k ? k.img : `/images/all/${id}.webp`;
  return `<a class="stk" href="${u}" target="_blank" rel="noopener"><img src="${img}" alt="${esc(title)}（LINEスタンプ）" width="240" height="240" loading="lazy"><b>${esc(title)}</b>${k && k.d ? `<span>${esc(k.d)}</span>` : ""}<em>LINE STOREで見る ›</em></a>`;
}
// 商品カード（アフィリエイト）： {{item:キー}}。リンクは広告なので rel="sponsored nofollow noopener"
function itemCard(key) {
  const k = ITEMS[key];
  if (!k) return "";
  const go = esc(k.url);
  const im = k.img ? `<a class="itm-img" href="${go}" target="_blank" rel="sponsored nofollow noopener"><img src="${esc(k.img)}" alt="${esc(k.name)}" width="140" height="140" loading="lazy" referrerpolicy="no-referrer"></a>` : "";
  return `<div class="itm${k.img ? " has-img" : ""}">${im}<div class="itm-t"><b>${esc(k.name)}</b>${k.shop ? `<small>${esc(k.shop)}</small>` : ""}${k.note ? `<p>${esc(k.note)}</p>` : ""}<a class="itm-go" href="${go}" target="_blank" rel="sponsored nofollow noopener">${esc(k.btn || "Yahoo!ショッピングで見る")} ›</a></div></div>`;
}
// 図表ブロック： {{chart:題|単位|出典}} 〜 {{/chart}}（行は 項目=数値、先頭*で強調）、{{steps}} 〜 {{/steps}}（行は 見出し|説明）
function chartHtml(head, rows) {
  const [title = "", unit = "", src = ""] = head.split("|");
  const data = rows.map((r) => { const i = r.lastIndexOf("="); const hi = r.startsWith("*"); return { label: r.slice(hi ? 1 : 0, i), v: Number(r.slice(i + 1)), hi }; }).filter((d) => d.label && Number.isFinite(d.v));
  const max = unit === "%" ? 100 : Math.max(...data.map((d) => d.v), 1);
  return `<figure class="chart"><figcaption>${esc(title)}</figcaption><ul>${data.map((d) => `<li${d.hi ? ' class="hi"' : ""}><span class="c-l">${esc(d.label)}</span><span class="c-t"><i style="width:${Math.max(1, (d.v / max) * 100).toFixed(1)}%"></i></span><span class="c-v">${d.v}${esc(unit)}</span></li>`).join("")}</ul>${src ? `<p class="c-src">出典：${inline(src.replace(/｜/g, "|"))}</p>` : ""}</figure>`;
}
const stepsHtml = (rows) => `<ol class="steps">${rows.map((r) => { const [h, ...t] = r.split("|"); return `<li><b>${inline(h)}</b><span>${inline(t.join("|"))}</span></li>`; }).join("")}</ol>`;
function tableHtml(rows) {
  const cells = (r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
  const [h, ...rest] = rows.filter((r) => !/^\|[\s\-:|]+\|$/.test(r));
  return `<div class="tbl"><table><thead><tr>${cells(h).map((c) => `<th scope="col">${inline(c)}</th>`).join("")}</tr></thead><tbody>${rest.map((r) => `<tr>${cells(r).map((c, i) => (i ? `<td>${inline(c)}</td>` : `<th scope="row">${inline(c)}</th>`)).join("")}</tr>`).join("")}</tbody></table></div>`;
}
export function render(md) {
  const lines = String(md || "").replace(/\r/g, "").split("\n");
  let out = "", para = [], list = null, grid = [], hn = 0;
  let table = [], quote = [], block = null;
  const flushT = () => { if (table.length) { out += tableHtml(table); table = []; } };
  const flushQ = () => { if (quote.length) { const [t, ...b] = quote; out += `<aside class="hee"><b>${inline(t)}</b>${b.length ? `<p>${b.map(inline).join("<br>")}</p>` : ""}</aside>`; quote = []; } };
  const flushG = () => { if (grid.length) { out += `<div class="stk-grid">${grid.join("")}</div>`; grid = []; } };
  const flushP = () => { if (para.length) { out += "<p>" + para.map(inline).join("<br>") + "</p>"; para = []; } };
  const flushL = () => { if (list) { out += `<${list.t}>` + list.items.map((i) => `<li>${inline(i)}</li>`).join("") + `</${list.t}>`; list = null; } };
  for (const raw of lines) {
    const l = raw.trim();
    let m;
    if (block) {
      if (l === `{{/${block.type}}}`) { out += block.type === "chart" ? chartHtml(block.head, block.rows) : stepsHtml(block.rows); block = null; } else if (l) block.rows.push(l);
      continue;
    }
    if ((m = l.match(/^\{\{(chart|steps)(?::(.*))?\}\}$/))) { flushP(); flushL(); flushG(); flushT(); flushQ(); block = { type: m[1], head: m[2] || "", rows: [] }; continue; }
    if (l.startsWith("|") && l.endsWith("|")) { flushP(); flushL(); flushG(); flushQ(); table.push(l); continue; }
    flushT();
    if (l.startsWith("> ")) { flushP(); flushL(); flushG(); quote.push(l.slice(2)); continue; }
    flushQ();
    if ((m = l.match(/^\{\{sticker:(\d+)\}\}$/))) { flushP(); flushL(); grid.push(stickerCard(m[1])); continue; }
    if ((m = l.match(/^\{\{item:([\w-]+)\}\}$/))) { flushP(); flushL(); flushG(); out += itemCard(m[1]); continue; }
    if (!l) { flushP(); flushL(); continue; }
    flushG();
    if ((m = l.match(/^(#{2,3})\s+(.+)$/))) { flushP(); flushL(); out += `<h${m[1].length}${m[1].length === 2 ? ` id="h${++hn}"` : ""}>${inline(m[2])}</h${m[1].length}>`; continue; }
    if ((m = l.match(/^!\[([^\]]*)\]\(((?:\/blog\/img\/|\/images\/)[\w.\/-]+)\)$/))) { flushP(); flushL(); out += `<figure><img src="${m[2]}" alt="${esc(m[1])}" loading="lazy"></figure>`; continue; }
    if ((m = l.match(/^[-・]\s+(.+)$/))) { flushP(); if (!list || list.t !== "ul") { flushL(); list = { t: "ul", items: [] }; } list.items.push(m[1]); continue; }
    if ((m = l.match(/^\d+[.．]\s+(.+)$/))) { flushP(); if (!list || list.t !== "ol") { flushL(); list = { t: "ol", items: [] }; } list.items.push(m[1]); continue; }
    flushL(); para.push(l);
  }
  flushP(); flushL(); flushG(); flushT(); flushQ();
  return out;
}
const plain = (md) => String(md || "").replace(/\{\{(chart|steps)[\s\S]*?\{\{\/\}\}/g, "").replace(/^\|.*\|$/gm, "").replace(/^> /gm, "").replace(/\{\{(sticker:\d+|item:[\w-]+)\}\}/g, "").replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/^#{2,3}\s+/gm, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\*\*/g, "").replace(/^[-・]\s+/gm, "").replace(/\s+/g, " ").trim();
const autoExcerpt = (md) => plain(md).slice(0, 110);
const firstImg = (md) => (String(md || "").match(/!\[[^\]]*\]\((\/blog\/img\/[\w.-]+)\)/) || [])[1] || "";
const abs = (u) => (u ? (u.startsWith("http") ? u : SITE + u) : DEFAULT_IMG);

// ---------- 画面の共通部分 ----------
function head({ title, desc, path, img, ld, robots = "index,follow,max-image-preview:large,max-snippet:-1", type = "article", extra = "" }) {
  const t = `${title}｜hanamomo（はなもも）`;
  const canon = SITE + path;
  return `<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><script>document.documentElement.classList.add("js")</script>
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(t)}</title>
<meta name="description" content="${esc(desc)}"><link rel="canonical" href="${canon}"><meta name="robots" content="${robots}">
<meta name="theme-color" content="#fff8f3"><meta property="og:type" content="${type}"><meta property="og:site_name" content="hanamomo">
<meta property="og:title" content="${esc(t)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canon}">
<meta property="og:image" content="${esc(abs(img))}"><meta property="og:locale" content="ja_JP"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/images/icon-192.png" type="image/png" sizes="192x192"><link rel="apple-touch-icon" href="/images/apple-touch-icon.png">
<link rel="alternate" type="application/rss+xml" title="hanamomoブログ" href="/blog/feed.xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@500;700;800&family=Yomogi&family=Zen+Maru+Gothic:wght@400;500;700&display=swap">
<link rel="stylesheet" href="/css/style.css?v=${CSSV}"><link rel="stylesheet" href="/css/pages.css?v=${CSSV}"><link rel="stylesheet" href="/css/article.css?v=${CSSV}"><link rel="stylesheet" href="/css/blog.css?v=${CSSV}">
${extra}<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script></head>`;
}
const crumbs = (items) => '<nav class="crumbs" aria-label="パンくずリスト">' + items.map(([n, u], i) => (i < items.length - 1 ? `<a href="${u}">${esc(n)}</a>` : `<span>${esc(n)}</span>`)).join(" › ") + "</nav>";
const crumbLd = (items) => ({ "@type": "BreadcrumbList", itemListElement: items.map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITE + u })) });
const page = (h, main) => h + HEADER.replace("__BC__", "feat theme-pink art-page blog-page") + `<main id="main">${main}</main>` + FOOTER;
const tagUrl = (t) => `/blog/tag/${encodeURIComponent(t)}/`;
const tagChips = (tags) => (tags && tags.length ? `<p class="b-tags">${tags.map((t) => `<a href="${tagUrl(t)}">#${esc(t)}</a>`).join("")}</p>` : "");

function card(p) {
  return `<article class="b-card"><a class="b-img" href="/blog/${p.slug}/"><img src="${esc(p.cover || DEFAULT_IMG.replace(SITE, ""))}" alt="${esc(p.title)}" loading="lazy" width="480" height="320"></a>
<div class="b-body"><time datetime="${p.created}">${fmtDate(p.created)}</time><h2><a href="/blog/${p.slug}/">${esc(p.title)}</a></h2><p>${esc(p.excerpt)}</p>${tagChips(p.tags)}</div></article>`;
}

// ---------- データ（KV） ----------
const getIndex = async (env) => (await env.BLOG.get("index", "json")) || [];
const published = (idx) => idx.filter((p) => p.status === "published").sort((a, b) => (a.created < b.created ? 1 : -1));
const seedList = () => SEED.map((p) => ({ ...summary(p), fixed: true }));
const allPublished = async (env) => published([...(await getIndex(env)), ...seedList()]);
const summary = (p) => ({ id: p.id, slug: p.slug, title: p.title, excerpt: p.excerpt, tags: p.tags, cover: p.cover, status: p.status, created: p.created, updated: p.updated });

// ---------- 公開ページ ----------
function blogIndex(posts, { pageNo = 1, tag = "" } = {}) {
  const total = Math.max(1, Math.ceil(posts.length / PAGE));
  const slice = posts.slice((pageNo - 1) * PAGE, pageNo * PAGE);
  const base = tag ? tagUrl(tag) : "/blog/";
  const path = pageNo > 1 ? (tag ? `${base}page/${pageNo}/` : `/blog/page/${pageNo}/`) : base;
  const h1 = tag ? `「${tag}」の記事` : "hanamomoブログ";
  const lead = tag ? `タグ「${tag}」の記事一覧です。` : "犬と猫のLINEスタンプのこと、お正月・季節のスタンプの選び方、制作のひとことを、はなもも（hanamomo）が綴っています。";
  const title = tag ? `${tag}の記事一覧` : "ブログ｜犬と猫のLINEスタンプ・お正月スタンプの読みもの";
  const crumbItems = tag ? [["ホーム", "/"], ["ブログ", "/blog/"], [tag, path]] : [["ホーム", "/"], ["ブログ", "/blog/"]];
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": ["CollectionPage", "Blog"], "@id": SITE + path, url: SITE + path, name: title, description: lead, inLanguage: "ja", isPartOf: { "@id": SITE + "/#website" }, publisher: { "@id": SITE + "/#creator" } },
    crumbLd(crumbItems),
    { "@type": "ItemList", itemListElement: slice.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/blog/${p.slug}/`, name: p.title })) }] };
  const pager = total > 1 ? `<nav class="b-pager">${pageNo > 1 ? `<a href="${pageNo === 2 ? base : (tag ? base + "page/" + (pageNo - 1) + "/" : "/blog/page/" + (pageNo - 1) + "/")}">‹ 新しい記事</a>` : ""}<span>${pageNo} / ${total}</span>${pageNo < total ? `<a href="${tag ? base + "page/" + (pageNo + 1) + "/" : "/blog/page/" + (pageNo + 1) + "/"}">古い記事 ›</a>` : ""}</nav>` : "";
  const main = `<section class="art-hero"><div class="wrap">${crumbs(crumbItems)}<p class="eyebrow">BLOG</p><h1>${esc(h1)}</h1><p class="lead">${esc(lead)}</p></div></section>
<div class="wrap b-list">${slice.length ? slice.map(card).join("") : '<p class="b-empty">記事は、もうすぐ公開します。お正月スタンプ特集や全スタンプ検索も、あわせてどうぞ。</p>'}</div>${pager}
<section class="wrap feat-more"><div class="more-links"><a href="/newyear/">お正月スタンプ特集</a><a href="/stickers/all/">全スタンプ検索</a><a href="/newyear/nengajo-jimai/">年賀状じまいをLINEで伝える文例</a></div></section>`;
  return page(head({ title, desc: lead, path, img: slice[0]?.cover, ld, type: "website", robots: pageNo > 1 || tag ? "noindex,follow" : "index,follow,max-image-preview:large" }), main);
}

function postHtml(p, latest, preview = false) {
  const path = `/blog/${p.slug || "preview"}/`;
  const desc = p.excerpt || autoExcerpt(p.body);
  const cover = p.cover || firstImg(p.body);
  const crumbItems = [["ホーム", "/"], ["ブログ", "/blog/"], [p.title, path]];
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "BlogPosting", "@id": SITE + path, mainEntityOfPage: SITE + path, headline: p.title, description: desc, inLanguage: "ja",
      datePublished: p.created, dateModified: p.updated || p.created, image: [abs(cover)], keywords: (p.tags || []).join(","),
      author: { "@id": SITE + "/#creator" }, publisher: { "@id": SITE + "/#creator" }, isPartOf: { "@id": SITE + "/#website" } },
    crumbLd(crumbItems)] };
  const heads = [...String(p.body).matchAll(/^##\s+(.+)$/gm)].map((x) => x[1]);
  const toc = heads.length >= 3 ? `<nav class="art-toc" aria-label="目次"><b>目次</b><ol>${heads.map((h, i) => `<li><a href="#h${i + 1}">${esc(h)}</a></li>`).join("")}</ol></nav>` : "";
  const faq = p.faq || [];
  const stk = [...String(p.body || "").matchAll(/^\{\{sticker:(\d+)\}\}\r?$/gm)].map((m) => STICKERS[m[1]] && [m[1], STICKERS[m[1]]]).filter(Boolean);
  if (stk.length) ld["@graph"].push({ "@type": "ItemList", name: p.title, numberOfItems: stk.length, itemListElement: stk.map(([id, k], i) => ({ "@type": "ListItem", position: i + 1, name: k.t, url: `https://store.line.me/stickershop/product/${id}/ja` })) });
  if (faq.length) ld["@graph"].push({ "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  const faqHtml = faq.length ? `<section class="wrap art"><h2>よくある質問</h2><div class="faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><div class="ans">${esc(a)}</div></details>`).join("")}</div></section>` : "";
  const more = (latest || []).filter((x) => x.id !== p.id).slice(0, 3);
  const main = `<section class="art-hero"><div class="wrap">${crumbs(crumbItems)}<p class="eyebrow">BLOG</p><h1>${esc(p.title)}</h1>
<p class="art-meta">文：hanamomo（LINEスタンプクリエイター） ／ 公開 <time datetime="${p.created}">${fmtDate(p.created)}</time>${p.updated && ymd(p.updated) !== ymd(p.created) ? ` ／ 更新 ${fmtDate(p.updated)}` : ""}</p>${tagChips(p.tags)}</div></section>
<article class="wrap art post-body">${cover && !p.body.includes(cover) ? `<figure><img src="${esc(cover)}" alt="${esc(p.title)}"></figure>` : ""}${/\{\{item:/.test(p.body) ? `<p class="pr-note"><b>PR</b>この記事には、アフィリエイト広告（Yahoo!アフィリエイト）を含みます。商品リンクから購入されると、運営者に報酬が入ることがあります。</p>` : ""}${toc}${render(p.body)}</article>
${faqHtml}
<section class="wrap art post-cta"><div class="tip"><b>hanamomoのLINEスタンプ</b><p>犬と猫のスタンプを600セット以上つくっています。<a href="/stickers/all/">全スタンプ検索</a>や<a href="/newyear/">お正月スタンプ特集</a>もどうぞ。</p></div>
<p><a class="line-big" href="https://store.line.me/stickershop/author/2098512/ja" target="_blank" rel="noopener"><span class="line-ico">LINE</span>LINE STOREで見る</a></p></section>
${more.length ? `<section class="wrap"><h2 class="g-title">ほかの記事</h2><div class="b-list">${more.map(card).join("")}</div></section>` : ""}`;
  return page(head({ title: p.title, desc, path, img: cover, ld, robots: preview ? "noindex,nofollow" : "index,follow,max-image-preview:large,max-snippet:-1" }), main);
}

async function sitemap(req, env) {
  const r = await env.ASSETS.fetch(req);
  let t = await r.text();
  const posts = await allPublished(env);
  const rows = `<url><loc>${SITE}/blog/</loc><lastmod>${(posts[0]?.updated || new Date().toISOString()).slice(0, 10)}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>\n` +
    posts.map((p) => `<url><loc>${SITE}/blog/${p.slug}/</loc><lastmod>${(p.updated || p.created).slice(0, 10)}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>`).join("\n");
  t = t.replace("</urlset>", rows + "\n</urlset>");
  return new Response(t, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=600" } });
}

function feed(posts) {
  const items = posts.slice(0, 20).map((p) => `<item><title>${esc(p.title)}</title><link>${SITE}/blog/${p.slug}/</link><guid>${SITE}/blog/${p.slug}/</guid><pubDate>${new Date(p.created).toUTCString()}</pubDate><description>${esc(p.excerpt)}</description></item>`).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>hanamomoブログ</title><link>${SITE}/blog/</link><description>犬と猫のLINEスタンプのことを綴るブログ</description><language>ja</language>${items}</channel></rss>`, { headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, max-age=600" } });
}

// ---------- 認証 ----------
const enc = new TextEncoder();
async function hmac(key, data) {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const s = new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(data)));
  return [...s].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const safeEq = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
async function makeSession(env) { const exp = Date.now() + SESSION_DAYS * 86400e3; return `${exp}.${await hmac(env.ADMIN_PASSWORD, "hm-admin:" + exp)}`; }
async function isAuthed(req, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const m = (req.headers.get("cookie") || "").match(/(?:^|;\s*)hm_admin=([^;]+)/);
  if (!m) return false;
  const [exp, sig] = m[1].split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEq(sig, await hmac(env.ADMIN_PASSWORD, "hm-admin:" + exp));
}
const problem = (env) => (!env.BLOG ? "保存場所（KV）が接続されていません" : !env.ADMIN_PASSWORD ? "管理用のパスワード（ADMIN_PASSWORD）が登録されていません" : "");

// ---------- アクセス数（簡易）：ページを開いたときにブラウザから /api/hit が呼ばれ、日ごとにKVへ集計 ----------
const jstDay = (t = Date.now()) => { const d = new Date(t + 9 * 3600e3); return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`; };
async function hitApi(req, env) {
  if (!env.BLOG) return new Response(null, { status: 204 });
  const ua = req.headers.get("user-agent") || "";
  if (!ua || /bot|crawl|spider|slurp|preview|fetch|monitor|headless|python|curl|wget/i.test(ua)) return new Response(null, { status: 204 });
  const host = new URL(req.url).host;
  const org = req.headers.get("origin");
  if (org && new URL(org).host !== host) return new Response(null, { status: 204 });
  if (await isAuthed(req, env)) return new Response(null, { status: 204 }); // 管理者本人のアクセスは数えない
  const body = await req.json().catch(() => ({}));
  let path = String(body.p || "").split(/[?#]/)[0].replace(/index\.html$/, "");
  if (!/^\/[\w\-\/.%]{0,118}$/.test(path) || path.startsWith("/admin") || path.startsWith("/api/")) return new Response(null, { status: 204 });
  try {
    const day = jstDay();
    const vid = (await hmac((env.ADMIN_PASSWORD || "s") + day, (req.headers.get("cf-connecting-ip") || "x") + "|" + ua)).slice(0, 10);
    const key = "st:" + day;
    const d = (await env.BLOG.get(key, "json")) || { v: 0, u: [], p: {} };
    d.v++;
    if (!d.u.includes(vid) && d.u.length < 6000) d.u.push(vid);
    const e = d.p[path] || (d.p[path] = { v: 0, u: [] });
    e.v++;
    if (!e.u.includes(vid) && e.u.length < 1500) e.u.push(vid);
    if (Object.keys(d.p).length > 400) return new Response(null, { status: 204 });
    await env.BLOG.put(key, JSON.stringify(d), { expirationTtl: 86400 * 120 });
  } catch (_) { /* 書き込みの上限などは無視（サイトの表示には影響しません） */ }
  return new Response(null, { status: 204 });
}
// ---------- お正月企画：開かれた・送った・共有した回数（名前などは保存しません） ----------
const EV_KEY = /^(n|u)\.(view|recv|send|reply|share)\.(o|u|s|c|tap|p|d|sc|sl|mg|rd|tw|-)$/;
const EV_DAILY_MAX = 500; // KV無料枠の書き込み（1日約1000回）を使い切って、記事の保存ができなくならないように
async function evApi(req, env) {
  const done = () => new Response(null, { status: 204 });
  if (!env.BLOG) return done();
  const ua = req.headers.get("user-agent") || "";
  if (!ua || /bot|crawl|spider|slurp|preview|fetch|monitor|headless|python|curl|wget/i.test(ua)) return done();
  const org = req.headers.get("origin");
  if (org && new URL(org).host !== new URL(req.url).host) return done();
  if (await isAuthed(req, env)) return done(); // 管理者本人は数えない
  const body = await req.json().catch(() => ({}));
  const e = String(body.e || "");
  if (!EV_KEY.test(e)) return done();
  try {
    const key = "ev:" + jstDay();
    const d = (await env.BLOG.get(key, "json")) || { n: 0, c: {} };
    if (d.n >= EV_DAILY_MAX) return done();
    d.n++;
    d.c[e] = (d.c[e] || 0) + 1;
    await env.BLOG.put(key, JSON.stringify(d), { expirationTtl: 86400 * 120 });
  } catch (_) { /* 書き込みの上限などは無視 */ }
  return done();
}
// ---------- 福たたきのランキング（ニックネームと点数だけを保存） ----------
const RANK_MAX = { mole: 5000, renda: 250, tower: 20000 }; // ゲームごとの点数の上限
const RANK_KEEP = 20, RANK_SHOW = 10, RANK_DAILY_WRITES = 100;
const RANK_NG = /https?|www|\.com|@|\d{5,}|死ね|しね|殺|ころす|きもい|キモい|ブス|ちんこ|まんこ|セックス|レイプ|ガイジ|fuck|shit|sex|nigg/i;
const rankList = async (env, g) => (await env.BLOG.get("rank:" + g, "json")) || { list: [], day: "", w: 0 };
const rankPublic = (d) => d.list.slice(0, RANK_SHOW).map((x) => ({ n: x.n, s: x.s }));
async function rankApi(req, env) {
  if (!env.BLOG) return json({ error: "ランキングは準備中です" }, 503);
  const g = new URL(req.url).searchParams.get("g") || "mole";
  if (!Object.hasOwn(RANK_MAX, g)) return json({ error: "not found" }, 404);
  if (req.method === "GET") return json({ top: rankPublic(await rankList(env, g)) });
  const ua = req.headers.get("user-agent") || "", org = req.headers.get("origin");
  if (req.headers.get("x-hm") !== "1" || !ua || /bot|crawl|spider|headless|python|curl|wget/i.test(ua) || (org && new URL(org).host !== new URL(req.url).host)) return json({ error: "送れませんでした" }, 403);
  const body = await req.json().catch(() => ({}));
  const n = String(body.n || "").replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, "").trim().slice(0, 8);
  const s = Math.floor(Number(body.s));
  if (!n || !(s > 0 && s <= RANK_MAX[g])) return json({ error: "名前か点数が正しくありません" }, 400);
  if (RANK_NG.test(n)) return json({ error: "その名前は使えません。別の名前にしてね" }, 400);
  const d = await rankList(env, g);
  const old = d.list.find((x) => x.n === n);
  const fits = d.list.length < RANK_KEEP || s > d.list[d.list.length - 1].s;
  if (fits && (!old || s > old.s)) { // 同じ名前は一番いい記録だけ
    const day = jstDay();
    if (d.day !== day) { d.day = day; d.w = 0; }
    if (d.w >= RANK_DAILY_WRITES) return json({ error: "今日の受付は終了しました。また明日！" }, 429);
    d.w++;
    d.list = d.list.filter((x) => x.n !== n);
    d.list.push({ n, s, id: [...crypto.getRandomValues(new Uint8Array(6))].map((b) => b.toString(16).padStart(2, "0")).join("") });
    d.list.sort((a, b) => b.s - a.s);
    d.list = d.list.slice(0, RANK_KEEP);
    await env.BLOG.put("rank:" + g, JSON.stringify(d), { expirationTtl: 86400 * 120 });
  }
  const i = d.list.findIndex((x) => x.n === n && x.s === s);
  return json({ top: rankPublic(d), rank: i < 0 ? 0 : i + 1 });
}
async function statsApi(env, days) {
  const out = [];
  for (let i = 0; i < days; i++) {
    const day = jstDay(Date.now() - i * 86400e3);
    const d = await env.BLOG.get("st:" + day, "json");
    const ev = await env.BLOG.get("ev:" + day, "json");
    out.push({ d: day, e: ev ? ev.c : {}, v: d ? d.v : 0, u: d ? d.u.length : 0, p: d ? Object.entries(d.p).map(([k, x]) => [k, x.v, x.u.length]) : [] });
  }
  return json({ days: out });
}

// ---------- 管理API ----------
async function api(req, env, url) {
  const p = url.pathname;
  if (p === "/api/hit" && req.method === "POST") return hitApi(req, env);
  if (p === "/api/ev" && req.method === "POST") return evApi(req, env);
  if (p === "/api/rank" && (req.method === "GET" || req.method === "POST")) return rankApi(req, env);
  if (p === "/api/state") { const pr = problem(env); return json({ configured: !pr, problem: pr, authed: !pr && (await isAuthed(req, env)) }); }
  if (problem(env)) return json({ error: problem(env) }, 503);
  if (req.method !== "POST" && req.method !== "GET") return json({ error: "method" }, 405);
  if (req.method === "POST" && req.headers.get("x-hm") !== "1") return json({ error: "forbidden" }, 403);

  if (p === "/api/login") {
    const ip = req.headers.get("cf-connecting-ip") || "x";
    const rk = "rl:" + ip, n = Number((await env.BLOG.get(rk)) || 0);
    if (n >= 8) return json({ error: "失敗が続いたため、15分ほど待ってからやり直してください" }, 429);
    const body = await req.json().catch(() => ({}));
    const ok = typeof body.password === "string" && safeEq(await hmac("pw", body.password), await hmac("pw", env.ADMIN_PASSWORD));
    if (!ok) { await env.BLOG.put(rk, String(n + 1), { expirationTtl: 900 }); return json({ error: "パスワードが違います" }, 401); }
    await env.BLOG.delete(rk);
    return json({ ok: true }, 200, { "set-cookie": `hm_admin=${await makeSession(env)}; Path=/; Max-Age=${SESSION_DAYS * 86400}; HttpOnly; Secure; SameSite=Strict` });
  }
  if (p === "/api/logout") return json({ ok: true }, 200, { "set-cookie": "hm_admin=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict" });
  if (!(await isAuthed(req, env))) return json({ error: "ログインしてください" }, 401);

  if (p === "/api/stats") return statsApi(env, 30);
  if (p === "/api/rank-list") { const all = []; for (const g of Object.keys(RANK_MAX)) (await rankList(env, g)).list.forEach((x, i) => all.push({ ...x, g, i: i + 1 })); return json({ list: all }); }
  if (p === "/api/rank-del") { const { id, g } = await req.json(); if (!Object.hasOwn(RANK_MAX, g)) return json({ error: "not found" }, 404); const d = await rankList(env, g); d.list = d.list.filter((x) => x.id !== id); await env.BLOG.put("rank:" + g, JSON.stringify(d), { expirationTtl: 86400 * 120 }); return json({ ok: true }); }
  if (p === "/api/posts") { const idx = await getIndex(env); return json({ posts: [...idx, ...seedList()].sort((a, b) => (a.updated < b.updated ? 1 : -1)) }); }
  if (p === "/api/post" && req.method === "GET") { const post = await env.BLOG.get("post:" + url.searchParams.get("id"), "json"); return json({ post }); }
  if (p === "/api/preview") { const d = await req.json(); const idx = await allPublished(env); const now = new Date().toISOString(); return json({ html: postHtml({ id: "pv", slug: "preview", title: d.title || "（タイトル）", body: d.body || "", excerpt: d.excerpt, tags: d.tags || [], cover: d.cover, created: now, updated: now }, idx, true) }); }
  if (p === "/api/post") return savePost(req, env);
  if (p === "/api/delete") {
    const { id } = await req.json();
    const idx = (await getIndex(env)).filter((x) => x.id !== id);
    await env.BLOG.put("index", JSON.stringify(idx)); await env.BLOG.delete("post:" + id);
    return json({ ok: true });
  }
  if (p === "/api/upload") {
    const type = req.headers.get("content-type") || "";
    if (!/^image\/(jpeg|png|webp|gif)$/.test(type)) return json({ error: "写真のファイル形式に対応していません" }, 400);
    const buf = await req.arrayBuffer();
    if (buf.byteLength > 6 * 1024 * 1024) return json({ error: "写真が大きすぎます" }, 413);
    const id = [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, "0")).join("");
    await env.BLOG.put("img:" + id, buf, { metadata: { type } });
    return json({ url: "/blog/img/" + id });
  }
  return json({ error: "not found" }, 404);
}

async function savePost(req, env) {
  const d = await req.json().catch(() => null);
  if (!d || !String(d.title || "").trim()) return json({ error: "タイトルを入れてください" }, 400);
  const idx = await getIndex(env);
  const now = new Date().toISOString();
  const old = d.id ? await env.BLOG.get("post:" + d.id, "json") : null;
  const id = old ? old.id : [...crypto.getRandomValues(new Uint8Array(6))].map((b) => b.toString(16).padStart(2, "0")).join("");
  let slug = String(d.slug || "").toLowerCase().trim();
  if (!slug) slug = old?.slug || `${ymd(now)}-${id.slice(0, 4)}`;
  if (!/^[a-z0-9][a-z0-9-]{0,60}$/.test(slug) || RESERVED.includes(slug)) return json({ error: "ページのアドレスは、半角の英数字とハイフンだけで入れてください" }, 400);
  if ([...idx, ...SEED].some((x) => x.slug === slug && x.id !== id)) return json({ error: "そのアドレスは、ほかの記事で使われています" }, 400);
  const body = String(d.body || "");
  const tags = (Array.isArray(d.tags) ? d.tags : []).map((t) => String(t).trim().slice(0, 30)).filter(Boolean).slice(0, 8);
  const status = d.status === "published" ? "published" : "draft";
  const post = {
    id, slug, title: String(d.title).trim().slice(0, 100), body, tags, status,
    excerpt: String(d.excerpt || "").trim().slice(0, 160) || autoExcerpt(body),
    cover: /^\/blog\/img\/[\w.-]+$/.test(d.cover || "") ? d.cover : firstImg(body),
    created: old?.created || now, updated: now,
  };
  await env.BLOG.put("post:" + id, JSON.stringify(post));
  const next = idx.filter((x) => x.id !== id); next.push(summary(post));
  await env.BLOG.put("index", JSON.stringify(next));
  return json({ ok: true, id, slug, url: `/blog/${slug}/` });
}

// ---------- ルーティング ----------
async function route(req, env) {
  const url = new URL(req.url);
  const p = url.pathname;

  if (p === "/admin" || p === "/admin/") return html(ADMIN_HTML, 200, { "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" });
  if (p.startsWith("/api/")) return api(req, env, url);
  if (p === "/sitemap.xml") return env.BLOG ? sitemap(req, env) : env.ASSETS.fetch(req);
  if (!p.startsWith("/blog")) return env.ASSETS.fetch(req);
  if (!env.BLOG) return html("<p>ブログの保存場所が未設定です。</p>", 503);
  if (p === "/blog") return Response.redirect(SITE + "/blog/", 301);

  if (p.startsWith("/blog/img/")) {
    const { value, metadata } = await env.BLOG.getWithMetadata("img:" + p.slice(10), "arrayBuffer");
    if (!value) return html("not found", 404);
    return new Response(value, { headers: { "content-type": metadata?.type || "image/jpeg", "cache-control": "public, max-age=31536000, immutable" } });
  }
  const idx = await allPublished(env);
  if (p === "/blog/feed.xml") return feed(idx);
  if (p === "/blog/latest.json") return json(idx.slice(0, 3).map((x) => ({ title: x.title, url: `/blog/${x.slug}/`, excerpt: x.excerpt, cover: x.cover, date: fmtDate(x.created) })), 200, { "cache-control": "public, max-age=120" });

  const CC = { "cache-control": "public, max-age=60" };
  let m;
  if (p === "/blog/") return html(blogIndex(idx), 200, CC);
  if ((m = p.match(/^\/blog\/page\/(\d+)\/?$/))) { const n = Number(m[1]); return n < 2 ? Response.redirect(SITE + "/blog/", 301) : html(blogIndex(idx, { pageNo: n }), 200, CC); }
  if ((m = p.match(/^\/blog\/tag\/([^/]+)\/(?:page\/(\d+)\/)?$/))) {
    const tag = decodeURIComponent(m[1]);
    const list = idx.filter((x) => (x.tags || []).includes(tag));
    if (!list.length) return html(notFound(), 404);
    return html(blogIndex(list, { pageNo: Number(m[2] || 1), tag }), 200, CC);
  }
  if ((m = p.match(/^\/blog\/([a-z0-9-]+)\/?$/))) {
    if (!p.endsWith("/")) return Response.redirect(SITE + p + "/", 301);
    const meta = idx.find((x) => x.slug === m[1]);
    const post = meta ? (meta.fixed ? SEED.find((x) => x.id === meta.id) : await env.BLOG.get("post:" + meta.id, "json")) : null;
    if (!post) return html(notFound(), 404);
    return html(postHtml(post, idx), 200, CC);
  }
  return html(notFound(), 404);
}

function notFound() {
  const h = head({ title: "ページが見つかりません", desc: "お探しのページは見つかりませんでした。", path: "/blog/", img: "", ld: { "@context": "https://schema.org", "@type": "WebPage", name: "ページが見つかりません" }, robots: "noindex,follow" });
  return page(h, '<section class="art-hero"><div class="wrap"><h1>ページが見つかりません</h1><p class="lead">お探しの記事は、移動したか、公開前かもしれません。</p><p><a class="btn" href="/blog/">ブログへ戻る</a></p></div></section>');
}

export default {
  async fetch(req, env) {
    try { return await route(req, env); }
    catch (e) { return html("<p>エラーが起きました。少し待ってからもう一度お試しください。</p>", 500); }
  },
};
