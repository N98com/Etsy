/*! N°98 Maps. Copyright (c) 2026 N°98. All rights reserved. Not licensed for use outside n98maps.com. */
// Designer extras (Dec 2026):
//   1. Step counter (runs in the shop and on the test link): which steps people reach, so we see
//      where they stop. Anonymous: a random id per page load, nothing stored in the browser.
//      Supabase table designer_events via rpc log_designer_event.
// Live since 17 Dec 2026 (were on the test link first):
//   2. Step VI opens "On the wall" by itself.
//   3. Two or three maps: text suggestions under the line of each map, plus "Add a date".
//   4. Undo for the map view, next to the share button.
//   5. A warning when the streets get too fine for the chosen size.
(function () {
  'use strict';
  var q = location.search;
  var TEST = /[?&]multi=1\b/.test(q); // old test link: counted apart
  var STUDIO = /[?&]studio=1\b/.test(q);
  var inFrame = window.parent !== window;
  var lang = ((/[?&]lang=([a-z]{2})/.exec(q) || [])[1]) || 'en';
  var T = function (s) { return window.N98T ? window.N98T(s) : s; };

  // ---------- 1. step counter ----------
  var SB = 'https://tzhzyprycgpnhxkmexkh.supabase.co/rest/v1/rpc/log_designer_event';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR6aHp5cHJ5Y2dwbmh4a21leGtoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg0NjU4MzEsImV4cCI6MjEwNDA0MTgzMX0.mSwdD5jAq87upgzMMvCmaf194yClDkStuNNlGe0Vm6E';
  // only real visitors: the shop (framed) or the test link; not the Studio, renders or dev pages
  var COUNT = (inFrame || TEST) && !/[?&](studio|render|dev)=1\b/.test(q);
  var session = Math.random().toString(36).slice(2, 12);
  var seen = {};
  function log(event, step) {
    if (!COUNT) return;
    var k = event + ':' + (step == null ? '' : step);
    if (seen[k]) return; // each step once per visit
    seen[k] = 1;
    try {
      fetch(SB, {
        method: 'POST', keepalive: true,
        headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_session: session, p_event: event, p_step: step == null ? null : step, p_mode: TEST ? 'test' : 'shop', p_lang: lang })
      }).catch(function () {});
    } catch (e) { /* counting never breaks the designer */ }
  }

  function start() {
    var app = window.LocationApp;
    var panels = document.querySelectorAll('.step-panel[data-panel]');
    if (!app || !panels.length) return setTimeout(start, 200);

    log('open');
    // step changes: watch which panel is visible
    var current = -1;
    // the size step (the last step, or the panel marked data-role="size" in the simple version)
    function sizeIdx() { var p = document.querySelector('.step-panel[data-roles~="size"]'); return p ? +p.dataset.panel : panels.length - 1; }
    function onStep() {
      var vis = document.querySelector('.step-panel[data-panel]:not([hidden])');
      var st = vis ? +vis.dataset.panel : -1;
      if (st === current) return;
      current = st;
      if (st >= 0) log('step', st);
      if (!STUDIO) stepChanged(st);
    }
    [].forEach.call(panels, function (p) { new MutationObserver(onStep).observe(p, { attributes: true, attributeFilter: ['hidden'] }); });
    onStep();
    document.addEventListener('mapgen:place', function () { log('place'); });
    var buy = document.getElementById('buyBtn');
    if (buy) buy.addEventListener('click', function () {
      if (current === sizeIdx()) log('buy', current);
    });

    if (STUDIO) return; // the Studio exports print files: no wall view, hints or warnings there
    var css = document.createElement('style');
    css.textContent = [
      '.stage-undo { left: 2px; right: auto; top: 56px; }',
      '@media (max-width: 899px) { .stage-undo { left: 18px; top: 58px; } }',
      '.stage-undo[hidden], .shop-stage.is-full .stage-undo { display: none !important; }',
      '.x-say { display:flex; flex-wrap:wrap; gap:6px; margin:8px 0 2px; }',
      '.x-say button { font:inherit; font-size:12.5px; padding:6px 10px; border:1px solid var(--line-strong); background:transparent; color:var(--ink); border-radius:999px; cursor:pointer; }',
      '.x-say button.x-date { border-style:dashed; }',
      '.x-say input[type=date] { position:absolute; opacity:0; width:1px; height:1px; pointer-events:none; }',
      '.stage-warn { margin:6px auto 0; max-width:420px; padding:7px 12px; font-size:12.5px; line-height:1.35; text-align:center; color:#6b4a12; background:rgba(201,162,39,.14); border-left:2px solid #c9a227; }',
      '.stage-warn[hidden] { display:none; }'
    ].join('\n');
    document.head.appendChild(css);

    // ---------- 2. "On the wall" in the last step ----------
    // and back to the poster when leaving that step, unless the customer chose the wall themselves
    var userPickedStudio = false, autoRoom = false;
    [].forEach.call(document.querySelectorAll('.view-btn'), function (b) {
      b.addEventListener('click', function (e) {
        if (!e.isTrusted) return;
        autoRoom = false;
        if (current === sizeIdx()) userPickedStudio = b.dataset.view === 'studio';
      });
    });
    function stepChanged(st) {
      if (st === sizeIdx() && !userPickedStudio) {
        var room = document.querySelector('.view-btn[data-view="room"]');
        if (room && !room.classList.contains('active')) { room.click(); autoRoom = true; }
      } else if (st !== sizeIdx() && autoRoom) {
        autoRoom = false;
        var studio = document.querySelector('.view-btn[data-view="studio"]');
        if (studio && !studio.classList.contains('active')) studio.click();
      }
    }
    stepChanged(current);

    // ---------- 3. text suggestions + date ----------
    var SUG = {
      en: ['Where we met', 'Our first home', 'Where it all began', 'Where we said yes', 'Home sweet home', 'Where you were born'],
      nl: ['Waar we elkaar ontmoetten', 'Ons eerste huis', 'Hier begon alles', 'Waar we ja zeiden', 'Thuis', 'Waar jij geboren bent'],
      de: ['Wo wir uns kennenlernten', 'Unser erstes Zuhause', 'Hier fing alles an', 'Wo wir Ja sagten', 'Zuhause', 'Wo du geboren wurdest'],
      fr: ['Là où on s\'est rencontrés', 'Notre premier chez-nous', 'Là où tout a commencé', 'Là où on s\'est dit oui', 'Chez nous', 'Là où tu es né'],
      sv: ['Där vi träffades', 'Vårt första hem', 'Här började allt', 'Där vi sa ja', 'Hemma', 'Där du föddes'],
      nb: ['Der vi møttes', 'Vårt første hjem', 'Her begynte alt', 'Der vi sa ja', 'Hjemme', 'Der du ble født'],
      pl: ['Tu się poznaliśmy', 'Nasz pierwszy dom', 'Tu wszystko się zaczęło', 'Tu powiedzieliśmy tak', 'Dom', 'Tu się urodziłeś'],
      it: ['Dove ci siamo conosciuti', 'La nostra prima casa', 'Dove tutto è cominciato', 'Dove ci siamo detti sì', 'Casa', 'Dove sei nato']
    };
    var sugs = SUG[lang] || SUG.en;
    var SEP = ' · ';
    function splitLine(v) { var i = v.lastIndexOf(SEP); return i >= 0 ? [v.slice(0, i), v.slice(i + SEP.length)] : [v, '']; }
    function chips(input) {
      var box = document.createElement('div');
      box.className = 'x-say';
      box.setAttribute('data-no-i18n', '');
      box.innerHTML = sugs.map(function (s) { return '<button type="button" data-s="' + s.replace(/"/g, '&quot;') + '">' + s + '</button>'; }).join('') +
        '<button type="button" class="x-date">+ ' + T('Add a date') + '</button><input type="date" tabindex="-1" aria-hidden="true">';
      var date = box.querySelector('input[type=date]');
      function set(v) { input.value = v; input.dispatchEvent(new Event('input', { bubbles: true })); }
      box.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.classList.contains('x-date')) {
          try { date.showPicker(); } catch (err) { date.focus(); date.click(); }
          return;
        }
        var parts = splitLine(input.value);
        set(b.dataset.s + (parts[1] ? SEP + parts[1] : ''));
      });
      date.addEventListener('change', function () {
        if (!date.value) return;
        var d = new Date(date.value + 'T12:00:00');
        var txt;
        try { txt = d.toLocaleDateString(lang === 'nb' ? 'nb-NO' : lang, { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { txt = date.value; }
        var parts = splitLine(input.value);
        var base = parts[1] ? parts[0] : input.value;
        set(base ? base + SEP + txt : txt);
      });
      return box;
    }
    // (one map: the shop already has word suggestions and a date under "Change the words")
    (function multiLine() {
      var line = document.querySelector('.mx-fields [data-f="line"]');
      if (!line) return setTimeout(multiLine, 300);
      line.closest('.mx-fields').after(chips(line));
    })();

    // ---------- 4. undo for the map view ----------
    var zoom = document.getElementById('stageZoomBtn');
    if (zoom && app.undoView) {
      var u = document.createElement('button');
      u.type = 'button'; u.className = 'stage-zoom stage-undo'; u.hidden = true;
      u.setAttribute('aria-label', 'Undo'); u.title = 'Undo';
      u.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M9 14L4 9l5-5"></path><path d="M4 9h10.5a5.5 5.5 0 010 11H11"></path></svg>';
      u.addEventListener('click', function () { app.undoView(); });
      zoom.parentNode.insertBefore(u, zoom.nextSibling);
      app.onViewHistory(function (n) { u.hidden = n === 0; });
    }

    // ---------- 5. print quality warning ----------
    var placard = document.querySelector('.stage-placard');
    var warn = document.createElement('p');
    warn.className = 'stage-warn'; warn.hidden = true;
    var MSG_SMALL = 'With two or three maps the streets get too fine at this size. Choose a larger size.';
    if (placard) placard.after(warn);
    function checkPrint() {
      try {
        var p = app.getRatioPreset && app.getRatioPreset();
        var spans = app.viewSpans ? app.viewSpans() : [];
        if (!p || !spans.length) { warn.hidden = true; return; }
        // per map: its size on paper (with two or three maps each map is a part of the poster)
        var land = (app.isLandscape && app.isLandscape());
        var cmW = land ? Math.max(p.cmW, p.cmH) : Math.min(p.cmW, p.cmH), cmH = land ? Math.min(p.cmW, p.cmH) : Math.max(p.cmW, p.cmH);
        var small = false;
        spans.forEach(function (s) {
          var pw = cmW * s.fw, ph = cmH * s.fh; // this map on paper, in cm
          // street lines are drawn relative to the map's short side: below ~12 cm (two or three maps
          // on a small poster) they print too thin, however far you zoom in
          if (Math.min(pw, ph) < 12) small = true;
        });
        var msg = MSG_SMALL;
        if (warn.dataset.msg !== msg) { warn.dataset.msg = msg; warn.textContent = T(msg); }
        // only in the last step (size): earlier it gets in the way while people are still choosing
        warn.hidden = !small || current !== sizeIdx();
      } catch (e) { warn.hidden = true; }
    }
    setInterval(checkPrint, 700);
    checkPrint();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
