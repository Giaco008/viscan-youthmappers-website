{
'use strict';
/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const safeUrl = u => (typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u.trim())) ? u.trim() : '';
const okId = id => typeof id === 'string' && /^[A-Za-z0-9_\-.:~@+]{1,200}$/.test(id);
const arr = v => Array.isArray(v) ? v : (typeof v === 'string' && v.trim() ? v.split('\n').map(s => s.trim()).filter(Boolean) : []);
const paras = t => String(t || '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
const slug = t => (String(t || 'item').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'item') + '-' + Math.random().toString(36).slice(2, 6);
const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0); };
const toDate = v => { if (!v) return null; v = String(v); const d = new Date(/^\d{4}(-\d{2})?$/.test(v) ? (v.length === 4 ? v + '-01-01T00:00' : v + '-01T00:00') : v); return isNaN(d) ? null : d; };
const precision = v => /^\d{4}$/.test(String(v || '')) ? 'y' : /^\d{4}-\d{2}$/.test(String(v || '')) ? 'm' : 'd';
const fmtDate = (v, o = { day: 'numeric', month: 'short', year: 'numeric' }) => { const d = toDate(v); if (!d) return ''; const pr = precision(v); if (pr === 'y') return String(v); if (pr === 'm') return d.toLocaleDateString('en-PH', { month: o.month === 'long' ? 'long' : 'short', year: 'numeric' }); return d.toLocaleDateString('en-PH', o); };
const fmtTime = v => { const d = toDate(v); return d && /T\d/.test(v) ? d.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' }) : ''; };
const yearOf = v => { const m = String(v || '').match(/^(\d{4})/); return m ? m[1] : ''; };
const ayOf = v => { const d = toDate(v); if (!d) return ''; const y = d.getFullYear(), m = d.getMonth(); return m >= 6 ? `${y}–${y + 1}` : `${y - 1}–${y}`; };
const num = v => (v === '' || v == null || isNaN(+v)) ? null : +v;
const dms = (v, pos, neg) => { if (v == null) return ''; const a = Math.abs(v), d = Math.floor(a), m = Math.floor((a - d) * 60), s = Math.round(((a - d) * 60 - m) * 60); return `${d}°${String(m).padStart(2, '0')}′${String(s).padStart(2, '0')}″${v >= 0 ? pos : neg}`; };

/* ---------- vocab ---------- */
const CATS = ['Humanitarian Mapping', 'Community Mapping', 'Environmental Mapping', 'Disaster Risk Reduction', 'Research and Innovation', 'Geospatial Development'];
const PSTAT = ['Proposed', 'Ongoing', 'Completed', 'Paused'];
const ETYPES = ['Workshop', 'Training program', 'Mapping party', 'Conference', 'Community outreach', 'Mapping campaign', 'Organizational event'];
const NKINDS = ['Announcement', 'Project accomplishment', 'Research publication', 'Member achievement', 'Feature story', 'Geospatial insight'];
const GROUPS = [['adviser', 'Advisers and faculty coordinators'], ['executive', 'Executive committee'], ['officer', 'Officers'], ['committee', 'Committee heads'], ['member', 'Active members']];
const INTERESTS = ['OpenStreetMap editing', 'GIS analysis (QGIS)', 'Remote sensing', 'Field data collection', 'Disaster risk mapping', 'Web mapping and development', 'Cartography and design', 'Community outreach', 'Research'];
const YEARS = ['1st year', '2nd year', '3rd year', '4th year', '5th year', 'Graduate student'];
const STATKEYS = [['members', 'Active members'], ['projects', 'Mapping projects'], ['communities', 'Communities reached'], ['trainings', 'Training sessions conducted'], ['features', 'Mapped features']];
const AWLEVELS = ['Chapter award', 'University award', 'Member honour'];
const ROLES = { super: 'Super Administrator', website: 'Website Administrator', content: 'Content Editor' };
const PERMS = {
  content: ['overview', 'projects', 'events', 'news'],
  website: ['overview', 'projects', 'events', 'news', 'people', 'awards', 'terms', 'applications', 'messages', 'stats', 'site', 'merch'],
  super: ['overview', 'projects', 'events', 'news', 'people', 'awards', 'terms', 'applications', 'messages', 'stats', 'site', 'merch', 'pages', 'controls', 'roles']
};
/* page header backgrounds the Super Administrator can replace: [settings key, page, default image] */
const PAGES = [['heroImage', 'Home page (top banner)', '@images/hero.jpg'], ['bgAbout', 'About us', '@images/hero.jpg'], ['bgProjects', 'Projects', 'map'], ['bgEvents', 'Events', '@images/activity-5.jpg'], ['bgNews', 'News', '@images/activity-3.jpg'], ['bgAwards', 'Awards', '@images/fb-awards-2023.jpg'], ['bgPeople', 'Our people', '@images/activity-1.jpg'], ['bgJoin', 'Join us', '@images/activity-2.jpg'], ['bgMerch', 'Merch', '@images/activity-2.jpg'], ['bgContact', 'Contact', 'map']];
const POS = { top: '50% 15%', center: '50% 50%', bottom: '50% 85%' };
/* header background for a page: the officer-chosen photo if set, otherwise the default photo or map */
const pbg = (key, def) => { const id = S.set[key]; return srcOf(id) ? { img: id, pos: POS[S.set[key + 'Pos']] || POS.center } : def; };
const DEF = {
  heroHeadline: "We Don't Just Build Maps, We Build Mappers",
  heroSub: 'Empowering students through collaborative mapping, geospatial innovation, and community-centered action.',
  intro: 'Viscan YouthMappers is a university-based student organization dedicated to geospatial technology, collaborative and open-source mapping, and humanitarian action. We train students to create, analyze and share geographic data, and to put that data to work for the communities around us.',
  ctaTitle: 'Be Part of the Mapping Movement.',
  ctaText: 'Whatever your program, there is a place for you on the map. Learn the tools, join a mapping project, and help communities see themselves clearly.',
  university: 'Visayas State University', email: '', address: '', lat: null, lon: null,
  stats: {}, values: [], objectives: [], milestones: []
};
const DLAT = 10.7446, DLON = 124.7944; // fallback camera only; real location comes from Contact settings

/* ---------- state ---------- */
const S = { awards: [], terms: [], db: null, user: null, assets: null, me: null, level: 'public', role: null, status: 'loading', set: { ...DEF }, projects: [], events: [], news: [], people: [], apps: [], msgs: [], roles: {}, myApp: null, loaded: {}, f: { pcat: 'All', pstat: 'All', pq: '', etab: 'upcoming', etype: 'All', nkind: 'All' }, tab: 'overview' };
const NEED = ['settings', 'projects', 'events', 'news', 'people', 'awards', 'terms'];
const pub = list => list.filter(x => x.published !== false);
const loading = () => S.status === 'loading';

/* ---------- graphics ---------- */
function topoPaths(seed, rings, cx, cy, base, stepR) {
  let r = hash(seed); const rnd = () => ((r = Math.imul(r ^ (r >>> 15), 2246822519) >>> 0) / 4294967296);
  const a1 = rnd() * 6.28, a2 = rnd() * 6.28, a3 = rnd() * 6.28, out = [];
  for (let k = 0; k < rings; k++) {
    const R = base + k * stepR; let d = '';
    for (let i = 0; i <= 64; i++) {
      const t = i / 64 * Math.PI * 2;
      const rr = R * (1 + .13 * Math.sin(3 * t + a1 + k * .15) + .07 * Math.sin(5 * t + a2) + .04 * Math.sin(7 * t + a3 - k * .1));
      d += (i ? 'L' : 'M') + (cx + rr * Math.cos(t)).toFixed(1) + ' ' + (cy + rr * .78 * Math.sin(t)).toFixed(1);
    }
    out.push(d + 'Z');
  }
  return out;
}
function topoSVG(seed, cls = 'topo') {
  const p = topoPaths(seed, 11, 300, 210, 18, 22);
  return `<svg class="${cls}" viewBox="0 0 600 420" aria-hidden="true">${p.map((d, i) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${i % 4 === 3 ? 1.6 : .8}"/>`).join('')}</svg>`;
}
function ph(seed, label = '') {
  const h = hash(seed), cx = 60 + h % 280, cy = 50 + (h >> 8) % 160;
  const p = topoPaths(seed, 9, cx, cy, 10, 20);
  return `<svg class="ph" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(label || 'Placeholder map graphic')}"><rect width="400" height="260" fill="#0f3b28"/>${p.map((d, i) => `<path d="${d}" fill="none" stroke="${i === 5 ? '#f0651f' : '#7fb89a'}" stroke-opacity="${i === 5 ? .9 : .45}" stroke-width="${i % 4 === 3 ? 1.6 : .9}"/>`).join('')}<g stroke="#ffffff" stroke-opacity=".12">${[80, 160, 240, 320].map(x => `<line x1="${x}" y1="0" x2="${x}" y2="260"/>`).join('')}${[65, 130, 195].map(y => `<line x1="0" y1="${y}" x2="400" y2="${y}"/>`).join('')}</g></svg>`;
}
const SB = () => window.VYM_BACKEND === 'supabase';
const isRemote = id => { const base = (window.VYM_CONFIG && window.VYM_CONFIG.supabaseUrl || '').replace(/\/$/, ''); return !!base && typeof id === 'string' && id.startsWith(base + '/storage/v1/object/public/media/') && /^[A-Za-z0-9:/._-]+$/.test(id); };
const isLocal = id => typeof id === 'string' && /^@images\/[a-z0-9-]+\.(jpg|png)$/.test(id);
const srcOf = id => isLocal(id) ? id.slice(1) : isRemote(id) ? id : (!SB() && okId(id)) ? '/_blob/' + id : '';
const mini = (lat, lon, z = 16, alt = 'Map') => `<canvas class="ph mini" data-lat="${+lat}" data-lon="${+lon}" data-z="${z}" role="img" aria-label="${esc(alt)}"></canvas><svg class="ph-pin" viewBox="-14 -38 28 40" aria-hidden="true"><path d="M0 0 C-3 -8 -12 -13 -12 -22 a12 12 0 1 1 24 0 c0 9 -9 14 -12 22z" fill="#f0651f" stroke="#fff" stroke-width="2.5"/><circle cy="-22" r="4.5" fill="#fff"/></svg>`;
const img = (id, alt, seed, geo) => srcOf(id) ? `<img src="${esc(srcOf(id))}" alt="${esc(alt || '')}" loading="lazy" decoding="async">` : (geo && num(geo.lat) != null && num(geo.lon) != null) ? mini(geo.lat, geo.lon, 16, 'Map of ' + (alt || 'location')) : ph(seed || alt, alt);
function brandMark() {
  return `<img src="${esc(srcOf(S.set.logo) || 'images/logo-mark.jpg')}" alt="">`;
  const p = topoPaths('vym', 4, 17, 22, 4, 4.2);
  return `<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="3" fill="#155236"/>${p.map(d => `<path d="${d}" fill="none" stroke="#e7f2ec" stroke-width="1.3"/>`).join('')}<circle cx="28" cy="12" r="3.4" fill="#f0651f"/><path d="M28 12v9" stroke="#f0651f" stroke-width="1.6"/></svg>`;
}
const ICON = {
  tech: '<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="6" width="26" height="18" rx="1"/><path d="M4 18l7-6 6 5 5-4 8 6M12 29h10M17 24v5"/></svg>',
  com: '<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 31s10-9.4 10-17a10 10 0 1 0-20 0c0 7.6 10 17 10 17z"/><circle cx="17" cy="14" r="3.5"/></svg>',
  award: '<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="2"><circle cx="17" cy="13" r="8"/><path d="M12 19l-3 12 8-4 8 4-3-12"/><path d="M17 9l1.3 2.6 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4z" fill="currentColor" stroke="none"/></svg>',
  glob: '<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="2"><circle cx="17" cy="17" r="13"/><path d="M4 17h26M17 4c4 4 5.5 8.5 5.5 13S21 26 17 30c-4-4-5.5-8.5-5.5-13S13 8 17 4z"/></svg>'
};

/* hero contours (marching squares on value noise) */
function heroField(seed) {
  const H = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7 + seed * 17.3) * 43758.5453; return s - Math.floor(s); };
  const sm = t => t * t * (3 - 2 * t);
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = sm(x - i), fy = sm(y - j); const a = H(i, j), b = H(i + 1, j), c = H(i, j + 1), d = H(i + 1, j + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
  return (x, y) => { let v = 0, amp = 1, f = 1, n = 0; for (let o = 0; o < 4; o++) { v += vn(x * f, y * f) * amp; n += amp; amp *= .5; f *= 2.03; } return v / n; };
}
function drawHero(cv) {
  const W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
  const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const f = heroField(7), cell = W < 700 ? 8 : 10, cols = Math.ceil(W / cell) + 1, rows = Math.ceil(H / cell) + 1, sc = 1 / 260;
  const v = new Float32Array(cols * rows);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) v[j * cols + i] = f(i * cell * sc, j * cell * sc) + (i / cols) * .12;
  /* grid */
  g.strokeStyle = 'rgba(200,230,212,.07)'; g.lineWidth = 1;
  const gs = W < 700 ? 90 : 120;
  for (let x = gs; x < W; x += gs) { g.beginPath(); g.moveTo(x + .5, 0); g.lineTo(x + .5, H); g.stroke(); }
  for (let y = gs; y < H; y += gs) { g.beginPath(); g.moveTo(0, y + .5); g.lineTo(W, y + .5); g.stroke(); }
  const L = 16;
  for (let l = 1; l < L; l++) {
    const t = .28 + l * (.46 / L), idx = l % 4 === 0, hot = l === 9;
    g.beginPath();
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
      const a = v[j * cols + i], b = v[j * cols + i + 1], c = v[(j + 1) * cols + i + 1], d = v[(j + 1) * cols + i];
      const k = (a > t ? 8 : 0) | (b > t ? 4 : 0) | (c > t ? 2 : 0) | (d > t ? 1 : 0);
      if (k === 0 || k === 15) continue;
      const x = i * cell, y = j * cell, lp = (p, q) => (t - p) / (q - p);
      const T = [x + cell * lp(a, b), y], R = [x + cell, y + cell * lp(b, c)], B = [x + cell * lp(d, c), y + cell], Lf = [x, y + cell * lp(a, d)];
      const seg = (p, q) => { g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); };
      switch (k) { case 1: case 14: seg(Lf, B); break; case 2: case 13: seg(B, R); break; case 3: case 12: seg(Lf, R); break; case 4: case 11: seg(T, R); break; case 5: seg(Lf, T); seg(B, R); break; case 6: case 9: seg(T, B); break; case 7: case 8: seg(Lf, T); break; case 10: seg(T, R); seg(Lf, B); break; }
    }
    g.strokeStyle = hot ? 'rgba(240,101,31,.85)' : idx ? 'rgba(170,220,190,.55)' : 'rgba(127,184,154,.28)';
    g.lineWidth = hot ? 1.6 : idx ? 1.4 : .9; g.stroke();
  }
}

