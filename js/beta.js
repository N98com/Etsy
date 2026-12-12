// N°98 Maps: preview of editor ideas taken from the Mapiful comparison.
// Loaded only with ?beta=1 (see shop.html), so the live designer is unchanged.
//   1. Search first: on a phone, step I starts with a search bar on top of the map.
//   2. Delivery estimate: "Order today, delivered between … and …" in the buy bar.
//   3. Start from an idea: one tap for a classic map, a heart, a circle or a diamond.
(function () {
  var lang = (/[?&]lang=([a-z]{2})/.exec(location.search) || [])[1] || 'en';
  var iso = ((/[?&]iso=([A-Za-z]{3})/.exec(location.search) || [])[1] || '').toUpperCase();
  var TXT = {
    en: { search: 'Search your city, street or address', idea: 'Or start from an idea', classic: 'Classic', heart: 'Heart', circle: 'Circle', diamond: 'Diamond',
          order: 'Order today, delivered between', and: 'and' },
    nl: { search: 'Zoek je stad, straat of adres', idea: 'Of begin met een idee', classic: 'Klassiek', heart: 'Hart', circle: 'Cirkel', diamond: 'Ruit',
          order: 'Vandaag besteld, bezorgd tussen', and: 'en' },
    de: { search: 'Suche deine Stadt, Straße oder Adresse', idea: 'Oder starte mit einer Idee', classic: 'Klassisch', heart: 'Herz', circle: 'Kreis', diamond: 'Raute',
          order: 'Heute bestellt, geliefert zwischen', and: 'und' },
  };
  var t = TXT[lang] || TXT.en;
  var LOCALE = { nl: 'nl-NL', de: 'de-DE', fr: 'fr-FR', it: 'it-IT', sv: 'sv-SE', nb: 'nb-NO', pl: 'pl-PL' }[lang] || 'en-GB';

  function addWorkdays(d, n) {
    var r = new Date(d);
    while (n > 0) { r.setDate(r.getDate() + 1); var w = r.getDay(); if (w !== 0 && w !== 6) n--; }
    return r;
  }
  function fmt(d) { return d.toLocaleDateString(LOCALE, { weekday: 'short', day: 'numeric', month: 'short' }); }

  var css = document.createElement('style');
  css.textContent = [
    '.b-search{position:absolute;left:16px;right:78px;top:12px;z-index:6;display:flex;align-items:center;gap:10px;padding:13px 16px;',
    'background:rgba(250,248,243,.96);border:1px solid #CFC6B6;box-shadow:0 10px 24px -14px rgba(30,24,16,.45);font:15px/1.2 var(--sans, system-ui);color:#5E594F;cursor:text;text-align:left}',
    '.b-search svg{flex:none}',
    '@media (min-width:900px){.b-search{display:none}}',
    '.b-ideas{margin:22px 0 6px}',
    '.b-ideas-h{margin:0 0 10px;font:500 11px/1 var(--mono, monospace);letter-spacing:.22em;text-transform:uppercase;color:#141414}',
    '.b-ideas-row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}',
    '.b-idea{display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px 4px 10px;background:#FAF8F3;border:1px solid #DDD6CA;color:#141414;font:13px/1 var(--sans, system-ui);cursor:pointer}',
    '.b-idea.on{border-color:#141414;box-shadow:inset 0 0 0 1px #141414}',
    '.b-idea svg{width:34px;height:34px}',
    '.b-eta{display:flex;align-items:center;gap:8px;margin:0 0 10px;font:12px/1.3 var(--sans, system-ui);color:#3B5B45}',
    '.b-eta b{font-weight:600;color:#1E3529}',
  ].join('');
  document.head.appendChild(css);

  function init() {
    var input = document.getElementById('locationSearchInput');
    var stage = document.querySelector('.stage-frame') || document.querySelector('.shop-stage');
    // 1. search bar on the map (phone, step I only)
    var pill = null;
    if (stage && input) {
      pill = document.createElement('button');
      pill.type = 'button'; pill.className = 'b-search';
      pill.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="M15.5 15.5L21 21"></path></svg><span></span>';
      pill.querySelector('span').textContent = t.search;
      pill.addEventListener('click', function () {
        input.scrollIntoView({ block: 'center', behavior: 'smooth' });
        setTimeout(function () { input.focus(); }, 350);
      });
      stage.appendChild(pill);
    }
    // 3. start from an idea (step I, under the search)
    var slot = document.getElementById('shopSlotSearch');
    if (slot) {
      var box = document.createElement('div'); box.className = 'b-ideas';
      var icons = {
        none: '<rect x="8" y="5" width="18" height="24" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M11 9h12M11 13h12M11 17h8M14 9v12M19 9v12" stroke="currentColor" stroke-width=".8"/>',
        heart: '<path d="M17 28C10 22 6 18 6 13a5.5 5.5 0 0 1 11-1 5.5 5.5 0 0 1 11 1c0 5-4 9-11 15z" fill="none" stroke="currentColor" stroke-width="1.4"/>',
        circle: '<circle cx="17" cy="17" r="11" fill="none" stroke="currentColor" stroke-width="1.4"/>',
        diamond: '<path d="M17 5l12 12-12 12L5 17z" fill="none" stroke="currentColor" stroke-width="1.4"/>',
      };
      var labels = { none: t.classic, heart: t.heart, circle: t.circle, diamond: t.diamond };
      box.innerHTML = '<p class="b-ideas-h"></p><div class="b-ideas-row"></div>';
      box.querySelector('.b-ideas-h').textContent = t.idea;
      var row = box.querySelector('.b-ideas-row');
      ['none', 'heart', 'circle', 'diamond'].forEach(function (id) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'b-idea' + (id === 'none' ? ' on' : ''); b.dataset.mask = id;
        b.innerHTML = '<svg viewBox="0 0 34 34" aria-hidden="true">' + icons[id] + '</svg><span></span>';
        b.querySelector('span').textContent = labels[id];
        b.addEventListener('click', function () {
          var real = document.querySelector('[data-mask-id="' + id + '"]');
          if (real) real.click();
          row.querySelectorAll('.b-idea').forEach(function (x) { x.classList.toggle('on', x === b); });
        });
        row.appendChild(b);
      });
      slot.appendChild(box);
    }
    // 2. delivery estimate in the buy bar
    var bar = document.querySelector('.buy-bar');
    if (bar) {
      var us = iso === 'USD';
      var from = addWorkdays(new Date(), us ? 5 : 3), to = addWorkdays(new Date(), us ? 10 : 7);
      var eta = document.createElement('p'); eta.className = 'b-eta';
      eta.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/></svg><span></span>';
      eta.querySelector('span').innerHTML = t.order + ' <b>' + fmt(from) + '</b> ' + t.and + ' <b>' + fmt(to) + '</b>';
      bar.insertBefore(eta, bar.querySelector('.buy-row'));
    }
    // search bar only on step I
    var prev = window.N98OnStep;
    window.N98OnStep = function (st) { if (prev) prev(st); if (pill) pill.hidden = st !== 0; };
  }
  if (document.readyState === 'complete') init(); else window.addEventListener('load', init);
})();
