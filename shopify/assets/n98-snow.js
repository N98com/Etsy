/*! N°98 Maps: winter snow (Dec 2026). Snow falls over the page and settles on the buttons as
 * soft caps; tap or click a button and its snow bursts off, then slowly settles again (after the
 * bunq app). The falling snow is one canvas over the screen; each button's snow is its own small
 * canvas placed right after the button, so it moves exactly with its button wherever it scrolls
 * (no lag on a phone, and the theme's own scroll box on a computer). All have pointer-events none,
 * so nothing underneath changes.
 * Only in December. Off for people who ask for reduced motion, pausable with the snowflake button (remembered),
 * and no falling snow over the map designer, so designing stays calm. */
(function () {
  'use strict';
  if (window.__n98snow) return;
  window.__n98snow = true;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // only in December (1 Dec up to and including 31 Dec, the visitor's own date), every year by itself;
  // ?snow=1 shows it on any day, to check it
  if (new Date().getMonth() !== 11 && !/[?&]snow=1\b/.test(location.search)) return;

  var KEY = 'n98.snow';
  var SEL = '.n98-btn, .n98o-cta, .n98-st-ico, .n98-social > li > a, .n98-social > li > span, .button:not(.button--tertiary):not(.link), button.button, .shopify-payment-button__button, .cart__checkout-button, [data-snow]';
  var store = { get: function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
                set: function (v) { try { localStorage.setItem(KEY, v); } catch (e) { /* remembering is a convenience */ } } };
  var on = store.get() !== 'off';

  var cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483000;';
  var ctx = cv.getContext('2d');
  var dpr = 1, W = 0, H = 0;
  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  }

  // ---------- small helpers ----------
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function seeded(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  var uid = 1;

  // ---------- falling flakes ----------
  var flakes = [];
  var designer = function () { return !!document.querySelector('iframe[src*="github.io/Etsy/shop.html"]'); };
  function makeFlakes() {
    var n = Math.max(35, Math.min(130, Math.round(W * H / 11000)));
    flakes = [];
    for (var i = 0; i < n; i++) flakes.push(newFlake(true));
  }
  function newFlake(anywhere) {
    var r = Math.pow(Math.random(), 1.8) * 2.1 + 0.7; // mostly small, a few bigger ones
    return { x: rnd(0, W), y: anywhere ? rnd(-H * 0.1, H) : rnd(-40, -6), r: r,
             vy: 18 + r * 16 + rnd(0, 10), ph: rnd(0, 6.28), sw: rnd(0.4, 1.2), amp: rnd(6, 22), a: rnd(0.65, 1) };
  }

  // ---------- snow caps on buttons ----------
  var caps = new Map(); // element -> cap
  var targets = [];
  function cap(el) {
    var c = caps.get(el);
    if (c) return c;
    c = { id: uid++, amount: 1, wait: 0, lumps: null, w: 0, rad: 0, cv: null, g: null, drawn: -1, show: false, x: 0, y: 0, h: 40, boxed: false };
    caps.set(el, c);
    return c;
  }
  // a cap is a row of soft lumps along the top edge, with gaps, a little higher in the middle,
  // and a small lump hanging over each end (on a rounded button it follows the curve)
  function buildLumps(c, w, rad, circ, h) {
    var R = seeded(c.id * 7919 + Math.round(w));
    if (circ) { // a round icon: a dome on top and smaller drifts and snowballs down both sides
      var Rr = w / 2, hc = Math.max(5, Math.min(10, w * 0.13)), side = R() < 0.5 ? 1 : -1;
      var plan = [[0, 0.44, 1.25], [0.5, 0.27, 0.85], [-0.5, 0.27, 0.85], [0.9, 0.15, 0.55], [-0.9, 0.15, 0.55],
                  [0.27 * side, 0.1, 0.75, 1], [-0.72 * side, 0.09, 0.7, 1]];
      c.lumps = plan.map(function (q) {
        var a = q[0] + (R() - 0.5) * 0.1, lw = w * q[1] * (0.9 + R() * 0.2);
        return { x: Rr + Rr * Math.sin(a) - lw / 2, w: lw, h: q[3] ? lw * 0.7 : hc * q[2] * (0.85 + R() * 0.3), t: R() * 0.6, end: 0, curve: 1 };
      });
      c.w = w;
      return;
    }
    // smaller buttons get a thinner layer: at most a fifth of their height
    var hBase = Math.max(4, Math.min(11, w * 0.055, (h || 48) * 0.2));
    var lumps = [];
    var x = rad > 4 ? rad * 0.75 : 2;
    var stop = w - (rad > 4 ? rad * 0.75 : 2);
    while (x < stop - 5) {
      var round = R() < 0.4; // small snowballs between the long drifts, like the bunq app
      var lw = round ? 5 + R() * 6 : 16 + R() * Math.min(36, w * 0.3);
      lw = Math.min(lw, stop - x);
      if (lw < 5) break;
      var mid = 1 - Math.abs((x + lw / 2) / w - 0.5) * 0.55;
      var lh = round ? lw * (0.55 + R() * 0.2) : hBase * (0.7 + R() * 0.45) * mid;
      lumps.push({ x: x, w: lw, h: Math.min(lh, hBase * 1.15), t: R() * 0.7, end: 0 });
      x += lw + (R() < 0.6 ? 1 + R() * 6 : -lw * 0.2);
    }
    // the ends: on a rounded button a drift hangs round the corner, on a square one it sticks out a little
    var ew = rad > 4 ? Math.max(9, rad * 0.85) : Math.min(16, w * 0.1);
    lumps.push({ x: rad > 4 ? rad * 0.35 - ew / 2 : -3, w: ew, h: hBase * 0.85, t: R() * 0.5, end: -1 });
    lumps.push({ x: rad > 4 ? w - rad * 0.35 - ew / 2 : w - ew + 3, w: ew, h: hBase * 0.75, t: R() * 0.5, end: 1 });
    c.lumps = lumps; c.w = w;
  }
  function topAt(x, w, r) { // y offset of the top edge at x for a corner radius r
    if (r <= 0) return 0;
    if (x < r) return r - Math.sqrt(Math.max(0, r * r - (r - x) * (r - x)));
    if (x > w - r) { var d = x - (w - r); return r - Math.sqrt(Math.max(0, r * r - d * d)); }
    return 0;
  }
  // each cap is a small canvas placed right after its button, in the same box as the button. It
  // therefore scrolls, slides and hides exactly like the button does: with the page, inside a
  // scrolling panel or carousel, in a fixed or sticky bar, or under a header that passes over it.
  // Only its place next to the button is set here, from how far it is off.
  // snow only settles on something with a visible top: a filled button or one with a border
  function solid(cs) {
    var bg = cs.backgroundColor || '', a = /rgba?\(([^)]+)\)/.exec(bg);
    var filled = (cs.backgroundImage && cs.backgroundImage !== 'none') || (a ? (a[1].split(',')[3] === undefined || parseFloat(a[1].split(',')[3]) > 0.05) : bg !== 'transparent' && bg !== '');
    if (filled) return true;
    var bc = /rgba?\(([^)]+)\)/.exec(cs.borderTopColor || ''), seen = bc ? (bc[1].split(',')[3] === undefined || parseFloat(bc[1].split(',')[3]) > 0.05) : true;
    return parseFloat(cs.borderTopWidth) >= 1 && cs.borderTopStyle !== 'none' && seen;
  }
  function refreshTargets() {
    var list = document.querySelectorAll(SEL), out = [], seen = new Set();
    for (var i = 0; i < list.length; i++) {
      var el = list[i], par = el.parentNode;
      if (!par || el.closest('[data-no-snow]') || /^(SELECT|OPTGROUP|TR|TBODY|TABLE)$/.test(par.nodeName)) continue;
      if (el.querySelector(SEL)) continue; // a box around a button: the snow goes on the button inside
      var cs = getComputedStyle(el);
      if (!solid(cs)) continue; // an icon or text button (the menu's close cross): nothing to settle on
      var c = cap(el);
      c.rad = parseFloat(cs.borderTopLeftRadius) || 0;
      if (!c.cv) {
        c.cv = document.createElement('canvas');
        c.cv.className = 'n98-snow-cap';
        c.cv.setAttribute('aria-hidden', 'true');
        c.cv.style.cssText = 'position:absolute;left:0;top:0;margin:0;padding:0;border:0;pointer-events:none;visibility:hidden;';
        c.g = c.cv.getContext('2d');
        c.x = 0; c.y = 0;
      }
      if (el.nextSibling !== c.cv) { par.insertBefore(c.cv, el.nextSibling); c.x = 0; c.y = 0; c.cv.style.left = '0px'; c.cv.style.top = '0px'; c.cv.style.visibility = 'hidden'; }
      c.cv.style.zIndex = cs.zIndex !== 'auto' && cs.position !== 'static' ? cs.zIndex : '';
      if (!c.boxed) { c.boxed = true; boxIn(el); }
      seen.add(el);
      out.push(el);
    }
    caps.forEach(function (c, el) {
      if (seen.has(el)) return;
      if (c.cv) c.cv.remove();
      caps.delete(el);
    });
    targets = out;
    place();
  }
  // a cap is placed against the nearest positioned box. If a scrolling box (the theme's page
  // scroller on a computer, a carousel) lies between the button and that box, the cap would not
  // scroll along, so that scrolling box becomes the reference (position: relative, nothing moves)
  function boxIn(el) {
    for (var a = el.parentElement; a && a !== document.body && a !== document.documentElement; a = a.parentElement) {
      var st = getComputedStyle(a);
      if (st.position !== 'static') return;
      if (/(auto|scroll|overlay)/.test(st.overflowY + st.overflowX)) { a.style.position = 'relative'; return; }
    }
  }
  // keep every cap on top of its button; checked a few times a second for layout changes
  function place() {
    for (var i = 0; i < targets.length; i++) {
      var el = targets[i], c = caps.get(el);
      if (!c || !c.cv) continue;
      var r = el.getBoundingClientRect();
      c.show = r.width >= 36 && r.height >= 18;
      if (!c.show) { c.cv.style.display = 'none'; continue; }
      c.cv.style.display = '';
      c.h = r.height;
      if (Math.abs(c.w - r.width) > 2 || c.drawn < 0) paintCap(c, r.width, r.height);
      var q = c.cv.getBoundingClientRect();
      var dx = r.left - PAD - q.left, dy = r.top - ABOVE - q.top;
      if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) {
        c.x += dx; c.y += dy;
        c.cv.style.left = c.x.toFixed(2) + 'px'; c.cv.style.top = c.y.toFixed(2) + 'px';
      }
      c.cv.style.visibility = '';
    }
  }

  // the snow: soft white with a cool grey underside, so it reads on cream and on dark green
  function lumpPath(ctx, x, y, w, h) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    var k = Math.min(h * 0.55, w * 0.3);
    ctx.bezierCurveTo(x - k * 0.5, y - h * 0.62, x + k * 0.2, y - h * 1.12, x + w * 0.5, y - h * 1.08);
    ctx.bezierCurveTo(x + w - k * 0.2, y - h * 1.12, x + w + k * 0.5, y - h * 0.62, x + w, y);
    ctx.bezierCurveTo(x + w * 0.66, y + h * 0.3, x + w * 0.33, y + h * 0.3, x, y);
    ctx.closePath();
  }
  function paintLump(ctx, x, y, w, h, ang, alpha) {
    if (h < 0.6 || w < 2) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x + w / 2, y); ctx.rotate(ang); ctx.translate(-w / 2, 0);
    // soft shadow under the snow
    ctx.shadowColor = 'rgba(30, 40, 55, 0.28)'; ctx.shadowBlur = 3; ctx.shadowOffsetY = 1;
    var g = ctx.createLinearGradient(0, -h, 0, h * 0.3);
    g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.5, '#F5F7FA'); g.addColorStop(0.85, '#D3DAE3'); g.addColorStop(1, '#AEB9C6');
    ctx.fillStyle = g;
    lumpPath(ctx, 0, 0, w, h); ctx.fill();
    ctx.shadowColor = 'transparent';
    // a little gloss on top
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.ellipse(w * 0.4, -h * 0.72, Math.max(1, w * 0.2), Math.max(0.6, h * 0.16), 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // each cap is drawn into its own small canvas: PAD around the button's top edge
  var PAD = 10, ABOVE = 16, BELOW = 8;
  function paintCap(c, w, h) {
    var rad = Math.min(c.rad, h / 2);
    var circ = rad >= h / 2 - 0.5 && Math.abs(w - h) < 4;
    if (!c.lumps || Math.abs(c.w - w) > 2) buildLumps(c, w, rad, circ, h);
    var cw = Math.round(w + PAD * 2), ch = ABOVE + BELOW + Math.ceil(Math.max(Math.min(rad, 12), circ ? rad * 0.45 : 0));
    if (c.cv.width !== Math.round(cw * dpr) || c.cv.height !== Math.round(ch * dpr)) {
      c.cv.width = Math.round(cw * dpr); c.cv.height = Math.round(ch * dpr);
      c.cv.style.width = cw + 'px'; c.cv.style.height = ch + 'px';
    }
    var g = c.g;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, cw, ch);
    for (var i = 0; i < c.lumps.length; i++) {
      var L = c.lumps[i];
      var s = Math.max(0, Math.min(1, (c.amount - L.t) / 0.25));
      if (s <= 0) continue;
      var cx = L.x + L.w / 2;
      var y = ABOVE + topAt(Math.max(0, Math.min(w, cx)), w, rad) + 0.5;
      var ang = 0;
      if ((L.end || L.curve) && rad > 4) { // follow the curve of the corner (or of a round icon)
        var dx = 1, y2 = topAt(Math.max(0, Math.min(w, cx + dx)), w, rad), y1 = topAt(Math.max(0, Math.min(w, cx - dx)), w, rad);
        ang = Math.atan2(y2 - y1, 2 * dx);
      } else if (L.end) ang = L.end * 0.12;
      paintLump(g, PAD + L.x, y + (L.end ? 1 : 0), L.w, L.h * (0.35 + 0.65 * s), ang, Math.min(1, s * 1.6));
    }
    c.drawn = c.amount;
  }

  // ---------- bursting snow ----------
  var bits = [];
  function burst(el) {
    var c = caps.get(el);
    if (!c || !c.lumps || c.amount < 0.12) return;
    var r = el.getBoundingClientRect();
    var rad = Math.min(c.rad, r.height / 2);
    // like the bunq app: the snow hops up only a little, crumbles into a few big clumps that stay
    // close together, and drops past the button; no spray across the page
    var ry = r.top; // the pieces follow the button if the page (or a panel) scrolls while they fall
    c.lumps.forEach(function (L) {
      var s = Math.max(0, Math.min(1, (c.amount - L.t) / 0.25));
      if (s <= 0) return;
      var n = L.w > 30 ? 2 : 1; // a drift breaks in two at most, small ones stay whole
      for (var k = 0; k < n; k++) {
        var pw = L.w / n;
        var px = r.left + L.x + (k + 0.5) * pw;
        var py = r.top + topAt(Math.max(0, Math.min(r.width, px - r.left)), r.width, rad);
        var away = (px - (r.left + r.width / 2)) / (r.width / 2 || 1);
        bits.push({ el: el, ry: ry, x: px, y: py, w: pw * rnd(0.85, 1.05), h: L.h * s * rnd(0.8, 1), delay: rnd(0, 0.07),
                    vx: away * rnd(8, 30) + rnd(-10, 10), vy: -rnd(60, 120), rot: 0, vr: rnd(-1.6, 1.6), life: 0, max: rnd(0.85, 1.2) });
      }
      if (Math.random() < 0.25) bits.push({ el: el, ry: ry, x: r.left + L.x + L.w * rnd(0.2, 0.8), y: r.top - 1, w: rnd(1.4, 2.4), h: 0, delay: rnd(0, 0.05),
                    vx: rnd(-25, 25), vy: -rnd(50, 100), rot: 0, vr: 0, life: 0, max: rnd(0.6, 0.9), dust: true });
    });
    c.amount = 0; c.wait = 0.9; // gone, and after a moment it starts to settle again
    if (c.cv) paintCap(c, r.width, r.height);
  }
  function onPress(e) {
    if (!on) return;
    var el = e.target && e.target.closest && e.target.closest(SEL);
    if (el) burst(el);
  }

  // ---------- loop ----------
  var last = 0, raf = 0, sinceScan = 99, sincePlace = 0, falling = true;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    sinceScan += dt;
    sincePlace += dt;
    if (sinceScan > 1.5) {
      sinceScan = 0; sincePlace = 0; refreshTargets();
      // on the designer's page there is no snow at all: no flakes, no caps and no snowflake button
      falling = !designer();
      document.documentElement.classList.toggle('n98-snow-designer', !falling);
    }
    else if (sincePlace > 0.25) { sincePlace = 0; place(); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // flakes
    if (falling) {
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.vy * dt; f.ph += f.sw * dt;
        var x = f.x + Math.sin(f.ph) * f.amp;
        if (f.y > H + 8) { flakes[i] = newFlake(false); continue; }
        ctx.globalAlpha = f.a;
        ctx.fillStyle = 'rgba(70, 82, 96, 0.15)';
        ctx.beginPath(); ctx.arc(x, f.y + 0.5, f.r + 0.55, 0, 6.283); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    // caps settle again after a burst (full in about 15 seconds); a cap's canvas is only
    // redrawn while it grows, so scrolling costs nothing
    for (var j = 0; j < targets.length; j++) {
      var c = caps.get(targets[j]);
      if (!c || !c.cv) continue;
      if (c.wait > 0) c.wait -= dt; else if (c.amount < 1) c.amount = Math.min(1, c.amount + dt / 14);
      if (c.show && c.lumps && Math.abs(c.drawn - c.amount) > 0.004) paintCap(c, c.w, c.h);
    }
    // bits flying off (they keep to the page while it scrolls)
    var moved = new Map();
    for (var b = bits.length - 1; b >= 0; b--) {
      var p = bits[b];
      if (!moved.has(p.el)) moved.set(p.el, p.el.isConnected ? p.el.getBoundingClientRect().top - p.ry : 0);
      ctx.save(); ctx.translate(0, moved.get(p.el));
      if (p.delay > 0) { p.delay -= dt; if (!p.dust) paintLump(ctx, p.x - p.w / 2, p.y, p.w, p.h, 0, 1); ctx.restore(); continue; }
      p.life += dt;
      if (p.life > p.max) { bits.splice(b, 1); ctx.restore(); continue; }
      p.vy += 760 * dt; p.vx *= 0.97; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      var fade = Math.min(1, (p.max - p.life) / 0.45);
      if (p.dust) { ctx.globalAlpha = fade; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(p.x, p.y, p.w / 2, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1; }
      else paintLump(ctx, p.x - p.w / 2, p.y, p.w, p.h, p.rot, fade);
      ctx.restore();
    }
  }

  // ---------- the snowflake button ----------
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'n98-snow-toggle';
  btn.setAttribute('data-no-snow', '');
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">' +
    '<path d="M12 2.5v19M3.8 7.25l16.4 9.5M3.8 16.75l16.4-9.5"/><path d="M9.3 4.3 12 6.6l2.7-2.3M9.3 19.7 12 17.4l2.7 2.3M4.6 10.6l3.4-1.1-.6-3.5M19.4 13.4l-3.4 1.1.6 3.5M4.6 13.4l3.4 1.1-.6 3.5M19.4 10.6l-3.4-1.1.6-3.5"/></svg>';
  var st = document.createElement('style');
  st.textContent = '.n98-snow-toggle{position:fixed;left:14px;bottom:14px;z-index:2147483001;width:40px;height:40px;border-radius:50%;border:0;padding:0;display:grid;place-items:center;' +
    'background:rgba(29,29,27,.62);color:#fff;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);box-shadow:0 2px 10px rgba(0,0,0,.18);transition:opacity .3s,background .3s}' +
    '.n98-snow-toggle[aria-pressed="false"]{background:rgba(29,29,27,.32);opacity:.75}.n98-snow-toggle:focus-visible{outline:2px solid #C9B27C;outline-offset:2px}' +
    'html.n98-snow-off canvas.n98-snow-cap,html.n98-snow-designer canvas.n98-snow-cap,html.n98-snow-designer .n98-snow-toggle{display:none!important}';
  function label() {
    var nl = /^nl/.test(document.documentElement.lang || '');
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? (nl ? 'Sneeuw uitzetten' : 'Turn the snow off') : (nl ? 'Sneeuw aanzetten' : 'Let it snow'));
    btn.title = btn.getAttribute('aria-label');
  }
  function start() {
    if (raf) return;
    cv.style.display = ''; last = 0; raf = requestAnimationFrame(frame);
  }
  function stop() {
    if (raf) cancelAnimationFrame(raf); raf = 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); cv.style.display = 'none';
  }
  btn.addEventListener('click', function () {
    on = !on; store.set(on ? 'on' : 'off'); label();
    if (on) { caps.forEach(function (c) { c.amount = 0; c.wait = 0.3; }); start(); } else { bits = []; stop(); }
    document.documentElement.classList.toggle('n98-snow-off', !on);
  });

  function init() {
    document.head.appendChild(st);
    document.body.appendChild(cv);
    document.body.appendChild(btn);
    size(); makeFlakes(); label();
    window.addEventListener('resize', function () { var ow = W; size(); if (Math.abs(W - ow) > 40) makeFlakes(); caps.forEach(function (c) { c.drawn = -1; c.boxed = false; }); if (raf) place(); });
    document.addEventListener('pointerdown', onPress, true);
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (on) start(); });
    if (on) start(); else { stop(); document.documentElement.classList.add('n98-snow-off'); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
