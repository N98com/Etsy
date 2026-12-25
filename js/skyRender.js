/*! N°98 Maps. Copyright (c) 2026 N°98. All rights reserved. Not licensed for use outside n98maps.com. */
// The night sky above a place at a moment: stars, constellation lines and a light grid, drawn on
// any painter (canvas preview or SVG print file), like MapRender. The data (js/skyData.js, about
// 170 kB) loads only when a poster actually shows the sky.
//
// Sky chart conventions: the zenith in the middle, the horizon is the edge, north at the top and
// east on the left (you look up at the sky). Stereographic projection, so the constellations keep
// their shapes. Coordinates are J2000; precession over a few decades is far below what you can see.
(function () {
  'use strict';
  const D = Math.PI / 180;
  const listeners = [];
  let loading = false;

  function ready() { return !!window.N98_SKY; }
  function load() {
    if (ready() || loading) return;
    loading = true;
    const s = document.createElement('script');
    s.src = 'js/skyData.js?v=1';
    s.async = true;
    s.onerror = () => { loading = false; };
    document.head.appendChild(s);
  }
  function onLoad(fn) { listeners.push(fn); if (ready()) fn(); }
  function _loaded() { listeners.forEach(f => { try { f(); } catch (e) { /* a listener never stops the others */ } }); }

  // The time zone of a place (IANA name) and the UTC moment of a local date and time there.
  function timeZone(lat, lon) {
    try { return ready() ? window.N98_SKY.tz(lat, lon) : null; } catch (e) { return null; }
  }
  function offsetMs(utc, tz) {
    const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
    const p = {};
    f.formatToParts(new Date(utc)).forEach(x => { p[x.type] = +x.value; });
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(utc / 1000) * 1000;
  }
  function toUTC(date, time, lat, lon) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || ''); if (!m) return null;
    const t = /^(\d{1,2}):(\d{2})/.exec(time || '') || [0, '21', '00'];
    const local = Date.UTC(+m[1], +m[2] - 1, +m[3], +t[1], +t[2]);
    const tz = timeZone(lat, lon);
    if (!tz) return local - Math.round(lon / 15) * 3600000; // until the data is there: solar time zone
    try {
      let utc = local - offsetMs(local, tz);
      utc = local - offsetMs(utc, tz); // once more, for the hours around a summer time change
      return utc;
    } catch (e) { return local - Math.round(lon / 15) * 3600000; }
  }

  // altitude/azimuth -> point in the chart circle (null below the horizon unless allowBelow)
  function projector(lat, lon, utc, cx, cy, R) {
    const jd = utc / 86400000 + 2440587.5;
    const gmst = 280.46061837 + 360.98564736629 * (jd - 2451545);
    const lst = (gmst + lon) * D;
    const sl = Math.sin(lat * D), cl = Math.cos(lat * D);
    return function (raDeg, decDeg) {
      const ha = lst - raDeg * D, dec = decDeg * D;
      const sd = Math.sin(dec), cd = Math.cos(dec), ch = Math.cos(ha);
      const sinAlt = sd * sl + cd * cl * ch;
      const north = sd * cl - cd * sl * ch, east = -cd * Math.sin(ha);
      const zd = Math.acos(Math.max(-1, Math.min(1, sinAlt)));
      const rr = R * Math.tan(zd / 2);
      const az = Math.atan2(east, north);
      return [cx - rr * Math.sin(az), cy - rr * Math.cos(az), sinAlt];
    };
  }

  function circleRing(cx, cy, r, n) {
    const pts = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return pts;
  }

  // opts: lat, lon, utc, disk (sky colour), star, line, ring, label colours, font (family for N E S W)
  function draw(painter, cx, cy, R, opts) {
    const o = opts || {};
    const ink = o.star || '#f4f1eb';
    painter.circle(cx, cy, R, { fill: o.disk || '#141414' });
    if (!ready() || o.utc == null) {
      load();
      painter.circle(cx, cy, R, { stroke: o.ring || ink, strokeWidth: Math.max(0.6, R * 0.006) });
      return;
    }
    const P = projector(o.lat, o.lon, o.utc, cx, cy, R);
    const S = window.N98_SKY;
    painter.beginClipPath([circleRing(cx, cy, R, 180)]);
    // light grid: altitude 30 and 60 degrees, like a real star chart
    const grid = o.faint || ink;
    const gw = Math.max(0.4, R * 0.0022);
    [30, 60].forEach(alt => { painter.circle(cx, cy, R * Math.tan((90 - alt) * D / 2), { stroke: grid, strokeWidth: gw }); });
    // constellation lines, only the parts above the horizon
    if (o.lines !== false) {
      const lw = Math.max(0.5, R * 0.0034);
      S.lines.forEach(arr => {
        let run = [];
        for (let i = 0; i < arr.length; i += 2) {
          const p = P(arr[i], arr[i + 1]);
          if (p[2] > -0.05) run.push([p[0], p[1]]);
          else { if (run.length > 1) painter.polyline(run, { stroke: o.line || ink, strokeWidth: lw, fill: 'none' }); run = []; }
        }
        if (run.length > 1) painter.polyline(run, { stroke: o.line || ink, strokeWidth: lw, fill: 'none' });
      });
    }
    // stars: brighter is larger
    // up to magnitude 5.4: what you see on a clear night outside the city, without the haze of
    // the faintest stars (the list is sorted by brightness)
    const st = S.stars, rMin = Math.max(0.35, R * 0.0019), rMax = R * 0.02, lim = o.limit || 5.4;
    for (let i = 0; i < st.length; i += 3) {
      if (st[i + 2] > lim) break;
      const p = P(st[i], st[i + 1]);
      if (p[2] < 0) continue;
      const r = Math.min(rMax, Math.max(rMin, R * 0.0025 * Math.pow(6.0 - st[i + 2], 1.35)));
      painter.circle(p[0], p[1], r, { fill: ink });
    }
    painter.endClip();
    painter.circle(cx, cy, R, { stroke: o.ring || ink, strokeWidth: Math.max(0.6, R * 0.006) });
    // N E S W just outside the circle (east on the left: we look up)
    if (o.compass !== false) {
      const fs = R * 0.055, d = R + fs * 1.05;
      const lab = o.label || o.ring || ink;
      [['N', 0, -d], ['S', 0, d + fs * 0.7], ['E', -d - fs * 0.25, fs * 0.35], ['W', d + fs * 0.25, fs * 0.35]].forEach(c => {
        painter.text(cx + c[1], cy + c[2] + (c[0] === 'N' ? fs * 0.2 : 0), c[0], { fill: lab, fontSize: fs, fontFamily: 'IBM Plex Mono, monospace', align: 'center', baseline: 'alphabetic', letterSpacing: 0 });
      });
    }
  }

  window.SkyRender = { ready, load, onLoad, _loaded, toUTC, timeZone, draw, projector };
})();
