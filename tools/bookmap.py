"""Sucht für jede Funktion den ersten Abschnitt im Buch bzw. in der Anleitung, wo sie im Code vorkommt.

Aufruf im Repo-Ordner:  python tools/bookmap.py <ordner>
Braucht: beautifulsoup4 (pip install beautifulsoup4)

Liest    <ordner>/build/config.json (Feld "book") und <ordner>/build/examples.json
Lädt     die Seiten nach <ordner>/build/book_html/ (Zwischenspeicher, nicht im Repo)
Schreibt <ordner>/build/book.json

config.book:
  name   Anzeigename, z.B. "lidRbook"
  base   Basis-URL, z.B. "https://r-lidar.github.io/lidRbook/"
  pages  Seiten in Lesereihenfolge (ohne .html)
  home   optional: Funktion -> Seite, die zuerst durchsucht wird
  extra_keys  optional: weitere Funktionsnamen
  numbered    true, wenn Seitentitel mit Kapitelnummer beginnen (Quarto-Bücher)
Gefunden wird die erste Stelle, an der "name(" in einem Code-Element steht.
Ergebnis je Funktion: url (mit Abschnitts-Anker), ch (Kapitelnummer), cht (Kapiteltitel), sec (Abschnitt).
"""
import json, os, re, sys, urllib.request
from bs4 import BeautifulSoup

d = sys.argv[1]
cfg = json.load(open(os.path.join(d, 'build', 'config.json'), encoding='utf8'))
bk = cfg['book']
cache = os.path.join(d, 'build', 'book_html')
os.makedirs(cache, exist_ok=True)
ex = json.load(open(os.path.join(d, 'build', 'examples.json'), encoding='utf8'))
ex = ex.get('ex', ex)
keys = []
for v in ex.values():
    for k in (v['keys'] if isinstance(v['keys'], list) else [v['keys']]):
        k = re.sub(r'\[.*', '', k)
        if k and k not in keys:
            keys.append(k)
keys += [k for k in bk.get('extra_keys', []) if k not in keys]

docs = {}
for p in bk['pages']:
    f = os.path.join(cache, p.replace('/', '_') + '.html')
    if not os.path.exists(f):
        urllib.request.urlretrieve(bk['base'] + p + '.html', f)
    s = BeautifulSoup(open(f, encoding='utf8'), 'html.parser')
    title = s.title.get_text().replace('\xa0', ' ') if s.title else p
    title = re.split(r' [–—|] ', title)[0].strip()
    m = re.match(r'(\d+)\s+(.*)', title) if bk.get('numbered') else None   # Quarto-Bücher: "2 Titel"
    docs[p] = (s, m.group(1) if m else '', m.group(2) if m else title)


def find(name, p):
    s = docs[p][0]
    pre = r'(?<![\w.])' if cfg.get('language') == 'r' else r'(?<!\w)'   # Python: auch df.methode(
    pat = re.compile(pre + re.escape(name) + (r'\b' if name.startswith('.') else r'\s*\('))
    for code in s.select('main pre, main code') or s.select('pre, code'):   # Quarto: <pre><code>, Sphinx: <pre>
        if pat.search(code.get_text()):
            sec = code.find_parent('section', id=True)
            if sec is None:
                return (p, '', '')
            h = sec.find(re.compile('h[1-4]'))
            ht = re.sub(r'\s*[#¶]\s*$', '', re.sub(r'^\s*[\d.]+\s*', '', h.get_text(' ', strip=True))).strip() if h else ''
            return (p, sec['id'], ht)
    return None


res = {}
home = bk.get('home', {})
for n in keys:
    r = find(n, home[n]) if n in home and home[n] in docs else None
    if not r:
        for p in bk['pages']:
            r = find(n, p)
            if r:
                break
    if r:
        p, i, h = r
        res[n] = {'url': bk['base'] + p + '.html' + (f'#{i}' if i else ''), 'ch': docs[p][1], 'cht': docs[p][2], 'sec': h}
    else:
        res[n] = None
json.dump(res, open(os.path.join(d, 'build', 'book.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
for n, v in res.items():
    print(n, '->', f"{v['ch']} {v['cht']} | {v['sec']}" if v else 'nicht gefunden')
