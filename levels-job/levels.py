#!/usr/bin/env python3
"""Makes the levels of every place's page: Wikipedia's own categories, climbed from the articles pinned there. What it writes and why: FORMAT.md.

    python3 levels.py --repo FOLDER --out FOLDER --date 20261201 --tree 20261205 [--small]

Needs Python 3.10 or later and nothing else. --small does India, Lagos and the Coral Sea. It is no shorter: the same files have to be read, only the last minutes fall away."""
import argparse, array, bisect, collections, gzip, hashlib, heapq, json, math, multiprocessing as mp, os, re, struct, sys, time, zlib
import streams as X
H = os.path.dirname(os.path.abspath(__file__)); t0 = time.time(); say = lambda *a: print(f'{time.time() - t0:6.0f}s', *a, flush=True)
CUT, SHOW, ROWS, SHELVES, PART, FEW, MOST, ALL = 4, 2, 60, 60, 10_000, 5, 50_000_000, 300_000_000
PINS = 40                                             # enough to fill the globe when a shelf holds few articles of its own
LANGS = [l for l in X.WORD if l != 'en']
# Not subjects: upkeep, and categories that only say when. Centuries and named events stay.
SKIP = re.compile(r'\bstubs$|^Images of |^Wikipedia |^WikiProject |^Commons |templates$|navigational boxes|logos$|\b(?:dis)?establishments\b|\b(?:births|deaths)$|^(?:Living|Possibly living) people$|^(?:(?:January|February|March|April|May|June|July|August|September|October|November|December) )?\d{3,4}(?: BC)? (?:in|by)\b|\d{3,4}s by\b|\bby (?:year|decade|month)\b|^(?:Years|Decades|Months) (?:in|of)\b', re.I)
box = lambda i: i[0] + str(sum(map(ord, i)) % 8)
dumps = lambda j: json.dumps(j, ensure_ascii=False, separators=(',', ':')).encode()
zipped = lambda j: gzip.compress(dumps(j), 9, mtime=0)

# ---------- what the repo already holds
def pack(repo, folder):                               # every record of a pack, as pack.py writes them
    d = os.path.join(repo, 'wiki-packs'); p = json.load(open(os.path.join(d, 'index.json')))['packs'][folder]; b = open(os.path.join(d, p['f']), 'rb').read(); j = json.loads(gzip.decompress(b[8:p['at']])); at = p['at']
    for k, n in zip(j['k'].split('\n'), j['l']): yield k, json.loads(gzip.decompress(b[at:at + n])); at += n
def ours(repo, inputs):
    A = []; h = hashlib.sha256()
    for k, r in sorted(pack(repo, 'wiki-cells'), key=lambda x: x[0] + '.json'): A += r
    for a in A: h.update(a[2].encode() + b'\n')
    b = gzip.decompress(open(os.path.join(inputs, 'inside.bin.gz'), 'rb').read()); n = int.from_bytes(b[:4], 'big'); head = json.loads(b[4:4 + n]); at = 4 + n
    if head['cells'] != h.hexdigest(): raise SystemExit('inputs/inside.bin.gz was made for other wiki-cells than the repo holds: run make_inputs.py again')
    rec = dict(pack(repo, 'wiki-places')); P = []
    for i, n, size in head['places']:
        x, ids, last = b[at:at + size], array.array('i'), 0; at += size; v = s = 0
        for c in x:
            v |= (c & 127) << s; s += 7
            if c < 128: last += v; ids.append(last); v = s = 0
        if len(ids) != n: raise SystemExit(f'inside.bin.gz: {i} is broken')
        if i in rec: P.append({'id': i, 'name': rec[i]['name'], 'art': rec[i]['art'], 'in': ids, 'st': rec[i]['stories']})
    T = [tuple(map(int, l.split('\t'))) for l in gzip.decompress(open(os.path.join(inputs, 'towns.tsv.gz'), 'rb').read()).decode().split('\n') if l]
    s = open(os.path.join(repo, 'riff', 'atlas-data.js'), encoding='utf-8').read(); E = json.loads(s[s.index('{'):s.rstrip().rstrip(';').rindex('}') + 1])['events']
    return A, P, T, {k: (e['wiki'].replace('_', ' '), e['lat'], e['lon']) for k, e in E.items() if e.get('wiki')}

