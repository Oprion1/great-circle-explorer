(function(){
  const KEY = 'gce-lang';
  const NAMES = {af:'Afrikaans', am:'አማርኛ', ar:'العربية', az:'azərbaycanca', be:'беларуская', bg:'български', bn:'বাংলা', br:'brezhoneg', bs:'bosanski', ca:'català', co:'corsu', cs:'čeština', cy:'Cymraeg', da:'dansk', de:'Deutsch', el:'Ελληνικά', en:'English', eo:'Esperanto', es:'español', et:'eesti', eu:'euskara', fa:'فارسی', fi:'suomi', fr:'français', fy:'Frysk', ga:'Gaeilge', gd:'Gàidhlig', he:'עברית', hi:'हिन्दी', hr:'hrvatski', hu:'magyar', hy:'հայերեն', id:'Bahasa Indonesia', is:'íslenska', it:'italiano', ja:'日本語', ka:'ქართული', kk:'қазақша', kn:'ಕನ್ನಡ', ko:'한국어', ku:'kurdî', la:'Latina', lb:'Lëtzebuergesch', lt:'lietuvių', lv:'latviešu', mk:'македонски', ml:'മലയാളം', mr:'मराठी', ms:'Bahasa Melayu', mt:'Malti', nl:'Nederlands', no:'norsk', oc:'occitan', pa:'ਪੰਜਾਬੀ', pl:'polski', pnb:'پنجابی', pt:'português', rm:'rumantsch', ro:'română', ru:'русский', sk:'slovenčina', sl:'slovenščina', sq:'shqip', sr:'српски', sv:'svenska', sw:'Kiswahili', ta:'தமிழ்', te:'తెలుగు', th:'ไทย', tok:'toki pona', tr:'Türkçe', uk:'українська', ur:'اردو', vi:'Tiếng Việt', 'zh-Hans':'简体中文', 'zh-Hant':'繁體中文'};
  const RTL = new Set(['ar', 'fa', 'he', 'pnb', 'ur']), NOTAG = new Set(['mr', 'ms', 'sw']), OLD = {nb:'no', nn:'no', iw:'he', in:'id'};
  const has = c => typeof c === 'string' && Object.hasOwn(NAMES, c), zh = c => c === 'zh-Hans' || c === 'zh-Hant';
  const list = Object.freeze(Object.keys(NAMES).map(code => Object.freeze({code, name:NAMES[code], rtl:RTL.has(code)})));

  function match(tag){
    if (has(tag)) return tag; const p = String(tag || '').toLowerCase().split(/[-_]/), c = Object.hasOwn(OLD, p[0]) ? OLD[p[0]] : p[0];
    if (c === 'zh') return p.includes('hant') || (!p.includes('hans') && p.some(x => /^(tw|hk|mo)$/.test(x))) ? 'zh-Hant' : 'zh-Hans';
    if (c === 'pa' && (p.includes('arab') || p.includes('pk'))) return 'pnb';
    return has(c) ? c : null;
  }
  function first(){
    try { const v = localStorage.getItem(KEY); if (has(v)) return v; } catch (e){}
    for (const t of navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]){ const c = match(t); if (c) return c; }
    return 'en';
  }

  const src = (document.currentScript && document.currentScript.src) || '', base = src.replace(/story-lang\.js.*$/, 'lang/'), ver = (src.match(/\?.*$/) || [''])[0], files = new Map(), rules = new Map();
  function phrases(c){
    if (c === 'en') return Promise.resolve(null); const f = files.get(c); if (f) return Promise.resolve(f);
    return Promise.resolve().then(() => fetch(base + c + '.json' + ver)).then(r => r.ok ? r.json() : null).then(o => { if (!o || typeof o !== 'object' || Array.isArray(o)) return null; files.set(c, o); return o; }).catch(() => null);
  }
  const rule = c => { let r = rules.get(c); if (!r){ const l = c === 'en' ? 'en-US' : [c, 'en-US']; rules.set(c, r = {num:new Intl.NumberFormat(l), plural:new Intl.PluralRules(l)}); } return r; };
  const closing = (s, i) => { let d = 0; for (; i < s.length; i++) if (s[i] === '{') d++; else if (s[i] === '}' && !--d) return i; throw new Error('a brace is left open'); };
  function fill(s, vars, r, n){
    let out = ''; const show = v => typeof v === 'number' ? r.num.format(v) : String(v);
    for (let i = 0; i < s.length; i++){
      if (s[i] === '#' && n !== undefined){ out += show(n); continue; }
      if (s[i] !== '{'){ out += s[i]; continue; }
      const e = closing(s, i), body = s.slice(i + 1, e), m = body.match(/^\s*(\w+)\s*(?:,\s*plural\s*,([^]*))?$/); if (!m) throw new Error('not a slot: ' + body);
      const [, name, forms] = m, v = vars && Object.hasOwn(vars, name) ? vars[name] : undefined;
      if (v === undefined || v === null) out += '{' + name + '}';
      else if (forms === undefined) out += typeof v === 'string' && v && RTL.has(on) ? '\u2068' + v + '\u2069' : show(v);
      else {
        const F = {}; for (let j = 0; j < forms.length;){ const h = forms.slice(j).match(/^\s*(=\d+|[a-z]+)\s*(?=\{)/); if (!h){ if (forms.slice(j).trim()) throw new Error('not a form: ' + forms.slice(j)); break; } const a = j + h[0].length, b = closing(forms, a); F[h[1]] = forms.slice(a + 1, b); j = b + 1; }
        const f = F['=' + v] ?? F[r.plural.select(+v)] ?? F.other; if (f === undefined) throw new Error('no "other" form'); out += fill(f, vars, r, +v);
      }
      i = e;
    }
    return out;
  }
  const marked = (() => { try { return /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).get('say') === 'test'; } catch (e){ return false; } })();
  const say = (key, vars) => marked ? '⟦' + phrase(key, vars) + '⟧' : phrase(key, vars);
  let known = null; const lists = () => { if (!known) try { const x = new XMLHttpRequest(); x.open('GET', base + 'phrases.json?' + Date.now(), false); x.send(); known = JSON.parse(x.responseText); } catch (e){ known = {}; } return known; };
  function sayOf(label){
    if (label === undefined || label === null || label === '') return ''; label = String(label); const f = files.get(on), t = on !== 'en' && f && Object.hasOwn(f, label) && typeof f[label] === 'string' && f[label] || label;
    return marked ? '⟦' + (Object.hasOwn(lists(), label) ? '' : '?') + t + '⟧' : t;
  }
  const UNIT = 'gce-unit', MILES = new Set(['US', 'GB', 'LR', 'MM']); let chose;
  const region = () => { const l = (navigator.languages && navigator.languages[0]) || navigator.language; try { return new Intl.Locale(l).region || ''; } catch (e){ return ''; } };
  function unit(){ let u = chose; if (u === undefined) try { u = localStorage.getItem(UNIT); } catch (e){} return u === 'mi' || u === 'km' ? u : MILES.has(region()) ? 'mi' : 'km'; }
  function setUnit(u){
    if (u !== null && u !== 'mi' && u !== 'km') return unit(); const was = unit(); chose = undefined; try { if (u) localStorage.setItem(UNIT, u); else localStorage.removeItem(UNIT); } catch (e){ chose = u; }
    if (unit() !== was) tell(on); return unit();
  }
  const lengths = new Map();
  function far(km, step){
    const u = unit(), id = on + u; let v = u === 'mi' ? km/1.609344 : +km; v = step ? Math.round(v/step)*step : v >= 9.95 ? Math.round(v) : v > 0 ? Math.max(.1, Math.round(v*10)/10) : v; let f = lengths.get(id);
    if (!f){
      const make = (l, unitDisplay) => new Intl.NumberFormat(l, {style:'unit', unit:u === 'mi' ? 'mile' : 'kilometer', unitDisplay, maximumFractionDigits:1}), word = f => f.formatToParts(2).filter(p => p.type === 'unit').map(p => p.value).join(''), en = make('en-US', 'long');
      f = on === 'en' ? en : make([on, 'en-US'], 'long'); if (on !== 'en' && word(f) === word(en)) f = make([on, 'en-US'], 'short'); lengths.set(id, f);
    }
    return marked ? '⟦' + f.format(v) + '⟧' : f.format(v);
  }
  let share = null;
  async function words(code){
    const c = match(code); if (c === 'en') return 'all'; if (!c) return 'none'; if (!share) share = Promise.resolve().then(() => fetch(base + 'done.json' + ver, {cache:'no-cache'})).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(o => o && typeof o === 'object' ? o : {}); const mine = share;
    try { const o = await mine, x = Object.hasOwn(o, c) ? +o[c] : 0; return x >= .9 ? 'all' : x > 0 ? 'some' : 'none'; } catch (e){ if (share === mine) share = null; return 'none'; }
  }
  function phrase(key, vars){
    key = String(key); const f = files.get(on); if (on !== 'en' && f && Object.hasOwn(f, key) && typeof f[key] === 'string' && f[key]) try { return fill(f[key], vars, rule(on)); } catch (e){}
    if (key.includes('{')) try { return fill(key, vars, rule('en')); } catch (e){} return key;
  }

  const html = document.documentElement, was0 = {lang:html.getAttribute('lang'), dir:html.getAttribute('dir')}, put = (k, v) => { if (html.getAttribute(k) === v) return; if (v === null) html.removeAttribute(k); else html.setAttribute(k, v); };
  let on = first(), turns = false;
  const dress = () => { put('lang', files.has(on) ? on : was0.lang); if (turns) put('dir', RTL.has(on) ? 'rtl' : on === 'en' ? was0.dir : 'ltr'); };
  const tell = was => window.dispatchEvent(new CustomEvent('atlobe:lang', {detail:{code:on, was, rtl:RTL.has(on)}}));
  const fetchFor = c => { const had = files.has(c); return phrases(c).then(f => { if (f && !had && on === c){ dress(); tell(c); } return on; }); };
  function set(code, opts){
    const c = match(code); if (!c) return Promise.resolve(on); const was = on; on = c; if (opts && opts.dir) turns = true;
    try { localStorage.setItem(KEY, c); } catch (e){}
    dress(); if (c !== was) tell(was); return fetchFor(c);
  }

  function tags(code){
    const c = match(code === undefined ? on : code) || 'en'; if (c === 'en') return ['name:en', 'name:latin'];
    const own = c === 'zh-Hans' ? ['name:zh-Hans', 'name:zh', 'name:zh-Hant'] : c === 'zh-Hant' ? ['name:zh-Hant', 'name:zh', 'name:zh-Hans'] : c === 'sr' ? ['name:sr', 'name:sr-Latn'] : NOTAG.has(c) ? [] : ['name:' + c];
    return [...own, 'name:en', 'name:latin', 'name'];
  }
  const wiki = code => { const c = match(code === undefined ? on : code) || 'en'; return zh(c) ? {host:'zh.wikipedia.org', headers:{'Accept-Language':c.toLowerCase()}} : {host:c + '.wikipedia.org', headers:{}}; };
  function split(key){
    const s = String(key ?? ''), i = s.indexOf(':'), c = i > 0 && i < s.length - 1 ? s.slice(0, i) : '';
    return c === 'zh' ? {lang:zh(on) ? on : 'zh-Hans', title:s.slice(3)} : has(c) ? {lang:c, title:s.slice(i + 1)} : {lang:'en', title:s};
  }
  function join(lang, title){
    const c = match(lang), t = String(title ?? ''); if (!c) return null; if (c !== 'en') return (zh(c) ? 'zh' : c) + ':' + t;
    const back = split(t); return back.lang === 'en' && back.title === t ? t : 'en:' + t;
  }

  const WD = 'https://www.wikidata.org/w/api.php?format=json&formatversion=2&origin=*&', LIMIT = 8000, seen = new Map();
  function remember(k, job){
    const old = seen.get(k); if (old) return old; const c = new AbortController(), end = Date.now() + LIMIT, late = setTimeout(() => c.abort(new Error('Wikidata took too long')), LIMIT); let waited = false;
    const ask = async q => {
      const r = await fetch(WD + new URLSearchParams(q), {credentials:'omit', signal:c.signal});
      if (r.status === 429 && !waited){ waited = true; const ms = 1000*(+r.headers.get('retry-after') || 3); if (Date.now() + ms < end){ await new Promise(ok => setTimeout(ok, ms)); return ask(q); } }
      if (!r.ok) throw Object.assign(new Error('Wikidata HTTP ' + r.status), {status:r.status}); const j = await r.json(); if (j.error) throw new Error('Wikidata: ' + j.error.code); return j;
    };
    const p = job(ask).finally(() => clearTimeout(late)); seen.set(k, p); p.catch(() => seen.delete(k)); if (seen.size > 400) seen.delete(seen.keys().next().value); return p;
  }
  const spaced = t => String(t).replace(/_/g, ' ').trim(), site = c => (zh(c) ? 'zh' : c) + 'wiki';
  const editions = links => new Map(list.filter(l => links && links[site(l.code)]).map(l => [l.code, links[site(l.code)].title]));
  function versions(key){
    const {lang, title} = split(key), t = spaced(title); if (!t || /[|#<>[\]{}]/.test(t)) return Promise.resolve(new Map());
    return remember('v|' + site(lang) + '|' + t, async ask => { const j = await ask({action:'wbgetentities', sites:site(lang), titles:t, normalize:1, props:'sitelinks'}); return editions((Object.values(j.entities || {})[0] || {}).sitelinks); }).then(m => new Map(m));
  }

  const KM = {village:10, town:15, peak:10, city:25, lake:60, island:100, state:300, sea:800, country:1000, continent:2500, ocean:3000}, SOMEWHERE = 25;
  const OWN = new Map(('af 258|am 115|ar 79 398 805 810 817 822 842 846 851 858 878 986 1016 1045 1049 6250 219060|ar,fr 262 948 1025 1028|ar,ku 796|az 227|be,ru 184|bg 219|bn 902|bs,sr,hr 225|ca 228|cs 213|cy,gd,ga 145|da 35 4628 756617|de 40 183 347 16957|de,fr,it,rm 39|el 41|el,tr 229 644636|es 96 241 298 414 419 717 733 736 739 750 774 783 786 792 800 804 811 1183|es,ca,eu,oc 29|es,fr,pt 983|et 191|fa 794 889|fi,sv 33|fr 16 142 235 686 790 912 929 945 962 965 967 971 1000 1006 1008 1009 1019 1027 1032 1041 1042 3769 17063 17070 25362 30971 33788 34617 35555 126125 129003 3405693|fr,ar 657 970 977|fr,de,lb 32|fr,sw 974 1037|ga 27|he 801|hi 668|hr 224|hu 28|hy 399|id 252|is 189|it 38 238|it,la 237|ja 17|ka 230|kk,ru 232|ko 423 884|lt 37|lv 211|mk,sq 221|ms 833 921|ms,ta 334|mt 233|nl 55 730 21203 25227 25279 26273 27561 29999|nl,fr,de 31|no 20 842829|pl 36|pt 45 155 574 916 1007 1011 1029 1039|ro 217 218|ru 159 813 863|sk 214|sl 215|sq 222|sq,sr 1246|sr 403|sr,bs,hr,sq 236|sv 34 5689|sw 114 924 1036|ta 854|th 869|tr 43|uk 212|ur,pnb 843|vi 881|zh 148 865 8646|zh,pt 14773').split('|').flatMap(r => { const [l, ...ids] = r.split(' '); return ids.map(q => ['Q' + q, l.split(',')]); }));
  const BIG = ['de', 'fr', 'es', 'ja', 'ru', 'it', 'zh-Hans', 'pt', 'pl', 'nl', 'uk', 'fa', 'ar', 'he', 'sv', 'cs', 'ko', 'tr', 'id', 'vi', 'ca', 'no', 'fi', 'hu'];
  const plain = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim(), R = Math.PI/180;
  const kmTo = (a, b, c, d) => 12742*Math.asin(Math.min(1, Math.sqrt(Math.sin((c - a)*R/2)**2 + Math.cos(a*R)*Math.cos(c*R)*Math.sin((d - b)*R/2)**2)));
  const WORDS = {no:['nb', 'no', 'nn'], 'zh-Hans':['zh-hans', 'zh-cn', 'zh'], 'zh-Hant':['zh-hant', 'zh-tw', 'zh-hk', 'zh']}, inWords = (o, c) => { for (const k of WORDS[c] || [c]) if (o && o[k]) return o[k].value; return ''; };
  const claimed = (e, p, now) => ((e.claims || {})[p] || []).filter(c => c.rank !== 'deprecated' && c.mainsnak.datavalue && !(now && (c.qualifiers || {}).P582)).map(c => c.mainsnak.datavalue.value.id);
  const TYPES = {
    S:'515 532 3957 5084 24764 28111 62049 74047 89691 123705 137773 148837 155239 159313 161387 163301 175185 181307 188509 253019 269528 329245 350895 378636 424857 449111 483515 486972 490329 494721 498162 562061 582706 604435 620471 627236 634099 674950 676050 677678 702492 705296 707813 735428 748149 748331 751708 771444 815324 852031 882149 902814 917146 956318 965568 985488 1059478 1070942 1074523 1093829 1134686 1138414 1269448 1317251 1394476 1406318 1415423 1434401 1479822 1484611 1493533 1499928 1529096 1530705 1549591 1669338 1743100 1761572 1768043 1782540 1852859 1907114 1989945 2023000 2154459 2202509 2264924 2342385 2367508 2373919 2514025 2590631 2616791 2661988 2679045 2679157 2740635 2755753 2785216 2983893 2989457 3055118 3147563 3257686 3374262 3558970 3559024 3624938 3677932 3744870 3835961 4100864 4155473 4174776 4285979 4286337 4374398 4379239 4413925 4845841 4897108 4946461 5327369 5327509 5556082 5670577 5756064 5770918 5951278 6148126 6270791 6643832 6643834 6644778 7113057 7551933 7819319 7830213 7930614 7930989 9035798 10354598 11183787 11722303 11939023 12015918 12063697 12131624 12225020 12232785 12488911 12488913 12494403 12813115 13025342 13100073 13218357 13218690 13526752 13539802 14839548 15063142 15078955 15092344 15105893 15127012 15195406 15219655 15221242 15281004 15303838 15630849 15647906 15661340 15725677 15921247 15974311 15978299 16127605 16155707 16352482 16355778 16362394 16363214 16830604 16837104 16858213 17051044 17198545 17198620 17201685 17205621 17205735 17205774 17318027 17343829 17366755 18511725 18632459 18691318 19285917 19610511 19658107 19832617 19833170 19886692 19944049 20019082 20202352 20541692 20616831 20683285 20757176 21011129 21130185 21507948 21672098 21682724 21751582 22580836 22674925 23010647 23012917 23827730 23828031 23828039 23925393 24024848 24027556 24258416 24659756 25412763 26211545 27517483 27654220 27676416 27676428 28203007 28328984 28371991 28372019 28942344 29414133 29467088 30738636 30892871 34842263 41501164 42211429 42744322 44529188 47254761 48731335 51049922 52154375 54935504 55237813 55463514 56398194 56436498 56557504 56885310 56885635 58339518 58953536 61089180 61492541 63440326 64138263 65660829 65661087 65665664 67925073 67927652 89487741 97202782 97307182 100341898 106071004 108569739 110010841 110071217 111165099 117662075 120041664 121289819 121366249 124157082 125310816 125778656 126723715 127386657 130212458 130261443 132680629 133503733 134514235 134514380 135139180 136544643 136806666 138798161 138845716 140878216 141165451 141639222 142338066',
    M:'15284 57058 57318 70208 83020 102496 127448 183342 203300 262166 318727 328584 378508 427961 447523 482821 484170 493522 499073 518343 558330 582525 605291 646793 659103 666943 667509 672490 681277 685309 685320 687188 741821 747074 755707 777120 783930 814648 838549 856076 917092 1062710 1070990 1115575 1131296 1195098 1349648 1363145 1381899 1500350 1500352 1758856 1802801 1840161 1841580 1872284 1906268 1952852 1963041 1985797 1996198 2039348 2052467 2074737 2225003 2276925 2389082 2555896 2577184 2579179 2602693 2716259 2911266 2989398 2989400 2989470 2989649 3076994 3184121 3192808 3266850 3327862 3327874 3327920 3345345 3491915 3492039 3504085 3558954 3685476 3910694 4229812 4291381 5124045 5124673 5153359 5154045 5154047 6005581 6063801 6784672 6936383 6960199 7543008 7574798 7574799 7632426 7830262 7841907 12266391 12397176 12809484 12876091 13217644 13358519 13420058 14292916 14846916 15127838 15141625 15210668 16181672 16423979 16532593 16543169 16846820 17166803 17301072 17468533 18663566 18663579 18691601 19730508 20820021 21683299 21869758 22683078 23019040 23036513 23759397 26742250 27676524 28930084 28931760 33146843 41067667 41778911 45242174 55102916 55774719 55863584 56046844 56557664 60169073 61763947 63241909 69935452 69935538 76007695 76514543 84598477 96759164 98433835 99308423 104841013 109329953 110211119 110977342 111904027 116215378 116457956 117871604 122709198 122709212 123680441 123754112 125366925 126020951 129262326 131749582 131822041 133444419 133997300 134587884 138649734 141458325 142288547',
    D:'6465 7688 11353 27002 34876 50231 56061 106658 133156 134626 137535 149621 182547 183366 184188 192287 194203 247073 284663 313354 369385 374614 399445 456876 475061 478847 479053 496825 505830 509686 531230 545769 687121 690840 715398 839328 841985 905929 935921 952274 986065 1006876 1021233 1065118 1070912 1077097 1122846 1147395 1149652 1162835 1184072 1187580 1229713 1267632 1289426 1345234 1352019 1478645 1518096 1523821 1550680 1620908 1621034 1639634 1724017 1754946 1763194 1781058 1853398 1867183 1989839 1990968 1994931 2043199 2068214 2151232 2179958 2198484 2277441 2292572 2298305 2365159 2379075 2409750 2424478 2566190 2573746 2582669 2592651 2614970 2630741 2631599 2643128 2732840 2989421 3058029 3148864 3191695 3333989 3373237 3403338 3487904 3623867 3685463 3700011 3757179 3812392 4117798 4131030 4200298 4224624 4414032 4414033 4927168 4996207 5097104 5125825 5177124 5283521 5283531 5394548 5398059 5593592 6024666 6617100 7630601 7630629 7635776 8776398 10577534 10910840 11774097 11781066 12206807 12249051 12249052 12357832 12357920 13119795 13410428 13626398 14757767 14846918 14942894 15071808 15125752 15140073 15239622 15630906 15725618 15782973 15849374 16466688 17166756 17376095 17457753 18071983 18524218 18652188 18670606 18867064 18867465 19832712 19953632 20719675 20732405 20733617 20871353 21020546 21039427 22044663 22091865 22678370 23019196 23827464 24036024 25701968 26654367 26678366 26678373 26678376 28739697 28822032 28912853 28942331 30129411 30912108 33101426 42890422 46426234 55193935 55558200 57516860 61863384 62005833 65948724 66661665 67926833 95675149 96020121 96316075 98497401 104145266 105431749 114072597 122987710 122987711 122987712 122987713 122987715 122987718 122987721 122987723 122987724 122987728 122987735 122987736 122987738 122987742 122987743 123009250 127499753 135911995 136290414 140878273',
    T:'2879 5098 10742 16110 23058 24279 24698 24746 26561 27448 28332 35657 36784 38911 41162 43263 44565 44753 46395 47436 48242 48336 50198 50337 50399 50427 50464 50495 56059 57053 57318 57362 57368 59136 62127 62326 83020 83057 89934 104251 115291 123266 131541 134390 139228 150093 158683 178712 183342 184122 188604 189672 191093 192299 193512 193560 195594 200547 202216 203300 204910 209325 209824 215655 216712 216888 236036 240601 250050 261543 269218 309166 319796 328584 329028 330425 331130 379817 462778 463742 465842 467745 475214 476075 482821 485258 492042 496539 499073 501094 514860 517351 531645 590080 608843 609591 615794 616981 640262 641078 642961 646793 648681 653596 654140 669269 671370 681277 685320 690084 692170 693039 695469 706447 719487 719987 728145 731613 741821 743074 746290 757549 765865 792929 815068 822715 831740 831889 835714 836672 838185 838549 841753 842100 842420 842876 843886 844531 844713 845643 845820 846327 847299 847667 859869 861184 861559 864133 867094 867545 867567 867597 867606 868893 869042 871217 874223 874821 876730 878040 913337 936955 971831 1025116 1028423 1044181 1051411 1052743 1053630 1057504 1067116 1069042 1070167 1075520 1137691 1139753 1145005 1146429 1149621 1190344 1202812 1210300 1221156 1230132 1248049 1344695 1363145 1366274 1381899 1382893 1405085 1462047 1573058 1612263 1615742 1631888 1647142 1649296 1679711 1710033 1750854 1753792 1776764 1801891 1870831 1963041 1996198 2052467 2087773 2140214 2225003 2387050 2604022 2716259 2736168 2800279 2824648 2914565 2915243 3032141 3076685 3078827 3271886 3297051 3345345 3348196 3365965 4073603 4160883 4312761 4426538 4469598 4808085 4826865 4925355 5124045 5177127 5852411 6843990 6960199 7252589 7309296 7574798 7574799 7703797 9180816 9319988 9357527 10671645 10831626 10831631 10864048 11210969 11279677 11394720 11625999 11687019 11828004 12014176 12084012 12266391 12443800 12769662 12806962 12883402 13220372 13417250 14192199 14192234 14292916 14846916 15057583 15058985 15063586 15068450 15072454 15127838 15149663 15313730 15618452 15620174 15623448 15629146 15630895 15631887 15646510 15646524 15673297 16181672 16423979 16532593 16846820 17166803 17291456 17297663 17301072 17305516 17315624 17325066 17373496 17379685 17484900 18207118 18592110 18592472 19520734 19833031 20522070 20528428 20617590 20683492 20717263 20719642 20724764 20732232 20732239 20732250 20740204 22049119 22080713 22696381 26344166 27495502 27535996 27612211 28716272 41720204 46260602 47092120 55433027 56557664 59369306 64624092 65077752 65183056 69935452 69935538 69936573 69936911 83640434 84582639 84598477 84823091 85637361 91083372 91610157 92938359 99308423 104117291 106458883 106458918 106531650 106532582 106533981 106534046 107663145 108847708 109329953 109429530 110211119 110736820 113136497 113386230 116215378 119608727 124313007 124466084 124466093 131335924 131336218 131749582 133444419 135650554 136093978 136655001 137178959 138649734 140937749 141458325',
    C:'6256 7275 112099 3624078 10711424',
    N:'5107',
    P:'8072 8502 46831 54050 169358 207326 740445 878223 1061151 1245089 1343179 1400565 2624046 3294251 3618634 6554910 9381142 55075651 131860194',
    W:'23397 131681 187223 188025 204324 209333 211302 244326 358976 637600 1265665 2551525 3215290 3253281 4735538 5926864 10313934 12719646 30092776 42055295 47486890 55470036 57208156 87193797 104093746 107405241',
    B:'165 9430 31615 37901 39594 45776 47053 187223 491713 1172599 1210950 1322134 6966332 9258947 17018380',
    I:'11292 13691 23442 33837 42523 162602 184358 207524 216851 478251 503481 555937 863974 1065592 1161185 1226252 1402592 16181827 52103661 139595919 139595932',
    R:'4022 47521 159675 187971 355304 373315 573344 591942 1437299 3529419 16465938 55659167 57237852 63565252 140264528',
    L:'8514 30198 34763 39816 43197 75520 82794 83057 93267 150784 160091 166620 166735 170321 185113 191992 271669 749565 813672 1233637 1620908 1681353 3240227 34379419 55392224 55463449 56406134 111816862',
    X:'5 474 1525 2977 3914 3918 3947 3950 5737 7075 7278 8436 9826 9842 10145 11303 11315 11446 11707 12280 12284 12323 12511 12518 12731 14092 14350 15324 16560 16817 16917 16970 18142 22687 22746 23413 24354 25391 27686 28077 28337 28564 30022 31855 32815 33506 34023 34038 34442 34627 35054 35509 35666 38720 38723 39715 40357 40558 41176 41253 41487 42948 42998 43229 43483 44377 44494 44539 44613 44782 46169 46622 46970 48204 52371 53060 54114 55043 55485 55488 55491 55493 55678 55818 57346 57821 57831 59772 62447 62687 77115 79007 79913 80793 81669 81851 81917 82117 83405 88205 88291 88480 88556 89477 89521 90754 91122 91203 91285 91312 91818 92026 92062 92069 92086 101659 101687 105190 105731 106259 107679 108325 109607 114768 120560 124282 124714 126807 130003 131186 131263 131596 131734 131862 132834 133056 133067 133311 148571 149566 152081 156362 157031 158218 158438 159334 159719 160742 162875 163740 164240 166118 166247 167346 169534 170477 170980 173387 174782 174814 176799 177380 178561 178743 178790 180958 181623 182676 184368 185187 186347 187456 188040 188443 188507 188734 188913 189004 190107 190429 190928 191360 192350 192601 192611 192810 193475 194029 194356 194408 196068 198632 199098 200141 200297 200334 200764 203443 207694 207934 208820 209465 210167 211503 212198 214252 215380 216107 222912 223573 231685 245016 249556 253893 256020 261604 269770 269949 274153 276173 277760 279118 281460 283202 285451 285852 294422 303874 317557 322563 327333 332128 332496 334453 337567 353344 357742 371752 373074 380829 381885 385337 385994 389959 398141 423208 427249 427287 429088 459297 464780 476028 483110 483242 483453 488654 489357 494829 502074 503269 503958 505963 507619 514480 517267 517820 522124 523166 537127 543654 569500 575759 580499 585956 589282 595452 604177 607241 612741 615810 615980 622425 623109 640506 641226 642861 644371 654476 654772 655311 655686 665487 667575 672070 679206 681337 683010 684740 685204 688292 692630 695793 695850 695992 697295 699405 702081 708676 718570 718966 721207 721747 728937 734271 736691 738570 740752 742421 744099 744296 748019 748998 751876 755017 757292 759421 760180 783794 786014 786820 786922 787078 811165 811979 813966 815448 817056 829080 836688 838159 838858 842402 845945 846659 847017 853565 856234 856584 861951 863915 875016 875157 877290 879050 891723 896009 897303 902104 917182 917441 918230 921099 928830 932689 944588 947103 948878 954501 955824 988108 992794 1003207 1007870 1015644 1021106 1021645 1021711 1030403 1048525 1058914 1060829 1066997 1068842 1076052 1076099 1076486 1078374 1080794 1081138 1088552 1092939 1103285 1107656 1110689 1128397 1129743 1131329 1133961 1134503 1137109 1137809 1141225 1141470 1143635 1144661 1147171 1149405 1154445 1154710 1169748 1174791 1181933 1187691 1194951 1195705 1195942 1202402 1207909 1210334 1234236 1241025 1241568 1244442 1244922 1248784 1251403 1254933 1259617 1267889 1303167 1307276 1307347 1311958 1320047 1321241 1324633 1339195 1343246 1345747 1348006 1348589 1349587 1361400 1362225 1362233 1363360 1364302 1365179 1365924 1371047 1377943 1378975 1385277 1385463 1399033 1400264 1404150 1408475 1413677 1416685 1420027 1424583 1426271 1427536 1433032 1434544 1435490 1435994 1439394 1440300 1457501 1464870 1475691 1497364 1498804 1518285 1519799 1561418 1577547 1584134 1589009 1595639 1616075 1622062 1630622 1638962 1640496 1652352 1662011 1663017 1664720 1690211 1701174 1713379 1723032 1740654 1762059 1763828 1774898 1778846 1785071 1788582 1788820 1802963 1821082 1825472 1880737 1935049 1935728 1967269 1975485 2016147 2022036 2026833 2031836 2042028 2046310 2046325 2048319 2066754 2080521 2085381 2087181 2088357 2116450 2140699 2141230 2168243 2175765 2178147 2190251 2231510 2232001 2249285 2257184 2269756 2282602 2309609 2319498 2326815 2338524 2341654 2354973 2367225 2376564 2385513 2385804 2387974 2416217 2418495 2460422 2467461 2485448 2500304 2516426 2519340 2527000 2535020 2583015 2584998 2588110 2611489 2631496 2638480 2651004 2659904 2680845 2713614 2713747 2741017 2750108 2758248 2910662 2914485 2932238 2935978 2973801 2973931 2998536 3032154 3044808 3146899 3152824 3154693 3177968 3208559 3238324 3240715 3248048 3329412 3370053 3390714 3390872 3395121 3395377 3469910 3498533 3556994 3558430 3621673 3649129 3661265 3677604 3699460 3803808 3803834 3895814 3917681 3977906 4087929 4260475 4287745 4312270 4346602 4387609 4404694 4478339 4498974 4663385 4671277 4671329 4711861 4792460 4830453 4989906 5003624 5061188 5155053 5162993 5177940 5259261 5307555 5341295 5356184 5356187 5358913 5393308 5526694 5527082 5728070 5741069 5773747 5774403 5783996 5784097 5890494 6063204 6138528 6500733 6558431 6564784 6589202 6593031 6593033 6596424 6619312 6852233 6881511 6936225 7137435 7210356 7243073 7257872 7315155 7321974 7335033 7373622 7376362 7543083 7900097 7940971 9212979 10438042 10475839 10480682 10551482 10861631 10862618 10952797 11146499 11268718 11269813 11390939 11394747 11396180 11396960 11408869 11411019 11428612 11480694 11486291 11606300 11670533 11691318 11703715 11734477 11755880 11755959 11774263 11784935 11812394 11832720 11902693 12020836 12029047 12029081 12104567 12292478 12317349 12496019 12496021 12496022 12513145 12661150 12672672 12708689 12763914 12973014 13027888 13107184 13147896 13358528 13360578 13393265 13402009 13417114 13424466 14552192 14645593 14723701 14750991 14752149 14752696 15052846 15072800 15081032 15120977 15217609 15238777 15513569 15620943 15687338 15710038 15711797 15726209 15726214 15823129 15911314 15911738 15944511 15991303 16615865 16695773 16735822 16748868 16823155 16884952 16887036 16938673 16974307 17051104 17143723 17156398 17156793 17172602 17202187 17374546 17391474 17448832 17450736 17456783 17485079 17489143 17715832 18019452 18206833 18226756 18272436 18292693 18333556 18379650 18389975 18558301 18618819 18691599 18706073 18729324 18759100 18760306 18760388 18761864 18810091 18814858 18917976 19683138 19691007 19751615 19796778 19833736 19844914 19855165 19860854 19899465 19973770 20034791 20672229 20860083 20901295 20950067 21000333 21061279 21100463 21503788 21561306 21562164 21704322 21815201 22713629 22808403 22808404 22815176 22969563 22996476 23002037 23002042 23002054 23983335 24398318 24529780 24566025 24699794 24887161 25550691 26213387 26240527 26271642 26685543 26703203 26714837 26830017 27062351 27780831 27924172 27924222 27971968 27990982 27996460 28045079 28455153 28803049 28843623 28941950 28942368 29515523 30114662 30559493 30749622 31028314 31028695 31028835 33513247 34198935 34841063 35112127 35823051 36728566 39364723 39486269 40006041 40211238 41760643 41768503 41970180 41982239 42896655 43957010 45400320 46135307 46195901 47174074 47461453 47468610 47481352 47490604 48075035 50240982 50314139 50687555 53534649 53566453 53628296 53628618 53629707 54074585 54375413 54375424 54375438 54375457 54375465 54375467 54375487 54375498 54375510 55097243 55468440 55471069 55521176 55670187 55710865 55711124 55713973 55876909 56055312 56242063 56242215 56344492 56351315 56692327 56750657 56822897 56855687 57605562 57979411 58001476 58232822 58872171 59147545 59147732 59680832 60176300 61278455 61443650 61443690 61747587 61786815 61826171 61913201 62009185 62011240 62059383 63084210 63099748 63248569 64037785 64062731 64063317 64063386 64374896 64521891 64578911 65032826 65464941 65954115 65954125 65954135 65954138 65954142 65954144 65954323 66496996 66576265 66619497 66768699 66817267 66877717 67015940 67015944 67015947 67388747 69106538 69529214 70206617 71713967 72030539 73580208 73717181 73839412 73986959 80446812 83554028 85882206 86442081 88397339 88965416 89021600 91315817 91638539 94483283 94993988 96386155 97042318 97500812 97598588 98141380 102854139 104146934 105390172 106505016 106528203 106577963 106602575 106817283 107199651 109288825 109838242 110636698 111010342 111792889 112134481 112136688 112793351 113650147 114186325 115916908 116730110 118143740 120804029 121140906 121844689 122397434 122986857 123094976 123516626 123553344 123696317 123945716 124098638 124750618 124830213 125348611 125392015 126443332 128302279 130249224 130489487 133804953 134739026 134739441 134917286 135022904 136386339 136892508 137424753 137604164 141112511 142296789'};
  const typeOf = new Map(); for (const [g, ids] of Object.entries(TYPES)) for (const q of ids.split(' ')) typeOf.set('Q' + q, (typeOf.get('Q' + q) || '') + g);
  const TOWNS = ['S', 'M'], SEA = ['B', 'W'], ISLE = ['I'], LAND = ['L', 'P'], FITS = {village:TOWNS, town:TOWNS, city:TOWNS, state:['T', 'D'], country:['C'], continent:['N'], peak:['P'], range:['P', 'L'], lake:['W'], lagoon:['W', 'B'], sea:SEA, ocean:['B'], island:ISLE, islands:ISLE, reef:ISLE, river:['R'], 'river mouth':['L', 'B']};
  for (const k of ['gulf', 'bay', 'strait', 'sound', 'channel', 'fjord', 'inlet']) FITS[k] = SEA; for (const k of ['plateau', 'desert', 'plain', 'basin', 'valley', 'delta', 'peninsula', 'region', 'coast', 'isthmus', 'wetland']) FITS[k] = LAND;
  const SURE = new Set('state country continent lake river sea ocean island islands'.split(' '));
  function fit(e, kind){
    const has = p => ((e.claims || {})[p] || []).some(c => c.rank !== 'deprecated' && c.mainsnak.datavalue), ids = claimed(e, 'P31', true), g = ids.map(q => typeOf.get(q) || '').join(''), town = FITS[kind] === TOWNS;
    if (kind === 'country') return has('P576') ? 'no' : has('P297') ? 0 : g.includes('C') ? 1 : 'no'; if (g.includes('C') && !(town && g.includes('S'))) return 'no'; if (kind === 'state' && has('P300')) return 0;
    if ((kind === 'lake' && g.includes('R')) || (kind === 'river' && g.includes('W'))) return 'no'; const i = FITS[kind].findIndex(f => g.includes(f)); return i >= 0 ? i : SURE.has(kind) || g ? 'no' : ids.length ? 'odd' : 'bare';
  }
  async function look(ask, name, lat, lon, km, kind){
    const want = plain(name), q = await ask({action:'query', generator:'search', gsrsearch:`"${name.replace(/["\\]/g, ' ')}" nearcoord:${Math.ceil(km)}km,${lat},${lon}`, gsrlimit:10, prop:'coordinates', colimit:'max'}), far = new Map();
    for (const p of (q.query && q.query.pages) || []) for (const c of p.coordinates || []) if (c.globe === 'earth'){ const d = kmTo(lat, lon, c.lat, c.lon); if (d <= km && !(far.has(p.title) && far.get(p.title).km <= d)) far.set(p.title, {km:d, lat:c.lat, lon:c.lon}); }
    if (!far.size) return null; const j = await ask({action:'wbgetentities', ids:[...far.keys()].join('|'), props:'labels|aliases|descriptions|sitelinks|claims'}), all = [];
    for (const [id, e] of Object.entries(j.entities || {})){
      const own = Object.values(e.labels || {}).some(l => plain(l.value) === want); if (!far.has(id) || !(own || Object.values(e.aliases || {}).some(l => l.some(a => plain(a.value) === want)))) continue; const links = editions(e.sitelinks);
      const from = ((e.claims || {}).P17 || []).filter(c => c.rank !== 'deprecated' && !(c.qualifiers || {}).P582 && c.mainsnak.datavalue).sort((a, b) => (b.rank === 'preferred') - (a.rank === 'preferred')).map(c => c.mainsnak.datavalue.value.id);
      all.push({own, ...far.get(id), links, from, labels:e.labels, descs:e.descriptions, fit:kind ? fit(e, kind) : 'bare'});
    }
    const same = (a, b) => kmTo(a.lat, a.lon, b.lat, b.lon) <= 2, pick = (l, cost, slack) => {
      const open = l.filter(c => c.links.size).sort((a, b) => cost(a) - cost(b)), best = open[0]; if (!best || l.some(c => !c.links.size && cost(c) < cost(best) && !same(c, best))) return null;
      const level = open.filter(c => cost(c) - cost(best) <= slack); if (level.some(c => !same(c, best))) return null; level.sort((a, b) => b.links.size - a.links.size); return level.length < 2 || level[0].links.size >= 2*level[1].links.size ? level[0] : null;
    };
    if (!kind) return pick(all, c => 6*c.km/km - (c.own ? 2 : 0) - Math.log2(1 + c.links.size), 0);
    const home = all.filter(c => c.from.length).sort((a, b) => a.km - b.km)[0], abroad = c => kind === 'state' && home && c.from.length > 0 && !c.from.some(q => home.from.includes(q));
    const step = c => c.km + ((c.fit >= 0 ? c.fit : 0) + (c.own ? 0 : 1))*Math.min(km/5, 15), typed = all.filter(c => c.fit >= 0 && !abroad(c)); if (typed.length) return pick(typed, step, km/20);
    const bare = all.filter(c => c.fit === 'bare'); if (bare.length) return pick(bare, step, km/20); const odd = all.filter(c => c.fit === 'odd'); return odd.length === 1 && odd[0].links.size ? odd[0] : null;
  }
  function find(name, lat, lon, opts){
    name = spaced(name ?? ''); lat = +lat; lon = +lon; const o = opts || {}, kind = Object.hasOwn(FITS, o.kind || '') ? o.kind : '', km = o.km > 0 ? +o.km : KM[kind] || SOMEWHERE; if (!plain(name) || !Number.isFinite(lat) || !Number.isFinite(lon)) return Promise.resolve(null);
    const la = +lat.toFixed(4), lo = +lon.toFixed(4); return remember(['f', name, la, lo, km, kind].join('|'), ask => look(ask, name, la, lo, km, kind)).then(b => {
      if (!b) return null; const c = [on, 'en', ...b.from.flatMap(q => OWN.get(q) || []).map(l => l === 'zh' ? 'zh-Hans' : l), ...BIG, ...b.links.keys()].find(l => b.links.has(l)), title = b.links.get(c), key = join(c, title.replace(/ /g, '_')), lang = split(key).lang;
      return {key, lang, title, name:inWords(b.labels, on) || name, desc:inWords(b.descs, on) || inWords(b.descs, 'en') || inWords(b.descs, lang), km:Math.round(b.km*10)/10, others:new Map([...b.links].filter(([l]) => site(l) !== site(lang)))};
    });
  }

  const made = new Map(), ready = new Set(), asking = new Map(), blocks = new WeakMap(), engine = () => { const T = window.Translator; return T && typeof T.create === 'function' && typeof T.availability === 'function' ? T : null; };
  const tongue = c => { const m = match(c); return m === 'zh-Hans' ? 'zh' : m; }, pairOf = (from, to) => { const a = tongue(from), b = tongue(to); return a && b && a !== b ? {id:a + '>' + b, sourceLanguage:a, targetLanguage:b} : null; }, langs = p => ({sourceLanguage:p.sourceLanguage, targetLanguage:p.targetLanguage});
  const within = (p, ms, late) => { let t; return Promise.race([p, new Promise(ok => { t = setTimeout(() => ok(late), ms); })]).finally(() => clearTimeout(t)); };
  async function can(from, to){
    try {
      const T = engine(), p = pairOf(from, to); if (!T || !p) return 'none'; if (ready.has(p.id)) return 'ready';
      if (!asking.has(p.id)){ const q = Promise.resolve(T.availability(langs(p))).catch(() => 'unavailable'); asking.set(p.id, q); q.then(() => asking.delete(p.id)); }
      const a = await within(asking.get(p.id), 3000, 'silent'); return a === 'available' ? 'ready' : a === 'downloadable' || a === 'downloading' ? 'download' : 'none';
    } catch (e){ return 'none'; }
  }
  const make = (p, more) => { const q = Promise.resolve(engine().create({...langs(p), ...more})); made.set(p.id, q); q.then(() => { if (made.get(p.id) === q) ready.add(p.id); }, () => { if (made.get(p.id) === q) made.delete(p.id); }); return q; };
  async function prepare(from, to, opts){
    const o = opts || {}, p = pairOf(from, to); if (!engine() || !p) return {ok:false, why:'none'}; if (o.signal && o.signal.aborted) return {ok:false, why:'stopped'}; const u = navigator.userActivation; if (!made.has(p.id) && u && !u.isActive) return {ok:false, why:'click'};
    const c = new AbortController(), stop = () => c.abort(), quiet = () => { clearTimeout(t); t = setTimeout(() => { slow = true; c.abort(); }, 60000); }; let t, slow = false; if (o.signal) o.signal.addEventListener('abort', stop, {once:true}); quiet();
    const gone = new Promise((_, no) => c.signal.addEventListener('abort', () => no(new Error('stopped')), {once:true}));
    try {
      const q = made.get(p.id) || make(p, {signal:c.signal, monitor(m){ m.addEventListener('downloadprogress', e => { quiet(); if (o.onprogress) try { o.onprogress(Math.min(1, e.total > 1 ? e.loaded/e.total : e.loaded)); } catch (x){} }); }});
      await Promise.race([q, gone]); return {ok:true};
    } catch (e){ if (c.signal.aborted && !ready.has(p.id)) made.delete(p.id); return {ok:false, why:slow ? 'slow' : c.signal.aborted ? 'stopped' : e && e.name === 'NotAllowedError' ? 'click' : e && e.name === 'NotSupportedError' ? 'none' : 'failed'}; }
    finally { clearTimeout(t); if (o.signal) o.signal.removeEventListener('abort', stop); }
  }

  const HARD = new Set('BR UL OL DL TABLE DIV BLOCKQUOTE FIGURE PRE P DETAILS SECTION HR'.split(' ')), STILL = new Set('IMG BUTTON CODE KBD SAMP VAR SVG MATH VIDEO AUDIO'.split(' ')), UP = '⁰¹²³⁴⁵⁶⁷⁸⁹', DOWN = '₀₁₂₃₄₅₆₇₈₉';
  const thing = n => { const T = n.nodeName.toUpperCase(); return HARD.has(T) ? 'hard' : /(^| )wk-ref( |$)/.test(n.className || '') ? 'mark' : STILL.has(T) ? 'still' : ''; }, holds = n => [...n.childNodes].some(k => k.nodeType === 1 && (thing(k) || holds(k)));
  function gather(el){
    let text = ''; const things = [], links = [], kept = []; const raised = (s, set) => s.replace(/\d/g, d => [...set][d]).replace(/[-−]/g, set === UP ? '⁻' : '₋').replace(/\+/g, set === UP ? '⁺' : '₊');
    (function walk(n, lift){
      kept.push([n, [...n.childNodes]]);
      for (const k of n.childNodes){
        if (k.nodeType === 3){ const s = k.data.replace(/[ \t\r\n]+/g, ' '); text += lift && /\d/.test(s) ? raised(s, lift) : s; continue; } if (k.nodeType !== 1) continue; const T = k.nodeName.toUpperCase(), kind = thing(k); if (T === 'RT' || T === 'RP') continue;
        if (kind){ things.push({n:k, kind, at:text.length}); if (kind === 'hard') text += '\n'; continue; }
        if (T === 'A'){ if (holds(k)){ things.push({n:k, kind:'still', at:text.length}); continue; } const start = text.length; walk(k, lift); links.push({n:k, start, end:text.length, words:text.slice(start).trim()}); continue; }
        walk(k, T === 'SUP' ? UP : T === 'SUB' ? DOWN : lift);
      }
    })(el, '');
    return {text, things, links, kept};
  }
  function sentenceEnds(text, code){
    const out = []; let cut; try { cut = [...new Intl.Segmenter(tag(code), {granularity:'sentence'}).segment(text)].map(x => x.index + x.segment.length); } catch (e){ cut = [...text.matchAll(/[.!?。！？؟।]+\s*|\n/g)].map(m => m.index + m[0].length); }
    for (const e of [...cut, text.length]){ const t = text.slice(0, e).trimEnd().length; if (out[out.length - 1] !== t) out.push(t); } return out;
  }
  const tag = c => match(c) || 'en', LETTER = /\p{L}/u, ascii = s => s.replace(/\p{Nd}/gu, d => { const c = d.codePointAt(0); let z = c; while (c - z < 9 && /\p{Nd}/u.test(String.fromCodePoint(z - 1))) z--; return c - z; });
  const roman = n => { let s = ''; for (const [v, r] of [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= v){ s += r; n -= v; } return s; };
  const figures = (s, gap) => (ascii(s).match(new RegExp('\\d+(?:[.,\'’٫٬\u00a0\u202f' + gap + ']\\d+)*', 'g')) || []).map(x => x.replace(/\D/g, '')), MYRIAD = /^(ja|ko|zh|hi|bn|mr|kn|ta|te)/, raisedIn = s => (s.match(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺₀₁₂₃₄₅₆₇₈₉₋₊]+/g) || []).sort().join(' ');
  function sameNumbers(a, b, loose){
    const core = x => x.replace(loose ? /^0+|0+$/g : /^0+/, '') || '0'; if (raisedIn(a) !== raisedIn(b)) return false; const there = new Set([...figures(b, ''), ...figures(b, ' ')].map(core)), words = new Set(b.match(/[IVXLCDM]+/g) || []); return figures(a, '').every(x => there.has(core(x)) || (+x > 0 && +x < 4000 && words.has(roman(+x))));
  }
  const LITTLE = Object.fromEntries(Object.entries({en:'the a an of in and on at to by for from', es:'el la los las un una unos unas de del y e en al a', fr:'le la les l un une des de d du et en à au aux', de:'der die das den dem des ein eine einen einem einer eines von vom zu zum zur und im in am an', it:'il lo la i gli le l un uno una di del dello della dei degli delle dell d e ed in nel nella a al alla', pt:'o a os as um uma de do da dos das e em no na nos nas ao à',
    nl:'de het een van en in op te ter', ca:'el la els les l un una de del dels d i en al a', gl:'o a os as un unha de do da dos das e en no na', ro:'un o de din al a ai ale și în la', sv:'en ett av och i på den det de', da:'en et af og i på den det de', no:'en et ei av og i på den det de'}).map(([k, v]) => [k, new Set(v.split(' '))])), NONE = new Set();
  const KEEPS = new Set('en es fr it pt ca gl nl de sv da no af id ms'.split(' '));
  const small = c => LITTLE[c] || NONE, fold = s => [...s].map(c => { const l = c.toLowerCase(); return l.length === c.length ? l : c; }).join(''), wordsIn = s => [...s.matchAll(/[\p{L}\p{N}\p{M}]+/gu)].map(m => ({raw:m[0], w:fold(m[0]), at:m.index, end:m.index + m[0].length})), big = t => /^\p{Lu}/u.test(t.raw);
  const bare = t => t.replace(/_/g, ' ').replace(/#.*$/, '').replace(/ \([^()]*\)$/, '').trim(), same = (a, b) => fold(a).normalize('NFC') === fold(b).normalize('NFC');
  const unmarked = t => fold(t.replace(/_/g, ' ')).normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').trim(), NOUNS = /^(de|lb)$/, later = t => wordsIn(t).slice(1).some(big);
  const formOf = l => { const k = l.key && split(l.key).title.replace(/_/g, ' ').replace(/#.*$/, ''); return k && [k, bare(k), bare(k).split(', ')[0]].find(f => unmarked(f) === unmarked(l.words)) || ''; };
  function isName(l, s, from){
    const f = formOf(l); if (!f) return 'no'; if (NOUNS.test(from) || !/[\p{Lu}\p{Ll}]/u.test(l.words)) return 'ask';
    const start = /(^|[.!?:;·•|/\u2013\u2014])[^\p{L}\p{N}]*$/u.test(s.slice(0, l.from)); return later(f) || wordsIn(l.words).some((t, i) => big(t) && (i || !start)) ? 'yes' : 'no';
  }
  function apart(a, b){ let row = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++){ const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next; } return row[b.length]; }
  const nearly = (a, b) => a === b || (a[0] === b[0] && a.length > 4 && apart(a, b) <= Math.floor(a.length/5));
  function pairs(s, r, from, to){
    const a = sentenceEnds(s, from).filter(Boolean), b = sentenceEnds(r, to).filter(Boolean), all = [{s:[0, s.length], r:[0, r.length]}]; if (a.length < 2 || a.length !== b.length) return all; const out = a.map((e, i) => ({s:[a[i - 1] || 0, e], r:[b[i - 1] || 0, b[i]]}));
    return out.every(p => sameNumbers(s.slice(...p.s), r.slice(...p.r), true)) ? out : all;
  }
  function relink(s, r, links, from, to, titles){
    const open = /^(ja|zh|th)/.test(to), W = wordsIn(r), Q = wordsIn(s), P = pairs(s, r, from, to), little = small(to), taken = [], glue = g => /^[\s\-\u2010-\u2013'’.·]*$/.test(g), free = x => !taken.some(t => x.at < t.end && x.end > t.at), low = fold(r), title = l => titles && l.key ? titles.get(l.key) : undefined, sits = (x, [a, b]) => x.at >= a && x.end <= b;
    const count = (toks, w, [a, b]) => toks.filter((_, i) => w.every((v, k) => toks[i + k] && toks[i + k].w === v) && toks[i].at >= a && toks[i + w.length - 1].end <= b).length;
    function spots(c){
      const w = wordsIn(c), out = []; if (open || !w.length){ const f = fold(c); for (let i = low.indexOf(f); f && i >= 0; i = low.indexOf(f, i + f.length)) out.push({at:i, end:i + f.length}); return out; }
      const run = q => { for (let i = 0; i + q.length <= W.length; i++) if (q.every((v, k) => { const x = W[i + k]; return (x.w === v.w || (to === 'ko' && k === q.length - 1 && x.w.startsWith(v.w))) && (!k || glue(r.slice(W[i + k - 1].end, x.at)) || r.slice(W[i + k - 1].end, x.at) === c.slice(q[k - 1].end, v.at)); })) out.push({at:W[i].at, end:W[i + q.length - 1].at + q[q.length - 1].raw.length}); return out.length; };
      if (run(w)) return out; let a = 0, b = w.length; while (a < b && little.has(w[a].w)) a++; while (b > a && little.has(w[b - 1].w)) b--; if (a === b || (b - a < w.length && run(w.slice(a, b)))) return out;
      const core = w.filter(t => !little.has(t.w)).map(t => t.w); if (core.length < 2) return out;
      for (let i = 0; i < W.length; i++){ if (little.has(W[i].w)) continue; const left = [...core]; for (let j = i; j < W.length && (j === i || glue(r.slice(W[j - 1].end, W[j].at))); j++){ const k = left.indexOf(W[j].w); if (k >= 0) left.splice(k, 1); else if (!little.has(W[j].w)) break; if (!left.length){ out.push({at:W[i].at, end:W[j].end}); break; } } } return out;
    }
    const own = l => wordsIn(l.words).map(t => t.w), home = l => P.find(p => l.from >= p.s[0] && l.to <= p.s[1]) || {s:[0, s.length], r:[0, r.length]};
    const ways = [
      l => spots(l.alone),
      l => { const t = title(l); if (!t || (!formOf(l) && count(Q, wordsIn(bare(split(l.key).title)).map(x => x.w), [0, s.length]) > count(Q, wordsIn(bare(split(l.key).title)).map(x => x.w), [l.from, l.to]))) return []; for (const c of [t.replace(/_/g, ' '), bare(t), l.words.includes(',') ? '' : bare(t).split(',')[0]]){ const x = c ? spots(c) : []; if (x.length) return x; } return []; },
      l => spots(l.words),
      l => { const w = wordsIn(l.words), main = w.filter(t => !small(from).has(t.w)), out = []; if (open || !main.length || !main.every(big)) return []; for (let i = 0; i + w.length <= W.length; i++){ const x = W.slice(i, i + w.length); if (w.every((t, k) => nearly(t.w, x[k].w) && big(t) === big(x[k]) && (!k || glue(r.slice(x[k - 1].end, x[k].at)))) && x.every((t, k) => t.w === w[k].w || !Q.some(q => q.w === t.w))) out.push({at:x[0].at, end:x[x.length - 1].end, fix:right(l, x)}); } return out; },
      l => { if (open) return []; const h = home(l), got = wordsIn(l.words).filter(t => big(t) && t.w.length > 2 && !small(from).has(t.w) && count(Q, [t.w], h.s) === 1 && count(W, [t.w], h.r) === 1).map(t => W.find(x => x.w === t.w && sits(x, h.r))).sort((a, b) => a.at - b.at); if (!got.length) return []; const a = got[0], b = got[got.length - 1], inside = W.filter(x => x.at >= a.at && x.end <= b.end); return got.length > 1 && inside.every(x => got.includes(x) || little.has(x.w)) && inside.every((x, i) => !i || glue(r.slice(inside[i - 1].end, x.at))) ? [{at:a.at, end:b.end}] : got.length === 1 ? got.map(x => ({at:x.at, end:x.end})) : []; }];
    function right(l, x){
      const t = title(l), now = r.slice(x[0].at, x[x.length - 1].end), sure = isName(l, s, from); if (t === undefined || !KEEPS.has(to) || !(sure === 'yes' || (sure === 'ask' && ((t && !NOUNS.test(to) && later(bare(t))) || same(l.alone, l.words)))) || !/^[\p{Script=Latin}\P{L}]*$/u.test(l.words)) return ''; const good = t ? bare(t) : l.words, g = wordsIn(good); return !fold(now).startsWith(fold(good)) && g.length === x.length && g.every((v, k) => nearly(v.w, x[k].w)) ? good : '';
    }
    let left = [...links].sort((a, b) => b.words.length - a.words.length); const tied = new Map();
    const settle = (l, way) => {
      const all = way(l).filter(free), h = home(l), near = all.filter(x => sits(x, h.r)), x = near.length ? near : P.length > 1 && count(Q, own(l), [0, s.length]) > 1 ? [] : all; if (!x.length) return false;
      const twins = x.length > 1 ? left.filter(m => m.key && m.key === l.key && same(m.words, l.words) && home(m) === h).sort((a, b) => a.from - b.from) : [l]; if (twins.length !== x.length){ tied.set(l, way); return false; }
      twins.forEach((m, i) => { taken.push({...x[i], l:m}); tied.delete(m); }); left = left.filter(m => !twins.includes(m)); return true;
    };
    for (const way of ways){ for (const l of [...left]) if (left.includes(l) && !tied.has(l)) settle(l, way); while ([...tied].some(([l, w]) => settle(l, w))); }
    return {taken:taken.sort((a, b) => a.at - b.at), lost:left, P, W, Q};
  }
  function seat(m, s, r, fit, from, to){
    const head = s.slice(0, m.pos), tail = head.match(/[^\p{L}\p{N}\p{M}]*$/u)[0], end = head.length - tail.length, h = fit.P.find(p => end > p.s[0] && end <= p.s[1]) || {s:[0, s.length], r:[0, r.length]}; if (!end || h.s[0] > end) return -1; let at = -1;
    const link = fit.taken.find(t => t.l.to === end), nums = (x, [a, b]) => [...ascii(x).matchAll(/\d+(?:[.,'’\u00a0\u202f]\d{3}(?!\d))*(?:[.,]\d+)?/g)].map(k => ({v:k[0].replace(/\D/g, ''), at:k.index, end:k.index + k[0].length})).filter(k => k.at >= a && k.end <= b), n = nums(s, h.s).find(k => k.end === end), w = fit.Q.find(t => t.end === end);
    if (link) at = link.end; else if (n){ const x = nums(r, h.r).filter(k => k.v === n.v); if (x.length === 1 && nums(s, h.s).filter(k => k.v === n.v).length === 1) at = x[0].end; } else if (w && w.w.length > 2 && LETTER.test(w.w)){ const x = fit.W.filter(t => t.w === w.w && t.at >= h.r[0] && t.end <= h.r[1]); if (x.length === 1 && fit.Q.filter(t => t.w === w.w && t.at >= h.s[0] && t.end <= h.s[1]).length === 1) at = x[0].end; }
    if (at < 0) return -1; const over = fit.taken.find(t => at > t.at && at < t.end); if (over) at = over.end; if (!/^(ja|zh|th)/.test(to)) while (/[\p{L}\p{M}]/u.test(r[at] || '')) at++; for (const c of tail.trim()) if (r[at] === c) at++; return at;
  }
  async function block(el, from, to, opts){
    const o = opts || {}, p = pairOf(from, to), was = blocks.get(el); if (was && was.done && p && was.id === p.id) return was.done; if (was) was.end(); if (!engine() || !p) return {ok:false, why:'none'}; if (o.signal && o.signal.aborted) return {ok:false, why:'stopped'};
    const c = new AbortController(), here = on, me = {id:p.id, done:null, end:() => c.abort('stopped')}, stop = () => c.abort('stopped'), turned = () => { if (on !== here) stop(); }, late = setTimeout(() => c.abort('slow'), 30000); blocks.set(el, me);
    if (o.signal) o.signal.addEventListener('abort', stop, {once:true}); window.addEventListener('atlobe:lang', turned); const gone = new Promise((_, no) => c.signal.addEventListener('abort', () => no(new Error('stopped')), {once:true})); gone.catch(() => {});
    const no = why => { throw Object.assign(new Error(why), {why}); }, wait = q => Promise.race([q, gone]);
    try {
      if (!ready.has(p.id)){ const a = await wait(can(from, to)); if (a !== 'ready') no(a); } const T = await wait(made.get(p.id) || make(p));
      const {text, things, links, kept} = gather(el); if (!LETTER.test(text)) no('nothing'); const ends = sentenceEnds(text, from), edge = at => !text.slice(0, at).trim() || !text.slice(at).trim() || ends.some(e => e <= at && !text.slice(e, at).trim());
      for (const t of things) if (t.kind !== 'hard' && !edge(t.at)){ if (t.kind === 'still') no('picture'); t.was = t.at; t.at = ends.find(e => e >= t.at); }
      const titles = o.titles && typeof o.titles.get === 'function' ? o.titles : null, code0 = tag(from), code = tag(to); let news = false, last = null;
      const cuts = [...new Set([0, ...things.map(t => t.at), text.length])].sort((a, b) => a - b), said = new Map(), put = [], lost = [], ask = async s => { if (!said.has(s)){ const r = await wait(T.translate(s, {signal:c.signal})); said.set(s, typeof r === 'string' ? r.trim() : ''); } return said.get(s); };
      for (let i = 0; i < cuts.length; i++){
        for (const t of things) if (t.at === cuts[i] && !t.done){ const at = t.was ?? t.at; if (t.kind === 'mark' && last !== null && last !== at && put[put.length - 1].nodeType) put.push('\u00a0'); put.push(t.n); last = t.kind === 'mark' ? at : null; }
        if (i + 1 === cuts.length) break;
        const a = cuts[i], b = cuts[i + 1], raw = text.slice(a, b).replace(/\n/g, ''), s = raw.trim(), mine = links.filter(l => l.start >= a && l.end <= b && l.words), sp = raw.match(/^\s*/)[0], tail = s ? raw.match(/\s*$/)[0] : ''; if (sp) put.push(sp); if (!s) continue;
        const base = a + text.slice(a, b).match(/^\s*/)[0].length; for (const l of mine){ const w = text.slice(l.start, l.end); l.from = l.start - base + w.length - w.trimStart().length; l.to = l.from + l.words.length; l.key = l.n.getAttribute('data-t') || ''; l.seen = true; }
        const inOrder = [...mine].sort((x, y) => x.from - y.from); let rest = '', x0 = 0; for (const l of inOrder){ rest += s.slice(x0, l.from) + ' '; x0 = l.to; } rest += s.slice(x0); let r, fit;
        if (LETTER.test(s) && !LETTER.test(rest)){
          r = ''; x0 = 0; const taken = []; for (const l of inOrder){
            r += s.slice(x0, l.from); x0 = l.to; const t = titles && l.key && titles.get(l.key) || '', good = t && (l.words.includes('(') ? t.replace(/_/g, ' ') : bare(t)); let w = l.words, as = false, sure = LETTER.test(w) ? isName(l, s, code0) : 'yes';
            if (t && formOf(l) && unmarked(good) === unmarked(w)){ news = true; if (!same(good, w)) w = good; }
            else if (sure !== 'yes'){ const x = await ask(w); if (!x) no('failed'); if (!sameNumbers(w, x, MYRIAD.test(code) || MYRIAD.test(code0))) no('numbers'); news = true; w = sure === 'ask' && t && ((!NOUNS.test(code) && later(good)) || same(x, w)) ? good : x; }
            else if (t){ news = true; w = good; } else as = LETTER.test(w);
            taken.push({at:r.length, end:r.length + w.length, l, as}); r += w;
          } r += s.slice(x0); fit = {taken, P:[{s:[0, s.length], r:[0, r.length]}], W:wordsIn(r), Q:wordsIn(s)};
        } else {
          r = LETTER.test(s) ? await ask(s) : s; if (LETTER.test(s)) news = true; if (!r) no('failed'); if (!sameNumbers(s, r, MYRIAD.test(code) || MYRIAD.test(code0))) no('numbers'); for (const l of mine) l.alone = LETTER.test(l.words) ? await ask(l.words) : l.words;
          fit = relink(s, r, mine, code0, code, titles); lost.push(...fit.lost);
        }
        const spots = fit.taken.map(t => ({at:t.at, end:t.end, x:{link:t.l.n, words:t.fix || r.slice(t.at, t.end), as:t.as}})); for (const t of things) if (t.kind === 'mark' && t.was >= base && t.was <= base + s.length){ const at = seat({pos:t.was - base}, s, r, fit, code0, code); if (at >= 0){ t.done = true; spots.push({at, end:at, x:t.n}); } }
        let x = 0; for (const t of spots.sort((a, b) => a.at - b.at || a.end - b.end)){ put.push(r.slice(x, t.at), t.x); x = t.end; } put.push(r.slice(x), tail); last = null;
      }
      if (!news) no('nothing');
      for (const l of links) if (l.words && !l.seen) lost.push(l);
      if (on !== here || el.isConnected === false) stop(); if (c.signal.aborted) no('stopped');
      const attrs = ['lang', 'dir'].map(k => [k, el.getAttribute(k)]), way = c => RTL.has(tag(c)) ? 'rtl' : 'ltr', nodes = put.filter(x => x !== '').map(x => { if (typeof x === 'string') return document.createTextNode(x); if (x.nodeType) return x; const own = w => { const d = document.createElement('span'); d.setAttribute('lang', code0); d.setAttribute('dir', way(from)); d.append(document.createTextNode(w)); return d; }; x.link.replaceChildren(x.as ? own(x.words) : document.createTextNode(x.words)); return x.link; });
      if (lost.length){ const d = document.createElement('span'); d.className = 'wk-unplaced'; d.setAttribute('lang', tag(from)); d.setAttribute('dir', way(from)); lost.sort((a, b) => a.start - b.start).forEach((l, i) => d.append(document.createTextNode(i ? ' · ' : ' '), l.n)); const at = nodes.findIndex(n => n.nodeType === 1 && thing(n) === 'hard' && n.nodeName.toUpperCase() !== 'BR'); nodes.splice(at < 0 ? nodes.length : at, 0, d); }
      el.replaceChildren(...nodes); el.setAttribute('lang', code); el.setAttribute('dir', way(to));
      const undo = () => { if (blocks.get(el) !== me) return; blocks.delete(el); for (const [n, k] of kept) n.replaceChildren(...k); for (const [k, v] of attrs) if (v === null) el.removeAttribute(k); else el.setAttribute(k, v); };
      me.end = undo; return me.done = {ok:true, unplaced:lost.length, undo};
    } catch (e){ if (blocks.get(el) === me) blocks.delete(el); if (e && e.name === 'InvalidStateError'){ made.delete(p.id); ready.delete(p.id); } return {ok:false, why:e && e.why && !c.signal.aborted ? e.why : c.signal.aborted ? c.signal.reason : 'failed'}; }
    finally { clearTimeout(late); window.removeEventListener('atlobe:lang', turned); if (o.signal) o.signal.removeEventListener('abort', stop); }
  }

  window.__lang = {get:() => on, set, list, rtl:code => RTL.has(match(code === undefined ? on : code)), say, sayOf, words, far, unit, setUnit, tags, wiki, split, join, versions, find, can, prepare, block};
  dress(); fetchFor(on);
})();
