"""N°98 Maps ad stills. python3 make.py <set> <workdir>; then node shot.mjs <workdir>.
Pillar 1: the print on a splash in its palette colour, palette name as headline.
Pillar 2: a room render (tools/mockup/scene-shelf.py) with the wall extended upwards and a very large headline.
Every ad comes as 4:5 (1080x1350, feed) and 9:16 (1080x1920, stories/reels; content kept out of the top 250 and bottom 340 px)."""
import json, os, sys
import numpy as np
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../shopify/assets/')
FONTS = f"""
@font-face{{font-family:C;font-weight:300;src:url({A}n98f-cormorant-garamond-latin-300-normal.woff2)}}
@font-face{{font-family:C;font-weight:400;src:url({A}n98f-cormorant-garamond-latin-400-normal.woff2)}}
@font-face{{font-family:C;font-weight:400;font-style:italic;src:url({A}n98f-cormorant-garamond-latin-400-italic.woff2)}}
@font-face{{font-family:H;font-weight:500;src:url({A}n98f-hanken-grotesk-latin-500-normal.woff2)}}
@font-face{{font-family:M;font-weight:400;src:url({A}n98f-ibm-plex-mono-latin-400-normal.woff2)}}
*{{margin:0;padding:0;box-sizing:border-box}} body{{width:1080px;overflow:hidden}}
"""
SCENE = '/home/claude/scene/'
SETS = {
 '1': {
  'p1': [('ams-bordeaux', '/tmp/shelf/shelf-ams-bordeaux.jpg', 'Bordeaux Gold', '#6c1e2d', '#93344a', '#f5e3bd', '#e6c98a'),
         ('ams-forest-brass', '/tmp/shelf/shelf-ams-forest-brass.jpg', 'Forest Brass', '#3d5a46', '#5a7b62', '#f3ecda', '#d9b872'),
         ('ams-navy', '/tmp/shelf/shelf-ams-navy.jpg', 'Old Navy', '#34507c', '#56739f', '#f4efe4', '#e9c46a'),
         ('ams-terracotta-sun', '/tmp/shelf/shelf-ams-terracotta-sun.jpg', 'Terracotta Sun', '#f0dcc7', '#fbeee2', '#a3461f', '#7a4226')],
  'p2': [('greige', 'final-nocandle.png', 'The street where', 'it all began.', '#f3ece2', None),
         ('wine', 'final-wine.png', 'Where we', 'first met.', '#2c211c', None),
         ('walnut', 'final-walnut.png', 'The place you', 'call home.', '#f3ece2', None),
         ('sage', 'final-sage.png', 'Where you', 'grew up.', '#f1ecdf', None)]},
 '2': {
  'p1': [('paris-rose-hour', '/tmp/adprints/paris-rose-hour.jpg', 'Rosé Hour', '#ecccc9', '#f8e6e3', '#6e2a40', '#8a4a5c'),
         ('rome-champagne-dusk', '/tmp/adprints/rome-champagne-dusk.jpg', 'Champagne Dusk', '#cdb48e', '#e4d2b0', '#2a1c18', '#5a4430'),
         ('barcelona-deep-teal', '/tmp/adprints/barcelona-deep-teal.jpg', 'Deep Teal', '#1f5a5c', '#327b7b', '#f0e6c8', '#e8d9b0'),
         ('lisbon-midnight-copper', '/tmp/adprints/lisbon-midnight-copper.jpg', 'Midnight Copper', '#2b3039', '#444c59', '#f2e4d4', '#d98d55'),
         ('copenhagen-royal-velvet', '/tmp/adprints/copenhagen-royal-velvet.jpg', 'Royal Velvet', '#3b2b7a', '#5745a4', '#f4eacb', '#e2c66d'),
         ('chicago-parchment-sepia', '/tmp/adprints/chicago-parchment-sepia.jpg', 'Parchment Sepia', '#5b3f27', '#7c5a3c', '#efe4cf', '#d8c6a3')],
  'p2': [('plaster-terracotta', 'final-plaster.png', 'The place', 'that made you.', '#f4eee6', None),
         ('charcoal-chalk', 'final-charcoal.png', 'Some places', 'stay with you.', '#f2ede4', None),
         ('greige-champagne', 'final-champagne.png', 'Our first', 'home.', '#f3ece2', None),
         ('greige-bordeaux', 'final-bordeaux.png', 'Skip the roses.', 'Give the street|where you met.', '#f3ece2', "A Valentine's gift that means something."),
         ('walnut-paris', 'final-walnut-paris.png', 'Where we', 'fell in love.', '#f3ece2', "A Valentine's gift that means something."),
         ('sage-chicago', 'final-sage-chicago.png', 'The city', 'that raised you.', '#f1ecdf', None)]},
}

def room_bg(src, H, out):
    rng = np.random.default_rng(3)
    im = np.asarray(Image.open(SCENE + src).convert('RGB')).astype(float)
    flat = im[:40].reshape(-1, 3).mean(axis=0) * 0.86
    o = np.zeros((H, 1080, 3)); o[:] = flat
    if H == 1350:
        crop = im[:1100]; off = 250; blend = 260
        o[off:] = crop
        rows = crop
    else:
        off = 480; blend = 300
        o[off:off + 1350] = im; o[off + 1350:] = im[-8:].mean(axis=0)
        rows = im
    for i in range(blend):
        a = i / blend; a = a * a * (3 - 2 * a)
        o[off + i] = flat * (1 - a) + rows[i] * a
    for y in range(off): o[y] *= 0.92 + 0.08 * (y / off)
    o[:off + blend] += rng.normal(0, 2.0, (off + blend, 1080, 3))
    Image.fromarray(np.clip(o, 0, 255).astype('uint8')).save(out)

