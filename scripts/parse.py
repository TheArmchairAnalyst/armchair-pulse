"""Extract Pulse Check items from downloaded post pages into data/.

An item is a paragraph that starts with a bold company name carrying an ASX ticker
and links to an ASX announcement PDF. The 🪑 paragraph(s) that follow are the take.
"""
import os, re, json, glob, html as htmlmod
from collections import defaultdict
from bs4 import BeautifulSoup, NavigableString

from datetime import datetime as _dt
from zoneinfo import ZoneInfo as _ZI
def mel_date(s):
    """ISO timestamp -> Melbourne calendar date (posts go out ~11am AEDT, i.e. the previous UTC day)."""
    try:
        return _dt.fromisoformat(s.replace("Z", "+00:00")).astimezone(_ZI("Australia/Melbourne")).date().isoformat()
    except Exception:
        return s[:10]

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "raw")
OUT = os.path.join(HERE, "data")
BASE = "https://thearmchairanalyst.com/p/"

TICK_RE = re.compile(r"(?:ASX|AXS)\s*:\s*([A-Z0-9]{2,4})\b")
ASX_LINK = re.compile(r"announcements\.asx\.com\.au|asx\.com\.au/asxpdf|cdn-api\.markitdigital\.com")
RENAMES = {"BXN": "BLS", "NSB": "MSX", "LTR": "LTP", "OPT": "CYV", "IRX": "NX1", "IPD": "SZH"}
NAME_FIX = {"HXL": "Hexima", "LTP": "LTR Pharma", "CSL": "CSL", "CYV": "Ceryvyn Therapeutics"}          # ticker changes -> current code
SIGNOFF = re.compile(r"^(see you|the armchair analyst$|until (next|tomorrow)|have a (great|good|lovely)|cheers|thanks for reading)", re.I)
CHAIR = "\U0001FA91"                             # 🪑


def clean(t):
    t = t.replace("\xa0", " ")
    t = re.sub(r"[ \t]+", " ", t)
    t = re.sub(r"\s*\n\s*", "\n", t)
    return t.strip()


