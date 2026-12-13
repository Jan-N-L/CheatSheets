"""Erzeugt die Startseite index.html aus allen Cheatsheet-Ordnern.

Aufruf im Repo-Ordner:  python tools/build_index.py
Ein Ordner gilt als Cheatsheet, wenn er build/config.json enthält (die Vorlage wird übersprungen).
"""
import html, json, os, re

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cards = []
for f in sorted(os.listdir(root)):
    cp = os.path.join(root, f, 'build', 'config.json')
    if f == 'vorlage' or not os.path.exists(cp):
        continue
    cfg = json.load(open(cp, encoding='utf8'))
    ej = os.path.join(root, f, 'build', 'examples.json')
    meta, n_ex = {}, 0
    if os.path.exists(ej):
        e = json.load(open(ej, encoding='utf8'))
        meta, n_ex = e.get('meta', {}), len(e.get('ex', e))
    page = open(os.path.join(root, f, 'index.html'), encoding='utf8').read()
    n_fn = len(re.findall(r'class="r"', page))
    lang = {'r': 'R', 'python': 'Python'}.get(cfg.get('language'), cfg.get('language', ''))
    facts = [lang, meta.get('version') or cfg.get('package', ''), f'{n_fn} Funktionen' if n_fn else '',
             f'{n_ex} Beispiele' if n_ex else '', f"Stand {meta['date']}" if meta.get('date') else '']
    cards.append(f'''<a class="card" href="{html.escape(f)}/index.html" style="--c:{html.escape(cfg.get('color', '#1d5fd0'))}">
<span class="band"></span><b>{html.escape(cfg.get('title', f))}</b><span class="d">{html.escape(cfg.get('description', ''))}</span>
<span class="facts">{''.join(f'<i>{html.escape(x)}</i>' for x in facts if x)}</span></a>''')

out = f'''<!DOCTYPE html>
<html lang="de-CH">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cheatsheets</title>
<meta name="description" content="Kurzreferenzen zu R- und Python-Paketen mit lauffähigen Beispielen und echten Ausgaben.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Mono:wght@400;700&family=Atkinson+Hyperlegible+Next:wght@400;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="shared/cheatsheet.css">
<style>
.grid{{max-width:1240px;margin:28px auto 40px;display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:18px}}
.card{{display:flex;flex-direction:column;gap:6px;background:var(--card);border:1px solid var(--line);border-radius:14px;overflow:clip;text-decoration:none;padding:0 18px 18px}}
.card:hover,.card:focus-visible{{border-color:var(--c);outline:none;box-shadow:0 0 0 2px var(--c)}}
.card .band{{display:block;height:10px;background:var(--c);margin:0 -18px 8px}}
.card b{{font-size:22px;line-height:1.2}}
.card .d{{color:var(--mut)}}
.facts{{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}}
.facts i{{font-style:normal;font-size:14px;border:1px solid var(--line);border-radius:12px;padding:1px 9px;background:var(--code)}}
.empty{{max-width:1240px;margin:28px auto}}
</style>
</head>
<body>
<header class="hero"><div class="in">
<h1>Cheatsheets</h1>
<p class="lead">Kurzreferenzen zu R- und Python-Paketen. Ein Klick auf eine Funktion zeigt ein lauffähiges Beispiel mit echter Ausgabe und Links zu Referenz und Buch.</p>
</div></header>
<main>
{('<div class="grid">' + chr(10).join(cards) + '</div>') if cards else '<p class="empty">Noch keine Cheatsheets.</p>'}
<p class="foot">Bausteine für neue Cheatsheets: <a class="lk" href="shared/bausteine.html">Übersicht der Bausteine</a>. Neues Cheatsheet: <code>python tools/new_sheet.py</code> (siehe README.md).</p>
</main>
</body>
</html>
'''
open(os.path.join(root, 'index.html'), 'w', encoding='utf8').write(out)
print(f'Startseite mit {len(cards)} Cheatsheet(s) geschrieben.')
