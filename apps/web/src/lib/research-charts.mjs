// SVG charts for the research pages. Pure functions -> SVG strings, used inline by the
// pages and by scripts/research/export-images.mjs for the PNG downloads, so the page and
// the PNG are the same drawing. Two widths: 'wide' (desktop column) and 'narrow' (phones,
// drawn at 340 units so 14px text stays >= 14px on a 390px screen).

export const C = {
  bg: '#FFFFFF', ink: '#1A1612', sub: '#574F46', faint: '#787066', grid: '#E9E2D7',
  accent: '#FF7A3D', deep: '#C8451C', soft: '#FFD2BA', neutral: '#BDB3A6', neutral2: '#8C8378',
};
const FD = "'Big Shoulders Display', Inter, system-ui, sans-serif";
const FB = "Inter, system-ui, -apple-system, sans-serif";
const FS = 14; // minimum text size everywhere

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function wrap(text, maxChars) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > maxChars && line) { lines.push(line); line = w; }
    else line = (line + ' ' + w).trim();
  }
  if (line) lines.push(line);
  return lines;
}

const W = (v) => (v === 'narrow' ? 340 : 760);
const PAD = (v) => (v === 'narrow' ? 14 : 24);

// Title, optional subtitle; returns { svg, h }
function header(o, v) {
  const w = W(v), p = PAD(v);
  const tSize = v === 'narrow' ? 21 : 26;
  const tl = wrap(o.title, Math.floor((w - 2 * p) / (tSize * 0.46)));
  let y = p + tSize;
  let s = tl.map((l, i) => `<text x="${p}" y="${y + i * (tSize + 4)}" font-family="${FD}" font-weight="700" font-size="${tSize}" fill="${C.ink}">${esc(l)}</text>`).join('');
  y += (tl.length - 1) * (tSize + 4);
  if (o.subtitle) {
    const sl = wrap(o.subtitle, Math.floor((w - 2 * p) / (FS * 0.53)));
    y += 8;
    s += sl.map((l, i) => `<text x="${p}" y="${y + FS + i * (FS + 5)}" font-family="${FB}" font-size="${FS}" fill="${C.sub}">${esc(l)}</text>`).join('');
    y += FS + (sl.length - 1) * (FS + 5);
  }
  return { svg: s, h: y + 18 };
}
function footer(o, v, y0) {
  const w = W(v), p = PAD(v);
  const sl = wrap(`Source: ${o.source}`, Math.floor((w - 2 * p) / (FS * 0.53)));
  let s = `<line x1="${p}" x2="${w - p}" y1="${y0 + 6}" y2="${y0 + 6}" stroke="${C.grid}"/>`;
  s += sl.map((l, i) => `<text x="${p}" y="${y0 + 28 + i * (FS + 5)}" font-family="${FB}" font-size="${FS}" fill="${C.faint}">${esc(l)}</text>`).join('');
  const yb = y0 + 28 + sl.length * (FS + 5);
  s += `<text x="${p}" y="${yb + 2}" font-family="${FD}" font-weight="700" font-size="16" fill="${C.deep}">nishaana.com</text>`;
  return { svg: s, h: yb + p };
}
function frame(o, v, inner, h) {
  const w = W(v);
  const id = `${o.id || 'c'}-${v}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="${id}-t ${id}-d" class="rc-svg rc-${v}"><title id="${id}-t">${esc(o.title)}</title><desc id="${id}-d">${esc(o.alt)}</desc><rect width="${w}" height="${h}" rx="14" fill="${C.bg}"/>${inner}</svg>`;
}
const T = (x, y, txt, a = {}) => `<text x="${x}" y="${y}" font-family="${a.fd ? FD : FB}" font-size="${a.size || FS}" font-weight="${a.weight || 400}" fill="${a.fill || C.ink}"${a.anchor ? ` text-anchor="${a.anchor}"` : ''}>${esc(txt)}</text>`;