# ---------- the big files, each in a process of its own, three at a time at most; they leave small files behind
def save(path, *cols):
    with open(path, 'wb') as f:
        for c in cols: f.write(struct.pack('<Q', len(c))); f.write(c)
def load(path):
    b = open(path, 'rb').read(); at = 0; out = []
    while at < len(b): n = struct.unpack_from('<Q', b, at)[0]; out.append(b[at + 8:at + 8 + n]); at += 8 + n
    return out
def ints(b, k='q'): a = array.array(k); a.frombytes(b); return a
def get_pages(url, sha, out):
    A, C = [array.array('q'), array.array('q'), []], [array.array('q'), []]; n = 0
    for a, c, m in X.spread(X.page_block, X.text(url, sha)):
        n += m
        for i, k, t in a: A[0].append(i); A[1].append(k); A[2].append(t)
        for i, _, t in c: C[0].append(i); C[1].append(t)
    save(out + 'pages', A[0].tobytes(), A[1].tobytes(), b'\n'.join(A[2])); save(out + 'cats', C[0].tobytes(), b'\n'.join(C[1])); say('page:', len(A[2]), 'articles,', len(C[1]), 'categories')
def get_targets(url, sha, out):
    I, T = array.array('q'), []
    for r in X.spread(X.target_block, X.text(url, sha)):
        for i, t in r: I.append(i); T.append(t)
    save(out + 'targets', I.tobytes(), b'\n'.join(T)); say('linktarget:', len(T), 'category names')
def get_tree(url, sha, out):
    ix = {}; hidden, pages, kid, up = [], array.array('i'), array.array('i'), array.array('i'); at = lambda t: ix.setdefault(t, len(ix)); info = {}
    for c, k in X.spread(X.tree_block, X.text(url, sha, b'\n\n')):
        for t, hid, p, s in c: info[at(t)] = (hid, p)
        for t, us in k:
            i = at(t)
            for u in us: kid.append(i); up.append(at(u))
    save(out + 'tree', b'\n'.join(ix), bytes(1 if i in info and info[i][0] else 2 if i not in info else 0 for i in range(len(ix))), array.array('i', (info.get(i, (0, -1))[1] for i in range(len(ix)))).tobytes(), kid.tobytes(), up.tobytes()); say('categories:', len(info), 'and', len(kid), 'steps')
def get_links(url, sha, out, pages, shelves):
    X.WANT.update(pages=pages, shelves=shelves); n = kept = 0
    with open(out + 'links', 'wb') as f:
        for b, m in X.spread(X.link_block, X.text(url, sha), 3): f.write(b); n += m; kept += len(b)//16
    say('categorylinks:', n, 'rows,', kept, 'kept')
def get_names(url, sha, out):
    E, L = {}, {l: {} for l in LANGS}
    for r in X.spread(X.name_block, X.text(url, sha)):
        for q, l, t in r:
            if l == 'en': E[q] = t
            else: L[l][q] = t
    with open(out + 'names', 'wb') as f:
        for l in LANGS:
            for q, t in L[l].items():
                if q in E: f.write(E[q].replace(b' ', b'_') + b'\t' + l.encode() + b'\t' + t + b'\n')
    say('names:', len(E), 'English categories have an item;', {l: len(v) for l, v in L.items()})
def together(jobs):
    P = [mp.get_context('fork').Process(target=f, args=a) for f, *a in jobs]
    for p in P: p.start()
    while any(p.is_alive() for p in P):
        for p in P:
            p.join(.5)
            if p.exitcode: [q.terminate() for q in P]; raise SystemExit(f'{jobs[P.index(p)][0].__name__} failed')
    if any(p.exitcode for p in P): raise SystemExit('a file failed')

