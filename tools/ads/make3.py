"""Third ad set (new concepts): this or that, coordinates, crossed out gift list, multi place, detail, quote.
python3 make3.py <workdir> [only,keys]; then node shot.mjs <workdir>."""
import json, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make import FONTS
SH = '/tmp/shelf/'; AP = '/tmp/adprints/'; SC = '/home/claude/scene/'

def frame(img, h, left=None, top=0, right=None, color='#141210', pad=14, ratio=0.714, extra=''):
    w = round(h * ratio)
    pos = f'left:{left}px;' if left is not None else (f'right:{right}px;' if right is not None else f'left:50%;transform:translateX(-50%);')
    return (f'<div style="position:absolute;{pos}top:{top}px;width:{w}px;height:{h}px;background:{color};padding:{pad}px;'
            f'box-shadow:0 34px 64px rgba(0,0,0,.34),0 8px 16px rgba(0,0,0,.22);{extra}"><img src="{img}" style="width:100%;height:100%;object-fit:cover;display:block"></div>')

def brand(col, x, y, acc=None, price=False, center=False):
    acc = acc or col
    p = f'<span style="font-family:M;font-size:16px;letter-spacing:.2em;color:{acc};margin-left:22px">FROM €35 · FREE SHIPPING EU &amp; US</span>' if price else ''
    pos = 'left:0;right:0;text-align:center;' if center else f'left:{x}px;'
    return f'<div style="position:absolute;{pos}top:{y}px;color:{col}"><span style="font-family:C;font-size:38px">N°98</span><span style="font-family:M;font-size:15px;letter-spacing:.34em;margin-left:10px">MAPS</span>{p}</div>'

def page(H, bg, body, col='#211c18'):
    return f'<html><head><style>{FONTS} body{{height:{H}px;background:{bg};color:{col};font-family:H;position:relative}} i{{font-style:italic}}</style></head><body>{body}</body></html>'

def crop(src, box, size, out):
    Image.open(src).convert('RGB').crop(box).resize(size, Image.LANCZOS).save(out, quality=94)
    return out

def tot_light_dark(H, wd):
    t = H == 1920
    top = 260 if t else 52
    ph = 560 if t else 540
    y1 = top + (250 if t else 210); y2 = y1 + ph + 18
    a = crop(SC + 'hero-parchment.png', (760, 945 - round(1240 * ph / 1080), 2000, 945), (1080, ph), f'{wd}/tld-a-{H}.jpg')
    b = crop(SC + 'hero-champagne.png', (760, 945 - round(1240 * ph / 1080), 2000, 945), (1080, ph), f'{wd}/tld-b-{H}.jpg')
    num = lambda n, y: f'<div style="position:absolute;left:44px;top:{y+26}px;width:78px;height:78px;border-radius:50%;background:#f4efe6;color:#211c18;font-family:C;font-size:54px;line-height:74px;text-align:center">{n}</div>'
    body = (f'<div style="position:absolute;left:60px;top:{top}px;font-family:C;font-weight:300;font-size:{100 if t else 92}px;line-height:1">Light <i>or</i> dark?</div>'
            f'<div style="position:absolute;left:62px;top:{top+(118 if t else 106)}px;font-size:27px;opacity:.85">Same street, same room. Comment 1 or 2.</div>'
            f'<img src="{a}" style="position:absolute;left:0;top:{y1}px;width:1080px;height:{ph}px">{num(1, y1)}'
            f'<img src="{b}" style="position:absolute;left:0;top:{y2}px;width:1080px;height:{ph}px">{num(2, y2)}')
    body += brand('#211c18', 62, y2 + ph + 22) if t else f'<div style="position:absolute;right:190px;top:{top+14}px">{brand("#211c18", 0, 0)}</div>'
    return page(H, '#efe9df', body)

def tot_two(H, wd):
    t = H == 1920
    top = 270 if t else 70
    fh = 680 if t else 600
    fy = top + (250 if t else 230)
    lab = lambda n, x: f'<div style="position:absolute;left:{x}px;top:{fy+fh+34}px;width:{round(fh*.714)}px;text-align:center;font-family:C;font-size:64px">{n}</div>'
    fw = round(fh * .714); gap = (1080 - 2 * fw) // 3
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:C;font-weight:300;font-size:124px;line-height:1">This <i>or</i> that?</div>'
            f'<div style="position:absolute;left:0;right:0;top:{top+140}px;text-align:center;font-size:28px;opacity:.85">One city, two moods. Which one is yours?</div>'
            + frame(SH + 'shelf-ams-navy.jpg', fh, left=gap, top=fy) + frame(SH + 'shelf-ams-terracotta-sun.jpg', fh, left=2 * gap + fw, top=fy)
            + lab('1', gap) + lab('2', 2 * gap + fw)
            + brand('#211c18', 0, fy + fh + 130, acc='#7a4226', price=True, center=True))
    return page(H, 'radial-gradient(ellipse 80% 60% at 50% 55%, #f7f1e8, #e8dfd1)', body)

