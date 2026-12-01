"""Build the company-page Pulse Check embed.

usage: build_widget.py DATA_URL [INLINE_TICKERS...]
DATA_URL contains {T} for the ticker, e.g. https://user.github.io/repo/c/{T}.json
Tickers listed after it are embedded directly (used for the draft preview).
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
url = sys.argv[1] if len(sys.argv) > 1 else ""
inline = {}
for t in sys.argv[2:]:
    p = t if t.endswith(".json") else os.path.join(HERE, "data", "c", t + ".json")
    if os.path.exists(p):
        d = json.load(open(p)); inline[d["ticker"]] = d
tpl = open(os.path.join(HERE, "widget_template.html")).read()
js_inline = json.dumps(inline, ensure_ascii=False, separators=(",", ":")) if inline else "null"
out = tpl.replace("__DATA_URL__", url).replace("__INLINE__", js_inline)
open(os.path.join(HERE, "pulse-widget.html"), "w").write(out)
print(f"pulse-widget.html  {len(out)//1024} KB  inline={list(inline)}  url={url or '(none)'}")