/* ---------- map: OpenStreetMap tiles bundled with the site (CSP blocks remote tile servers) ---------- */
const TILESET = new Set();
'10/865/478-483;10/866/478-483;10/867/478-483;10/868/478-483;13/6935/3849-3850;13/6936/3849-3850;14/13870/7699-7700;14/13871/7699-7700;14/13872/7699-7700;15/27741/15398-15401;15/27742/15398-15401;15/27743/15398-15401;15/27744/15398-15401;16/55483/30797-30803;16/55484/30797-30803;16/55485/30797-30803;16/55486/30797-30803;16/55487/30797-30803;16/55488/30797-30803;16/55489/30797-30803;17/110966/61595-61606;17/110967/61595-61606;17/110968/61595-61606;17/110969/61595-61606;17/110970/61595-61606;17/110971/61595-61606;17/110972/61595-61606;17/110973/61595-61606;17/110974/61595-61606;17/110975/61595-61606;17/110976/61595-61606;17/110977/61595-61606;17/110978/61595-61606;5/26/14-15;5/27/14-15;6/52/28-31;6/53/28-31;6/54/28-31;8/216/119-120;8/217/119-120;9/432/239-241;9/433/239-241;9/434/239-241'.split(';').forEach(p => { const [z, x, r] = p.split('/'); const [a, b] = r.split('-').map(Number); for (let y = a; y <= b; y++) TILESET.add(`${z}/${x}/${y}`); });
const LIVE = !!window.VYM_CONFIG;
const TS = 256, TMAX = LIVE ? 19 : 17;
const lon2x = (lon, Z) => (lon + 180) / 360 * TS * 2 ** Z;
const lat2y = (lat, Z) => { const s = Math.sin(Math.max(-85, Math.min(85, lat)) * Math.PI / 180); return (.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * TS * 2 ** Z; };
const x2lon = (x, Z) => x / (TS * 2 ** Z) * 360 - 180;
const y2lat = (y, Z) => { const n = Math.PI - 2 * Math.PI * y / (TS * 2 ** Z); return 180 / Math.PI * Math.atan(Math.sinh(n)); };
const TIMG = new Map(), REDRAW = new Set();
function tileImg(k) {
  let im = TIMG.get(k);
  if (!im) { im = new Image(); im.decoding = 'async'; im.onload = () => { im._ok = 1; for (const f of [...REDRAW]) f(); }; im.src = LIVE ? 'https://tile.openstreetmap.org/' + k + '.png' : 'tiles/' + k + '.png'; TIMG.set(k, im); }
  return im._ok ? im : null;
}
function drawTiles(g, W, H, cx, cy, Z) {
  g.fillStyle = '#e9efe9'; g.fillRect(0, 0, W, H);
  const tz = Math.max(0, Math.min(TMAX, Math.round(Z))), s = 2 ** (Z - tz), tsz = TS * s, x0 = cx - W / 2, y0 = cy - H / 2, n = 2 ** tz;
  g.imageSmoothingQuality = 'high';
  for (let tx = Math.floor(x0 / tsz); tx <= Math.floor((x0 + W) / tsz); tx++) for (let ty = Math.floor(y0 / tsz); ty <= Math.floor((y0 + H) / tsz); ty++) {
    if (ty < 0 || ty >= n) continue;
    const xw = ((tx % n) + n) % n;
    for (let d = 0; d <= tz; d++) {
      const zz = tz - d, ax = xw >> d, ay = ty >> d, k = `${zz}/${ax}/${ay}`;
      if (!LIVE && !TILESET.has(k)) continue;
      const im = tileImg(k); if (!im) continue;
      const sub = TS / 2 ** d;
      g.drawImage(im, (xw - (ax << d)) * sub, (ty - (ay << d)) * sub, sub, sub, Math.floor(tx * tsz - x0), Math.floor(ty * tsz - y0), Math.ceil(tsz) + 1, Math.ceil(tsz) + 1);
      break;
    }
  }
}
function sizeCanvas(cv) { const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2); if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); } const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); return [g, W, H]; }
function staticMap(cv, lat, lon, Z, offX = 0) {
  const draw = () => { if (!cv.isConnected) { REDRAW.delete(draw); return; } const [g, W, H] = sizeCanvas(cv); if (W) drawTiles(g, W, H, lon2x(lon, Z) - offX, lat2y(lat, Z), Z); };
  REDRAW.add(draw); draw(); const ro = new ResizeObserver(draw); ro.observe(cv);
}
const HOME = () => ({ lat: num(S.set.lat) ?? DLAT, lon: num(S.set.lon) ?? DLON });
function mountMap(el, pts, opt = {}) {
  pts = pts.filter(p => num(p.lat) != null && num(p.lon) != null);
  const polys = (opt.polys || []).filter(p => p.length > 2);
  const all = pts.map(p => [+p.lat, +p.lon]).concat(...polys);
  let c, Z, clusters = [], expanded = null;
  const fit = () => {
    const W = el.clientWidth || 800, H = el.clientHeight || 420;
    if (!all.length) { c = { ...HOME() }; Z = opt.zoom || 15; return; }
    const la = all.map(p => p[0]), lo = all.map(p => p[1]);
    c = { lat: (Math.min(...la) + Math.max(...la)) / 2, lon: (Math.min(...lo) + Math.max(...lo)) / 2 };
    if (all.length === 1 || (Math.max(...la) - Math.min(...la) < 1e-4 && Math.max(...lo) - Math.min(...lo) < 1e-4)) { Z = opt.zoom || 16; return; }
    const dx = lon2x(Math.max(...lo), 0) - lon2x(Math.min(...lo), 0), dy = lat2y(Math.min(...la), 0) - lat2y(Math.max(...la), 0);
    Z = Math.max(5, Math.min(16.5, Math.log2(Math.min((W - 120) / Math.max(dx, 1e-9), (H - 120) / Math.max(dy, 1e-9)))));
  };
  el.innerHTML = `<canvas aria-hidden="true"></canvas><svg role="img" aria-label="${esc(opt.label || 'Map')}"></svg><div class="map-ctl"><button type="button" data-z="1" aria-label="Zoom in">+</button><button type="button" data-z="-1" aria-label="Zoom out">−</button><button type="button" data-z="0" aria-label="Reset view">⌖</button></div><div class="map-attr">© <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap</a> contributors</div>${all.length || !opt.empty ? '' : `<div class="map-empty"><span>${esc(opt.empty)}</span></div>`}`;
  const cv = $('canvas', el), s = $('svg', el); let pop = null;
  const draw = () => {
    if (!el.isConnected) { REDRAW.delete(draw); return; }
    const [g, W, H] = sizeCanvas(cv); if (!W) return;
    if (!c) fit();
    const cx = lon2x(c.lon, Z), cy = lat2y(c.lat, Z), X = lon => lon2x(lon, Z) - cx + W / 2, Y = lat => lat2y(lat, Z) - cy + H / 2;
    drawTiles(g, W, H, cx, cy, Z);
    let o = polys.map(pl => `<path d="${pl.map((p, i) => (i ? 'L' : 'M') + X(p[1]).toFixed(1) + ' ' + Y(p[0]).toFixed(1)).join('')}Z" fill="rgba(240,101,31,.18)" stroke="#f0651f" stroke-width="2.5"/>`).join('');
    /* markers closer than ~36px on screen are grouped into a numbered cluster; a cluster zooms in on click,
       or fans out ("spiderfies") when its projects share the same spot and zooming cannot separate them */
    const pin = (p, i, x, y, lab) => `<g class="mk${p.home ? ' home' : ''}" data-i="${i}" tabindex="0" role="button" aria-label="${esc(p.label)}" transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><path d="M0 0 C-3 -8 -12 -13 -12 -22 a12 12 0 1 1 24 0 c0 9 -9 14 -12 22z" fill="${p.home ? '#155236' : '#f0651f'}" stroke="#fff" stroke-width="2.5"/><circle cy="-22" r="4.5" fill="#fff"/>${lab ? `<text x="16" y="-18" font-size="13" font-weight="600" fill="#0c0f0d" stroke="#fff" stroke-width="4" paint-order="stroke" font-family="Inter,sans-serif">${esc(String(p.label).slice(0, 38))}</text>` : ''}</g>`;
    const sp = pts.map((p, i) => ({ i, x: X(+p.lon), y: Y(+p.lat) })), used = new Set(), groups = [];
    for (const a of sp) { if (used.has(a.i)) continue; const g = sp.filter(b => !used.has(b.i) && Math.hypot(a.x - b.x, a.y - b.y) < 36); g.forEach(b => used.add(b.i)); groups.push(g); }
    clusters = groups;
    const showLab = g => W > 420 && opt.labels !== false && !groups.some(h => h !== g && Math.abs(h[0].x - g[0].x) < 240 && Math.abs(h[0].y - g[0].y) < 34);
    o += groups.map((g, gi) => {
      if (g.length === 1) return pin(pts[g[0].i], g[0].i, g[0].x, g[0].y, showLab(g));
      const cx = g.reduce((s, b) => s + b.x, 0) / g.length, cy = g.reduce((s, b) => s + b.y, 0) / g.length, key = g.map(b => b.i).join(',');
      if (expanded === key) {
        const r = Math.max(46, g.length * 13), pos = g.map((b, k) => { const a = -Math.PI / 2 + k * 2 * Math.PI / g.length; return [b, cx + r * Math.cos(a), cy + r * Math.sin(a) + 11]; });
        return `<g class="spider">${pos.map(([, x, y]) => `<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#0c0f0d" stroke-opacity=".45" stroke-width="1.5"/>`).join('')}<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5" fill="#0c0f0d" stroke="#fff" stroke-width="2"/>${pos.map(([b, x, y]) => pin(pts[b.i], b.i, x, y, false)).join('')}</g>`;
      }
      const hasHome = g.some(b => pts[b.i].home);
      return `<g class="mcl" data-cl="${gi}" tabindex="0" role="button" aria-label="${g.length} locations here. Select to show them." transform="translate(${cx.toFixed(1)},${cy.toFixed(1)})"><circle r="24" fill="${hasHome ? '#155236' : '#f0651f'}" fill-opacity=".22"/><circle r="17" fill="${hasHome ? '#155236' : '#f0651f'}" stroke="#fff" stroke-width="2.5"/><text text-anchor="middle" dy="5" font-size="14" font-weight="700" fill="#fff" font-family="Inter,sans-serif">${g.length}</text></g>`;
    }).join('');
    const mpp = 156543.03 * Math.cos(c.lat * Math.PI / 180) / 2 ** Z, nice = [5, 10, 20, 50, 100, 200, 500, 1e3, 2e3, 5e3, 1e4, 2e4, 5e4, 1e5, 2e5, 5e5], dist = nice.find(d => d / mpp > 70) || 5e5, bw = dist / mpp;
    o += `<g transform="translate(14,${H - 26})" font-size="12" font-family="Inter,sans-serif"><rect x="-6" y="-20" width="${bw + 12}" height="32" fill="rgba(255,255,255,.85)" rx="2"/><rect width="${bw}" height="5" fill="#0c0f0d"/><rect width="${bw / 2}" height="5" fill="#fff" stroke="#0c0f0d"/><text y="-6" fill="#0c0f0d">${dist >= 1000 ? dist / 1000 + ' km' : dist + ' m'}</text></g>`;
    s.innerHTML = o;
    if (opt.foot) { const osmZ = Math.max(2, Math.min(19, Math.round(Z))); opt.foot.innerHTML = `<span class="tnum">Centre ${c.lat.toFixed(5)}°, ${c.lon.toFixed(5)}° · WGS 84 · zoom ${osmZ}</span><a href="https://www.openstreetmap.org/?mlat=${(pts[0] ? +pts[0].lat : c.lat).toFixed(5)}&amp;mlon=${(pts[0] ? +pts[0].lon : c.lon).toFixed(5)}#map=${osmZ}/${c.lat.toFixed(5)}/${c.lon.toFixed(5)}" rel="noopener">Open in OpenStreetMap ↗</a>`; }
  };
  const zoomAt = (nz, px, py) => {
    nz = Math.max(5, Math.min(19, nz)); const W = el.clientWidth, H = el.clientHeight; px ??= W / 2; py ??= H / 2;
    const cx = lon2x(c.lon, Z), cy = lat2y(c.lat, Z), wx = cx + px - W / 2, wy = cy + py - H / 2, k = 2 ** (nz - Z);
    c = { lon: x2lon(wx * k - (px - W / 2), nz), lat: y2lat(wy * k - (py - H / 2), nz) }; Z = nz; draw();
  };
  const showPop = i => {
    pop?.remove(); const p = pts[i]; if (!p) return;
    pop = document.createElement('div'); pop.className = 'map-pop';
    pop.innerHTML = `<b>${esc(p.label)}</b><div class="muted small">${esc(p.sub || '')}</div>${p.href ? `<a href="${esc(p.href)}">View details →</a>` : ''}`;
    const g = $(`.mk[data-i="${i}"]`, s)?.getBoundingClientRect(), b = el.getBoundingClientRect();
    el.appendChild(pop);
    /* keep the popup inside the map: open below the marker when there is no room above it */
    if (g) { const pw = pop.offsetWidth, ph = pop.offsetHeight, top = g.top - b.top; pop.style.left = Math.max(8, Math.min(g.left - b.left + 20, b.width - pw - 8)) + 'px'; if (top - 10 - ph < 8) { pop.style.transform = 'none'; pop.style.top = Math.min(b.height - ph - 8, g.bottom - b.top + 6) + 'px'; } else pop.style.top = (top - 10) + 'px'; }
  };
  const ptrs = new Map(); let drag = null, pinch = null, moved = false;
  el.addEventListener('pointerdown', e => {
    if (e.target.closest('.map-ctl,.map-pop,.mk,.mcl,.map-attr')) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); el.setPointerCapture(e.pointerId); pop?.remove(); moved = false;
    if (ptrs.size === 1) { drag = { x: e.clientX, y: e.clientY, cx: lon2x(c.lon, Z), cy: lat2y(c.lat, Z) }; el.classList.add('drag'); }
    else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: Z }; drag = null; }
  });
  el.addEventListener('pointermove', e => {
    if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()], r = el.getBoundingClientRect(); zoomAt(pinch.z + Math.log2(Math.hypot(a.x - b.x, a.y - b.y) / pinch.d), (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); return; }
    if (drag) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 4) moved = true; c = { lon: x2lon(drag.cx - (e.clientX - drag.x), Z), lat: y2lat(drag.cy - (e.clientY - drag.y), Z) }; draw(); }
  });
  const end = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (!ptrs.size) { drag = null; el.classList.remove('drag'); } };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  el.addEventListener('wheel', e => { if (!(e.ctrlKey || e.metaKey)) { el.classList.add('hint'); clearTimeout(el._h); el._h = setTimeout(() => el.classList.remove('hint'), 1200); return; } e.preventDefault(); const r = el.getBoundingClientRect(); zoomAt(Z - Math.sign(e.deltaY) * .5, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  el.addEventListener('dblclick', e => { if (e.target.closest('.map-ctl')) return; const r = el.getBoundingClientRect(); zoomAt(Math.round(Z) + 1, e.clientX - r.left, e.clientY - r.top); });
  el.addEventListener('click', e => { const b = e.target.closest('[data-z]'); if (b) { const k = +b.dataset.z; if (k) zoomAt(Math.round(Z) + k); else { fit(); draw(); } return; } const m = e.target.closest('.mk'); if (m) { showPop(+m.dataset.i); return; } const cl = e.target.closest('.mcl'); if (cl) { openCluster(+cl.dataset.cl); return; } if (expanded && !moved) { expanded = null; draw(); } });
  el.addEventListener('keydown', e => { if (!(e.key === 'Enter' || e.key === ' ')) return; const m = e.target.closest('.mk'), cl = e.target.closest('.mcl'); if (m) { e.preventDefault(); showPop(+m.dataset.i); } else if (cl) { e.preventDefault(); openCluster(+cl.dataset.cl); $('.spider .mk', s)?.focus(); } });
  /* cluster click: zoom in far enough to separate the markers; if they share one spot, fan them out instead */
  function openCluster(gi) {
    const g = clusters[gi]; if (!g) return; pop?.remove();
    const la = g.map(b => +pts[b.i].lat), lo = g.map(b => +pts[b.i].lon);
    const spread = Math.max(lon2x(Math.max(...lo), Z) - lon2x(Math.min(...lo), Z), lat2y(Math.min(...la), Z) - lat2y(Math.max(...la), Z));
    const need = spread > .5 ? Z + Math.log2(60 / spread) : 99;
    if (need <= 18.5) { c = { lat: (Math.min(...la) + Math.max(...la)) / 2, lon: (Math.min(...lo) + Math.max(...lo)) / 2 }; Z = Math.max(Z + 1, need); expanded = null; draw(); }
    else { expanded = g.map(b => b.i).join(','); draw(); }
  }
  REDRAW.add(draw); const ro = new ResizeObserver(() => draw()); ro.observe(el);
  return { draw };
}
function parsePoly(t) { return arr(t).map(l => l.split(/[,\s]+/).map(Number)).filter(p => p.length >= 2 && !isNaN(p[0]) && !isNaN(p[1]) && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180).map(p => [p[0], p[1]]); }

/* ---------- shared bits ---------- */
const stClass = s => 'st-' + String(s || '').toLowerCase().split(' ')[0];
const statusPill = s => s ? `<span class="status ${stClass(s)}">${esc(s)}</span>` : '';
const empty = (t, d) => `<div class="empty"><h3>${esc(t)}</h3><p>${esc(d)}</p>${S.role ? '<a class="btn btn-green btn-sm" href="#admin">Open dashboard</a>' : ''}</div>`;
const skel = n => Array.from({ length: n }, () => '<div class="skel" style="height:220px"></div>').join('');
const pageHead = (kicker, title, lede, bg) => `<header class="page-head ${bg ? (bg.map ? 'on-map' : 'on-photo') : ''}">${bg?.map ? `<canvas class="ph-map" data-lat="${bg.map[0]}" data-lon="${bg.map[1]}" data-z="${bg.map[2]}" data-off="1" aria-hidden="true"></canvas>` : bg?.img ? `<img class="ph-photo" src="${esc(srcOf(bg.img))}" alt="" style="object-position:${bg.pos}">` : bg ? `<img class="ph-photo" src="${esc(srcOf(bg))}" alt="">` : topoSVG(title)}<div class="wrap" style="position:relative"><div class="kicker">${esc(kicker)}</div><h1>${esc(title)}</h1>${lede ? `<p class="lede">${esc(lede)}</p>` : ''}</div></header>`;
const awaiting = what => `<p class="draft-note">Awaiting the official ${esc(what)}</p>`;
const eventIsUpcoming = e => { const d = toDate(e.end || e.start); return d ? d.getTime() >= Date.now() - 864e5 : false; };
function pcard(p) {
  return `<a class="pcard" href="#project-${esc(p.id)}"><div class="media">${img(p.cover, p.title, p.id, p)}</div><div class="meta"><span class="tag">${esc(p.category)}</span>${statusPill(p.status)}</div><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><div class="meta"><span>${esc(p.location)}</span></div></a>`;
}
function actRow(x) {
  const d = toDate(x.date);
  const up = x.kind === 'event' && eventIsUpcoming(x.ref);
  return `<a class="act" href="${x.href}">${srcOf(x.cover) ? `<div class="media act-img"><img src="${esc(srcOf(x.cover))}" alt="" loading="lazy"></div>` : '<div class="act-img"></div>'}<div class="dt">${d ? (precision(x.date) === 'y' ? `<b>${esc(x.date)}</b>Year` : precision(x.date) === 'm' ? `<b>${esc(d.toLocaleDateString('en-PH', { month: 'short' }))}</b>${d.getFullYear()}` : `<b>${d.getDate()}</b>${esc(d.toLocaleDateString('en-PH', { month: 'short', year: 'numeric' }))}`) : '<b>—</b>Date TBA'}</div><div><div class="meta"><span class="tag">${esc(x.type)}</span>${x.where ? `<span>${esc(x.where)}</span>` : ''}</div><h3>${esc(x.title)}</h3></div>${x.kind === 'event' ? statusPill(up ? 'Upcoming' : 'Completed') : '<span class="link-arrow">Read</span>'}</a>`;
}
function gallery(ids, title) {
  const list = arr(ids).filter(i => srcOf(i)); if (!list.length) return '';
  return `<div class="gallery" tabindex="0" aria-label="Photo documentation">${list.map((id, i) => `<figure><div class="media">${img(id, `${title}, photo ${i + 1}`)}</div><figcaption>Photo ${i + 1} of ${list.length}</figcaption></figure>`).join('')}</div><div class="gal-nav"><button class="btn btn-ghost btn-sm" data-gal="-1" type="button">← Previous</button><button class="btn btn-ghost btn-sm" data-gal="1" type="button">Next →</button></div>`;
}

/* ---------- views ---------- */
const V = {};
/* organizations named on the site; logo files are official versions saved in images/logos.
   An org without a logo yet shows its name until the file is added. dark = white logo that needs a dark tile. */
const ORGS = [
  { k: 'youthmappers', name: 'YouthMappers', logo: 'images/logos/youthmappers.jpg', url: 'https://www.youthmappers.org', role: 'The global network our chapter belongs to', match: /youthmappers/i },
  { k: 'vsu', name: 'Visayas State University', logo: 'images/logos/vsu.png', dark: true, url: 'https://www.vsu.edu.ph', role: 'Our home university', match: /visayas state/i },
  { k: 'gep', name: 'Geodetic Engineers of the Philippines – VSU Student Chapter', short: 'GEP–VSU Student Chapter', logo: 'images/logos/gep-vsu.jpg', url: '', role: 'Fellow student chapter at VSU' },
  { k: 'osm', name: 'OpenStreetMap', logo: 'images/logos/osm.svg', url: 'https://www.openstreetmap.org', role: 'The open map our members contribute to' },
  { k: 'usaid', name: 'USAID GeoCenter', logo: 'images/logos/usaid.svg', url: '', role: 'Co-sponsor of the YouthMappers chapter awards', match: /usaid/i },
  { k: 'ait', name: 'Asian Institute of Technology', logo: 'images/logos/ait.svg', dark: true, url: 'https://ait.ac.th', role: 'Host of the Asian Summer School our members joined', match: /asian institute/i }
];
const orgTile = o => { const inner = `<span class="org-logo${o.dark ? ' dark' : ''}${o.logo ? '' : ' txt'}">${o.logo ? `<img src="${o.logo}" alt="${esc(o.name)}" loading="lazy" decoding="async">` : `<b>${esc(o.short || o.name)}</b>`}</span><span class="org-txt"><b class="org-name">${esc(o.short || o.name)}</b><span class="org-role">${esc(o.role)}</span></span>`; return o.url ? `<a class="org" href="${o.url}" rel="noopener" title="${esc(o.name)}">${inner}</a>` : `<div class="org" title="${esc(o.name)}">${inner}</div>`; };
/* small logos for an award's "awarded by" line, e.g. "YouthMappers and USAID GeoCenter" shows both */
const giverLogos = g => ORGS.filter(o => o.logo && o.match && o.match.test(String(g || ''))).map(o => `<img class="giver-logo${o.dark ? ' dark' : ''}" src="${o.logo}" alt="" title="${esc(o.name)}" loading="lazy">`).join('');
/* home page sections the Super Administrator can reorder or hide (the hero always stays first) */
const HOME_SECTIONS = [['merch', 'Merch launch banner'], ['intro', 'Who we are'], ['moments', 'Moments photo strip'], ['impact', 'Statistics (the work, in numbers)'], ['recognition', 'Recognition (awards)'], ['network', 'Our network (organization logos)'], ['map', 'Where we map'], ['projects', 'Featured projects'], ['activities', 'Latest activities and mini calendar'], ['cta', 'Join us invitation']];
const homeOrder = () => { const keys = HOME_SECTIONS.map(s => s[0]), saved = (Array.isArray(S.set.homeOrder) ? S.set.homeOrder : []).filter(k => keys.includes(k)); return saved.concat(keys.filter(k => !saved.includes(k))); };
function homeArrange(html) {
  const parts = html.split(/<!--§(\w+)-->/), hero = parts[0], chunk = {};
  for (let i = 1; i < parts.length; i += 2) chunk[parts[i]] = parts[i + 1];
  const hidden = Array.isArray(S.set.homeHidden) ? S.set.homeHidden : [];
  return hero + homeOrder().filter(k => !hidden.includes(k)).map(k => chunk[k] || '').join('');
}
V.home = () => {
  const st = S.set, home = HOME();
  const projects = pub(S.projects).sort((a, b) => (b.featured === true) - (a.featured === true) || String(b.startDate || '').localeCompare(String(a.startDate || ''))).slice(0, 4);
  const acts = pub(S.events).map(e => ({ kind: 'event', ref: e, date: e.start, title: e.title, type: e.type, where: e.venue, href: '#event-' + e.id, cover: e.cover }))
    .concat(pub(S.news).map(n => ({ kind: 'news', date: n.date, title: n.title, type: n.kind, href: '#article-' + n.id, cover: n.cover })))
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))).slice(0, 5);
  const stats = st.stats || {};
  const P = projects[0];
  /* photo strip: covers of published past events, newest first */
  const moments = pub(S.events).filter(e => srcOf(e.cover) && !eventIsUpcoming(e)).sort((a, b) => String(b.start).localeCompare(String(a.start))).slice(0, 16);
  const html = `
<section class="hero" id="hero" aria-label="Introduction">
  <img class="hero-img" src="${esc(srcOf(st.heroImage) || 'images/hero.jpg')}" style="object-position:${POS[st.heroImagePos] || '50% 70%'}" alt="Viscan YouthMappers members gathered in front of the Visayas State University administration building">
  <canvas id="heroCanvas" aria-hidden="true"></canvas>
  <svg class="hero-cross" id="heroCross" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="12" fill="none" stroke="#f0651f" stroke-width="1.5"/><path d="M22 0v14M22 30v14M0 22h14M30 22h14" stroke="#f0651f" stroke-width="1.5"/></svg>
  <div class="wrap hero-inner">
    <div class="hero-badge"><img src="images/logo-mark.jpg" alt=""><span>YouthMappers chapter of<br><b>${esc(st.university || 'Visayas State University')}</b></span></div>
    <h1>${esc(st.heroHeadline || DEF.heroHeadline)}</h1>
    <p>${esc(st.heroSub || DEF.heroSub)}</p>
    <div class="hero-ctas"><a class="btn btn-orange" href="#projects">Explore Our Impact</a><a class="btn btn-line" href="#join">Become a Member</a></div>
    ${acts[0] ? `<a class="hero-latest" href="${acts[0].href}"><span class="hl-dot" aria-hidden="true"></span><span class="hl-k">Latest</span><span class="hl-t">${esc(acts[0].title)}</span><span class="hl-a" aria-hidden="true">→</span></a>` : ''}
  </div>
  <div class="hero-strip"><div class="wrap"><span><b>${dms(home.lat, 'N', 'S')}</b> · <b>${dms(home.lon, 'E', 'W')}</b></span><span id="roCoord" class="tnum" aria-hidden="true"></span><span>Baybay City, Leyte · WGS 84</span></div></div>
</section>
<!--§merch-->${merchOn() ? (() => { const mi = merchItems(), shots = mi.map(i => i.photo).filter(x => srcOf(x)).slice(0, 3); return `<section class="merch-band"><div class="wrap merch-band-grid">
  <div><span class="new-badge big">New</span><h2>${esc(S.merch.headline || 'Official Viscan YouthMappers merch')}</h2>${S.merch.intro ? `<p>${esc(S.merch.intro)}</p>` : ''}<div class="hero-ctas"><a class="btn btn-green" href="#merch">Shop the merch</a>${S.merch.deadline ? `<span class="merch-deadline">Orders close ${esc(fmtDate(S.merch.deadline, { day: 'numeric', month: 'long' }))}</span>` : ''}</div></div>
  ${shots.length ? `<a class="merch-band-ph n${shots.length}" href="#merch" aria-label="See the merch">${shots.map(s => `<img src="${esc(srcOf(s))}" alt="" loading="lazy">`).join('')}</a>` : ''}
</div></section>`; })() : ''}
<!--§intro--><section class="band"><div class="wrap">
  <div class="intro">
    <div><div class="kicker">Who we are</div><h2>Mapping with purpose, from campus to community</h2><p class="lede">${esc(st.intro || DEF.intro)}</p><a class="link-arrow" href="#about">Read our story</a></div>
    <div class="collage"><figure class="c1"><img src="images/activity-1.jpg" alt="Members and participants at a mapping activity" loading="lazy"></figure><figure class="c2"><img src="images/activity-5.jpg" alt="A speaker addressing participants during a session" loading="lazy"></figure></div>
  </div>
  <div class="pillars">
    <div class="pillar">${ICON.tech}<h3>Technical excellence</h3><p>We develop skills and expertise in geospatial technologies, from field data collection to GIS analysis and open mapping platforms.</p></div>
    <div class="pillar">${ICON.com}<h3>Community impact</h3><p>We use mapping to address real-world challenges, producing open data that communities and responders can use.</p></div>
    <div class="pillar">${ICON.glob}<h3>Global collaboration</h3><p>We connect students, communities and the international mapping community through the YouthMappers network and OpenStreetMap.</p></div>
  </div>
</div></section>
<!--§moments-->${moments.length >= 6 ? `<section class="moments" aria-labelledby="momH">
  <div class="wrap sec-head"><div><div class="kicker">Moments from the field</div><h2 id="momH">Trainings, mapping parties and outreach</h2></div><a class="link-arrow" href="#events">All events</a></div>
  ${[moments.filter((_, i) => i % 2 === 0), moments.filter((_, i) => i % 2 === 1)].map((row, r) => `<div class="mq${r ? ' rev' : ''}"><div class="mq-track">${[0, 1].map(copy => row.map(e => `<a class="mq-item" href="#event-${esc(e.id)}" ${copy ? 'aria-hidden="true" tabindex="-1"' : ''}><img src="${esc(srcOf(e.cover))}" alt="${copy ? '' : esc(e.title)}" loading="lazy" decoding="async"><span><b>${esc(e.title)}</b>${esc(fmtDate(e.start, { month: 'short', year: 'numeric' }))}</span></a>`).join('')).join('')}</div></div>`).join('')}
</section>` : ''}
<!--§impact-->${(() => {
  /* figures: officer-entered statistics first, then counts taken directly from the site's own records */
  const founded = (arr(st.milestones).find(m => /found/i.test(m)) || '').match(/^(\d{4})/);
  const entered = STATKEYS.filter(([k]) => num(stats[k]) != null).map(([k, l]) => ({ v: num(stats[k]), l, ic: { members: 'people', projects: 'pin', communities: 'home', trainings: 'board', features: 'layers' }[k], href: { members: '#people', projects: '#projects', trainings: '#events' }[k] }));
  const derived = [
    { v: pub(S.events).length, l: 'Events and activities on record', ic: 'cal', href: '#calendar' },
    { v: S.awards.length, l: 'Awards and honours received', ic: 'medal', href: '#awards' }
  ].filter(d => d.v > 0);
  const tiles = entered.concat(derived).slice(0, 6);
  const lead = tiles[0];
  if (!tiles.length) return '';
  const SI = {
    people: '<path d="M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
    pin: '<path d="M12 21s7-6.6 7-12a7 7 0 1 0-14 0c0 5.4 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    board: '<rect x="3" y="4" width="18" height="12" rx="1"/><path d="M8 20h8M12 16v4M7 12l3-3 3 2 4-4"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="1.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    medal: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/>'
  };
  const ic = k => `<svg class="sx-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SI[k] || SI.pin}</svg>`;
  const val = v => `<b class="sx-v tnum" ${RM ? '' : `data-count="${v}"`}>${RM ? v.toLocaleString('en-PH') : '0'}</b>`;
  return `<section class="band band-dark stats-x" id="impact">${topoSVG('vym-impact', 'sx-topo')}<div class="wrap sx-grid">
  <div class="sx-intro">
    <div class="kicker">Our impact</div><h2>The work, in numbers</h2>
    <p>${founded ? `Since ${esc(founded[1])}, ` : ''}our members have trained, mapped and served communities across Leyte. These are the figures behind that work.</p>
    ${st.statsAsOf ? `<p class="sx-asof">Official figures as of ${esc(fmtDate(st.statsAsOf, { day: 'numeric', month: 'long', year: 'numeric' }))}</p>` : ''}
    <a class="btn btn-orange" href="#projects">See the projects</a>
  </div>
  <div class="sx-tiles n${tiles.length}">${tiles.map((t, i) => `<a class="sx-tile${i === 0 ? ' big' : ''}" href="${t.href || '#about'}">${ic(t.ic)}${val(t.v)}<span class="sx-l">${esc(t.l)}</span><span class="sx-go" aria-hidden="true">→</span></a>`).join('')}</div>
</div></section>`;
})()}
<!--§recognition-->${(() => {
  const org = S.awards.filter(a => a.level !== 'Member honour').sort((a, b) => String(b.year).localeCompare(String(a.year))), hon = S.awards.filter(a => a.level === 'Member honour');
  if (!org.length) return '';
  const yrs = org.map(a => parseInt(a.year)).filter(n => n > 1900), first = Math.min(...yrs);
  const shown = org.filter(a => srcOf(a.photo)).slice(0, 3), rest = org.filter(a => !shown.includes(a)).slice(0, 5);
  return `<section class="band band-alt rec-x"><div class="wrap">
  <div class="sec-head"><div><div class="kicker">Recognition</div><h2>Awarded for mapping that matters</h2></div><a class="link-arrow" href="#awards">All awards and honours</a></div>
  <div class="rx-grid">
    <div class="rx-sum">
      <div class="rx-big"><b class="tnum">${org.length}</b><span>chapter and university awards${isFinite(first) ? ` since ${first}` : ''}</span></div>
      ${hon.length ? `<div class="rx-big alt"><b class="tnum">${hon.length}</b><span>individual honours earned by our members</span></div>` : ''}
      ${rest.length ? `<ul class="rx-list">${rest.map(a => `<li><span class="rx-y">${esc(a.year)}</span><span><b>${esc(a.title)}</b>${esc(a.giver)}</span></li>`).join('')}</ul>` : ''}
    </div>
    <div class="rx-cards n${shown.length}">${shown.map((a, i) => `<a class="rx-card${i === 0 ? ' lead' : ''}" href="#awards"><div class="rx-ph"><img src="${esc(srcOf(a.photo))}" alt="${esc(a.title)}" loading="lazy"><span class="rx-yb">${esc(a.year)}</span></div><div class="rx-b"><span class="tag">${esc(a.level || 'Award')}</span><h3>${esc(a.title)}</h3><p>${giverLogos(a.giver)}<span>${esc(a.giver)}</span></p></div></a>`).join('')}</div>
  </div>
</div></section>`;
})()}
<!--§network--><section class="band org-band">${topoSVG("vym-network", "org-topo")}<div class="wrap" style="position:relative"><div class="sec-head"><div><div class="kicker">Our network</div><h2>The organizations around our work</h2></div><a class="link-arrow" href="#about">About our network</a></div><div class="org-grid">${ORGS.map(orgTile).join("")}</div></div></section>
<!--§map--><section class="where" aria-label="Where we map">
  <div class="map map-xl" id="homeMap"></div>
  <div class="where-card"><div class="kicker">Where we map</div><h2>Home base: ${esc(st.university || 'Visayas State University')}</h2><p>Our projects start on campus and reach the communities of Leyte. Drag to explore; every marker is a mapped project.</p><div class="map-foot" id="homeMapFoot"></div><a class="link-arrow" href="#projects">See all projects on the map</a></div>
