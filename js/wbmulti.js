// Workbench: the newer designer features on top of the shared map tool (location.js).
//   1. Two or three places on one poster (LocationApp.multi), with title, subtitle,
//      a line per map, coordinates and colours per map.
//   2. Undo for the map view and the pins (button on the map, Ctrl/Cmd+Z).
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
