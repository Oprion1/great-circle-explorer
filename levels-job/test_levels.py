#!/usr/bin/env python3
"""python3 test_levels.py          made-up inputs only, no network
   python3 test_levels.py --real   and the first 3 MB of each of Wikimedia's files, read into memory; nothing is stored"""
import array, gzip, hashlib, io, json, os, subprocess, sys, tempfile, time, unittest, urllib.error
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import levels as L, streams as X
REAL = '--real' in sys.argv; sys.argv = [a for a in sys.argv if a != '--real']

def tree(edges, hidden=()):
    n = []; [n.append(x) for e in edges for x in e if x not in n]; ix = {x: i for i, x in enumerate(n)}
    return L.Tree([x.replace(' ', '_').encode() for x in n], bytes(x in hidden for x in n), [0]*len(n), array.array('i', (ix[k] for k, _ in edges)), array.array('i', (ix[u] for _, u in edges)))
class Rule(unittest.TestCase):
    def make(self, edges, on, root='X', topic=None, stories=None, hidden=(), filed=(), size=None):
        T = tree(edges, hidden); arts = sorted(on); C = {a: [T.ix[c] for c in cs if c in T.ix and T.ok[T.ix[c]]] for a, cs in on.items()}; SC = {s: [T.ix[c] for c in cs] for s, cs in (stories or {}).items()}
        P = L.Place(T, T.ix[root] if root else None, arts, lambda a: C[a], topic or (lambda a: 'war'), size or (lambda a: 100 - a), stories, lambda s: SC[s], filed); rec, S = P.write(lambda c: c + 1, lambda a: [f'A{a}', 0, 'war', 1, 0, 0]); return T, rec, S, {v['name']: v for v in S.values()}
    def test_steps_counts_and_ladder(self):
        T, r, S, N = self.make([('Economy of X', 'X'), ('Trade in X', 'Economy of X'), ('Ports of X', 'Trade in X')], {1: ['Ports of X'], 2: ['Ports of X'], 3: ['Economy of X'], 4: ['X']})
        self.assertEqual([(x[1], x[2], x[4]) for x in r['sub']], [('Economy of X', 3, 1)]); self.assertEqual([u[1] for u in N['Ports of X']['up']], ['Economy of X', 'Trade in X']); self.assertEqual((r['n'], r['own'], r['a'][0][0]), (4, 1, 'A4')); self.assertEqual(N['Trade in X']['own'], 0)
    def test_a_loop_ends(self):
        T, r, S, N = self.make([('B', 'X'), ('C', 'B'), ('B', 'C'), ('X', 'C')], {1: ['C'], 2: ['C'], 3: ['B']}); self.assertEqual([x[1] for x in r['sub']], ['B']); self.assertEqual(N['B']['n'], 3); self.assertEqual(set(N), {'B', 'C'})
    def test_nothing_past_the_fourth_step(self):
        T, r, S, N = self.make([('1', 'X'), ('2', '1'), ('3', '2'), ('4', '3'), ('Cricket trophies', '4')], {1: ['4'], 2: ['4'], 3: ['Cricket trophies'], 4: ['Cricket trophies']}, stories={'plassey': ['Cricket trophies'], 'far': []})
        self.assertEqual(N['1']['n'], 2); self.assertEqual([t[:3] for t in r['topics']], [['war', 'war', 2]]); self.assertEqual(N['4']['st'], ['plassey']); self.assertEqual([x[3] for x in r['sub']], [1]); self.assertEqual(r['st']['far'], []); self.assertEqual(N['Cricket trophies']['up'], [['war', 'war']])
    def test_one_article_is_not_a_shelf(self):
        T, r, S, N = self.make([('A', 'X'), ('Thin', 'A'), ('Lone', 'X')], {1: ['A'], 2: ['Thin'], 3: ['Lone']}, stories={'s': ['Lone']}); self.assertEqual(set(N), {'A', 'Lone'}); self.assertEqual(N['A']['own'], 2)
        T, r, S, N = self.make([('A', 'X'), ('Thin', 'A'), ('Full', 'A'), ('Bare', 'X'), ('Dim', 'A')], {1: ['Full'], 2: ['Full', 'Thin', 'Bare'], 3: ['A']}, stories={'s': ['Full', 'Dim']}); self.assertEqual((N['A']['own'], N['A']['n'], r['own'], r['st']['s']), (1, 3, 0, [str(T.ix['Full'] + 1)])); self.assertNotIn('st', N['A'])      # moved up, but it already stands further down: once is enough
        T, r, S, N = self.make([('Lone', 'X')], {1: ['Lone'], 2: ['X']}); self.assertEqual((set(N), r['own'], r['topics']), (set(), 2, []))
    def test_two_ways_down(self):
        T, r, S, N = self.make([('A', 'X'), ('B', 'X'), ('Both', 'A'), ('Both', 'B'), ('Both', 'B')], {1: ['Both'], 2: ['Both'], 3: ['A']}); self.assertEqual((N['A']['n'], N['B']['n']), (3, 2)); self.assertEqual(N['Both']['up'][0][1], 'A'); self.assertEqual(N['Both']['also'][0][1], 'B')
    def test_hidden_and_dates_are_no_shelves(self):
        for bad in ('X stubs', '1950 establishments in X', '1950 in X', 'Establishments in X by year', '1950 births'): self.assertTrue(L.SKIP.search(bad), bad)
        for good in ('History of X', '18th century in X', '1840s in X', '2004 Indian Ocean earthquake and tsunami', '2016 Summer Olympics venues', 'Maurya Empire', 'World War II sites in X', 'Death in X'): self.assertFalse(L.SKIP.search(good), good)
        T, r, S, N = self.make([('Tracking', 'X'), ('X stubs', 'X')], {1: ['Tracking'], 2: ['X stubs'], 3: ['Tracking']}, hidden=['Tracking']); self.assertEqual((r['sub'], r['topics'][0][2]), ([], 3))
    def test_no_category_of_its_own(self):
        T, r, S, N = self.make([('Bays of Y', 'Y'), ('Capes of Y', 'Y')], {1: ['Bays of Y'], 2: ['Bays of Y'], 3: ['Capes of Y'], 4: []}, root=None, topic=lambda a: 'nature'); self.assertEqual((r['cat'], r['sub'], r['topics']), ('', [], [['nature', 'nature', 4, 0, 1]])); self.assertEqual(S['nature']['own'], 2)
        T, r, S, N = self.make([('Bays of Y', 'Y'), ('Capes of Y', 'Y')], {1: ['Bays of Y'], 2: ['Capes of Y']}, root=None); self.assertEqual(N['Y']['n'], 2)      # one step further when that is what they share
    def test_filed_without_a_pin(self):
        T, r, S, N = self.make([('A', 'X')], {1: ['A'], 2: ['A']}, filed=[-7]); self.assertEqual((r['n'], r['own'], r['a'][0][0]), (2, 1, 'A-7'))
    def test_a_row_names_its_stories(self):
        T, r, S, N = self.make([('A', 'X'), ('B', 'A'), ('C', 'X')], {1: ['B'], 2: ['B'], 3: ['C'], 4: ['C']}, stories={'s2': ['B'], 's1': ['A'], 's0': []}); self.assertEqual([x[3:] for x in r['sub']], [[2, 1, ['s1', 's2']], [0, 0]]); self.assertEqual(N['A']['sub'][0][3:], [1, 0, ['s2']]); self.assertEqual(N['A']['st'], ['s1'])
    def test_an_empty_globe_is_filled_from_below(self):
        T, r, S, N = self.make([('A', 'X'), ('B', 'A'), ('C', 'A')], {**{i: ['B'] for i in range(1, 60)}, 70: ['C'], 71: ['C', 'A'], 72: []}, filed=[-5]); a = N['A']; self.assertEqual((a['own'], a['a'], a['n']), (1, [['A71', 0, 'war', 1, 0, 0]], 61))
        self.assertEqual([x[0] for x in a['more']], [f'A{i}' for i in range(1, 40)]); self.assertNotIn('more', N['B']); self.assertNotIn('more', N['C'])      # longest first, 40 with its own; a shelf with nothing below has nothing to add
        self.assertNotIn('more', r)      # the place's own page draws its dots from today's lists
        T, r, S, N = self.make([('Y1', 'Y'), ('Y2', 'Y')], {**{i: ['Y1'] for i in range(5)}, 9: []}, root=None); self.assertEqual((S['war']['own'], len(S['war']['more'])), (1, 5))
    def test_parts(self):
        S = {str(i): {'name': os.urandom(400).hex()} for i in range(1, 400)}; S['war'] = {'name': 'war'}; S['war.77'] = {'name': 'w'}; r, P = L.cut({'parts': 0}, S); self.assertGreater(r['parts'], 10)
        for i in S: self.assertIn(i, P[L.number(i) % r['parts']])
        r, P = L.cut({'parts': 0}, {'1': {'name': 'x'}}); self.assertEqual((r['parts'], P, list(r['s'])), (0, {}, ['1']))
    def test_name_without_the_place(self):
        self.assertEqual(L.bare('Ports and harbours of India', ('India',)), 'Ports and harbours'); self.assertEqual(L.bare('Lakes of the Coral Sea by country', ('Coral Sea',)), 'Lakes by country'); self.assertEqual(L.bare('Indianapolis', ('India',)), '')

