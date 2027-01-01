# N°98 Maps: working notes

- The map tool exists once: `shop.html` + `js/shop.js` (+ location.js, mapRender.js, …).
  - Shopify embeds it as `shop.html?embed=1&frames=1…` (step IV: Add to cart).
  - GitHub Studio: `n98com.github.io/Etsy/` → `index.html` redirects to `shop.html?studio=1`
    (login via `js/studio.js`, step IV: Export print file at the exact Gelato size, 300 dpi).
  - Every change to the Shopify tool therefore lands in the Studio automatically. Keep it that way:
    never fork the tool into a second copy; add mode differences behind `STUDIO` / `inIframe` in shop.js.
- Order links `…/Etsy/#order=<base64url>` open the design in the Studio at step IV.
- The old full workbench lives at `workbench.html`. It loads the shared map code (location.js, mapRender.js,
  mapPalettes.js: keep their `?v=` in step with shop.html) plus `js/wbmulti.js` (the six designer tabs instead of the accordion, two or three places, undo, rotate).
- Bump the `?v=` query on changed js/css files in shop.html (GitHub Pages caching).
- Copy written for Bram: never use dashes (— or –) as punctuation.
- Languages: English is the source. Theme sections with fixed text live in `shopify/src/`; run
  `python3 tools/i18n/build.py` to build `shopify/sections|snippets` with every language
  (translations in `tools/i18n/<lang>.json`, `--missing` lists gaps). Locale keys for `| t`
  (city pages, header) are in `tools/i18n/locale.<lang>.json`, merged into `shopify/locales/`.
  Text stored in theme settings (announcement bar, 404, cart title, ...) is translated per theme:
  after duplicating a theme run `python3 tools/i18n/theme_content.py <new_theme_id>` and send the
  printed mutation (translationsRegister) via the Shopify connector.
  The designer translates itself at runtime with `js/i18n.js` (`?lang=xx`, set by the configurator).
- City pages: list of all cities = shop metafield `n98.cities5` (v40, 31 cities in new colours incl. gradients),
  then `n98.cities4` (json, from v39 on: an entry's i image and pl palette win
  over the page metafield, used for the 22 world cities in the new colours, images v-<slug>) falling back to
  `n98.cities3` (v37/v38, German states), `n98.cities2` (v35/v36) and `n98.cities`. Never put entries a live theme can't handle in the key that theme reads;
  give the new theme a new key instead.
  map per page = page metafield `n98.city`. Entries: s slug, n name, c group, i image, p province (nl only),
  o languages ("en,nl": only shown in those languages; the page json has "langs" and gets noindex elsewhere).
  Policy (Nov 2026): 30 world cities in every language, other cities only in English plus their own
  language(s) (be: nl,fr). Change the page "langs" with shopify-translate {action:'city_langs', url:[{handle,langs}]}.
  Dutch towns: `tools/seo/nl/` (cities.py, t_*.py texts, gen.py). German cities (DE only, German source text):
  `tools/seo/de/`, grouped by state (`p`: sh, by, nw, ...; locale keys state_*). Renders retry empty maps by themselves
  (`tools/home-renders/render.mjs`; an empty one stays out of the manifest and is retried on the next run). Set the list with shopify-translate
  {action:'shop_metafield', key:'citiesN', url} (any cities<number> key; keep the key the live theme reads unchanged). Theme files and renders go to an unpublished theme with
  {action:'theme_upload', theme, url:[{filename,url}]} and are verified with {action:'theme_check'}.
  Theme content translations are copied when a theme is duplicated.
- Roadmap (Studio button top right): Supabase project `tzhzyprycgpnhxkmexkh`, table `public.roadmap_items`
  (title, done, done_at, position). Read it with `select * from roadmap_items order by done, position`;
  tick an item off with `update roadmap_items set done = true, done_at = now() where id = …` once Bram and
  Claude have actually finished it. Check this list when finishing work.
- Shop policies (refund, shipping, terms, contact, privacy) live in `tools/legal/` (English source + nl/de/fr/sv/nb/pl/it;
  privacy in `privacy.py`, contact in `contact.py`). "Last updated" is automatic: build.py stamps today's date on every
  policy whose text changed (fingerprints in `tools/legal/dates.json`); never edit dates by hand, always rebuild and push
  after any change. The German contact page and privacy policy name the owner (Inhaber: Bram Engbers); keep it DE only.
  `python3 tools/legal/build.py` checks and writes `tools/legal/out/policies.json` + `shopify-en.json`.
  Push, then POST {action:'policies', url:<raw shopify-en.json>} to the Supabase function shopify-translate
  (the app has write_legal_policies); translations: POST {url:<raw tools/i18n/shopify/policies-tr.json>}
  (items {id: ShopPolicy gid, locale, t:{body}}, written by build.py). Policy ids: POST {action:'policy_ids'}.
- "On the wall" (designer): eleven fixed walls in `img/rooms/` (forest = `img/room-wall-empty.jpg`). Each palette is linked
  to a wall in `PALETTE_WALLS` (end of `js/mapPalettes.js`); a new palette without an entry gets one automatically from
  `paletteWall()` (same rules, from its background colours). Add an entry only to override that choice.
- Live since 17 Dec 2026 (first tested on `?multi=1`, that flag no longer does anything): two or three places on one
  poster (`js/multi.js` + `multi` state in location.js, `MapRender.renderMulti`), share links (`js/share.js`,
  Supabase `shared_maps`, shop page passes `?map=` on as `#map=`, needs V6 or newer), new pins step (tap to place),
  round palette swatches, 12 new fades + UV Ultraviolet (end of mapPalettes.js), and `js/extras.js` (undo, wall view
  in the last step, print warning, line suggestions). Step counter: Supabase `designer_events`, read the view
  `designer_funnel` (visits per step per day).
