"""Pinterest pins for every city page: a room mockup of the page's own print + CSV files in
Pinterest's bulk format (Title, Media URL, Pinterest board, Thumbnail, Description, Link,
Publish date, Keywords). Max 200 per upload; we write files of PER_FILE pins, one per day.

python3 tools/pinterest/build.py <pages.json> <renders dir> <walls.json> <out dir>
  pages.json: Shopify translatableResources for pages (title/meta_title/meta_description per locale)
  renders dir: images from the home-renders branch (<id>.jpg, <id>--<lang>.jpg)
Mockups go to <out>/img (publish them on the 'pinterest' branch), CSVs to <out>/csv.
"""
import csv, json, os, sys, random
from PIL import Image, ImageFilter, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
pages_f, renders, walls_f, out = sys.argv[1:5]
PER_FILE = 20
IMG_BASE = 'https://raw.githubusercontent.com/N98com/Etsy/pinterest/'
UTM = '?utm_source=pinterest&utm_medium=social&utm_campaign=city_pins'

cities = json.load(open(os.path.join(ROOT, 'tools/i18n/shopify/shop-cities6.json')))
designs = {d['id']: d for d in json.load(open(os.path.join(ROOT, 'tools/home-renders/designs.json')))}
walls = json.load(open(walls_f))
pages = {}
for n in json.load(open(pages_f)):
    src = {c['key']: c['value'] for c in n['translatableContent']}
    tr = {'en': src}
    for l in ('nl', 'de', 'fr', 'sv', 'nb', 'pl', 'it'):
        tr[l] = {t['key']: t['value'] for t in (n.get(l) or [])}
    pages[src.get('handle')] = tr

NAME_KEY = {'pl': 'pol'}
BOARD = {
    'en': {'nl': 'Netherlands City Map Posters', 'be': 'Belgium City Map Posters', 'de': 'Germany City Map Posters',
           'fr': 'France City Map Posters', 'uk': 'UK City Map Posters', 'us': 'USA City Map Posters',
           'it': 'Italy City Map Posters', 'no': 'Norway City Map Posters', 'se': 'Sweden City Map Posters',
           'pl': 'Poland City Map Posters', 'eu': 'Europe City Map Posters'},
    'nl': {'nl': 'Stadskaarten Nederland', 'be': 'Stadskaarten België', '*': 'Stadskaarten wereldsteden'},
    'de': {'de': 'Stadtkarten Deutschland', '*': 'Stadtkarten Weltstädte'},
    'fr': {'fr': 'Cartes de villes France', 'be': 'Cartes de villes Belgique', '*': 'Cartes de grandes villes'},
    'sv': {'se': 'Stadskartor Sverige', '*': 'Stadskartor världen'},
    'nb': {'no': 'Bykart Norge', '*': 'Bykart verden'},
    'pl': {'pl': 'Mapy miast Polska', '*': 'Mapy miast świata'},
    'it': {'it': 'Mappe di città Italia', '*': 'Mappe di città del mondo'},
}
KW = {
    'en': '{c} map poster, {c} map print, city map poster, custom map poster, map gift',
    'nl': 'kaart {c}, stadskaart {c}, poster {c}, stadskaart poster, gepersonaliseerde kaart',
    'de': 'Stadtkarte {c}, {c} Poster, Stadtplan Poster, personalisierte Karte, Karte Geschenk',
    'fr': 'carte {c}, affiche {c}, carte de ville, carte personnalisée, affiche carte',
    'sv': 'karta {c}, stadskarta {c}, kartposter, personlig karta, poster {c}',
    'nb': 'kart {c}, bykart {c}, kartplakat, personlig kart, plakat {c}',
    'pl': 'mapa {c}, plakat {c}, mapa miasta plakat, personalizowana mapa, prezent mapa',
    'it': 'mappa {c}, poster {c}, mappa città, mappa personalizzata, poster mappa',
}

def board(lang, c):
    b = BOARD[lang]
    return b.get(c) or b.get('*')

# ---------- room mockup (1000×1500, the 2:3 Pinterest likes) ----------
ROOMS = {}
def room(name):
    if name not in ROOMS:
        p = os.path.join(ROOT, 'img/rooms', name + '.jpg')
        if not os.path.exists(p): p = os.path.join(ROOT, 'img/room-wall-empty.jpg')
        ROOMS[name] = Image.open(p).convert('RGB')
    return ROOMS[name]

