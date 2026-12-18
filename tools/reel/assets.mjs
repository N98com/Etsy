// N°98 Maps: assets for social video (reels). Runs on GitHub Actions
// (.github/workflows/reel-assets.yml) because the map data is downloaded there.
// For every design in reel.json it writes out/<id>.jpg (the print, rendered by the
// real map engine) and, with "trace": true, out/<id>.trace.json: every line and area
// the engine drew, per map panel, so a video can draw the map street by street and
// land exactly on the real print. Same idea as the homepage pencil (tools/home-renders),
// but per panel for posters with two or three places.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const SITE_URL = (process.env.SITE_URL || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = path.resolve('out');
fs.mkdirSync(OUT, { recursive: true });
const designs = JSON.parse(fs.readFileSync('reel.json', 'utf8'));

const browser = await chromium.launch({ channel: process.env.CHROME_PATH ? undefined : 'chrome', executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on('pageerror', e => console.log('page error:', e.message));
page.on('console', m => { if (m.text().startsWith('[reel]')) console.log(m.text()); });
// Opens the map engine. skip: road kinds to leave out of this render (e.g. ['sidewalk'] to compare a style);
// a different skip list loads the page again, because fetched tiles are kept in memory.
let skipNow = null;
async function openEngine(skip) {
  skipNow = JSON.stringify(skip || []);
  await page.goto(`${SITE_URL}/shop.html?render=1`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => window.LocationApp && window.LocationApp.applyDesign, null, { timeout: 60000 });
  await page.evaluate(skip => {
    const orig = ProtomapsAdapter.translateTile, seen = {}, drop = new Set(skip);
    ProtomapsAdapter.translateTile = function () {
      return orig.apply(this, arguments).filter(e => {
        const k = e.tags && e.tags.highway;
        if (k) seen[k] = (seen[k] || 0) + 1;
        return !drop.has(k);
      });
    };
    window.__reelKinds = seen;
  }, skip || []);
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.waitForTimeout(1500);
}
await openEngine([]);
const base = await page.evaluate(() => window.LocationApp.getDesignState());

function stateFor(d) {
  const state = Object.assign({}, base, {
    center: { lat: d.lat, lon: d.lon }, scale: base.scale * (d.zoom || 1), ratioId: d.ratioId || 'in20x28',
    palette: d.palette, text: { place: d.place || '', region: '', country: d.country || '' },
    show: { place: true, region: false, country: true, coords: true }, pins: d.pins || [],
  });
  if (d.multi) {
    const m = d.multi, p0 = m.panels[0], zoom = m.zoom || 0.55;
    Object.assign(state, {
      center: { lat: p0.lat, lon: p0.lon }, scale: base.scale * zoom, palette: p0.palette,
      layout: 'fade', mask: 'none', pins: [], text: { place: p0.place, region: '', country: '' },
      multi: {
        arrangement: m.arrangement, same: false, active: 0, title: m.title || '', subtitle: m.subtitle || '', coords: !!m.coords,
        panels: m.panels.map(p => ({ center: { lat: p.lat, lon: p.lon }, scale: base.scale * (p.zoom || zoom), palette: p.palette, place: p.place, line: p.line || '', pins: [] })),
      },
    });
  }
  for (const k of ['pinColor', 'mask', 'layout', 'pinScale', 'orientation', 'matColor', 'font']) if (d[k]) state[k] = d[k];
  return state;
}

async function renderOnce(d) {
  return page.evaluate(({ w, h }) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    window.LocationApp.renderInto(c);
    const rw = Math.round(w * 2 / 3), rh = Math.round(h / 2);
    const g = c.getContext('2d').getImageData(Math.round(w / 6), Math.round(h / 8), rw, rh).data;
    let n = 0, edge = 0;
    for (let y = 0; y < rh; y += 7) for (let x = 0; x < rw - 1; x += 3) {
      const i = (y * rw + x) * 4, j = i + 4;
      edge += Math.abs(g[i] - g[j]) + Math.abs(g[i + 1] - g[j + 1]) + Math.abs(g[i + 2] - g[j + 2]); n++;
    }
    return { b64: c.toDataURL('image/jpeg', 0.93).split(',')[1], blank: edge / n < 2 };
  }, { w: d.w, h: d.h });
}

// Records what the map engine draws, per panel (panel-local coordinates, ×2 and rounded).
async function traceMulti(d) {
  return page.evaluate(({ w, h, arrangement }) => {
    const P = CanvasPainter.prototype;
    const orig = {};
    ['polyline', 'multiPolygon', 'polygon', 'translate', 'restoreTranslate', 'linearFill', 'radialFill', 'setBackground'].forEach(k => { orig[k] = P[k]; });
    const rects = arrangement ? MapRender.multiRects(arrangement, w, h) : [{ x: 0, y: 0, w, h }];
    const panels = rects.map(r => ({ x: r.x, y: r.y, w: r.w, h: r.h, lines: [], areas: [], fill: null }));
    let off = [0, 0], bg = null;
    const stack = [];
    const cur = () => arrangement ? panels.findIndex(p => Math.abs(p.x - off[0]) < 0.5 && Math.abs(p.y - off[1]) < 0.5) : 0;
    P.translate = function (dx, dy) { stack.push(off); off = [off[0] + dx, off[1] + dy]; return orig.translate.apply(this, arguments); };
    P.restoreTranslate = function () { off = stack.pop() || [0, 0]; return orig.restoreTranslate.apply(this, arguments); };
    P.setBackground = function (c) { if (!bg) bg = c; return orig.setBackground.apply(this, arguments); };
    P.linearFill = function (x1, y1, x2, y2, s) { const g = orig.linearFill.apply(this, arguments); try { g.__n98 = { l: [x1, y1, x2, y2].map(Math.round), s: s.slice() }; } catch (e) {} return g; };
    P.radialFill = function (cx, cy, r, s) { const g = orig.radialFill.apply(this, arguments); try { g.__n98 = { r: [cx, cy, r].map(Math.round), s: s.slice() }; } catch (e) {} return g; };
    P.polygon = function (pts, o) { const i = cur(); if (i >= 0 && !panels[i].fill && o && o.fill && pts.length === 4) panels[i].fill = o.fill; return orig.polygon.apply(this, arguments); };
    P.polyline = function (pts, o) {
      o = o || {};
      const i = cur();
      if (i >= 0 && o.stroke && (!o.fill || o.fill === 'none') && pts.length >= 2) panels[i].lines.push({ c: o.stroke, w: o.strokeWidth || 1, a: o.opacity == null ? 1 : o.opacity, p: pts });
      return orig.polyline.apply(this, arguments);
    };
    P.multiPolygon = function (rings, o) {
      o = o || {};
      const i = cur();
      if (i >= 0 && o.fill && o.fill !== 'none') panels[i].areas.push({ c: o.fill, r: rings });
      return orig.multiPolygon.apply(this, arguments);
    };
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    try { window.LocationApp.renderInto(c); } finally { Object.keys(orig).forEach(k => { P[k] = orig[k]; }); }
    const col = x => typeof x === 'string' ? x : (x && x.__n98) || null;
    function rdp(pts, eps) {
      if (pts.length < 3) return pts;
      const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
      const st = [[0, pts.length - 1]];
      while (st.length) {
        const [i, j] = st.pop(); let dm = 0, k = -1;
        const [x1, y1] = pts[i], [x2, y2] = pts[j], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
        for (let m = i + 1; m < j; m++) { const dd = Math.abs(dy * pts[m][0] - dx * pts[m][1] + x2 * y1 - y2 * x1) / L; if (dd > dm) { dm = dd; k = m; } }
        if (dm > eps && k > 0) { keep[k] = 1; st.push([i, k], [k, j]); }
      }
      return pts.filter((_, m) => keep[m]);
    }
    const out = { w, h, q: 2, bg, arrangement: arrangement || null, panels: [] };
    for (const p of panels) {
      // bounding box overlap with the panel: a long straight road may have no point inside
      const hits = pts => { let a = Infinity, b = Infinity, cc = -Infinity, dd = -Infinity; for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > cc) cc = q[0]; if (q[1] < b) b = q[1]; if (q[1] > dd) dd = q[1]; } return cc > -10 && a < p.w + 10 && dd > -10 && b < p.h + 10; };
      const styles = [], sKey = {};
      const sid = (cl, sw, a) => { cl = col(cl); const k = JSON.stringify(cl) + '|' + sw.toFixed(2) + '|' + a; if (!(k in sKey)) { sKey[k] = styles.length; styles.push([cl, +sw.toFixed(2), a]); } return sKey[k]; };
      const lines = [];
      for (const l of p.lines) {
        const pts = rdp(l.p, 0.8);
        if (!hits(pts)) continue;
        let len = 0; for (let m = 1; m < pts.length; m++) len += Math.hypot(pts[m][0] - pts[m - 1][0], pts[m][1] - pts[m - 1][1]);
        if (len < 3) continue;
        const flat = []; pts.forEach(q => flat.push(Math.round(q[0] * 2), Math.round(q[1] * 2)));
        lines.push([sid(l.c, l.w, l.a), flat]);
      }
      const areas = [];
      for (const ar of p.areas) {
        const rings = ar.r.map(r => rdp(r, 1.2)).filter(r => r.length >= 3 && hits(r));
        if (!rings.length || !col(ar.c)) continue;
        areas.push([col(ar.c), rings.map(r => { const f = []; r.forEach(q => f.push(Math.round(q[0] * 2), Math.round(q[1] * 2))); return f; })]);
      }
      out.panels.push({ x: +p.x.toFixed(2), y: +p.y.toFixed(2), w: +p.w.toFixed(2), h: +p.h.toFixed(2), fill: col(p.fill), styles, lines, areas });
    }
    return JSON.stringify(out);
  }, { w: d.w, h: d.h, arrangement: d.multi ? d.multi.arrangement : null });
}