def p1(key, img, name, bg, glow, head, acc, H):
    tall = H == 1920
    top = 290 if tall else 88
    fh = 830 if tall else 760
    fw = round(fh * 0.714)
    size = 150 if len(name) < 12 else (134 if len(name) < 15 else 124)
    return f"""<html><head><style>{FONTS}
body{{height:{H}px;background:radial-gradient(ellipse 70% 45% at 50% {58 if tall else 60}%, {glow} 0%, {bg} 70%);font-family:H;color:{head};text-align:center;position:relative}}
.k{{position:absolute;left:0;right:0;top:{top}px;font-family:M;font-size:22px;letter-spacing:.34em;color:{acc}}}
h1{{position:absolute;left:0;right:0;top:{top+30}px;font-family:C;font-weight:300;font-size:{size}px;line-height:1;letter-spacing:-.01em}}
.f{{position:absolute;left:50%;top:{top+215}px;width:{fw}px;height:{fh}px;transform:translateX(-50%);background:#141210;padding:14px;box-shadow:0 38px 70px rgba(0,0,0,.38),0 8px 18px rgba(0,0,0,.25)}}
.f img{{width:100%;height:100%;object-fit:cover;display:block}}
.s{{position:absolute;left:0;right:0;top:{top+215+fh+38}px;font-size:27px;opacity:.92}}
.b{{position:absolute;left:0;right:0;top:{top+215+fh+88}px;display:flex;justify-content:center;align-items:baseline;gap:22px}}
.w{{font-family:C;font-size:40px;font-weight:400}} .w span{{font-family:M;font-size:16px;letter-spacing:.34em;margin-left:10px}}
.p{{font-family:M;font-size:17px;letter-spacing:.2em;color:{acc}}}
</style></head><body>
<div class=k>YOUR CITY, IN</div><h1>{name}</h1>
<div class=f><img src="{img}"></div>
<div class=s>Any city, street or coastline. Printed and framed.</div>
<div class=b><div class=w>N°98<span>MAPS</span></div><div class=p>FROM €35 · FREE SHIPPING EU &amp; US</div></div>
</body></html>"""

def p2(bgfile, l1, l2, col, sub, H):
    tall = H == 1920
    top = 250 if tall else 58
    dark = col.startswith('#2') or col.startswith('#3')
    l2 = l2.split('|')
    n = 1 + len(l2)
    fs = (118 if tall else 112) if n == 2 else (104 if tall else 96)
    gap1 = round(n * fs * 0.98 + (38 if tall else 32))
    l2 = '<br>'.join(l2)
    sub = sub or 'Any place on earth, drawn in your colours.'
    return f"""<html><head><style>{FONTS}
body{{height:{H}px;background:url({bgfile}) top left/1080px {H}px no-repeat;color:{col};font-family:H;position:relative}}
h1{{position:absolute;left:64px;right:40px;top:{top}px;font-family:C;font-weight:300;font-size:{fs}px;line-height:.98;letter-spacing:-.015em;text-shadow:0 2px 24px rgba(0,0,0,{0 if dark else .18})}}
.s{{position:absolute;left:66px;top:{top+gap1}px;font-size:{28 if tall else 26}px;opacity:.9}}
.w{{position:absolute;left:66px;top:{top+gap1+44}px;font-family:C;font-size:38px}} .w span{{font-family:M;font-size:15px;letter-spacing:.34em;margin-left:10px}}
</style></head><body>
<h1>{l1}<br><i>{l2}</i></h1>
<div class=s>{sub}</div>
<div class=w>N°98<span>MAPS</span></div>
</body></html>"""

if __name__ == '__main__':
    st, wd = sys.argv[1], sys.argv[2]
    os.makedirs(wd + '/html', exist_ok=True); os.makedirs(wd + '/out', exist_ok=True)
    only = sys.argv[3].split(',') if len(sys.argv) > 3 else None
    lst = []
    for H in (1350, 1920):
        fmt = '4x5' if H == 1350 else '9x16'
        for key, img, name, bg, glow, head, acc in SETS[st]['p1']:
            n = f'p1-{key}-{fmt}'
            if only and key not in only: continue
            open(f'{wd}/html/{n}.html', 'w').write(p1(key, img, name, bg, glow, head, acc, H)); lst.append([n, H])
        for key, src, l1, l2, col, sub in SETS[st]['p2']:
            n = f'p2-{key}-{fmt}'
            if only and key not in only: continue
            if not os.path.exists(SCENE + src): print('missing render', src); continue
            bgf = f'{wd}/bg-{key}-{H}.png'; room_bg(src, H, bgf)
            open(f'{wd}/html/{n}.html', 'w').write(p2(bgf, l1, l2, col, sub, H)); lst.append([n, H])
    json.dump(lst, open(wd + '/list.json', 'w'))
    print(len(lst), 'ads')
