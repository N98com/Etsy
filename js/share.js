/*! N°98 Maps. Copyright (c) 2026 N°98. All rights reserved. Not licensed for use outside n98maps.com. */
// Share your map: the design is stored in Supabase (shared_maps, via create_shared_map) under a
// short code, and the link is …/products/design-your-map?map=<code>. Short links stay clickable in
// WhatsApp and the like. The shop page hands the code to the designer as #map=<code>; the loader
// below fetches the design (get_shared_map) and opens it. If storing fails, the link carries the
// whole design instead (#design=, see hero.js).
// The loader runs for everyone (people open shared links in the live shop); the share button is on
// the test link only for now (?multi=1), until Bram approves.
(function () {
  'use strict';
  var SB = 'https://tzhzyprycgpnhxkmexkh.supabase.co/rest/v1/rpc/';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR6aHp5cHJ5Y2dwbmh4a21leGtoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg0NjU4MzEsImV4cCI6MjEwNDA0MTgzMX0.mSwdD5jAq87upgzMMvCmaf194yClDkStuNNlGe0Vm6E';
  function rpc(fn, body) {
    return fetch(SB + fn, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }

  // ---- opening a shared map: #map=<code> (from the shop page) or ?map=<code> ----
  var code = (/[#&]map=([A-Za-z0-9]{6,16})\b/.exec(location.hash) || /[?&]map=([A-Za-z0-9]{6,16})\b/.exec(location.search) || [])[1];
  if (code) {
    var load = rpc('get_shared_map', { map_id: code });
    var apply = function () {
      if (!window.LocationApp || !window.LocationApp.applyDesign) return setTimeout(apply, 120);
      load.then(function (d) {
        if (d && typeof d === 'object') setTimeout(function () {
          try { window.LocationApp.applyDesign(d); } catch (e) { /* unknown design: the default map stays */ }
        }, 300);
      }).catch(function () { /* not found or offline: the default map stays */ });
      try { if (/map=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
  }

  if (!/[?&]multi=1\b/.test(location.search)) return;
  var SHOP = 'https://n98maps.com';
  var PATH = '/products/design-your-map';
  var LANGS = ['nl', 'de', 'fr', 'sv', 'nb', 'pl', 'it'];
  var T = function (s) { return window.N98T ? window.N98T(s) : s; };

  function b64url(str) {
    return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function base() {
    var m = /[?&]lang=([a-z]{2})/.exec(location.search);
    return SHOP + (m && LANGS.indexOf(m[1]) >= 0 ? '/' + m[1] : '') + PATH;
  }
  // Short link: the code is made here (10 random characters) so the share sheet opens straight
  // from the tap (iPhones refuse it after a wait); the design is saved under it at the same time.
  function newCode() {
    var A = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', out = '';
    var r = new Uint8Array(10);
    (window.crypto || window.msCrypto).getRandomValues(r);
    for (var i = 0; i < 10; i++) out += A[r[i] % A.length];
    return out;
  }
  function shareUrl() {
    var d = window.LocationApp.getDesignState();
    var id = newCode();
    rpc('save_shared_map', { map_id: id, design: d }).catch(function () {
      // saving failed: hand out the long link instead (it carries the whole design)
      copy(base() + '#design=' + b64url(JSON.stringify(d)));
    });
    return base() + '?map=' + id;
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
    var place = '';
    try { place = (window.LocationApp.getDesignState().text || {}).place || ''; } catch (e) { /* optional */ }
    var url = shareUrl();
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
