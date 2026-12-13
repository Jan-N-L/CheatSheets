"""Führt die Beispiele eines Python-Cheatsheets aus und speichert Code, Ausgabe und Grafik.

Aufruf im Repo-Ordner:
    python tools/run_examples.py <ordner>              alle Beispiele
    python tools/run_examples.py <ordner> id1,id2      nur diese Beispiele

Liest    <ordner>/build/config.json und <ordner>/build/examples.txt
Schreibt <ordner>/build/examples.json und Grafiken (matplotlib) nach <ordner>/ex/

Gleiches Format wie bei R: Blöcke mit "### schluessel1, schluessel2 | flags".
Jeder Block läuft in einem frischen Namensraum. Vorher laufen "setup" (sichtbar im Fenster
als Voraussetzung) und runner.hidden_setup aus der Konfiguration.
Wie in der Konsole wird der Wert jeder Zeile ausgegeben, die nur aus einem Ausdruck besteht.
"""
import ast, contextlib, datetime, io, json, os, re, sys, time, warnings
from importlib import metadata

os.environ.setdefault("MPLBACKEND", "Agg")
if len(sys.argv) < 2:
    sys.exit("Ordner des Cheatsheets angeben, z.B. python tools/run_examples.py geopandas")
d = sys.argv[1]
only = sys.argv[2].split(",") if len(sys.argv) > 2 else None
cfg = json.load(open(os.path.join(d, "build", "config.json"), encoding="utf8"))
runner = cfg.get("runner", {})
W, H = runner.get("width", 720), runner.get("height", 460)
setup = cfg.get("setup", "")
hidden = "\n".join(runner.get("hidden_setup", []))
drop = [re.compile(x) for x in runner.get("drop_lines", [])]
imgdir = os.path.join(d, "ex"); os.makedirs(imgdir, exist_ok=True)
jf = os.path.join(d, "build", "examples.json")
old = json.load(open(jf, encoding="utf8")) if os.path.exists(jf) else {}
res = old.get("ex", old)

txt = open(os.path.join(d, "build", "examples.txt"), encoding="utf8").read().split("\n")
starts = [i for i, l in enumerate(txt) if l.startswith("### ")]
ends = starts[1:] + [len(txt)]


def run(code):
    """Code Anweisung für Anweisung ausführen, Ausgabe wie in der Konsole sammeln."""
    ns = {"__name__": "__main__"}
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf), contextlib.redirect_stderr(buf), warnings.catch_warnings(record=True) as caught:
        warnings.simplefilter("always")
        try:
            exec(compile(hidden + "\n" + setup, "<setup>", "exec"), ns)
        except Exception as e:  # noqa: BLE001
            print(f"FEHLER im setup: {type(e).__name__}: {e}")
        try:
            tree = ast.parse(code)
        except SyntaxError as e:
            print(f"FEHLER: SyntaxError: {e}")
            tree = ast.Module(body=[], type_ignores=[])
        for node in tree.body:
            try:
                if isinstance(node, ast.Expr):
                    v = eval(compile(ast.Expression(node.value), "<beispiel>", "eval"), ns)
                    if v is not None and not type(v).__module__.startswith('matplotlib'):
                        print(repr(v))
                else:
                    exec(compile(ast.Module(body=[node], type_ignores=[]), "<beispiel>", "exec"), ns)
            except Exception as e:  # noqa: BLE001
                print(f"FEHLER: {type(e).__name__}: {e}")
    lines = buf.getvalue().split("\n")
    lines += [f"Warnung: {w.message}" for w in caught]
    return lines


n_err = 0
for b, s in enumerate(starts):
    head = txt[s][4:]
    parts = head.split(" | ", 1)
    keys = [k.strip() for k in parts[0].split(",")]
    flag = parts[1] if len(parts) > 1 else ""
    code = "\n".join(txt[s + 1:ends[b]]).rstrip()
    eid = re.sub(r"[^A-Za-z0-9_]", "", keys[0]) or f"k{b}"
    if only and eid not in only:
        continue
    print(f"[{b + 1}] {eid} ...", end="", flush=True)
    t0 = time.time()
    out, img, note = [], None, None
    if flag.startswith("noeval"):
        note = re.sub(r"^noeval:\s*", "", flag)
    else:
        out = run(code)
        plt = sys.modules.get("matplotlib.pyplot")
        if plt is not None:
            nums = plt.get_fignums()
            if nums and "noimg" not in flag:
                fig = plt.figure(nums[-1])
                fig.set_size_inches(W / 110, H / 110)
                fig.savefig(os.path.join(imgdir, eid + ".png"), dpi=110, facecolor="white")
                img = eid + ".png"
            plt.close("all")
    out = [l for l in out if not any(p.search(l) for p in drop)]
    while out and not out[0].strip():
        out.pop(0)
    while out and not out[-1].strip():
        out.pop()
    if len(out) > 32:
        out = out[:30] + [f"… ({len(out) - 30} weitere Zeilen)"]
    err = any(l.startswith("FEHLER") for l in out)
    n_err += err
    res[eid] = {"keys": keys, "code": code, "out": "\n".join(out), "img": img, "note": note,
                "secs": round(time.time() - t0, 1)}
    print(f" {time.time() - t0:.1f}s {'!!! FEHLER' if err else ''}")

pkg = cfg.get("dist", cfg["package"])
try:
    ver = f"{cfg['package']} {metadata.version(pkg)}"
except metadata.PackageNotFoundError:
    ver = cfg["package"]
meta = {"package": cfg["package"], "version": ver, "python": sys.version.split()[0],
        "date": datetime.date.today().isoformat()}
json.dump({"meta": meta, "ex": res}, open(jf, "w", encoding="utf8"), ensure_ascii=False, indent=1)
print(f"\nFertig: {len(res)} Beispiele in der Datei, {n_err} der ausgeführten mit Fehler. Gespeichert in {jf}")
