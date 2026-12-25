"""Builds js/skyData.js: the stars, constellation lines and a time zone lookup for the night sky layout.

Sources (downloaded with `npm pack`, see README.md in this folder):
  d3-celestial 0.7.35 (BSD-3-Clause, (c) 2015 Olaf Frohn): data/stars.6.json (XHIP/Hipparcos, magnitude <= 6),
    data/constellations.lines.json (IAU constellations, lines by O. Frohn)
  @photostructure/tz-lookup 11.8.0 (CC0): tz.js
Run: python3 tools/sky/build.py <d3-celestial package dir> <tz-lookup package dir>
"""
import json, sys, os
d3c, tzp = sys.argv[1], sys.argv[2]
out = os.path.join(os.path.dirname(__file__), '..', '..', 'js', 'skyData.js')
stars = json.load(open(os.path.join(d3c, 'data', 'stars.6.json')))['features']
lines = json.load(open(os.path.join(d3c, 'data', 'constellations.lines.json')))['features']
S = []
for f in sorted(stars, key=lambda f: f['properties']['mag']):
    ra, dec = f['geometry']['coordinates']
    if ra < 0: ra += 360
    S += [round(ra, 2), round(dec, 2), round(f['properties']['mag'], 1)]
L = []
for f in lines:
    for poly in f['geometry']['coordinates']:
        pts = []
        for ra, dec in poly:
            if ra < 0: ra += 360
            pts += [round(ra, 2), round(dec, 2)]
        L.append(pts)
tz = open(os.path.join(tzp, 'tz.js')).read().replace('"undefined"!=typeof module&&(module.exports=tzlookup);', '')
js = ('/* N\u00b098 Maps night sky data. Stars and constellation lines from d3-celestial (BSD-3-Clause,\n'
      ' * Copyright (c) 2015 Olaf Frohn; stars from XHIP / Hipparcos, lines after the IAU). Time zones: tz-lookup by\n'
      ' * PhotoStructure (CC0). Built by tools/sky/build.py, do not edit by hand. */\n'
      '(function () {\n' + tz + '\n'
      'window.N98_SKY = { stars: ' + json.dumps(S, separators=(',', ':')) + ',\n'
      '  lines: ' + json.dumps(L, separators=(',', ':')) + ',\n  tz: tzlookup };\n'
      'if (window.SkyRender) window.SkyRender._loaded();\n})();\n')
open(out, 'w').write(js)
print(len(S) // 3, 'stars,', len(L), 'lines,', len(js), 'bytes')
