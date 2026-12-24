(function(){
  const first = location.hash.slice(1);
  let travel = null; window.addEventListener('popstate', e => { if (travel) travel(e); }, true);
  document.addEventListener('DOMContentLoaded', () => {
  const TL = window.__lang, G = window.__gce, core = window.__riffAtlas, panel = document.getElementById('panel'), stage = document.querySelector('.stage'), root = panel && panel.querySelector('.riff-atlas'), menu = document.getElementById('riff-cv-menu'), what = document.querySelector('.riff-cv-what');
  if (!TL || !G || !core || !root || !menu) return;
  const PAGES = ['about', 'settings'], small = matchMedia('(max-width:860px)');
  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, hover, fn) => { const b = mk('button', cls, text); b.type = 'button'; b.dataset.hover = hover; b.addEventListener('click', fn); return b; };
  const link = (text, href, cls) => { const a = mk('a', cls, text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; a.dataset.hover = 'tone'; return a; };
  const top = () => small.matches ? scrollY : panel.scrollTop, scrollToY = y => (small.matches ? window : panel).scrollTo({top:y, behavior:'auto'});
  const page = mk('div', 'riff-atlas riff-ui riff-about'); page.hidden = true; page.setAttribute('role', 'region'); root.after(page);
  let open = '', wasAt = 0, from = null, under = '', lastY = 0, quiet = false, forgot = null;

  function doors(where){
    const box = mk('div', 'riff-doors'); box.dataset.where = where;
    const words = () => { box.children[0].textContent = TL.say('About'); box.children[1].textContent = TL.say('Settings'); };
    for (const p of PAGES){ const b = btn('riff-door', '', 'tone', () => enter(p, b)); b.dataset.page = p; box.append(b); } words(); box.words = words; return box;
  }
  const low = doors('menu'); menu.append(low);
  const isHome = () => !!root.querySelector(':scope > .riff-atlas-head.shelf');
  function hang(){ if (isHome() && !root.querySelector(':scope > .riff-doors')) root.append(doors('home')); }

  const now = () => { const s = core.state, a = window.__article && window.__article.on, p = window.__picked ? window.__picked() : {}; return JSON.stringify([s.on, s.atlas, s.at, a && a.t, p.kinds, p.from, p.to, isHome()]); };
  const asked = () => { const h = location.hash.slice(1); return PAGES.includes(h) ? h : ''; };
  function show(p, by){
    if (!menu.hidden) what.click();
    if (!open){ wasAt = top(); from = by || null; under = now(); }
    open = p; forgot = null; page.hidden = false; panel.classList.add('riff-about-on'); draw(); scrollToY(0); lastY = 0; page.querySelector('.riff-back').focus({preventScroll:true});
  }
  function enter(p, by){ if (open) history.replaceState(history.state, '', '#' + p); else history.pushState({riffAbout:true}, '', '#' + p); show(p, by); }
  function hide(back){
    if (!open) return; open = ''; forgot = null; page.hidden = true; page.textContent = ''; panel.classList.remove('riff-about-on'); if (!back) return;
    scrollToY(wasAt); const door = from && (from.closest('#riff-cv-menu') ? what : from.isConnected ? from : root.querySelector(`.riff-door[data-page="${from.dataset.page}"]`)); if (door) door.focus({preventScroll:true});
  }
  function unaddress(){ if (!asked()) return; if (history.state && history.state.riffAbout){ quiet = true; history.back(); } else history.replaceState(null, '', location.pathname + location.search); }
  function leave(){ hide(true); unaddress(); }

  const hold = e => e.stopImmediatePropagation();
  travel = e => {
    if (quiet){ quiet = false; hold(e); return; }
    const p = asked(); if (p){ if (isHome()){ hold(e); show(p); } return; }
    if (open){ const home = !location.hash; if (home) hold(e); hide(home); }
  };
  window.addEventListener('popstate', () => { const p = asked(); if (p && !open) show(p); });
  window.addEventListener('keydown', e => {
    if (!open || e.key !== 'Escape' || e.isComposing || (e.target.closest && e.target.closest('input, textarea')) || document.querySelector('.riff-cv-menu:not([hidden]), .riff-pop:not([hidden]), .riff-rd-pile:not([hidden]), .wk-here:not([hidden]), dialog[open]')) return;
    e.preventDefault(); e.stopImmediatePropagation(); leave();
  }, true);
  for (const el of [panel, window]) el.addEventListener('scroll', () => { if (open) lastY = top(); }, {passive:true});
  new MutationObserver(() => {
    hang(); if (!open) return; if (now() === under){ if (top() !== lastY) scrollToY(lastY); return; }
    hide(); unaddress();
  }).observe(root, {childList:true});

  const head = (title, lead) => { const h = mk('header', 'riff-atlas-head'); h.append(mk('h2', 'riff-atlas-title', title)); if (lead) h.append(mk('p', 'riff-atlas-lead', lead)); return h; };
  const part = (title, ...rest) => { const s = mk('section', 'riff-ab-part'); s.append(mk('h3', 'label', title), ...rest); return s; };
  const woven = (text, nodes) => { const p = mk('p'); p.append(...G.weave(text, nodes)); return p; };
  const source = (names, ...lines) => { const li = mk('li'), b = mk('p', 'nm'); names.forEach(([t, h], i) => { if (i) b.append(' \u00b7 '); b.append(link(t, h)); }); li.append(b, ...lines.map(l => typeof l === 'string' ? mk('p', null, l) : l)); return li; };
  const list = (...items) => { const ul = mk('ul', 'riff-ab-src'); ul.append(...items); return ul; };
  const asks = (...rows) => { const ul = mk('ul', 'riff-ab-asks'); for (const [names, what] of rows){ const li = mk('li'); li.append(mk('b', null, names.join(' \u00b7 ')), mk('span', null, what)); ul.append(li); } return ul; };
  const jobs = (...lines) => { const ul = mk('ul', 'riff-ab-jobs'); ul.append(...lines.map(l => mk('li', null, l))); return ul; };
  const under1 = (fn, text, href) => { const n = {licence:link(text, href)}; return woven(fn(G.marks(n)), n); };

  const land = c => { const l = TL.get(); if (l === 'en' && c === 'CD') return 'DR Congo'; try { return new Intl.DisplayNames([l, 'en'], {type:'region'}).of(c); } catch (e){ return c; } };
  const names = (...bits) => { const p = mk('p'); p.append(...bits); return p; }, terms = {odbl:() => link('ODbL 1.0', 'https://opendatacommons.org/licenses/odbl/1-0/'), osm:() => link('OpenStreetMap', 'https://www.openstreetmap.org/copyright')};

  function about(){
    const D = window.ATLAS_DATA, A = window.__dots && window.__dots.about, facts = mk('ul', 'riff-about-list'), num = n => n.toLocaleString([document.documentElement.lang || 'en', 'en']);
    for (const [k, n] of [A && [TL.say('Wikipedia articles on the map'), A.articles], [TL.say('Longer stories'), D.atlases.length], [TL.say('Events in them'), window.__reads.EVENTS.length]].filter(Boolean)){ const li = mk('li'); li.append(mk('span', null, k), mk('b', null, num(n))); facts.append(li); }
    const day = A && /(\d{4})(\d\d)(\d\d)$/.exec(A.from || ''), date = day && new Date(Date.UTC(+day[1], day[2] - 1, +day[3])).toLocaleDateString([document.documentElement.lang || 'en', 'en'], {day:'numeric', month:'long', year:'numeric', timeZone:'UTC'});
    return [head(TL.say('About Atlobe'), TL.say('A globe you can read. Pick a city, a river, a range or a country and see what happened there, or pick a topic and watch where its stories fall.')), facts,
      part(TL.say('What it knows about you'), mk('p', 'riff-ab-say', TL.say('There is no account and no tracking code. What you have read and your settings stay in this browser.')), mk('p', 'riff-ab-say', TL.say('What you open has to be fetched. Each of these sees that request, as any website you visit does:')),
        asks([['Wikipedia', 'Wikimedia'], TL.say('Articles and their pictures')], [['Wikidata'], TL.say('Which article belongs to a place')], [['OpenFreeMap', 'Amazon S3'], TL.say('The map in view')], [['Google Fonts', 'cdnjs'], TL.say('Typefaces and libraries')], [['GitHub'], TL.say('This page itself')])),
      part(TL.say('Made by'), mk('p', 'riff-ab-say riff-ab-first', TL.say('People all over the world write Wikipedia, draw OpenStreetMap and look after Wikidata. Without them there would be nothing here to read.')),
        mk('p', 'riff-ab-say', TL.say('Claude agents wrote the code and the story cards, each with one job:')),
        jobs(TL.say('The map, from far away to close up'), TL.say('Reading an article beside the map'), TL.say('The menu and the dots'), TL.say('The menus in other languages'), TL.say('Matching places to their articles'), TL.say('The wording and the flow charts'), TL.say('The stories, from Wikipedia’s articles'), TL.say('Checking it all for mistakes'), TL.say('Getting it ready to publish')),
        mk('p', 'riff-ab-say', TL.say('Wikipedia, OpenStreetMap, Wikidata and Anthropic did not make Atlobe and do not endorse it.'))),
      part(TL.say('Words and facts'), list(
        source([['Wikipedia', 'https://en.wikipedia.org/']], under1(m => TL.say('Articles, and the shortened text in the longer stories, by Wikipedia’s authors under {licence}. Text taken from Wikipedia is shared here under the same licence.', m), 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'), ...(date ? [TL.say('The places on the map come from English Wikipedia as it was on {date}.', {date})] : [])),
        source([['Wikimedia', 'https://commons.wikimedia.org/']], TL.say('Pictures in articles, fetched as you read. Each keeps its own licence.')),
        source([['Wikidata', 'https://www.wikidata.org/']], under1(m => TL.say('Facts, under {licence}.', m), 'CC0', 'https://creativecommons.org/publicdomain/zero/1.0/')),
        source([['GeoNames', 'https://www.geonames.org/']], under1(m => TL.say('Cities, under {licence}.', m), 'CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/')))),
      part(TL.say('The map'), list(
        source([['\u00a9 OpenStreetMap', 'https://www.openstreetmap.org/copyright']], under1(m => TL.say('The drawn map, by OpenStreetMap contributors, under {licence}.', m), 'ODbL', 'https://opendatacommons.org/licenses/odbl/1-0/')),
        source([['OpenMapTiles', 'https://www.openmaptiles.org/']], TL.say('How the drawn map’s data is arranged.')),
        source([['OpenFreeMap', 'https://openfreemap.org/']], TL.say('Serves the drawn map.')),
        source([['Terrain Tiles', 'https://github.com/tilezen/joerd/blob/master/docs/attribution.md']], TL.say('Hills and sea floor on the drawn map. Its own sources are listed there.')),
        source([['Natural Earth', 'https://www.naturalearthdata.com/']], TL.say('Coastlines, borders, rivers and ranges, in the public domain.')),
        source([['us-atlas', 'https://github.com/topojson/us-atlas']], TL.say('US states, under the {licence} licence.', {licence:'ISC'})),
        source([['geoBoundaries', 'https://www.geoboundaries.org/']], names(link('Runfola et al., 2020', 'https://doi.org/10.1371/journal.pone.0231866')),
          names(land('NP') + ': Survey Department of Nepal, ', link('CC BY 3.0 IGO', 'https://creativecommons.org/licenses/by/3.0/igo/')),
          names(land('CD') + ' \u00b7 ' + land('MA') + ': ', terms.osm(), ', ', terms.odbl()),
          names(land('GH') + ': ', terms.osm(), ', ', link('CC BY-SA 2.0', 'https://creativecommons.org/licenses/by-sa/2.0/'), ' \u00b7 ', terms.odbl()),
          TL.say('The shapes made from these are shared here under the same licences.')),
        source([['NASA Earth Observatory', 'https://visibleearth.nasa.gov/']], TL.say('Satellite pictures: Blue Marble Next Generation and Black Marble 2016. NASA does not endorse this project.')))),
      part(TL.say('Type and code'), list(
        source([['Space Grotesk', 'https://fonts.google.com/specimen/Space+Grotesk'], ['Inter', 'https://fonts.google.com/specimen/Inter'], ['IBM Plex Mono', 'https://fonts.google.com/specimen/IBM+Plex+Mono']], under1(m => TL.say('The typefaces, under the {licence}.', m), 'SIL Open Font License', 'https://openfontlicense.org/')),
        source([['three.js', 'https://threejs.org/']], TL.say('Draws the globe, under the {licence} licence.', {licence:'MIT'})),
        source([['D3', 'https://d3js.org/'], ['TopoJSON', 'https://github.com/topojson/topojson']], TL.say('Shape the map, under the {licence} licence.', {licence:'ISC'})),
        source([['Unicode CLDR', 'https://cldr.unicode.org/']], names('\u00a9 Unicode, Inc., ', link('Unicode License v3', 'https://www.unicode.org/license.txt')))))];
  }

  function setRead(old){
    const R = window.__reads, at = {lat:G.view.lat, lon:G.view.lon, dist:G.view.dist}; R.setRead(old.map(r => r.id));
    if (old.length){ R.read.forEach((r, i) => Object.assign(r, old[i])); try { localStorage.setItem('gce-riff-read', JSON.stringify(R.read)); } catch (e){} core.toMap(); }
    G.animateTo(at, 1); hang(); redraw('read');
  }
  function settings(){
    const look = window.__riff.look, pick = (name, key, opts, get, set) => { const seg = mk('div', 'riff-seg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', name); for (const [v, t] of opts){ const b = btn(null, t, 'tone', () => { set(v); for (const x of seg.children) x.setAttribute('aria-pressed', String(x.dataset.v === v)); }); b.dataset.v = v; b.dataset.key = key + v; b.setAttribute('aria-pressed', String(get() === v)); seg.append(b); } return part(name, seg); };
    const theme = pick(TL.say('Theme'), 'theme-', [['auto', TL.say('Auto')], ['light', TL.say('Light')], ['dark', TL.say('Dark')]], () => look(), look), far = pick(TL.say('Distances'), 'unit-', [['mi', TL.say('Miles')], ['km', TL.say('Kilometres')]], () => TL.unit(), u => TL.setUnit(u));
    const code = TL.get(), own = (TL.list.find(l => l.code === code) || {name:code}).name, name = /^(ka|tok)$/.test(code) ? own : own[0].toLocaleUpperCase(code) + own.slice(1), tongue = btn('riff-atlas-step', name, 'float', () => { const b = document.querySelector('.riff-lang-btn'); if (b) b.click(); }); tongue.lang = code; tongue.dataset.key = 'lang'; tongue.setAttribute('aria-haspopup', 'dialog');
    const n = window.__reads.read.length, row = mk('div', 'riff-ab-row'), say1 = mk('p', 'riff-ab-say', forgot ? TL.say('Cleared.') : n ? TL.say('{n, plural, one {# event} other {# events}}, kept in this browser only and used to pick what you read next.', {n}) : TL.say('Nothing yet. Events you open are kept in this browser only and used to pick what you read next.')); say1.setAttribute('role', 'status');
    const act = forgot ? btn('riff-atlas-step', TL.say('Undo'), 'float', () => { const o = forgot; forgot = null; setRead(o); }) : n ? btn('riff-atlas-step', TL.say('Clear what you have read'), 'float', () => { forgot = window.__reads.read.map(r => ({...r})); setRead([]); }) : null; if (act) act.dataset.key = 'read'; row.append(say1); if (act) row.append(act);
    return [head(TL.say('Settings')), theme, part(TL.say('Language'), tongue), far, part(TL.say('What you have read'), row)];
  }
  function draw(){
    const bar = mk('div', 'wk-top'); bar.append(btn('riff-back', TL.say('← Map'), 'float', leave)); page.setAttribute('aria-label', open === 'about' ? TL.say('About') : TL.say('Settings'));
    page.replaceChildren(bar, ...(open === 'about' ? about() : settings()));
  }
  function redraw(key){ if (!open) return; const y = lastY, a = document.activeElement, k = key || (page.contains(a) && a.dataset.key); draw(); scrollToY(y); lastY = y; if (k){ const b = page.querySelector(`[data-key="${k}"]`); if (b) b.focus({preventScroll:true}); } }

  window.addEventListener('atlobe:lang', () => { for (const d of document.querySelectorAll('.riff-doors')) d.words(); redraw(); });
  window.addEventListener('atlobe-dots', () => { if (open === 'about') redraw(); });
  hang(); if (PAGES.includes(first)){ history.replaceState(null, '', '#' + first); show(first); }
  window.__about = {open:enter, close:leave, get on(){ return open; }};
  });
})();
