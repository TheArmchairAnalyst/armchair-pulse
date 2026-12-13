"""Attach tagged articles to each company file in data/c/.

Article -> company comes from the post's Beehiiv content tags (ticker = the tag slug's
"-asx-XXX" ending). Title, date, image, read time and a one-line hook come from the
downloaded post page.
"""
import os, re, json, glob, time, urllib.request, concurrent.futures as cf
from bs4 import BeautifulSoup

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
C = os.path.join(HERE, "data", "c")
RENAMES = {"BXN": "BLS", "NSB": "MSX", "LTR": "LTP", "OPT": "CYV", "IRX": "NX1", "IPD": "SZH"}
SLUG_TICKER = {"ebr-systems": "EBR"}   # company tags whose slug has no "-asx-XXX" ending
BASE = "https://thearmchairanalyst.com"
_ex = os.path.join(HERE, "extra_tags.json")
EXTRA_TAGS = set(json.load(open(_ex))) if os.path.exists(_ex) else set()  # company tag pages to list in search before they have any posts
BOILER = ("good morning", "welcome to today", "subscribed to", "view image", "hey armchair", "morning armchair", "disclosure", "this information is general", "general advice", "note:", "share this", "forward this")


def tag_ticker(slug):
    if slug in SLUG_TICKER:
        return SLUG_TICKER[slug]
    m = re.search(r"asx-+([a-z0-9]{2,4})-*$", slug)
    if not m:
        return None
    t = m.group(1).upper()
    return RENAMES.get(t, t)


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 ArmchairPulseBot"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")


def post_tags():
    """post slug -> [company tag slugs], read from each company tag page on the live site."""
    sm = get(BASE + "/sitemap.xml")
    tags = sorted({u.rstrip("/").split("/t/")[-1] for u in re.findall(r"<loc>([^<]+)</loc>", sm) if "/t/" in u})
    if not tags:  # fall back to the tags index page
        tags = sorted(set(re.findall(r'href="/t/([^"?#]+)"', get(BASE + "/tags"))))
    tags = sorted(set(tags) | EXTRA_TAGS)  # company pages with no posts yet are not in the sitemap
    out, titles = {}, {}
    def crawl(tag):
        # A failed fetch silently drops that company's articles, so retry before giving up.
        for attempt in range(4):
            try:
                h = get(BASE + "/t/" + tag)
                m = re.search(r"<title>([^<]*)</title>", h)
                title = m.group(1).split(" | ")[0].strip() if m else ""
                return tag, sorted(set(re.findall(r"/p/([a-z0-9\-]+)", h))), title
            except Exception:
                time.sleep(2 * (attempt + 1))
        print("WARN: could not read tag page", tag)
        return tag, [], ""
    with cf.ThreadPoolExecutor(6) as ex:
        for tag, posts, title in ex.map(crawl, tags):
            titles[tag] = (title, len(posts))
            for p in posts:
                out.setdefault(p, []).append(tag)
    return out, titles


def article_meta(slug):
    path = os.path.join(RAW, slug + ".html")
    if not os.path.exists(path):
        return None
    raw = open(path, encoding="utf-8").read()
    s = BeautifulSoup(raw, "lxml")
    meta = lambda p: (s.find("meta", property=p) or {}).get("content", "")
    rt = re.search(r'"estimated_reading_time":(\d+)', raw)
    hook = ""
    doc = s.select_one(".dream-post-content-doc")
    if doc:
        for p in doc.find_all("p"):
            t = re.sub(r"\s+", " ", p.get_text()).strip()
            if len(t) < 25 or t.lower().startswith(BOILER):
                continue
            hook = t if len(t) <= 170 else t[:167].rsplit(" ", 1)[0] + "…"
            break
    return {
        "date": mel_date(meta("article:published_time")),
        "title": meta("og:title"),
        "post": slug,
        "img": meta("og:image").replace("width=1200", "width=480"),
        "rt": int(rt.group(1)) if rt else None,
        "hook": hook,
    }


# Company search list (top bar + home page). Extra search words per ticker / unlisted slug.
ALIASES = {"MSX": "neuroscientific nsb", "BLS": "bioxyne bxn", "RHY": "rhythym", "PME": "promedicus",
           "EIQ": "echo iq", "4DX": "4dmedical", "MX1": "microx", "REG": "aged care", "CYV": "opthea opt", "SZH": "impedimed ipd", "NX1": "inhalerx irx",
           "imunexus": "immunexus", "EMD": "emyria"}
SEARCH_NAME = {"RHY": "Rhythm Biosciences"}
UNLISTED = {"imunexus", "mls-bio"}   # private-company tags that still belong in search


def write_companies(titles, arts_by):
    rows, seen = [], set()
    for slug, (title, n) in sorted(titles.items()):
        if not n and slug not in EXTRA_TAGS:
            continue
        t = tag_ticker(slug)
        if not t and slug not in UNLISTED:
            continue
        key = t or slug
        if key in seen:
            continue
        seen.add(key)
        name = re.sub(r"\s*\(\s*ASX\s*:.*$", "", title).strip() or slug
        row = [t or "", SEARCH_NAME.get(t, name), slug, len(arts_by.get(key, []))]
        if ALIASES.get(key):
            row.append(ALIASES[key])
        rows.append(row)
    json.dump(rows, open(os.path.join(HERE, "data", "companies.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    print(f"search list: {len(rows)} companies")


def main():
    tags, titles = post_tags()
    by = {}
    # posts tagged only to give a company its page (see page_only.json) are daily editions,
    # not articles about that company, so they stay out of its Articles list
    po = os.path.join(HERE, "page_only.json")
    page_only = {(p, t) for p, ts in (json.load(open(po)).items() if os.path.exists(po) else []) for t in ts}
    skipped = 0
    for slug, tlist in tags.items():
        for tg in tlist:
            t = tag_ticker(tg) or tg   # topic tags (e.g. trial-results) are keyed by their slug
            if (slug, t) in page_only:
                skipped += 1
                continue
            m = article_meta(slug)
            if m:
                by.setdefault(t, []).append(m)
    print(f"skipped {skipped} daily-edition tags")
    idx_path = os.path.join(HERE, "data", "index.json")
    idx = json.load(open(idx_path))
    known = {c["t"]: c for c in idx["companies"]}
    for t, arts in by.items():
        arts.sort(key=lambda a: a["date"], reverse=True)
        f = os.path.join(C, t + ".json")
        d = json.load(open(f)) if os.path.exists(f) else {"ticker": t, "name": t, "count": 0, "takes": 0, "items": []}
        d["articles"] = arts
        if d.get("first") is None or (arts and arts[-1]["date"] < d["first"]):
            d["first"] = arts[-1]["date"]
        json.dump(d, open(f, "w"), ensure_ascii=False, separators=(",", ":"))
        if t in known:
            known[t]["a"] = len(arts)
        else:
            idx["companies"].append({"t": t, "n": d["name"], "c": 0, "a": len(arts), "first": arts[-1]["date"], "last": arts[0]["date"], "takes": 0})
    json.dump(idx, open(idx_path, "w"), ensure_ascii=False, separators=(",", ":"))
    write_companies(titles, by)
    print(f"articles attached: {sum(len(v) for v in by.values())} across {len(by)} companies")


if __name__ == "__main__":
    main()
