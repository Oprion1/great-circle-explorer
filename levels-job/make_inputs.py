#!/usr/bin/env python3
"""Makes the one thing the levels job needs that the public copy does not hold: exactly which pinned articles lie in each place, and which articles are towns.
The public shapes are thinned for drawing and have no holes, so asking them again would give other counts than the page shows. Run where the full shapes are:

    python3 make_inputs.py FOLDER_WITH_THE_PROJECT

Works in a temporary folder of links, so nothing of the project is written to. Results: inputs/inside.bin.gz and inputs/towns.tsv.gz.
An article is named by its number: all squares of wiki-cells in the order of their names, then the order inside the square. inside.bin.gz starts with a check on that list, so a later wiki-cells can't be mixed up with it."""
import array, collections, gzip, hashlib, json, os, re, shutil, sys, tempfile
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.abspath(__file__)); P = os.path.abspath(sys.argv[1]); T = tempfile.mkdtemp(); W = os.path.join(T, 'pipeline-wiki'); os.makedirs(W); os.makedirs(os.path.join(T, 'riff'))
for f in os.listdir(os.path.join(P, 'pipeline-wiki')):
    if f not in ('wikidata', '__pycache__'): os.symlink(os.path.join(P, 'pipeline-wiki', f), os.path.join(W, f))
os.symlink(os.path.join(P, 'riff', 'atlas-data.js'), os.path.join(T, 'riff', 'atlas-data.js'))
sys.path.insert(0, W); sys.argv = ['places_in.py']; G = {'__name__': 'places_in', '__file__': os.path.join(W, 'places_in.py')}; exec(compile(open(G['__file__'], encoding='utf-8').read(), 'places_in.py', 'exec'), G)
CELLS = sorted(os.listdir(os.path.join(T, 'wiki-cells'))); N = {}; h = hashlib.sha256(); spot = []
for f in CELLS:
    for a in json.load(open(os.path.join(T, 'wiki-cells', f), encoding='utf-8')): N[a[2]] = len(N); spot.append(a); h.update(a[2].encode() + b'\n')
assert len(N) == len(spot), 'two pinned articles with one title'
near = {'w': .09, 'l': .03}; out = bytearray(); head = []; bad = 0
def put(n):                                           # a small number in few bytes
    while n > 127: out.append(n & 127 | 128); n >>= 7
    out.append(n)
for i, rec, rings, line, _ in G['RECS']:
    A, _ = G['inside'](rings, line, near.get(i[0], 0)); ids = sorted({N[a[2]] for a in A}); bad += len(ids) != rec['n']; at = len(out); last = 0
    for x in ids: put(x - last); last = x
    head.append([i, len(ids), len(out) - at])
    assert json.load(open(os.path.join(P, 'wiki-places', i + '.json')))['n'] == rec['n'], f'{i}: the project has another count, run places_in.py first'
if bad: sys.exit(f'{bad} places do not give their own count again')
j = json.dumps({'cells': h.hexdigest(), 'articles': len(N), 'places': head}, separators=(',', ':')).encode(); open(os.path.join(HERE, 'inputs', 'inside.bin.gz'), 'wb').write(gzip.compress(len(j).to_bytes(4, 'big') + j + bytes(out), 9, mtime=0))
# Towns: Wikipedia pins them as a city and its one-line description says they are one. How far each reaches, in km, goes by that word and by the length of its article; the page shows the distance, so it can be read there.
TOWN = re.compile(r'\b(city|town|village|hamlet|community|municipality|capital|settlement|locality)\b', re.I); D = dict(l.rstrip('\n').split('\t', 1) for l in open(os.path.join(W, 'describe.tsv'), encoding='utf-8', errors='replace') if '\t' in l); rows = []
for l in open(os.path.join(W, 'places.tsv'), encoding='utf-8', errors='replace'):
    q = l.rstrip('\n').split('\t')
    if len(q) != 6 or q[4] != 'city' or q[1].replace('_', ' ') not in N: continue
    d = D.get(q[0], ''); w = TOWN.search(d)
    if not w or re.match(r'(former|ghost|ancient|list of)\b', d, re.I) and not re.search('town|village', d, re.I): continue
    n = int(q[5]); big = re.search(r'\b(city|capital)\b', d, re.I); km = (20 if n >= 100000 else 12 if n >= 40000 else 8) if big else 6 if re.search(r'\b(town|municipality)\b', d, re.I) else 3; rows.append((N[q[1].replace('_', ' ')], km))
rows.sort(); open(os.path.join(HERE, 'inputs', 'towns.tsv.gz'), 'wb').write(gzip.compress(''.join(f'{a}\t{k}\n' for a, k in rows).encode(), 9, mtime=0)); shutil.rmtree(T)
print(len(N), 'articles,', len(head), 'places,', sum(x[1] for x in head), 'pairs;', len(rows), 'towns', dict(collections.Counter(k for _, k in rows)))
