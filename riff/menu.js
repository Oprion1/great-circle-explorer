/* Great Circle Explorer, menu round 1: menu hierarchy, click-ins and settings, laid over a copy of the page.
   Reads the page through window.__gce (extended by riff/make.py). Every new name starts with riff. */
(function(){
'use strict';
const G = window.__gce;
if (!G || !window.THREE || !window.d3 || !window.topojson) return;
const $ = s => document.querySelector(s);
const {el, fold, fmtNum, UNITS, state, view, PLACES, byId} = G;
const D2R = Math.PI/180, NS = 'http://www.w3.org/2000/svg';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => { const t = clamp((x - a)/(b - a), 0, 1); return t*t*(3 - 2*t); };
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmtInt = n => Math.round(n).toLocaleString('en-US');
const plural = (n, one, many) => `${fmtInt(n)} ${n === 1 ? one : many}`;
const ARROW = ' ↗';
const cap1 = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const WORD_SPLIT = /[\s\-'’(),.\/:]+/;

/* ---------- per-viewer memory (every access guarded; the page works without it) ---------- */
const store = {
  get(k){ try { const v = localStorage.getItem('gce-riff-' + k); return v == null ? null : JSON.parse(v); } catch(e){ return null; } },
  set(k, v){ try { localStorage.setItem('gce-riff-' + k, JSON.stringify(v)); } catch(e){} }
};
function lsKeys(){ const out = {}; try { for (let n = 0; n < localStorage.length; n++){ const k = localStorage.key(n); if (k && k.startsWith('gce-')) out[k] = localStorage.getItem(k); } } catch(e){} return out; }
function topicsEverSaved(){ try { return localStorage.getItem('gce-topics') != null; } catch(e){ return true; } }

/* ---------- filters: what the globe shows ---------- */
const F = {layers: {cities: true, events: true, legends: true}, offE: new Set(), offL: new Set(), years: null, map: 'drawn', look: 'auto'};
function loadF(){
  const l = store.get('layers'); if (l && typeof l === 'object') for (const k of ['cities', 'events', 'legends']) if (typeof l[k] === 'boolean') F.layers[k] = l[k];
  const k = store.get('kinds'); if (k && typeof k === 'object'){ if (Array.isArray(k.e)) F.offE = new Set(k.e); if (Array.isArray(k.l)) F.offL = new Set(k.l); }
  const y = store.get('years'); F.years = Array.isArray(y) && y.length === 2 && y.every(Number.isFinite) && y[0] <= y[1] ? y : null;
  const m = store.get('map'); F.map = m === 'sat' ? 'sat' : 'drawn';
  const t = store.get('look'); F.look = ['auto', 'light', 'dark'].includes(t) ? t : 'auto';
}
function saveF(){
  store.set('layers', F.layers); store.set('kinds', {e: [...F.offE], l: [...F.offL]}); store.set('years', F.years);
  store.set('map', F.map); store.set('look', F.look);
}
loadF();
let filtVer = 0;
/* what pulls you in: five world themes beside the page's nine topics. They lift kinds of beacon; they never hide one. */
const THEMES = [['wars', 'Wars & uprisings', ['battle', 'revolt', 'attack']], ['disasters', 'Disasters', ['quake', 'nature', 'wreck', 'crash', 'disaster']],
  ['discovery', 'Discovery & space', ['discovery', 'explore', 'space']], ['ghosts', 'Ghosts & mysteries', ['haunted', 'unexplained', 'lost']],
  ['myths', 'Myths & creatures', ['legend', 'mythplace', 'creature', 'hero', 'tradition', 'sacred']]];
const TOPIC_KINDS = {history: ['battle', 'revolt', 'statecraft', 'ancient'], landmarks: ['landmark', 'ancient'], sports: ['culture'], music: ['culture']};
let themes = [];
function loadThemes(){ const t = store.get('themes'); themes = Array.isArray(t) ? t.filter(k => THEMES.some(x => x[0] === k)) : []; }
loadThemes();
const yearOK = b => !F.years || (b.y != null && b.y >= F.years[0] && b.y <= F.years[1]);

/* ---------- data ---------- */
let EV = [], LG = [], FC = [], ALL = [], EKINDS = {}, LKINDS = {}, dataReady = false, dataFailed = false;
const byUK = new Map();
function rowsOf(j, fn){
  const ix = {}; (j.fields || []).forEach((k, n) => ix[k] = n);
  const g = (r, k) => ix[k] == null ? undefined : r[ix[k]];
  return (j.items || []).map(r => fn(r, g));
}
function unit(o){ const p = o.lat*D2R, l = o.lon*D2R; o.ux = Math.cos(p)*Math.cos(l); o.uy = Math.sin(p); o.uz = -Math.cos(p)*Math.sin(l); return o; }

/* ---------- countries: one name per country across the three sources ---------- */
const ctryTopo = JSON.parse(document.getElementById('countries-data').textContent);
const CFEAT = topojson.feature(ctryTopo, ctryTopo.objects.countries).features;
const TOPO_ALIAS = {'United States of America': 'United States', 'Czechia': 'Czech Republic', 'Côte d\'Ivoire': 'Ivory Coast',
  'Dem. Rep. Congo': 'Democratic Republic of the Congo', 'Congo': 'Republic of the Congo', 'Bosnia and Herz.': 'Bosnia and Herzegovina',
  'Central African Rep.': 'Central African Republic', 'Dominican Rep.': 'Dominican Republic', 'Eq. Guinea': 'Equatorial Guinea',
  'Macedonia': 'North Macedonia', 'S. Sudan': 'South Sudan', 'Bahamas': 'The Bahamas', 'eSwatini': 'Eswatini',
  'Falkland Is.': 'Falkland Islands', 'Solomon Is.': 'Solomon Islands', 'W. Sahara': 'Western Sahara',
  'Fr. S. Antarctic Lands': 'French Southern and Antarctic Lands', 'N. Cyprus': 'Northern Cyprus'};
const FOLK_ALIAS = {'People\'s Republic of China': 'China', 'Kingdom of Denmark': 'Denmark', 'Kingdom of the Netherlands': 'Netherlands', 'The Gambia': 'Gambia'};
// Article titles where the plain name is not the country's article.
const CTRY_WIKI = {'Georgia': 'Georgia (country)', 'Ireland': 'Republic of Ireland', 'Palestine': 'State of Palestine', 'Gambia': 'The Gambia'};
const COUNTRIES = new Map();
function country(name){
  let c = COUNTRIES.get(name);
  if (!c){ c = {name, feat: null, bounds: null, cities: [], folk: [], qid: null}; COUNTRIES.set(name, c); }
  return c;
}
for (const f of CFEAT){
  const raw = f.properties && f.properties.name; if (!raw) continue;
  const c = country(TOPO_ALIAS[raw] || raw); c.feat = f; c.bounds = d3.geoBounds(f);
}
for (const p of PLACES) if (p.country) country(p.country).cities.push(p);
function countryAt(lat, lon){
  for (const c of COUNTRIES.values()){
    if (!c.feat) continue;
    const [[w, s], [e, n]] = c.bounds;
    if (lat < s || lat > n) continue;
    if (w <= e ? (lon < w || lon > e) : (lon < w && lon > e)) continue;
    if (d3.geoContains(c.feat, [lon, lat])) return c;
  }
  return null;
}

/* ---------- formatting ---------- */
// Years under 10,000 carry no thousands comma, as historians write them; a range that crosses year 1 marks its end CE.
const eraY = (y, ce) => y < 0 ? `${-y >= 1e4 ? (-y).toLocaleString('en-US') : -y} BCE` : ce ? `${y} CE` : String(y);
// Never more precise than the data: a decade reads "1990s"; a century or millennium date reads "c." (Wikidata stores
// those as one year, and which end of the span it means is not consistent across the data).
function fmtY(y, yp, long, ce){
  if (y == null) return '';
  if (yp === 'd') return y >= 0 ? `${Math.floor(y/10)*10}s` : `c. ${eraY(y)}`;
  if (yp === 'c') return `c. ${eraY(y, ce)}` + (long ? ', to the century' : '');
  if (yp === 'm') return `c. ${eraY(y, ce)}` + (long ? ', to the millennium' : '');
  return eraY(y, ce);
}
function fmtWhen(b, long){
  if (b.y == null) return '';
  if (b.y2 != null && b.y2 !== b.y) return `${fmtY(b.y, b.yp)} to ${fmtY(b.y2, b.yp, false, b.y < 0 && b.y2 > 0)}` + (long && (b.yp === 'c' || b.yp === 'm') ? (b.yp === 'c' ? ', to the century' : ', to the millennium') : '');
  return fmtY(b.y, b.yp, long);
}
const fmtCoord = (lat, lon) => `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'} ${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}`;
const kindName = b => b.t === 'event' ? (EKINDS[b.k] || b.k) : (LKINDS[b.k] || b.k);
const fact = b => b.t === 'event' ? (fmtWhen(b) || 'No date') : kindName(b);
const dist = km => { const u = UNITS[state.unit], v = km*u.f; return v < 1 ? `under 1 ${u.label}` : `${fmtNum(v)} ${u.label}`; };
function nearestPlace(lat, lon){
  let best = null, bd = Infinity;
  for (const p of PLACES){ const d = G.kmBetween(lat, lon, p.lat, p.lon); if (d < bd){ bd = d; best = p; } }
  return {p: best, km: bd};
}
function eventsNear(lat, lon, km){
  const out = [];
  for (const e of EV) if (yearOK(e) && Math.abs(e.lat - lat) < km/100 + .1 && G.kmBetween(lat, lon, e.lat, e.lon) <= km) out.push(e);
  return out;      // EV is in rank order
}
function legendsNear(lat, lon, km){
  const out = [];
  for (const b of LG) if (Math.abs(b.lat - lat) < km/100 + .1 && G.kmBetween(lat, lon, b.lat, b.lon) <= km) out.push(b);
  return out;
}
function shape(t){
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 12 12'); s.setAttribute('aria-hidden', 'true');
  s.setAttribute('class', 'riff-shape ' + t);
  const p = document.createElementNS(NS, t === 'legend' ? 'path' : 'circle');
  if (t === 'legend') p.setAttribute('d', 'M6 .4 7.4 4.6 11.6 6 7.4 7.4 6 11.6 4.6 7.4 .4 6 4.6 4.6Z');
  else { p.setAttribute('cx', 6); p.setAttribute('cy', 6); p.setAttribute('r', t === 'city' ? 3.6 : 2.5); }
  s.appendChild(p);
  if (t === 'event'){ const r = document.createElementNS(NS, 'circle'); r.setAttribute('cx', 6); r.setAttribute('cy', 6); r.setAttribute('r', 4.9); r.setAttribute('class', 'ring'); s.appendChild(r); }
  return s;
}
function button(cls, text, onClick){ const b = el('button', cls, text); b.type = 'button'; if (onClick) b.addEventListener('click', onClick); return b; }
function row(name, ft, onClick, title){
  const b = button('riff-row'); b.dataset.hover = 'tone';      // a row is a region of its list: it lifts its tone, it does not rise
  const n = el('span', 'nm', name), f = el('span', 'ft', ft || '');
  n.title = title || name; b.append(n, f); b.addEventListener('click', onClick); return b;
}
const wdHome = () => G.xlink('https://www.wikidata.org/', 'Source: Wikidata' + ARROW, 'cite');

/* ---------- beacons on the globe: pins of light on a 2D canvas over the WebGL one, drawn from the same camera ----------
   A beacon stands on its spot: a foot on the ground, a stem, a glowing tip (a bead for an event, a four-point star for a legend).
   How many show grows as you zoom in; which ones show first follows rank, lifted by what the person says pulls them in. */
const stage = G.stage, canvas = G.canvas;
const bc = document.createElement('canvas'); bc.className = 'riff-beacons'; bc.setAttribute('aria-hidden', 'true');
canvas.after(bc);
const bctx = bc.getContext('2d');
const CAP = 400, FAR = 44;      // marks on screen at the closest zoom, and with the whole globe in view
const SEP = 9;                  // marks closer than this would pile into a blob: the first shows, a tap on it offers the rest
const SIZE = [5.8, 4.6, 3.6], LEN = [20, 13, 8];       // tip radius and stem length (px) for the three tiers
let drawn = [], under = [], leaving = [], bW = 0, bH = 0, bD = 0, hoverB = null, lastDraw = 0, firstFill = true;
const IV = {e: [], l: [], cE: {}, cL: {}, nE: 0, nL: 0};
const M4 = new THREE.Matrix4();
const LIFE = new Map();         // beacon -> {born, s, L}: when it appeared, and its eased size and stem
let COL = {}, SPR = {};
const hashOf = b => b.h != null ? b.h : (b.h = [...String(b.id)].reduce((n, c) => (n*31 + c.charCodeAt(0)) % 9973, 7));
function tipPath(c, t, x, y, r){
  c.beginPath();
  if (t === 'event') c.arc(x, y, r, 0, 6.2832);
  else { for (let k = 0; k < 8; k++){ const a = k*Math.PI/4 - Math.PI/2, q = k % 2 ? r*.5 : r*1.4; c[k ? 'lineTo' : 'moveTo'](x + Math.cos(a)*q, y + Math.sin(a)*q); } c.closePath(); }
}
function sprite(t){               // drawn once per theme: soft glow, the tip, a bright core
  const c = document.createElement('canvas'), N = 96, R = 12, m = N/2; c.width = c.height = N;
  const x = c.getContext('2d'), col = t === 'event' ? COL.e : COL.l;
  x.fillStyle = col; x.globalAlpha = .035;
  for (let i = 0; i < 8; i++){ x.beginPath(); x.arc(m, m, 30 - i*2.1, 0, 6.2832); x.fill(); }
  x.globalAlpha = 1; x.lineJoin = 'round'; x.lineWidth = 3.2; x.strokeStyle = COL.rim;
  tipPath(x, t, m, m, R); x.stroke(); x.fillStyle = col; x.fill();
  x.globalAlpha = .8; x.fillStyle = '#fff'; x.beginPath();          // a small highlight, so the tip reads as a lit bead
  if (t === 'event') x.arc(m - R*.3, m - R*.32, R*.24, 0, 6.2832); else x.arc(m, m, R*.2, 0, 6.2832);
  x.fill();
  return c;
}
function readCol(){
  const cs = getComputedStyle(document.documentElement), g = n => cs.getPropertyValue(n).trim();
  COL = {e: g('--riff-event') || '#c42d3c', l: g('--riff-legend') || '#13804f', rim: g('--city-rim') || '#fff', ring: g('--city-label')};
  SPR = {event: sprite('event'), legend: sprite('legend')};
}
const mat = () => M4.multiplyMatrices(G.camera.projectionMatrix, G.camera.matrixWorldInverse).multiply(G.globe.matrixWorld);
/* what the person likes lifts those kinds; nothing is ever hidden by it, it only decides who shows first */
let ORDER = [], wSig = null, legShare = .3, clipped = false;
function reorder(){
  const sig = G.topics.join() + '|' + themes.join() + '|' + ALL.length;
  if (sig === wSig) return; wSig = sig;
  const W = {};
  for (const [k, , kinds] of THEMES) if (themes.includes(k)) for (const q of kinds) W[q] = 8;
  for (const k of G.topics) for (const q of (TOPIC_KINDS[k] || [])) W[q] = Math.max(W[q] || 1, 3);
  // the room each side gets follows the picks: all legends picked, legends lead; all events picked, events lead
  const pe = Object.keys(W).some(q => q in EKINDS), pl = Object.keys(W).some(q => q in LKINDS);
  legShare = pl && !pe ? .7 : pe && !pl ? .15 : .3;
  for (const b of ALL) b.sc = b.r*(W[b.k] || 1);
  ORDER = ALL.slice().sort((p, q) => q.sc - p.sc || q.r - p.r || (p.id < q.id ? -1 : 1));
}
function budget(){
  const z = clamp(Math.log(3.4/view.dist)/Math.log(3.4/1.15), 0, 1);
  return Math.round((FAR + (CAP - FAR)*Math.pow(z, 1.4))*(G.SW < 520 ? .6 : 1));
}
function project(){
  reorder();
  const e = M4.elements, c = G.camLocal, SW = G.SW, SH = G.SH, hw = SW/2, hh = SH/2, now = performance.now();
  const prev = drawn; drawn = []; under = [];
  const ivE = [], ivL = [], cE = {}, cL = {}, grid = new Map();
  const n = budget(), both = F.layers.events && F.layers.legends, capL = both ? Math.round(n*legShare) : n, capE = both ? n - capL : n;
  let nE = 0, nL = 0; const wait = [], cells = {};
  const quota = view.dist >= 2.6 ? Math.max(2, Math.ceil(n/9)) : 0;      // far out: at most this many per 30-degree patch
  const stem = (m, x, y, z, sx, sy) => {       // where a point lifted off the ground lands on screen, per pixel of height
    const h = 20/((SH/2)/Math.tan(G.camera.fov*D2R/2)/Math.max(.25, view.dist - .6)), X = x*(1 + h), Y = y*(1 + h), Z = z*(1 + h);
    const w2 = e[3]*X + e[7]*Y + e[11]*Z + e[15];
    let dx = (((e[0]*X + e[4]*Y + e[8]*Z + e[12])/w2 + 1)*hw - sx)/20, dy = ((1 - (e[1]*X + e[5]*Y + e[9]*Z + e[13])/w2)*hh - sy)/20;
    let len = Math.hypot(dx, dy);
    if (len < .55){ dy -= .55 - len; len = Math.hypot(dx, dy); }      // seen from above it would vanish: keep it standing
    if (len > 1){ dx /= len; dy /= len; }
    m.dx = dx; m.dy = dy; m.tx = sx; m.ty = sy;
  };
  for (const b of ORDER){
    const x = b.ux, y = b.uy, z = b.uz, vx = c.x - x, vy = c.y - y, vz = c.z - z;
    const f = (x*vx + y*vy + z*vz)/Math.sqrt(vx*vx + vy*vy + vz*vz);
    if (f <= .05) continue;
    const w = e[3]*x + e[7]*y + e[11]*z + e[15];
    const sx = ((e[0]*x + e[4]*y + e[8]*z + e[12])/w + 1)*hw, sy = (1 - (e[1]*x + e[5]*y + e[9]*z + e[13])/w)*hh;
    if (sx < -6 || sx > SW + 6 || sy < -6 || sy > SH + 6) continue;
    const inv = f > .2 && sx >= 0 && sx <= SW && sy >= 0 && sy <= SH, isE = b.t === 'event';
    if (isE){
      if (!yearOK(b)) continue;
      if (inv) cE[b.k] = (cE[b.k] || 0) + 1;
      if (F.offE.has(b.k)) continue;
      if (inv) ivE.push(b);
      if (!F.layers.events) continue;
    } else {
      if (inv) cL[b.k] = (cL[b.k] || 0) + 1;
      if (F.offL.has(b.k)) continue;
      if (inv) ivL.push(b);
      if (!F.layers.legends) continue;
    }
    const open = rco && rco.b === b;
    const m = {b, x: sx, y: sy, a: smooth(.12, .5, f), dx: 0, dy: 0, tier: 2}, gx = Math.floor(sx/SEP), gy = Math.floor(sy/SEP);
    let clash = false;
    if (!open) for (let i = -1; i <= 1 && !clash; i++) for (let j = -1; j <= 1; j++){
      const o = grid.get((gx + i)*4096 + gy + j); if (o && Math.hypot(o.x - sx, o.y - sy) < SEP){ clash = true; break; } }
    if (clash){ if (under.length < 4000) under.push(m); continue; }
    const cell = quota ? Math.floor((b.lat + 90)/30)*12 + Math.floor((b.lon + 180)/30) : 0;
    if (!open && ((isE ? nE >= capE : nL >= capL) || (quota && (cells[cell] || 0) >= quota))){ if (wait.length < n) wait.push(m); continue; }      // its side or its patch is full: it waits
    if (isE) nE++; else nL++; cells[cell] = (cells[cell] || 0) + 1;
    stem(m, x, y, z, sx, sy);
    drawn.push(m); grid.set(gx*4096 + gy, m);
  }
  // room one side could not fill goes to the other, in the same order; whoever is still left waits for a closer zoom
  for (const m of wait){
    if (drawn.length >= n) break;
    const gx = Math.floor(m.x/SEP), gy = Math.floor(m.y/SEP); let clash = false;
    for (let i = -1; i <= 1 && !clash; i++) for (let j = -1; j <= 1; j++){ const o = grid.get((gx + i)*4096 + gy + j); if (o && Math.hypot(o.x - m.x, o.y - m.y) < SEP){ clash = true; break; } }
    if (clash){ if (under.length < 4000) under.push(m); continue; }
    stem(m, m.b.ux, m.b.uy, m.b.uz, m.x, m.y); drawn.push(m); grid.set(gx*4096 + gy, m);
  }
  IV.e = ivE; IV.l = ivL; IV.cE = cE; IV.cL = cL;
  const tier1 = Math.min(8, drawn.length), tier2 = Math.max(tier1, Math.round(drawn.length*.3));
  drawn.forEach((d, k) => { d.tier = k < tier1 ? 0 : k < tier2 ? 1 : 2; });
  // lives: a mark that just earned its place rises with a ripple; one that lost it fades where it stood
  const keep = new Set(drawn.map(d => d.b)); let fresh = 0;
  for (const d of drawn) if (!LIFE.has(d.b)) fresh++;
  const spread = firstFill ? 900 : fresh > 60 ? 520 : 200;
  for (const d of drawn){
    let life = LIFE.get(d.b);
    if (!life){ life = {born: reduceMotion || d.a < .5 ? -1e9 : now + hashOf(d.b) % spread, s: SIZE[d.tier], L: LEN[d.tier]}; LIFE.set(d.b, life); }
    d.tx = sx0(d, life); d.ty = sy0(d, life);
  }
  for (const d of prev) if (!keep.has(d.b)){
    const life = LIFE.get(d.b); LIFE.delete(d.b);
    if (life && !reduceMotion && d.a > .3 && now >= life.born && leaving.length < 300) leaving.push({...d, s: life.s, L: life.L, t0: now});
  }
  if (drawn.length) firstFill = false;
  // Nothing covers the open thing's mark: other marks within 10 px of it step aside, and an open beacon draws on top.
  let sel = null;
  if (rco) sel = pointOnScreen(rco);
  else if (G.cardIdx >= 0 && trail.length && trail[trail.length - 1].kind === 'city'){ const P = G.projectCities(); sel = {x: P[3*G.cardIdx], y: P[3*G.cardIdx + 1]}; }
  if (sel){
    const own = rco && rco.b;
    drawn = drawn.filter(d => d.b === own || Math.hypot(d.x - sel.x, d.y - sel.y) > 10);
    const k = own ? drawn.findIndex(d => d.b === own) : -1;
    if (k > 0) drawn.unshift(drawn.splice(k, 1)[0]);
  }
}
const sx0 = (d, life) => d.x + d.dx*life.L*d.a, sy0 = (d, life) => d.y + d.dy*life.L*d.a;
// how far a point is from a pin: the nearest of its foot, its stem and its tip
function pinDist(d, x, y){
  const ax = d.x, ay = d.y, bx = d.tx == null ? ax : d.tx, by = d.ty == null ? ay : d.ty, vx = bx - ax, vy = by - ay, L2 = vx*vx + vy*vy;
  const t = L2 ? clamp(((x - ax)*vx + (y - ay)*vy)/L2, 0, 1) : 0;
  return Math.hypot(ax + vx*t - x, ay + vy*t - y);
}
function paint(d, s, L, alpha, p, now, ping){
  const b = d.b, col = b.t === 'event' ? COL.e : COL.l;
  const grow = 1 - Math.pow(1 - p, 3), pop = p < 1 ? 1 + 2.70158*Math.pow(p - 1, 3) + 1.70158*Math.pow(p - 1, 2) : 1;
  const tx = d.x + d.dx*L*grow*d.a, ty = d.y + d.dy*L*grow*d.a;      // a pin sinks into the horizon as it goes over the edge
  d.tx = tx; d.ty = ty;
  bctx.strokeStyle = col; bctx.fillStyle = col;
  bctx.globalAlpha = alpha*.75; bctx.lineWidth = 1.6; bctx.beginPath(); bctx.moveTo(d.x, d.y); bctx.lineTo(tx, ty); bctx.stroke();
  bctx.globalAlpha = alpha*.6; bctx.beginPath(); bctx.arc(d.x, d.y, 1.5, 0, 6.2832); bctx.fill();
  bctx.lineWidth = 1.4;
  if (p < 1){ bctx.globalAlpha = alpha*(1 - p)*.6; bctx.beginPath(); bctx.arc(d.x, d.y, 2 + p*14, 0, 6.2832); bctx.stroke(); }
  else if (ping){ const ph = ((now + hashOf(b)*37) % 4800)/1700; if (ph < 1){ bctx.globalAlpha = alpha*(1 - ph)*.5; bctx.beginPath(); bctx.arc(tx, ty, s + 1 + ph*15, 0, 6.2832); bctx.stroke(); } }
  const k = s*pop*8; if (k <= 0) return;
  bctx.globalAlpha = alpha; bctx.drawImage(SPR[b.t], tx - k/2, ty - k/2, k, k);
}
function draw(now){
  if (now == null) now = performance.now();
  const SW = G.SW, SH = G.SH, d = Math.min(devicePixelRatio || 1, 2);
  if (SW !== bW || SH !== bH || d !== bD){ bW = SW; bH = SH; bD = d; bc.width = Math.round(SW*d); bc.height = Math.round(SH*d); }
  bctx.setTransform(d, 0, 0, d, 0, 0); bctx.clearRect(0, 0, SW, SH);
  if (!SPR.event) return;
  { const e = M4.elements, c = G.camLocal, D = Math.hypot(c.x, c.y, c.z);
    if (D > 1.001 && e[15]){ const f = (SH/2)/Math.tan(G.camera.fov*D2R/2);
      bctx.save(); clipped = true; bctx.beginPath(); bctx.arc((e[12]/e[15] + 1)*SW/2, (1 - e[13]/e[15])*SH/2, f/Math.sqrt(D*D - 1) + 2, 0, 6.2832); bctx.clip(); } }
  const dt = clamp((now - lastDraw)/1000, 0, .05); lastDraw = now;
  const dim = state.tunnel ? .35 : 1, k = reduceMotion ? 1 : Math.min(1, dt*12);
  if (leaving.length){
    leaving = leaving.filter(l => now - l.t0 < 180);
    for (const l of leaving) paint(l, l.s, l.L, (1 - (now - l.t0)/180)*l.a*dim, 1, now, false);
  }
  for (let n = drawn.length - 1; n >= 0; n--){       // who shows first is drawn last, on top
    const m = drawn[n], life = LIFE.get(m.b); if (!life) continue;
    const hot = m.b === hoverB || (rco && rco.b === m.b);
    life.s += (SIZE[m.tier]*(hot ? 1.25 : 1) - life.s)*k; life.L += (LEN[m.tier] + (hot ? 5 : 0) - life.L)*k;
    const p = reduceMotion ? 1 : clamp((now - life.born)/420, 0, 1);
    if (p <= 0){ m.tx = m.x; m.ty = m.y; continue; }
    paint(m, life.s, life.L, m.a*dim, p, now, m.tier === 0 && !reduceMotion);
  }
  bctx.globalAlpha = 1;
  if (clipped){ bctx.restore(); clipped = false; }
}
canvas.addEventListener('pointerleave', () => { hoverB = null; });
function pointOnScreen(o){
  const e = M4.elements, c = G.camLocal, x = o.ux, y = o.uy, z = o.uz, vx = c.x - x, vy = c.y - y, vz = c.z - z;
  const w = e[3]*x + e[7]*y + e[11]*z + e[15];
  return {x: ((e[0]*x + e[4]*y + e[8]*z + e[12])/w + 1)*G.SW/2, y: (1 - (e[1]*x + e[5]*y + e[9]*z + e[13])/w)*G.SH/2,
          f: (x*vx + y*vy + z*vz)/Math.sqrt(vx*vx + vy*vy + vz*vz)};
}
function beaconsAt(cx, cy, type){
  const r = canvas.getBoundingClientRect(), x = cx - r.left, y = cy - r.top, lim = type === 'touch' ? 20 : 10;
  const near = [];
  for (const d of drawn){ if (d.a < .3) continue; const k = pinDist(d, x, y); if (k <= lim) near.push([d, k]); }
  if (!near.length) return [];
  near.sort((p, q) => p[1] - q[1]);
  const first = near[0][0];
  // Several marks within about 14 px of the nearest one: the tap is ambiguous, so offer a choice.
  const group = drawn.concat(under).filter(d => d.a >= .3 && Math.hypot(d.x - first.x, d.y - first.y) <= 14).map(d => d.b);
  return group.length > 1 ? [first.b, ...group.filter(b => b !== first.b).sort((p, q) => q.r - p.r)] : [first.b];
}

/* ---------- the trail: Home, then whatever was opened, then deeper ---------- */
let trail = [], pendingPush = false;
const panel = $('#panel'), tabCity = $('#tab-city'), cardEl = $('#card');
const labelOf = t => t.kind === 'city' ? PLACES[t.i].name : t.kind === 'country' ? t.name : t.kind === 'spot' ? fmtCoord(t.lat, t.lon)
  : t.kind === 'list' ? t.short : t.kind === 'about' ? 'About' : t.b.n;
const home = el('section', 'riff-home riff-ui'), trailRow = el('nav', 'riff-trail riff-ui'), rcard = el('article', 'card riff-card riff-ui');
trailRow.setAttribute('aria-label', 'Trail'); trailRow.hidden = true; rcard.hidden = true;
tabCity.insertBefore(home, cardEl); tabCity.insertBefore(trailRow, cardEl); cardEl.after(rcard);
$('.explore').hidden = true;

function setTrail(entry, push){ if (push && trail.length) trail.push(entry); else trail = [entry]; }
// Open anything. From the globe or search: a new trail. From inside a card: one level deeper.
function open(entry, {push = false, fly = false, callout = false} = {}){
  closeChooser();
  if (entry.kind === 'city'){
    setTrail(entry, push); closeRiffCallout();
    const p = PLACES[entry.i];
    G.selectCity(p.id, {callout, fly, dist: Math.min(view.dist, 2.2)});     // the page's own open: card, callout, fly
    showTop(true); return;
  }
  if (entry.kind === 'country' && !entry.c) entry.c = COUNTRIES.get(entry.name);
  setTrail(entry, push);
  if (G.cardIdx >= 0) G.renderCard(-1);       // the city card is not the open thing any more
  if (!G.phoneLayout()) G.setTab('city');
  const ll = entry.kind === 'spot' ? entry : entry.b && entry.b.lat != null ? entry.b : null;
  if (ll && fly) G.animateTo({lat: clamp(ll.lat, -70, 70), lon: ll.lon, dist: Math.min(view.dist, 2.2)}, 900);
  if (entry.kind === 'country' && fly && entry.c && entry.c.feat){
    const [lon, lat] = d3.geoCentroid(entry.c.feat), [[w, s], [e, n]] = entry.c.bounds;
    const span = Math.max(n - s, ((e - w) + 360) % 360 || 360)*D2R;
    G.animateTo({lat: clamp(lat, -70, 70), lon, dist: clamp(1.25 + span*1.1, 1.6, 4.2)}, 900);
  }
  if (callout && entry.b && entry.b.lat != null){ G.closeCallout(); openRiffCallout({b: entry.b}); }
  else if (entry.kind !== 'spot') closeRiffCallout();
  showTop(true);
}
function back(){
  if (!trail.length) return;
  G.closeCallout(); closeRiffCallout(); trail.pop();
  if (!trail.length){ goHome(); return; }
  reshowTop();
}
function goTo(n){ G.closeCallout(); closeRiffCallout(); trail.length = n + 1; reshowTop(); }
function reshowTop(){
  const top = trail[trail.length - 1];
  if (top.kind === 'city'){ G.renderCard(top.i); if (!G.phoneLayout()) G.setTab('city'); }
  else if (G.cardIdx >= 0) G.renderCard(-1);
  showTop(true);
}
function goHome(){
  trail = []; if (G.cardIdx >= 0) G.renderCard(-1);
  showTop(false); renderHome(); ivDirty = false;
}
function showTop(isNew){
  const top = trail[trail.length - 1], open_ = !!top;
  home.hidden = open_; trailRow.hidden = !open_; tabCity.classList.toggle('riff-open', open_);
  cardEl.hidden = !(top && top.kind === 'city'); rcard.hidden = !(top && top.kind !== 'city');
  if (!open_) return;
  renderTrail();
  if (top.kind === 'city') decorateCity(true);
  else rcard.replaceChildren(...buildCard(top));
  if (isNew){
    if (!G.phoneLayout()) panel.scrollTop = 0;
    else if (trailRow.getBoundingClientRect().top < 0) trailRow.scrollIntoView({block: 'start'});
  }
}
function renderTrail(){
  const back_ = button('riff-back', null, back); back_.append('← Back');
  back_.setAttribute('aria-label', trail.length > 1 ? `Back to ${labelOf(trail[trail.length - 2])}` : 'Back to In view');
  const crumbs = el('span', 'riff-crumbs'), anc = trail.slice(0, -1), from = Math.max(0, anc.length - 2);
  if (from > 0) crumbs.append(el('span', 'sep', '…'));
  anc.slice(from).forEach((t, n) => {
    if (from > 0 || n > 0) crumbs.append(el('span', 'sep', '›'));
    const c = button('riff-crumb', labelOf(t), () => goTo(from + n)); c.title = labelOf(t); crumbs.append(c);
  });
  trailRow.replaceChildren(back_, crumbs);
}
// The page renders the city card itself (globe tap, Close by, Surprise me, a pin, a Measure pick).
// A render of the city already on top is a refresh; any other city render is an open.
new MutationObserver(() => {
  const i = G.cardIdx; if (i < 0) return;
  const top = trail[trail.length - 1];
  if (!(top && top.kind === 'city' && top.i === i)){
    setTrail({kind: 'city', i}, pendingPush); pendingPush = false; closeRiffCallout(); showTop(true); return;
  }
  pendingPush = false; decorateCity(false);
}).observe(cardEl, {childList: true});
cardEl.addEventListener('click', e => { if (e.target.closest('.chip.near')){ pendingPush = true; setTimeout(() => { pendingPush = false; }, 0); } }, true);

function kindTag(text, t){ const p = el('p', 'riff-kind'); if (t) p.append(shape(t)); p.append(text); return p; }
function decorateCity(force){
  const top = trail[trail.length - 1]; if (!top || top.kind !== 'city' || G.cardIdx !== top.i) return;
  const head = cardEl.querySelector(':scope > header');
  if (head && !head.querySelector('.riff-kind')) head.prepend(kindTag('City'));
  let box = cardEl.querySelector(':scope > .riff-secs');
  if (box && !force) return;
  if (!box){ box = el('div', 'riff-secs riff-ui'); cardEl.insertBefore(box, cardEl.querySelector(':scope > .attrib')); }
  box.replaceChildren(...citySections(PLACES[top.i]));
}

/* ---------- card sections ---------- */
function rowsSection(title, items, mk, all, opts = {}){
  if (!items.length) return null;
  const s = el('section', 'riff-sec'), h = el('div', 'sec-head');
  h.append(el('h3', 'label', title));
  if (opts.wd){ s.dataset.wd = ''; h.append(wdHome()); }
  s.append(h);
  const ul = el('ul', 'riff-rows');
  for (const it of items.slice(0, opts.n || 6)){ const li = el('li'); li.append(mk(it)); ul.append(li); }
  s.append(ul);
  if (items.length > (opts.n || 6) && all) s.append(button('linkbtn riff-showall', `Show all ${fmtInt(items.length)}`, all));
  return s;
}
const beaconRow = (b, push = true) => row(b.n, fact(b), () => open({kind: b.t, b}, {push, fly: true, callout: true}));
const cityRow = (p, ft, push = true) => row(p.name, ft != null ? ft : p.country, () => open({kind: 'city', i: p.i}, {push, fly: true, callout: true}));
const listOf = (tag, title, short, items, mk) => () => open({kind: 'list', tag, title, short, items, mk, shown: 100}, {push: true});
function countryRow(name){
  const c = COUNTRIES.get(name); if (!c) return null;
  const s = el('section', 'riff-sec'), ul = el('ul', 'riff-rows'), li = el('li');
  const bits = []; if (c.cities.length) bits.push(plural(c.cities.length, 'city', 'cities')); if (c.folk.length) bits.push(plural(c.folk.length, 'legend', 'legends'));
  li.append(row(`In ${name}`, bits.join(' · ') || 'Country', () => open({kind: 'country', name, c}, {push: true, fly: true})));
  ul.append(li); s.append(ul); return s;
}
function citySections(p){
  if (!dataReady) return [];
  const ev = eventsNear(p.lat, p.lon, 40), lg = legendsNear(p.lat, p.lon, 40);
  return [
    rowsSection('Happened here', ev, beaconRow, listOf('Happened here', `Happened in and around ${p.name}`, 'Happened here', ev, beaconRow), {wd: true}),
    rowsSection('Legends', lg, beaconRow, listOf('Legends', `Legends in and around ${p.name}`, 'Legends', lg, beaconRow), {wd: true}),
    countryRow(p.country)
  ].filter(Boolean);
}
function nearestSection(lat, lon, label = 'Nearest city'){
  const {p, km} = nearestPlace(lat, lon); if (!p) return null;
  const s = el('section', 'riff-sec'), chips = el('div', 'chips');
  const c = button('chip near', null, () => open({kind: 'city', i: p.i}, {push: true, fly: true, callout: true}));
  c.append(p.name, el('span', null, dist(km))); chips.append(c);
  s.append(el('h3', 'label', label), chips); return s;
}
function attrib(b){
  const foot = el('p', 'attrib');
  if (b.s) foot.append('Text from ', G.wlink(b.w, null, 'Wikipedia'), ', shortened, under ', G.xlink('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0'), '. ');
  foot.append('Facts from ', G.xlink(G.wdURL(b.id), 'Wikidata'), ' (', G.xlink('https://creativecommons.org/publicdomain/zero/1.0/', 'CC0'), ').');
  return foot;
}
const placeOf = (lat, lon, name) => { const c = countryAt(lat, lon); return {lat, lon, name, country: c ? c.name : fmtCoord(lat, lon)}; };
function header(tag, t, title, meta, acts){
  const h = el('header'); h.append(kindTag(tag, t), el('h2', 'c-name', title));
  if (meta) h.append(meta); if (acts) h.append(acts); return h;
}
function metaWD(text, qid){ const m = el('p', 'c-meta', text + ' · '); m.dataset.wd = ''; m.append(G.wdCite(qid)); return m; }
// What the row says, each with its own source: the Wikidata description, then the Wikipedia summary (or just its link).
function textBlocks(b){
  const box = el('div', 'riff-text');
  if (b.d){ const p = el('p', 'riff-desc', cap1(b.d) + '.'); p.dataset.wd = ''; p.append(G.wdCite(b.id)); box.append(p); }
  if (b.s && b.w){ const p = el('p', 'c-sum', b.s); p.dataset.wp = ''; p.append(G.wpCite(b.w)); box.append(p); }
  else if (b.w){ const p = el('p', 'riff-wpline'); p.dataset.wp = ''; p.append(G.wpCite(b.w)); box.append(p); }
  return box.childNodes.length ? [box] : [];
}
function extLink(b){ return b.w ? G.wlink(b.w, null, 'Wikipedia ↗', 'ext') : null; }

function buildCard(t){
  if (t.kind === 'event' || t.kind === 'legend') return beaconCard(t.b);
  if (t.kind === 'folk') return folkCard(t.b);
  if (t.kind === 'country') return countryCard(t.c || COUNTRIES.get(t.name));
  if (t.kind === 'spot') return spotCard(t.lat, t.lon);
  if (t.kind === 'list') return listCard(t);
  if (t.kind === 'about') return aboutCard();
  return [];
}
function beaconCard(b){
  const isE = b.t === 'event';
  const when = isE ? (fmtWhen(b, true) || 'No date recorded') : null;
  // 'loc': the place is its location's point (a city or site), not its own, so the coordinates say "near".
  const at = (b.src === 'loc' ? 'near ' : '') + fmtCoord(b.lat, b.lon);
  const meta = metaWD(isE ? `${when} · ${at}` : at, b.id);
  const acts = G.actsRow(placeOf(b.lat, b.lon, b.n), extLink(b));
  const out = [header(isE ? `Happened here · ${kindName(b)}` : legendTag(b), b.t, b.n, meta, acts), ...textBlocks(b)];
  out.push(nearestSection(b.lat, b.lon));
  if (isE && b.y != null){
    const same = EV.filter(e => e !== b && e.y === b.y && e.yp === b.yp);
    out.push(rowsSection(`Also in ${fmtY(b.y, b.yp)}`, same, beaconRow, null, {n: 5, wd: true}));
  }
  const c = countryAt(b.lat, b.lon); if (c) out.push(countryRow(c.name));
  out.push(attrib(b));
  return out.filter(Boolean);
}
const legendTag = b => b.k === 'legend' ? 'Legend' : `Legend · ${kindName(b)}`;     // never "Legend · Legends"
function folkCard(b){
  // No place, so no action row: its Wikipedia link sits with its text.
  const meta = metaWD(b.country, b.id);
  const out = [header(legendTag(b), 'legend', b.n, meta, null), ...textBlocks(b)];
  const told = el('p', 'riff-told', `Told across ${b.country}. No single place, so no pin.`);
  if (COUNTRIES.has(b.country)) told.append(button('linkbtn', `Open ${b.country}`, () => open({kind: 'country', name: b.country}, {push: true, fly: true})));
  out.push(told, attrib(b));
  return out;
}
function countryCard(c){
  if (!c) return [el('p', 'c-note', 'This country is not in our lists.')];
  const bits = [];
  bits.push(c.cities.length ? `${plural(c.cities.length, 'city', 'cities')} over 200,000 people` : 'No city over 200,000 people in our list');
  if (c.folk.length) bits.push(plural(c.folk.length, 'legend', 'legends'));
  const meta = el('p', 'c-meta', bits.join(' · '));
  const acts = el('div', 'acts'); acts.append(G.wlink(CTRY_WIKI[c.name] || c.name, null, 'Wikipedia ↗', 'ext'));
  if (c.qid){ const w = G.xlink(G.wdURL(c.qid), 'Wikidata ↗', 'ext'); w.style.marginLeft = '14px'; acts.append(w); }
  const out = [header('Country', null, c.name, meta, acts)];
  const cities = c.cities;      // PLACES order: biggest first
  out.push(rowsSection('Cities', cities, p => cityRow(p, fmtPop(p.pop)), listOf('Cities', `Cities in ${c.name}`, 'Cities', cities, p => cityRow(p, fmtPop(p.pop))), {n: 8}));
  if (c.folk.length){
    const s = el('section', 'riff-sec'), h = el('div', 'sec-head'); h.append(el('h3', 'label', `Legends told across ${c.name}`)); s.append(h);
    const ul = el('ul', 'riff-folk');
    for (const b of c.folk.slice(0, 8)) ul.append(folkItem(b));
    s.append(ul);
    if (c.folk.length > 8) s.append(button('linkbtn riff-showall', `Show all ${fmtInt(c.folk.length)}`,
      () => open({kind: 'list', tag: 'Legends', title: `Legends told across ${c.name}`, short: 'Legends', items: c.folk, mk: folkItem, raw: true, shown: 100}, {push: true})));
    out.push(s);
  }
  return out.filter(Boolean);
}
function folkItem(b){
  const li = el('li'); li.dataset.wd = '';
  li.append(row(b.n, kindName(b), () => open({kind: 'folk', b}, {push: true})));
  if (b.d) li.append(el('p', null, cap1(b.d) + '.'));
  const cites = el('p', 'cites'), wd = el('span'), wp = el('span');
  wd.dataset.wd = ''; wd.append(G.wdCite(b.id)); cites.append(wd);
  if (b.w){ wp.dataset.wp = ''; wp.append(G.wpCite(b.w)); cites.append(wp); }
  li.append(cites); return li;
}
const fmtPop = n => n >= 1e6 ? `${(n/1e6).toFixed(1).replace(/\.0$/, '')} million` : `${fmtInt(n/1000)},000`;
function spotCard(lat, lon){
  const c = countryAt(lat, lon), meta = el('p', 'c-meta');
  if (c){ meta.append('In '); meta.append(button('linkbtn', c.name, () => open({kind: 'country', name: c.name, c}, {push: true, fly: true}))); }
  else meta.append(d3.geoContains(LANDF, [lon, lat]) ? 'On land' : 'At sea');
  const acts = G.actsRow(placeOf(lat, lon, fmtCoord(lat, lon)));
  const out = [header('Spot', null, fmtCoord(lat, lon), meta, acts), nearestSection(lat, lon)];
  const ev = eventsNear(lat, lon, 100);
  out.push(rowsSection('Happened near here', ev, beaconRow, listOf('Happened near here', `Happened within 100 km of ${fmtCoord(lat, lon)}`, 'Near here', ev, beaconRow), {wd: true}));
  return out.filter(Boolean);
}
function listCard(t){
  const out = [header(t.tag, t.items[0] && t.items[0].t ? (t.items[0].t === 'folk' ? 'legend' : t.items[0].t) : null, t.title, el('p', 'c-meta', plural(t.items.length, 'item', 'items')))];
  const ul = el('ul', t.raw ? 'riff-folk' : 'riff-rows');
  const fill = () => { for (const it of t.items.slice(ul.children.length, t.shown)){ const x = t.mk(it, true); if (t.raw) ul.append(x); else { const li = el('li'); li.append(x); ul.append(li); } } };
  fill(); out.push(ul);
  if (t.items.length > t.shown){
    const more = button('linkbtn riff-showall', null, () => { t.shown += 100; fill(); if (t.shown >= t.items.length) more.remove(); else more.textContent = `Show ${Math.min(100, t.items.length - t.shown)} more`; });
    more.textContent = `Show ${Math.min(100, t.items.length - t.shown)} more`; out.push(more);
  }
  return out;
}
function snapshotMonth(){
  for (const s of document.scripts){ const m = !s.src && /Snapshot: ([A-Z][a-z]+ \d{4})/.exec(s.textContent); if (m) return m[1]; }
  return null;
}
function aboutCard(){
  const out = [header('About', null, 'Great Circle Explorer', el('p', 'c-meta', 'A globe for feeling how far apart places really are, with doors into Wikipedia.'))];
  const s1 = el('section', 'riff-sec'); s1.append(el('h3', 'label', 'What is on it'));
  const ul = el('ul', 'riff-about-list');
  const undated = EV.filter(e => e.y == null).length;
  for (const [k, v] of [['Cities over 200,000 people', PLACES.length], ['Events with a place' + (undated ? ` (${fmtInt(EV.length - undated)} dated)` : ''), EV.length],
    ['Legends with a place', LG.length], ['Legends known only by country', FC.length], ['Country shapes', CFEAT.length]]){
    const li = el('li'); li.append(el('span', null, k), el('b', null, fmtInt(v))); ul.append(li);
  }
  s1.append(ul); out.push(s1);
  const s2 = el('section', 'riff-sec'); s2.append(el('h3', 'label', 'Sources and licences'));
  const src = el('ul', 'riff-src');
  const item = (parts, attr) => { const li = el('li'); li.append(...parts); if (attr) li.dataset[attr] = ''; src.append(li); };
  const L = (href, text) => G.xlink(href, text + ARROW);
  item([L('https://en.wikipedia.org/', 'Wikipedia'), el('span', null, ' text, shortened, under '), L('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0')], 'wp');
  item([L('https://www.wikidata.org/', 'Wikidata'), el('span', null, ' facts, places, dates and descriptions, '), L('https://creativecommons.org/publicdomain/zero/1.0/', 'CC0')], 'wd');
  item([L('https://www.naturalearthdata.com/', 'Natural Earth'), el('span', null, ' coastlines, borders and country shapes, public domain')]);
  item([L('https://www.geonames.org/', 'GeoNames'), el('span', null, ' places, '), L('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')]);
  if (SAT_IN_ROUND && SATCREDIT) item([L('https://visibleearth.nasa.gov/', 'NASA Visible Earth'), el('span', null, ` satellite map (${SATCREDIT}), public domain`)]);
  item([L('https://threejs.org/', 'three.js'), el('span', null, ' MIT, '), L('https://d3js.org/', 'd3'), el('span', null, ' ISC, '), L('https://github.com/topojson/topojson', 'topojson'), el('span', null, ' ISC')]);
  item([el('span', null, 'Type: '), L('https://fonts.google.com/specimen/Space+Grotesk', 'Space Grotesk'), el('span', null, ', '), L('https://fonts.google.com/specimen/Inter', 'Inter'),
    el('span', null, ' and '), L('https://fonts.google.com/specimen/IBM+Plex+Mono', 'IBM Plex Mono'), el('span', null, ', under the '), L('https://openfontlicense.org/', 'SIL Open Font License')]);
  s2.append(src); out.push(s2);
  const m = snapshotMonth(); if (m) out.push(el('p', 'attrib', `Snapshot: ${m}.`));
  return out;
}

/* ---------- callout for beacons and spots (the page's callout frame, placed by the layer) ---------- */
const rco_ = el('div', 'callout riff-callout riff-ui'); rco_.hidden = true; rco_.setAttribute('role', 'dialog'); G.labelsEl.appendChild(rco_);
const rring = el('div', 'mark sel riff-sel'); rring.append(el('div', 'ring')); rring.style.visibility = 'hidden'; G.labelsEl.appendChild(rring);
let rco = null, riffRect = null;
function openRiffCallout(o){
  const x = button('x', '×', closeRiffCallout); x.setAttribute('aria-label', 'Close');
  let lat, lon, name, cm, acts, extra;
  if (o.b){
    const b = o.b; lat = b.lat; lon = b.lon; name = b.n;
    cm = el('div', 'cm', b.t === 'event' ? `Happened here · ${fmtWhen(b) || kindName(b)}` : legendTag(b));
    acts = G.actsRow(placeOf(lat, lon, name));
    extra = button('linkbtn read', 'Read about it', () => { G.setTab('city'); trailRow.scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block: 'start'}); });
  } else {
    lat = o.lat; lon = o.lon; name = fmtCoord(lat, lon);
    const c = countryAt(lat, lon); cm = el('div', 'cm');
    if (c){ cm.append('In '); cm.append(button('linkbtn', c.name, () => { open({kind: 'country', name: c.name, c}, {fly: false}); if (G.phoneLayout()) G.setTab('city'); })); }
    else cm.append(d3.geoContains(LANDF, [lon, lat]) ? 'On land' : 'At sea');
    acts = G.actsRow(placeOf(lat, lon, name));
    extra = button('linkbtn riff-more', 'More about this spot', () => { open({kind: 'spot', lat, lon}); G.setTab('city'); if (G.phoneLayout()) trailRow.scrollIntoView({block: 'start'}); });
  }
  const cn = el('div', 'cn', name); cn.title = name;
  rco_.replaceChildren(x, cn, cm, acts, extra);
  rco_.setAttribute('aria-label', name); rco_.style.minWidth = ''; rco_.hidden = false; rco_.style.opacity = 0; rco_.style.visibility = 'hidden';
  rco = unit({lat, lon, b: o.b || null, side: null, w: rco_.offsetWidth, h: rco_.offsetHeight, rect: null});
  G.remeasure();
}
function closeRiffCallout(){
  if (!rco) return;
  rco = null; riffRect = null; G.remeasure(); rco_.hidden = true; rco_.replaceChildren(); rring.style.visibility = 'hidden'; rring.style.opacity = 0;
}
// The receipt is narrower than the buttons: hold the width so the callout doesn't jump.
rco_.addEventListener('click', e => { if (e.target.closest('.act') && rco){ rco_.style.minWidth = rco.w + 'px'; setTimeout(() => { rco_.style.minWidth = ''; }, 6100); } }, true);
function rectFor(side, x, y, w, h){
  const SW = G.SW, SH = G.SH; let left, top;
  if (side === 'r'){ left = x + 16; top = y - h/2; } else if (side === 'l'){ left = x - 16 - w; top = y - h/2; }
  else if (side === 'a'){ left = x - w/2; top = y - 18 - h; } else { left = x - w/2; top = y + 18; }
  left = clamp(left, 8, Math.max(8, SW - w - 8)); top = clamp(top, 8, Math.max(8, SH - h - 8));
  for (const r of G.avoidRects) if (!r[4] && left < r[2] && left + w > r[0] && top < r[3] && top + h > r[1]){
    if (r[0] > SW*.6 && r[3] < SH/2) left = Math.max(8, r[0] - w - 4);
    else if (r[1] > SH/2) top = Math.max(8, r[1] - h - 4);
    else top = Math.min(Math.max(8, SH - h - 8), r[3] + 4);
  }
  return [left, top, left + w, top + h];
}
function placeRiffCallout(){
  if (!rco) return;
  const s = pointOnScreen(rco), w = rco_.offsetWidth, h = rco_.offsetHeight;
  if (!rco.side || G.anim){
    const first = s.x > G.SW*.55 ? 'l' : 'r', order = [first, first === 'r' ? 'l' : 'r', 'a', 'u'];
    // As the page does for a city: never over its own mark, and the side that covers least of the pins and their tags.
    const keep = [[s.x - 10, s.y - 10, s.x + 10, s.y + 10]];
    for (const k of ['a', 'b']){
      const q = state[k]; if (!q) continue;
      const p = pointOnScreen(unit({lat: q.lat, lon: q.lon})); if (p.f <= 0) continue;
      const pin = document.querySelector('.pin.' + k), tw = pin ? pin.querySelector('.tag').offsetWidth : 0, flip = pin && pin.classList.contains('flip');
      keep.push([p.x - 16, p.y - 16, p.x + 16, p.y + 16], flip ? [p.x - 22 - tw, p.y - 34, p.x - 10, p.y - 2] : [p.x + 10, p.y - 34, p.x + 22 + tw, p.y - 2]);
    }
    const cover = k => { const r = rectFor(k, s.x, s.y, w, h); let a = 0;
      for (const [n, q] of keep.entries()){ const o = Math.max(0, Math.min(r[2], q[2]) - Math.max(r[0], q[0]))*Math.max(0, Math.min(r[3], q[3]) - Math.max(r[1], q[1])); a += n ? o : o*1e3; }
      return a; };
    let best = Infinity; for (const k of order){ const a = cover(k); if (a < best){ best = a; rco.side = k; } if (!a) break; }
  }
  const r = rectFor(rco.side, s.x, s.y, w, h);
  const out = Math.max(-s.x, s.x - G.SW, -s.y, s.y - G.SH, 0), t = clamp((s.f - .15)/.25, 0, 1);
  let op = reduceMotion ? (s.f > .25 && out < 8 ? 1 : 0) : t*t*(3 - 2*t)*clamp(1 - out/40, 0, 1);
  if (op < .05) op = 0;
  rco_.style.transform = `translate3d(${Math.round(r[0])}px,${Math.round(r[1])}px,0)`;
  riffRect = op ? [r[0] - 4, r[1] - 4, r[2] + 4, r[3] + 4] : null;
  rco_.style.opacity = op; rco_.style.visibility = op ? 'visible' : 'hidden';
  rring.style.transform = `translate3d(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px,0)`;
  rring.style.opacity = op; rring.style.visibility = op ? 'visible' : 'hidden';
}
const LANDF = (() => { try { const t = JSON.parse(document.getElementById('land-data').textContent); return topojson.feature(t, t.objects.land); } catch(e){ return {type: 'FeatureCollection', features: []}; } })();

/* a small chooser when several marks sit under one tap */
const chooser = el('div', 'callout riff-chooser riff-ui'); chooser.hidden = true; chooser.setAttribute('role', 'dialog'); chooser.setAttribute('aria-label', 'Choose one');
G.labelsEl.appendChild(chooser);
function openChooser(list, cx, cy, cityIdx = -1){
  const r = canvas.getBoundingClientRect(), ul = el('ul', 'riff-rows');
  const add = r => { const li = el('li'); li.append(r); ul.append(li); };
  if (cityIdx >= 0) add(row(PLACES[cityIdx].name, 'City', () => { closeChooser(); open({kind: 'city', i: cityIdx}, {callout: true}); }));
  const total = list.length + (cityIdx >= 0 ? 1 : 0), room = (total > 5 ? 4 : 5) - (cityIdx >= 0 ? 1 : 0);
  for (const b of list.slice(0, room)) add(row(b.n, fact(b), () => { closeChooser(); open({kind: b.t, b}, {callout: true}); }));
  if (total > 5) add(button('linkbtn riff-showall', `Show all ${fmtInt(list.length)} here`, () => { closeChooser();
    open({kind: 'list', tag: 'At this spot', title: `${plural(list.length, 'mark', 'marks')} at this spot`, short: 'This spot', items: list.slice(), mk: b => beaconRow(b), shown: 100}); G.setTab('city'); }));
  chooser.replaceChildren(ul); chooser.hidden = false;
  const w = chooser.offsetWidth, h = chooser.offsetHeight, x = cx - r.left, y = cy - r.top;
  const left = clamp(x + 14 + w > G.SW - 8 ? x - 14 - w : x + 14, 8, Math.max(8, G.SW - w - 8)), top = clamp(y - h/2, 8, Math.max(8, G.SH - h - 8));
  chooser.style.transform = `translate3d(${left}px,${top}px,0)`;
}
function closeChooser(){ if (!chooser.hidden){ chooser.hidden = true; chooser.replaceChildren(); return true; } return false; }

/* ---------- what a tap means: pin > city > beacon > empty spot ---------- */
// City before beacon, read the way the eye reads it: a city's name always opens the city; a dot and a beacon mark under
// the same tap go to whichever centre is nearer, and the city keeps any near-tie (3 px). Without this, a mark drawn
// beside a city could never be tapped open (measured: 52 to 95% of drawn marks lost to a city dot, checks/riff-reach.js).
function cityFirst(cx, cy, type){
  if (!F.layers.cities) return -1;
  let k = G.hitLabel(cx, cy, type); if (k >= 0) return k;
  k = G.hitCity(cx, cy, type); if (k < 0 || !dataReady) return k;
  const r = canvas.getBoundingClientRect(), x = cx - r.left, y = cy - r.top, P = G.projectCities(), lim = type === 'touch' ? 20 : 10;
  const dc = Math.hypot(P[3*k] - x, P[3*k + 1] - y);
  let db = Infinity; for (const d of drawn){ if (d.a < .3) continue; const e = pinDist(d, x, y); if (e < db) db = e; }
  return db <= lim && db + 3 < dc ? -1 : k;
}
function tap(cx, cy, type){
  closeChooser(); closePops();
  const filling = G.tab === 'route' && (!state.a || !state.b);      // Measure is setting an end: marks do not take the tap
  const cities = F.layers.cities;
  const hits = dataReady && !filling ? beaconsAt(cx, cy, type) : [];
  const r = canvas.getBoundingClientRect(), x = cx - r.left, y = cy - r.top;
  // how near the tap is to a pin's lit tip: against a city, a pin is judged by its tip (what the eye aims at), not its foot or stem
  let db = Infinity; if (hits.length) for (const d of drawn){ if (d.a < .3) continue; const e = Math.hypot((d.tx == null ? d.x : d.tx) - x, (d.ty == null ? d.y : d.ty) - y); if (e < db) db = e; }
  const lk = cities ? G.hitLabel(cx, cy, type) : -1;
  if (lk >= 0){      // a city's name opens the city, as today; unless the tap is right on a pin's tip under the name: then offer both
    if (db > (type === 'touch' ? 9 : 6)){ closeRiffCallout(); return false; }
    G.closeCallout(); closeRiffCallout(); openChooser(hits, cx, cy, lk); return true;
  }
  const k = cities ? G.hitCity(cx, cy, type) : -1;
  if (k >= 0){
    if (!hits.length){ closeRiffCallout(); return false; }
    const P = G.projectCities(), dc = Math.hypot(P[3*k] - x, P[3*k + 1] - y);
    if (dc + 1.5 <= db){ closeRiffCallout(); return false; }      // nearer the dot
    if (!(db + 1.5 <= dc)){ G.closeCallout(); closeRiffCallout(); openChooser(hits, cx, cy, k); return true; }      // too close to call: offer both, the city first
  }
  if (hits.length > 1){ G.closeCallout(); openChooser(hits, cx, cy); return true; }
  if (hits.length === 1){
    const b = hits[0];
    if (rco && rco.b === b){ closeRiffCallout(); return true; }
    G.closeCallout(); open({kind: b.t, b}, {callout: true}); return true;
  }
  const ll = G.pick(cx, cy);
  G.closeCallout(); closeRiffCallout();
  if (!ll) return true;
  if (G.tab === 'route' && (!state.a || !state.b)){      // Measure with an empty end: fill it, as today
    const p = G.describe(ll.lat, ll.lon); G.endReceipt();
    if (!state.a) state.a = p; else state.b = p;
    state.preset = -1; G.stopFly(); G.update(); return true;
  }
  openRiffCallout({lat: ll.lat, lon: ll.lon});              // anywhere else: a spot, and the route stays put
  return true;
}
function hoverCity(k, x, y){ return !F.layers.cities ? -1 : k < 0 || x == null ? k : cityFirst(x, y, 'mouse'); }
function hoverText(cx, cy, k, text){
  if (k >= 0 || !dataReady){ hoverB = null; return text; }
  const r = canvas.getBoundingClientRect(), x = cx - r.left, y = cy - r.top;
  let best = null, bd = 10;
  for (const d of drawn){ if (d.a < .3) continue; const k2 = pinDist(d, x, y); if (k2 < bd){ bd = k2; best = d.b; } }
  hoverB = best;
  if (!best || (rco && rco.b === best)) return best ? '' : text;
  canvas.classList.add('over-city');
  const nm = best.n.length > 48 ? best.n.slice(0, 46).trimEnd() + '…' : best.n;     // the tag is one line; the card has the whole name
  let t = `${nm} · ${fact(best)}`;
  if (state.a && !state.b){ const u = UNITS[state.unit]; t += ` · ${fmtNum(G.kmBetween(state.a.lat, state.a.lon, best.lat, best.lon)*u.f)} ${u.label} from A`; }
  return t;
}

/* ---------- the tabs row: Explore / Measure and the gear ---------- */
$('#tb-city').textContent = 'Explore'; $('#tb-route').textContent = 'Measure';
const tabsEl = $('.tabs'); tabsEl.classList.add('riff-tabs', 'riff-ui');
const GEAR = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
const gear = button('riff-iconbtn'); gear.innerHTML = GEAR; gear.setAttribute('aria-label', 'Settings'); gear.setAttribute('aria-expanded', 'false'); gear.setAttribute('aria-haspopup', 'dialog');
tabsEl.append(gear);

/* ---------- popovers: one open at a time; outside click and Esc close them ---------- */
let pop = null;     // {el, btn, onClose}
function openPop(p){ closePops(); pop = p; p.el.hidden = false; if (p.btn) p.btn.setAttribute('aria-expanded', 'true'); }
function closePops(focusBack){
  if (!pop) return false;
  const p = pop; pop = null; p.el.hidden = true; if (p.btn) p.btn.setAttribute('aria-expanded', 'false');
  if (p.onClose) p.onClose(); if (focusBack && p.btn) p.btn.focus({preventScroll: true});
  return true;
}
document.addEventListener('pointerdown', e => {
  if (pop && !pop.el.contains(e.target) && !(pop.btn && pop.btn.contains(e.target))) closePops();
  if (!chooser.hidden && !chooser.contains(e.target) && e.target !== canvas) closeChooser();
}, true);

/* ---------- Settings ---------- */
const menu = el('div', 'riff-pop riff-menu riff-ui'); menu.hidden = true; menu.setAttribute('role', 'dialog'); menu.setAttribute('aria-label', 'Settings');
tabsEl.append(menu);
const topicsRow = el('section', 'riff-mrow'); topicsRow.append(el('p', 'label', 'What pulls you in'));
const chipsEl = $('#topic-chips'), themesEl = el('div', 'chips riff-themes'), chipset = el('div', 'riff-chipset');
themesEl.setAttribute('role', 'group'); themesEl.setAttribute('aria-label', 'On the globe');
for (const [k, label] of THEMES){
  const b = button('chip topic', label, () => { const n = themes.indexOf(k); if (n >= 0) themes.splice(n, 1); else themes.push(k); store.set('themes', themes); syncThemeChips(); filtVer++; });
  b.dataset.riffTheme = k; themesEl.append(b);
}
function syncThemeChips(){ for (const b of themesEl.children) b.setAttribute('aria-pressed', String(themes.includes(b.dataset.riffTheme))); }
syncThemeChips();
chipset.append(el('p', 'label riff-chiplabel', 'In cities'), chipsEl, el('p', 'label riff-chiplabel', 'On the globe'), themesEl); topicsRow.append(chipset);
const glowLine = el('p', 'fine'); const gk = el('i', 'glowkey'); gk.setAttribute('aria-hidden', 'true'); glowLine.append(gk, 'Cities rich in two or more of your city topics glow. On the globe, marks for what you pick show first.');
topicsRow.append(glowLine);
chipsEl.addEventListener('click', () => setTimeout(() => { filtVer++; }, 0));
function segRow(label, opts, get, set){
  const s = el('section', 'riff-mrow'), seg = el('div', 'riff-seg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', label);
  s.append(el('p', 'label', label), seg);
  const btns = opts.map(([v, t]) => { const b = button(null, t, () => { set(v); sync(); }); b.dataset.v = v; seg.append(b); return b; });
  const sync = () => btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === get())));
  sync(); s._sync = sync; return s;
}
const unitsRow = segRow('Units', [['mi', 'miles'], ['km', 'km'], ['nmi', 'nautical mi']], () => state.unit, u => { const b = document.querySelector(`.units button[data-u="${u}"]`); if (b) b.click(); });
const lookRow = segRow('Look', [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']], () => F.look, v => { F.look = v; applyLook(); saveF(); });
// No "City names" row: the page caps names at 40 (24 on a phone), so Fewer, Normal and More drew the same count in every
// view measured (riff-probe.js). A control that changes nothing is not drawn.
const links = el('div', 'riff-mlinks');
const aboutBtn = button('riff-mlink', null, () => { closePops(); open({kind: 'about'}); G.setTab('city'); if (G.phoneLayout()) trailRow.scrollIntoView({block: 'start'}); });
aboutBtn.append('About and sources', el('span', null, '›'));
const resetBtn = button('riff-mlink', 'Start over', () => { closePops(); startOver(); });
aboutBtn.dataset.hover = resetBtn.dataset.hover = 'tone';
links.append(aboutBtn, resetBtn);
menu.append(topicsRow, unitsRow, lookRow, links);
gear.addEventListener('click', () => { if (pop && pop.el === menu){ closePops(); return; } openSettings(); });
function openSettings(at){
  if (askOpen){ topicsRow.insertBefore(chipset, glowLine); askBox.hidden = true; }      // the chips come along while the menu is open
  openPop({el: menu, btn: gear, onClose: () => { if (askOpen) syncPickLine(); }}); unitsRow._sync(); lookRow._sync();
  // On a phone the panel sits under the globe: bring the tabs up so the menu opens in view.
  if (G.phoneLayout()){ const r = tabsEl.getBoundingClientRect(); if (r.top < 0 || r.bottom + Math.min(menu.offsetHeight, 360) > innerHeight) tabsEl.scrollIntoView({block: 'start'}); }
  (at === 'topics' ? chipsEl.querySelector('button') : menu.querySelector('button')).focus({preventScroll: true});
}
function applyLook(){
  const h = document.documentElement;
  if (F.look === 'auto') h.removeAttribute('data-theme'); else h.setAttribute('data-theme', F.look);
}

/* ---------- Home: search, then what is in view ---------- */
const field = el('div', 'field find'), qIn = el('input'), sug = el('ul', 'sug');
Object.assign(qIn, {type: 'text', autocomplete: 'off', spellcheck: false, placeholder: 'Search places, events and legends', id: 'riff-q'});
qIn.setAttribute('aria-label', 'Search places, events and legends'); qIn.setAttribute('role', 'combobox'); qIn.setAttribute('aria-expanded', 'false');
sug.id = 'riff-sug'; sug.setAttribute('role', 'listbox'); sug.hidden = true; qIn.setAttribute('aria-controls', 'riff-sug');
field.append(qIn, sug);
const homeReceipt = el('div', 'riff-receipt'); homeReceipt.hidden = true;
// first visit only: the question, asked once, answered in place
const askBox = el('section', 'riff-ask'), askDone = button('chip riff-done', 'Done', () => { store.set('asked', true); syncPickLine(); qIn.focus({preventScroll: true}); });
askBox.append(el('h2', 'riff-ask-h', 'What pulls you in?'), el('p', 'fine', 'Pick a few. They decide which cities glow and which marks show first.'), askDone);
let askOpen = false;
if (topicsEverSaved() && store.get('asked') == null) store.set('asked', true);
const ivHead = el('div', 'riff-ivhead'); ivHead.append(el('h2', 'label', 'In view'), $('#surprise'));
const ivBody = el('div', 'riff-ivbody'); ivBody.style.cssText = 'display:flex;flex-direction:column;gap:18px';
home.append(homeReceipt, field, askBox, ivHead, ivBody);
function syncPickLine(){
  askOpen = store.get('asked') !== true; askBox.hidden = !askOpen;
  if (askOpen) askBox.insertBefore(chipset, askDone); else topicsRow.insertBefore(chipset, glowLine);
}
syncPickLine();
let ivDirty = true, overList = false, handDown = false, lastMove = 0;
ivBody.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') overList = true; });
ivBody.addEventListener('pointerleave', () => { overList = false; });
canvas.addEventListener('pointerdown', () => { handDown = true; });
for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => { handDown = false; });
function citiesInView(){
  const P = G.projectCities(), SW = G.SW, SH = G.SH, out = [];
  for (let i = 0; i < PLACES.length; i++){ const x = P[3*i], y = P[3*i + 1]; if (P[3*i + 2] > .2 && x >= 0 && x <= SW && y >= 0 && y <= SH) out.push(PLACES[i]); }
  return out;
}
function group(t, title, items, mk, allTitle){
  const g = el('section', 'riff-group'), h = el('h3', 'riff-ghead');
  h.append(shape(t), title, el('span', 'n', fmtInt(items.length))); g.append(h);
  const ul = el('ul', 'riff-rows');
  for (const it of items.slice(0, 5)){ const li = el('li'); li.append(mk(it)); ul.append(li); }
  g.append(ul);
  if (items.length > 5) g.append(button('linkbtn riff-showall', `Show all ${fmtInt(items.length)}`,
    () => open({kind: 'list', tag: `In view · ${title}`, title: allTitle(items.length), short: title, items, mk, shown: 100})));
  g.dataset.group = t; return g;
}
const ivCityRow = (p, push = false) => row(p.name, p.country, () => open({kind: 'city', i: p.i}, {push, fly: true, callout: true}));
const ivBeaconRow = (b, push = false) => row(b.n, fact(b), () => open({kind: b.t, b}, {push, fly: true, callout: true}));
function renderInView(){
  const parts = [];
  if (F.layers.cities){ const c = citiesInView(); if (c.length) parts.push(group('city', 'Cities', c, ivCityRow, n => `${plural(n, 'city', 'cities')} on this side of the globe`)); }
  if (dataReady && F.layers.events && IV.e.length) parts.push(group('event', 'Happened here', IV.e, ivBeaconRow, n => `${plural(n, 'event', 'events')} on this side of the globe`));
  if (dataReady && F.layers.legends && IV.l.length) parts.push(group('legend', 'Legends', IV.l, ivBeaconRow, n => `${plural(n, 'legend', 'legends')} on this side of the globe`));
  if (!parts.length && !dataReady && !dataFailed){ ivBody.replaceChildren(); ivDirty = true; return; }      // still loading: say nothing rather than "nothing here"
  if (!parts.length){
    const off = !F.layers.cities && !F.layers.events && !F.layers.legends;
    parts.push(el('p', 'riff-empty', dataFailed && !F.layers.cities ? 'Events and legends could not load. Reload the page to try again.'
      : off ? 'Everything is switched off. Turn something on in Layers, beside the zoom buttons.'
      : 'Nothing in view here. Spin toward land, or zoom out.'));
  }
  ivBody.replaceChildren(...parts);
}
function renderHome(){ syncPickLine(); renderInView(); }

/* search: cities, events, pinned legends, legends by country, countries */
let SIDX = [];
function buildSearch(){
  const add = (t, label, thing, rank) => { const key = fold(label); SIDX.push({t, key, words: key.split(WORD_SPLIT), thing, rank}); };
  for (const c of COUNTRIES.values()) add('country', c.name, c, 0);
  for (const b of EV) add('event', b.n, b, b.r);
  for (const b of LG) add('legend', b.n, b, b.r);
  for (const b of FC) add('folk', b.n, b, b.r);
}
const KORDER = {country: 0, city: 1, event: 2, legend: 3, folk: 4};
function search(q){
  const hits = [];
  const tier = (key, words) => key === q ? 0 : key.startsWith(q) ? 1 : words.some(w => w.startsWith(q)) ? 2 : -1;
  for (const p of PLACES){ const t = tier(p.key, p.key.split(WORD_SPLIT)); if (t >= 0) hits.push({t: 'city', tier: t, thing: p, rank: -p.i}); }
  for (const s of SIDX){ const t = tier(s.key, s.words); if (t >= 0) hits.push({t: s.t, tier: t, thing: s.thing, rank: s.rank}); }
  hits.sort((a, b) => a.tier - b.tier || KORDER[a.t] - KORDER[b.t] || b.rank - a.rank);
  // At most 4 of one kind on the first pass, so a long list of one kind never hides the others.
  const out = [], per = {};
  for (const h of hits){ if (out.length >= 8) break; if ((per[h.t] = (per[h.t] || 0) + 1) <= 4) out.push(h); }
  for (const h of hits){ if (out.length >= 8) break; if (!out.includes(h)) out.push(h); }
  return out.sort((a, b) => a.tier - b.tier || KORDER[a.t] - KORDER[b.t] || b.rank - a.rank);
}
const tagOf = h => h.t === 'city' ? `City · ${h.thing.country}` : h.t === 'country' ? 'Country' : h.t === 'event' ? `Event · ${fmtWhen(h.thing) || kindName(h.thing)}`
  : h.t === 'legend' ? legendTag(h.thing) : `Legend · ${h.thing.country}`;
let sItems = [], sSel = 0;
function renderSug(typed){
  sug.replaceChildren(); qIn.removeAttribute('aria-activedescendant');
  sItems.forEach((h, n) => {
    const li = el('li'); li.setAttribute('role', 'option'); li.dataset.hover = 'tone'; li.setAttribute('aria-selected', String(n === sSel)); li.dataset.kind = h.t;
    li.id = 'riff-sug-' + n; if (n === sSel) qIn.setAttribute('aria-activedescendant', li.id);
    const nm = h.t === 'city' ? h.thing.name : h.t === 'country' ? h.thing.name : h.thing.n;
    const a = el('b', null, nm); a.style.cssText = 'font-weight:400;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
    li.append(a, el('span', null, tagOf(h))); li.title = nm;
    li.addEventListener('pointerdown', e => { e.preventDefault(); choose(h); });
    sug.append(li);
  });
  const none = typed && !sItems.length && qIn.value.trim();
  if (none){ const li = el('li', 'riff-none', 'No places, events or legends match'); li.setAttribute('role', 'status'); sug.append(li); }
  sug.hidden = !sItems.length && !none; qIn.setAttribute('aria-expanded', String(!!sItems.length));
}
function choose(h){
  sItems = []; renderSug(); qIn.value = ''; qIn.blur();
  if (h.t === 'city') open({kind: 'city', i: h.thing.i}, {fly: true, callout: true});
  else if (h.t === 'country') open({kind: 'country', name: h.thing.name, c: h.thing}, {fly: true});
  else if (h.t === 'folk') open({kind: 'folk', b: h.thing});
  else open({kind: h.t, b: h.thing}, {fly: true, callout: true});
}
qIn.addEventListener('input', () => { const q = fold(qIn.value.trim()); sItems = q ? search(q) : []; sSel = 0; renderSug(true); });
qIn.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' && sItems.length){ e.preventDefault(); sSel = (sSel + 1) % sItems.length; renderSug(); }
  else if (e.key === 'ArrowUp' && sItems.length){ e.preventDefault(); sSel = (sSel - 1 + sItems.length) % sItems.length; renderSug(); }
  else if (e.key === 'Enter' && sItems.length){ e.preventDefault(); choose(sItems[sSel]); }
  else if (e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); sItems = []; renderSug(); qIn.blur(); }
});
qIn.addEventListener('blur', () => setTimeout(() => { sItems = []; renderSug(); }, 120));

