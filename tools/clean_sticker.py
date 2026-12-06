"""ChatGPTの透過PNGのかすれを除去して WebP にする。
使い方: python -I tools/clean_sticker.py 入力.png 出力.webp [サイズ]"""
import sys
from PIL import Image, ImageFilter
src, dst = sys.argv[1], sys.argv[2]
size = int(sys.argv[3]) if len(sys.argv) > 3 else 600
im = Image.open(src).convert("RGBA")
a = im.getchannel("A")
# 半透明のかすれを落とし、縁をなめらかに
a = a.point(lambda v: 0 if v < 170 else 255).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
im.putalpha(a)
bbox = im.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()
im = im.crop(bbox)
side = max(im.size)
canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
canvas.paste(im, ((side - im.width) // 2, (side - im.height) // 2), im)
canvas.resize((size, size), Image.LANCZOS).save(dst, quality=86, method=6)
