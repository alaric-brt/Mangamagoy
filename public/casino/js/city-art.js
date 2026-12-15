// Dessins SVG de « Ma ville » : chaque bâtiment grandit et gagne des détails avec son niveau.
// Chaque fonction dessine autour de x = 0, posée sur le sol y = 0, et renvoie { svg, h } (h = hauteur totale).
const r = (cls, x, y, w, h, extra = "") => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" ${extra}/>`;
const lit = (a, b) => ((a * 7 + b * 13) % 5 ? "" : " off");
const windows = (x, y, w, h, cols, rows, ww = 8, wh = 9) => {
  let out = "";
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < cols; col++) {
      const wx = x + ((col + 0.5) * w) / cols - ww / 2, wy = y + ((row + 0.5) * h) / rows - wh / 2;
      out += r("ca-win" + lit(col + Math.round(x), row), wx.toFixed(1), wy.toFixed(1), ww, wh, 'rx="1"');
    }
  return out;
};
const stripes = (x, y, w, h, n) => {
  let out = `<path class="ca-awning" d="M${x} ${y}h${w}l6 ${h}h${-w - 12}z"/>`;
  for (let i = 0; i < n; i += 2) out += `<path class="ca-awning-b" d="M${x + (w * i) / n} ${y}h${w / n}l${(6 * (2 * (i + 1) - n)) / n} ${h}h${-w / n - 12 / n}z"/>`;
  return out;
};
const smoke = (x, y, n) => Array.from({ length: n }, (_, i) => `<circle class="ca-smoke" cx="${x}" cy="${y}" r="${5 + i * 2}" style="animation-delay:-${i * 1.3}s"/>`).join("");

