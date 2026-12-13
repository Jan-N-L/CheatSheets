"""Fügt Beispiele und Buchstellen zusammen und schreibt sie in die Seite des Cheatsheets.

Aufruf im Repo-Ordner:  python tools/build_data.py <ordner>

Liest    <ordner>/build/config.json, examples.json, book.json (falls vorhanden)
Schreibt den JSON-Block <script type="application/json" id="fndata"> in <ordner>/index.html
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


def book_entry(k):
    if k in override:
        o = override[k]
        return None if o is None else {'url': bk['base'] + o[0], 'ch': o[1], 'cht': o[2], 'sec': o[3]}
    return book.get(re.sub(r'\[.*', '', k))


out = {'meta': {'ref': cfg['ref'], 'refText': cfg.get('refText', 'Thema «{a}»'), 'setup': cfg.get('setup', ''),
                'foot': cfg.get('foot', ''), 'version': meta.get('version', ''), 'bookName': bk.get('name', '')},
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
for a, k in cfg.get('aliases', {}).items():
    if k in out['fn']:
        out['fn'][a] = out['fn'][k]

page = os.path.join(d, 'index.html')
html = open(page, encoding='utf8').read()
js = json.dumps(out, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
html, n = re.subn(r'(<script type="application/json" id="fndata">).*?(</script>)', lambda m: m.group(1) + js + m.group(2), html, count=1, flags=re.S)
if not n:
    sys.exit('Kein <script type="application/json" id="fndata"> in index.html gefunden.')
open(page, 'w', encoding='utf8').write(html)

# Kontrolle: Links ohne Beispiel
links = re.findall(r'<a [^>]*href="' + re.escape(cfg['ref']) + r'([^"]*)"[^>]*>(.*?)</a>', html)
names = {re.sub(r'<[^>]+>', '', t).split('(')[0].strip() for _, t in links}
miss = sorted(n for n in names - set(out['fn']) if re.fullmatch(r'[?\w.\[\]:-]+', n))
print(f"ok: {len(out['ex'])} Beispiele, {len(out['fn'])} Funktionen, {len(links)} Referenz-Links.")
if miss:
    print('Links ohne Beispiel (öffnen direkt die Hilfe):', ', '.join(miss))