// ---------------------------------------------------------------- horizontal bars
// items: [{ label, short?, value, hl?, lo?, hi? }]; fmt(value) -> string
export function hbar(o, v) {
  const w = W(v), p = PAD(v);
  const hd = header(o, v);
  const narrow = v === 'narrow';
  const labelW = narrow ? 0 : o.labelW || 190;
  const valW = o.valW || (narrow ? 64 : 80);
  const x0 = p + labelW;
  const bw = w - x0 - p - valW;
  const max = o.max ?? Math.max(...o.items.map((d) => d.hi ?? d.value));
  const rowH = narrow ? 44 : o.rowH || 30;
  const barH = narrow ? 14 : Math.min(18, rowH - 10);
  let y = hd.h;
  let s = hd.svg;
  for (const d of o.items) {
    const len = Math.max(1, (d.value / max) * bw);
    const fill = d.hl ? C.accent : d.muted ? C.neutral : (o.color || C.neutral2);
    const lab = narrow ? d.short || d.label : d.label;
    if (narrow) {
      s += T(p, y + 15, lab, { weight: d.hl ? 700 : 500, fill: C.ink });
      const by = y + 22;
      s += `<rect x="${p}" y="${by}" width="${len.toFixed(1)}" height="${barH}" rx="3" fill="${fill}"/>`;
      if (d.lo != null) s += `<line x1="${p + (d.lo / max) * bw}" x2="${p + (d.hi / max) * bw}" y1="${by + barH / 2}" y2="${by + barH / 2}" stroke="${C.ink}" stroke-width="1.5"/>`;
      s += T(w - p, by + barH - 1, o.fmt(d.value), { anchor: 'end', weight: 700, fill: d.hl ? C.deep : C.ink });
    } else {
      const by = y + (rowH - barH) / 2;
      s += T(x0 - 12, by + barH - 3, lab, { anchor: 'end', weight: d.hl ? 700 : 500, fill: C.ink });
      s += `<rect x="${x0}" y="${by}" width="${len.toFixed(1)}" height="${barH}" rx="3" fill="${fill}"/>`;
      if (d.lo != null) {
        const a = x0 + (d.lo / max) * bw, b = x0 + (d.hi / max) * bw, cy = by + barH / 2;
        s += `<line x1="${a}" x2="${b}" y1="${cy}" y2="${cy}" stroke="${C.ink}" stroke-width="1.5"/><line x1="${a}" x2="${a}" y1="${cy - 5}" y2="${cy + 5}" stroke="${C.ink}" stroke-width="1.5"/><line x1="${b}" x2="${b}" y1="${cy - 5}" y2="${cy + 5}" stroke="${C.ink}" stroke-width="1.5"/>`;
      }
      const vx = d.hi != null ? x0 + (d.hi / max) * bw + 8 : x0 + len + 8;
      s += T(vx, by + barH - 3, o.fmt(d.value), { weight: 700, fill: d.hl ? C.deep : C.ink });
    }
    y += rowH;
  }
  if (o.note) {
    const nl = wrap(o.note, Math.floor((w - 2 * p) / (FS * 0.53)));
    s += nl.map((l, i) => T(p, y + 18 + i * (FS + 5), l, { fill: C.sub })).join('');
    y += 8 + nl.length * (FS + 5);
  }
  const ft = footer(o, v, y + 4);
  return frame(o, v, s + ft.svg, ft.h);
}