for (const d of designs) {
  if (JSON.stringify(d.skip || []) !== skipNow) await openEngine(d.skip);
  const state = stateFor(d);
  const p0 = d.multi ? d.multi.panels[0] : d;
  let b64 = null, blank = true;
  for (let attempt = 0; attempt < 6 && blank; attempt++) {
    const st = attempt ? Object.assign({}, state, { center: { lat: p0.lat + 0.0001 * attempt, lon: p0.lon } }) : state;
    await page.evaluate(s => window.LocationApp.applyDesign(s), st);
    await page.waitForTimeout(400 + attempt * 5000);
    // the tile server sometimes answers 503 for a while: wait, then try again rather than stop
    try { await page.waitForFunction(() => window.LocationApp.isDataReady(), null, { timeout: 120000, polling: 500 }); }
    catch (e) { console.log('data timeout', d.id, 'attempt', attempt + 1); }
    await page.waitForTimeout(1500 + attempt * 2000);
    ({ b64, blank } = await renderOnce(d));
    if (blank) console.log('empty map', d.id, 'attempt', attempt + 1);
  }
  fs.writeFileSync(path.join(OUT, d.id + '.jpg'), Buffer.from(b64, 'base64'));
  console.log('rendered', d.id, blank ? '(EMPTY)' : '');
  if (d.trace) {
    const t = await traceMulti(d);
    fs.writeFileSync(path.join(OUT, d.id + '.trace.json'), t);
    console.log('traced', d.id, (t.length / 1024).toFixed(0) + ' KB');
  }
}
console.log('[reel] road kinds seen', JSON.stringify(await page.evaluate(() => window.__reelKinds)));
fs.writeFileSync(path.join(OUT, 'reel.json'), JSON.stringify(designs, null, 1));
await browser.close();
