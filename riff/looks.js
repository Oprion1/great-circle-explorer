/* Map looks: the reader picks what the globe is drawn with. Drawn (the base), Satellite (the NASA photo),
   Relief (drawn by code from that same photo and NASA's night lights: flat bands for sea depth and terrain,
   grey for built-up land). Relief invents nothing: every pixel is a real pixel, re-inked. No new files.
   Zoomed in, both photo looks swap in sharper tiles of the same imagery for the part of the world on screen. */
(function(){
  const g = window.__gce; if (!g || !g.earthMat || !g.tex) return;
  const KEY = 'atlas-look', LOOKS = [['drawn', 'Drawn'], ['sat', 'Satellite'], ['relief', 'Relief']];
  let look = 'drawn'; try { const v = localStorage.getItem(KEY); if (LOOKS.some(l => l[0] === v)) look = v; } catch (e){}
  let manifest = null, deep = 4, satTex = null, reliefTex = null, busy = false, failed = false; const live = new Set();
  const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });
  const getManifest = () => manifest || (manifest = fetch('sat/manifest.json').then(r => { if (!r.ok) throw new Error('manifest'); return r.json(); })
    // A deeper level baked on this machine (sat/deep, zoom 5) joins the set when it is there. Without it the page is unchanged.
    .then(m => fetch('sat/deep/manifest.json').then(r => r.ok ? r.json() : null).catch(() => null).then(d => { if (d && d.tiles){ m.tiles = Object.assign({}, d.tiles, m.tiles); m.deep = d.maxZoom; } deep = m.deep || 4; return m; })));
  const W = 4096, H = 2048;
  async function stitch(tiles){                       // zoom 1: four tiles across, two down
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', {willReadFrequently:true});
    await Promise.all([0, 1, 2, 3].flatMap(cx => [0, 1].map(async cy => x.drawImage(await img('sat/' + tiles['1/' + cx + '_' + cy]), cx*1024, cy*1024, 1024, 1024))));
    return x;
  }
  const SEA = [[36, 66, 100], [50, 86, 124], [70, 110, 148], [102, 144, 176]];
  const GREEN = [[70, 98, 70], [96, 124, 86], [126, 150, 106], [158, 174, 132]];
  const STEPPE = [[116, 114, 82], [144, 138, 98], [170, 162, 120], [194, 186, 148]];
  const DRY = [[146, 120, 92], [176, 148, 112], [202, 178, 138], [222, 204, 170]];
  const ICE = [[224, 230, 234], [243, 246, 248]], CITY = [[136, 138, 144], [100, 102, 108]];
  // Re-ink real pixels into flat bands. landAt(i) says land or sea, n is the night-lights image, rows run from latTop down over latSpan degrees.
  // sea, when given, is where the sea's depth band is read from: one shared level, so two neighbouring tiles never disagree about the same water.
  function ink(p, W, H, landAt, n, latTop, latSpan, sea){
    for (let y = 0, i = 0; y < H; y++){
      // Built-up land from the night lights. The night image is also bright over polar snow, so it is read only between 66N and 60S.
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
    // Land or sea comes from the drawn map's own land shapes, not from guessing by color.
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
  /* ---- Deep zoom: the real tiles for the part of the world on screen ----
     The base map is one image, about 11 pixels per degree (Satellite's first paint is half that). Zoomed in, a screen wants 45 to 400.
     sat/tiles holds a pyramid: complete to zoom 3 (45 per degree), zoom 4 (91 per degree) where it was baked, and zoom 5 (182) over land when sat/deep is present. Each tile in view is
     laid on the globe as a curved patch just above the base map, which stays underneath as the fallback. A finer level sits a hair
     above a coarser one, and all of them sit under the coast and border lines (1.0007). Nothing is fetched from outside the page. */
  const PHONE = Math.min(innerWidth, innerHeight) < 700, MAXP = PHONE ? 12 : 30;
  const SEG = {2: 32, 3: 24, 4: 16, 5: 12}, RAD = {2: 1.0003, 3: 1.00038, 4: 1.00046, 5: 1.00054};
  const patches = new Map(), loading = new Set(), imgCache = new Map(), V = new THREE.Vector3(), O = new THREE.Vector3();
  let tileGroup = null, gen = 0, land = null, queue = [], wanted = new Set(), clock = 0, inkMs = 0;
  const hasAnim = !!(Object.getOwnPropertyDescriptor(g, 'anim') || {}).get;
  const copyLook = (t, ref) => { for (const k of ['anisotropy', 'encoding', 'minFilter', 'magFilter']) t[k] = ref[k]; t.needsUpdate = true; return t; };
  const blank = () => { const c = document.createElement('canvas'); c.width = c.height = 1024; return c.getContext('2d', {willReadFrequently:true}); };
  function landShape(){
    if (land === null){ try { const t = JSON.parse(document.getElementById('land-data').textContent); land = topojson.feature(t, t.objects.land); } catch (e){ land = false; } }
    return land;
  }
  function tileMask(lon0, latN, span){             // land white, sea black, drawn from the same land shapes as the drawn map
    const x = blank(), k = 1024/(span*Math.PI/180);
    const proj = d3.geoEquirectangular().scale(k).translate([-k*lon0*Math.PI/180, k*latN*Math.PI/180]).clipExtent([[-4, -4], [1028, 1028]]).precision(0);
    x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 1024); x.fillStyle = '#fff'; x.beginPath(); d3.geoPath(proj, x)(landShape()); x.fill();
    return x.getImageData(0, 0, 1024, 1024).data;
  }
  async function parentPixels(tiles, z, x, y){      // this tile's part of its zoom-2 parent, stretched to the tile's size
    const s = z - 2, px = x >> s, py = y >> s, size = 1024 >> s, src = 'sat/' + tiles['2/' + px + '_' + py];
    if (!imgCache.has(src)){ if (imgCache.size > 9) imgCache.delete(imgCache.keys().next().value); imgCache.set(src, img(src)); }
    const cx = blank(); cx.drawImage(await imgCache.get(src), (x - (px << s))*size, (y - (py << s))*size, size, size, 0, 0, 1024, 1024);
    return cx.getImageData(0, 0, 1024, 1024).data;
  }
  async function tileTexture(m, z, x, y, mode){
    const im = await img('sat/' + m.tiles[z + '/' + x + '_' + y]);
    if (mode === 'sat') return new THREE.Texture(im);
    const cx = blank(), span = 180/(1 << z); cx.drawImage(im, 0, 0, 1024, 1024);
    const n = await parentPixels(m.night.tiles, z, x, y), sea = z > 2 ? await parentPixels(m.tiles, z, x, y) : null, t0 = performance.now(), d = cx.getImageData(0, 0, 1024, 1024), mask = tileMask(-180 + x*span, 90 - y*span, span);
    ink(d.data, 1024, 1024, i => mask[i] > 127, n, 90 - y*span, span, sea); cx.putImageData(d, 0, 0); inkMs = performance.now() - t0;
    return new THREE.CanvasTexture(cx.canvas);
  }
  function dropPatch(key){ const p = patches.get(key); if (!p) return; tileGroup.remove(p.mesh); p.mesh.geometry.dispose(); p.mesh.material.map.dispose(); p.mesh.material.dispose(); patches.delete(key); }
  function dropTiles(){ gen++; queue = []; wanted = new Set(); for (const k of [...patches.keys()]) dropPatch(k); }
  function level(){                                 // the coarsest level that is stretched at most 1.5 times on this screen
    const want = g.stage.clientHeight*Math.min(devicePixelRatio || 1, 2)/(Math.max(g.view.dist - 1, .01)*g.camera.fov);
    for (let z = 1; z < deep; z++) if (1024*(2 << z)/360*1.5 >= want) return z;
    return deep;
  }
  function under(nx, ny){                           // [lon, lat] under a point of the screen, or null off the globe
    const cam = g.camera; O.copy(cam.position); V.set(nx, ny, .5).unproject(cam).sub(O).normalize();
    const b = O.dot(V), q = b*b - (O.lengthSq() - 1); if (q < 0) return null;
    const t = -b - Math.sqrt(q); if (t < 0) return null;
    V.multiplyScalar(t).add(O); g.globe.worldToLocal(V);
    let u = Math.atan2(V.z, -V.x)/(2*Math.PI); u -= Math.floor(u);
    return [u*360 - 180, Math.asin(Math.max(-1, Math.min(1, V.y)))*180/Math.PI];
  }
  function pump(m){
    while (loading.size < 3 && queue.length){
      const t = queue.shift(); if (patches.has(t.key) || loading.has(t.key)) continue;
      const mine = gen; loading.add(t.key);
      tileTexture(m, t.z, t.x, t.y, t.mode).then(tex => {
        if (mine !== gen || t.mode !== look){ tex.dispose(); return; }
        const s = Math.PI/(1 << t.z), mat = g.earthMat.clone(); mat.map = copyLook(tex, g.earthMat.map);
        const mesh = new THREE.Mesh(new THREE.SphereGeometry(RAD[t.z], SEG[t.z], SEG[t.z], t.x*s, s, t.y*s, s), mat);
        tileGroup.add(mesh); patches.set(t.key, {mesh, used: ++clock});
        if (patches.size > MAXP) for (const e of [...patches].filter(e => !wanted.has(e[0])).sort((a, b) => a[1].used - b[1].used).slice(0, patches.size - MAXP)) dropPatch(e[0]);
      }).catch(() => {}).finally(() => { loading.delete(t.key); pump(m); });
    }
  }
  async function plan(){
    const mode = look, z = level(); if (mode === 'drawn' || failed || z < 2) return;
    let m; try { m = await getManifest(); } catch (e){ return; }
    if (mode !== look || (mode === 'relief' && !landShape())) return;
    if (!tileGroup){ tileGroup = new THREE.Group(); g.globe.add(tileGroup); }
    const span = 180/(1 << z), cols = 2 << z, rows = 1 << z, want = new Map();
    for (let iy = -4; iy <= 4; iy++) for (let ix = -6; ix <= 6; ix++){
      const h = under(ix/6, iy/4); if (!h) continue;
      let tz = z, tx = Math.min(cols - 1, Math.floor((h[0] + 180)/span)), ty = Math.min(rows - 1, Math.floor((90 - h[1])/span));
      while (tz >= 2 && !m.tiles[tz + '/' + tx + '_' + ty]){ tz--; tx >>= 1; ty >>= 1; }   // not baked: the nearest parent that was
      if (tz < 2) continue;
      const key = mode + '/' + tz + '/' + tx + '_' + ty, d = ix*ix/36 + iy*iy/16, w = want.get(key);
      if (!w) want.set(key, {key, mode, z: tz, x: tx, y: ty, d}); else if (d < w.d) w.d = d;
    }
    const list = [...want.values()].sort((a, b) => a.d - b.d).slice(0, MAXP);     // nearest the middle of the screen first
    wanted = new Set(list.map(t => t.key));
    for (const t of list){ const p = patches.get(t.key); if (p) p.used = ++clock; }
    queue = list.filter(t => !patches.has(t.key) && !loading.has(t.key)); pump(m);
  }
  let seenKey = '', seenAt = 0, plannedKey = '', lastPlan = 0, matSig = '';
  function tick(now){
    requestAnimationFrame(tick);
    const v = g.view, on = look !== 'drawn' && !failed && level() > 1;
    if (tileGroup) tileGroup.visible = on;
    // A theme change can restyle the base map's material; patches copied the old one, so they are dropped and laid again.
    const m = g.earthMat, sig = m.color.getHex() + '|' + m.specular.getHex() + '|' + m.shininess + '|' + m.emissive.getHex();
    if (sig !== matSig){ matSig = sig; if (patches.size){ dropTiles(); plannedKey = ''; } }
    const k = look + '|' + v.lat.toFixed(3) + '|' + v.lon.toFixed(3) + '|' + v.dist.toFixed(3) + '|' + g.stage.clientWidth + 'x' + g.stage.clientHeight;
    if (k !== seenKey){ seenKey = k; seenAt = now; }
    // Plan once the view has rested, or a couple of times a second while it drifts, but never in the middle of a flight between stops.
    if (on && k !== plannedKey && (now - seenAt > 140 || (now - lastPlan > 450 && !(hasAnim && g.anim)))){ plannedKey = k; lastPlan = now; plan(); }
  }
  requestAnimationFrame(tick);
  async function sharpenSat(){                      // Satellite's first paint is 2048 wide; swap in the 4096-wide mosaic when it is ready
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
    const label = document.createElement('p'); label.className = 'label'; label.textContent = 'Map look';
    const seg = document.createElement('div'); seg.className = 'riff-seg'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Map look');
    const note = document.createElement('p'); note.className = 'note'; note.setAttribute('aria-live', 'polite');
    for (const [v, t] of LOOKS){ const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset.v = v;
      b.addEventListener('click', () => { look = v; try { localStorage.setItem(KEY, v); } catch (e){} apply(); }); seg.appendChild(b); }
    const me = () => { if (!box.isConnected && box.dataset.seen){ live.delete(me); return; } box.dataset.seen = '1';
      for (const b of seg.children) b.setAttribute('aria-pressed', String(b.dataset.v === look));
      seg.setAttribute('aria-busy', String(busy));
      if (busy) note.textContent = 'Drawing the map…';
      else if (failed) note.textContent = 'That map could not be loaded, so this is the drawn one.';
      else if (look === 'drawn') note.textContent = '';
      else getManifest().then(m => { if (look !== 'drawn' && !busy) note.textContent = (look === 'relief' ? 'Drawn by code from real imagery: flat bands for sea depth and terrain, grey for built-up land. ' : '') + m.credit + '.'; }).catch(() => {}); };
    live.add(me); box.append(label, seg, note); requestAnimationFrame(me); return box;
  }
  window.__looks = {picker, set: v => { look = v; return apply(); }, get: () => look,
    tiles: () => ({level: level(), shown: [...patches.keys()], loading: loading.size, inkMs: Math.round(inkMs)})};
  if (look !== 'drawn') apply();
})();