def coords(H, wd, lat, lon, line, img, bg, col, acc):
    t = H == 1920
    top = 280 if t else 96
    fh = 800 if t else 690
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:M;font-size:{92 if t else 84}px;letter-spacing:.02em;line-height:1.12;color:{acc}">{lat}<br>{lon}</div>'
            f'<div style="position:absolute;left:0;right:0;top:{top+(250 if t else 228)}px;text-align:center;font-family:C;font-style:italic;font-size:{62 if t else 56}px">{line}</div>'
            + frame(img, fh, top=top + (370 if t else 330))
            + brand(col, 0, top + (370 if t else 330) + fh + 44, acc=acc, price=True, center=True))
    return page(H, bg, body, col)

def giftlist(H, wd, title, items, final, img, bg, acc, mask=False):
    t = H == 1920
    top = 270 if t else 64
    rows = ''.join(f'<div style="display:flex;align-items:center;gap:22px;margin:0 0 22px;color:#9a9086;font-size:40px"><span style="width:34px;height:34px;border:2.5px solid #bdb3a7;border-radius:9px;display:inline-block"></span><s style="text-decoration-thickness:3px;text-decoration-color:{acc}">{x}</s></div>' for x in items)
    rows += (f'<div style="display:flex;align-items:center;gap:22px;color:#211c18;font-size:42px;font-weight:500">'
             f'<span style="width:34px;height:34px;border-radius:9px;background:{acc};display:inline-flex;align-items:center;justify-content:center;color:#fff;font-size:26px">✓</span>{final}</div>')
    cardh = 150 + 66 * len(items) + 200
    card = (f'<div style="position:absolute;left:56px;top:{top}px;width:{760 if not t else 820}px;background:#fffdf9;border-radius:30px;padding:44px 50px;box-shadow:0 20px 50px rgba(40,25,10,.14)">'
            f'<div style="font-family:H;font-weight:500;font-size:46px;color:#211c18;margin-bottom:30px">{title}</div>{rows}</div>')
    fh = 800 if t else 600
    fy = top + cardh + (40 if t else 24)
    fr = frame(img, fh, right=70, top=fy, extra='transform:rotate(0deg)')
    body = card + fr + brand('#211c18', 60, fy + fh - 50, acc=acc)
    return page(H, bg, body)

def multi(H, wd, l1, l2, sub, img, bg, col, acc, chip=True):
    t = H == 1920
    top = 270 if t else 64
    fh = 920 if t else 700
    n = l1.count('<br>') + 1 + l2.count('<br>') + 1
    fs = (112 if t else 100) if n <= 2 else (84 if t else 74)
    hh = round(n * fs * 1.0)
    ch = f'<span style="font-family:M;font-size:17px;letter-spacing:.24em;background:{acc};color:{bg if bg.startswith("#") else "#fff"};padding:7px 12px;border-radius:4px;margin-right:16px">NEW</span>' if chip else ''
    body = (f'<div style="position:absolute;left:64px;right:50px;top:{top}px;font-family:C;font-weight:300;font-size:{fs}px;line-height:1">{l1}<br><i>{l2}</i></div>'
            f'<div style="position:absolute;left:66px;top:{top+hh+28}px;font-size:27px;display:flex;align-items:center">{ch}<span style="opacity:.9">{sub}</span></div>'
            + frame(img, fh, top=top + hh + (110 if t else 86))
            + brand(col, 0, top + hh + (110 if t else 86) + fh + (36 if t else 24), acc=acc, price=True, center=True))
    return page(H, bg, body, col)

def detail(H, wd):
    t = H == 1920
    src = SH + 'shelf-ams-parchment.jpg'
    box = (520, 380, 520 + 1215, 380 + 2160) if t else (560, 820, 560 + 1240, 820 + 1550)
    c = crop(src, box, (1080, H), f'{wd}/detail-{H}.jpg')
    top = H - (740 if t else 470)
    body = (f'<img src="{c}" style="position:absolute;inset:0;width:1080px;height:{H}px">'
            f'<div style="position:absolute;left:0;right:0;bottom:0;height:{820 if t else 620}px;background:linear-gradient(180deg,rgba(30,22,14,0),rgba(30,22,14,.78) 55%,rgba(30,22,14,.9))"></div>'
            f'<div style="position:absolute;left:64px;top:{top}px;color:#f6efe3;font-family:C;font-weight:300;font-size:112px;line-height:1">Every canal.<br><i>Every bridge.</i></div>'
            f'<div style="position:absolute;left:66px;top:{top+250}px;color:#f6efe3;font-size:28px;opacity:.92">Every street you ever walked, drawn in fine detail.</div>'
            + brand('#f6efe3', 66, top + 300, acc='#e7d7bb', price=True))
    return page(H, '#efe4cf', body)

