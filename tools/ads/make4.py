"""Fourth ad set: a louder, graphic style (poster type, map inside letters, colour grid, magazine cover,
designer search, scrapbook, three steps). python3 make4.py <workdir> [only]; then node shot.mjs <workdir>."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make import FONTS
from make3 import frame, brand, crop
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../fonts/')
FONTS4 = FONTS + f"""
@font-face{{font-family:B;src:url({F}bebas-neue-latin-400-normal.woff2)}}
@font-face{{font-family:AB;src:url({F}archivo-black-latin-400-normal.woff2)}}
@font-face{{font-family:K;font-weight:700;src:url({F}kalam-latin-700-normal.woff2)}}
@font-face{{font-family:PF;font-weight:700;src:url({F}playfair-display-latin-700-normal.woff2)}}
@font-face{{font-family:HG;font-weight:600;src:url({F}hanken-grotesk-latin-600-normal.woff2)}}
"""
SH = '/tmp/shelf/'; AP = '/tmp/adprints/'; SC = '/home/claude/scene/'

def page(H, bg, body, col='#111'):
    return f'<html><head><style>{FONTS4} body{{height:{H}px;background:{bg};color:{col};font-family:H;position:relative;overflow:hidden}}</style></head><body>{body}</body></html>'

def price(col, y, center=True, size=20):
    return f'<div style="position:absolute;left:0;right:0;top:{y}px;text-align:center;font-family:M;font-size:{size}px;letter-spacing:.2em;color:{col}">FROM €35 · FREE SHIPPING EU &amp; US</div>'

def mapword(H, wd, word, img, bg, col, line1, line2, sz):
    t = H == 1920
    top = 280 if t else 60
    wimg = crop(img, (300, 900, 2100, 2700), (1080, 1080), f'{wd}/mw-{word}-{H}.jpg')
    wh = round(sz * .84)
    l1y = top + wh + 24
    l1s = 56 if t else 50
    l2y = l1y + round(2 * l1s * 1.05) + 14
    fy = l2y + 66
    fh = 560 if t else 480
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:B;font-size:{sz}px;line-height:.82;'
            f'background:url({wimg}) center/cover;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke:2px {col}">{word}</div>'
            f'<div style="position:absolute;left:0;right:0;top:{l1y}px;text-align:center;font-family:AB;font-size:{l1s}px;line-height:1.05;color:{col}">{line1}</div>'
            f'<div style="position:absolute;left:0;right:0;top:{l2y}px;text-align:center;font-size:29px;color:{col};opacity:.85">{line2}</div>'
            + frame(img, fh, top=fy)
            + brand(col, 0, fy + fh + 30, center=True) + price(col, fy + fh + 84, size=17))
    return page(H, bg, body, col)

def grid(H, wd):
    t = H == 1920
    names = [('shelf-ams-navy', SH), ('shelf-ams-terracotta-sun', SH), ('shelf-ams-forest-brass', SH), ('ad-ams-rose-hour', AP), ('shelf-ams-parchment', SH),
             ('ad-ams-deep-teal', AP), ('shelf-ams-bordeaux', SH), ('shelf-ams-chalk-line', SH), ('shelf-ams-champagne', SH)]
    top = 290 if t else 70
    cw = 230 if t else 300; ch = round(cw / .714); g = 24
    gx = (1080 - 3 * cw - 2 * g) // 2; gy = top + (200 if t else 170)
    cells = ''.join(f'<img src="{d}{n}.jpg" style="position:absolute;left:{gx+(i%3)*(cw+g)}px;top:{gy+(i//3)*(ch+g)}px;width:{cw}px;height:{ch}px;object-fit:cover;box-shadow:0 10px 24px rgba(0,0,0,.5)">' for i, (n, d) in enumerate(names))
    if not t:  # 4:5 only fits two rows of tall cells: crop the cells square
        cw = 280; ch = 280; gx = (1080 - 3 * cw - 2 * g) // 2; gy = top + 180
        cells = ''.join(f'<div style="position:absolute;left:{gx+(i%3)*(cw+g)}px;top:{gy+(i//3)*(ch+g)}px;width:{cw}px;height:{ch}px;background:url({d}{n}.jpg) center 30%/cover;box-shadow:0 10px 24px rgba(0,0,0,.5)"></div>' for i, (n, d) in enumerate(names))
    gh = 3 * ch + 2 * g
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:AB;font-size:{96 if t else 90}px;line-height:1;color:#f6e05e">PICK YOUR<br>COLOUR.</div>'
            + cells +
            f'<div style="position:absolute;left:0;right:0;top:{gy+gh+28}px;text-align:center;font-family:HG;font-weight:600;font-size:30px;color:#fff">Same Amsterdam. 9 of our 30+ palettes.</div>'
            + brand('#fff', 0, gy + gh + 78, center=True) + price('#f6e05e', gy + gh + 132, size=17))
    return page(H, '#0f0f10', body, '#fff')

def magazine(H, wd):
    t = H == 1920
    img = crop(SC + 'final-nocandle.png', (0, 0, 1080, 1350) if not t else (170, 0, 930, 1350), (1080, H), f'{wd}/mag-{H}.jpg')
    top = 250 if t else 30
    lines = [('The street where', 'it all began'), ('30+ colours', 'for any city on earth'), ('Two or three places', 'on one poster')]
    cl = ''.join(f'<div style="margin-bottom:26px"><div style="font-family:AB;font-size:{40 if t else 36}px;line-height:1;text-transform:uppercase;color:#fff">{a}</div><div style="font-family:C;font-style:italic;font-size:{36 if t else 32}px;color:#f3e7cf">{b}</div></div>' for a, b in lines)
    body = (f'<img src="{img}" style="position:absolute;inset:0;width:1080px;height:{H}px">'
            f'<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.45),rgba(0,0,0,0) 38%,rgba(0,0,0,0) 60%,rgba(0,0,0,.35))"></div>'
            f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:PF;font-weight:700;font-size:{300 if t else 290}px;line-height:.95;color:#f7efe2;letter-spacing:-.02em">N°98</div>'
            f'<div style="position:absolute;left:46px;right:46px;top:{top+(300 if t else 286)}px;display:flex;justify-content:space-between;font-family:M;font-size:19px;letter-spacing:.24em;color:#f7efe2"><span>THE PLACES ISSUE</span><span>2027</span><span>MAPS</span></div>'
            f'<div style="position:absolute;left:46px;top:{top+(380 if t else 360)}px;width:{400 if t else 430}px">{cl}</div>'
            f'<div style="position:absolute;right:{60 if t else 44}px;top:{top+(380 if t else 360)}px;width:190px;height:190px;border-radius:50%;background:#f6e05e;color:#111;display:flex;flex-direction:column;align-items:center;justify-content:center;transform:rotate(-10deg);text-align:center">'
            f'<div style="font-family:AB;font-size:22px">FROM</div><div style="font-family:AB;font-size:66px;line-height:.9">€35</div><div style="font-family:M;font-size:13px;letter-spacing:.12em;margin-top:6px">FREE SHIPPING<br>EU &amp; US</div></div>')
    return page(H, '#222', body)

def swiss(H, wd):
    t = H == 1920
    top = 260 if t else 40
    fs = 212 if t else 184
    fh = 660 if t else 600
    body = (f'<div style="position:absolute;left:44px;top:{top}px;font-family:B;font-size:{fs}px;line-height:.86;color:#fbf1e3">ANY CITY.<br>ANY STREET.<br>ANY COLOUR.</div>'
            + frame(SH + 'shelf-ams-navy.jpg', fh, right=60, top=top + round(fs * .86 * 3) + (40 if t else 30), color='#111', pad=16)
            + f'<div style="position:absolute;left:48px;top:{top+round(fs*.86*3)+(40 if t else 20)}px;width:{1080-round(fh*.714)-150}px;font-family:HG;font-weight:600;font-size:{34 if t else 30}px;line-height:1.25;color:#fbf1e3">Type an address, pick your colours, we print and frame it.</div>'
            + f'<div style="position:absolute;left:48px;top:{top+round(fs*.86*3)+(200 if t else 160)}px;color:#fbf1e3"><span style="font-family:C;font-size:44px">N°98</span><span style="font-family:M;font-size:16px;letter-spacing:.34em;margin-left:10px">MAPS</span></div>'
            + f'<div style="position:absolute;left:48px;top:{top+round(fs*.86*3)+(262 if t else 218)}px;font-family:M;font-size:17px;letter-spacing:.16em;color:#fbf1e3;line-height:1.6">FROM €35<br>FREE SHIPPING EU &amp; US</div>')
    return page(H, '#e0492a', body)

def search(H, wd):
    t = H == 1920
    top = 270 if t else 60
    fh = 700 if t else 560
    fy = top + (440 if t else 380)
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:AB;font-size:{84 if t else 78}px;line-height:1.02;color:#15212b">TYPE AN ADDRESS.<br>GET A POSTER.</div>'
            f'<div style="position:absolute;left:90px;right:90px;top:{top+(210 if t else 196)}px;height:96px;background:#fff;border-radius:48px;box-shadow:0 14px 34px rgba(21,33,43,.16);display:flex;align-items:center;padding:0 14px 0 36px">'
            f'<span style="font-size:28px;color:#8a96a0;margin-right:18px">⌕</span><span style="font-family:HG;font-weight:600;font-size:32px;color:#15212b">Keizersgracht, Amsterdam</span><span style="width:3px;height:38px;background:#2f6fd6;margin-left:6px"></span>'
            f'<span style="margin-left:auto;background:#15212b;color:#fff;border-radius:36px;padding:20px 28px;font-family:M;font-size:17px;letter-spacing:.14em">DESIGN IT →</span></div>'
            f'<div style="position:absolute;left:0;right:0;top:{top+(318 if t else 304)}px;text-align:center;font-size:44px;color:#15212b;opacity:.6">↓</div>'
            + frame(SH + 'shelf-ams-parchment.jpg', fh, top=fy)
            + brand('#15212b', 0, fy + fh + 34, acc='#2f6fd6', price=True, center=True))
    return page(H, 'linear-gradient(180deg,#e7eef3,#d5e0e8)', body, '#15212b')

def scrapbook(H, wd):
    t = H == 1920
    top = 280 if t else 70
    ph = crop(SC + 'final-walnut.png', (60, 220, 1060, 1220), (760, 760), f'{wd}/scrap-{H}.jpg')
    py = top + (240 if t else 210)
    tape = lambda x, y, r: f'<div style="position:absolute;left:{x}px;top:{y}px;width:170px;height:46px;background:rgba(246,236,200,.78);transform:rotate({r}deg);box-shadow:0 2px 4px rgba(0,0,0,.12)"></div>'
    body = (f'<div style="position:absolute;left:70px;right:60px;top:{top}px;font-family:K;font-weight:700;font-size:{76 if t else 70}px;line-height:1.05;color:#2b2119">Some places deserve<br>more than a photo.</div>'
            f'<div style="position:absolute;left:150px;top:{py}px;width:820px;background:#fbfaf6;padding:30px 30px 120px;box-shadow:0 18px 40px rgba(40,25,10,.28);transform:rotate(-3deg)">'
            f'<img src="{ph}" style="width:760px;height:760px;display:block;object-fit:cover">'
            f'<div style="position:absolute;left:40px;bottom:32px;font-family:K;font-weight:700;font-size:52px;color:#2b2119">our first place ♡</div></div>'
            + tape(120, py - 14, -18) + tape(830, py + 4, 14)
            + f'<div style="position:absolute;left:70px;top:{py+960+(70 if t else 30)}px;color:#2b2119"><span style="font-family:C;font-size:42px">N°98</span><span style="font-family:M;font-size:16px;letter-spacing:.34em;margin-left:10px">MAPS</span>'
            f'<span style="font-family:M;font-size:16px;letter-spacing:.2em;margin-left:22px">FROM €35 · FREE SHIPPING EU &amp; US</span></div>')
    return page(H, '#c8a477 radial-gradient(circle at 30% 20%, #d8b98e, #b98f5f)', body, '#2b2119')

def steps(H, wd):
    t = H == 1920
    top = 270 if t else 60
    rowh = 300 if t else 270
    mini = crop(SH + 'shelf-ams-parchment.jpg', (700, 1100, 1700, 2100), (230, 230), f'{wd}/st-map.jpg')
    dots = ''.join(f'<span style="width:62px;height:62px;border-radius:50%;background:{c};display:inline-block;margin:6px;border:3px solid #fff"></span>' for c in ('#34507c', '#a3461f', '#3d5a46', '#6c1e2d', '#e9c46a', '#1f5a5c'))
    rows = [('PICK A PLACE', 'Any address, city or coastline.', f'<img src="{mini}" style="width:230px;height:230px;border-radius:18px;object-fit:cover">'),
            ('PICK YOUR COLOURS', '30+ palettes, your own words.', f'<div style="width:240px">{dots}</div>'),
            ('HANG IT', 'Printed, framed, shipped free.', frame(SH + 'shelf-ams-navy.jpg', 230, left=0, top=0, pad=8).replace('position:absolute;', 'position:relative;'))]
    rr = ''.join(f'<div style="position:absolute;left:56px;right:56px;top:{top+(230 if t else 200)+i*rowh}px;height:{rowh-24}px;display:flex;align-items:center;gap:30px;border-top:3px solid #f6e05e">'
                 f'<div style="font-family:B;font-size:190px;line-height:1;color:#f6e05e;width:110px">{i+1}</div>'
                 f'<div style="flex:1"><div style="font-family:AB;font-size:46px;line-height:1.05">{a}</div><div style="font-size:28px;opacity:.8;margin-top:8px">{b}</div></div>{c}</div>'
                 for i, (a, b, c) in enumerate(rows))
    body = (f'<div style="position:absolute;left:56px;top:{top}px;font-family:AB;font-size:{88 if t else 84}px;line-height:1">YOUR POSTER<br>IN 3 STEPS.</div>' + rr
            + brand('#fff', 56, top + (230 if t else 200) + 3 * rowh + 10, acc='#f6e05e', price=True))
    return page(H, '#111214', body, '#fff')

ADS = {
 'type-home': lambda H, wd: mapword(H, wd, 'HOME', SH + 'shelf-ams-navy.jpg', '#efe6d6', '#1b2b45', 'EVERY HOME HAS<br>AN ADDRESS.', 'Put yours on the wall.', 520 if H == 1920 else 470),
 'type-1402': lambda H, wd: mapword(H, wd, '14.02', AP + 'paris-rose-hour.jpg', '#f4dedb', '#5b1f33', 'SKIP THE FLOWERS.<br>GIVE THE PLACE.', 'The street where you met, printed and framed.', 470 if H == 1920 else 420),
 'colour-grid': grid,
 'magazine-cover': magazine,
 'swiss-any-city': swiss,
 'search-address': search,
 'scrapbook': scrapbook,
 'three-steps': steps,
}

if __name__ == '__main__':
    wd = sys.argv[1]; only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
    os.makedirs(wd + '/html', exist_ok=True); os.makedirs(wd + '/out', exist_ok=True)
    lst = []
    for k, f in ADS.items():
        if only and k not in only: continue
        for H in (1350, 1920):
            n = f'{k}-{"4x5" if H == 1350 else "9x16"}'
            open(f'{wd}/html/{n}.html', 'w').write(f(H, wd)); lst.append([n, H])
    json.dump(lst, open(wd + '/list.json', 'w')); print(len(lst), 'ads')
