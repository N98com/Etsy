// Eén tekeninterface, twee implementaties: dezelfde algoritme-code tekent
// zowel een snelle canvas-thumbnail als een print-klare SVG. Zo blijft het
// contactvel en de export altijd visueel identiek.
function fmt(n) { return Math.round(n * 100) / 100; }
function fillAttr(fill) { return (fill && fill !== 'none') ? `fill="${fill}"` : 'fill="none"'; }
function strokeAttr(stroke, w) { return stroke ? `stroke="${stroke}" stroke-width="${fmt(w || 1)}"` : 'stroke="none"'; }
function escapeXml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

class CanvasPainter {
  constructor(ctx, w, h) { this.ctx = ctx; this.w = w; this.h = h; }

  setBackground(color) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(0, 0, this.w, this.h);
  }

  circle(x, y, r, { fill, stroke, strokeWidth } = {}) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(r, 0.01), 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = strokeWidth || 1; ctx.stroke(); }
  }

  ellipse(x, y, rx, ry, rot, { fill, stroke, strokeWidth } = {}) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(rx, 0.01), Math.max(ry, 0.01), rot, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = strokeWidth || 1; ctx.stroke(); }
  }

  polyline(points, { stroke, strokeWidth, fill, opacity, closed, dash } = {}) {
    if (points.length < 2) return;
    const ctx = this.ctx;
    ctx.save();
    if (opacity != null) ctx.globalAlpha = opacity;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    if (closed) ctx.closePath();
    if (fill && fill !== 'none') { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = strokeWidth || 1;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      if (dash) ctx.setLineDash(dash);
      ctx.stroke();
    }
    ctx.restore();
  }

  polygon(points, opts = {}) { this.polyline(points, { ...opts, closed: true }); }

  // Eén gevulde vorm opgebouwd uit meerdere ringen (evenodd) — nodig voor
  // grote wateroppervlaktes die in OSM als multipolygon-relatie zijn
  // gemodelleerd (bijv. een baai/sont met een eiland erin als gat), i.p.v.
  // als één simpele gesloten way. Zelfde evenodd-principe als beginClipPath,
  // maar dan als directe fill/stroke i.p.v. als clip-masker.
  multiPolygon(rings, { fill, stroke, strokeWidth } = {}) {
    const ctx = this.ctx;
    ctx.save();
    ctx.beginPath();
    rings.forEach(ring => {
      ring.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
    });
    if (fill && fill !== 'none') { ctx.fillStyle = fill; ctx.fill('evenodd'); }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = strokeWidth || 1;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  // Kleurverloop als vulling (voor "fade"-paletten: ondergrond en water lopen
  // van de ene kleur in de andere). Coördinaten in de huidige ruimte; geeft
  // een waarde terug die als fill/stroke gebruikt kan worden.
  linearFill(x1, y1, x2, y2, colors) {
    const grad = this.ctx.createLinearGradient(x1, y1, x2, y2);
    colors.forEach((c, i) => grad.addColorStop(colors.length > 1 ? i / (colors.length - 1) : 0, c));
    return grad;
  }

  // Cirkelvormig verloop (van het midden naar buiten), zie linearFill.
  radialFill(cx, cy, r, colors) {
    const grad = this.ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    colors.forEach((c, i) => grad.addColorStop(colors.length > 1 ? i / (colors.length - 1) : 0, c));
    return grad;
  }

  // Verticaal kleurverloop over een rechthoek — gebruikt voor de
  // "Fade"-layout: een donkere waas die van doorzichtig naar ondoorzichtig
  // loopt zodat het onderschrift leesbaar blijft bovenop de kaart zelf,
  // ongeacht welk kleurpalet eronder zit. stops is [{offset, color, opacity}].
  verticalGradientRect(x, y, w, h, stops) {
    const ctx = this.ctx;
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    stops.forEach(({ offset, color, opacity }) => {
      const { r, g, b } = Utils.hexToRgb(color);
      grad.addColorStop(offset, `rgba(${r},${g},${b},${opacity})`);
    });
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
  }

  // Tekst — nodig voor de kaart-onderschriften (plaatsnaam/land/coördinaten).
  text(x, y, str, { fill, fontSize = 16, fontFamily = 'sans-serif', weight = '400', fontStyle = 'normal', align = 'center', baseline = 'alphabetic', letterSpacing, rotate, opacity, stroke, strokeWidth } = {}) {
    const ctx = this.ctx;
    ctx.save();
    if (opacity != null) ctx.globalAlpha = opacity;
    if (rotate) { ctx.translate(x, y); ctx.rotate(rotate * Math.PI / 180); x = 0; y = 0; }
    ctx.fillStyle = fill || '#000';
    ctx.font = `${fontStyle} ${weight} ${fontSize}px ${fontFamily}`;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    if (letterSpacing && 'letterSpacing' in ctx) ctx.letterSpacing = `${letterSpacing}px`;
    if (stroke && strokeWidth) { // halo: eerst de omtrek, dan de vulling eroverheen
      ctx.lineJoin = 'round'; ctx.lineWidth = strokeWidth; ctx.strokeStyle = stroke;
      ctx.strokeText(str, x, y);
    }
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  // Rechthoekige clip — gebruikt om de kaart binnen zijn kader af te snijden
  // wanneer de geselecteerde geo-bounding-box net iets groter is dan het
  // kader (een "cover"-fit, zoals background-size:cover).
  beginClip(x, y, w, h) {
    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.rect(x, y, w, h);
    this.ctx.clip();
  }

  // Clip op een willekeurige vorm (voor "isoleer gebied") — rings is een
  // lijst van ringen, elk een array van [x,y]-punten. Eén ring per polygoon
  // is de buitenrand; een polygoon met een gat (een enclave) geeft je
  // gewoon een extra ring — de evenodd-regel snijdt gaten er vanzelf uit.
  beginClipPath(rings) {
    this.ctx.save();
    this.ctx.beginPath();
    rings.forEach(ring => {
      ring.forEach(([x, y], i) => (i === 0 ? this.ctx.moveTo(x, y) : this.ctx.lineTo(x, y)));
      this.ctx.closePath();
    });
    this.ctx.clip('evenodd');
  }

  endClip() { this.ctx.restore(); }

  // Verschuift de oorsprong — gebruikt voor de witte print-veiligheidsrand
  // (zie MapRender.render): alle daaropvolgende tekenopdrachten vallen zo
  // automatisch binnen het ingesprongen vlak, zonder dat elke coördinaat in
  // de rest van het tekenpad zelf hoeft te weten dat die rand bestaat.
  // a picture (company logo): an <img> or a canvas
  image(img, x, y, w, h) { try { this.ctx.drawImage(img, x, y, w, h); } catch (e) { /* not loaded yet: the next render draws it */ } }
  translate(dx, dy) { this.ctx.save(); this.ctx.translate(dx, dy); }
  restoreTranslate() { this.ctx.restore(); }
}

class SVGPainter {
  constructor(w, h) { this.w = w; this.h = h; this.parts = []; }

  setBackground(color) {
    this.parts.push(`<rect x="0" y="0" width="${this.w}" height="${this.h}" fill="${color}"/>`);
  }

  circle(x, y, r, { fill, stroke, strokeWidth } = {}) {
    this.parts.push(`<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(Math.max(r, 0.01))}" ${fillAttr(fill)} ${strokeAttr(stroke, strokeWidth)}/>`);
  }

  ellipse(x, y, rx, ry, rot, { fill, stroke, strokeWidth } = {}) {
    const deg = fmt(rot * 180 / Math.PI);
    this.parts.push(`<ellipse cx="${fmt(x)}" cy="${fmt(y)}" rx="${fmt(Math.max(rx, 0.01))}" ry="${fmt(Math.max(ry, 0.01))}" transform="rotate(${deg} ${fmt(x)} ${fmt(y)})" ${fillAttr(fill)} ${strokeAttr(stroke, strokeWidth)}/>`);
  }

  polyline(points, { stroke, strokeWidth, fill, opacity, closed, dash } = {}) {
    if (points.length < 2) return;
    const tag = closed ? 'polygon' : 'polyline';
    const ptStr = points.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join(' ');
    const op = opacity != null ? `opacity="${opacity}"` : '';
    const dashAttr = dash ? `stroke-dasharray="${dash.map(fmt).join(',')}"` : '';
    this.parts.push(`<${tag} points="${ptStr}" ${fillAttr(fill)} ${strokeAttr(stroke, strokeWidth)} ${op} ${dashAttr} stroke-linejoin="round" stroke-linecap="round"/>`);
  }

  polygon(points, opts = {}) { this.polyline(points, { ...opts, closed: true }); }

  // Zie CanvasPainter.multiPolygon — zelfde evenodd-opbouw als
  // beginClipPath, maar als directe (niet-clippende) fill/stroke.
  multiPolygon(rings, { fill, stroke, strokeWidth } = {}) {
    const d = rings.map(ring => 'M' + ring.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join('L') + 'Z').join(' ');
    this.parts.push(`<path d="${d}" fill-rule="evenodd" ${fillAttr(fill)} ${strokeAttr(stroke, strokeWidth)}/>`);
  }

  // Zie CanvasPainter.linearFill.
  linearFill(x1, y1, x2, y2, colors) {
    this._gradCounter = (this._gradCounter || 0) + 1;
    const id = `fill${this._gradCounter}`;
    const stops = colors.map((c, i) => `<stop offset="${fmt(colors.length > 1 ? i / (colors.length - 1) * 100 : 0)}%" stop-color="${c}"/>`).join('');
    this.parts.push(`<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}">${stops}</linearGradient></defs>`);
    return `url(#${id})`;
  }

  // Zie CanvasPainter.radialFill.
  radialFill(cx, cy, r, colors) {
    this._gradCounter = (this._gradCounter || 0) + 1;
    const id = `fill${this._gradCounter}`;
    const stops = colors.map((c, i) => `<stop offset="${fmt(colors.length > 1 ? i / (colors.length - 1) * 100 : 0)}%" stop-color="${c}"/>`).join('');
    this.parts.push(`<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(r)}">${stops}</radialGradient></defs>`);
    return `url(#${id})`;
  }

  // Zie CanvasPainter.verticalGradientRect.
  verticalGradientRect(x, y, w, h, stops) {
    this._gradCounter = (this._gradCounter || 0) + 1;
    const id = `grad${this._gradCounter}`;
    const stopEls = stops.map(({ offset, color, opacity }) =>
      `<stop offset="${fmt(offset * 100)}%" stop-color="${color}" stop-opacity="${opacity}"/>`).join('');
    this.parts.push(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stopEls}</linearGradient><rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" fill="url(#${id})"/>`);
  }

  text(x, y, str, { fill, fontSize = 16, fontFamily = 'sans-serif', weight = '400', fontStyle = 'normal', align = 'center', baseline = 'alphabetic', letterSpacing, rotate, opacity, stroke, strokeWidth } = {}) {
    const anchor = align === 'center' ? 'middle' : align === 'right' ? 'end' : 'start';
    const dominant = baseline === 'middle' ? 'middle' : baseline === 'hanging' ? 'hanging' : 'auto';
    const transform = rotate ? ` transform="rotate(${fmt(rotate)} ${fmt(x)} ${fmt(y)})"` : '';
    const ls = letterSpacing ? ` letter-spacing="${fmt(letterSpacing)}"` : '';
    const op = opacity != null ? ` opacity="${opacity}"` : '';
    const halo = stroke && strokeWidth ? ` stroke="${stroke}" stroke-width="${fmt(strokeWidth)}" stroke-linejoin="round" paint-order="stroke"` : '';
    this.parts.push(`<text x="${fmt(x)}" y="${fmt(y)}" fill="${fill || '#000'}"${halo} font-size="${fmt(fontSize)}" font-family="${fontFamily}" font-weight="${weight}" font-style="${fontStyle}" text-anchor="${anchor}" dominant-baseline="${dominant}"${ls}${op}${transform}>${escapeXml(str)}</text>`);
  }

  beginClip(x, y, w, h) {
    this._clipCounter = (this._clipCounter || 0) + 1;
    const id = `clip${this._clipCounter}`;
    this.parts.push(`<clipPath id="${id}"><rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}"/></clipPath><g clip-path="url(#${id})">`);
  }

  beginClipPath(rings) {
    this._clipCounter = (this._clipCounter || 0) + 1;
    const id = `clip${this._clipCounter}`;
    const d = rings.map(ring => 'M' + ring.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join('L') + 'Z').join(' ');
    this.parts.push(`<clipPath id="${id}"><path d="${d}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${id})">`);
  }

  endClip() { this.parts.push('</g>'); }

  image(img, x, y, w, h) {
    let href = '';
    try { href = img.toDataURL ? img.toDataURL('image/png') : img.src; } catch (e) { href = img.src || ''; }
    if (href) this.parts.push(`<image href="${href.replace(/"/g, '&quot;')}" x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" preserveAspectRatio="xMidYMid meet"/>`);
  }
  translate(dx, dy) { this.parts.push(`<g transform="translate(${fmt(dx)},${fmt(dy)})">`); }
  restoreTranslate() { this.parts.push('</g>'); }

  toString() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}">${this.parts.join('')}</svg>`;
  }
}
