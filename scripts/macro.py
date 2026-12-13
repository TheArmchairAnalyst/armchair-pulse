"""Macro News database + company mentions.

Macro News: Pulse Check paragraphs that are not ASX announcements - news articles, reports,
FDA / policy items - each with its source, link, the companies it names and any 🪑 take.
-> data/macro.json

Mentions: places a company is referred to outside its own Pulse Check items:
  - a Macro News item that names it  "(ASX: XXX)"
  - another company's Pulse Check item that names it in the announcement text
  - a 🪑 take on another company's item that names it
-> "mentions" list in data/c/<T>.json (file created if the company has none yet)
"""
from parse import mel_date
import os, re, json, glob
from urllib.parse import urlparse
from bs4 import BeautifulSoup
import parse as P

HERE = os.path.dirname(os.path.abspath(__file__))
C = os.path.join(HERE, "data", "c")
SKIP_START = ("This is incorrect", "Source", "(", "Correction", "Disclosure", "Note:")
DOMAINS = {"afr.com": "AFR", "statnews.com": "STAT", "fiercepharma.com": "Fierce Pharma", "fiercebiotech.com": "Fierce Biotech",
           "biocentury.com": "BioCentury", "endpts.com": "Endpoints", "reuters.com": "Reuters", "bloomberg.com": "Bloomberg",
           "fda.gov": "FDA", "tga.gov.au": "TGA", "youtube.com": "YouTube", "medcitynews.com": "MedCity News",
           "smartcompany.com.au": "SmartCompany", "startupdaily.net": "Startup Daily", "biospace.com": "BioSpace",
           "theaustralian.com.au": "The Australian", "smh.com.au": "SMH", "abc.net.au": "ABC", "wsj.com": "WSJ",
           "ft.com": "FT", "cnbc.com": "CNBC", "marketindex.com.au": "Market Index", "livewiremarkets.com": "Livewire",
           "biopharmadive.com": "Biopharma Dive", "linkedin.com": "LinkedIn", "medium.com": "Medium", "x.com": "X", "twitter.com": "X",
           "nextinvestors.com": "Next Investors", "endpoints.news": "Endpoints", "prnewswire.com": "PR Newswire", "globenewswire.com": "GlobeNewswire",
           "theguardian.com": "The Guardian", "lnkd.in": "LinkedIn", "csl.com": "CSL", "compasspathways.com": "Compass Pathways", "emyria.com": "Emyria", "forbes.com": "Forbes", "capitalbrief.com": "Capital Brief", "oncnursingnews.com": "Oncology Nursing News"}
SRC_FIX = {"fiercebiotech": "Fierce Biotech", "fiercepharma": "Fierce Pharma", "biospace": "BioSpace", "biocentury": "BioCentury",
           "statnews": "STAT", "stat": "STAT", "endpointsnews": "Endpoints", "endpoints": "Endpoints",
           "fierecepharma": "Fierce Pharma", "fiercehealthcare": "Fierce Healthcare", "biopharmadive": "Biopharma Dive", "startupdaily": "Startup Daily",
           "financialtimes": "FT", "wallstreetjournal": "WSJ", "psychadelicalpha": "Psychedelic Alpha", "medcitynews": "MedCity News",
           "thecapitalbrief": "Capital Brief", "medtechdive": "MedTech Dive", "smartcompany": "SmartCompany", "firstworldpharma": "FirstWorld Pharma"}
SIGNOFF = re.compile(r"^(see you|the armchair analyst$|until (next|tomorrow)|have a (great|good|lovely)|cheers|enjoy (your|the)|thanks for reading|that's all|that’s all)", re.I)
TAIL_SRC = re.compile(r"\(([^()]{2,40})\)\s*\.?\s*$")


def plain(h):
    return P.clean(re.sub(r"<[^>]+>", "", h))


