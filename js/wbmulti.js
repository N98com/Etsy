// Workbench: the newer designer features on top of the shared map tool (location.js).
//   1. Two or three places on one poster (LocationApp.multi), with title, subtitle,
//      a line per map, coordinates and colours per map.
//   2. Undo for the map view and the pins (button on the map, Ctrl/Cmd+Z).
//   3. The six tabs of the simple designer (Map, Labels, Style, Size, Pins, Advanced) instead of
//      the numbered accordion, with Rotate map under Advanced.
// Only UI: every change goes through the same LocationApp API the shop designer uses,
// so the preview and the SVG/PNG export are exactly what the shop would make.
(function () {
  'use strict';
  function start() {
    var app = window.LocationApp;
    var search = document.getElementById('unitSearch');
    if (!app || !app.multi || !search) return setTimeout(start, 150);
    var M = app.multi;

    // ---------- styles ----------
    var css = document.createElement('style');
    css.textContent = [
      '#unitPlaces { margin-top: 14px; }',
      '#unitPlaces .wb-row { display: flex; gap: 6px; margin-top: 6px; }',
      '#unitPlaces .wb-row button { flex: 1 1 0; padding: 6px 4px; }',
      '#unitPlaces .wb-row button.active { background: var(--accent); color: var(--accent-text); border-color: var(--accent); font-weight: 600; }',
      '#unitPlaces .wb-maps button { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
      '#unitPlaces .wb-maps button { position: relative; }',
      '#unitPlaces .wb-maps button.loading::after { content: ""; position: absolute; top: 4px; right: 5px; width: 6px; height: 6px; border-radius: 50%; background: #d29b2c; }',
      '#unitPlaces .wb-fields { margin-top: 8px; display: grid; gap: 6px; }',
      '#unitPlaces .wb-fields input[type=text] { width: 100%; }',
      '#unitPlaces .hint { margin-top: 6px; }',
      '.wb-undo { position: absolute; top: 10px; left: 10px; z-index: 5; width: 36px; height: 36px; border-radius: 50%; border: 0; padding: 0;',
      '  display: grid; place-items: center; background: rgba(78,76,72,.72); color: #fff; cursor: pointer; }',
      '.wb-undo[hidden] { display: none; }',
      '.wb-tabbar { display: grid; grid-template-columns: repeat(6, 1fr); gap: 2px; background: var(--panel); border: 1px solid var(--line);',
      '  border-radius: var(--radius); padding: 4px; position: sticky; top: 0; z-index: 3; flex-shrink: 0; }',
      '.wb-tabbar button { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 7px 2px 6px; border: 0;',
      '  background: transparent; color: var(--ink-soft); border-radius: 6px; font-size: 0.68rem; font-weight: 600; }',
      '.wb-tabbar button:hover { background: var(--accent-soft); color: var(--ink); }',
      '.wb-tabbar button.active { background: var(--accent); color: var(--accent-text); }',
      '.wb-tabbar svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }',
      '.wb-pane { display: none; background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius); padding: 14px; flex-shrink: 0; }',
      '.wb-pane.active { display: block; }',
      '.wb-sub { margin: 14px 0 6px; font-size: 0.72rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--ink-soft); }',
      '.wb-sub:first-child { margin-top: 0; }',
      '.wb-rot-row { display: flex; align-items: center; gap: 8px; }',
      '.wb-rot-row input[type=range] { flex: 1; }',
      '.wb-rot-val { min-width: 3.2em; text-align: right; font-variant-numeric: tabular-nums; }',
      '.wb-rot-btns { display: flex; gap: 6px; margin-top: 8px; }',
      '.wb-rot-btns button { flex: 1; padding: 6px 4px; }',
    ].join('\n');
    document.head.appendChild(css);

    // ---------- 1. places ----------
    var u = document.createElement('div');
    u.id = 'unitPlaces';
    u.innerHTML =
      '<label>Places on the poster</label>' +
      '<div class="wb-row wb-count"><button type="button" data-n="1">One</button><button type="button" data-n="2">Two</button><button type="button" data-n="3">Three</button></div>' +
      '<div class="wb-multi" hidden>' +
      '  <div class="wb-row wb-arr" hidden><button type="button" data-a="stack">Three strips</button><button type="button" data-a="trio">Three circles</button></div>' +
      '  <div class="wb-row wb-maps"></div>' +
      '  <p class="hint">Search and drag change the selected map. Click another map on the poster to select it.</p>' +
      '  <div class="wb-fields">' +
      '    <label>Title <input type="text" id="wbTitle" maxlength="40" dir="auto"></label>' +
      '    <label>Subtitle <input type="text" id="wbSubtitle" maxlength="60" placeholder="(optional)" dir="auto"></label>' +
      '    <label>Line under this map <input type="text" id="wbLine" maxlength="60" placeholder="e.g. where we met" dir="auto"></label>' +
      '    <label class="checkbox-row"><input type="checkbox" id="wbCoords"> Coordinates under each map</label>' +
      '    <label class="checkbox-row"><input type="checkbox" id="wbSame"> Same colours for every map</label>' +
      '  </div>' +
      '  <p class="hint">With two or three maps the layout and mask are set by the arrangement. The name of the selected map is the Place name under Details.</p>' +
      '</div>';
    search.appendChild(u); // moves with the search box between the two sidebar layouts

    var q = function (s) { return u.querySelector(s); };
    var multiBox = q('.wb-multi'), arrRow = q('.wb-arr'), mapsRow = q('.wb-maps');
    var title = q('#wbTitle'), sub = q('#wbSubtitle'), line = q('#wbLine'), coords = q('#wbCoords'), same = q('#wbSame');

    u.querySelectorAll('.wb-count button').forEach(function (b) {
      b.addEventListener('click', function () { M.setCount(+b.dataset.n); });
    });
    arrRow.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { M.setArrangement(b.dataset.a); });
    });
    title.addEventListener('input', function () { M.setTitle(title.value); });
    sub.addEventListener('input', function () { M.setSubtitle(sub.value); });
    line.addEventListener('input', function () { var i = M.info(); if (i.count > 1) M.setLine(i.active, line.value); });
    coords.addEventListener('change', function () { M.setCoords(coords.checked); });
    same.addEventListener('change', function () { M.setSame(same.checked); });

    function keep(input, v) { if (document.activeElement !== input && input.value !== v) input.value = v; }
    function sync(info) {
      info = info || M.info();
      var n = info.count || 1;
      u.querySelectorAll('.wb-count button').forEach(function (b) { b.classList.toggle('active', +b.dataset.n === n); });
      multiBox.hidden = n === 1;
      if (n === 1) return;
      arrRow.hidden = n !== 3;
      arrRow.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.dataset.a === info.arrangement); });
      if (mapsRow.children.length !== n) {
        mapsRow.innerHTML = '';
        for (var k = 0; k < n; k++) {
          var b = document.createElement('button');
          b.type = 'button'; b.dataset.i = k;
          b.addEventListener('click', function (e) { M.setActive(+e.currentTarget.dataset.i); });
          mapsRow.appendChild(b);
        }
      }
      Array.prototype.forEach.call(mapsRow.children, function (b, k) {
        var p = info.panels[k] || {};
        b.textContent = (k + 1) + (p.place ? ': ' + p.place : '');
        b.title = p.place || ('Map ' + (k + 1));
        b.classList.toggle('active', k === info.active);
        b.classList.toggle('loading', !p.ready);
      });
      keep(title, info.title || '');
      keep(sub, info.subtitle || '');
      keep(line, (info.panels[info.active] || {}).line || '');
      coords.checked = !!info.coords;
      same.checked = !!info.same;
    }
    M.onChange(sync);
    sync();
    // place names and loading dots change without a multi event: refresh now and then
    setInterval(function () { if ((M.info().count || 1) > 1) sync(); }, 1000);

    // ---------- 3. tabs ----------
    var side = document.getElementById('locationControlsNew');
    var bar = side && side.querySelector('.wb-tabbar');
    if (bar) {
      var TAB_KEY = 'n98.wb.tab';
      var show = function (k) {
        bar.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.dataset.tab === k); });
        side.querySelectorAll('.wb-pane').forEach(function (p) { p.classList.toggle('active', p.dataset.tab === k); });
        try { localStorage.setItem(TAB_KEY, k); } catch (e) { /* remembering the tab is only a convenience */ }
        if (k === 'advanced') syncRot();
      };
      bar.addEventListener('click', function (e) { var b = e.target.closest('button[data-tab]'); if (b) show(b.dataset.tab); });
      // Size and Pins get their own tab. location.js puts both units in other slots (and back
      // again when the MapGen 1.0 layout is switched off), so keep them where they belong.
      var placeUnits = function () {
        if (side.hidden) return; // MapGen 1.0 layout: location.js owns the slots
        [['unitRatio', 'wbSizeSlot'], ['unitPins', 'wbPinsSlot']].forEach(function (m) {
          var el = document.getElementById(m[0]), slot = document.getElementById(m[1]);
          if (el && slot && el.parentElement !== slot) slot.appendChild(el);
        });
      };
      placeUnits();
      setInterval(placeUnits, 400);
      // Advanced: turn the map (single map posters only, like the designer)
      var rotSlot = document.getElementById('wbRotateSlot');
      var rot = document.createElement('div');
      rot.innerHTML = '<h3 class="wb-sub">Rotate map</h3>' +
        '<div class="wb-rot-row"><input type="range" id="wbRot" min="-180" max="180" step="1" value="0" aria-label="Rotate map"><span class="wb-rot-val" id="wbRotVal">0\u00B0</span></div>' +
        '<div class="wb-rot-btns"><button type="button" data-turn="-90">\u21BA Turn left</button><button type="button" data-turn="0">Reset</button><button type="button" data-turn="90">Turn right \u21BB</button></div>' +
        '<p class="hint" id="wbRotNote" hidden>Turning works on posters with one map.</p>';
      if (rotSlot) rotSlot.appendChild(rot);
      var rr = rot.querySelector('#wbRot'), rv = rot.querySelector('#wbRotVal'), rn = rot.querySelector('#wbRotNote');
      var setRot = function (d) { d = Math.max(-180, Math.min(180, Math.round(d))); if (app.setRotation) app.setRotation(d); rr.value = d; rv.textContent = d + '\u00B0'; };
      rr.addEventListener('input', function () { setRot(+rr.value); });
      rot.addEventListener('click', function (e) {
        var b = e.target.closest('[data-turn]'); if (!b || b.disabled) return;
        var t = +b.dataset.turn; setRot(t === 0 ? 0 : (app.getRotation() || 0) + t);
      });
      var syncRot = function () {
        var ok = !app.canRotate || app.canRotate();
        rot.querySelectorAll('input, button').forEach(function (x) { x.disabled = !ok; });
        rn.hidden = ok;
        var d = app.getRotation ? app.getRotation() || 0 : 0; rr.value = d; rv.textContent = d + '\u00B0';
      };
      M.onChange(syncRot);
      var saved = null;
      try { saved = localStorage.getItem(TAB_KEY); } catch (e) { /* see above */ }
      show(bar.querySelector('[data-tab="' + saved + '"]') ? saved : 'map');
    }

    // ---------- 2. undo ----------
    var wrap = document.getElementById('locationCanvasWrap');
    if (wrap && app.undoView) {
      if (getComputedStyle(wrap).position === 'static') wrap.style.position = 'relative';
      var ub = document.createElement('button');
      ub.type = 'button'; ub.className = 'wb-undo'; ub.hidden = true;
      ub.title = 'Undo (Ctrl+Z)'; ub.setAttribute('aria-label', 'Undo');
      ub.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 14L4 9l5-5"></path><path d="M4 9h10.5a5.5 5.5 0 010 11H11"></path></svg>';
      ub.addEventListener('click', function () { app.undoView(); });
      wrap.appendChild(ub);
      app.onViewHistory(function (n) { ub.hidden = n === 0; });
      document.addEventListener('keydown', function (e) {
        if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.key.toLowerCase() !== 'z') return;
        var t = e.target;
        if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return; // text fields keep their own undo
        if (document.getElementById('locationView') && document.getElementById('locationView').hidden) return;
        e.preventDefault();
        app.undoView();
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