q = lambda s: "'" + s.replace('\\', '\\\\').replace("'", "\\'").replace('"', '\\"') + "'"
def sql(table, types, R): return (f'-- made up\nCREATE TABLE `{table}` (\n' + '\n'.join(f'  `{c}` {types},' for c in X.LAYOUT[table].split()) + f'\n  PRIMARY KEY (`x`)\n) ENGINE=InnoDB;\nINSERT INTO `{table}` VALUES\n' + ',\n'.join(R[:3]) + f';\nINSERT INTO `{table}` VALUES\n' + ',\n'.join(R[3:]) + ';\n/* end */;\n').encode()
class Served(io.BytesIO):
    def __init__(s, b, at, tag, drop): super().__init__(b[at:at + drop] if drop else b[at:]); s.status = 206 if at else 200; s.headers = {'ETag': tag, 'Content-Length': str(len(b) - at), 'Content-Range': f'bytes {at}-{len(b) - 1}/{len(b)}'}
class Reading(unittest.TestCase):
    def test_a_dropped_line_is_picked_up(self):
        b = os.urandom(5000); asked = []
        def opener(at, url): asked.append(at); return Served(b, at, 'a', 1500)
        self.assertEqual(b''.join(X.raw('x', opener, 0)), b); self.assertEqual(asked, [0, 1500, 3000, 4500])
    def test_another_file_or_none_stops(self):
        with self.assertRaises(SystemExit): b''.join(X.raw('x', lambda at, u: Served(b'x'*50, at, str(at), 20), 0))
        def gone(at, u): raise urllib.error.HTTPError(u, 404, '', {}, None)
        with self.assertRaises(SystemExit): b''.join(X.raw('x', gone, 0))
        with self.assertRaises(SystemExit): b''.join(X.raw('x', lambda at, u: Served(b'x'*50, 50, 'a', 1) if at else (_ for _ in ()).throw(OSError('no')), 0, 2))
    def test_unzip_sum_and_rows(self):
        t = b''.join(b'(%d,14,\'T\')\n' % i for i in range(50000)); z = gzip.compress(t[:300000]) + gzip.compress(t[300000:]); src = lambda u: (z[i:i + 7000] for i in range(0, len(z), 7000)); B = list(X.text('x', hashlib.sha1(z).hexdigest(), source=src, block=100000)); self.assertEqual(b''.join(B), t); self.assertGreater(len(B), 3); self.assertTrue(all(b.endswith(b'\n') for b in B))
        with self.assertRaises(SystemExit): list(X.text('x', 'no', source=src))
        with self.assertRaises(SystemExit): list(X.text('x', None, source=lambda u: [z[:9000]]))
    def test_odd_titles_and_changed_layout(self):
        R = ["(1,14,'It\\'s_\\\"so\\\"_(a,\\'b\\'),(c'),", "(2,0,'x'),", "(3,14,'back\\\\');"]; self.assertEqual(X.target_block('\n'.join(R).encode() + b'\n'), [(1, b'It\'s_"so"_(a,\'b\'),(c'), (3, b'back\\')])
        with self.assertRaises(ValueError): X.target_block(b"(1,14,'a',9),\n")
        with self.assertRaises(ValueError): X.rows('linktarget', b'CREATE TABLE `linktarget` (\n  `lt_id` int,\n  `lt_new` int\n) x\n')

