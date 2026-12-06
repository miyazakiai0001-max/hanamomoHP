"""noteのRSSを data/articles.json に書き出す。
使い方: NOTE_USER=あなたのnoteID python tools/fetch_note.py
"""
import json, os, re, sys, urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from html import unescape

user = os.environ.get("NOTE_USER")
if not user:
    sys.exit("NOTE_USER が未設定です")
req = urllib.request.Request(f"https://note.com/{user}/rss", headers={"User-Agent": "hanamomo-site-builder"})
root = ET.fromstring(urllib.request.urlopen(req, timeout=30).read())
ns = {"media": "http://search.yahoo.com/mrss/"}
items = []
for it in root.iter("item"):
    desc = re.sub(r"<[^>]+>", "", unescape(it.findtext("description") or "")).strip()
    thumb = it.find("media:thumbnail", ns)
    items.append({
        "title": it.findtext("title"),
        "url": it.findtext("link"),
        "date": parsedate_to_datetime(it.findtext("pubDate")).strftime("%Y-%m-%d"),
        "summary": desc[:80] + ("…" if len(desc) > 80 else ""),
        "image": thumb.text if thumb is not None else "",
    })
with open("data/articles.json", "w", encoding="utf-8") as f:
    json.dump(items[:6], f, ensure_ascii=False, indent=2)
print(f"{len(items[:6])} articles saved")