</section>
<!--§projects--><section class="band"><div class="wrap">
  <div class="sec-head"><div><div class="kicker">Featured projects</div><h2>Maps that move communities</h2></div><a class="link-arrow" href="#projects">All projects</a></div>
  ${loading() ? `<div class="grid3">${skel(3)}</div>` : projects.length === 1 ? `<a class="lead-story" style="border-bottom:0;padding-bottom:0;margin-bottom:0" href="#project-${esc(P.id)}"><div class="media">${img(P.cover, P.title, P.id, P)}</div><div><div class="meta"><span class="tag">${esc(P.category)}</span>${statusPill(P.status)}</div><h2>${esc(P.title)}</h2><p class="lede">${esc(P.summary)}</p><div class="meta" style="margin-bottom:16px"><span>${esc(P.location)}</span></div><span class="link-arrow">Learn more</span></div></a>` : projects.length ? `<div class="feat">
    <a class="pcard feat-main" href="#project-${esc(P.id)}"><div class="media">${img(P.cover, P.title, P.id, P)}</div><div class="meta"><span class="tag">${esc(P.category)}</span>${statusPill(P.status)}<span>${esc(P.location)}</span></div><h3 style="font-size:clamp(22px,2.4vw,30px)">${esc(P.title)}</h3><p>${esc(P.summary)}</p><span class="link-arrow">Learn more</span></a>
    <div class="feat-list">${projects.slice(1).map(p => `<a class="feat-item" href="#project-${esc(p.id)}"><div class="media">${img(p.cover, p.title, p.id, p)}</div><div><div class="meta"><span class="tag">${esc(p.category)}</span>${statusPill(p.status)}</div><h3>${esc(p.title)}</h3><div class="meta"><span>${esc(p.location)}</span></div></div></a>`).join('')}</div>
  </div>` : empty('No projects published yet', 'Projects added by officers in the dashboard will appear here.')}
</div></section>
<!--§activities--><section class="band band-alt"><div class="wrap">
  <div class="sec-head"><div><div class="kicker">Latest activities</div><h2>Workshops, campaigns and news</h2></div><span><a class="link-arrow" href="#events">Events</a>&nbsp;&nbsp;&nbsp;<a class="link-arrow" href="#calendar">Calendar</a>&nbsp;&nbsp;&nbsp;<a class="link-arrow" href="#news">News</a></span></div>
  <div class="act-grid">
    <aside class="mini-cal-box" aria-label="Events calendar">${miniCal()}</aside>
    <div>${loading() ? skel(1) : acts.length ? `<div class="acts">${acts.map(actRow).join('')}</div>` : empty('No activities posted yet', 'Workshops, mapping parties, trainings and announcements will be listed here.')}</div>
  </div>
</div></section>
<!--§cta--><section class="band cta"><img class="cta-img" src="images/activity-2.jpg" alt="" loading="lazy"><div class="wrap" style="position:relative">
  <img class="cta-logo" src="images/logo-full.jpg" alt="Viscan YouthMappers logo">
  <div><h2>${esc(st.ctaTitle || DEF.ctaTitle)}</h2><p>${esc(st.ctaText || DEF.ctaText)}</p>
  <div class="hero-ctas"><a class="btn btn-green" href="#join">Become a member</a><a class="btn btn-line" href="#contact">Collaborate with us</a></div></div>
</div></section>`;
  return homeArrange(html);
};
V.home.after = () => {
  bindMini();
  /* photo strip pauses while the pointer or keyboard focus is on it */
  $$('.mq').forEach(q => { const t = $('.mq-track', q); ['mouseenter', 'focusin'].forEach(ev => q.addEventListener(ev, () => t.style.animationPlayState = 'paused')); ['mouseleave', 'focusout'].forEach(ev => q.addEventListener(ev, () => t.style.animationPlayState = '')); });
  const cv = $('#heroCanvas'), hero = $('#hero');
  if (cv) { drawHero(cv); const ro = new ResizeObserver(() => drawHero(cv)); ro.observe(hero); S._heroRO?.disconnect(); S._heroRO = ro; }
  const { lat, lon } = HOME(), cross = $('#heroCross'), co = $('#roCoord');
  hero?.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    cross.style.left = x + 'px'; cross.style.top = y + 'px';
    if (co) co.textContent = `Cursor ${dms(lat + (.5 - y / r.height) * .02, 'N', 'S')} · ${dms(lon + (x / r.width - .5) * .035, 'E', 'W')}`;
  });
  const hm = $('#homeMap');
  if (hm) mountMap(hm, [{ lat, lon, label: S.set.university || 'Visayas State University', sub: 'Home base', home: true }].concat(pub(S.projects).filter(p => num(p.lat) != null && !(Math.abs(p.lat - lat) < 2e-4 && Math.abs(p.lon - lon) < 2e-4)).map(p => ({ lat: p.lat, lon: p.lon, label: p.title, sub: p.location, href: '#project-' + p.id }))), { foot: $('#homeMapFoot'), zoom: 15, label: 'Map of Visayas State University and project locations' });
  const cs = $$('[data-count]');
  if (cs.length && !RM) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return; io.unobserve(en.target);
      const el = en.target, to = +el.dataset.count, t0 = performance.now();
      const step = t => { const k = Math.min(1, (t - t0) / 1400), e2 = 1 - (1 - k) ** 3; el.textContent = Math.round(to * e2).toLocaleString('en-PH'); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }), { threshold: .4 });
    cs.forEach(c => io.observe(c));
  } else cs.forEach(c => c.textContent = (+c.dataset.count).toLocaleString('en-PH'));
};

V.about = () => {
  const st = S.set, values = arr(st.values), obj = arr(st.objectives), ms = arr(st.milestones), stats = st.stats || {};
  const draft = st.aboutDraft ? '<p class="draft-note">Draft wording, pending approval by the officers</p>' : '';
  /* photos from the chapter's own early events, oldest first */
  const early = pub(S.events).filter(e => srcOf(e.cover)).sort((a, b) => String(a.start).localeCompare(String(b.start))).slice(0, 3);
  const founded = (ms.find(m => /found/i.test(m)) || '').match(/^(\d{4})/);
  const glance = (founded ? [[founded[1], 'Founded']] : []).concat([[num(stats.members), 'Active members'], [num(stats.projects), 'Mapping projects'], [num(stats.trainings), 'Trainings conducted'], [S.awards.length || null, 'Awards and honours']].filter(g => g[0] != null));
  /* milestones grouped by year */
  const byYear = []; ms.forEach(m => { const [y, ...d] = m.split(/\s+[—–-]\s+/); const yr = d.length ? y : ''; const txt = d.length ? d.join(' — ') : m; const g = byYear.find(x => x[0] === yr); g ? g[1].push(txt) : byYear.push([yr, [txt]]); });
  const term = S.terms.slice().sort((a, b) => String(b.year).localeCompare(String(a.year))).find(t => srcOf(t.photo));
  const awPh = S.awards.filter(a => srcOf(a.photo) && a.level !== 'Member honour').sort((a, b) => String(b.year).localeCompare(String(a.year)))[0];
  return `${pageHead('About us', 'An organization built around open maps and the people who make them', st.intro || DEF.intro, pbg('bgAbout', '@images/hero.jpg'))}
<section class="band"><div class="wrap ab-intro">
  <div class="ab-text"><div class="kicker">Background</div><h2>Who we are</h2><div class="prose">${draft}${st.background ? paras(st.background) : awaiting('organizational background')}</div></div>
  ${early.length ? `<div class="ab-mosaic m${early.length}">${early.map((e, i) => `<figure class="ab-ph p${i + 1}"><a href="#event-${esc(e.id)}"><div class="media">${img(e.cover, e.title)}</div></a><figcaption>${esc(e.title)}${yearOf(e.start) ? ` · ${esc(yearOf(e.start))}` : ''}</figcaption></figure>`).join('')}</div>` : ''}
</div>
${glance.length ? `<div class="wrap"><div class="ab-glance" style="--n:${glance.length}">${glance.map(([v, l]) => `<div><b class="tnum" ${typeof v === 'number' && !RM ? `data-count="${v}"` : ''}>${typeof v === 'number' && !RM ? '0' : esc(v)}</b><span>${esc(l)}</span></div>`).join('')}</div></div>` : ''}
</section>
<section class="band band-dark ab-vm"><div class="wrap">
  <div class="ab-vm-grid">
    <div><div class="kicker">Vision</div>${st.vision ? `<blockquote>${esc(st.vision)}</blockquote>` : awaiting('vision statement')}</div>
    <div><div class="kicker">Mission</div>${st.mission ? `<div class="ab-mission">${paras(st.mission)}</div>` : awaiting('mission statement')}</div>
  </div>
</div></section>
<section class="band"><div class="wrap">
  <div class="kicker">Core values</div><h2>What guides our work</h2>
  ${values.length ? `<div class="values">${values.map((v, i) => { const m = String(v).match(/^(.{2,40}?)(?::\s+|\s+[—–-]\s+)([\s\S]+)$/), t = m ? m[1] : v, d = m ? m[2] : ''; return `<div><span class="val-n">${String(i + 1).padStart(2, '0')}</span><h3>${esc(t)}</h3>${d ? `<p>${esc(d)}</p>` : ''}</div>`; }).join('')}</div>` : awaiting('core values')}
</div></section>
<section class="band band-alt"><div class="wrap">
  <div class="kicker">Objectives</div><h2>What we set out to do</h2>
  ${obj.length ? `<ol class="ab-obj">${obj.map((o, i) => `<li><span class="ab-obj-n">${i + 1}</span><p>${esc(o)}</p></li>`).join('')}</ol>` : awaiting('organizational objectives')}
</div></section>
<section class="band"><div class="wrap split">
  <div><div class="kicker">History and milestones</div><h2>Our story so far</h2>${founded ? `<p class="muted">Year by year since ${esc(founded[1])}.</p>` : ''}</div>
  <div>${byYear.length ? `<ol class="ab-tl">${byYear.map(([y, items]) => `<li><div class="ab-tl-y">${esc(y || '—')}</div><ul>${items.map(t => `<li>${esc(t)}</li>`).join('')}</ul></li>`).join('')}</ol>` : awaiting('history and milestones')}</div>
</div></section>
<section class="band band-alt"><div class="wrap">
  <div class="kicker">Recognition and leadership</div><h2>Awards and officers by year</h2>
  <div class="ab-links">
    <a class="ab-link" href="#awards"><div class="media">${awPh ? img(awPh.photo, awPh.title) : `<img src="images/fb-awards-2023.jpg" alt="" loading="lazy">`}</div><div><h3>Awards and recognition</h3><p>Honours received by the chapter and by our members.</p><span class="link-arrow">See all awards</span></div></a>
    <a class="ab-link" href="#people"><div class="media">${term ? img(term.photo, `Officers of AY ${term.year}`) : `<img src="images/activity-1.jpg" alt="" loading="lazy">`}</div><div><h3>Leadership through the years</h3><p>The officers who led each academic year${term ? `, most recently AY ${esc(term.year)}` : ''}.</p><span class="link-arrow">Meet our people</span></div></a>
  </div>
</div></section>
<section class="band band-dark ab-net"><div class="wrap split">
  <div><div class="kicker">Global network</div><h2>Part of the YouthMappers movement</h2></div>
  <div><p class="lede">YouthMappers is a global network of university student chapters that create and use open geospatial data, largely through OpenStreetMap, to support humanitarian and development work.</p>
  ${st.network ? paras(st.network) : '<p>Details of our chapter registration and network activities will be published by the officers.</p>'}
  <p><a class="btn btn-orange" href="https://www.youthmappers.org" rel="noopener">Visit youthmappers.org ↗</a></p></div>
</div><div class="wrap"><div class="org-grid on-dark">${ORGS.map(orgTile).join("")}</div></div>${ICON.glob.replace('<svg', '<svg class="ab-globe" aria-hidden="true"')}</section>`;
};
V.about.after = () => {
  const cs = $$('.ab-glance [data-count]');
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return; io.unobserve(en.target);
    const el = en.target, to = +el.dataset.count, t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 1200), e2 = 1 - (1 - k) ** 3; el.textContent = Math.round(to * e2).toLocaleString('en-PH'); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .4 });
  cs.forEach(c => io.observe(c));
};

V.projects = () => {
  const ps = pub(S.projects);
  const cnt = k => ps.filter(p => p.status === k).length;
  const locs = new Set(ps.map(p => String(p.location || '').trim()).filter(Boolean));
  const cats = new Set(ps.map(p => p.category).filter(Boolean));
  const spot = ps.filter(p => p.featured && srcOf(p.cover)).sort((a, b) => String(b.startDate || '').localeCompare(String(a.startDate || '')))[0];
  const period = p => [fmtDate(p.startDate, { month: 'short', year: 'numeric' }), fmtDate(p.endDate, { month: 'short', year: 'numeric' })].filter(Boolean).join(' – ');
  return `${pageHead('Projects and mapping initiatives', 'Our project portfolio', 'Humanitarian, community, environmental and research mapping led by our members, with open outputs wherever possible.', pbg('bgProjects', { map: [HOME().lat, HOME().lon, 13] }))}