def mockup(poster_path, wall, dst):
    r = room(wall)                                  # 1080×1300, 8 px per cm on the wall
    cw = int(r.height * 2 / 3); x0 = (r.width - cw) // 2
    k = 1500 / r.height
    bg = r.crop((x0, 0, x0 + cw, r.height)).resize((1000, 1500), Image.LANCZOS)
    pw, ph = 50 * 8 * k, 70 * 8 * k                 # a 50×70 print
    fr = 2.2 * 8 * k
    cx, cy = (540 - x0) * k, 545 * k
    X0, Y0 = int(cx - pw / 2), int(cy - ph / 2)
    W, H = int(pw), int(ph)
    F = int(fr)
    # soft shadow
    sh = Image.new('L', bg.size, 0)
    ImageDraw.Draw(sh).rectangle((X0 - F + 6, Y0 - F + 22, X0 + W + F + 6, Y0 + H + F + 22), fill=120)
    sh = sh.filter(ImageFilter.GaussianBlur(22))
    bg = Image.composite(Image.new('RGB', bg.size, (28, 24, 18)), bg, sh)
    d = ImageDraw.Draw(bg)
    d.rectangle((X0 - F, Y0 - F, X0 + W + F - 1, Y0 + H + F - 1), fill=(29, 28, 26))
    d.line((X0 - F, Y0 - F, X0 + W + F, Y0 - F), fill=(70, 68, 64), width=2)
    poster = Image.open(poster_path).convert('RGB').resize((W, H), Image.LANCZOS)
    # the room's light on the print, gently
    light = r.crop((x0, 0, x0 + cw, r.height)).resize((1000, 1500)).crop((X0, Y0, X0 + W, Y0 + H)).convert('L').filter(ImageFilter.GaussianBlur(40))
    mx = max(light.getextrema()[1], 1)
    light = light.point(lambda v: int(255 * (0.8 + 0.2 * v / mx)))
    poster = Image.composite(poster, Image.new('RGB', poster.size, (0, 0, 0)), light)
    bg.paste(poster, (X0, Y0))
    d.rectangle((X0, Y0, X0 + W - 1, Y0 + H - 1), outline=(0, 0, 0), width=2)
    bg.save(dst, quality=84, optimize=True, progressive=True)

os.makedirs(os.path.join(out, 'img'), exist_ok=True)
os.makedirs(os.path.join(out, 'csv'), exist_ok=True)
pins, missing = [], []
for c in cities:
    handle = c['s'] + '-map-print'
    pg = pages.get(handle)
    if not pg: missing.append(handle); continue
    langs = c['o'].split(',') if c.get('o') else ['en', 'nl', 'de']
    for lang in langs:
        t = pg.get(lang) or {}
        if not t.get('meta_title') and c.get('o') == lang: t = pg['en']  # pages in one language (DE): source text is that language
        title = (t.get('meta_title') or t.get('title') or '').strip()
        desc = (t.get('meta_description') or '').strip()
        if not title: continue
        img_id = c['i'] + ('' if lang == 'en' else '--' + lang)
        src = os.path.join(renders, img_id + '.jpg')
        if not os.path.exists(src):
            src = os.path.join(renders, c['i'] + '.jpg'); img_id = c['i']
            if not os.path.exists(src): missing.append(img_id); continue
        pal = (designs.get(img_id) or designs.get(c['i']) or {}).get('palette')
        wall = walls.get(pal, 'linen')
        name = c.get(NAME_KEY.get(lang, lang)) or c['n']
        fn = 'pin-%s-%s.jpg' % (c['s'], lang)
        dst = os.path.join(out, 'img', fn)
        if not os.path.exists(dst): mockup(src, wall, dst)
        link = 'https://n98maps.com/' + ('' if lang == 'en' else lang + '/') + 'pages/' + handle + UTM
        pins.append({'Title': title[:100], 'Media URL': IMG_BASE + fn, 'Pinterest board': board(lang, c['c']),
                     'Thumbnail': '', 'Description': desc[:500], 'Link': link, 'Publish date': '',
                     'Keywords': KW[lang].format(c=name), '_lang': lang, '_prio': c['i'][0]})

# order: big cities first, languages mixed within every day
prio = {'v': 0, 'w': 1, 'n': 2, 'x': 3, 'd': 4}
random.seed(98)
groups = {}
for p in pins: groups.setdefault((prio.get(p['_prio'], 5), p['_lang']), []).append(p)
order = []
for pr in sorted(set(k[0] for k in groups)):
    lists = [groups[k] for k in sorted(groups) if k[0] == pr]
    for l in lists: random.shuffle(l)
    while any(lists):
        for l in lists:
            if l: order.append(l.pop())
cols = ['Title', 'Media URL', 'Pinterest board', 'Thumbnail', 'Description', 'Link', 'Publish date', 'Keywords']
for i in range(0, len(order), PER_FILE):
    with open(os.path.join(out, 'csv', 'pinterest-dag-%02d.csv' % (i // PER_FILE + 1)), 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=cols, extrasaction='ignore'); w.writeheader()
        for p in order[i:i + PER_FILE]: w.writerow(p)
print('pins', len(order), 'files', (len(order) + PER_FILE - 1) // PER_FILE, 'missing', missing[:10], len(missing))