// --------------------------------------------------------------- columns with CI
// items: [{ label, value, lo?, hi?, hl? }] — wide only (narrow uses hbar)
export function columns(o, v) {
  if (v === 'narrow') return hbar({ ...o, items: o.items.map((d) => ({ ...d, short: d.label })) }, v);
  const w = W(v), p = PAD(v);
  const hd = header(o, v);
  const ch = 300, top = hd.h + 26, x0 = p + 56, cw = w - x0 - p;
  const max = o.max ?? Math.max(...o.items.map((d) => d.hi ?? d.value));
  const step = cw / o.items.length, bw = step * 0.62;
  let s = hd.svg;
  for (const t of o.ticks) {
    const y = top + ch - (t / max) * ch;
    s += `<line x1="${x0}" x2="${w - p}" y1="${y}" y2="${y}" stroke="${C.grid}"/>` + T(x0 - 8, y + 5, o.tickFmt(t), { anchor: 'end', fill: C.faint });
  }
  o.items.forEach((d, i) => {
    const x = x0 + i * step + (step - bw) / 2;
    const y = top + ch - (d.value / max) * ch;
    s += `<rect x="${x}" y="${y}" width="${bw}" height="${top + ch - y}" rx="3" fill="${d.hl ? C.accent : C.neutral}"/>`;
    if (d.lo != null) {
      const yl = top + ch - (d.lo / max) * ch, yh = top + ch - (d.hi / max) * ch, cx = x + bw / 2;
      s += `<line x1="${cx}" x2="${cx}" y1="${yh}" y2="${yl}" stroke="${C.ink}" stroke-width="1.5"/><line x1="${cx - 6}" x2="${cx + 6}" y1="${yh}" y2="${yh}" stroke="${C.ink}" stroke-width="1.5"/><line x1="${cx - 6}" x2="${cx + 6}" y1="${yl}" y2="${yl}" stroke="${C.ink}" stroke-width="1.5"/>`;
    }
    s += T(x + bw / 2, top + ch + 22, d.label, { anchor: 'middle', fill: C.sub, weight: d.hl ? 700 : 400 });
    if (d.top) s += T(x + bw / 2, (d.hi != null ? top + ch - (d.hi / max) * ch : y) - 8, d.top, { anchor: 'middle', weight: 700, fill: C.deep });
  });
  let y = top + ch + 30;
  if (o.note) {
    const nl = wrap(o.note, Math.floor((w - 2 * p) / (FS * 0.53)));
    s += nl.map((l, i) => T(p, y + 18 + i * (FS + 5), l, { fill: C.sub })).join('');
    y += 8 + nl.length * (FS + 5);
  }
  const ft = footer(o, v, y);
  return frame(o, v, s + ft.svg, ft.h);
}