${ps.length ? `<section class="pj-sum"><div class="wrap pj-sum-grid">
  <div><b class="tnum">${ps.length}</b><span>Projects</span></div>
  ${PSTAT.filter(s => cnt(s)).map(s => `<button type="button" class="pj-st" data-sumstat="${esc(s)}"><b class="tnum">${cnt(s)}</b><span>${statusPill(s)}</span></button>`).join('')}
  <div><b class="tnum">${cats.size}</b><span>Focus areas</span></div>
  <div><b class="tnum">${locs.size}</b><span>Locations mapped</span></div>
</div></section>` : ''}
${spot ? `<section class="band pj-spot-band"><div class="wrap"><a class="pj-spot" href="#project-${esc(spot.id)}">
  <div class="media">${img(spot.cover, spot.title, spot.id, spot)}</div>
  <div class="pj-spot-b"><div class="kicker">Featured project</div><div class="meta"><span class="tag">${esc(spot.category)}</span>${statusPill(spot.status)}</div><h2>${esc(spot.title)}</h2><p class="lede">${esc(spot.summary)}</p>
  <dl class="pj-facts">${spot.location ? `<div><dt>Location</dt><dd>${esc(spot.location)}</dd></div>` : ''}${period(spot) ? `<div><dt>Period</dt><dd>${esc(period(spot))}</dd></div>` : ''}</dl><span class="link-arrow">Explore the project</span></div>
</a></div></section>` : ''}
<section class="band band-alt" id="all-projects"><div class="wrap">
  <div class="sec-head"><div><div class="kicker">Browse</div><h2>All projects</h2></div></div>
  <div class="pj-bar">
    <div class="filters" role="group" aria-label="Filter by focus area">${['All', ...CATS].map(c => { const n = c === 'All' ? ps.length : ps.filter(p => p.category === c).length; return c !== 'All' && !n ? '' : `<button class="chip" data-pcat="${esc(c)}" aria-pressed="${S.f.pcat === c}">${esc(c)} <span class="chip-n">${n}</span></button>`; }).join('')}</div>
    <div class="pj-tools">
      <label class="pj-search"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M13 13l4 4" stroke="currentColor" stroke-width="2"/></svg><input type="search" id="pq" placeholder="Search by name, place or topic" aria-label="Search projects" value="${esc(S.f.pq)}"></label>
      <label class="small">Status <select id="pstat">${['All', ...PSTAT].map(s => `<option ${S.f.pstat === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
      <label class="small">Sort <select id="psort">${[['new', 'Newest first'], ['old', 'Oldest first'], ['az', 'A to Z']].map(([k, l]) => `<option value="${k}" ${(S.f.psort || 'new') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    </div>
  </div>
  <div class="pj-layout">
    <div id="projGrid"></div>
    <aside class="pj-mapcol"><div class="map" id="projMap"></div><div class="map-foot" id="projMapFoot"></div></aside>
  </div>
</div></section>`;
};
function projFiltered() {
  const q = S.f.pq.toLowerCase(), so = S.f.psort || 'new';
  return pub(S.projects).filter(p => (S.f.pcat === 'All' || p.category === S.f.pcat) && (S.f.pstat === 'All' || p.status === S.f.pstat) && (!q || [p.title, p.summary, p.location, p.category].join(' ').toLowerCase().includes(q)))
    .sort((a, b) => so === 'az' ? String(a.title).localeCompare(String(b.title)) : so === 'old' ? String(a.startDate || '9999').localeCompare(String(b.startDate || '9999')) : String(b.startDate || '').localeCompare(String(a.startDate || '')));
}
const pinIc = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.6 7-12a7 7 0 1 0-14 0c0 5.4 7 12 7 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="9" r="2.5" fill="currentColor"/></svg>';
function pjCard(p) {
  const yr = yearOf(p.startDate);
  return `<a class="pj-card" href="#project-${esc(p.id)}" data-ptitle="${esc(p.title)}"><div class="media">${img(p.cover, p.title, p.id, p)}<span class="pj-badge">${statusPill(p.status)}</span></div>
  <div class="pj-b"><span class="tag">${esc(p.category)}</span><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p>
  <div class="pj-foot">${p.location ? `<span class="pj-loc">${pinIc}${esc(p.location)}</span>` : '<span></span>'}${yr ? `<span class="tnum">${esc(yr)}</span>` : ''}</div></div></a>`;
}
function renderProjGrid() {
  const g = $('#projGrid'); if (!g) return;
  const list = projFiltered(), filtered = S.f.pcat !== 'All' || S.f.pstat !== 'All' || S.f.pq;
  g.innerHTML = loading() ? `<div class="pj-grid">${skel(4)}</div>` : list.length ? `<div class="pj-count"><span>${list.length} of ${pub(S.projects).length} project${pub(S.projects).length === 1 ? '' : 's'}</span>${filtered ? '<button type="button" class="pj-clear" id="pjClear">Clear filters ✕</button>' : ''}</div><div class="pj-grid">${list.map(pjCard).join('')}</div>` : (pub(S.projects).length ? '<div class="empty"><h3>No projects match these filters</h3><p>Try another focus area or search term.</p><button type="button" class="btn btn-green btn-sm" id="pjClear">Clear filters</button></div>' : empty('No projects published yet', 'Our project portfolio will appear here once officers publish the first entries.'));
  $('#pjClear')?.addEventListener('click', () => { S.f.pcat = 'All'; S.f.pstat = 'All'; S.f.pq = ''; $('#pq').value = ''; $('#pstat').value = 'All'; $$('[data-pcat]').forEach(x => x.setAttribute('aria-pressed', x.dataset.pcat === 'All')); renderProjGrid(); });
  const el = $('#projMap');
  if (el) mountMap(el, list.map(p => ({ lat: p.lat, lon: p.lon, label: p.title, sub: `${p.category || ''} · ${p.location || ''}`, href: '#project-' + p.id })), { foot: $('#projMapFoot'), polys: list.map(p => parsePoly(p.area)), lat: num(S.set.lat), lon: num(S.set.lon), labels: false, empty: 'Project locations appear here when coordinates are added.' });
  /* hovering a card highlights its marker (or the cluster that contains it) on the map */
  $$('.pj-card', g).forEach(c => { const on = v => { const mk = $$('#projMap .mk').find(m => m.getAttribute('aria-label') === c.dataset.ptitle); mk?.classList.toggle('hl', v); }; c.addEventListener('mouseenter', () => on(true)); c.addEventListener('mouseleave', () => on(false)); });
}
V.projects.after = () => {
  renderProjGrid();
  $$('[data-pcat]').forEach(b => b.onclick = () => { S.f.pcat = b.dataset.pcat; $$('[data-pcat]').forEach(x => x.setAttribute('aria-pressed', x === b)); renderProjGrid(); });
  $('#pstat').onchange = e => { S.f.pstat = e.target.value; renderProjGrid(); };
  $('#psort').onchange = e => { S.f.psort = e.target.value; renderProjGrid(); };
  $$('[data-sumstat]').forEach(b => b.onclick = () => { S.f.pstat = b.dataset.sumstat; $('#pstat').value = S.f.pstat; renderProjGrid(); $('#all-projects').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); });
  let t; $('#pq').oninput = e => { clearTimeout(t); t = setTimeout(() => { S.f.pq = e.target.value; renderProjGrid(); }, 200); };
};

V.project = id => {
  const p = S.projects.find(x => x.id === id);
  if (!p) return loading() ? `<div class="wrap band">${skel(2)}</div>` : notFound('project');
  const period = [fmtDate(p.startDate, { month: 'short', year: 'numeric' }), fmtDate(p.endDate, { month: 'short', year: 'numeric' })].filter(Boolean).join(' – ') || 'To be announced';
  const secs = [
    ['overview', 'Project overview', p.overview ? paras(p.overview) : `<p>${esc(p.summary)}</p>`],
    ['background', 'Background and objectives', (p.background ? paras(p.background) : '') + (arr(p.objectives).length ? `<ul>${arr(p.objectives).map(o => `<li>${esc(o)}</li>`).join('')}</ul>` : '')],
    ['coverage', 'Geographic coverage', `${p.coverage ? paras(p.coverage) : ''}<div class="map" id="pMap" style="height:380px"></div><div class="map-foot" id="pMapFoot"></div>`],
    ['method', 'Methodology', p.methodology ? paras(p.methodology) : ''],
    ['tools', 'Technologies and tools', arr(p.tools).length ? `<ul class="pills">${arr(p.tools).map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''],
    ['team', 'Participating members', arr(p.members).length ? `<ul class="pills">${arr(p.members).map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''],
    ['outputs', 'Project outputs', arr(p.outputs).length ? `<ul>${arr(p.outputs).map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''],
    ['impact', 'Community impact', p.impact ? paras(p.impact) : ''],
    ['photos', 'Photo documentation', gallery(p.photos, p.title)]
  ].filter(s => s[2]);
  const link = safeUrl(p.link);
  return `<header class="page-head detail-hero"><div class="wrap"><div class="crumb"><a href="#projects">← All projects</a></div><div class="meta" style="margin-bottom:12px"><span class="tag">${esc(p.category)}</span>${statusPill(p.status)}</div><h1>${esc(p.title)}</h1><p class="lede">${esc(p.summary)}</p>
  <dl class="facts"><div><dt>Category</dt><dd>${esc(p.category || '—')}</dd></div><div><dt>Status</dt><dd>${esc(p.status || '—')}</dd></div><div><dt>Location</dt><dd>${esc(p.location || '—')}</dd></div><div><dt>Period</dt><dd>${esc(period)}</dd></div></dl>
  <div class="media">${img(p.cover, p.title, p.id, p)}</div></div></header>
<section class="band"><div class="wrap detail"><nav class="toc" aria-label="On this page">${secs.map(s => `<a href="#project-${esc(p.id)}" data-jump="${s[0]}">${esc(s[1])}</a>`).join('')}</nav>
<div class="prose">${secs.map(s => `<section id="s-${s[0]}"><h2>${esc(s[1])}</h2>${s[2]}</section>`).join('')}${link ? `<p><a class="btn btn-green" href="${esc(link)}" rel="noopener">Project resources ↗</a></p>` : ''}</div></div></section>`;
};
V.project.after = id => {
  const p = S.projects.find(x => x.id === id); if (!p) return;
  const el = $('#pMap'); if (el) mountMap(el, [{ lat: p.lat, lon: p.lon, label: p.title, sub: p.location }], { foot: $('#pMapFoot'), polys: [parsePoly(p.area)], label: `Map of ${p.title}`, lat: num(S.set.lat), lon: num(S.set.lon), empty: 'Coordinates for this project have not been added yet.' });
};


const splitRole = line => { const m = String(line).split(/\s+[—–-]\s+/); return m.length > 1 ? [m[0], m.slice(1).join(' — ')] : ['', m[0]]; };
const presidentOf = t => { const l = arr(t.officers).find(x => /^president\b/i.test(splitRole(x)[0])); return l ? splitRole(l)[1] : ''; };
const initials = n => String(n || '?').replace(/^(Dr|Engr|Mr|Ms|Mrs|Prof|Sir|Ma'am)\.?\s+/i, '').split(/\s+/).filter(w => /^[A-Za-zÀ-ÿ]/.test(w)).map(w => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
const awCard = a => { const ln = safeUrl(a.link), ph = srcOf(a.photo); return `<article class="awc${ph ? '' : ' no-ph'}">${ph ? `<div class="media aw-img">${img(a.photo, a.title)}</div>` : `<div class="awc-medal" aria-hidden="true">${ICON.award}</div>`}<div class="awc-body"><div class="meta"><span class="tag">${esc(a.level || 'Award')}</span></div><h3>${esc(a.title)}</h3><p class="awc-by">${giverLogos(a.giver)}<span>${esc(a.giver)}</span></p>${a.description ? `<p class="awc-d">${esc(a.description)}</p>` : ''}${ln ? `<a class="link-arrow small" href="${esc(ln)}" rel="noopener">Source</a>` : ''}</div></article>`; };
function awardsList(list) {
  const years = [...new Set(list.map(a => String(a.year)))].sort((a, b) => b.localeCompare(a));
  return years.map(y => { const L = list.filter(a => String(a.year) === y); return `<div class="aw-year"><div class="aw-y"><span>${esc(y)}</span><small>${L.length} award${L.length === 1 ? '' : 's'}</small></div><div class="awc-grid">${L.map(awCard).join('')}</div></div>`; }).join('');
}
V.awards = () => {
  const list = S.awards.slice();
  const chapter = list.filter(a => a.level !== 'Member honour'), member = list.filter(a => a.level === 'Member honour');
  const yrs = list.map(a => parseInt(a.year)).filter(n => n > 1900), span = yrs.length ? (Math.min(...yrs) === Math.max(...yrs) ? String(Math.min(...yrs)) : `${Math.min(...yrs)}–${Math.max(...yrs)}`) : '';
  /* lead: the most recent organizational award that has a photo */
  const lead = chapter.filter(a => srcOf(a.photo)).sort((a, b) => String(b.year).localeCompare(String(a.year)))[0];
  const givers = [...new Set(chapter.map(a => a.giver).filter(Boolean))];
  return `${pageHead('Awards and recognition', 'Recognised locally and across the YouthMappers network', 'Honours received by the chapter and by our members since the organization was founded in 2022.', pbg('bgAwards', '@images/fb-awards-2023.jpg'))}
${loading() ? `<section class="band"><div class="wrap">${skel(2)}</div></section>` : !list.length ? `<section class="band"><div class="wrap">${empty('No awards listed yet', 'Awards added by officers will appear here.')}</div></section>` : `
<section class="aw-sum"><div class="wrap aw-sum-grid">
  <div><b class="tnum">${chapter.length}</b><span>Chapter and university awards</span></div>
  <div><b class="tnum">${member.length}</b><span>Member honours</span></div>
  ${span ? `<div><b class="tnum">${esc(span)}</b><span>Years recognised</span></div>` : ''}
  ${givers.length ? `<div class="aw-givers"><span>Awarded by</span>${givers.slice(0, 4).map(g => `<em>${esc(g)}</em>`).join('')}</div>` : ''}
</div></section>
${lead ? `<section class="band band-dark aw-lead"><div class="wrap aw-lead-grid">
  <figure class="aw-lead-ph"><img src="${esc(srcOf(lead.photo))}" alt="${esc(lead.title)}" loading="lazy"></figure>
  <div><div class="kicker">Latest recognition · ${esc(lead.year)}</div><h2>${esc(lead.title)}</h2><p class="lede">${esc(lead.giver)}</p>${lead.description ? `<p>${esc(lead.description)}</p>` : ''}${safeUrl(lead.link) ? `<a class="link-arrow" href="${esc(safeUrl(lead.link))}" rel="noopener">Read the source</a>` : ''}</div>
</div></section>` : ''}
<section class="band"><div class="wrap">
  <div class="sec-head"><div><div class="kicker">Chapter and university awards</div><h2>Organizational awards</h2></div></div>
  <div class="aw-list">${awardsList(chapter)}</div>
</div></section>
${member.length ? `<section class="band band-alt"><div class="wrap">
  <div class="sec-head"><div><div class="kicker">Member honours</div><h2>Our members on the international stage</h2></div></div>
  <div class="hon-grid">${member.sort((a, b) => String(b.year).localeCompare(String(a.year))).map(a => { const ln = safeUrl(a.link); return `<article class="hon"><div class="hon-top"><span class="hon-y tnum">${esc(a.year)}</span><span class="hon-ic" aria-hidden="true">${ICON.award}</span></div><h3>${esc(a.title)}</h3>${a.recipient ? `<p class="hon-who">${esc(a.recipient)}</p>` : ''}<p class="small muted">${esc(a.giver)}</p>${a.description ? `<p class="small">${esc(a.description)}</p>` : ''}${ln ? `<a class="link-arrow small" href="${esc(ln)}" rel="noopener">Source</a>` : ''}</article>`; }).join('')}</div>
</div></section>` : ''}`}`;
};
V.people = () => {
  const ppl = S.people.slice().sort((a, b) => (num(a.order) ?? 999) - (num(b.order) ?? 999) || String(a.name).localeCompare(String(b.name)));
  const groups = GROUPS.map(([k, l]) => [k, l, ppl.filter(p => (p.group || 'member') === k)]).filter(g => g[2].length);
  const card = p => { const ln = safeUrl(p.link); return `<article class="person"><div class="media">${srcOf(p.photo) ? img(p.photo, p.name) : `<div class="ph-init" aria-hidden="true">${esc(initials(p.name))}</div>`}</div><h3>${esc(p.name)}</h3><div class="pos">${esc(p.position)}</div>${p.expertise ? `<div class="exp">${esc(p.expertise)}</div>` : ''}${p.bio ? `<p>${esc(p.bio)}</p>` : ''}${ln ? `<a href="${esc(ln)}" rel="noopener">Professional profile ↗</a>` : ''}</article>`; };
  return `${pageHead('Our people', 'The team behind the maps', 'Officers, committee heads, members, and the faculty who guide us.', pbg('bgPeople', '@images/activity-1.jpg'))}
<section class="band"><div class="wrap">${loading() ? `<div class="pgrid">${skel(4)}</div>` : groups.length ? groups.map(([k, l, list]) => `<div class="people-group"><h2>${esc(l)}</h2>${k === 'member' ? `<div class="mlist">${list.map(p => `<div><b>${esc(p.name)}</b><span>${esc(p.position || p.expertise || '')}</span></div>`).join('')}</div>` : `<div class="pgrid">${list.map(card).join('')}</div>`}</div>`).join('') : empty('The directory is being prepared', 'Profiles of advisers, officers and members will be published here by the Website Administrator.')}</div></section>
${termsSection()}`;
};
function termsSection() {
  const ts = S.terms.slice().sort((a, b) => String(b.year).localeCompare(String(a.year)));
  if (!ts.length) return '';
  if (!ts.find(t => t.id === S.f.term)) S.f.term = ts[0].id;
  return `<section class="band band-alt" id="leadership"><div class="wrap"><div class="kicker">Leadership through the years</div><h2>Every academic year, a new set of officers</h2><p class="lede" style="margin-bottom:28px">Officers are elected at the start of each academic year. Select a year to see who led the organization.</p>
  <div class="tabs" role="tablist" aria-label="Academic year">${ts.map(t => `<button role="tab" data-term="${esc(t.id)}" aria-selected="${S.f.term === t.id}">AY ${esc(t.year)}</button>`).join('')}</div><div id="termBox">${termView(ts.find(t => t.id === S.f.term))}</div></div></section>`;
}
function termView(t) {
  if (!t) return '';
  const offs = arr(t.officers).map(splitRole), com = arr(t.committee).map(splitRole), adv = arr(t.advisers);
  const card = ([pos, name]) => `<div class="officer"><span class="av" aria-hidden="true">${esc(initials(name))}</span><div><b>${esc(name)}</b><span>${esc(pos)}</span></div></div>`;
  return `<div class="term"><div><div class="meta" style="margin-bottom:12px"><span class="tag">AY ${esc(t.year)}</span>${t.label ? `<span>${esc(t.label)}</span>` : ''}</div>
  <h3>Officers</h3><div class="officers">${offs.map(card).join('')}</div>
  ${com.length ? `<h3 style="margin-top:24px">Committee heads</h3><div class="officers">${com.map(card).join('')}</div>` : ''}
  ${adv.length ? `<h3 style="margin-top:24px">Advisers</h3><div class="officers">${adv.map(a => card(['Adviser', a])).join('')}</div>` : ''}
  ${t.notes ? `<p class="small muted" style="margin-top:20px">${esc(t.notes)}</p>` : ''}</div>
  ${srcOf(t.photo) ? `<figure class="term-photo"><div class="media">${img(t.photo, `Officers of AY ${t.year}`)}</div><figcaption class="small muted">As announced on the organization's Facebook page</figcaption></figure>` : ''}</div>`;
}
V.people.after = () => { $$('[data-term]').forEach(b => b.onclick = () => { S.f.term = b.dataset.term; $$('[data-term]').forEach(x => x.setAttribute('aria-selected', x === b)); $('#termBox').innerHTML = termView(S.terms.find(t => t.id === S.f.term)); }); };

V.events = () => { if (!S._etab && !loading() && !pub(S.events).some(eventIsUpcoming)) S.f.etab = 'calendar'; return V.events_(); };
/* #calendar opens the Events page straight on the calendar */
V.calendar = () => { S._etab = 1; S.f.etab = 'calendar'; return V.events_(); };
V.events_ = () => `${pageHead('Events and activities', 'Learn, map and connect with us', 'Workshops, training programs, mapping parties, conferences and community outreach.', pbg('bgEvents', '@images/activity-5.jpg'))}
<section class="band"><div class="wrap">
  <div class="tabs" role="tablist">${[['calendar', `<svg class="tab-ic" viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="4" width="15" height="13.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M2.5 8h15M6.5 2v4M13.5 2v4" stroke="currentColor" stroke-width="1.6"/></svg>Calendar`], ['upcoming', 'Upcoming'], ['past', 'Past events']].map(([k, l]) => `<button role="tab" data-etab="${k}" aria-selected="${S.f.etab === k}">${l}</button>`).join('')}</div>
  <div class="filters" role="group" aria-label="Filter by type">${['All', ...ETYPES].map(c => `<button class="chip" data-etype="${esc(c)}" aria-pressed="${S.f.etype === c}">${esc(c)}</button>`).join('')}</div>
  <div class="filters" id="evYears" role="group" aria-label="Filter by academic year" hidden></div>
  <div id="evList"></div>
</div></section>`;
/* ---------- events calendar ---------- */
const ymKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
const dKey = d => `${ymKey(d)}-${String(d.getDate()).padStart(2, '0')}`;
const dayOnly = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
function calView() {
  const now = new Date();
  if (!/^\d{4}-\d{2}$/.test(S.f.cal || '')) S.f.cal = ymKey(now);
  const [cy, cm] = S.f.cal.split('-').map(Number), first = new Date(cy, cm - 1, 1), last = new Date(cy, cm, 0);
  const evs = pub(S.events).filter(e => S.f.etype === 'All' || e.type === S.f.etype);
  const byDay = {}, inMonth = new Set(), fuzzy = [];
  for (const e of evs) {
    const s = toDate(e.start); if (!s) continue;
    if (precision(e.start) !== 'd') { if (precision(e.start) === 'm' && s.getFullYear() === cy && s.getMonth() === cm - 1) fuzzy.push(e); continue; }
    const en = toDate(e.end), stop = en && en > s ? dayOnly(en) : dayOnly(s);
    for (let d = dayOnly(s), n = 0; d <= stop && n < 62; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1), n++) {
      (byDay[dKey(d)] ||= []).push([e, n > 0]);
      if (d >= first && d <= last) inMonth.add(e);
    }
  }
  const lead = first.getDay(), total = Math.ceil((lead + last.getDate()) / 7) * 7, today = dKey(now);
  const title = first.toLocaleDateString('en-PH', { month: 'long', year: 'numeric' });
  const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const cells = Array.from({ length: total }, (_, i) => {
    const d = new Date(cy, cm - 1, 1 - lead + i), k = dKey(d), list = byDay[k] || [], out = d.getMonth() !== cm - 1;
    return `<div class="cal-day${out ? ' out' : ''}${k === today ? ' today' : ''}${list.length ? ' has' : ''}" ${list.length ? `data-first="#event-${esc(list[0][0].id)}"` : ''}><span class="cal-n" aria-hidden="true">${d.getDate()}</span><div class="cal-evs">${list.map(([e, cont]) => `<a class="cal-ev${eventIsUpcoming(e) ? ' up' : ''}${cont ? ' cont' : ''}" href="#event-${esc(e.id)}" title="${esc(e.title)}">${esc(e.title)}</a>`).join('')}</div></div>`;
  }).join('');
  const month = [...inMonth].concat(fuzzy).sort((a, b) => String(a.start).localeCompare(String(b.start)));
  /* nearest months that have events, so an empty month is never a dead end */
  const months = [...new Set(evs.filter(e => toDate(e.start) && precision(e.start) !== 'y').map(e => ymKey(toDate(e.start))))].sort();
  const prevM = months.filter(m => m < S.f.cal).pop(), nextM = months.find(m => m > S.f.cal);
  const mName = m => toDate(m).toLocaleDateString('en-PH', { month: 'long', year: 'numeric' });
  return `<div class="cal">
  <div class="cal-head"><h2 class="cal-title" aria-live="polite">${esc(title)} <span>· ${month.length} event${month.length === 1 ? '' : 's'}</span></h2>
  <div class="cal-nav"><button type="button" data-cal="-1" aria-label="Previous month">←</button><button type="button" data-cal="0">Today</button><button type="button" data-cal="1" aria-label="Next month">→</button></div></div>
  <div class="cal-grid ${S._calDir > 0 ? 'slide-next' : S._calDir < 0 ? 'slide-prev' : ''}">${wd.map(w => `<div class="cal-wd" aria-hidden="true">${w}</div>`).join('')}${cells}</div>
  <div class="cal-legend"><span><i class="up"></i>Upcoming</span><span><i></i>Past</span><span><i class="today"></i>Today</span></div>
  <div class="cal-agenda"><h3>${month.length ? `Events in ${esc(title)}` : `No events posted for ${esc(title)}`}</h3>
  ${month.length ? `<div class="acts">${month.map(e => actRow({ kind: 'event', ref: e, date: e.start, title: e.title, type: e.type, where: e.venue, href: '#event-' + e.id, cover: e.cover })).join('')}</div>` : ''}
  ${fuzzy.length ? `<p class="cal-fuzzy">Exact day not yet posted: ${fuzzy.map(e => `<a href="#event-${esc(e.id)}">${esc(e.title)}</a>`).join(', ')}.</p>` : ''}
  ${!month.length && (prevM || nextM) ? `<div class="cal-jump">${prevM ? `<button class="btn btn-ghost btn-sm" type="button" data-calgo="${prevM}">← ${esc(mName(prevM))}</button>` : ''}${nextM ? `<button class="btn btn-ghost btn-sm" type="button" data-calgo="${nextM}">${esc(mName(nextM))} →</button>` : ''}</div>` : ''}</div>
</div>`;
}
/* compact month calendar for the home page */
function miniCal() {
  const now = new Date();
  if (!/^\d{4}-\d{2}$/.test(S.f.mini || '')) S.f.mini = ymKey(now);
  const [cy, cm] = S.f.mini.split('-').map(Number), first = new Date(cy, cm - 1, 1), days = new Date(cy, cm, 0).getDate();
  const evs = pub(S.events).filter(e => toDate(e.start) && precision(e.start) === 'd');
  const on = {};
  for (const e of evs) { const s = dayOnly(toDate(e.start)), en = toDate(e.end), stop = en && en > s ? dayOnly(en) : s; for (let d = s, n = 0; d <= stop && n < 62; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1), n++) (on[dKey(d)] ||= []).push(e); }
  const today = dKey(now), lead = first.getDay();
  const cells = Array.from({ length: lead }, () => '<span></span>').concat(Array.from({ length: days }, (_, i) => {
    const d = new Date(cy, cm - 1, i + 1), k = dKey(d), list = on[k] || [], up = list.some(eventIsUpcoming);
    return list.length ? `<a class="mc-d has${up ? ' up' : ''}${k === today ? ' today' : ''}" href="#event-${esc(list[0].id)}" title="${esc(list.map(e => e.title).join(' · '))}">${i + 1}</a>` : `<span class="mc-d${k === today ? ' today' : ''}">${i + 1}</span>`;
  })).join('');
  const next = evs.filter(eventIsUpcoming).sort((a, b) => String(a.start).localeCompare(String(b.start)))[0];
  const last = !next && evs.filter(e => !eventIsUpcoming(e)).sort((a, b) => String(b.start).localeCompare(String(a.start)))[0];
  const feat = next || last;
  return `<div class="mc-head"><b>${esc(first.toLocaleDateString('en-PH', { month: 'long', year: 'numeric' }))}</b><span><button type="button" data-mini="-1" aria-label="Previous month">‹</button><button type="button" data-mini="1" aria-label="Next month">›</button></span></div>
  <div class="mc-grid">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(w => `<span class="mc-w" aria-hidden="true">${w}</span>`).join('')}${cells}</div>
  ${feat ? `<a class="mc-next" href="#event-${esc(feat.id)}"><span>${next ? 'Next up' : 'Most recent'}</span><b>${esc(feat.title)}</b><em>${esc(fmtDate(feat.start, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }))}${feat.venue ? ' · ' + esc(feat.venue) : ''}</em></a>` : ''}
  <a class="link-arrow" href="#calendar">Open the full calendar</a>`;
}
function bindMini() {
  const box = $('.mini-cal-box'); if (!box) return;
  $$('[data-mini]', box).forEach(b => b.onclick = () => { const [y, m] = S.f.mini.split('-').map(Number); S.f.mini = ymKey(new Date(y, m - 1 + +b.dataset.mini, 1)); box.innerHTML = miniCal(); bindMini(); $(`[data-mini="${b.dataset.mini}"]`, box)?.focus(); });
}
function bindCal(el) {
  const go = (m, dir) => { S.f.cal = m; S._calDir = dir; renderEvents(); S._calDir = 0; };
  $$('[data-cal]', el).forEach(b => b.onclick = () => { const k = +b.dataset.cal; if (!k) return go(ymKey(new Date()), S.f.cal < ymKey(new Date()) ? 1 : -1); const [y, m] = S.f.cal.split('-').map(Number); go(ymKey(new Date(y, m - 1 + k, 1)), k); });
  $$('[data-calgo]', el).forEach(b => b.onclick = () => go(b.dataset.calgo, b.dataset.calgo > S.f.cal ? 1 : -1));
  /* on phones the day cell is the tap target (titles are reduced to dots) */
  $$('.cal-day.has', el).forEach(c => c.addEventListener('click', e => { if (!e.target.closest('a') && innerWidth <= 760) location.hash = c.dataset.first; }));
  const grid = $('.cal-grid', el); let x0 = null;
  grid?.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  grid?.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 60) $(`[data-cal="${dx < 0 ? 1 : -1}"]`, el)?.click(); });
}
function renderEvents() {
  const el = $('#evList'); if (!el) return;
  if (S.f.etab === 'calendar') { const yb = $('#evYears'); if (yb) yb.hidden = true; el.innerHTML = loading() ? skel(1) : calView(); bindCal(el); return; }
  const up = S.f.etab === 'upcoming';
  const all = pub(S.events).filter(e => eventIsUpcoming(e) === up && (S.f.etype === 'All' || e.type === S.f.etype));
  const yrs = [...new Set(all.map(e => ayOf(e.start)).filter(Boolean))].sort().reverse();
  const yb = $('#evYears'); if (yb) { yb.hidden = up || yrs.length < 2; yb.innerHTML = ['All', ...yrs].map(y => `<button class="chip" data-eyear="${esc(y)}" aria-pressed="${(S.f.eyear || 'All') === y}">${y === 'All' ? 'All years' : 'AY ' + esc(y)}</button>`).join(''); $$('[data-eyear]', yb).forEach(b => b.onclick = () => { S.f.eyear = b.dataset.eyear; renderEvents(); }); }
  const list = all.filter(e => up || !S.f.eyear || S.f.eyear === 'All' || ayOf(e.start) === S.f.eyear).sort((a, b) => up ? String(a.start).localeCompare(String(b.start)) : String(b.start).localeCompare(String(a.start)));
  el.innerHTML = loading() ? skel(1) : list.length ? `<div class="acts">${list.map(e => actRow({ kind: 'event', ref: e, date: e.start, title: e.title, type: e.type, where: e.venue, href: '#event-' + e.id, cover: e.cover })).join('')}</div>` : `<div class="empty"><h3>${up ? 'No upcoming events posted' : 'No past events yet'}</h3><p>${up ? 'Check back soon, or follow our social channels for announcements.' : 'Documentation of past activities will be archived here.'}</p></div>`;
}
V.events.after = () => {
  renderEvents();
  $$('[data-etab]').forEach(b => b.onclick = () => { S._etab = 1; S.f.etab = b.dataset.etab; $$('[data-etab]').forEach(x => x.setAttribute('aria-selected', x === b)); renderEvents(); });
  $$('[data-etype]').forEach(b => b.onclick = () => { S.f.etype = b.dataset.etype; $$('[data-etype]').forEach(x => x.setAttribute('aria-pressed', x === b)); renderEvents(); });
};
V.calendar.after = V.events.after;
V.event = id => {
  const e = S.events.find(x => x.id === id);
  if (!e) return loading() ? `<div class="wrap band">${skel(2)}</div>` : notFound('event');
  const sch = arr(e.schedule), link = safeUrl(e.link), up = eventIsUpcoming(e);
  const when = [fmtDate(e.start), fmtTime(e.start)].filter(Boolean).join(', ') + (e.end ? ' – ' + [fmtDate(e.end) !== fmtDate(e.start) ? fmtDate(e.end) : '', fmtTime(e.end)].filter(Boolean).join(', ') : '');
  return `<header class="page-head detail-hero"><div class="wrap"><div class="crumb"><a href="#events">← All events</a></div><div class="meta" style="margin-bottom:12px"><span class="tag">${esc(e.type)}</span>${statusPill(up ? 'Upcoming' : 'Completed')}</div><h1>${esc(e.title)}</h1><p class="lede">${esc(e.summary)}</p>
  <dl class="facts"><div><dt>Date and time</dt><dd>${esc(when || 'To be announced')}</dd></div><div><dt>Venue</dt><dd>${esc(e.venue || 'To be announced')}</dd></div><div><dt>Type</dt><dd>${esc(e.type || '—')}</dd></div><div><dt>Status</dt><dd>${up ? 'Upcoming' : 'Completed'}</dd></div></dl>
  <div class="media">${img(e.cover, e.title, e.id)}</div></div></header>
<section class="band"><div class="wrap"><div class="prose" style="margin:0 auto">
  <section><h2>About this event</h2>${e.description ? paras(e.description) : `<p>${esc(e.summary)}</p>`}${up && (link || precision(e.start) === 'd') ? `<p>${link ? `<a class="btn btn-orange" href="${esc(link)}" rel="noopener">Register ↗</a>` : ''}${precision(e.start) === 'd' ? `<button class="btn btn-line ${link ? 'ics-btn' : ''}" type="button" id="icsBtn">Add to my calendar</button>` : ''}</p>` : ''}</section>
  ${sch.length ? `<section><h2>Schedule</h2><table class="tbl"><tbody>${sch.map(r => { const [t, ...d] = r.split(/\s+[—–-]\s+/); return d.length ? `<tr><td style="white-space:nowrap;font-weight:600">${esc(t)}</td><td>${esc(d.join(' — '))}</td></tr>` : `<tr><td colspan="2">${esc(r)}</td></tr>`; }).join('')}</tbody></table></section>` : ''}
  ${e.documentation ? `<section><h2>Documentation and outcomes</h2>${paras(e.documentation)}</section>` : ''}
  ${arr(e.photos).length ? `<section><h2>Photographs</h2>${gallery(e.photos, e.title)}</section>` : ''}
</div></div></section>`;
};

