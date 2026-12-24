"""Reads Wikimedia's big files as they come in and keeps only what is asked for. Nothing is stored whole."""
import array, collections, hashlib, multiprocessing as mp, os, queue, re, threading, time, urllib.error, urllib.request, zlib
from urllib.parse import unquote_to_bytes
BASE = 'https://dumps.wikimedia.org/'; CONTACT = os.environ.get('CONTACT', '').strip()
AGENT = 'globe-reader' + (f' ({CONTACT})' if re.fullmatch(r'[\x21-\x27\x2a-\x7e]{1,200}', CONTACT) else '')      # who asks: empty unless the person who starts the job fills it in
OPEN = lambda at, url: urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': AGENT, **({'Range': f'bytes={at}-'} if at else {})}), timeout=90)

def small(url):
    for t in range(6):
        try: return OPEN(0, url).read()
        except (urllib.error.URLError, OSError) as e:
            if getattr(e, 'code', 0) == 404 or t == 5: raise
            time.sleep(20*(t + 1))

def raw(url, opener=OPEN, wait=20, tries=12, block=1 << 20):
    """The file's bytes. A line that drops is picked up where it stopped, and only if it is still the same file."""
    at, size, tag, failed = 0, None, None, 0
    while size is None or at < size:
        try:
            with opener(at, url) as r:
                h = r.headers; now = h.get('ETag') or h.get('Last-Modified')
                if at and r.status != 206: raise SystemExit(f'{url}: the server will not go on from the middle')
                if tag and now != tag: raise SystemExit(f'{url}: the file changed while it was read')
                tag = now; total = int(h['Content-Range'].rsplit('/', 1)[1]) if at else int(h['Content-Length'])
                if size not in (None, total): raise SystemExit(f'{url}: its size changed')
                size = total
                while at < size:
                    b = r.read(block)
                    if not b: raise OSError('cut off')
                    at += len(b); failed = 0; yield b
        except (urllib.error.URLError, OSError) as e:
            if getattr(e, 'code', 0) == 404: raise SystemExit(f'{url}: not there (old dumps are taken away after some months; start with a newer date)')
            failed += 1
            if failed > tries: raise SystemExit(f'{url}: gave up at byte {at}: {e}')
            w = getattr(e, 'headers', None) and e.headers.get('Retry-After'); time.sleep(int(w) if w and str(w).isdigit() else min(wait*failed, 300))

def text(url, sha1=None, cut=b'\n', source=raw, block=4 << 20):
    """Unzipped, in blocks that end where a row ends. The check sum is Wikimedia's own."""
    q = queue.Queue(24); END = object()
    def pull():
        try:
            for b in source(url): q.put(b)
            q.put(END)
        except BaseException as e: q.put(e)
    threading.Thread(target=pull, daemon=True).start(); z = zlib.decompressobj(31); h = hashlib.sha1(); buf = []; n = 0
    while True:
        b = q.get()
        if b is END: break
        if isinstance(b, BaseException): raise b
        h.update(b)
        while b:
            o = z.decompress(b); b = z.unused_data
            if z.eof: z = zlib.decompressobj(31) if b else z
            buf.append(o); n += len(o)
        if n >= block:
            s = b''.join(buf); i = s.rfind(cut) + len(cut)
            if i >= len(cut): yield s[:i]; buf = [s[i:]]; n = len(buf[0])
    if not z.eof: raise SystemExit(f'{url}: ends in the middle')
    if sha1 and h.hexdigest() != sha1: raise SystemExit(f'{url}: its check sum is wrong')
    s = b''.join(buf)
    if s: yield s

def spread(work, blocks, hands=2):
    """work(block) for every block, on several processors, in order, never more than a few blocks waiting."""
    with mp.get_context('fork').Pool(hands) as pool:
        line = collections.deque()
        for b in blocks:
            line.append(pool.apply_async(work, (b,)))
            if len(line) > hands*3: yield line.popleft().get()
        while line: yield line.popleft().get()

STR = rb"'((?:[^'\\\n]|\\.)*)'"; ESC = {b'0': b'\0', b'n': b'\n', b'r': b'\r', b'Z': b'\x1a', b't': b'\t', b'b': b'\b'}
plain = lambda s: re.sub(rb'\\(.)', lambda m: ESC.get(m[1], m[1]), s, flags=re.S) if b'\\' in s else s
START = re.compile(rb'^\(', re.M)
ROW = {'page': re.compile(rb'^\((\d+),(-?\d+),' + STR + rb",([01]),[01],[\d.eE+-]+,'\d*',(?:'\d*'|NULL),\d+,(\d+),(?:'[^'\n]*'|NULL),(?:'[^'\n]*'|NULL)\)[,;]$", re.M),
 'linktarget': re.compile(rb'^\((\d+),(-?\d+),' + STR + rb'\)[,;]$', re.M),
 'categorylinks': re.compile(rb"^\((\d+),'.*','(page|subcat|file)',\d+,(\d+)\)[,;]$", re.M),
 'wb_items_per_site': re.compile(rb"^\(\d+,(\d+),'(\w+)'," + STR + rb'\)[,;]$', re.M)}
