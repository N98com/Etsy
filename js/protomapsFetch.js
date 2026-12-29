// Haalt kaartdata op uit ons zelf-gehoste Protomaps-planeetbestand (PMTiles
// op Cloudflare R2) — de databron die location.js voor straten/water/
// gebouwen gebruikt (voorheen live Overpass-queries via mapGeo.js, zie
// diens headercomment voor waarom dat pad verwijderd is). Publieke interface
// (bounds, tier[, styleHint] -> array in {tags, coords}/{tags, rings}-vorm)
// bleef gelijk, zodat location.js verder ongewijzigd bleef.
//
// Kern-aanpak: per tier een passend zoomniveau kiezen (klein gebied = diep
// zoomen voor vol detail, groot gebied = ondiep zoomen zodat het aantal
// benodigde tegels laag blijft — zie pickZoomForBounds hieronder voor
// land/continent-schaal), de tegels ophalen/decoderen via ProtomapsAdapter,
// en daarna wegtype-/waterfilters per tier toepassen zodat het resultaat er
// per schaal even opgeruimd uitziet (minder relevant voor een backend-limiet
// nu, meer voor leesbaarheid: te veel wegjes op landschaal oogt als ruis).
const ProtomapsFetch = (() => {
  const PMTILES_URL = 'https://pub-e184090159cf437fbbe48fe58c448cba.r2.dev/planet.pmtiles';
  // Bepaalt (samen met pickZoomForBounds) hoeveel detail een land/continent-
  // schaal selectie krijgt: hoger budget = dieper zoomniveau haalbaar = meer
  // wegen zichtbaar. 1100 is ruim genoeg om de meeste "normale" grote landen
  // (VS, Brazilië, Australië: ~850-1000 tegels) tot op country-schaal-detail
  // (zoom 8, zelfde diepte als de 'country'-tier) te tonen; een enorm/leeg
  // land als Canada of Rusland valt vanzelf terug op een minder diepe zoom
  // (nog steeds compleet, alleen soberder) om binnen dit budget te blijven.
  const MAX_TILES = 1100;

  let archive = null;
  function getArchive() {
    if (!archive) archive = new pmtiles.PMTiles(PMTILES_URL);
    return archive;
  }

  // Standaard slippy-tile voorwaartse projectie: lon/lat -> tegel x/y op zoom z.
  // Web Mercator is buiten ~±85.05° niet gedefinieerd (tan/cos-formule geeft
  // dan een negatief argument aan Math.log -> NaN, wat tilesForBounds'
  // NaN <= se.y-lus stilletjes NUL tegels laat opleveren i.p.v. een fout).
  // Kan voorkomen bij een brede live-view-bounds (zie location.js's
  // scaleForBounds) waarvan de padding een extreem land/continent-selectie
  // net over de rand duwt — vandaar hier geclampt, niet alleen als aanname
  // dat de aanroeper altijd geldige coördinaten aanlevert.
  const MAX_MERCATOR_LAT = 85.05;
  function lonLatToTile(lon, lat, z) {
    lat = Math.max(-MAX_MERCATOR_LAT, Math.min(MAX_MERCATOR_LAT, lat));
    const n = Math.pow(2, z);
    const x = Math.floor(((lon + 180) / 360) * n);
    const latRad = (lat * Math.PI) / 180;
    const y = Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n);
    return { x: Math.max(0, Math.min(n - 1, x)), y: Math.max(0, Math.min(n - 1, y)) };
  }

  // Zoomniveau per tier. Belangrijk inzicht (na live testen op landniveau):
  // Protomaps' geometrie op erg grove zoomniveaus (z5 e.d.) is voorvereenvoudigd
  // met de aanname dat hij als dun lijntje op een kleine kaart-tegel getoond
  // wordt — diezelfde vorm uitvergroot als hoofdmotief op een poster oogt dan
  // "wild"/rafelig i.p.v. een nette hoofdwegenkaart. Vandaar land/regio nu
  // een stuk dieper (minder voorvereenvoudigde brongeometrie), met het
  // tegelaantal nog steeds ruim onder MAX_TILES voor een normaal land/regio.
  const TIER_ZOOM = { street: 15, city: 12, region: 11, country: 8 };

  // Ruwe tegeltelling op een zoomniveau, zonder MAX_TILES-afkap — gebruikt om
  // vooraf het diepste zoomniveau te vinden dat het gekozen gebied nog
  // VOLLEDIG dekt (geen afgeknipte rand doordat tilesForBounds bij MAX_TILES
  // stopt).
  function tileCountAtZoom(bounds, z) {
    const nw = lonLatToTile(bounds.west, bounds.north, z);
    const se = lonLatToTile(bounds.east, bounds.south, z);
    return (se.x - nw.x + 1) * (se.y - nw.y + 1);
  }

  // Voor land/continent-schaal (waar de oppervlakte enorm kan variëren, van
  // een klein land tot een heel continent) is één vast zoomniveau zoals bij
  // street/city/region niet veilig — dus zoeken we hier het diepste
  // zoomniveau dat het HELE gekozen gebied nog compleet dekt binnen het
  // tegelbudget. Nu de data van ons eigen R2-gehoste PMTiles-bestand komt
  // (geen Overpass-rate-limit meer zoals vroeger), is er geen reden meer om
  // grote gebieden helemaal geen data te geven — dat leverde voorheen bij
  // een hele (grote) staat of land alleen een nep-textuur op i.p.v. een
  // echte kaart.
  function pickZoomForBounds(bounds, maxZoom) {
    for (let z = maxZoom; z >= 2; z--) {
      if (tileCountAtZoom(bounds, z) <= MAX_TILES) return z;
    }
    return 2;
  }

  function tilesForBounds(bounds, z) {
    const nw = lonLatToTile(bounds.west, bounds.north, z);
    const se = lonLatToTile(bounds.east, bounds.south, z);
    const tiles = [];
    // Stopt zodra MAX_TILES bereikt is — bij een (in theorie nooit
    // voorkomende, maar defensief af te vangen) enorm gebied op een hoge
    // zoom zou de volledige x*y-combinatie anders eerst helemaal opgebouwd
    // moeten worden vóór het afkappen, wat de browser kan laten vastlopen.
    outer:
    for (let x = nw.x; x <= se.x; x++) {
      for (let y = nw.y; y <= se.y; y++) {
        if (tiles.length >= MAX_TILES) break outer;
        tiles.push({ z, x, y });
      }
    }
    return tiles;
  }

  // A tile that fails is tried twice more after a short pause (a busy server or a network hiccup),
  // so a map does not end up with empty squares.
  async function fetchTileFeatures(z, x, y) {
    let r = await fetchTileOnce(z, x, y);
    for (let i = 0; r.error && i < 2; i++) {
      await new Promise(res => setTimeout(res, 400 + i * 1200));
      r = await fetchTileOnce(z, x, y);
    }
    return r;
  }
  async function fetchTileOnce(z, x, y) {
    try {
      const result = await getArchive().getZxy(z, x, y);
      if (!result || !result.data) return { features: [], error: null };
      const pbf = new Pbf(new Uint8Array(result.data));
      const tile = new VectorTile(pbf);
      return { features: ProtomapsAdapter.translateTile(tile, z, x, y), error: null };
    } catch (err) {
      // Loggen (zichtbaar voor wie wél DevTools bij de hand heeft) — maar
      // nog belangrijker: dit geven we terug aan fetchArea hieronder, die
      // beslist of dit een op zichzelf staand hikje was (mag genegeerd
      // worden) of een stelselmatig probleem (moet zichtbaar worden op de
      // pagina zelf, ook zonder DevTools — bv. op een telefoon).
      console.error(`ProtomapsFetch: tegel ${z}/${x}/${y} mislukt —`, err);
      return { features: [], error: err };
    }
  }

  // street/city/region: vast zoomniveau (oppervlakte-spreiding binnen die
  // tiers is klein genoeg om altijd veilig te zijn). country/continent:
  // dynamisch bepaald — zie pickZoomForBounds hierboven. Los geëxporteerd
  // (i.p.v. alleen inline in fetchArea) zodat location.js's cache ook kan
  // navragen welk zoomniveau een gegeven bounds/tier-combinatie zou kiezen
  // — nodig omdat een cache-hit puur op bounds-bevat-bounds niet meer
  // volstaat nu diezelfde tier op een kleiner gebied een dieper zoomniveau
  // kan opleveren (zie findCachedFetch in location.js).
  // Tot deze breedte (langste zijde, km) toont de kaart nog alle straten en paden,
  // net als ingezoomd (Bram: "ik wil alles erop kunnen zien", ongeveer een hele
  // stad als Amsterdam inclusief de ring). Daarboven neemt het detail geleidelijk af.
  const FULL_DETAIL_KM = 24;
  // Breedte van het gebied in km (langste zijde), voor de tussenstappen hieronder.
  function spanKm(bounds) {
    const midLat = (bounds.north + bounds.south) / 2;
    const w = (bounds.east - bounds.west) * 111.32 * Math.cos(midLat * Math.PI / 180);
    const h = (bounds.north - bounds.south) * 110.57;
    return Math.max(Math.abs(w), Math.abs(h));
  }
  function zoomForFetch(bounds, tier) {
    // City-tier begint direct na de street-tier (~8 km). Meteen naar zoom 12
    // springen liet bij uitzoomen in één klap alle zijstraatjes verdwijnen;
    // daarom eerst nog twee tussenstappen met meer detail (zoom 14 en 13),
    // zodat het detail geleidelijk afneemt. Tegelaantal blijft ruim binnen budget.
    if (tier === 'city') {
      const km = spanKm(bounds);
      if (km < FULL_DETAIL_KM) return 14; // nog alle straten (zie filterStreets)
      if (km < 45) return 13;
      return TIER_ZOOM.city;
    }
    return (tier === 'street' || tier === 'region')
      ? TIER_ZOOM[tier]
      : pickZoomForBounds(bounds, TIER_ZOOM.country);
  }

  // Tegelgeheugen: een tegel die we al hebben (bij een kleine verschuiving overlapt het nieuwe
  // gebied grotendeels met het vorige) wordt niet opnieuw gedownload en omgerekend. Dezelfde
  // objecten als voorheen, dus de kaart ziet er precies hetzelfde uit. Begrensd op het aantal
  // coördinaten (geheugen op telefoons); de tegels van de lopende aanvraag blijven altijd staan.
  const TILE_POINT_BUDGET = 1500000;
  const tileCache = new Map(); // 'z/x/y' -> { promise, points }
  let tilePoints = 0;
  function countPoints(features) {
    let n = 0;
    for (const f of features) {
      if (f.coords) n += f.coords.length;
      else if (f.rings) for (const r of f.rings) n += r.length;
    }
    return n;
  }
  function cachedTile(z, x, y) {
    const k = z + '/' + x + '/' + y;
    const hit = tileCache.get(k);
    if (hit) { tileCache.delete(k); tileCache.set(k, hit); return hit.promise; } // LRU: weer achteraan
    const entry = { promise: null, points: 0 };
    entry.promise = fetchTileFeatures(z, x, y).then(r => {
      if (r.error) { if (tileCache.get(k) === entry) tileCache.delete(k); return r; }
      entry.points = countPoints(r.features);
      if (tileCache.get(k) === entry) tilePoints += entry.points;
      return r;
    });
    tileCache.set(k, entry);
    return entry.promise;
  }
  function trimTileCache(keep) {
    for (const [k, e] of tileCache) {
      if (tilePoints <= TILE_POINT_BUDGET) break;
      if (keep.has(k)) break; // alles hierna is nieuwer of hoort bij de lopende aanvraag
      tileCache.delete(k);
      tilePoints -= e.points;
    }
  }

  let lastFailed = 0;
  async function fetchArea(bounds, tier, zoom) {
    const z = zoom != null ? zoom : zoomForFetch(bounds, tier);
    const tiles = tilesForBounds(bounds, z);
    const perTile = await Promise.all(tiles.map(t => cachedTile(t.z, t.x, t.y)));
    trimTileCache(new Set(tiles.map(t => t.z + '/' + t.x + '/' + t.y)));
    const errorCount = perTile.reduce((n, r) => n + (r.error ? 1 : 0), 0);
    if (zoom == null) lastFailed = errorCount; // the full map (not the quick preview): how many tiles stayed empty
    // Eén of een paar mislukte tegels tussen verder geslaagde (bv. een
    // kortstondige netwerkhapering) mogen genegeerd worden — maar als
    // ELKE tegel dezelfde fout geeft, is dit geen toeval meer (verkeerd
    // library-gebruik, kapot archief, CORS) en moet dat zichtbaar worden
    // i.p.v. stil te verdwijnen als "0 elements loaded". Deze fout komt
    // via fetchStreets/fetchBuildings terecht bij location.js' bestaande
    // "Fetch failed: ..."-statustekst — dus rechtstreeks op de pagina
    // zichtbaar, geen DevTools/console nodig.
    if (tiles.length > 0 && errorCount === tiles.length) {
      throw new Error(perTile[0].error.message || String(perTile[0].error));
    }
    const all = perTile.flatMap(r => r.features);
    // Geen enkele fout, maar ook geen enkel feature in ALLE opgehaalde
    // tegels samen — voor een normale, bewoonde plek is dat vrijwel zeker
    // een bug (verkeerde tegel-coördinaten, verkeerd zoomniveau) en geen
    // toeval. Ook dit zichtbaar maken i.p.v. stil "0 elements loaded".
    if (tiles.length > 0 && errorCount === 0 && all.length === 0) {
      throw new Error(`${tiles.length} tegel(s) opgehaald op zoom ${z} (tier ${tier}), maar 0 features erin — mogelijk verkeerd zoomniveau/coördinaten. Gebied: ${bounds.south.toFixed(3)},${bounds.west.toFixed(3)} – ${bounds.north.toFixed(3)},${bounds.east.toFixed(3)}`);
    }
    return all;
  }

  // fetchStreets en fetchBuildings halen dezelfde tegels op (alle data zit
  // al samen in één tegel, anders dan bij Overpass' aparte queries) — deze
  // eenvoudige laatste-aanroep-cache voorkomt dat location.js (dat bij MW2
  // Style eerst fetchStreets en vlak daarna fetchBuildings voor hetzelfde
  // gebied aanroept) de tegels twee keer ophaalt/decodeert.
  let lastAreaKey = null, lastAreaPromise = null;
  function fetchAreaCached(bounds, tier, zoom) {
    const key = tier + ':' + (zoom != null ? zoom : '') + ':' + [bounds.south, bounds.west, bounds.north, bounds.east].map(n => n.toFixed(4)).join(',');
    if (key !== lastAreaKey) {
      lastAreaKey = key;
      const pr = lastAreaPromise = fetchArea(bounds, tier, zoom);
      pr.then(() => { if (lastFailed && lastAreaPromise === pr) lastAreaKey = null; }, () => { if (lastAreaPromise === pr) lastAreaKey = null; });
    }
    return lastAreaPromise;
  }

  // Snelle eerste blik: bij een nieuw gebied met veel tegels eerst dezelfde kaart op twee
  // zoomniveaus grover (een zestiende van het aantal tegels), meteen getoond, terwijl de
  // volledige kaart nog binnenkomt. Die vervangt hem daarna; het eindresultaat is ongewijzigd.
  const PREVIEW_MIN_TILES = 48;
  function previewZoom(bounds, tier) {
    const z = zoomForFetch(bounds, tier);
    if (z < 11 || tileCountAtZoom(bounds, z) < PREVIEW_MIN_TILES) return null;
    return z - 2;
  }

  // Land/regio begonnen bij exact dezelfde lijst als Overpass' oude
  // country-query (motorway t/m secondary) — op verzoek iets gedetailleerder
  // gemaakt met tertiary erbij, dat geeft op landschaal net dat beetje meer
  // wegennet zonder meteen naar de volle woonstraten-dichtheid te gaan.
  const HIGHWAY_ALLOW = {
    country: new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary']),
    region: new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary']),
    // Continent-schaal haalt dankzij pickZoomForBounds + het hogere
    // MAX_TILES-budget hierboven voor een "normaal" groot land (VS, Brazilië,
    // Australië...) dezelfde zoomdiepte als country-tier (zoom 8) — dus
    // hetzelfde wegklassen-filter. Voor een écht enorm/leeg land (Canada,
    // Rusland) kiest pickZoomForBounds vanzelf een grovere zoom, waar
    // secondary/tertiary toch al niet meer in de brontegels zit (Protomaps'
    // eigen per-zoom selectie) — dit filter hoeft dat dus niet apart te
    // beperken.
    continent: new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary']),
    city: new Set(['motorway', 'motorway_link', 'trunk', 'trunk_link', 'primary', 'primary_link', 'secondary', 'secondary_link', 'tertiary', 'tertiary_link', 'residential', 'unclassified', 'living_street']),
    // street: geen filter, alles toegestaan.
  };

  // Water (lijnen én vlakken) altijd tonen, op elke schaal, ongefilterd op
  // naam. Dat "alleen genoemd water"-filter komt oorspronkelijk van
  // Overpass' ["name"]-tag-filter (nodig omdat een Overpass-query LETTERLIJK
  // ELK water in het gekozen gebied teruggaf, ongeacht schaal) — maar
  // Protomaps' tegels bevatten van zichzelf al alleen het water dat op dat
  // zoomniveau significant genoeg is (net als bij wegen, zie HIGHWAY_ALLOW-
  // commentaar). Het naamfilter bleek zelfs actief schadelijk: een oceaan/
  // zee-vlak is in deze data een samengestelde vulling zonder eigen naam-tag,
  // dus "alleen genoemd water" filterde op land/continent-schaal de HELE zee
  // weg — precies het element dat een kaart op die schaal herkenbaar maakt.
  function filterStreets(features, tier, styleHint, bounds) {
    // City-tier op zoom 14 (gebied tot FULL_DETAIL_KM): geen wegfilter, alles erop
    const allow = (tier === 'city' && bounds && zoomForFetch(bounds, tier) >= 14) ? null : HIGHWAY_ALLOW[tier];
    const skipGreenery = styleHint === 'gta' || styleHint === 'rdr2' || styleHint === 'experimental' || styleHint === 'nightlight';
    return features.filter(f => {
      if (f.tags.highway) return !allow || allow.has(f.tags.highway);
      if (f.tags.leisure === 'park' || f.tags.landuse) {
        // Net als Overpass: groen alleen op straat/stad-schaal, en nooit
        // voor Game Styles die toch een eigen achtergrond tekenen.
        return (tier === 'street' || tier === 'city') && !skipGreenery;
      }
      return true;
    });
  }

  async function fetchStreets(bounds, tier = 'street', styleHint = null, zoom = null) {
    const all = zoom != null ? await fetchArea(bounds, tier, zoom) : await fetchAreaCached(bounds, tier);
    return filterStreets(all.filter(f => !f.tags.building), tier, styleHint, bounds);
  }

  async function fetchBuildings(bounds, tier = 'street') {
    if (tier !== 'street' && tier !== 'city') return [];
    const all = await fetchAreaCached(bounds, tier);
    return all.filter(f => f.tags.building);
  }

  // failedTiles(): tiles of the last full map that stayed empty after the retries (0 = complete)
  return { fetchStreets, fetchBuildings, tilesForBounds, lonLatToTile, zoomForFetch, previewZoom, PMTILES_URL, failedTiles: () => lastFailed };
})();