/* ---------- Start over, with Undo ---------- */
let resetUndo = null;
function startOver(){
  const snap = {a: state.a, b: state.b, preset: state.preset, rhumb: state.rhumb, rings: state.rings, tunnel: state.tunnel, unit: state.unit,
    topics: G.topics, ls: lsKeys(), F: JSON.stringify({...F, offE: [...F.offE], offL: [...F.offL]}), trail: trail.slice(), tab: G.tab};
  G.endReceipt(); G.stopFly(); G.closeCallout(); closeRiffCallout();
  state.a = state.b = null; state.preset = -1; state.rhumb = true; state.rings = false; state.tunnel = false; state.hover = null;
  for (const k of G.topics) G.toggleTopic(k);
  const mi = document.querySelector('.units button[data-u="mi"]'); if (mi) mi.click();
  F.layers = {cities: true, events: true, legends: true}; F.offE = new Set(); F.offL = new Set(); F.years = null; F.map = 'drawn'; F.look = 'auto';
  try { for (const k of Object.keys(lsKeys())) localStorage.removeItem(k); } catch(e){}
  applyAll(); G.update(); goHome(); G.setTab('city');
  clearTimeout(homeReceipt._t);
  const undo = button('linkbtn', 'Undo', () => {
    clearTimeout(homeReceipt._t); homeReceipt.hidden = true; resetUndo = null;
    Object.assign(state, {a: snap.a, b: snap.b, preset: snap.preset, rhumb: snap.rhumb, rings: snap.rings, tunnel: snap.tunnel});
    for (const k of snap.topics) if (!G.topics.includes(k)) G.toggleTopic(k);
    const ub = document.querySelector(`.units button[data-u="${snap.unit}"]`); if (ub) ub.click();
    const f = JSON.parse(snap.F); Object.assign(F, f, {offE: new Set(f.offE), offL: new Set(f.offL)});
    try { for (const k of Object.keys(lsKeys())) if (!(k in snap.ls)) localStorage.removeItem(k); for (const [k, v] of Object.entries(snap.ls)) localStorage.setItem(k, v); } catch(e){}
    applyAll(); G.update(); syncPickLine();
    if (snap.trail.length){ trail = snap.trail; reshowTop(); } else renderHome();
    G.setTab(snap.tab);
  });
  homeReceipt.replaceChildren(el('span', null, 'Started over.'), undo); homeReceipt.hidden = false;
  homeReceipt._t = setTimeout(() => { homeReceipt.hidden = true; resetUndo = null; }, 10000);
  resetUndo = undo;
}
function applyAll(){ loadThemes(); syncThemeChips(); applyLook(); applyMap(); applyLayers(); syncTime(); filtVer++; ivDirty = true; refreshOpen(); }

