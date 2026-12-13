"""Macht aus einem Cheatsheet eine eigenständige Seite (CSS und JS eingebettet), etwa für ein Claude-Artefakt.

Aufruf im Repo-Ordner:  python tools/bundle.py <ordner> [ziel]
Standard-Ziel: dist/<ordner>/  (index.html und ex/). dist/ ist nicht im Repo.
"""
import os, re, shutil, sys

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = sys.argv[1]
dst = sys.argv[2] if len(sys.argv) > 2 else os.path.join(root, 'dist', d)
src = os.path.join(root, d)
html = open(os.path.join(src, 'index.html'), encoding='utf8').read()
css = open(os.path.join(root, 'shared', 'cheatsheet.css'), encoding='utf8').read()
js = open(os.path.join(root, 'shared', 'cheatsheet.js'), encoding='utf8').read().replace('</script', '<\\/script')
html = html.replace('<link rel="stylesheet" href="../shared/cheatsheet.css">', '<style>\n' + css + '</style>')
html = html.replace('<script src="../shared/cheatsheet.js"></script>', '<script>\n' + js + '</script>')
html = re.sub(r'<p class="meta"><a href="\.\./index\.html">.*?</a></p>\n?', '', html)
os.makedirs(dst, exist_ok=True)
open(os.path.join(dst, 'index.html'), 'w', encoding='utf8').write(html)
if os.path.isdir(os.path.join(src, 'ex')):
    shutil.copytree(os.path.join(src, 'ex'), os.path.join(dst, 'ex'), dirs_exist_ok=True)
print('Eigenständige Seite:', os.path.join(dst, 'index.html'))
