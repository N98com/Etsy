# Mockup from Bram's interior photo (31 Dec 2026): shelf with pampas, candles and a leaning black frame.
# Method: render the print via reel-assets (tools/reel/reel.json, ids shelf-ams-*), warp it into the frame's inner quad,
# keep things in front of the frame (only their dark pixels), carry over the room light from the old print,
# and rebuild what removed objects hid (remove_boxes). Usage: python3 shelf-1.py <render id> ...
# Puts an N°98 Amsterdam print into the leaning frame of Bram's shelf photo.
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC = '/tmp/shelf/src.png'
quad = [(723, 1452), (1112, 1458), (1135, 1980), (729, 1986)]   # inner edge of the frame: TL TR BR BL
X0, Y0, X1, Y1 = 700, 1430, 1160, 2010                          # work area
SS = 4                                                          # supersampling

def coeffs(dst, src):
    # PIL perspective: maps output (dst) points to input (src) points
    A, B = [], []
    for (x, y), (u, v) in zip(dst, src):
        A.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.append(u)
        A.append([0, 0, 0, x, y, 1, -v * x, -v * y]); B.append(v)
    return np.linalg.solve(np.array(A, float), np.array(B, float)).tolist()

def remove_boxes(P):
    # the two black boxes stood on the tray in front of the frame: rebuild what was behind them
    P = P.copy()
    rx = lambda y: 1112 + (y - 1480) * 0.0485            # inner right edge of the frame
    for y in range(1858, 1965):
        xi = int(round(rx(y)))
        wall = P[y, 1153:1160].mean(axis=0)
        P[y, xi + 9:1153] = wall                          # wall right of the frame
        P[y, xi:xi + 9] = P[1700, int(round(rx(1700))):int(round(rx(1700))) + 9]  # the black frame bar
    # tray: a thin lit back rim, then the floor in shadow, then the front rim (from about y 2006, as it is)
    XA = 845                                              # fill from here, fading in until x 875
    rim = P[2012:2036, XA:1152].copy()                    # marble of the front rim, same columns
    edge = P[2006:2011, XA:1152].copy()                   # its lit top edge
    fill = np.zeros((2008 - 1961, 1152 - XA, 3))
    fill[0:5] = edge
    for y in range(1966, 2008):
        fill[y - 1961] = rim[min(int((y - 1966) * rim.shape[0] / 42), rim.shape[0] - 1)] * 0.42
    ramp = np.clip((np.arange(XA, 1152) - XA) / (875 - XA), 0, 1)[None, :, None]
    P[1961:2008, XA:1152] = P[1961:2008, XA:1152] * (1 - ramp) + fill * ramp
    # soften the seams of the tiles
    from scipy.ndimage import gaussian_filter
    P[1958:2010, 840:1154] = gaussian_filter(P[1958:2010, 840:1154], (0.8, 1.2, 0))
    return P

def compose(render_path, out_path):
    photo = Image.open(SRC).convert('RGB')
    P = np.asarray(photo).astype(float)
    P = remove_boxes(P)
    poster = Image.open(render_path).convert('RGB')
    pw, ph = poster.size
    want = ((quad[3][1] - quad[0][1] + quad[2][1] - quad[1][1]) / 2) / ((quad[1][0] - quad[0][0] + quad[2][0] - quad[3][0]) / 2)
    crop_h = int(round(pw * want))
    poster = poster.crop((0, ph - crop_h, pw, ph))             # trim the top of the map, the caption stays
    W, H = (X1 - X0) * SS, (Y1 - Y0) * SS
    q = [((x - X0) * SS, (y - Y0) * SS) for x, y in quad]
    small = poster.resize((W, int(W * crop_h / pw)), Image.LANCZOS)
    sw, sh = small.size
    c = coeffs(q, [(0, 0), (sw, 0), (sw, sh), (0, sh)])
    warped = small.transform((W, H), Image.PERSPECTIVE, c, Image.BICUBIC)
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(q, fill=255)
    # things in front of the frame: candle glass, the two boxes, the marble tray
    occ = Image.new('L', (W, H), 0); d = ImageDraw.Draw(occ)
    S = lambda x, y: ((x - X0) * SS, (y - Y0) * SS)
    d.rounded_rectangle([S(670, 1897), S(796, 2060)], radius=10 * SS, fill=255)
    d.polygon([S(803, 1966), S(1150, 1961), S(1150, 2060), S(803, 2060)], fill=255)
    warped = warped.resize((X1 - X0, Y1 - Y0), Image.LANCZOS)
    m = m.resize((X1 - X0, Y1 - Y0), Image.LANCZOS)
    occ = occ.resize((X1 - X0, Y1 - Y0), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.6))
    # inside those shapes only the dark pixels are the object; lighter ones are the old print showing at the edge
    region0 = P[Y0:Y1, X0:X1]
    lum0 = region0.mean(axis=2)
    dark = np.clip((128 - lum0) / 30, 0, 1)
    dark[:, 870 - X0:] = 1.0                              # the rebuilt tray is all tray
    core = Image.new('L', (X1 - X0, Y1 - Y0), 0)
    ImageDraw.Draw(core).rounded_rectangle([(675 - X0, 1902 - Y0), (791 - X0, 2060 - Y0)], radius=8, fill=255)
    occ_a = np.maximum(np.asarray(core) / 255.0, (np.asarray(occ) / 255.0) * dark)
    occ_a = np.asarray(Image.fromarray((occ_a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.5))) / 255.0
    a = (np.asarray(m) / 255.0) * (1 - occ_a)
    occ = Image.fromarray((occ_a * 255).astype(np.uint8))
    # light of the room: the old print's soft light and shadow (candle glow, shadow of the boxes)
    region = P[Y0:Y1, X0:X1]
    lum = region.mean(axis=2)
    art = (np.asarray(m) > 250) & (np.asarray(occ) < 5)
    art[1790 - Y0:, 820 - X0:] = False                    # the old shadow of the boxes
    def blur(arr, r):
        from scipy.ndimage import gaussian_filter
        return gaussian_filter(arr.astype(float), r)
    ref = np.median(lum[art])
    w1, w2 = blur(art.astype(float), 34), blur(art.astype(float), 90)
    L1 = blur(lum * art, 34) / np.maximum(w1, 1e-6)
    L2 = blur(lum * art, 90) / np.maximum(w2, 1e-6)
    k = np.clip(w1 / 0.3, 0, 1)                           # far from any old print pixel: the wider light estimate
    Lb = np.where(w2 > 1e-4, L1 * k + L2 * (1 - k), ref)
    shade = np.clip(Lb / ref, 0.55, 1.45) ** 0.85
    new = np.asarray(warped).astype(float)
    new = np.asarray(Image.fromarray(np.clip(new, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.45))).astype(float)
    warm = np.array([1.03, 0.995, 0.95])                        # the warm cast of the photo
    new = new * shade[..., None] * warm
    out = region * (1 - a[..., None]) + new * a[..., None]
    P[Y0:Y1, X0:X1] = out
    res = Image.fromarray(np.clip(P, 0, 255).astype(np.uint8)).crop((0, 629, 1320, 2239))
    res.save(out_path, quality=93)

for name in sys.argv[1:]:
    compose(f'/tmp/shelf/{name}.jpg', f'/home/claude/shelf/{name}-preview.jpg')
    print('ok', name)
