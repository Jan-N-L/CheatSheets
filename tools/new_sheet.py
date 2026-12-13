"""Legt ein neues Cheatsheet aus der Vorlage an.

Aufruf im Repo-Ordner, zum Beispiel:
  python tools/new_sheet.py terra --package terra --language r \
      --title "terra Cheatsheet" --lead "Rasterdaten in R: lesen, rechnen, darstellen." \
      --ref "https://rspatial.github.io/terra/reference/" --book "https://rspatial.org/spatial/" \
      --bookname "Spatial Data Science with R" --color "#1d5fd0"

Danach: index.html füllen, build/examples.txt schreiben, Werkzeuge laufen lassen (siehe README.md).
"""
import argparse, datetime, json, os, shutil, subprocess, sys

ap = argparse.ArgumentParser()
ap.add_argument('folder')
ap.add_argument('--package', required=True)
ap.add_argument('--language', choices=['r', 'python'], required=True)
ap.add_argument('--title')
ap.add_argument('--lead', default='Kurzreferenz mit lauffähigen Beispielen.')
ap.add_argument('--ref', required=True, help='Präfix der Referenz-Links, z.B. ...manual.html# oder .../reference/')
ap.add_argument('--refhome', help='Startseite der Referenz (Standard: --ref ohne Anker)')
ap.add_argument('--book', default='', help='Startseite des Buchs bzw. der Anleitung')
ap.add_argument('--bookname', default='Buch')
ap.add_argument('--color', default='#1d5fd0')
ap.add_argument('--dist', help='Python: Name der Distribution, falls anders als das Paket (z.B. scikit-learn)')
a = ap.parse_args()

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dst = os.path.join(root, a.folder)
if os.path.exists(dst):
    sys.exit(f'{a.folder} gibt es schon.')
shutil.copytree(os.path.join(root, 'vorlage'), dst)
months = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
today = datetime.date.today()
title = a.title or f'{a.package} Cheatsheet'
rep = {'{{TITLE}}': title, '{{LEAD}}': a.lead, '{{PACKAGE}}': a.package, '{{REF}}': a.ref,
       '{{REFHOME}}': a.refhome or a.ref.split('#')[0], '{{BOOK}}': a.book or a.ref.split('#')[0],
       '{{BOOKNAME}}': a.bookname, '{{COLOR}}': a.color, '{{MONTH}}': f'{months[today.month - 1]} {today.year}',
       '{{PICTURE}}': 'ein Bild aus der Welt des Themas, das den Ablauf zeigt'}
p = os.path.join(dst, 'index.html')
html = open(p, encoding='utf8').read()
for k, v in rep.items():
    html = html.replace(k, v)
open(p, 'w', encoding='utf8').write(html)

setup = f'library({a.package})' if a.language == 'r' else f'import {a.package}'
cfg = {
    '_hinweis': 'Konfiguration für die Werkzeuge in ../../tools. Felder: siehe ../../README.md',
    'title': title, 'description': a.lead, 'language': a.language, 'package': a.package,
    'color': a.color, 'setup': setup, 'foot': '', 'ref': a.ref, 'refText': 'Thema «{a}» in der Referenz',
    'runner': {'hidden_setup': [], 'drop_lines': [], 'width': 720, 'height': 460},
    'book': {'name': a.bookname, 'base': a.book, 'numbered': False, 'pages': [], 'home': {}, 'extra_keys': [], 'override': {}, 'notes': {}},
    'aliases': {}, 'd3': []}
if a.dist:
    cfg['dist'] = a.dist
if a.language == 'python':
    cfg['runner']['hidden_setup'] = ['import matplotlib', "matplotlib.use('Agg')"]
json.dump(cfg, open(os.path.join(dst, 'build', 'config.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)

if a.language == 'r':
    ex = f'''### funktion
# Jedes Beispiel ist für sich lauffähig (nach {setup}).
x <- 1:10
summary(x)
plot(x)
'''
else:
    ex = f'''### funktion
# Jedes Beispiel ist für sich lauffähig (nach {setup}).
# Der Wert einer Zeile, die nur ein Ausdruck ist, wird wie in der Konsole ausgegeben.
import matplotlib.pyplot as plt
x = list(range(10))
sum(x)
plt.plot(x)
'''
open(os.path.join(dst, 'build', 'examples.txt'), 'w', encoding='utf8').write(ex)
subprocess.run([sys.executable, os.path.join(root, 'tools', 'build_index.py')], check=False)
print(f'''Angelegt: {a.folder}/
Nächste Schritte:
  1. {a.folder}/index.html mit Kapiteln und Funktionen füllen
  2. {a.folder}/build/examples.txt schreiben
  3. {'Rscript tools/run_examples.R' if a.language == 'r' else 'python tools/run_examples.py'} {a.folder}
  4. python tools/bookmap.py {a.folder}   (wenn book.pages gesetzt)
  5. python tools/build_data.py {a.folder}
  6. python tools/build_index.py''')
