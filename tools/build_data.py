"""Fügt Beispiele, Buchstellen und Grafikdaten zusammen und schreibt sie in die Seite des Cheatsheets.

Aufruf im Repo-Ordner:  python tools/build_data.py <ordner>

Liest    <ordner>/build/config.json, examples.json, book.json (falls vorhanden)
         und figdata.json (falls vorhanden; Daten für die Grafiken der Seite, z.B. aus build/figdata.R)
Schreibt den JSON-Block <script type="application/json" id="fndata"> in <ordner>/index.html,
         bei figdata.json zusätzlich den Block <script type="application/json" id="figdata">,
         und prüft, ob jeder Referenz-Link der Seite ein Beispiel hat.
"""
import json, os, re, sys

d = sys.argv[1]
b = os.path.join(d, 'build')
cfg = json.load(open(os.path.join(b, 'config.json'), encoding='utf8'))
exj = json.load(open(os.path.join(b, 'examples.json'), encoding='utf8'))
ex, meta = exj.get('ex', exj), exj.get('meta', {})
book = json.load(open(os.path.join(b, 'book.json'), encoding='utf8')) if os.path.exists(os.path.join(b, 'book.json')) else {}
bk = cfg.get('book') or {}
override, notes = bk.get('override', {}), bk.get('notes', {})
d3 = set(cfg.get('d3', []))
nonfun = set(cfg.get('nonfun', []))


def book_entry(k):
    if k in override:
        o = override[k]
        return None if o is None else {'url': bk['base'] + o[0], 'ch': o[1], 'cht': o[2], 'sec': o[3]}
    return book.get(re.sub(r'\[.*', '', k))


out = {'meta': {'ref': cfg['ref'], 'refText': cfg.get('refText', 'Thema «{a}»'), 'setup': cfg.get('setup', ''),
                'foot': cfg.get('foot', ''), 'version': meta.get('version', ''), 'bookName': bk.get('name', ''),
                'bookMiss': bk.get('missing', '')},
       'ex': {}, 'fn': {}}
for eid, v in ex.items():
    keys = v['keys'] if isinstance(v['keys'], list) else [v['keys']]
    e = {'code': v['code'], 'out': v['out'], 'img': v.get('img'), 'note': v.get('note')}
    if eid in d3:
        e['d3'] = True
    out['ex'][eid] = e
    for k in keys:
        out['fn'][k] = {'ex': eid, 'book': book_entry(k)}
        if k in notes:
            out['fn'][k]['bnote'] = notes[k]
        if k in nonfun:
            out['fn'][k]['nf'] = True
for a, k in cfg.get('aliases', {}).items():
    if k in out['fn']:
        out['fn'][a] = out['fn'][k]

page = os.path.join(d, 'index.html')
html = open(page, encoding='utf8').read()


def put(block_id, obj):
    global html
    js = json.dumps(obj, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    html, n = re.subn(r'(<script type="application/json" id="' + block_id + r'">).*?(</script>)',
                      lambda m: m.group(1) + js + m.group(2), html, count=1, flags=re.S)
    return n


if not put('fndata', out):
    sys.exit('Kein <script type="application/json" id="fndata"> in index.html gefunden.')
fd = os.path.join(b, 'figdata.json')
if os.path.exists(fd) and not put('figdata', json.load(open(fd, encoding='utf8'))):
    print('Hinweis: build/figdata.json vorhanden, aber kein <script type="application/json" id="figdata"> in der Seite.')
open(page, 'w', encoding='utf8').write(html)

# Kontrolle: Links ohne Beispiel (Schlüssel = data-k oder Linktext ohne Klammern)
tags = re.findall(r'(<a [^>]*href="' + re.escape(cfg['ref']) + r'[^"]*"[^>]*>)(.*?)</a>', html)
names = set()
for tag, txt in tags:
    k = re.search(r'data-k="([^"]+)"', tag)
    names.add(k.group(1) if k else re.sub(r'<[^>]+>', '', txt).split('(')[0].strip())
miss = sorted(n for n in names - set(out['fn']) if re.fullmatch(r'[?\w.\[\]:-]+', n))
print(f"ok: {len(out['ex'])} Beispiele, {len(out['fn'])} Funktionen, {len(tags)} Referenz-Links.")
if miss:
    print('Links ohne Beispiel (öffnen direkt die Hilfe):', ', '.join(miss))
