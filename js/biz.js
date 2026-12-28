/*! N°98 Maps. Copyright (c) 2026 N°98. All rights reserved. Not licensed for use outside n98maps.com. */
// Business sets (Dec 2026, English first): one poster per office of an international company, like
// the row of clocks in a lobby. The business page (/pages/business) sends the offices as
// #biz=<base64url {c: company, o: [[name, address], ...]}>; ?biz=1 opens an empty set.
// Each office gets its map with a pin on the address and its name under the city. The style (colours,
// layout, typeface, size, frame, logo) is one for the whole set; place, zoom, pins and words are per
// office. The customer checks the offices one by one ("Approve"), then adds the whole set to the
// cart in one go (shop page: message 'confirm-set'). The set is kept in sessionStorage, so a reload
// of the business link keeps it; opening the designer without #biz= / ?biz=1 forgets it. Hooks in shop.js: N98Biz.label / click / count / added / wantsSize.
(function () {
  'use strict';
  var SKEY = 'n98.biz';
  var SB = 'https://tzhzyprycgpnhxkmexkh.supabase.co';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR6aHp5cHJ5Y2dwbmh4a21leGtoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg0NjU4MzEsImV4cCI6MjEwNDA0MTgzMX0.mSwdD5jAq87upgzMMvCmaf194yClDkStuNNlGe0Vm6E';
  var NOM = 'https://nominatim.openstreetmap.org';
  var SPAN = 0.03; // degrees of latitude in view around an office: the streets of its neighbourhood

  function b64dec(s) {
    var bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  var m = /[#&]biz=([A-Za-z0-9_-]{4,8000})/.exec(location.hash);
  var link = null;
  if (m) { try { link = JSON.parse(b64dec(m[1])); } catch (e) { link = null; } }
  var S = null;
  try { S = JSON.parse(sessionStorage.getItem(SKEY) || 'null'); } catch (e) { S = null; }
  if (link && link.o && link.o.length) {
    if (!S || S.src !== m[1]) {
      S = { src: m[1], company: String(link.c || '').slice(0, 80), logo: null, active: 0, offices: [] };
      link.o.slice(0, 20).forEach(function (r) {
        var name = String((r && r[0]) || '').trim().slice(0, 40), addr = String((r && r[1]) || '').trim().slice(0, 160);
        // picked from the suggestions on the business page: the place comes along, no lookup needed
        var lat = parseFloat(r[2]), lon = parseFloat(r[3]);
        var geo = r.length >= 4 && isFinite(lat) && isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180
          ? { lat: lat, lon: lon, city: String(r[4] || '').slice(0, 60), country: String(r[5] || '').slice(0, 60) } : null;
        if (addr) S.offices.push({ name: name, address: addr, geo: geo, state: null, ok: false, err: '' });
      });
    }
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  } else if (/[?&]biz=1\b/.test(location.search)) {
    if (!S) S = { src: 'empty', company: '', logo: null, active: 0, offices: [{ name: '', address: '', geo: null, state: null, ok: false, err: '', fresh: true }] };
  } else {
    // opened without a set (from the homepage, a city page, a gift): the normal designer, and the
    // set of an earlier visit is forgotten. A reload of the business link brings its set back (#biz= again).
    if (S) { try { sessionStorage.removeItem(SKEY); } catch (e) {} }
    S = null;
  }
  if (!S || !S.offices || !S.offices.length) return;
  document.documentElement.classList.add('biz');

  var $ = function (id) { return document.getElementById(id); };
  var clone = function (o) { return o == null ? o : JSON.parse(JSON.stringify(o)); };
  var LA = null, applying = 0, geocoding = false;
  function persist() {
    // the poster on screen carries the style of the whole set, so a reload starts from it
    var o = S.offices[S.active];
    if (LA && o && (o.geo || o.state)) { try { o.state = LA.getDesignState(); } catch (e) {} }
    try { sessionStorage.setItem(SKEY, JSON.stringify(S)); } catch (e) { /* a full storage only loses the reload */ }
  }
  function cur() { return S.offices[S.active]; }
  function toast(t) { if (window.N98Shop && window.N98Shop.toast) window.N98Shop.toast(t); }
  function sync() { if (window.N98SyncBuyBtn) window.N98SyncBuyBtn(); if (window.N98RefreshPrices) window.N98RefreshPrices(); }
  function cityOf(o) { return (o.state && o.state.text && o.state.text.place) || (o.geo && o.geo.city) || (o.address ? o.address.split(',')[0] : '') || 'New office'; }

  // ---- styles: the rail of offices above the poster, the office box and the logo box ----
  var css = document.createElement('style');
  css.textContent = [
    'html.biz .mx-block { display:none !important; }',
    'html.biz .stage-placard { display:none; }',
    '.biz-top { flex:0 0 auto; width:100%; max-width:640px; margin:22px auto 0; position:relative; z-index:6; }',
    '.biz-head { display:flex; align-items:baseline; justify-content:space-between; gap:12px; margin:0 0 6px; font:500 10px/1.3 var(--mono, "IBM Plex Mono", monospace); letter-spacing:.14em; text-transform:uppercase; color:#5E594F; white-space:nowrap; }',
    '.biz-head .biz-co { overflow:hidden; text-overflow:ellipsis; }',
    '.biz-head b { font-weight:500; color:#141414; }',
    '.biz-rail { display:flex; gap:8px; overflow-x:auto; scrollbar-width:none; padding:11px 11px 6px 2px; margin:-9px -11px 0 -2px; scroll-snap-type:x proximity; }',
    '.biz-slot { position:relative; flex:0 0 auto; display:flex; scroll-snap-align:start; }',
    '.biz-x { position:absolute; top:-9px; right:-9px; z-index:2; width:28px; height:28px; padding:0; border-radius:50%; border:2px solid #FBFAF7; background:#141414; color:#F4F1EB; display:grid; place-items:center; cursor:pointer; box-shadow:0 2px 6px rgba(0,0,0,.25); animation:biz-pop .18s ease-out; }',
    '.biz-x svg { width:12px; height:12px; display:block; }',
    '@keyframes biz-pop { from { transform:scale(.4); opacity:0; } to { transform:scale(1); opacity:1; } }',
    '.biz-rail::-webkit-scrollbar { display:none; }',
    '.biz-chip { flex:0 0 auto; scroll-snap-align:start; display:flex; align-items:center; gap:9px; padding:6px 14px 6px 6px; border:1px solid #DDD6CA; background:#FBFAF7; color:#141414; cursor:pointer; font:inherit; text-align:left; min-height:44px; }',
    '.biz-chip .biz-n { flex:0 0 auto; width:28px; height:28px; border-radius:50%; display:grid; place-items:center; background:#EFEBE3; font:500 12px/1 var(--mono, "IBM Plex Mono", monospace); }',
    '.biz-chip .biz-t { display:flex; flex-direction:column; line-height:1.2; }',
    '.biz-chip .biz-c { font-size:14px; font-weight:500; white-space:nowrap; }',
    '.biz-chip .biz-s { font-size:11.5px; color:#6B6156; white-space:nowrap; max-width:150px; overflow:hidden; text-overflow:ellipsis; }',
    '.biz-chip.is-active { border-color:#141414; box-shadow:inset 0 0 0 1px #141414; }',
    '.biz-chip.is-ok .biz-n { background:#1E3529; color:#F4F1EB; }',
    '.biz-chip .biz-n svg { width:14px; height:14px; display:block; }',
    '.biz-size { margin-top:12px; }',
    '.biz-row.biz-at { flex-direction:column; align-items:flex-start; gap:6px; }',
    '.biz-row.biz-at[hidden] { display:none; }',
    '.biz-size[hidden] { display:none; }',
    '.biz-chip.is-busy .biz-n { animation:biz-pulse 1.2s ease-in-out infinite; }',
    '.biz-chip.is-err { border-color:#B5523B; }',
    '@keyframes biz-pulse { 50% { opacity:.35; } }',
    '.biz-add { flex:0 0 auto; display:flex; align-items:center; gap:8px; padding:8px 14px; border:1px dashed #B9B0A1; background:transparent; color:#141414; cursor:pointer; font:inherit; font-size:14px; min-height:44px; }',
    '.biz-box { margin:0 0 22px; padding:16px; border:1px solid #DDD6CA; background:#FBFAF7; }',
    '.biz-box h3 { margin:0 0 4px; }',
    '.biz-box p { margin:0 0 12px; font-size:13.5px; color:#5E594F; line-height:1.45; }',
    '.biz-box label { display:block; font:500 10.5px/1.3 var(--mono, "IBM Plex Mono", monospace); letter-spacing:.16em; text-transform:uppercase; color:#5E594F; margin:0 0 6px; }',
    '.biz-box input[type=text] { width:100%; box-sizing:border-box; padding:11px 12px; border:1px solid #CFC7B9; background:#fff; font:inherit; font-size:16px; }',
    '.biz-row { display:flex; gap:10px; align-items:center; flex-wrap:wrap; margin-top:12px; }',
    '.biz-link { background:none; border:0; padding:0; font:inherit; font-size:13.5px; color:#5E594F; text-decoration:underline; text-underline-offset:3px; cursor:pointer; }',
    '.biz-btn { display:inline-flex; align-items:center; gap:8px; padding:11px 16px; border:1px solid #141414; background:#141414; color:#F4F1EB; font:500 11px/1 var(--mono, "IBM Plex Mono", monospace); letter-spacing:.16em; text-transform:uppercase; cursor:pointer; }',
    '.biz-btn.is-ghost { background:transparent; color:#141414; }',
    '.biz-logo-prev { width:100%; height:84px; display:grid; place-items:center; background:repeating-conic-gradient(#EFEBE3 0 25%, #F8F6F1 0 50%) 0 0/14px 14px; border:1px solid #E4DED2; margin-bottom:10px; }',
    '.biz-logo-prev img { max-width:80%; max-height:64px; }',
    '.biz-note { font-size:12.5px !important; color:#8A8074 !important; margin:10px 0 0 !important; }',
    '.biz-box .checkbox-row { display:flex; gap:8px; align-items:center; margin:0; font:inherit; font-size:14px; letter-spacing:0; text-transform:none; color:#141414; }'
  ].join('\n');
  document.head.appendChild(css);

  // ---- the rail ----
  var top = document.createElement('div');
  top.className = 'biz-top';
  top.innerHTML = '<p class="biz-head"><span class="biz-co"></span><b class="biz-count"></b></p><div class="biz-rail" role="tablist" aria-label="Your offices"></div>';
  var rail = top.querySelector('.biz-rail');
  var armDel = -1; // the office whose remove cross is showing
  document.addEventListener('click', function (e) {
    if (armDel >= 0 && !(e.target.closest && e.target.closest('.biz-slot'))) { armDel = -1; drawRail(); }
  });
  function drawRail() {
    var n = S.offices.length, ok = S.offices.filter(function (o) { return o.ok; }).length;
    top.querySelector('.biz-co').textContent = S.company ? S.company + ' · ' + n + (n === 1 ? ' office' : ' offices') : (n === 1 ? 'Your office' : 'Your ' + n + ' offices');
    top.querySelector('.biz-count').textContent = ok + ' of ' + n + ' approved';
    rail.innerHTML = '';
    S.offices.forEach(function (o, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'biz-chip' + (i === S.active ? ' is-active' : '') + (o.ok ? ' is-ok' : '') + (!o.geo && !o.state && !o.fresh && !o.err ? ' is-busy' : '') + (o.err ? ' is-err' : '');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', i === S.active ? 'true' : 'false');
      b.innerHTML = '<span class="biz-n"></span><span class="biz-t"><span class="biz-c"></span><span class="biz-s"></span></span>';
      // approved: a check in place of the number
      if (o.ok) b.querySelector('.biz-n').innerHTML = '<svg viewBox="0 0 16 16" aria-label="Approved"><path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      else b.querySelector('.biz-n').textContent = String(i + 1);
      b.querySelector('.biz-c').textContent = o.fresh && !o.geo ? 'New office' : cityOf(o);
      b.querySelector('.biz-s').textContent = o.err ? 'Address not found' : (o.name || (o.ok ? 'Approved' : 'To check'));
      // tap the office on screen again: a cross to remove it
      b.addEventListener('click', function () {
        if (i === S.active && S.offices.length > 1) { armDel = armDel === i ? -1 : i; drawRail(); return; }
        go(i);
      });
      var slot = document.createElement('div');
      slot.className = 'biz-slot';
      slot.appendChild(b);
      if (armDel === i && i === S.active && S.offices.length > 1) {
        var x = document.createElement('button');
        x.type = 'button'; x.className = 'biz-x';
        x.setAttribute('aria-label', 'Remove ' + (cityOf(o) || 'this office'));
        x.innerHTML = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
        x.addEventListener('click', function (e) {
          e.stopPropagation();
          var name = cityOf(o);
          armDel = -1;
          removeOffice();
          toast((name ? name : 'The office') + ' is removed from the set.');
        });
        slot.appendChild(x);
      }
      rail.appendChild(slot);
    });
    if (S.offices.length < 20) {
      var add = document.createElement('button');
      add.type = 'button'; add.className = 'biz-add';
      add.innerHTML = '<span aria-hidden="true">+</span> Office';
      add.addEventListener('click', addOffice);
      rail.appendChild(add);
    }
    var act = rail.children[S.active];
    // show the office on screen whole in the rail (without moving the page)
    if (act) {
      var l = act.offsetLeft - rail.offsetLeft, r = l + act.offsetWidth;
      if (S.active === 0 || l < rail.scrollLeft) rail.scrollLeft = Math.max(0, l - 2);
      else if (r > rail.scrollLeft + rail.clientWidth) rail.scrollLeft = r - rail.clientWidth + 2;
    }
  }

  // ---- offices ----
  var OWN = ['center', 'scale', 'rotation', 'pins', 'text', 'coordsAt'];
  var PIN_RED = '#D7192D', PIN_SCALE = 1.8; // a business pin: red and big enough to see across the room
  // the logo of an office: its own one (apply to all switched off), else the one of the set
  function logoFor(o) { return o && o.logo !== undefined ? o.logo : S.logo; }
  function withLogo(st, o) { var l = logoFor(o); if (l) st.logo = clone(l); else delete st.logo; return st; }
  function pinDefaults(st) { if (!S.pinInit) { st.pinColor = PIN_RED; st.pinScale = Math.max(+st.pinScale || 1, PIN_SCALE); } return st; }
  function merged(own, style, o) {
    var st = clone(style);
    OWN.forEach(function (k) { if (own[k] !== undefined) st[k] = clone(own[k]); else delete st[k]; });
    st.show = Object.assign({}, style.show, { region: !!(own.text && own.text.region) });
    delete st.multi;
    return withLogo(st, o);
  }
  function freshState(o, style) {
    var st = clone(style);
    st.center = { lat: o.geo.lat, lon: o.geo.lon };
    st.scale = LA.scaleForSpan(SPAN);
    delete st.rotation; delete st.multi;
    var icon = (style.pins && style.pins[0] && style.pins[0].icon) || 'basic';
    st.pins = [{ lat: o.geo.lat, lon: o.geo.lon, icon: icon }];
    st.text = { place: o.geo.city || '', region: o.name || '', country: o.geo.country || '' };
    st.show = Object.assign({}, style.show, { region: !!o.name, place: true });
    st.coordsAt = { lat: o.geo.lat, lon: o.geo.lon }; // the coordinates of the address, not of the view
    return pinDefaults(withLogo(st, o));
  }
  function saveCur() {
    var o = cur();
    if (o && (o.geo || o.state)) o.state = LA.getDesignState();
  }
  function apply(st) {
    applying = Date.now();
    LA.applyDesign(st);
  }
  function go(i, keep) {
    armDel = -1;
    if (i < 0 || i >= S.offices.length) return;
    if (!keep) saveCur();
    var style = LA.getDesignState(), o = S.offices[i];
    S.active = i;
    if (o.state) { o.state = merged(o.state, style, o); apply(o.state); }
    else if (o.geo) { o.state = freshState(o, style); apply(o.state); S.pinInit = true; }
    else {
      // still looking it up, or a new office without an address: show the search
      if (o.fresh || o.err) {
        if (window.N98Shop) window.N98Shop.goTo(0, true);
        var si = $('locationSearchInput');
        if (si) { si.value = o.address || ''; setTimeout(function () { try { si.focus(); } catch (e) {} }, 60); }
      }
    }
    drawRail(); drawBox(); drawLogoBox(); persist(); sync();
  }
  function addOffice() {
    saveCur();
    S.offices.push({ name: '', address: '', geo: null, state: null, ok: false, err: '', fresh: true });
    S.active = S.offices.length - 1;
    drawRail(); drawBox(); persist(); sync();
    if (window.N98Shop) window.N98Shop.goTo(0, true);
    var si = $('locationSearchInput');
    if (si) { si.value = ''; setTimeout(function () { try { si.focus(); } catch (e) {} }, 60); }
    toast('Search the address of your new office.');
  }
  function removeOffice() {
    if (S.offices.length < 2) return;
    S.offices.splice(S.active, 1);
    var next = Math.min(S.active, S.offices.length - 1);
    S.active = next;
    go(next, true);
  }
  function nextOpen(from) {
    for (var k = 1; k < S.offices.length; k++) { // the others, not this one
      var j = (from + k) % S.offices.length;
      if (!S.offices[j].ok) return j;
    }
    return -1;
  }

  // the customer picked a place in the search: that becomes this office, with a pin on it
  document.addEventListener('mapgen:place', function () {
    if (!LA || Date.now() - applying < 600) return;
    var o = cur();
    var st = LA.getDesignState();
    var icon = (st.pins && st.pins[0] && st.pins[0].icon) || 'basic';
    o.geo = { lat: st.center.lat, lon: st.center.lon, city: '', country: '' };
    var si = $('locationSearchInput');
    if (si && si.value.trim()) o.address = si.value.trim().slice(0, 160);
    o.fresh = false; o.err = ''; o.ok = false;
    st.pins = [{ lat: st.center.lat, lon: st.center.lon, icon: icon }];
    st.scale = LA.scaleForSpan(SPAN);
    st.text = { place: '', region: o.name || '', country: '' };
    st.show = Object.assign({}, st.show, { region: !!o.name });
    st.coordsAt = { lat: st.center.lat, lon: st.center.lon };
    withLogo(st, o); pinDefaults(st); S.pinInit = true;
    o.state = st;
    apply(st);
    drawRail(); drawBox(); persist(); sync();
  });

  // ---- finding the offices (Nominatim asks for one search a second) ----
  function geocode(q) {
    return fetch(NOM + '/search?format=jsonv2&limit=1&addressdetails=1&accept-language=en&q=' + encodeURIComponent(q))
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (a) {
        if (!a || !a.length) throw new Error('not found');
        var r = a[0], ad = r.address || {};
        return { lat: +r.lat, lon: +r.lon, city: ad.city || ad.town || ad.village || ad.municipality || ad.city_district || ad.county || ad.state || '', country: ad.country || '' };
      });
  }
  function findAll() {
    if (geocoding) return;
    var todo = S.offices.filter(function (o) { return !o.geo && !o.state && !o.fresh && !o.err && o.address; });
    if (!todo.length) return;
    geocoding = true;
    var o = todo[0];
    geocode(o.address).then(function (g) { o.geo = g; }, function () { o.err = 'not found'; })
      .then(function () {
        geocoding = false;
        var i = S.offices.indexOf(o);
        if (i === S.active && !cur().state) go(i, true); else { drawRail(); persist(); sync(); }
        if (S.offices.some(function (x) { return !x.geo && !x.state && !x.fresh && !x.err && x.address; })) setTimeout(findAll, 1100);
      });
  }

  // ---- the office box (Map tab) and the logo box (Labels tab) ----
  var box = document.createElement('div');
  box.className = 'biz-box';
  box.innerHTML = '<h3 class="step-sub">This office</h3>' +
    '<p class="biz-where"></p>' +
    '<label for="bizName">Name under the city</label>' +
    '<input type="text" id="bizName" maxlength="40" placeholder="e.g. Headquarters, or leave empty" autocomplete="off">' +
    '<div class="biz-row"><button type="button" class="biz-link" id="bizRemove">Remove this office</button></div>';
  function drawBox() {
    var o = cur();
    var where = box.querySelector('.biz-where');
    if (o.err) where.textContent = 'We could not find “' + o.address + '”. Search the address below, or try a shorter one.';
    else if (o.fresh && !o.geo) where.textContent = 'Search the address of this office below. We put a pin on it.';
    else where.textContent = (o.address ? o.address + '. ' : '') + 'Drag the map or search again to move it. The pin marks the office.';
    var nm = $('bizName');
    if (document.activeElement !== nm) nm.value = o.name || '';
    $('bizRemove').hidden = S.offices.length < 2;
  }
  box.querySelector('#bizName').addEventListener('input', function (e) {
    var o = cur(), v = e.target.value.slice(0, 40);
    o.name = v;
    var r = $('regionNameInput'), c = $('showRegionCheck');
    if (r) { r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); }
    if (c && c.checked !== !!v.trim()) { c.checked = !!v.trim(); c.dispatchEvent(new Event('change', { bubbles: true })); }
    drawRail(); persist();
  });
  box.querySelector('#bizRemove').addEventListener('click', removeOffice);

  var logoBox = document.createElement('div');
  logoBox.className = 'biz-box';
  logoBox.innerHTML = '<h3 class="step-sub">Company logo</h3>' +
    '<p>On every poster of the set. PNG, JPG or SVG; a white background is taken out for you.</p>' +
    '<div class="biz-logo-prev" hidden><img alt="Your logo"></div>' +
    '<input type="file" id="bizLogoFile" accept="image/png,image/jpeg,image/svg+xml,image/webp" hidden>' +
    '<div class="biz-row"><button type="button" class="biz-btn" id="bizLogoBtn">Upload logo</button><button type="button" class="biz-link" id="bizLogoDel" hidden>Remove</button></div>' +
    '<div class="size-row biz-size" id="bizLogoSizeRow"><label for="bizLogoSize" class="hint">Logo size</label><input type="range" id="bizLogoSize" min="0.5" max="2" step="0.05" value="1"></div>' +
    '<div class="biz-row"><label class="checkbox-row"><input type="checkbox" id="bizLogoTint" checked> In the colour of the words</label></div>' +
    '<div class="biz-row"><label class="checkbox-row"><input type="checkbox" id="bizLogoAll" checked> Apply to all posters</label></div>' +
    '<div class="biz-row biz-at" id="bizLogoAt"><label class="checkbox-row"><input type="radio" name="bizLogoAt" value="above"> Above the city</label>' +
    '<label class="checkbox-row"><input type="radio" name="bizLogoAt" value="under"> In place of the office name</label></div>' +
    '<p class="biz-note" id="bizLogoDrag">Drag the logo on the poster to put it anywhere. <button type="button" class="biz-link" id="bizLogoBack" hidden>Back in its place</button></p>' +
    '<p class="biz-note" id="bizLogoNote">Shown on every layout, above the city.</p>';
  function allLogo() { return !S.offices.some(function (o) { return o.logo !== undefined; }); }
  function drawLogoBox(busy) {
    var L = logoFor(cur()), has = !!L, all = S.logoAll !== false;
    logoBox.querySelector('.biz-logo-prev').hidden = !has;
    if (has) logoBox.querySelector('.biz-logo-prev img').src = L.url;
    $('bizLogoBtn').textContent = busy ? 'Uploading…' : has ? 'Replace logo' : 'Upload logo';
    $('bizLogoBtn').disabled = !!busy;
    $('bizLogoDel').hidden = !has;
    $('bizLogoTint').checked = !has || L.tint !== false;
    $('bizLogoTint').closest('.biz-row').hidden = !has;
    $('bizLogoSizeRow').hidden = !has;
    $('bizLogoDrag').hidden = !has || (L.at === 'under' && !L.pos);
    $('bizLogoAt').hidden = !has;
    var at = has && !L.pos ? (L.at === 'under' ? 'under' : 'above') : '';
    logoBox.querySelectorAll('input[name=bizLogoAt]').forEach(function (r) { r.checked = r.value === at; });
    $('bizLogoBack').hidden = !(has && L.pos);
    if (document.activeElement !== $('bizLogoSize')) $('bizLogoSize').value = has ? (L.scale || 1) : 1;
    $('bizLogoAll').checked = all;
    $('bizLogoAll').closest('.biz-row').hidden = S.offices.length < 2 || (!has && all);
    $('bizLogoNote').textContent = all ? 'Shown on every poster of the set.' : 'Only on this poster. Tick Apply to all posters to use it on the whole set.';
  }
  // with Apply to all every change goes to the whole set, without it only to the poster on screen
  function setLogo(l, quiet) {
    if (S.logoAll !== false) {
      S.logo = l;
      S.offices.forEach(function (o) { delete o.logo; if (o.state) withLogo(o.state, o); });
    } else {
      cur().logo = l;
    }
    LA.setLogo(l);
    persist(); if (!quiet) drawLogoBox();
  }
  function logoPatch(k, v) {
    var L = logoFor(cur()); if (!L) return;
    var n = clone(L); if (v == null) delete n[k]; else n[k] = v;
    setLogo(n, k === 'scale');
  }
  logoBox.querySelector('#bizLogoBtn').addEventListener('click', function () { $('bizLogoFile').click(); });
  logoBox.querySelector('#bizLogoDel').addEventListener('click', function () { setLogo(null); });
  logoBox.querySelector('#bizLogoTint').addEventListener('change', function (e) { logoPatch('tint', e.target.checked); });
  logoBox.querySelector('#bizLogoBack').addEventListener('click', function () { logoPatch('pos', null); });
  logoBox.querySelectorAll('input[name=bizLogoAt]').forEach(function (r) {
    r.addEventListener('change', function () {
      var L = logoFor(cur()); if (!L || !r.checked) return;
      var n = clone(L); delete n.pos;
      if (r.value === 'under') n.at = 'under'; else delete n.at;
      setLogo(n);
    });
  });
  // dragged on the poster (location.js): with Apply to all the logo gets that spot on every poster
  document.addEventListener('mapgen:logo-moved', function (e) { logoPatch('pos', e.detail && e.detail.pos); });
  logoBox.querySelector('#bizLogoSize').addEventListener('input', function (e) { logoPatch('scale', +e.target.value); });
  logoBox.querySelector('#bizLogoAll').addEventListener('change', function (e) {
    S.logoAll = e.target.checked;
    if (S.logoAll) {
      // the logo of this poster, as it is now (size, colour), goes on every poster
      var L = logoFor(cur());
      setLogo(L ? clone(L) : null);
      toast(L ? 'Your logo is now on all ' + S.offices.length + ' posters.' : 'No logo on any poster.');
    } else { persist(); drawLogoBox(); }
  });
  logoBox.querySelector('#bizLogoFile').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    if (f.size > 15 * 1024 * 1024) { toast('That file is very large. Please use a logo under 15 MB.'); return; }
    drawLogoBox(true);
    cleanLogo(f).then(upload).then(function (url) {
      var L = logoFor(cur());
      setLogo({ url: url, tint: L ? L.tint !== false : true, scale: L && L.scale || 1, pos: L && L.pos || undefined, at: L && L.at || undefined });
      toast(S.logoAll !== false ? 'Your logo is on every poster of the set.' : 'Your logo is on this poster.');
    }).catch(function () {
      drawLogoBox();
      toast('We could not use that file. Please try a PNG or JPG of your logo.');
    });
  });

  // any logo becomes a trimmed PNG of at most 1600 px: a white background (JPG) is taken out,
  // an SVG is drawn into pixels, so what we store is always a plain picture
  function cleanLogo(file) {
    return new Promise(function (res, rej) {
      var rd = new FileReader();
      rd.onerror = rej;
      rd.onload = function () {
        var img = new Image();
        img.onerror = rej;
        img.onload = function () {
          var w = img.naturalWidth || 800, h = img.naturalHeight || 400;
          var k = Math.min(1, 1600 / Math.max(w, h));
          if (/svg/.test(file.type)) k = 1600 / Math.max(w, h);
          w = Math.max(1, Math.round(w * k)); h = Math.max(1, Math.round(h * k));
          var c = document.createElement('canvas'); c.width = w; c.height = h;
          var g = c.getContext('2d');
          g.drawImage(img, 0, 0, w, h);
          var d = g.getImageData(0, 0, w, h), p = d.data, see = false, i;
          for (i = 3; i < p.length; i += 4) if (p[i] < 250) { see = true; break; }
          if (!see) for (i = 0; i < p.length; i += 4) {
            var l = (p[i] + p[i + 1] + p[i + 2]) / 3;
            if (l > 238) p[i + 3] = 0; else if (l > 205) p[i + 3] = Math.round(p[i + 3] * (238 - l) / 33);
          }
          var x0 = w, y0 = h, x1 = -1, y1 = -1;
          for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (p[(y * w + x) * 4 + 3] > 10) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
          if (x1 < 0) return rej(new Error('empty'));
          g.putImageData(d, 0, 0);
          var pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.02);
          x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
          var o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
          o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
          o.toBlob(function (b) { if (b) res(b); else rej(new Error('png')); }, 'image/png');
        };
        img.src = rd.result;
      };
      rd.readAsDataURL(file);
    });
  }
  function upload(blob) {
    var a = new Uint8Array(12), name = '';
    crypto.getRandomValues(a);
    for (var i = 0; i < a.length; i++) name += ('0' + a[i].toString(16)).slice(-2);
    name += '.png';
    return fetch(SB + '/storage/v1/object/logos/' + name, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'image/png', 'x-upsert': 'false' },
      body: blob
    }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return SB + '/storage/v1/object/public/logos/' + name; });
  }

  // ---- the button at the bottom (shop.js asks these) ----
  function placed() { return S.offices.filter(function (o) { return o.geo || o.state; }); }
  function allOk() { return S.offices.every(function (o) { return o.ok; }); }
  window.N98Biz = {
    // Advanced, Reset the whole map: this office back to its address, red pin, the colours of the start
    resetOffice: function (start) {
      var o = cur(); if (!o || !o.geo) return false;
      var now = LA.getDesignState(), st = freshState(o, start || now);
      st.pinColor = PIN_RED; st.pinScale = PIN_SCALE;
      st.ratioId = now.ratioId;
      if (now.orientation) st.orientation = now.orientation; else delete st.orientation;
      o.state = st; apply(st); persist(); drawRail(); sync();
      toast(cityOf(o) + ' is back to how it started.');
      return true;
    },
    count: function () { return Math.max(1, placed().length); },
    // the shop's automatic volume discount (Shopify): 10% from 5 posters, 15% from 10
    factor: function () { var n = placed().length; return n >= 10 ? 0.85 : n >= 5 ? 0.9 : 1; },
    label: function () {
      var o = cur(), n = placed().length;
      if (!o.geo && !o.state) return o.err || o.fresh ? 'Search the address first' : 'Finding the address…';
      if (allOk()) return 'Add ' + n + (n === 1 ? ' poster' : ' posters') + ' to cart';
      if (!o.ok) {
        var j = nextOpen(S.active);
        return j === -1 ? 'Approve & add set' : 'Approve & next';
      }
      return 'Next to check';
    },
    // only the click that puts the set in the cart needs the size chosen first
    wantsSize: function () {
      var o = cur();
      return !S.sizeSeen && !!(o.geo || o.state) && (allOk() || (!o.ok && nextOpen(S.active) === -1));
    },
    click: function () {
      var o = cur();
      if (!o.geo && !o.state) {
        if (window.N98Shop) window.N98Shop.goTo(0, true);
        var si = $('locationSearchInput'); if (si) si.focus();
        return null;
      }
      if (!o.ok) { o.ok = true; saveCur(); }
      var j = nextOpen(S.active);
      if (j !== -1) {
        go(j);
        toast(S.offices.filter(function (x) { return x.ok; }).length + ' of ' + S.offices.length + ' approved. Now ' + cityOf(S.offices[j]) + '.');
        return null;
      }
      drawRail(); persist();
      return addSet();
    },
    added: function (itemCount) {
      var n = placed().length, sh = window.N98Shop;
      var t = [n + ' posters', sh && sh.summaryText ? sh.summaryText() : '', sh && sh.money ? sh.money(sh.unitPrice() * n * window.N98Biz.factor()) : '', n >= 10 ? '15% off' : n >= 5 ? '10% off' : ''].filter(Boolean).join(' · ');
      var el = $('addedItem'); if (el) el.textContent = t;
    }
  };
  function addSet() {
    saveCur();
    var style = LA.getDesignState(), sum = LA.getSummary();
    var list = placed(), n = list.length;
    var designs = list.map(function (o) {
      var st = merged(o.state, style, o), d = clone(sum);
      d.state = st;
      var at = st.coordsAt || st.center;
      d.location = { place: st.text.place || '', region: '', country: st.text.country || '', lat: at.lat, lon: at.lon };
      d.pins = (st.pins || []).map(function (p) { return { lat: p.lat, lon: p.lon, icon: p.icon, text: p.text, color: st.pinColor }; });
      d.office = o.name || '';
      return d;
    });
    if (window.parent === window) { toast('Your set of ' + n + ' is ready. Checkout opens in the N°98 Maps shop.'); return null; }
    var origin = new URLSearchParams(location.search).get('parentOrigin') || '*';
    window.parent.postMessage({ source: 'mapgen2', type: 'confirm-set', payload: { designs: designs, company: S.company } }, origin);
    return 'adding';
  }

  // ---- start once the designer stands ----
  function start() {
    LA = window.LocationApp;
    var stage = document.querySelector('.shop-stage');
    var p0 = document.querySelector('.step-panel[data-panel="0"]'), p1 = document.querySelector('.step-panel[data-panel="1"]');
    if (!LA || !LA.scaleForSpan || !stage || !p0 || !p1 || !window.N98Shop || !window.N98SyncBuyBtn) return setTimeout(start, 120);
    // under the poster, in place of the name and size line: the buttons on the poster stay free
    var frame = stage.querySelector('.stage-frame');
    if (frame) frame.after(top); else stage.appendChild(top);
    var lede = p0.querySelector('.step-lede');
    (lede || p0.firstChild).after(box);
    var t = p0.querySelector('.step-title'); if (t) t.innerHTML = 'Your <em>offices</em>';
    if (lede) lede.textContent = 'Check each office: the pin, the zoom and the name under the city. Colours, size and frame go for the whole set.';
    var l1 = p1.querySelector('.step-lede');
    (l1 || p1.firstChild).after(logoBox);
    if (logoFor(cur())) LA.setLogo(logoFor(cur()));
    // sets from before red pins: give every office the red, larger pin once
    if (!S.pinInit && S.offices.some(function (o) { return o.state; })) {
      S.offices.forEach(function (o) { if (o.state) pinDefaults(o.state); });
      S.pinInit = true;
    }
    // the size and frame go for the whole set: shown once before the set goes in the cart
    var p3 = document.querySelector('.step-panel[data-panel="3"]');
    if (p3) new MutationObserver(function () { if (!p3.hidden && !S.sizeSeen) { S.sizeSeen = true; persist(); } }).observe(p3, { attributes: true, attributeFilter: ['hidden'] });
    drawRail(); drawBox(); drawLogoBox();
    var o = cur();
    if (o.state) { apply(clone(o.state)); drawRail(); drawBox(); sync(); }
    else if (o.geo) go(S.active, true); else sync();
    // keep the set on every change of the poster (style, zoom, words), not only when switching
    var pt = 0;
    LA.onRender(function () { clearTimeout(pt); pt = setTimeout(persist, 800); });
    findAll();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