- Simple designer (free tabs Map, Labels, Style, Size, Pins, Advanced; Mapiful style) is the default since 24 Dec 2026
  (`EASY` in shop.js, CSS `html.easy`, `easyFlow` in multi.js). `?easy=0` opens the previous step by step designer;
  the Studio uses the simple designer too since 25 Dec 2026 (Export print file instead of Add to cart). New texts need entries in every language block of `js/i18n.js`.
- Place search (designer, Dec 2026): suggestions while typing come from Photon (photon.komoot.io, `suggestPlaces` in
  location.js, also on the business page form); Enter or the Search button still use Nominatim (`runSearch`).
- Map + stars (test link `shop.html?sky=1`, Dec 2026): layout `sky` in location.js (map on top, the night sky of that
  place and moment below, `state.sky` = local date and time). Drawing in `js/skyRender.js`, metrics in
  `MapRender.skyLayout`; data in `js/skyData.js` (built by `tools/sky/build.py`, loads only when the layout is used).
  Its button is always there in the Studio and the workbench; the test link also opens on it. A saved design with
  this layout always opens, also without the flag (Studio orders).
- Reels: `tools/reel`. `reel.html` draws a print street by street from traces (`assets.mjs` on GitHub Actions makes them);
  `biz.html` (config `biz-1.json`) is the business reel: world clocks that open into the office maps, from the
  home-renders `b-*.jpg` copied into `tools/reel/assets/` (gitignored). Film: `node tools/reel/film.mjs <config> <out> film`
  (or `stills 0,90,…` first); a config's `"page"` picks the page.
  `tram.json` (reel.html): love story reel "She thought I'd forgotten": Amsterdam draws itself out from one corner, a heart drops on it
  (reel.html options `open`, `pin`, `vignette`, text `scrim`, line `pill`; print `tram-ams-140` from reel-assets).
  `game.json` (sale.html): city game reel "Stop at the city you call home": prints flip in one frame with hard cuts
  (`swap.durs`, `swap.pop`), the name big under the frame (`labels`, `label`), a town flurry, then HOME (reel-assets `home-18-gh`) and a button;
  prints from home-renders v-/n-/w- copied into `tools/reel/assets/game/`.
  `sale.html` (`sale.json`, no prices in it on purpose): sales reel from the gift renders (home-renders `m-*.jpg`) on the wall photos,
  whip pans between moments, an end card with Valentine's Day and the shop.
- Mockups from interior photos Bram sends (`tools/mockup/`, first one `shelf-1.py`): pick a fitting place and a palette that
  matches the room, render it full size via reel-assets (`tools/reel/reel.json`), warp it into the frame (inner corners measured
  from the photo), keep real objects in front only where they are dark, carry the room light over, and remove anything that
  hides the map or its name. The print must be fully readable. Deliver two palettes (one light, one dark) as JPG.
  Photos from Pinterest or other people may not be used on the site or socials (copyright): instead build an original
  scene in 3D with `tools/mockup/scene-shelf.py` (Blender as a Python module: `pip install bpy`; run
  `python3 scene-shelf.py -- --poster <print.jpg> --out <png> --samples 64`, about 8 minutes on this machine).
- Winter snow (theme V9 and later): `shopify/assets/n98-snow.js`, loaded from layout/theme.liquid when the theme setting
  `n98_snow` is on. It shows itself only from 1 to 31 December (visitor's date), every year, so the setting can stay on;
  `?snow=1` shows it on other days for testing. Each button's snow is a canvas inserted right after the button.
- Business sets (theme V10 and later, English only for now): landing page `/pages/business` (section `n98-business`,
  template `page.business`). Its form sends `?biz=<base64url {c, o:[[name, address]]}>` to the product page, which
  passes it on as `#biz=`; `js/biz.js` (only active then, or with `?biz=1`) draws one poster per office with a pin on the
  address, the office name in the region line, one shared style; the customer approves each office, then the shop page
  adds all lines at once (message `confirm-set`, line properties Office, Company, Set). The set is kept in sessionStorage only for
  a reload of the business link; the designer opened without `#biz=` / `?biz=1` forgets it. Company logo: uploaded by the
  customer as a cleaned PNG to Supabase storage bucket `logos` (public, anon insert only), stored in the design state as
  `logo {url, tint, scale, pos, at}` and drawn above the place name on every layout (`drawLogo` in mapRender.js). The customer can
  drag it on the poster (not when `at: 'under'`; location.js `logoHit`, `MapRender.lastLogoRect()`): then `pos` {x, y} (centre, fractions of the poster)
  takes it out of the caption; "Back in its place" clears it. `at: 'under'` puts the logo in the region line (office name),
  which is then not printed. "Apply to all posters"
  (default on) puts it on the whole set; off, an office keeps its own `logo` in the set. Business pins: red `#D7192D`, size 1.8 (once,
  `S.pinInit`). Caption coordinates = the address (`coordsAt` in the design state, set by biz.js, cleared by a new search). Demo renders: designs.json ids `b-*`.
  Menu: V10 and later use `n98-maps-main-v4` (= v3 plus "For business", translated); V9 keeps `n98-maps-main-v3`.
  Volume discount (automatic, since 26 Dec 2026): 10% from 5 posters, 15% from 10, not combined with codes;
  `N98Biz.factor()` shows it in the business designer's total.