/* .ics download so visitors can save an upcoming event to Google, Apple or Outlook calendars */
V.event.after = id => {
  const e = S.events.find(x => x.id === id), b = $('#icsBtn'); if (!e || !b) return;
  b.onclick = () => {
    const tx = v => String(v || '').replace(/\\/g, '\\\\').replace(/[;,]/g, m => '\\' + m).replace(/\r?\n/g, '\\n');
    const p2 = n => String(n).padStart(2, '0');
    const s = toDate(e.start), en = toDate(e.end), timed = /T\d/.test(String(e.start));
    const dt = d => `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}`, tm = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const endD = en && en > s ? en : timed ? new Date(s.getTime() + 2 * 3600e3) : new Date(s.getFullYear(), s.getMonth(), s.getDate() + 1);
    const endAllDay = en && en > s ? new Date(en.getFullYear(), en.getMonth(), en.getDate() + 1) : endD;
    const url = location.origin + location.pathname + '#event-' + e.id;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Viscan YouthMappers//Website//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      `UID:${e.id}@viscan-youthmappers`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')}`,
      timed ? `DTSTART:${tm(s)}` : `DTSTART;VALUE=DATE:${dt(s)}`,
      timed ? `DTEND:${tm(endD)}` : `DTEND;VALUE=DATE:${dt(endAllDay)}`,
      `SUMMARY:${tx(e.title)}`, e.venue ? `LOCATION:${tx(e.venue)}` : '', `DESCRIPTION:${tx((e.summary || '') + '\n' + url)}`, `URL:${url}`,
      'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    a.download = (e.id || 'event') + '.ics'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast('Calendar file downloaded');
  };
};

V.news = () => {
  const list = pub(S.news).filter(n => S.f.nkind === 'All' || n.kind === S.f.nkind).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const lead = list.find(n => n.featured) || list[0], rest = list.filter(n => n !== lead);
  return `${pageHead('News and publications', 'Stories from the map', 'Announcements, project accomplishments, research, member achievements and geospatial insights.', pbg('bgNews', '@images/activity-3.jpg'))}
<section class="band"><div class="wrap">
  <div class="filters" role="group" aria-label="Filter by type">${['All', ...NKINDS].map(c => `<button class="chip" data-nkind="${esc(c)}" aria-pressed="${S.f.nkind === c}">${esc(c)}</button>`).join('')}</div>
  ${loading() ? `<div class="grid3">${skel(3)}</div>` : lead ? `<a class="lead-story" href="#article-${esc(lead.id)}"><div class="media">${img(lead.cover, lead.title, lead.id)}</div><div><div class="meta"><span class="tag">${esc(lead.kind)}</span><span>${esc(fmtDate(lead.date))}</span></div><h2>${esc(lead.title)}</h2><p class="lede">${esc(lead.excerpt)}</p><span class="link-arrow">Read the story</span></div></a>
  <div class="grid3">${rest.map(n => `<a class="pcard" href="#article-${esc(n.id)}"><div class="media">${img(n.cover, n.title, n.id)}</div><div class="meta"><span class="tag">${esc(n.kind)}</span><span>${esc(fmtDate(n.date))}</span></div><h3>${esc(n.title)}</h3><p>${esc(n.excerpt)}</p></a>`).join('')}</div>` : (S.f.nkind !== 'All' ? '<div class="empty"><h3>Nothing in this category yet</h3><p>Choose another type of story.</p></div>' : empty('No stories published yet', 'News, publications and feature stories will be published here.'))}
</div></section>`;
};
V.news.after = () => $$('[data-nkind]').forEach(b => b.onclick = () => { S.f.nkind = b.dataset.nkind; render(true); });
V.article = id => {
  const n = S.news.find(x => x.id === id);
  if (!n) return loading() ? `<div class="wrap band">${skel(2)}</div>` : notFound('article');
  const link = safeUrl(n.link);
  return `<article class="band"><div class="wrap"><div class="article"><div class="crumb"><a href="#news">← News and publications</a></div><div class="meta" style="margin-bottom:14px"><span class="tag">${esc(n.kind)}</span><span>${esc(fmtDate(n.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</span>${n.author ? `<span>By ${esc(n.author)}</span>` : ''}</div><h1>${esc(n.title)}</h1><p class="lede">${esc(n.excerpt)}</p></div>
  <div class="media" style="aspect-ratio:21/9;margin:32px 0">${img(n.cover, n.title, n.id)}</div>
  <div class="article body">${paras(n.body)}${arr(n.photos).length ? `<h2 style="font-size:22px;margin-top:32px">Photos</h2>${gallery(n.photos, n.title)}` : ''}${link ? `<p style="margin-top:24px"><a class="btn btn-green" href="${esc(link)}" rel="noopener">${/facebook\.com/.test(link) ? 'View the post on Facebook' : 'Read the publication'} ↗</a></p>` : ''}</div></div></article>`;
};

V.join = () => {
  const a = S.myApp;
  const benefits = [
    ['Hands-on geospatial skills', 'Training in GIS, OpenStreetMap editing, field data collection and remote sensing, built around real projects.'],
    ['Learning and professional development', 'Workshops, mentoring from senior members and advisers, and a portfolio of mapping work you can show.'],
    ['Community engagement', 'Map with and for communities, producing open data for local planning and disaster preparedness.'],
    ['International collaboration', 'Connect with student mappers worldwide through the YouthMappers network and global mapping campaigns.'],
    ['Leadership experience', 'Lead committees, coordinate mapping parties and manage projects from proposal to output.'],
    ['Open to every program', 'No mapping background needed. Curiosity and commitment are what we look for.']
  ];
  return `${pageHead('Join us', 'Become a Viscan YouthMapper', 'Whatever your program or year level, we will teach you to map, and give you real work to map for.', pbg('bgJoin', '@images/activity-2.jpg'))}
<section class="band"><div class="wrap"><div class="kicker">Why join</div><h2>What membership gives you</h2><div class="benefits">${benefits.map(b => `<div><h3>${esc(b[0])}</h3><p>${esc(b[1])}</p></div>`).join('')}</div></div></section>
<section class="band band-alt" id="apply"><div class="wrap split">
  <div><div class="kicker">Membership application</div><h2>Apply in five minutes</h2><p class="muted">The membership committee reviews applications and contacts applicants by email. Fields marked <span class="req">*</span> are required.</p></div>
  <div id="joinBox">${a ? joinConfirm(a) : joinForm()}</div>
</div></section>`;
};
function joinConfirm(a) {
  return `<div class="confirm" tabindex="-1" id="confirmBox"><div class="kicker">Application received</div><h2>Thank you, ${esc(String(a.name || '').split(' ')[0] || 'mapper')}.</h2><p>Your application was submitted on ${esc(fmtDate(a.submittedAt, { day: 'numeric', month: 'long', year: 'numeric' }))}. The membership committee will contact you at <b>${esc(a.email)}</b>.</p><p class="small muted">Current status: <b>${esc(a.status || 'New')}</b></p><button class="btn btn-ghost btn-sm" id="editApp" type="button">Update my application</button></div>`;
}
function joinForm(a = {}) {
  const ints = arr(a.interests);
  return `<form class="form" id="joinForm" novalidate data-keep>
  <div class="field"><label for="j-name">Full name <span class="req">*</span></label><input type="text" id="j-name" name="name" autocomplete="name" required value="${esc(a.name)}"><div class="err"></div></div>
  <div class="field"><label for="j-email">Email address <span class="req">*</span></label><input type="email" id="j-email" name="email" autocomplete="email" required value="${esc(a.email)}"><div class="err"></div></div>
  <div class="row2"><div class="field"><label for="j-prog">Academic program <span class="req">*</span></label><input type="text" id="j-prog" name="program" required placeholder="e.g. BS Geodetic Engineering" value="${esc(a.program)}"><div class="err"></div></div>
  <div class="field"><label for="j-year">Year level <span class="req">*</span></label><select id="j-year" name="year" required><option value="">Select</option>${YEARS.map(y => `<option ${a.year === y ? 'selected' : ''}>${y}</option>`).join('')}</select><div class="err"></div></div></div>
  <fieldset class="field" id="j-int"><legend>Areas of interest <span class="req">*</span></legend><div class="checks">${INTERESTS.map((x, i) => `<label><input type="checkbox" name="interests" value="${esc(x)}" ${ints.includes(x) ? 'checked' : ''}> ${esc(x)}</label>`).join('')}</div><div class="err"></div></fieldset>
  <div class="field"><label for="j-mot">Motivation for joining <span class="req">*</span></label><textarea id="j-mot" name="motivation" required maxlength="2000" aria-describedby="j-mot-h">${esc(a.motivation)}</textarea><div class="hint" id="j-mot-h">At least 40 characters. What do you hope to learn or contribute?</div><div class="err"></div></div>
  <div class="field"><label class="chk"><input type="checkbox" name="consent" ${a.name ? 'checked' : ''}> I agree that my information will be used only to process my membership, in line with the Data Privacy Act of 2012. <span class="req">*</span></label><div class="err"></div></div>
  <div class="hp" aria-hidden="true"><label>Leave this empty <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
  <div><button class="btn btn-orange" type="submit">Submit application</button></div>
  <p class="small muted" id="joinNote"></p>
</form>`;
}
function validate(form, rules) {
  let ok = true, first = null;
  for (const [name, test, msg] of rules) {
    const els = form.elements[name], fld = (els.length && !els.tagName ? els[0] : els).closest('.field');
    const bad = !test(els);
    fld.classList.toggle('bad', bad); $('.err', fld).textContent = bad ? msg : '';
    const inp = els.length && !els.tagName ? els[0] : els; inp.setAttribute('aria-invalid', bad);
    if (bad && ok) { ok = false; first = inp; }
  }
  first?.focus(); return ok;
}
const val = e => String(e.value || '').trim();
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
V.join.after = () => {
  const box = $('#joinBox');
  const bind = () => {
    $('#editApp')?.addEventListener('click', () => { box.innerHTML = joinForm(S.myApp); bind(); });
    const f = $('#joinForm'); if (!f) return;
    f.addEventListener('submit', async ev => {
      ev.preventDefault();
      const ok = validate(f, [
        ['name', e => val(e).length >= 3, 'Enter your full name.'],
        ['email', e => isEmail(val(e)), 'Enter a valid email address.'],
        ['program', e => val(e).length >= 2, 'Enter your academic program.'],
        ['year', e => !!e.value, 'Choose your year level.'],
        ['interests', e => [...e].some(x => x.checked), 'Choose at least one area of interest.'],
        ['motivation', e => val(e).length >= 40, 'Tell us a little more (at least 40 characters).'],
        ['consent', e => e.checked, 'Please agree to the data privacy statement.']
      ]);
      if (!ok) return;
      const note = $('#joinNote');
      if (f.elements.website && f.elements.website.value) { box.innerHTML = joinConfirm({ name: val(f.name), email: val(f.email), submittedAt: new Date().toISOString() }); return; }
      if (!S.db || (!S.me && !SB())) { note.textContent = 'Applications can only be submitted by signed-in visitors with access to this site. Please email us instead (see the Contact page).'; return; }
      const data = { name: val(f.name), email: val(f.email), program: val(f.program), year: f.year.value, interests: [...f.elements.interests].filter(x => x.checked).map(x => x.value), motivation: val(f.motivation), status: S.myApp?.status || 'New', submittedAt: S.myApp?.submittedAt || new Date().toISOString(), updatedAt: new Date().toISOString() };
      const btn = $('button[type=submit]', f); btn.disabled = true; btn.textContent = 'Submitting…';
      try { const appId = SB() ? 'app-' + (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36)) : S.me; if (SB() && S.myApp && S.myApp._id) { data.previous = S.myApp._id; } await S.db.doc('applications/' + appId).set(data); S.myApp = { ...data, _id: appId }; try { localStorage.setItem('vym-application', JSON.stringify({ name: data.name, email: data.email, program: data.program, year: data.year, interests: data.interests, motivation: data.motivation, submittedAt: data.submittedAt, status: 'New', _id: appId })); } catch { } box.innerHTML = joinConfirm(data); bind(); $('#confirmBox')?.focus(); toast('Application submitted'); }
      catch (e) { btn.disabled = false; btn.textContent = 'Submit application'; note.textContent = e?.code === 'invalid_argument' ? (SB() ? 'The form could not be submitted. Please try again, or email the organization instead.' : 'Your access to this site is view-only, so the form cannot be submitted here. Please email the organization instead.') : 'Something went wrong. Please try again in a moment.'; }
    });
  };
  bind();
};

V.contact = () => {
  const st = S.set, lat = num(st.lat), lon = num(st.lon);
  const soc = socials();
  return `${pageHead('Contact', 'Work with us', 'Partnerships, mapping requests, media inquiries, or a question about joining. We read every message.', pbg('bgContact', { map: [HOME().lat, HOME().lon, 15] }))}
<section class="band"><div class="wrap split">
  <div>
    <ul class="contact-list">
      <li><b>Official email</b>${st.email ? `<a href="mailto:${esc(st.email)}">${esc(st.email)}</a>` : '<span class="muted">To be announced</span>'}</li>
      <li><b>University affiliation</b>${esc(st.university || 'Visayas State University')}</li>
      <li><b>Location</b>${st.address ? esc(st.address) : '<span class="muted">To be confirmed by the officers</span>'}${lat != null && lon != null ? `<div class="small muted tnum">${dms(lat, 'N', 'S')}, ${dms(lon, 'E', 'W')}</div>` : ''}</li>
    </ul>
    <h3>Follow us</h3>${soc.length ? `<div class="social">${soc.map(([l, u]) => `<a href="${esc(u)}" rel="noopener">${esc(l)}</a>`).join('')}</div>` : '<p class="muted">Social media links will be added soon.</p>'}
  </div>
  <div><h2 style="font-size:26px">Send a message</h2>
  <form class="form" id="contactForm" novalidate data-keep>
    <div class="row2"><div class="field"><label for="c-name">Name <span class="req">*</span></label><input type="text" id="c-name" name="name" autocomplete="name"><div class="err"></div></div>
    <div class="field"><label for="c-email">Email <span class="req">*</span></label><input type="email" id="c-email" name="email" autocomplete="email"><div class="err"></div></div></div>
    <div class="field"><label for="c-sub">Topic <span class="req">*</span></label><select id="c-sub" name="subject"><option value="">Select</option><option>General inquiry</option><option>Partnership or collaboration</option><option>Mapping request</option><option>Media inquiry</option><option>Membership question</option></select><div class="err"></div></div>
    <div class="field"><label for="c-msg">Message <span class="req">*</span></label><textarea id="c-msg" name="message" maxlength="3000"></textarea><div class="err"></div></div>
    <div class="hp" aria-hidden="true"><label>Leave this empty <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div><div><button class="btn btn-green" type="submit">Send message</button></div><p class="small muted" id="contactNote" role="status">${esc(S.flash || '')}</p>
  </form></div>
</div></section>
<section class="band band-alt"><div class="wrap"><div class="kicker">Find us</div><h2>Our university location</h2>
  <div class="map" id="cMap"></div><div class="map-foot" id="cMapFoot"></div>
</div></section>`;
};
/* ---------- merch ---------- */
const MSTAT = ['Available', 'Pre-order', 'Limited stock', 'Sold out'];
const peso = v => num(v) == null ? '' : '₱' + num(v).toLocaleString('en-PH', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const merchOn = () => !!(S.merch && S.merch.enabled);
const merchItems = () => (S.merch && Array.isArray(S.merch.items) ? S.merch.items : []).filter(i => i && i.name && i.published !== false).sort((a, b) => (num(a.order) ?? 999) - (num(b.order) ?? 999));
const mStat = s => `<span class="m-stat m-${String(s || 'Available').toLowerCase().replace(/[^a-z]+/g, '-')}">${esc(s || 'Available')}</span>`;
function merchCard(it, i) {
  const ph = [it.photo].concat(arr(it.photos)).filter(x => srcOf(x));
  return `<button type="button" class="merch-card" data-mi="${i}" aria-label="${esc(it.name)}, ${esc(peso(it.price))}. View details">
    <div class="merch-ph">${ph[0] ? `<img src="${esc(srcOf(ph[0]))}" alt="" loading="lazy">${ph[1] ? `<img class="alt" src="${esc(srcOf(ph[1]))}" alt="" loading="lazy">` : ''}` : `<div class="merch-noph">Photo coming soon</div>`}${mStat(it.status)}</div>
    <div class="merch-info"><h3>${esc(it.name)}</h3>${it.price != null && it.price !== '' ? `<b class="merch-price">${esc(peso(it.price))}</b>` : ''}</div>
    ${it.sizes || it.colors ? `<div class="merch-opts">${it.sizes ? `<span>${esc(it.sizes)}</span>` : ''}${it.colors ? `<span>${esc(it.colors)}</span>` : ''}</div>` : ''}
  </button>`;
}
function merchDetail(it) {
  const ph = [it.photo].concat(arr(it.photos)).filter(x => srcOf(x)), m = S.merch || {}, link = safeUrl(m.orderLink), sold = it.status === 'Sold out';
  modal(it.name, `<div class="md">
    <div class="md-ph">${ph.length ? `<img id="mdMain" src="${esc(srcOf(ph[0]))}" alt="${esc(it.name)}">${ph.length > 1 ? `<div class="md-thumbs">${ph.map((p, k) => `<button type="button" data-mdp="${esc(srcOf(p))}" aria-label="Photo ${k + 1}" ${k ? '' : 'aria-current="true"'}><img src="${esc(srcOf(p))}" alt=""></button>`).join('')}</div>` : ''}` : '<div class="merch-noph">Photo coming soon</div>'}</div>
    <div class="md-info">${mStat(it.status)}${it.price != null && it.price !== '' ? `<p class="md-price">${esc(peso(it.price))}</p>` : ''}${it.desc ? paras(it.desc) : ''}
    <dl class="md-dl">${it.sizes ? `<div><dt>Sizes</dt><dd>${esc(it.sizes)}</dd></div>` : ''}${it.colors ? `<div><dt>Colours</dt><dd>${esc(it.colors)}</dd></div>` : ''}</dl>
    ${sold ? '<p class="muted">This item is sold out.</p>' : link ? `<a class="btn btn-orange" href="${esc(link)}" rel="noopener">Order now ↗</a>` : '<a class="btn btn-orange" href="#contact" data-close>Message us to order</a>'}</div></div>`, b => {
    $$('[data-mdp]', b).forEach(t => t.onclick = () => { $('#mdMain', b).src = t.dataset.mdp; $$('[data-mdp]', b).forEach(x => x.toggleAttribute('aria-current', x === t)); });
    $$('a[data-close]', b).forEach(a => a.addEventListener('click', () => closeModal()));
  });
}
V.merch = () => {
  const m = S.merch || {}, items = merchItems(), link = safeUrl(m.orderLink);
  if (!merchOn() && !S.role) return `${pageHead('Official merchandise', 'Viscan YouthMappers merch', '', pbg('bgMerch', '@images/activity-2.jpg'))}<section class="band"><div class="wrap">${empty('Merch is not available right now', 'Follow our social channels for the next release.')}</div></section>`;
  const cover = items.map(i => i.photo).find(x => srcOf(x));
  return `${pageHead('Official merchandise', m.headline || 'Official Viscan YouthMappers merch', m.intro || '', pbg('bgMerch', cover || '@images/activity-2.jpg'))}
${!merchOn() ? '<div class="sysbar"><div class="wrap">Preview: the merch page is hidden from visitors. Turn it on in Dashboard → Merch.</div></div>' : ''}
<section class="band"><div class="wrap">
  <div class="sec-head"><div><div class="kicker">The collection</div><h2>${items.length ? `${items.length} item${items.length === 1 ? '' : 's'}` : 'Items coming soon'}</h2></div>${m.deadline ? `<span class="merch-deadline">Orders close ${esc(fmtDate(m.deadline, { day: 'numeric', month: 'long', year: 'numeric' }))}</span>` : ''}</div>
  ${items.length ? `<div class="merch-grid">${items.map(merchCard).join('')}</div>` : empty('Items are being added', 'Products will appear here once officers add them in the dashboard.')}
</div></section>
<section class="band band-alt" id="how-to-order"><div class="wrap split">
  <div><div class="kicker">How to order</div><h2>Get yours</h2>${link ? `<p><a class="btn btn-orange" href="${esc(link)}" rel="noopener">Order now ↗</a></p>` : ''}</div>
  <div class="prose">${m.howTo ? paras(m.howTo) : '<p>Ordering details will be posted here. For questions, <a href="#contact">send us a message</a>.</p>'}</div>
</div></section>`;
};
V.merch.after = () => {
  const items = merchItems();
  $$('[data-mi]').forEach(b => b.onclick = () => merchDetail(items[+b.dataset.mi]));
};

function socials() {
  const st = S.set;
  return [['Facebook', st.facebook], ['Instagram', st.instagram], ['X', st.x], ['LinkedIn', st.linkedin], ['YouTube', st.youtube], ['OpenStreetMap', st.osm]].map(([l, u]) => [l, safeUrl(u)]).filter(x => x[1]);
}
V.contact.after = () => {
  const st = S.set, lat = num(st.lat), lon = num(st.lon);
  mountMap($('#cMap'), lat != null && lon != null ? [{ lat, lon, label: st.university || 'Visayas State University', sub: st.address || '' }] : [], { foot: $('#cMapFoot'), label: 'University location map', empty: 'The map will show our location once officers confirm it.' });
  const f = $('#contactForm');
  f.addEventListener('submit', async ev => {
    ev.preventDefault();
    if (!validate(f, [['name', e => val(e).length >= 2, 'Enter your name.'], ['email', e => isEmail(val(e)), 'Enter a valid email address.'], ['subject', e => !!e.value, 'Choose a topic.'], ['message', e => val(e).length >= 10, 'Write a message of at least 10 characters.']])) return;
    const note = $('#contactNote');
    if (f.elements.website && f.elements.website.value) { f.reset(); note.textContent = 'Thank you.'; return; }
    if (!S.db || (!S.me && !SB())) { note.textContent = st.email ? `Messages can only be sent by signed-in visitors. Email us at ${st.email}.` : 'Messages can only be sent by signed-in visitors with access to this site.'; return; }
    const btn = $('button[type=submit]', f); btn.disabled = true;
    try {
      const ref = S.db.doc('messages/' + (SB() ? 'msg-' + (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36)) : S.me)), cur = SB() ? { exists: false } : await ref.get();
      const items = (cur.exists ? arr(cur.data().items) : []).slice(-49);
      items.push({ name: val(f.name), email: val(f.email), subject: f.subject.value, message: val(f.message), at: new Date().toISOString() });
      await ref.set({ items, last: new Date().toISOString() });
      f.reset(); delete f.dataset.dirty; S.flash = note.textContent = 'Thank you. Your message was received and an officer will reply by email.'; toast('Message sent');
    } catch (e) { note.textContent = e?.code === 'invalid_argument' ? 'Your access to this site is view-only, so messages cannot be sent here.' + (st.email ? ` Email ${st.email} instead.` : '') : 'Something went wrong. Please try again.'; }
    btn.disabled = false;
  });
};

function notFound(what = 'page') { return `<section class="band"><div class="wrap"><div class="empty"><h3>We couldn't find that ${esc(what)}</h3><p>It may have been moved or unpublished.</p><a class="btn btn-green btn-sm" href="#home">Back to home</a></div></div></section>`; }