// ----------------------------------------------------------------------- lines
// series: [{ name, color, width?, dash?, points:[{x,y}], dashFrom?, label? }]
export function line(o, v) {
  const w = W(v), p = PAD(v);
  const narrow = v === 'narrow';
  const hd = header(o, v);
  let s = hd.svg;
  // legend
  let ly = hd.h + 4, lx = p;
  const legendItems = [...o.series, ...(o.segLegend ? [o.segLegend] : [])];
  if (legendItems.length > 1) {
    for (const sr of legendItems) {
      const lw = 30 + sr.name.length * 7.4;
      if (lx + lw > w - p) { lx = p; ly += 24; }
      s += `<line x1="${lx}" x2="${lx + 18}" y1="${ly}" y2="${ly}" stroke="${sr.color}" stroke-width="${sr.width || 3}"${sr.dash ? ` stroke-dasharray="${sr.dash}"` : ''}/>` + T(lx + 24, ly + 5, sr.name, { fill: C.sub });
      lx += lw + 10;
    }
    ly += 24;
  }
  const top = ly + 10, ch = narrow ? 230 : 300;
  const x0 = p + 44, rightPad = o.endLabels ? (narrow ? 96 : 100) : 16;
  const cw = w - x0 - p - rightPad;
  const xs = o.series.flatMap((sr) => sr.points.map((d) => d.x));
  const xmin = o.xmin ?? Math.min(...xs), xmax = o.xmax ?? Math.max(...xs);
  const ymax = o.ymax, ymin = o.ymin ?? 0;
  const X = (x) => x0 + ((x - xmin) / (xmax - xmin)) * cw;
  const Y = (y) => top + ch - ((y - ymin) / (ymax - ymin)) * ch;
  for (const t of o.yTicks) s += `<line x1="${x0}" x2="${x0 + cw}" y1="${Y(t)}" y2="${Y(t)}" stroke="${C.grid}"/>` + T(x0 - 8, Y(t) + 5, o.yFmt(t), { anchor: 'end', fill: C.faint });
  const xt = narrow && o.xTicksNarrow ? o.xTicksNarrow : o.xTicks;
  for (const t of xt) s += T(X(t), top + ch + 22, o.xFmt ? o.xFmt(t, v) : t, { anchor: 'middle', fill: C.sub });
  for (const b of o.bands || []) s += `<rect x="${X(b.from)}" y="${top}" width="${X(b.to) - X(b.from)}" height="${ch}" fill="${C.soft}" opacity=".35"/>` + T(X(b.from) + 4, top + 16, b.label, { fill: C.sub });
  for (const a of o.annotations || []) {
    s += `<line x1="${X(a.x)}" x2="${X(a.x)}" y1="${top}" y2="${top + ch}" stroke="${C.faint}" stroke-dasharray="3 4"/>`;
    if (narrow && a.hideNarrow) continue;
    const al = wrap(a.text, narrow ? 14 : 22);
    const ax = a.side === 'left' ? X(a.x) - 6 : X(a.x) + 6;
    s += al.map((l, i) => T(ax, top + 16 + ((narrow ? a.dyNarrow : a.dy) ?? a.dy ?? 0) + i * (FS + 4), l, { fill: C.sub, anchor: a.side === 'left' ? 'end' : undefined })).join('');
  }
  for (const g of o.segments || []) s += `<line x1="${X(g.from)}" x2="${X(g.to)}" y1="${Y(g.y)}" y2="${Y(g.y)}" stroke="${o.segLegend?.color || C.deep}" stroke-width="5" stroke-linecap="round" opacity=".6"/>`;
  const ends = [];
  for (const sr of o.series) {
    const pts = sr.points.filter((d) => d.y != null);
    const segs = [];
    if (sr.dashFrom != null) {
      segs.push({ pts: pts.filter((d) => d.x <= sr.dashFrom), dash: sr.dash });
      segs.push({ pts: pts.filter((d) => d.x >= sr.dashFrom), dash: '7 6' });
    } else segs.push({ pts, dash: sr.dash });
    for (const g of segs) if (g.pts.length > 1) s += `<polyline fill="none" stroke="${sr.color}" stroke-width="${sr.width || 3}" stroke-linejoin="round" stroke-linecap="round"${g.dash ? ` stroke-dasharray="${g.dash}"` : ''} points="${g.pts.map((d) => `${X(d.x).toFixed(1)},${Y(d.y).toFixed(1)}`).join(' ')}"/>`;
    if (sr.dots !== false) for (const d of pts) s += `<circle cx="${X(d.x)}" cy="${Y(d.y)}" r="${d.big ? 6 : 3.5}" fill="${d.big ? C.deep : sr.color}" stroke="#fff" stroke-width="1.5"/>`;
    for (const d of pts.filter((q) => q.label)) {
      const ll = wrap(d.label, narrow ? 12 : 18);
      ll.forEach((l, i) => { s += T(X(d.x) + (d.lx || 0), Y(d.y) + (d.ly ?? -14) + i * (FS + 3), l, { anchor: d.anchor || 'middle', weight: 700, fill: C.deep }); });
    }
    const last = pts[pts.length - 1];
    if (o.endLabels) ends.push({ y: Y(last.y), text: o.endFmt ? o.endFmt(sr, last) : sr.name, color: sr.color, x: X(last.x) });
  }
  ends.sort((a, b) => a.y - b.y);
  for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 18) ends[i].y = ends[i - 1].y + 18;
  for (const e of ends) s += T(e.x + 10, e.y + 5, e.text, { weight: 700, fill: e.color === C.accent ? C.deep : C.sub });
  let y = top + ch + 30;
  if (o.note) {
    const nl = wrap(o.note, Math.floor((w - 2 * p) / (FS * 0.53)));
    s += nl.map((l, i) => T(p, y + 18 + i * (FS + 5), l, { fill: C.sub })).join('');
    y += 8 + nl.length * (FS + 5);
  }
  const ft = footer(o, v, y);
  return frame(o, v, s + ft.svg, ft.h);
}

