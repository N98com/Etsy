/*! N°98 Maps. Copyright (c) 2026 N°98. All rights reserved. Not licensed for use outside n98maps.com. */
// Share your map: a link to the shop's designer page with the design in the hash
// (…/products/design-your-map#design=<base64url JSON>). Whoever opens it sees exactly
// this map in the designer (the shop passes the hash on to the designer, see hero.js).
// Test link only for now (?multi=1), until Bram approves.
(function () {
  'use strict';
  if (!/[?&]multi=1\b/.test(location.search)) return;
  var SHOP = 'https://n98maps.com';
  var PATH = '/products/design-your-map';
  var LANGS = ['nl', 'de', 'fr', 'sv', 'nb', 'pl', 'it'];
  var T = function (s) { return window.N98T ? window.N98T(s) : s; };

  function b64url(str) {
    return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function shareUrl() {
    var d = window.LocationApp.getDesignState();
    var m = /[?&]lang=([a-z]{2})/.exec(location.search);
    var lang = m && LANGS.indexOf(m[1]) >= 0 ? '/' + m[1] : '';
    return SHOP + lang + PATH + '#design=' + b64url(JSON.stringify(d));
  }
  function toast(msg) {
    var t = document.getElementById('shopToast');
    if (!t) return;
    t.textContent = msg; t.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { t.hidden = true; }, 3500);
  }
  function copy(url) {
    function done() { toast(T('Link copied. Send it to anyone: they will see your map.')); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, function () { fallback(url); done(); });
    } else { fallback(url); done(); }
  }
  function fallback(url) {
    var ta = document.createElement('textarea');
    ta.value = url; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) { /* nothing more we can do */ }
    ta.remove();
  }
  function share() {
    if (!window.LocationApp || !window.LocationApp.getDesignState) return;
    var url = shareUrl();
    var place = '';
    try { place = (window.LocationApp.getDesignState().text || {}).place || ''; } catch (e) { /* optional */ }
    var data = { title: 'N°98 Maps', text: T('Look at the map I made') + (place ? ': ' + place : ''), url: url };
    // the system share sheet where there is one (phones), otherwise copy the link
    if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
      navigator.share(data).catch(function (e) { if (!e || e.name !== 'AbortError') copy(url); });
    } else copy(url);
  }

  function start() {
    var zoom = document.getElementById('stageZoomBtn');
    if (!zoom) return setTimeout(start, 200);
    var css = document.createElement('style');
    css.textContent = '.stage-share { left: 2px; right: auto; } .shop-stage.is-full .stage-share { display: none; }' +
      '@media (max-width: 899px) { .stage-share { left: 18px; top: 2px; } }';
    document.head.appendChild(css);
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'stage-zoom stage-share'; b.id = 'stageShareBtn';
    b.setAttribute('aria-label', 'Share your map'); b.title = 'Share your map';
    b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">' +
      '<path d="M12 3v12M7.5 7.5L12 3l4.5 4.5"></path><path d="M5 12v8h14v-8"></path></svg>';
    b.addEventListener('click', share);
    zoom.parentNode.insertBefore(b, zoom.nextSibling);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