/* ---------- admin ---------- */
const F = {
  projects: [
    { k: 'title', l: 'Project title', req: 1 }, { k: 'category', l: 'Category', t: 'select', o: CATS, req: 1 }, { k: 'status', l: 'Status', t: 'select', o: PSTAT, req: 1 },
    { k: 'location', l: 'Location', req: 1, h: 'e.g. Barangay, municipality, province' }, { k: 'summary', l: 'Short description', t: 'textarea', req: 1, h: 'Shown on cards (1–2 sentences).' },
    { k: 'cover', l: 'Project image', t: 'image' }, { k: 'featured', l: 'Feature on the homepage', t: 'check' }, { k: 'published', l: 'Published (visible to the public)', t: 'check', d: true },
    { k: 'startDate', l: 'Start date', t: 'date', half: 1 }, { k: 'endDate', l: 'End date', t: 'date', half: 1 },
    { k: 'overview', l: 'Project overview', t: 'textarea' }, { k: 'background', l: 'Background', t: 'textarea' }, { k: 'objectives', l: 'Objectives', t: 'list', h: 'One per line.' },
    { k: 'coverage', l: 'Geographic coverage', t: 'textarea' }, { k: 'lat', l: 'Latitude (decimal degrees)', t: 'number', half: 1 }, { k: 'lon', l: 'Longitude (decimal degrees)', t: 'number', half: 1 },
    { k: 'area', l: 'Coverage outline (optional)', t: 'textarea', h: 'One "latitude, longitude" pair per line; drawn as a polygon on the map.' },
    { k: 'methodology', l: 'Methodology', t: 'textarea' }, { k: 'tools', l: 'Technologies and tools', t: 'list', h: 'One per line, e.g. QGIS, JOSM, OpenStreetMap.' }, { k: 'members', l: 'Participating members', t: 'list', h: 'One name per line.' },
    { k: 'outputs', l: 'Project outputs', t: 'list', h: 'One per line.' }, { k: 'impact', l: 'Community impact', t: 'textarea' }, { k: 'photos', l: 'Photo documentation', t: 'images' }, { k: 'link', l: 'Resources link (https://)', t: 'url' }
  ],
  events: [
    { k: 'title', l: 'Event title', req: 1 }, { k: 'type', l: 'Type', t: 'select', o: ETYPES, req: 1 }, { k: 'start', l: 'Starts', t: 'when', req: 1, half: 1, h: 'YYYY-MM-DD, or YYYY-MM-DDTHH:MM with time; YYYY-MM if the day is unknown.' }, { k: 'end', l: 'Ends', t: 'when', half: 1 },
    { k: 'venue', l: 'Venue', req: 1 }, { k: 'summary', l: 'Short description', t: 'textarea', req: 1 }, { k: 'cover', l: 'Event image', t: 'image' }, { k: 'published', l: 'Published', t: 'check', d: true },
    { k: 'description', l: 'Full description', t: 'textarea' }, { k: 'schedule', l: 'Schedule', t: 'list', h: 'One line each: "8:00 AM — Registration".' },
    { k: 'documentation', l: 'Documentation and outcomes', t: 'textarea' }, { k: 'photos', l: 'Photographs', t: 'images' }, { k: 'link', l: 'Registration link (https://)', t: 'url' }
  ],
  news: [
    { k: 'title', l: 'Headline', req: 1 }, { k: 'kind', l: 'Type', t: 'select', o: NKINDS, req: 1 }, { k: 'date', l: 'Date', t: 'when', req: 1, half: 1, h: 'YYYY-MM-DD; YYYY-MM or YYYY if not exact.' }, { k: 'author', l: 'Author', half: 1 },
    { k: 'excerpt', l: 'Excerpt', t: 'textarea', req: 1 }, { k: 'cover', l: 'Cover image', t: 'image' }, { k: 'body', l: 'Article body', t: 'textarea', req: 1, h: 'Separate paragraphs with a blank line.', tall: 1 },
    { k: 'photos', l: 'Photos', t: 'images' }, { k: 'featured', l: 'Feature as lead story', t: 'check' }, { k: 'published', l: 'Published', t: 'check', d: true }, { k: 'link', l: 'Publication or post link (https://)', t: 'url' }
  ],
  people: [
    { k: 'name', l: 'Full name', req: 1 }, { k: 'position', l: 'Position', req: 1 }, { k: 'group', l: 'Directory section', t: 'select', o: GROUPS.map(g => g[1]), ov: GROUPS.map(g => g[0]), req: 1 },
    { k: 'order', l: 'Sort order', t: 'number', h: 'Lower numbers appear first.' }, { k: 'photo', l: 'Professional photograph', t: 'image' }, { k: 'expertise', l: 'Area of expertise' },
    { k: 'bio', l: 'Short biography', t: 'textarea' }, { k: 'link', l: 'LinkedIn or portfolio (https://)', t: 'url' }
  ],
  awards: [
    { k: 'title', l: 'Award or honour', req: 1 }, { k: 'year', l: 'Year', req: 1, half: 1, h: 'e.g. 2024' }, { k: 'level', l: 'Type', t: 'select', o: AWLEVELS, req: 1, half: 1 },
    { k: 'giver', l: 'Awarded by', req: 1 }, { k: 'recipient', l: 'Recipient (for member honours)' }, { k: 'description', l: 'Description', t: 'textarea' },
    { k: 'photo', l: 'Photo or certificate', t: 'image' }, { k: 'link', l: 'Source link (https://)', t: 'url' }
  ],
  terms: [
    { k: 'year', l: 'Academic year', req: 1, half: 1, h: 'e.g. 2025-2026' }, { k: 'label', l: 'Label', half: 1, h: 'e.g. Interim officers' },
    { k: 'officers', l: 'Officers', t: 'list', req: 1, h: 'One per line: "Position — Full name".' }, { k: 'committee', l: 'Committee heads', t: 'list', h: 'One per line: "Committee — Full name" or just the name.' },
    { k: 'advisers', l: 'Advisers', t: 'list', h: 'One name per line.' }, { k: 'photo', l: 'Officers photo or announcement graphic', t: 'image' }, { k: 'notes', l: 'Notes', t: 'textarea' }, { k: 'source', l: 'Source link (https://)', t: 'url' }
  ],
  site: [
    { sec: 'Homepage' }, { k: 'heroHeadline', l: 'Hero headline' }, { k: 'heroSub', l: 'Hero supporting text', t: 'textarea' }, { k: 'heroImage', l: 'Hero background image (satellite or aerial photo, optional)', t: 'image' },
    { k: 'logo', l: 'Official logo', t: 'image' }, { k: 'intro', l: 'Organization introduction', t: 'textarea' }, { k: 'ctaTitle', l: 'Call-to-action title' }, { k: 'ctaText', l: 'Call-to-action text', t: 'textarea' },
    { sec: 'About us' }, { k: 'aboutDraft', l: 'Mark About text as draft', t: 'check' }, { k: 'background', l: 'Organizational background', t: 'textarea', tall: 1 }, { k: 'vision', l: 'Vision', t: 'textarea' }, { k: 'mission', l: 'Mission', t: 'textarea' },
    { k: 'values', l: 'Core values', t: 'list', h: 'One per line: "Integrity — description".' }, { k: 'objectives', l: 'Objectives', t: 'list', h: 'One per line.' }, { k: 'milestones', l: 'History and milestones', t: 'list', h: 'One per line: "2027 — event".' },
    { k: 'network', l: 'Relationship with the YouthMappers network', t: 'textarea' },
    { sec: 'Contact' }, { k: 'email', l: 'Official email', t: 'email' }, { k: 'university', l: 'University affiliation' }, { k: 'address', l: 'Location / address', t: 'textarea' },
    { k: 'lat', l: 'Latitude', t: 'number', half: 1 }, { k: 'lon', l: 'Longitude', t: 'number', half: 1 },
    { k: 'facebook', l: 'Facebook URL', t: 'url' }, { k: 'instagram', l: 'Instagram URL', t: 'url' }, { k: 'x', l: 'X URL', t: 'url' }, { k: 'linkedin', l: 'LinkedIn URL', t: 'url' }, { k: 'youtube', l: 'YouTube URL', t: 'url' }, { k: 'osm', l: 'OpenStreetMap / chapter page URL', t: 'url' }
  ]
};
F.merch = [
  { k: 'enabled', l: 'Show the merch page (menu link and homepage banner)', t: 'check' },
  { k: 'headline', l: 'Headline', h: 'e.g. Official Viscan YouthMappers merch' }, { k: 'intro', l: 'Short introduction', t: 'textarea', h: 'One or two sentences shown on the homepage banner and merch page.' },
  { k: 'orderLink', l: 'Order form link (https://)', t: 'url', h: 'Google Form, Facebook post or shop page. Leave blank and visitors are sent to the Contact page.' },
  { k: 'deadline', l: 'Orders close on', t: 'date', half: 1 },
  { k: 'howTo', l: 'How to order', t: 'textarea', tall: 1, h: 'Payment options, pick-up or delivery, and who to contact. Separate paragraphs with a blank line.' }
];
F.merchItem = [
  { k: 'name', l: 'Item name', req: 1 }, { k: 'price', l: 'Price in pesos', t: 'number', half: 1 }, { k: 'status', l: 'Status', t: 'select', o: MSTAT, half: 1 },
  { k: 'desc', l: 'Description', t: 'textarea', h: 'Material, design details, what is included.' },
  { k: 'sizes', l: 'Sizes', half: 1, h: 'e.g. XS, S, M, L, XL' }, { k: 'colors', l: 'Colours', half: 1, h: 'e.g. Forest green, White' },
  { k: 'photo', l: 'Main photo', t: 'image' }, { k: 'photos', l: 'More photos', t: 'images' },
  { k: 'order', l: 'Sort order', t: 'number', h: 'Lower numbers appear first.' }, { k: 'published', l: 'Published (visible to the public)', t: 'check', d: true }
];
/* merch lives in one document, site/merch, so it is covered by the existing "site" database rules */
async function saveMerch(patch, msg) {
  try { const cur = await S.db.doc('site/merch').get(); await S.db.doc('site/merch').set({ ...(cur.exists ? cur.data() : {}), ...patch, updatedAt: new Date().toISOString() }); toast(msg); soon(); return true; }
  catch (e) { toast(errText(e), true); return false; }
}
function bindMerchAdmin(ap) {
  const mf = $('#merchForm', ap);
  if (mf) mf.addEventListener('submit', async e => { e.preventDefault(); const d = readForm(mf, F.merch); if (!d) return; if (await saveMerch(d, d.enabled ? 'Merch page saved and live' : 'Shop details saved')) delete mf.dataset.dirty; });
  const items = () => (S.merch && Array.isArray(S.merch.items) ? S.merch.items : []);
  const edit = it => modal(it ? 'Edit item' : 'Add item', `<form class="form" id="miForm" novalidate>${formHTML(F.merchItem, it || {})}<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px"><button class="btn btn-green" type="submit">${it ? 'Save changes' : 'Add item'}</button><button class="btn btn-ghost" type="button" data-close>Cancel</button></div></form>`, body => {
    bindImages(body);
    $('#miForm', body).addEventListener('submit', async e => {
      e.preventDefault(); const d = readForm(e.target, F.merchItem); if (!d) return;
      const list = items().slice(), id = it?.id || slug(d.name), next = { ...(it || {}), ...d, id };
      const k = list.findIndex(x => x.id === id); if (k >= 0) list[k] = next; else list.push(next);
      if (await saveMerch({ items: list }, it ? 'Item saved' : 'Item added')) closeModal();
    });
  });
  $('[data-madd]', ap)?.addEventListener('click', () => edit(null));
  $$('[data-medit]', ap).forEach(b => b.onclick = () => edit(items().find(x => x.id === b.dataset.medit)));
  $$('[data-mdel]', ap).forEach(b => b.onclick = () => { const it = items().find(x => x.id === b.dataset.mdel); confirmBox(`Delete “${it?.name}”? This cannot be undone.`, 'Delete item', () => saveMerch({ items: items().filter(x => x.id !== b.dataset.mdel) }, 'Item deleted')); });
}
const LABEL = { projects: 'Project', events: 'Event', news: 'Article', people: 'Profile', awards: 'Award', terms: 'Officer term' };
function fieldHTML(f, v) {
  const id = 'f-' + f.k, R = f.req ? ' <span class="req">*</span>' : '', H = f.h ? `<div class="hint">${esc(f.h)}</div>` : '';
  if (f.t === 'check') return `<div class="field"><label class="chk"><input type="checkbox" name="${f.k}" ${(v ?? f.d) ? 'checked' : ''}> ${esc(f.l)}</label></div>`;
  let inp;
  if (f.t === 'select') inp = `<select id="${id}" name="${f.k}"><option value="">Select</option>${f.o.map((o, i) => { const ov = f.ov ? f.ov[i] : o; return `<option value="${esc(ov)}" ${v === ov ? 'selected' : ''}>${esc(o)}</option>`; }).join('')}</select>`;
  else if (f.t === 'textarea') inp = `<textarea id="${id}" name="${f.k}" ${f.tall ? 'style="min-height:240px"' : ''}>${esc(v)}</textarea>`;
  else if (f.t === 'list') inp = `<textarea id="${id}" name="${f.k}">${esc(arr(v).join('\n'))}</textarea>`;
  else if (f.t === 'image' || f.t === 'images') { const ids = (f.t === 'image' ? [v] : arr(v)).filter(i => srcOf(i)); inp = `<div class="img-field" data-img="${f.k}" data-multi="${f.t === 'images'}" data-val="${esc(JSON.stringify(ids))}"><div class="thumbs" style="display:contents"></div><label class="btn btn-ghost btn-sm">${f.t === 'images' ? 'Add photos' : 'Upload image'}<input type="file" accept="image/*" ${f.t === 'images' ? 'multiple' : ''} hidden></label></div>`; }
  else { const ty = { number: 'number', date: 'date', datetime: 'datetime-local', url: 'url', email: 'email' }[f.t] || 'text'; if (f.t === 'when') f.ph = 'e.g. 2026-11-19'; inp = `<input type="${ty}" id="${id}" name="${f.k}" ${ty === 'number' ? 'step="any"' : ''} ${f.ph ? `placeholder="${esc(f.ph)}"` : ''} value="${esc(v)}">`; }
  return `<div class="field"><label for="${id}">${esc(f.l)}${R}</label>${inp}${H}<div class="err"></div></div>`;
}
function formHTML(schema, data) {
  let out = '', half = [];
  const flush = () => { if (half.length) { out += `<div class="row2">${half.join('')}</div>`; half = []; } };
  for (const f of schema) {
    if (f.sec) { flush(); out += `<h3 style="margin-top:18px;padding-top:18px;border-top:2px solid var(--ink)">${esc(f.sec)}</h3>`; continue; }
    const h = fieldHTML(f, data[f.k]);
    if (f.half) { half.push(h); if (half.length === 2) flush(); } else { flush(); out += h; }
  }
  flush(); return out;
}
function drawThumbs(box) {
  const ids = JSON.parse(box.dataset.val || '[]');
  $('.thumbs', box).innerHTML = ids.map((id, i) => `<div class="thumb"><img src="${esc(srcOf(id))}" alt=""><button type="button" data-rm="${i}" aria-label="Remove image">✕</button></div>`).join('');
}
async function shrink(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file), k = Math.min(1, 1920 / Math.max(bmp.width, bmp.height));
    if (k === 1 && file.size < 900000) return file;
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise(r => c.toBlob(b => r(b || file), 'image/jpeg', .84));
  } catch { return file; }
}
function bindImages(root) {
  $$('[data-img]', root).forEach(box => {
    drawThumbs(box);
    box.addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (!b) return; const ids = JSON.parse(box.dataset.val); ids.splice(+b.dataset.rm, 1); box.dataset.val = JSON.stringify(ids); drawThumbs(box); });
    $('input[type=file]', box).addEventListener('change', async e => {
      if (!S.assets) { toast('Image uploads need Editor access.', true); return; }
      const files = [...e.target.files]; e.target.value = '';
      const lab = $('label', box); const old = lab.firstChild.textContent; lab.firstChild.textContent = 'Uploading…';
      for (const file of files) {
        try { const r = await S.assets.upload(await shrink(file)); const ids = box.dataset.multi === 'true' ? JSON.parse(box.dataset.val) : []; ids.push(r.id); box.dataset.val = JSON.stringify(ids); drawThumbs(box); const fm = box.closest('form'); if (fm) fm.dataset.dirty = '1'; }
        catch { toast('Upload failed: ' + file.name, true); }
      }
      lab.firstChild.textContent = old;
    });
  });
}
function readForm(form, schema) {
  const d = {}; let ok = true;
  for (const f of schema) {
    if (f.sec) continue;
    if (f.t === 'image' || f.t === 'images') { const ids = JSON.parse($(`[data-img="${f.k}"]`, form).dataset.val || '[]'); d[f.k] = f.t === 'image' ? (ids[0] || '') : ids; continue; }
    const el = form.elements[f.k]; if (!el) continue;
    let v = f.t === 'check' ? el.checked : f.t === 'list' ? arr(el.value) : f.t === 'number' ? num(el.value) : el.value.trim();
    let msg = '';
    if (f.req && (v === '' || v == null)) msg = 'Required.';
    else if (f.t === 'url' && v && !safeUrl(v)) msg = 'Use a full https:// link.';
    else if (f.t === 'email' && v && !isEmail(v)) msg = 'Enter a valid email.';
    else if (f.t === 'when' && v && !(/^\d{4}(-\d{2}(-\d{2}(T\d{2}:\d{2})?)?)?$/.test(v) && toDate(v))) msg = 'Use YYYY, YYYY-MM, YYYY-MM-DD or YYYY-MM-DDTHH:MM.';
    else if ((f.k === 'lat' && v != null && Math.abs(v) > 90) || (f.k === 'lon' && v != null && Math.abs(v) > 180)) msg = 'Out of range.';
    const fld = el.closest('.field'); if (fld && f.t !== 'check') { fld.classList.toggle('bad', !!msg); $('.err', fld).textContent = msg; }
    if (msg) { if (ok) el.focus(); ok = false; }
    d[f.k] = v;
  }
  return ok ? d : null;
}
function modal(title, html, onOpen) {
  const m = $('#modal'); $('#modalTitle').textContent = title; $('#modalBody').innerHTML = html; m.hidden = false; S._lastFocus = document.activeElement;
  document.body.style.overflow = 'hidden'; onOpen?.($('#modalBody')); setTimeout(() => $('input,select,textarea,button', $('#modalBody'))?.focus(), 30);
}
function closeModal() { $('#modal').hidden = true; document.body.style.overflow = ''; S._lastFocus?.focus?.(); }
function confirmBox(text, yes, cb) {
  modal('Please confirm', `<p>${esc(text)}</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-danger" id="cfYes" type="button">${esc(yes)}</button><button class="btn btn-ghost" data-close type="button">Cancel</button></div>`, b => $('#cfYes', b).onclick = async () => { await cb(); closeModal(); });
}
function errText(e) { return e?.code === 'invalid_argument' ? 'Your role does not allow this change.' : e?.code === 'quota_exceeded' ? 'The site database is full. Remove old items first.' : 'Could not save. Check your connection and try again.'; }
function editItem(col, item) {
  const schema = F[col], isNew = !item;
  modal(`${isNew ? 'Add' : 'Edit'} ${LABEL[col].toLowerCase()}`, `<form class="form" id="edForm" novalidate>${formHTML(schema, item || {})}<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px"><button class="btn btn-green" type="submit">${isNew ? 'Create' : 'Save changes'}</button><button class="btn btn-ghost" type="button" data-close>Cancel</button></div></form>`, body => {
    bindImages(body);
    $('#edForm', body).addEventListener('submit', async e => {
      e.preventDefault(); const d = readForm(e.target, schema); if (!d) return;
      const id = item?.id || slug(d.title || d.name || ('ay-' + (d.year || ''))), b = $('button[type=submit]', e.target); b.disabled = true;
      const { id: _, ...rest } = item || {};
      try { await S.db.doc(`${col}/${id}`).set({ ...rest, ...d, updatedAt: new Date().toISOString(), ...(isNew ? { createdAt: new Date().toISOString() } : {}) }); closeModal(); toast(`${LABEL[col]} saved`); }
      catch (er) { toast(errText(er), true); b.disabled = false; }
    });
  });
}
const can = t => !!S.role && PERMS[S.role].includes(t);
const myRoleOf = () => SB() ? (S.user && S.user.role ? S.user.role() : null) : S.level === 'owner' ? 'super' : S.level === 'admin' ? (S.roles[S.me] === 'website' ? 'website' : 'content') : null;