// -------------------------------------------------------------------- dumbbell
// items: [{ label, short, a, b, hl? }] — a = first value, b = second value
export function dumbbell(o, v) {
  const w = W(v), p = PAD(v);
  const narrow = v === 'narrow';
  const hd = header(o, v);
  let s = hd.svg;
  let y = hd.h + 4;
  s += `<circle cx="${p + 6}" cy="${y}" r="6" fill="${o.aColor || C.neutral2}"/>` + T(p + 18, y + 5, o.aName, { fill: C.sub });
  const off = p + 40 + o.aName.length * 9;
  s += `<circle cx="${off}" cy="${y}" r="6" fill="${o.bColor || C.accent}"/>` + T(off + 12, y + 5, o.bName, { fill: C.sub });
  y += 22;
  const labelW = narrow ? 40 : 150, valW = narrow ? 52 : 70;
  const x0 = p + labelW, cw = w - x0 - p - valW;
  const X = (val) => x0 + ((val - o.min) / (o.max - o.min)) * cw;
  for (const t of o.ticks) s += `<line x1="${X(t)}" x2="${X(t)}" y1="${y}" y2="${y + o.items.length * (narrow ? 24 : 22) + 6}" stroke="${C.grid}"/>` + T(X(t), y + o.items.length * (narrow ? 24 : 22) + 26, o.tickFmt(t), { anchor: 'middle', fill: C.faint });
  y += 8;
  const rh = narrow ? 24 : 22;
  for (const d of o.items) {
    const cy = y + rh / 2;
    s += T(x0 - 10, cy + 5, narrow ? d.short : d.label, { anchor: 'end', weight: d.hl ? 700 : 500, fill: C.ink });
    s += `<line x1="${X(d.a)}" x2="${X(d.b)}" y1="${cy}" y2="${cy}" stroke="${C.neutral}" stroke-width="3"/>`;
    s += `<circle cx="${X(d.a)}" cy="${cy}" r="5.5" fill="${o.aColor || C.neutral2}"/><circle cx="${X(d.b)}" cy="${cy}" r="5.5" fill="${o.bColor || C.accent}"/>`;
    s += T(w - p, cy + 5, o.valFmt(d), { anchor: 'end', weight: 700, fill: d.hl ? C.deep : C.ink });
    y += rh;
  }
  y += 34;
  if (o.note) {
    const nl = wrap(o.note, Math.floor((w - 2 * p) / (FS * 0.53)));
    s += nl.map((l, i) => T(p, y + 12 + i * (FS + 5), l, { fill: C.sub })).join('');
    y += nl.length * (FS + 5);
  }
  const ft = footer(o, v, y);
  return frame(o, v, s + ft.svg, ft.h);
}

// ---------------------------------------------------------------- US tile map
const GRID = {
  AK: [0, 0], ME: [11, 0], VT: [10, 1], NH: [11, 1],
  WA: [1, 2], ID: [2, 2], MT: [3, 2], ND: [4, 2], MN: [5, 2], IL: [6, 2], WI: [7, 2], MI: [8, 2], NY: [9, 2], RI: [10, 2], MA: [11, 2],
  OR: [1, 3], NV: [2, 3], WY: [3, 3], SD: [4, 3], IA: [5, 3], IN: [6, 3], OH: [7, 3], PA: [8, 3], NJ: [9, 3], CT: [10, 3],
  CA: [1, 4], UT: [2, 4], CO: [3, 4], NE: [4, 4], MO: [5, 4], KY: [6, 4], WV: [7, 4], VA: [8, 4], MD: [9, 4], DE: [10, 4],
  AZ: [2, 5], NM: [3, 5], KS: [4, 5], AR: [5, 5], TN: [6, 5], NC: [7, 5], SC: [8, 5], DC: [9, 5],
  OK: [4, 6], LA: [5, 6], MS: [6, 6], AL: [7, 6], GA: [8, 6],
  HI: [0, 7], TX: [4, 7], FL: [9, 7],
};
function ramp(t) {
  // light peach -> ember, in the site's orange family
  const a = [255, 236, 224], b = [200, 69, 28];
  const c = a.map((x, i) => Math.round(x + (b[i] - x) * t));
  return `rgb(${c.join(',')})`;
}
// tiles: { [loc]: value|null }. Wide only; narrow falls back to a ranked hbar.
export function tilemap(o, v) {
  if (v === 'narrow') return hbar({ ...o, subtitle: o.fallbackSubtitle || o.subtitle, note: o.fallbackNote, items: o.fallback, max: o.fallbackMax }, v);
  const w = W(v), p = PAD(v);
  const hd = header(o, v);
  let s = hd.svg;
  const size = Math.floor((w - 2 * p) / 12) - 2, gap = 2;
  const top = hd.h + 6;
  s += `<defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#F4EFE8"/><line x1="0" y1="0" x2="0" y2="8" stroke="${C.neutral}" stroke-width="3"/></pattern></defs>`;
  for (const [loc, [cx, cy]] of Object.entries(GRID)) {
    const val = o.tiles[loc];
    const x = p + cx * (size + gap), y = top + cy * (size + gap);
    const has = val != null;
    const t = has ? (val - o.min) / (o.max - o.min) : 0;
    const dark = has && t > 0.55;
    s += `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="6" fill="${has ? ramp(t) : 'url(#hatch)'}"${o.hl?.includes(loc) ? ` stroke="${C.ink}" stroke-width="2.5"` : ''}/>`;
    s += T(x + size / 2, y + size / 2 - 2, loc, { anchor: 'middle', weight: 700, fill: dark ? '#fff' : C.ink, size: 15 });
    s += T(x + size / 2, y + size / 2 + 16, has ? o.fmt(val) : 'n/a', { anchor: 'middle', fill: dark ? '#fff' : C.sub, size: 14 });
  }
  let y = top + 8 * (size + gap) + 14;
  // legend ramp
  const lw = 260;
  s += `<defs><linearGradient id="rampg"><stop offset="0" stop-color="${ramp(0)}"/><stop offset="1" stop-color="${ramp(1)}"/></linearGradient></defs>`;
  s += `<rect x="${p}" y="${y}" width="${lw}" height="12" rx="3" fill="url(#rampg)"/>` + T(p, y + 32, o.fmt(o.min), { fill: C.sub }) + T(p + lw, y + 32, o.fmt(o.max), { anchor: 'end', fill: C.sub });
  s += `<rect x="${p + lw + 30}" y="${y - 2}" width="16" height="16" rx="3" fill="url(#hatch)"/>` + T(p + lw + 54, y + 11, o.naLabel, { fill: C.sub });
  y += 44;
  if (o.note) {
    const nl = wrap(o.note, Math.floor((w - 2 * p) / (FS * 0.53)));
    s += nl.map((l, i) => T(p, y + 12 + i * (FS + 5), l, { fill: C.sub })).join('');
    y += nl.length * (FS + 5);
  }
  const ft = footer(o, v, y);
  return frame(o, v, s + ft.svg, ft.h);
}

