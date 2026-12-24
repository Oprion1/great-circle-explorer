(function(){
  const g = window.__gce; if (!g || !g.earthMat || !g.tex) return;
  const KEY = 'gce-atlobe-look', OLD = 'gce-riff-map', LG = window.__lang || {say:k => k}, LOOKS = [['drawn', () => LG.say('Drawn')], ['sat', () => LG.say('Satellite')], ['relief', () => LG.say('Relief')]];
  let look = 'drawn'; try { const v = localStorage.getItem(KEY); if (LOOKS.some(l => l[0] === v)) look = v; } catch (e){}
  let unasked = false; try { if (look !== 'sat' && localStorage.getItem(OLD) === '"sat"'){ unasked = true; localStorage.setItem(OLD, '"drawn"'); } } catch (e){}
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.riff-seg')) unasked = false; }, true);
  let manifest = null, deep = 4, satTex = null, reliefTex = null, busy = false, failed = false; const live = new Set();
  const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });
  const getManifest = () => manifest || (manifest = fetch('sat/manifest.json').then(r => { if (!r.ok) throw new Error('manifest'); return r.json(); })
    .then(m => fetch('sat/deep/manifest.json').then(r => r.ok ? r.json() : null).catch(() => null).then(d => { if (d && d.tiles){ m.tiles = Object.assign({}, d.tiles, m.tiles); m.deep = d.maxZoom; } deep = m.deep || 4; return m; })));
  const W = 4096, H = 2048;
  async function stitch(tiles){
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', {willReadFrequently:true});
    await Promise.all([0, 1, 2, 3].flatMap(cx => [0, 1].map(async cy => x.drawImage(await img('sat/' + tiles['1/' + cx + '_' + cy]), cx*1024, cy*1024, 1024, 1024))));
    return x;
  }
  const SEA = [[36, 66, 100], [50, 86, 124], [70, 110, 148], [102, 144, 176]];
  const GREEN = [[70, 98, 70], [96, 124, 86], [126, 150, 106], [158, 174, 132]];
  const STEPPE = [[116, 114, 82], [144, 138, 98], [170, 162, 120], [194, 186, 148]];
  const DRY = [[146, 120, 92], [176, 148, 112], [202, 178, 138], [222, 204, 170]];
  const ICE = [[224, 230, 234], [243, 246, 248]], CITY = [[136, 138, 144], [100, 102, 108]];
  function ink(p, W, H, landAt, n, latTop, latSpan, sea){
    for (let y = 0, i = 0; y < H; y++){
      const lat = latTop - (y + .5)/H*latSpan, lit = lat < 66 && lat > -60;
      for (let x = 0; x < W; x++, i += 4){
        const r = p[i], gr = p[i + 1], b = p[i + 2], lum = (r*3 + gr*6 + b)/10, land = landAt(i);
        let o;
        if (!land){ const l = sea ? (sea[i]*3 + sea[i + 1]*6 + sea[i + 2])/10 : lum; o = SEA[l < 26 ? 0 : l < 40 ? 1 : l < 62 ? 2 : 3]; }
        else if (lum > 200 && Math.max(r, gr, b) - Math.min(r, gr, b) < 34) o = ICE[lum > 232 ? 1 : 0];
        else { const band = lum < 58 ? 0 : lum < 92 ? 1 : lum < 132 ? 2 : 3, dry = r - gr; o = dry > 14 ? DRY[band] : dry > 2 ? STEPPE[band] : GREEN[band]; }
        if (lit && land && lum < 170 && o !== ICE[0] && o !== ICE[1]){ const nl = (n[i] + n[i + 1] + n[i + 2])/3; if (nl > 46) o = CITY[nl > 120 ? 1 : 0]; }
        p[i] = o[0]; p[i + 1] = o[1]; p[i + 2] = o[2];
      }
    }
  }
  async function makeRelief(){
    const m = await getManifest(), day = await stitch(m.tiles), night = await stitch(m.night.tiles);
    const mc = document.createElement('canvas'); mc.width = W; mc.height = H; const mx = mc.getContext('2d', {willReadFrequently:true});
    mx.drawImage(g.tex.image, 0, 0, W, H); const mask = mx.getImageData(0, 0, W, H).data;
    const cs = getComputedStyle(document.documentElement), probe = document.createElement('canvas').getContext('2d');
    probe.fillStyle = cs.getPropertyValue('--land').trim(); probe.fillRect(0, 0, 1, 1); const L = probe.getImageData(0, 0, 1, 1).data;
    const d = day.getImageData(0, 0, W, H), p = d.data, n = night.getImageData(0, 0, W, H).data;
    ink(p, W, H, i => Math.abs(mask[i] - L[0]) + Math.abs(mask[i + 1] - L[1]) + Math.abs(mask[i + 2] - L[2]) < 60, n, 90, 180);
    day.putImageData(d, 0, 0);
    const t = new THREE.CanvasTexture(day.canvas); t.anisotropy = g.tex.anisotropy; t.encoding = g.tex.encoding; t.minFilter = g.tex.minFilter; t.magFilter = g.tex.magFilter;
    return t;
  }
  const PHONE = Math.min(innerWidth, innerHeight) < 700, MAXP = PHONE ? 14 : 36;
  const SEG = {1: 48, 2: 32, 3: 24, 4: 16, 5: 12, 6: 12, 7: 10, 8: 8, 9: 8}, RAD = {1: 1.00022, 2: 1.0003, 3: 1.00038, 4: 1.00046, 5: 1.00054, 6: 1.0006, 7: 1.00062, 8: 1.00064, 9: 1.00066};
  const DRAWN_DEEP = 6, least = () => look === 'drawn' && (window.__detail || g.tex.image.width < 4096) ? 1 : 2, deepest = () => look === 'drawn' ? (window.__detail ? window.__detail.deepest : DRAWN_DEEP) : deep;
  const patches = new Map(), loading = new Set(), imgCache = new Map(), V = new THREE.Vector3(), O = new THREE.Vector3();
  let tileGroup = null, gen = 0, land = null, queue = [], wanted = new Set(), clock = 0, inkMs = 0;
  const hasAnim = !!(Object.getOwnPropertyDescriptor(g, 'anim') || {}).get;
  const copyLook = (t, ref) => { for (const k of ['anisotropy', 'encoding', 'minFilter', 'magFilter']) t[k] = ref[k]; t.needsUpdate = true; return t; };
  const blank = () => { const c = document.createElement('canvas'); c.width = c.height = 1024; return c.getContext('2d', {willReadFrequently:true}); };
  function landShape(){
    if (land === null){ try { const t = JSON.parse(document.getElementById('land-data').textContent); land = topojson.feature(t, t.objects.land); } catch (e){ land = false; } }
    return land;
  }
  const tileProj = (lon0, latN, span) => { const k = 1024/(span*Math.PI/180); return d3.geoEquirectangular().scale(k).translate([-k*lon0*Math.PI/180, k*latN*Math.PI/180]).clipExtent([[-4, -4], [1028, 1028]]).precision(0); };
  let drawnMs = 0;
  function drawnTile(z, x, y){
    const t0 = performance.now(), span = 180/(1 << z), c = blank(), cs = getComputedStyle(document.documentElement), v = n => cs.getPropertyValue(n).trim(), path = d3.geoPath(tileProj(-180 + x*span, 90 - y*span, span), c);
    c.fillStyle = v('--ocean'); c.fillRect(0, 0, 1024, 1024); c.strokeStyle = v('--grid'); c.lineWidth = 2;
    c.beginPath(); path(d3.geoGraticule().step([15, 15])()); c.stroke();
    c.beginPath(); path({type:'LineString', coordinates:[[-180, 0], [-90, 0], [0, 0], [90, 0], [180, 0]]}); c.setLineDash([14, 10]); c.lineWidth = 3; c.stroke(); c.setLineDash([]);
    c.beginPath(); path(landShape()); c.fillStyle = v('--land'); c.fill(); drawnMs = performance.now() - t0; return new THREE.CanvasTexture(c.canvas);
  }
  function tileMask(lon0, latN, span){
    const x = blank(), proj = tileProj(lon0, latN, span);
    x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 1024); x.fillStyle = '#fff'; x.beginPath(); d3.geoPath(proj, x)(landShape()); x.fill();
    return x.getImageData(0, 0, 1024, 1024).data;
  }
  async function parentPixels(tiles, z, x, y){
    const s = z - 2, px = x >> s, py = y >> s, size = 1024 >> s, src = 'sat/' + tiles['2/' + px + '_' + py];
    if (!imgCache.has(src)){ if (imgCache.size > 9) imgCache.delete(imgCache.keys().next().value); imgCache.set(src, img(src)); }
    const cx = blank(); cx.drawImage(await imgCache.get(src), (x - (px << s))*size, (y - (py << s))*size, size, size, 0, 0, 1024, 1024);
    return cx.getImageData(0, 0, 1024, 1024).data;
  }
  async function tileTexture(m, z, x, y, mode){
    if (mode === 'drawn'){ if (window.__detail){ const t = await window.__detail.tile(z, x, y); if (t) return t; } await new Promise(requestAnimationFrame); return drawnTile(z, x, y); }
    const im = await img('sat/' + m.tiles[z + '/' + x + '_' + y]);
    if (mode === 'sat') return new THREE.Texture(im);
    const cx = blank(), span = 180/(1 << z); cx.drawImage(im, 0, 0, 1024, 1024);
    const n = await parentPixels(m.night.tiles, z, x, y), sea = z > 2 ? await parentPixels(m.tiles, z, x, y) : null, t0 = performance.now(), d = cx.getImageData(0, 0, 1024, 1024), mask = tileMask(-180 + x*span, 90 - y*span, span);
    ink(d.data, 1024, 1024, i => mask[i] > 127, n, 90 - y*span, span, sea); cx.putImageData(d, 0, 0); inkMs = performance.now() - t0;
    return new THREE.CanvasTexture(cx.canvas);
  }
  function dropPatch(key){ const p = patches.get(key); if (!p) return; tileGroup.remove(p.mesh); p.mesh.geometry.dispose(); p.mesh.material.map.dispose(); p.mesh.material.dispose(); patches.delete(key); restack(); }
  let topZ = 0;
  function restack(){ const lv = topZ; for (const p of patches.values()){ let hide = false; for (let z = p.z - 1; !hide && z >= lv && lv; z--) hide = patches.has(p.mode + '/' + z + '/' + (p.x >> (p.z - z)) + '_' + (p.y >> (p.z - z))); p.mesh.visible = !hide; } }
  function dropTiles(){ gen++; queue = []; wanted = new Set(); plannedKey = '';  for (const k of [...patches.keys()]) dropPatch(k); }
  function level(v = g.view, end = deepest()){
    const want = g.stage.clientHeight*Math.min(devicePixelRatio || 1, 2)/(Math.max(v.dist - 1, .01)*g.camera.fov);
    for (let z = 1; z < end; z++) if (1024*(2 << z)/360*1.5 >= want) return z;
    return end;
  }
  const ghostCam = g.camera.clone(), ghostGlobe = new THREE.Object3D();
  function stand(v){ const c = ghostCam; c.copy(g.camera); c.position.set(0, 0, v.dist); c.lookAt(0, 0, 0); c.updateMatrixWorld(true); ghostGlobe.rotation.set(v.lat*Math.PI/180, -Math.PI/2 - v.lon*Math.PI/180, 0); ghostGlobe.updateMatrixWorld(true); }
  function under(nx, ny){
    const cam = ghostCam; O.copy(cam.position); V.set(nx, ny, .5).unproject(cam).sub(O).normalize();
    const b = O.dot(V), q = b*b - (O.lengthSq() - 1); if (q < 0) return null;
    const t = -b - Math.sqrt(q); if (t < 0) return null;
    V.multiplyScalar(t).add(O); ghostGlobe.worldToLocal(V);
    let u = Math.atan2(V.z, -V.x)/(2*Math.PI); u -= Math.floor(u);
    return [u*360 - 180, Math.asin(Math.max(-1, Math.min(1, V.y)))*180/Math.PI];
  }
  function slivers(z){
    const D = ghostCam.position.z, span = 180/(1 << z), cols = 2 << z, rows = 1 << z, got = new Map();
    const add = (la, lo) => { const a = la*Math.PI/180, o = (lo + 180)*Math.PI/180; V.set(-Math.cos(a)*Math.cos(o), Math.sin(a), Math.cos(a)*Math.sin(o)); ghostGlobe.localToWorld(V); if (V.z < 1/D) return; V.project(ghostCam); if (Math.abs(V.x) > 1 || Math.abs(V.y) > 1) return;
      const x = Math.min(cols - 1, Math.floor((lo + 180)/span)), y = Math.min(rows - 1, Math.floor((90 - la)/span)), key = 'drawn/' + z + '/' + x + '_' + y; got.set(key, {key, mode:'drawn', z, x, y, d:9}); };
    for (const s of [1, -1]) for (let lo = -177.5; lo < 180; lo += 5) for (const c of [.05, .5, 1, 2, 4, 8, 14]) add(s*(90 - c), lo);
    const far = Math.acos(1/D)*.99, la0 = ghostGlobe.rotation.x, lo0 = -Math.PI/2 - ghostGlobe.rotation.y;
    for (let i = 0; i < 90; i++){ const b = i*Math.PI/45, sl = Math.sin(la0)*Math.cos(far) + Math.cos(la0)*Math.sin(far)*Math.cos(b), lo = lo0 + Math.atan2(Math.sin(b)*Math.sin(far)*Math.cos(la0), Math.cos(far) - Math.sin(la0)*sl); add(Math.asin(Math.max(-1, Math.min(1, sl)))*180/Math.PI, ((lo*180/Math.PI + 180) % 360 + 360) % 360 - 180); }
    return [...got.values()];
  }
  function pump(m){
    while (loading.size < (look === 'drawn' && window.__detail ? 10 : 3) && queue.length){
      const t = queue.shift(); if (patches.has(t.key) || loading.has(t.key)) continue;
      const mine = gen; loading.add(t.key);
      tileTexture(m, t.z, t.x, t.y, t.mode).then(tex => {
        if (mine !== gen || t.mode !== look){ tex.dispose(); return; }
        const s = Math.PI/(1 << t.z), mat = g.earthMat.clone(); mat.map = copyLook(tex, g.earthMat.map);
        const mesh = new THREE.Mesh(new THREE.SphereGeometry(RAD[t.z], SEG[t.z], SEG[t.z], t.x*s, s, t.y*s, s), mat);
        tileGroup.add(mesh); patches.set(t.key, {mesh, used: ++clock, z:t.z, x:t.x, y:t.y, mode:t.mode}); restack();
        if (patches.size > MAXP) for (const e of [...patches].filter(e => !wanted.has(e[0])).sort((a, b) => a[1].used - b[1].used).slice(0, patches.size - MAXP)) dropPatch(e[0]);
      }).catch(() => {}).finally(() => { loading.delete(t.key); pump(m); });
    }
  }
  async function plan(v){
    const mode = look, z = level(v); if (failed || z < least()) return;
    let m = null; if (mode !== 'drawn') try { m = await getManifest(); } catch (e){ return; }
    if (mode !== look || (mode !== 'sat' && !landShape())) return;
    if (!tileGroup){ tileGroup = new THREE.Group(); g.globe.add(tileGroup); }
    const span = 180/(1 << z), cols = 2 << z, rows = 1 << z, want = new Map(); stand(v);
    for (let iy = -4; iy <= 4; iy++) for (let ix = -6; ix <= 6; ix++){
      const h = under(ix/6, iy/4); if (!h) continue;
      let tz = z, tx = Math.min(cols - 1, Math.floor((h[0] + 180)/span)), ty = Math.min(rows - 1, Math.floor((90 - h[1])/span));
      while (m && tz >= 2 && !m.tiles[tz + '/' + tx + '_' + ty]){ tz--; tx >>= 1; ty >>= 1; }
      if (tz < least()) continue;
      const key = mode + '/' + tz + '/' + tx + '_' + ty, d = ix*ix/36 + iy*iy/16, w = want.get(key);
      if (!w) want.set(key, {key, mode, z: tz, x: tx, y: ty, d}); else if (d < w.d) w.d = d;
    }
    const edge = mode === 'drawn' ? slivers(PHONE ? 1 : Math.min(z, 2)).filter(t => !want.has(t.key)) : [];
    const list = [...want.values()].sort((a, b) => a.d - b.d).slice(0, MAXP - edge.length).concat(edge);
    wanted = new Set(list.map(t => t.key));
    for (const t of list){ const p = patches.get(t.key); if (p) p.used = ++clock; }
    queue = list.filter(t => !patches.has(t.key) && !loading.has(t.key)); pump(m);
  }
  let over = {z:0, keys:[]}, overKey = '', overAt = 0;
  function cover(v){ const z = level(v, window.__detail.deepest), span = 180/(1 << z), cols = 2 << z, rows = 1 << z, got = new Set(); stand(v); for (let iy = -4; iy <= 4; iy++) for (let ix = -6; ix <= 6; ix++){ const h = under(ix/6, iy/4); if (h) got.add(z + '/' + Math.min(cols - 1, Math.floor((h[0] + 180)/span)) + '_' + Math.min(rows - 1, Math.floor((90 - h[1])/span))); }
    if (z < 3) for (const t of slivers(z)) got.add(t.key.slice(6)); return {z, keys:[...got]}; }
  let themed = 0; const retheme = () => { themed++; };
  new MutationObserver(retheme).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']}); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', retheme);
  let seenKey = '', seenAt = 0, plannedKey = '', flight = null, lastPlan = 0, matSig = '';
  let laid = g.earthMat.map;
  function tick(now){
    requestAnimationFrame(tick);
    const base = g.earthMat.map; if (unasked && base !== laid && base !== g.tex){ unasked = false; show(laid, look); } else if (!busy && base !== laid){ laid = base; const is = base === g.tex ? 'drawn' : base === reliefTex ? 'relief' : 'sat'; if (is !== look){ look = is; try { localStorage.setItem(KEY, is); } catch (e){} if (is === 'sat') satTex = base; dropTiles(); show(base, is); paint(); } }
    const v = g.view, lv = level(), on = !failed && lv >= least(), air = hasAnim && g.anim;
    if (tileGroup) tileGroup.visible = on;
    if (lv !== topZ){ topZ = lv; restack(); }
    const near = Math.max(.01, (v.dist - 1)*.3); if (Math.abs(near - g.camera.near) > near*.05){ g.camera.near = near; g.camera.updateProjectionMatrix(); }
    if (air && air !== flight && air.to && !failed && level(air.to) >= least()){ flight = air; lastPlan = now; plan(air.to); }
    if (!air) flight = null;
    const m = g.earthMat, sig = m.color.getHex() + '|' + m.specular.getHex() + '|' + m.shininess + '|' + m.emissive.getHex() + '|' + themed;
    if (sig !== matSig){ matSig = sig; if (patches.size){ dropTiles(); plannedKey = ''; } }
    const k = look + '|' + v.lat.toFixed(3) + '|' + v.lon.toFixed(3) + '|' + v.dist.toFixed(3) + '|' + g.stage.clientWidth + 'x' + g.stage.clientHeight;
    if (k !== seenKey){ seenKey = k; seenAt = now; }
    if (look !== 'drawn' && window.__detail && !air && k !== overKey && (now - seenAt > 140 || now - overAt > 400)){ overKey = k; overAt = now; over = cover(v); }
    if (on && k !== plannedKey && (now - seenAt > 140 || (now - lastPlan > 160 && !air))){ plannedKey = k; lastPlan = now; plan(v); }
  }
  requestAnimationFrame(tick);
  async function sharpenSat(){
    if (PHONE) return;
    try { const m = await getManifest(), c = await stitch(m.tiles), old = satTex, t = copyLook(new THREE.CanvasTexture(c.canvas), old);
      satTex = t; if (look === 'sat' && g.earthMat.map === old) show(satTex, 'sat'); old.dispose(); } catch (e){}
  }
  function show(t, name){ if (g.earthMat.map !== t){ g.earthMat.map = t; g.earthMat.needsUpdate = true; } g.stage.classList.toggle('riff-sat', name !== 'drawn'); g.stage.dataset.look = name; }
  async function apply(){
    failed = false; dropTiles();
    try {
      if (look === 'sat'){ if (!satTex){ busy = true; paint(); satTex = await new Promise((ok, no) => new THREE.TextureLoader().load('sat/base.jpg', ok, undefined, no)); satTex.anisotropy = g.tex.anisotropy; sharpenSat(); } if (look === 'sat') show(satTex, 'sat'); }
      else if (look === 'relief'){ if (!reliefTex){ busy = true; paint(); reliefTex = await makeRelief(); } if (look === 'relief') show(reliefTex, 'relief'); }
      else show(g.tex, 'drawn');
    } catch (e){ failed = true; look = 'drawn'; show(g.tex, 'drawn'); }
    busy = false; paint();
  }
  function paint(){ for (const f of [...live]) f(); }
  function picker(){
    const box = document.createElement('div'); box.className = 'riff-look';
    const label = document.createElement('p'); label.className = 'label';
    const seg = document.createElement('div'); seg.className = 'riff-seg'; seg.setAttribute('role', 'group');
    const note = document.createElement('p'); note.className = 'note'; note.setAttribute('aria-live', 'polite');
    for (const [v] of LOOKS){ const b = document.createElement('button'); b.type = 'button'; b.dataset.v = v;
      b.addEventListener('click', () => { look = v; try { localStorage.setItem(KEY, v); } catch (e){} apply(); }); seg.appendChild(b); }
    const me = () => { if (!box.isConnected && box.dataset.seen){ live.delete(me); return; } box.dataset.seen = '1';
      label.textContent = LG.say('Map look'); seg.setAttribute('aria-label', label.textContent); [...seg.children].forEach((b, i) => { b.textContent = LOOKS[i][1](); b.setAttribute('aria-pressed', String(b.dataset.v === look)); });
      seg.setAttribute('aria-busy', String(busy));
      if (busy) note.textContent = LG.say('Drawing the map…');
      else if (failed) note.textContent = LG.say('That map could not be loaded, so this is the drawn one.');
      else if (look === 'drawn') note.textContent = '';
      else getManifest().then(m => { if (look !== 'drawn' && !busy) note.textContent = (look === 'relief' ? LG.say('Drawn by code from real imagery: flat bands for sea depth and terrain, grey for built-up land.') + ' ' : '') + m.credit + '.'; }).catch(() => {}); };
    live.add(me); box.append(label, seg, note); requestAnimationFrame(me); return box;
  }
  window.addEventListener('atlobe:lang', paint);
  window.__looks = {picker, set: v => { look = v; return apply(); }, get: () => look,
    over: () => look === 'drawn' ? null : over,
    tiles: () => ({level: level(), shown: [...patches.keys()], loading: loading.size, inkMs: Math.round(inkMs), drawnMs: Math.round(drawnMs)})};
  if (look !== 'drawn') apply();
})();
