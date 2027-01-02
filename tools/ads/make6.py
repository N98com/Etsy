"""Sixth ad set: sixteen more concepts (museum label, dictionary, recipe, vinyl, colour chips, crossword, letter,
book cover, passport, loupe, year in places, days counter, bauhaus, timeline, personality, playing card).
python3 make6.py <workdir> [only]; then node shot.mjs <workdir>."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make3 import frame, brand, crop
from make5 import FONTS5
SH = '/tmp/shelf/'; AP = '/tmp/adprints/'; SC = '/home/claude/scene/'

def page(H, bg, body, col='#111'):
    return f'<html><head><style>{FONTS5} body{{height:{H}px;background:{bg};color:{col};font-family:H;position:relative;overflow:hidden}}</style></head><body>{body}</body></html>'
def T(H): return H == 1920
def top0(H, a=280, b=64): return a if T(H) else b
def mono(s, size=17, col='inherit', ls='.2em'): return f'<span style="font-family:M;font-size:{size}px;letter-spacing:{ls};color:{col}">{s}</span>'

def museum(H, wd):
    t = T(H); top = top0(H, 330, 110)
    fh = 820 if t else 720
    fw = round(fh * .714)
    x = 110 if not t else (1080 - fw) // 2
    lab_y = top + 260 if not t else top + fh + 70
    lab_x = x + fw + 60 if not t else (1080 - 420) // 2
    label = (f'<div style="position:absolute;left:{lab_x}px;top:{lab_y}px;width:{340 if not t else 420}px;background:#fff;padding:26px 28px;box-shadow:0 2px 8px rgba(0,0,0,.08);color:#222">'
             f'<div style="font-family:HG;font-weight:600;font-size:26px">Amsterdam, 2016</div><div style="font-family:C;font-style:italic;font-size:26px;margin-top:6px">Where it all began</div>'
             f'<div style="font-size:18px;line-height:1.5;margin-top:14px;color:#555">Ink on 200 gsm matte paper,<br>solid pine frame.</div><div style="font-size:18px;margin-top:10px;color:#555">Private collection of: you.</div></div>')
    body = (f'<div style="position:absolute;left:0;right:0;top:0;height:{H}px;background:linear-gradient(180deg,#f7f6f3 0%,#efede8 82%,#d9d5cc 82.2%,#e4e0d8 100%)"></div>'
            f'<div style="position:absolute;left:0;right:0;top:{top-(170 if t else 80)}px;text-align:center;font-family:C;font-weight:300;font-size:{76 if t else 60}px;color:#222">Some places belong <i>in a museum.</i></div>'
            + frame(SH + 'shelf-ams-bordeaux.jpg', fh, left=x, top=top, extra='box-shadow:0 30px 50px rgba(0,0,0,.18),0 6px 12px rgba(0,0,0,.12)') + label
            + (brand('#222', 0, lab_y + 330, acc='#6c1e2d', price=True, center=True) if t else brand('#222', lab_x, lab_y + 330, acc='#6c1e2d') + f'<div style="position:absolute;left:{lab_x+2}px;top:{lab_y+388}px;width:340px">{mono("FROM €35 · FREE SHIPPING EU &amp; US", 14, "#6c1e2d", ".14em")}</div>'))
    return page(H, '#f3f1ed', body, '#222')

def dictionary(H, wd):
    t = T(H); top = top0(H, 300, 90)
    fh = 700 if t else 560
    body = (f'<div style="position:absolute;left:80px;right:80px;top:{top}px;color:#1c1c1c">'
            f'<div style="font-family:PF;font-weight:700;font-size:{150 if t else 132}px;line-height:1">home</div>'
            f'<div style="font-family:M;font-size:26px;color:#777;margin-top:8px">/həʊm/ &nbsp;<i style="font-family:C;font-size:32px">noun</i></div>'
            f'<div style="font-family:C;font-size:{42 if t else 38}px;line-height:1.25;margin-top:28px"><b style="font-family:HG">1.</b> the place where one lives.</div>'
            f'<div style="font-family:C;font-size:{42 if t else 38}px;line-height:1.25;margin-top:14px"><b style="font-family:HG">2.</b> an address you never quite forget, even after you leave.</div>'
            f'<div style="font-family:C;font-style:italic;font-size:{34 if t else 30}px;color:#777;margin-top:18px">"We framed our first home and hung it in our new one."</div></div>'
            + frame(SH + 'shelf-ams-navy.jpg', fh, right=80, top=H - fh - (400 if t else 70))
            + brand('#1c1c1c', 80, H - (430 if t else 120), acc='#34507c', price=False)
            + f'<div style="position:absolute;left:82px;top:{H-(372 if t else 66)}px">{mono("FROM €35 · FREE SHIPPING", 15, "#34507c")}</div>')
    return page(H, '#fbfaf7', body, '#1c1c1c')

def recipe(H, wd):
    t = T(H); top = top0(H, 290, 70)
    ing = ['1 address that means something', 'A pinch of nostalgia', 'Your favourite colours (30+ to choose from)', 'Your own words underneath', '1 frame, black, white or natural']
    li = ''.join(f'<div style="display:flex;gap:16px;margin-bottom:14px"><span style="color:#b3261e">•</span><span>{x}</span></div>' for x in ing)
    fh = 520 if t else 440
    card_h = 900 if t else 830
    body = (f'<div style="position:absolute;left:60px;right:60px;top:{top}px;height:{card_h}px;background:#fffdf8;border-radius:8px;box-shadow:0 18px 40px rgba(60,40,20,.2);'
            f'background-image:repeating-linear-gradient(180deg,transparent 0 55px,rgba(120,160,200,.25) 55px 57px);padding:50px 56px">'
            f'<div style="font-family:K;font-weight:700;font-size:{64 if t else 58}px;color:#b3261e;line-height:1">Recipe for the perfect gift</div>'
            f'<div style="font-family:M;font-size:16px;letter-spacing:.2em;color:#888;margin:18px 0 26px">SERVES: SOMEONE YOU LOVE · PREP: 5 MINUTES</div>'
            f'<div style="font-family:K;font-weight:700;font-size:{34 if t else 31}px;color:#2b2119;line-height:1.25">{li}</div>'
            f'<div style="font-family:K;font-weight:700;font-size:{34 if t else 31}px;color:#2b2119;margin-top:14px">Method: we print it, frame it and ship it free.</div></div>'
            + frame(AP + 'rome-champagne-dusk.jpg', fh, right=70, top=top + card_h - (fh // 2 if not t else 120), extra='transform:rotate(4deg)')
            + brand('#2b2119', 70, top + card_h + (230 if t else 40), acc='#b3261e', price=not t))
    return page(H, '#e8dcc7', body, '#2b2119')

def vinyl(H, wd):
    t = T(H); top = top0(H, 290, 70)
    s = 640 if t else 600
    cov = crop(AP + 'ad-lisbon-terracotta.jpg', (200, 700, 2200, 2700), (s, s), f'{wd}/vinyl-{H}.jpg')
    y = top + (200 if t else 180)
    x = 60
    tracks = ['The tram up the hill', 'Sunset at the viewpoint', 'Where we met', 'Pastéis at 2 a.m.']
    tr = ''.join(f'<div style="display:flex;gap:16px;font-size:28px;margin-bottom:10px"><span style="font-family:M;color:#a3461f">0{i+1}</span>{x_}</div>' for i, x_ in enumerate(tracks))
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:AB;font-size:{70 if t else 64}px;line-height:1;color:#f4ead8">YOUR CITY\'S<br>GREATEST HITS.</div>'
            f'<div style="position:absolute;left:{x+s-300}px;top:{y+20}px;width:{s-40}px;height:{s-40}px;border-radius:50%;background:repeating-radial-gradient(circle,#111 0 2px,#1c1c1c 2px 5px);box-shadow:0 10px 30px rgba(0,0,0,.5)">'
            f'<div style="position:absolute;left:50%;top:50%;width:190px;height:190px;margin:-95px 0 0 -95px;border-radius:50%;background:#a3461f;display:flex;align-items:center;justify-content:center;font-family:C;font-size:30px;color:#f4ead8">N°98</div></div>'
            f'<img src="{cov}" style="position:absolute;left:{x}px;top:{y}px;width:{s}px;height:{s}px;box-shadow:0 16px 40px rgba(0,0,0,.5)">'
            f'<div style="position:absolute;left:{x+24}px;top:{y+24}px;font-family:B;font-size:64px;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.4)">LISBON</div>'
            f'<div style="position:absolute;left:70px;top:{y+s+50}px;color:#f4ead8">{tr}</div>'
            + brand('#f4ead8', 70, y + s + (260 if t else 230), acc='#e9a36b', price=True))
    return page(H, '#1a1614', body, '#f4ead8')

def chips(H, wd):
    t = T(H); top = top0(H, 290, 60)
    items = [('shelf-ams-navy', SH, 'Old Navy', '#34507c', '01'), ('shelf-ams-terracotta-sun', SH, 'Terracotta Sun', '#c0582e', '02'),
             ('ad-ams-rose-hour', AP, 'Rosé Hour', '#a5566c', '03'), ('shelf-ams-forest-brass', SH, 'Forest Brass', '#3d5a46', '04'),
             ('ad-ams-deep-teal', AP, 'Deep Teal', '#1f5a5c', '05'), ('shelf-ams-champagne', SH, 'Champagne Dusk', '#8a7358', '06')]
    cw = 300; ch = 420 if t else 380; g = 30; x0 = (1080 - 3 * cw - 2 * g) // 2; y0 = top + (190 if t else 170)
    c = ''.join(f'<div style="position:absolute;left:{x0+(i%3)*(cw+g)}px;top:{y0+(i//3)*(ch+g)}px;width:{cw}px;height:{ch}px;background:#fff;box-shadow:0 8px 22px rgba(0,0,0,.12)">'
                f'<div style="height:{ch-110}px;background:url({d}{n}.jpg) center 35%/cover"></div>'
                f'<div style="padding:14px 18px"><div style="font-family:HG;font-weight:600;font-size:24px;color:#1c1c1c">N°98 {code}</div><div style="font-size:22px;color:#555">{name}</div></div></div>'
                for i, (n, d, name, col, code) in enumerate(items))
    yb = y0 + 2 * ch + g
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:AB;font-size:{76 if t else 70}px;line-height:1">FIND YOUR SHADE.</div>'
            f'<div style="position:absolute;left:0;right:0;top:{top+(94 if t else 86)}px;text-align:center;font-size:28px;opacity:.8">Same Amsterdam, six of our 30+ palettes.</div>'
            + c + brand('#1c1c1c', 0, yb + 40, acc='#a3461f', price=True, center=True))
    return page(H, '#ecebe7', body, '#1c1c1c')

def crossword(H, wd):
    t = T(H); top = top0(H, 290, 60)
    cells = {}
    for i, ch_ in enumerate('STREET'): cells[(4, i)] = ch_
    for i, ch_ in enumerate('HOME'): cells[(1 + i, 3)] = ch_
    for i, ch_ in enumerate('CITY'): cells[(2 + i, 1)] = ch_
    num = {(4, 0): '2', (1, 3): '1', (2, 1): '3'}
    cs = 96 if t else 86
    gx = 90; gy = top + (200 if t else 180)
    g = ''
    for r in range(6):
        for c in range(6):
            x = gx + c * cs; y = gy + r * cs
            if (r, c) in cells:
                g += (f'<div style="position:absolute;left:{x}px;top:{y}px;width:{cs}px;height:{cs}px;background:#fff;border:3px solid #1c1c1c;box-sizing:border-box;'
                      f'display:flex;align-items:center;justify-content:center;font-family:AB;font-size:{cs*.5}px;color:{"#b3261e" if (r,c)==(4,3) else "#1c1c1c"}">{cells[(r,c)]}'
                      + (f'<span style="position:absolute;left:6px;top:2px;font-family:M;font-size:15px">{num[(r,c)]}</span>' if (r, c) in num else '') + '</div>')
    clues = [('1 DOWN', 'Where the heart is (4)'), ('2 ACROSS', 'Where you met, literally (6)'), ('3 DOWN', 'Any ___ on earth (4)')]
    cl = ''.join(f'<div style="margin-bottom:16px"><div style="font-family:M;font-size:16px;letter-spacing:.2em;color:#b3261e">{a}</div><div style="font-family:C;font-size:32px">{b}</div></div>' for a, b in clues)
    fh = 560 if t else 470
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:C;font-weight:300;font-size:{100 if t else 92}px;line-height:1">Solved: <i>the perfect gift.</i></div>'
            + g + f'<div style="position:absolute;left:{gx+6*cs+20}px;top:{gy+cs}px;width:{1080-gx-6*cs-80}px">{cl}</div>'
            + (frame(SH + 'shelf-ams-parchment.jpg', fh, right=80, top=gy + 6 * cs + 30) if True else '')
            + brand('#1c1c1c', 90, gy + 6 * cs + fh - 20, acc='#b3261e', price=False)
            + f'<div style="position:absolute;left:92px;top:{gy+6*cs+fh+36}px">{mono("FROM €35 · FREE SHIPPING EU &amp; US", 15, "#b3261e")}</div>')
    return page(H, '#f4efe6', body, '#1c1c1c')

def letter(H, wd):
    t = T(H); top = top0(H, 280, 60)
    txt = ('Dear Mum,<br><br>Remember the little street with the bakery on the corner, where you walked me to school every morning?'
           '<br><br>I found a way to bring it home.<br><br>Love, Sam x')
    lh = 860 if t else 820
    fh = 520 if t else 460
    body = (f'<div style="position:absolute;left:60px;width:{700 if not t else 800}px;top:{top}px;height:{lh}px;background:#fffdf6;box-shadow:0 18px 40px rgba(0,0,0,.18);transform:rotate(-2deg);padding:56px 58px;'
            f'font-family:K;font-weight:700;font-size:{40 if t else 38}px;line-height:1.35;color:#24305e">{txt}</div>'
            + frame(AP + 'chicago-parchment-sepia.jpg', fh, right=60, top=top + lh - (120 if not t else -60), extra='transform:rotate(3deg)')
            + brand('#2b2119', 70, top + lh + (fh - 20 if t else 60), acc='#7a4226', price=True))
    return page(H, '#d9cbb3', body, '#2b2119')

def book(H, wd):
    t = T(H); top = top0(H, 290, 60)
    bh = 880 if t else 800; bw = round(bh * .68)
    x = (1080 - bw) // 2; y = top + (200 if t else 170)
    cov = crop(AP + 'paris-rose-hour.jpg', (200, 300, 2200, 3240), (bw, bh), f'{wd}/book-{H}.jpg')
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:C;font-weight:300;font-size:{96 if t else 90}px;line-height:1">Every story <i>has a setting.</i></div>'
            f'<div style="position:absolute;left:{x}px;top:{y}px;width:{bw}px;height:{bh}px;box-shadow:20px 26px 50px rgba(0,0,0,.35);border-radius:4px 10px 10px 4px;overflow:hidden">'
            f'<img src="{cov}" style="width:100%;height:100%;display:block">'
            f'<div style="position:absolute;left:0;top:0;bottom:0;width:34px;background:linear-gradient(90deg,rgba(0,0,0,.35),rgba(255,255,255,.12) 45%,rgba(0,0,0,.2))"></div>'
            f'<div style="position:absolute;left:0;right:0;top:60px;text-align:center;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.5)"><div style="font-family:PF;font-weight:700;font-size:64px;line-height:1">The Story<br>of Us</div>'
            f'<div style="font-family:M;font-size:18px;letter-spacing:.3em;margin-top:22px">A LOVE STORY SET IN PARIS</div></div></div>'
            f'<div style="position:absolute;left:0;right:0;top:{y+bh+40}px;text-align:center;font-size:28px;opacity:.85">Put the place where yours began on the wall.</div>'
            + brand('#2a1424', 0, y + bh + 92, acc='#a5566c', price=True, center=True))
    return page(H, 'radial-gradient(ellipse 80% 60% at 50% 55%, #f6ebe9, #e5d3d0)', body, '#2a1424')

def passport(H, wd):
    t = T(H); top = top0(H, 290, 60)
    bg = ('background:#e9e4d4;background-image:repeating-radial-gradient(circle at 30% 40%, rgba(90,110,130,.07) 0 2px, transparent 2px 14px),'
          'repeating-linear-gradient(45deg, rgba(90,110,130,.05) 0 1px, transparent 1px 12px)')
    st = [('LISBON', '14 AUG 2019', '#1f5a5c', 'circle', 60, 0, -12), ('ROME', '02 MAY 2021', '#b3261e', 'rect', 560, 30, 8),
          ('COPENHAGEN', '23 DEC 2022', '#3b2b7a', 'rect', 80, 330, 5), ('BARCELONA', '09 JUL 2024', '#a3461f', 'circle', 600, 330, -9)]
    y0 = top + (190 if t else 170)
    s = ''
    for name, d, col, shp, x, y, r in st:
        rad = '50%' if shp == 'circle' else '14px'
        w = 320 if shp == 'circle' else 380; h = 320 if shp == 'circle' else 220
        s += (f'<div style="position:absolute;left:{x}px;top:{y0+y}px;width:{w}px;height:{h}px;border:6px double {col};border-radius:{rad};color:{col};transform:rotate({r}deg);'
              f'display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:.88;mix-blend-mode:multiply">'
              f'<div style="font-family:M;font-size:16px;letter-spacing:.3em">ARRIVED</div><div style="font-family:AB;font-size:{44 if len(name)<8 else 36}px;line-height:1.1">{name}</div><div style="font-family:M;font-size:20px;letter-spacing:.14em">{d}</div></div>')
    fh = 560 if t else 480
    fy = y0 + 620 if t else y0 + 580
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:AB;font-size:{70 if t else 64}px;line-height:1;color:#1d2b33">STAMP YOUR STORY<br>ON THE WALL.</div>'
            + s + frame(AP + 'lisbon-midnight-copper.jpg', fh, top=fy)
            + brand('#1d2b33', 0, fy + fh + 30, acc='#1f5a5c', price=True, center=True) if t else
            f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:AB;font-size:64px;line-height:1;color:#1d2b33">STAMP YOUR STORY<br>ON THE WALL.</div>'
            + s + frame(AP + 'lisbon-midnight-copper.jpg', 400, right=80, top=y0 + 630)
            + f'<div style="position:absolute;left:70px;top:{y0+660}px;width:560px;font-family:C;font-style:italic;font-size:44px;line-height:1.1;color:#1d2b33">Bring your favourite trip home, printed and framed.</div>'
            + brand('#1d2b33', 70, y0 + 800, acc='#1f5a5c', price=False)
            + f'<div style="position:absolute;left:72px;top:{y0+858}px">{mono("FROM €35 · FREE SHIPPING EU &amp; US", 15, "#1f5a5c")}</div>')
    return f'<html><head><style>{FONTS5} body{{height:{H}px;{bg};color:#1d2b33;font-family:H;position:relative;overflow:hidden}}</style></head><body>{body}</body></html>'

def loupe(H, wd):
    t = T(H); top = top0(H, 290, 60)
    fh = 900 if t else 800
    fw = round(fh * .714); x = 90; y = top + (200 if t else 170)
    zoom = crop(SH + 'shelf-ams-parchment.jpg', (1050, 1500, 1550, 2000), (380, 380), f'{wd}/loupe.jpg')
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:AB;font-size:{76 if t else 70}px;line-height:1">ZOOM IN.<br><span style="color:#8a5a34">IT\'S ALL THERE.</span></div>'
            + frame(SH + 'shelf-ams-parchment.jpg', fh, left=x, top=y)
            + f'<div style="position:absolute;left:{x+fw-170}px;top:{y+fh//2-140}px;width:420px;height:420px;border-radius:50%;border:18px solid #1c1c1c;overflow:hidden;box-shadow:0 20px 40px rgba(0,0,0,.35),inset 0 0 30px rgba(0,0,0,.25)">'
            f'<img src="{zoom}" style="width:384px;height:384px;display:block"></div>'
            f'<div style="position:absolute;left:{x+fw+200}px;top:{y+fh//2+250}px;width:40px;height:220px;background:#1c1c1c;border-radius:20px;transform:rotate(-40deg);transform-origin:top center"></div>'
            f'<div style="position:absolute;left:0;right:0;top:{y+fh+34}px;text-align:center;font-size:28px;opacity:.85">Every street, canal and bridge, drawn in fine detail.</div>'
            + brand('#1c1c1c', 0, y + fh + 84, acc='#8a5a34', price=True, center=True))
    return page(H, '#efe8dc', body, '#1c1c1c')

def yearinplaces(H, wd):
    t = T(H); top = top0(H, 290, 70)
    items = [('paris-rose-hour', 'The city where we met'), ('rome-champagne-dusk', 'The trip we still talk about'), ('ad-newhome-haarlem', 'Our first home')]
    rows = ''
    for i, (k, s) in enumerate(items):
        c = crop(AP + k + '.jpg', (500, 1000, 1700, 2200), (170, 170), f'{wd}/yr-{k}.jpg')
        rows += (f'<div style="display:flex;align-items:center;gap:30px;margin-bottom:34px"><div style="font-family:AB;font-size:96px;width:70px;color:#fff">{i+1}</div>'
                 f'<img src="{c}" style="width:170px;height:170px;border-radius:14px"><div style="font-family:HG;font-weight:600;font-size:38px;color:#fff;line-height:1.15">{s}</div></div>')
    body = (f'<div style="position:absolute;left:70px;right:60px;top:{top}px;font-family:AB;font-size:{104 if t else 96}px;line-height:.95;color:#fff">YOUR YEAR<br>IN PLACES.</div>'
            f'<div style="position:absolute;left:70px;right:60px;top:{top+(260 if t else 240)}px">{rows}</div>'
            f'<div style="position:absolute;left:70px;right:60px;top:{top+(260 if t else 240)+3*204+20}px;font-family:C;font-style:italic;font-size:{52 if t else 48}px;color:#fff">Frame the one that mattered most.</div>'
            + brand('#fff', 70, top + (260 if t else 240) + 3 * 204 + 110, acc='#ffe08a', price=True))
    return page(H, 'linear-gradient(160deg,#3b1f6e 0%,#a3345f 55%,#f08a3e 100%)', body, '#fff')

def days(H, wd):
    t = T(H); top = top0(H, 290, 70)
    fh = 700 if t else 560
    body = (f'<div style="position:absolute;left:70px;top:{top}px;font-family:B;font-size:{300 if t else 270}px;line-height:.85;color:#7a3b1c">2,190</div>'
            f'<div style="position:absolute;left:74px;top:{top+(250 if t else 226)}px;font-family:AB;font-size:{56 if t else 52}px;line-height:1">DAYS.</div>'
            f'<div style="position:absolute;left:74px;top:{top+(330 if t else 300)}px;width:560px;font-family:C;font-size:{44 if t else 40}px;line-height:1.15">Six years in one little apartment. <i>Some addresses deserve more than a memory.</i></div>'
            + frame(AP + 'ad-newhome-haarlem.jpg', fh, right=70, top=top + (560 if t else 300) if t else top + 300)
            + brand('#2b2119', 74, top + (560 if t else 300) + fh + (40 if t else -160) if t else top + 700, acc='#7a3b1c', price=False)
            + f'<div style="position:absolute;left:76px;top:{(top+560+fh+98) if t else (top+758)}px">{mono("FROM €35 · FREE SHIPPING EU &amp; US", 15, "#7a3b1c")}</div>')
    return page(H, '#efe5d4', body, '#2b2119')

def bauhaus(H, wd):
    t = T(H); top = top0(H, 290, 60)
    cs = 520 if t else 470
    cy = top + (560 if t else 470)
    circ = crop(AP + 'ad-circle-copenhagen.jpg', (300, 700, 2100, 2500), (cs, cs), f'{wd}/bh-{H}.jpg')
    body = (f'<div style="position:absolute;left:60px;top:{top}px;font-family:AB;font-size:{112 if t else 100}px;line-height:.92;color:#1c1c1c">FORM<br>FOLLOWS<br><span style="color:#d7372b">FEELING.</span></div>'
            f'<div style="position:absolute;right:0;top:{top}px;width:300px;height:{cs}px;background:#f2b233"></div>'
            f'<div style="position:absolute;left:0;top:{cy+cs-140}px;width:480px;height:240px;background:#24509a"></div>'
            f'<div style="position:absolute;right:{70 if t else 90}px;top:{cy-60}px;width:{cs}px;height:{cs}px;border-radius:50%;overflow:hidden;box-shadow:0 14px 30px rgba(0,0,0,.25)"><img src="{circ}" style="width:100%;height:100%;display:block"></div>'
            f'<div style="position:absolute;left:{70 if t else 60}px;top:{cy+cs+(140 if t else 120)}px;width:{520 if t else 480}px;font-size:28px;line-height:1.3">Your place in a circle, a heart or a diamond. Printed and framed.</div>'
            + brand('#1c1c1c', 70 if t else 60, cy + cs + (250 if t else 210), acc='#d7372b', price=not t) if True else '')
    return page(H, '#f1ece1', body, '#1c1c1c')

def timeline(H, wd):
    t = T(H); top = top0(H, 290, 60)
    fh = 760 if t else 620
    ly = top + (230 if t else 200)
    pts = [(120, '2016', 'We met'), (540, '2021', 'We said yes'), (960, '2027', 'We framed it')]
    tl = f'<div style="position:absolute;left:120px;right:120px;top:{ly+30}px;height:4px;background:#2b2119"></div>'
    for x, y_, s in pts:
        tl += (f'<div style="position:absolute;left:{x-18}px;top:{ly+14}px;width:36px;height:36px;border-radius:50%;background:{"#a3461f" if y_=="2027" else "#2b2119"}"></div>'
               f'<div style="position:absolute;left:{x-150}px;width:300px;top:{ly-40}px;text-align:center;font-family:AB;font-size:34px">{y_}</div>'
               f'<div style="position:absolute;left:{x-150}px;width:300px;top:{ly+64}px;text-align:center;font-family:C;font-style:italic;font-size:36px">{s}</div>')
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:C;font-weight:300;font-size:{92 if t else 86}px;line-height:1">Your story, <i>in places.</i></div>'
            + tl + frame(AP + 'ad-trio.jpg', fh, top=ly + 150, color='#141210')
            + f'<div style="position:absolute;left:0;right:0;top:{ly+150+fh+30}px;text-align:center;font-size:27px;opacity:.85">Up to three places on one poster.</div>'
            + brand('#2b2119', 0, ly + 150 + fh + 78, acc='#a3461f', price=True, center=True))
    return page(H, '#efe7d8', body, '#2b2119')

def personality(H, wd):
    t = T(H); top = top0(H, 290, 60)
    q = [('Night owl', 'Midnight Copper', 'lisbon-midnight-copper', AP), ('Romantic', 'Rosé Hour', 'paris-rose-hour', AP),
         ('Minimalist', 'Chalk Line', 'shelf-ams-chalk-line', SH), ('Old soul', 'Parchment Sepia', 'chicago-parchment-sepia', AP)]
    cw = 470; ch = 440; g = 26 if not t else 40; x0 = (1080 - 2 * cw - g) // 2; y0 = top + (200 if t else 180)
    c = ''.join(f'<div style="position:absolute;left:{x0+(i%2)*(cw+g)}px;top:{y0+(i//2)*(ch+g)}px;width:{cw}px;height:{ch}px;border-radius:18px;overflow:hidden;background:url({d}{k}.jpg) center 8%/cover">'
                f'<div style="position:absolute;left:0;right:0;bottom:0;padding:22px 24px;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.72))"><div style="font-family:AB;font-size:38px;color:#fff">{a}</div>'
                f'<div style="font-family:C;font-style:italic;font-size:32px;color:#f3e7cf">→ {b}</div></div></div>' for i, (a, b, k, d) in enumerate(q))
    yb = y0 + 2 * ch + g
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:AB;font-size:{84 if t else 78}px;line-height:1">WHICH ONE<br>ARE YOU?</div>'
            + c + f'<div style="position:absolute;left:0;right:0;top:{yb+26}px;text-align:center;font-size:28px">Tell us in the comments. 30+ palettes for any city.</div>'
            + brand('#1c1c1c', 0, yb + 76, acc='#a3461f', price=True, center=True))
    return page(H, '#f3eee4', body, '#1c1c1c')

def card(H, wd):
    t = T(H); top = top0(H, 290, 60)
    chh = 900 if t else 800; cw = round(chh * .7)
    x = (1080 - cw) // 2; y = top + (200 if t else 180)
    heart = crop(AP + 'ad-heart-paris.jpg', (400, 500, 2000, 2100), (cw - 140, cw - 140), f'{wd}/card-{H}.jpg')
    corner = lambda pos: f'<div style="position:absolute;{pos};text-align:center;color:#b3261e;line-height:.9"><div style="font-family:PF;font-weight:700;font-size:64px">A</div><div style="font-size:46px">♥</div></div>'
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:C;font-weight:300;font-size:{100 if t else 94}px;line-height:1">Play <i>your ace.</i></div>'
            f'<div style="position:absolute;left:{x}px;top:{y}px;width:{cw}px;height:{chh}px;background:#fffdf9;border-radius:34px;box-shadow:0 24px 50px rgba(0,0,0,.35);transform:rotate(-4deg)">'
            + corner('left:30px;top:24px') + corner('right:30px;bottom:24px;transform:rotate(180deg)')
            + f'<img src="{heart}" style="position:absolute;left:70px;top:{(chh-(cw-140))//2}px;width:{cw-140}px;height:{cw-140}px;mix-blend-mode:multiply"></div>'
            f'<div style="position:absolute;left:0;right:0;top:{y+chh+40}px;text-align:center;font-size:28px;color:#fbe9ea">The street where you met, in a heart. For Valentine\'s Day.</div>'
            + brand('#fbe9ea', 0, y + chh + 92, acc='#f3b1bc', price=True, center=True))
    return page(H, 'radial-gradient(ellipse 80% 60% at 50% 50%, #8e1f33, #4a0c19)', body, '#fbe9ea')

ADS = {'museum-label': museum, 'dictionary-home': dictionary, 'recipe-card': recipe, 'vinyl-lisbon': vinyl, 'colour-chips': chips,
       'crossword': crossword, 'letter-to-mum': letter, 'book-cover': book, 'passport-stamps': passport, 'loupe': loupe,
       'year-in-places': yearinplaces, 'days-counter': days, 'bauhaus': bauhaus, 'timeline': timeline, 'which-one-are-you': personality,
       'play-your-ace': card}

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