// ------------------------------------------------------------------- slope chart
// items: [{ label, a, b, hl? }]
export function slope(o, v) {
  const w = W(v), p = PAD(v);
  const narrow = v === 'narrow';
  const hd = header(o, v);
  let s = hd.svg;
  const top = hd.h + 34, ch = narrow ? 300 : 320;
  const xa = p + (narrow ? 44 : 150), xb = narrow ? w - p - 130 : w - p - 260;
  const Y = (val) => top + ch - (val / o.max) * ch;
  s += T(xa, top - 16, o.aLabel, { anchor: 'middle', weight: 700, fill: C.sub }) + T(xb, top - 16, o.bLabel, { anchor: 'middle', weight: 700, fill: C.sub });
  s += `<line x1="${xa}" x2="${xa}" y1="${top}" y2="${top + ch}" stroke="${C.grid}"/><line x1="${xb}" x2="${xb}" y1="${top}" y2="${top + ch}" stroke="${C.grid}"/>`;
  const spread = (arr) => { arr.sort((a, b) => a.y - b.y); for (let i = 1; i < arr.length; i++) if (arr[i].y - arr[i - 1].y < 19) arr[i].y = arr[i - 1].y + 19; return arr; };
  const left = spread(o.items.map((d) => ({ y: Y(d.a) + 5, d })));
  const right = spread(o.items.map((d) => ({ y: Y(d.b) + 5, d })));
  for (const d of o.items) {
    const col = d.color || (d.hl ? C.accent : C.neutral);
    s += `<line x1="${xa}" x2="${xb}" y1="${Y(d.a)}" y2="${Y(d.b)}" stroke="${col}" stroke-width="${d.hl ? 4 : 2.5}"/><circle cx="${xa}" cy="${Y(d.a)}" r="5" fill="${col}"/><circle cx="${xb}" cy="${Y(d.b)}" r="5" fill="${col}"/>`;
  }
  for (const l of left) s += T(xa - 10, l.y, narrow ? o.fmt(l.d.a) : `${l.d.label} ${o.fmt(l.d.a)}`, { anchor: 'end', weight: l.d.hl ? 700 : 500, fill: l.d.hl ? C.deep : C.ink });
  for (const r of right) s += T(xb + 10, r.y, `${o.fmt(r.d.b)} ${narrow ? r.d.short || r.d.label : r.d.label}`, { weight: r.d.hl ? 700 : 500, fill: r.d.hl ? C.deep : C.ink });
  let y = top + ch + 24;
  if (o.note) {
    const nl = wrap(o.note, Math.floor((w - 2 * p) / (FS * 0.53)));
    s += nl.map((l, i) => T(p, y + 12 + i * (FS + 5), l, { fill: C.sub })).join('');
    y += nl.length * (FS + 5);
  }
  const ft = footer(o, v, y);
  return frame(o, v, s + ft.svg, ft.h);
}