class Categories(unittest.TestCase):
    def test_parents_in_an_entry_of_their_own_or_in_the_same_one(self):
        w = '<https://en.wikipedia.org/wiki/Category:%s>'; body = ' a mediawiki:Category%s ;\n\trdfs:label "%s" ;\n\tmediawiki:pages "3"^^xsd:integer ;\n\tmediawiki:subcategories "0"^^xsd:integer'
        s = w % 'A' + body % ('', 'A') + ' ;\n\tmediawiki:isInCategory ' + w % 'P' + ',\n\t\t' + w % 'Q' + ' .\n\n' + w % 'B%22b%22' + body % (',\n\t\tmediawiki:HiddenCategory', 'B \\"b\\"') + ' .\n\n' + w % 'B%22b%22' + ' mediawiki:isInCategory ' + w % 'St._P;_x.' + ' .\n\n'
        self.assertEqual(X.tree_block(s.encode()), ([(b'A', False, 3, 0), (b'B"b"', True, 3, 0)], [(b'A', [b'P', b'Q']), (b'B"b"', [b'St._P;_x.'])]))
        with self.assertRaises(ValueError): X.tree_block(s.replace('mediawiki:pages', 'mediawiki:sites').encode())

class Whole(unittest.TestCase):
    """A world of 14 articles, through every step: pack, streams, rule, names, packs, and back as the page would read it."""
    def test_all(self):
        d = tempfile.mkdtemp(); repo = os.path.join(d, 'repo'); os.makedirs(repo + '/wiki-packs'); os.makedirs(repo + '/riff'); inp = os.path.join(d, 'levels-inputs'); os.makedirs(inp)
        cells = {'10_70': [[10.5, 70.5, f'Port {i}', 1000 + i, 0, 'trade'] for i in range(6)] + [[10.51, 70.51, 'Lagos, Xland', 9000, 0, 'town'], [10.4, 70.4, 'Xland', 9999, 0, 'town']], '-1_-1': [[-.5, -.5, f'Reef {i}', 10 + i, 0, 'nature'] for i in range(6)]}
        order = sorted(cells, key=lambda k: k + '.json'); A = [a for k in order for a in cells[k]]; ix = {a[2]: i for i, a in enumerate(A)}; ins = {'c-xland': sorted(ix[a[2]] for a in cells['10_70']), 'm-coral': sorted(ix[a[2]] for a in cells['-1_-1'])}
        P = {'c-xland': {'name': 'Xland', 'art': 'Xland', 'stories': ['tale'], 'n': 8}, 'm-coral': {'name': 'Coral', 'art': 'Coral Sea', 'stories': [], 'n': 6}}
        R = [('wiki-cells', 'x/' + k, L.zipped(v)) for k, v in cells.items()] + [('wiki-places', 'x/' + k, L.zipped(v)) for k, v in P.items()]; I = L.write_packs(repo + '/wiki-packs', R); json.dump({'packs': {k.split('/')[0]: v for k, v in I.items()}}, open(repo + '/wiki-packs/index.json', 'w'))
        open(repo + '/riff/atlas-data.js', 'w').write('window.X = ' + json.dumps({'events': {'tale': {'wiki': 'Battle_of_Port', 'lat': 10.5, 'lon': 70.5}}}) + ';')
        body = bytearray(); head = []
        for k, v in ins.items():
            at = len(body); last = 0
            for x in v: body.append(x - last); last = x
            head.append([k, len(v), len(body) - at])
        j = json.dumps({'cells': hashlib.sha256(''.join(a[2] + '\n' for a in A).encode()).hexdigest(), 'places': head}).encode(); open(inp + '/inside.bin.gz', 'wb').write(gzip.compress(len(j).to_bytes(4, 'big') + j + body)); open(inp + '/towns.tsv.gz', 'wb').write(gzip.compress(f"{ix['Lagos, Xland']}\t6\n".encode()))
        titles = [a[2] for a in A] + ['Coral Sea', 'Battle of Coral', 'Battle of Port', 'Elsewhere']; pid = {t: 100 + i for i, t in enumerate(titles)}
        up = {'Economy of Xland': ['Xland'], 'Ports of Xland': ['Economy of Xland', 'Ports'], 'Wars of Xland': ['Xland'], 'Lagos, Xland': ['Xland'], 'Coral Sea': [], 'Xland': [], 'Ports': [], 'Reefs': ['Coral Sea'], 'Tracked': []}; cid = {c: 900 + i for i, c in enumerate(up)}; lt = {c: 5000 + i for i, c in enumerate(up)}
        on = {**{f'Port {i}': ['Ports of Xland', 'Tracked'] for i in range(5)}, 'Port 5': ['Elsewhere shelf'], 'Xland': ['Xland'], 'Lagos, Xland': ['Lagos, Xland', 'Economy of Xland'], 'Battle of Port': ['Wars of Xland'], 'Coral Sea': ['Coral Sea'], 'Battle of Coral': ['Coral Sea'], **{f'Reef {i}': ['Reefs'] for i in range(6)}}; lt['Elsewhere shelf'] = 5999
        us = lambda t: t.replace(' ', '_'); n_of = lambda c: sum(c in v for v in on.values())
        F = {'enwiki-20260101-page.sql.gz': sql('page', 'int', [f"({p},0,{q(us(t))},0,0,0.5,'20260101000000',NULL,7,{2000 + p},'wikitext',NULL)" for t, p in pid.items()] + [f"({p},14,{q(us(c))},0,0,1e-5,'20260101000000','20260101000000',7,5,'wikitext',NULL)" for c, p in cid.items()] + ["(7,0,'Old',1,0,0.1,'20260101000000',NULL,7,5,'wikitext',NULL)"]),
             'enwiki-20260101-linktarget.sql.gz': sql('linktarget', 'int', [f'({i},14,{q(us(c))})' for c, i in lt.items()] + ["(1,0,'Xland')"]),
             'enwiki-20260101-categorylinks.sql.gz': sql('categorylinks', 'int', [f"({pid[t]},'S\\\\,\\')','2026-01-01 00:00:00','a,\\'page\\',b','page',1,{lt[c]})" for t, cs in on.items() for c in cs] + [f"({cid[k]},'','2026-01-01 00:00:00','','subcat',1,{lt[u]})" for k, us_ in up.items() for u in us_]),
             'wikidatawiki-20260101-wb_items_per_site.sql.gz': sql('wb_items_per_site', 'int', ["(1,50,'frwiki','Catégorie:Port en Xlande')", "(2,51,'dewiki','Kategorie:Hafen')", "(3,50,'enwiki','Category:Ports of Xland')", "(4,51,'enwiki','Category:Ports')", "(5,51,'frwiki','Catégorie:Port')", "(6,52,'xxwiki','Q')", "(7,53,'frwiki','Port 1')"]),
             'enwiki-20260102-categories.ttl.gz': ('@prefix x: <y> .\n\n' + ''.join(f'<https://en.wikipedia.org/wiki/Category:{us(c)}> a mediawiki:Category{",@@mediawiki:HiddenCategory".replace("@@", chr(10) + chr(9) + chr(9)) if c == "Tracked" else ""} ;\n\trdfs:label "{c}" ;\n\tmediawiki:pages "{n_of(c)}"^^xsd:integer ;\n\tmediawiki:subcategories "1"^^xsd:integer .\n\n' for c in up) + ''.join(f'<https://en.wikipedia.org/wiki/Category:{us(k)}> mediawiki:isInCategory ' + ',\n\t\t'.join(f'<https://en.wikipedia.org/wiki/Category:{us(u)}>' for u in v) + ' .\n\n' for k, v in up.items() if v)).encode()}
        F = {k: gzip.compress(v) for k, v in F.items()}
        for w in ('enwiki', 'wikidatawiki'): F[f'{w}-20260101-sha1sums.txt'] = ''.join(f'{hashlib.sha1(v).hexdigest()}  {k}\n' for k, v in F.items() if k.startswith(w) and 'sql' in k).encode()
        was, H, argv = X.OPEN, L.H, sys.argv; X.raw.__defaults__ = (lambda at, u: Served(F[u.rsplit('/', 1)[1]], at, 'e', 300), 0, 12, 100); X.OPEN = lambda at, u: Served(F[u.rsplit('/', 1)[1]], at, 'e', 0); L.H = d; os.rename(inp, os.path.join(d, 'inputs'))
        try: sys.argv = ['levels.py', '--repo', repo, '--out', d + '/out', '--work', d + '/work', '--date', '20260101', '--tree', '20260102']; L.main()
        finally: X.OPEN, L.H, sys.argv = was, H, argv; X.raw.__defaults__ = (was, 20, 12, 1 << 20)
        I = json.load(open(d + '/out/index.json')); self.assertEqual(I['folders'], ['levels', 'names'])
        def read(folder, key):
            top, _, k = key.partition('/'); p = I['packs'].get(f'{folder}/{top}')
            if not p: return None
            b = open(f'{d}/out/{p["f"]}', 'rb').read(); self.assertEqual(len(b), p['size']); j = json.loads(gzip.decompress(b[8:p['at']])); at = p['at']
            for x, n in zip(j['k'].split('\n'), j['l']):
                if x == k: return json.loads(gzip.decompress(b[at:at + n]))
                at += n
        x = read('levels', L.box('c-xland') + '/c-xland'); self.assertEqual((x['cat'], x['n'], [r[1:4] for r in x['sub']]), ('Xland', 8, [['Economy of Xland', 6, 0], ])) if x['st'] == {'tale': []} else self.fail(x['st'])
        s = {v['name']: (k, v) for k, v in x['s'].items()}; self.assertEqual(s['Ports of Xland'][1]['n'], 5); self.assertEqual(s['Ports of Xland'][0], str(cid['Ports of Xland'])); self.assertEqual([t[0] for t in x['topics']], ['trade']); self.assertEqual(s['trade'][1]['a'][0][:4], ['Port 5', 0, 'trade', 1005]); self.assertNotIn('Tracked', json.dumps(x)); self.assertNotIn('Xland', [a[0] for a in x['a']])
        self.assertEqual(read('names', L.box('c-xland') + '/c-xland'), {'fr': {s['Ports of Xland'][0]: 'Port en Xlande'}, 'de': {s['Ports of Xland'][0]: ['Hafen', 1]}})
        m = read('levels', L.box('m-coral') + '/m-coral'); self.assertEqual((m['own'], m['a']), (1, [['Battle of Coral', 0, '', 2000 + pid['Battle of Coral']]])); self.assertEqual(m['sub'][0][1:3], ['Reefs', 6])
        t = read('levels', 'towns/10_70'); self.assertEqual(t, [['Lagos', 10.51, 70.51, f't{pid["Lagos, Xland"]}', 6]]); self.assertEqual(read('levels', L.box(t[0][3]) + '/' + t[0][3])['n'], 7)
        if os.environ.get('KEEP'): print(d)