GENERIC = {"Australian", "Clinical", "Genetic", "Control", "Island", "Medical", "Pacific", "Little", "Nova", "Tissue", "Integral",
           "Resonance", "Singular", "Doctor", "Breathe", "Clever", "Monash", "Epsilon", "Oceania", "Vita", "Paradigm", "Sigma",
           "Entropy", "Neurotech", "Firebrick", "Atomo", "Talius", "Biome", "Cleo", "Argent", "Regis", "Trajan", "Healius", "Paragon"}


FORMER = {"EMD": ["Emyria"], "SZH": ["ImpediMed"]}   # old names still used in older news


def load_names():
    """(regex, key) for each company: full name, plus a distinctive first word ("Emyria", "Imunexus")."""
    rows = json.load(open(os.path.join(HERE, "data", "companies.json")))
    out = []
    for r in rows:
        key, name = (r[0] or r[2]), r[1]
        forms = {name, *FORMER.get(key, [])}
        first = name.split()[0]
        if len(first) >= 5 and first not in GENERIC and first.isalpha():
            forms.add(first)
        for f in forms:
            out.append((re.compile(r"(?<![\w-])" + re.escape(f) + r"(?![\w-])"), key))
    return out


NAMES = []


def tickers(text, names=False):
    found = {P.RENAMES.get(x, x) for x in P.TICK_RE.findall(text)}
    if names:
        found |= {k for rx, k in NAMES if rx.search(text)}
    return sorted(found)


def src_name(txt, url):
    m = TAIL_SRC.search(txt)
    tail = m.group(1).strip() if m else ""
    if tail and not P.TICK_RE.search(tail) and not re.fullmatch(r"[A-Z0-9]{2,5}", tail) and not re.search(r"\bheld\b|\bpick\b|,|:|\d|^report$", tail, re.I):
        return SRC_FIX.get(tail.lower().replace(" ", ""), tail)
    host = urlparse(url).netloc.lower().replace("www.", "")
    for d, n in DOMAINS.items():
        if host == d or host.endswith("." + d):
            return n
    labels = [x for x in host.split(".") if x not in ("com", "net", "org", "co", "au", "io", "news", "gov", "edu", "uk")]
    return labels[-1].replace("-", " ").title() if labels else "Source"


TAIL_LINK = re.compile(r"\s*(?:<b>\s*)?\((?:(?!\().)*?<a [^>]+>.*?</a>(?:(?!\().)*?\)\s*\.?\s*(?:</b>\s*)*$", re.S)


def strip_tail_src(h, src):
    """Drop the trailing "(AFR)" source label - the card shows it on the link instead."""
    m = TAIL_LINK.search(h)
    h2 = h[:m.start()].strip() if m and not re.search(r"\d", plain(m.group(0))) else h   # keep "(September 14th)"-style labels
    if h2 == h:
        h2 = re.sub(r"\s*\(\s*(?:<[^>]+>\s*)*" + re.escape(src) + r"(?:\s*</[^>]+>)*\s*\)\s*\.?\s*$", "", h).strip()
    h2 = re.sub(r"(<b>\s*)+$", "", h2).rstrip()
    return h2 if len(plain(h2)) >= 20 else h


