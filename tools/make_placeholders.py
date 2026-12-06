"""GPT画像を入れるまでの仮イラスト(SVG)を生成する。"""
import os
out = os.path.join(os.path.dirname(__file__), "..", "images", "placeholder")
os.makedirs(out, exist_ok=True)
INK = "#4a3a31"

def dog(cx, cy, s, fur="#e8c08f", ear="#c9965e"):
    return f'''<g transform="translate({cx} {cy}) scale({s})">
<ellipse cx="-62" cy="-10" rx="22" ry="42" fill="{ear}" transform="rotate(14 -62 -10)"/><ellipse cx="62" cy="-10" rx="22" ry="42" fill="{ear}" transform="rotate(-14 62 -10)"/>
<ellipse cx="0" cy="0" rx="70" ry="62" fill="{fur}"/><ellipse cx="0" cy="22" rx="34" ry="26" fill="#fff6e8"/>
<circle cx="-26" cy="-8" r="6.5" fill="{INK}"/><circle cx="26" cy="-8" r="6.5" fill="{INK}"/>
<ellipse cx="0" cy="12" rx="9" ry="6.5" fill="{INK}"/><path d="M0 18v8M-12 28q12 10 24 0" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>
<circle cx="-44" cy="14" r="9" fill="#f6b6bb" opacity=".7"/><circle cx="44" cy="14" r="9" fill="#f6b6bb" opacity=".7"/></g>'''

def cat(cx, cy, s, fur="#f3efe8", mark="#d9a774"):
    return f'''<g transform="translate({cx} {cy}) scale({s})">
<path d="M-62 -18L-56 -70L-18 -50Z" fill="{fur}"/><path d="M62 -18L56 -70L18 -50Z" fill="{fur}"/>
<path d="M-52 -34L-50 -56L-34 -46Z" fill="#f6b6bb"/><path d="M52 -34L50 -56L34 -46Z" fill="#f6b6bb"/>
<ellipse cx="0" cy="0" rx="70" ry="58" fill="{fur}"/><path d="M-14 -56q14-8 28 0 0 14-14 20-14-6-14-20z" fill="{mark}"/>
<circle cx="-26" cy="-4" r="6.5" fill="{INK}"/><circle cx="26" cy="-4" r="6.5" fill="{INK}"/>
<path d="M-5 10h10l-5 6z" fill="#e58a92"/><path d="M0 16v6M-12 24q6 8 12 0 6 8 12 0" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>
<path d="M-48 8l-30-4M-48 16l-30 6M48 8l30-4M48 16l30 6" stroke="{INK}" stroke-width="2" opacity=".5"/>
<circle cx="-44" cy="14" r="9" fill="#f6b6bb" opacity=".7"/><circle cx="44" cy="14" r="9" fill="#f6b6bb" opacity=".7"/></g>'''

def flower(x, y, r=9, c="#f6b6bb"):
    petals = "".join(f'<circle cx="{x+r*1.1*__import__("math").cos(a*1.2566)}" cy="{y+r*1.1*__import__("math").sin(a*1.2566)}" r="{r*.8}" fill="{c}"/>' for a in range(5))
    return petals + f'<circle cx="{x}" cy="{y}" r="{r*.55}" fill="#f3d99b"/>'

def svg(w, h, bg, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}"><rect width="{w}" height="{h}" fill="{bg}"/>{body}</svg>'

files = {}
files["hero"] = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">{dog(140,200,1.25)}{cat(270,225,1.15)}{flower(60,90)}{flower(330,70,11,"#ef9aa0")}{flower(350,330,8)}</svg>'
files["about"] = svg(400,400,"#fadfdf", dog(150,220,1.1)+cat(260,230,1.0)+flower(120,120,12)+flower(290,110,10,"#ef9aa0"))
bgs = ["#fadfdf","#dfe9d8","#f8ebc9","#f4ecdf","#e3ecf3","#f0e1ee"]
for i in range(1,7):
    animal = dog(200,210,1.55,"#e8c08f","#c9965e") if i%2 else cat(200,210,1.55)
    files[f"sticker-0{i}"] = svg(400,400,bgs[i-1], animal+flower(50,60)+flower(350,350,10,"#ef9aa0")) if i<=6 else ""
for i in range(1,5):
    a = dog(200,200,1.2) if i%2 else cat(200,200,1.2)
    files[f"goods-0{i}"] = svg(400,400,bgs[(i+2)%6], f'<rect x="60" y="60" width="280" height="280" rx="36" fill="#fff" opacity=".7"/>{a}')
for i in range(1,4):
    files[f"note-0{i}"] = svg(640,360,bgs[i], (dog(320,185,1.1) if i%2 else cat(320,185,1.1))+flower(90,80,12)+flower(560,290,12,"#ef9aa0"))
for k,v in files.items():
    open(os.path.join(out,k+".svg"),"w",encoding="utf-8").write(v)
print(len(files),"files")

# --- 参考デザイン用の追加プレースホルダー ---
hero_bg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#fdeee7"/><stop offset="1" stop-color="#f9d3d6"/></linearGradient></defs><rect width="1600" height="900" fill="url(#g)"/><ellipse cx="1050" cy="800" rx="650" ry="150" fill="#f5dcd2"/>{dog(1000,480,2.5)}{cat(1290,560,2.1)}</svg>'''
open(os.path.join(out,"hero-bg.svg"),"w",encoding="utf-8").write(hero_bg)
doodle = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 320"><g fill="none" stroke="#6b4a3e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><circle cx="190" cy="170" r="90"/><path d="M110 120c-40 0-50 70-10 90M270 120c40 0 50 70 10 90"/><path d="M165 160v6M215 160v6M180 195q10 10 20 0"/><path d="M340 200l10-70 50 30 50-30 10 70c0 40-120 40-120 0z"/></g></svg>'
open(os.path.join(out,"doodle.svg"),"w",encoding="utf-8").write(doodle)