def inline_html(el):
    """Keep bold/italic/links, drop everything else. Returns safe minimal HTML."""
    out = []
    def walk(n):
        if isinstance(n, NavigableString):
            out.append(htmlmod.escape(str(n)))
            return
        name = n.name
        if name in ("strong", "b"):
            out.append("<b>"); [walk(c) for c in n.children]; out.append("</b>")
        elif name in ("em", "i"):
            out.append("<i>"); [walk(c) for c in n.children]; out.append("</i>")
        elif name == "a" and n.get("href", "").startswith("http"):
            out.append("<a href='%s'>" % htmlmod.escape(n["href"], quote=True))
            [walk(c) for c in n.children]
            out.append("</a>")
        elif name == "br":
            out.append("<br>")
        else:
            [walk(c) for c in n.children]
    walk(el)
    s = "".join(out).replace("\xa0", " ")
    s = re.sub(r"<(b|i)>(\s*)</\1>", r"\2", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


SRC_LINK = re.compile(r"announcements\.asx\.com\.au|asx\.com\.au/asxpdf|asx\.com\.au/asx/v2/statistics|marketindex\.com\.au/asx/[a-z0-9]+/announcements|cdn-api\.markitdigital\.com")
CODE_RE = re.compile(r"^[A-Z0-9]{2,4}$")
PLAIN_TAIL = re.compile(r"\(\s*([A-Z0-9]{2,4})\s*((?:,[^()]*)?)\)\s*\.?\s*$")
TAIL_RE = re.compile(r"(?:<b>)?\s*\(\s*(?:</?b>\s*)*<a [^>]+>[^<]*(?:<[^>]+>[^<]*)*?</a>(?P<rest>(?:(?!\().)*?)\)\s*(?:</b>)?\s*\.?\s*(?:</b>)?\s*$")


def detect(p, txt):
    """Return (ticker, source_link) when the paragraph is a Pulse Check item."""
    links = [a for a in p.find_all("a") if SRC_LINK.search(a.get("href", ""))]
    if not links:
        # no announcement link: accept a closing disclosure like "(CBL, held, Armchair Pick)"
        # when the same ticker is named as (ASX: CBL) earlier in the paragraph
        m = PLAIN_TAIL.search(txt)
        named = [RENAMES.get(x, x) for x in TICK_RE.findall(txt)]
        if m and RENAMES.get(m.group(1), m.group(1)) in named:
            return RENAMES.get(m.group(1), m.group(1)), None
        return None, None
    # signature: a source link whose text is a ticker code, inside the closing parenthetical
    for a in reversed(links):
        code = clean(a.get_text()).upper()
        if CODE_RE.match(code) and code not in ("ASX", "PDF", "AFR", "FDA"):
            named = [RENAMES.get(x, x) for x in TICK_RE.findall(txt)]
            code = RENAMES.get(code, code)
            if named and code not in named:
                code = named[0]          # link text typo: trust the "(ASX: XXX)" in the sentence
            return code, a
    # fallback: ticker named as (ASX: XXX) and the paragraph links an announcement
    m = TICK_RE.search(txt)
    last = clean(links[-1].get_text())
    tail = re.search(r"\(([^()]*)\)\s*\.?\s*$", txt)
    if m and tail and last and last in tail.group(1):
        code = m.group(1)
        return RENAMES.get(code, code), links[-1]
    return None, None


def is_italic_block(p):
    txt = p.get_text().strip()
    if not txt:
        return False
    it = "".join(x.get_text() for x in p.find_all(["em", "i"]))
    return len(it.strip()) >= 0.8 * len(txt)


def parse_post(path):
    raw = open(path, encoding="utf-8").read()
    s = BeautifulSoup(raw, "lxml")
    slug = os.path.basename(path)[:-5]
    title = (s.find("meta", property="og:title") or {}).get("content", slug)
    date = (s.find("meta", property="article:published_time") or {}).get("content", "")
    doc = s.select_one(".dream-post-content-doc")
    if not doc:
        return title, date, []
    blocks = doc.find_all(["p", "h1", "h2", "h3", "h4", "li"])
    items, cur, section = [], None, ""
    for b in blocks:
        if b.name in ("h1", "h2", "h3", "h4"):
            section = clean(b.get_text())
            cur = None
            continue
        if b.name == "li":
            if cur and cur.get("_taking"):
                cur["take_html"].append("&bull; " + inline_html(b))
            continue
        txt = clean(b.get_text())
        if not txt:
            continue
        if SIGNOFF.match(txt):
            section, cur = "", None
            continue
        bt = "".join(x.get_text() for x in b.find_all(["strong", "b"]))
        if len(txt) <= 50 and not b.find("a") and not TICK_RE.search(txt) and len(clean(bt)) >= 0.9 * len(txt) and not txt.startswith(CHAIR):
            section = txt          # bold one-line paragraph used as a section label (e.g. "The Pulse Check")
            cur = None
            continue
        if txt.startswith(CHAIR):
            if cur:
                cur["_taking"] = True
                h = inline_html(b)
                h = re.sub(r"^\s*(<[bi]>)?\s*" + CHAIR + r"\s*", r"\1", h)
                cur["take_html"].append(h)
            continue
        tick, link = detect(b, txt)
        if tick:
            also = sorted({RENAMES.get(x, x) for x in TICK_RE.findall(txt)} - {tick})
            body = inline_html(b)
            disclosure = ""
            tail = TAIL_RE.search(body)
            src = link["href"] if link else ""
            if not link and tail:
                ah = re.search(r"href=['\"]([^'\"]+)", tail.group(0))
                src = ah.group(1) if ah else ""   # non-ASX source (company newsroom etc.) in the closing parenthetical
            if not link and not tail:
                pt = re.search(r"\(\s*(?:</?[bi]>\s*)*" + tick + r"\s*(?:</?[bi]>\s*)*((?:,[^()]*)?)\)\s*(?:</?[bi]>\s*)*\.?\s*(?:</?[bi]>\s*)*$", body)
                if pt:
                    disclosure = clean(re.sub(r"<[^>]+>", "", pt.group(1))).strip(" ,|")
                    body = re.sub(r"(<[bi]>\s*)+$", "", body[: pt.start()].rstrip()).rstrip()
            if tail:
                disclosure = clean(re.sub(r"<[^>]+>", "", tail.group("rest"))).strip(" ,|")
                body = body[: tail.start()].rstrip()
                body = re.sub(r"(<b>\s*)+$", "", body).rstrip()
            plain = clean(re.sub(r"<[^>]+>", "", body))
            if len(plain) < 30 or plain.startswith(("(", "Source", "I ", "I’", "My ")):
                cur = None
                continue
            cm = re.search(r"([A-Z][^()]{1,60}?)\s*\(\s*(?:ASX|AXS)\s*:", txt)
            bold = b.find(["strong", "b"])
            company = clean(cm.group(1)) if cm else (clean(bold.get_text()) if bold else "")
            company = re.sub(r"^(Yesterday,|Also,|Second,|First,|Third,|Finally,|And|The)\s+", "", company).strip(" ,")
            cur = {
                "date": mel_date(date),
                "ticker": tick,
                "company": company,
                "html": body,
                "pdf": src,
                "take_html": [],
                "disclosure": disclosure if re.search(r"pick", disclosure, re.I) else "",  # only Armchair Picks get a badge
                "held": bool(re.search(r"(?<!not )held", disclosure, re.I)),
                "also": also,
                "section": section,
                "post": slug,
                "post_title": title,
            }
            items.append(cur)
            continue
        if cur and not cur.get("_taking") and len(txt) <= 60 and is_italic_block(b):
            continue           # image caption between an item and its take
        if cur and cur.get("_taking") and is_italic_block(b):
            cur["take_html"].append(inline_html(b))
            continue
        cur = None
    for it in items:
        it.pop("_taking", None)
        it["cat"] = category(it["section"], re.sub(r"<[^>]+>", "", it["html"]))
    return title, date, items


CATS = [
    (r"cash injection", "Cash Injection"),
    (r"report card", "Report Card"),
    (r"m&a|big pharma wants a wife", "M&A"),
    (r"under the microscope", "Under the Microscope"),
    (r"big mover", "The Big Mover"),
]


RAISE_RE = re.compile(
    r"placement|share purchase plan|\bspp\b|entitlement offer|rights issue|capital rais|"
    r"\braise[sd]? (?:a |an )?(?:a\$|us\$|\$)|\brais(?:es|ed|ing) \$|r&(?:amp;)?d tax|tax incentive refund|"
    r"convertible note|funding facility|(?:trading halt|suspension)[^.]{0,80}(?:raise|raising|placement|capital)",
    re.I)


def category(section, text=""):
    s = section.lower()
    for pat, label in CATS:
        if re.search(pat, s):
            return label
    # items under the general Pulse Check heading that are really about funding
    return "Cash Injection" if RAISE_RE.search(text) else "Pulse Check"


def load_known():
    """Company names from the site search widget, keyed by ticker."""
    p = os.path.join(HERE, "names.json")
    if os.path.exists(p):
        return json.load(open(p))
    known = {}
    p = os.path.join(HERE, "..", "company-search.html")
    if os.path.exists(p):
        for code, name in re.findall(r'\["([A-Z0-9]{2,4})","([^"]+)"', open(p).read()):
            known[code] = name
    return known


KNOWN = load_known()


def main():
    os.makedirs(OUT, exist_ok=True)
    all_items = []
    for path in sorted(glob.glob(os.path.join(RAW, "*.html"))):
        _, _, items = parse_post(path)
        all_items.extend(items)
    # de-duplicate identical item repeated in the same post
    seen, uniq = set(), []
    for it in all_items:
        k = (it["post"], it["ticker"], it["pdf"] or it["html"][:80])
        if k in seen:
            continue
        seen.add(k)
        uniq.append(it)
    uniq.sort(key=lambda x: (x["date"], x["post"]), reverse=True)
    by = defaultdict(list)
    for it in uniq:
        by[it["ticker"]].append(it)
    for f in glob.glob(os.path.join(OUT, "c", "*.json")):
        os.remove(f)
    os.makedirs(os.path.join(OUT, "c"), exist_ok=True)
    index = []
    for t, its in sorted(by.items()):
        names = defaultdict(int)
        for i in its:
            n = re.sub(r"\s*\(.*$", "", i["company"]).strip()
            if 2 < len(n) <= 40 and "’s" not in n and "'s" not in n:
                names[n] += 1
        name = NAME_FIX.get(t) or KNOWN.get(t) or (max(names, key=names.get) if names else t)
        slim = [{k: v for k, v in i.items() if k not in ("ticker",) and v not in ("", [])} for i in its]
        json.dump({"ticker": t, "name": name, "count": len(its), "first": its[-1]["date"], "takes": sum(1 for i in its if i["take_html"]), "items": slim},
                  open(os.path.join(OUT, "c", t + ".json"), "w"), ensure_ascii=False, separators=(",", ":"))
        index.append({"t": t, "n": name, "c": len(its), "first": its[-1]["date"], "last": its[0]["date"],
                      "takes": sum(1 for i in its if i["take_html"])})
    index.sort(key=lambda x: -x["c"])
    json.dump({"updated": max(i["date"] for i in uniq), "items": len(uniq), "companies": index},
              open(os.path.join(OUT, "index.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    json.dump(uniq, open(os.path.join(HERE, "all_items.json"), "w"), ensure_ascii=False, indent=1)
    print(f"items {len(uniq)} | with take {sum(1 for i in uniq if i['take_html'])} | companies {len(by)} | posts {len({i['post'] for i in uniq})}")


if __name__ == "__main__":
    main()