def macro_items(path):
    raw = open(path, encoding="utf-8").read()
    s = BeautifulSoup(raw, "lxml")
    slug = os.path.basename(path)[:-5]
    title = (s.find("meta", property="og:title") or {}).get("content", slug)
    date = mel_date((s.find("meta", property="article:published_time") or {}).get("content", "") or "")
    doc = s.select_one(".dream-post-content-doc")
    out = []
    if not doc:
        return out
    section, cur = "", None
    for b in doc.find_all(["p", "h1", "h2", "h3", "h4", "li"]):
        if b.name in ("h1", "h2", "h3", "h4"):
            section, cur = P.clean(b.get_text()), None
            continue
        txt = P.clean(b.get_text())
        if b.name == "li":
            if cur and cur.get("_taking"):
                cur["take_html"].append("&bull; " + P.inline_html(b))
            continue
        if not txt:
            continue
        if SIGNOFF.match(txt):
            section, cur = "", None
            continue
        bt = "".join(x.get_text() for x in b.find_all(["strong", "b"]))
        if len(txt) <= 50 and not b.find("a") and not P.TICK_RE.search(txt) and len(P.clean(bt)) >= 0.9 * len(txt) and not txt.startswith(P.CHAIR):
            section, cur = txt, None
            continue
        if txt.startswith(P.CHAIR):
            if cur:
                cur["_taking"] = True
                h = re.sub(r"^\s*(<[bi]>)?\s*" + P.CHAIR + r"\s*", r"\1", P.inline_html(b))
                cur["take_html"].append(h)
            continue
        if cur and cur.get("_taking") and P.is_italic_block(b):
            cur["take_html"].append(P.inline_html(b))
            continue
        cur = None
        if "pulse" not in section.lower():
            continue
        tick, _ = P.detect(b, txt)
        if tick:
            continue
        links = [a["href"] for a in b.find_all("a", href=True)
                 if a["href"].startswith("http") and "thearmchairanalyst.com" not in a["href"] and not P.SRC_LINK.search(a["href"])]
        if not links or len(txt) < 40 or txt.startswith(SKIP_START):
            continue
        url = links[-1]
        src = src_name(txt, url)
        html = re.sub(r"\s*(?:<[^>]+>\s*)*\|\s*(?:<[^>]+>\s*)*Stocks?\s+Affected\s*:.*$", "", P.inline_html(b), flags=re.I | re.S)  # tickers kept below
        cur = {"date": date, "html": strip_tail_src(html, src), "src": src, "url": url,
               "tickers": tickers(txt), "take_html": [], "post": slug, "post_title": title}
        out.append(cur)
    for m in out:
        m.pop("_taking", None)
        m["tickers"] = sorted(set(m["tickers"]) | set(tickers(plain(m["html"]) + " " + " ".join(plain(t) for t in m["take_html"]), names=True)))
    return out


def main():
    NAMES.extend(load_names())
    paths = sorted(glob.glob(os.path.join(P.RAW, "*.html")))
    macro, seen = [], set()
    for p in paths:
        for m in macro_items(p):
            k = (m["post"], m["url"], plain(m["html"])[:80])
            if k not in seen:
                seen.add(k)
                macro.append(m)
    macro.sort(key=lambda m: (m["date"], m["post"]), reverse=True)
    json.dump(macro, open(os.path.join(HERE, "data", "macro.json"), "w"), ensure_ascii=False, separators=(",", ":"))

    mentions = {}
    def add(t, entry):
        mentions.setdefault(t, []).append(entry)
    for m in macro:
        for t in m["tickers"]:
            add(t, {"date": m["date"], "via": "news", "html": m["html"], "take_html": m["take_html"], "src": m["src"], "url": m["url"], "post": m["post"]})
    items = json.load(open(os.path.join(HERE, "all_items.json")))
    for it in items:
        named = set(it.get("also", []))
        in_take = set(tickers(" ".join(plain(t) for t in it.get("take_html", [])), names=True))
        for t in (named | in_take) - {it["ticker"]}:
            add(t, {"date": it["date"], "via": "pulse", "about": it["ticker"], "html": it["html"], "take_html": it.get("take_html", []),
                    "src": "ASX announcement", "url": it["pdf"], "post": it["post"], "cat": it.get("cat", "")})

    n = 0
    for t, ms in mentions.items():
        ms.sort(key=lambda x: x["date"], reverse=True)
        f = os.path.join(C, t + ".json")
        if os.path.exists(f):
            d = json.load(open(f))
        else:
            d = {"ticker": t, "name": P.NAME_FIX.get(t) or P.KNOWN.get(t, t), "count": 0, "takes": 0, "items": [], "first": ms[-1]["date"]}
        d["mentions"] = [{k: v for k, v in m.items() if v not in ("", [], None)} for m in ms]
        json.dump(d, open(f, "w"), ensure_ascii=False, separators=(",", ":"))
        n += len(ms)
    print(f"macro news {len(macro)} | naming a company {sum(1 for m in macro if m['tickers'])} | mentions {n} across {len(mentions)} companies")


if __name__ == "__main__":
    main()