/* ---------- Layers popover, beside the zoom buttons ---------- */
const zoomEl = $('.zoom');
const LAYERS_SVG = '<svg viewBox="0 0 24 24"><path d="M12 3 2.5 8 12 13l9.5-5z"/><path d="M2.5 12.2 12 17.2l9.5-5"/><path d="M2.5 16.4 12 21.4l9.5-5"/></svg>';
const layersBtn = button('riff-layers-btn'); layersBtn.innerHTML = LAYERS_SVG;
layersBtn.setAttribute('aria-label', 'Layers'); layersBtn.title = 'Layers'; layersBtn.setAttribute('aria-expanded', 'false'); layersBtn.setAttribute('aria-haspopup', 'dialog');
zoomEl.append(layersBtn); zoomEl.classList.add('riff-ui');
const lpop = el('div', 'riff-pop riff-layers riff-ui'); lpop.hidden = true; lpop.setAttribute('role', 'dialog'); lpop.setAttribute('aria-label', 'Layers');
stage.append(lpop);
let lpane = 'main';
const SAT_IN_ROUND = true;
function sw(name, t, on, count, onClick){
  const b = button('riff-switch', null, onClick); b.setAttribute('role', 'switch'); b.dataset.hover = 'tone'; b.setAttribute('aria-checked', String(on));
  const nm = el('span', 'nm'); if (t) nm.append(shape(t)); nm.append(name);
  b.append(el('span', 'tog'), nm, el('span', 'ct', count == null ? '' : fmtInt(count))); return b;
}
function renderLayers(){
  const SH = G.SH; lpop.style.maxHeight = Math.max(160, SH - 36) + 'px';
  if (lpane === 'main'){
    const map = el('div', 'riff-lsec'); map.append(el('p', 'label', 'Map'));
    const seg = el('div', 'riff-seg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Map');
    for (const [v, t] of [['drawn', 'Drawn'], ['sat', 'Satellite']]){ const b = button(null, t, () => { F.map = v; applyMap(); saveF(); renderLayers(); }); b.setAttribute('aria-pressed', String(F.map === v)); seg.append(b); }
    map.append(seg);
    const show = el('div', 'riff-lsec'); show.append(el('p', 'label', 'Show'));
    const nC = citiesInView().length, nE = IV.e.length, nL = IV.l.length;
    const flip = k => () => { F.layers[k] = !F.layers[k]; layerChanged(); };
    const r1 = el('div', 'riff-lrow'); r1.append(sw('Cities', 'city', F.layers.cities, nC, flip('cities')));
    const r2 = el('div', 'riff-lrow'), m2 = button('riff-more-btn', '›', () => { lpane = 'e'; renderLayers(); lpop.querySelector('button').focus(); });
    m2.setAttribute('aria-label', 'Kinds of events'); r2.append(sw('Happened here', 'event', F.layers.events, nE, flip('events')), m2);
    const r3 = el('div', 'riff-lrow'), m3 = button('riff-more-btn', '›', () => { lpane = 'l'; renderLayers(); lpop.querySelector('button').focus(); });
    m3.setAttribute('aria-label', 'Kinds of legends'); r3.append(sw('Legends', 'legend', F.layers.legends, nL, flip('legends')), m3);
    show.append(r1, r2, r3);
    lpop.replaceChildren(...(SAT_IN_ROUND ? [map] : []), show);
  } else {
    const isE = lpane === 'e', kinds = isE ? EKINDS : LKINDS, off = isE ? F.offE : F.offL, counts = isE ? IV.cE : IV.cL;
    const head = el('div', 'riff-phead');
    head.append(button('linkbtn riff-backbtn', `‹ ${isE ? 'Happened here' : 'Legends'}`, () => { lpane = 'main'; renderLayers(); lpop.querySelector('button').focus(); }));
    const ends = el('span', 'ends');
    ends.append(button('linkbtn', 'All', () => { off.clear(); kindsChanged(); }), button('linkbtn', 'None', () => { for (const k in kinds) off.add(k); kindsChanged(); }));
    head.append(ends);
    const list = el('div');
    for (const k of Object.keys(kinds)) list.append(sw(kinds[k], null, !off.has(k), counts[k] || 0, () => { if (off.has(k)) off.delete(k); else off.add(k); kindsChanged(); }));
    lpop.replaceChildren(head, list);
  }
}
function keepFocus(fn){ const a = document.activeElement, i = [...lpop.querySelectorAll('button')].indexOf(a); fn(); const b = lpop.querySelectorAll('button')[i]; if (i >= 0 && b) b.focus({preventScroll: true}); }
function layerChanged(){ saveF(); applyLayers(); filtVer++; ivDirty = true; afterProject(() => keepFocus(renderLayers)); }
function kindsChanged(){ saveF(); filtVer++; ivDirty = true; afterProject(() => keepFocus(renderLayers)); }
let afterQ = [];
function afterProject(fn){ afterQ.push(fn); }
layersBtn.addEventListener('click', () => {
  if (pop && pop.el === lpop){ closePops(); return; }
  lpane = 'main'; openPop({el: lpop, btn: layersBtn}); renderLayers(); lpop.querySelector('button').focus({preventScroll: true});
});
function applyLayers(){
  G.cityDots.visible = F.layers.cities; stage.classList.toggle('riff-nocities', !F.layers.cities);
  if (!F.layers.cities) G.closeCallout();
  syncTime();
}
let satTex = null, satReady = false, SATCREDIT = null;
// The satellite credit comes from the imagery's own manifest: its title and month, never typed in here.
fetch('sat/manifest.json').then(r => r.ok ? r.json() : null).then(m => { const c = m && /Visible Earth: ([^()]+)\(([^)]+)\)/.exec(m.credit || ''); if (c) SATCREDIT = `${c[1].replace('w/', 'with').trim()}, ${c[2]}`; }).catch(() => {});
function applyMap(){
  if (F.map === 'sat'){
    if (!satTex){ satTex = new THREE.TextureLoader().load('sat/base.jpg', () => { satReady = true; applyMap(); });
      satTex.anisotropy = G.tex.anisotropy; }
    if (satReady && G.earthMat.map !== satTex){ G.earthMat.map = satTex; G.earthMat.needsUpdate = true; }
  } else if (G.earthMat.map !== G.tex){ G.earthMat.map = G.tex; G.earthMat.needsUpdate = true; }
  stage.classList.toggle('riff-sat', G.earthMat.map === satTex && !!satTex);
}