# ---------- the category tree in memory
class Tree:
    def __init__(T, names, state, pages, kid, up):
        T.names = [n.decode('utf-8', 'replace').replace('_', ' ') for n in names]; T.ix = {n: i for i, n in enumerate(T.names)}; T.pages = pages; n = len(T.names)
        T.ok = bytearray(state[i] == 0 and not SKIP.search(T.names[i]) for i in range(n)); E = [i for i in range(len(kid)) if kid[i] != up[i] and T.ok[kid[i]] and T.ok[up[i]]]; T.down, T.up = T.rows(n, E, up, kid), T.rows(n, E, kid, up)
    @staticmethod
    def rows(n, E, a, b):                             # for each category, where its neighbours start in one long list
        S = array.array('i', bytes(4*(n + 1)))
        for e in E: S[a[e] + 1] += 1
        for i in range(n): S[i + 1] += S[i]
        at, V = S[:], array.array('i', bytes(4*len(E)))
        for e in E: k = a[e]; V[at[k]] = b[e]; at[k] += 1
        return S, V
    kids = lambda T, c: T.down[1][T.down[0][c]:T.down[0][c + 1]]
    above = lambda T, c: T.up[1][T.up[0][c]:T.up[0][c + 1]]

# ---------- the rule
class Place:
    """One place's shelves. `arts`: numbers of the pinned articles. on(a): the categories an article stands on. topic(a): our word for it. stories: {id: number or None}."""
    def __init__(P, T, root, arts, on, topic, long, stories=None, on_story=lambda s: (), filed=(), me=None):
        P.T, P.root, P.n = T, root, len(arts); D = P.step = {}; P.ups = {}; row = [root] if root is not None else []; first = bool(row)
        for d in range(1, CUT + 1):                   # down from the place's own category, each category once, by its shortest way
            nxt = []
            for c in row:
                for k in T.kids(c):
                    if k == root: continue
                    if k not in D: D[k] = d; P.ups[k] = []; nxt.append(k)
                    if D[k] == d and c not in P.ups[k]: P.ups[k].append(c)
            row = nxt
        own = collections.defaultdict(set); st = collections.defaultdict(set); rest = []; P.free = set()
        for a in arts:
            cs = on(a); hit = [c for c in cs if c in D]
            for c in hit: own[c].add(a)
            if a == me: continue                      # the place's own article is on the page already, as its button
            if root is not None and root in cs: P.free.add(a)
            elif not hit: rest.append(a)
        P.free |= set(filed)
        for s in stories or ():
            cs = on_story(s); hit = [c for c in cs if c in D]
            if not hit and first and root not in cs: hit = sorted({u for c in cs for u in T.above(c) if D.get(u) == CUT})      # one step past the cut: the nearest shelf above
            for c in hit: st[c].add(s)
        P.own, P.st, P.under, P.tales = own, st, {}, {}; kids = collections.defaultdict(list); order = sorted(set(own) | set(st), key=lambda c: -D[c]); lev = collections.defaultdict(set)
        for c in order: lev[D[c]].add(c)
        P.first = []; up_a, up_s = collections.defaultdict(set), collections.defaultdict(set)
        for d in range(CUT, 0, -1):
            for c in lev[d]:                          # what moved up here stands here only if it is on no shelf below
                own[c] |= up_a[c].difference(*(P.under[k] for k in kids[c])); st[c] |= up_s[c].difference(*(P.tales[k] for k in kids[c]))
                A = P.under[c] = set(own[c]).union(*(P.under[k] for k in kids[c])); S = P.tales[c] = set(st[c]).union(*(P.tales[k] for k in kids[c]))
                if len(A) + len(S) >= SHOW:
                    (P.first if d == 1 else []).append(c)
                    for u in P.ups[c]:
                        if d > 1: kids[u].append(c); lev[d - 1].add(u)
                else:                                 # too thin to be a shelf: what it holds moves up
                    for u in P.ups[c]:
                        up_a[u] |= own[c]; up_s[u] |= st[c]
                        if d > 1: lev[d - 1].add(u)
                    P.under.pop(c); P.tales.pop(c)
        P.free |= up_a[root].difference(*(P.under[c] for c in P.first)); P.home = {s: [] for s in stories or ()}
        for c in sorted(P.under, key=lambda c: (-D[c], T.names[c])):
            for s in st[c]: P.home[s].append(c)       # the most particular shelf first
        P.kids = kids; P.long = long; P.topics = {}; by = collections.defaultdict(list)
        for a in rest: by[topic(a)].append(a)
        for k, L in by.items(): P.topics[k] = (P.gather(L, on), L)
    def gather(P, L, on):                             # articles no shelf of the place reaches: the category nearest to two or more of them, the fullest first, each article once
        out, left = {}, set(L)
        for far in (0, 1):
            H = collections.defaultdict(set)
            for a in left:
                C = {c for c in on(a) if c not in P.step and c != P.root}
                if far: C = {u for c in C for u in P.T.above(c) if u not in P.step and u != P.root and u not in out}
                for c in C: H[c].add(a)
            q = [(-len(v), P.T.names[c], c) for c, v in H.items() if len(v) >= SHOW]; heapq.heapify(q)
            while q and len(out) < SHELVES:
                n, m, c = heapq.heappop(q); v = H[c] & left
                if len(v) < SHOW: continue
                if len(v) < -n: heapq.heappush(q, (-len(v), m, c)); continue
                out[c] = v; left -= v
        return out, left
    def longest(P, S): return sorted(S, key=lambda a: (-P.long(a), a))[:ROWS]
    def fill(P, own, under):                          # {'more': pinned articles from the shelves below}, the longest first, until about PINS stand on the globe; {} when its own are enough
        room = min(PINS, ROWS) - sum(a >= 0 for a in P.longest(own)); L = heapq.nsmallest(room, (a for a in under if a >= 0 and a not in own), key=lambda a: (-P.long(a), a)) if room > 0 else []
        return {'more': [P.art(a) for a in L]} if L else {}
    def write(P, num, art, cat=''):
        """The place's record and its shelves, as FORMAT.md says. num(c): Wikipedia's number for the category. art(a): the article's row."""
        N = P.T.names; key = lambda c: str(num(c)); srt = lambda L: sorted(L, key=lambda c: (N[c].casefold(), c)); row = lambda c: [key(c), N[c], len(P.under[c]), len(P.tales[c]), len(P.kids[c])] + ([sorted(P.tales[c])] if P.tales[c] else []); S = {}; P.art = art
        for c in P.under:
            r, u = [], c
            while P.step[u] > 1: u = min((x for x in P.ups[u] if x in P.under), key=lambda x: (-len(P.under[x]), N[x])); r.append([key(u), N[u]])
            r = r[::-1]; more = [[key(x), N[x]] for x in srt(P.ups[c]) if x in P.under and (not r or key(x) != r[-1][0])]
            S[key(c)] = {'name': N[c], 'up': r, **({'also': more} if more else {}), 'n': len(P.under[c]), 'own': len(P.own[c]), 'a': [art(a) for a in P.longest(P.own[c])], **P.fill(P.own[c], P.under[c]), 'sub': [row(k) for k in srt(P.kids[c])], **({'st': sorted(P.st[c])} if P.st[c] else {})}
        tops = []
        for k in sorted(P.topics, key=lambda k: (-len(P.topics[k][1]), k)):
            (sh, left), L = P.topics[k]; sub = [[f'{k}.{key(c)}', N[c], len(sh[c]), 0, 0] for c in sorted(sh, key=lambda c: (-len(sh[c]), N[c]))]; tops.append([k, k, len(L), 0, len(sub)]); S[k] = {'name': k, 'up': [], 'n': len(L), 'own': len(left), 'a': [art(a) for a in P.longest(left)], **P.fill(left, L), 'sub': sub}
            for c in sh: S[f'{k}.{key(c)}'] = {'name': N[c], 'up': [[k, k]], 'n': len(sh[c]), 'own': len(sh[c]), 'a': [art(a) for a in P.longest(sh[c])], 'sub': []}
        return {'v': 1, 'cat': N[P.root] if P.root is not None else '', 'n': P.n, 'own': len(P.free), 'a': [art(a) for a in P.longest(P.free)], 'sub': [row(c) for c in srt(P.first)], 'topics': tops, 'st': {s: [key(c) for c in h] for s, h in P.home.items()}, 'parts': 0}, S
