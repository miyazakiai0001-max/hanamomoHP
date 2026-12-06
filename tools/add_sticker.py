"""新しいスタンプを「新着スタンプ」に追加する（HTMLも自動更新）。

使い方:
  python -I tools/add_sticker.py --title "スタンプ名" --url "https://store.line.me/stickershop/product/XXXX/ja" \
      --image "メイン画像.png" [--summary "ひとこと紹介"] [--date 2026-12-20] [--clean]

  --clean : ChatGPTの透過PNGのかすれを除去（背景透過の画像のとき）
最新3件が「新着」に並び、14日以内のものにNEWバッジが付きます。
"""
import argparse, datetime, html, json, os, re, subprocess, sys
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
JSON_PATH = os.path.join(ROOT, "data", "stickers.json")
HTML_PATH = os.path.join(ROOT, "index.html")
SITEMAP = os.path.join(ROOT, "sitemap.xml")
START, END = "<!--NEW_START-->", "<!--NEW_END-->"

def render(items):
    today = datetime.date.today()
    out = []
    for it in items[:3]:
        d = datetime.date.fromisoformat(it["date"])
        badge = '<span class="new-badge">NEW</span>' if (today - d).days <= 14 else ""
        out.append(
            f'<article class="card new-card">{badge}<div class="thumb"><img src="{html.escape(it["image"])}" loading="lazy" width="600" height="600" alt="{html.escape(it["title"])}"></div>'
            f'<time datetime="{it["date"]}">{it["date"].replace("-", ".")} 発売</time><h3>{html.escape(it["title"])}</h3>'
            f'<p>{html.escape(it.get("summary", ""))}</p><a class="more" href="{html.escape(it["url"])}" target="_blank" rel="noopener">LINE STOREで見る</a></article>'
        )
    return "\n      ".join(out)

def rebuild(items):
    s = open(HTML_PATH, encoding="utf-8").read()
    block = f"{START}\n      {render(items)}\n      {END}"
    s = re.sub(re.escape(START) + r".*?" + re.escape(END), lambda m: block, s, flags=re.S)
    # 構造化データ(ItemList)も更新
    ld = [{"@type": "ListItem", "position": i + 1, "name": it["title"], "url": it["url"]} for i, it in enumerate(items[:10])]
    s = re.sub(r'("name":"hanamomoのLINEスタンプ","itemListElement":)\[.*?\]\}', lambda m: m.group(1) + json.dumps(ld, ensure_ascii=False) + "}", s, flags=re.S)
    open(HTML_PATH, "w", encoding="utf-8").write(s)
    sm = open(SITEMAP, encoding="utf-8").read()
    sm = re.sub(r"<lastmod>.*?</lastmod>", f"<lastmod>{datetime.date.today()}</lastmod>", sm)
    open(SITEMAP, "w", encoding="utf-8").write(sm)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--title"); ap.add_argument("--url"); ap.add_argument("--image")
    ap.add_argument("--summary", default=""); ap.add_argument("--date", default=str(datetime.date.today()))
    ap.add_argument("--clean", action="store_true"); ap.add_argument("--rebuild", action="store_true")
    a = ap.parse_args()
    items = json.load(open(JSON_PATH, encoding="utf-8"))
    if not a.rebuild:
        if not (a.title and a.url and a.image):
            sys.exit("--title --url --image は必須です")
        sid = re.sub(r"[^0-9a-z]+", "-", a.date + "-" + str(len(items) + 1))
        dst_rel = f"images/stickers/{sid}.webp"
        os.makedirs(os.path.join(ROOT, "images", "stickers"), exist_ok=True)
        dst = os.path.join(ROOT, dst_rel)
        if a.clean:
            subprocess.check_call([sys.executable, "-I", os.path.join(ROOT, "tools", "clean_sticker.py"), a.image, dst, "600"])
        else:
            im = Image.open(a.image).convert("RGBA"); im.thumbnail((600, 600)); im.save(dst, quality=86, method=6)
        items.insert(0, {"id": sid, "title": a.title, "image": dst_rel, "url": a.url, "date": a.date, "summary": a.summary})
        items.sort(key=lambda x: x["date"], reverse=True)
        json.dump(items, open(JSON_PATH, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    rebuild(items)
    print("更新しました。新着:", items[0]["title"])

main()
