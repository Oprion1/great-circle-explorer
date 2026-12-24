window.STORY_MAPS = {"long-march-begins-1934": {"shape": "route", "src": "Long_March", "steps": [{"name": "Yudu", "when": "October 10, 1934", "coord": "Yudu_County", "lat": 25.9575, "lon": 115.4869, "quote": "10 October 1934: The First Red Army, consisting of 130,000 soldiers and civilians led by Bo and Braun, begins the Long March, departing from Yudu in Jiangxi."}, {"name": "Tongdao", "when": "December 12, 1934", "coord": "Tongdao_Dong_Autonomous_County", "lat": 26.157, "lon": 109.784, "quote": "A meeting at Tongdao, close to the border of Hunan and Guizhou, was convened to discuss the direction of the Red Army on December 12, 1934."}, {"name": "Zunyi", "when": "January 15, 1935", "coord": "Zunyi", "lat": 27.722, "lon": 107.031, "quote": "On January 15 the Red Army captured Zunyi, the second largest city in Guizhou."}, {"name": "Luding Bridge", "when": "May 29, 1935", "coord": "Luding_Bridge", "lat": 29.9145, "lon": 102.2299, "quote": "29 May: The First Army captures Luding Bridge."}, {"name": "Wuqizhen", "when": "October 19, 1935", "coord": "Wuqi_County", "lat": 36.9274, "lon": 108.1765, "quote": "19 October: The First Army arrives in Wuqizhen, a small town 145 kilometers away from Yan'an, ending their Long March."}], "cite": {"t": "Long_March", "rev": 1392497545}}, "cholera-leaves-bengal-1817": {"shape": "spread", "src": "1817–1824_cholera_pandemic", "steps": [{"name": "Jessore", "when": "1817", "coord": "Jessore", "lat": 23.17, "lon": 89.21, "quote": "The first cholera pandemic started similarly, as an outbreak that was suspected to have begun in 1817 in the town of Jessore."}, {"name": "Bangkok", "when": "May 1820", "coord": "Bangkok", "lat": 13.7525, "lon": 100.4942, "quote": "in May 1820 it had spread as far as Bangkok and Manila"}, {"name": "Manila", "when": "May 1820", "coord": "Manila", "lat": 14.5958, "lon": 120.9772, "quote": "in May 1820 it had spread as far as Bangkok and Manila"}, {"name": "Semarang", "when": "April 1821", "coord": "Semarang", "lat": -6.99, "lon": 110.4225, "quote": "In Semarang, Central Java, 1,225 people died in eleven days in April 1821."}, {"name": "Basra", "when": "1821", "coord": "Basra", "lat": 30.515, "lon": 47.81, "quote": "Also in 1821, Basra, Iraq saw 18,000 deaths"}, {"name": "Baghdad", "when": "1822", "coord": "Baghdad", "lat": 33.3153, "lon": 44.3661, "quote": "in 1822 it was found in Japan, in the Persian Gulf, in Baghdad, in Syria, and in the Transcaucasus"}, {"name": "Astrakhan", "when": "1823", "coord": "Astrakhan", "lat": 46.35, "lon": 48.035, "quote": "in 1823 cholera reached Astrakhan, Zanzibar, and Mauritius"}], "cite": {"t": "1817–1824_cholera_pandemic", "rev": 1375707603}}};
(function(){
  'use strict';
  const g = window.__gce, D = window.ATLAS_DATA;
  if (!g || !D || !window.THREE) return;
  const stage = g.stage, panel = document.getElementById('panel');
  const D2R = Math.PI/180, R2D = 180/Math.PI;
  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text) => { const b = mk('button', cls, text); b.type = 'button'; return b; };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const {say, sayOf} = window.__lang;
  const REDO = [], always = fn => { REDO.push(fn); fn(); };
  const commas = list => list.reduce((a, b) => say('{a}, {b}', {a, b}));
  const slotAt = i => String.fromCharCode(0xE000 + i), weave = (el, text, ...nodes) => { for (const bit of text.split(/([\uE000-\uE0FF])/)) if (bit) el.append(nodes[bit.charCodeAt(0) - 0xE000] || bit); return el; };
  const TL = window.__lang, MEM = new Map(), OUR = new Set(), HELD = new WeakSet(), QUOTED = /^\u201c([^]*)\u201d$/, tale = {state:'none', code:'en'}, wordsOf = (t, name) => name ? t + '\u0000' + name : t;
  const known = (t, name) => (tale.state === 'on' && MEM.has(tale.code) && MEM.get(tale.code).get(wordsOf(t, name))) || null, inside = t => { const q = QUOTED.exec(t); return q ? q[1] : t; };
  const T = t => { const k = known(inside(t)); return !k ? t : QUOTED.test(t) ? '\u201c' + k.s + '\u201d' : k.s; }, speaks = (e, c) => { e.lang = c; e.dir = TL.rtl(c) ? 'rtl' : 'ltr'; return e; };
  function told(el, texts, paint, quiet){ const o = {el, quiet, wants:texts.filter(Boolean).map(t => Array.isArray(t) ? {t:t[0], name:t[1]} : {t:inside(t)}), paint:() => paint(el)}; OUR.add(o); HELD.add(el); paint(el); return el; }
  const ours = (el, text, quiet) => { const n = el.firstChild || el.appendChild(document.createTextNode('')); return told(el, [text], () => { const t = T(text); if (n.data !== t) n.data = t; speaks(el, t === text ? 'en' : tale.code); }, quiet); };
  const lib = (tag, cls, text) => text ? ours(mk(tag, cls, text), text) : speaks(mk(tag, cls), 'en'), inEn = t => speaks(mk('bdi', null, t), 'en');
  const nameTag = text => told(mk('span', 'riff-atlas-tag', text), [text], e => { const n = e.firstChild, all = [text, ...[...MEM.values()].map(m => (m.get(text) || {}).s)]; if (!n || n.nodeType !== 3 || !all.includes(n.data)) return; const t = T(text); if (n.data !== t) n.data = t; speaks(e, t === text ? 'en' : tale.code); }, true);
  const MONTH = Object.fromEntries('January February March April May June July August September October November December'.split(' ').map((m, i) => [m, i])), MON = '(' + Object.keys(MONTH).join('|') + ')', POINT = new RegExp(`^(?:${MON} (\\d{1,2}), |(\\d{1,2}) ${MON} |${MON},? )?(AD )?(\\d{1,4})(?: (BCE?|AD|CE))?$`), HALF = new RegExp(`^${MON}(?: (\\d{1,2}))?$`), READ = new Map(), DAYS = new Map();
  const point = s => { const m = POINT.exec(s); if (!m) return null; const mo = m[1] || m[4] || m[5], d = m[2] || m[3], bc = /^BC/.test(m[8] || ''), ad = !!m[6] || /^(AD|CE)$/.test(m[8] || ''); return (bc && m[6]) || !+m[7] || (m[7].length < 3 && !bc && !ad && !d) ? null : {y:+m[7], m:mo ? MONTH[mo] : null, d:d ? +d : null, bc, ad}; };
  const dateOf = p => { const x = new Date(0); x.setUTCFullYear(p.bc ? 1 - p.y : p.y, p.m ?? 0, p.d ?? 1); return x; }, real = p => p && (p.d === null || dateOf(p).getUTCDate() === p.d) ? p : null, fine = p => p.d !== null ? 'd' : p.m !== null ? 'm' : 'y';
  function reads(w){
    if (READ.has(w)) return READ.get(w); let out = null; const s = w.split(' to '), one = s.length === 1 && real(point(w)); if (one) out = [one];
    else if (s.length === 2){ const h = HALF.exec(s[0]), z = real(point(s[1]) || (h && h[2] && /^\d{1,2}, /.test(s[1]) ? point(h[1] + ' ' + s[1]) : null)), y = /^\d{1,4}$/.test(s[0]);
      if (z){ const a = real(h ? {...z, m:MONTH[h[1]], d:h[2] ? +h[2] : null} : y && (z.bc || z.ad) ? {y:+s[0], m:null, d:null, bc:z.bc && +s[0] > z.y, ad:z.ad} : point(s[0])); if (a && +dateOf(a) <= +dateOf(z) && (a.y !== z.y || a.bc !== z.bc || fine(a) !== 'y' || fine(z) !== 'y')) out = [a, z]; } }
    READ.set(w, out); return out;
  }
  function dayText(w){
    const c = TL.get(); if (c === 'en' || !w) return w; const ps = reads(w); if (!ps) return T(w); const k = c + '|' + TL.say('{year} BC', {year:'1'}) + '|' + w; if (DAYS.has(k)) return DAYS.get(k); let out = w;
    try { const F = (p, era, more) => new Intl.DateTimeFormat([c, 'en-US'], {calendar:'gregory', timeZone:'UTC', year:'numeric', ...(p.m === null ? {} : {month:'long'}), ...(p.d === null ? {} : {day:'numeric'}), ...(era ? {era:'short'} : {}), ...more}), eraOf = p => p.bc || p.ad || p.y < 100;
      if (F(ps[0]).resolvedOptions().locale.split('-')[0] !== 'en'){ const alone = p => p.m === null && eraOf(p) ? p.bc ? TL.say('{year} BC', {year:String(p.y)}) : TL.say('AD {year}', {year:String(p.y)}) : F(p, eraOf(p)).format(dateOf(p)), [a, z] = ps;
        if (!z) out = alone(a); else { const same = fine(a) === fine(z) && a.bc === z.bc, r = same ? F(a, eraOf(a) || eraOf(z)).formatRange(dateOf(a), dateOf(z)) : '', full = F({m:0, d:1}), parts = full.formatRangeToParts(new Date(0), new Date(4e11)), i = parts.findIndex(p => p.source === 'endRange'), dash = (i > 0 && parts[i - 1].source === 'shared' && /\s*\p{P}\s*$|\s*[~\uff5e\u301c]\s*$/u.exec(parts[i - 1].value) || [' \u2013 '])[0];
          out = r && !r.includes('/') && (a.m === null || !/\d-\d/.test(r)) ? r : alone(a) + dash + alone(z); } } } catch (e){}
    DAYS.set(k, out); return out;
  }
  const toSay = w => w && !reads(w) ? w : null;
  const day = (tag, cls, when) => told(mk(tag, cls), [toSay(when)], e => { const d = dayText(when); e.textContent = d; speaks(e, d === when ? 'en' : TL.get()); });
  const dayAt = (cls, when, where) => told(mk('span', cls), [toSay(when), where], e => { const d = dayText(when), p = T(where); if (d === when && p === where){ e.textContent = when + ' \u00b7 ' + where; speaks(e, 'en'); } else { e.replaceChildren(d === when ? inEn(d) : d, ' \u00b7 ', p === where ? inEn(p) : p); speaks(e, TL.get()); } });
  window.addEventListener('atlobe:lang', e => { if (e.detail.code !== e.detail.was) tale.state = 'none'; });
  const fromRight = () => document.documentElement.dir === 'rtl', AHEAD = () => fromRight() ? '←' : '→', BEHIND = () => fromRight() ? '→ ' : '← ';
  document.head.appendChild(mk('style', null, `
    :is(.riff-atlas-key2,.riff-atlas-views,.riff-rd-pile,.riff-chain-tip,.whycard,.riff-cv-what,.riff-cv-find){direction:rtl}
    .riff-ui,.riff-ui *{letter-spacing:0 !important}
    :is(.riff-atlas-kick,.riff-atlas-title,.riff-atlas-place,.riff-atlas-lead,.riff-atlas .nm,.riff-atlas .wh,.riff-atlas .span,.riff-atlas .body,.riff-atlas .why,.riff-atlas .cite,.riff-atlas-because,.riff-door-q,.riff-hunch-text,.riff-atlas-key2 :is(.t,.name,.claim,.drawn),.riff-rd-pile .main > *,.riff-chain-tip > *,.whycard > p,.riff-chain-field li > *){unicode-bidi:plaintext;text-align:right}
    .riff-atlas-tag{unicode-bidi:plaintext}
    .riff-atlas-year{unicode-bidi:plaintext;text-align:left}
    .riff-cv-menu .wk-places .ct{margin-left:0;margin-right:auto}
    .riff-map-credit a{unicode-bidi:isolate}
    .riff-ui [dir="rtl"]{unicode-bidi:isolate !important}
    :is(.riff-atlas,.whycard) :is(.linkbtn,.riff-door-q b){unicode-bidi:isolate}
    :is(.riff-atlas-stop,.riff-atlas-thread,.riff-atlas-row,.riff-hunch-go,.riff-rd-pile .row,.riff-atlas .linkbtn){text-align:right}
    :is(.riff-atlas,.whycard) [dir="ltr"] > .cite{margin-left:auto}
    .riff-rd-next-box .riff-door-q{-webkit-line-clamp:none}
    .riff-atlas-trail .riff-rd-home{margin:0 0 0 8px}.riff-atlas-trail:has(.riff-rd-home) .riff-rd-home + .riff-back{margin:0 0 0 auto}
    .riff-atlas-threads .riff-door-q{padding:0 26px 0 4px}
    .riff-atlas-row{padding:10px 6px 10px 10px}
    .riff-hunch-go{margin:0 -6px 4px 0}
    .riff-rd-pile .top{padding:8px 18px 4px 8px}
    .riff-cv-what .dots i+i{margin:0 -3px 0 0}
    .riff-chain-pick .riff-chain-field ul{left:0;right:44px}
    .riff-chain .event .more{padding:2px 44px 12px 10px}
    .riff-chain .joint{margin:2px 20px 2px 0;padding:8px 24px 10px 10px;border-left:0;border-right:3px solid var(--chain)}
    .riff-chain .joint.via-hunch{border-left:0;border-right:3px dotted var(--faint)}
    .riff-chain .joint.via-story{border-left:0;border-right:2px solid var(--line)}
    .riff-chain .joint.via-named{border-left:0;border-right:2px solid color-mix(in srgb,var(--chain) 55%,transparent)}
  `.replace(/^    (?=\S)|\}(?=[.:])/gm, m => m.trim() + 'html[dir="rtl"] ')));
  document.head.appendChild(mk('style', null, `@media (max-width:860px){.riff-atlas-year.long.said{display:block;font-size:27px;line-height:34px;max-width:none;white-space:nowrap}.riff-atlas-year.long.said[hidden]{display:none}}`));
  document.head.appendChild(mk('style', null, `.riff-atlas-board .why.tucked,.riff-atlas-board .why.under{opacity:0;pointer-events:none}.riff-atlas-board .why.tucked.out{opacity:1;pointer-events:auto;z-index:2}
    .riff-atlas-board.riff-ui :is(.wire,.head):not(.hunch){stroke:color-mix(in srgb,var(--lift) var(--lift-by),var(--c))}.riff-atlas-board .lines.aside{opacity:.3}.riff-atlas-board .lines.aside path{stroke:var(--muted) !important;stroke-width:1.25}.riff-atlas-board .lines.own{transition:opacity .2s cubic-bezier(.4,0,.2,1)}.riff-atlas-board .spine{stroke:color-mix(in srgb,var(--fg) 45%,var(--bg))}.riff-atlas-board .legend i.spine{border-top-color:color-mix(in srgb,var(--fg) 45%,var(--bg))}.riff-atlas-board .lit .lines.own{opacity:.22}.riff-atlas-board .lit .lines.aside{opacity:.16}
    .riff-atlas-board .why.aside:not(.mine),.riff-atlas-board .lit .why:not(.mine){opacity:0;pointer-events:none}
    .riff-atlas-board .fold{position:absolute;padding:0 11px;border:1px solid var(--line);border-radius:999px;background:var(--panel);color:var(--fg);font:600 11.5px/1 var(--font-body);white-space:nowrap;cursor:pointer;transition:transform .16s cubic-bezier(.4,0,.2,1),box-shadow .16s cubic-bezier(.4,0,.2,1)}.riff-atlas-board .fold{display:flex;align-items:center;gap:7px}.riff-atlas-board .fold .arrow{flex:none;width:6px;height:6px;margin-top:-3px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(45deg)}.riff-atlas-board .fold[aria-expanded="true"] .say{opacity:0;padding-inline-end:13px}.riff-atlas-board .fold[aria-expanded="true"] .arrow{position:absolute;left:calc(50% - 3px);top:calc(50% - 1px);margin:0;transform:rotate(225deg)}.riff-atlas-board .fold:hover{transform:translateY(-2px);box-shadow:0 6px 14px rgba(22,34,47,.12)}.riff-atlas-board .fold:active{transform:none;box-shadow:none;transition-duration:.07s}.riff-atlas-board .fold::after{content:"";position:absolute;inset:-4px 0}.riff-atlas-board .under{position:absolute;font-size:12px;white-space:nowrap}
    .riff-atlas-board svg .hit{fill:none;stroke:transparent;stroke-width:18;pointer-events:stroke;cursor:pointer}.riff-tale{min-height:21px}.riff-tale>.wait{visibility:hidden}`));
  const STOPS = {
    'Battle':() => say('This stop: battle'), 'Siege or capture':() => say('This stop: siege or capture'), 'At sea':() => say('This stop: at sea'), 'Law, treaty or proclamation':() => say('This stop: law, treaty or proclamation'),
    'Surrender, standoff or turning back':() => say('This stop: surrender, standoff or turning back'), 'Away from the battlefield':() => say('This stop: away from the battlefield'),
    'A ruler rises, falls or is overthrown':() => say('This stop: a ruler rises, falls or is overthrown'), 'A city is founded':() => say('This stop: a city is founded'),
    'Killing or atrocity':() => say('This stop: killing or atrocity'), 'Trade route or journey':() => say('This stop: trade route or journey'), 'Port or trading city':() => say('This stop: port or trading city'),
    'Mine, field or source':() => say('This stop: mine, field or source'), 'Company, cartel or agreement':() => say('This stop: company, cartel or agreement'),
    'Canal, railway or pipeline':() => say('This stop: canal, railway or pipeline'), 'War, blockade or seizure':() => say('This stop: war, blockade or seizure'),
    'Shock or breakthrough':() => say('This stop: shock or breakthrough'), 'Mill or factory':() => say('This stop: mill or factory'), 'Place':() => say('This stop: place'),
    'Court case or trial':() => say('This stop: court case or trial'), 'Revolt or uprising':() => say('This stop: revolt or uprising'), 'Book, speech or invention':() => say('This stop: book, speech or invention'),
    'Law, vote or election':() => say('This stop: law, vote or election'), 'Enforcement':() => say('This stop: enforcement'), 'Meeting, march or protest':() => say('This stop: meeting, march or protest'),
    'Accident or disaster':() => say('This stop: accident or disaster'), 'Experiment, test or observation':() => say('This stop: experiment, test or observation'),
    'Book, paper or speech':() => say('This stop: book, paper or speech'), 'Expedition':() => say('This stop: expedition'), 'Invention or technique':() => say('This stop: invention or technique'),
    'Institution or agreement':() => say('This stop: institution or agreement'), 'A place or moment that shaped it':() => say('This stop: a place or moment that shaped it'),
    'Flight, mission or raid':() => say('This stop: flight, mission or raid'), 'Outbreak':() => say('This stop: outbreak'), 'A state or city is founded':() => say('This stop: a state or city is founded'),
    'Battle or conquest':() => say('This stop: battle or conquest'), 'Law, treaty or council':() => say('This stop: law, treaty or council'), 'Wall, road or great building':() => say('This stop: wall, road or great building'),
    'A split or a fall':() => say('This stop: a split or a fall'), 'Trade or embassy':() => say('This stop: trade or embassy'), 'Revolt or revolution':() => say('This stop: revolt or revolution'),
    'Setting out':() => say('This stop: setting out'), 'Landfall or arrival':() => say('This stop: landfall or arrival'), 'A sea or land crossing':() => say('This stop: a sea or land crossing'),
    'Settlement':() => say('This stop: settlement'), 'Encounter or clash':() => say('This stop: encounter or clash'), 'Something carried across':() => say('This stop: something carried across'),
    'Loss or turning back':() => say('This stop: loss or turning back'), 'A place or agreement that shaped it':() => say('This stop: a place or agreement that shaped it'), 'It spreads':() => say('This stop: it spreads'),
    'Eruption, quake or storm':() => say('This stop: eruption, quake or storm'), 'Famine or failed harvest':() => say('This stop: famine or failed harvest'),
    'What people did about it':() => say('This stop: what people did about it'), 'A cause is found':() => say('This stop: a cause is found'), 'A place hit hard':() => say('This stop: a place hit hard'),
    'What changed after':() => say('This stop: what changed after'), 'Where a material came from':() => say('This stop: where a material came from'), 'Design or plan':() => say('This stop: design or plan'),
    'A method that made it possible':() => say('This stop: a method that made it possible'), 'Building it':() => say('This stop: building it'), 'Accident or setback':() => say('This stop: accident or setback'),
    'Someone who made it happen':() => say('This stop: someone who made it happen'), 'It opens':() => say('This stop: it opens'), 'Put to the test':() => say('This stop: put to the test'),
    'A stop in the story':() => say('This stop: a stop in the story')};

  const ATLAS = new Map(D.atlases.map(a => [a.id, a])), EV = D.events;
  for (const id in EV) EV[id].id = id;
  const atlasesOf = id => D.atlases.filter(a => a.stops.includes(id));
  const sharedWith = (a, b) => a.stops.filter(id => b.stops.includes(id));
  const LINKS = (D.links || []).filter(l => EV[l.from] && EV[l.to]);
  const HUNCHES = (D.hunches || []).filter(h => EV[h.from] && EV[h.to]).map(h => Object.assign({hunch:true}, h));
  const relIn = id => LINKS.concat(HUNCHES).filter(l => l.to === id), relOut = id => LINKS.concat(HUNCHES).filter(l => l.from === id);
  const VKEY = 'atlas-hunch-votes';
  const votes = () => { try { return JSON.parse(localStorage.getItem(VKEY)) || {}; } catch (e){ return {}; } };
  function hunchBody(h){
    const f = document.createDocumentFragment(), key = h.from + '>' + h.to;
    f.append(mk('p', 'riff-hunch-tag', say('Hunch · not proven')), lib('p', 'riff-hunch-text', h.text));
    if (h.missing){ const m = mk('p', 'riff-hunch-missing'); m.append(mk('b', null, say('What’s missing:') + ' '), lib('span', null, h.missing)); f.appendChild(m); }
    const row = mk('div', 'riff-hunch-vote'), bs = mk('div', 'bs'), note = mk('p', 'note'); note.setAttribute('aria-live', 'polite');
    const paint = () => { const v = votes()[key]; for (const b of bs.children) b.setAttribute('aria-pressed', String(b.dataset.v === v)); note.textContent = v ? say('Saved on this device only.') : ''; };
    for (const [v, label] of [['yes', say('Sounds right')], ['unsure', say('Not sure')], ['no', say('Doubt it')]]){
      const b = btn('riff-hunch-opt', label); b.dataset.v = v; b.dataset.hover = 'tone';
      b.addEventListener('click', ev => { ev.stopPropagation(); const all = votes(); if (all[key] === v) delete all[key]; else all[key] = v;
        try { localStorage.setItem(VKEY, JSON.stringify(all)); } catch (e){} paint(); });
      bs.appendChild(b);
    }
    row.append(mk('p', 'q', say('What do you think?')), bs, note); paint(); f.appendChild(row); return f;
  }
  const LAYERS = D.layers || [], KINDS = D.kinds || {};
  const typeOf = (e, a) => { const k = KINDS[a.kind], t = (e.types || {})[a.id]; return k && k.types[t] ? {shape:k.types[t][0], label:k.types[t][1]} : {shape:'circle', label:'A stop in the story'}; };
  const numEl = (e, a, text) => mk('span', 'n shape-' + typeOf(e, a).shape, text);
  const linksIn = id => LINKS.filter(l => l.to === id), linksOut = id => LINKS.filter(l => l.from === id);
  const inLink = (cls, text, href, fn) => { const a = mk('a', cls, text); a.href = href; a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); fn(); }); return a; };
  const hrefOf = id => { const h = HOMES.get(id)[0]; return '#a/' + h.id + '/' + id; };
  const TIE = {led:{get verb(){ return say('set off'); }, get out(){ return say('What it set off'); }, get inn(){ return say('What set this off'); }, get key(){ return say('One event set off another'); }},
    ended:{get verb(){ return say('ended what began with'); }, get short(){ return say('ended what began'); }, get out(){ return say('It ended what began with'); }, get inn(){ return say('What began here ended with'); }, get key(){ return say('One event ended what another began'); }},
    fed:{get verb(){ return say('went into'); }, get out(){ return say('What it went into'); }, get inn(){ return say('What went into it'); }, get key(){ return say('One thing went into another'); }},
    part:{get verb(){ return say('played a part in'); }, get out(){ return say('What it played a part in'); }, get inn(){ return say('What played a part in this'); }, get key(){ return say('One event played a part in another'); }}};
  const SAYS = {led:(from, to) => say('{from} set off {to}', {from, to}), ended:(from, to) => say('{from} ended what began with {to}', {from, to}), fed:(from, to) => say('{from} went into {to}', {from, to}), part:(from, to) => say('{from} played a part in {to}', {from, to}), wiki:(from, to) => say('{from} links to {to}', {from, to})};
  const WHYS = {led:(from, to) => say('Why {from} set off {to}', {from, to}), ended:(from, to) => say('Why {from} ended what began with {to}', {from, to}), fed:(from, to) => say('Why {from} went into {to}', {from, to}), part:(from, to) => say('Why {from} played a part in {to}', {from, to}), wiki:(from, to) => say('Why {from} links to {to}', {from, to})};
  const tie = l => TIE[l.kind] || TIE.led, tiesOf = (ls, k) => ls.filter(l => (TIE[l.kind] ? l.kind : 'led') === k);
  const homeOf = (id, a) => a && a.stops.includes(id) ? a : atlasesOf(id)[0];
  const citeOf = c => { if (!g.wpCite || !c) return null; const t = c.t || c, a = g.wpCite(t);
    if (c.rev){ a.href = 'https://en.wikipedia.org/w/index.php?title=' + encodeURIComponent(t) + '&oldid=' + c.rev; a.title = say('The revision this was checked against'); }
    else if (c.url){ a.href = c.url; a.textContent = t; a.title = say('The page this was checked against'); a.classList.add('doc'); } return a; };
  const citesOf = list => { const f = document.createDocumentFragment(); for (const c of list || []){ const a = citeOf(c); if (a) f.appendChild(a); } return f; };

  const vec = (lat, lon, r = 1) => new THREE.Vector3(r*Math.cos(lat*D2R)*Math.cos(lon*D2R), r*Math.sin(lat*D2R), -r*Math.cos(lat*D2R)*Math.sin(lon*D2R));
  function arcPoints(a, b, n){
    const va = vec(a.lat, a.lon), vb = vec(b.lat, b.lon), w = Math.acos(Math.max(-1, Math.min(1, va.dot(vb)))), out = [];
    if (w < 1e-6) return out;
    const lift = Math.min(.09, w*.07);
    for (let i = 0; i <= n; i++){
      const t = i/n, s1 = Math.sin((1 - t)*w)/Math.sin(w), s2 = Math.sin(t*w)/Math.sin(w);
      out.push(new THREE.Vector3(va.x*s1 + vb.x*s2, va.y*s1 + vb.y*s2, va.z*s1 + vb.z*s2).multiplyScalar(1 + lift*Math.sin(Math.PI*t)));
    }
    out.w = w; return out;
  }
  function midpoint(a, b){
    const m = vec(a.lat, a.lon).add(vec(b.lat, b.lon)).normalize();
    return {lat:Math.asin(m.y)*R2D, lon:Math.atan2(-m.z, m.x)*R2D};
  }

  const cache = new Map();
  function summary(title){
    if (cache.has(title)) return cache.get(title);
    const p = fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title) + '?redirect=true', {credentials:'omit'})
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(j => ({title:j.title || title.replace(/_/g, ' '), text:j.extract || '', img:j.thumbnail && j.thumbnail.source || ''}))
      .catch(() => null);
    cache.set(title, p); return p;
  }

  let on = false, atlas = null, at = -1;
  const stopsOf = a => a.stops.map(id => EV[id]);

  const layer = mk('div', 'riff-atlas-layer riff-ui');
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'riff-atlas-arcs'); svg.setAttribute('aria-hidden', 'true');
  const arcEl = document.createElementNS(NS, 'path'); arcEl.setAttribute('class', 'riff-atlas-arc');
  const wiresG = document.createElementNS(NS, 'g');
  const fromDot = mk('div', 'riff-atlas-from'); const fromTag = mk('span', 'riff-atlas-tag'); fromDot.appendChild(fromTag);
  svg.append(wiresG, arcEl); layer.append(svg, fromDot); stage.appendChild(layer);
  const door = btn('riff-atlas-door riff-ui'); always(() => { door.textContent = say('Atlases'); }); door.dataset.hover = 'float'; stage.appendChild(door);

  let marks = [], arc = null, raf = 0, wires = [], ghosts = [];

  let view = 'globe';
  const menu = mk('div', 'riff-atlas-views riff-ui'); menu.setAttribute('role', 'tablist');
  const vGlobe = btn(), vFlow = btn(); always(() => { menu.setAttribute('aria-label', say('View')); vGlobe.textContent = say('Globe'); vFlow.textContent = say('Flow chart'); });
  for (const [b, v] of [[vGlobe, 'globe'], [vFlow, 'flow']]){ b.setAttribute('role', 'tab'); b.dataset.hover = 'tone'; b.addEventListener('click', () => setView(v)); menu.appendChild(b); }
  const board = mk('div', 'riff-atlas-board riff-ui'); board.hidden = true; menu.hidden = true;
  stage.append(board, menu);
  for (const t of ['wheel', 'pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchmove', 'click', 'dblclick'])
    board.addEventListener(t, e => e.stopPropagation(), {passive:true});
  function setView(v){ view = v; sync(); }

  const CW = 170, CH = 66, GAP = 18, PADX = 20, TOP = 64, SIDE = 40, CURVE = 'cubic-bezier(.4,0,.2,1)';
  let whyCard = null, litId = null, ends = new Map(), layers = null, across = 0; const OPENED = new Set();
  const leftOf = small => Math.max(small ? 80 : 96, Math.ceil(wide(tie(LINKS[0] || {}).short || tie(LINKS[0] || {}).verb)) + (small ? 24 : 20) + 20);
  const roomAcross = small => Math.max(1, Math.min(5, Math.floor((board.clientWidth - leftOf(small) - CW - SIDE - PADX + GAP)/(CW + GAP))));
  function buildBoard(){
    board.textContent = ''; whyCard = null; labels = []; ends = new Map(); litId = null;
    const show = on && !!atlas && view === 'flow';
    board.hidden = !show; menu.hidden = !(on && atlas); layer.inert = show;
    vGlobe.setAttribute('aria-selected', String(view === 'globe')); vFlow.setAttribute('aria-selected', String(view === 'flow'));
    stage.classList.toggle('riff-atlas-flowview', show);
    if (!show) return;
    board.style.setProperty('--atlas', atlas.color);
    const small = matchMedia('(max-width:860px)').matches, LEFT = leftOf(small), ROOM = small ? 38 : 28, inA = id => atlas.stops.includes(id), all = LINKS.concat(HUNCHES), kin = new Map(), beside = new Map(atlas.stops.map(id => [id, []])); across = roomAcross(small);
    for (const l of all) if (inA(l.from) !== inA(l.to)){ const [own, other] = inA(l.from) ? [l.from, l.to] : [l.to, l.from]; if (!kin.has(other)) kin.set(other, new Set()); kin.get(other).add(own); }
    for (const many of [false, true]) for (const [id, st] of kin) if (st.size > 1 === many) beside.get([...st].reduce((a, b) => beside.get(b).length < beside.get(a).length ? b : a)).push(id);
    const pull = new Map(); for (const l of all) for (const [own, other, k] of [[l.from, l.to, 'to'], [l.to, l.from, 'back']]) if (inA(own) && !inA(other)){ const q = pull.get(other) || pull.set(other, {to:new Set(), back:new Set(), n:0}).get(other); q[k].add(own); q.n += l.n || 1; }
    const both = id => { const q = pull.get(id); return [...q.to].some(x => q.back.has(x)) ? 1 : 0; }; for (const o of beside.values()) o.sort((a, b) => both(b) - both(a) || pull.get(b).n - pull.get(a).n);
    const X1 = LEFT + CW + (small ? 30 : SIDE), BTN = small ? 36 : 24, pos = new Map(), rows = []; let y = TOP, wideAs = 0;
    atlas.stops.forEach((id, i) => {
      const o = beside.get(id), key = atlas.id + '/' + id, whole = OPENED.has(key) || o.length <= across, n = whole ? Math.max(1, Math.min(across, o.length), Math.ceil(o.length/(small ? 6 : 12))) : across, seen = whole ? o : o.slice(0, n); wideAs = Math.max(wideAs, o.length ? n : 0); rows.push({id, n:i + 1}); pos.set(id, {x:LEFT, y, row:i});
      const more = o.length > across, step = CH + 6 + BTN + ROOM + 2, f = more && {key, id, open:whole, count:o.length - across, y:y + CH + 6, rest:whole ? [] : o.slice(n)};
      seen.forEach((k, j) => { const row = Math.floor(j/n); if (f && j === n) rows.push({fold:f}); rows.push({id:k}); pos.set(k, {x:X1 + (j % n)*(CW + GAP), y:y + (row ? step + (row - 1)*(CH + ROOM) : 0), other:true}); });
      if (f && !whole){ rows.push({fold:f}); for (const k of f.rest) pos.set(k, {x:X1, y:f.y, folded:true, other:true}); }
      y += !more ? Math.max(CH + (small ? 60 : 48), CH + ROOM) : whole ? step + (Math.ceil(o.length/n) - 1)*(CH + ROOM) + 18 : step;
    });
    const others = D.atlases.filter(o => o !== atlas), W = wideAs ? X1 + wideAs*(CW + GAP) - GAP + PADX : LEFT + CW + PADX, H = y + 40;
    const inner = mk('div', 'inner'); inner.style.width = W + 'px'; inner.style.height = H + 'px';
    const svgB = document.createElementNS(NS, 'svg'); svgB.setAttribute('width', W); svgB.setAttribute('height', H); svgB.setAttribute('aria-hidden', 'true');
    layers = Object.fromEntries(['aside', 'own', 'lit', 'hits'].map(k => { const n = document.createElementNS(NS, 'g'); n.setAttribute('class', 'lines ' + k); svgB.appendChild(n); return [k, n]; })); inner.appendChild(svgB);
    for (const [text, x] of [[T(atlas.title), LEFT], ...(wideAs ? [[others.length > 1 ? say('In other atlases') : T(others[0].title), X1]] : [])]){ const h = mk('div', 'lane', text); h.style.left = x + 'px'; h.style.width = CW + 'px'; if (x !== LEFT){ if (others.length === 1) h.style.setProperty('--lane', others[0].color); else h.classList.add('both'); } inner.appendChild(h); }
    const nodes = new Map(); for (const r of rows){
      if (r.fold){ inner.append(foldBtn(r.fold, X1, BTN)); continue; }
      const e = EV[r.id], p = pos.get(r.id), home = p.other ? homeOf(r.id, null) : atlas;
      const b = btn('node' + (p.other ? ' other' : '')); b.dataset.hover = 'float'; b.dataset.ev = r.id;
      b.style.left = p.x + 'px'; b.style.top = p.y + 'px'; b.style.setProperty('--node', home.color);
      const m = mk('span', 'main'); m.append(lib('span', 'nm', e.title), p.other ? lib('span', 'wh', home.title) : day('span', 'wh', e.when));
      b.append(r.n ? numEl(e, atlas, String(r.n)) : mk('span', 'n', ''), m);
      if (r.n && r.n - 1 === at) b.classList.add('now');
      told(b, [e.title, toSay(e.when)], () => { b.title = T(e.title) + ' \u00b7 ' + dayText(e.when); }); b.addEventListener('click', () => p.other ? open(home.id, home.stops.indexOf(r.id)) : go(r.n - 1));
      b.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') light(r.id); }); b.addEventListener('pointerleave', ev => { if (ev.pointerType === 'mouse') leaveBe(); });
      b.addEventListener('focus', () => { if (b.matches(':focus-visible')){ light(r.id); const q = ends.get(r.id); if (q) b.after(...q.words.filter(w => w.link.from === r.id)); } }); b.addEventListener('blur', leaveBe); inner.appendChild(b); nodes.set(r.id, b);
    }
    const path = (d, cls, color, to) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', cls); if (color) p.style.setProperty('--c', color); p.home = to; to.appendChild(p); return p; };
    const down = (A, B) => ({d:`M${A.x + CW/2} ${A.y + CH}C${A.x + CW/2} ${A.y + CH + 20} ${B.x + CW/2} ${B.y - 25} ${B.x + CW/2} ${B.y - 5}`, head:`M${B.x + CW/2 - 5} ${B.y - 12}L${B.x + CW/2} ${B.y - 4}L${B.x + CW/2 + 5} ${B.y - 12}`, mx:A.x + CW/2, my:(A.y + CH + B.y)/2 - 5});
    const loops = all.filter(l => inA(l.from) && inA(l.to) && pos.get(l.to).row !== pos.get(l.from).row + 1), reach = new Map(), leaving = new Map(); for (const l of loops) reach.set(l.to, Math.max(reach.get(l.to) || 0, Math.abs(pos.get(l.to).row - pos.get(l.from).row)));
    const track = new Map([...reach].sort((a, b) => a[1] - b[1]).map(([id], i, t) => [id, LEFT - 22 - i*Math.min(9, (LEFT - 30)/t.length)])), seats = id => reach.has(id) ? small ? [CH - 17] : [33, 55] : small ? [16, CH - 17] : [11, 33, 55];
    const round = (l, A, B, w) => { const n = leaving.get(l.from) || 0, st = seats(l.from), y1 = A.y + st[n % st.length], y2 = B.y + 12, x = A.x, t = track.get(l.to), v = y2 < y1 ? -1 : 1; leaving.set(l.from, n + 1);
      return {d:`M${x} ${y1}H${t + 8}Q${t} ${y1} ${t} ${y1 + v*8}V${y2 - v*8}Q${t} ${y2} ${t + 8} ${y2}H${x - 6}`, head:`M${x - 12} ${y2 - 4.5}L${x - 5} ${y2}L${x - 12} ${y2 + 4.5}`, mx:Math.max(w/2 + 2, x - 14 - w/2), my:y1}; };
    const linked = new Set(LINKS.map(l => l.from + '>' + l.to));
    for (let i = 0; i < atlas.stops.length - 1; i++){
      const a = atlas.stops[i], b = atlas.stops[i + 1]; if (linked.has(a + '>' + b)) continue;
      path(down(pos.get(a), pos.get(b)).d, 'spine', null, layers.own);
    }
    const filled = new Map(), TX = LEFT + CW + (small ? 14 : 16); near = pos.get(atlas.stops[Math.max(0, at)]); hits = layers.hits;
    for (const l of all){
      const A = pos.get(l.from), B = pos.get(l.to); if (!A || !B || (A.folded && B.folded)) continue;
      const cross = !!(A.other || B.other), color = l.hunch ? null : cross ? homeOf(inA(l.from) ? l.to : l.from, null).color : atlas.color, word = l.hunch ? say('hunch?') : tie(l).short || tie(l).verb, wd = wide(word) + (small ? 24 : 20); let r;
      if (!cross){ r = B.row === A.row + 1 ? down(A, B) : round(l, A, B, wd); }
      else {
        const H = B.other && !B.folded ? B : A.other && !A.folded ? A : null, k = H === B ? l.to : l.from, x = H ? filled.get(k) || H.x + 8 : 0, cx = H ? Math.min(H.x + CW - 12, x + wd + 14) : 0; if (H) filled.set(k, x + wd + 6);
        const yOf = p => p.folded ? p.y + BTN/2 : p.other ? p.y - ROOM/2 : p.y + CH/2, xOf = p => p === H ? cx : p.x + CW - 24, ya = yOf(A), yb = yOf(B), u = yb < ya ? -1 : 1, e = Math.min(9, Math.abs(yb - ya)/2), a = A.other ? 1 : -1, z = B.other ? 1 : -1;
        const out = A.folded ? `M${A.x - 2} ${ya}` : A.other ? `M${xOf(A)} ${A.y}V${ya + 8}Q${xOf(A)} ${ya} ` : `M${A.x + CW} ${ya}`, into = B.folded ? `H${B.x - 3}` : B.other ? `Q${xOf(B)} ${yb} ${xOf(B)} ${yb + 8}V${B.y - 3}` : `H${B.x + CW}`, flat = ya === yb && A.other && B.other, s = flat && xOf(B) > xOf(A) ? 1 : -1;
        r = {d:out + (A.other && !A.folded ? `${xOf(A) + 8*s} ${ya}` : '') + (flat ? '' : `H${TX + a*e}Q${TX} ${ya} ${TX} ${ya + u*e}V${yb - u*e}Q${TX} ${yb} ${TX + z*e} ${yb}`) + (B.other && !B.folded ? `H${xOf(B) - 8*(flat ? s : 1)}` : '') + into,
          head:B.folded ? `M${B.x - 10} ${yb - 4.5}L${B.x - 3} ${yb}L${B.x - 10} ${yb + 4.5}` : B.other ? `M${xOf(B) - 4} ${B.y - 8}L${xOf(B)} ${B.y - 2}L${xOf(B) + 4} ${B.y - 8}` : `M${B.x + CW + 12} ${yb - 5}L${B.x + CW + 4} ${yb}L${B.x + CW + 12} ${yb + 5}`, mx:H ? Math.min(H.x + CW - wd/2, x + wd/2) : null, my:H ? yOf(H) : 0}; }
      const quiet = cross || B.row !== A.row + 1;
      const on = [path(r.d, 'wire' + (l.hunch ? ' hunch' : ''), color, quiet ? layers.aside : layers.own), path(r.head, 'head' + (l.hunch ? ' hunch' : ''), color, quiet ? layers.aside : layers.own)];
      for (const id of [l.from, l.to]) if (!pos.get(id).folded){ if (!ends.has(id)) ends.set(id, {lines:[], words:[]}); ends.get(id).lines.push(...on); } if (r.mx === null) continue;
      const w = btn('why' + (l.hunch ? ' hunch' : '') + (quiet ? ' aside' : ''), word); w.link = l; w.dataset.hover = 'float'; w.style.left = r.mx + 'px'; w.style.top = r.my + 'px'; w.style.setProperty('--node', color);
      told(w, [EV[l.from].title, EV[l.to].title], () => w.setAttribute('aria-label', l.hunch ? say('Hunch, not proven: {from} and {to}', {from:T(EV[l.from].title), to:T(EV[l.to].title)}) : (WHYS[l.kind] || WHYS.led)(T(EV[l.from].title), T(EV[l.to].title))));
      if (quiet) w.tabIndex = -1; const mine = inA(l.from) || (A.other && !A.folded) ? l.from : l.to; w.addEventListener('click', ev => { ev.stopPropagation(); if (!seenNow(w)) light(mine); bring(w); showWhy(inner, l, r, color, W); });
      w.addEventListener('pointerenter', () => clearTimeout(letBe)); w.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') leaveBe(); }); w.addEventListener('focus', () => { if (!seenNow(w)) light(mine); bring(w); }); w.addEventListener('blur', leaveBe);
      (quiet ? inner.lastChild : nodes.get(l.from)).after(w); labels.push({w, d:r.d, x:r.mx, y:r.my, cross}); for (const id of [l.from, l.to]) if (!pos.get(id).folded) ends.get(id).words.push(w);
    }
    const legend = mk('p', 'legend'); legend.style.top = H - 46 + 'px'; legend.style.left = LEFT + 'px';
    const k1 = mk('span', 'k'); k1.append(mk('i', 'spine'), document.createTextNode(say('reading order')));
    const k2 = mk('span', 'k'); k2.append(mk('i', 'wire'), document.createTextNode(say('one links to the other on Wikipedia')));
    legend.append(k1, k2); inner.appendChild(legend);
    board.appendChild(inner); for (const a of labels){ a.wd = a.w.offsetWidth; a.ht = a.w.offsetHeight; } light(atRest());
    inner.addEventListener('click', () => { if (whyCard){ whyCard.remove(); whyCard = null; } bring(null); light(atRest()); });
    const now = inner.querySelector('.node.now'); if (now) board.scrollTo(now.offsetLeft + inner.offsetLeft + CW/2 - board.clientWidth/2, now.offsetTop + CH/2 - (board.clientHeight - 60)/2); else board.scrollTo(0, 0);
  }
  function foldBtn(f, x, h){
    const box = document.createDocumentFragment(), b = btn('fold'); b.append(mk('span', 'say', say('Show {n} more', {n:f.count})), mk('span', 'arrow')); b.dataset.hover = 'float'; b.dataset.row = f.key; b.setAttribute('aria-expanded', String(f.open)); b.style.left = x + 'px'; b.style.top = f.y + 'px'; b.style.height = h + 'px';
    b.addEventListener('click', ev => { ev.stopPropagation(); unfold(f, !f.open); }); box.append(b);
    if ('onbeforematch' in document.body) for (const k of f.rest){ const n = mk('div', 'under', T(EV[k].title)); n.setAttribute('hidden', 'until-found'); n.style.left = x + 'px'; n.style.top = f.y + 'px'; n.addEventListener('beforematch', () => setTimeout(() => unfold(f, true, k))); box.append(n); } return box;
  }
  function unfold(f, wide, id){
    const x = board.scrollLeft, y = board.scrollTop, was = new Map([...board.querySelectorAll('.node')].map(n => [n.dataset.ev, n.offsetTop])); if (wide) OPENED.add(f.key); else OPENED.delete(f.key); buildBoard();
    const inner = board.querySelector('.inner'); if (inner.offsetHeight < y + board.clientHeight) inner.style.height = y + board.clientHeight + 'px'; if (inner.offsetWidth < x + board.clientWidth) inner.style.width = x + board.clientWidth + 'px'; board.scrollTo(x, y);
    const b = [...board.querySelectorAll('.fold')].find(n => n.dataset.row === f.key), n = id && board.querySelector(`.node[data-ev="${id}"]`); if (!n && b) b.focus({preventScroll:true});
    if (n){ n.focus({preventScroll:true}); const a = n.offsetTop - 24, z = n.offsetTop + CH + 90 - board.clientHeight; if (y > a || y < z) board.scrollTo(x, y > a ? a : z); light(id); }
    if (reduce) return; for (const n of board.querySelectorAll('.node')){ const t = was.get(n.dataset.ev); if (t === undefined) n.animate({opacity:[0, 1]}, {duration:240, easing:CURVE}); else if (t !== n.offsetTop) n.animate({transform:[`translateY(${t - n.offsetTop}px)`, 'none']}, {duration:260, easing:CURVE}); } for (const e of board.querySelectorAll('.inner > svg, .why:not(.aside), .fold')) if (e !== b) e.animate({opacity:[0, 1]}, {duration:260, easing:CURVE});
  }
  const atRest = () => atlas && at >= 0 ? atlas.stops[at] : null, seenNow = w => litId ? w.classList.contains('mine') : !w.classList.contains('aside');
  function light(id){
    clearTimeout(letBe); if (id && !ends.has(id)) id = null; if (id === litId && layers.done) return; const was = ends.get(litId), is = ends.get(id); if (whyCard && !(is && is.words.some(w => w.link === whyCard.link))){ whyCard.remove(); whyCard = null; }
    if (was){ for (const p of was.lines) p.home.appendChild(p); for (const w of was.words){ w.classList.remove('mine'); if (w.classList.contains('aside')) w.tabIndex = -1; } } if (is){ for (const p of is.lines) layers.lit.appendChild(p); for (const w of is.words){ w.classList.add('mine'); if (w.link.from === id) w.tabIndex = 0; } }
    litId = id; layers.done = true; board.firstChild.classList.toggle('lit', !!id); tuck();
  }
  if (window.ResizeObserver) new ResizeObserver(() => { if (board.hidden || !atlas || whyCard || roomAcross(matchMedia('(max-width:860px)').matches) === across) return; const y = board.scrollTop; buildBoard(); if (at < 0) board.scrollTop = y; }).observe(board);
  let labels = [], shownBy = null, near = null, hits = null, letBe = 0;
  const over = (a, b) => Math.abs(a.x - b.x) < (a.wd + b.wd)/2 + 1 && Math.abs(a.y - b.y) < (a.ht + b.ht)/2 + 1;
  function tuck(){
    const o = near || {x:0, y:0}, far = a => Math.hypot(a.x - o.x - CW/2, a.y - o.y - CH/2), out = []; hits.textContent = ''; shownBy = null; const now = labels.filter(a => { const s = seenNow(a.w); if (!s && a.tucked){ a.tucked = false; } a.w.classList.remove('tucked', 'out', 'under'); return s; });
    for (const a of now.sort((a, b) => far(a) - far(b))){ a.tucked = out.some(b => over(a, b)); a.w.classList.toggle('tucked', a.tucked); if (!a.tucked){ out.push(a); continue; }
      const h = document.createElementNS(NS, 'path'); h.setAttribute('d', a.d); h.setAttribute('class', 'hit'); hits.appendChild(h); h.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') bring(a.w); }); h.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') leaveBe(); }); h.addEventListener('click', e => { e.stopPropagation(); bring(a.w); }); }
  }
  function bring(w){ clearTimeout(letBe); const a = w && labels.find(a => a.w === w && a.tucked) || null; if (a === shownBy) return; shownBy = a; for (const b of labels){ b.w.classList.toggle('out', b === a); b.w.classList.toggle('under', !!a && b !== a && !b.tucked && over(a, b)); } }
  const leaveBe = () => { clearTimeout(letBe); letBe = setTimeout(() => { if (whyCard) return; const f = document.activeElement; if (board.contains(f) && f.matches(':focus-visible')) return; bring(null); light(atRest()); }, 260); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!board.hidden && labels.length){ for (const a of labels){ a.wd = a.w.offsetWidth; a.ht = a.w.offsetHeight; } tuck(); } });
  const ruler = document.createElement('canvas').getContext('2d');
  const wide = t => { ruler.font = '600 10.5px ' + getComputedStyle(stage).fontFamily; return Math.max(t.length*6.2, ruler.measureText(t).width); };
  function showWhy(inner, l, r, color, W){
    if (whyCard){ const same = whyCard.link === l; whyCard.remove(); whyCard = null; if (same) return; }
    const c = mk('div', 'whycard'); c.link = l; c.style.setProperty('--node', color); c.setAttribute('role', 'dialog');
    told(c, [EV[l.from].title, EV[l.to].title], () => c.setAttribute('aria-label', (SAYS[l.kind] || SAYS.led)(T(EV[l.from].title), T(EV[l.to].title))));
    c.appendChild(told(mk('p', 'hd'), [EV[l.from].title, EV[l.to].title], e => { const a = T(EV[l.from].title), b = T(EV[l.to].title), same = a === EV[l.from].title && b === EV[l.to].title; e.textContent = `${a} ${same || !TL.rtl(tale.code) ? '\u2192' : '\u2190'} ${b}`; speaks(e, same ? 'en' : tale.code); }));
    if (l.hunch){ c.classList.add('hunch'); c.appendChild(hunchBody(l)); }
    else { const p = lib('p', 'body', l.why); p.dataset.wp = ''; p.appendChild(citesOf(l.srcs)); c.appendChild(p); }
    c.addEventListener('click', e => e.stopPropagation());
    const seen0 = board.scrollLeft, seenW = board.clientWidth, cw = Math.min(270, seenW - 16); c.style.width = cw + 'px'; c.style.left = Math.max(seen0 + 8 - inner.offsetLeft, Math.min(seen0 + seenW - cw - 8 - inner.offsetLeft, r.mx - cw/2)) + 'px'; c.style.top = r.my + 16 + 'px';
    inner.appendChild(c); whyCard = c; { const top = c.offsetTop - 16, foot = c.offsetTop + c.offsetHeight + 84 - board.clientHeight; if (foot > board.scrollTop) board.scrollTo({top:Math.min(top, foot), behavior:reduce ? 'auto' : 'smooth'}); }
  }
  function buildMarks(){
    for (const m of marks) m.el.remove();
    marks = stopsOf(atlas).map((e, i) => {
      const el = btn('riff-atlas-mark'); el.dataset.hover = 'float';
      el.append(numEl(e, atlas, String(i + 1)), nameTag(e.title)); el.classList.add('shaped');
      const words = () => el.setAttribute('aria-label', say('Stop {n}: {event}, {when}', {n:i + 1, event:T(e.title), when:dayText(e.when)})); words();
      if (atlasesOf(e.id).length > 1) el.classList.add('shared');
      el.addEventListener('click', () => go(i));
      el.classList.add('behind'); layer.appendChild(el);
      return {el, words, get name0(){ return T(e.title); }, set name0(v){}, v:vec(e.lat, e.lon), x:NaN, y:NaN, shown:null};
    });
    spread(stopsOf(atlas));
  }
  function spread(st){
    const spots = [];
    marks.forEach((m, i) => { const e = st[i]; let q = spots.find(q => Math.abs(q.lat - e.lat) < .25 && Math.abs(q.lon - e.lon) < .25); if (!q){ q = {lat:e.lat, lon:e.lon, ms:[]}; spots.push(q); } q.ms.push(m); });
    for (const q of spots){ const n = q.ms.length, R = Math.max(26, n*27/(2*Math.PI));
      q.ms.forEach((m, k) => { if (n < 4){ m.dx = (k - (n - 1)/2)*26; m.dy = 0; m.tagLeft = k < n - 1; }
        else { const t = -Math.PI/2 + k*2*Math.PI/n; m.dx = Math.cos(t)*R; m.dy = Math.sin(t)*R; m.tagLeft = m.dx < -1; } }); }
  }
  function setArc(){
    const e = at >= 0 ? EV[atlas.stops[at]] : null;
    arc = e && e.from ? {pts:arcPoints(e.from, e, 56), from:vec(e.from.lat, e.from.lon), name:e.from.name, t0:performance.now()} : null;
    arcEl.setAttribute('d', ''); fromDot.hidden = !arc; if (arc) fromTag.textContent = e.from.name;
    setWires();
  }
  const TONES = {grey:{fill:'rgba(98,102,112,.66)', sw:'#7b7f89'}, tint:{fill:'rgba(124,138,222,.56)', sw:'#9ba6e4'}};
  let shapesP = null, regionMesh = null, regionCtx = null, regionTex = null, regionFor = null, regionT0 = 0, regionFail = false;
  const loadShapes = () => shapesP || (shapesP = fetch('data/us-atlas/states-10m.json').then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(t => new Map(topojson.feature(t, t.objects.states).features.map(f => [f.properties.name, f]))));
  function paintRegions(){
    const want = on && atlas ? LAYERS.filter(l => l.atlas === atlas.id && l.style === 'region') : [], key = want.map(l => l.id).join(',');
    if (!want.length){ if (regionMesh) regionMesh.visible = false; regionFor = null; return; }
    if (regionFor === key){ regionMesh.visible = true; return; }
    loadShapes().then(sh => {
      if (!on || !atlas || regionFor === key) return;
      if (!regionMesh){
        const c = document.createElement('canvas'); c.width = 4096; c.height = 2048; regionCtx = c.getContext('2d');
        regionTex = new THREE.CanvasTexture(c); regionTex.anisotropy = g.tex.anisotropy; regionTex.encoding = g.tex.encoding;
        regionMesh = new THREE.Mesh(new THREE.SphereGeometry(1.0015, 160, 100), new THREE.MeshBasicMaterial({map:regionTex, transparent:true, depthWrite:false, opacity:0}));
        regionMesh.renderOrder = -1; g.globe.add(regionMesh);
      }
      const W = 4096, H = 2048, c = regionCtx, path = d3.geoPath(d3.geoEquirectangular().scale(W/(2*Math.PI)).translate([W/2, H/2]).precision(0.1), c);
      c.clearRect(0, 0, W, H); c.lineJoin = 'round';
      for (const l of want){
        c.beginPath(); for (const name of l.states || []){ const f = sh.get(name); if (f) path(f); }
        c.fillStyle = (TONES[l.tone] || TONES.grey).fill; c.fill(); c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 1.6; c.stroke();
      }
      regionTex.needsUpdate = true; regionMesh.visible = true; regionFor = key; regionT0 = performance.now(); regionMesh.material.opacity = reduce ? 1 : 0;
    }).catch(() => { regionFail = true; keyHad = new Set(); legendBox(); });
  }
  let layerFor = null, layerT0 = 0, keyOpen = true, keyHad = new Set(); const keyMore = new Set();
  const legendEl = mk('div', 'riff-atlas-key2 riff-ui'); legendEl.hidden = true; stage.appendChild(legendEl);
  const phoneKey = list => { const box = mk('div', 'riff-atlas-pkey'), seen = new Set();
    for (const e of list){ const t = typeOf(e, atlas); if (seen.has(t.label)) continue; seen.add(t.label); const r = mk('span', 'pk'); r.append(mk('span', 'n shape-' + t.shape, ''), mk('span', 't', sayOf(t.label))); box.append(r); }
    return box; };
  function legendBox(){
    const show = on && !!atlas && view === 'globe'; legendEl.hidden = !show; legendEl.textContent = ''; if (!show){ if (!on || !atlas){ layerFor = null; keyHad = new Set(); } return; }
    legendEl.style.setProperty('--atlas', atlas.color);
    const now = new Set(); let fresh = 0;
    const put = (key, sw, text, cites, strong) => { const r = mk('div', 'row'); const t = mk('span', 't', text); if (cites) t.appendChild(cites); if (strong) r.classList.add('here');
      r.append(sw, t); now.add(key); if (!keyHad.has(key)){ r.classList.add('in'); r.style.animationDelay = (fresh++*70) + 'ms'; } legendEl.appendChild(r); };
    const sw = c => mk('i', c);
    const hd = btn('hd', say('On this map')); hd.setAttribute('aria-expanded', String(keyOpen)); hd.title = keyOpen ? say('Hide the key') : say('Show the key');
    hd.addEventListener('click', () => { keyOpen = !keyOpen; keyHad = new Set(); legendBox(); }); legendEl.appendChild(hd); legendEl.classList.toggle('shut', !keyOpen);
    const seen = new Set(), kind = KINDS[atlas.kind], curId = at >= 0 ? atlas.stops[at] : null, cur = curId ? EV[curId] : null;
    if (kind) hd.textContent = say('Key · {kind}', {kind:sayOf(kind.label)}); if (!keyOpen) return;
    const mine = cur ? typeOf(cur, atlas).label : null;
    for (const e of (cur ? [cur] : stopsOf(atlas))){ const t = typeOf(e, atlas); if (seen.has(t.label)) continue; seen.add(t.label);
      const n = mk('span', 'n shape-' + t.shape, ''); put(atlas.id + ':' + t.label, n, cur && Object.hasOwn(STOPS, t.label) ? STOPS[t.label]() : sayOf(t.label), null, false); }
    const touches = l => cur ? l.from === curId || l.to === curId : atlas.stops.includes(l.from) || atlas.stops.includes(l.to);
    const tied = [...new Set(LINKS.filter(touches).map(l => TIE[l.kind] ? l.kind : 'led'))];
    if (tied.length) put(atlas.id + ':wire', sw('wire'), tied.length === 1 ? TIE[tied[0]].key : say('One event had a hand in another'));
    if (cur && HUNCHES.some(touches)) put(plateKeyOf() + ':hunch', sw('hunch'), say('A hunch about what led to what, not proven'));
    if (cur && hole.length > 1) put('hole', sw('hole'), say('Your trail so far'));
    if (cur ? cur.from : stopsOf(atlas).some(e => e.from)) put(atlas.id + ':trail', sw('trail'), say('Where it came from'));
    for (const l of LAYERS) if (l.atlas === atlas.id && (!curId || !l.stop || l.stop === curId)) {
      const region = l.style === 'region', note = region && regionFail ? say('Not drawn: the state shapes could not be loaded.') : l.note, k = atlas.id + ':' + l.id, open = keyMore.has(k);
      const swatch = sw(l.style); if (region) swatch.style.background = (TONES[l.tone] || TONES.grey).sw;
      const r = mk('div', 'row'), t = mk('span', 't'), b = lib('button', 'name', l.name); b.type = 'button'; b.setAttribute('aria-expanded', String(open)); b.title = open ? say('Hide the detail') : say('Show what this is and its source');
      b.addEventListener('click', () => { open ? keyMore.delete(k) : keyMore.add(k); legendBox(); }); t.appendChild(b);
      if (open || (region && regionFail)){ const more = mk('span', 'more'); if (open) more.appendChild(lib('span', 'claim', l.claim)); if (note) more.appendChild(note === l.note ? lib('span', 'drawn', note) : mk('span', 'drawn', note)); if (open) more.appendChild(citesOf(l.srcs)); t.appendChild(more); }
      r.append(swatch, t); now.add(k); if (!keyHad.has(k)){ r.classList.add('in'); r.style.animationDelay = (fresh++*70) + 'ms'; } legendEl.appendChild(r);
    }
    keyHad = now;
  }
  const yearEl = mk('div', 'riff-atlas-year riff-ui'); yearEl.setAttribute('aria-hidden', 'true'); yearEl.hidden = true; stage.appendChild(yearEl);
  function yearText(e){
    const y = (e.years || [])[0]; if (y == null) return dayText(e.when); const m = new RegExp('(?<!\\d)' + Math.abs(y) + '(?!\\d)').test(e.when.replace(/,(?=\d{3})/g, '')) && !/centur|early|late|about|around/i.test(e.when);
    const t = !m ? dayText(e.when) : y < 0 ? say('{year} BC', {year:String(-y)}) : y < 1000 ? say('AD {year}', {year:String(y)}) : String(y); if (m && window.__lang.get() !== 'en') YEARS.add(t); return t;
  }
  const YEARS = new Set(); new MutationObserver(() => { const t = yearEl.textContent, d = atlas && t === atlas.span ? dayText(t) : t; if (d !== t){ yearEl.textContent = d; yearEl.classList.toggle('long', d.length > 8); yearEl.classList.toggle('mid', d.length > 4 && d.length <= 8); } yearEl.classList.toggle('said', YEARS.has(d)); }).observe(yearEl, {childList:true});
  let yearSaid = '';
  function yearBox(){
    const e = !on || view !== 'globe' ? null : atlas ? (at >= 0 ? EV[atlas.stops[at]] : null) : walking && step >= 0 && chain ? EV[chain.steps[step].id] : null, t = e ? yearText(e) : on && atlas && view === 'globe' ? dayText(atlas.span) : '';
    yearEl.hidden = !t; yearSaid = t; if (yearEl.textContent !== t){ yearEl.textContent = t; yearEl.classList.toggle('long', t.length > 8); yearEl.classList.toggle('mid', t.length > 4 && t.length <= 8); yearEl.classList.remove('in'); void yearEl.offsetWidth; yearEl.classList.add('in'); }
  }
  const CKEY = 'riff-atlas-today'; let showToday = false; try { showToday = localStorage.getItem(CKEY) === '1'; } catch (e){}
  function today(){ const off = on && !showToday; if (g.cityDots) g.cityDots.visible = !off; stage.classList.toggle('riff-no-today', off); if (g.setBorders) g.setBorders(!off); }
  function todayBtn(){ const b = btn('riff-atlas-step', ''), t = () => { b.textContent = showToday ? say('Hide today’s cities and borders') : say('Show today’s cities and borders'); b.setAttribute('aria-pressed', String(showToday)); }; b.dataset.hover = 'float'; t(); b.addEventListener('click', () => { showToday = !showToday; try { localStorage.setItem(CKEY, showToday ? '1' : '0'); } catch (e){} t(); today(); }); return b; }
  const plateKeyOf = () => atlas.id + '/' + (at >= 0 ? atlas.stops[at] : '');
  const grip = btn('riff-atlas-grip riff-ui'), swap = btn('riff-atlas-swap riff-ui', '\u21c4'); grip.dataset.hover = 'float'; swap.dataset.hover = 'float';
  always(() => { grip.setAttribute('aria-label', say('Drag to resize the reading pane')); grip.title = say('Drag to resize'); });
  stage.append(grip, swap);
  const app = document.querySelector('.app'), pane = {side:'right', w:392};
  const wideOK = () => window.matchMedia('(min-width: 901px)').matches;
  function swapWords(){ swap.title = pane.side === 'left' ? say('Move the reading pane to the right') : say('Move the reading pane to the left'); swap.setAttribute('aria-label', swap.title); }
  REDO.push(() => { if (swap.title) swapWords(); });
  function applyPane(){
    const live = on && wideOK();
    app.classList.toggle('riff-left', live && pane.side === 'left');
    app.style.gridTemplateColumns = !live ? '' : pane.side === 'left' ? `${pane.w}px minmax(0,1fr)` : `minmax(0,1fr) ${pane.w}px`;
    swapWords();
    requestAnimationFrame(() => { if (flowWires) flowWires(); });
  }
  swap.addEventListener('click', () => { pane.side = pane.side === 'left' ? 'right' : 'left'; applyPane(); });
  let dragPane = null;
  grip.addEventListener('pointerdown', e => { dragPane = {x:e.clientX, moved:false}; grip.setPointerCapture(e.pointerId); e.preventDefault(); e.stopPropagation(); });
  grip.addEventListener('pointermove', e => { if (!dragPane) return; if (Math.abs(e.clientX - dragPane.x) > 4) dragPane.moved = true; if (!dragPane.moved) return;
    const W = window.innerWidth, raw = pane.side === 'left' ? e.clientX : W - e.clientX; dragPane.raw = raw;
    pane.w = Math.round(Math.max(320, Math.min(Math.min(760, W*.62), raw))); applyPane(); });
  grip.addEventListener('pointerup', e => { if (!dragPane) return; const d = dragPane; dragPane = null;
    if (!d.moved){ pane.w = pane.w > 500 ? 392 : 640; }
    else if (d.raw > window.innerWidth*.72){ pane.side = pane.side === 'left' ? 'right' : 'left'; pane.w = 392; }
    applyPane(); });
  grip.addEventListener('keydown', e => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; const grow = (e.key === 'ArrowLeft') === (pane.side === 'right');
    pane.w = Math.max(320, Math.min(760, pane.w + (grow ? 40 : -40))); applyPane(); e.preventDefault(); e.stopPropagation(); });
  window.addEventListener('resize', applyPane);

  const canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window; let speaking = null;
  function hush(){ if (canSpeak) window.speechSynthesis.cancel(); if (speaking){ speaking.textContent = say('Listen'); speaking.setAttribute('aria-pressed', 'false'); speaking = null; } }
  function listenBtn(parts){
    if (!canSpeak) return null;
    const b = btn('riff-atlas-step riff-atlas-listen', say('Listen')); b.dataset.hover = 'float'; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      if (speaking === b){ hush(); return; } hush();
      const vs = window.speechSynthesis.getVoices(), v = vs.find(x => x.lang === 'en-GB' && /Daniel|Oliver|Arthur|George/.test(x.name)) || vs.find(x => x.lang === 'en-GB') || vs.find(x => /^en/.test(x.lang));
      const list = parts().filter(Boolean); speaking = b; b.textContent = say('Stop'); b.setAttribute('aria-pressed', 'true');
      list.forEach((t, i) => { const u = new SpeechSynthesisUtterance(t); if (v) u.voice = v; u.rate = .94; if (i === list.length - 1) u.onend = () => { if (speaking === b) hush(); }; window.speechSynthesis.speak(u); });
    });
    return b;
  }
  function setWires(){
    wiresG.textContent = ''; for (const gh of ghosts) gh.el.remove(); wires = []; ghosts = [];
    legendBox(); if (on && !atlas && chain){ chainKey(); chainWires(); return; }
    if (!on || !atlas) return;
    const curId = at >= 0 ? atlas.stops[at] : null, plateKey = atlas.id + '/' + (curId || '');
    if (layerFor !== plateKey){ layerFor = plateKey; layerT0 = performance.now(); }
    for (const l of LAYERS){
      if (l.atlas !== atlas.id || l.style === 'region' || (curId && l.stop && l.stop !== curId)) continue;
      const pts = []; for (let i = 0; i < l.path.length - 1; i++){ const a = {lat:l.path[i][0], lon:l.path[i][1]}, b = {lat:l.path[i + 1][0], lon:l.path[i + 1][1]};
        pts.push(...arcPoints(a, b, l.path.length > 2 ? 10 : 72)); }
      for (const part of ['under ', '']){
        const el = document.createElementNS(NS, 'path'); el.setAttribute('class', 'riff-atlas-plate ' + part + l.style); wiresG.appendChild(el);
        wires.push({el, pts, t0:layerT0 - 300, draw:true, slow:true});
      }
    }
    const cur = at >= 0 ? atlas.stops[at] : null, inAtlas = id => atlas.stops.includes(id), seen = new Set();
    if (cur) for (let i = Math.max(1, hole.length - 8); i < hole.length; i++){
      const pts = arcPoints(EV[hole[i - 1].id], EV[hole[i].id], 48); if (!pts.length) continue;
      const el = document.createElementNS(NS, 'path'); el.setAttribute('class', 'riff-hole-wire'); el.style.opacity = String(.35 + .65*(i - Math.max(1, hole.length - 8) + 1)/Math.min(8, hole.length - 1)); wiresG.appendChild(el);
      wires.push({el, pts, t0:performance.now(), draw:i === hole.length - 1});
    }
    for (const l of (cur ? LINKS.concat(HUNCHES.filter(h => h.from === cur || h.to === cur)) : LINKS)){
      if (!inAtlas(l.from) && !inAtlas(l.to)) continue;
      if (cur && l.from !== cur && l.to !== cur) continue;
      const a = EV[l.from], b = EV[l.to], pts = arcPoints(a, b, 48); if (!pts.length) continue;
      const cross = !(inAtlas(l.from) && inAtlas(l.to)), other = cross ? homeOf(inAtlas(l.from) ? l.to : l.from, null) : null;
      const el = document.createElementNS(NS, 'path'); el.setAttribute('class', 'riff-atlas-wire' + (cross ? ' cross' : '') + (l.hunch ? ' hunch' : ''));
      if (other) el.style.setProperty('--other', other.color);
      wiresG.appendChild(el); wires.push({el, pts, t0:performance.now(), draw:!!cur});
      if (cross && other){
        const e = inAtlas(l.from) ? b : a; if (seen.has(e.id)) continue; seen.add(e.id);
        const m = btn('riff-atlas-mark ghost' + (l.hunch ? ' hunch' : '')); m.dataset.hover = 'float'; m.style.setProperty('--other', other.color);
        m.append(mk('span', 'n', l.hunch ? '?' : ''), mk('span', 'riff-atlas-tag'));
        const words = () => { m.lastChild.textContent = l.hunch ? say('Hunch, not proven: {event} · {story}', {event:T(e.title), story:T(other.title)}) : T(e.title); if (!l.hunch) speaks(m.lastChild, T(e.title) === e.title ? 'en' : tale.code); m.setAttribute('aria-label', l.hunch ? say('Hunch, not proven: {event}, in {story}', {event:T(e.title), story:T(other.title)}) : say('{event}, in {story}', {event:T(e.title), story:T(other.title)})); }; words();
        m.addEventListener('click', () => open(other.id, other.stops.indexOf(e.id)));
        if (cur && !l.hunch && seen.size <= 3) m.classList.add('named');
        m.classList.add('behind'); layer.appendChild(m); ghosts.push({el:m, words, v:vec(e.lat, e.lon), x:NaN, y:NaN, shown:null});
      }
    }
  }
  let tagsDue = true;
  let stageW = 0;
  let put = [], roomW = 0, roomH = 0;
  const free = (r, edge = 30) => r.x0 > 4 && r.x1 < roomW - edge && r.y0 > 2 && r.y1 < roomH - 2 && !put.some(p => r.x0 < p.x1 && r.x1 > p.x0 && r.y0 < p.y1 && r.y1 > p.y0);
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { tagsDue = true; });
  if (window.ResizeObserver) new ResizeObserver(() => { tagsDue = true; }).observe(legendEl);
  function settleTags(all, off){
    roomW = off.width; roomH = off.height; put = [];
    for (const el of [legendEl, ...stage.querySelectorAll('.riff-atlas-views, .riff-atlas-year, .zoom, .brand, .riff-cv-bar, .riff-cv-menu, .riff-cv-when')]){ const k = el.getBoundingClientRect(); if (k.width) put.push({x0:k.left - off.left, x1:k.right - off.left, y0:k.top - off.top, y1:k.bottom - off.top}); }
    if (stage.classList.contains('riff-cv-home') || ghosts.length) for (const m of all) if (m.shown){ const r = m.el.classList.contains('many') ? 7 : 12; put.push({x0:m.x - r, x1:m.x + r, y0:m.y - r, y1:m.y + r}); }
    const rank = m => { const c = m.el.classList; return c.contains('now') ? 0 : c.contains('end') ? 1 : c.contains('named') ? 2 : 9; };
    const told = all.filter(m => m.shown && rank(m) < 9).sort((a, b) => rank(a) - rank(b));
    for (const m of all) if (m.quiet && !told.includes(m)){ m.quiet = false; m.el.classList.remove('quiet'); }
    const zoomBox = stage.querySelector('.zoom'), zq = zoomBox && zoomBox.getBoundingClientRect(), near6 = b => !!zq && zq.width > 0 && b.x1 > zq.left - off.left - 6 && b.x0 < zq.right - off.left + 6 && b.y1 > zq.top - off.top - 6 && b.y0 < zq.bottom - off.top + 6;
    for (const m of told){
      const box = (left, dy = 0) => ({x0:left ? m.x - 18 - m.tw : m.x + 18, x1:left ? m.x - 18 : m.x + 18 + m.tw, y0:m.y - 15 + dy, y1:m.y + 15 + dy}); let dy = 0;
      const sides = [m.side, !m.side]; let side = sides.find(v => free(box(v)) && (rank(m) || !near6(box(v)))); if (side === undefined && !rank(m)) for (dy of [0, 10, -10, 18, -18, 26, -26, 34, -34, 42, -42, 0]){ side = sides.find(v => free(box(v, dy), 4) && !near6(box(v, dy))); if (side !== undefined) break; }
      const use = side === undefined ? m.side : side, quiet = side === undefined && rank(m) > 0;
      m.el.classList.toggle('left', use); if (quiet !== !!m.quiet){ m.quiet = quiet; m.el.classList.toggle('quiet', quiet); }
      if (dy !== (m.dyTag || 0)){ m.dyTag = dy; m.el.style.setProperty('--tag-dy', dy + 'px'); }
      if (!quiet) put.push(box(use, dy)); put.push({x0:m.x - 12, x1:m.x + 12, y0:m.y - 12, y1:m.y + 12});
    }
  }
  function frame(){
    raf = on && (atlas || chain) ? requestAnimationFrame(frame) : 0;
    if (!on || !(atlas || chain)) return;
    const off = stage.getBoundingClientRect(), co = g.canvas.getBoundingClientRect(), ox = co.left - off.left, oy = co.top - off.top;
    const all = ghosts.length ? marks.concat(ghosts) : marks; let moved = false;
    if (off.width !== stageW){ stageW = off.width; stage.style.setProperty('--stage-w', stageW + 'px'); for (const m of all){ m.tw = 0; m.x = null; } }
    for (let i = 0; i < all.length; i++){
      const m = all[i], s = g.screenOf(m.v), vis = s.vis > 0.02, x = Math.round(s.x + ox + (m.dx || 0)), y = Math.round(s.y + oy + (m.dy || 0));
      if (vis !== m.shown){ m.shown = vis; m.el.classList.toggle('behind', !vis); m.el.tabIndex = vis ? 0 : -1; }
      if (vis && (x !== m.x || y !== m.y)){ m.x = x; m.y = y; m.el.style.transform = `translate3d(${x}px,${y}px,0)`; if (!m.tw){ const tg = m.el.querySelector('.riff-atlas-tag'); m.tw = tg ? tg.offsetWidth : 0; } m.side = !!m.tagLeft || (x + 18 + m.tw > off.width - 34 && x - 18 - m.tw > 0); m.el.classList.toggle('left', m.side); moved = true; }
    }
    if (tagsDue) for (const m of all){ const tg = m.shown && m.el.querySelector('.riff-atlas-tag'), w = tg ? tg.offsetWidth : 0; if (w) m.tw = w; }
    if (moved || tagsDue){ tagsDue = false; settleTags(all, off); }
    if (regionMesh && regionMesh.visible && regionMesh.material.opacity < 1) regionMesh.material.opacity = Math.max(0, Math.min(1, (performance.now() - regionT0 - 350)/1100));
    for (const w of wires){
      const k = !w.draw || reduce ? 1 : Math.min(1, (performance.now() - w.t0 - 700)/(w.slow > 1 ? w.slow : w.slow ? 1800 : 900)), n = Math.max(0, Math.floor(k*(w.pts.length - 1)));
      let d = '', pen = false;
      for (let i = 0; i <= n; i++){
        const s = g.screenOf(w.pts[i]);
        if (s.vis > 0){ d += (pen ? 'L' : 'M') + (s.x + ox).toFixed(1) + ' ' + (s.y + oy).toFixed(1); pen = true; } else pen = false;
      }
      w.el.setAttribute('d', d);
    }
    if (arc){
      const k = reduce ? 1 : Math.min(1, (performance.now() - arc.t0 - 500)/1100), n = Math.max(0, Math.floor(k*(arc.pts.length - 1)));
      let d = '', pen = false;
      for (let i = 0; i <= n; i++){
        const s = g.screenOf(arc.pts[i]);
        if (s.vis > 0){ d += (pen ? 'L' : 'M') + (s.x + ox).toFixed(1) + ' ' + (s.y + oy).toFixed(1); pen = true; } else pen = false;
      }
      arcEl.setAttribute('d', d);
      const f = g.screenOf(arc.from), fv = f.vis > 0.02;
      fromDot.classList.toggle('behind', !fv);
      if (fv){
        const x = Math.round(f.x + ox), y = Math.round(f.y + oy), tw = arc.tw || (arc.tw = fromTag.offsetWidth), want = x < off.width*.6;
        const side = [want, !want].find(v => free({x0:v ? x - 18 - tw : x + 12, x1:v ? x - 18 : x + 12 + tw, y0:y - 13, y1:y + 13}));
        fromDot.style.transform = `translate3d(${x}px,${y}px,0)`; fromDot.classList.toggle('left', side === undefined ? want : side); fromDot.classList.toggle('quiet', side === undefined);
      }
    }
  }

  function overview(a){
    const m = new THREE.Vector3(); let spread = 0;
    const vs = stopsOf(a).map(e => vec(e.lat, e.lon)); vs.forEach(v => m.add(v));
    if (m.length() < .2*vs.length) return {lat:25, lon:g.view.lon, dist:6};
    m.normalize(); vs.forEach(v => spread = Math.max(spread, Math.acos(Math.max(-1, Math.min(1, v.dot(m))))));
    return {lat:Math.max(-55, Math.min(55, Math.asin(m.y)*R2D)), lon:Math.atan2(-m.z, m.x)*R2D, dist:Math.max(2.1, Math.min(6, 1.6 + spread*3.2))};
  }
  let aimed = null;
  function landing(t){
    const m = marks[atlas ? at : step]; if (!m || !g.screenAt) return null;
    const off = stage.getBoundingClientRect(), co = g.canvas.getBoundingClientRect(), W = off.width, H = off.height, tag = m.el.querySelector('.riff-atlas-tag'), tw = m.tw || (tag ? tag.offsetWidth : 0), held = [];
    for (const el of [legendEl, ...stage.querySelectorAll('.riff-atlas-views, .riff-atlas-year, .zoom, .brand, .riff-cv-bar, .riff-cv-menu, .riff-cv-when')]){ const k = el.getBoundingClientRect(); if (k.width) held.push([k.left - off.left, k.top - off.top, k.right - off.left, k.bottom - off.top]); }
    const open = (x0, y0, x1, y1, edge) => x0 > edge && x1 < W - edge && y0 > edge && y1 < H - edge && !held.some(k => x0 < k[2] && x1 > k[0] && y0 < k[3] && y1 > k[1]);
    const spot = v => { const q = g.screenAt(v, m.v); return {x:q.x + co.left - off.left + (m.dx || 0), y:q.y + co.top - off.top + (m.dy || 0), vis:q.vis}; };
    const ok = q => q.vis > .02 && open(q.x - 16, q.y - 16, q.x + 16, q.y + 16, 4) && (open(q.x + 18, q.y - 15, q.x + 18 + tw, q.y + 15, 4) || open(q.x - 18 - tw, q.y - 15, q.x - 18, q.y + 15, 4));
    return {spot, ok, clear:ok(spot(t))};
  }
  function clearAim(t){
    const L = landing(t); aimed = {raw:t, used:t}; if (!L || L.clear) return t;
    const h = .5, q = L.spot(t), a = L.spot({...t, lat:t.lat + h}), o = L.spot({...t, lon:t.lon + h});
    const ax = (a.x - q.x)/h, ay = (a.y - q.y)/h, bx = (o.x - q.x)/h, by = (o.y - q.y)/h, det = ax*by - ay*bx; if (Math.abs(det) < 1e-6) return t;
    for (let r = 12; r <= 420; r += 12) for (let i = 0; i < 16; i++){
      const dx = r*Math.cos(i*Math.PI/8), dy = r*Math.sin(i*Math.PI/8), v = {...t, lat:t.lat + (dx*by - dy*bx)/det, lon:t.lon + (dy*ax - dx*ay)/det};
      if (Math.abs(v.lat) < 72 && L.ok(L.spot(v))) return aimed.used = v;
    }
    return t;
  }
  function fly(){
    if (at < 0){ g.animateTo(overview(atlas), 1500); return; }
    const e = EV[atlas.stops[at]];
    if (e.from){
      const c = midpoint(e.from, e), w = Math.acos(Math.max(-1, Math.min(1, vec(e.from.lat, e.from.lon).dot(vec(e.lat, e.lon)))));
      g.animateTo(clearAim({lat:Math.max(-60, Math.min(60, c.lat)), lon:c.lon, dist:Math.max(e.dist || 2.4, Math.min(6, 1.9 + w*2.6))}), 1500);
    } else g.animateTo(clearAim(around(e, LINKS.filter(l => l.from === e.id || l.to === e.id).map(l => EV[l.from === e.id ? l.to : l.from]), e.dist || 2.4)), 1500);
  }
  function around(e, others, close){
    const me = vec(e.lat, e.lon).normalize(), ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, a.dot(b))));
    let mid = me.clone(), wide = 0; const held = [me];
    for (const v of others.map(o => vec(o.lat, o.lon).normalize()).sort((a, b) => ang(me, a) - ang(me, b))){
      const all = held.concat([v]), m = new THREE.Vector3(); all.forEach(x => m.add(x)); m.normalize();
      const w = Math.max(...all.map(x => ang(m, x))); if (w > .85 || ang(m, me) > .7) break; held.push(v); mid = m; wide = w;
    }
    return {lat:Math.max(-58, Math.min(58, Math.asin(mid.y)*R2D)), lon:Math.atan2(-mid.z, mid.x)*R2D, dist:held.length > 1 ? Math.max(close, Math.min(5, 1.55 + wide*3.1)) : close};
  }

  const root = mk('section', 'riff-atlas riff-ui'); always(() => root.setAttribute('aria-label', say('Atlases'))); panel.prepend(root);
  let renderSeq = 0, flowWires = null;
  function drawFlow(flow, wsvg, ol){
    if (!flow.isConnected) return;
    const box = flow.getBoundingClientRect(); wsvg.textContent = '';
    wsvg.setAttribute('width', box.width); wsvg.setAttribute('height', box.height); wsvg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    const pos = new Map();
    ol.querySelectorAll(':scope > li').forEach(li => { const n = li.querySelector('.riff-atlas-stop .n'); if (!n) return; const r = n.getBoundingClientRect();
      pos.set(li.dataset.id, {x:r.left - box.left + r.width/2, y:r.top - box.top + r.height/2}); });
    const ids = atlas.stops, first = pos.get(ids[0]), last = pos.get(ids[ids.length - 1]);
    const path = (d, cls) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', cls); wsvg.appendChild(p); return p; };
    if (first && last) path(`M${first.x} ${first.y}V${last.y}`, 'spine');
    const mine = LINKS.filter(l => pos.has(l.from) && pos.has(l.to)).map(l => ({l, a:ids.indexOf(l.from), b:ids.indexOf(l.to)}))
      .sort((p, q) => Math.abs(p.b - p.a) - Math.abs(q.b - q.a)), placed = [];
    for (const w of mine){
      const lo = Math.min(w.a, w.b), hi = Math.max(w.a, w.b);
      let lane = 0; while (placed.some(p => p.lane === lane && lo < p.hi && hi > p.lo)) lane++;
      placed.push({lane, lo, hi});
      const A = pos.get(w.l.from), B = pos.get(w.l.to), r = 13, bulge = 13 + lane*9, x = A.x - r;
      path(`M${x} ${A.y}C${x - bulge} ${A.y} ${x - bulge} ${B.y} ${x - 3} ${B.y}`, 'wire');
      path(`M${x - 8} ${B.y - 4.5}L${x - 1} ${B.y}L${x - 8} ${B.y + 4.5}`, 'head');
    }
  }

  function render(){
    renderSeq++; root.textContent = '';
    root.style.setProperty('--atlas', atlas ? atlas.color : 'var(--fg)');
    layer.style.setProperty('--atlas', atlas ? atlas.color : 'var(--fg)');
    const was = panel.scrollTop; if (!atlas) walking && chain ? chainPage() : shelf(); else if (at < 0) contents(); else stop();
    panel.scrollTop = scrollKeep ? was : 0; if (!scrollKeep && matchMedia('(max-width:860px)').matches && scrollY > 0) scrollTo(0, 0);
    if (scrollKeep){ const li = root.querySelector('.riff-chain .event.now'); if (li) li.scrollIntoView({block:touring ? 'start' : 'nearest', behavior:touring && !reduce ? 'smooth' : 'auto'}); } scrollKeep = false;
    tagsDue = true; for (let i = 0; i < marks.length; i++){ marks[i].el.classList.toggle('now', i === (atlas ? at : step)); marks[i].el.classList.toggle('later', !atlas && i > reach); }
  }

  const FIRST = ['silk', 'victoria-returns-1522'];
  function shelf(){
    root.appendChild(chainBox());
    const list = mk('div', 'riff-atlas-shelf rows'), head = mk('header', 'riff-atlas-head shelf');
    head.append(mk('h2', 'riff-atlas-title', say('Atlases')), mk('p', 'riff-atlas-sub', say('{n, plural, one {# longer story} other {# longer stories}}, each told place by place.', {n:D.atlases.length})));
    const starts = a => Math.min(...a.stops.map(id => (EV[id].years || [9999])[0]));
    const cases = Object.keys(KINDS).map(k => ({k, label:sayOf(KINDS[k].label), books:D.atlases.filter(a => a.kind === k).sort((x, y) => starts(x) - starts(y))})).filter(c => c.books.length);
    const loose = D.atlases.filter(a => !KINDS[a.kind]); if (loose.length) cases.push({k:'more', label:say('More stories'), books:loose});
    if (kindShown && !cases.some(c => c.k === kindShown)) kindShown = null;
    const chips = mk('div', 'riff-atlas-chips'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', say('Kind of story'));
    const fill = () => {
      list.textContent = ''; for (const b of chips.children) b.setAttribute('aria-pressed', String((b.dataset.k || null) === kindShown));
      for (const c of cases){
        if (kindShown && c.k !== kindShown) continue;
        if (!kindShown) list.appendChild(mk('h3', 'label riff-atlas-case', c.label));
        for (const a of c.books){
          const b = btn('riff-atlas-row'); b.dataset.id = a.id; b.dataset.hover = 'tone'; b.style.setProperty('--atlas', a.color);
          const main = mk('span', 'main'); main.append(lib('span', 'nm', a.title), day('span', 'span', a.span), lib('span', 'wh', a.premise)); b.append(mk('i', 'spine'), main);
          b.addEventListener('click', () => { walking = false; open(a.id, -1); }); list.appendChild(b);
        }
      }
    };
    for (const c of [{k:'', label:say('All')}].concat(cases)){ const b = btn(null, c.label); b.dataset.k = c.k; b.dataset.hover = 'tone'; b.addEventListener('click', () => { kindShown = c.k || null; fill(); }); chips.appendChild(b); }
    fill();
    root.append(head, chips, list); if (window.__looks) root.append(window.__looks.picker(), todayBtn());
  }

  function contents(){
    const back = btn('riff-back', walking ? BEHIND() + say('Back to the chain') : BEHIND() + say('Everything')); back.dataset.hover = 'float'; back.addEventListener('click', () => { atlas = null; at = -1; view = 'globe'; sync(); });
    const head = mk('header', 'riff-atlas-head');
    head.append(told(mk('p', 'riff-atlas-kick'), [toSay(atlas.span)], e => { e.textContent = say('Atlas · {years}', {years:dayText(atlas.span)}); }), lib('h2', 'riff-atlas-title', atlas.title), lib('p', 'riff-atlas-lead', atlas.premise));
    const start = btn('riff-atlas-key', say('Start reading')); start.dataset.hover = 'float'; start.addEventListener('click', () => go(0));
    const acts = mk('div', 'riff-atlas-acts');
    const flowBtn = btn('riff-atlas-step', say('See the flow chart')); flowBtn.dataset.does = 'flow'; flowBtn.dataset.hover = 'float'; flowBtn.addEventListener('click', () => setView('flow'));
    acts.append(start, flowBtn); const pkey = phoneKey(stopsOf(atlas));
    const ol = mk('ol', 'riff-atlas-stops');
    stopsOf(atlas).forEach((e, i) => {
      const li = mk('li'), b = btn('riff-atlas-stop'); b.dataset.hover = 'tone';
      const main = mk('span', 'main'); main.append(lib('span', 'nm', e.title), dayAt('wh', e.when, e.place));
      b.append(numEl(e, atlas, String(i + 1)), main);
      const also = atlasesOf(e.id).filter(o => o !== atlas);
      if (also.length){ const t = told(mk('span', 'also'), also.map(o => o.title), e => { e.textContent = say('also in {stories}', {stories:commas(also.map(o => T(o.title)))}); }); t.style.setProperty('--other', also[0].color); main.appendChild(t); }
      b.addEventListener('click', () => go(i)); li.appendChild(b); ol.appendChild(li);
    });
    root.append(back, head, acts, pkey, ol); if (window.__looks) root.append(window.__looks.picker(), todayBtn());
  }

  function stop(){
    const my = renderSeq, e = EV[atlas.stops[at]], n = atlas.stops.length;
    const trail = mk('div', 'riff-atlas-trail');
    const back = btn('riff-back', BEHIND()); back.append(lib('span', null, atlas.title)); back.dataset.hover = 'float'; back.addEventListener('click', () => go(-1));
    trail.append(back, mk('span', 'count', say('{n} of {total}', {n:at + 1, total:n})));

    const head = mk('header', 'riff-atlas-head');
    head.append(day('p', 'riff-atlas-kick', e.when), lib('h2', 'riff-atlas-title', e.title), lib('p', 'riff-atlas-place', e.place), phoneKey([e]));
    const lead = lib('p', 'riff-atlas-lead', e.lines[atlas.id]);
    lead.dataset.wp = ''; lead.appendChild(citesOf((e.cites || {})[atlas.id]));

    const wp = mk('div', 'riff-atlas-wp wait');
    const img = mk('img', 'pic'); img.alt = ''; img.hidden = true; img.decoding = 'async';
    const body = mk('p', 'body'); body.dataset.wp = '';
    const cite = g.wpCite ? g.wpCite(e.wiki) : null;
    wp.append(body);
    summary(e.wiki).then(s => {
      if (my !== renderSeq) return;
      wp.classList.remove('wait');
      if (s && s.img){ img.src = s.img; img.hidden = false; }
      if (s && s.text) ours(body, s.text); else body.textContent = say('Wikipedia did not answer just now. The link below still opens the article.');
      if (cite) body.appendChild(cite);
    });

    const threads = mk('div', 'riff-atlas-threads');
    const also = atlasesOf(e.id).filter(o => o !== atlas);
    if (also.length){
      threads.appendChild(mk('h3', 'label', say('This place is in another story too')));
      for (const o of also){
        const b = btn('riff-atlas-thread cross'); b.dataset.hover = 'float'; b.style.setProperty('--other', o.color);
        const t = mk('span', 'main'); t.append(lib('span', 'nm', o.title), lib('span', 'wh', e.lines[o.id]));
        b.append(mk('span', 'dot'), t, mk('span', 'go', AHEAD()));
        b.addEventListener('click', () => open(o.id, o.stops.indexOf(e.id)));
        threads.appendChild(b);
      }
    }
    const thread = (t, l, head, part) => {
      const o = homeOf(t.id, atlas); if (!o) return;
      if (head) threads.appendChild(mk('h3', 'label', head)).dataset.part = part;
      const b = btn('riff-atlas-thread'); b.dataset.hover = 'float'; b.style.setProperty('--other', o.color);
      const m = mk('span', 'main'); m.append(lib('span', 'nm', t.title), o !== atlas ? told(mk('span', 'wh'), [toSay(t.when), o.title], e => { e.textContent = say('{when} · in {story}', {when:dayText(t.when), story:T(o.title)}); }) : day('span', 'wh', t.when));
      b.append(mk('span', 'dot'), m, mk('span', 'go', AHEAD()));
      b.addEventListener('click', () => open(o.id, o.stops.indexOf(t.id)));
      const why = lib('p', 'riff-atlas-because', l.why); why.dataset.wp = ''; why.appendChild(citesOf(l.srcs));
      threads.append(b, why);
    };
    for (const k in TIE) tiesOf(linksIn(e.id), k).forEach((l, i) => thread(EV[l.from], l, i ? null : TIE[k].inn, k + '-inn'));
    for (const k in TIE) tiesOf(linksOut(e.id), k).forEach((l, i) => thread(EV[l.to], l, i ? null : TIE[k].out, k + '-out'));
    HUNCHES.filter(h => h.from === e.id || h.to === e.id).forEach((h, i) => {
      const t = EV[h.from === e.id ? h.to : h.from], o = homeOf(t.id, atlas); if (!o) return;
      if (!i) threads.appendChild(mk('h3', 'label', say('Hunches, not proven'))).dataset.part = 'hunches';
      const box = mk('div', 'riff-hunch'), to = h.from === e.id,
        go = told(btn('riff-hunch-go'), [t.title, o.title], b => { const event = T(t.title), story = T(o.title); b.textContent = (o === atlas ? (to ? say('To: {event}', {event}) : say('From: {event}', {event})) : to ? say('To: {event} · in {story}', {event, story}) : say('From: {event} · in {story}', {event, story})) + ' ' + AHEAD(); });
      go.dataset.hover = 'tone'; go.addEventListener('click', () => open(o.id, o.stops.indexOf(t.id)));
      box.append(go, hunchBody(h)); threads.appendChild(box);
    });

    const used = new Set([e.id, ...hole.slice(-12).map(h => h.id)]), listed = new Set([e.id]); for (const l of LINKS) if (l.from === e.id) listed.add(l.to); else if (l.to === e.id) listed.add(l.from);
    listed.forEach(id => used.add(id)); const doors = doorsFor(e, listed), hall = mk('div', 'riff-atlas-threads'); let shown = 4;
    const door = (id, foot) => { const t = EV[id], o = homeOf(id, atlas), b = btn('riff-atlas-thread'); b.dataset.id = id; b.dataset.hover = 'float'; b.style.setProperty('--other', o.color);
      const m = mk('span', 'main'); m.append(lib('span', 'nm', t.title), o !== atlas ? told(mk('span', 'wh'), [toSay(t.when), o.title], e => { e.textContent = say('{when} · in {story}', {when:dayText(t.when), story:T(o.title)}); }) : day('span', 'wh', t.when)); b.append(mk('span', 'dot'), m, mk('span', 'go', AHEAD())); b.addEventListener('click', () => open(o.id, o.stops.indexOf(id))); hall.append(b, foot); };
    const fillHall = () => {
      hall.textContent = ''; doors.forEach(d => used.add(d.id));
      if (doors.length){ hall.appendChild(mk('h3', 'label', say('Told in the same article'))); doors.slice(0, shown).forEach(d => { const o = homeOf(d.id, atlas); door(d.id, doorQuote(d.l, d.back ? null : () => open(o.id, o.stops.indexOf(d.id)))); });
        if (doors.length > shown){ const more = btn('riff-atlas-step', say('Show {n} more', {n:doors.length - shown})); more.dataset.does = 'more'; more.dataset.hover = 'float'; more.addEventListener('click', () => { shown = 99; fillHall(); }); hall.appendChild(more); } }
      const dr = drift(e, used); if (dr.length){ hall.appendChild(mk('h3', 'label', doors.length ? say('Or wander') : say('Wander from here'))).dataset.part = 'wander'; dr.forEach(d => door(d.id, mk('p', 'riff-door-q', d.note))); }
    };
    fillHall(); const been = holeBox();

    const nav = mk('div', 'riff-atlas-nav');
    const prev = btn('riff-atlas-step', BEHIND() + say('Back')); prev.dataset.hover = 'float'; prev.disabled = at === 0; prev.addEventListener('click', () => go(at - 1));
    const then = at === n - 1 ? null : EV[atlas.stops[at + 1]].title, next = told(btn('riff-atlas-key'), [then], b => { b.title = b.textContent = !then ? say('Back to the atlas') : say('Next: {event}', {event:T(then)}); });
    next.dataset.hover = 'float'; next.addEventListener('click', () => go(at === n - 1 ? -1 : at + 1));
    nav.append(prev, next);

    const aloud = listenBtn(() => [e.title + '. ' + e.when + '. ' + e.place + '.', e.lines[atlas.id],
      ...linksIn(e.id).map(l => say('{tie}: {event}. {why}', {tie:tie(l).inn, event:EV[l.from].title, why:l.why})), ...linksOut(e.id).map(l => say('{tie}: {event}. {why}', {tie:tie(l).out, event:EV[l.to].title, why:l.why}))]);
    const tieTo = btn('riff-atlas-step', say('Connect it to…')); tieTo.dataset.does = 'connect'; tieTo.dataset.hover = 'float'; tieTo.title = say('See what runs between this and any other event');
    tieTo.addEventListener('click', () => { const id = e.id; atlas = null; at = -1; view = 'globe'; connect(id, null); walk(-1); const f = root.querySelectorAll('.riff-chain-field input')[1]; if (f) f.focus(); });
    const acts = mk('div', 'riff-atlas-acts'); if (aloud) acts.appendChild(aloud); acts.appendChild(tieTo);
    const art = mk('div', 'riff-atlas-wp art'); art.appendChild(img); root.append(trail, head, lead, acts, art); if (been) trail.after(been);
    const firstHunch = [...threads.children].findIndex(x => x.dataset.part === 'hunches'), guesses = mk('div', 'riff-atlas-threads'); if (firstHunch >= 0) guesses.append(...[...threads.children].slice(firstHunch));
    if (threads.childElementCount) root.appendChild(threads); if (hall.childElementCount) root.appendChild(hall); root.appendChild(wp); if (guesses.childElementCount) root.appendChild(guesses);
    root.appendChild(nav);
  }


  let arrived = false, chain = null, walking = false, touring = false, step = -1, reach = Infinity, noHunch = false, kindShown = null, web = null, scrollKeep = false;
  const COST = {proven:1, named:1.5, story:2.2, hunch:2.6}, DOORS = D.doors || [];
  const HOMES = new Map(Object.keys(EV).map(id => [id, atlasesOf(id)]).filter(x => x[1].length));
  const EVENTS = [...HOMES.keys()].sort((a, b) => (EV[a].years || [0])[0] - (EV[b].years || [0])[0]);
  const NEXT = new Map(EVENTS.map(id => [id, []]));
  for (const l of LINKS.concat(HUNCHES)) if (NEXT.has(l.from) && NEXT.has(l.to)){ const type = l.hunch ? 'hunch' : 'proven'; NEXT.get(l.from).push({id:l.to, type, l}); NEXT.get(l.to).push({id:l.from, type, l, back:true}); }
  for (const l of DOORS) if (NEXT.has(l.from) && NEXT.has(l.to)){ NEXT.get(l.from).push({id:l.to, type:'named', l}); NEXT.get(l.to).push({id:l.from, type:'named', l, back:true}); }
  function findChain(a, b){ const sure = seek(a, b, true); return sure && sure.length <= 9 ? sure : seek(a, b, false); }
  function seek(a, b, proofOnly){
    const dist = new Map([[a, 0]]), prev = new Map(), done = new Set();
    while (true){
      let u = null, best = Infinity; for (const [k, d] of dist) if (!done.has(k) && d < best){ best = d; u = k; }
      if (u === null) return null; if (u === b) break; done.add(u);
      const relax = (id, type, via) => { if (done.has(id)) return; const d = best + COST[type] + (type === 'named' && via.l.how === 'cited' ? .4 : 0); if (d < (dist.has(id) ? dist.get(id) : Infinity)){ dist.set(id, d); prev.set(id, {from:u, via}); } };
      if (proofOnly){ for (const n of NEXT.get(u)) if (n.type === 'proven') relax(n.id, 'proven', n); continue; }
      for (const n of NEXT.get(u)) if (n.type !== 'hunch' || !noHunch) relax(n.id, n.type, n);
      for (const s of HOMES.get(u)) for (const id of s.stops) if (id !== u && HOMES.has(id)) relax(id, 'story', {type:'story', atlas:s});
    }
    const steps = []; for (let k = b; k; ){ const p = prev.get(k); steps.unshift({id:k, via:p ? p.via : null}); k = p ? p.from : null; }
    return steps;
  }
  const tally = c => { const n = {proven:0, named:0, hunch:0, story:0}; for (const s of c.steps) if (s.via) n[s.via.type]++; return n; };
  function tallyText(c){
    const n = tally(c), bits = []; if (n.proven) bits.push(say('{n} on Wikipedia', {n:n.proven})); if (n.named) bits.push(say('{n, plural, one {# named in an article} other {# named in an article}}', {n:n.named})); if (n.hunch) bits.push(say('{n, plural, one {# hunch} other {# hunches}}', {n:n.hunch})); if (n.story) bits.push(say('{n, plural, one {# told in the same story} other {# told in the same story}}', {n:n.story}));
    const all = c.steps.length - 1; if (n.proven === all) return all === 1 ? say('One link, straight from Wikipedia.') : say('{n, plural, one {# link} other {# links}}, all from Wikipedia.', {n:all}); return say('{n, plural, one {# link} other {# links}}: {kinds}.', {n:all, kinds:commas(bits)});
  }
  const gapText = c => { const y = c.steps.map(s => (EV[s.id].years || [0])[0]), d = Math.abs(y[0] - y[y.length - 1]); return d ? say('{n, plural, one {# year} other {# years}} apart', {n:d}) : say('The same year'); };
  function connect(a, b){ const steps = a && b && a !== b ? findChain(a, b) : null; chain = {from:a, to:b, steps:steps || [], none:!steps}; step = -1; reach = Infinity; touring = false; }
  const lately = [];
  let fromBack = false, lastAddr = null, hole = [];
  const MILES = 3958.8, KM = 1.609344, away = mi => window.__lang.far(mi*KM);
  function visit(){ if (!on || !atlas || at < 0) return; const id = atlas.stops[at]; if (fromBack && hole.length > 1 && hole[hole.length - 2].id === id){ hole.pop(); return; } if (!hole.length || hole[hole.length - 1].id !== id) hole.push({id, a:atlas.id}); if (hole.length > 60) hole.shift(); }
  function holeBox(){
    const ids = [...new Set(hole.map(h => h.id))]; if (ids.length < 2) return null;
    let mi = 0; for (let i = 1; i < hole.length; i++){ const a = EV[hole[i - 1].id], b = EV[hole[i].id]; mi += Math.acos(Math.max(-1, Math.min(1, vec(a.lat, a.lon).normalize().dot(vec(b.lat, b.lon).normalize()))))*MILES; }
    const y = ids.map(id => (EV[id].years || [0])[0]), years = Math.max(...y) - Math.min(...y), stories = new Set(hole.map(h => h.a)).size;
    const box = mk('section', 'riff-hole'); box.setAttribute('aria-label', say('Your trail'));
    const top = mk('p', 'sum', say('Your trail: {events, plural, one {# event} other {# events}}, {stories, plural, one {# story} other {# stories}}, {years, plural, one {# year} other {# years}}, {distance}', {events:ids.length, stories, years, distance:window.__lang.far(mi*KM, 10)}));
    const clear = btn('linkbtn', say('Start over')); clear.addEventListener('click', () => { hole = hole.slice(-1); sync(); }); top.append(' ', clear);
    const row = mk('p', 'steps'), last = hole.slice(-5, -1); if (hole.length > 5) row.append(mk('span', null, '\u2026 '));
    last.forEach((h, i) => { const b = ours(inLink('linkbtn', EV[h.id].title, '#a/' + h.a + '/' + h.id, () => { const o = ATLAS.get(h.a); open(o.id, o.stops.indexOf(h.id)); }), EV[h.id].title); if (i) row.append(' \u203a '); row.appendChild(b); });
    box.append(top, row); return box;
  }
  function doorsFor(e, used){
    const mine = DOORS.filter(d => d.from === e.id && !used.has(d.to)), had = new Set(mine.map(d => d.to)), theirs = DOORS.filter(d => d.to === e.id && !used.has(d.from) && !had.has(d.from));
    const far = id => HOMES.get(id).includes(atlas) ? 1 : 0, all = mine.map(l => ({id:l.to, l})).concat(theirs.map(l => ({id:l.from, l, back:true}))).filter(d => HOMES.has(d.id));
    const been = new Set(hole.map(h => h.id)), rank = d => (been.has(d.id) ? 8 : 0) + far(d.id)*2 + (d.l.how ? 1 : 0); return all.sort((a, b) => rank(a) - rank(b));
  }
  function drift(e, used){
    const out = [], y = (e.years || [0])[0], me = vec(e.lat, e.lon).normalize(), other = EVENTS.filter(id => id !== e.id && !used.has(id) && !HOMES.get(id).includes(atlas));
    const when = other.map(id => ({id, d:Math.abs((EV[id].years || [0])[0] - y), far:vec(EV[id].lat, EV[id].lon).normalize().dot(me) < .9})).filter(x => x.far).sort((a, b) => a.d - b.d)[0];
    if (when && when.d <= 25) out.push({id:when.id, note:when.d === 0 ? say('The same year, somewhere else.') : (EV[when.id].years || [0])[0] > y ? say('{n, plural, one {# year later} other {# years later}}, somewhere else.', {n:when.d}) : say('{n, plural, one {# year earlier} other {# years earlier}}, somewhere else.', {n:when.d})});
    const near = other.filter(id => !when || id !== when.id).map(id => ({id, mi:Math.acos(Math.min(1, vec(EV[id].lat, EV[id].lon).normalize().dot(me)))*MILES})).sort((a, b) => a.mi - b.mi)[0];
    if (near && near.mi <= 250){ const d = (EV[near.id].years || [0])[0] - y, n = Math.abs(d), same = near.mi < 15, distance = away(near.mi);
      out.push({id:near.id, note:d > 0 ? (same ? say('The same place, {n, plural, one {# year later} other {# years later}}.', {n}) : say('{distance} away, {n, plural, one {# year later} other {# years later}}.', {distance, n})) : same ? say('The same place, {n, plural, =0 {the same year} one {# year earlier} other {# years earlier}}.', {n}) : say('{distance} away, {n, plural, =0 {the same year} one {# year earlier} other {# years earlier}}.', {distance, n})}); }
    return out;
  }
  const PROVED = new Map(EVENTS.map(id => [id, NEXT.get(id).filter(n => n.type === 'proven')]));
  function provedChain(){
    const start = EVENTS.filter(id => PROVED.get(id).length), pool = [];
    for (let t = 0; t < 24; t++){
      const a = start[Math.random()*start.length | 0], prev = new Map([[a, null]]), q = [a]; let far = 0;
      while (q.length){ const u = q.shift(), d = (prev.get(u) || {d:0}).d; for (const n of PROVED.get(u)) if (!prev.has(n.id)){ prev.set(n.id, {from:u, via:n, d:d + 1}); q.push(n.id); far = d + 1; } }
      if (far < 3) continue;
      const ends = [...prev].filter(([, p]) => p && p.d >= 3 && p.d <= 7), pick = ends[Math.random()*ends.length | 0]; if (!pick) continue;
      const steps = []; for (let k = pick[0]; k; ){ const p = prev.get(k); steps.unshift({id:k, via:p ? p.via : null}); k = p ? p.from : null; }
      const homes = new Set(steps.flatMap(x => HOMES.get(x.id).map(h => h.id))).size, y0 = (EV[steps[0].id].years || [0])[0], y1 = (EV[pick[0]].years || [0])[0];
      if (y0 > y1){ const r = findChain(pick[0], steps[0].id); if (!r || r.some(x => x.via && x.via.type !== 'proven')) continue; steps.splice(0, steps.length, ...r); }
      pool.push({steps, score:homes + Math.random()*3 - steps.filter(x => x.via && x.via.back).length*1.5 - steps.filter(x => lately.includes(x.id)).length*2});
    }
    pool.sort((p, q) => q.score - p.score); return pool.length ? pool[0].steps : null;
  }
  function surprise(){
    if (Math.random() < .75){ const p = provedChain(); if (p && !(chain && chain.from === p[0].id && chain.to === p[p.length - 1].id)){ lately.push(...p.map(x => x.id)); lately.splice(0, Math.max(0, lately.length - 30)); chain = {from:p[0].id, to:p[p.length - 1].id, steps:p, none:false}; step = -1; reach = Infinity; touring = false; return; } }
    let best = null, top = -Infinity; const had = chain ? chain.from + chain.to : '';
    for (let i = 0; i < 60; i++){
      const a = EVENTS[Math.random()*EVENTS.length | 0], b = EVENTS[Math.random()*EVENTS.length | 0];
      if (a === b || a + b === had || HOMES.get(a).some(s => HOMES.get(b).includes(s))) continue;
      const early = EVENTS.indexOf(a) < EVENTS.indexOf(b), s = findChain(early ? a : b, early ? b : a); if (!s) continue;
      const n = tally({steps:s}), score = n.proven*2 + n.named*1.1 - n.hunch*.8 - Math.max(0, s.length - 6)*1.5 - s.filter(x => lately.includes(x.id)).length*1.2 + Math.random();
      if (score > top){ top = score; best = s; }
    }
    if (best){ lately.push(...best.map(x => x.id)); lately.splice(0, Math.max(0, lately.length - 30)); chain = {from:best[0].id, to:best[best.length - 1].id, steps:best, none:false}; step = -1; reach = Infinity; touring = false; }
  }
  const chainSteps = () => chain ? chain.steps : [];
  function walk(i){ walking = true; step = i == null ? -1 : i; reach = Infinity; touring = false; sync(); }
  function tour(){ walking = touring = true; step = reach = 0; sync(); }
  function onward(){ if (step >= chainSteps().length - 1) return; step = Math.min(step, reach) + 1; reach = Math.max(reach, step); scrollKeep = true; sync(); }
  function goStep(i){ walking = true; step = i === step && !touring ? -1 : Math.max(-1, Math.min(chainSteps().length - 1, i)); if (step > reach) reach = step; scrollKeep = true; sync(); }
  function toMap(){ atlas = null; at = -1; view = 'globe'; walking = touring = false; step = -1; reach = Infinity; sync(); }

  function buildWeb(){
    if (web || !g.globe) return;
    web = new THREE.Group(); const pos = [], col = [], c = new THREE.Color();
    for (const id of EVENTS){ const v = vec(EV[id].lat, EV[id].lon, 1.004); pos.push(v.x, v.y, v.z); c.set(HOMES.get(id)[0].color); col.push(c.r, c.g, c.b); }
    const dot = document.createElement('canvas'); dot.width = dot.height = 64; const x = dot.getContext('2d');
    x.fillStyle = '#fff'; x.beginPath(); x.arc(32, 32, 30, 0, 7); x.fill(); x.fillStyle = '#c9c9c9'; x.beginPath(); x.arc(32, 32, 21, 0, 7); x.fill(); x.globalCompositeOperation = 'source-atop';
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const disc = (inner) => { const k = document.createElement('canvas'); k.width = k.height = 64; const q = k.getContext('2d'); q.fillStyle = '#fff'; q.beginPath(); q.arc(32, 32, inner, 0, 7); q.fill(); return new THREE.CanvasTexture(k); };
    web.add(new THREE.Points(pg, new THREE.PointsMaterial({size:10, sizeAttenuation:false, map:disc(30), alphaTest:.4, transparent:true, color:0xffffff, depthWrite:false})));
    web.add(new THREE.Points(pg, new THREE.PointsMaterial({size:7, sizeAttenuation:false, map:disc(30), alphaTest:.4, transparent:true, vertexColors:true, depthWrite:false})));
    const seg = []; for (const l of LINKS){ const p = arcPoints(EV[l.from], EV[l.to], 40); for (let i = 0; i < p.length - 1; i++) seg.push(p[i].x, p[i].y, p[i].z, p[i + 1].x, p[i + 1].y, p[i + 1].z); }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
    web.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({color:0xffffff, transparent:true, opacity:.55, depthWrite:false})));
    web.children.forEach((m, i) => m.renderOrder = 3 + i); g.globe.add(web);
  }
  function nearEvent(cx, cy){
    if (!on || atlas) return null;
    const r = g.canvas.getBoundingClientRect(); let best = null, d0 = 14;
    for (const id of EVENTS){ const s = g.screenOf(vec(EV[id].lat, EV[id].lon)); if (s.vis <= .02) continue; const d = Math.hypot(s.x - (cx - r.left), s.y - (cy - r.top)); if (d < d0){ d0 = d; best = id; } }
    return best;
  }
  const tip = mk('div', 'riff-chain-tip riff-ui'); tip.hidden = true; stage.appendChild(tip);
  let tipAt = 0;
  g.canvas.addEventListener('pointermove', e => {
    if (!on || atlas || e.buttons || e.pointerType === 'touch'){ tip.hidden = true; return; }
    const now = performance.now(); if (now - tipAt < 40) return; tipAt = now;
    const id = nearEvent(e.clientX, e.clientY); g.canvas.style.cursor = id ? 'pointer' : ''; tip.hidden = !id; if (!id) return;
    const o = stage.getBoundingClientRect(); tip.textContent = ''; tip.append(lib('b', null, EV[id].title), dayAt(null, EV[id].when, HOMES.get(id)[0].title));
    tip.style.transform = `translate3d(${Math.round(Math.min(e.clientX - o.left + 14, o.width - 270))}px,${Math.round(e.clientY - o.top + 16)}px,0)`;
  });
  g.canvas.addEventListener('pointerleave', () => { tip.hidden = true; });

  function buildChainMarks(){
    for (const m of marks) m.el.remove();
    const st = chainSteps().map(s => EV[s.id]);
    marks = st.map((e, i) => {
      const el = btn('riff-atlas-mark shaped' + (i === 0 || i === st.length - 1 ? ' end' : '')); el.dataset.hover = 'float'; el.style.setProperty('--atlas', HOMES.get(e.id)[0].color);
      el.append(mk('span', 'n shape-circle', String(i + 1)), nameTag(e.title));
      const words = () => el.setAttribute('aria-label', say('Step {n}: {event}, {when}', {n:i + 1, event:T(e.title), when:dayText(e.when)})); words(); el.addEventListener('click', () => goStep(i));
      el.classList.add('behind'); layer.appendChild(el); return {el, words, get name0(){ return T(e.title); }, set name0(v){}, v:vec(e.lat, e.lon), x:NaN, y:NaN, shown:null, i};
    });
    spread(st);
  }
  function chainWires(){
    const st = chainSteps(), t0 = performance.now();
    for (let i = 1; i < st.length; i++){
      if (i > reach || st[i].via.type === 'named' || st[i].via.type === 'story') continue;
      const v = st[i].via, a = EV[(v.back ? st[i] : st[i - 1]).id], b = EV[(v.back ? st[i - 1] : st[i]).id], pts = arcPoints(a, b, 56); if (!pts.length) continue;
      const el = document.createElementNS(NS, 'path'); el.setAttribute('class', 'riff-chain-wire ' + v.type + (step >= 0 && i !== step && i !== step + 1 ? ' dim' : '')); wiresG.appendChild(el);
      wires.push({el, pts, t0:t0 + (i - 1)*260, draw:step < 0});
    }
  }
  function chainKey(){
    legendEl.hidden = !(chain && chain.steps.length > 1); legendEl.textContent = ''; if (legendEl.hidden) return; legendEl.classList.remove('shut');
    legendEl.appendChild(mk('div', 'label', say('This chain'))); const n = tally(chain);
    const row = (k, t) => { const r = mk('div', 'row'); r.append(mk('i', 'chain-' + k), mk('span', 't', t)); legendEl.appendChild(r); };
    if (n.proven) row('proven', say('Linked on Wikipedia')); if (n.hunch) row('hunch', say('A hunch, not proven'));
    if (n.named || n.story) row('gap', !n.story ? say('No line: only named in an article') : !n.named ? say('No line: only told in the same story') : say('No line: only named in an article, or only told in the same story'));
  }

  let pickN = 0; const HAY = new Map(), SAID = new Map();
  for (const l of DOORS){ if (!SAID.has(l.to)) SAID.set(l.to, new Set()); SAID.get(l.to).add(l.name); }
  function hay(k, f){
    if (!HAY.has(k)){ const e = EV[k], hs = HOMES.get(k); HAY.set(k, {title:f(`${e.title} ${(e.wiki || '').replace(/_/g, ' ')} ${[...(SAID.get(k) || [])].join(' ')}`), card:f(`${e.place} ${e.when} ${hs.map(a => a.title).join(' ')} ${Object.values(e.lines || {}).join(' ')}`),
      more:f(LINKS.filter(l => l.from === k || l.to === k).map(l => l.why).concat(hs.map(a => a.premise)).join(' '))}); } return HAY.get(k);
  }
  const inTongue = t => !!(t && t.closest && t.closest('.riff-lang, .riff-lang-btn')); let letGo = null, lastDown = null;
  for (const t of ['pointerdown', 'focusin']) document.addEventListener(t, e => { if (t === 'pointerdown') lastDown = e.target; if (letGo && !inTongue(e.target) && !letGo.box.contains(e.target)){ const f = letGo; letGo = null; f(); } }, true);
  document.addEventListener('keydown', () => { lastDown = null; }, true);
  function picker(label, id, onPick){
    const box = mk('div', 'riff-chain-field'), key = 'chain-pick-' + (++pickN), lab = mk('label', null, label), inp = mk('input'), list = mk('ul'); lab.htmlFor = key; inp.id = key; list.id = key + '-list'; list.hidden = true;
    inp.type = 'text'; inp.autocomplete = 'off'; inp.spellcheck = false; inp.placeholder = say('Type a place, a person or a year'); let mine = ''; const name = () => { mine = inp.value = id ? T(EV[id].title) : ''; }; told(inp, [id && EV[id].title], () => { if (inp.value === mine && document.activeElement !== inp) name(); }, true);
    list.setAttribute('role', 'listbox'); for (const [k, v] of [['role', 'combobox'], ['aria-autocomplete', 'list'], ['aria-expanded', 'false'], ['aria-controls', list.id]]) inp.setAttribute(k, v);
    let hits = [], cur = -1;
    const close = () => { list.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); cur = -1; };
    const mark = i => { cur = i; [...list.querySelectorAll('[role=option]')].forEach((li, k) => { li.setAttribute('aria-selected', String(k === i)); if (k === i){ inp.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({block:'nearest'}); } }); };
    const take = i => { if (hits[i]){ close(); onPick(hits[i]); } };
    const show = () => {
      const q = (g.fold ? g.fold(inp.value) : inp.value.toLowerCase()).trim(), words = inp.value === mine ? [] : q.split(/\s+/).filter(Boolean), f = t => g.fold ? g.fold(t) : t.toLowerCase();
      const ask = words.filter(w => !/^(the|a|an|of|and|in|on|at|to|for|by|with|from|when|did|was|were|is|who|what|how)$/.test(w)), use = ask.length ? ask : words;
      const near = use.map(w => EVENTS.map(k => { const h = hay(k, f), t = known(EV[k].title); return h.title.includes(w) || (t && f(t.s).includes(w)) ? 6 : h.card.includes(w) ? 3 : h.more.includes(w) ? 1 : 0; }));
      const got = new Map(EVENTS.map((k, n) => [k, near.filter(r => r[n]).length])), pts = new Map(EVENTS.map((k, n) => [k, got.get(k)*10 + near.reduce((t, r) => t + r[n], 0)]));
      let need = use.length; hits = EVENTS.filter(k => got.get(k) >= need); while (!hits.length && need > 1){ need--; hits = EVENTS.filter(k => got.get(k) >= need); } const loose = use.length > 1 && need < use.length && hits.length; if (use.length) hits.sort((a, b) => pts.get(b) - pts.get(a));
      hits = hits.slice(0, loose ? 8 : 40); list.textContent = ''; if (loose){ const li = mk('li', 'none', say('Nothing has all of those words. The nearest:')); li.setAttribute('role', 'presentation'); list.appendChild(li); }
      hits.forEach((k, i) => { const li = mk('li'); li.id = key + '-' + i; li.setAttribute('role', 'option'); li.append(lib('b', null, EV[k].title), dayAt(null, EV[k].when, HOMES.get(k)[0].title));
        li.addEventListener('pointerdown', e => e.preventDefault()); li.addEventListener('click', () => take(i)); list.appendChild(li); });
      if (!hits.length) list.appendChild(mk('li', 'none', say('Nothing on the shelf matches that yet.')));
      list.hidden = false; inp.setAttribute('aria-expanded', 'true'); if (words.length && hits.length) mark(0);
    };
    inp.addEventListener('focus', () => { inp.select(); show(); }); inp.addEventListener('input', show);
    const leave = () => { close(); name(); }; leave.box = box;
    inp.addEventListener('blur', e => { if (inTongue(e.relatedTarget) || (!e.relatedTarget && inTongue(lastDown))) letGo = leave; else leave(); });
    box.typed = () => letGo === leave || document.activeElement === inp ? {value:inp.value, open:!list.hidden, cur, top:list.scrollTop, focus:document.activeElement === inp, a:inp.selectionStart, z:inp.selectionEnd} : null;
    box.type = t => { inp.value = t.value; if (t.focus && document.activeElement !== inp){ inp.focus({preventScroll:true}); inp.value = t.value; } if (t.focus) inp.setSelectionRange(t.a, t.z); else letGo = leave; if (t.open){ show(); if (t.cur >= 0 && t.cur < hits.length) mark(t.cur); list.scrollTop = t.top; } else close(); };
    inp.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); if (list.hidden) show(); else if (hits.length) mark((cur + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length); }
      else if (e.key === 'Enter'){ e.preventDefault(); take(cur < 0 ? 0 : cur); } else if (e.key === 'Escape'){ e.stopPropagation(); inp.blur(); }
    });
    box.append(lab, inp, list); return box;
  }
  function pickers(){
    const f = mk('div', 'riff-chain-pick');
    f.append(picker(say('From'), chain && chain.from, id => { connect(id, chain && chain.to); scrollKeep = false; sync(); }), picker(say('To'), chain && chain.to, id => { connect(chain && chain.from, id); scrollKeep = false; sync(); })); return f;
  }
  function chainBox(){
    const box = mk('section', 'riff-chain-box'); box.setAttribute('aria-label', say('Connect two events')); const st = chainSteps(), ok = st.length > 1;
    box.append(mk('p', 'riff-atlas-kick', say('Everything is connected')), ok ? fromTo(st[0].id, st[st.length - 1].id) : mk('h2', 'riff-atlas-h', say('Pick any two moments')));
    if (ok){
      const by = st.slice(1, -1).map((s, i) => ours(inLink('linkbtn', EV[s.id].title, hrefOf(s.id), () => { walking = true; touring = false; reach = Infinity; step = i + 1; sync(); }), EV[s.id].title)), spots = by.map((b, i) => slotAt(i));
      if (by.length) box.appendChild(weave(mk('p', 'riff-chain-way'), say('By way of {events}.', {events:spots.length < 2 ? spots[0] : say('{a} and {b}', {a:commas(spots.slice(0, -1)), b:spots[spots.length - 1]})}), ...by));
      box.appendChild(mk('p', 'riff-chain-sum', say('{gap}. {links}', {gap:gapText(chain), links:tallyText(chain)})));
    } else if (chain && chain.from && chain.to) box.appendChild(mk('p', 'riff-chain-sum', chain.from === chain.to ? say('That is the same event twice.') : say('Nothing joins these two yet.')));
    const acts = mk('div', 'riff-atlas-acts'), go1 = btn('riff-atlas-key', say('Walk it')), any = btn('riff-atlas-step', say('Surprise me')); go1.dataset.hover = any.dataset.hover = 'float';
    go1.disabled = !ok; go1.addEventListener('click', tour); any.addEventListener('click', () => { surprise(); sync(); }); acts.append(go1, any);
    box.append(acts, mk('h3', 'label', say('Or connect any two moments')), pickers()); return box;
  }
  const fromTo = (a, b) => told(mk('h2', 'riff-atlas-h'), [EV[a].title, EV[b].title], e => { const nm = id => known(EV[id].title) ? T(EV[id].title) : low(EV[id].title); e.textContent = say('From {from} to {to}', {from:nm(a), to:nm(b)}); });
  const low = t => t.replace(/^(The|A|An) (?=\S)/, w => w.toLowerCase());
  const VERB = {get led(){ return [say('set off'), say('was set off by')]; }, get ended(){ return [say('ended'), say('was ended by')]; }, get fed(){ return [say('went into'), say('drew on')]; }, get part(){ return [say('played a part in'), say('was shaped in part by')]; }};
  function doorQuote(l, go){
    if (l.how === 'same'){ const q = mk('p', 'riff-door-q', say('Wikipedia tells both in one article: {article}.', {article:l.name}) + ' '); q.appendChild(citesOf(l.srcs)); return q; }
    const p = mk('p', 'riff-door-q'), i = l.quote.indexOf(l.name), a = document.createTextNode(''), z = document.createTextNode(''), n = go ? inLink('linkbtn in', l.name, hrefOf(l.to), go) : mk('b', null, l.name); p.append(a, n, z); p.appendChild(citesOf(l.srcs));
    return told(p, [[l.quote, l.name]], () => { const k = known(l.quote, l.name), s = k ? k.s : l.quote, [x, y] = k ? k.at || [s.length, s.length] : [i, i + l.name.length], lost = k && !k.at; a.data = '\u201c' + s.slice(0, x) + (lost ? '\u201d ' : ''); n.textContent = lost ? l.name : s.slice(x, y); z.data = lost ? ' ' : s.slice(y) + '\u201d '; speaks(p, k ? tale.code : 'en'); });
  }
  function joint(via){
    const li = mk('li', 'joint via-' + via.type);
    const tag = mk('p', 'tag'); tag.append(mk('i', 'chain-' + via.type), mk('b', null, via.type === 'proven' ? say('Linked on Wikipedia') : via.type === 'hunch' ? say('Hunch, not proven') : via.type === 'named' ? (via.l.how === 'same' ? say('Told in one article') : say('Named in the article')) : say('Same story'))); if (via.type === 'proven') tag.append(mk('span', null, (VERB[via.l.kind] || VERB.led)[via.back ? 1 : 0])); li.appendChild(tag);
    if (via.type === 'proven'){ li.append(lib('p', 'why', via.l.why)); const c = mk('p', 'cites'); c.appendChild(citesOf(via.l.srcs)); li.appendChild(c); }
    else if (via.type === 'named') li.appendChild(doorQuote(via.l));
    else if (via.type === 'hunch') li.appendChild(hunchBody(via.l));
    else li.appendChild(weave(mk('p', 'why'), say('Both are told in {story}. Nothing here says one caused the other.', {story:slotAt(0)}), ours(inLink('linkbtn', via.atlas.title, '#a/' + via.atlas.id, () => open(via.atlas.id, -1)), via.atlas.title)));
    return li;
  }
  function chainPage(){
    const back = btn('riff-back', BEHIND() + say('All connections')); back.dataset.hover = 'float'; back.addEventListener('click', toMap);
    const head = mk('header', 'riff-atlas-head'), last = chain.steps.length - 1, onTour = touring && last > 0;
    head.append(mk('p', 'riff-atlas-kick', onTour ? say('Step {n} of {total}', {n:step + 1, total:last + 1}) : last > 0 ? say('Connection · {gap}', {gap:gapText(chain)}) : say('Connection · pick two events')));
    if (onTour) head.appendChild(fromTo(chain.from, chain.to)); else head.appendChild(pickers());
    if (last > 0 && !onTour) head.appendChild(mk('p', 'riff-chain-sum', tallyText(chain)));
    const acts = mk('div', 'riff-atlas-acts'), any = btn('riff-atlas-step', say('Surprise me')), out = btn('riff-atlas-step', noHunch ? say('Allow hunches') : say('Leave hunches out')); any.dataset.hover = out.dataset.hover = 'float'; out.setAttribute('aria-pressed', String(noHunch));
    any.addEventListener('click', () => { surprise(); sync(); }); out.addEventListener('click', () => { noHunch = !noHunch; connect(chain.from, chain.to); sync(); }); acts.append(any, out);
    root.append(back, head); if (!onTour) root.appendChild(acts);
    if (chain.steps.length < 2){ root.appendChild(mk('p', 'riff-atlas-lead', !chain.to || !chain.from ? say('Pick the other end, and the chain draws itself.') : chain.from === chain.to ? say('That is the same event twice. Pick another one.') : noHunch ? say('Nothing joins these two without a hunch.') : say('Nothing joins these two yet.'))); return; }
    const ol = mk('ol', 'riff-chain');
    chain.steps.forEach((s, i) => {
      if (i > reach) return; const e = EV[s.id], home = HOMES.get(s.id)[0]; if (s.via) ol.appendChild(joint(s.via));
      const li = mk('li', 'event' + (i === step ? ' now' : '')); li.style.setProperty('--atlas', home.color);
      const b = btn('riff-atlas-stop'); b.dataset.hover = 'tone'; b.setAttribute('aria-expanded', String(i === step)); const main = mk('span', 'main'); main.append(lib('span', 'nm', e.title), dayAt('wh', e.when, e.place)); b.append(mk('span', 'n shape-circle', String(i + 1)), main); b.addEventListener('click', () => goStep(i)); li.appendChild(b);
      if (i === step){
        const more = mk('div', 'more'); more.append(lib('p', 'why', e.lines[home.id])); const c = mk('p', 'cites'); c.appendChild(citesOf((e.cites || {})[home.id])); more.appendChild(c);
        const read = told(btn('riff-atlas-step'), [home.title], b => { b.textContent = say('Read it in {story}', {story:T(home.title)}); }); read.dataset.hover = 'float'; read.addEventListener('click', () => open(home.id, home.stops.indexOf(s.id))); more.appendChild(read); li.appendChild(more);
      }
      ol.appendChild(li);
    });
    root.appendChild(ol);
    if (!onTour) return;
    const foot = mk('div', 'riff-atlas-nav tour');
    if (reach < last || step < last){ const nx = chain.steps[Math.min(last, step + 1)], b = told(btn('riff-atlas-key'), [EV[nx.id].title], b => { b.title = b.textContent = say('Next: {event}', {event:T(EV[nx.id].title)}); }), all = btn('riff-atlas-step', say('Show it all')); b.dataset.hover = all.dataset.hover = 'float'; b.addEventListener('click', onward); all.addEventListener('click', () => walk(-1)); foot.append(b, all); }
    else { root.appendChild(mk('p', 'riff-chain-sum', say('That is the whole way: {links} It does not say the first one caused the last.', {links:tallyText(chain)}))); const b = btn('riff-atlas-key', say('Surprise me')), o = btn('riff-atlas-step', say('Go deeper here')); b.dataset.hover = o.dataset.hover = 'float'; b.addEventListener('click', () => { surprise(); tour(); }); const h = HOMES.get(chain.to)[0]; o.addEventListener('click', () => open(h.id, h.stops.indexOf(chain.to))); foot.append(b, o); }
    root.appendChild(foot);
  }

  function sync(){
    visit();
    document.documentElement.classList.toggle('riff-atlas-on', on);
    panel.classList.toggle('riff-atlas-on', on); stage.classList.toggle('riff-atlas-on', on); applyPane(); hush();
    stage.classList.toggle('riff-atlas-open', on && !!atlas);
    door.hidden = on;
    if (on && atlas){ if (!marks.length || marks.atlas !== atlas.id){ buildMarks(); marks.atlas = atlas.id; } }
    else if (on && chain){ const k = 'chain:' + chainSteps().map(s => s.id).join('>'); if (marks.atlas !== k){ buildChainMarks(); marks.atlas = k; } }
    else { for (const m of marks) m.el.remove(); marks = []; marks.atlas = null; }
    if (on && !web) buildWeb(); if (web) web.visible = on && !atlas; tip.hidden = true;
    setArc(); render(); buildBoard(); paintRegions();
    stage.scrollTop = 0; stage.scrollLeft = 0;
    yearBox();
    if (on && atlas) fly();
    else if (on && chain && chain.steps.length > 1){ if (step >= 0) g.animateTo(clearAim(around(EV[chain.steps[step].id], step ? [EV[chain.steps[step - 1].id]] : [], 2.5)), 1500); else g.animateTo(overview({stops:chain.steps.map(s => s.id)}), arrived ? 1500 : 1); }
    arrived = arrived || on;
    if (on && (atlas || chain) && !raf) raf = requestAnimationFrame(frame);
    if (g.remeasure) g.remeasure(); keepAddr(); today();
  }
  const addr = () => !on ? '' : atlas ? '#a/' + atlas.id + (at >= 0 ? '/' + atlas.stops[at] : '') + (view === 'flow' ? '/flow' : '') : walking && chain && chain.from && chain.to ? '#c/' + chain.from + '/' + chain.to : '';
  function keepAddr(){ const h = addr(); if (h === lastAddr) return; if (!fromBack) history[lastAddr === null ? 'replaceState' : 'pushState'](null, '', h || location.pathname + location.search); lastAddr = h; }
  function readAddr(){
    const p = location.hash.replace(/^#/, '').split('/').map(decodeURIComponent);
    if (p[0] === 'a' && ATLAS.has(p[1])){ const a = ATLAS.get(p[1]); view = p[p.length - 1] === 'flow' ? 'flow' : 'globe'; on = true; atlas = a; at = a.stops.indexOf(p[2]); return true; }
    if (p[0] === 'c' && HOMES.has(p[1]) && HOMES.has(p[2])){ on = true; atlas = null; at = -1; view = 'globe'; if (!chain || chain.from !== p[1] || chain.to !== p[2]) connect(p[1], p[2]); walking = true; if (!touring){ step = -1; reach = Infinity; } return true; }
    return false;
  }
  window.addEventListener('popstate', () => { fromBack = true; if (!readAddr()){ atlas = null; at = -1; view = 'globe'; walking = touring = false; step = -1; reach = Infinity; } sync(); fromBack = false; });
  function open(id, i){ on = true; atlas = ATLAS.get(id); at = i; quiet(); sync(); }
  function go(i){ if (!atlas) return; at = Math.max(-1, Math.min(atlas.stops.length - 1, i)); sync(); }
  function enter(){ on = true; if (!chain){ if (HOMES.has(FIRST[0]) && HOMES.has(FIRST[1])) connect(FIRST[0], FIRST[1]); else surprise(); } readAddr(); quiet(); sync(); }
  function leave(){ on = false; atlas = null; at = -1; view = 'globe'; sync(); if (g.closeCallout) g.closeCallout(); }

  let quieted = false;
  function quiet(){
    if (quieted) return; quieted = true;
    const c = document.getElementById('clear'); if (c) c.click();
    if (g.closeCallout) g.closeCallout();
  }
  const R = window.__riff;
  if (R){
    const tap0 = R.tap, hc0 = R.hoverCity, ht0 = R.hoverText;
    R.tap = function(cx, cy){ if (!on) return tap0.apply(this, arguments); const id = nearEvent(cx, cy); if (id){ const a = HOMES.get(id)[0]; open(a.id, a.stops.indexOf(id)); } return true; };
    R.hoverCity = function(k){ return on ? -1 : hc0.apply(this, arguments); };
    R.hoverText = function(){ return on ? '' : ht0.apply(this, arguments); };
  }

  door.addEventListener('click', enter);
  window.addEventListener('resize', () => { if (on && atlas && at < 0 && flowWires) flowWires(); });
  document.addEventListener('keydown', e => {
    if (on && !atlas && walking && chain && !e.altKey && !e.metaKey && !e.ctrlKey && !(e.target.closest && e.target.closest('input, textarea'))){
      const n = chain.steps.length; if (touring && e.key === 'ArrowRight' && step < n - 1){ e.preventDefault(); onward(); return; } const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d && step + d >= 0 && step + d < n){ e.preventDefault(); goStep(step + d); } return; }
    if (!on || !atlas || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === 'Escape' && whyCard){ whyCard.remove(); whyCard = null; return; }
    const t = e.target; if (t && t.closest && t.closest('input, textarea, [contenteditable]')) return;
    if (e.key === 'ArrowRight' && at < atlas.stops.length - 1){ e.preventDefault(); go(at + 1); }
    else if (e.key === 'ArrowLeft' && at > -1){ e.preventDefault(); go(at - 1); }
  });

  window.__riffAtlas = {connect:(a, b) => { atlas = null; at = -1; connect(a, b); walk(-1); return chain; }, surprise:() => { atlas = null; at = -1; surprise(); walk(-1); return chain; }, findChain, walk, goStep, toMap, get chain(){ return chain; }, open, go, enter, leave, setView, get state(){ return {on, atlas:atlas && atlas.id, at}; }, cache, marks:() => marks, landed:() => aimed && {raw:landing(aimed.raw).clear, used:landing(aimed.used).clear}};
  {
  const HUE = {war:'#cf3a32', trade:'#e07a2f', movement:'#b8409c', discovery:'#2f7fe0', empire:'#6b55d6', voyage:'#0c97a6', earth:'#3f9a48', built:'#5d6876'};
  const SHORT = {movement:'Rights', discovery:'Science', empire:'Empires', voyage:'Voyages', earth:'Earth', built:'Building'};
  const VEC = new Map(EVENTS.map(id => [id, vec(EV[id].lat, EV[id].lon)])), KOF = new Map(EVENTS.map(id => [id, [...new Set(HOMES.get(id).map(a => a.kind))]]));
  const RANK = new Map(EVENTS.map(id => [id, HOMES.get(id).length*3])); for (const l of LINKS) for (const k of [l.from, l.to]) RANK.set(k, RANK.get(k) + 2); for (const l of DOORS) if (RANK.has(l.to)) RANK.set(l.to, RANK.get(l.to) + .5);
  const isHome = () => on && !atlas && !walking, kinds = new Set();

  const RULE = [[-3000, 0], [-500, .1], [500, .2], [1500, .36], [1800, .56], [1900, .75], [2000, .96], [2025, 1]];
  const atYear = y => { if (y <= RULE[0][0]) return 0; for (let i = 1; i < RULE.length; i++) if (y <= RULE[i][0]){ const [a, p] = RULE[i - 1], [b, q] = RULE[i]; return p + (q - p)*(y - a)/(b - a); } return 1; };
  const yearAt = p => { let i = 1; while (i < RULE.length - 1 && p > RULE[i][1]) i++; const [a, s] = RULE[i - 1], [b, t] = RULE[i], y = a + (b - a)*(p - s)/(t - s), st = y < 500 ? 100 : y < 1500 ? 50 : y < 1800 ? 10 : y < 1900 ? 5 : 1; return Math.round(y/st)*st; };
  const sayYear = y => y < 0 ? say('{year} BC', {year:String(-y)}) : y < 1000 ? say('AD {year}', {year:String(Math.max(1, y))}) : String(y);
  let lo = 0, hi = 1; const cut = () => lo > 0 || hi < 1;
  const inKind = id => !kinds.size || KOF.get(id).some(k => kinds.has(k)), inTime = id => { if (!cut()) return true; const y = EV[id].years || [0], a = y[0], b = y[y.length - 1]; return (hi >= 1 || a <= yearAt(hi)) && (lo <= 0 || b >= yearAt(lo)); };
  const shows = id => inKind(id) && inTime(id), hueOf = id => HUE[KOF.get(id).find(k => !kinds.size || kinds.has(k))] || HUE.built;
  const openEvent = id => { const a = HOMES.get(id).find(a => kinds.has(a.kind)) || HOMES.get(id)[0]; open(a.id, a.stops.indexOf(id)); };

  const own = el => { for (const t of ['wheel', 'pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchmove', 'click', 'dblclick']) el.addEventListener(t, e => e.stopPropagation(), {passive:true}); stage.appendChild(el); return el; };
  const bar = own(mk('div', 'riff-cv-bar riff-ui')), what = btn('riff-cv-what'), whatDots = mk('span', 'dots'), whatName = mk('span', 'nm'), menu = own(mk('div', 'riff-cv-menu riff-ui')), find = mk('div', 'riff-cv-find');
  what.append(whatDots, whatName, mk('i', 'chev')); what.setAttribute('aria-haspopup', 'true'); what.setAttribute('aria-controls', menu.id = 'riff-cv-menu'); menu.hidden = true; menu.setAttribute('role', 'group'); always(() => menu.setAttribute('aria-label', say('What the globe shows')));
  const field = picker('', null, id => { shut(); openEvent(id); }); always(() => { field.querySelector('label').textContent = say('Find'); field.querySelector('input').placeholder = say('Find a person, place or event'); }); find.appendChild(field); bar.append(what, find);
  const rows = new Map(); for (const k of ['', ...Object.keys(KINDS).filter(k => D.atlases.some(a => a.kind === k))]){
    const b = btn('row'); b.dataset.hover = 'tone'; if (k) b.style.setProperty('--hue', HUE[k]); b.append(mk('i', k ? 'dot' : 'dot all'), mk('span', 'nm'), mk('span', 'ct')); always(() => { b.querySelector('.nm').textContent = k ? sayOf(KINDS[k].label) : say('Everything'); });
    b.addEventListener('click', () => { if (!k) kinds.clear(); else if (kinds.has(k)) kinds.delete(k); else kinds.add(k); refilter(); }); rows.set(k, b); menu.appendChild(b);
  }
  const phone = matchMedia('(max-width:860px)'), clock = btn('riff-cv-what clock'), clockName = mk('span', 'nm'); clock.append(clockName, mk('i', 'chev')); bar.insertBefore(clock, find);
  const place = () => { if (phone.matches) menu.prepend(find); else bar.appendChild(find); when.classList.remove('open'); clock.setAttribute('aria-expanded', 'false'); };
  function shut(){ menu.hidden = true; what.setAttribute('aria-expanded', 'false'); tagsDue = true; } shut();
  what.addEventListener('click', () => { if (menu.hidden){ if (phone.matches) place(); menu.hidden = false; what.setAttribute('aria-expanded', 'true'); tagsDue = true; pick(); } else { shut(); pick(); } });
  clock.addEventListener('click', () => { shut(); const o = when.classList.toggle('open'); clock.setAttribute('aria-expanded', String(o)); tagsDue = true; pick(); });
  document.addEventListener('pointerdown', e => { if (!menu.hidden && !menu.contains(e.target) && !bar.contains(e.target)) shut(); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden){ e.stopPropagation(); shut(); what.focus(); } }, true);

  const when = own(mk('div', 'riff-cv-when riff-ui')), top = mk('div', 'top'), span = mk('b', 'span'), tally2 = mk('span', 'ct'), clear = btn('all'), rail = mk('div', 'rail'), win = mk('div', 'win'), ticks = mk('div', 'ticks'); when.setAttribute('role', 'group'); always(() => { clear.textContent = say('All of time'); when.setAttribute('aria-label', say('When')); });
  const BINS = 72, bars = Array.from({length:BINS}, () => rail.appendChild(mk('i'))), knob = (name, get, set) => { const h = mk('span', 'knob'); h.tabIndex = 0; h.setAttribute('role', 'slider'); always(() => h.setAttribute('aria-label', name())); h.setAttribute('aria-valuemin', '-3000'); h.setAttribute('aria-valuemax', '2025');
    h.addEventListener('keydown', e => { const d = {ArrowLeft:-.01, ArrowDown:-.01, ArrowRight:.01, ArrowUp:.01, PageDown:-.08, PageUp:.08}[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); set(get() + d); slid(true); }); return h; };
  const setLo = p => { lo = Math.max(0, Math.min(hi - .03, p)); }, setHi = p => { hi = Math.min(1, Math.max(lo + .03, p)); }, kl = knob(() => say('From'), () => lo, setLo), kh = knob(() => say('To'), () => hi, setHi);
  win.append(kl, kh); rail.appendChild(win); clear.dataset.hover = 'tone'; clear.addEventListener('click', () => { lo = 0; hi = 1; slid(true); }); top.append(span, clear, tally2); when.append(top, rail, ticks);
  for (const [y, p] of RULE.slice(1, -1)){ const t = mk('span'); always(() => { t.textContent = y < 0 ? sayYear(y) : String(y); }); t.style.left = p*100 + '%'; ticks.appendChild(t); }
  { let drag = null; const pos = e => { const r = rail.getBoundingClientRect(); return (e.clientX - r.left)/r.width; };
    rail.addEventListener('pointerdown', e => { const p = pos(e), near = 14/rail.clientWidth; e.preventDefault(); rail.setPointerCapture(e.pointerId);
      const l = Math.abs(p - lo), h = Math.abs(p - hi); drag = {p, lo, hi, moved:false, k:Math.min(l, h) < near ? (l < h ? 'lo' : 'hi') : cut() && p > lo && p < hi ? 'win' : 'new'}; if (drag.k === 'lo') kl.focus({preventScroll:true}); if (drag.k === 'hi') kh.focus({preventScroll:true}); });
    rail.addEventListener('pointermove', e => { if (!drag) return; const p = pos(e); if (!drag.moved && Math.abs(p - drag.p)*rail.clientWidth < 3) return; drag.moved = true;
      if (drag.k === 'lo') setLo(p); else if (drag.k === 'hi') setHi(p); else if (drag.k === 'win'){ const w = drag.hi - drag.lo, a = Math.max(0, Math.min(1 - w, drag.lo + p - drag.p)); lo = a; hi = a + w; } else { const a = Math.max(0, Math.min(drag.p, p)), b = Math.min(1, Math.max(drag.p, p)); if (b - a < .03) return; lo = a; hi = b; } slid(false); });
    const up = () => { if (!drag) return; const d = drag; drag = null; if (!d.moved && d.k === 'new'){ lo = Math.max(0, Math.min(.88, d.p - .06)); hi = lo + .12; } slid(true); }; rail.addEventListener('pointerup', up); rail.addEventListener('pointercancel', up); }

  phone.addEventListener('change', place); place();

  const BUDGET = () => stage.clientWidth < 560 ? 7 : 14, GAP = 62; let seen = null, pool = [], lastPick = 0, held = null, settled = false;
  const poolNow = () => { const k = [...kinds].sort().join() + '|' + lo.toFixed(4) + '|' + hi.toFixed(4); if (seen !== k){ seen = k; pool = !kinds.size ? [] : EVENTS.filter(shows).sort((a, b) => RANK.get(b) - RANK.get(a)); } return pool; };
  function pin(id){
    const e = EV[id], el = btn('riff-atlas-mark riff-cv-pin named'); el.dataset.hover = 'float'; el.style.setProperty('--atlas', hueOf(id)); el.append(mk('span', 'n', ''), nameTag(e.title)); el.setAttribute('aria-label', `${T(e.title)}, ${dayText(e.when)}`);
    el.addEventListener('click', () => openEvent(id)); el.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') hold(id); }); el.addEventListener('pointerleave', () => hold(null)); el.addEventListener('focus', () => { if (el.matches(':focus-visible')) hold(id); }); el.addEventListener('blur', () => hold(null));
    el.classList.add('behind'); layer.appendChild(el); return {id, el, v:VEC.get(id), x:NaN, y:NaN, shown:null, tw:0};
  }
  function hold(id){
    if (held === id) return; held = id; for (const w of wires) w.el.remove(); wires = []; if (!id || !isHome()) return; const t0 = performance.now() - 700;
    for (const l of LINKS) if (l.from === id || l.to === id){ const pts = arcPoints(EV[id], EV[l.from === id ? l.to : l.from], 48); if (!pts.length) continue; const el = document.createElementNS(NS, 'path'); el.setAttribute('class', 'riff-cv-wire'); el.style.stroke = hueOf(id); wiresG.appendChild(el); wires.push({el, pts, t0, draw:true}); }
  }
  function pick(){
    if (!isHome()) return; lastPick = performance.now(); const all = poolNow(), off = stage.getBoundingClientRect(), co = g.canvas.getBoundingClientRect(), ox = co.left - off.left, oy = co.top - off.top, had = new Map(marks.map(m => [m.id, m])), out = [], n = BUDGET();
    const no = [...stage.querySelectorAll('.brand, .zoom, .riff-cv-bar, .riff-cv-menu, .riff-cv-when')].map(e => e.getBoundingClientRect()).filter(r => r.width).map(r => [r.left - off.left - 12, r.right - off.left + 12, r.top - off.top - 12, r.bottom - off.top + 12]);
    const order = had.size ? all.slice().sort((a, b) => RANK.get(b) + (had.has(b) ? 6 : 0) - RANK.get(a) - (had.has(a) ? 6 : 0)) : all;
    const close = g.view.dist < 1.75, crowd = [], near = (x, y) => out.some(o => Math.hypot(o.x - x, o.y - y) < GAP);
    let there = 0; for (const id of order){ const s = g.screenOf(VEC.get(id)); if (s.vis < .12) continue; const x = s.x + ox, y = s.y + oy; if (x < 14 || y < 14 || x > off.width - 14 || y > off.height - 14) continue; there++; if (out.length >= n || no.some(r => x > r[0] && x < r[1] && y > r[2] && y < r[3]) || near(x, y)) { if (close && s.vis >= .12) crowd.push({id, x, y}); continue; } out.push({id, x, y, dx:0, dy:0}); }
    for (const c of crowd){ if (out.length >= n) break; for (let i = 0; i < 14; i++){ const a = (i < 6 ? i*60 : (i - 6)*45 + 22)*D2R, q = i < 6 ? 40 : 74, x = c.x + Math.round(Math.cos(a)*q), y = c.y + Math.round(Math.sin(a)*q); if (x < 14 || y < 14 || x > off.width - 14 || y > off.height - 14 || no.some(r => x > r[0] && x < r[1] && y > r[2] && y < r[3]) || out.some(o => Math.hypot(o.x - x, o.y - y) < 34)) continue; out.push({id:c.id, x, y, dx:x - c.x, dy:y - c.y}); break; } }
    const want = new Set(out.map(o => o.id)), tag = marks.atlas; for (const m of marks) if (!want.has(m.id)){ if (m.id && !reduce){ m.el.classList.add('out'); m.el.tabIndex = -1; setTimeout(() => m.el.remove(), 180); } else m.el.remove(); if (held && held === m.id) hold(null); }
    marks = out.map(o => { const m = had.get(o.id) || pin(o.id); m.el.style.setProperty('--atlas', hueOf(o.id)); if (m.dx !== o.dx || m.dy !== o.dy){ m.dx = o.dx; m.dy = o.dy; m.x = NaN; } return m; }); marks.atlas = tag; tagsDue = true;
    const m = marks.length, line = !all.length ? say('Nothing here yet') : !there ? (settled ? say('None on this side. Spin the globe.') : '') : m >= there ? (there === 1 ? say('The only one in view') : say('All {n} in view', {n:there})) : close ? say('{n} of {total} in view. Narrow the years for more.', {n:m, total:there}) : say('{n} of {total} in view. Zoom in for more.', {n:m, total:there}); if (tally2.textContent !== line) tally2.textContent = line;
  }
  let was = '', rest = 0; setInterval(() => { if (!isHome()) return; const v = `${g.view.lat.toFixed(2)},${g.view.lon.toFixed(2)},${g.view.dist.toFixed(3)},${stage.clientWidth},${stage.clientHeight}`, now = performance.now(); if (v !== was){ was = v; rest = now + 300; if (now - lastPick > 320) pick(); } else if (rest && now > rest){ rest = marks.length || !pool.length ? 0 : now + 700; settled = true; pick(); } }, 110);

  function paint(){
    const home = isHome(); bar.hidden = when.hidden = !home; stage.classList.toggle('riff-cv-home', home); if (!home){ shut(); return; }
    const ks = [...kinds], names = ks.map(k => sayOf(KINDS[k].label)); whatName.textContent = !ks.length ? say('Everything') : ks.length < (phone.matches ? 2 : 3) ? ks.map(k => sayOf((ks.length > 1 || phone.matches) && SHORT[k] || KINDS[k].label)).join(' + ') : say('{n, plural, one {# kind} other {# kinds}}', {n:ks.length}); what.setAttribute('aria-label', ks.length ? say('What the globe shows: {kinds}', {kinds:commas(names)}) : say('What the globe shows: everything'));
    whatDots.textContent = ''; for (const k of ks.slice(0, 4)){ const d = mk('i'); d.style.background = HUE[k]; whatDots.appendChild(d); }
    const timed = EVENTS.filter(inTime); for (const [k, b] of rows){ b.setAttribute('aria-pressed', String(k ? kinds.has(k) : !ks.length)); b.lastChild.textContent = (k ? timed.filter(id => KOF.get(id).includes(k)).length : timed.length).toLocaleString('en-US'); }
    const bin = new Array(BINS).fill(0); for (const id of EVENTS) if (inKind(id)) bin[Math.min(BINS - 1, Math.floor(atYear((EV[id].years || [0])[0])*BINS))]++; const mx = Math.max(1, ...bin); bars.forEach((b, i) => { b.style.height = bin[i] ? Math.max(8, Math.pow(bin[i]/mx, .8)*100) + '%' : '0'; }); when.style.setProperty('--hue', ks.length === 1 ? HUE[ks[0]] : 'var(--fg)'); window_();
  }
  function window_(){
    win.style.left = lo*100 + '%'; win.style.right = (1 - hi)*100 + '%'; const a = yearAt(lo), b = yearAt(hi); span.textContent = !cut() ? say('All of time') : lo <= 0 ? say('Up to {year}', {year:sayYear(b)}) : hi >= 1 ? say('{year} to today', {year:sayYear(a)}) : say('{from} to {to}', {from:sayYear(a), to:sayYear(b)}); clear.hidden = !cut(); clockName.textContent = span.textContent; clock.setAttribute('aria-label', say('When: {years}', {years:span.textContent}));
    bars.forEach((x, i) => x.classList.toggle('off', (i + .5)/BINS < lo || (i + .5)/BINS > hi)); kl.setAttribute('aria-valuenow', a); kh.setAttribute('aria-valuenow', b); kl.setAttribute('aria-valuetext', sayYear(a)); kh.setAttribute('aria-valuetext', hi >= 1 ? say('today') : sayYear(b));
  }
  function refilter(){ paint(); pick(); render(); }
  function slid(done){ window_(); if (done){ refilter(); return; } if (performance.now() - lastPick > 70) pick(); }

  buildWeb = function(){ if (!web && g.globe){ web = new THREE.Group(); g.globe.add(web); } }; nearEvent = () => null;
  const marks0 = buildChainMarks, wires0 = chainWires, key0 = chainKey, shelf0 = shelf, sync0 = sync;
  buildChainMarks = function(){ if (!isHome()) return marks0(); for (const m of marks) m.el.remove(); marks = []; }; chainWires = function(){ held = null; if (!isHome()) wires0(); }; chainKey = function(){ if (isHome()) legendEl.hidden = true; else key0(); };
  shelf = function(){
    kindShown = null; shelf0(); for (const el of root.querySelectorAll('.riff-atlas-row')){ const a = ATLAS.get(el.dataset.id); if (a) el.style.setProperty('--atlas', HUE[a.kind] || HUE.built); }
    const chips = root.querySelector('.riff-atlas-chips'), list = root.querySelector('.riff-atlas-shelf.rows'), head = root.querySelector('.riff-atlas-head.shelf'), box = root.querySelector('.riff-chain-box'); if (chips) chips.remove(); if (!kinds.size && !cut()) return;
    let label = null, n = 0; const done = () => { if (label && !label.kept) label.el.remove(); };
    for (const el of [...list.children]){ if (el.tagName === 'H3'){ done(); label = {el, kept:0}; continue; } const a = ATLAS.get(el.dataset.id), ok = a && (!kinds.size || kinds.has(a.kind)) && a.stops.some(inTime); if (ok){ n++; if (label) label.kept++; } else el.remove(); } done();
    const names = [...kinds].map(k => sayOf(KINDS[k].label)); head.querySelector('.riff-atlas-title').textContent = names.length ? names.join(' + ') : say('Atlases');
    const y0 = sayYear(yearAt(lo)), y1 = sayYear(yearAt(hi)); head.querySelector('.riff-atlas-sub').textContent = !cut() ? say('{n, plural, one {# story} other {# stories}}.', {n}) : lo <= 0 ? say('{n, plural, one {# story} other {# stories}}, up to {year}.', {n, year:y1}) : hi >= 1 ? say('{n, plural, one {# story} other {# stories}}, {year} to today.', {n, year:y0}) : say('{n, plural, one {# story} other {# stories}}, {from} to {to}.', {n, from:y0, to:y1});
    if (kinds.size === 1) for (const h of list.querySelectorAll('h3')) h.remove(); root.prepend(head, list); if (box) list.after(box);
  };
  let homeView = null, wasHome = false; sync = function(){
    const from = {lat:g.view.lat, lon:g.view.lon, dist:g.view.dist}, first = !arrived, home = isHome(); if (!home && wasHome) homeView = from; if (home !== wasHome) marks.atlas = null; sync0(); paint();
    if (home) g.animateTo(first || !homeView ? {lat:22, lon:12, dist:4.95} : homeView, first ? 1 : 1100); wasHome = home; if (home) pick();
  };
  window.__canvas = {pick, get pins(){ return marks.map(m => m.id); }, set(k, a, b){ kinds.clear(); for (const x of k || []) kinds.add(x); lo = a == null ? 0 : atYear(a); hi = b == null ? 1 : atYear(b); refilter(); }, menu:v => { if (menu.hidden === v) what.click(); }, get state(){ return {kinds:[...kinds], lo, hi, span:span.textContent, tally:tally2.textContent, pool:poolNow().length}; }};

  {
  const RKEY = 'gce-riff-read', NEXTUP = window.READ_NEXT.make(D);
  const load = () => { try { const v = JSON.parse(localStorage.getItem(RKEY)); return Array.isArray(v) ? v : []; } catch (e){ return []; } }, keep = () => { try { localStorage.setItem(RKEY, JSON.stringify(read)); } catch (e){} };
  let read = load().filter(r => r && HOMES.has(r.id)), picks = [], far = false, passed = [], openedAt = 0, asked = '';
  hole = read.slice(-30).map(r => ({id:r.id, a:ATLAS.has(r.a) && ATLAS.get(r.a).stops.includes(r.id) ? r.a : HOMES.get(r.id)[0].id}));
  const narrowed = () => kinds.size > 0 || cut();

  function settle(){ const last = read[read.length - 1]; if (last && openedAt){ last.w = Math.max(last.w || 0, Math.min(1, Math.max(.2, (performance.now() - openedAt)/25000))); keep(); } openedAt = 0; }
  const visit0 = visit; visit = function(){
    visit0(); const id = on && atlas && at >= 0 ? atlas.stops[at] : null, last = read[read.length - 1];
    if (!id){ settle(); return; } if (last && last.id === id){ if (!openedAt) openedAt = performance.now(); return; }
    settle(); read = read.filter(r => r.id !== id); read.push({id, a:atlas.id, w:.2}); if (read.length > 120) read.shift(); passed = []; openedAt = performance.now(); keep();
  };
  window.addEventListener('pagehide', settle);
  const trailNow = () => read.map((r, i) => ({id:r.id, w:i === read.length - 1 && openedAt ? 1 : r.w || .2}));
  const holeBox0 = holeBox; holeBox = function(){ const b = holeBox0(); if (b){ const c = b.querySelector('.sum .linkbtn'); c.title = say('Forget what you have read. It is kept only on this device.'); c.addEventListener('click', () => { read = atlas ? read.slice(-1) : []; if (!atlas) hole = []; passed = []; keep(); sync(); }); } return b; };

  function why(id){
    const p = mk('p', 'riff-door-q'), back = read.slice(-24).reverse(), one = read.length === 1, nm = t => lib('b', null, (EV[t.id].wiki || EV[t.id].title).replace(/_/g, ' ').replace(/ \([^)]*\)$/, '')), yr = k => (EV[k].years || [0])[0];
    const between = (l, t) => (l.from === t.id && l.to === id) || (l.to === t.id && l.from === id);
    for (const t of back){ const l = LINKS.find(l => between(l, t)); if (l) return weave(p, say('From {event}: {why}', {event:slotAt(0), why:slotAt(1)}), nm(t), lib('span', null, l.why)); }
    for (const t of back){ const l = DOORS.find(l => between(l, t)); if (l) return weave(p, l.from === t.id ? say('Named in the article on {event}: “{quote}”', {event:slotAt(0), quote:slotAt(1)}) : say('Its article names {event}: “{quote}”', {event:slotAt(0), quote:slotAt(1)}), nm(t), lib('span', null, l.quote)); }
    const near = x => Math.exp(-x.mi/600)*.2 + Math.exp(-Math.abs(x.d)/40)*.2 + x.s, best = back.map(t => ({t, s:NEXTUP.likeness(t.id, id), mi:NEXTUP.miles(t.id, id), d:yr(id) - yr(t.id)})).sort((a, b) => near(b) - near(a))[0]; if (!best) return null;
    const n = Math.abs(best.d), words = NEXTUP.shared(best.t.id, id).slice(0, 2), story = HOMES.get(id).find(a => a.stops.includes(best.t.id));
    const by = best.mi < 400, same = best.mi < 15, distance = away(best.mi), event = slotAt(0), later = best.d > 0;
    weave(p, one ? (by ? (later ? (same ? say('{n, plural, one {# year later} other {# years later}}, in the same place.', {n}) : say('{n, plural, one {# year later} other {# years later}}, {distance} away.', {n, distance})) : (same ? say('{n, plural, =0 {The same year} one {# year earlier} other {# years earlier}}, in the same place.', {n}) : say('{n, plural, =0 {The same year} one {# year earlier} other {# years earlier}}, {distance} away.', {n, distance})))
        : later ? say('{n, plural, one {# year later} other {# years later}}.', {n}) : say('{n, plural, =0 {The same year} one {# year earlier} other {# years earlier}}.', {n}))
      : by ? (later ? (same ? say('{n, plural, one {# year after {event}} other {# years after {event}}}, in the same place.', {n, event}) : say('{n, plural, one {# year after {event}} other {# years after {event}}}, {distance} away.', {n, distance, event})) : (same ? say('{n, plural, =0 {The same year as {event}} one {# year before {event}} other {# years before {event}}}, in the same place.', {n, event}) : say('{n, plural, =0 {The same year as {event}} one {# year before {event}} other {# years before {event}}}, {distance} away.', {n, distance, event})))
        : later ? say('{n, plural, one {# year after {event}} other {# years after {event}}}.', {n, event}) : say('{n, plural, =0 {The same year as {event}} one {# year before {event}} other {# years before {event}}}.', {n, event}), nm(best.t));
    if (story) p.append(' ', told(mk('span'), [story.title], e => { e.textContent = say('Both are in the story {story}.', {story:T(story.title)}); })); else if (words.length) p.append(' ' + (words.length > 1 ? say('Both speak of “{a}” and “{b}”.', {a:words[0], b:words[1]}) : say('Both speak of “{a}”.', {a:words[0]}))); return p;
  }
  function starters(){ const had = new Set(), out = []; for (const id of EVENTS.filter(id => shows(id) && !passed.includes(id)).sort((a, b) => PROVED.get(b).length - PROVED.get(a).length)){ const k = KOF.get(id).find(k => !kinds.size || kinds.has(k)); if (had.has(k) && (!kinds.size || kinds.size > 3)) continue; had.add(k); out.push(id); if (out.length === 4) break; } return out; }
  function choose(){
    const key = [...kinds].sort().join() + lo.toFixed(4) + hi.toFixed(4); if (key !== asked){ asked = key; passed = []; }
    const ok = id => shows(id) && !passed.includes(id); picks = read.length ? NEXTUP.pick(trailNow(), 4, {keep:ok}).map(p => p.id) : starters(); if (!picks.length && passed.length){ passed = []; choose(); return; }
    far = read.length > 0 && !picks.length; if (far) picks = starters(); lift();
  }
  drift = function(e, used){ return NEXTUP.pick(trailNow(), 2, {keep:id => !used.has(id) && id !== e.id && !atlas.stops.includes(id)}).map(p => ({id:p.id, note:'.'})); };

  const LIFT = 1e4; let raised = []; function lift(){ for (const [id, n] of raised) RANK.set(id, RANK.get(id) - n); raised = picks.map(id => [id, LIFT]); if (read.length) raised.push([read[read.length - 1].id, LIFT/2]); for (const [id, n] of raised) RANK.set(id, RANK.get(id) + n); seen = null; }
  const CLOSE = 1.45, SPOT = 25;
  const spot = id => g.view.dist > CLOSE ? [id] : EVENTS.filter(k => k === id || (shows(k) && NEXTUP.miles(id, k) < SPOT));
  const pick0 = pick; pick = function(){
    pick0(); if (!isHome()) return; const been = new Set(read.map(r => r.id)), some = read.length > 0 && !far;
    for (const m of marks){ const n = spot(m.id).length - 1, tag = m.el.querySelector('.riff-atlas-tag'), c = tag.querySelector('.more'), t = n ? `+${n}` : ''; m.el.classList.toggle('riff-rd-been', been.has(m.id)); m.el.classList.toggle('riff-rd-next', picks.includes(m.id));
      { const event = T(EV[m.id].title), when = dayText(EV[m.id].when), next = picks.includes(m.id);
        m.el.setAttribute('aria-label', !next ? (n ? say('{event}, {when}, and {n} more here', {event, when, n}) : `${event}, ${when}`) : some ? (n ? say('Read next: {event}, {when}, and {n} more here', {event, when, n}) : say('Read next: {event}, {when}', {event, when})) : n ? say('Start here: {event}, {when}, and {n} more here', {event, when, n}) : say('Start here: {event}, {when}', {event, when})); }
      if ((c ? c.textContent : '') !== t){ if (c) c.remove(); if (t) tag.append(mk('span', 'more', t)); m.tw = 0; tagsDue = true; } }
  };
  layer.addEventListener('click', e => { const el = e.target.closest('.riff-cv-pin'), m = el && marks.find(m => m.el === el), ids = m ? spot(m.id) : []; if (ids.length < 2) return; e.stopPropagation(); e.preventDefault(); const r = el.getBoundingClientRect(); ask(ids, r.left, r.top, el); }, true);
  const pile = mk('div', 'riff-rd-pile riff-ui'); pile.hidden = true; pile.setAttribute('role', 'dialog'); pile.tabIndex = -1; stage.appendChild(pile); let pileFrom = null, askedBy = null;
  for (const t of ['wheel', 'pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchmove', 'click', 'dblclick']) pile.addEventListener(t, e => e.stopPropagation(), {passive:true});
  function shutPile(back){ if (pile.hidden) return; pile.hidden = true; pileFrom = null; if (back && askedBy && askedBy.isConnected) askedBy.focus({preventScroll:true}); }
  let asking = null;
  function ask(ids, cx, cy, by, again){
    askedBy = by; asking = [ids, cx, cy, by]; const o = stage.getBoundingClientRect(), hd = mk('p', 'hd', say('{n, plural, one {# event} other {# events}} here', {n:ids.length})), x = btn('x', '\u00d7'); x.setAttribute('aria-label', say('Close')); x.dataset.hover = 'tone'; x.addEventListener('click', () => shutPile(true)); pile.textContent = '';
    const top = mk('div', 'top'); top.append(hd, x); const ul = mk('ul'); pile.setAttribute('aria-label', hd.textContent); const been = new Set(read.map(r => r.id));
    for (const id of ids.sort((a, b) => (EV[a].years || [0])[0] - (EV[b].years || [0])[0])){ const li = mk('li'), b = btn('row'); b.dataset.hover = 'tone'; b.style.setProperty('--hue', hueOf(id)); const m = mk('span', 'main'); m.append(lib('b', null, EV[id].title), been.has(id) ? told(mk('span'), [toSay(EV[id].when)], e => { e.textContent = say('{when} · read', {when:dayText(EV[id].when)}); }) : day('span', null, EV[id].when)); b.append(mk('i', been.has(id) ? 'been' : ''), m); b.addEventListener('click', () => openEvent(id)); li.appendChild(b); ul.appendChild(li); }
    pile.append(top, ul); pile.hidden = false; tip.hidden = true; const w = pile.offsetWidth, h = pile.offsetHeight, X = Math.max(12, Math.min(o.width - w - 12, cx - o.left + 14)), Y = Math.max(12, Math.min(o.height - h - 12, cy - o.top - 20)); pile.style.transform = `translate3d(${Math.round(X)}px,${Math.round(Y)}px,0)`; if (again) return; pileFrom = {lat:g.view.lat, lon:g.view.lon, dist:g.view.dist}; pile.focus({preventScroll:true});
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pile.hidden){ e.stopPropagation(); shutPile(true); } }, true);
  document.addEventListener('pointerdown', e => { if (!pile.hidden && !pile.contains(e.target) && !inTongue(e.target)) shutPile(); }, true);
  REDO.push(() => { if (pile.hidden) return; const ul = pile.querySelector('ul'), y = ul.scrollTop, all = [...pile.querySelectorAll('button')], i = all.indexOf(document.activeElement), own = document.activeElement === pile; ask(...asking, true); pile.querySelector('ul').scrollTop = y; const to = own ? pile : pile.querySelectorAll('button')[i]; if (to) to.focus({preventScroll:true}); });
  setInterval(() => { if (pileFrom && (Math.abs(pileFrom.lat - g.view.lat) + Math.abs(pileFrom.lon - g.view.lon) > .5 || Math.abs(pileFrom.dist - g.view.dist) > .05)) shutPile(); }, 250);

  function nextBox(){
    const box = mk('section', 'riff-rd-next-box'), some = read.length > 0 && !far; box.setAttribute('aria-label', some ? say('Read next') : say('Start here'));
    box.append(mk('h2', 'riff-atlas-h', some ? say('Read next') : far ? say('Somewhere new') : say('Pick a place on the map')), mk('p', 'riff-atlas-sub', some ? (narrowed() ? say('Picked from {n, plural, one {the event} other {the # events}} you have read, within what you chose.', {n:read.length}) : say('Picked from {n, plural, one {the event} other {the # events}} you have read.', {n:read.length})) : far ? say('Nothing you chose is close to what you have read, so here is a fresh start.') : say('Click any city, river, range or country on the map and see everything that happened there. To see stories on the map, pick a topic in the menu.')));
    if (!some && !far) box.appendChild(mk('h3', 'label', say('Good places to start')));
    const list = mk('div', 'riff-atlas-threads'); for (const id of picks){ const e = EV[id], b = btn('riff-atlas-thread'); b.dataset.hover = 'float'; b.style.setProperty('--other', hueOf(id)); const m = mk('span', 'main'); m.append(lib('span', 'nm', e.title), dayAt('wh', e.when, e.place)); b.append(mk('span', 'dot'), m, mk('span', 'go', AHEAD())); b.addEventListener('click', () => openEvent(id)); list.appendChild(b); const w = some ? why(id) : null; if (w) list.appendChild(w);
      for (const [ev, v] of [['pointerenter', true], ['pointerleave', false], ['focus', true], ['blur', false]]) b.addEventListener(ev, () => { const p = marks.find(m => m.id === id); if (p) p.el.classList.toggle('lit', v); }); }
    box.appendChild(list); const acts = mk('div', 'riff-atlas-acts'), other = btn('riff-atlas-step', say('Show me others')); other.dataset.hover = 'float'; other.addEventListener('click', () => { passed.push(...picks); scrollKeep = true; render(); }); acts.appendChild(other); box.appendChild(acts);
    const been = holeBox(); if (been) box.appendChild(been); return box;
  }
  const shelfC = shelf, stopC = stop, contentsC = contents, syncC = sync;
  shelf = function(){
    choose(); shelfC(); const chain = root.querySelector('.riff-chain-box'); if (chain) chain.classList.add('second'); if (picks.length && (read.length || !narrowed())) root.prepend(nextBox()); pick();
  };
  stop = function(){
    stopC(); const trail = root.querySelector('.riff-atlas-trail'), b = btn('riff-back riff-rd-home', BEHIND() + say('Map')); b.dataset.hover = 'float'; b.addEventListener('click', toMap); trail.prepend(b);
    for (const h of root.querySelectorAll('.riff-atlas-threads > h3.label')) if (h.dataset.part === 'wander'){ h.textContent = say('Because of what you have read'); let n = h.nextElementSibling; while (n && n.classList.contains('riff-atlas-thread')){ const id = n.dataset.id, q = n.nextElementSibling, w = id && why(id); if (w && q) q.replaceWith(w); n = w ? w.nextElementSibling : null; } }
  };
  contents = function(){ contentsC(); const b = root.querySelector('.riff-back'); if (b && !walking) b.textContent = BEHIND() + say('Map'); };
  let left = null; sync = function(){
    shutPile(); const now = isHome(), from = now ? left : null; syncC(); if (from) g.animateTo({lat:Math.max(-40, Math.min(40, EV[from].lat)), lon:EV[from].lon, dist:Math.max(3.2, Math.min(4.95, homeView ? homeView.dist : 4.95))}, 1100); left = on && atlas && at >= 0 ? atlas.stops[at] : now ? null : left;
  };
  window.__reads = {get read(){ return read; }, get picks(){ return picks; }, why:id => { const w = why(id); return w && w.textContent; }, spot, setRead(ids){ read = ids.map(id => ({id, a:HOMES.get(id)[0].id, w:1})); hole = read.map(r => ({id:r.id, a:r.a})); keep(); sync(); }, open:openEvent, EV, EVENTS, HOMES, NEXTUP};
  }

  {
  const MAPS = window.STORY_MAPS || {}, OFF = new THREE.Vector3(), ARC = 700, WIDE = 1.1, MAXTIES = 8, FILL = 4;
  let face = 'own', timers = [], toldAtlas = null;
  const says = (el, words, at) => { always(() => { if (at) el.setAttribute(at, words()); else el.textContent = words(); }); return el; };
  const cur = () => on && atlas && at >= 0 && view === 'globe' ? EV[atlas.stops[at]] : null, stopRun = () => { timers.forEach(clearTimeout); timers = []; }, later = (ms, fn) => { if (reduce) fn(); else timers.push(setTimeout(fn, ms)); };
  const drawnFor = e => LAYERS.filter(l => l.style !== 'region' && l.stop === e.id && l.atlas === atlas.id);
  const pathOf = e => MAPS[e.id] || (e.from ? {shape:'route', steps:[{name:e.from.name, lat:e.from.lat, lon:e.from.lon}, {name:'', lat:e.lat, lon:e.lon, here:true}]} : null);
  const earns = e => !!pathOf(e) || drawnFor(e).length > 0;

  TIE.wiki = {get verb(){ return say('links to'); }, get out(){ return say('Its Wikipedia article links to'); }, get inn(){ return say('Wikipedia articles that link here'); }, get key(){ return say('Linked on Wikipedia'); }}; Object.defineProperty(VERB, 'wiki', {enumerable:true, get:() => [say('links to'), say('is linked from')]});
  function cast(e){
    const out = [], had = new Set([e.id]), add = (id, l) => { if (had.has(id) || !HOMES.has(id) || out.length >= MAXTIES) return; had.add(id); out.push({id, how:'proven', l}); };
    for (const l of LINKS) if (l.from === e.id) add(l.to, l); for (const l of LINKS) if (l.to === e.id) add(l.from, l); return out;
  }
  let onStage = [], nearby = [];

  const bOwn = says(btn(), () => say('This event')), bTies = says(btn(), () => say('Connections')); for (const [b, f] of [[bOwn, 'own'], [bTies, 'ties']]){ b.setAttribute('role', 'tab'); b.dataset.hover = 'tone'; b.addEventListener('click', () => { face = f; view = 'globe'; scrollKeep = true; sync(); }); } vGlobe.parentNode.prepend(bOwn, bTies);
  const buildBoard0 = buildBoard; buildBoard = function(){ buildBoard0(); const one = !!atlas && at >= 0; bOwn.hidden = bTies.hidden = !one; vGlobe.hidden = one; vFlow.hidden = !D.linksFull; for (const [b, f] of [[bOwn, 'own'], [bTies, 'ties']]) b.setAttribute('aria-selected', String(view === 'globe' && face === f)); };

  const show = (m, v) => { if (!m.v0){ m.v0 = m.v; m.dx0 = m.dx; m.dy0 = m.dy; } m.v = v ? m.v0 : OFF; m.x = NaN; };
  const line = (cls, pts, start, slow) => { if (!pts.length) return null; const el = document.createElementNS(NS, 'path'); el.setAttribute('class', cls); wiresG.appendChild(el); wires.push({el, pts, t0:performance.now() + start - ARC, draw:true, slow}); return el; };
  window.__wires = () => wires;
  const date = t => { yearEl.hidden = !t; if (yearEl.textContent === t) return; yearEl.textContent = t; yearEl.classList.toggle('long', t.length > 8); yearEl.classList.toggle('mid', t.length > 4 && t.length <= 8); yearEl.classList.remove('in'); void yearEl.offsetWidth; yearEl.classList.add('in'); };
  function place(s, i, color, ms, text, click){
    const el = btn('riff-atlas-mark ghost named riff-st-in'); el.style.setProperty('--other', color); el.append(mk('span', 'n', ''), mk('span', 'riff-atlas-tag', text)); el.setAttribute('aria-label', text); el.classList.add('behind'); if (click){ el.dataset.hover = 'float'; el.addEventListener('click', click); } layer.appendChild(el);
    const m = {el, v:OFF, v0:vec(s.lat, s.lon), x:NaN, y:NaN, shown:null}; ghosts.push(m); later(ms, () => { m.v = m.v0; m.tw = 0; tagsDue = true; }); return m;
  }
  function drawOwn(e){
    const p = pathOf(e), wide = p && spanOf(p.steps) > WIDE, T = wide && p.shape === 'route' ? 1000 : 700;
    for (const l of drawnFor(e)){ const pts = []; for (let i = 0; i < l.path.length - 1; i++) pts.push(...arcPoints({lat:l.path[i][0], lon:l.path[i][1]}, {lat:l.path[i + 1][0], lon:l.path[i + 1][1]}, 10)); for (const part of ['under ', '']) line('riff-atlas-plate ' + part + l.style, pts, 500, true); }
    if (!p) return; const dated = p.steps.some(s => s.when), gap = p.steps.length > 5 ? 850 : 1100;
    p.steps.forEach((s, i) => {
      const ms = T + i*gap, here = s.here || (Math.abs(s.lat - e.lat) < .05 && Math.abs(s.lon - e.lon) < .05);
      if (i && p.shape === 'route') for (const part of ['under ', '']) line('riff-atlas-plate ' + part + 'route', arcPoints(p.steps[i - 1], s, 40), T + (i - 1)*gap, p.steps.length === 2);
      if (!here) place(s, i, atlas.color, p.shape === 'route' && i ? ms - 200 : ms, sayWhen(s));
      if (dated && s.when) later(ms, () => date(s.when.replace(/^.*?(\d{4})$/, '$1')));
    });
  }
  function drawTies(e){
    onStage.forEach((c, i) => {
      const t = EV[c.id], home = homeOf(c.id, atlas), out = c.l.from === e.id, ms = 300 + i*220, el = line('riff-atlas-wire cross', out ? arcPoints(e, t, 48) : arcPoints(t, e, 48), ms); if (el) el.style.setProperty('--other', home.color);
      const m = place(t, i, home.color, out && el ? ms + 700 : ms, t.title, () => open(home.id, home.stops.indexOf(c.id))); m.words = () => m.el.setAttribute('aria-label', say('Linked on Wikipedia: {title}', {title:t.title})); m.words();
    });
    nearby = []; if (onStage.length < FILL) linkedPlaces(e).then(ps => { if (cur() !== e || face !== 'ties' || art) return; nearby = ps.slice(0, MAXTIES - onStage.length); if (!nearby.length) return;
      nearby.forEach((s, i) => { const el = line('riff-atlas-wire cross', arcPoints(e, s, 48), i*180); if (el) el.style.setProperty('--other', 'var(--fg)'); place(s, i, 'var(--fg)', i*180 + 700, s.name, () => read(s.t)).el.classList.add('wk-spot'); }); legendBox(); fly(); });
  }
  function tell(){
    const st = stopsOf(atlas), order = st.map((e, i) => i).sort((a, b) => (st[a].years || [0])[0] - (st[b].years || [0])[0]), gap = Math.max(170, Math.min(420, 5600/order.length)), T = 1100, when = new Map(order.map((i, n) => [st[i].id, T + n*gap])), end = T + order.length*gap; let last = null;
    for (const m of marks) show(m, false); for (const gh of ghosts) show(gh, false);
    order.forEach((i, n) => later(T + n*gap, () => { const m = marks[i]; show(m, true); m.el.classList.add('riff-st-in', 'riff-st-say'); if (last) last.el.classList.remove('riff-st-say'); last = m; tagsDue = true; date(yearText(st[i])); }));
    later(end + 700, () => { if (last) last.el.classList.remove('riff-st-say'); for (const gh of ghosts) show(gh, true); date(atlas.span); tagsDue = true; });
    for (const w of wires) if (w.link){ const a = when.get(w.link.from), b = when.get(w.link.to); w.draw = true; w.t0 = performance.now() + (a != null && b != null ? Math.max(a, b) : end + 500) - ARC; }
  }
  const sayWhen = s => !s.when ? s.name : `${s.name}, ${g.stage.clientWidth < 480 ? s.when.replace(/^.*?(\d{4})$/, '$1') : s.when}`;
  function sayPlace(){ marks.forEach((m, i) => { const tg = m.el.querySelector('.riff-atlas-tag'); if (!tg) return; if (m.name0 == null) m.name0 = tg.textContent;
    const e = i === at && face === 'own' ? cur() : null, M = e && MAPS[e.id], s = M && M.steps.find(s => Math.abs(s.lat - e.lat) < .05 && Math.abs(s.lon - e.lon) < .05), t = s ? sayWhen(s) : m.name0; if (tg.textContent !== t){ tg.textContent = t; m.tw = 0; tagsDue = true; } }); }
  const setWires0 = setWires; setWires = function(){
    stopRun(); sayPlace(); const e = cur(); for (const m of marks){ m.el.classList.remove('riff-st-say'); if (m.v0){ m.v = m.v0; m.dx = m.dx0; m.dy = m.dy0; m.x = NaN; } }
    if (!e){ setWires0(); if (on && atlas && at < 0 && view === 'globe'){ tagLinks(); if (toldAtlas !== atlas.id){ toldAtlas = atlas.id; if (!reduce) tell(); } } else if (!atlas) toldAtlas = null; return; }
    toldAtlas = atlas.id; wiresG.textContent = ''; for (const gh of ghosts) gh.el.remove(); wires = []; ghosts = []; arc = null; arcEl.setAttribute('d', ''); fromDot.hidden = true;
    marks.forEach((m, i) => { show(m, i === at); if (i === at) m.dx = m.dy = 0; }); onStage = face === 'ties' ? cast(e) : []; legendBox(); if (face === 'ties') drawTies(e); else drawOwn(e);
  };
  function tagLinks(){ const ls = LINKS.filter(l => (atlas.stops.includes(l.from) || atlas.stops.includes(l.to)) && arcPoints(EV[l.from], EV[l.to], 2).length); let k = 0; for (const w of wires) if (w.el.classList.contains('riff-atlas-wire')) w.link = ls[k++]; }

  const legend0 = legendBox; legendBox = function(){
    legend0(); const e = cur(); if (!e || !keyOpen || legendEl.hidden) return; const row = (cls, text) => { const r = mk('div', 'row in'); r.append(mk('i', cls), mk('span', 't', text)); legendEl.appendChild(r); };
    for (const r of [...legendEl.querySelectorAll('.row')]) if (r.querySelector('i.wire, i.hunch, i.hole, i.trail') || (face === 'ties' && r.querySelector('i.dotted, i.route'))) r.remove();
    if (face === 'ties'){ if (onStage.length || nearby.length) row('wire', say('Linked on Wikipedia')); }
    else { const p = pathOf(e); if (p) row(p.shape === 'route' ? 'route' : 'riff-st-dot', p.shape !== 'route' ? say('Where it reached, in order') : p.steps.length > 2 ? say('The way it went, straight from place to place') : say('Where it came from')); }
  };

  const unit = s => vec(s.lat, s.lon), angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, unit(a).dot(unit(b))))), spanOf = st => { let w = 0; for (const a of st) for (const b of st) w = Math.max(w, angle(a, b)); return w; };
  const hold = (st, near) => { const c = new THREE.Vector3(); st.forEach(s => c.add(unit(s))); c.normalize(); const w = Math.max(...st.map(s => Math.acos(Math.max(-1, Math.min(1, c.dot(unit(s))))))); return {lat:Math.max(-58, Math.min(58, Math.asin(c.y)*R2D)), lon:Math.atan2(-c.z, c.x)*R2D, dist:Math.max(near, Math.min(6, 1.25 + w*4.6*(g.stage.clientHeight < 480 ? 1.6 : 1)))}; };
  const fly0 = fly; fly = function(){
    const e = cur(); if (!e){ fly0(); return; }
    if (face === 'ties'){ g.animateTo(clearAim(around(e, onStage.map(c => EV[c.id]).concat(nearby), 2)), 1300); return; }
    const p = pathOf(e), ls = drawnFor(e), pts = p ? p.steps.concat([e]) : ls.length ? ls.flatMap(l => l.path.map(q => ({lat:q[0], lon:q[1]}))).concat([e]) : null;
    if (!pts){ g.animateTo(clearAim({lat:e.lat, lon:e.lon, dist:Math.min(e.dist || 2.4, 2)}), 1300); return; }
    if (p && p.shape === 'route' && p.steps.length === 2 && spanOf(p.steps) > WIDE && !reduce){
      const a = p.steps[0], far = 3.4; g.animateTo({lat:a.lat, lon:a.lon, dist:far}, 950); later(1050, () => g.animateTo({lat:e.lat, lon:e.lon, dist:far}, 2100)); return; }
    g.animateTo(clearAim(hold(pts, 1.35)), 1300);
  };

  const years = mk('div', 'riff-st-years'), eras = mk('div', 'riff-st-eras'), ERAS = [[() => say('Before 500'), null, 500], [() => say('500 to 1500'), 500, 1500], [() => say('1500 to 1800'), 1500, 1800], [() => say('1800s'), 1800, 1900], [() => say('1900s'), 1900, 2000], [() => say('2000s'), 2000, null]]; let chose = false;
  eras.setAttribute('role', 'group'); says(eras, () => say('Pick an age'), 'aria-label'); years.append(eras, when); menu.appendChild(years); clock.remove();
  for (const [name, a, b] of ERAS){ const c = says(btn(), name); c.dataset.hover = 'tone'; const p = a == null ? 0 : atYear(a), q = b == null ? 1 : atYear(b); c.era = [p, q]; c.addEventListener('click', () => { if (lo === p && hi === q){ lo = 0; hi = 1; } else { lo = p; hi = q; } slid(true); }); eras.appendChild(c); }
  const withYears = what => !cut() ? what : lo <= 0 ? say('{what}, up to {year}', {what, year:sayYear(yearAt(hi))}) : hi >= 1 ? say('{what}, {year} to today', {what, year:sayYear(yearAt(lo))}) : say('{what}, {from} to {to}', {what, from:sayYear(yearAt(lo)), to:sayYear(yearAt(hi))});
  const PLACES = {town:['Towns and regions', '#33567d'], nature:['Nature', '#5d7f22'], old:['Castles and old houses', '#8f5a2a'], faith:['Churches and temples', '#b0851f'], travel:['Stations and roads', '#5a55a8'], learn:['Schools and museums', '#157f86'], play:['Sports and shows', '#c04f7c'], work:['Shops and offices', '#7b6a58'], other:['Everything else', '#6d7680']};
  const wikiN = k => { const A = window.__dots && window.__dots.about, q = A && A.kinds[k]; if (!q) return 0; if (!cut() || PLACES[k]) return q.n; const a = lo <= 0 ? -1e9 : yearAt(lo), b = hi >= 1 ? 1e9 : yearAt(hi); return q.years.reduce((n, [y, c]) => n + (y >= a && y <= b ? c : 0), 0); }, num = n => n.toLocaleString([document.documentElement.lang || 'en-US', 'en-US']), topics = () => [...kinds].filter(k => !PLACES[k]);
  const TOPICS = [...rows.keys()].filter(k => k && k in KINDS), everyTopic = () => TOPICS.every(k => kinds.has(k)), ART = window.STORY_ART || {}, ownOnly = k => EVENTS.filter(id => { if (!inTime(id) || (k && !KOF.get(id).includes(k))) return false; const a = ART[id]; return !a || (k ? a[0] !== k : false) || (cut() && !(a[1] && (lo <= 0 || a[1] >= yearAt(lo)) && (hi >= 1 || a[1] <= yearAt(hi)))); }).length, storyN = k => k ? wikiN(k) + ownOnly(k) : TOPICS.reduce((n, t) => n + wikiN(t), 0) + ownOnly('');
  const everything = () => window.__dots && window.__dots.about ? window.__dots.about.articles + EVENTS.filter(id => !ART[id] && !(window.STORY_ELSE || []).includes(id)).length : 0;
  const pHead = btn('row wk-places'), pBox = mk('div', 'wk-places-box'); pHead.dataset.hover = 'tone'; pHead.append(says(mk('span', 'nm'), () => say('Places')), mk('span', 'ct'), mk('i', 'chev')); pBox.id = 'wk-places-box'; pBox.hidden = true; pHead.setAttribute('aria-controls', pBox.id); pHead.setAttribute('aria-expanded', 'false');
  const sHead = btn('row wk-places'), sBox = mk('div', 'wk-places-box'); sHead.dataset.hover = 'tone'; sHead.append(says(mk('span', 'nm'), () => say('Stories')), mk('span', 'ct'), mk('i', 'chev')); sBox.id = 'wk-stories-box'; sHead.setAttribute('aria-controls', sBox.id); for (const h of [sHead, pHead]) h.firstChild.after(mk('span', 'dots'));
  const fold = (which, save) => { for (const [h, b, k] of [[sHead, sBox, 's'], [pHead, pBox, 'p']]){ b.hidden = k !== which; h.setAttribute('aria-expanded', String(k === which)); } if (save) menu.scrollTop = 0; }; sHead.addEventListener('click', () => fold(sBox.hidden ? 's' : '', true)); pHead.addEventListener('click', () => fold(pBox.hidden ? 'p' : '', true));
  for (const [k, [label, hue]] of Object.entries(PLACES)){ Object.defineProperty(KINDS, k, {value:{label, types:{}}, enumerable:false}); HUE[k] = hue; const b = btn('row'); b.dataset.hover = 'tone'; b.style.setProperty('--hue', hue); b.append(mk('i', 'dot'), says(mk('span', 'nm'), () => sayOf(label)), mk('span', 'ct')); b.addEventListener('click', () => { if (kinds.has(k)) kinds.delete(k); else kinds.add(k); refilter(); }); rows.set(k, b); pBox.appendChild(b); }
  years.before(sHead, sBox, pHead, pBox); for (const [k, b] of rows) if (!PLACES[k]) sBox.append(b); sBox.append(years); fold('s'); { const old = rows.get(''), b = btn('row'); b.dataset.hover = 'tone'; b.append(mk('i', 'dot all'), says(mk('span', 'nm'), () => say('All stories')), mk('span', 'ct')); b.addEventListener('click', () => { const off = everyTopic(); for (const k of TOPICS) if (off) kinds.delete(k); else kinds.add(k); refilter(); }); old.replaceWith(b); rows.set('', b); }
  const wipe = says(btn('row wk-clear'), () => say('Clear the map')); wipe.dataset.hover = 'tone'; wipe.hidden = true; wipe.addEventListener('click', () => { kinds.clear(); lo = 0; hi = 1; refilter(); }); pBox.after(wipe);
  window.__picked = () => { const c = cut(); return {kinds:[...kinds], from:!c || lo <= 0 ? null : yearAt(lo), to:!c || hi >= 1 ? null : yearAt(hi), cut:c, place:k => !!PLACES[k], hue:k => HUE[k]}; };
  const paint0 = paint; paint = function(){ const ts = topics(); if (!ts.length && cut()){ lo = 0; hi = 1; } paint0(); years.hidden = !kinds.size; if (!isHome()) return; const whole = everyTopic(), pl = kinds.size - ts.length;
    if (!kinds.size) whatName.textContent = say('Stories and places'); else whatName.textContent = withYears(!whole ? whatName.textContent : !pl ? say('All stories') : pl === 1 ? say('All stories + {place}', {place:sayOf(PLACES[[...kinds].find(k => PLACES[k])][0])}) : say('All stories + {n, plural, one {# kind of place} other {# kinds of place}}', {n:pl}));
    what.setAttribute('aria-label', kinds.size ? say('On the map: {what}', {what:whatName.textContent}) : say('Choose what shows on the map')); rows.get('').setAttribute('aria-pressed', String(whole)); wipe.hidden = !kinds.size; years.hidden = !ts.length; let all = 0; for (const [k, b] of rows) if (k){ const n = wikiN(k); if (n && PLACES[k]) all += n; if (n || PLACES[k]) b.lastChild.textContent = num(PLACES[k] ? n : storyN(k)); } rows.get('').lastChild.textContent = num(storyN('')); pHead.querySelector('.ct').textContent = all ? num(all) : ''; sHead.querySelector('.ct').textContent = num(storyN('')); for (const [h, l] of [[sHead, ts], [pHead, [...kinds].filter(k => PLACES[k])]]){ const d = h.querySelector('.dots'); d.textContent = ''; for (const k of l.slice(0, 5)){ const i = mk('i'); i.style.background = HUE[k]; d.append(i); } }
    if (ts.length && window.__dots && window.__dots.about){ const bin = new Array(BINS).fill(0); for (const k of ts) for (const [y, c] of (window.__dots.about.kinds[k] || {years:[]}).years) if (y >= -3000) bin[Math.min(BINS - 1, Math.floor(atYear(y)*BINS))] += c; const mx = Math.max(1, ...bin); bars.forEach((b, i) => { b.style.height = bin[i] ? Math.max(8, Math.pow(bin[i]/mx, .6)*100) + '%' : '0'; }); } };
  addEventListener('atlobe-dots', () => { if (isHome()){ paint(); if (!stage.classList.contains('riff-wk-on')) render(); } });
  const shelf1 = shelf; let inView = null; shelf = function(){ shelf1(); inView = null; if (!isHome() || !kinds.size) return; const ts = topics(), wiki = [...kinds].reduce((n, k) => n + wikiN(k), 0), sub = root.querySelector('.riff-atlas-head.shelf .riff-atlas-sub'); if (!sub || !wiki) return; if (ts.length === TOPICS.length) root.querySelector('.riff-atlas-head.shelf .riff-atlas-title').textContent = say('All stories'); const big = ts.length === 1 ? storyN(ts[0]) : ts.length === TOPICS.length ? storyN('') : 0, list0 = root.querySelectorAll('.riff-atlas-shelf.rows .riff-atlas-row').length; 
    sub.textContent = !ts.length ? say('{n, plural, one {# Wikipedia article} other {# Wikipedia articles}}, as dots. Click one to read it, or zoom in for more.', {n:wiki}) : say('{stories}. Small dots are Wikipedia articles, big ones are ours. Click any to read it.', {stories:withYears(big ? say('{n, plural, one {# story} other {# stories}}', {n:big}) : say('Stories'))}) + (list0 ? ' ' + say('{n, plural, =1 {One atlas goes deeper:} one {# atlas goes deeper:} other {# atlases go deeper:}}', {n:list0}) : ''); if (ts.length) return;
    const head = root.querySelector('.riff-atlas-head.shelf'), list = root.querySelector('.riff-atlas-shelf.rows'); inView = mk('div', 'wk-view'); head.after(inView); if (list && !list.children.length) list.remove(); viewed = ''; listView(); };
  let viewed = ''; function listView(){ if (!inView || !inView.isConnected || !window.__dots) return; const l = window.__dots.named().sort((a, b) => b.n - a.n).slice(0, 14), k = l.map(d => d.t).join('|'); if (k === viewed) return; viewed = k; inView.textContent = ''; if (!l.length) return; inView.append(mk('p', 'wk-view-h', say('In view, longest articles first'))); for (const d of l){ const b = btn('wk-view-row'); b.dataset.hover = 'tone'; const i = mk('i'); i.style.background = HUE[d.k]; b.append(i, mk('span', null, d.t)); b.addEventListener('click', () => window.__article.read(d.t)); inView.append(b); } } setInterval(listView, 700);
  const window0 = window_; window_ = function(){ window0(); for (const c of eras.children) c.setAttribute('aria-pressed', String(c.era[0] === lo && c.era[1] === hi)); };
  for (const b of rows.values()) b.addEventListener('click', () => { const first = !chose && !years.hidden; if (!years.hidden) chose = true; paint(); if (first && menu.scrollHeight > menu.clientHeight) menu.scrollTop = years.offsetTop - 6; });

  { const L = window.__lang, zoom = stage.querySelector('.zoom'), svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, touch = matchMedia('(pointer:coarse)');
  const open3 = btn('riff-lang-btn'), pop = own(mk('div', 'riff-pop riff-lang riff-ui')), box = mk('input'), ul = mk('ul'), none = mk('p', 'none'), said = mk('p', 'said');
  open3.innerHTML = svg('M2.5 5.5h11M8 3v2.5M11.5 5.5C10.5 9.8 7 13 3 14.5M4.8 8.5c1.2 2.6 3.4 4.7 6.2 6M11.5 21l4.75-11L21 21M13.2 17h6.1'); for (const at of ['title', 'aria-label']) says(open3, () => say('Language'), at); open3.setAttribute('aria-haspopup', 'dialog'); open3.setAttribute('aria-expanded', 'false'); zoom.append(open3);
  pop.hidden = true; pop.setAttribute('role', 'dialog'); says(pop, () => say('Language'), 'aria-label'); ul.id = 'riff-lang-list'; ul.tabIndex = -1; ul.setAttribute('role', 'listbox'); says(ul, () => say('Languages'), 'aria-label'); said.setAttribute('role', 'status'); none.hidden = true;
  Object.assign(box, {type:'text', autocomplete:'off', spellcheck:false}); for (const at of ['placeholder', 'aria-label']) says(box, () => say('Find a language'), at); for (const [k, v] of Object.entries({role:'combobox', 'aria-expanded':'true', 'aria-controls':ul.id, 'aria-autocomplete':'list', autocapitalize:'off'})) box.setAttribute(k, v); pop.append(box, ul, none, said);

  const inWords = tag => { try { return new Intl.DisplayNames(tag, {type:'language'}); } catch (e){ return null; } }, english = inWords('en'), nameIn = (d, code) => { try { const n = d && d.of(code); return n && !/^[a-z]{2,3}$/.test(n) ? n : ''; } catch (e){ return ''; } };
  const big = l => { if (l.code === 'ka' || l.code === 'tok') return l.name; const [a] = l.name; return a.toLocaleUpperCase(l.code) + l.name.slice(a.length); };
  const flat = t => t.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[ıøłđßæ’'ʻ]/g, c => ({ı:'i', ø:'o', ł:'l', đ:'d', ß:'ss', æ:'ae'})[c] || ''), ALSO = {'zh-Hans':'zh chinese mandarin simplified 中文', 'zh-Hant':'zh chinese cantonese taiwan traditional 中文', fa:'farsi', no:'nb nn bokmal nynorsk', nl:'flemish', pnb:'punjabi shahmukhi', bn:'bengali', he:'iw', id:'in', ro:'moldovan', es:'castellano', gd:'gaelic', ga:'gaelic'};
  const wants = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']), mine = [...new Set(wants.map(w => { const p = String(w).toLowerCase().split('-'), one = p[0] === 'zh' ? (p.includes('hant') || (!p.includes('hans') && p.some(x => /^(tw|hk|mo)$/.test(x))) ? 'zh-Hant' : 'zh-Hans') : p[0] === 'pa' && (p.includes('arab') || p.includes('pk')) ? 'pnb' : {nb:'no', nn:'no', iw:'he', in:'id'}[p[0]] || p[0]; return L.list.some(l => l.code === one) ? one : ''; }))].filter(Boolean), home = inWords(wants[0]);
  const UNNAMED = {pnb:'Western Punjabi'};
  const byName = new Intl.Collator('en', {sensitivity:'base'}), all = L.list.map(l => { const name = big(l), en = nameIn(english, l.code) || UNNAMED[l.code] || '', li = mk('li'), nm = mk('span', 'nm', name); li.id = 'riff-lang-' + l.code; li.setAttribute('role', 'option'); li.dataset.hover = 'tone'; nm.lang = l.code; nm.dir = l.rtl ? 'rtl' : 'ltr'; li.append(nm); if (en && flat(en) !== flat(name)){ const e = mk('span', 'en', en); e.lang = 'en'; e.dir = 'ltr'; li.append(e); } li.insertAdjacentHTML('beforeend', svg('M5 12.5l4.5 4.5L19 7.5'));
    const row = {...l, name, li, words:[l.code, name, en, nameIn(home, l.code), ALSO[l.code] || ''].map(flat).join(' ').split(/[\s(),-]+/).filter(Boolean), whole:[name, en, nameIn(home, l.code)].map(flat)}; li.addEventListener('click', () => choose(row)); li.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) point(row, false); }); return row; }).sort((a, b) => byName.compare(a.name, b.name));

  let rows3 = [], at3 = null, first3 = 0, turn3 = 0;
  const point = (row, show = true) => { if (at3) at3.li.classList.remove('at'); at3 = row || null; if (!row){ box.removeAttribute('aria-activedescendant'); return; } row.li.classList.add('at'); box.setAttribute('aria-activedescendant', row.li.id); if (show) row.li.scrollIntoView({block:'nearest'}); };
  function mark(){ for (const r of all) r.li.setAttribute('aria-selected', String(r.code === L.get())); }
  function fits(){
    const q = flat(box.value.trim()); if (!q) return null; const rank = r => r.code.toLowerCase() === q ? 0 : r.whole.some(w => w.startsWith(q)) ? 1 : r.words.some(w => w.startsWith(q)) ? 2 : (q.length > 2 || !/^[a-z]+$/.test(q)) && r.whole.some(w => w.includes(q)) ? 3 : 9; return all.map(r => [rank(r), r]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  }
  function list(){
    first3 = L.get(); const found = fits(), top3 = [...new Set([first3, ...mine])]; rows3 = found || [...top3.map(c => all.find(r => r.code === c)), ...all.filter(r => !top3.includes(r.code))]; ul.replaceChildren(...rows3.map(r => r.li)); for (const r of all) r.li.classList.toggle('last', !found && r.code === top3[top3.length - 1]);
    ul.hidden = !rows3.length; none.hidden = !!rows3.length; if (!rows3.length) none.textContent = say('No language here matches \u201c{words}\u201d.', {words:box.value.trim()}); ul.scrollTop = 0; point(rows3[0]); peek();
  }
  function peek(){ ul.style.maxHeight = ''; const h = ul.clientHeight; if (pop.hidden || ul.scrollHeight <= h + 1) return; let end = 0; for (const r of rows3){ const y = r.li.offsetTop - ul.offsetTop + r.li.offsetHeight*.55; if (y > h) break; end = y; } if (end) ul.style.maxHeight = Math.round(end) + 'px'; }
  const named = (sentence, key) => sentence.replace('{language}', () => { const r = all.find(r => r.code === L.get()); const theirs = sentence.replace(/[\u2066-\u2069]/g, '') !== key && document.documentElement.lang; return nameIn(inWords([theirs || 'en', 'en']), r.code) || (!theirs && UNNAMED[r.code]) || r.name; });
  let wrong3 = false, words3 = {}; async function askWords(){ const code = L.get(), is = code === 'en' ? 'all' : await L.words(code); if (code !== L.get()) return; words3 = {code, is}; if (!wrong3) note(); }
  function note(failed){
    const code = L.get(), is = words3.code === code ? words3.is : ''; wrong3 = !!failed; said.classList.toggle('bad', wrong3);
    const lines = failed ? [named(say('That did not work, so the language is still {language}. Try it again.', {language:'{language}'}), 'That did not work, so the language is still {language}. Try it again.')] : code === 'en' ? [] : [named(say('Articles open in {language} when Wikipedia has them.', {language:'{language}'}), 'Articles open in {language} when Wikipedia has them.'), is === 'none' ? say('Atlobe’s own menus are still in English.') : is === 'some' ? say('Some of Atlobe’s menus are still in English.') : ''].filter(Boolean);
    said.replaceChildren(...lines.flatMap((t, i) => [i ? ' ' : '', mk('bdi', null, t)])); said.hidden = !lines.length; peek();
  }
  const html3 = document.documentElement, turn = ({code, rtl}) => { if (!rtl) return; if (html3.lang === code){ if (html3.dir !== 'rtl') L.set(code, {dir:true}); } else if (html3.dir === 'rtl') html3.removeAttribute('dir'); };
  window.addEventListener('atlobe:lang', e => turn(e.detail)); turn({code:L.get(), rtl:L.rtl()});
  async function choose(row){
    const mine3 = ++turn3; point(row, false); let ok = false; try { const p = L.set(row.code); mark(); note(); askWords(); point(row); await p; ok = L.get() === row.code; } catch (e){ console.error(e); } if (mine3 !== turn3) return; mark(); note(!ok);
  }
  function shutLang(back){ if (pop.hidden) return; pop.hidden = true; open3.setAttribute('aria-expanded', 'false'); if (back) open3.focus({preventScroll:true}); }
  function openLang(){ const lay = zoom.querySelector('.riff-layers-btn'); if (lay && lay.getAttribute('aria-expanded') === 'true') lay.click(); shut(); box.value = ''; pop.hidden = false; open3.setAttribute('aria-expanded', 'true'); mark(); note(); askWords(); list(); (touch.matches ? ul : box).focus({preventScroll:true}); }
  open3.addEventListener('click', () => { if (pop.hidden) openLang(); else shutLang(true); }); box.addEventListener('input', list); window.addEventListener('atlobe:lang', () => { if (!pop.hidden){ mark(); note(); } });
  document.addEventListener('pointerdown', e => { if (!pop.contains(e.target) && !open3.contains(e.target)) shutLang(); }, true); pop.addEventListener('focusout', e => { if (e.relatedTarget && !pop.contains(e.relatedTarget) && e.relatedTarget !== open3) shutLang(); });
  window.addEventListener('keydown', e => {
    if (pop.hidden || !(pop.contains(e.target) || e.target === open3 || e.target === document.body) || e.isComposing) return; const i = rows3.indexOf(at3), n = rows3.length, to = {ArrowDown:i + 1, ArrowUp:i - 1, PageDown:Math.min(n - 1, i + 7), PageUp:Math.max(0, i - 7)}[e.key];
    if (e.key === 'Escape'){ e.preventDefault(); e.stopImmediatePropagation(); shutLang(true); return; } if (e.target === open3 && (e.key === 'Enter' || e.key === ' ')) return; if (e.key === 'Tab') return; e.stopImmediatePropagation(); if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (to !== undefined){ e.preventDefault(); if (n) point(rows3[(to + n) % n]); } else if (e.key === 'Enter'){ e.preventDefault(); if (at3) choose(at3); } else if (e.key.length === 1 && e.target !== box) box.focus({preventScroll:true}); }, true);
  }

  const again = (text, fn) => { const b = btn('riff-atlas-step riff-st-play', text); b.dataset.hover = 'float'; b.addEventListener('click', fn); return b; };
  const stop1 = stop; stop = function(){
    stop1(); const e = EV[atlas.stops[at]], M = MAPS[e.id], acts = root.querySelector('.riff-atlas-acts'); if (view !== 'globe' || face !== 'own') return;
    if (earns(e) && acts) acts.prepend(again(say('Play it again'), () => { setWires(); yearBox(); fly(); })); if (!M) return;
    const box = mk('div', 'riff-st-way'), ol = mk('ol'); box.appendChild(mk('h3', 'label', M.shape === 'route' ? say('The way it went') : say('Where it reached'))); box.style.setProperty('--atlas', atlas.color);
    for (const s of M.steps){ const li = mk('li'), b = btn('riff-st-step'); b.dataset.hover = 'tone'; b.append(mk('b', null, s.name), mk('span', null, s.when)); b.addEventListener('click', () => g.animateTo(clearAim({lat:s.lat, lon:s.lon, dist:1.35}), 1000)); li.append(b, mk('p', 'riff-door-q', '\u201c' + s.quote.replace(/\.$/, '') + '\u201d')); ol.appendChild(li); }
    const src = mk('p', 'riff-st-src'); src.dataset.wp = ''; src.appendChild(citesOf([M.cite])); box.append(ol, src); (acts || root.querySelector('.riff-atlas-lead')).after(box);
  };
  const contents1 = contents; contents = function(){ contents1(); const acts = root.querySelector('.riff-atlas-acts'); if (acts && !reduce) acts.appendChild(again(say('Play the story'), () => { view = 'globe'; toldAtlas = null; setWires(); fly(); })); };
  const WP = 'https://en.wikipedia.org', under = s => String(s || '').trim().replace(/ /g, '_'), spaced = s => String(s || '').replace(/_/g, ' '), dec = s => { try { return decodeURIComponent(s); } catch (e){ return s; } };
  const LG = window.__lang, wikiOf = k => { const p = LG.split(under(k)), en = p.lang === 'en'; return {...p, en, at:'https://' + LG.wiki(p.lang).host, headers:LG.wiki(p.lang).headers}; }, keyIn = (k, title) => under(LG.join(LG.split(under(k)).lang, title));
  const tongueOf = l => { if (l === 'en') return 'English'; if (/^zh/.test(l)) return 'Chinese'; try { return new Intl.DisplayNames(['en'], {type:'language'}).of(l); } catch (e){ return l; } }, wpName = k => wikiOf(k).en ? LG.say('Wikipedia') : LG.say('{language} Wikipedia', {language:langName(wikiOf(k).lang)}), speak = (el, D) => { el.lang = D.says; el.dir = D.dir; return el; };
  let spoken = []; const ourWords = (el, f) => { f(el); spoken.push([el, f]); return el; }, forgetGone = () => { spoken = spoken.filter(([el]) => el.isConnected); };
  const mkSay = (tag, cls, f) => ourWords(mk(tag, cls), e => { e.textContent = f(); }), btnSay = (cls, f) => ourWords(btn(cls), e => { e.textContent = f(); }), labelSay = (el, f, k = 'aria-label') => ourWords(el, e => e.setAttribute(k, f())), OUT = '\u00a0\u2197';
  function rich(el, text, href, node){ el.textContent = ''; for (const part of text.split(/(<a>.*?<\/a>|~)/)){ const m = part.match(/^<a>(.*)<\/a>$/); if (m) el.append(href ? away(mk('a', null, m[1]), href) : m[1]); else if (part === '~' && node) el.append(node); else if (part) el.append(part); } }
  let glideTo = 0, hops = 0, art = null, keepArt = false, trailBack = [], wide2 = false; const docs = new Map(), spots = new Map(), alias = new Map(), posOf = new Map(), OURS = new Map();
  for (const id of EVENTS){ const t = under(EV[id].wiki); if (!OURS.has(t)) OURS.set(t, []); OURS.get(t).push(id); }
  const oursOf = t => OURS.get(under(alias.get(under(t)) || t)) || [], small = () => matchMedia('(max-width:860px)').matches, top = () => small() ? scrollY : panel.scrollTop, scrollToY = (y, how) => { hops++; if (how && !reduce) glideTo = performance.now() + 900; (small() ? window : panel).scrollTo({top:y, behavior:how && !reduce ? 'smooth' : 'auto'}); };

  function load(t){
    t = under(alias.get(under(t)) || t); const w = wikiOf(t), slot = /^zh/.test(w.lang) ? t + '|' + w.lang : t; if (docs.has(slot)) return docs.get(slot);
    const how = {credentials:'omit', headers:w.headers}, text = fetch(w.at + '/api/rest_v1/page/html/' + encodeURIComponent(w.title) + '?redirect=true', how).then(r => r.status === 429 ? new Promise(ok => setTimeout(ok, 1000*Math.min(10, +r.headers.get('retry-after') || 6))).then(() => fetch(r.url, how)) : r).then(r => { if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), {status:r.status}); return r.text(); });
    const p = Promise.all([text, w.en ? null : asideOf(w)]).then(([s, aside]) => {
      const src = new DOMParser().parseFromString(s, 'text/html'), is = src.querySelector('link[rel="dc:isVersionOf"]'), about = src.documentElement.getAttribute('about') || '', real = is ? keyIn(t, dec((is.getAttribute('href') || '').split('/wiki/')[1] || w.title)) : t;
      if (real !== t) alias.set(t, real); return {src, t:real, ...w, aside, says:src.body.lang || w.lang, dir:src.body.dir || (LG.rtl(w.lang) ? 'rtl' : 'ltr'), rev:+(about.match(/revision\/(\d+)/) || [])[1] || 0};
    });
    docs.set(slot, p); p.catch(() => docs.delete(slot)); if (docs.size > 12) docs.delete(docs.keys().next().value); return p;
  }
  const asides = new Map();
  function asideOf(w){ if (!asides.has(w.at)) asides.set(w.at, fetch(w.at + '/w/api.php?action=query&meta=siteinfo&siprop=namespaces%7Cnamespacealiases&format=json&formatversion=2&maxage=86400&smaxage=86400&origin=*', {credentials:'omit', signal:AbortSignal.timeout(5000)}).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(j => { const N = j.query.namespaces, no = new Set(), low = x => String(x || '').replace(/_/g, ' ').toLowerCase(); for (const n of Object.values(N)) if (n.id && !n.content) no.add(low(n.name)).add(low(n.canonical)); for (const a of j.query.namespacealiases || []) if (a.id && N[a.id] && !N[a.id].content) no.add(low(a.alias)); no.delete(''); return no; }).catch(() => { asides.delete(w.at); return null; })); return asides.get(w.at); }
  const isAside = (t, D) => SPACES.test(t) || !!D.aside && t.indexOf(':') > 0 && D.aside.has(spaced(t.slice(0, t.indexOf(':'))).toLowerCase());
  const NOSPOT = /^(country|satellite|event)$/;
  async function locate(titles){
    const ask = [...new Set(titles.map(under))].filter(t => !spots.has(t)).slice(0, 50); if (!ask.length) return; for (const t of ask) spots.set(t, null);
    const by = new Map(); for (const t of ask){ const l = wikiOf(t).lang; by.set(l, [...(by.get(l) || []), t]); } await Promise.all([...by.values()].map(locateIn));
  }
  async function locateIn(ask){
    try {
      const w = wikiOf(ask[0]), abroad = new Map(), q = (await (await fetch(w.at + '/w/api.php?action=query&prop=coordinates' + (w.en ? '' : '%7Clanglinks&lllang=en&lllimit=max') + '&coprop=type%7Cdim%7Cglobe&coprimary=primary&colimit=max&redirects=1&format=json&formatversion=2&origin=*&titles=' + ask.map(t => encodeURIComponent(wikiOf(t).title)).join('%7C'), {credentials:'omit'})).json()).query || {};
      const to = new Map(), at2 = new Map(); for (const r of [...(q.normalized || []), ...(q.redirects || [])]) to.set(r.from, r.to); for (const p of q.pages || []) at2.set(p.title, p);
      for (const t of ask){ let n = spaced(wikiOf(t).title); for (let i = 0; i < 4 && to.has(n); i++) n = to.get(n); const k = keyIn(t, n); if (k !== t) alias.set(t, k); const p = at2.get(n), c = p && p.coordinates && p.coordinates[0];
        if (c && (!c.globe || c.globe === 'earth') && !NOSPOT.test(c.type || '')) spots.set(t, {t:k, name:spaced(n).replace(/ \(.*\)$/, ''), lat:c.lat, lon:c.lon}); else if (!c && p && p.langlinks && p.langlinks[0]) abroad.set(t, {k, n, en:under(LG.join('en', p.langlinks[0].title))}); }
      if (abroad.size){ await locate([...abroad.values()].map(a => a.en)); for (const [t, a] of abroad){ const s = spots.get(a.en); if (s) spots.set(t, {...s, t:a.k, name:spaced(a.n).replace(/ \(.*\)$/, '')}); } }
    } catch (e){ for (const t of ask) spots.delete(t); }
  }

  const OK = new Set('SECTION P H1 H2 H3 H4 H5 H6 UL OL LI DL DT DD B STRONG I EM SPAN SUP SUB SMALL BR HR TABLE THEAD TBODY TFOOT TR TH TD CAPTION BLOCKQUOTE Q CITE CODE PRE ABBR BDI BDO DIV S U DEL INS TIME VAR KBD SAMP WBR RUBY RT RP FIGURE FIGCAPTION CENTER FONT BIG'.split(' ')), KEEP = new Set(['infobox', 'wikitable', 'hatnote', 'infobox-above', 'infobox-title', 'infobox-subheader', 'infobox-header', 'infobox-label', 'infobox-caption', 'nowrap', 'gallery', 'gallerybox', 'thumbcaption', 'quotebox', 'multiimageinner', 'trow', 'tsingle']);
  const GONE = 'script,style,link,meta,template,noscript,iframe,object,embed,form,input,button,select,textarea,math,svg,canvas,.navbox,.navbox-styles,.sidebar,.vertical-navbox,.metadata,.ambox,.noprint,.mw-empty-elt,.mw-editsection,.mw-cite-backlink,.Z3988,.sistersitebox,.side-box,.authority-control,.geo-nondefault,.geo-multi-punct,#coordinates,.navbar,.shortdescription,.cs1-maint,.cs1-hidden-error,.sr-only,[role="navigation"],.mw-authority-control,.mw-mf-linked-projects,.bandeau-portail,.portalbox,.portal-bar,.mw-indicators,.error';
  const SPACES = /^(File|Image|Help|Wikipedia|Category|Portal|Template|Special|Talk|User|User_talk|Wikipedia_talk|Module|MediaWiki|Draft|Media):/i, safe = u => { try { const x = new URL(u, WP + '/wiki/'); return /^https?:$/.test(x.protocol) ? x : null; } catch (e){ return null; } }, away = (a, href) => { a.href = href; a.target = '_blank'; a.rel = 'noopener'; a.dataset.out = ''; return a; };
  const hrefFor = t => '#w/' + encodeURIComponent(under(t));
  const SHOT = /^[^:/]+:.+\.(jpe?g|png|gif|svg|webp|tiff?|xcf|pdf|djvu|og[gvm]|web[mp]|mp4)$/i, shotOf = f => SHOT.test(f) ? 'File:' + f.slice(f.indexOf(':') + 1) : null;
  function picture(img, D, file){
    const cand = (img.getAttribute('srcset') || '').split(/,\s+/).map(s => s.trim().split(/\s+/)[0]).filter(Boolean).pop(), u = safe(cand || img.getAttribute('src') || img.getAttribute('poster') || ''); if (!u || !/(^|\.)wikimedia\.org$/.test(u.hostname)) return null; u.protocol = 'https:';
    const w = +img.getAttribute('width') || 0, h = +img.getAttribute('height') || 0, map = u.hostname === 'maps.wikimedia.org', own = map || /^\/wikipedia\/(?!commons\/)/.test(u.pathname), icon = w && w < 60;
    if (own){ if (icon) return null; const p = mk('div', 'wk-held'); p.append(mkSay('span', null, () => (map ? LG.say('This map can only be shown on Wikipedia.') : LG.say('This picture can only be shown on Wikipedia.')) + ' '), away(mkSay('a', null, () => LG.say('See it there') + OUT), D.at + '/wiki/' + encodeURIComponent(file || D.title))); return p; }
    const i = mk('img'); i.loading = 'lazy'; i.decoding = 'async'; i.alt = img.getAttribute('alt') || ''; if (w && h){ i.width = w; i.height = h; } i.src = u.href; if (/\/math\//.test(u.pathname)) i.className = 'wk-math'; else if (icon) i.className = 'wk-icon';
    if (icon || !file || i.className) return i; const b = btn('wk-pic'); labelSay(b, () => i.alt ? LG.say('See this picture larger: {description}', {description:i.alt}) : LG.say('See this picture larger')); b.appendChild(i); b.addEventListener('click', () => bigger(file, u.href, b, D)); if (LAID[fileOf(file)]) b.dataset.laid = fileOf(file); return b;
  }
  const styleOf = n => n.nodeType === 1 && n.getAttribute('style') || '', amount = (n, side, unit) => { const m = styleOf(n).match(new RegExp('(?:^|;)\\s*' + side + '\\s*:\\s*(-?\\d+(?:\\.\\d+)?)' + unit)); return m ? +m[1] : null; };
  const spotAt = n => { if (n.nodeName !== 'DIV') return null; const y = amount(n, 'top', '%'), x = amount(n, 'left', '%'); return x === null || y === null || x < 0 || x > 100 || y < 0 || y > 100 ? null : {x, y}; };
  function spotted(n, D){
    if (n.nodeName !== 'DIV' || !/position\s*:\s*relative/i.test(styleOf(n))) return null; const dots = [...n.children].filter(spotAt), under1 = [...n.children].find(c => !spotAt(c) && (c.matches('img') || c.querySelector('img'))); if (!dots.length || !under1) return null;
    const pic = under1.matches('img') ? under1 : under1.querySelector('img'), w = +pic.getAttribute('width'), h = +pic.getAttribute('height'), out = mk('div', 'wk-map'), all = mk('div'), base = clean(under1, D); if (base) out.appendChild(base); all.appendChild(out); for (const c of n.childNodes) if (c !== under1 && !dots.includes(c)){ const k = clean(c, D); if (k) all.appendChild(k); } if (!(w > 0 && h > 0) || !out.querySelector('img')) return null; out.style.maxWidth = Math.round(440*w/h) + 'px';
    for (const d of dots){ const {x, y} = spotAt(d), dot = mk('div', 'wk-at'), img = d.querySelector('img'), i = img && picture(img, D, null); dot.style.left = x + '%'; dot.style.top = y + '%';
      if (i && i.nodeName === 'IMG'){ const size = +img.getAttribute('width') || 8, tall = +img.getAttribute('height') || size, m = [...d.children].find(c => c.contains(img)), part = (px, of) => Math.max(0, Math.min(1, px === null ? .5 : -px/of))*100; i.className = 'wk-pin'; i.style.width = Math.max(10, size) + 'px'; i.style.transform = `translate(${-part(amount(m, 'left', 'px'), size)}%,${-part(amount(m, 'top', 'px'), tall)}%)`; dot.appendChild(i); }
      for (const c of d.children){ if (img && c.contains(img) || !c.textContent.trim()) continue; const l = kids(c, mk('div', 'wk-tag'), D), st = styleOf(c); l.dataset.side = c.classList.contains('pl') || /text-align\s*:\s*right/i.test(st) ? 'left' : c.classList.contains('pv') || /text-align\s*:\s*center/i.test(st) ? /(^|;)\s*bottom\s*:/i.test(st) ? 'over' : 'below' : 'right'; dot.appendChild(l); }
      if (dot.childNodes.length) out.appendChild(dot); }
    return all;
  }
  function kids(from, to, D){ for (const n of from.childNodes) { const c = clean(n, D); if (c) to.appendChild(c); } return to; }
  function clean(n, D){
    if (n.nodeType === 3) return document.createTextNode(n.data); if (n.nodeType !== 1 || n.matches(GONE) || /display:\s*none/i.test(n.getAttribute('style') || '')) return null;
    const T = n.tagName.toUpperCase();
    if (n.matches('sup.mw-ref, sup.reference')){ const a = n.querySelector('a[href*="#cite_note"]'); if (!a) return null; const b = btn('wk-ref', n.textContent.replace(/[[\]]/g, '').trim()), id = a.getAttribute('href').split('#')[1]; labelSay(b, () => LG.say('Note {n}', {n:b.textContent})); b.setAttribute('aria-expanded', 'false'); b.addEventListener('click', () => note(b, id, D)); return b; }
    if (T === 'IMG') return picture(n, D, null);
    if (T === 'VIDEO' || T === 'AUDIO'){ const f = (n.getAttribute('resource') || '').replace('./', ''), a = away(mkSay('a', 'wk-play', () => (T === 'VIDEO' ? LG.say('Watch this on Wikipedia') : LG.say('Hear this on Wikipedia')) + OUT), D.at + '/wiki/' + encodeURIComponent(f || D.title)), p = T === 'VIDEO' && picture(n, D, null); if (!p) return a; const s = mk('span'); s.append(p, a); return s; }
    if (T === 'A'){
      const h = n.getAttribute('href') || '', img = n.querySelector('img');
      if (img && !n.textContent.trim()){ const f = (img.getAttribute('resource') || h).replace('./', '').split('?')[0]; return picture(img, D, SPACES.test(f) ? f : shotOf(dec(f))); }
      const go = h.match(/^\.\/([^#?]*)(\?[^#]*)?(?:#(.*))?$/);
      if (go){
        const raw = under(dec(go[1])), t = keyIn(D.t, raw), frag = go[3] && dec(go[3]);
        if (/redlink=1/.test(go[2] || '')) return kids(n, mk('span'), D); if (isAside(raw, D)) return kids(n, away(mk('a'), D.at + '/wiki/' + go[1]), D);
        const a = kids(n, mk('a', 'wk-link'), D); a.href = hrefFor(t) ; if (t === D.t && frag){ a.addEventListener('click', e => { e.preventDefault(); const to = root.querySelector('#' + CSS.escape('wk-' + frag)); if (to){ openFold(to); scrollToY(top() + to.getBoundingClientRect().top - ceiling() - 16, true); } }); return a; }
        a.dataset.t = t; if (frag) a.dataset.frag = frag; return a;
      }
      const u = safe(/^\/[^/]/.test(h) ? D.at + h : h); return u && !h.startsWith('#') ? kids(n, away(mk('a', 'wk-out'), u.href), D) : kids(n, mk('span'), D);
    }
    const map = T === 'DIV' && spotted(n, D); if (map) return map;
    if (!OK.has(T)) return kids(n, document.createDocumentFragment(), D);
    const el = document.createElement(/^(CENTER|FONT|BIG)$/.test(T) ? 'span' : T === 'H1' ? 'h2' : T); for (const c of n.classList) if (KEEP.has(c)) el.classList.add('wk-' + c); else if (c === 'rellink') el.classList.add('wk-hatnote'); else if (/^(infobox_v\d|sinottico|taxobox)/.test(c)) el.classList.add('wk-facts'); if (n.id && !/^mw/.test(n.id)) el.id = 'wk-' + n.id; for (const k of ['colspan', 'rowspan', 'lang', 'dir', 'start', 'scope', 'datetime']) if (n.hasAttribute(k)) el.setAttribute(k, n.getAttribute(k));
    kids(n, el, D); if (T === 'TABLE' && !n.parentElement.closest('table')){ const s = mk('div', 'wk-wide'); s.appendChild(el); return s; } if (/^(DIV|SPAN|P|UL|FIGURE|LI)$/.test(T) && !el.childNodes.length) return null; return el;
  }
  const BACK = /^(notes?|references|citations|sources|bibliography|further reading|external links|notes and references|references and notes|footnotes|works cited|explanatory notes|general and cited references)\b/i;
  function isBack(sec, name, D){
    if (D.en) return BACK.test(name); const inside = x => !x.closest(GONE) && !x.closest('.references'), prose = [...sec.querySelectorAll('p')].filter(inside).reduce((n, p) => n + p.textContent.trim().length, 0); if (prose > 200 || sec.querySelector('figure, table.wikitable')) return false;
    if (sec.querySelector('.references')) return true; const li = [...sec.querySelectorAll('li')].filter(inside); return li.length > 0 && li.filter(x => x.querySelector('a[rel~="mw:ExtLink"], cite, .citation')).length*2 >= li.length;
  }
  function build(D){
    const out = speak(mk('div', 'wk'), D), heads = [], enough = /^(ja|zh|ko|th)/.test(D.lang) ? 25 : 60;
    for (const sec of D.src.body.children){
      if (sec.tagName !== 'SECTION'){ const c = clean(sec, D); if (c) out.appendChild(c); continue; }
      const h = sec.querySelector('h2'), name = h ? h.textContent.trim() : '';
      if (name && isBack(sec, name, D)){ const d = mk('details', 'wk-back'); d.appendChild(mk('summary', null, name)); d.addEventListener('toggle', () => { if (d.open && d.childNodes.length === 1){ const c = clean(sec, D); if (c){ const hh = c.querySelector('h2'); if (hh) hh.remove(); d.appendChild(c); } } }); out.appendChild(d); continue; }
      const c = clean(sec, D); if (!c || !c.textContent.trim()) continue; out.appendChild(c); const hh = c.querySelector('h2'); if (hh) heads.push(hh);
    }
    const box = out.querySelector('.wk-infobox, .wk-facts'); if (box){ const w = box.closest('.wk-wide') || box, first = [...out.querySelectorAll('section > p')].find(p => p.textContent.trim().length > enough); if (w && first) first.after(w); }
    openOnWords(out, spaced(D.title), enough); return {el:out, heads};
  }
  function openOnWords(out, title, enough){
    const lead = out.querySelector(':scope > section'), first = lead && [...lead.children].find(p => p.nodeName === 'P' && p.textContent.trim().length > enough); if (!first) return; const before = [];
    for (const n of lead.children){ if (n === first) break; if (n.matches('p,figure,.wk-hatnote,.wk-map,.wk-gallery')) continue; if (n.querySelector('table') || !n.querySelector('.wk-pic') && n.textContent.trim().length > 200) before.push(n); }
    for (const n of before){ const name = headingOf(n, title); if (!name){ lead.append(n); continue; } const d = mk('details', 'wk-back wk-fold'); d.append(mk('summary', null, name), n); d.addEventListener('toggle', () => { if (!art || !d.isConnected) return; places(); if (turning) carryOn(turning); }); lead.append(d); }
  }
  function headingOf(n, title){
    const line = x => { let s = ''; (function go(k){ for (const c of k.childNodes){ if (c.nodeName === 'BR' && s.trim()) return true; if (c.nodeType === 3) s += c.data; else if (c.nodeType === 1 && !c.matches('.wk-ref,.wk-held') && go(c)) return true; } })(x); return s.replace(/\s+/g, ' ').trim(); };
    for (const x of n.querySelectorAll('caption,h3,h4,h5,h6,tr > :is(th,td):only-child,dt,b')){ if (x.querySelector('table,ul,ol,.wk-infobox-caption') || x.matches('.wk-infobox-caption')) continue; const s = line(x); if (s.length > 1 && s.length <= 100 && /\p{L}/u.test(s) && s !== title){ if (!x.querySelector('a,button,img')){ const w = document.createTreeWalker(x, 5), out = []; let c, seen = ''; while ((c = w.nextNode())){ if (c.nodeType === 3){ seen += c.data; out.push(c); } else if (c.nodeName === 'BR'){ out.push(c); if (seen.trim()) break; } } for (const c of out) c.remove(); if (!x.textContent.trim()) (x.closest('tr') && x.nodeName !== 'B' ? x.closest('tr') : x).remove(); } return s; } } const own = !n.querySelector('table') && [...n.querySelectorAll('div')].find(x => !x.querySelector('div,p') && line(x)), s = own ? line(own) : ''; return s.length > 1 && s.length <= 100 ? s : '';
  }
  const inFold = x => { const f = x.closest('.wk-fold:not([open])'); return f && !x.closest('.wk-fold > summary') ? f : null; }, openFold = x => { const f = inFold(x); if (f) f.open = true; };
  function note(b, id, D){
    const open = b.getAttribute('aria-expanded') === 'true'; for (const x of root.querySelectorAll('.wk-note')) x.remove(); for (const x of root.querySelectorAll('.wk-ref[aria-expanded="true"]')) x.setAttribute('aria-expanded', 'false'); if (open) return;
    const li = D.src.getElementById(id), body = li && (li.querySelector('.mw-reference-text, .reference-text') || li), box = mk('div', 'wk-note'); box.setAttribute('role', 'note'); box.append(mk('b', null, b.textContent)); const c = body && clean(body, D); box.append(c || mkSay('span', null, () => LG.say('This note is only on Wikipedia.')));
    (b.closest('.wk-wide') || b.closest('p, li, blockquote, figure, dd, .wk-thumbcaption') || b).after(box); b.setAttribute('aria-expanded', 'true');
  }

  const PLAIN = {'\u2019':"'", '\u2018':"'", '\u201c':'"', '\u201d':'"', '\u00a0':' ', '\u2009':' ', '\u202f':' '};
  function mark(el, quotes){
    const hits = []; const blocks = [...el.querySelectorAll('p, li, dd, td, blockquote')];
    for (const raw of quotes){
      const q = raw.replace(/[\u2019\u2018\u201c\u201d\u00a0\u2009\u202f]/g, c => PLAIN[c]).replace(/\s+/g, ' ').trim().toLowerCase(); if (q.length < 8) continue;
      for (const b of blocks){
        if (b.textContent.length < q.length) continue; const walk = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, {acceptNode:n => n.parentElement.closest('.wk-ref, .wk-note') ? 2 : 1}), map = []; let s = '', n;
        while ((n = walk.nextNode())) for (let i = 0; i < n.data.length; i++){ let c = PLAIN[n.data[i]] || n.data[i]; if (/\s/.test(c)){ if (s.endsWith(' ')) continue; c = ' '; } s += c.toLowerCase()[0]; map.push([n, i]); }
        const k = s.indexOf(q); if (k < 0) continue; const parts = new Map(); for (let i = k; i < k + q.length; i++){ const [nd, o] = map[i], p = parts.get(nd); if (p) p[1] = o + 1; else parts.set(nd, [o, o + 1]); }
        let first = null; for (const [nd, [a, z]] of parts){ if (nd.parentElement.closest('.wk-ours')){ first = first || nd.parentElement.closest('.wk-ours'); continue; } const mid = nd.splitText(a); mid.splitText(z - a); const m = mk('mark', 'wk-ours'); m.fresh = true; mid.replaceWith(m); m.appendChild(mid); first = first || m; } if (first && !hits.some(h => h[0] === first)) hits.push([...new Set([first, ...[...b.querySelectorAll('.wk-ours')].filter(m => m.fresh)])]); for (const m of b.querySelectorAll('.wk-ours')) m.fresh = false; break;
      }
    }
    return hits.sort((a, b) => a[0].compareDocumentPosition(b[0]) & 4 ? -1 : 1);
  }
  function quotesFor(t){ const here = atlas && at >= 0 ? EV[atlas.stops[at]] : null, grab = (e, a) => ((e.proof || {})[a] || []).filter(q => under(q[0]) === t).map(q => q[1]); if (here){ const q = grab(here, atlas.id); if (q.length) return {e:here, q}; } for (const id of oursOf(t)) for (const a of Object.keys(EV[id].proof || {})){ const q = grab(EV[id], a); if (q.length) return {e:EV[id], q}; } return null; }

  let box = null;
  async function bigger(file, first, from, D){
    if (!box){ box = document.createElement('dialog'); box.className = 'wk-box riff-ui'; document.body.appendChild(box); box.addEventListener('click', e => { if (e.target === box) box.close(); }); } box.textContent = ''; const img = mk('img'); img.src = first; img.alt = from.querySelector('img').alt;
    const f = from.closest('figure, .wk-tsingle, .wk-gallerybox, td'), cap = f && f.querySelector('figcaption, .wk-thumbcaption, .wk-infobox-caption'), x = btn('wk-x', '\u00d7'), says = speak(mk('p', 'wk-says', cap ? cap.textContent.trim() : ''), D), who = mk('p', 'wk-who'); labelSay(x, () => LG.say('Close')); x.addEventListener('click', () => box.close()); who.append(away(mkSay('a', null, () => LG.say('Picture credits on Wikipedia') + OUT), D.at + '/wiki/' + file)); box.append(img, x, says, who); const mine = img; box.showModal();
    try {
      const j = await (await fetch(D.at + '/w/api.php?action=query&prop=imageinfo&iiprop=url%7Cextmetadata&iiextmetadatafilter=Artist%7CLicenseShortName&iiurlwidth=1280&format=json&formatversion=2&origin=*&titles=' + encodeURIComponent(dec(file)), {credentials:'omit'})).json(), i = j.query.pages[0].imageinfo[0], M = i.extmetadata || {}, txt = h => (new DOMParser().parseFromString(h || '', 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim(); if (box.querySelector('img') !== mine) return;
      const u = safe(i.thumburl || i.url); if (u && /(^|\.)wikimedia\.org$/.test(u.hostname)){ const big = new Image(); big.onload = () => { mine.src = big.src; }; big.src = u.href; } const by = txt(M.Artist && M.Artist.value), lic = txt(M.LicenseShortName && M.LicenseShortName.value); const name = by.length > 90 ? by.slice(0, 88) + '\u2026' : by; if (by || lic) who.prepend(mkSay('span', null, () => (by && lic ? LG.say('By {name}, {licence}.', {name, licence:lic}) : by ? LG.say('By {name}.', {name}) : lic + '.') + ' '));
    } catch (e){}
  }

  const strip = mk('div', 'wk-strip riff-ui'), sNow = btn(), sAll = btn(), sSay = mk('span', 'say'); strip.hidden = true; strip.setAttribute('role', 'group'); let stripWord = null; const sayStrip = f => { stripWord = f; sSay.textContent = f(); }; always(() => { sNow.textContent = LG.say('As you read'); sAll.textContent = LG.say('Whole article'); strip.setAttribute('aria-label', LG.say('Places on the globe')); if (stripWord) sSay.textContent = stripWord(); }); strip.append(sNow, sAll, sSay); stage.appendChild(strip);
  for (const t of ['wheel', 'pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchmove', 'click', 'dblclick']) strip.addEventListener(t, e => e.stopPropagation(), {passive:true});
  for (const [b, v] of [[sNow, false], [sAll, true]]){ b.dataset.hover = 'tone'; b.addEventListener('click', () => { wide2 = v; shownKey = ''; places(); }); }
  const ceiling = () => { const t = root.querySelector('.wk-top'); return t ? t.getBoundingClientRect().bottom : 0; };
  let shownKey = '', settleT = 0, busyAt = 0, live = [];
  const spotOf = t => { const id = oursOf(t)[0]; if (id) return {id, t:under(EV[id].wiki), name:EV[id].title, lat:EV[id].lat, lon:EV[id].lon}; return spots.get(under(t)) || null; };
  function gather(links, cap){ const by = new Map(), here = atlas && at >= 0 ? atlas.stops[at] : null; for (const a of links){ const s = spotOf(a.dataset.t); if (!s || s.t === art.t || s.t === art.shown || s.id === here && here) continue; const o = by.get(s.t); if (o) o.n++; else by.set(s.t, {...s, n:1, a}); } const all = [...by.values()]; return {all, few:(cap >= all.length ? all : all.slice().sort((x, y) => (!!y.id - !!x.id) || y.n - x.n).slice(0, cap))}; }
  async function places(){
    const laid = laidIn(); if (laid){ clearTimeout(settleT); busyAt++; lay(laid); return; } if (laidOn){ unlay(); shownKey = ''; }
    clearTimeout(settleT); if (!art || !art.links) return; const my = ++busyAt, mine = art, now = () => my === busyAt && art === mine; let links = art.links;
    if (!wide2){ if (root.querySelector('.wk-fold:not([open])')) links = links.filter(a => !inFold(a)); const hi = small() ? stage.getBoundingClientRect().bottom : ceiling(), lo = innerHeight; const i = links.findIndex(a => a.getBoundingClientRect().bottom > hi), seen = i < 0 ? [] : links.slice(i, i + 120).filter(a => { const r = a.getBoundingClientRect(); return r.height && r.top < lo && r.bottom > hi; }); if (seen.some(a => !oursOf(a.dataset.t).length && !spots.has(under(a.dataset.t)))) await locate([...seen, ...links.slice(i + seen.length)].map(a => a.dataset.t)); if (!now()) return; links = seen; }
    else { paintStrip(null); for (let left = true; left && now();){ const n = spots.size; await locate(links.map(a => a.dataset.t)); left = spots.size > n; } if (!now()) return; }
    dress(); const {all, few} = gather(links, wide2 ? 40 : 9), key = wide2 + few.map(s => s.t).join('|'); paintStrip(all.length, few.length); if (key === shownKey) return; shownKey = key;
    const stay = new Map(ghosts.filter(m => m.t && few.some(s => s.t === m.t) && m.el.classList.contains('many') === wide2).map(m => [m.t, m])); for (const gh of ghosts) if (!stay.has(gh.t) || stay.get(gh.t) !== gh) gh.el.remove(); ghosts = [...stay.values()]; live = few; let fresh = 0;
    few.forEach(s => { if (stay.has(s.t)) return; const i = fresh++; const hue = s.id ? hueOf(s.id) : 'var(--fg)', m = place(s, i, hue, 0, s.name, () => s.id ? openEvent(s.id) : read(s.t)); m.v = OFF; setTimeout(() => { if (ghosts.includes(m)){ m.v = m.v0; m.tw = 0; tagsDue = true; } }, reduce ? 0 : 120 + i*(wide2 ? 60 : 140)); m.t = s.t; m.el.classList.add('wk-spot'); if (wide2) m.el.classList.add('many'); if (s.id) m.el.classList.add('wk-mine'); labelSay(m.el, () => s.id ? LG.say('{event}. Open this event', {event:s.name}) : LG.say('{place}. Read its article', {place:s.name}));
      m.el.addEventListener('pointerenter', () => glow(s.t, true)); m.el.addEventListener('pointerleave', () => glow(s.t, false)); });
    tagsDue = true; aimAt(few);
    if (!few.length && !atlas && !mine.flown){ mine.flown = true; await locate([mine.t]); const s = spotOf(mine.t); if (now() && s) g.animateTo(hold([s], 1.6), 1300); }
    if (few.length) mine.flown = true;
  }
  const LAID = window.STORY_LAID || {}, laidGot = new Map(), fileOf = f => dec(f || '').replace(/^.*?File:/, '').replace(/ /g, '_'), wkKey = mk('div', 'wk-key riff-ui'); wkKey.hidden = true; stage.appendChild(wkKey); let laidOn = null;
  const laidIn = () => { if (!art || wide2) return null; const hi = small() ? stage.getBoundingClientRect().bottom : ceiling(); for (const p of root.querySelectorAll('.wk-pic[data-laid]')){ const r = p.getBoundingClientRect(); if (r.height && Math.min(r.bottom, innerHeight) - Math.max(r.top, hi) > Math.min(r.height, innerHeight - hi)*.55) return p.dataset.laid; } return null; };
  function unlay(){ if (!laidOn) return; laidOn = null; wkKey.hidden = true; for (const w of wires) w.el.remove(); wires = []; }
  async function lay(file){
    if (laidOn === file) return; if (!laidGot.has(file)) laidGot.set(file, fetch(LAID[file]).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })); let M; try { M = await laidGot.get(file); } catch (x){ laidGot.delete(file); return; } if (!art || laidIn() !== file) return;
    unlay(); laidOn = file; for (const gh of ghosts) gh.el.remove(); ghosts = []; live = []; shownKey = 'map|' + file;
    const V = p => vec(p[0], p[1]), put = (cls, i, ms, slow) => { const el = line(cls, i.pts.map(V), ms, slow); if (el){ el.style.setProperty('--ink', i.color); el.style.animationDelay = Math.max(0, ms) + 'ms'; } return el; }, at0 = {};
    for (const i of M.ink) if (i.kind === 'area') put('wk-ink area', i, -2000).style.setProperty('--op', Math.max(.4, i.op)); for (const i of M.ink) if (i.kind === 'mark') put('wk-ink mark', i, 500);
    const len = i => i.pts.slice(1).reduce((s, p, k) => s + Math.hypot(p[0] - i.pts[k][0], p[1] - i.pts[k][1]), 0), hues = [...new Set((M.key || []).map(k => k.color).concat(M.ink.map(i => i.color)))], lines = M.ink.filter(i => i.kind === 'line').sort((a, b) => a.turn - b.turn);
    for (const l of lines){ const ms = 900 + (at0[l.color] || 0), T = Math.max(500, Math.min(2600, len(l)*150)); at0[l.color] = (at0[l.color] || 0) + T; put('wk-ink route under', l, ms, T); put('wk-ink route' + (l.dash === 2 ? ' dots' : l.dash ? '' : ' solid'), l, ms, T); }
    for (const i of M.ink) if (i.kind === 'tip') put('wk-ink tip', i, 700 + Math.max(0, ...Object.values(at0)));
    wkKey.textContent = ''; wkKey.append(mkSay('p', 'wk-key-h', () => LG.say('From the map in this article'))); for (const k of M.key || []){ const r = mk('p', 'wk-key-r'), i = mk('i', k.dash === 2 ? 'dots' : k.dash ? 'dash' : ''); i.style.setProperty('--ink', k.color); r.append(i, document.createTextNode(k.text)); wkKey.appendChild(r); } wkKey.hidden = false;
    paintStrip(0, 0); sayStrip(() => LG.say('Its map')); const all = M.ink.flatMap(i => i.pts.filter((_, k) => k % 12 === 0)).map(p => ({lat:p[0], lon:p[1]})); g.animateTo(hold(all, small() ? 1.12 : 1.02), 1300); tagsDue = true;
  }
  function aimAt(few){
    if (!few.length) return; const W = stage.clientWidth, H = stage.clientHeight, pts = few.map(s => ({lat:s.lat, lon:s.lon})); if (atlas && at >= 0 && !wide2){ const e = EV[atlas.stops[at]]; if (pts.length < 3 && spanOf(pts.concat([e])) < .6) pts.push(e); }
    if (!wide2 && pts.length > 1){ const eye = ceiling() + (innerHeight - ceiling())*.32, seat = few.map((s, i) => ({i, d:s.a && s.a.isConnected ? Math.abs(s.a.getBoundingClientRect().top - eye) : 1e6})).sort((a, b) => a.d - b.d)[0].i, seed = pts[seat], near = pts.slice().sort((a, b) => angle(seed, a) - angle(seed, b)), group = [seed]; for (const p of near) if (p !== seed && spanOf(group.concat([p])) < .75) group.push(p); pts.length = 0; pts.push(...group); }
    const want = hold(pts, few.length < 3 ? 1.7 : 1.45), ok = pts.every(p => { const s = g.screenOf(vec(p.lat, p.lon)); return s.vis > .05 && s.x > 40 && s.x < W - 60 && s.y > 60 && s.y < H - 80; }); if (ok && g.view.dist < Math.max(want.dist*1.35, 2.6)) return; g.animateTo(want, 1300);
  }
  function glow(t, v){ const m = ghosts.find(m => m.t === t); if (m){ m.el.classList.toggle('lit', v); tagsDue = true; } if (art && art.links) for (const a of art.links){ const s = spotOf(a.dataset.t); if (s && s.t === t) a.classList.toggle('lit', v); } }
  function dress(){ for (const a of art.links){ if (a.dataset.k) continue; const id = oursOf(a.dataset.t)[0], s = spots.get(under(a.dataset.t)); if (id){ a.dataset.k = 'ours'; a.style.setProperty('--hue', hueOf(id)); labelSay(a, () => LG.say('On the globe: {event}', {event:EV[id].title}), 'title'); } else if (s) a.dataset.k = 'spot'; } }
  function paintStrip(n, shown){ strip.hidden = !(art && art.links); sNow.setAttribute('aria-pressed', String(!wide2)); sAll.setAttribute('aria-pressed', String(wide2)); const all = wide2; sayStrip(() => n == null ? LG.say('Finding places\u2026') : !n ? (all ? LG.say('No places linked') : LG.say('No places here')) : shown < n ? LG.say('{shown} of {n, plural, one {# place} other {# places}}', {shown, n}) : LG.say('{n, plural, one {# place} other {# places}}', {n})); }
  let movedAt = 0;
  const moved = () => { if (!art) return; clearTimeout(settleT); if (wide2) return; const t = performance.now(); if (!movedAt) movedAt = t; settleT = setTimeout(() => { movedAt = 0; places(); }, Math.max(0, Math.min(300, movedAt + 1100 - t))); }; panel.addEventListener('scroll', moved, {passive:true}); window.addEventListener('scroll', moved, {passive:true});

  const BODYLESS = '.navbox, .sidebar, .metadata, .mw-references-wrap, .reflist, .noprint, .hatnote, .infobox, sup, style';
  function sentenceOf(a){
    const b = a.closest('p, li, dd, blockquote, td, figcaption'); if (!b) return ''; let s = '', from = 0, to = 0; const w = document.createTreeWalker(b, 4, {acceptNode:n => n.parentElement.closest('sup, style') ? 2 : 1}); let n; while ((n = w.nextNode())){ if (a.contains(n)){ if (!to) from = s.length; s += n.data; to = s.length; } else s += n.data; }
    let lo = 0; for (const m of s.slice(0, from).matchAll(/[a-z0-9)\]"\u201d][.!?]["\u201d]?\s+(?=["\u201c(]?[A-Z])/g)) lo = m.index + m[0].length; const e = s.slice(to).search(/[a-z0-9)\]"\u201d]?[.!?]["\u201d]?(\s+["\u201c(]?[A-Z]|\s*$)/), hi = e < 0 ? s.length : to + e + s.slice(to + e).match(/^.*?[.!?]["\u201d]?/)[0].length;
    let q = s.slice(lo, hi); const k = from - lo; if (q.length > 320){ const x = Math.max(0, k - 130), y = Math.min(q.length, k + (to - from) + 150); q = (x ? '\u2026 ' + q.slice(x).replace(/^\S*\s/, '').slice(0, y - x) : q.slice(0, y)); if (y < hi - lo) q = q.replace(/\s+\S*$/, '') + ' \u2026'; } return q.replace(/\s+/g, ' ').trim();
  }
  const bodyLinks = D => { if (D.out) return D.out; const m = new Map(); for (const sec of D.src.querySelectorAll('section')){ const h = sec.querySelector(':scope > h2'); if (h && BACK.test(h.textContent.trim())) continue; for (const a of sec.querySelectorAll(':scope > :not(section) a[href^="./"], :scope > a[href^="./"]')){ if (a.closest(BODYLESS)) continue; const t = under(dec(a.getAttribute('href').slice(2).split(/[?#]/)[0])); if (!t || SPACES.test(t) || t === D.t || /redlink=1/.test(a.getAttribute('href'))) continue; const o = m.get(t); if (o) o.n++; else m.set(t, {n:1, a}); } } return D.out = m; };
  const relinked = new Map();
  function relink(e){
    if (!relinked.has(e.id)) relinked.set(e.id, (async () => { try {
      const D = await load(e.wiki), out = bodyLinks(D), ts = [...out.keys()]; for (let i = 0; i < Math.min(ts.length, 200); i += 50) await locate(ts.slice(i, i + 50)); const have = new Set(LINKS.filter(l => l.from === e.id).map(l => l.to)), found = new Map();
      for (const [t, o] of out){ const id = oursOf(t)[0]; if (!id || id === e.id || under(EV[id].wiki) === D.t || have.has(id)) continue; const f = found.get(id); if (f) f.n += o.n; else { const q = sentenceOf(o.a); found.set(id, {from:e.id, to:id, kind:'wiki', n:o.n, name:o.a.textContent, why:q ? '\u201c' + q + '\u201d' : '', srcs:[{t:D.t, rev:D.rev}]}); } }
      if (found.size){ LINKS.push(...found.values()); LINKS.sort((a, b) => b.n - a.n); } return found.size > 0; } catch (x){ relinked.delete(e.id); return false; } })()); return relinked.get(e.id);
  }
  async function linkedPlaces(e){ await relink(e); try { const D = await load(e.wiki), by = new Map(); for (const [t, o] of bodyLinks(D)){ const s = oursOf(t).length ? null : spots.get(t); if (!s) continue; const h = by.get(s.t); if (h) h.n += o.n; else by.set(s.t, {...s, n:o.n}); } return [...by.values()].sort((a, b) => b.n - a.n); } catch (x){ return []; } }

  const where = () => atlas && at >= 0 ? atlas.id + '/' + atlas.stops[at] : atlas ? atlas.id : '', spotKey = () => where() + '|' + (art ? art.t : '');
  const partAt = new Map(), leaveAt = () => { const k = spotKey(), el = root.querySelector('.wk'); posOf.set(k, top()); const u = el && turning && turning.el === el && sightLine(turning); partAt.set(k, el && art ? {v:art.shown, folds:[...el.querySelectorAll('.wk-fold')].map(f => f.open), at0:spotIn(el), u:u && {i:u.i, gap:u.top - u.eye, part:(u.eye - u.top)/(u.h || 1)}} : null); };
  function read(t, frag){ leaveAt(); if (art) trailBack.push(art.t); else trailBack = []; art = {t:under(t), frag}; view = 'globe'; keepArt = true; wide2 = false; sync(); }
  function goBack(){ leaveAt(); const p = trailBack.pop(); art = p ? {t:p} : null; keepArt = true; const y = posOf.get(spotKey()) || 0; if (art) art.y = y; sync(); if (!art) requestAnimationFrame(() => scrollToY(y)); }
  const called = new Map();
  const isPlace = t => t[0] === '@', PLACEKIND = {city:'City', town:'Town', village:'Village', country:'Country', state:'State or region', river:'River', lake:'Lake', peak:'Mountain', island:'Island', range:'Mountain range', plateau:'Plateau', desert:'Desert', plain:'Plain', basin:'Basin', valley:'Valley', delta:'River delta', peninsula:'Peninsula', region:'Region', islands:'Islands', ocean:'Ocean', sea:'Sea', gulf:'Gulf', bay:'Bay', strait:'Strait', sound:'Sound', channel:'Channel', lagoon:'Lagoon', fjord:'Fjord', reef:'Reef', inlet:'Inlet', 'river mouth':'River mouth', coast:'Coast', isthmus:'Isthmus', wetland:'Wetland'}, WET = /^(ocean|sea|gulf|bay|strait|sound|channel|lagoon|fjord|reef|inlet|river mouth|lake|river)$/, placeSaid = t => { const m = mapNames.get(t); return m && m.in === LG.get() ? m.name : spaced(t.split('|')[1]); }, nameOf = t => isPlace(t) ? placeSaid(t) : called.get(t) || spaced(wikiOf(t).title);
  const REACH = {city:r => r <= 4 ? 20 : r <= 8 ? 12 : 8, town:() => 6, village:() => 3, peak:() => 5, lake:() => 10, island:() => 15, sea:() => 25, ocean:() => 400}, kmTo = (a, b, c, d) => { const x = (d - b)*Math.cos((a + c)/2*D2R)*111.2, y = (c - a)*111.2; return Math.hypot(x, y); };
  const mapNames = new Map();
  const here = p => { const t = '@' + [p.k, p.name, p.id || '', (+p.lat).toFixed(3), (+p.lon).toFixed(3), p.r || 0].join('|'); if (p.shown) mapNames.set(t, {in:LG.get(), name:p.shown}); return read(t); };
  function askNames(){
    const c = LG.get(), say = window.__detail && window.__detail.nameOf; if (!say || !art || c === 'en') return;
    for (const t of new Set([art.t, ...trailBack].filter(isPlace))){ const [k, name, id, lat, lon] = t.slice(1).split('|'), en = spaced(name); say({k, id, name:en, lat:+lat, lon:+lon}).then(n => { const m = mapNames.get(t); if (!n || LG.get() !== c || m && m.in === c && (m.name === n || n === en)) return; mapNames.set(t, {in:c, name:n}); if (on && art) sayAgain(); }, () => {}); }
  }
  window.addEventListener('atlobe:names', askNames); const gotPlace = new Map();
  const HOW = {
    river:q => !q.n && !q.m ? LG.say('English Wikipedia pins nothing within about {distance} of the river.', q) : q.m ? LG.say('{n, plural, one {# Wikipedia article} other {# Wikipedia articles}} within about {distance} of the river, and {m} of our stories.', q) : LG.say('{n, plural, one {# Wikipedia article} other {# Wikipedia articles}} within about {distance} of the river.', q),
    borders:q => !q.n && !q.m ? LG.say('English Wikipedia pins nothing inside its borders.', q) : q.m ? LG.say('{n, plural, one {# Wikipedia article} other {# Wikipedia articles}} inside its borders, and {m} of our stories.', q) : LG.say('{n, plural, one {# Wikipedia article} other {# Wikipedia articles}} inside its borders.', q),
    lake:q => !q.n && !q.m ? LG.say('English Wikipedia pins nothing on the lake or within about {distance} of its shore.', q) : q.m ? LG.say('{n, plural, one {# Wikipedia article} other {# Wikipedia articles}} on the lake or within about {distance} of its shore, and {m} of our stories.', q) : LG.say('{n, plural, one {# Wikipedia article} other {# Wikipedia articles}} on the lake or within about {distance} of its shore.', q),
    waters:q => !q.n && !q.m ? LG.say('English Wikipedia pins nothing on its waters.', q) : q.m ? LG.say('{n, plural, one {# Wikipedia article} other {# Wikipedia articles}} on its waters, and {m} of our stories.', q) : LG.say('{n, plural, one {# Wikipedia article} other {# Wikipedia articles}} on its waters.', q),
    land:q => !q.n && !q.m ? LG.say('English Wikipedia pins nothing on it.', q) : q.m ? LG.say('{n, plural, one {# Wikipedia article} other {# Wikipedia articles}} on it, and {m} of our stories.', q) : LG.say('{n, plural, one {# Wikipedia article} other {# Wikipedia articles}} on it.', q),
    outline:q => !q.n && !q.m ? LG.say('English Wikipedia pins nothing inside its outline.', q) : q.m ? LG.say('{n, plural, one {# Wikipedia article} other {# Wikipedia articles}} inside its outline, and {m} of our stories.', q) : LG.say('{n, plural, one {# Wikipedia article} other {# Wikipedia articles}} inside its outline.', q),
    middle:q => !q.n && !q.m ? LG.say('English Wikipedia pins nothing within {distance} of the middle.', q) : q.m ? LG.say('{n, plural, one {# Wikipedia article} other {# Wikipedia articles}} within {distance} of the middle, and {m} of our stories.', q) : LG.say('{n, plural, one {# Wikipedia article} other {# Wikipedia articles}} within {distance} of the middle.', q)};
  async function whatsIn(t){
    const [k, name, id, la, lo, rank] = t.slice(1).split('|'), lat = +la, lon = +lo; if (id){ const j = await window.__pack('wiki-places', id); if (!j) throw new Error('no record of place ' + id); return {k, name:spaced(name), art:j.art, n:j.n, stories:j.stories, shape:j.shape, line:j.line, how:j.line ? 'river' : k === 'country' || k === 'state' ? 'borders' : k === 'lake' ? 'lake' : WET.test(k) ? 'waters' : /^island|coast|peninsula|isthmus/.test(k) ? 'land' : 'outline', kinds:Object.fromEntries(Object.entries(j.kinds).map(([q, v]) => [q, {n:v.n, list:v.top.map(a => ({lat:a[0], lon:a[1], t:a[2], n:a[3], yr:a[4], k:q}))}]))}; }
    const km = (REACH[k] || REACH.town)(+rank), dy = km/111.2, dx = dy/Math.max(.05, Math.cos(lat*D2R)), jobs = []; for (let a = Math.floor(lat - dy); a <= Math.floor(lat + dy); a++) for (let b = Math.floor(lon - dx); b <= Math.floor(lon + dx); b++) jobs.push(window.__pack('wiki-cells', `${a}_${(b + 540) % 360 - 180}`).then(l => l || []));
    const kindsIn = {}, all = (await Promise.all(jobs)).flat().filter(a => kmTo(lat, lon, a[0], a[1]) <= km); for (const a of all.sort((x, y) => y[3] - x[3])){ const q = kindsIn[a[5]] || (kindsIn[a[5]] = {n:0, list:[]}); q.n++; q.list.push({lat:a[0], lon:a[1], t:a[2], n:a[3], yr:a[4], k:a[5]}); }
    const ring = Array.from({length:73}, (_, i) => [lon + Math.cos(i*5*D2R)*dx, lat + Math.sin(i*5*D2R)*dy]); return {k, name:spaced(name), n:all.length, stories:EVENTS.filter(e => kmTo(lat, lon, EV[e].lat, EV[e].lon) <= km), shape:[ring], ring:true, how:'middle', km, kinds:kindsIn};
  }
  const HAPPENED = /\b(battles?|campaign|wars?|warfare|siege|raid|attack|bombing|bombardment|blockade|landings?|invasion|operation|incident|mutiny|massacre|disaster|sinking|shipwreck|collision|crash|spill|expedition|voyage|treaty|agreement|convention|dispute|crisis|conflict|earthquake|tsunami|cyclone|hurricane|typhoon|storm|flood|eruption|crossing|uprising|revolt|engagement|skirmish|action)\b/i, MADEUP = /\b(film|movie|album|song|novel|book|play|game|series|episode|painting|band|poem|opera|musical|species|fish|ship class|carrier|destroyer|magazine|disambiguation|same or similar)\b/i, askedFor = new Map();
  function unpinned(name){ if (!askedFor.has(name)) askedFor.set(name, fetch(WP + '/w/api.php?origin=*&action=query&format=json&generator=search&gsrnamespace=0&gsrlimit=50&prop=description|coordinates&colimit=50&gsrsearch=' + encodeURIComponent(`intitle:"${name.replace(/"/g, '')}"`)).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(j => Object.values(j.query ? j.query.pages : {}).filter(p => !p.coordinates && p.description && HAPPENED.test(p.description) && !MADEUP.test(p.description) && !MADEUP.test(p.title)).sort((a, b) => a.index - b.index).slice(0, 12).map(p => ({t:p.title, d:p.description}))).catch(() => { askedFor.delete(name); return []; })); return askedFor.get(name); }
  function liked(){ const s = {}; for (const r of (window.__reads ? window.__reads.read : [])) for (const k of KOF.get(r.id) || []) s[k] = (s[k] || 0) + (r.w || .2); for (const k of kinds) s[k] = (s[k] || 0) + 1000; return s; }
  const sayYr = y => y < 0 ? LG.say('{year} BC', {year:String(-y)}) : String(y);
  function elsewhere(mine, name){
    const slot = mk('div', 'wk-find'), was = LG.get(), [k, , , la, lo] = mine.t.slice(1).split('|'), tell = (...x) => { slot.textContent = ''; slot.append(...x); }, wait = mkSay('p', 'wk-wait', () => LG.say('Looking for an article about it\u2026')); slot.setAttribute('role', 'status'); tell(wait); ourWords(slot, () => { if (LG.get() !== was && slot.isConnected) slot.replaceWith(elsewhere(mine, name)); });
    LG.find(name, +la, +lo, {kind:k}).then(f => {
      if (!f){ tell(mkSay('p', 'wk-wait', () => LG.say('We found no Wikipedia article about {place}.', {place:nameOf(mine.t)}))); return; }
      const row = mk('div', 'riff-atlas-acts'), b = btnSay('riff-atlas-key', () => LG.say('Read the full article')); b.dataset.hover = 'float'; b.addEventListener('click', () => read(f.key)); row.append(b); if (!wikiOf(f.key).en) row.append(mkSay('span', 'wk-in', () => LG.say('In {language}', {language:langName(f.lang)}))); tell(row); if (f.desc){ const d = mk('p', 'wk-desc', f.desc); d.title = f.desc; slot.append(d); }
    }, () => { const a = btnSay('riff-atlas-step', () => LG.say('Try again')); a.dataset.hover = 'float'; a.addEventListener('click', () => slot.replaceWith(elsewhere(mine, name))); tell(a, mkSay('p', 'wk-desc', () => LG.say('We could not look for an article about it just now.'))); }); return slot;
  }
  function herePage(mine){
    const prev = trailBack[trailBack.length - 1], from = atlas && at >= 0 ? EV[atlas.stops[at]] : null, bar2 = mk('div', 'wk-top'), back = ourWords(btn('riff-back'), b => { b.title = b.textContent = BEHIND() + (prev ? nameOf(prev) : from ? from.title : atlas ? atlas.title : LG.say('Map')); }); back.dataset.hover = 'float'; back.addEventListener('click', goBack); bar2.append(back);
    const [k, nm] = mine.t.slice(1).split('|'), head = mk('header', 'riff-atlas-head'), wait = mkSay('p', 'wk-wait', () => LG.say('Finding what happened here\u2026')), sub = mk('p', 'riff-atlas-sub'); wait.setAttribute('role', 'status'); head.append(mkSay('p', 'riff-atlas-kick', () => LG.sayOf(PLACEKIND[k] || 'Place')), mkSay('h2', 'riff-atlas-title', () => nameOf(mine.t)), sub); root.append(bar2, head, wait); scrollToY(0); paintStrip(null); strip.hidden = true; keepAddr(); askNames();
    if (!gotPlace.has(mine.t)) gotPlace.set(mine.t, whatsIn(mine.t)); const turnNo = renderSeq; gotPlace.get(mine.t).then(P => {
      if (art !== mine || turnNo !== renderSeq) return; wait.remove(); const T = Object.keys(P.kinds).filter(k => !PLACES[k]), L = liked(), nT = T.reduce((n, k) => n + P.kinds[k].n, 0); ourWords(sub, e => { const km = P.how === 'river' ? 10 : P.how === 'lake' ? 3 : P.km; e.textContent = HOW[P.how]({n:P.n, m:P.stories.length, distance:km ? LG.far(km, km < 100 ? 1 : 10) : ''}); });
      const title = P.art || ''; if (title){ const acts = mk('div', 'riff-atlas-acts'), b = btnSay('riff-atlas-key', () => LG.say('Read the full article')); b.dataset.hover = 'float'; b.addEventListener('click', () => read(title)); acts.append(b); root.append(acts); } else root.append(elsewhere(mine, spaced(nm)));
      const shownKinds = new Set(T), dots = () => { window.__hereDots = {groups:[...shownKinds].map(k => ({k, p:P.kinds[k].list}))}; dispatchEvent(new Event('atlobe-here')); };
      const rowOf = new Map(), rowsOf = (list, box) => { box.classList.toggle('wk-bare', !list.some(a => a.yr)); let next = box.querySelector('.wk-ev'); for (const a of list){ if (next && rowOf.get(a) === next){ next = next.nextElementSibling; continue; } const b = btn('wk-ev'); rowOf.set(a, b); b.dataset.hover = 'tone'; b.append(mkSay('span', 'yr', () => a.yr ? sayYr(a.yr) : ''), mk('span', 'nm', a.t)); b.addEventListener('click', () => read(a.t)); b.addEventListener('pointerenter', () => window.__dots && window.__dots.light(a.t)); b.addEventListener('pointerleave', () => window.__dots && window.__dots.light(null)); box.insertBefore(b, next); } }, byYear = l => l.slice().sort((a, b) => (a.yr ? 0 : 1) - (b.yr ? 0 : 1) || a.yr - b.yr || b.n - a.n);
      if (P.stories.length){ const box = mk('section', 'wk-sec'), st = P.stories.slice().sort((a, b) => (EV[a].years || [0])[0] - (EV[b].years || [0])[0]); box.append(mkSay('h3', 'wk-sec-h', () => LG.say('Our stories'))); const add = l => { for (const id of l){ const b = btn('wk-ev story'); b.dataset.hover = 'tone'; b.style.setProperty('--hue', hueOf(id)); b.append(mk('i'), mk('span', 'nm', EV[id].title), mk('span', 'wh', EV[id].when)); b.addEventListener('click', () => openEvent(id)); const lit = v => { const m = ghosts.find(m => m.id0 === id); if (m){ m.el.classList.toggle('lit', v); tagsDue = true; } }; b.addEventListener('pointerenter', () => lit(true)); b.addEventListener('pointerleave', () => lit(false)); b.addEventListener('focus', () => lit(true)); b.addEventListener('blur', () => lit(false)); box.append(b); } }; add(st.slice(0, 4)); if (st.length > 4){ const m = btnSay('riff-atlas-step wk-more', () => LG.say('Show {n} more', {n:st.length - 4})); m.dataset.hover = 'float'; m.addEventListener('click', () => { m.remove(); add(st.slice(4)); }); box.append(m); } root.append(box); }
      const dated = k => P.kinds[k].list.reduce((n, a) => n + (a.yr ? 1 : 0), 0), order = T.sort((a, b) => (L[b] || 0) - (L[a] || 0) || dated(b) - dated(a) || P.kinds[b].n - P.kinds[a].n), first = order.filter(k => L[k]); if (first.length && order.length > 1) root.append(mkSay('p', 'wk-first', () => LG.say('Your topics come first: {topics}.', {topics:new Intl.ListFormat([LG.get(), 'en'], {type:'unit', style:'short'}).format(first.slice(0, 3).map(k => LG.sayOf(KINDS[k].label)))})));
      for (const k of order){ const q = P.kinds[k], box = mk('section', 'wk-sec'), h = mk('h3', 'wk-sec-h'), i = mk('i'); i.style.background = HUE[k]; h.append(i, mkSay('span', null, () => LG.sayOf(KINDS[k].label)), mkSay('span', 'ct', () => num(q.n))); box.append(h); rowsOf(byYear(q.list.slice(0, 5)), box); if (q.list.length > 5){ const m = btnSay('riff-atlas-step wk-more', () => q.n > q.list.length ? LG.say('Show the {n} longest', {n:q.list.length}) : LG.say('Show all {n}', {n:q.n})); m.dataset.hover = 'float'; m.addEventListener('click', () => {
        const a = box.querySelector('.wk-ev'), y0 = a.getBoundingClientRect().top, h0 = h.getBoundingClientRect().top, eye = eyeAt() + 8; m.remove(); rowsOf(byYear(q.list), box);
        const h1 = h.getBoundingClientRect().top, put = h0 - (a.getBoundingClientRect().top - h1 - (y0 - h0)), d = h1 - (h0 >= eye ? Math.max(eye, put) : put); if (Math.abs(d) >= .5) scrollToY(top() + d); }); box.append(m); } root.append(box); }
      if (!nT && !P.stories.length && P.n) root.append(mkSay('p', 'wk-first', () => LG.say('Wikipedia has no event articles pinned here. These are the places.')));
      const pl = Object.keys(PLACES).filter(k => P.kinds[k]); if (pl.length){ const box = mk('section', 'wk-sec'); box.append(mkSay('h3', 'wk-sec-h', () => LG.say('Places here'))); for (const k of pl){ const q = P.kinds[k], d = mk('details', 'wk-pl'), s = mk('summary'), i = mk('i'); i.style.background = HUE[k]; s.append(i, mkSay('span', 'nm', () => LG.sayOf(PLACES[k][0])), mkSay('span', 'ct', () => num(q.n))); s.dataset.hover = 'tone'; d.append(s); d.addEventListener('toggle', () => { if (d.open){ shownKinds.add(k); if (d.children.length === 1){ rowsOf(q.list.slice(0, 30), d); if (q.n > 30) d.append(mkSay('p', 'wk-first', () => LG.say('The {n} longest articles.', {n:30}))); } } else shownKinds.delete(k); dots(); }); box.append(d); } root.append(box); }
      if (WET.test(k)){ const spot = mk('div'); (root.querySelector('.wk-sec') || root.lastChild).before(spot); unpinned(spaced(nm)).then(l => { if (art !== mine || !l.length) return; const box = mk('section', 'wk-sec wk-nopin'); box.append(mkSay('h3', 'wk-sec-h', () => LG.say('Named for it, not pinned on Wikipedia'))); for (const a of l){ const b = btn('wk-ev'), m = mk('span', 'nm', a.t); b.dataset.hover = 'tone'; m.append(mk('span', 'wh', a.d)); b.append(m); b.addEventListener('click', () => read(a.t)); box.append(b); } spot.replaceWith(box); }); }
      if (mine.y) scrollToY(mine.y);
      const V = p => vec(p[1], p[0]); for (const r of P.shape){ const el = line('wk-edge' + (P.line ? ' river' : ''), r.map(V), -2000); if (el && P.line) el.classList.add('open'); } const all = P.shape.flat().map(p => ({lat:p[1], lon:p[0]})); const aim = hold(all.filter((_, i) => i % Math.ceil(all.length/200) === 0), 1.03), w = (aim.dist - 1.25)/4.6; if (w < .2) aim.dist = 1 + Math.max(.034, w*(small() ? 5 : 3.4)); g.animateTo(P.ring ? aim : clearAim(aim), 1300);
      ghosts = P.stories.map((id, i) => { const m = place({lat:EV[id].lat, lon:EV[id].lon, name:EV[id].title}, i, hueOf(id), 0, EV[id].title, () => openEvent(id)); m.el.classList.add('wk-spot', 'wk-mine', 'wk-quiet'); m.id0 = id; return m; }); tagsDue = true; dots();
    }).catch(e => { gotPlace.delete(mine.t); if (art !== mine) return; ourWords(wait, e => { e.textContent = LG.say('This place did not load.'); }); const a = btnSay('riff-atlas-step', () => LG.say('Try again')); a.dataset.hover = 'float'; a.addEventListener('click', () => { keepArt = true; sync(); }); wait.after(a); if (!(e instanceof TypeError) || !/fetch/i.test(e.message)) console.error(e); });
  }
  const pageAt = k => wikiOf(k).at + '/wiki/' + encodeURIComponent(wikiOf(k).title);
  const asWritten = new Set(), sameTongue = (a, b) => a === b || /^zh/.test(a) && /^zh/.test(b);
  async function inMine(t){
    const want = LG.get(), own = wikiOf(t).lang; if (sameTongue(want, own)) return {t}; let m; try { m = await LG.versions(t); } catch (e){ return {t, want, lost:true}; }
    const title = m.get(want), v = {t, want, has:!!title, only:![...m.keys()].some(l => !sameTongue(l, own))}; if (title && !asWritten.has(t)) v.t = under(LG.join(want, title)); return v;
  }
  async function open2(t){
    let v = await inMine(t), D, key = null; try { D = await load(v.t); } catch (e){ if (v.t === t || e.status !== 404) throw Object.assign(e, {on:v.t}); D = await load(t); v = {...v, t, has:false, only:false}; }
    if (v.t === t) key = D.t; if (key && key !== t && v.want && !v.has && !v.lost){ v = await inMine(key); if (v.t !== key) D = await load(v.t); } return {D, v, key};
  }
  const theirs = () => LG.get() !== 'en' && LG.say('Only in {language}', {language:'~'}).replace(/[\u2068\u2069]/g, '') !== 'Only in ~';
  const langName = c => { if (!theirs()) return tongueOf(c); try { return new Intl.DisplayNames([LG.get()], {type:'language'}).of(/^zh/.test(c) ? 'zh' : c); } catch (e){ return tongueOf(c); } };
  const onlyIn = (own, v) => v.only ? LG.say('Only in {language}', {language:langName(own)}) : LG.say('Not in {language}. This is the {original} article.', {language:langName(v.want), original:langName(own)});
  function tongueLine(mine, D, v){
    if (!v.want) return null; const p = mk('p', 'wk-tongue'), own = wikiOf(mine.t).lang, sw = (f, go) => { const b = btnSay('wk-switch', f); b.dataset.hover = 'tone'; b.addEventListener('click', () => { b.disabled = true; go(); swapTongue(true); }); p.append(b); };
    if (mine.shown !== mine.t) sw(() => LG.say('Read it in {language}', {language:langName(own)}), () => asWritten.add(mine.t)); else if (v.has) sw(() => LG.say('Read it in {language}', {language:langName(v.want)}), () => asWritten.delete(mine.t));
    else if (v.lost){ p.append(mkSay('span', null, () => LG.say('We could not look for it in {language} just now.', {language:langName(v.want)}) + ' ')); sw(() => LG.say('Try again'), () => {}); } else p.append(onlyIn(own, v)); return p;
  }
  const asOriginal = new Set(), PIECE = /^(P|H[1-6]|LI|DT|DD|DIV|TD|TH|CAPTION|BLOCKQUOTE|FIGCAPTION|SUMMARY)$/, BLOCKY = /^(P|H[1-6]|UL|OL|LI|DL|DT|DD|DIV|TABLE|THEAD|TBODY|TFOOT|TR|TD|TH|CAPTION|BLOCKQUOTE|FIGURE|FIGCAPTION|SECTION|DETAILS|SUMMARY|PRE|HR)$/, APART = /^(P|UL|OL|DL|DIV|TABLE|BLOCKQUOTE|FIGURE|SECTION|DETAILS|PRE|HR)$/, HUSH = '.wk-ref,.wk-pic,.wk-held,.wk-play,.wk-map,.wk-note,.wk-math,.references,pre,code';
  let turning = null;
  function worthIt(n, s, D){
    if (!PIECE.test(n.nodeName) || !/\p{L}/u.test(s)) return false; if (n.lang && n.lang.split('-')[0] !== D.lang.split('-')[0]) return false; if (s.length < 90 && /\d\s*\u00b0\s*\d|\u5ea6\s*\d+\s*\u5206/.test(s)) return false;
    if (/^(TD|TH|CAPTION)$/.test(n.nodeName) && s === spaced(D.title)) return false; if (/^(TD|LI|DD)$/.test(n.nodeName)){ if (/\d/.test(s) && (s.match(/\p{L}+/gu) || []).every(w => w.length < 3 && /^[\p{Lu}\p{Ll}]/u.test(w))) return false; } return true;
  }
  function piecesOf(el, D){
    const out = []; (function walk(n){
      if (n.matches(HUSH)) return; if (n.matches('.wk-back:not(.wk-fold)')){ const q = n.querySelector(':scope > summary'); if (q && worthIt(q, q.textContent.trim(), D)) out.push({el:q}); return; }
      const deep = []; let own = ''; (function go(k){ for (const c of k.childNodes){ if (c.nodeType === 3) own += c.data; else if (c.nodeType === 1 && !c.matches(HUSH)){ if (BLOCKY.test(c.nodeName)){ deep.push(c); own += ' '; } else go(c); } } })(n);
      if (worthIt(n, own.trim(), D) && deep.every(d => APART.test(d.nodeName))) out.push({el:n}); for (const d of deep) walk(d);
    })(el); return out;
  }
  function tongueRun(mine, D, v, parts){ const t = {mine, D, v, ...parts, from:D.lang, to:v.want, state:'', n:0, ctl:new AbortController(), units:piecesOf(parts.el, D)}; for (const p of t.units){ const i = parts.heads.indexOf(p.el); if (i >= 0 || p.el.nodeName === 'SUMMARY') p.head = i; else p.fold = p.el.closest('.wk-fold'); } turning = t; paintTongue(t); weigh(t); return t; }
  const haltTongue = forget => { if (!turning) return; turning.ctl.abort(); clearTimeout(turning.late); if (forget) turning = null; };
  async function weigh(t){ const c = t.ctl, a = await LG.can(t.from, t.to); if (c.signal.aborted || turning !== t) return; t.state = a === 'none' ? 'none' : asOriginal.has(t.mine.t) ? 'off' : a === 'ready' ? 'on' : 'offer'; paintTongue(t); if (t.state === 'on') setOut(t); }
  function paintTongue(t){
    const p = t.line, had = p.contains(document.activeElement), from = {language:langName(t.from)}, act = (label, go) => { const b = btn('wk-switch', label); b.dataset.hover = 'tone'; b.addEventListener('click', go); p.append(' ', b); return b; }, ask = () => LG.say('Translate to {language}', {language:langName(t.to)}); p.textContent = ''; p.dir = 'auto'; t.bar = null; p.classList.toggle('two', t.state !== 'none');
   
    if (t.state === 'on' && (t.n || t.waiting)){ p.append(t.n ? LG.say('Translated from {language} by your browser', from) : LG.say('Translating from {language}\u2026', from)); act(LG.say('Show original'), () => asIs(t)); }
    else if (t.state === 'getting'){ const row = mk('span', 'wk-getting'); row.append(mk('i'), t.bar = mk('span', null, waitWords(t))); p.append(onlyIn(t.from, t.v), row); const b = act(LG.say('Stop'), () => { t.ctl.abort(); clearTimeout(t.late); t.state = 'offer'; paintTongue(t); }); row.append(b); }
    else if (t.state === 'retry'){ p.append(LG.say('The translator did not arrive.')); act(LG.say('Try again'), () => fetchTongue(t)); }
    else { p.append(onlyIn(t.from, t.v)); if (t.state === 'offer' || t.state === 'off') act(ask(), () => fetchTongue(t)); }
    if (had){ const b = p.querySelector('button'); if (b) b.focus({preventScroll:true}); }
  }
  const waitWords = t => t.got ? LG.say('Getting the translator, {percent}%', {percent:t.got}) : t.long ? LG.say('Still getting the translator\u2026') : LG.say('Getting the translator\u2026');
  function fetchTongue(t){
    const c = t.ctl = new AbortController(); t.got = null; t.long = false; clearTimeout(t.late); t.late = setTimeout(() => { t.long = true; if (t.bar && !c.signal.aborted) t.bar.textContent = waitWords(t); }, 12000); const q = LG.prepare(t.from, t.to, {signal:c.signal, onprogress:x => { const n = Math.round(x*100); if (n === t.got || t.state !== 'getting') return; t.got = n; if (t.bar) t.bar.textContent = waitWords(t); }});
    asOriginal.delete(t.mine.t); t.state = 'getting'; paintTongue(t); q.then(a => { if (c.signal.aborted || turning !== t) return; clearTimeout(t.late); t.state = a.ok ? 'on' : a.why === 'none' ? 'none' : a.why === 'click' ? 'offer' : 'retry'; paintTongue(t); if (a.ok) setOut(t); });
  }
  function setOut(t){ const c = t.ctl; t.late = setTimeout(() => { if (!t.n && !c.signal.aborted){ t.waiting = true; paintTongue(t); } }, 600); requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => carryOn(t)))); }
  async function askTitles(t){
    const D = t.D, all = D.titles || (D.titles = new Map()), have = all.get(t.to); if (have){ t.titles = have; return; } if (t.asking) return; t.asking = true; const c = t.ctl, w = wikiOf(D.t), code = LG.wiki(t.to).host.split('.')[0], M = t.titles = new Map(), to = new Map(), named = new Map(); let more = {};
    try {
      for (let i = 0; more && i < 8; i++){
        if (i) await new Promise(ok => setTimeout(ok, 400)); if (c.signal.aborted || turning !== t) return;
        const a = await fetch(w.at + '/w/api.php?' + new URLSearchParams({action:'query', generator:'links', titles:spaced(w.title), gplnamespace:0, gpllimit:'max', prop:'langlinks', lllang:code, lllimit:'max', redirects:1, format:'json', formatversion:2, origin:'*', ...more}), {credentials:'omit', signal:c.signal}); if (!a.ok) return; const j = await a.json(), q = j.query || {}; if (j.error) return;
        for (const x of [...(q.normalized || []), ...(q.redirects || [])]) to.set(x.from, x.to); for (const x of q.pages || []){ const l = x.langlinks && x.langlinks[0]; if (l) named.set(x.title, l.title); else if (!named.has(x.title)) named.set(x.title, null); } more = j.continue;
      }
      if (c.signal.aborted || turning !== t) return; for (const k of new Set([...t.el.querySelectorAll('a[data-t]')].map(x => x.dataset.t))){ let n = spaced(wikiOf(k).title); if (!named.has(n) && !to.has(n)) n = n[0].toUpperCase() + n.slice(1); for (let i = 0; i < 4 && to.has(n); i++) n = to.get(n); if (named.has(n)) M.set(k, named.get(n)); }
      all.set(t.to, M); let again = 0;
      for (const p of t.units) if (p.tried){ const L = [...(p.why === 'nothing' ? p.el.querySelectorAll('a[data-t]') : p.lost ? p.el.querySelectorAll('.wk-unplaced a[data-t]') : [])]; if (L.some(x => M.get(x.dataset.t))){ p.tried = false; again++; } } if (again) carryOn(t);
    } catch (e){} finally { t.asking = false; if (c.signal.aborted && !all.has(t.to)) t.titles = null; }
  }
  function standIn(p){ const x = p.stand = p.el.cloneNode(true); x.removeAttribute('id'); for (const y of x.querySelectorAll('[id]')) y.removeAttribute('id'); const shown = p.el.style.display; p.el.before(x); p.el.style.display = 'none'; return () => { x.remove(); p.stand = null; p.el.style.display = shown; if (!p.el.getAttribute('style')) p.el.removeAttribute('style'); }; }
  const foldedIn = p => p.fold && !p.fold.open, seenOf = p => foldedIn(p) ? p.fold.firstChild : p.stand || p.el;
  function atEye(t){ const U = t.units, eye = eyeAt(); let a = 0, b = U.length; while (a < b){ const m = a + b >> 1; if (seenOf(U[m]).getBoundingClientRect().bottom > eye) b = m; else a = m + 1; } return Math.min(a, U.length - 1); }
  function sightLine(t){ const i = atEye(t); if (i < 0) return null; const q = seenOf(t.units[i]).getBoundingClientRect(); return {i, el:foldedIn(t.units[i]) ? seenOf(t.units[i]) : t.units[i].el, eye:eyeAt(), top:q.top, h:q.height, hop:hops, w:innerWidth}; }
  function holdEye(a){ if (!a || !a.el.isConnected || a.w !== innerWidth || a.hop !== hops || top() < 1 || performance.now() < glideTo) return; const q = a.el.getBoundingClientRect(), was = a.top, want = was < a.eye ? a.eye - (a.eye - was)*(q.height/(a.h || 1)) : was, d = q.top - want; if (Math.abs(d) >= .5) scrollToY(top() + d); }
  function nextPiece(t){
    const U = t.units, i = atEye(t), lo = innerHeight*2.5, hi = eyeAt() - innerHeight, heads = () => U.find(p => p.head !== undefined && !p.tried); if (i < 0) return null; if (t.list && t.list.open){ const h = heads(); if (h) return h; }
    for (let k = i; k < U.length; k++) if (!U[k].tried && !foldedIn(U[k])){ if (U[k].el.getBoundingClientRect().top < lo) return U[k]; break; } for (let k = i - 1; k >= 0; k--) if (!U[k].tried && !foldedIn(U[k])){ if (U[k].el.getBoundingClientRect().bottom > hi) return U[k]; break; } return heads() || null;
  }
  async function carryOn(t){
    const c = t.ctl; if (t.busy === c || t.state !== 'on' || c.signal.aborted || turning !== t) return; t.busy = c; const n0 = t.n, over = () => c.signal.aborted || turning !== t; let bad = 0;
    try { while (!over()){
      const wait = glideTo - performance.now(); if (wait > 0){ await new Promise(ok => setTimeout(ok, wait + 60)); continue; } const p = nextPiece(t); if (!p || bad > 3) break; p.tried = true;
      let a = null, on2 = true; (function watch(){ if (on2 && !over()){ a = sightLine(t); requestAnimationFrame(watch); } })(); const back = p.said ? standIn(p) : null; if (back){ p.undo(); p.said = false; p.el.classList.remove('wk-said'); } const r = await LG.block(p.el, t.from, t.to, {signal:c.signal, titles:t.titles || undefined}); on2 = false; if (back) back();
      if (r.ok){ bad = 0; p.why = ''; land(t, p, r, !!back); holdEye(a); if (!t.titles) askTitles(t); } else { p.why = r.why; if (back){ p.undo = null; holdEye(a); } if (over()) break; if (r.why === 'nothing'){ if (/^(LI|DT|DD)$/.test(p.el.nodeName)) turnRound(t, p); if (!t.titles && p.el.querySelector('a[data-t]')) askTitles(t); } if (r.why === 'none' || r.why === 'download'){ t.state = r.why === 'none' ? 'none' : 'offer'; if (!t.n) paintTongue(t); break; } bad = r.why === 'slow' || r.why === 'failed' ? bad + 1 : 0; }
    } } finally { if (t.busy === c) t.busy = null; }
    if (over()) return; clearTimeout(t.late); if (!t.n && (t.waiting || bad > 3)){ t.waiting = false; if (bad > 3) t.state = 'retry'; paintTongue(t); } if (t.n > n0){ t.mine.links = [...t.el.querySelectorAll('a[data-t]')]; places(); }
  }
  const turnBox = (t, x) => { if (!t.turned) t.turned = new Map(); if (t.turned.has(x)) return; t.turned.set(x, x.getAttribute('dir')); x.dir = LG.rtl(t.to) ? 'rtl' : 'ltr'; };
  const turnRound = (t, p) => { if (LG.rtl(t.from) !== LG.rtl(t.to)) for (let x = p.el.parentElement; x && x !== t.el; x = x.parentElement) if (/^(UL|OL|DL|TABLE|BLOCKQUOTE)$/.test(x.nodeName)) turnBox(t, x); };
  function land(t, p, r, again){
    for (const x of p.el.children) if (APART.test(x.nodeName) && !x.lang){ x.lang = t.D.says; (t.kept || (t.kept = [])).push(x); }
    p.undo = r.undo; p.lost = r.unplaced; p.el.classList.add('wk-said'); p.said = true;
    turnRound(t, p);
    if (p.head >= 0 && t.list){ const ol = t.list.querySelector('ol'), b = ol.children[p.head].firstChild; if (!t.names) t.names = {ol:[ol.lang, ol.dir], was:new Map()}; if (!t.names.was.has(b)) t.names.was.set(b, b.textContent); b.textContent = p.el.textContent.trim(); ol.lang = t.to; ol.dir = LG.rtl(t.to) ? 'rtl' : 'ltr'; }
    if (again || ++t.n > 1) return; if (LG.rtl(t.from) !== LG.rtl(t.to)) for (const x of t.el.querySelectorAll('ul,ol,dl')) if (!t.units.some(u => x.contains(u.el))) turnBox(t, x); clearTimeout(t.late); paintTongue(t); if (t.acts) t.acts.style.display = 'none'; t.foot.append(t.tail = mkSay('span', 'wk-by', () => ' ' + LG.say('The {language} text here is a machine translation, made by your browser.', {language:langName(t.to)})));
  }
  function unsay(t){
    t.ctl.abort(); clearTimeout(t.late); const a = sightLine(t); for (const p of [...t.units].reverse()){ if (p.said) p.undo(); p.undo = null; p.lost = 0; p.why = ''; } for (const p of t.units){ if (p.said) p.el.classList.remove('wk-said'); p.said = p.tried = false; } if (t.turned) for (const [x, d] of t.turned) if (d === null) x.removeAttribute('dir'); else x.dir = d; t.turned = null; for (const x of t.kept || []) x.removeAttribute('lang'); t.kept = null;
    if (t.names){ for (const [b, w] of t.names.was) b.textContent = w; const ol = t.list.querySelector('ol'); [ol.lang, ol.dir] = t.names.ol; t.names = null; } if (t.acts) t.acts.style.display = ''; if (t.tail) t.tail.remove(); t.tail = null; t.n = 0; t.waiting = false; t.mine.links = [...t.el.querySelectorAll('a[data-t]')]; return a;
  }
  function asIs(t){ asOriginal.add(t.mine.t); const a = unsay(t); t.state = 'off'; paintTongue(t); holdEye(a); places(); }
  let turnDue = 0; for (const x of [panel, window]) x.addEventListener('scroll', () => { if (!turning || turnDue || turning.state !== 'on') return; turnDue = requestAnimationFrame(() => { turnDue = 0; if (turning) carryOn(turning); }); }, {passive:true});
  const eyeAt = () => small() ? stage.getBoundingClientRect().bottom : ceiling(), partsOf = el => [...el.children].filter(x => x.matches('section, details'));
  function spotIn(el){ const P = partsOf(el), eye = eyeAt(), R = P.map(x => x.getBoundingClientRect()); if (!P.length || R[0].top >= eye) return null; let i = R.findIndex(q => q.bottom > eye); if (i < 0) i = P.length - 1; return {i, eye, px:eye - R[i].top, n:P.length, part:Math.max(0, Math.min(1, (eye - R[i].top)/(R[i].height || 1))), whole:(eye - R[0].bottom)/Math.max(1, R[R.length - 1].bottom - R[0].bottom)}; }
  function seat(el, at0, exact){ const R = partsOf(el).map(x => x.getBoundingClientRect()); if (!R.length) return top(); if (exact) return top() + R[exact.i].top + exact.px - at0.eye; const y = at0.i === 0 ? R[0].top + at0.part*R[0].height : at0.n === R.length ? R[at0.i].top + at0.part*R[at0.i].height : R[0].bottom + at0.whole*(R[R.length - 1].bottom - R[0].bottom); return top() + y - at0.eye; }
  function settle(el, sit, then){ el.classList.add('wk-all'); sit(); const y1 = top(); requestAnimationFrame(() => requestAnimationFrame(() => { const held = el.isConnected && Math.abs(top() - y1) < 2; el.classList.remove('wk-all'); if (held){ sit(); if (then) then(); } })); }
  function swapTongue(hand){
    const mine = art, turnNo = ++renderSeq, was = root.querySelector('.wk'), still = () => art === mine && turnNo === renderSeq; open2(mine.t).then(({D, v, key}) => {
      if (!still()) return; const from = mine.shown + '|' + mine.script, y0 = top(), at0 = spotIn(was), seen = mine.seats || (mine.seats = new Map()), same = D.t + '|' + D.lang === from;
      if (same){ if (key) mine.t = key; const a = turning ? unsay(turning) : null; turning = null; const old = root.querySelector('.wk-tongue'), now = tongueLine(mine, D, v); if (old && now) old.replaceWith(now); else if (old) old.remove(); else if (now) root.querySelector('.riff-atlas-head').append(now); if (now && canTurn(v)) tongueRun(mine, D, v, {...mine.parts, line:now}); holdEye(a); places(); return; }
      const near = mine.landed && at0 && mine.landed.i === at0.i && Math.abs(mine.landed.px - at0.px) < 4, back = near ? seen.get(D.t + '|' + D.lang) : null; seen.set(from, at0); root.textContent = ''; const F = articleTop(mine), el = fill(mine, F, D, v, key), sit = () => scrollToY(seat(el, at0, back));
      if (at0){ settle(el, sit, () => { if (still()) mine.landed = spotIn(el); }); } else scrollToY(y0); if (hand){ const b = root.querySelector('.wk-switch'); if (b) b.focus({preventScroll:true}); } shownKey = ''; places();
    }).catch(e => { if (!still()) return; const b = root.querySelector('.wk-switch'), line = root.querySelector('.wk-tongue') || root.querySelector('.riff-atlas-head').appendChild(mk('p', 'wk-tongue')), again = btnSay('wk-switch', () => LG.say('Try again')); if (b) b.remove(); again.dataset.hover = 'tone'; again.addEventListener('click', () => { again.disabled = true; swapTongue(true); }); line.textContent = ''; line.append(mkSay('span', null, () => LG.say('{wikipedia} did not answer just now.', {wikipedia:wpName(e.on || mine.t)}) + ' '), again); if (!e.status && !(e instanceof TypeError)) console.error(e); });
  }
  function sayAgain(){
    if (!art) { forgetGone(); return; } const eye = eyeAt(), a = top() < 1 ? null : [...root.querySelectorAll('p,li,h2,h3,h4,td,th,figure,button,summary')].find(x => { const q = x.getBoundingClientRect(); return q.height && q.bottom > eye + 1 && !x.closest('.wk-top') && !inFold(x); }), y = a && a.getBoundingClientRect().top;
    forgetGone(); for (const [el, f] of [...spoken]) f(el); if (turning) paintTongue(turning); if (a && a.isConnected){ const d = a.getBoundingClientRect().top - y; if (Math.abs(d) >= .5) scrollToY(top() + d); }
  }
  window.addEventListener('atlobe:lang', e => { if (e.detail.code === e.detail.was){ sayAgain(); return; } haltTongue(); asWritten.clear(); asOriginal.clear(); called.clear(); sayAgain(); if (!on || !art || isPlace(art.t)) return; if (root.querySelector('.wk')) swapTongue(); else page(); });

  const canTurn = v => v.want && !v.has && !v.lost;
  function articleTop(mine){
    const here = atlas && at >= 0 ? EV[atlas.stops[at]] : null, prev = trailBack[trailBack.length - 1];
    const bar2 = mk('div', 'wk-top'), back = ourWords(btn('riff-back'), b => { b.title = b.textContent = BEHIND() + (prev ? nameOf(prev) : here ? here.title : atlas ? atlas.title : LG.say('Map')); }), out = away(mkSay('a', 'wk-go', () => LG.say('Wikipedia') + OUT), pageAt(mine.t)); back.dataset.hover = 'float'; back.addEventListener('click', goBack); bar2.append(back, out);
    const head = mk('header', 'riff-atlas-head'), kick = mkSay('p', 'riff-atlas-kick', () => { const k = wikiOf(mine.shown || mine.t); return k.en ? LG.say('Wikipedia article') : LG.say('{language} Wikipedia article', {language:langName(k.lang)}); }), h = mk('h2', 'riff-atlas-title', nameOf(mine.t)); head.append(kick, h); root.append(bar2, head); return {here, out, head, kick, h};
  }
  function fill(mine, F, D, v, key){
    haltTongue(true); const {here, out, head, kick, h} = F; if (key) mine.t = key; mine.shown = D.t; mine.script = D.lang; speak(h, D).textContent = spaced(D.title); kick.textContent = D.en ? LG.say('Wikipedia article') : LG.say('{language} Wikipedia article', {language:langName(D.lang)}); out.href = pageAt(D.t); if (!D.en) labelSay(out, () => LG.say('Open on {wikipedia}', {wikipedia:wpName(D.t)})); keepAddr();
    const ti = D.src.querySelector('head > title'), {el, heads} = build(D); if (ti && ti.textContent.trim()) h.textContent = ti.textContent.trim(); if (mine.shown !== mine.t) called.set(mine.t, h.textContent); else called.delete(mine.t); const line = tongueLine(mine, D, v); if (line) head.append(line);
    for (const id of oursOf(mine.t)) if (!here || id !== here.id){ const e = EV[id], b = btn('riff-atlas-thread'); b.dataset.hover = 'float'; b.style.setProperty('--other', hueOf(id)); const m = mk('span', 'main'); m.append(mk('span', 'nm', e.title), mkSay('span', 'wh', () => LG.say('On the globe \u00b7 {when}', {when:e.when}))); b.append(mk('span', 'dot'), m, mk('span', 'go', '\u2192')); b.addEventListener('click', () => openEvent(id)); root.appendChild(b); }
    const Q = D.en ? quotesFor(D.t) : null, hits = Q ? mark(el, Q.q) : [], acts = mk('div', 'riff-atlas-acts'); let k = -1, list = null;
    if (hits.length){ const n = hits.length, j = btnSay('riff-atlas-step', () => k >= 0 && n > 1 ? LG.say('Line {i} of {n}. Next', {i:k + 1, n}) : LG.say('{n, plural, one {Show the line our card came from} other {Show the # lines our card came from}}', {n})); j.dataset.hover = 'float'; j.addEventListener('click', () => { k = (k + 1)%hits.length; for (const m of root.querySelectorAll('.wk-ours.at')) m.classList.remove('at'); for (const m of hits[k]) m.classList.add('at'); openFold(hits[k][0]); scrollToY(top() + hits[k][0].getBoundingClientRect().top - (small() ? stage.getBoundingClientRect().bottom + 90 : ceiling() + 90), true); if (n > 1) j.textContent = LG.say('Line {i} of {n}. Next', {i:k + 1, n}); }); acts.appendChild(j); }
    if (heads.length > 2){ const c = list = mk('details', 'wk-contents'), ol = speak(mk('ol'), D); c.appendChild(mkSay('summary', null, () => LG.say('Contents'))); for (const x of heads){ const li = mk('li'), b = btn(null, x.textContent.trim()); b.dataset.hover = 'tone'; b.addEventListener('click', () => { c.open = false; requestAnimationFrame(() => scrollToY(top() + x.getBoundingClientRect().top - (small() ? stage.getBoundingClientRect().bottom + 60 : ceiling()) - 14, true)); }); li.appendChild(b); ol.appendChild(li); } c.appendChild(ol); c.addEventListener('toggle', () => { if (c.open && turning) carryOn(turning); }); if (acts.childNodes.length) root.appendChild(acts); root.appendChild(c); } else if (acts.childNodes.length) root.appendChild(acts);
    const foot = mk('p', 'wk-foot'); for (const f of [
      e => rich(e, LG.say('This is <a>{wikipedia}</a>\u2019s article as it stands today, laid out for Atlobe without its menus.', {wikipedia:wpName(D.t)}), D.en ? null : pageAt(D.t)),
      e => rich(e, LG.say('Its text is by <a>its contributors</a>, under {licence}.', {licence:'~'}), D.at + '/w/index.php?title=' + encodeURIComponent(D.title) + '&action=history', away(mk('a', null, 'CC BY-SA 4.0'), 'https://creativecommons.org/licenses/by-sa/4.0/')),
      e => { e.textContent = LG.say('Pictures carry their own licences.'); }]) foot.append(foot.childNodes.length ? ' ' : '', ourWords(mk('span'), f)); root.append(el, foot);
    mine.links = [...el.querySelectorAll('a[data-t]')]; mine.hits = hits.length; mine.asked = Q ? Q.q.length : 0; dress(); mine.parts = {el, heads, list, foot, acts:hits.length ? acts : null}; if (line && canTurn(v)) tongueRun(mine, D, v, {...mine.parts, line}); return el;
  }
  function page(){
    haltTongue(true); forgetGone();
    window.__hereDots = null; if (isPlace(art.t)){ renderSeq++; root.textContent = ''; root.style.setProperty('--atlas', 'var(--fg)'); herePage(art); return; }
    const turnNo = ++renderSeq, mine = art; root.textContent = ''; root.style.setProperty('--atlas', atlas ? atlas.color : 'var(--fg)'); const F = articleTop(mine), wait = mkSay('p', 'wk-wait', () => LG.say('Getting the article from {wikipedia}\u2026', {wikipedia:wpName(mine.t)})); wait.setAttribute('role', 'status'); root.append(wait); scrollToY(0);
    open2(mine.t).then(({D, v, key}) => {
      if (art !== mine || turnNo !== renderSeq) return; wait.remove(); const was = art.y && partAt.get(spotKey()), el = fill(mine, F, D, v, key);
      if (was && was.v === mine.shown) el.querySelectorAll('.wk-fold').forEach((f, i) => { f.open = !!was.folds[i]; });
      if (was && was.at0 && was.v === mine.shown){ const at0 = {...was.at0, eye:eyeAt()}, p = was.u && turning && turning.units[was.u.i]; settle(el, () => { if (!p) return scrollToY(seat(el, at0, at0)); const q = p.el.getBoundingClientRect(); scrollToY(top() + q.top - eyeAt() + (was.u.gap > 0 ? -was.u.gap : was.u.part*q.height)); }); } else if (art.y){ const y = art.y; scrollToY(y); requestAnimationFrame(() => { if (art === mine) scrollToY(y); }); } else if (art.frag){ const to = root.querySelector('#' + CSS.escape('wk-' + art.frag)); if (to){ openFold(to); scrollToY(top() + to.getBoundingClientRect().top - ceiling() - 60); } } places();
    }).catch(e => {
      if (art !== mine || turnNo !== renderSeq) return; ourWords(wait, x => { const v = {wikipedia:wpName(e.on || mine.t)}; x.textContent = e.status === 404 ? LG.say('{wikipedia} has no article under this name.', v) : LG.say('{wikipedia} did not answer just now.', v); }); if (e.status !== 404){ const a = btnSay('riff-atlas-step', () => LG.say('Try again')); a.dataset.hover = 'float'; a.addEventListener('click', () => { keepArt = true; sync(); }); wait.after(a); } if (!e.status && !(e instanceof TypeError)) console.error(e);
    });
  }
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a || !on || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button || 'out' in a.dataset) return; if (a.dataset.t){ e.preventDefault(); read(a.dataset.t, a.dataset.frag); return; }
    if (!a.closest('.riff-atlas, .riff-atlas-board, .riff-atlas-key2')) return; let u; try { u = new URL(a.href); } catch (x){ return; } if (u.hostname !== 'en.wikipedia.org' || u.searchParams.has('action')) return; const t = u.pathname.startsWith('/wiki/') ? dec(u.pathname.slice(6)) : u.searchParams.get('title'); if (!t || SPACES.test(t)) return; e.preventDefault(); e.stopPropagation(); read(t, u.hash ? dec(u.hash.slice(1)) : '');
  }, true);
  for (const [ev, v] of [['pointerover', true], ['pointerout', false]]) root.addEventListener(ev, e => { const a = e.target.closest('a[data-k]'), s = a && spotOf(a.dataset.t); if (s) glow(s.t, v); });
  document.addEventListener('keydown', e => { if (!art) return; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') e.stopPropagation(); if (e.key === 'Escape' && !(box && box.open)){ e.stopPropagation(); goBack(); } }, true);

  history.scrollRestoration = 'manual';

  const render1 = render; render = function(){ stage.classList.toggle('riff-wk-on', !!art); panel.classList.toggle('riff-wk-on', !!art); if (art) layer.style.setProperty('--atlas', atlas ? atlas.color : 'var(--fg)');
    if (!art){ haltTongue(true); window.__hereDots = null; unlay(); strip.hidden = true; busyAt++; clearTimeout(settleT); render1(); return; } page(); };
  const setWires1 = setWires; setWires = function(){ setWires1(); if (!art) return; stopRun(); wiresG.textContent = ''; for (const gh of ghosts) gh.el.remove(); ghosts = []; wires = []; shownKey = ''; if (web) web.visible = false; if (atlas) marks.forEach((m, i) => show(m, i === at)); };
  const fly1 = fly; fly = function(){ if (!art) fly1(); };
  const sync1 = sync; sync = function(){ if (!keepArt){ art = null; trailBack = []; } keepArt = false; sync1(); };
  keepAddr = function(){ const a = addr(), h = art ? (a ? a + '/' : '#') + 'w/' + encodeURIComponent(art.t) : a; if (h === lastAddr) return; const swap2 = lastAddr === null || (art && art.sent); if (!fromBack || (art && art.sent)) history[swap2 ? 'replaceState' : 'pushState'](null, '', h || location.pathname + location.search); if (art) art.sent = true; lastAddr = h; };
  const readAddr1 = readAddr; readAddr = function(){ const p = location.hash.replace(/^#/, '').split('/'), i = p.indexOf('w'), t = i >= 0 && p[i + 1] ? under(dec(p[i + 1])) : ''; art = t ? {t, sent:true} : null; trailBack = []; keepArt = true; const r = readAddr1(); if (art) art.y = posOf.get(spotKey()) || 0; return r; };
  const stop2 = stop; stop = function(){ stop2(); const e = EV[atlas.stops[at]], acts = root.querySelector('.riff-atlas-acts'), b = btnSay('riff-atlas-key', () => LG.say('Read the full article')); b.dataset.hover = 'float'; b.addEventListener('click', () => read(e.wiki)); if (acts) acts.prepend(b); };
  const stop4 = stop; stop = function(){ stop4(); const e = EV[atlas.stops[at]]; relink(e).then(more => { if (!more || art || cur() !== e || relinked.get(e.id + '!')) return; relinked.set(e.id + '!', true); scrollKeep = true; render(); if (face === 'ties'){ setWires(); fly(); } }); };
  const FULL = !!window.ATLAS_DATA.linksFull; COST.story = 60; if (!FULL){ const shelf4 = shelf; shelf = function(){ shelf4(); const b = root.querySelector('.riff-chain-box'); if (b) b.remove(); }; const stop5 = stop; stop = function(){ stop5(); for (const b of root.querySelectorAll('.riff-atlas-acts > .riff-atlas-step')) if (b.dataset.does === 'connect') b.remove(); }; const contents4 = contents; contents = function(){ contents4(); for (const b of root.querySelectorAll('.riff-atlas-acts > .riff-atlas-step')) if (b.dataset.does === 'flow') b.remove(); }; }
  const stop3 = stop; stop = function(){ stop3(); for (const h of root.querySelectorAll('.riff-atlas-threads > h3.label')){ if (h.dataset.part !== 'wiki-out' && h.dataset.part !== 'wiki-inn') continue; const rest = []; let n = h.nextElementSibling, k = 0; while (n && !n.matches('h3')){ if (n.matches('.riff-atlas-thread')) k++; if (k > 5) rest.push(n); n = n.nextElementSibling; }
    if (rest.length){ const more = btnSay('riff-atlas-step wk-more', () => LG.say('Show {n} more', {n:k - 5})); more.dataset.hover = 'float'; for (const x of rest) x.hidden = true; more.addEventListener('click', () => { for (const x of rest) x.hidden = false; more.remove(); }); rest[0].before(more); } } };
  if (g.wpCite){ const c0 = g.wpCite; try { g.wpCite = (t, s) => { const a = c0(t, s); if (a && on) a.textContent = a.textContent.replace(/\s*\u2197$/, ''); return a; }; } catch (e){} }
  window.__article = {here, read, back:goBack, get on(){ return art && {t:art.t, version:art.shown, links:art.links && art.links.length, hits:art.hits, asked:art.asked, shown:ghosts.map(m => m.t), say:sSay.textContent, tongue:turning && {state:turning.state, n:turning.n, of:turning.units.length, busy:!!turning.busy, tried:turning.units.filter(p => p.tried).length, lost:turning.units.reduce((n, p) => n + (p.said && p.lost || 0), 0), titles:turning.titles && [turning.titles.size, [...turning.titles.values()].filter(Boolean).length], why:turning.units.reduce((m, p) => { if (p.why) m[p.why] = (m[p.why] || 0) + 1; return m; }, {})}}; }, whole:v => (v ? sAll : sNow).click(), load, build, mark, spots, OURS};

  window.__story = {cast:id => cast(EV[id]).map(c => c.how + ' ' + c.id), earns:id => !!(MAPS[id] || EV[id].from || LAYERS.some(l => l.stop === id)), face:f => (f === 'ties' ? bTies : bOwn).click(), get on(){ return {face, marks:marks.filter(m => m.v !== OFF).length, ghosts:ghosts.filter(m => m.v !== OFF).length, wires:wires.length, date:yearEl.textContent}; }};
  }


  window.addEventListener('atlobe:lang', () => {
    const fields = () => [...document.querySelectorAll('.riff-chain-field')], held = fields().map(f => f.typed && f.typed());
    hush(); for (const fn of REDO) fn(); for (const m of marks.concat(ghosts)) if (m.words) m.words(); tagsDue = true;
    const typing = () => fields().forEach((f, i) => { if (held[i] && f.type) f.type(held[i]); });
    if (!on || stage.classList.contains('riff-wk-on')) typing(); if (!on) return; if (isHome()){ paint(); pick(); }
    if (stage.classList.contains('riff-wk-on')) return;
    legendBox(); if (!atlas && chain) chainKey(); if (yearEl.textContent === yearSaid) yearBox();
    if (!board.hidden){ const x = board.scrollLeft, y = board.scrollTop, l = whyCard && whyCard.link; buildBoard(); const w = l && [...board.querySelectorAll('.why')].find(w => w.link === l); if (w) w.click(); board.scrollTo(x, y); }
    const top = panel.scrollTop, page = scrollY, MORE = '.wk-more, [data-does="more"]', folded = root.querySelector(MORE), back = () => { panel.scrollTop = top; if (scrollY !== page) scrollTo(0, page); };
    scrollKeep = true; render(); if (!folded) for (const b of root.querySelectorAll(MORE)) b.click(); typing(); back(); requestAnimationFrame(back);
  });

  const RAW = 'gce-stories-original'; let raw = false, tries = null, piece = null, atWork = false, badRun = 0, tried = new Set();
  try { raw = localStorage.getItem(RAW) === '1'; } catch (e){} const setRaw = v => { raw = v; try { if (v) localStorage.setItem(RAW, '1'); else localStorage.removeItem(RAW); } catch (e){} };
  const pile2 = stage.querySelector('.riff-rd-pile'), line2 = mk('p', 'wk-tongue riff-tale'), TITLES = new Set([...EVENTS.map(id => EV[id].title), ...D.atlases.map(a => a.title)]), reading = () => stage.classList.contains('riff-wk-on');
  const small = () => matchMedia('(max-width:860px)').matches, downBy = () => small() ? scrollY : panel.scrollTop;
  function keepEye(fn){
    const eye = small() ? stage.getBoundingClientRect().bottom : panel.getBoundingClientRect().top, el = downBy() < 1 || reading() ? null : [...root.querySelectorAll('p,li,h2,h3,.nm,.wh')].find(x => { const q = x.getBoundingClientRect(); return q.height && q.bottom > eye + 1; }), a = el && el.getBoundingClientRect(); fn(); if (!a || !el.isConnected) return;
    const q = el.getBoundingClientRect(), d = q.top - (a.top < eye ? eye - (eye - a.top)*(q.height/(a.height || 1)) : a.top); if (Math.abs(d) >= .5) (small() ? window : panel).scrollBy({top:d, behavior:'instant'});
  }
  const langName = c => { const own = TL.get() !== 'en' && TL.say('Only in {language}', {language:'~'}).replace(/[\u2068\u2069]/g, '') !== 'Only in ~'; try { return new Intl.DisplayNames([own ? TL.get() : 'en'], {type:'language'}).of(/^zh/.test(c) ? 'zh' : c); } catch (e){ return c === 'en' ? 'English' : c; } };
  function writeAgain(only){
    for (const o of OUR) if (!o.el.isConnected) OUR.delete(o); else if (!only || o.wants.some(w => w.t === only.t && w.name === only.name)) o.paint();
    for (const m of marks.concat(ghosts)) if (m.words) m.words(); if (yearEl.textContent && yearEl.textContent === yearSaid) yearBox(); if (isHome() && (!only || marks.some(m => m.id && EV[m.id].title === only.t))) pick(); tagsDue = true;
  }
  const ROUTE = new Map(), ROUTED = new WeakMap(), BY_TITLE = new Map(EVENTS.map(id => [EV[id].title, id])); for (const p of Object.values(window.STORY_MAPS || {})) for (const s of p.steps) if (s.when) for (const w of [s.when, s.when.replace(/^.*?(\d{4})$/, '$1')]) ROUTE.set(`${s.name}, ${w}`, [s.name, w]);
  function routeTag(e){
    const t = e.textContent, was = ROUTED.get(e); if (was && t === was.out) return; const at = ROUTE.get(t); if (!at){ if (was) was.at = null; return; } if (was){ was.at = at; was.raw = t; was.paint(); return; }
    const me = {at, raw:t, out:t}; ROUTED.set(e, me); me.paint = () => { if (!me.at || ![me.out, me.raw].includes(e.textContent)) return; const [name, w] = me.at, n = T(name), d = dayText(w), x = n === name && d === w ? me.raw : commas([n, d]), b = e.parentNode; if (b && [me.out, me.raw].includes(b.getAttribute('aria-label'))) b.setAttribute('aria-label', x); me.out = x; if (e.textContent !== x){ e.textContent = x; const m = marks.concat(ghosts).find(m => m.el === b); if (m) m.tw = 0; tagsDue = true; } speaks(e, x === me.raw ? 'en' : TL.get()); };
    told(e, [at[0]], me.paint);
  }
  function takeIn(){
    for (const e of layer.querySelectorAll('.riff-atlas-tag')) routeTag(e);
    for (const e of root.querySelectorAll('.riff-atlas-thread .wh')) if (!HELD.has(e)){ const id = BY_TITLE.get((e.previousElementSibling || {}).textContent), w = id && EV[id].when; if (w && e.textContent === TL.say('On the globe \u00b7 {when}', {when:w})) told(e, [toSay(w)], () => { const x = TL.say('On the globe \u00b7 {when}', {when:dayText(w)}); if (e.textContent !== x) e.textContent = x; }); }
    const each = (box, sel, f) => { for (const e of box.querySelectorAll(sel)) if (!HELD.has(e)) f(e, e.textContent); };
    each(root, '.riff-st-step > b, .riff-st-way .riff-door-q', (e, t) => ours(e, t)); each(root, '.riff-st-step > span, .wk-ev.story > .wh', (e, t) => told(e, [toSay(t)], () => { const d = dayText(t); e.textContent = d; speaks(e, d === t ? 'en' : TL.get()); }));
    each(root, '.riff-atlas-thread .nm, .wk-ev.story > .nm', (e, t) => { if (TITLES.has(t)) ours(e, t, true); }); each(layer, '.riff-atlas-tag', (e, t) => { if (TITLES.has(t)) ours(e, t, true); });
  }
  const has = w => MEM.has(tale.code) && MEM.get(tale.code).has(wordsOf(w.t, w.name)), scopes = () => [reading() ? null : root, reading() ? null : layer, pile2.hidden ? null : pile2, whyCard, legendEl].filter(Boolean);
  function waiting(){
    const S = scopes(), H = innerHeight, out = new Map();
    for (const o of OUR){ if (o.quiet || !o.wants.length || !o.el.isConnected || o.el.closest('.riff-chain-field') || !S.some(s => s.contains(o.el))) continue; const w = o.wants.filter(w => /\p{L}/u.test(w.t) && !has(w)); if (!w.length) continue;
      const q = o.el.getBoundingClientRect(); if (!q.height || q.bottom < -H*.25 || q.top > H*1.5) continue; const rank = o.el.matches('.riff-atlas-head .riff-atlas-title') ? 0 : o.el.closest('.riff-atlas-head') || o.el.matches('.riff-atlas-lead') ? 1 : q.top < H && q.bottom > 0 ? 2 : 3;
      for (const x of w){ const k = wordsOf(x.t, x.name), was = out.get(k); if (!was || was.rank > rank) out.set(k, {...x, k, rank, y:q.top}); } }
    return [...out.values()].sort((a, b) => a.rank - b.rank || a.y - b.y);
  }
  const paper = document.body.appendChild(mk('div')); paper.hidden = true;
  async function sayOne(w, code, signal){
    const p = mk('p'), i = w.name ? w.t.indexOf(w.name) : -1; paper.replaceChildren(p); if (i < 0) p.textContent = w.t; else p.append(w.t.slice(0, i), mk('a', null, w.name), w.t.slice(i + w.name.length)); const r = await TL.block(p, 'en', code, {signal}); if (!r.ok) return r;
    let s = '', at = null; for (const n of p.childNodes){ if (n.nodeType === 1 && n.className === 'wk-unplaced') continue; if (n.nodeName === 'A') at = [s.length, s.length + n.textContent.length]; s += n.textContent; } return {ok:true, s:s.trimEnd(), at};
  }
  async function work(){
    if (atWork || tale.state !== 'on') return; atWork = true; const code = tale.code, live = () => tale.state === 'on' && tale.code === code;
    try { while (live() && badRun < 4){
      const w = waiting().find(w => !tried.has(w.k)); if (!w) break; const c = new AbortController(); piece = {k:w.k, c}; const r = await sayOne(w, code, c.signal); piece = null; if (!live()) break; if (c.signal.aborted) continue;
      if (r.why === 'none' || r.why === 'download'){ tale.state = r.why === 'none' ? 'none' : 'offer'; writeAgain(); lineUp(); break; } if (/^(slow|failed|stopped)$/.test(r.why)){ badRun++; tried.add(w.k); continue; }
      if (!MEM.has(code)) MEM.set(code, new Map()); MEM.get(code).set(w.k, r.ok ? {s:r.s, at:r.at} : null); if (r.ok){ badRun = 0; keepEye(() => { writeAgain(w); lineUp(); }); }
    } } finally { piece = null; atWork = false; }
    if (live() && badRun > 3 && !said()){ tale.state = 'retry'; lineUp(); } else if (tale.state === 'on' && tale.code !== code) work();
  }
  const said = () => [...OUR].some(o => o.el.isConnected && root.contains(o.el) && o.wants.some(w => known(w.t, w.name)));
  function lineUp(){
    const s = tale.state, home = !on || reading() || s === 'asking' || (s === 'none' && tale.code === 'en') ? null : root.querySelector('.riff-rd-next-box .riff-atlas-sub') || root.querySelector('.riff-atlas-head'); if (!home){ line2.remove(); return; }
    const had = line2.contains(document.activeElement), language = langName(tale.code), act = (label, go) => { const b = btn('wk-switch', label); b.dataset.hover = 'tone'; b.addEventListener('click', go); return b; }; line2.textContent = ''; line2.dir = 'auto'; tale.bar = null;
    if (s === 'none') line2.append(TL.say('Only in {language}', {language:langName('en')}));
    else if (s === 'on'){ const x = mk('span', said() ? '' : 'wait'); x.append(TL.say('Translated from {language} by your browser', {language:langName('en')}), ' ', act(TL.say('Show original'), () => { setRaw(true); halt(); tale.state = 'off'; keepEye(() => { writeAgain(); lineUp(); }); })); line2.append(x); }
    else if (s === 'getting'){ const row = mk('span', 'wk-getting'); row.append(mk('i'), tale.bar = mk('span', null, waitText()), act(TL.say('Stop'), () => { halt(); tale.state = 'offer'; lineUp(); })); line2.append(row); }
    else if (s === 'retry') line2.append(TL.say('The translator did not arrive.'), ' ', act(TL.say('Try again'), fetchIt)); else line2.append(act(TL.say('Translate to {language}', {language}), fetchIt));
    if (home.matches('header')){ if (line2.parentNode !== home || home.lastChild !== line2) home.append(line2); } else if (home.nextSibling !== line2) home.after(line2); if (had){ const b = line2.querySelector('button'); if (b) b.focus({preventScroll:true}); }
  }
  const waitText = () => tale.long ? TL.say('Still getting the translator\u2026') : TL.say('Getting the translator\u2026');
  function halt(){ if (tries) tries.abort(); tries = null; clearTimeout(tale.late); if (piece) piece.c.abort(); badRun = 0; tried = new Set(); }
  function fetchIt(){
    halt(); const c = tries = new AbortController(), code = tale.code, q = TL.prepare('en', code, {signal:c.signal}); setRaw(false); tale.long = false; tale.late = setTimeout(() => { tale.long = true; if (tale.bar && !c.signal.aborted) tale.bar.textContent = waitText(); }, 12000); tale.state = 'getting'; lineUp();
    q.then(a => { if (c.signal.aborted || tale.code !== code) return; clearTimeout(tale.late); tale.state = a.ok ? 'on' : a.why === 'none' ? 'none' : a.why === 'click' ? 'offer' : 'retry'; keepEye(() => { writeAgain(); lineUp(); }); work(); });
  }
  let asks = 0; async function askTale(){
    const my = ++asks, code = TL.get(); halt(); tale.code = code; tale.state = code === 'en' ? 'none' : 'asking'; writeAgain(); lineUp(); if (code === 'en') return; const a = await TL.can('en', code); if (my !== asks) return;
    tale.state = a === 'none' ? 'none' : a === 'download' ? 'offer' : raw ? 'off' : 'on'; keepEye(() => { writeAgain(); lineUp(); }); work();
  }
  const look = () => { takeIn(); lineUp(); if (piece && !waiting().some(w => w.k === piece.k)) piece.c.abort(); work(); }, seer = new MutationObserver(() => { look(); seer.takeRecords(); });
  for (const e of [root, layer, legendEl, board]) seer.observe(e, {childList:true, subtree:true}); seer.observe(pile2, {childList:true, attributes:true, attributeFilter:['hidden']});
  let lookDue = 0; for (const x of [panel, window]) x.addEventListener('scroll', () => { if (lookDue || tale.state !== 'on') return; lookDue = requestAnimationFrame(() => { lookDue = 0; work(); }); }, {passive:true});
  window.addEventListener('atlobe:lang', e => { if (e.detail.code === e.detail.was) lineUp(); else askTale(); }); askTale();
  window.__tale = {get state(){ return tale.state; }, reads:w => !!reads(w), get busy(){ return atWork; }, get left(){ return waiting().length; }, get kept(){ return MEM.has(tale.code) ? MEM.get(tale.code).size : 0; }, day:dayText, tuck:() => labels.map(a => ({tucked:a.tucked, text:a.w.textContent}))};
  }
  enter();
})();
