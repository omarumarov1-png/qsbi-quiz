"""Builds the standalone practicum section (practicum/): data.js from the practice sources and practicum.css from lessons.html styles.
  python3 practicum/tools/build_practicum.py [~/qsbi-presentations/q2]"""
import glob, json, os, re, sys
SRC = os.path.expanduser(sys.argv[1] if len(sys.argv) > 1 else "~/qsbi-presentations/q2")
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(HERE)
items = []
for f in sorted(glob.glob(os.path.join(SRC, "practice", "[0-9][0-9]_[0-9][0-9].json"))):
    key = os.path.basename(f)[:-5]
    g, l = map(int, key.split("_"))
    acts = json.load(open(f, encoding="utf-8"))["activities"]
    d = os.path.join(SRC, "data", key + ".json")
    topic = json.load(open(d, encoding="utf-8"))["topic"] if os.path.exists(d) else ""
    for n, a in enumerate(acts):
        items.append({"g": g, "l": l, "topic": topic, "n": n, "of": len(acts), "a": a})
open(os.path.join(HERE, "data.js"), "w", encoding="utf-8").write(
    "window.QSBI_PRACTICUM=" + json.dumps(items, ensure_ascii=False, separators=(",", ":")) + ";\n")
html = open(os.path.join(ROOT, "lessons.html"), encoding="utf-8").read()
css = "\n".join(re.findall(r"<style>(.*?)</style>", html, re.S))
open(os.path.join(HERE, "practicum.css"), "w", encoding="utf-8").write("/* generated from lessons.html by tools/build_practicum.py */\n" + css)
kinds = {}
for it in items: kinds[it["a"]["type"]] = kinds.get(it["a"]["type"], 0) + 1
print(f"practicum: {len(items)} activities {kinds}")