V.admin = () => {
  if (loading()) return `<section class="band"><div class="wrap">${skel(2)}</div></section>`;
  if (!S.db) return `<section class="band"><div class="wrap"><div class="empty"><h3>Sign in to manage the website</h3><p>The administrator dashboard needs a signed-in account with officer access.</p></div></div></section>`;
  if (SB() && (!S.role || window.__vymRecovery)) return authView();
  if (!S.role) return `<section class="band"><div class="wrap"><div class="empty"><h3>Officer access only</h3><p>Your account can ${S.level === 'interact' ? 'use the site and submit forms' : 'view the site'}, but cannot manage content. Ask the Super Administrator to give you Editor access and assign your role.</p><a class="btn btn-green btn-sm" href="#home">Back to the website</a></div></div></section>`;
  const tabs = [['overview', 'Overview'], ['controls', 'Website controls'], ['projects', 'Projects', S.projects.length], ['events', 'Events', S.events.length], ['news', 'News', S.news.length], ['people', 'People', S.people.length], ['awards', 'Awards', S.awards.length], ['terms', 'Officers by year', S.terms.length], ['applications', 'Applications', S.apps.filter(a => (a.status || 'New') === 'New').length], ['messages', 'Messages', S.msgs.length], ['stats', 'Statistics'], ['site', 'Site content'], ['merch', 'Merch'], ['pages', 'Page backgrounds'], ['roles', 'Roles and access']].filter(t => can(t[0]));
  if (!can(S.tab)) S.tab = 'overview';
  return `<div class="admin"><aside class="aside" aria-label="Dashboard sections"><div class="whoami"><b>${esc(ROLES[S.role])}</b><span class="muted">${SB() && S.email ? esc(S.email) : 'Viscan YouthMappers dashboard'}</span>${SB() ? '<button type="button" class="btn btn-ghost btn-sm" id="signOut" style="margin-top:10px;width:100%">Sign out</button>' : ''}</div><div class="grp">Manage</div>${tabs.map(([k, l, n]) => `<button data-tab="${k}" aria-current="${S.tab === k}"><span>${esc(l)}</span>${n && ['applications', 'messages'].includes(k) ? `<span class="count">${n}</span>` : ''}</button>`).join('')}</aside><div class="apanel" id="apanel">${panel(S.tab)}</div></div>`;
};
function crudTable(col, cols) {
  const list = S[col].slice().sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
  return `<div class="sec-head"><h2>${esc({ projects: 'Projects', events: 'Events', news: 'News and publications', people: 'People directory', awards: 'Awards and recognition', terms: 'Officers by academic year' }[col])}</h2><button class="btn btn-orange btn-sm" data-add="${col}" type="button">Add ${LABEL[col].toLowerCase()}</button></div>
  ${list.length ? `<table class="tbl stack"><thead><tr>${cols.map(c => `<th>${esc(c[0])}</th>`).join('')}<th></th></tr></thead><tbody>${list.map(x => `<tr>${cols.map(c => `<td>${c[1](x)}</td>`).join('')}<td class="act-cell"><button class="btn btn-ghost btn-sm" data-edit="${col}|${esc(x.id)}" type="button">Edit</button><button class="btn btn-danger btn-sm" data-del="${col}|${esc(x.id)}" type="button">Delete</button></td></tr>`).join('')}</tbody></table>` : `<div class="empty"><h3>Nothing here yet</h3><p>Use "Add ${LABEL[col].toLowerCase()}" to create the first entry.</p></div>`}`;
}
const pubCell = x => x.published === false ? '<span class="status st-paused">Draft</span>' : '<span class="status st-ongoing">Published</span>';
function panel(t) {
  if (t === 'overview') {
    const newApps = S.apps.filter(a => (a.status || 'New') === 'New').length;
    return `<h2>Overview</h2><p class="muted">Signed in as <b>${esc(ROLES[S.role])}</b>. Changes publish to the website immediately.</p>
    <div class="kpis"><div><b>${pub(S.projects).length}</b><span>Published projects</span></div><div><b>${pub(S.events).filter(eventIsUpcoming).length}</b><span>Upcoming events</span></div><div><b>${pub(S.news).length}</b><span>Published stories</span></div><div><b>${can('applications') ? newApps : '—'}</b><span>New applications</span></div></div>
    <h3>Quick actions</h3><div style="display:flex;gap:10px;flex-wrap:wrap">${can('projects') ? '<button class="btn btn-green btn-sm" data-add="projects" type="button">Add project</button>' : ''}${can('events') ? '<button class="btn btn-green btn-sm" data-add="events" type="button">Add event</button>' : ''}${can('news') ? '<button class="btn btn-green btn-sm" data-add="news" type="button">Publish news</button>' : ''}${can('stats') ? '<button class="btn btn-ghost btn-sm" data-tab="stats" type="button">Update statistics</button>' : ''}</div>
    ${SB() && S.role === 'super' ? `<div class="note" style="margin-top:28px"><b>Starter content.</b> Import the content collected from the original site and Facebook page (projects, events, news, awards, officers by year and site text). Existing items with the same address are overwritten. <div style="margin-top:10px"><button class="btn btn-green btn-sm" id="importSeed" type="button">Import starter content</button> <span class="small muted" id="importNote"></span></div></div>` : ''}
    <div class="note" style="margin-top:28px">Only publish verified information. Leave a statistic blank until an official figure is approved; the website then shows "Awaiting official figure" instead of a number.</div>`;
  }
  if (t === 'projects') return crudTable('projects', [['Title', x => `<b>${esc(x.title)}</b><div class="small muted">${esc(x.location)}</div>`], ['Category', x => esc(x.category)], ['Status', x => statusPill(x.status)], ['Visibility', pubCell]]);
  if (t === 'events') return crudTable('events', [['Event', x => `<b>${esc(x.title)}</b><div class="small muted">${esc(x.venue)}</div>`], ['Type', x => esc(x.type)], ['Date', x => esc(fmtDate(x.start))], ['Visibility', pubCell]]);
  if (t === 'news') return crudTable('news', [['Headline', x => `<b>${esc(x.title)}</b>`], ['Type', x => esc(x.kind)], ['Date', x => esc(fmtDate(x.date))], ['Visibility', pubCell]]);
  if (t === 'people') return crudTable('people', [['Name', x => `<b>${esc(x.name)}</b>`], ['Position', x => esc(x.position)], ['Section', x => esc((GROUPS.find(g => g[0] === x.group) || ['', ''])[1])]]);
  if (t === 'awards') return crudTable('awards', [['Award', x => `<b>${esc(x.title)}</b><div class="small muted">${esc(x.recipient || x.giver)}</div>`], ['Year', x => esc(x.year)], ['Type', x => esc(x.level)]]);
  if (t === 'terms') return crudTable('terms', [['Academic year', x => `<b>${esc(x.year)}</b>`], ['President', x => esc(presidentOf(x))], ['Officers listed', x => String(arr(x.officers).length)]]);
  if (t === 'applications') {
    const list = S.apps.slice().sort((a, b) => String(b.submittedAt).localeCompare(String(a.submittedAt)));
    return `<div class="sec-head"><h2>Membership applications</h2>${list.length ? '<button class="btn btn-ghost btn-sm" id="copyCsv" type="button">Copy as CSV</button>' : ''}</div><div class="note">Applicant information is visible only to Website Administrators and the Super Administrator. Handle it in line with the Data Privacy Act of 2012.</div>
    ${list.length ? `<table class="tbl stack"><thead><tr><th>Applicant</th><th>Program</th><th>Submitted</th><th>Status</th><th></th></tr></thead><tbody>${list.map(a => `<tr><td><b>${esc(a.name)}</b><div class="small muted">${esc(a.email)}</div></td><td>${esc(a.program)}<div class="small muted">${esc(a.year)}</div></td><td class="tnum">${esc(fmtDate(a.submittedAt))}</td><td><select data-appst="${esc(a.id)}" aria-label="Status for ${esc(a.name)}" style="min-height:40px">${['New', 'Under review', 'Accepted', 'Declined'].map(s => `<option ${(a.status || 'New') === s ? 'selected' : ''}>${s}</option>`).join('')}</select></td><td class="act-cell"><button class="btn btn-ghost btn-sm" data-viewapp="${esc(a.id)}" type="button">View</button></td></tr>`).join('')}</tbody></table>` : '<div class="empty"><h3>No applications yet</h3><p>Applications submitted on the Join us page will appear here.</p></div>'}`;
  }
  if (t === 'messages') {
    const items = S.msgs.flatMap(d => arr(d.items).map((m, i) => ({ ...m, doc: d.id, i }))).sort((a, b) => String(b.at).localeCompare(String(a.at)));
    return `<h2>Contact messages</h2>${items.length ? items.map(m => `<article style="border-top:1px solid var(--rule);padding:16px 0"><div class="meta"><span class="tag">${esc(m.subject)}</span><span>${esc(fmtDate(m.at))} ${esc(fmtTime(m.at))}</span></div><h3 style="margin:6px 0">${esc(m.name)} <span class="small muted" style="font-weight:400">${esc(m.email)}</span></h3><p style="white-space:pre-wrap">${esc(m.message)}</p><button class="btn btn-danger btn-sm" data-delmsg="${esc(m.doc)}|${m.i}" type="button">Delete</button></article>`).join('') : '<div class="empty"><h3>No messages</h3><p>Messages from the Contact page will appear here.</p></div>'}`;
  }
  if (t === 'stats') {
    const st = S.set.stats || {};
    return `<h2>Organizational statistics</h2><p class="muted">Enter verified figures only. Leave a field blank to show "Awaiting official figure".</p><form class="form" id="statsForm" novalidate>${STATKEYS.map(([k, l]) => `<div class="field"><label for="s-${k}">${esc(l)}</label><input type="number" min="0" step="1" id="s-${k}" name="${k}" value="${esc(st[k] ?? '')}"></div>`).join('')}<div class="field"><label for="s-asof">Figures as of</label><input type="date" id="s-asof" name="asOf" value="${esc(S.set.statsAsOf || '')}"></div><div><button class="btn btn-green" type="submit">Save statistics</button></div></form>`;
  }
  if (t === 'site') return `<h2>Site content</h2><p class="muted">Homepage text, About us, branding and contact details.</p><form class="form" id="siteForm" novalidate>${formHTML(F.site, S.set)}<div style="position:sticky;bottom:0;background:var(--bg);padding:12px 0;border-top:1px solid var(--rule)"><button class="btn btn-green" type="submit">Save site content</button></div></form>`;
  if (t === 'controls') return controlsPanel();
  if (t === 'merch') {
    const m = S.merch || {}, items = (Array.isArray(m.items) ? m.items : []).slice().sort((a, b) => (num(a.order) ?? 999) - (num(b.order) ?? 999));
    return `<div class="sec-head"><h2>Merch</h2><a class="btn btn-ghost btn-sm" href="#merch">View merch page</a></div>
    <div class="note">${m.enabled ? '<b>The merch page is live.</b> Visitors see it in the menu and on the homepage.' : '<b>The merch page is hidden.</b> Add your items, then tick “Show the merch page” and save to launch it.'}</div>
    <form class="form" id="merchForm" novalidate>${formHTML(F.merch, m)}<div><button class="btn btn-green" type="submit">Save shop details</button></div></form>
    <div class="sec-head" style="margin-top:40px"><h2 style="font-size:22px">Items</h2><button class="btn btn-orange btn-sm" type="button" data-madd>Add item</button></div>
    ${items.length ? `<table class="tbl stack"><thead><tr><th>Item</th><th>Price</th><th>Status</th><th>Visibility</th><th></th></tr></thead><tbody>${items.map(it => `<tr><td data-l="Item"><b>${esc(it.name)}</b><div class="small muted">${esc([it.sizes, it.colors].filter(Boolean).join(' · '))}</div></td><td data-l="Price" class="tnum">${esc(peso(it.price) || '—')}</td><td data-l="Status">${esc(it.status || 'Available')}</td><td data-l="Visibility">${pubCell(it)}</td><td class="act-cell"><button class="btn btn-ghost btn-sm" type="button" data-medit="${esc(it.id)}">Edit</button><button class="btn btn-danger btn-sm" type="button" data-mdel="${esc(it.id)}">Delete</button></td></tr>`).join('')}</tbody></table>` : '<div class="empty"><h3>No items yet</h3><p>Use “Add item” to add your first product.</p></div>'}`;
  }
  if (t === 'pages') return `<h2>Page backgrounds</h2><p class="muted">Choose the photo behind the title of each page. Changes go live as soon as you pick a photo. Use landscape photos; the sides and top or bottom may be cropped, so set the focus to keep faces in view.</p>
    <div class="pg-list">${PAGES.map(([k, l, def]) => { const cur = srcOf(S.set[k]); const prev = cur || (def === 'map' ? '' : srcOf(def)); return `<div class="pg-row" data-pg="${k}">
      <div class="pg-prev">${prev ? `<img src="${esc(prev)}" alt="" style="object-position:${POS[S.set[k + 'Pos']] || POS.center}">` : '<span>Map of the university</span>'}</div>
      <div><h3>${esc(l)}</h3><p class="small muted">${cur ? 'Custom photo' : def === 'map' ? 'Default: map of the university' : 'Default photo'}</p>
      <div class="pg-act"><label class="btn btn-green btn-sm">Upload photo<input type="file" accept="image/*" hidden data-pgup="${k}"></label><button class="btn btn-ghost btn-sm" type="button" data-pgpick="${k}">Choose from site photos</button>${cur ? `<button class="btn btn-danger btn-sm" type="button" data-pgreset="${k}">Use default</button>` : ''}</div>
      ${cur ? `<label class="small pg-pos">Focus <select data-pgpos="${k}">${Object.keys(POS).map(p => `<option value="${p}" ${(S.set[k + 'Pos'] || 'center') === p ? 'selected' : ''}>${p[0].toUpperCase() + p.slice(1)}</option>`).join('')}</select></label>` : ''}</div></div>`; }).join('')}</div>`;
  if (t === 'roles' && SB()) return `<h2>Roles and access</h2><div class="note"><b>How access works.</b> Officers create their own account from <b>Officer sign-in → Create account</b>. New accounts have no access until you give them a role here. The database enforces these roles.</div>
    <table class="tbl stack" style="margin-bottom:24px"><thead><tr><th>Role</th><th>Can manage</th></tr></thead><tbody><tr><td><b>Super Administrator</b></td><td>Everything, including roles.</td></tr><tr><td><b>Website Administrator</b></td><td>Projects, events, news, people, awards, officers by year, statistics, site content, applications and messages.</td></tr><tr><td><b>Content Editor</b></td><td>Projects, events and news.</td></tr></tbody></table>
    <h3>Accounts</h3><div id="sbRoles"><p class="muted">Loading accounts…</p></div>`;
  if (t === 'roles') {
    const ids = Object.keys(S.roles);
    return `<h2>Roles and access</h2>
    <div class="note"><b>How access works.</b> The database enforces three levels: the public can read published content; signed-in members with Contributor access can also submit applications and messages; officers need <b>Editor</b> access (given from the Share menu) to change content or see applications. Within Editors, the role you set here decides which dashboard sections they can use. Editors without a role are Content Editors.</div>
    <table class="tbl stack" style="margin-bottom:24px"><thead><tr><th>Role</th><th>Can manage</th></tr></thead><tbody>
    <tr><td><b>Super Administrator</b></td><td>Everything, including roles. This is the site owner.</td></tr>
    <tr><td><b>Website Administrator</b></td><td>Projects, events, news, people, statistics, site content, applications and messages.</td></tr>
    <tr><td><b>Content Editor</b></td><td>Projects, events and news.</td></tr></tbody></table>
    <h3>Assigned roles</h3><div id="roleRows">${ids.length ? `<table class="tbl stack"><thead><tr><th>Officer</th><th>Role</th><th></th></tr></thead><tbody>${ids.map(id => `<tr><td data-pid="${esc(id)}">Loading…</td><td>${esc(ROLES[S.roles[id]] || S.roles[id])}</td><td class="act-cell"><button class="btn btn-danger btn-sm" data-unrole="${esc(id)}" type="button">Remove</button></td></tr>`).join('')}</tbody></table>` : '<p class="muted">No roles assigned yet.</p>'}</div>
    <h3 style="margin-top:28px">Assign a role</h3><div class="form"><div class="field"><label for="roleQ">Find a person</label><input type="search" id="roleQ" placeholder="Type a name" autocomplete="off"></div><div id="roleHits"></div></div>`;
  }
  return '';
}
V.admin.after = () => {
  if (SB()) bindAuth();
  const ap = $('#apanel'); if (!ap) return;
  if (S.tab === 'roles') (SB() ? sbRoleUI() : roleUI());
  $('#signOut')?.addEventListener('click', async () => { const a = await window.claude.use('auth'); await a.signOut(); location.hash = '#home'; location.reload(); });
  $('#importSeed')?.addEventListener('click', importSeed);
  if (S.tab === 'pages') bindPages(ap);
  if (S.tab === 'merch') bindMerchAdmin(ap);
  if (S.tab === 'controls') bindControls(ap);
  const sf = $('#siteForm'); if (sf) { bindImages(sf); sf.addEventListener('submit', async e => { e.preventDefault(); const d = readForm(sf, F.site); if (!d) return; if (await saveSettings(d, 'Site content saved')) { delete sf.dataset.dirty; soon(); } }); }
  const tf = $('#statsForm'); if (tf) tf.addEventListener('submit', async e => { e.preventDefault(); const stats = {}; STATKEYS.forEach(([k]) => { const v = num(tf.elements[k].value); if (v != null && v >= 0) stats[k] = Math.round(v); }); if (await saveSettings({ stats, statsAsOf: tf.elements.asOf.value }, 'Statistics updated')) { delete tf.dataset.dirty; soon(); } });
  $('#copyCsv')?.addEventListener('click', async () => {
    const rows = [['Name', 'Email', 'Program', 'Year', 'Interests', 'Motivation', 'Status', 'Submitted']].concat(S.apps.map(a => [a.name, a.email, a.program, a.year, arr(a.interests).join('; '), a.motivation, a.status || 'New', a.submittedAt]));
    const csv = rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    try { await navigator.clipboard.writeText(csv); toast('Copied. Paste into a spreadsheet.'); } catch { modal('Applications CSV', `<pre class="dump">${esc(csv)}</pre>`); }
  });
};
/* every photo already on the site (bundled and uploaded), for the "Choose from site photos" picker */
function sitePhotos() {
  const ids = new Set();
  const add = v => (Array.isArray(v) ? v : [v]).forEach(i => { if (srcOf(i)) ids.add(i); });
  ['@images/hero.jpg', '@images/activity-1.jpg', '@images/activity-2.jpg', '@images/activity-3.jpg', '@images/activity-4.jpg', '@images/activity-5.jpg'].forEach(add);
  S.events.concat(S.projects, S.news).forEach(x => { add(x.cover); add(arr(x.photos)); });
  S.awards.forEach(a => add(a.photo)); PAGES.forEach(([k]) => add(S.set[k]));
  return [...ids];
}
function bindPages(ap) {
  if (S.role !== 'super') return;
  const save = (d, msg) => saveSettings(d, msg).then(ok => { if (ok) soon(); });
  $$('[data-pgup]', ap).forEach(inp => inp.addEventListener('change', async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    if (!S.assets) { toast('Image uploads are not available for this account.', true); return; }
    const lab = inp.closest('label'); lab.firstChild.textContent = 'Uploading…';
    try { const r = await S.assets.upload(await shrink(f)); await save({ [inp.dataset.pgup]: r.id }, 'Background updated'); }
    catch { toast('Upload failed: ' + f.name, true); lab.firstChild.textContent = 'Upload photo'; }
  }));
  $$('[data-pgreset]', ap).forEach(b => b.onclick = () => save({ [b.dataset.pgreset]: '', [b.dataset.pgreset + 'Pos']: '' }, 'Default background restored'));
  $$('[data-pgpos]', ap).forEach(s => s.onchange = () => save({ [s.dataset.pgpos + 'Pos']: s.value }, 'Photo focus updated'));
  $$('[data-pgpick]', ap).forEach(b => b.onclick = () => {
    const k = b.dataset.pgpick, label = (PAGES.find(p => p[0] === k) || [])[1];
    modal(`Background for ${label}`, `<p class="small muted">Select a photo. It is applied immediately.</p><div class="pick-grid">${sitePhotos().map(id => `<button type="button" class="pick" data-pickid="${esc(id)}" aria-label="Use this photo"><img src="${esc(srcOf(id))}" alt="" loading="lazy"></button>`).join('')}</div>`, body => {
      $$('[data-pickid]', body).forEach(p => p.onclick = async () => { closeModal(); await save({ [k]: p.dataset.pickid }, 'Background updated'); });
    });
  });
}
/* ---------- Super Administrator: website controls ---------- */
const NAVPAGES = [['about', 'About'], ['projects', 'Projects'], ['events', 'Events'], ['news', 'News'], ['awards', 'Awards'], ['people', 'Our people'], ['merch', 'Merch'], ['contact', 'Contact']];
const TONES = { info: 'Information (green)', alert: 'Important (orange)', urgent: 'Urgent (red)' };
/* applied on every render: announcement bar, hidden menu items, forced colour theme */
function siteControls() {
  const st = S.set, bar = $('#annBar');
  const today = new Date().toISOString().slice(0, 10), txt = String(st.annText || '').trim();
  const live = st.annOn && txt && (!st.annUntil || st.annUntil >= today);
  const sig = 'vym-ann-' + hash(txt + (st.annLink || ''));
  let dismissed = false; try { dismissed = sessionStorage.getItem(sig) === '1'; } catch { }
  if (bar) {
    bar.hidden = !live || dismissed;
    if (live && !dismissed) {
      const link = safeUrl(st.annLink) || (/^#[a-z]/.test(st.annLink || '') ? st.annLink : '');
      bar.className = 'ann ann-' + (TONES[st.annTone] ? st.annTone : 'info');
      bar.innerHTML = `<div class="wrap ann-row"><p>${esc(txt)}${link ? ` <a href="${esc(link)}" ${link.startsWith('http') ? 'rel="noopener"' : ''}>${esc(st.annLabel || 'Learn more')} →</a>` : ''}</p><button type="button" class="ann-x" aria-label="Dismiss announcement">✕</button></div>`;
      $('.ann-x', bar).onclick = () => { try { sessionStorage.setItem(sig, '1'); } catch { } bar.hidden = true; };
    }
  }
  const hid = Array.isArray(st.navHidden) ? st.navHidden : [];
  $$('#nav [data-nav]').forEach(a => { if (a.dataset.nav === 'join') return; const off = hid.includes(a.dataset.nav); if (a.dataset.nav === 'merch') { if (off) a.hidden = true; } else a.hidden = off; });
  const th = ['light', 'dark'].includes(st.theme) ? st.theme : '';
  if (th) document.documentElement.dataset.theme = th; else delete document.documentElement.dataset.theme;
}
function controlsPanel() {
  const st = S.set, hidden = Array.isArray(st.homeHidden) ? st.homeHidden : [], navH = Array.isArray(st.navHidden) ? st.navHidden : [];
  const lab = Object.fromEntries(HOME_SECTIONS);
  return `<h2>Website controls</h2><p class="muted">Site-wide settings only the Super Administrator can change. Each part saves on its own and goes live immediately.</p>
  <div class="ctl-card"><h3>Announcement bar</h3><p class="small muted">A strip at the very top of every page, for launches, deadlines or notices. Visitors can dismiss it.</p>
    <form class="form" id="annForm" novalidate>
      <div class="field"><label class="chk"><input type="checkbox" name="annOn" ${st.annOn ? 'checked' : ''}> Show the announcement</label></div>
      <div class="field"><label for="a-text">Message</label><input type="text" id="a-text" name="annText" maxlength="180" value="${esc(st.annText)}" placeholder="e.g. Our official merch is out now!"><div class="hint">Up to 180 characters.</div></div>
      <div class="row2"><div class="field"><label for="a-link">Link (optional)</label><input type="text" id="a-link" name="annLink" value="${esc(st.annLink)}" placeholder="#merch or https://…"><div class="hint">A page on this site such as #merch, or a full https:// link.</div></div>
      <div class="field"><label for="a-lab">Link text</label><input type="text" id="a-lab" name="annLabel" maxlength="40" value="${esc(st.annLabel)}" placeholder="Learn more"></div></div>
      <div class="row2"><div class="field"><label for="a-tone">Style</label><select id="a-tone" name="annTone">${Object.entries(TONES).map(([k, l]) => `<option value="${k}" ${(st.annTone || 'info') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div class="field"><label for="a-until">Hide automatically after</label><input type="date" id="a-until" name="annUntil" value="${esc(st.annUntil)}"><div class="hint">Leave blank to keep it until you turn it off.</div></div></div>
      <div><button class="btn btn-green" type="submit">Save announcement</button></div>
    </form></div>
  <div class="ctl-card"><h3>Homepage sections</h3><p class="small muted">Choose which sections appear on the homepage and in what order. The top banner (hero) always comes first.</p>
    <ol class="ctl-list" id="homeList">${homeOrder().map(k => `<li data-k="${k}"><label class="chk"><input type="checkbox" ${hidden.includes(k) ? '' : 'checked'}> ${esc(lab[k])}</label><span><button type="button" class="btn btn-ghost btn-sm" data-mv="-1" aria-label="Move ${esc(lab[k])} up">↑</button><button type="button" class="btn btn-ghost btn-sm" data-mv="1" aria-label="Move ${esc(lab[k])} down">↓</button></span></li>`).join('')}</ol>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-green" type="button" id="saveHome">Save homepage layout</button><button class="btn btn-ghost" type="button" id="resetHome">Restore default</button></div></div>
  <div class="ctl-card"><h3>Main menu</h3><p class="small muted">Hide pages from the top menu. Hidden pages still work if someone has the link, and stay in the footer.</p>
    <div class="checks" id="navChecks">${NAVPAGES.map(([k, l]) => `<label><input type="checkbox" value="${k}" ${navH.includes(k) ? '' : 'checked'}> ${esc(l)}</label>`).join('')}</div>
    <div style="margin-top:12px"><button class="btn btn-green" type="button" id="saveNav">Save menu</button></div></div>
  <div class="ctl-card"><h3>Colour theme</h3><p class="small muted">By default the site follows each visitor's device setting. You can fix it to one theme for everyone.</p>
    <div class="ctl-theme">${[['auto', 'Follow the visitor’s device'], ['light', 'Always light'], ['dark', 'Always dark']].map(([k, l]) => `<label class="chk"><input type="radio" name="theme" value="${k}" ${(st.theme || 'auto') === k ? 'checked' : ''}> ${l}</label>`).join('')}</div>
    <div style="margin-top:12px"><button class="btn btn-green" type="button" id="saveTheme">Save theme</button></div></div>
  <div class="ctl-card"><h3>Content backup</h3><p class="small muted">Download a copy of all published website content (projects, events, news, people, awards, officers, site text and merch) as one file. Keep it somewhere safe. Membership applications and messages are not included, to protect personal data.</p>
    <button class="btn btn-ghost" type="button" id="dlBackup">Download backup</button></div>`;
}
function bindControls(ap) {
  if (S.role !== 'super') return;
  const af = $('#annForm', ap);
  af?.addEventListener('submit', async e => {
    e.preventDefault(); const f = af.elements, link = f.annLink.value.trim();
    if (link && !safeUrl(link) && !/^#[a-z][a-z0-9-]*$/.test(link)) { toast('Use a page like #merch or a full https:// link.', true); f.annLink.focus(); return; }
    if (f.annOn.checked && !f.annText.value.trim()) { toast('Write a message first.', true); f.annText.focus(); return; }
    if (await saveSettings({ annOn: f.annOn.checked, annText: f.annText.value.trim(), annLink: link, annLabel: f.annLabel.value.trim(), annTone: f.annTone.value, annUntil: f.annUntil.value }, f.annOn.checked ? 'Announcement is live' : 'Announcement saved')) { delete af.dataset.dirty; soon(); }
  });
  const list = $('#homeList', ap);
  list?.addEventListener('click', e => { const b = e.target.closest('[data-mv]'); if (!b) return; const li = b.closest('li'); if (+b.dataset.mv < 0 && li.previousElementSibling) li.parentNode.insertBefore(li, li.previousElementSibling); else if (+b.dataset.mv > 0 && li.nextElementSibling) li.parentNode.insertBefore(li.nextElementSibling, li); b.focus(); });
  $('#saveHome', ap)?.addEventListener('click', async () => { const lis = $$('li', list); if (await saveSettings({ homeOrder: lis.map(l => l.dataset.k), homeHidden: lis.filter(l => !$('input', l).checked).map(l => l.dataset.k) }, 'Homepage layout saved')) soon(); });
  $('#resetHome', ap)?.addEventListener('click', async () => { if (await saveSettings({ homeOrder: [], homeHidden: [] }, 'Default homepage restored')) soon(); });
  $('#saveNav', ap)?.addEventListener('click', async () => { if (await saveSettings({ navHidden: $$('#navChecks input', ap).filter(i => !i.checked).map(i => i.value) }, 'Menu saved')) soon(); });
  $('#saveTheme', ap)?.addEventListener('click', async () => { const v = ($('input[name=theme]:checked', ap) || {}).value || 'auto'; if (await saveSettings({ theme: v === 'auto' ? '' : v }, 'Theme saved')) soon(); });
  $('#dlBackup', ap)?.addEventListener('click', () => {
    const data = { exportedAt: new Date().toISOString(), site: 'Viscan YouthMappers', settings: S.set, merch: S.merch || null, projects: S.projects, events: S.events, news: S.news, people: S.people, awards: S.awards, terms: S.terms };
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    a.download = `vym-website-backup-${new Date().toISOString().slice(0, 10)}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast('Backup downloaded');
  });
}
async function saveSettings(d, msg) {
  try { const cur = await S.db.doc('site/settings').get(); await S.db.doc('site/settings').set({ ...(cur.exists ? cur.data() : {}), ...d, updatedAt: new Date().toISOString() }); toast(msg); return true; }
  catch (e) { toast(errText(e), true); return false; }
}
async function roleUI() {
  const u = S.user; if (!u) return;
  const ids = Object.keys(S.roles);
  if (ids.length) { try { const ps = await u.profiles(ids); $$('[data-pid]').forEach(td => td.textContent = ps?.[td.dataset.pid]?.name || 'Someone'); } catch { } }
  const q = $('#roleQ'), hits = $('#roleHits'); let t;
  const run = async () => {
    try {
      const res = (await u.search(q.value.trim())) || [];
      const list = Array.isArray(res) ? res : (res.results || res.hits || []);
      hits.innerHTML = list.length ? `<table class="tbl stack"><tbody>${list.slice(0, 8).map(h => `<tr><td>${esc(h.name || 'Someone')}</td><td class="act-cell"><button class="btn btn-ghost btn-sm" data-setrole="${esc(h.id)}|website" type="button">Website Administrator</button><button class="btn btn-ghost btn-sm" data-setrole="${esc(h.id)}|content" type="button">Content Editor</button></td></tr>`).join('')}</tbody></table>` : '<p class="muted small">No matching people.</p>';
    } catch { hits.innerHTML = '<p class="muted small">People search is not available in this view.</p>'; }
  };
  q?.addEventListener('focus', run, { once: true });
  q?.addEventListener('input', () => { clearTimeout(t); t = setTimeout(run, 250); });
}
async function setRoles(next) {
  try { await S.db.doc('site/roles').set({ map: next, updatedAt: new Date().toISOString() }); toast('Roles updated'); }
  catch (e) { toast(errText(e), true); }
}