function cafe(l) {
  const w = 92, x = -w / 2, floors = Math.min(3, Math.floor(l / 3)), h = 38 + floors * 24;
  let s = r("ca-wall", x, -h, w, h, 'rx="2"') + windows(x + 4, -h + 4, w - 8, floors * 24 - 4, 3, floors, 12, 13);
  s += r("ca-roof", x - 3, -h - 5, w + 6, 6, 'rx="1"') + r("ca-roof", x + w - 22, -h - 18, 9, 14);
  s += r("ca-glass", x + 6, -30, 44, 22, 'rx="2"') + r("ca-door", x + 60, -30, 20, 30, 'rx="2"') + `<circle class="ca-light" cx="${x + 64}" cy="-14" r="1.4"/>`;
  s += stripes(x - 2, -42, w + 4, 11, 8);
  s += `<text class="ca-sign" x="0" y="${-h + (floors ? -8 : 0) - (floors ? 0 : 8)}" text-anchor="middle">CAFÉ</text>`;
  const tables = Math.min(3, 1 + Math.floor(l / 4));
  for (let i = 0; i < tables; i++) {
    const tx = x - 16 - i * 22;
    s += `<path class="ca-line" d="M${tx} 0v-18"/><path class="ca-awning${i % 2 ? "-b" : ""}" d="M${tx - 10} -18q10 -12 20 0z"/>${r("ca-dark", tx - 6, -7, 12, 2)}`;
  }
  return { svg: s, h: h + 24, w: w + tables * 22 };
}
function marche(l) {
  const w = 120, x = -w / 2, h = 40 + l * 3;
  let s = r("ca-wall", x, -h, w, h) + `<path class="ca-roof" d="M${x - 5} ${-h}Q0 ${-h - 34 - l * 1.5} ${-x + 5} ${-h}z"/>`;
  s += `<path class="ca-glass" d="M-26 ${-h}Q0 ${-h - 22} 26 ${-h}z"/>`;
  for (let i = 0; i < 4; i++) {
    const ax = x + 6 + i * 28;
    s += `<path class="ca-door" d="M${ax} 0v-20a11 11 0 0 1 22 0v20z"/>`;
  }
  s += windows(x + 4, -h + 4, w - 8, Math.max(10, h - 40), 6, Math.max(1, Math.floor((h - 36) / 14)), 9, 8);
  if (l >= 5) s += `<circle class="ca-clock" cx="0" cy="${-h - 12}" r="6"/><path class="ca-line" d="M0 ${-h - 12}v-4M0 ${-h - 12}h3"/>`;
  const stalls = Math.min(4, 1 + Math.floor(l / 3));
  for (let i = 0; i < stalls; i++) {
    const sx = x - 4 + i * 33;
    s += r("ca-dark", sx + 2, -10, 24, 10) + stripes(sx, -22, 28, 8, 4) + `<circle class="ca-fruit" cx="${sx + 8}" cy="-12" r="2.5"/><circle class="ca-fruit b" cx="${sx + 15}" cy="-12" r="2.5"/><circle class="ca-fruit" cx="${sx + 22}" cy="-12" r="2.5"/>`;
  }
  let flags = "";
  for (let i = 0; i < 9; i++) flags += `<path class="ca-flag${i % 2 ? " b" : ""}" d="M${x + 6 + i * 12} ${-h + 1 + (i % 2)}l4 8l4 -8z"/>`;
  return { svg: s + flags, h: h + 36 + l * 1.5, w };
}
function immeuble(l) {
  const w = 72, x = -w / 2, floors = 2 + l, fh = 15, h = 20 + floors * fh;
  let s = `<path class="ca-side" d="M${x + w} ${-h}l10 6v${h - 6}h-10z"/>` + r("ca-wall", x, -h, w, h, 'rx="2"');
  for (let f = 0; f < floors; f++) {
    const y = -20 - (f + 1) * fh;
    s += windows(x + 3, y + 1, w - 6, fh - 2, 4, 1, 8, 9);
    if (f % 2 === 0) s += r("ca-balcony", x + 4, y + fh - 4, w - 8, 2.5);
  }
  s += r("ca-roof", x - 3, -h - 4, w + 6, 5) + r("ca-door", -8, -16, 16, 16, 'rx="1"') + r("ca-awning", -12, -19, 24, 3);
  if (l >= 3) s += r("ca-dark", x + 8, -h - 16, 14, 12, 'rx="2"') + `<path class="ca-line" d="M${x + 10} ${-h - 4}v-2M${x + 20} ${-h - 4}v-2"/>`;
  if (l >= 6) s += `<path class="ca-line" d="M${x + w - 14} ${-h - 4}v-18m-6 4h12m-10 4h8"/>`;
  return { svg: s, h: h + 24, w: w + 10 };
}
function hotel(l) {
  const w = 96, x = -w / 2, floors = 2 + l, fh = 15, h = 26 + floors * fh, ch = h + 16;
  let s = r("ca-wall", x, -h, w, h, 'rx="2"') + r("ca-wall b", -20, -ch, 40, ch, 'rx="2"');
  s += windows(x + 3, -h + 3, 26, floors * fh - 4, 2, floors, 8, 9) + windows(20 + 1, -h + 3, 26, floors * fh - 4, 2, floors, 8, 9);
  s += windows(-18, -ch + 20, 36, floors * fh - 8, 2, floors, 9, 9);
  s += `<path class="ca-roof" d="M-24 ${-ch}L0 ${-ch - 16}L24 ${-ch}z"/>` + r("ca-roof", x - 3, -h - 4, 31, 5) + r("ca-roof", 20, -h - 4, 31, 5);
  s += `<text class="ca-neon" x="0" y="${-ch + 13}" text-anchor="middle">HÔTEL</text>`;
  s += r("ca-glass", -13, -22, 26, 22, 'rx="1"') + `<path class="ca-line" d="M0 -22v22"/><path class="ca-awning" d="M-24 -24h48l-5 -7h-38z"/>` + r("ca-carpet", -9, -1.5, 18, 3);
  const stars = Math.min(5, 1 + Math.floor(l / 2));
  s += `<text class="ca-stars" x="0" y="-34" text-anchor="middle">${"★".repeat(stars)}</text>`;
  if (l >= 6) s += `<path class="ca-line" d="M0 ${-ch - 16}v-16"/><path class="ca-flag" d="M0 ${-ch - 32}h12l-3 4l3 4h-12z"/>`;
  return { svg: s, h: ch + (l >= 6 ? 36 : 20), w };
}
function usine(l) {
  const w = 128, x = -w / 2, h = 46 + l * 3, teeth = 4, tw = (w - 34) / teeth;
  let s = r("ca-wall", x, -h, w, h);
  for (let i = 0; i < teeth; i++) s += `<path class="ca-roof" d="M${x + i * tw} ${-h}l${tw} ${-16}v16z"/><path class="ca-glass" d="M${x + i * tw + tw - 3} ${-h - 13}v11h-12z"/>`;
  const stacks = 1 + Math.floor(l / 4);
  for (let i = 0; i < stacks; i++) {
    const sx = x + w - 14 - i * 16, sh = h + 34 + l * 2 - i * 8;
    s += r("ca-side", sx - 5, -sh, 10, sh) + r("ca-awning", sx - 6, -sh, 12, 4) + r("ca-awning", sx - 5, -sh + 10, 10, 3) + smoke(sx, -sh - 4, 3);
  }
  s += r("ca-door", x + 8, -30, 34, 30, 'rx="1"') + `<path class="ca-line thin" d="M${x + 8} -22h34M${x + 8} -14h34M${x + 8} -6h34"/>`;
  s += windows(x + 48, -h + 6, 42, Math.max(12, h - 16), 4, Math.max(1, Math.floor((h - 14) / 16)), 7, 8);
  if (l >= 3) s += r("ca-dark", x - 18, -32, 16, 32, 'rx="8"') + `<path class="ca-line" d="M${x - 2} -22h8"/>`;
  if (l >= 7) s += r("ca-dark", x - 38, -26, 16, 26, 'rx="8"');
  return { svg: s, h: h + 50 + l * 2, w: w + (l >= 3 ? 36 : 0) };
}
function tour(l) {
  const w = 58, x = -w / 2, h = 80 + l * 20;
  let s = "";
  if (l >= 4) s += r("ca-wall b", x - 16, -h * 0.55, 18, h * 0.55, 'rx="1"') + r("ca-wall b", x + w - 2, -h * 0.42, 18, h * 0.42, 'rx="1"') + windows(x - 15, -h * 0.55 + 4, 14, h * 0.55 - 10, 2, Math.floor(h / 28), 4, 8) + windows(x + w, -h * 0.42 + 4, 14, h * 0.42 - 10, 2, Math.floor(h / 36), 4, 8);
  s += r("ca-tower", x, -h, w, h, 'rx="2"');
  for (let y = -h + 8; y < -14; y += 11) {
    for (let c = 0; c < 5; c++) s += r("ca-win" + lit(c, Math.round(y / 11)), x + 4 + c * 10.4, y, 8, 7);
  }
  s += `<path class="ca-shine" d="M${x} ${-h}h14L${x} ${-h * 0.35}z"/>`;
  s += `<path class="ca-roof" d="M${x} ${-h}l8 -16h${w - 16}l8 16z"/>` + r("ca-neon-bar", x + 8, -h - 16, w - 16, 2.5);
  s += `<path class="ca-line" d="M0 ${-h - 16}v-26"/><circle class="ca-beacon" cx="0" cy="${-h - 42}" r="3"/>`;
  s += r("ca-glass", -12, -14, 24, 14) + r("ca-awning", -16, -17, 32, 3);
  return { svg: s, h: h + 48, w: w + (l >= 4 ? 32 : 0) };
}
const DRAW = { cafe, marche, immeuble, hotel, usine, tour };
export const drawBuilding = (id, level) => DRAW[id](Math.max(1, level));