/* ---------- Time: a chip at the bottom of the stage, a strip when opened ---------- */
const timeEl = el('div', 'riff-time riff-ui'); timeEl.hidden = true; stage.append(timeEl);
const tchip = button('riff-tchip'); tchip.setAttribute('aria-expanded', 'false'); tchip.setAttribute('aria-haspopup', 'dialog');
const strip = el('div', 'riff-strip'); strip.hidden = true; strip.setAttribute('role', 'dialog'); strip.setAttribute('aria-label', 'Years');
timeEl.append(strip, tchip);
let YMIN = 0, YMAX = 0, KN = [], ERAS = [];
function buildYears(){
  let lo = Infinity, hi = -Infinity; for (const e of EV) if (e.y != null){ if (e.y < lo) lo = e.y; if (e.y > hi) hi = e.y; }
  YMIN = lo; YMAX = hi;
  KN = [[YMIN, 0], ...[[-3000, .08], [0, .2], [1000, .32], [1500, .45], [1800, .6], [1900, .75], [2000, .95]].filter(([y]) => y > YMIN && y < YMAX), [YMAX, 1]];
  ERAS = [['All years', null], ['Before 500', [YMIN, 499]], ['500 to 1499', [500, 1499]], ['1500 to 1799', [1500, 1799]], ['1800s', [1800, 1899]], ['1900s', [1900, 1999]], ['2000s', [2000, YMAX]]]
    .filter(([, r]) => !r || EV.some(e => e.y != null && e.y >= r[0] && e.y <= r[1]));
}
const stepAt = y => y < -10000 ? 1000 : y < -3000 ? 100 : y < 0 ? 10 : 1;
const snapY = y => clamp(Math.round(y/stepAt(y))*stepAt(y), YMIN, YMAX);
function t2y(t){ for (let k = 0; k < KN.length - 1; k++){ const [y0, t0] = KN[k], [y1, t1] = KN[k + 1]; if (t <= t1) return y0 + (y1 - y0)*(t - t0)/(t1 - t0 || 1); } return YMAX; }
function y2t(y){ for (let k = 0; k < KN.length - 1; k++){ const [y0, t0] = KN[k], [y1, t1] = KN[k + 1]; if (y <= y1) return t0 + (t1 - t0)*(y - y0)/(y1 - y0 || 1); } return 1; }
const evCount = () => { let n = 0; for (const e of EV) if (!F.offE.has(e.k) && yearOK(e)) n++; return n; };
const rangeText = () => F.years ? `${eraY(F.years[0])} to ${eraY(F.years[1], F.years[0] < 0 && F.years[1] > 0)}` : 'All years';
function chipText(){ return F.years ? `${rangeText()} · ${plural(evCount(), 'event', 'events')}` : 'All years'; }
let thumbs = [], fillr = null, vals = null, stripHead = null, eraBox = null;
function buildStrip(){
  stripHead = el('b'); const x = button('riff-x', '×', () => closePops(true)); x.setAttribute('aria-label', 'Close years');
  const h = el('div', 'riff-strip-head'); h.append(stripHead, x);
  eraBox = el('div', 'riff-eras');
  for (const [label, r] of ERAS){ const c = button('chip', label, () => setYears(r)); c._r = r; eraBox.append(c); }
  const range = el('div', 'riff-range'), track = el('div', 'riff-track'); fillr = el('div', 'riff-fillr'); track.append(fillr); range.append(track);
  thumbs = ['From year', 'To year'].map((lab, n) => {
    const t = button('riff-thumb'); t.setAttribute('role', 'slider'); t.setAttribute('aria-label', lab);
    t.setAttribute('aria-valuemin', YMIN); t.setAttribute('aria-valuemax', YMAX);
    t.addEventListener('keydown', e => {
      const cur = curRange(), y = cur[n]; let ny = null;
      const st = stepAt(y) * (e.shiftKey || e.key.startsWith('Page') ? 10 : 1);
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown' || e.key === 'PageDown') ny = y - st;
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'PageUp') ny = y + st;
      else if (e.key === 'Home') ny = YMIN; else if (e.key === 'End') ny = YMAX;
      if (ny == null) return; e.preventDefault();
      const r = cur.slice(); r[n] = clamp(ny, n ? r[0] : YMIN, n ? YMAX : r[1]); setYears(r);
    });
    range.append(t); return t;
  });
  let drag = -1;
  const tAtX = cx => { const r = range.getBoundingClientRect(); return clamp((cx - r.left)/r.width, 0, 1); };
  range.addEventListener('pointerdown', e => {
    const t = tAtX(e.clientX), cur = curRange().map(y2t);
    drag = Math.abs(t - cur[0]) <= Math.abs(t - cur[1]) ? (t > cur[1] ? 1 : 0) : 1;
    if (cur[0] === cur[1]) drag = t < cur[0] ? 0 : 1;
    range.setPointerCapture(e.pointerId); thumbs[drag].focus({preventScroll: true}); move(e); e.preventDefault();
  });
  const move = e => { if (drag < 0) return; const r = curRange().slice(); r[drag] = snapY(t2y(tAtX(e.clientX))); if (drag === 0) r[0] = Math.min(r[0], r[1]); else r[1] = Math.max(r[1], r[0]); setYears(r); };
  range.addEventListener('pointermove', move);
  for (const ev of ['pointerup', 'pointercancel']) range.addEventListener(ev, () => { drag = -1; });
  vals = el('div', 'riff-range-vals'); vals.append(el('span'), el('span'));
  strip.replaceChildren(h, eraBox, range, vals, el('p', 'fine', 'Legends have no dates, so they always show.'));
}
const curRange = () => F.years ? F.years.slice() : [YMIN, YMAX];
function setYears(r){
  F.years = r && !(r[0] <= YMIN && r[1] >= YMAX) ? [r[0], r[1]] : null;
  saveF(); filtVer++; ivDirty = true; syncTime(); refreshOpen();
}
function syncTime(){
  timeEl.hidden = !(F.layers.events && dataReady);
  tchip.textContent = chipText();
  if (thumbs.length){
    const [a, b] = curRange(), ta = y2t(a)*100, tb = y2t(b)*100;
    thumbs[0].style.left = ta + '%'; thumbs[1].style.left = tb + '%'; fillr.style.left = ta + '%'; fillr.style.width = (tb - ta) + '%';
    thumbs.forEach((t, n) => { const y = n ? b : a; t.setAttribute('aria-valuenow', y); t.setAttribute('aria-valuetext', eraY(y)); });
    vals.children[0].textContent = eraY(a); vals.children[1].textContent = eraY(b);
    stripHead.textContent = chipText();
    for (const c of eraBox.children) c.setAttribute('aria-pressed', String(c._r ? !!F.years && F.years[0] === c._r[0] && F.years[1] === c._r[1] : !F.years));
  }
  placeTime();
}
tchip.addEventListener('click', () => {
  if (pop && pop.el === strip){ closePops(); return; }
  openPop({el: strip, btn: tchip, onClose: () => { tchip.hidden = false; placeTime(); G.remeasure(); }});
  tchip.hidden = true; syncTime(); G.remeasure();
  const on = eraBox.querySelector('[aria-pressed="true"]') || eraBox.firstChild; on.focus({preventScroll: true});
});
// The chip sits at the bottom centre, lifted above whatever of the bottom chrome it would overlap.
function placeTime(){
  if (timeEl.hidden) return;
  const s = stage.getBoundingClientRect(), w = timeEl.offsetWidth, h = timeEl.offsetHeight, l = s.left + s.width/2 - w/2, r = l + w;
  const obs = [];
  for (const n of stage.querySelectorAll('.hud .scale, .hud .toolbar:not([hidden]), .hud .coords, .hint:not(.gone)')){
    const b = n.getBoundingClientRect(); if (!b.width || n.textContent === '' || b.top < s.top + s.height/2) continue;
    obs.push(b);
  }
  let lift = 16, left = '';
  for (const b of obs) if (b.right > l - 6 && b.left < r + 6) lift = Math.max(lift, s.bottom - b.top + 8);
  // The closed chip takes a free seat in the bottom rows (centred, or beside the scale or the toolbar) before it
  // is lifted over them: lifted, it floats mid-globe on a short stage and stacks three deep on a phone.
  if (lift > 16 && !tchip.hidden && w < s.width - 24){
    const clear = (x, y) => x >= s.left + 12 && x + w <= s.right - 12 && !obs.some(b => x < b.right + 8 && x + w > b.left - 8 && y < b.bottom + 6 && y + h > b.top - 6);
    let best = null;
    const offer = (x, y) => { if (!clear(x, y)) return; const c = (s.bottom - y - h)*4 + Math.abs(x - l); if (!best || c < best.c) best = {x, y, c}; };
    for (const row of [null, ...obs]){
      const y = row ? Math.min(s.bottom - 12 - h, (row.top + row.bottom)/2 - h/2) : s.bottom - 16 - h;
      offer(l, y);
      for (const b of obs){ offer(b.right + 10, y); offer(b.left - 10 - w, y); }
    }
    if (best && s.bottom - best.y - h < lift){ lift = Math.round(s.bottom - best.y - h); left = Math.round(best.x + w/2 - s.left) + 'px'; }
  }
  // No seat, and the hint is still up: the chip waits for the hint to go (9 s, or the first touch) and does not stack over it.
  const hint = stage.querySelector('.hint:not(.gone)'), hb = hint && hint.getBoundingClientRect();
  const wait = !!(hb && hb.width && hb.top >= s.top + s.height/2 && !left && !tchip.hidden && lift >= s.bottom - hb.top);
  if (timeEl._wait !== wait){ timeEl._wait = wait; timeEl.classList.toggle('riff-wait', wait); }
  if (timeEl._lift !== lift || timeEl._left !== left){
    timeEl._lift = lift; timeEl._left = left; timeEl.style.bottom = lift + 'px'; timeEl.style.left = left; G.remeasure();
  }
}

