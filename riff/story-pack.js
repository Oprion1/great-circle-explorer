(function(){
  const BASE = new URL('../wiki-packs/', document.currentScript.src), PIECE = 16384;
  let index = null; const packs = new Map();
  const bad = (what, p) => new Error(what + ' ' + p.f);
  const keep = (box, name, make) => box[name] || (box[name] = make().catch(e => { box[name] = null; throw e; }));
  const unzip = bytes => new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
  const box = {}, getIndex = () => keep(box, 'index', async () => { const r = await fetch(new URL('index.json', BASE), {cache:'no-cache'}); if (!r.ok) throw new Error('packs index ' + r.status); return index = await r.json(); });

  async function whole(p, r){
    if (!r) r = await fetch(new URL(p.f, BASE), {cache:'force-cache'}); if (!r.ok) throw Object.assign(bad('HTTP ' + r.status, p), {status:r.status});
    const all = new Uint8Array(await r.arrayBuffer()); if (all.length !== p.size) throw bad('cut off:', p); p.all = all; return all;
  }
  async function bytes(p, from, to){
    if (p.all) return p.all.subarray(from, to);
    const r = await fetch(new URL(`${p.f}?r=${from}-${to - 1}`, BASE), {headers:{Range:`bytes=${from}-${to - 1}`}, cache:'force-cache'});
    if (r.status === 200) return (await whole(p, r)).subarray(from, to);
    if (r.status !== 206) throw Object.assign(bad('HTTP ' + r.status, p), {status:r.status});
    if (r.headers.get('content-range') !== `bytes ${from}-${to - 1}/${p.size}`) return (await whole(p)).subarray(from, to);
    const b = new Uint8Array(await r.arrayBuffer()); if (b.length !== to - from) throw bad('cut off:', p); return b;
  }
  const list = p => keep(p, 'list', async () => {
    const j = await unzip((await bytes(p, 0, p.at)).subarray(8)), m = new Map(); let at = p.at, piece = null;
    j.k.split('\n').forEach((k, i) => { const to = at + j.l[i]; if (!piece || to - piece.from > PIECE) piece = {from:at}; piece.to = to; m.set(k, [at, to, piece]); at = to; }); if (at !== p.size) throw bad('list does not fit', p); return m;
  });
  async function get(I, folder, key){
    if (!I.folders.includes(folder)) throw new Error('not a packed folder: ' + folder);
    const cut = key.indexOf('/'), name = cut < 0 ? folder : folder + '/' + key.slice(0, cut), row = Object.hasOwn(I.packs, name) ? I.packs[name] : null; if (!row) return null;
    let p = packs.get(row.f); if (!p) packs.set(row.f, p = {...row});
    const at = (await list(p)).get(cut < 0 ? key : key.slice(cut + 1)); if (!at) return null;
    const [from, to, piece] = at, b = await keep(piece, 'got', () => bytes(p, piece.from, piece.to)); return unzip(b.subarray(from - piece.from, to - piece.from));
  }
  window.__pack = async (folder, key) => {
    key = String(key); const I = await getIndex();
    try { return await get(I, folder, key); }
    catch (e){ if (e.status !== 404) throw e; if (index === I) index = box.index = null; return get(await getIndex(), folder, key); }
  };
})();
