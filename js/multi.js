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
    // the simple version orders its tabs differently: find a panel by what it holds (data-roles)
    var byRole = function (r, i) { return document.querySelector('.step-panel[data-roles~="' + r + '"]') || panel(i); };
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
    var l1 = byRole('colours', 1).querySelector('.step-lede');
    l1.parentNode.insertBefore(p1, l1.nextSibling);

    // ---- Step 3: arrangement for three places ----
    var p2 = el('div', 'mx-block mx-only');
    p2.innerHTML = '<h3 class="step-sub">Arrangement</h3><div class="mx-arr" role="group" aria-label="Arrangement">' +
      '<button type="button" class="orient-card" data-a="trio"><span class="mx-dots"><span class="c"></span><span class="c"></span><span class="c"></span></span><span>Circles</span></button>' +
      '<button type="button" class="orient-card" data-a="stack"><span class="mx-dots" style="flex-direction:column"><span class="s"></span><span class="s"></span><span class="s"></span></span><span>Strips</span></button>' +
      '</div>';
    var l2 = byRole('shape', 2).querySelector('.step-lede');
    l2.parentNode.insertBefore(p2, l2.nextSibling);
    // "Shape" and "Layout" headings of this step do not apply to a story poster
    [].forEach.call(byRole('shape', 2).querySelectorAll('.step-sub'), function (h) {
      if (/^(Shape|Layout)$/.test(h.textContent.trim())) h.classList.add('mx-hide');
    });

    // ---- Step 4: title and subtitle ----
    var p3 = el('div', 'mx-block mx-only');
    p3.innerHTML = '<h3 class="step-sub">Title</h3><div class="mx-fields">' +
      '<input class="mx-in" data-f="title" maxlength="40" aria-label="Title" placeholder="Our story">' +
      '<input class="mx-in" data-f="subtitle" maxlength="60" aria-label="Small line under the title" placeholder="Small line under it">' +
      '</div>' +
      '<label class="mx-same" style="margin-top:10px"><input type="checkbox" data-coords><span>Show coordinates under each place</span></label>';
    var l3 = byRole('text', 3).querySelector('.step-lede');
    l3.parentNode.insertBefore(p3, l3.nextSibling);

    // ---- Step 5: which map the pins go on ----
    var p4 = el('div', 'mx-block mx-only');
    p4.innerHTML = '<div class="mx-tabs" data-tabs></div>';
    var l4 = byRole('pins', 4).querySelector('.step-lede');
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
    if (document.documentElement.classList.contains('easy') && window.N98_SUB_API >= 3) easyFlow();

    // ---- Simple version (?easy=1): free tabs, one map at a time in the Map tab ----
    // The Map tab first asks how many places and how they sit on the poster, then goes through the
    // maps one by one ("Map 1 of 2": place and words). Colours and pins have a choice per map.
    function easyFlow() {
      var root = document.documentElement;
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
        '.ez-nav { display:flex; gap:10px; margin-top:22px; } .ez-nav:empty { display:none; }',
        '.ez-btn { flex:1 1 auto; min-height:58px; padding:0 16px; border:1.5px solid var(--accent); background:var(--card); color:var(--accent); font:inherit; font-size:16px; font-weight:500; cursor:pointer; }',
        '.ez-btn.is-main { flex:2 1 auto; background:var(--accent); color:#fff; }'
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

      // pins: which map they go on (the Icons tab)
      var pinTabs = p4.querySelector('[data-tabs]');
      pinTabs.classList.add('ez-keep');
      p4.insertBefore(el('h3', 'step-sub', 'Pins on'), pinTabs);

      // the "Map 1 of 2" bar at the top of the Map tab, and the buttons to go from map to map
      var head = el('div', 'ez-head'); head.hidden = true;
      var t0 = panel(0).querySelector('.step-title');
      t0.parentNode.insertBefore(head, t0.nextSibling);
      var nav = el('div', 'ez-nav');
      fields.parentNode.insertBefore(nav, fields.nextSibling);
      var navTop = el('div', 'ez-nav ez-countblk');
      p0.appendChild(navTop);

      var sub = -1; // -1: how many places; 0, 1, 2: that map
      function goMap(k) {
        sub = k;
        if (k >= 0 && k !== M.info().active) M.setActive(k);
        view();
        if (window.N98GoTo) window.N98GoTo(0); // back to the top of the Map tab
      }
      function btn(label, act, main) { return '<button type="button" class="ez-btn' + (main ? ' is-main' : '') + '" data-go="' + act + '">' + label + '</button>'; }
      function view() {
        var info = M.info(), multi = info.count > 1;
        if (!multi) sub = -1;
        if (sub >= info.count) sub = info.count - 1;
        root.classList.toggle('ez-count', multi && sub < 0);
        root.classList.toggle('ez-map', multi && sub >= 0);
        // the Map tab underline fills map by map (a half, then full; a third, two thirds, full)
        var tab0 = document.querySelector('.steps .step-tab[data-step="0"]');
        if (tab0) tab0.style.setProperty('--ez-fill', multi && sub >= 0 ? ((sub + 1) / info.count * 100).toFixed(1) + '%' : '100%');
        head.hidden = !(multi && sub >= 0);
        if (!head.hidden) {
          var dots = '';
          for (var j = 0; j < info.count; j++) dots += '<i class="' + (j <= sub ? 'on' : '') + '"></i>';
          head.innerHTML = '<span class="ez-num">' + (sub + 1) + '</span><div><p class="ez-kick">Map ' + (sub + 1) + ' of ' + info.count + '</p>' +
            '<p class="ez-what">Search the place, then drag and zoom until it looks right</p></div><span class="ez-dots" aria-hidden="true">' + dots + '</span>';
        }
        navTop.innerHTML = multi ? btn('Start with map 1 \u2192', 0, true) : '';
        if (multi && sub >= 0) {
          var last = sub === info.count - 1;
          nav.innerHTML = btn('\u2190 ' + (sub ? 'Map ' + sub : 'Back'), sub - 1) +
            (last ? btn('Done: choose colours \u2192', 'style', true) : btn('Next: map ' + (sub + 2) + ' \u2192', sub + 1, true));
        } else nav.innerHTML = '';
        if (multi) {
          var opts = info.count === 2 ? [['duo', 'Side by side', '']] : [['trio', 'Three circles', 'trio'], ['stack', 'Three strips', 'col']];
          var html = opts.map(function (o) {
            var on = o[0] === info.arrangement || opts.length === 1;
            var cells = '';
            for (var j = 0; j < info.count; j++) cells += '<i></i>';
            return '<button type="button" class="orient-card' + (on ? ' active' : '') + '" data-a="' + o[0] + '" aria-pressed="' + on + '"><span class="ez-pic ' + o[2] + '" aria-hidden="true">' + cells + '</span><span>' + o[1] + '</span></button>';
          }).join('');
          if (arrRow.innerHTML !== html) arrRow.innerHTML = html;
        }
        arr.hidden = !multi;
      }
      panel(0).addEventListener('click', function (e) {
        var b = e.target.closest('[data-go]'); if (!b) return;
        if (b.dataset.go === 'style') { if (window.N98GoTo) window.N98GoTo(2); return; }
        goMap(+b.dataset.go);
      });
      var lastCount = M.info().count;
      M.onChange(function (info) {
        info = info || M.info();
        if (info.count !== lastCount) { lastCount = info.count; sub = -1; } // new number of places: start over
        else if (sub >= 0 && info.active !== sub) sub = info.active;      // a tap on another map on the poster
        view();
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
