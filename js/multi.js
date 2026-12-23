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

    // ---- Simple version (?easy=1): free tabs ----
    // Map tab: how many places (1 · 2 · 3); with two or three, one search bar per map (and for three,
    // circles or strips). The words per map are in the Labels tab; colours and pins have a choice per map.
    function easyFlow() {
      var root = document.documentElement;
      css.textContent += '\n' + [
        'html.easy .mx-same:has([data-same]), html.easy .mx-tabs:not(.ez-keep), html.easy .ez-hide, html.easy .b-ideas { display:none !important; }',
        'html.easy .mx-same { font-size:17px; gap:12px; } html.easy .mx-same input { width:24px; height:24px; }',
        'html.easy .mx-tabs.ez-keep { display:grid; grid-auto-flow:column; grid-auto-columns:minmax(0,1fr); gap:8px; }',
        'html.easy .mx-same span { text-transform:none; letter-spacing:0; font-family:var(--sans, system-ui); font-size:17px; color:var(--ink); }',
        'html.easy .ez-keep .palette-cat { border-radius:4px; display:block; height:44px; line-height:41px; padding:0 4px; font-size:11px; letter-spacing:.02em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; text-align:center; min-width:0; background:var(--card); color:var(--ink); border:1.5px solid var(--line-strong); box-shadow:none; }',
        'html.easy .ez-keep .palette-cat.on, html.easy .ez-keep .palette-cat[aria-pressed="true"] { background:#e6eee8; color:var(--accent); border-color:var(--accent); box-shadow:0 0 0 1.5px var(--accent) inset; }',
        'html.easy.mx-on #shopSlotSearch { display:none !important; }',
        'html.easy .ez-p0 .x-say { display:none !important; }',
        'html.easy .mx-block { gap:14px; }',
        'html.easy .mx-count { gap:10px; }',
        'html.easy .mx-count .orient-card, html.easy .ez-arr .orient-card { flex-direction:column; min-height:96px; gap:8px; padding:12px 8px; font-size:15px; border-width:1.5px; }',
        'html.easy .mx-count .orient-card b { font-family:var(--sans, system-ui); font-size:30px; font-weight:500; line-height:1; }',
        'html.easy .mx-count .orient-card.active, html.easy .ez-arr .orient-card.active { border-color:var(--accent); background:#e6eee8; box-shadow:0 0 0 1.5px var(--accent) inset; }',
        '.ez-arr { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }',
        '.ez-pic { width:44px; height:56px; border:1.5px solid currentColor; display:flex; gap:3px; padding:5px; box-sizing:border-box; opacity:.8; }',
        '.ez-pic i { flex:1; background:currentColor; opacity:.35; }',
        '.ez-pic.col { flex-direction:column; } .ez-pic.trio { flex-wrap:wrap; align-content:center; justify-content:center; gap:3px; }',
        '.ez-pic.trio i { flex:none; width:14px; height:14px; border-radius:50%; }',
        // one search bar per map
        '.ez-bars { display:flex; flex-direction:column; gap:12px; margin-top:4px; }',
        '.ez-bar { display:grid; grid-template-columns:40px minmax(0,1fr); gap:6px 12px; align-items:center; padding:12px; border:1.5px solid var(--line-strong); background:var(--card); }',
        '.ez-bar.is-active { border-color:var(--accent); box-shadow:0 0 0 1.5px var(--accent) inset; }',
        '.ez-num { width:40px; height:40px; border-radius:50%; background:var(--accent); color:#fff; display:flex; align-items:center; justify-content:center; font-family:var(--sans, system-ui); font-size:19px; font-weight:500; }',
        '.ez-bar-row { display:flex; gap:8px; min-width:0; }',
        '.ez-bar-row input { flex:1 1 auto; min-width:0; min-height:50px; padding:10px 12px; border:1px solid var(--line-strong); background:var(--paper); font:inherit; font-size:18px; color:var(--ink); border-radius:0; }',
        '.ez-bar-row input:focus { outline:none; border-color:var(--ink); }',
        '.ez-bar-row button { flex:none; min-height:50px; padding:0 14px; border:0; background:var(--ink); color:var(--paper); font:inherit; font-size:12px; letter-spacing:.16em; text-transform:uppercase; cursor:pointer; }',
        '.ez-bar-now { grid-column:2; margin:0; font-size:14px; color:var(--ink-2); }',
        '.ez-bar .location-search-results { grid-column:1 / -1; }',
        // the words per map (Labels tab)
        '.ez-words { display:flex; flex-direction:column; gap:16px; margin:4px 0 22px; }',
        '.ez-word { display:grid; grid-template-columns:40px minmax(0,1fr); gap:8px 12px; align-items:start; }',
        '.ez-word .ez-num { margin-top:8px; }',
        '.ez-word-in { display:flex; flex-direction:column; gap:8px; }',
        'html.easy .mx-in { font-size:18px; min-height:52px; padding:10px 12px; }'
      ].join('\n');

      // Map tab: title, the count buttons, then the bars (or the normal search for one place)
      var title0 = panel(0).querySelector('.step-title');
      if (title0) title0.innerHTML = 'Your <em>place(s)</em>';
      [].forEach.call(p0.querySelector('.mx-count').querySelectorAll('[data-n]'), function (b) {
        var n = +b.dataset.n;
        b.innerHTML = '<b>' + n + '</b><span>' + (n === 1 ? 'One place' : n === 2 ? 'Two places' : 'Three places') + '</span>';
      });
      p0.querySelector('.mx-fields').style.display = 'none'; // the words per map are in the Labels tab
      p0.classList.add('ez-p0');
      var bars = el('div', 'ez-bars'); bars.hidden = true;
      p0.appendChild(bars);
      var arr = el('div');
      arr.innerHTML = '<h3 class="step-sub" style="margin-top:14px">How should they sit?</h3><div class="ez-arr" role="group" aria-label="How should they sit?"></div>';
      p0.appendChild(arr);
      var arrRow = arr.querySelector('.ez-arr');
      arrRow.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (b) M.setArrangement(b.dataset.a); });
      p2.classList.add('ez-hide'); // the arrangement is in the Map tab now

      // colours and pins: which map
      var colTabs = p1.querySelector('[data-tabs]');
      colTabs.classList.add('ez-keep');
      var colHead = el('h3', 'step-sub', 'Colours for');
      p1.insertBefore(colHead, colTabs);
      var pinTabs = p4.querySelector('[data-tabs]');
      pinTabs.classList.add('ez-keep');
      p4.insertBefore(el('h3', 'step-sub', 'Pins on'), pinTabs);

      // Labels tab: a name and a line for each map
      var words = el('div', 'ez-words');
      var wordsHead = el('h3', 'step-sub', 'Under each map');
      p3.insertBefore(words, p3.firstChild);
      p3.insertBefore(wordsHead, words);
      // the typeface circles stay on top, above the words
      var fontSlot = document.getElementById('shopSlotFont'), fontPanel = p3.parentNode;
      var fontHead = fontPanel && fontPanel.querySelector('.ez-fonthead');
      if (fontHead && fontSlot && fontPanel.contains(fontSlot)) { fontPanel.insertBefore(fontHead, p3); fontPanel.insertBefore(fontSlot, p3); }

      // the search runs through the designer's own search (location.js): the bar makes its map the
      // active one, hands over the words and shows the results under itself
      var sInput = document.getElementById('locationSearchInput'), sBtn = document.getElementById('locationSearchBtn');
      var sResults = document.getElementById('locationSearchResults'), sHome = sResults && sResults.parentNode;
      function searchFrom(k, q) {
        if (!q || !sInput || !sBtn) return;
        if (M.info().active !== k) M.setActive(k);
        sInput.value = q;
        var bar = bars.querySelector('.ez-bar[data-k="' + k + '"]');
        if (bar && sResults) bar.appendChild(sResults);
        sBtn.click();
      }
      // keep the focus in the field while the button is pressed: otherwise the buy bar (hidden while
      // typing) comes back under the finger before the tap ends and the tap is lost
      bars.addEventListener('pointerdown', function (e) { if (e.target.closest('.ez-bar-row button')) e.preventDefault(); });
      bars.addEventListener('mousedown', function (e) { if (e.target.closest('.ez-bar-row button')) e.preventDefault(); });
      bars.addEventListener('click', function (e) {
        var b = e.target.closest('.ez-bar-row button'); if (!b) return;
        var bar = b.closest('.ez-bar'), input = bar.querySelector('input');
        searchFrom(+bar.dataset.k, input.value.trim());
        input.blur(); // close the keyboard so the results can be seen
      });
      bars.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' || !e.target.matches('.ez-bar input')) return;
        e.preventDefault();
        searchFrom(+e.target.closest('.ez-bar').dataset.k, e.target.value.trim());
        e.target.blur();
      });
      bars.addEventListener('focusin', function (e) {
        var bar = e.target.closest('.ez-bar'); if (bar && M.info().active !== +bar.dataset.k) M.setActive(+bar.dataset.k);
      });
      words.addEventListener('input', function (e) {
        var t = e.target, k = +t.dataset.k;
        if (t.dataset.f === 'place') M.setPlace(k, t.value); else if (t.dataset.f === 'line') M.setLine(k, t.value);
      });

      var built = 0;
      function view() {
        var info = M.info(), multi = info.count > 1;
        // no "same colours" switch here: every map has its own colour choice
        if (multi && info.same) { M.setSame(false); return; }
        bars.hidden = !multi; arr.hidden = !(multi && info.count === 3);
        words.hidden = wordsHead.hidden = !multi;
        colHead.hidden = !multi || info.same;
        if (!multi) { if (sResults && sHome && sResults.parentNode !== sHome) sHome.appendChild(sResults); built = 0; return; }
        if (built !== info.count) {
          built = info.count;
          var hb = '', hw = '';
          for (var k = 0; k < info.count; k++) {
            hb += '<div class="ez-bar" data-k="' + k + '"><span class="ez-num">' + (k + 1) + '</span>' +
              '<div class="ez-bar-row"><input type="text" autocomplete="off" dir="auto" enterkeyhint="search" placeholder="City, street or address" aria-label="Place for map ' + (k + 1) + '">' +
              '<button type="button">Search</button></div><p class="ez-bar-now"></p></div>';
            hw += '<div class="ez-word"><span class="ez-num">' + (k + 1) + '</span><div class="ez-word-in">' +
              '<input class="mx-in" data-k="' + k + '" data-f="place" maxlength="40" placeholder="Place name" aria-label="Name under map ' + (k + 1) + '">' +
              '<input class="mx-in" data-k="' + k + '" data-f="line" maxlength="60" placeholder="A line, e.g. Where we met \u00B7 2016" aria-label="Line under map ' + (k + 1) + '"></div></div>';
          }
          if (sResults && sHome) sHome.appendChild(sResults); // keep the results list out of the bars being replaced
          bars.innerHTML = hb; words.innerHTML = hw;
        }
        info.panels.forEach(function (p, k) {
          var bar = bars.querySelector('.ez-bar[data-k="' + k + '"]');
          if (bar) {
            bar.classList.toggle('is-active', k === info.active);
            bar.querySelector('.ez-bar-now').textContent = p.place ? 'Map ' + (k + 1) + ': ' + p.place : 'Map ' + (k + 1);
          }
          [].forEach.call(words.querySelectorAll('[data-k="' + k + '"]'), function (i) {
            var v = i.dataset.f === 'place' ? (p.place || '') : (p.line || '');
            if (document.activeElement !== i) i.value = v;
          });
        });
        var opts = [['trio', 'Three circles', 'trio'], ['stack', 'Three strips', 'col']];
        var html = opts.map(function (o) {
          var on = o[0] === info.arrangement;
          return '<button type="button" class="orient-card' + (on ? ' active' : '') + '" data-a="' + o[0] + '" aria-pressed="' + on + '"><span class="ez-pic ' + o[2] + '" aria-hidden="true"><i></i><i></i><i></i></span><span>' + o[1] + '</span></button>';
        }).join('');
        if (arrRow.innerHTML !== html) arrRow.innerHTML = html;
      }
      M.onChange(function () { view(); });
      document.addEventListener('mapgen:place', function () { setTimeout(view, 400); }); // the new place name
      p1.addEventListener('change', function () { setTimeout(view, 0); });
      view();

      // ---- tap a map of a two or three map poster to see it large (LocationApp focus) ----
      if (!M.setFocus) return;
      window.N98TapFocus = true;
      css.textContent += '\n' + [
        '.ez-focus { position:absolute; left:0; right:0; bottom:8px; display:flex; justify-content:center; pointer-events:none; z-index:3; }',
        '.ez-focus button { pointer-events:auto; display:inline-flex; align-items:center; gap:10px; min-height:38px; padding:0 18px 0 6px; border:0; border-radius:999px; background:var(--ink); color:var(--paper); font-family:var(--sans, system-ui); font-size:14px; box-shadow:0 6px 18px rgba(0,0,0,.25); cursor:pointer; }',
        '.ez-focus .ez-num { width:28px; height:28px; font-size:13px; background:var(--paper); color:var(--ink); }',
        '.ez-focus b { font-weight:500; display:inline-flex; align-items:center; gap:6px; padding-left:12px; border-left:1px solid rgba(255,255,255,.3); }',
        '.ez-focus-name:empty { display:none; }'
      ].join('\n');
      var cwrap = document.getElementById('locationCanvasWrap');
      var fbar = document.createElement('div');
      fbar.className = 'ez-focus'; fbar.hidden = true;
      fbar.innerHTML = '<button type="button"><span class="ez-num"></span><span class="ez-focus-name"></span><b><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"></path></svg>Done</b></button>';
      if (cwrap) { if (getComputedStyle(cwrap).position === 'static') cwrap.style.position = 'relative'; cwrap.appendChild(fbar); }
      fbar.querySelector('button').addEventListener('click', function () { M.setFocus(false); });
      var hint = document.getElementById('stageHint');
      function focusView() {
        var info = M.info(), on = M.focused();
        fbar.hidden = !on;
        root.classList.toggle('ez-focused', on);
        if (on) {
          var pl = (info.panels[info.active] || {}).place || '';
          fbar.querySelector('.ez-num').textContent = info.active + 1;
          fbar.querySelector('.ez-focus-name').textContent = pl;
        }
        if (hint && !document.querySelector('.shop-stage.is-room')) {
          if (window.N98TapPlaces) { // pins step
            if (info.count > 1) hint.textContent = on ? 'Tap the map to place a pin' : 'Tap a map to make it bigger, then place your pin';
          } else if (!window.N98MapLocked) {
            hint.textContent = on ? 'Drag to move · Pinch or scroll to zoom' : info.count > 1 ? 'Tap a map to make it bigger' : 'Drag to move · Pinch or scroll to zoom';
          }
        }
      }
      M.onFocus(focusView);
      M.onChange(focusView);
      // ---- lock: with one map the customer can fix the map so a finger only scrolls the page ----
      var userLocked = false, lastSt = 0;
      var LOCK_OPEN = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="1.5"></rect><path d="M8 11V7.5a4 4 0 017.6-1.7"></path></svg>';
      var LOCK_SHUT = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="1.5"></rect><path d="M8 11V7.5a4 4 0 018 0V11"></path></svg>';
      var lockBtn = document.createElement('button');
      lockBtn.type = 'button'; lockBtn.className = 'stage-zoom stage-lock';
      var zoomBtn = document.getElementById('stageZoomBtn');
      if (zoomBtn) zoomBtn.parentNode.insertBefore(lockBtn, zoomBtn.nextSibling);
      lockBtn.addEventListener('click', function () {
        userLocked = !userLocked;
        window.N98OnStep(lastSt);
      });
      function applyLock() {
        var one = M.info().count === 1;
        if (!one) userLocked = false;
        lockBtn.hidden = !one;
        root.classList.toggle('ez-nolock', !one);
        lockBtn.innerHTML = userLocked ? LOCK_SHUT : LOCK_OPEN;
        lockBtn.classList.toggle('is-on', userLocked);
        lockBtn.setAttribute('aria-pressed', userLocked ? 'true' : 'false');
        lockBtn.setAttribute('aria-label', userLocked ? 'Unlock the map' : 'Lock the map');
        lockBtn.title = lockBtn.getAttribute('aria-label');
        if (userLocked) {
          window.N98MapLocked = true;
          root.classList.add('map-locked');
          if (hint && lastSt < 4 && !document.querySelector('.shop-stage.is-room')) hint.textContent = 'Map locked · Tap the lock to move it again';
        }
      }
      var prevStep = window.N98OnStep;
      window.N98OnStep = function (st) {
        lastSt = st;
        if (prevStep) prevStep(st);
        if (st === 3) M.setFocus(false); // Size: the whole poster
        focusView();
        applyLock();
      };
      M.onChange(function () { var was = userLocked; applyLock(); if (was && !userLocked) window.N98OnStep(lastSt); });
      applyLock();
      document.querySelectorAll('.view-btn').forEach(function (b) {
        b.addEventListener('click', function () { if (b.dataset.view === 'room') M.setFocus(false); });
      });
      focusView();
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