/* ---------- Escape: a menu or popover first, then a callout, then one trail level ---------- */
window.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (closeChooser()){ stop(); return; }
  if (pop){ stop(); closePops(true); return; }
  const a = document.activeElement;
  if (a && a.tagName === 'INPUT' && a.getAttribute('aria-expanded') === 'true') return;     // the search list closes first, on its own
  if (G.co || rco){ stop(); G.closeCallout(); closeRiffCallout(); return; }
  if (a && a.tagName === 'INPUT') return;
  if (trail.length){ stop(); back(); }
}, true);

/* ---------- small chrome: hint, toolbar, units ---------- */
{ const pn = $('#pick-note');
  if (pn){ const fix = () => { if (/^Tap an empty spot to move B/.test(pn.textContent)) pn.textContent = 'Drag a pin to fine-tune. Tap a spot, then From here or To here.'; };
    new MutationObserver(fix).observe(pn, {childList: true, characterData: true, subtree: true}); fix(); } }
const hintEl = $('#hint'), toolbar = $('.toolbar');
let seen = {};
function syncChrome(){
  const tab = G.tab, a = !!state.a, b = !!state.b, u = state.unit;
  if (seen.tab === tab && seen.a === a && seen.b === b && seen.u === u) return;
  const tabChanged = seen.tab !== tab, unitChanged = seen.u !== undefined && seen.u !== u;
  seen = {tab, a, b, u};
  const hint = tab === 'route' && !a ? 'Tap the globe to set From.' : tab === 'route' && !b ? 'Tap the globe to set To.' : 'Tap anything to read about it.';
  if (hintEl.textContent !== hint){ hintEl.replaceChildren(el('span', null, hint)); if (!hintEl.classList.contains('gone')) G.remeasure(); }
  // Only the buttons that would do something: none without A, Rings with A alone, all four with both.
  $('#t-rhumb').hidden = !b; $('#t-tunnel').hidden = !b; $('#t-fly').hidden = !b; $('#t-rings').hidden = !a;
  const tbHidden = !a;
  if (toolbar.hidden !== tbHidden) toolbar.hidden = tbHidden;
  G.remeasure(); placeTime();
  unitsRow._sync();
  if (unitChanged){ const top = trail[trail.length - 1]; if (top && top.kind !== 'city') rcard.replaceChildren(...buildCard(top)); }
  if (tabChanged) ivDirty = true;
}
function refreshOpen(){
  const top = trail[trail.length - 1];
  if (!top) return;
  if (top.kind === 'city') decorateCity(true);
  else if (top.kind !== 'list' && top.kind !== 'about') rcard.replaceChildren(...buildCard(top));
}