// Vignette d'une parcelle : le bâtiment entier, posé sur son terrain.
export function plotArt(id, level) {
  if (!level)
    return '<svg class="city-art" viewBox="0 0 160 120" aria-hidden="true"><ellipse class="ca-lot" cx="80" cy="100" rx="62" ry="12"/><path class="ca-fence" d="M30 96v-22M55 96v-22M80 96v-22M105 96v-22M130 96v-22M26 80h108M26 90h108"/><path class="ca-plus" d="M80 36v24M68 48h24"/></svg>';
  const b = drawBuilding(id, level), vw = Math.max(170, b.w + 60), vh = Math.max(128, b.h + 22);
  return `<svg class="city-art" viewBox="${-vw / 2} ${-vh + 12} ${vw} ${vh}" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><ellipse class="ca-lot" cx="0" cy="2" rx="${vw / 2 - 8}" ry="9"/>${b.svg}</svg>`;
}

// Panorama complet : ciel, quartiers lointains, bâtiments, rue animée.
export function skylineSvg({ buildings, levels, name, rank, total, unlocked, fresh = -1 }) {
  const W = 1000, H = 430, G = 372, slot = W / buildings.length;
  const safe = String(name).replace(/[<&"]/g, "");
  let stars = "";
  for (let i = 0; i < 60; i++) stars += `<circle class="sky-star" cx="${(i * 131) % W}" cy="${(i * 67) % 210 + 6}" r="${i % 4 ? 0.9 : 1.6}" style="animation-delay:-${(i % 7) * 0.5}s"/>`;
  let clouds = "";
  for (let i = 0; i < 4; i++) clouds += `<g class="sky-cloud" style="animation-duration:${70 + i * 22}s;animation-delay:-${i * 31}s" transform="translate(0 ${50 + i * 38})"><ellipse cx="0" cy="0" rx="46" ry="9"/><ellipse cx="-18" cy="-6" rx="20" ry="9"/><ellipse cx="14" cy="-8" rx="24" ry="11"/></g>`;
  // Quartiers lointains : ils se densifient avec le nombre total de niveaux.
  const density = Math.min(1, 0.15 + total / 40);
  let far = "", mid = "";
  for (let i = 0; i < 42; i++) {
    const fh = (18 + ((i * 53) % 70)) * density + 8;
    far += r("sky-far", i * 24 - 4, G - 28 - fh, 20 + (i % 3) * 4, fh + 30);
  }
  for (let i = 0; i < 26; i++) {
    const mh = (26 + ((i * 89) % 96)) * density + 6, mx = i * 39 - 6, mw = 26 + (i % 4) * 5;
    mid += r("sky-mid", mx, G - 14 - mh, mw, mh + 16);
    for (let y = G - 10 - mh; y < G - 22; y += 9) for (let c = mx + 4; c < mx + mw - 5; c += 8) if ((c + y + i) % 4 < 1) mid += r("sky-mid-win", c, y, 3, 4);
  }
  const hills = `<path class="sky-hill" d="M0 ${G - 30}Q160 ${G - 110} 330 ${G - 46}T640 ${G - 60}T1000 ${G - 40}V${G}H0z"/>`;
  let parts = "", props = "";
  buildings.forEach((b, i) => {
    const cx = slot * i + slot / 2, lvl = levels[i];
    if (!lvl) {
      const open = unlocked[i];
      parts += `<g transform="translate(${cx} ${G})"><title>${b.name} · ${open ? "à construire" : "verrouillé"}</title><path class="ca-fence" d="M-52 0v-20M-26 0v-20M0 0v-20M26 0v-20M52 0v-20M-56 -14h112M-56 -6h112"/>${open ? `<path class="ca-line" d="M30 -20v-74h-58v10"/><path class="ca-line thin" d="M30 -84l-30 -10M-28 -84v14"/><rect class="ca-awning" x="-33" y="-70" width="10" height="8"/><rect class="sky-board" x="-40" y="-48" width="56" height="20" rx="3"/><text class="sky-board-t" x="-12" y="-34" text-anchor="middle">À BÂTIR</text>` : `<rect class="sky-board" x="-28" y="-46" width="56" height="20" rx="3"/><text class="sky-board-t" x="0" y="-32" text-anchor="middle">🔒 ${b.unlock} niv.</text>`}</g>`;
      return;
    }
    const art = drawBuilding(b.id, lvl);
    parts += `<g class="sky-b${i === fresh ? " is-new" : ""}" transform="translate(${cx} ${G})"><title>${b.name} · niveau ${lvl}</title><g class="sky-b-in">${art.svg}</g><g transform="translate(0 16)"><rect class="sky-tag" x="-26" y="-9" width="52" height="15" rx="7.5"/><text class="sky-tag-t" x="0" y="2" text-anchor="middle">NIV. ${lvl}</text></g></g>`;
  });
  for (let i = 0; i <= buildings.length; i++) {
    const x = slot * i;
    if (i > 0 && i < buildings.length) props += `<g transform="translate(${x} ${G})"><path class="ca-line" d="M0 0v-44q0 -8 8 -8"/><circle class="sky-lamp" cx="9" cy="-51" r="3"/><circle class="sky-lamp-glow" cx="9" cy="-51" r="15"/></g>`;
    if (total >= 2 + i * 2) props += `<g transform="translate(${x + (i % 2 ? 24 : -24)} ${G})"><rect class="sky-trunk" x="-2" y="-14" width="4" height="14"/><circle class="sky-tree" cx="0" cy="-24" r="13"/><circle class="sky-tree b" cx="-6" cy="-18" r="8"/></g>`;
  }
  let cars = "";
  const carCount = Math.min(6, Math.floor(total / 3));
  for (let i = 0; i < carCount; i++) {
    const back = i % 2;
    cars += `<g class="sky-car${back ? " back" : ""}" style="animation-duration:${11 + i * 3}s;animation-delay:-${i * 4.3}s"><g transform="translate(0 ${G + (back ? 26 : 40)})"><rect class="sky-car-body c${i % 4}" x="-15" y="-9" width="30" height="8" rx="3"/><rect class="sky-car-body c${i % 4}" x="-8" y="-15" width="16" height="8" rx="3"/><rect class="sky-car-win" x="-6" y="-13.5" width="12" height="4.5" rx="1.5"/><circle class="sky-wheel" cx="-9" cy="-1" r="3"/><circle class="sky-wheel" cx="9" cy="-1" r="3"/><rect class="sky-head" x="13" y="-7" width="3" height="2.5"/></g></g>`;
  }
  let walkers = "";
  for (let i = 0; i < Math.min(18, total); i++) walkers += `<g class="sky-walker${i % 2 ? " back" : ""}" style="animation-duration:${26 + (i % 5) * 6}s;animation-delay:-${i * 3.7}s"><g transform="translate(0 ${G + 8})"><circle cx="0" cy="-9" r="2.2"/><rect x="-1.6" y="-7" width="3.2" height="7" rx="1.5"/></g></g>`;
  let dashes = "";
  for (let x = 10; x < W; x += 46) dashes += r("sky-dash", x, G + 31, 22, 2);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${safe}, ${rank}, ${total} niveaux de bâtiments"><defs><linearGradient id="sky-grad" x1="0" y1="0" x2="0" y2="1"><stop class="sky-g0" offset="0"/><stop class="sky-g1" offset=".62"/><stop class="sky-g2" offset="1"/></linearGradient><radialGradient id="sky-moon-g"><stop class="sky-mg0" offset="0"/><stop class="sky-mg1" offset="1"/></radialGradient></defs><rect fill="url(#sky-grad)" width="${W}" height="${H}"/>${stars}<circle fill="url(#sky-moon-g)" cx="${W - 110}" cy="78" r="90"/><circle class="sky-moon" cx="${W - 110}" cy="78" r="26"/><circle class="sky-crater" cx="${W - 118}" cy="70" r="5"/><circle class="sky-crater" cx="${W - 100}" cy="88" r="3.5"/>${clouds}${far}${hills}${mid}<rect class="sky-haze" y="${G - 70}" width="${W}" height="70"/>${parts}${props}<rect class="sky-ground" y="${G}" width="${W}" height="${H - G}"/><rect class="sky-walk" y="${G}" width="${W}" height="12"/><rect class="sky-road" y="${G + 14}" width="${W}" height="36"/>${dashes}${walkers}${cars}<text class="sky-title" x="24" y="40">${safe}</text><text class="sky-sub" x="24" y="62">${rank.toUpperCase()} · ${total} NIVEAU${total > 1 ? "X" : ""}</text></svg>`;
}
