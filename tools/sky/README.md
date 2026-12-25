# Night sky data (layout "Map + stars")

`js/skyData.js` is built from two npm packages:

- d3-celestial 0.7.35 (BSD-3-Clause, Copyright (c) 2015 Olaf Frohn, see LICENSE-d3-celestial.txt):
  `data/stars.6.json` (XHIP / Hipparcos, magnitude 6 and brighter) and `data/constellations.lines.json`.
- @photostructure/tz-lookup 11.8.0 (CC0): `tz.js`, the time zone of a place.

```
npm pack d3-celestial@0.7.35 @photostructure/tz-lookup@11.8.0
mkdir d3c tz && tar xzf d3-celestial-0.7.35.tgz -C d3c && tar xzf photostructure-tz-lookup-11.8.0.tgz -C tz
python3 tools/sky/build.py d3c/package tz/package
```

The BSD licence asks to keep the copyright notice with the data: it is in the header of js/skyData.js.