def specs(H, wd):
    t = H == 1920
    top = 270 if t else 64
    fh = 820 if t else 670
    fy = top + (170 if t else 150)
    items = ['Premium matte paper, 200 gsm', 'Solid pine frame', 'Shatterproof plexiglass', "Free reprint if it isn't right"]
    rows = ''.join(f'<div style="display:flex;gap:16px;align-items:center;margin-bottom:18px;font-size:29px"><span style="width:30px;height:30px;border-radius:50%;border:2px solid #2f4634;color:#2f4634;display:inline-flex;align-items:center;justify-content:center;font-size:17px">✓</span>{x}</div>' for x in items)
    body = (f'<div style="position:absolute;left:0;right:0;top:{top}px;text-align:center;font-family:C;font-weight:300;font-size:{116 if t else 108}px;line-height:1">Made to be <i>kept.</i></div>'
            + frame(SH + 'shelf-ams-forest-brass.jpg', fh, top=fy)
            + f'<div style="position:absolute;left:0;right:0;top:{fy+fh+(56 if t else 40)}px;display:flex;justify-content:center"><div>{rows}</div></div>'
            + brand('#211c18', 0, fy + fh + (56 if t else 40) + 4 * 48 + (24 if t else 22), acc='#2f4634', price=True, center=True))
    return page(H, 'radial-gradient(ellipse 80% 60% at 50% 45%, #f6f1e8, #e6ddcf)', body)

def quote(H, wd, l1, l2, img, bg, col, acc):
    t = H == 1920
    top = 270 if t else 80
    fh = 780 if t else 640
    body = (f'<div style="position:absolute;left:64px;right:60px;top:{top}px;font-family:C;font-weight:300;font-size:{108 if t else 104}px;line-height:1.02">{l1}<br><i>{l2}</i></div>'
            + frame(img, fh, right=80, top=H - fh - (360 if t else 80))
            + brand(col, 66, H - (400 if t else 140), acc=acc, price=False))
    return page(H, bg, body, col)

ADS = {
 'this-or-that-light-dark': tot_light_dark,
 'this-or-that-navy-terracotta': tot_two,
 'coordinates-amsterdam': lambda H, wd: coords(H, wd, '52.3702° N', '4.8952° E', 'You know exactly what happened here.', SH + 'shelf-ams-navy.jpg', '#14181f', '#f2ece1', '#e9c46a'),
 'coordinates-paris': lambda H, wd: coords(H, wd, '48.8566° N', '2.3522° E', 'Some coordinates you never forget.', AP + 'paris-rose-hour.jpg', '#2a1424', '#f6e6e6', '#e7a9b4'),
 'list-mum': lambda H, wd: giftlist(H, wd, 'Gift ideas for Mum', ['Flowers', 'Another candle', 'Perfume'], 'The street she grew up on', AP + 'chicago-parchment-sepia.jpg', '#e9e1d3', '#8a5a34'),
 'list-valentine': lambda H, wd: giftlist(H, wd, "Valentine's Day", ['Roses', 'Chocolates', 'Dinner for two'], 'The street where we met', AP + 'ad-heart-paris.jpg', '#f1dcd8', '#b0485f'),
 'multi-duo': lambda H, wd: multi(H, wd, 'Two places.', 'One story.', 'Where you met and where you said yes, on one poster.', AP + 'ad-duo.jpg', '#1d1916', '#f3ebdf', '#d4af6a'),
 'multi-trio': lambda H, wd: multi(H, wd, 'Where we met.<br>Where we said yes.', 'Where we live now.', 'Up to three places on one poster.', AP + 'ad-trio.jpg', '#e9e3d8', '#211c18', '#2f4a73'),
 'detail-canals': detail,
 'made-to-be-kept': specs,
 'quote-address': lambda H, wd: quote(H, wd, "Home isn't just<br>a feeling.", 'It has an address.', SH + 'shelf-ams-navy.jpg', '#f1ece3', '#211c18', '#34507c'),
 'quote-leave': lambda H, wd: quote(H, wd, 'You can leave a city.', 'It never quite<br>leaves you.', AP + 'lisbon-midnight-copper.jpg', '#161412', '#f2e6d8', '#d98d55'),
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