/* ---------- the frame ---------- */
let lastSig = '', lastFilt = -1, themeVer = 0, lastTheme = -1;
new MutationObserver(() => { themeVer++; }).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { themeVer++; });
function frame(now){
  requestAnimationFrame(frame);
  syncChrome(); mat();
  if (G.co && rco) closeRiffCallout();         // the page opened a city callout: one callout at a time
  let drew = false;
  if (dataReady){
    if (themeVer !== lastTheme){ lastTheme = themeVer; readCol(); lastSig = ''; }
    const top = trail[trail.length - 1];
    const vs = `${view.lat},${view.lon},${view.dist},${G.SW},${G.SH},${state.tunnel},${top && top.kind === 'city' ? G.cardIdx : -1},${rco ? rco.lat + ':' + rco.lon : ''}`;
    if (vs !== lastSig || filtVer !== lastFilt){
      if (vs !== lastSig) lastMove = now;
      lastSig = vs; lastFilt = filtVer; project(); draw(now); drew = true; ivDirty = true;
      const q = afterQ; afterQ = []; q.forEach(f => f());
    }
  }
  if (dataReady && !drew && !reduceMotion && !document.hidden && (drawn.length || leaving.length)) draw(now);
  placeRiffCallout();
  if (ivDirty && !trail.length && !handDown && !overList && now - lastMove >= 250){ ivDirty = false; renderInView(); }
}

