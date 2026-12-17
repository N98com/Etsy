/*! N°98 Maps. Copyright (c) 2026 N°98. All rights reserved. Not licensed for use outside n98maps.com. */
// Kleurstellingen voor de kaart-kunst (Locatie-tab). Anders dan de simpele
// bg+inks van de generatieve algoritmes heeft een kaart echte semantische
// lagen — achtergrond, water, groen, hoofdwegen, kleinere wegen en tekst —
// dus elk kaartpalet definieert die apart.
const MAP_PALETTES = [
  { id: 'mono', name: 'Mono',
    bg: '#f4f2ee', water: '#d7d4cd', park: '#eae7e1', road: '#333333', roadMinor: '#9a9a9a', text: '#2a2a2a' },
  { id: 'earth', name: 'Earth',
    bg: '#7c8b74', water: '#576752', park: '#8f9c85', road: '#ece9dd', roadMinor: '#b6bea9', text: '#eef0e6' },
  { id: 'old-navy', name: 'Old Navy',
    bg: '#243349', water: '#182236', park: '#2e3e57', road: '#e9c46a', roadMinor: '#48597a', text: '#f2ede1' },
  { id: 'coral', name: 'Coral',
    bg: '#f2c8c1', water: '#e0968a', park: '#f5dbd4', road: '#ffffff', roadMinor: '#f8e4df', text: '#5c2e26' },
  { id: 'mauve', name: 'Mauve',
    bg: '#4a3b4c', water: '#372b39', park: '#5c4a5e', road: '#d9c4da', roadMinor: '#6c5a6e', text: '#f2e9f2' },
  { id: 'electric-midnight-glow', name: 'Electric Midnight Glow',
    bg: '#1c1c1c', water: '#4a4a4a', park: '#242424', road: '#f9ea5c', roadMinor: '#f2c94c', text: '#f9ea5c' },
  // Zwart + goud, met donkergrijs voor het groen en een diep smaragdgroen
  // als vierde (jewel-tone) kleur voor het water — een klassieke,
  // luxueuze art-deco-combinatie: gouden wegen die oplichten tegen een
  // zwarte ondergrond, met smaragd water als accent.
  { id: 'emerald-gold-noir', name: 'Emerald Gold Noir',
    bg: '#0d0d0d', water: '#175c46', park: '#242424', road: '#c9a227', roadMinor: '#7a6636', text: '#c9a227',
    waterInset: 0.0008, riverScale: 0.7 }, // water iets dunner (Bram, nov 2026)
  // De volgende vier zijn met de hand benaderd op basis van referentiebeelden
  // die de gebruiker aanleverde (net als de acht hierboven).
  { id: 'sandstone-lagoon', name: 'Sandstone Lagoon',
    bg: '#d9b98a', water: '#4f9b93', park: '#c9a876', road: '#3d2b1f', roadMinor: '#6b5440', text: '#3d2b1f' },
  { id: 'mint-etching', name: 'Mint Etching',
    bg: '#eef1e7', water: '#8fae8a', park: '#dbe6d2', road: '#5b7d5e', roadMinor: '#9db89a', text: '#3f5b42' },
  { id: 'obsidian-harbor', name: 'Obsidian Harbor',
    bg: '#0d1012', water: '#141a1c', park: '#171b1d', road: '#5b7d80', roadMinor: '#3a4d4f', text: '#8aa3a5' },
  { id: 'glacier-mist', name: 'Glacier Mist',
    bg: '#eef1f3', water: '#cfe0e8', park: '#e3e9ec', road: '#647c8f', roadMinor: '#9db0bd', text: '#5c6b73' },
  // Nog drie, met de hand benaderd op basis van aangeleverde referentie-
  // posters: een roze lijnenkaart op crème, een zwarte kaart met zandkleurige
  // wegen, en een donkere olijf-teal kaart met crème wegen. Water/park
  // krijgen bewust bijna dezelfde tint als de ondergrond (net als
  // sandstone-lagoon/obsidian-harbor hierboven) — de referenties tonen geen
  // apart gekleurd water, puur de wegenstructuur.
  { id: 'rosewater-bloom', name: 'Rosewater Bloom',
    bg: '#f6f1e7', water: '#efe7d8', park: '#f6f1e7', road: '#b23a57', roadMinor: '#e7b4c2', text: '#211c1a' },
  { id: 'coal-dune', name: 'Coal Dune',
    bg: '#0d0d0d', water: '#161616', park: '#0d0d0d', road: '#cbb088', roadMinor: '#8a7454', text: '#f2ede0' },
  { id: 'verdigris-dusk', name: 'Verdigris Dusk',
    bg: '#3b4e48', water: '#2f413c', park: '#3b4e48', road: '#d9c9a8', roadMinor: '#a99872', text: '#f1ead9' },
  // Vier PREVIEW-kandidaten, met de hand benaderd op basis van een
  // aangeleverde referentieafbeelding (4 posters: licht/donker monochroom,
  // elk met en zonder een lichte teal wateraccent). Nog niet definitief —
  // de gebruiker bekijkt ze eerst live op Amsterdam en kiest welke blijven;
  // de rest verwijderen we weer.
  { id: 'chalk-line', name: 'Chalk Line',
    bg: '#f5f3ee', water: '#f5f3ee', park: '#f5f3ee', road: '#1c1c1c', roadMinor: '#6b6b66', text: '#1c1c1c' },
  { id: 'graphite-line', name: 'Graphite Line',
    bg: '#34322e', water: '#34322e', park: '#34322e', road: '#f2f0ea', roadMinor: '#a9a69c', text: '#f2f0ea' },
  { id: 'chalk-harbor', name: 'Chalk Harbor',
    bg: '#f5f3ee', water: '#a8cbc4', park: '#f5f3ee', road: '#1c1c1c', roadMinor: '#6b6b66', text: '#1c1c1c' },
  { id: 'graphite-harbor', name: 'Graphite Harbor',
    bg: '#34322e', water: '#8fc0b7', park: '#34322e', road: '#f2f0ea', roadMinor: '#a9a69c', text: '#f2f0ea' },  // November 2026: gekozen uit 50 voorstellen (zie tools/palette-previews).
  { id: 'parchment-sepia', name: 'Parchment Sepia',
    bg: '#efe4cf', water: '#d8c6a3', park: '#e6d9bd', road: '#5a3e26', roadMinor: '#a88b68', text: '#4a321e' },
  { id: 'terracotta-sun', name: 'Terracotta Sun',
    bg: '#c8673f', water: '#a24f2d', park: '#d07a54', road: '#f6e7d4', roadMinor: '#e1a988', text: '#fbefe1' },
  { id: 'deep-teal', name: 'Deep Teal',
    bg: '#0f3b3e', water: '#0a2b2d', park: '#164a4d', road: '#e8d9b0', roadMinor: '#4f7a74', text: '#f0e6c8' },
  { id: 'bordeaux-gold', name: 'Bordeaux Gold',
    bg: '#3a0f18', water: '#280a10', park: '#4a1620', road: '#d4af6a', roadMinor: '#7d4a3d', text: '#e6c98a' },
  { id: 'midnight-copper', name: 'Midnight Copper',
    bg: '#12161c', water: '#1c242e', park: '#181d24', road: '#c27a45', roadMinor: '#6b4a33', text: '#d98d55' },
  { id: 'forest-brass', name: 'Forest Brass',
    bg: '#1d2b22', water: '#14201a', park: '#24362a', road: '#c8a35a', roadMinor: '#5d6b4c', text: '#d8b670' },
  { id: 'tangerine-dream', name: 'Tangerine Dream',
    bg: '#f4a259', water: '#e07a3a', park: '#f6b273', road: '#2b2d42', roadMinor: '#b8723b', text: '#2b2d42' },
  { id: 'plum-velvet', name: 'Plum Velvet',
    bg: '#3d1e3d', water: '#2c142c', park: '#4a274a', road: '#e9c7d9', roadMinor: '#7e5579', text: '#f1d8e6' },
  { id: 'seafoam', name: 'Seafoam',
    bg: '#dcefe7', water: '#9fd3c7', park: '#cbe6da', road: '#1f5c57', roadMinor: '#7fb3a8', text: '#1f4e4a' },
  { id: 'burnt-sienna-noir', name: 'Burnt Sienna Noir',
    bg: '#1a1410', water: '#2a1d15', park: '#201812', road: '#d2693c', roadMinor: '#7a4026', text: '#e4824f' },
  { id: 'cherry-blossom', name: 'Cherry Blossom',
    bg: '#fbe9ec', water: '#f2c4cc', park: '#f7dbe0', road: '#8c2f45', roadMinor: '#d58a9c', text: '#6e2236' },
  { id: 'sepia-noir', name: 'Sepia Noir',
    bg: '#2a231d', water: '#1e1915', park: '#312922', road: '#e8d6b4', roadMinor: '#8c7a60', text: '#efe0c2' },
  { id: 'flamingo', name: 'Flamingo',
    bg: '#f28d8c', water: '#e06b6e', park: '#f4a3a2', road: '#fff4ef', roadMinor: '#f9cfc9', text: '#fff4ef' },
  { id: 'lagoon', name: 'Lagoon',
    bg: '#0e6e6e', water: '#0a5050', park: '#138080', road: '#f6f0d6', roadMinor: '#6fb3a8', text: '#f6f0d6' },
  { id: 'graphite-gold', name: 'Graphite Gold',
    bg: '#2b2b2b', water: '#1f1f1f', park: '#333333', road: '#d9b56c', roadMinor: '#6e6250', text: '#e3c27e' },
  { id: 'mint-chocolate', name: 'Mint Chocolate',
    bg: '#3a2a22', water: '#2a1e18', park: '#44322a', road: '#b9e3d0', roadMinor: '#6d8f80', text: '#c9eedd' },
  { id: 'royal-velvet', name: 'Royal Velvet',
    bg: '#1f1446', water: '#150d33', park: '#281a56', road: '#e2c66d', roadMinor: '#5c4f8a', text: '#ecd58c' },
  { id: 'clay-pot', name: 'Clay Pot',
    bg: '#b8735a', water: '#9b5c46', park: '#c4846c', road: '#fbeee2', roadMinor: '#ddb3a0', text: '#fdf3ea' },
  { id: 'emerald-city', name: 'Emerald City',
    bg: '#0f4c3a', water: '#0a3a2c', park: '#145a45', road: '#f2e8cf', roadMinor: '#5f9178', text: '#f2e8cf' },
  { id: 'ash-rose', name: 'Ash Rose',
    bg: '#6b5257', water: '#574145', park: '#765d62', road: '#f1dfe0', roadMinor: '#a88a8f', text: '#f6e8e8' },
  { id: 'neon-tokyo', name: 'Neon Tokyo',
    bg: '#14101f', water: '#251a3d', park: '#1b1529', road: '#ff4fa3', roadMinor: '#6a3cc9', text: '#ff7ac0' },
  // November 2026: in de stijl van Royal Velvet en Bordeaux Gold, gekozen door Bram.
  { id: 'amethyst-gold', name: 'Amethyst Gold',
    bg: '#2b1145', water: '#1a0a29', park: '#341553', road: '#d9b56a', roadMinor: '#56228b', text: '#ecd58c' },
  { id: 'lapis-gold', name: 'Lapis Gold',
    bg: '#142a5e', water: '#0c1938', park: '#17316d', road: '#d9b56a', roadMinor: '#234aa5', text: '#ecd58c' },
  { id: 'rose-gold-noir', name: 'Rose Gold Noir',
    bg: '#1c1a1e', water: '#111012', park: '#252228', road: '#d8a48f', roadMinor: '#47424c', text: '#ecc3b2' },
  // November 2026: kleurverlopen (bg2/water2: land en water lopen diagonaal in een tweede kleur over, zie mapRender.js).
  { id: 'twilight-bloom', name: 'Twilight Bloom',
    bg: '#1d1f5e', bg2: '#6a1f4f', water2: '#40132f', water: '#111338', park: '#1d1f5e', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'sunset-boulevard', name: 'Sunset Boulevard',
    bg: '#5c1530', bg2: '#b5521f', water2: '#6d3113', water: '#370d1d', park: '#5c1530', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'northern-lights', name: 'Northern Lights',
    bg: '#0d3b46', bg2: '#3d1f63', water2: '#25133b', water: '#08232a', park: '#0d3b46', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'rose-hour', name: 'Rosé Hour',
    bg: '#4a2440', bg2: '#b3646f', water2: '#70373f', water: '#2c1626', park: '#4a2440', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'forest-mist', name: 'Forest Mist',
    bg: '#12352a', bg2: '#6b6a2a', water2: '#404019', water: '#0b2019', park: '#12352a', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'ember-glow', name: 'Ember Glow',
    bg: '#3a0e14', bg2: '#a8661c', water2: '#653d11', water: '#23080c', park: '#3a0e14', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'golden-dusk', name: 'Golden Dusk',
    bg: '#2a1a12', bg2: '#9c7a2a', water2: '#5e4919', water: '#19100b', park: '#2a1a12', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  // November 2026: tweede ronde kleurverlopen, gekozen door Bram.
  { id: 'desert-mirage', name: 'Desert Mirage',
    bg: '#6a2a1a', bg2: '#b8893a', water: '#401910', water2: '#6e5223', park: '#6a2a1a', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'burgundy-rose', hidden: true, name: 'Burgundy Rose',
    bg: '#4a0f1f', bg2: '#b06a7a', water: '#2c0913', water2: '#6f3b46', park: '#4a0f1f', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'midnight-ember', name: 'Midnight Ember',
    bg: '#120c10', bg2: '#8a2a1a', water: '#0b070a', water2: '#531910', park: '#120c10', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'moss-honey', hidden: true, name: 'Moss Honey',
    bg: '#1e2a14', bg2: '#a8842a', water: '#12190c', water2: '#654f19', park: '#1e2a14', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'cherry-cola', name: 'Cherry Cola',
    bg: '#2a0e0e', bg2: '#9a1f2e', water: '#190808', water2: '#5c131c', park: '#2a0e0e', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'saffron-night', hidden: true, name: 'Saffron Night',
    bg: '#101a33', bg2: '#b8862b', water: '#0a101f', water2: '#6e501a', park: '#101a33', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'champagne-dusk', name: 'Champagne Dusk',
    bg: '#2a1c18', bg2: '#a88a5a', water: '#19110e', water2: '#655335', park: '#2a1c18', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'mulberry-gold', hidden: true, name: 'Mulberry Gold',
    bg: '#3a1030', bg2: '#a8822a', water: '#230a1d', water2: '#654e19', park: '#3a1030', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'midnight-rose', name: 'Midnight Rose',
    bg: '#0e1020', bg2: '#9a4a62', water: '#080a13', water2: '#5c2c3b', park: '#0e1020', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'tuscan-sunset', name: 'Tuscan Sunset',
    bg: '#2e3014', bg2: '#b0502a', water: '#1c1d0c', water2: '#6a3019', park: '#2e3014', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'violet-flame', hidden: true, name: 'Violet Flame',
    bg: '#2a1050', bg2: '#c0501f', water: '#190a30', water2: '#733013', park: '#2a1050', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  // November 2026: derde ronde kleurverlopen, gekozen door Bram.
  { id: 'bourbon-glow', hidden: true, name: 'Bourbon Glow',
    bg: '#2a140c', bg2: '#b5651d', water: '#421f13', water2: '#6d3d11', park: '#2a140c', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'sangria', name: 'Sangria',
    bg: '#3a0a1a', bg2: '#c0392b', water: '#230610', water2: '#73221a', park: '#3a0a1a', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'marigold-night', name: 'Marigold Night',
    bg: '#14142e', bg2: '#d4912a', water: '#0c0c1c', water2: '#7f5719', park: '#14142e', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'fig-honey', hidden: true, name: 'Fig & Honey',
    bg: '#2e1430', bg2: '#c49a3a', water: '#1c0c1d', water2: '#765c23', park: '#2e1430', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'paprika-dusk', name: 'Paprika Dusk',
    bg: '#2a1010', bg2: '#b84a1e', water: '#401818', water2: '#6e2c12', park: '#2a1010', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'bronze-age', hidden: true, name: 'Bronze Age',
    bg: '#1a1612', bg2: '#a07038', water: '#2c251f', water2: '#604322', park: '#1a1612', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'velvet-ochre', hidden: true, name: 'Velvet Ochre',
    bg: '#2a1a0e', bg2: '#c08a2a', water: '#412816', water2: '#735319', park: '#2a1a0e', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'dusky-orchid', name: 'Dusky Orchid',
    bg: '#1e1430', bg2: '#9a5a9a', water: '#120c1d', water2: '#5c365c', park: '#1e1430', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'oxblood-amber', hidden: true, name: 'Oxblood Amber',
    bg: '#2a0808', bg2: '#c07a1a', water: '#440d0d', water2: '#734910', park: '#2a0808', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'royal-wine', name: 'Royal Wine',
    bg: '#141a40', bg2: '#7a1a3a', water: '#0c1026', water2: '#491023', park: '#141a40', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'gilded-forest', name: 'Gilded Forest',
    bg: '#0c1e16', bg2: '#a88a3a', water: '#153426', water2: '#655323', park: '#0c1e16', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'desert-night', name: 'Desert Night',
    bg: '#14101a', bg2: '#b8805a', water: '#231c2d', water2: '#734c31', park: '#14101a', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'golden-wine', name: 'Golden Wine',
    bg: '#2a0a14', bg2: '#c89a4a', water: '#431020', water2: '#7e5e26', park: '#2a0a14', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  // November 2026: gradients met drie kleuren en een richting (gradDir, zie mapRender.js), gekozen door Bram.
  { id: 'desert-sunset', hidden: true, name: 'Desert Sunset', gradDir: 'diag',
    bg: '#2a0e1e', bgStops: ['#2a0e1e', '#9a2a2a', '#d8902a'], water: '#41162e', waterStops: ['#41162e', '#5c1919', '#835718'], park: '#2a0e1e', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'tropical-dusk', name: 'Tropical Dusk', gradDir: 'vertical',
    bg: '#14123a', bgStops: ['#14123a', '#7a1f5a', '#d0602a'], water: '#0c0b23', waterStops: ['#0c0b23', '#491336', '#7d3a19'], park: '#14123a', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'golden-hour', name: 'Golden Hour', gradDir: 'vertical',
    bg: '#2a1030', bgStops: ['#2a1030', '#a8402a', '#e0a83a'], water: '#190a1d', waterStops: ['#190a1d', '#652619', '#926917'], park: '#2a1030', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'bordeaux-glow', hidden: true, name: 'Bordeaux Glow', gradDir: 'radial',
    bg: '#9a2a3a', bgStops: ['#9a2a3a', '#4a0f1f', '#1a050a'], water: '#5c1923', waterStops: ['#5c1923', '#2c0913', '#340a14'], park: '#9a2a3a', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'amber-halo', name: 'Amber Halo', gradDir: 'radial',
    bg: '#c8862a', bgStops: ['#c8862a', '#6a2a14', '#1a0c08'], water: '#785019', waterStops: ['#785019', '#40190c', '#31170f'], park: '#c8862a', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'emerald-halo', name: 'Emerald Halo', gradDir: 'radial',
    bg: '#3a8a6a', bgStops: ['#3a8a6a', '#14402e', '#06140e'], water: '#235340', waterStops: ['#235340', '#0c261c', '#0d2c1e'], park: '#3a8a6a', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'copper-halo', hidden: true, name: 'Copper Halo', gradDir: 'radial',
    bg: '#c0703a', bgStops: ['#c0703a', '#5a2a18', '#140a06'], water: '#734323', waterStops: ['#734323', '#36190e', '#2c160d'], park: '#c0703a', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'fire-opal', name: 'Fire Opal', gradDir: 'diag',
    bg: '#3a0a10', bgStops: ['#3a0a10', '#c0302a', '#e8a040'], water: '#23060a', waterStops: ['#23060a', '#731d19', '#9f6313'], park: '#3a0a10', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'plum-orchard', name: 'Plum Orchard', gradDir: 'horizontal',
    bg: '#2a0f2e', bgStops: ['#2a0f2e', '#6a2050', '#b0606a'], water: '#3f1745', waterStops: ['#3f1745', '#401330', '#6d363d'], park: '#2a0f2e', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'saffron-wine', hidden: true, name: 'Saffron Wine', gradDir: 'diag',
    bg: '#3a0f1e', bgStops: ['#3a0f1e', '#8a2a2a', '#c8962e'], water: '#230912', waterStops: ['#230912', '#531919', '#785a1c'], park: '#3a0f1e', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'berry-gold', name: 'Berry Gold', gradDir: 'diag',
    bg: '#2a0a2a', bgStops: ['#2a0a2a', '#8a1a4a', '#c8962e'], water: '#431043', waterStops: ['#431043', '#53102c', '#785a1c'], park: '#2a0a2a', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'velvet-flame', name: 'Velvet Flame', gradDir: 'horizontal',
    bg: '#2a0a3a', bgStops: ['#2a0a3a', '#8a1a3a', '#d0602a'], water: '#190623', waterStops: ['#190623', '#531023', '#7d3a19'], park: '#2a0a3a', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  // November 2026: vierde ronde fades, uniek ten opzichte van alles wat eerder getoond is, gekozen door Bram.
  { id: 'orchid-shadow', name: 'Orchid Shadow', gradDir: 'horizontal',
    bg: '#212011', bgStops: ['#212011', '#b14e8d'], water: '#35341b', waterStops: ['#35341b', '#6a2f55'], park: '#212011', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'meadow-gold', name: 'Meadow Gold', gradDir: 'vertical',
    bg: '#0a2315', bgStops: ['#0a2315', '#376223', '#afa742'], water: '#113b23', waterStops: ['#113b23', '#213b15', '#696428'], park: '#0a2315', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'lime-dusk', name: 'Lime Dusk', gradDir: 'diag',
    bg: '#263318', bgStops: ['#263318', '#beb733'], water: '#171f0e', waterStops: ['#171f0e', '#726e1f'], park: '#263318', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'jade-halo', name: 'Jade Halo', gradDir: 'radial',
    bg: '#41b99a', bgStops: ['#41b99a', '#1c424a', '#102124'], water: '#276f5c', waterStops: ['#276f5c', '#11282c', '#193439'], park: '#41b99a', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'iris-bay', name: 'Iris Bay', gradDir: 'horizontal',
    bg: '#310e2f', bgStops: ['#310e2f', '#419dba'], water: '#1d081c', waterStops: ['#1d081c', '#275e70'], park: '#310e2f', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'spring-moss', name: 'Spring Moss', gradDir: 'horizontal',
    bg: '#243014', bgStops: ['#243014', '#3cbd4d'], water: '#161d0c', waterStops: ['#161d0c', '#24712e'], park: '#243014', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'lime-glacier', name: 'Lime Glacier', gradDir: 'vertical',
    bg: '#10343b', bgStops: ['#10343b', '#81b932'], water: '#0a1f23', waterStops: ['#0a1f23', '#4d6f1e'], park: '#10343b', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'ultraviolet', name: 'Ultraviolet', gradDir: 'horizontal',
    bg: '#10193b', bgStops: ['#10193b', '#6638bf'], water: '#0a0f23', waterStops: ['#0a0f23', '#3d2273'], park: '#10193b', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'orchid-spice', name: 'Orchid Spice', gradDir: 'diag',
    bg: '#2d1e12', bgStops: ['#2d1e12', '#612338', '#ac38bd'], water: '#1b120b', waterStops: ['#1b120b', '#3a1522', '#672271'], park: '#2d1e12', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  { id: 'electric-moss', name: 'Electric Moss', gradDir: 'diag',
    bg: '#0d101a', bgStops: ['#0d101a', '#42c635'], water: '#171d2e', waterStops: ['#171d2e', '#287720'], park: '#0d101a', road: '#f6f3ec', roadMinor: '#c9c2b6', text: '#f6f3ec' },
  // November 2026: neon-zonsondergang in GTA-stijl (algemene naam), gekozen door Bram.
  { id: 'ocean-drive', name: 'Ocean Drive', gradDir: 'vertical',
    bg: '#1a0b3a', bgStops: ['#1a0b3a', '#c2187a', '#ff8a3d'], water: '#0e1d30', waterStops: ['#0e1d30', '#4b2549', '#784a21'], park: '#1a0b3a', road: '#fff1f6', roadMinor: '#e9b8cf', text: '#fff1f6' },
];

// Effen kleurenreeks: elke kaart is één vlakke ondergrondkleur met puur witte
// wegen/tekst erover — geen apart water/groen (net als bij een aantal
// donkere kaarten hierboven wordt water/park bewust gelijk aan de
// achtergrond gehouden). Met de hand benaderd op basis van een aangeleverd
// referentiebeeld van 5 posters (Merlot/Forest/Blueprint/Charcoal/Noir);
// hier onder eigen namen gevoerd, los van de originele fotolabels.
// Water ligt bij elke Solid ~22% donkerder dan de ondergrond (park blijft
// wél gelijk aan bg) — op verzoek, zodat water zich onderscheidt van het
// land i.p.v. volledig wegvalt. Bij Onyx (al bijna zwart) is 22% donkerder
// nauwelijks zichtbaar, dus daar is water simpelweg zuiver zwart — de
// donkerst mogelijke stap vanaf #0a0a0a.
const SOLID_PALETTES = [
  { id: 'claret', name: 'Claret',
    bg: '#5c1a24', water: '#48141c', park: '#5c1a24', road: '#ffffff', roadMinor: '#c9c9c9', text: '#ffffff' },
  { id: 'woodland', name: 'Woodland',
    bg: '#1f3324', water: '#18281c', park: '#1f3324', road: '#ffffff', roadMinor: '#c9c9c9', text: '#ffffff' },
  { id: 'cobalt', name: 'Cobalt',
    bg: '#152238', water: '#101b2c', park: '#152238', road: '#ffffff', roadMinor: '#c9c9c9', text: '#ffffff' },
  { id: 'slate', name: 'Slate',
    bg: '#3b4552', water: '#2e3640', park: '#3b4552', road: '#ffffff', roadMinor: '#c9c9c9', text: '#ffffff' },
  { id: 'onyx', name: 'Onyx',
    bg: '#0a0a0a', water: '#000000', park: '#0a0a0a', road: '#ffffff', roadMinor: '#c9c9c9', text: '#ffffff' },
  { id: 'bronze', name: 'Bronze',
    bg: '#5c4620', water: '#483719', park: '#5c4620', road: '#ffffff', roadMinor: '#c9c9c9', text: '#ffffff' },
  // November 2026: uit de voorstellen, op verzoek bij de effen kleuren.
  { id: 'steel-blue', name: 'Steel Blue',
    bg: '#4a6274', water: '#384c5b', park: '#546d80', road: '#f3f1ea', roadMinor: '#9fb0bc', text: '#f3f1ea' },
  // November 2026: gekozen uit 50 effen voorstellen (tools/palette-previews, op Amsterdam).
  { id: 'pomegranate', name: 'Pomegranate',
    bg: '#7a1f2b', water: '#50121a', park: '#7a1f2b', road: '#f6f3ec', roadMinor: '#be9495', text: '#f6f3ec' },
  { id: 'saffron-silk', name: 'Saffron Silk',
    bg: '#b8862b', water: '#795718', park: '#b8862b', road: '#f6f3ec', roadMinor: '#dac295', text: '#f6f3ec' },
  { id: 'olive-leaf', name: 'Olive Leaf',
    bg: '#5e6b2f', water: '#3d461d', park: '#5e6b2f', road: '#f6f3ec', roadMinor: '#b2b697', text: '#f6f3ec' },
  { id: 'sapphire-night', name: 'Sapphire Night',
    bg: '#1e2f6e', water: '#111d48', park: '#1e2f6e', road: '#f6f3ec', roadMinor: '#959bb3', text: '#f6f3ec' },
  { id: 'raspberry-velvet', name: 'Raspberry Velvet',
    bg: '#8a2a52', water: '#5b1834', park: '#8a2a52', road: '#f6f3ec', roadMinor: '#c599a7', text: '#f6f3ec' },
];

// Test version only (?multi=1, Bram Dec 2026): thinner water on the palettes where rivers and canals
// read too wide (strong water colour). Goes live once Bram approves; until then prints are unchanged.
if (typeof location !== 'undefined' && /[?&]multi=1\b/.test(location.search)) {
  ['chalk-harbor', 'graphite-harbor', 'mint-etching', 'sandstone-lagoon', 'emerald-gold-noir'].forEach(id => {
    const p = MAP_PALETTES.find(x => x.id === id);
    if (p) Object.assign(p, { waterInset: 0.0013, riverScale: 0.55 });
  });
  // fewer fades: these are left out of the choice (still usable for existing designs and orders)
  ['royal-wine', 'midnight-rose', 'plum-orchard', 'cherry-cola', 'sangria', 'midnight-ember', 'paprika-dusk',
    'tropical-dusk', 'velvet-flame', 'desert-night', 'marigold-night', 'golden-wine', 'golden-dusk', 'gilded-forest',
    'meadow-gold', 'lime-glacier', 'electric-moss', 'spring-moss', 'iris-bay', 'dusky-orchid', 'twilight-bloom',
    'orchid-shadow'].forEach(id => { const p = MAP_PALETTES.find(x => x.id === id); if (p) p.hidden = true; });
  // five new subtle fades, chosen by Bram from 50 proposals (Dec 2026, tools/palette-previews)
  MAP_PALETTES.push(
    {"id": "spruce-night", "name": "Spruce Night", "gradDir": "vertical", "bg": "#0f2421", "bgStops": ["#0f2421", "#1f3a36"], "water": "#091614", "waterStops": ["#091614", "#132421"], "park": "#0f2421", "road": "#d3e2e0", "roadMinor": "#758886", "text": "#d3e2e0"},
    {"id": "espresso-cocoa", "name": "Espresso Cocoa", "gradDir": "horizontal", "bg": "#1c1410", "bgStops": ["#1c1410", "#3a2a20"], "water": "#110c0a", "waterStops": ["#110c0a", "#241a14"], "park": "#1c1410", "road": "#e0d7d3", "roadMinor": "#867b76", "text": "#e0d7d3"},
    {"id": "coral-sand", "name": "Coral Sand", "gradDir": "horizontal", "bg": "#f0c9c2", "bgStops": ["#f0c9c2", "#ebe1cb"], "water": "#ea9a8b", "waterStops": ["#ea9a8b", "#dec99a"], "park": "#f0c9c2", "road": "#57341e", "roadMinor": "#aa8d7a", "text": "#57341e"},
    {"id": "lemon-mint", "name": "Lemon Mint", "gradDir": "diag", "bg": "#f2f0ca", "bgStops": ["#f2f0ca", "#cbe6d9"], "water": "#ece792", "waterStops": ["#ece792", "#9ed6bb"], "park": "#f2f0ca", "road": "#3b5127", "roadMinor": "#95a685", "text": "#3b5127"},
    {"id": "cognac-night", "name": "Cognac Night", "gradDir": "horizontal", "bg": "#1e130b", "bgStops": ["#1e130b", "#4a331c"], "water": "#120b07", "waterStops": ["#120b07", "#2c1f11"], "park": "#1e130b", "road": "#e7e0db", "roadMinor": "#8e8278", "text": "#e7e0db"},
    {"id": "umber-gold", "name": "Umber Gold", "gradDir": "vertical", "bg": "#1c140d", "bgStops": ["#1c140d", "#51451f"], "water": "#110c08", "waterStops": ["#110c08", "#312913"], "park": "#1c140d", "road": "#e8e5dd", "roadMinor": "#8f887a", "text": "#e8e5dd"},
    {"id": "smoky-burgundy", "name": "Smoky Burgundy", "gradDir": "vertical", "bg": "#1c0d10", "bgStops": ["#1c0d10", "#3c2720"], "water": "#11080a", "waterStops": ["#11080a", "#241713"], "park": "#1c0d10", "road": "#e3dbda", "roadMinor": "#887a79", "text": "#e3dbda"},
    {"id": "copper-teal", "name": "Copper Teal", "gradDir": "vertical", "bg": "#0e2020", "bgStops": ["#0e2020", "#40271c"], "water": "#081313", "waterStops": ["#081313", "#261711"], "park": "#0e2020", "road": "#e1e0dd", "roadMinor": "#84827e", "text": "#e1e0dd"},
    {"id": "mint-sky", "name": "Mint Sky", "gradDir": "vertical", "bg": "#c8eadc", "bgStops": ["#c8eadc", "#c8e2ef"], "water": "#97dec1", "waterStops": ["#97dec1", "#93cbe7"], "park": "#c8eadc", "road": "#264e4e", "roadMinor": "#7fa2a2", "text": "#264e4e"},
    {"id": "peach-lemon", "name": "Peach Lemon", "gradDir": "horizontal", "bg": "#f5d1bc", "bgStops": ["#f5d1bc", "#f4f0c2"], "water": "#f5ab80", "waterStops": ["#f5ab80", "#f2e987"], "park": "#f5d1bc", "road": "#604415", "roadMinor": "#b19a72", "text": "#604415"},
    {"id": "melon-mint", "name": "Melon Mint", "gradDir": "diag", "bg": "#f4cfc2", "bgStops": ["#f4cfc2", "#cdeadb"], "water": "#f2a387", "waterStops": ["#f2a387", "#9edcbc"], "park": "#f4cfc2", "road": "#46412e", "roadMinor": "#9b9686", "text": "#46412e"},
    {"id": "sorbet", "name": "Sorbet", "gradDir": "vertical", "bg": "#f3c4d4", "bgStops": ["#f3c4d4", "#f5d4bc"], "water": "#ef8aad", "waterStops": ["#ef8aad", "#f5b180"], "park": "#f3c4d4", "road": "#601f18", "roadMinor": "#b17e79", "text": "#601f18"}
  );
  // Ultraviolet: the map as if lit by a black light; the roads fluoresce (glow = halo layers [width x, opacity])
  const uv = MAP_PALETTES.find(x => x.id === 'ultraviolet');
  if (uv) {
    Object.keys(uv).forEach(k => { if (k !== 'id' && k !== 'name') delete uv[k]; });
    Object.assign(uv, {
      gradDir: 'diag', bg: '#0a0616', bgStops: ['#07040f', '#140a33', '#0a0616'],
      water: '#100a2c', waterStops: ['#0c0724', '#1b0f4a'], park: '#0f0a22',
      road: '#6ff7ff', roadMinor: '#b26bff', text: '#d8f9ff',
      glow: [[6, 0.07], [3.2, 0.14], [1.7, 0.32]],
    });
  }
}
function getMapPalette(id) {
  return MAP_PALETTES.find(p => p.id === id) || SOLID_PALETTES.find(p => p.id === id) || MAP_PALETTES[0];
}

// Game Styles — een vast, niet-kiesbaar kleurenschema (los van MAP_PALETTES,
// verschijnt dus niet in het gewone palet-rooster). Wordt in mapRender.js
// gebruikt in plaats van het gekozen palet zodra "GTA V" aanstaat.
// `coastline` is optioneel: als een palet dat meegeeft, tekent mapRender.js
// een dunne rand om elk wateroppervlak zodat land/water nooit door elkaar
// lopen — hier ingezet omdat vlakke kleur alleen bij kleine meren soms niet
// genoeg contrast gaf.
const GTA_STYLE_PALETTE = {
  id: 'gta5', name: 'GTA V',
  bg: '#111111', water: '#8b99a3', park: '#111111', road: '#ececec', roadMinor: '#4a4a4a', text: '#ececec',
  coastline: '#c3ccd2',
};

// Gebaseerd op de minimap-stijl van Call of Duty: Modern Warfare 2 (2009):
// het geïsoleerde gebied bijna zwart met lichte gebouwomtrekken en gestippelde
// paden, de omgeving een gedempt kaki/legergroen. Kleuren met de hand
// benaderd op basis van referentiebeelden — laat het weten als een tint moet
// worden bijgesteld.
const MW2_STYLE_PALETTE = {
  id: 'mw2', name: 'OG MW2',
  bg: '#12160f', water: '#c3d6ce', park: '#12160f', road: '#ddd6bd', roadMinor: '#a7a186', text: '#ddd6bd',
  outer: '#8a9c78', outerDark: '#6d7f5e', building: '#ddd6bd',
};

// Gebaseerd op de kaart van Red Dead Redemption 2: een perkament/sepia
// ondergrond met een duidelijk afwijkende, koelere blauw-grijze kleur voor
// water (plus een donkere coastline-rand, zie hierboven) en dunne donkere
// paden. Ook hier: kleuren met de hand benaderd, laat het weten als een
// tint moet worden bijgesteld.
const RDR2_STYLE_PALETTE = {
  id: 'rdr2', name: 'RDR2',
  bg: '#d9c9a0', water: '#7d8f8d', park: '#d9c9a0', road: '#4a3c28', roadMinor: '#8a7452', text: '#3a2f22',
  coastline: '#4a3c28',
};

// Een grijswaarden-"heightmap": land loopt van bijna zwart (laag) tot bijna
// wit (hoog) via een gevulde ruistextuur (drawHeightmapFill in mapRender.js),
// met de zee als vast, diep zwart ("zeeniveau") eronder — en wegen er
// gewoon overheen getekend, wit met een donkere casing zodat ze ook op de
// lichtste bergtoppen leesbaar blijven. (Een eerdere versie had geen reliëf
// en geen wegen, puur een kustlijn-graveerposter — op verzoek vervangen.)
const EXPERIMENTAL_STYLE_PALETTE = {
  id: 'experimental', name: 'Experimental',
  bg: '#0d0d0d', water: '#000000', park: '#0d0d0d', road: '#ffffff', roadMinor: '#c9c9c9', text: '#f2ede0',
  coastline: '#e8e8e8',
};

// Gebaseerd op nachtfoto's van steden vanuit de ruimte (ISS/satelliet):
// een vrijwel zwart canvas — land en water zijn 's nachts allebei gewoon
// onzichtbaar, alleen de verlichte wegen/bebouwing gloeien op, in het
// karakteristieke warme oranje van straatverlichting. Water krijgt daarom
// bewust dezelfde kleur als de achtergrond i.p.v. een eigen tint (er is
// vanuit de ruimte geen zichtbaar verschil, alleen de afwezigheid van
// licht) — de "gloed" zelf (bredere, transparantere lagen onder de scherpe
// kernlijn) zit in mapRender.js's road-tekencode, niet in dit palet.
const NIGHTLIGHT_STYLE_PALETTE = {
  id: 'nightlight', name: 'Nightlight',
  bg: '#060504', water: '#020202', park: '#060504', road: '#ffb454', roadMinor: '#8f5322', text: '#ffe8c9',
};

// Indeling in sfeergroepen voor de ontwerper (stap II): knopjes boven de
// paletten filteren hierop. Elk palet uit MAP_PALETTES staat in precies één groep.
const PALETTE_CATEGORIES = [
  { id: 'light', label: 'Light', ids: ['mono', 'chalk-line', 'chalk-harbor', 'mint-etching', 'glacier-mist', 'rosewater-bloom', 'parchment-sepia', 'seafoam', 'cherry-blossom'] },
  { id: 'earth', label: 'Earth', ids: ['earth', 'sandstone-lagoon', 'terracotta-sun', 'clay-pot', 'verdigris-dusk', 'lagoon', 'deep-teal', 'emerald-city'] },
  { id: 'colourful', label: 'Colourful', ids: ['coral', 'flamingo', 'tangerine-dream', 'mauve', 'ash-rose', 'plum-velvet', 'mint-chocolate'] },
  { id: 'dark-gold', label: 'Dark & Gold', ids: ['emerald-gold-noir', 'bordeaux-gold', 'forest-brass', 'graphite-gold', 'royal-velvet', 'midnight-copper', 'burnt-sienna-noir', 'coal-dune', 'sepia-noir', 'old-navy', 'amethyst-gold', 'lapis-gold', 'rose-gold-noir'] },
  { id: 'night', label: 'Night', ids: ['graphite-line', 'graphite-harbor', 'obsidian-harbor', 'electric-midnight-glow', 'neon-tokyo'] },
  { id: 'fade', label: 'Fade', noI18n: true, ids: ['royal-wine', 'midnight-rose', 'rose-hour', 'plum-orchard', 'cherry-cola', 'sangria', 'midnight-ember', 'tuscan-sunset', 'paprika-dusk', 'tropical-dusk', 'velvet-flame', 'sunset-boulevard', 'ocean-drive', 'desert-night', 'ember-glow', 'fire-opal', 'amber-halo', 'marigold-night', 'champagne-dusk', 'desert-mirage', 'golden-wine', 'golden-hour', 'berry-gold', 'golden-dusk', 'gilded-forest', 'meadow-gold', 'lime-dusk', 'forest-mist', 'lime-glacier', 'electric-moss', 'spring-moss', 'emerald-halo', 'jade-halo', 'iris-bay', 'ultraviolet', 'northern-lights', 'orchid-spice', 'dusky-orchid', 'twilight-bloom', 'orchid-shadow'] },
];

// Test version (?multi=1): the new fades in the Fade group, in colour order (light first, then dark by hue)
if (typeof location !== 'undefined' && /[?&]multi=1\b/.test(location.search)) {
  const fade = PALETTE_CATEGORIES.find(c => c.id === 'fade');
  const after = { 'rose-hour': ['smoky-burgundy'], 'champagne-dusk': ['espresso-cocoa', 'cognac-night'], 'golden-hour': ['umber-gold'], 'forest-mist': ['spruce-night'], 'jade-halo': ['copper-teal'] };
  const ids = ['sorbet', 'coral-sand', 'melon-mint', 'peach-lemon', 'lemon-mint', 'mint-sky']; // light fades first, warm to cool
  fade.ids.forEach(id => { ids.push(id); (after[id] || []).forEach(x => ids.push(x)); });
  fade.ids = ids;
}

// Vaste muurkleur per palet voor "On the wall" (img/rooms/<naam>.jpg, forest = img/room-wall-empty.jpg).
// Elf muren: forest, linen, sand, blush, sage, eucalyptus, dusty-blue, ochre, terracotta, navy, charcoal.
// Nieuw palet zonder regel hier: paletteWall() kiest er zelf een (zelfde regels, één keer per palet).
const PALETTE_WALLS = {
  mono: 'forest', earth: 'linen', 'old-navy': 'sand', coral: 'charcoal',
  mauve: 'linen', 'electric-midnight-glow': 'terracotta', 'emerald-gold-noir': 'terracotta', 'sandstone-lagoon': 'forest',
  'mint-etching': 'charcoal', 'obsidian-harbor': 'sand', 'glacier-mist': 'charcoal', 'rosewater-bloom': 'forest',
  'coal-dune': 'terracotta', 'verdigris-dusk': 'blush', 'chalk-line': 'forest', 'graphite-line': 'terracotta',
  'chalk-harbor': 'forest', 'graphite-harbor': 'terracotta', 'parchment-sepia': 'forest', 'terracotta-sun': 'sage',
  'deep-teal': 'sand', 'bordeaux-gold': 'eucalyptus', 'midnight-copper': 'sand', 'forest-brass': 'linen',
  'tangerine-dream': 'forest', 'plum-velvet': 'ochre', seafoam: 'charcoal', 'burnt-sienna-noir': 'dusty-blue',
  'cherry-blossom': 'charcoal', 'sepia-noir': 'dusty-blue', flamingo: 'charcoal', lagoon: 'sand',
  'graphite-gold': 'terracotta', 'mint-chocolate': 'dusty-blue', 'royal-velvet': 'ochre', 'clay-pot': 'sage',
  'emerald-city': 'linen', 'ash-rose': 'eucalyptus', 'neon-tokyo': 'ochre', 'amethyst-gold': 'ochre',
  'lapis-gold': 'sand', 'rose-gold-noir': 'terracotta', 'twilight-bloom': 'sand', 'sunset-boulevard': 'eucalyptus',
  'northern-lights': 'sand', 'rose-hour': 'ochre', 'forest-mist': 'linen', 'ember-glow': 'eucalyptus',
  'golden-dusk': 'dusty-blue', 'desert-mirage': 'sage', 'burgundy-rose': 'eucalyptus', 'midnight-ember': 'ochre',
  'moss-honey': 'linen', 'cherry-cola': 'sage', 'saffron-night': 'sand', 'champagne-dusk': 'sage',
  'mulberry-gold': 'ochre', 'midnight-rose': 'sand', 'tuscan-sunset': 'navy', 'violet-flame': 'ochre',
  'bourbon-glow': 'sage', sangria: 'eucalyptus', 'marigold-night': 'sand', 'fig-honey': 'ochre',
  'paprika-dusk': 'sage', 'bronze-age': 'dusty-blue', 'velvet-ochre': 'dusty-blue', 'dusky-orchid': 'ochre',
  'oxblood-amber': 'sage', 'royal-wine': 'sand', 'gilded-forest': 'linen', 'desert-night': 'ochre',
  'golden-wine': 'eucalyptus', 'desert-sunset': 'sage', 'tropical-dusk': 'eucalyptus', 'golden-hour': 'dusty-blue',
  'bordeaux-glow': 'eucalyptus', 'amber-halo': 'dusty-blue', 'emerald-halo': 'linen', 'copper-halo': 'dusty-blue',
  'fire-opal': 'sage', 'plum-orchard': 'eucalyptus', 'saffron-wine': 'sage', 'berry-gold': 'sage',
  'velvet-flame': 'eucalyptus', 'orchid-shadow': 'eucalyptus', 'meadow-gold': 'blush', 'lime-dusk': 'navy',
  'jade-halo': 'sand', 'iris-bay': 'sand', 'spring-moss': 'blush', 'lime-glacier': 'blush',
  ultraviolet: 'ochre', 'orchid-spice': 'ochre', 'electric-moss': 'blush', 'ocean-drive': 'eucalyptus',
};

// Muur voor een palet: de vaste keuze hierboven, anders uit de achtergrondkleuren afgeleid.
// Zo krijgt elk nieuw palet automatisch een passende muur.
const paletteWall = (() => {
  const cache = {};
  function derive(p) {
    const cols = (p.bgStops && p.bgStops.length ? p.bgStops : [p.bg]).filter(Boolean);
    if (!cols.length) return 'forest';
    let r = 0, g = 0, b = 0;
    cols.forEach(c => { const n = parseInt(String(c).slice(1, 7), 16); r += (n >> 16) & 255; g += (n >> 8) & 255; b += n & 255; });
    r /= cols.length * 255; g /= cols.length * 255; b /= cols.length * 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, dl = mx - mn;
    const s = dl ? dl / (1 - Math.abs(2 * l - 1)) : 0;
    let h = 0;
    if (dl) { h = mx === r ? ((g - b) / dl) % 6 : mx === g ? (b - r) / dl + 2 : (r - g) / dl + 4; h = (h * 60 + 360) % 360; }
    if (l > 0.6) return (s < 0.15 || (h >= 20 && h < 75)) ? 'forest' : 'charcoal'; // licht: groen of antraciet
    if (s < 0.12) return 'terracotta';                       // zwart, grijs
    if (h >= 330) return 'eucalyptus';                       // roze, wijn, magenta
    if (h < 20) return 'sage';                               // rood, koraal
    if (h < 50) return 'dusty-blue';                         // oranje, amber, koper
    if (h < 75) return 'navy';                               // goud, oker
    if (h < 165) return l < 0.25 ? 'linen' : 'blush';        // groen
    if (h < 250) return 'sand';                              // petrol, blauw
    return 'ochre';                                          // paars, violet
  }
  return function (id) {
    if (PALETTE_WALLS[id]) return PALETTE_WALLS[id];
    if (!(id in cache)) { const p = MAP_PALETTES.find(x => x.id === id); cache[id] = p ? derive(p) : 'forest'; }
    return cache[id];
  };
})();