number = lambda i: int(m[1]) if (m := re.search(r'(\d+)$', i)) else 0
def cut(rec, S):                                      # a small place in one record, a big one in parts of about PART bytes
    size = len(zipped(S))
    if size <= PART*1.5: return {**rec, 's': S}, {}
    n = rec['parts'] = -(-size//PART); parts = collections.defaultdict(dict)
    for i in S: parts[number(i) % n][i] = S[i]
    return rec, parts

def bare(name, places):                               # "Ports and harbours of India" -> "Ports and harbours"
    for p in places:
        s = re.sub(r'\s+(?:of|in|on|at|from|along|near)(?: the)? ' + re.escape(p) + r'(?=$|\s)', '', name)
        if s != name and len(s) > 2: return s
    return ''

# ---------- all places
G = {}
def one(job):
    i, name, root, arts, stories, km = job; g = G; T = g['T']; A, on_page, idx = g['A'], g['on'], g['idx']
    on = lambda a: on_page(g['page'][a]) if a < len(A) else (); filed = []; mine = g['title'].get(i)
    for p in g['filed'].get(root, ()):                # filed straight in the place's own category, pinned or not
        t = g['pages'](p)
        if t and t[0] != mine: filed.append(idx.get(t[0], -p))
    def art(a):
        if a >= 0: q = A[a]; return [q[2], q[4], q[5], q[3], q[0], q[1]]
        t = g['pages'](-a); return [t[0], 0, '', t[1]]
    P = Place(T, root, arts, on, lambda a: A[a][5], lambda a: A[a][3] if a >= 0 else g['pages'](-a)[1], stories, lambda s: on_page(g['stories'].get(s, 0)), filed, idx.get(mine))
    rec, S = P.write(g['num'], art); C = {number(x): v['name'] for x, v in S.items() if number(x)}; reach = P.n - sum(len(L) for _, L in P.topics.values()); rec, parts = cut(rec, S); key = f'{box(i)}/{i}'; out = [('levels', key, zipped(rec))] + [('levels', f'{key}~{k}', zipped({'s': v})) for k, v in sorted(parts.items())]
    for k, ids in ([(None, S)] if not parts else [(None, [r[0] for r in rec['sub']])] + sorted(parts.items())):
        L = collections.defaultdict(dict)
        for x in ids:
            c = number(x)
            for y in [x] + ([r[0] for q in ('sub', 'up', 'also') for r in S[x].get(q, ())] if parts else []):      # its rows and its ladder need their names too
                n = number(y)
                if not n: continue
                own = g['names'].get(C[n], {}); b = bare(C[n], (T.names[root],) if root is not None and name == T.names[root] else ((T.names[root], name) if root is not None else (name,))); gen = g['names'].get(b, {}) if b else {}
                for l in own: L[l][str(n)] = own[l]
                for l in gen:
                    if l not in own: L[l][str(n)] = [gen[l], 1]
        if L: out.append(('names', key + ('' if k is None else f'~{k}'), zipped(L)))
    return i, out, (P.n, reach, len(S), root is not None, sum(bool(h) for h in P.home.values()), len(P.home))

def near(q, key=lambda a: (a[0], a[1])):              # everything pinned within km, by the page's own measure
    cells = collections.defaultdict(list)
    for i, a in q: la, lo = key(a); cells[math.floor(la), math.floor(lo)].append((la, lo, i))
    def within(la, lo, km):
        dy = km/111.2; dx = dy/max(.05, math.cos(math.radians(la))); out = []
        for a in range(math.floor(la - dy), math.floor(la + dy) + 1):
            for b in range(math.floor(lo - dx), math.floor(lo + dx) + 1):
                for y, x, i in cells.get((a, (b + 180) % 360 - 180), ()):
                    if math.hypot(((x - lo + 180) % 360 - 180)*math.cos(math.radians((la + y)/2)), y - la)*111.2 <= km: out.append(i)
        return out
    return within

def pages_of(b):
    ids, size, names = ints(b[0]), ints(b[1]), b[2].split(b'\n')
    if any(x >= y for x, y in zip(ids, ids[1:])): z = sorted(range(len(ids)), key=ids.__getitem__); ids, size, names = array.array('q', (ids[k] for k in z)), array.array('q', (size[k] for k in z)), [names[k] for k in z]
    def look(p):
        k = bisect.bisect_left(ids, p); return (names[k].decode('utf-8', 'replace').replace('_', ' '), size[k]) if k < len(ids) and ids[k] == p else None
    return ids, names, look

def write_packs(out, R):                              # the same bytes as pack.py makes, so the page reads them the same way
    os.makedirs(out, exist_ok=True); [os.remove(os.path.join(out, f)) for f in os.listdir(out) if re.fullmatch(r'\w+\.\w+-[0-9a-f]{12}\.bin', f)]; index = {}; packs = collections.defaultdict(dict)
    for folder, key, b in R: top, _, k = key.partition('/'); assert k not in packs[f'{folder}/{top}'], key; packs[f'{folder}/{top}'][k] = b
    for p in sorted(packs):
        ks = sorted(packs[p]); head = b'ATPACK1\n' + gzip.compress(json.dumps({'k': '\n'.join(ks), 'l': [len(packs[p][k]) for k in ks]}, separators=(',', ':'), ensure_ascii=False).encode(), 9, mtime=0); data = head + b''.join(packs[p][k] for k in ks)
        if len(data) > MOST: raise SystemExit(f'{p} is {len(data)/1e6:.0f} MB, over what one pack may be')
        f = f'{p.replace("/", ".")}-{hashlib.sha256(data).hexdigest()[:12]}.bin'; open(os.path.join(out, f), 'wb').write(data); index[p] = {'f': f, 'size': len(data), 'at': len(head), 'n': len(ks)}
    open(os.path.join(out, 'index.json'), 'w').write(json.dumps({'v': 1, 'folders': sorted({p.split('/')[0] for p in packs}), 'packs': index}, separators=(',', ':'))); return index

def make(jobs, sq, small):
    R = [('levels', f'towns/{k}', zipped(v)) for k, v in sq.items()]; tell = collections.Counter(); seen = {}
    with mp.get_context('fork').Pool(1 if small else min(4, mp.cpu_count()), maxtasksperchild=2000) as pool:
        for i, o, (n, reach, sh, has, sth, st) in pool.imap_unordered(one, jobs, 1 if small else 8):
            R += o; z = i[0]; tell[z, 'places'] += 1; tell[z, 'own category'] += has; tell[z, 'articles'] += n; tell[z, 'on own shelves'] += reach; tell[z, 'shelves'] += sh; tell[z, 'stories'] += st; tell[z, 'stories on a shelf'] += sth; seen[i] = [n, reach, sh, len(o), sum(len(x[2]) for x in o)]
    return R, tell, seen

def build(A, places, towns, stories, W, out, small, about):
    ids, names, look = pages_of(load(W + 'pages')); page = array.array('q', bytes(8*len(A))); idx = {a[2]: i for i, a in enumerate(A)}; story = {}; back = collections.defaultdict(list)
    for s, (t, _, _) in stories.items(): back[t].append(s)
    for p, t in zip(ids, names):
        t = t.decode('utf-8', 'replace').replace('_', ' ')
        if t in idx: page[idx[t]] = p
        for s in back.get(t, ()): story[s] = p
    say(sum(1 for p in page if not p), 'of', len(A), 'pinned articles are gone or renamed;', len(stories) - len(story), 'stories without their article')
    b = load(W + 'tree'); T = Tree(b[0].split(b'\n'), b[1], ints(b[2], 'i'), ints(b[3], 'i'), ints(b[4], 'i')); c = load(W + 'cats'); num = {n.decode('utf-8', 'replace').replace('_', ' '): i for i, n in zip(ints(c[0]), c[1].split(b'\n'))}; say(len(T.names), 'categories,', sum(T.ok), 'are subjects')
    b = load(W + 'targets'); shelf = {}; tix = {}
    for i, n in zip(ints(b[0]), b[1].split(b'\n')):
        k = T.ix.get(n.decode('utf-8', 'replace').replace('_', ' '))
        if k is not None: tix[i] = k
    del b, names
    root = {}
    for p in places:
        r = T.ix.get(p['art']) if p['art'] else None
        if r is not None and T.ok[r]: root[p['id']] = r
    title = {p['id']: p['art'] for p in places}; tid = {}
    for a, km in towns:
        if page[a]: i = f't{page[a]}'; tid[i] = (a, km); title[i] = A[a][2]; r = T.ix.get(A[a][2]); root.update({i: r} if r is not None and T.ok[r] else {})
    mine = set(page) | set(story.values()); byname = {}; want = {t for i, t in title.items() if i in root}
    for p in ids:
        t = look(p)
        if t[0] in want: byname[t[0]] = p; mine.add(p)
    mine.discard(0); P = bytearray(max(ids) + 1); S = bytearray(max(tix, default=0) + 1); R = set(root.values())
    for p in mine: P[p] = 1
    for t, k in tix.items():
        if k in R: S[t] = 1
    say(len(set(root.values())), 'places have a category of their name'); X_links = about['links']; together([(get_links, *X_links, W, P, S), *([(get_names, *about['names'], W)] if about['names'] else [])])
    L = ints(open(W + 'links', 'rb').read()); cats = collections.defaultdict(lambda: array.array('i')); filed = collections.defaultdict(list)
    for k in range(0, len(L), 2):
        c = tix.get(L[k + 1])
        if c is None or not T.ok[c]: continue
        if P[L[k]]: cats[L[k]].append(c)
        if c in R: filed[c].append(L[k])
    del L; bad = [r for r in R if T.pages[r] >= 0 and abs(len(filed[r]) - T.pages[r]) > max(5, .2*T.pages[r])]; say(len(bad), 'of', len(R), 'own categories hold another number of pages than Wikipedia counted'); 
    if len(bad) > max(3, .3*len(R)): raise SystemExit('too many: a file was misread, nothing written')
    holds = lambda i: byname.get(title[i]) in set(filed[root[i]]); lost = [i for i in root if not holds(i)]      # a category of the same name that does not hold the article is another thing's
    for i in lost: root.pop(i)
    say(len(root), 'places have their own category,', len(lost), 'only shared its name'); N = collections.defaultdict(dict)
    if os.path.exists(W + 'names'):
        for l in open(W + 'names', encoding='utf-8', errors='replace'):
            e, g, t = l.rstrip('\n').split('\t')[:3]; N[sys.intern(e.replace('_', ' '))][sys.intern(g)] = t
    empty = array.array('i'); G.update(T=T, A=A, page=page, on=lambda p: cats.get(p, empty), idx=idx, filed=filed, pages=look, stories=story, title=title, names=N, num=None); G['num'] = lambda c: num.get(T.names[c]) or 10**9 + zlib.crc32(T.names[c].encode())      # a category younger than the page file has no number yet
    jobs = [(p['id'], p['name'], root.get(p['id']), p['in'], p['st'], 0) for p in places]; about1 = near(enumerate(A)); tales = near(((s, stories[s]) for s in stories), lambda s: (s[1], s[2])); sq = collections.defaultdict(list)
    for i, (a, km) in tid.items():
        q = A[a]; ins = array.array('i', sorted(about1(q[0], q[1], km)))
        if i not in root and len(ins) < FEW: continue
        nm = re.sub(r'(?<=.)(?:, .*| \([^()]*\))$', '', q[2]); jobs.append((i, nm, root.get(i), ins, tales(q[0], q[1], km), km)); sq[f'{math.floor(q[0])}_{math.floor(q[1])}'].append([nm, q[0], q[1], i, km])
    jobs.sort(key=lambda j: -len(j[3])); say(len(jobs), 'places to make'); import gc; gc.collect(); gc.freeze(); global ROWS
    for ROWS in (ROWS, ROWS*2//3, ROWS//3, ROWS//6):      # too big for the site: fewer articles listed on each shelf, the counts stay true
        R, tell, seen = make(jobs, sq, small); weight = collections.Counter()
        for f, k, b in R: weight[f, k.split('/')[0]] += len(b) + len(k) + 8
        say(f'{ROWS} articles a shelf at most: {sum(weight.values())/1e6:.0f} MB, the biggest pack {max(weight.values())/1e6:.0f}')
        if sum(weight.values()) < ALL and max(weight.values()) < MOST: break
    index = write_packs(out, R); size = collections.Counter()
    for p, v in index.items(): size[p.split('/')[0]] += v['size']
    facts = {'made from': about['from'], 'licence': "Category names and article titles from Wikipedia, CC BY-SA 4.0; names in other languages by way of Wikidata, CC0", 'bytes': dict(size), 'rows': ROWS, 'records': len(R), 'kinds': {z: {k: tell[z, k] for k in ('places', 'own category', 'articles', 'on own shelves', 'shelves', 'stories', 'stories on a shelf')} for z in sorted({z for z, _ in tell})}}
    open(os.path.join(out, 'about.json'), 'w', encoding='utf-8').write(json.dumps(facts, ensure_ascii=False, indent=1)); say(json.dumps(facts, ensure_ascii=False))
    for i in sorted(seen, key=lambda i: -seen[i][0])[:5]: say(i, 'articles, on own shelves, shelves, records, bytes:', *seen[i])
    return facts

def main():
    a = argparse.ArgumentParser(); a.add_argument('--repo', required=True); a.add_argument('--out', required=True); a.add_argument('--work', required=True); a.add_argument('--date', default='20261201'); a.add_argument('--tree', default='20261205'); a.add_argument('--small', action='store_true'); a = a.parse_args()
    if not re.fullmatch(r'\d{8}', a.date) or not re.fullmatch(r'\d{8}', a.tree): raise SystemExit('a date is eight digits')
    if X.CONTACT and X.AGENT == 'globe-reader': raise SystemExit('the contact has a space or a bracket in it')
    A, places, towns, stories = ours(a.repo, os.path.join(H, 'inputs')); say(len(A), 'pinned articles,', len(places), 'places,', len(towns), 'towns,', len(stories), 'stories')
    if a.small: places = [p for p in places if p['id'] in ('c-india', 's-lagos', 'm-coral-sea')]; towns = [t for t in towns if A[t[0]][2] == 'Lagos']
    W = os.path.join(a.work, ''); os.makedirs(W, exist_ok=True); url = lambda w, t: f'{X.BASE}{w}/{a.date}/{w}-{a.date}-{t}.sql.gz'; sums = {}
    for w in ('enwiki', 'wikidatawiki'):
        for l in X.small(f'{X.BASE}{w}/{a.date}/{w}-{a.date}-sha1sums.txt').decode().split('\n'):
            if l: h, f = l.split(); sums[f] = h
    f = lambda w, t: (url(w, t), sums[url(w, t).rsplit('/', 1)[1]]); tree = f'{X.BASE}other/categoriesrdf/{a.tree}/enwiki-{a.tree}-categories.ttl.gz'
    together([(get_pages, *f('enwiki', 'page'), W), (get_targets, *f('enwiki', 'linktarget'), W), (get_tree, tree, None, W)])
    build(A, places, towns, stories, W, a.out, a.small, {'links': f('enwiki', 'categorylinks'), 'names': f('wikidatawiki', 'wb_items_per_site'), 'from': {'enwiki': a.date, 'wikidatawiki': a.date, 'categories': a.tree}})
if __name__ == '__main__': main()