/* ---------- start ---------- */
if (G.cardIdx >= 0) G.renderCard(-1);      // the page opens on Tokyo's card; this round opens Home
applyLook(); applyMap(); applyLayers();
showTop(false); renderHome();
requestAnimationFrame(frame);
setInterval(placeTime, 500);
addEventListener('resize', () => { placeTime(); if (pop && pop.el === lpop) renderLayers(); });

Promise.all(['data/beacons-events.json', 'data/beacons-folklore.json', 'data/folklore-by-country.json']
  .map(u => fetch(u).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); })))
  .then(([ej, lj, cj]) => {
    EKINDS = ej.kinds || {}; LKINDS = lj.kinds || cj.kinds || {};
    EV = rowsOf(ej, (r, g) => unit({t: 'event', id: g(r, 'id'), k: g(r, 'k'), n: g(r, 'n'), lat: g(r, 'lat'), lon: g(r, 'lon'), y: g(r, 'y'), y2: g(r, 'y2'),
      yp: g(r, 'yp'), w: g(r, 'w'), d: g(r, 'd'), r: g(r, 'r') || 0, src: g(r, 'src'), s: g(r, 's') || ''}));
    LG = rowsOf(lj, (r, g) => unit({t: 'legend', id: g(r, 'id'), k: g(r, 'k'), n: g(r, 'n'), lat: g(r, 'lat'), lon: g(r, 'lon'), y: null,
      w: g(r, 'w'), d: g(r, 'd'), r: g(r, 'r') || 0, src: g(r, 'src'), s: g(r, 's') || ''}));
    FC = rowsOf(cj, (r, g) => { const raw = g(r, 'country'); return {t: 'folk', id: g(r, 'id'), k: g(r, 'kind'), n: g(r, 'name'), rawCountry: raw,
      country: FOLK_ALIAS[raw] || raw, cqid: g(r, 'countryQid'), w: g(r, 'wiki'), d: g(r, 'description'), r: g(r, 'rank') || 0, s: g(r, 's') || ''}; });
    const byRank = (a, b) => b.r - a.r || (a.id < b.id ? -1 : 1);       // never trust file order for "by rank"
    EV = EV.filter(b => Number.isFinite(b.lat) && Number.isFinite(b.lon) && b.n).sort(byRank);
    LG = LG.filter(b => Number.isFinite(b.lat) && Number.isFinite(b.lon) && b.n).sort(byRank);
    ALL = [...EV, ...LG].sort((a, b) => b.r - a.r || (a.id < b.id ? -1 : 1));
    for (const b of FC){ const c = country(b.country); c.folk.push(b); if (b.cqid && !c.qid) c.qid = b.cqid; }
    for (const c of COUNTRIES.values()) c.folk.sort((a, b) => b.r - a.r);
    for (const b of [...EV, ...LG, ...FC]) byUK.set(b.t + ':' + b.id, b);
    buildSearch(); buildYears(); buildStrip(); readCol();
    dataReady = true; filtVer++; syncTime(); refreshOpen();
    fetch('data/beacons.json').then(r => r.ok ? r.json() : null).then(j => {
      if (!j) return; const S = new Map();
      rowsOf(j, (r, g) => { const t = g(r, 's'); if (t) S.set(String(g(r, 'id')).replace(/~f$/, ''), t); return null; });
      let n = 0; for (const b of ALL) if (!b.s && S.has(b.id)){ b.s = S.get(b.id); n++; }
      if (n) refreshOpen();
    }).catch(() => {});
  })
  .catch(() => { dataFailed = true; renderHome(); });

