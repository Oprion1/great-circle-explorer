/* Read next (riff/next.js): what to read after what you have read.

   Pure code, no page and no network, so checks/next-backtest.js runs the very same thing the page runs.
   It only ranks events that are already on the shelf. It never writes a sentence: the page explains a pick
   with a proven link, a naming quote, a shared story, or a distance and a date worked out from the cards.

   Four signals over the events you have not read, blended by WEIGHTS:
     ties   a link to something you read: proven counts most, then named in its article, then told in the same story
     time   how close in years
     place  how close on the ground
     words  how much the two cards talk about the same rare things
   Time, place and words are tuned in the backtest, where they find 4 in 10 hidden links in their first five.
   A walk along the links (the textbook way) was tried there too and added nothing, so it is not here. */
(function(root){
  'use strict';
  const EDGE = {proven:1, named:.6, story:.25};                 // a hunch never earns a place on the list
  const WEIGHTS = {ties:1, time:1, place:.25, words:1};
  const MILES = 3958.8, RAD = Math.PI/180;

  function make(D, opts){
    const EV = D.events, homes = new Map();
    for (const a of D.atlases) for (const s of a.stops) if (EV[s]) (homes.get(s) || homes.set(s, []).get(s)).push(a);
    const ids = [...homes.keys()], ix = new Map(ids.map((k, i) => [k, i])), N = ids.length, W = Object.assign({}, WEIGHTS, opts);

    // ties: the strongest thing that joins two events
    const G = ids.map(() => new Map()), join = (a, b, w) => { if (a === b || a == null || b == null) return; w = Math.max(w, G[a].get(b) || 0); G[a].set(b, w); G[b].set(a, w); };
    for (const l of D.links || []) join(ix.get(l.from), ix.get(l.to), EDGE.proven);
    for (const l of D.doors || []) join(ix.get(l.from), ix.get(l.to), EDGE.named);
    for (const a of D.atlases){ const s = a.stops.map(k => ix.get(k)).filter(i => i != null); for (let i = 1; i < s.length; i++) for (let j = 0; j < i; j++) join(s[i], s[j], EDGE.story); }

    // place and time
    const xyz = ids.map(k => { const a = EV[k].lat*RAD, b = EV[k].lon*RAD; return [Math.cos(a)*Math.cos(b), Math.cos(a)*Math.sin(b), Math.sin(a)]; });
    const year = ids.map(k => (EV[k].years || [0])[0]);
    const miles = (i, j) => MILES*Math.acos(Math.max(-1, Math.min(1, xyz[i][0]*xyz[j][0] + xyz[i][1]*xyz[j][1] + xyz[i][2]*xyz[j][2])));

    // words: a card is its rare words. Common words and words only one card uses say nothing about a pair.
    const bag = t => (t.toLowerCase().match(/[a-z]{3,}/g) || []).map(w => w.length > 4 && w.endsWith('s') ? w.slice(0, -1) : w);
    const docs = ids.map(k => { const e = EV[k], m = new Map(), put = (t, n) => { for (const w of bag(t || '')) m.set(w, (m.get(w) || 0) + n); }; put(e.title, 3); put((e.wiki || '').replace(/_/g, ' '), 2); put(e.place, 1); for (const l of Object.values(e.lines || {})) put(l, 1); return m; });
    const df = new Map(); for (const d of docs) for (const w of d.keys()) df.set(w, (df.get(w) || 0) + 1);
    const vecs = docs.map(d => { const v = new Map(); let n = 0; for (const [w, c] of d){ const f = df.get(w); if (f < 2 || f > N*.1) continue; const x = (1 + Math.log(c))*Math.log(N/f); v.set(w, x); n += x*x; } n = Math.sqrt(n) || 1; for (const [w, x] of v) v.set(w, x/n); return v; });
    const alike = (i, j) => { const [a, b] = vecs[i].size < vecs[j].size ? [vecs[i], vecs[j]] : [vecs[j], vecs[i]]; let s = 0; for (const [w, x] of a){ const y = b.get(w); if (y) s += x*y; } return s; };

    /* trail: [{id, w}] newest last, w is how much it held them (0 to 1). keep(id) limits the pool. */
    function score(trail, o){
      o = o || {}; const seed = new Float64Array(N), read = new Set(), from = [];
      trail.slice(-24).forEach((t, k, all) => { const i = ix.get(t.id); if (i == null) return; read.add(i); const w = (t.w == null ? 1 : t.w)*Math.pow(.86, all.length - 1 - k); seed[i] += w; });
      for (const t of trail) if (ix.has(t.id)) read.add(ix.get(t.id));
      let sum = 0; seed.forEach(x => sum += x); if (!sum) return []; for (let i = 0; i < N; i++) if (seed[i]){ seed[i] /= sum; from.push(i); }
      const pool = []; for (let i = 0; i < N; i++) if (!read.has(i) && (!o.keep || o.keep(ids[i]))) pool.push(i);
      const cut = (i, f) => o.cut && o.cut.includes(i) && o.cut.includes(f), L = new Float64Array(N), T = new Float64Array(N), P = new Float64Array(N), S = new Float64Array(N); let ms = 1e-12;
      for (const i of pool){ for (const f of from){ if (!cut(i, f)) L[i] += seed[f]*(G[i].get(f) || 0); T[i] += seed[f]*Math.exp(-Math.abs(year[i] - year[f])/40); P[i] += seed[f]*Math.exp(-miles(i, f)/600); S[i] += seed[f]*alike(i, f); } if (S[i] > ms) ms = S[i]; }
      return pool.map(i => ({id:ids[i], s:W.ties*L[i] + W.time*T[i] + W.place*P[i] + W.words*S[i]/ms})).sort((a, b) => b.s - a.s);
    }

    // A pick needs a reason a person would accept: a tie, a card that talks about the same things, or the same corner of the world in the same years.
    const earns = (i, j) => G[i].has(j) || alike(i, j) >= .1 || (Math.abs(year[i] - year[j]) <= 10 && miles(i, j) <= 60);

    /* The few to show. Best first, but each story already on the list makes the next one from it count for less,
       and one place is kept for the best pick outside every story they have read: that is the door out. */
    function pick(trail, n, o){
      const ranked = score(trail, o).slice(0, 160).filter(r => trail.some(t => ix.has(t.id) && earns(ix.get(t.id), ix.get(r.id)))), out = [], told = new Map(), been = new Set(trail.flatMap(t => (homes.get(t.id) || []).map(a => a.id)));
      const take = f => { let best = null, top = -1; for (const r of ranked){ if (out.includes(r) || (f && !f(r))) continue; const m = Math.max(...homes.get(r.id).map(a => told.get(a.id) || 0)), v = r.s*Math.pow(.62, m); if (v > top){ top = v; best = r; } } if (best){ out.push(best); for (const a of homes.get(best.id)) told.set(a.id, (told.get(a.id) || 0) + 1); } return best; };
      const fresh = r => homes.get(r.id).every(a => !been.has(a.id));
      while (out.length < n - 1 && take()); if (out.length && !out.some(fresh)) take(fresh); while (out.length < n && take()); return out;
    }
    // the rare words two cards share, strongest first, spelled the way the cards spell them
    const DULL = new Set('until around later earlier united three four five seven eight nine hundred thousand million half year years their there where which while after before other another only every first second third last made make take taken took goes come came called call held hold early late near north south east west along across under over between against within without still than then them they that this with from have been were will would could into onto more most many much some such what when whose high large small long short great open opens opened begins began start starts ends ended named world reach reaches reached state states government people country city town later part time same both once again also just even black white line stop stops walk falls fall fell declare declares found founds founded defeat defeats rise rises book coast bury buries buried death dead crowned kill kills killed william richard president company kingdom latin turn turns lose loses rule rules ruled york washington london paris america american british french german'.split(' '));
    const said = new Map(); for (const k of ids) for (const w of ([EV[k].title, ...Object.values(EV[k].lines || {})].join(' ').match(/[A-Za-z]{3,}/g) || [])){ const b = bag(w)[0]; if (!said.has(b)) said.set(b, new Map()); const m = said.get(b); m.set(w, (m.get(w) || 0) + 1); }
    const spell = w => { const m = said.get(w); return m ? [...m].sort((a, b) => b[1] - a[1])[0][0] : null; };
    const shared = (a, b) => { const x = vecs[ix.get(a)], y = vecs[ix.get(b)]; return x && y ? [...x].filter(([w]) => y.has(w) && w.length > 3 && df.get(w) < N*.05 && !DULL.has(w) && !DULL.has((spell(w) || '').toLowerCase())).map(([w, v]) => [w, v*y.get(w)]).sort((p, q) => q[1] - p[1]).map(p => spell(p[0])).filter(Boolean) : []; };
    return {ids, ix, homes, score, pick, shared, likeness:(a, b) => alike(ix.get(a), ix.get(b)), miles:(a, b) => miles(ix.get(a), ix.get(b))};
  }
  root.READ_NEXT = {make, WEIGHTS};
  if (typeof module !== 'undefined') module.exports = root.READ_NEXT;
})(typeof window !== 'undefined' ? window : globalThis);
