"""Fifth ad set: sixteen new concepts (ticket, postcard, legend, baby, distance, before and after, neon,
numbers, gift tag, chat, guess the city, minimal, shapes, travel stickers, new home, blueprint).
python3 make5.py <workdir> [only]; then node shot.mjs <workdir>."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make3 import frame, brand, crop
from make4 import FONTS4, price
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../fonts/')
FONTS5 = FONTS4 + f"@font-face{{font-family:KS;src:url({F}kaushan-script-latin-400-normal.woff2)}}\n"
SH = '/tmp/shelf/'; AP = '/tmp/adprints/'; SC = '/home/claude/scene/'

def page(H, bg, body, col='#111'):
    return f'<html><head><style>{FONTS5} body{{height:{H}px;background:{bg};color:{col};font-family:H;position:relative;overflow:hidden}}</style></head><body>{body}</body></html>'

def T(H): return H == 1920
def top0(H, a=270, b=64): return a if T(H) else b

def ticket(H, wd):
    t = T(H); top = top0(H)
    cy = top + (230 if t else 196)
    f = lambda k, v: f'<div><div style="font-family:M;font-size:16px;letter-spacing:.2em;color:#8a7f72">{k}</div><div style="font-family:HG;font-weight:600;font-size:30px;margin-top:4px">{v}</div></div>'
    card_h = 900 if t else 830
    stub = 330 if t else 300
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:AB;font-size:{80 if t else 74}px;line-height:1;color:#f6f0e4">TAKE YOUR CITY<br>HOME.</div>'
            f'<div style="position:absolute;left:90px;right:90px;top:{cy}px;height:{card_h}px;background:#f6f0e4;border-radius:26px;color:#1b2b45;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.35)">'
            f'<div style="padding:34px 44px 0;display:flex;justify-content:space-between;font-family:M;font-size:17px;letter-spacing:.24em"><span>BOARDING PASS</span><span>N°98 MAPS</span></div>'
            f'<div style="padding:20px 44px 0;display:flex;align-items:center;justify-content:space-between;font-family:AB;font-size:118px;line-height:1"><span>AMS</span><span style="font-size:60px;color:#c8872f">✈</span><span>HOME</span></div>'
            f'<div style="padding:26px 44px 0;display:grid;grid-template-columns:1fr 1fr;gap:26px 30px">{f("PASSENGER","You")}{f("SEAT","The sofa")}{f("GATE","Your front door")}{f("BAGGAGE","Only memories")}</div>'
            f'<div style="position:absolute;left:0;right:0;top:{card_h-stub-20}px;border-top:4px dashed #c9bfae"></div>'
            f'<div style="position:absolute;left:44px;top:{card_h-stub+14}px;width:430px"><div style="font-family:C;font-style:italic;font-size:46px;line-height:1.05">Amsterdam, printed and framed for your wall.</div>'
            f'<div style="font-family:M;font-size:16px;letter-spacing:.16em;margin-top:18px;color:#8a7f72">FROM €35 · FREE SHIPPING EU &amp; US</div></div>'
            + frame(SH + 'shelf-ams-navy.jpg', stub - 60, right=56, top=card_h - stub + 10, pad=9) + '</div>'
            f'<div style="position:absolute;left:-30px;top:{cy+card_h-stub-20-30}px;width:60px;height:60px;border-radius:50%;background:#1b2b45"></div>'
            f'<div style="position:absolute;right:-30px;top:{cy+card_h-stub-20-30}px;width:60px;height:60px;border-radius:50%;background:#1b2b45"></div>')
    return page(H, '#1b2b45', body, '#f6f0e4')

def postcard(H, wd):
    t = T(H); top = top0(H, 300, 80)
    wimg = crop(AP + 'ad-lisbon-terracotta.jpg', (200, 900, 2200, 2300), (1000, 700), f'{wd}/pc-{H}.jpg')
    ch = 720 if t else 700
    stamp = crop(AP + 'ad-lisbon-terracotta.jpg', (700, 1200, 1500, 2200), (150, 188), f'{wd}/stamp.jpg')
    body = (f'<div style="position:absolute;left:50px;right:50px;top:{top}px;height:{ch}px;background:#f7efdf;border-radius:10px;box-shadow:0 22px 50px rgba(0,0,0,.25);transform:rotate(-2deg)">'
            f'<div style="position:absolute;inset:18px;border:3px solid #a3461f;border-radius:6px"></div>'
            f'<div style="position:absolute;left:60px;top:70px;font-family:KS;font-size:96px;color:#1f5a5c;transform:rotate(-6deg)">Greetings from</div>'
            f'<div style="position:absolute;left:0;right:0;top:190px;text-align:center;font-family:B;font-size:390px;line-height:.85;background:url({wimg}) center/cover;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke:5px #3b1d10;filter:drop-shadow(8px 8px 0 #1f5a5c)">LISBON</div>'
            f'<div style="position:absolute;right:46px;top:40px;width:170px;height:208px;background:#fff;padding:10px;box-shadow:0 3px 8px rgba(0,0,0,.2);transform:rotate(4deg)"><img src="{stamp}" style="width:150px;height:188px;display:block"></div>'
            f'<div style="position:absolute;left:60px;bottom:50px;font-family:K;font-weight:700;font-size:40px;color:#2b2119">Wish you were here. So I framed it.</div></div>'
            f'<div style="position:absolute;left:0;right:0;top:{top+ch+(80 if t else 60)}px;text-align:center;font-family:AB;font-size:{58 if t else 52}px;line-height:1.05;color:#1d2b33">BRING YOUR FAVOURITE<br>TRIP HOME.</div>'
            + brand('#1d2b33', 0, top + ch + (230 if t else 196), acc='#a3461f', price=True, center=True))
    return page(H, '#cfe1e6', body, '#1d2b33')

ICON = {
 'heart': '<svg viewBox="0 0 24 24" width="46" height="46"><path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z" fill="#a3461f"/></svg>',
 'rings': '<svg viewBox="0 0 24 24" width="46" height="46"><circle cx="9" cy="13" r="6" fill="none" stroke="#a3461f" stroke-width="2.4"/><circle cx="15" cy="13" r="6" fill="none" stroke="#a3461f" stroke-width="2.4"/></svg>',
 'house': '<svg viewBox="0 0 24 24" width="46" height="46"><path d="M3 11 12 3l9 8v10h-6v-6H9v6H3z" fill="#a3461f"/></svg>'}

def legend(H, wd):
    t = T(H); top = top0(H, 270, 70)
    fh = 760 if t else 700
    rows = ''.join(f'<div style="display:flex;align-items:center;gap:20px;margin-bottom:26px">{ICON[i]}<span style="font-family:C;font-style:italic;font-size:42px">{x}</span></div>' for i, x in (('heart', 'Where we met'), ('rings', 'Where we said yes'), ('house', 'Where we live now')))
    fy = top + (190 if t else 160)
    if t:
        lg = f'<div style="position:absolute;left:90px;right:90px;top:{fy+fh+50}px;background:#fbf6ec;border:2px solid #2b2119;padding:28px 36px 6px"><div style="font-family:M;font-size:18px;letter-spacing:.34em;margin-bottom:22px">LEGEND</div>{rows}</div>'
        fr = frame(AP + 'ad-legend-ams.jpg', fh, top=fy)
        by = fy + fh + 50 + 330
    else:
        lg = f'<div style="position:absolute;left:56px;top:{fy+120}px;width:420px;background:#fbf6ec;border:2px solid #2b2119;padding:28px 30px 6px"><div style="font-family:M;font-size:18px;letter-spacing:.34em;margin-bottom:22px">LEGEND</div>{rows}</div>'
        fr = frame(AP + 'ad-legend-ams.jpg', fh, right=60, top=fy)
        by = fy + fh + 40
    body = (f'<div style="position:absolute;left:56px;right:56px;top:{top}px;font-family:C;font-weight:300;font-size:{110 if t else 100}px;line-height:1;text-align:{"center" if t else "left"}">Mark <i>the moments.</i></div>'
            + fr + lg + (brand('#2b2119', 0, by, acc='#a3461f', price=True, center=True) if t else brand('#2b2119', 56, fy + 120 + 360, acc='#a3461f') + f'<div style="position:absolute;left:58px;top:{fy+120+420}px;width:420px;font-size:26px;line-height:1.35;opacity:.85">A heart, rings, a house or a star on the exact spot. Up to three pins.</div>'))
    return page(H, '#efe7d8', body, '#2b2119')

def baby(H, wd):
    t = T(H); top = top0(H, 280, 80)
    fh = 820 if t else 760
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:C;font-weight:300;font-size:{100 if t else 92}px;line-height:1">Welcome home,<br><i>little one.</i></div>'
            + frame(AP + 'ad-baby-utrecht.jpg', fh, top=top + (230 if t else 210), color='#fbfbf8', pad=16)
            + f'<div style="position:absolute;left:0;right:0;top:{top+(230 if t else 210)+fh+36}px;text-align:center;font-size:28px;opacity:.85">The place they were born, with a star on the spot.</div>'
            + brand('#2d3a44', 0, top + (230 if t else 210) + fh + 86, acc='#c79a3b', price=True, center=True))
    return page(H, 'radial-gradient(ellipse 80% 60% at 50% 55%, #f4f7f8, #dfe7ec)', body, '#2d3a44')

def distance(H, wd):
    t = T(H); top = top0(H, 280, 70)
    fh = 860 if t else 740
    body = (f'<div style="position:absolute;left:64px;top:{top}px;font-family:B;font-size:{170 if t else 156}px;line-height:.9;color:#d4af6a">1,864 KM APART.</div>'
            f'<div style="position:absolute;left:66px;top:{top+(150 if t else 138)}px;font-family:C;font-style:italic;font-size:{70 if t else 64}px;color:#f3ebdf">One poster.</div>'
            + frame(AP + 'ad-duo.jpg', fh, top=top + (270 if t else 250), color='#0c0b0a')
            + f'<div style="position:absolute;left:0;right:0;top:{top+(270 if t else 250)+fh+30}px;text-align:center;font-size:27px;color:#f3ebdf;opacity:.9">Amsterdam and Lisbon, side by side. Up to three places on one poster.</div>'
            + brand('#f3ebdf', 0, top + (270 if t else 250) + fh + 76, acc='#d4af6a', price=True, center=True))
    return page(H, '#1d1916', body, '#f3ebdf')

def before_after(H, wd):
    t = T(H); top = top0(H, 280, 60)
    pw = 515; ph = 900 if t else 690
    sw = round(pw * 1000 / ph) if t else 620
    box = (1060 - sw, 300, 1060, 1300) if t else (440, 1157 - round(620 * ph / pw), 1060, 1157)
    a = crop(SC + 'final-walnut-empty.png', box, (pw, ph), f'{wd}/ba-a-{H}.jpg')
    b = crop(SC + 'final-walnut.png', box, (pw, ph), f'{wd}/ba-b-{H}.jpg')
    y = top + (200 if t else 180)
    chip = lambda s_, x: f'<div style="position:absolute;left:{x+22}px;top:{y+22}px;background:#111;color:#fff;font-family:M;font-size:18px;letter-spacing:.28em;padding:10px 16px">{s_}</div>'
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:AB;font-size:{74 if t else 68}px;line-height:1">SAME WALL.<br><span style="color:#a3461f">DIFFERENT STORY.</span></div>'
            f'<img src="{a}" style="position:absolute;left:20px;top:{y}px;width:{pw}px;height:{ph}px">{chip("BEFORE", 20)}'
            f'<img src="{b}" style="position:absolute;left:{20+pw+10}px;top:{y}px;width:{pw}px;height:{ph}px">{chip("AFTER", 20+pw+10)}'
            f'<div style="position:absolute;left:0;right:0;top:{y+ph+34}px;text-align:center;font-family:C;font-style:italic;font-size:46px">Your place, printed and framed.</div>'
            + brand('#111', 0, y + ph + 104, acc='#a3461f', price=True, center=True))
    return page(H, '#efe9df', body)

def neon(H, wd):
    t = T(H); top = top0(H, 280, 60)
    fh = 820 if t else 720
    glow = 'text-shadow:0 0 10px #ff4fd8,0 0 30px #ff4fd8,0 0 60px #ff2fa8'
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:B;font-size:{190 if t else 170}px;line-height:.86;color:#ffe6fb;{glow}">YOUR CITY<br><span style="color:#e6fbff;text-shadow:0 0 10px #35e0ff,0 0 30px #35e0ff,0 0 60px #12a8ff">AFTER DARK.</span></div>'
            + frame(AP + 'ad-neon-berlin.jpg', fh, top=top + (350 if t else 310), color='#050507', extra='box-shadow:0 0 40px rgba(255,79,216,.35),0 0 90px rgba(53,224,255,.25)')
            + brand('#e6fbff', 0, top + (350 if t else 310) + fh + 34, acc='#ff8fe6', price=True, center=True))
    return page(H, 'radial-gradient(ellipse 70% 50% at 50% 60%, #1a1030, #07060b)', body, '#e6fbff')

def numbers(H, wd):
    t = T(H); top = top0(H, 280, 70)
    tiles = [('1', 'address'), ('30+', 'palettes'), ('8', 'sizes'), ('3', 'shapes')]
    tw = 450; th = 360 if t else 330; g = 30; x0 = (1080 - 2 * tw - g) // 2; y0 = top + (190 if t else 170)
    cols = ['#f6e05e', '#e0492a', '#34507c', '#3d5a46']; fc = ['#111', '#fff', '#fff', '#fff']
    tl = ''.join(f'<div style="position:absolute;left:{x0+(i%2)*(tw+g)}px;top:{y0+(i//2)*(th+g)}px;width:{tw}px;height:{th}px;background:{cols[i]};color:{fc[i]};border-radius:20px;padding:30px 34px">'
                 f'<div style="font-family:AB;font-size:150px;line-height:1">{n}</div><div style="font-family:HG;font-weight:600;font-size:40px;margin-top:10px">{w}</div></div>' for i, (n, w) in enumerate(tiles))
    yb = y0 + 2 * th + g
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:AB;font-size:{92 if t else 86}px;line-height:1">SIMPLE MATHS.</div>'
            f'<div style="position:absolute;left:0;right:0;top:{top+(104 if t else 98)}px;text-align:center;font-size:28px;opacity:.8">= one poster that is completely yours.</div>'
            + tl + f'<div style="position:absolute;left:0;right:0;top:{yb+40}px;text-align:center;font-family:C;font-style:italic;font-size:44px">Any address on earth, printed and framed.</div>'
            + brand('#111', 0, yb + 110, acc='#e0492a', price=True, center=True))
    return page(H, '#f3eee4', body)

def gifttag(H, wd):
    t = T(H); top = top0(H, 280, 60)
    fh = 700 if t else 600
    fy = top + (200 if t else 180)
    tag = (f'<div style="position:absolute;left:64px;top:{fy+(fh-250 if not t else fh+60)}px;width:520px;height:250px;background:#fbf4e4;border-radius:14px 60px 60px 14px;box-shadow:0 10px 24px rgba(0,0,0,.25);transform:rotate(-6deg);padding:30px 40px 0 44px;font-family:K;font-weight:700;color:#2b2119">'
           f'<div style="position:absolute;right:36px;top:105px;width:30px;height:30px;border-radius:50%;background:#b98f5f;box-shadow:inset 0 2px 4px rgba(0,0,0,.35)"></div>'
           f'<div style="font-size:38px">To: Dad</div><div style="font-size:38px">From: the kids</div><div style="font-size:30px;color:#a3461f;margin-top:8px;white-space:nowrap">The street you grew up on ♡</div></div>')
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:AB;font-size:{74 if t else 68}px;line-height:1.02;color:#2b2119">THE GIFT THEY\'LL<br>ACTUALLY HANG.</div>'
            + frame(AP + 'rome-champagne-dusk.jpg', fh, right=90, top=fy) + tag
            + brand('#2b2119', 0, (fy + fh + 360) if t else (fy + fh + 34), acc='#7a4226', price=True, center=True))
    return page(H, '#c8a477 radial-gradient(circle at 30% 20%, #d8b98e, #b98f5f)', body, '#2b2119')

def chat(H, wd):
    t = T(H); top = top0(H, 290, 70)
    b = lambda s, me: (f'<div style="display:flex;justify-content:{"flex-end" if me else "flex-start"};margin-bottom:18px"><div style="max-width:700px;padding:22px 30px;border-radius:34px;font-size:34px;line-height:1.25;'
                       f'background:{"#2f4a73" if me else "#ffffff"};color:{"#fff" if me else "#1d1d1f"};box-shadow:0 4px 12px rgba(0,0,0,.08)">{s}</div></div>')
    msgs = b('Do you still remember the street where we had our first date?', False) + b('Of course. Why?', True) + b('No reason :)', False)
    fh = 620 if t else 470
    fy = top + (520 if t else 470)
    body = (f'<div style="position:absolute;left:60px;right:60px;top:{top}px">{msgs}</div>'
            + frame(AP + 'paris-rose-hour.jpg', fh, top=fy)
            + f'<div style="position:absolute;left:0;right:0;top:{fy+fh+30}px;text-align:center;font-family:C;font-style:italic;font-size:46px">Say it with the place.</div>'
            + brand('#1d1d1f', 0, fy + fh + 100, acc='#8a4a5c', price=True, center=True))
    return page(H, 'linear-gradient(180deg,#f2ecea,#e6dcd9)', body, '#1d1d1f')

def guess(H, wd):
    t = T(H); top = top0(H, 280, 60)
    fh = 860 if t else 760
    fw = round(fh * .714)
    fy = top + (210 if t else 180)
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:AB;font-size:{100 if t else 92}px;line-height:1;color:#f0e6c8">GUESS THE CITY.</div>'
            f'<div style="position:absolute;left:0;right:0;top:{top+(110 if t else 102)}px;text-align:center;font-size:29px;color:#f0e6c8;opacity:.85">Answer in the comments.</div>'
            + frame(AP + 'barcelona-deep-teal.jpg', fh, top=fy)
            + f'<div style="position:absolute;left:{(1080-fw)//2+14}px;top:{fy+round(fh*.70)}px;width:{fw-28}px;height:{round(fh*.30)-14}px;background:linear-gradient(180deg,rgba(14,36,38,0),#0e2426 38%);display:flex;align-items:center;justify-content:center;font-family:AB;font-size:64px;letter-spacing:.2em;color:#f0e6c8">? ? ?</div>'
            + f'<div style="position:absolute;left:0;right:0;top:{fy+fh+34}px;text-align:center;font-family:C;font-style:italic;font-size:42px;color:#f0e6c8">Yours can be any city on earth.</div>'
            + brand('#f0e6c8', 0, fy + fh + 100, acc='#e8d9b0', price=True, center=True))
    return page(H, '#173e40', body, '#f0e6c8')

def minimal(H, wd):
    t = T(H)
    fh = 420 if t else 400
    fy = (H - fh) // 2 - (120 if t else 60)
    body = (frame(SH + 'shelf-ams-chalk-line.jpg', fh, top=fy, pad=8, extra='box-shadow:0 18px 40px rgba(0,0,0,.18)')
            + f'<div style="position:absolute;left:0;right:0;top:{fy+fh+80}px;text-align:center;font-family:C;font-weight:300;font-size:64px;color:#2a2a28">Less decor. <i>More meaning.</i></div>'
            + f'<div style="position:absolute;left:0;right:0;top:{fy+fh+180}px;text-align:center;color:#2a2a28"><span style="font-family:C;font-size:32px">N°98</span><span style="font-family:M;font-size:13px;letter-spacing:.34em;margin-left:8px">MAPS</span></div>')
    return page(H, '#f7f5f1', body, '#2a2a28')

def shapes(H, wd):
    t = T(H); top = top0(H, 290, 80)
    fh = 430 if t else 400
    fw = round(fh * .714); g = (1080 - 3 * fw) // 4
    fy = top + (250 if t else 230)
    imgs = [AP + 'ad-heart-paris.jpg', AP + 'ad-circle-copenhagen.jpg', AP + 'ad-diamond-rome.jpg']
    lab = ['A heart', 'A circle', 'A diamond']
    fr = ''.join(frame(im, fh, left=g + i * (fw + g), top=fy + (0 if i != 1 else (-40 if not t else -30)), pad=10) +
                 f'<div style="position:absolute;left:{g+i*(fw+g)}px;width:{fw}px;top:{fy+fh+(24 if i!=1 else -6)}px;text-align:center;font-family:C;font-style:italic;font-size:38px">{lab[i]}</div>' for i, im in enumerate(imgs))
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:C;font-weight:300;font-size:{104 if t else 98}px;line-height:1">Give your place<br><i>a shape.</i></div>'
            + fr + brand('#2b2119', 0, fy + fh + 110, acc='#7a4226', price=True, center=True))
    return page(H, 'radial-gradient(ellipse 80% 60% at 50% 55%, #f5efe6, #e2d8ca)', body, '#2b2119')

def stickers(H, wd):
    t = T(H); top = top0(H, 280, 60)
    src = [('lisbon-midnight-copper', 'LISBON'), ('rome-champagne-dusk', 'ROME'), ('barcelona-deep-teal', 'BARCELONA'), ('copenhagen-royal-velvet', 'COPENHAGEN'), ('paris-rose-hour', 'PARIS')]
    sz = 400 if t else 360
    pos = [(40, 0, -8), (620 if t else 640, 20, 7), (330 if t else 340, 310 if t else 290, -3), (40, 620 if t else 570, 6), (620 if t else 640, 620 if t else 570, -7)]
    y0 = top + (210 if t else 200)
    st = ''
    for (k, name), (x, y, r) in zip(src, pos):
        c = crop(AP + k + '.jpg', (500, 900, 1900, 2300), (sz, sz), f'{wd}/st-{k}-{H}.jpg')
        st += (f'<div style="position:absolute;left:{x}px;top:{y0+y}px;width:{sz+24}px;height:{sz+24}px;border-radius:50%;background:#fff;padding:12px;box-shadow:0 10px 24px rgba(0,0,0,.25);transform:rotate({r}deg)">'
               f'<img src="{c}" style="width:{sz}px;height:{sz}px;border-radius:50%;display:block"><div style="position:absolute;left:0;right:0;bottom:46px;text-align:center"><span style="background:#fff;border-radius:20px;padding:6px 16px;font-family:AB;font-size:22px;letter-spacing:.08em;color:#1d1d1f">{name}</span></div></div>')
    yb = y0 + (620 if t else 570) + sz + 50
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:K;font-weight:700;font-size:{92 if t else 86}px;line-height:1.05;color:#1d2b33">Been there.<br>Framed that.</div>'
            + st + brand('#1d2b33', 0, yb, acc='#a3461f', price=True, center=True))
    return page(H, '#cfe3ee', body, '#1d2b33')

def newhome(H, wd):
    t = T(H); top = top0(H, 280, 60)
    fh = 760 if t else 660
    fy = top + (250 if t else 220)
    body = ('<div style="position:absolute;left:0;right:0;top:0;height:100%;background:repeating-linear-gradient(90deg,rgba(0,0,0,.03) 0 3px,transparent 3px 9px)"></div>'
            f'<div style="position:absolute;left:-40px;right:-40px;top:{top-20}px;height:190px;background:rgba(214,196,160,.75);transform:rotate(-2deg);box-shadow:0 2px 6px rgba(0,0,0,.1)"></div>'
            f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:B;font-size:{150 if t else 140}px;line-height:.9;color:#2b2119">NEW HOME?</div>'
            f'<div style="position:absolute;left:0;right:0;top:{top+(130 if t else 122)}px;text-align:center;font-family:C;font-style:italic;font-size:{50 if t else 46}px;color:#2b2119">Start with the walls.</div>'
            + frame(AP + 'ad-newhome-haarlem.jpg', fh, top=fy)
            + f'<div style="position:absolute;right:70px;top:{fy+fh-120}px;transform:rotate(-8deg);border:4px solid #b3261e;color:#b3261e;font-family:AB;font-size:30px;letter-spacing:.06em;padding:10px 18px;background:rgba(255,255,255,.35)">HANDLE WITH LOVE</div>'
            + brand('#2b2119', 0, fy + fh + 34, acc='#7a3b1c', price=True, center=True))
    return page(H, '#c9a06a', body, '#2b2119')

def blueprint(H, wd):
    t = T(H); top = top0(H, 280, 60)
    fh = 820 if t else 720
    fw = round(fh * .714)
    fy = top + (170 if t else 150)
    x0 = (1080 - fw) // 2
    grid = 'background:#1f3f63;background-image:linear-gradient(rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.08) 1px,transparent 1px);background-size:40px 40px'
    ann = lambda x, y, s, al='left': f'<div style="position:absolute;left:{x}px;top:{y}px;font-family:M;font-size:17px;letter-spacing:.12em;color:#cfe0f0;text-align:{al};line-height:1.4">{s}</div>'
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:M;font-size:{54 if t else 50}px;letter-spacing:.06em;color:#f3f6fa">DRAWN WITH PRECISION.</div>'
            + frame(AP + 'ad-blueprint-rotterdam.jpg', fh, top=fy, color='#f3f6fa', pad=10, extra='box-shadow:none')
            + f'<div style="position:absolute;left:{x0}px;width:{fw}px;top:{fy-34}px;border-top:2px solid #cfe0f0;height:10px;border-left:2px solid #cfe0f0;border-right:2px solid #cfe0f0"></div>'
            + ann(x0, fy - 64, '50 × 70 CM', 'left').replace(f'left:{x0}px', f'left:{x0+fw//2-60}px')
            + f'<div style="position:absolute;left:{x0-34}px;top:{fy}px;height:{fh}px;border-left:2px solid #cfe0f0;width:10px;border-top:2px solid #cfe0f0;border-bottom:2px solid #cfe0f0"></div>'
            + ann(30, fy + fh // 3, '200 GSM<br>MATTE<br>PAPER')
            + ann(x0 + fw + 24, fy + fh // 4, '51.918° N<br>4.483° E')
            + ann(x0 + fw + 24, fy + fh // 2 + 40, 'EVERY<br>STREET<br>TO SCALE')
            + brand('#f3f6fa', 0, fy + fh + 40, acc='#cfe0f0', price=True, center=True))
    return f'<html><head><style>{FONTS5} body{{height:{H}px;{grid};color:#f3f6fa;font-family:H;position:relative;overflow:hidden}}</style></head><body>{body}</body></html>'

ADS = {'boarding-pass': ticket, 'postcard-lisbon': postcard, 'map-legend': legend, 'welcome-baby': baby,
       'distance-duo': distance, 'before-after': before_after, 'neon-after-dark': neon, 'simple-maths': numbers,
       'gift-tag': gifttag, 'chat': chat, 'guess-the-city': guess, 'minimal': minimal, 'shapes': shapes,
       'travel-stickers': stickers, 'new-home': newhome, 'blueprint': blueprint}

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