@unittest.skipUnless(REAL, 'python3 test_levels.py --real')
class RealFiles(unittest.TestCase):
    def head(self, path, cut=b'\n', n=3_000_000):
        import zlib
        r = X.urllib.request.urlopen(X.urllib.request.Request(X.BASE + path, headers={'User-Agent': X.AGENT, 'Range': f'bytes=0-{n - 1}'}), timeout=60); s = zlib.decompressobj(31).decompress(r.read(n)); time.sleep(2); return s[:s.rfind(cut) + len(cut)], int(r.headers['Content-Range'].rsplit('/', 1)[1])/n
    def test_every_row_of_the_first_megabytes_is_understood(self):
        for w, t, f in (('enwiki', 'page', X.page_block), ('enwiki', 'linktarget', X.target_block), ('enwiki', 'categorylinks', None), ('wikidatawiki', 'wb_items_per_site', None)):
            s, times = self.head(f'{w}/20261201/{w}-20261201-{t}.sql.gz'); t0 = time.time(); R = X.rows(t, s) if not f else f(s); dt = time.time() - t0; n = len(X.START.findall(s)); self.assertGreater(n, 10000); print(f'  {t}: {n:,} rows, all understood; the whole file is about {n*times/1e6:.0f} million rows, {len(s)*times/1e9:.1f} GB unzipped, {dt*times/60:.0f} minutes of reading on one of this machine\'s processors')
            if t == 'page': self.assertIn((12, b'Anarchism'), [(i, x) for i, _, x in R[0]])
        s, times = self.head('other/categoriesrdf/20261205/enwiki-20261205-categories.ttl.gz', b'\n\n'); c, k = X.tree_block(s); self.assertGreater(len(c), 10000); self.assertTrue(any(h for _, h, _, _ in c)); print(f'  tree: {len(c):,} categories, {sum(len(u) for _, u in k):,} steps; about {len(c)*times/1e6:.1f} million at most')
if __name__ == '__main__': unittest.main(verbosity=1)
