// N°98 Maps: editor extras taken from the Mapiful comparison (live since 14 Dec 2026; was ?beta=1).
//   1. Search first: on a phone, step I starts with a search bar on top of the map.
//   2. Delivery estimate: "Order today, delivered between … and …" in the buy bar.
//   3. Start from an idea: one tap for a classic map, a heart, a circle or a diamond.
//   4. Use my current location (one tap, the browser asks permission first).
//   5. Popular places: one tap chips under the search.
//   6. Studio picks: a small badge on three palettes we recommend.
(function () {
  var lang = (/[?&]lang=([a-z]{2})/.exec(location.search) || [])[1] || 'en';
  var iso = ((/[?&]iso=([A-Za-z]{3})/.exec(location.search) || [])[1] || '').toUpperCase();
  var TXT = {
    en: { search: 'Search your city, street or address', idea: 'Or start from an idea', classic: 'Classic', heart: 'Heart', circle: 'Circle', diamond: 'Diamond',
          order: 'Order today, delivered between', and: 'and', here: 'Use my current location', finding: 'Finding you…', popular: 'Popular places', pick: 'Studio pick', nogeo: 'Location not available' },
    nl: { search: 'Zoek je stad, straat of adres', idea: 'Of begin met een idee', classic: 'Klassiek', heart: 'Hart', circle: 'Cirkel', diamond: 'Ruit',
          order: 'Vandaag besteld, bezorgd tussen', and: 'en', here: 'Gebruik mijn huidige locatie', finding: 'Locatie zoeken…', popular: 'Populaire plekken', pick: 'Onze favoriet', nogeo: 'Locatie niet beschikbaar' },
    de: { search: 'Suche deine Stadt, Straße oder Adresse', idea: 'Oder starte mit einer Idee', classic: 'Klassisch', heart: 'Herz', circle: 'Kreis', diamond: 'Raute',
          order: 'Heute bestellt, geliefert zwischen', and: 'und', here: 'Meinen Standort verwenden', finding: 'Standort wird gesucht…', popular: 'Beliebte Orte', pick: 'Unser Favorit', nogeo: 'Standort nicht verfügbar' },
    fr: { search: 'Cherche ta ville, ta rue ou ton adresse', idea: 'Ou pars d\u2019une idée', classic: 'Classique', heart: 'Cœur', circle: 'Cercle', diamond: 'Losange',
          order: 'Commandé aujourd\u2019hui, livré entre le', and: 'et le', here: 'Utiliser ma position actuelle', finding: 'Localisation…', popular: 'Lieux populaires', pick: 'Notre coup de cœur', nogeo: 'Position indisponible' },
    it: { search: 'Cerca la tua città, via o indirizzo', idea: 'Oppure parti da un\u2019idea', classic: 'Classica', heart: 'Cuore', circle: 'Cerchio', diamond: 'Rombo',
          order: 'Ordina oggi, consegna tra', and: 'e', here: 'Usa la mia posizione attuale', finding: 'Ricerca posizione…', popular: 'Luoghi popolari', pick: 'La nostra scelta', nogeo: 'Posizione non disponibile' },
    nb: { search: 'Søk etter by, gate eller adresse', idea: 'Eller start med en idé', classic: 'Klassisk', heart: 'Hjerte', circle: 'Sirkel', diamond: 'Rombe',
          order: 'Bestill i dag, levert mellom', and: 'og', here: 'Bruk min nåværende posisjon', finding: 'Finner deg…', popular: 'Populære steder', pick: 'Vår favoritt', nogeo: 'Posisjon ikke tilgjengelig' },
    pl: { search: 'Wyszukaj miasto, ulicę lub adres', idea: 'Albo zacznij od pomysłu', classic: 'Klasyczna', heart: 'Serce', circle: 'Koło', diamond: 'Romb',
          order: 'Zamów dziś, dostawa między', and: 'a', here: 'Użyj mojej lokalizacji', finding: 'Szukam lokalizacji…', popular: 'Popularne miejsca', pick: 'Nasz wybór', nogeo: 'Lokalizacja niedostępna' },
    sv: { search: 'Sök din stad, gata eller adress', idea: 'Eller börja med en idé', classic: 'Klassisk', heart: 'Hjärta', circle: 'Cirkel', diamond: 'Romb',
          order: 'Beställ i dag, levereras mellan', and: 'och', here: 'Använd min nuvarande plats', finding: 'Hittar dig…', popular: 'Populära platser', pick: 'Vår favorit', nogeo: 'Plats inte tillgänglig' },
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
    '.b-search{position:absolute;left:16px;right:16px;top:10px;z-index:7;display:none;align-items:center;gap:10px;padding:12px 16px;',
    'background:rgba(250,248,243,.96);border:1px solid #CFC6B6;box-shadow:0 10px 24px -14px rgba(30,24,16,.45);font:15px/1.2 var(--sans, system-ui);color:#5E594F;cursor:text;text-align:left}',
    '.b-search svg{flex:none}',
    '@media (max-width:899px){html.b-has-search .b-search{display:flex}html.b-has-search .shop-stage:not(.is-full){padding-top:64px;box-sizing:border-box}html.b-has-search .shop-stage:not(.is-full) .stage-views,html.b-has-search .shop-stage:not(.is-full) .stage-expand{top:128px}}',
    '.b-ideas{margin:22px 0 6px}',
    '.b-ideas-h{margin:0 0 10px;font:500 11px/1 var(--mono, monospace);letter-spacing:.22em;text-transform:uppercase;color:#141414}',
    '.b-ideas-row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}',
    '.b-idea{display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px 4px 10px;background:#FAF8F3;border:1px solid #DDD6CA;color:#141414;font:13px/1 var(--sans, system-ui);cursor:pointer}',
    '.b-idea.on{border-color:#141414;box-shadow:inset 0 0 0 1px #141414}',
    '.b-idea svg{width:34px;height:34px}',
    '.b-eta{display:flex;align-items:center;gap:8px;margin:0 0 10px;font:12px/1.3 var(--sans, system-ui);color:#3B5B45}',
    '.b-eta b{font-weight:600;color:#1E3529}',
    '.b-here{display:inline-flex;align-items:center;gap:8px;margin:12px 0 0;padding:0;background:none;border:0;color:#1E3529;font:500 14px/1.2 var(--sans, system-ui);cursor:pointer;text-decoration:underline;text-underline-offset:3px}',
    '.b-pop{margin:16px 0 0}',
    '.b-pop-row{display:flex;flex-wrap:wrap;gap:6px}',
    '.b-chip{padding:7px 12px;border:1px solid #DDD6CA;border-radius:999px;background:#FAF8F3;color:#141414;font:13px/1 var(--sans, system-ui);cursor:pointer}',
    '.b-chip:hover{border-color:#141414}',
    '.map-palette-card{position:relative}',
    '.b-badge{position:absolute;top:6px;left:6px;padding:3px 6px;background:#141414;color:#F4F1EB;font:600 8.5px/1 var(--sans, system-ui);letter-spacing:.08em;text-transform:uppercase;pointer-events:none}',
  ].join('');
  document.head.appendChild(css);

  function init() {
    var input = document.getElementById('locationSearchInput');
    var stage = document.querySelector('.shop-stage');
    // 1. search bar on the map (phone, step I only)
    var pill = null, box = null, pop = null, here = null, eta = null;
    if (stage && input) {
      pill = document.createElement('button');
      pill.type = 'button'; pill.className = 'b-search';
      pill.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="M15.5 15.5L21 21"></path></svg><span></span>';
      pill.querySelector('span').textContent = t.search;
      pill.addEventListener('click', function () {
        if (step !== 0 && window.N98GoTo) window.N98GoTo(0); // simple version: the search sits in the Map tab
        // two or three maps (simple version): the search bar of the map you are editing
        var bar = document.querySelector('.ez-bar.is-active input');
        var target = bar && bar.offsetParent ? bar : input;
        target.scrollIntoView({ block: 'center', behavior: 'smooth' });
        setTimeout(function () { target.focus(); }, 350);
      });
      stage.appendChild(pill);
    }
    // 3. start from an idea (step I, under the search)
    var slot = document.getElementById('shopSlotSearch');
    if (slot) {
      box = document.createElement('div'); box.className = 'b-ideas';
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
    // 4 + 5. current location and popular places (step I, under the search)
    var btn = document.getElementById('locationSearchBtn'), list = document.getElementById('locationSearchResults');
    function searchFor(q) {
      if (!input || !btn || !list) return;
      input.value = q;
      var obs = new MutationObserver(function () {
        var first = list.querySelector('button.location-search-result');
        if (first) { obs.disconnect(); first.click(); }
      });
      obs.observe(list, { childList: true });
      setTimeout(function () { obs.disconnect(); }, 20000);
      btn.click();
    }
    // inside the shop the iframe must allow geolocation; the theme then adds geo=1 to the designer url
    var geoOk = window.parent === window || /[?&]geo=1\b/.test(location.search);
    if (slot && input && 'geolocation' in navigator && geoOk) {
      here = document.createElement('button');
      here.type = 'button'; here.className = 'b-here';
      here.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg><span></span>';
      var hs = here.querySelector('span'); hs.textContent = t.here;
      here.addEventListener('click', function () {
        hs.textContent = t.finding;
        navigator.geolocation.getCurrentPosition(function (p) {
          hs.textContent = t.here;
          searchFor(p.coords.latitude.toFixed(5) + ', ' + p.coords.longitude.toFixed(5));
        }, function () { hs.textContent = t.nogeo; setTimeout(function () { hs.textContent = t.here; }, 4000); }, { timeout: 10000, maximumAge: 600000 });
      });
      slot.insertBefore(here, slot.querySelector('.b-ideas'));
    }
    if (slot && input) {
      var POP = { fr: ['Paris', 'Lyon', 'Marseille', 'Bruxelles', 'Nice', 'Bordeaux'], it: ['Roma', 'Milano', 'Firenze', 'Venezia', 'Napoli', 'Torino'], nb: ['Oslo', 'Bergen', 'Trondheim', 'Stavanger', 'Tromsø', 'København'], sv: ['Stockholm', 'Göteborg', 'Malmö', 'Uppsala', 'Köpenhamn', 'Oslo'], pl: ['Warszawa', 'Kraków', 'Gdańsk', 'Wrocław', 'Poznań', 'Łódź'], nl: ['Amsterdam', 'Rotterdam', 'Utrecht', 'Den Haag', 'Haarlem', 'Groningen'], de: ['Berlin', 'Hamburg', 'München', 'Köln', 'Wien', 'Zürich'],
                  us: ['New York', 'Chicago', 'San Francisco', 'Boston', 'Los Angeles', 'Austin'], en: ['London', 'Paris', 'New York', 'Amsterdam', 'Rome', 'Barcelona'] };
      pop = document.createElement('div'); pop.className = 'b-pop';
      pop.innerHTML = '<p class="b-ideas-h"></p><div class="b-pop-row"></div>';
      pop.querySelector('.b-ideas-h').textContent = t.popular;
      (POP[iso === 'USD' ? 'us' : lang] || POP.en).forEach(function (c) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'b-chip'; b.textContent = c;
        b.addEventListener('click', function () { searchFor(c); });
        pop.querySelector('.b-pop-row').appendChild(b);
      });
      slot.insertBefore(pop, slot.querySelector('.b-ideas'));
    }
    // 6. studio picks on the palette cards
    ['midnight-copper', 'bordeaux-gold', 'parchment-sepia'].forEach(function (id) {
      // every copy of the card (the simple version repeats the row of colours)
      [].forEach.call(document.querySelectorAll('.map-palette-card[data-palette-id="' + id + '"]'), function (card) {
        if (!card.querySelector('.b-badge')) { var b = document.createElement('span'); b.className = 'b-badge'; b.textContent = t.pick; card.appendChild(b); }
      });
    });
    // 2. delivery estimate in the buy bar
    var bar = document.querySelector('.buy-bar');
    if (bar && !/[?&]studio=1\b/.test(location.search)) {
      var us = iso === 'USD';
      var from = addWorkdays(new Date(), us ? 5 : 3), to = addWorkdays(new Date(), us ? 10 : 7);
      eta = document.createElement('p'); eta.className = 'b-eta';
      eta.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/></svg><span></span>';
      eta.querySelector('span').innerHTML = t.order + ' <b>' + fmt(from) + '</b> ' + t.and + ' <b>' + fmt(to) + '</b>';
      bar.insertBefore(eta, bar.querySelector('.buy-row'));
    }
    // search bar only on step I
    var prev = window.N98OnStep;
    var step = 0;
    // While someone types, the page must not change shape: the phone scrolls the field into view,
    // and switching the search bar (plus the resize it fires) made the page jump back and forth.
    function editing() {
      var a = document.activeElement;
      return !!a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && !/^(checkbox|radio|range|color|button|submit|date)$/.test(a.type)));
    }
    document.addEventListener('focusout', function () { setTimeout(searchBar, 350); });
    function searchBar() {
      if (editing()) return;
      // simple version: no search bar on the map at all (each map has its own bar in the Map tab), and
      // never switched while scrolling, which made the whole page jump
      var easy = document.documentElement.classList.contains('easy');
      var on = !!pill && !easy && step === 0 && (window.scrollY || document.documentElement.scrollTop || 0) < 12;
      if (document.documentElement.classList.contains('b-has-search') !== on) {
        document.documentElement.classList.toggle('b-has-search', on);
        window.dispatchEvent(new Event('resize'));
      }
    }
    window.addEventListener('scroll', searchBar, { passive: true });
    searchBar();
    window.N98OnStep = function (st) { if (prev) prev(st); step = st; searchBar(); setTimeout(ensure, 50); };
    // the designer re-renders parts of the page (language, results, palettes):
    // put back anything that was removed, and badge palette cards that appear later
    function ensure() {
      var s2 = document.getElementById('shopSlotSearch');
      if (s2) {
        if (box && !s2.contains(box)) s2.appendChild(box);
        if (pop && !s2.contains(pop)) s2.insertBefore(pop, box && s2.contains(box) ? box : null);
        if (here && !s2.contains(here)) s2.insertBefore(here, pop && s2.contains(pop) ? pop : null);
      }
      var st2 = document.querySelector('.shop-stage');
      if (pill && st2 && !st2.contains(pill)) st2.appendChild(pill);
      var bar2 = document.querySelector('.buy-bar');
      if (eta && bar2 && !bar2.contains(eta)) bar2.insertBefore(eta, bar2.querySelector('.buy-row'));
      ['midnight-copper', 'bordeaux-gold', 'parchment-sepia'].forEach(function (id) {
        [].forEach.call(document.querySelectorAll('.map-palette-card[data-palette-id="' + id + '"]'), function (card) {
          if (!card.querySelector('.b-badge')) { var b = document.createElement('span'); b.className = 'b-badge'; b.textContent = t.pick; card.appendChild(b); }
        });
      });
    }
    var n = 0, iv = setInterval(function () { ensure(); if (++n > 60) clearInterval(iv); }, 1000);
  }
  // start as soon as the page is parsed (waiting for 'load' can take long while map tiles stream in)
  var started = false;
  function start() {
    if (started) return;
    if (!document.getElementById('shopSlotSearch') && document.readyState !== 'complete') return;
    started = true;
    try { init(); } catch (e) { if (window.console) console.warn('[beta]', e); }
  }
  if (document.readyState !== 'loading') start();
  document.addEventListener('DOMContentLoaded', start);
  window.addEventListener('load', start);
})();
