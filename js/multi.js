/*! N°98 Maps. Copyright (c) 2026 N°98. All rights reserved. Not licensed for use outside n98maps.com. */
// "Our story": two or three places on one poster (live since 17 Dec 2026).
// Kept deliberately small: one choice per step, everything else stays the normal designer.
//   Place:   how many places (1 · 2 · 3), which map you are editing, its name and one line.
//   Colours: "Same colours for every map" (on by default); off = pick the map, then a palette.
//   Shape:   with three places: circles or strips (shape and layout chips are hidden).
//   Text:    a title and a small line under it.
// Tapping a map on the poster also makes it the one you edit.
(function () {
  'use strict';

  function start() {
    var app = window.LocationApp;
    if (!app || !app.multi || !document.querySelector('.step-panel[data-panel="0"]')) return setTimeout(start, 200);
    var M = app.multi;
    var panel = function (i) { return document.querySelector('.step-panel[data-panel="' + i + '"]'); };
    var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

    var css = el('style');
    css.textContent = [
      '.b-pop { display:none !important; }',
      '#maskColorRow[hidden] { display:none !important; }', // test version: no popular places under the search
      // test version: smaller, round colour swatches (6 per row), Studio pick as a small star
      '.map-palette-grid { grid-template-columns:repeat(6,minmax(0,1fr)); gap:12px 6px; }',
      '@media (min-width:900px) { .map-palette-grid { grid-template-columns:repeat(7,minmax(0,1fr)); } }',
      '.map-palette-card { gap:5px; min-height:0; align-items:center; text-align:center; position:relative; }',
      '.map-palette-card .swatch-strip { aspect-ratio:1/1; width:100%; border-radius:50%; }',
      '.map-palette-card .swatch-strip span:first-child { flex:2; }',
      '.map-palette-card:hover .swatch-strip { transform:none; box-shadow:none; }',
      '.map-palette-card.active .swatch-strip { box-shadow:0 0 0 2px var(--paper), 0 0 0 3px var(--ink); }',
      '.map-palette-card .map-palette-name { font-size:10.5px; line-height:1.1; }',
      '.map-palette-card .b-badge { position:absolute !important; top:-2px !important; right:2px !important; left:auto !important; width:16px; height:16px; padding:0 !important; border-radius:50%; font-size:0 !important; background:var(--ink) !important; display:flex; align-items:center; justify-content:center; }',
      '.map-palette-card .b-badge::after { content:"\\2605"; font-size:9px; color:#d9b56a; }',
      '.mx-block { display:flex; flex-direction:column; gap:10px; margin:2px 0 14px; }',
      '.mx-count { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; }',
      '.mx-count .orient-card, .mx-arr .orient-card { justify-content:center; min-height:46px; padding:8px 10px; gap:10px; }',
      '.mx-dots { display:inline-flex; gap:3px; } .mx-dots i { width:7px; height:10px; border:1px solid currentColor; opacity:.75; }',
      '.mx-arr { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; }',
      '.mx-arr .c { width:9px; height:9px; border-radius:50%; border:1px solid currentColor; opacity:.75; }',
      '.mx-arr .s { width:20px; height:4px; border:1px solid currentColor; opacity:.75; }',
      '.mx-tabs { display:flex; gap:6px; flex-wrap:wrap; }',
      '.mx-tabs .palette-cat { max-width:100%; overflow:hidden; text-overflow:ellipsis; }',
      '.mx-tabs .palette-cat.on { background:var(--ink); color:var(--paper); border-color:var(--ink); }',
      '.mx-fields { display:grid; grid-template-columns:1fr 1.4fr; gap:8px; }',
      '@media (max-width:420px) { .mx-fields { grid-template-columns:1fr; } }',
      '.mx-in { width:100%; min-height:42px; padding:8px 12px; border:1px solid var(--line-strong); background:transparent; font:inherit; font-size:14px; color:var(--ink); border-radius:0; }',
      '.mx-in:focus { outline:none; border-color:var(--ink); }',
      '.mx-same { display:flex; align-items:center; gap:10px; font-size:14px; cursor:pointer; }',
      '.mx-same input { width:18px; height:18px; accent-color:var(--accent); margin:0; }',
      'html.mx-on .ux-say, html.mx-on #shopSlotCaption, html.mx-on #shopSlotMask, html.mx-on #shopSlotLayout, html.mx-on .b-ideas, html.mx-on .mx-hide { display:none !important; }'
    ].join('\n');
    document.head.appendChild(css);

    // Colour sets: palettes that sit well side by side. Two maps use the first two.
    var SETS = [
      { name: 'Gallery', ids: ['parchment-sepia', 'terracotta-sun', 'deep-teal'] },
      { name: 'Midnight', ids: ['old-navy', 'bordeaux-gold', 'forest-brass'] },
      { name: 'Blush', ids: ['cherry-blossom', 'mint-etching', 'glacier-mist'] },
      { name: 'Earth', ids: ['earth', 'clay-pot', 'sandstone-lagoon'] },
      { name: 'Jewel', ids: ['lapis-gold', 'emerald-city', 'amethyst-gold'] },
      { name: 'Ink', ids: ['mono', 'graphite-line', 'sepia-noir'] }
    ];
    var curSet = 0;
    var dots = function (n) { var s = '<span class="mx-dots" aria-hidden="true">'; for (var i = 0; i < n; i++) s += '<i></i>'; return s + '</span>'; };

    // ---- Step 1: how many places, which map, its words ----
    var p0 = el('div', 'mx-block');
    p0.innerHTML =
      '<h3 class="step-sub">How many places?</h3>' +
      '<div class="mx-count" role="group" aria-label="How many places?">' +
      [1, 2, 3].map(function (n) { return '<button type="button" class="orient-card" data-n="' + n + '">' + dots(n) + '<span>' + n + '</span></button>'; }).join('') +
      '</div>' +
      '<div class="mx-multi" hidden>' +
      '<div class="mx-tabs" data-tabs></div>' +
      '<div class="mx-fields" style="margin-top:10px">' +
      '<input class="mx-in" data-f="place" maxlength="40" aria-label="Place name" placeholder="Place name">' +
      '<input class="mx-in" data-f="line" maxlength="60" aria-label="A line under it" placeholder="A line, e.g. Where we met · 2016">' +
      '</div></div>';
    var first = panel(0).querySelector('.step-lede');
    first.parentNode.insertBefore(p0, first.nextSibling);

    // ---- Step 2: same colours or per map ----
    var p1 = el('div', 'mx-block mx-only');
    p1.innerHTML = '<label class="mx-same"><input type="checkbox" data-same checked><span>Same colours for every map</span></label>' +
      '<div class="mx-tabs" data-tabs hidden></div>';
    var l1 = panel(1).querySelector('.step-lede');
    l1.parentNode.insertBefore(p1, l1.nextSibling);

    // ---- Step 3: arrangement for three places ----
    var p2 = el('div', 'mx-block mx-only');
    p2.innerHTML = '<h3 class="step-sub">Arrangement</h3><div class="mx-arr" role="group" aria-label="Arrangement">' +
      '<button type="button" class="orient-card" data-a="trio"><span class="mx-dots"><span class="c"></span><span class="c"></span><span class="c"></span></span><span>Circles</span></button>' +
      '<button type="button" class="orient-card" data-a="stack"><span class="mx-dots" style="flex-direction:column"><span class="s"></span><span class="s"></span><span class="s"></span></span><span>Strips</span></button>' +
      '</div>';
    var l2 = panel(2).querySelector('.step-lede');
    l2.parentNode.insertBefore(p2, l2.nextSibling);
    // "Shape" and "Layout" headings of this step do not apply to a story poster
    [].forEach.call(panel(2).querySelectorAll('.step-sub'), function (h) {
      if (/^(Shape|Layout)$/.test(h.textContent.trim())) h.classList.add('mx-hide');
    });

    // ---- Step 4: title and subtitle ----
    var p3 = el('div', 'mx-block mx-only');
    p3.innerHTML = '<h3 class="step-sub">Title</h3><div class="mx-fields">' +
      '<input class="mx-in" data-f="title" maxlength="40" aria-label="Title" placeholder="Our story">' +
      '<input class="mx-in" data-f="subtitle" maxlength="60" aria-label="Small line under the title" placeholder="Small line under it">' +
      '</div>' +
      '<label class="mx-same" style="margin-top:10px"><input type="checkbox" data-coords><span>Show coordinates under each place</span></label>';
    var l3 = panel(3).querySelector('.step-lede');
    l3.parentNode.insertBefore(p3, l3.nextSibling);

    // ---- Step 5: which map the pins go on ----
    var p4 = el('div', 'mx-block mx-only');
    p4.innerHTML = '<div class="mx-tabs" data-tabs></div>';
    var l4 = panel(4).querySelector('.step-lede');
    l4.parentNode.insertBefore(p4, l4.nextSibling);

    // ---- wiring ----
    p0.querySelector('.mx-count').addEventListener('click', function (e) {
      var b = e.target.closest('[data-n]'); if (!b) return;
      var before = curSet, wasOne = M.info().count === 1;
      M.setCount(+b.dataset.n);
      // two or three maps get a random set of matching colours (changeable in step II);
      // 2 -> 3 keeps the set and adds its third colour, as long as the colours were not changed
      // map 1 keeps the colours it already had; maps 2 and 3 take theirs from the set
      if (+b.dataset.n > 1 && (wasOne || before >= 0)) {
        var ids = SETS[wasOne ? Math.floor(Math.random() * SETS.length) : before].ids.slice();
        ids[0] = M.info().panels[0].palette;
        M.setPalettes(ids);
      }
    });
    p2.querySelector('.mx-arr').addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (b) M.setArrangement(b.dataset.a);
    });
    p1.querySelector('[data-same]').addEventListener('change', function (e) { M.setSame(e.target.checked); });
    document.addEventListener('click', function (e) {
      var b = e.target.closest('.mx-tabs [data-i]'); if (b) M.setActive(+b.dataset.i);
    });
    var fPlace = p0.querySelector('[data-f="place"]'), fLine = p0.querySelector('[data-f="line"]');
    fPlace.addEventListener('input', function () { M.setPlace(M.info().active, fPlace.value); });
    fLine.addEventListener('input', function () { M.setLine(M.info().active, fLine.value); });
    var fTitle = p3.querySelector('[data-f="title"]'), fSub = p3.querySelector('[data-f="subtitle"]');
    fTitle.addEventListener('input', function () { M.setTitle(fTitle.value); });
    fSub.addEventListener('input', function () { M.setSubtitle(fSub.value); });
    var fCoords = p3.querySelector('[data-coords]');
    fCoords.addEventListener('change', function () { M.setCoords(fCoords.checked); });

    function sync(info) {
      info = info || M.info();
      var on = info.count > 1;
      document.documentElement.classList.toggle('mx-on', on);
      [].forEach.call(p0.querySelectorAll('[data-n]'), function (b) {
        var a = +b.dataset.n === info.count; b.classList.toggle('active', a); b.setAttribute('aria-pressed', a);
      });
      p0.querySelector('.mx-multi').hidden = !on;
      if (on) {
        // the set stays marked only while the maps still carry its colours
        var pals = info.panels.map(function (p) { return p.palette; });
        var match = info.same ? -1 : SETS.findIndex(function (st) { return pals.every(function (id, i) { return i === 0 || st.ids[i] === id; }); });
        curSet = match;
      }
      [p1, p3, p4].forEach(function (x) { x.hidden = !on; });
      p2.hidden = !(on && info.count === 3);
      if (!on) return;
      var tabs = info.panels.map(function (p, i) {
        return '<button type="button" class="palette-cat' + (i === info.active ? ' on' : '') + '" data-i="' + i + '" aria-pressed="' + (i === info.active) + '" data-no-i18n>' +
          (i + 1) + ' · ' + esc(p.place || '…') + '</button>';
      }).join('');
      [].forEach.call(document.querySelectorAll('.mx-tabs[data-tabs]'), function (t) { t.innerHTML = tabs; });
      p1.querySelector('[data-tabs]').hidden = info.same;
      p1.querySelector('[data-same]').checked = info.same;
      [].forEach.call(p2.querySelectorAll('[data-a]'), function (b) {
        var a = b.dataset.a === info.arrangement; b.classList.toggle('active', a); b.setAttribute('aria-pressed', a);
      });
      var cur = info.panels[info.active] || {};
      if (document.activeElement !== fPlace) fPlace.value = cur.place || '';
      if (document.activeElement !== fLine) fLine.value = cur.line || '';
      if (document.activeElement !== fTitle) fTitle.value = info.title || '';
      if (document.activeElement !== fSub) fSub.value = info.subtitle || '';
      fCoords.checked = !!info.coords;
    }
    M.onChange(sync);
    sync();
    if (document.documentElement.classList.contains('easy') && window.N98_SUB_API >= 2) easyFlow();

    // ---- Simple version (?easy=1): one map at a time ----
    // Step I first asks how many places and how they sit on the poster. Then each map gets its own
    // round: place and words, then pins ("Map 1 of 2"). After the last map: colours (same for every map,
    // or per map), shape, text, size.
    function easyFlow() {
      var NAMES = ['Place', 'Colours', 'Shape', 'Text', 'Pins', 'Size'];
      var root = document.documentElement;
      var pos = 0, cur = 0;
      css.textContent += '\n' + [
        'html.easy .mx-tabs:not(.ez-keep), html.easy .ez-hide { display:none !important; }',
        'html.easy .mx-same { font-size:17px; gap:12px; } html.easy .mx-same input { width:24px; height:24px; }',
        'html.easy .ez-keep { gap:10px; }',
        'html.easy .mx-same span { text-transform:none; letter-spacing:0; font-family:var(--sans, system-ui); font-size:17px; color:var(--ink); }',
        'html.easy .ez-keep .palette-cat { border-radius:4px; min-height:54px; padding:0 18px; font-size:14px; background:var(--card); color:var(--ink); border:1.5px solid var(--line-strong); box-shadow:none; }',
        'html.easy .ez-keep .palette-cat.on, html.easy .ez-keep .palette-cat[aria-pressed="true"] { background:#e6eee8; color:var(--accent); border-color:var(--accent); box-shadow:0 0 0 1.5px var(--accent) inset; }',
        'html.ez-count #shopSlotSearch, html.ez-count .ez-fields, html.ez-count .step-panel[data-panel="0"] > .step-lede { display:none !important; }',
        'html.ez-map .ez-countblk, html.ez-count .b-search, html.ez-map .step-panel[data-panel="0"] > .step-lede, html.ez-map .ez-p0 { display:none !important; }',
        'html.easy .mx-block { gap:14px; }',
        'html.easy .ez-intro { font-size:18px; line-height:1.45; margin:0; color:var(--ink); }',
        'html.easy .mx-count { gap:10px; }',
        'html.easy .mx-count .orient-card, html.easy .ez-arr .orient-card { flex-direction:column; min-height:104px; gap:10px; padding:14px 8px; font-size:15px; border-width:1.5px; }',
        'html.easy .mx-count .orient-card b { font-family:var(--sans, system-ui); font-size:30px; font-weight:500; line-height:1; }',
        'html.easy .mx-count .orient-card.active, html.easy .ez-arr .orient-card.active { border-color:var(--accent); background:#e6eee8; box-shadow:0 0 0 1.5px var(--accent) inset; }',
        '.ez-arr { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }',
        '.ez-pic { width:44px; height:56px; border:1.5px solid currentColor; display:flex; gap:3px; padding:5px; box-sizing:border-box; opacity:.8; }',
        '.ez-pic i { flex:1; background:currentColor; opacity:.35; }',
        '.ez-pic.col { flex-direction:column; } .ez-pic.trio { flex-wrap:wrap; align-content:center; justify-content:center; gap:3px; }',
        '.ez-pic.trio i { flex:none; width:14px; height:14px; border-radius:50%; }',
        '.ez-head { display:flex; align-items:center; gap:14px; margin:2px 0 18px; padding:14px 16px; background:#e6eee8; border-left:3px solid var(--accent); }',
        '.ez-head[hidden] { display:none; }',
        '.ez-num { flex:none; width:44px; height:44px; border-radius:50%; background:var(--accent); color:#fff; display:flex; align-items:center; justify-content:center; font-family:var(--sans, system-ui); font-size:21px; font-weight:500; line-height:1; }',
        '.ez-kick { margin:0; font-family:var(--mono); font-size:12px; letter-spacing:.16em; text-transform:uppercase; color:var(--accent); }',
        '.ez-what { margin:3px 0 0; font-size:18px; line-height:1.3; color:var(--ink); }',
        '.ez-dots { margin-left:auto; display:flex; gap:6px; } .ez-dots i { width:10px; height:10px; border-radius:50%; border:1.5px solid var(--accent); }',
        '.ez-dots i.on { background:var(--accent); }',
        '.ez-fields { margin-top:22px; } html.easy .ez-fields .mx-fields { grid-template-columns:1fr; gap:10px; }',
        'html.easy .mx-in { font-size:19px; min-height:56px; padding:12px 14px; }',
        // the line from step I to II fills map by map (1 of 3 = a third, 2 of 3 = two thirds, ...)
        'html.ez-rounds.ux2 .step-tab[data-step="1"]::before { top:12px; height:3px; border-radius:2px; background:linear-gradient(var(--accent), var(--accent)) no-repeat left center / var(--ez-fill, 0%) 100%, var(--line-strong); transition:background-size .7s var(--ease); }'
      ].join('\n');

      // Step I, first screen: how many places, then how they sit
      var countH = p0.querySelector('h3'), countRow = p0.querySelector('.mx-count');
      p0.classList.add('ez-p0');
      var intro = el('p', 'ez-intro ez-countblk', 'Choose how many places you want on your poster. With two or three, we go through them one by one.');
      p0.insertBefore(intro, countH);
      countH.classList.add('ez-countblk'); countRow.classList.add('ez-countblk');
      [].forEach.call(countRow.querySelectorAll('[data-n]'), function (b) {
        var n = +b.dataset.n;
        b.innerHTML = '<b>' + n + '</b><span>' + (n === 1 ? 'One place' : n === 2 ? 'Two places' : 'Three places') + '</span>';
      });
      var arr = el('div', 'ez-countblk');
      arr.innerHTML = '<h3 class="step-sub" style="margin-top:12px">How should they sit?</h3><div class="ez-arr" role="group" aria-label="How should they sit?"></div>';
      p0.insertBefore(arr, countRow.nextSibling);
      var arrRow = arr.querySelector('.ez-arr');
      arrRow.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (b) M.setArrangement(b.dataset.a); });
      p2.classList.add('ez-hide'); // arrangement now in step I
      var colTabs = p1.querySelector('[data-tabs]');
      colTabs.classList.add('ez-keep');
      var colHead = el('h3', 'step-sub', 'Colours for');
      p1.insertBefore(colHead, colTabs);
      // name and line under the search, after the place is found
      var fields = el('div', 'ez-fields');
      fields.innerHTML = '<h3 class="step-sub">What it says under this map</h3>';
      fields.appendChild(p0.querySelector('.mx-fields'));
      var search = document.getElementById('shopSlotSearch');
      search.parentNode.insertBefore(fields, search.nextSibling);

      // the "Map 1 of 2" bar on the steps of each map
      var heads = {};
      [0, 4].forEach(function (i) {
        var h = el('div', 'ez-head'); h.hidden = true;
        var t = panel(i).querySelector('.step-title');
        t.parentNode.insertBefore(h, t.nextSibling);
        heads[i] = h;
      });
      var WHAT = { 0: 'Search the place, then drag and zoom until it looks right', 4: 'Add a pin to this map, if you like' };

      function seq() {
        var n = M.info().count;
        if (n < 2) return null;
        var s = [{ s: 0, k: -1 }];
        for (var k = 0; k < n; k++) s.push({ s: 0, k: k }, { s: 4, k: k });
        return s.concat([{ s: 1 }, { s: 2 }, { s: 3 }, { s: 5 }]);
      }
      function fits(p, st, act) { return p.s === st && (p.k == null || p.k === -1 || p.k === act); }
      function align(st) {
        var q = seq();
        if (!q) { pos = 0; return; }
        if (pos >= q.length) pos = q.length - 1;
        var act = M.info().active;
        if (fits(q[pos], st, act)) return;
        for (var i = 0; i < q.length; i++) if (q[i].s === st && (q[i].k == null || q[i].k === act)) { pos = i; return; }
      }
      function go(i) {
        var t = seq()[i];
        pos = i;
        var want = t.k != null && t.k >= 0 ? t.k : t.s === 1 ? 0 : -1; // colours start with map 1
        if (want >= 0 && want !== M.info().active) M.setActive(want);
        return t.s;
      }
      function view() {
        var q = seq(), p = q ? q[pos] : null, info = M.info();
        root.classList.toggle('ez-count', !!p && cur === 0 && p.k === -1);
        root.classList.toggle('ez-map', !!p && cur === 0 && p.k >= 0);
        Object.keys(heads).forEach(function (i) {
          var h = heads[i], on = !!p && +i === cur && p.k >= 0;
          h.hidden = !on;
          if (!on) return;
          var place = (info.panels[p.k] || {}).place || '';
          var dots = '';
          for (var j = 0; j < info.count; j++) dots += '<i class="' + (j <= p.k ? 'on' : '') + '"></i>';
          h.innerHTML = '<span class="ez-num">' + (p.k + 1) + '</span><div><p class="ez-kick">Map ' + (p.k + 1) + ' of ' + info.count + (place && cur ? ' · ' + esc(place) : '') + '</p>' +
            '<p class="ez-what">' + WHAT[cur] + '</p></div><span class="ez-dots" aria-hidden="true">' + dots + '</span>';
        });
        if (info.count > 1) {
          var opts = info.count === 2 ? [['duo', 'Side by side', '']] : [['trio', 'Three circles', 'trio'], ['stack', 'Three strips', 'col']];
          var html = opts.map(function (o) {
            var on = o[0] === info.arrangement || opts.length === 1;
            var n = info.count, cells = '';
            for (var j = 0; j < n; j++) cells += '<i></i>';
            return '<button type="button" class="orient-card' + (on ? ' active' : '') + '" data-a="' + o[0] + '" aria-pressed="' + on + '"><span class="ez-pic ' + o[2] + '" aria-hidden="true">' + cells + '</span><span>' + o[1] + '</span></button>';
          }).join('');
          if (arrRow.innerHTML !== html) arrRow.innerHTML = html;
        }
        arr.hidden = info.count < 2;
      }
      // step bar: during the maps the dot on step I stays current and the line to II shows how far you are
      function bar() {
        var q = seq(), p = q ? q[pos] : null, info = M.info();
        var tabs = [].slice.call(document.querySelectorAll('.steps .step-tab'));
        var rounds = !!p && p.k != null;
        root.classList.toggle('ez-rounds', rounds);
        if (tabs[1]) tabs[1].style.setProperty('--ez-fill', rounds && p.k >= 0 ? ((p.k + 1) / info.count * 100).toFixed(1) + '%' : '0%');
        if (rounds) {
          tabs.forEach(function (t, i) {
            t.classList.toggle('active', i === 0); t.classList.remove('past');
            t.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
          });
        } else if (p) {
          if (tabs[4] && cur !== 4) tabs[4].classList.add('past'); // the pins were done map by map
        }
      }
      window.N98Sub = {
        after: function () { bar(); },
        onStep: function (st) { cur = st; align(st); view(); },
        next: function () { var q = seq(); if (!q || pos >= q.length - 1) return null; return go(pos + 1); },
        back: function () { var q = seq(); if (!q || pos <= 0) return null; return go(pos - 1); },
        canBack: function () { return !!seq() && pos > 0; },
        label: function () {
          var q = seq(); if (!q || pos >= q.length - 1) return null;
          var t = q[pos + 1];
          return t.s === 0 && t.k >= 0 ? 'Next: map ' + (t.k + 1) : 'Next: ' + NAMES[t.s];
        }
      };
      M.onChange(function (info) {
        info = info || M.info();
        align(cur); view(); bar(); if (window.N98SyncBuyBtn) window.N98SyncBuyBtn();
      });
      p1.addEventListener('change', function () { setTimeout(function () { colHead.hidden = M.info().same; }, 0); });
      M.onChange(function (info) { colHead.hidden = !!(info || M.info()).same; });
      view();
    }

    // Background colour only where it shows: hidden with Fade and no shape (the map fills the whole
    // poster). With a shape, another layout, or two or three maps (the paper around the maps) it stays.
    var bgRow = document.getElementById('maskColorRow');
    function syncBg() {
      if (!bgRow) return;
      var lay = document.querySelector('#layoutTabs .active'), mask = document.querySelector('#maskTabs .active');
      var fade = lay && lay.dataset.layoutId === 'fade', noShape = !mask || mask.dataset.maskId === 'none';
      bgRow.hidden = fade && noShape && M.info().count === 1;
    }
    ['layoutTabs', 'maskTabs'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) new MutationObserver(syncBg).observe(el, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true });
    });
    M.onChange(syncBg);
    syncBg();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