/* ---------- test surface (read-only views, plus the hooks the page calls) ---------- */
window.__riff = {
  tap, hoverCity, hoverText, cityFirst, get rect(){ return riffRect; },
  get ready(){ return dataReady; }, get failed(){ return dataFailed; },
  cost: n => { const t0 = performance.now(); for (let k = 0; k < n; k++){ project(); draw(); } return (performance.now() - t0)/n; },       // ms per project + draw, for checks
  trail: () => trail.map(t => ({kind: t.kind, label: labelOf(t)})),
  drawn: () => drawn.map(d => ({t: d.b.t, id: d.b.id, k: d.b.k, y: d.b.y, n: d.b.n, x: d.x, y2: d.y, tx: d.tx == null ? d.x : d.tx, ty: d.ty == null ? d.y : d.ty, tier: d.tier})),
  filters: () => ({layers: {...F.layers}, offE: [...F.offE], offL: [...F.offL], years: F.years, map: F.map, look: F.look}),
  inView: () => ({e: IV.e.length, l: IV.l.length}),
  evCount, chipText, get callout(){ return rco && {lat: rco.lat, lon: rco.lon, b: rco.b && rco.b.id}; },
  get pop(){ return pop && (pop.el === menu ? 'settings' : pop.el === lpop ? 'layers' : pop.el === strip ? 'time' : 'other'); },
  countries: () => [...COUNTRIES.values()].map(c => ({name: c.name, shape: !!c.feat, cities: c.cities.length, folk: c.folk.length})),
  folkUnmatched: () => [...new Set(FC.filter(b => !COUNTRIES.get(b.country).feat && !COUNTRIES.get(b.country).cities.length).map(b => b.rawCountry))],
  get: uk => byUK.get(uk), open: (uk, o) => { const b = byUK.get(uk); if (b) open({kind: b.t, b}, o || {}); },
  back, goHome, countryAt: (lat, lon) => { const c = countryAt(lat, lon); return c && c.name; }, years: () => [YMIN, YMAX]
};
})();