// ------------------------------------------------------------ grouped bars
// groups: [{ label, bars: [{ name, value, color }] }]
export function grouped(o, v) {
  const w = W(v), p = PAD(v);
  const narrow = v === 'narrow';
  const hd = header(o, v);
  let s = hd.svg;
  let y = hd.h + 4, lx = p;
  for (const b of o.legend) {
    s += `<rect x="${lx}" y="${y - 7}" width="14" height="14" rx="3" fill="${b.color}"/>` + T(lx + 20, y + 5, b.name, { fill: C.sub });
    lx += 34 + b.name.length * 7.6;
  }
  y += 22;
  const labelW = narrow ? 0 : 120, valW = 70;
  const x0 = p + labelW, bw = w - x0 - p - valW;
  const barH = 16;
  for (const g of o.groups) {
    if (narrow) { s += T(p, y + 15, g.label, { weight: 700 }); y += 22; }
    else s += T(x0 - 12, y + g.bars.length * (barH + 6) / 2 + 3, g.label, { anchor: 'end', weight: 700 });
    for (const b of g.bars) {
      const len = Math.max(1, (b.value / o.max) * bw);
      s += `<rect x="${x0}" y="${y}" width="${len}" height="${barH}" rx="3" fill="${b.color}"/>` + T(x0 + len + 8, y + barH - 2, o.fmt(b.value), { weight: 700, fill: b.color === C.accent ? C.deep : C.ink });
      y += barH + 6;
    }
    y += 14;
  }
  if (o.note) {
    const nl = wrap(o.note, Math.floor((w - 2 * p) / (FS * 0.53)));
    s += nl.map((l, i) => T(p, y + 12 + i * (FS + 5), l, { fill: C.sub })).join('');
    y += nl.length * (FS + 5);
  }
  const ft = footer(o, v, y);
  return frame(o, v, s + ft.svg, ft.h);
}

// ---------------------------------------------------- 100% stacked single bar
// parts: [{ label, value, color }]
export function stacked(o, v) {
  const w = W(v), p = PAD(v);
  const hd = header(o, v);
  let s = hd.svg;
  let y = hd.h + 8;
  const bw = w - 2 * p, total = o.parts.reduce((a, b) => a + b.value, 0);
  let x = p;
  for (const part of o.parts) {
    const len = (part.value / total) * bw;
    s += `<rect x="${x}" y="${y}" width="${len}" height="46" fill="${part.color}"/>`;
    if (len > 70) s += T(x + 10, y + 29, o.fmt(part.value), { weight: 700, size: 16, fill: part.color === C.accent || part.color === C.deep ? '#fff' : C.ink });
    x += len;
  }
  y += 70;
  for (const part of o.parts) {
    s += `<rect x="${p}" y="${y - 12}" width="14" height="14" rx="3" fill="${part.color}"/>`;
    const ll = wrap(`${o.fmt(part.value)} ${part.label}`, Math.floor((bw - 24) / (FS * 0.53)));
    ll.forEach((l, i) => { s += T(p + 22, y + i * (FS + 5), l, { fill: C.ink, weight: i === 0 ? 600 : 400 }); });
    y += ll.length * (FS + 5) + 10;
  }
  if (o.note) {
    const nl = wrap(o.note, Math.floor((w - 2 * p) / (FS * 0.53)));
    s += nl.map((l, i) => T(p, y + 8 + i * (FS + 5), l, { fill: C.sub })).join('');
    y += nl.length * (FS + 5);
  }
  const ft = footer(o, v, y);
  return frame(o, v, s + ft.svg, ft.h);
}

export const draw = { hbar, columns, line, dumbbell, tilemap, slope, grouped, stacked };