LAYOUT = {'page': 'page_id page_namespace page_title page_is_redirect page_is_new page_random page_touched page_links_updated page_latest page_len page_content_model page_lang', 'linktarget': 'lt_id lt_namespace lt_title',
 'categorylinks': 'cl_from cl_sortkey cl_timestamp cl_sortkey_prefix cl_type cl_collation_id cl_target_id', 'wb_items_per_site': 'ips_row_id ips_item_id ips_site_id ips_site_page'}
def layout(table, block):
    if b'CREATE TABLE' in block:
        i = block.index(b'CREATE TABLE'); cols = re.findall(rb'^  `(\w+)`', block[i:block.index(b'\n)', i)], re.M)
        if b' '.join(cols).decode() != LAYOUT[table]: raise ValueError(f'{table}: its columns have changed: {cols}')
def rows(table, block):
    """Every row of the block, or stop: a row that does not fit means the layout has changed, and guessing would file articles wrongly."""
    layout(table, block); R = ROW[table].findall(block); n = len(START.findall(block))
    if len(R) != n: raise ValueError(f'{table}: {n - len(R)} of {n} rows are not laid out as expected')
    return R

def page_block(b):                                    # articles (no redirects) and categories: id, length, title
    a, c = [], []
    for i, ns, t, red, n in rows('page', b):
        if ns == b'0' and red == b'0': a.append((int(i), int(n), plain(t)))
        elif ns == b'14': c.append((int(i), 0, plain(t)))
    return a, c, len(b)
def target_block(b): return [(int(i), plain(t)) for i, ns, t in rows('linktarget', b) if ns == b'14']
WANT = {}                                             # filled before the hands are made, so all of them see it
def link_block(b):                                    # which article stands on which shelf: only the articles, and the places' own shelves, that we ask about
    P, S = WANT['pages'], WANT['shelves']; out = array.array('q'); n = 0
    for i, k, t in rows('categorylinks', b):
        n += 1
        if k == b'page':
            i, t = int(i), int(t)
            if i < len(P) and P[i] or t < len(S) and S[t]: out.append(i); out.append(t)
    return out.tobytes(), n
WORD = {'ar': 'تصنيف', 'de': 'Kategorie', 'en': 'Category', 'es': 'Categoría', 'fr': 'Catégorie', 'hi': 'श्रेणी', 'id': 'Kategori', 'it': 'Categoria', 'ja': 'Category', 'pt': 'Categoria', 'ru': 'Категория', 'zh': 'Category'}
SITE = {(l + 'wiki').encode(): (l, (w + ':').encode()) for l, w in WORD.items()}
def name_block(b):
    out = []
    if not any(b"'" + s + b"'" in b for s in SITE): layout('wb_items_per_site', b); return out      # other languages: hundreds of millions of rows we never open
    for q, s, t in rows('wb_items_per_site', b):
        if s in SITE and t.startswith(SITE[s][1]): out.append((int(q), SITE[s][0], plain(t)[len(SITE[s][1]):].replace(b'_', b' ')))
    return out

CAT = re.compile(rb'<https://en\.wikipedia\.org/wiki/Category:([^>\s]+)> a mediawiki:Category(,\s*mediawiki:HiddenCategory)? ;\s*rdfs:label "(?:[^"\\]|\\.)*" ;\s*mediawiki:pages "(-?\d+)"\^\^xsd:integer ;\s*mediawiki:subcategories "(-?\d+)"')
INTO = re.compile(rb'<https://en\.wikipedia\.org/wiki/Category:([^>\s]+)> (?:a mediawiki:Category(?:,\s*mediawiki:HiddenCategory)? ;\s*rdfs:label "(?:[^"\\]|\\.)*" ;\s*mediawiki:pages "-?\d+"\^\^xsd:integer ;\s*mediawiki:subcategories "-?\d+"\^\^xsd:integer ;\s*)?mediawiki:isInCategory ((?:<[^>]*>|[,\s])+)\.'); TO = re.compile(rb'/Category:([^>\s]+)>')
def tree_block(b):                                    # the categories themselves: hidden or not, how many pages, and what each stands under
    u = lambda s: unquote_to_bytes(s) if b'%' in s else s; c = [(u(m[0]), bool(m[1]), int(m[2]), int(m[3])) for m in CAT.findall(b)]; k = [(u(m[0]), [u(x) for x in TO.findall(m[1])]) for m in INTO.findall(b)]
    if len(c) != b.count(b' a mediawiki:Category') or len(k) != b.count(b'mediawiki:isInCategory'): raise ValueError('the category tree is not laid out as expected')
    return c, k