async function importSeed() {
  const btn = $('#importSeed'), note = $('#importNote'); btn.disabled = true;
  try {
    const docs = await (await fetch('seed/content.json', { cache: 'no-store' })).json();
    const keys = Object.keys(docs); let n = 0;
    for (const k of keys) { await S.db.doc(k).set({ ...docs[k], updatedAt: new Date().toISOString() }); n++; note.textContent = `Imported ${n} of ${keys.length}…`; }
    note.textContent = `Imported ${n} items.`; toast('Starter content imported');
  } catch (e) { note.textContent = 'Import stopped: ' + (e && e.message || e); btn.disabled = false; }
}
async function sbRoleUI() {
  const box = $('#sbRoles'); const r = await window.claude.use('roles'); if (!box) return;
  if (!r) { box.innerHTML = '<p class="muted">Only the Super Administrator can manage roles.</p>'; return; }
  let list = [];
  try { list = await r.list(); } catch (e) { box.innerHTML = `<p class="muted">${esc(errText(e))}</p>`; return; }
  box.innerHTML = list.length ? `<table class="tbl stack"><thead><tr><th>Account</th><th>Role</th></tr></thead><tbody>${list.map(p => `<tr><td><b>${esc(p.full_name || '—')}</b><div class="small muted">${esc(p.email)}</div></td><td><select data-sbrole="${esc(p.id)}" aria-label="Role for ${esc(p.email)}" style="min-height:40px" ${p.id === S.me ? 'disabled' : ''}><option value="">No access</option>${Object.entries(ROLES).map(([k, l]) => `<option value="${k}" ${p.role === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>${p.id === S.me ? '<div class="small muted">You</div>' : ''}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">No accounts yet.</p>';
  $$('[data-sbrole]', box).forEach(sel => sel.addEventListener('change', async () => { try { await r.set(sel.dataset.sbrole, sel.value); toast('Role updated'); } catch (e) { toast(errText(e), true); } }));
}
function authView() {
  const signedIn = S.auth && S.auth.session();
  if (window.__vymRecovery) return `<section class="band"><div class="wrap" style="max-width:520px"><h1 style="font-size:32px">Set a new password</h1><form class="form" id="pwForm" novalidate><div class="field"><label for="pw1">New password</label><input type="password" id="pw1" name="pw" autocomplete="new-password" minlength="8"><div class="err"></div></div><div><button class="btn btn-green" type="submit">Save password</button></div><p class="small muted" id="authNote" role="status"></p></form></div></section>`;
  if (signedIn) return `<section class="band"><div class="wrap"><div class="empty"><h3>Waiting for an officer role</h3><p>You are signed in as <b>${esc(S.email)}</b>, but your account doesn't have a dashboard role yet. Ask the Super Administrator to assign you one in <b>Roles and access</b>.</p><button class="btn btn-ghost btn-sm" id="signOut2" type="button">Sign out</button></div></div></section>`;
  const m = S.f.auth || 'in';
  return `<section class="band"><div class="wrap" style="max-width:520px"><div class="kicker">Officers only</div><h1 style="font-size:34px">${m === 'up' ? 'Create an officer account' : m === 'reset' ? 'Reset your password' : 'Officer sign-in'}</h1>
  <div class="tabs" role="tablist"><button role="tab" data-auth="in" aria-selected="${m === 'in'}">Sign in</button><button role="tab" data-auth="up" aria-selected="${m === 'up'}">Create account</button><button role="tab" data-auth="reset" aria-selected="${m === 'reset'}">Forgot password</button></div>
  <form class="form" id="authForm" novalidate>
    ${m === 'up' ? '<div class="field"><label for="a-name">Full name</label><input type="text" id="a-name" name="name" autocomplete="name"><div class="err"></div></div>' : ''}
    <div class="field"><label for="a-email">Email</label><input type="email" id="a-email" name="email" autocomplete="email"><div class="err"></div></div>
    ${m !== 'reset' ? `<div class="field"><label for="a-pw">Password</label><input type="password" id="a-pw" name="pw" autocomplete="${m === 'up' ? 'new-password' : 'current-password'}"><div class="hint">${m === 'up' ? 'At least 8 characters.' : ''}</div><div class="err"></div></div>` : ''}
    <div><button class="btn btn-green" type="submit">${m === 'up' ? 'Create account' : m === 'reset' ? 'Send reset link' : 'Sign in'}</button></div>
    <p class="small muted" id="authNote" role="status">${m === 'up' ? 'New accounts have no access until the Super Administrator assigns a role.' : ''}</p>
  </form></div></section>`;
}
function bindAuth() {
  $$('[data-auth]').forEach(b => b.onclick = () => { S.f.auth = b.dataset.auth; render(true); });
  $('#signOut2')?.addEventListener('click', async () => { await S.auth.signOut(); location.reload(); });
  const pf = $('#pwForm');
  pf?.addEventListener('submit', async e => { e.preventDefault(); if (!validate(pf, [['pw', el => val(el).length >= 8, 'Use at least 8 characters.']])) return; try { await S.auth.updatePassword(val(pf.pw)); toast('Password updated'); location.reload(); } catch (er) { $('#authNote').textContent = er.message || 'Could not update the password.'; } });
  const f = $('#authForm'); if (!f) return;
  f.addEventListener('submit', async e => {
    e.preventDefault(); const m = S.f.auth || 'in', note = $('#authNote');
    const rules = [['email', el => isEmail(val(el)), 'Enter a valid email address.']];
    if (m !== 'reset') rules.push(['pw', el => val(el).length >= (m === 'up' ? 8 : 1), m === 'up' ? 'Use at least 8 characters.' : 'Enter your password.']);
    if (m === 'up') rules.unshift(['name', el => val(el).length >= 2, 'Enter your full name.']);
    if (!validate(f, rules)) return;
    const btn = $('button[type=submit]', f); btn.disabled = true;
    try {
      if (m === 'in') { await S.auth.signIn(val(f.email), val(f.pw)); location.reload(); return; }
      if (m === 'up') { const r = await S.auth.signUp(val(f.email), val(f.pw), val(f.name)); note.textContent = r && r.session ? 'Account created.' : 'Check your email to confirm your account, then sign in.'; if (r && r.session) location.reload(); }
      if (m === 'reset') { await S.auth.resetPassword(val(f.email)); note.textContent = 'If that email has an account, a reset link is on its way.'; }
    } catch (er) { note.textContent = er.message || 'Something went wrong.'; }
    btn.disabled = false;
  });
}

/* global admin clicks */
document.addEventListener('click', async e => {
  const t = e.target;
  if (t.closest('[data-close]') || t === $('#modal')) { closeModal(); return; }
  const tab = t.closest('[data-tab]'); if (tab) { S.tab = tab.dataset.tab; render(true); $('#apanel')?.scrollIntoView({ block: 'start' }); return; }
  const add = t.closest('[data-add]'); if (add) { editItem(add.dataset.add); return; }
  const ed = t.closest('[data-edit]'); if (ed) { const [c, id] = ed.dataset.edit.split('|'); editItem(c, S[c].find(x => x.id === id)); return; }
  const del = t.closest('[data-del]'); if (del) { const [c, id] = del.dataset.del.split('|'); const it = S[c].find(x => x.id === id); confirmBox(`Delete "${it?.title || it?.name || it?.year}"? This cannot be undone.`, 'Delete', async () => { try { await S.db.doc(`${c}/${id}`).delete(); toast('Deleted'); } catch (er) { toast(errText(er), true); } }); return; }
  const va = t.closest('[data-viewapp]'); if (va) { const a = S.apps.find(x => x.id === va.dataset.viewapp); if (a) modal(a.name, `<dl class="contact-list">${[['Email', a.email], ['Program', a.program], ['Year level', a.year], ['Areas of interest', arr(a.interests).join(', ')], ['Motivation', a.motivation], ['Submitted', fmtDate(a.submittedAt) + ' ' + fmtTime(a.submittedAt)], ['Status', a.status || 'New']].map(([k, v]) => `<li><b>${esc(k)}</b><span style="white-space:pre-wrap">${esc(v)}</span></li>`).join('')}</dl><button class="btn btn-danger btn-sm" id="delApp" type="button">Delete application</button>`, b => $('#delApp', b).onclick = () => confirmBox('Delete this application permanently?', 'Delete', async () => { try { await S.db.doc('applications/' + a.id).delete(); toast('Application deleted'); } catch (er) { toast(errText(er), true); } })); return; }
  const dm = t.closest('[data-delmsg]'); if (dm) { const [doc, i] = dm.dataset.delmsg.split('|'); confirmBox('Delete this message?', 'Delete', async () => { try { const d = S.msgs.find(x => x.id === doc); const items = arr(d.items).filter((_, k) => k !== +i); await (items.length ? S.db.doc('messages/' + doc).set({ items, last: d.last || '' }) : S.db.doc('messages/' + doc).delete()); toast('Message deleted'); } catch (er) { toast(errText(er), true); } }); return; }
  const sr = t.closest('[data-setrole]'); if (sr) { const [id, r] = sr.dataset.setrole.split('|'); await setRoles({ ...S.roles, [id]: r }); return; }
  const ur = t.closest('[data-unrole]'); if (ur) { const n = { ...S.roles }; delete n[ur.dataset.unrole]; await setRoles(n); return; }
  const gal = t.closest('[data-gal]'); if (gal) { const g = gal.parentElement.previousElementSibling; g.scrollBy({ left: +gal.dataset.gal * g.clientWidth * .8, behavior: RM ? 'auto' : 'smooth' }); return; }
  const j = t.closest('[data-jump]'); if (j) { e.preventDefault(); $('#s-' + j.dataset.jump)?.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); }
});
document.addEventListener('change', async e => {
  const s = e.target.closest('[data-appst]'); if (!s) return;
  try { await S.db.doc('applications/' + s.dataset.appst).update({ status: s.value, reviewedAt: new Date().toISOString() }); toast('Status updated'); } catch (er) { toast(errText(er), true); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#modal').hidden) closeModal();
  const g = e.target.closest?.('.gallery'); if (g && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); g.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * g.clientWidth * .8, behavior: RM ? 'auto' : 'smooth' }); }
});

/* ---------- chrome, routing, render ---------- */
let toastT;
function toast(msg, bad) { const t = $('#toast'); t.textContent = msg; t.classList.toggle('bad', !!bad); t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200); }
function chrome() {
  siteControls();
  $('#brandMark').innerHTML = brandMark(); $('#brandMark2').innerHTML = brandMark();
  $('#yr').textContent = new Date().getFullYear();
  $('#footAff').textContent = `A student chapter at ${S.set.university || 'Visayas State University'}, part of the YouthMappers global network.`;
  const lat = num(S.set.lat), lon = num(S.set.lon);
  $('#footCoords').textContent = lat != null && lon != null ? `${dms(lat, 'N', 'S')}  ${dms(lon, 'E', 'W')}` : '';
  const soc = socials();
  $$('.merch-link').forEach(a => a.hidden = !merchOn() || (!!a.closest('#nav') && (Array.isArray(S.set.navHidden) ? S.set.navHidden : []).includes('merch')));
  $('#footSocial').innerHTML =(S.set.email ? `<a href="mailto:${esc(S.set.email)}">${esc(S.set.email)}</a>` : '') + soc.map(([l, u]) => `<a href="${esc(u)}" rel="noopener">${esc(l)}</a>`).join('');
  const bar = $('#sysbar'); let msg = '';
  if (window.VYM_SETUP_MISSING && window.VYM_CONFIG) msg = 'This site is not connected to its database yet. Add the Supabase URL and anon key to js/config.js.';
  else if (S.status === 'signedout') msg = 'You are viewing the public preview. Sign in to see the latest published content and to submit forms.';
  else if (S.status === 'offline') msg = 'The site database cannot be reached right now, so some content may be missing or out of date.';
  else if (S.role) msg = `Signed in as ${ROLES[S.role]}. <a href="#admin">Open the dashboard</a>`;
  bar.hidden = !msg; bar.innerHTML = msg ? `<div class="wrap">${msg}</div>` : '';
}
function parse() {
  const h = location.hash.slice(1) || 'home';
  for (const p of ['project', 'event', 'article']) if (h.startsWith(p + '-')) return [p, h.slice(p.length + 1)];
  return [V[h] && !['project', 'event', 'article'].includes(h) ? h : 'nf', null];
}
let lastRoute = '', rq = 0;
function render(keepScroll) {
  const [name, arg] = parse(), key = name + (arg || '');
  const main = $('#main'), sameRoute = key === lastRoute;
  const kept = {};
  if (sameRoute) $$('form[data-keep]', main).forEach(f => { kept[f.id] = [...f.elements].map(el => el.type === 'checkbox' ? el.checked : el.value); });
  const fy = window.scrollY;
  main.innerHTML = name === 'nf' ? notFound() : V[name](arg);
  $$('form[data-keep]', main).forEach(f => { const k = kept[f.id]; if (k) [...f.elements].forEach((el, i) => { if (i < k.length) { if (el.type === 'checkbox') el.checked = k[i]; else if (el.type !== 'submit') el.value = k[i]; } }); });
  V[name]?.after?.(arg);
  $$('canvas.mini,canvas.ph-map').forEach(cv => staticMap(cv, +cv.dataset.lat, +cv.dataset.lon, +cv.dataset.z, cv.dataset.off ? -cv.clientWidth * .22 : 0));
  $$('[data-nav]').forEach(a => a.toggleAttribute('aria-current', a.dataset.nav === name || (a.dataset.nav === 'projects' && name === 'project') || (a.dataset.nav === 'events' && (name === 'event' || name === 'calendar')) || (a.dataset.nav === 'news' && name === 'article')));
  $$('[data-nav][aria-current]').forEach(a => a.setAttribute('aria-current', 'page'));
  const titles = { home: 'Viscan YouthMappers', about: 'About us', awards: 'Awards', projects: 'Projects', people: 'Our people', events: 'Events', calendar: 'Events calendar', news: 'News', join: 'Join us', contact: 'Contact', merch: 'Merch', admin: 'Dashboard' };
  const it = arg && (S.projects.concat(S.events, S.news).find(x => x.id === arg));
  document.title = it ? `${it.title} · Viscan YouthMappers` : name === 'home' || name === 'nf' ? 'Viscan YouthMappers' : `${titles[name]} · Viscan YouthMappers`;
  if (!sameRoute && !keepScroll) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); } else window.scrollTo(0, fy);
  main.classList.toggle('play', !sameRoute && !RM);
  reveal(main);
  lastRoute = key; chrome();
}
/* scroll reveal: only blocks that start below the fold are hidden, so content already on screen never blinks */
let revealIO;
function reveal(root) {
  if (RM || !('IntersectionObserver' in window)) return;
  revealIO?.disconnect();
  revealIO = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); revealIO.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
  const fold = innerHeight * .92;
  const sel = '.sec-head, .intro > *, .pillar, .stat, .aw-chip, .feat-main, .feat-item, .act, .pcard, .lead-story, .where-card, .cta .wrap > *, .vm > div, .values > div, .olist li, .timeline li, .benefits > div, .person, .aw-year, .split > div, .people-group > h2, .term, .prose section, .facts, .contact-list li, .mlist div, .officer, .ab-tl > li, .ab-obj li, .ab-link, .ab-ph, .ab-glance > div, .awc, .hon, .aw-sum-grid > div, .aw-lead-grid > *, .merch-card, .merch-how > div, .sx-intro, .sx-tile, .rx-sum, .rx-card, .rx-list li, .pj-card, .pj-spot, .pj-sum-grid > *, .org';
  $$(sel, root).forEach(el => {
    if (el.closest('.admin, .modal, .cal') || el.getBoundingClientRect().top < fold) return;
    const sib = el.parentElement ? [...el.parentElement.children].filter(c => c.matches(sel)) : [];
    el.style.setProperty('--i', Math.min(Math.max(sib.indexOf(el), 0), 6));
    el.classList.add('reveal'); revealIO.observe(el);
  });
}
/* back-to-top button, shown once the reader is well down a long page */
const toTop = document.createElement('button');
toTop.className = 'to-top'; toTop.type = 'button'; toTop.setAttribute('aria-label', 'Back to top'); toTop.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 15V5M5 10l5-5 5 5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
toTop.onclick = () => { scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); $('#main').focus({ preventScroll: true }); };
document.body.appendChild(toTop);
addEventListener('scroll', () => { $('.site-head').classList.toggle('scrolled', scrollY > 8); toTop.classList.toggle('show', scrollY > 900); }, { passive: true });

/* photo viewer: click any gallery, award or officer photo to see it full screen */
const LB_SEL = '.gallery img, .term-photo img, .aw-img img, .aw-lead-ph img, .collage img';
let lb = null;
function openLightbox(imgs, i) {
  lb?.remove();
  lb = document.createElement('div'); lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photo viewer');
  lb.innerHTML = `<button class="lb-x" type="button" aria-label="Close">✕</button>${imgs.length > 1 ? '<button class="lb-nav lb-prev" type="button" aria-label="Previous photo">←</button><button class="lb-nav lb-next" type="button" aria-label="Next photo">→</button>' : ''}<figure><img alt=""><figcaption></figcaption></figure>`;
  const im = $('img', lb), cap = $('figcaption', lb), last = document.activeElement;
  const show = k => { i = (k + imgs.length) % imgs.length; im.classList.remove('in'); im.src = imgs[i].src; im.alt = imgs[i].alt; cap.textContent = `${imgs[i].alt ? imgs[i].alt + ' · ' : ''}${i + 1} of ${imgs.length}`; requestAnimationFrame(() => im.classList.add('in')); };
  const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; setTimeout(() => { lb?.remove(); lb = null; }, 250); document.removeEventListener('keydown', key); last?.focus?.(); };
  const key = e => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') show(i + 1); else if (e.key === 'ArrowLeft') show(i - 1); };
  lb.addEventListener('click', e => { if (e.target.closest('.lb-x') || e.target === lb) close(); else if (e.target.closest('.lb-prev')) show(i - 1); else if (e.target.closest('.lb-next')) show(i + 1); });
  let x0 = null; lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1)); });
  document.addEventListener('keydown', key); document.body.appendChild(lb); document.body.style.overflow = 'hidden';
  show(i); requestAnimationFrame(() => lb.classList.add('open')); $('.lb-x', lb).focus();
}
document.addEventListener('click', e => {
  const im = e.target.closest(LB_SEL); if (!im || e.target.closest('a')) return;
  const group = im.closest('.gallery, .collage, .aw-list, .term') || document;
  const imgs = $$(LB_SEL, group); openLightbox(imgs, Math.max(0, imgs.indexOf(im)));
});
function soon() { if (rq) return; rq = requestAnimationFrame(() => { rq = 0; if (!$('#modal').hidden && parse()[0] !== 'admin') return; if ($('#main form[data-dirty]')) { S.pending = true; return; } render(true); }); }
document.addEventListener('input', e => { const f = e.target.form; if (f && f.closest('#main')) f.dataset.dirty = '1'; });

$('#navToggle').addEventListener('click', () => { const n = $('#nav'), o = n.classList.toggle('open'); $('#navToggle').setAttribute('aria-expanded', o); });
$('#nav').addEventListener('click', e => { if (e.target.closest('a')) { $('#nav').classList.remove('open'); $('#navToggle').setAttribute('aria-expanded', 'false'); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#nav').classList.contains('open')) { $('#nav').classList.remove('open'); $('#navToggle').setAttribute('aria-expanded', 'false'); $('#navToggle').focus(); } });
$('.skip').addEventListener('click', e => { e.preventDefault(); $('#main').focus(); });
window.addEventListener('hashchange', () => { S.pending = false; S.flash = ''; render(); });

/* ---------- data ---------- */
let loadTimer;
function loaded(k, snap) {
  if (!snap?.metadata?.fromCache) S.loaded[k] = true;
  if (S.status === 'loading' && NEED.every(n => S.loaded[n])) { S.status = 'ready'; clearTimeout(loadTimer); }
  soon();
}
function fail(k) { return e => { console.warn('db', k, e?.code); S.loaded[k] = true; if (S.status === 'loading' && NEED.every(n => S.loaded[n])) S.status = 'ready'; soon(); }; }
async function boot() {
  render();
  loadTimer = setTimeout(() => { if (S.status === 'loading') { S.status = 'offline'; render(true); } }, 10000);
  let db = null;
  try { db = window.claude?.use ? await window.claude.use('db') : null; } catch { db = null; }
  if (!db) { clearTimeout(loadTimer); S.status = 'signedout'; render(true); return; }
  S.db = db;
  db.doc('site/settings').onSnapshot(s => { S.set = { ...DEF, ...(s.exists ? s.data() : {}) }; loaded('settings', s); }, fail('settings'));
  db.doc('site/merch').onSnapshot(s => { S.merch = s.exists ? s.data() : null; soon(); }, () => { });
  for (const c of ['projects', 'events', 'news', 'people', 'awards', 'terms']) db.collection(c).onSnapshot(q => { S[c] = q.docs.map(d => ({ ...d.data(), id: d.id })); loaded(c, q); }, fail(c));
  let u = null; try { u = await window.claude.use('user'); } catch { }
  S.user = u;
  if (u) {
    try {
      const [own, edit, w, me] = await Promise.all([u.isOwner(), u.canEdit(), u.can ? u.can('data.write') : null, u.id ? u.id() : null]);
      S.me = me || null;
      S.level = own ? 'owner' : edit ? 'admin' : (w === false ? 'view' : 'interact');
    } catch { }
  }
  if (SB()) { try { const a = JSON.parse(localStorage.getItem('vym-application') || 'null'); if (a && a.name) S.myApp = a; } catch { } try { const au = await window.claude.use('auth'); S.auth = au; S.email = au.session() ? au.session().user.email : ''; } catch { } }
  else if (S.me) {
    try { const a = await db.doc('applications/' + S.me).get(); if (a.exists) S.myApp = a.data(); } catch { }
  }
  if (S.level === 'owner' || S.level === 'admin') {
    try { S.assets = await window.claude.use('assets'); } catch { }
    S.role = myRoleOf();
    if (!SB()) db.doc('site/roles').onSnapshot(s => { S.roles = (s.exists && s.data().map && typeof s.data().map === 'object') ? { ...s.data().map } : {}; S.role = myRoleOf(); soon(); }, () => { });
    db.collection('applications').onSnapshot(q => { S.apps = q.docs.map(d => ({ ...d.data(), id: d.id })); soon(); }, () => { });
    db.collection('messages').onSnapshot(q => { S.msgs = q.docs.map(d => ({ ...d.data(), id: d.id })); soon(); }, () => { });
  }
  soon();
}
boot();
}
