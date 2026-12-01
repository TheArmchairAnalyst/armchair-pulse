"""Attach tagged articles to each company file in data/c/.

Article -> company comes from the post's Beehiiv content tags (ticker = the tag slug's
"-asx-XXX" ending). Title, date, image, read time and a one-line hook come from the
downloaded post page.
"""
import os, re, json, glob
from bs4 import BeautifulSoup

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "raw")
C = os.path.join(HERE, "data", "c")
RENAMES = {"BXN": "BLS", "NSB": "MSX", "LTR": "LTP"}
BOILER = ("good morning", "welcome to today", "subscribed to", "view image", "hey armchair", "morning armchair", "disclosure", "this information is general", "general advice", "note:", "share this", "forward this")


def tag_ticker(slug):
    m = re.search(r"asx-+([a-z0-9]{2,4})-*$", slug)
    if not m:
        return None
    t = m.group(1).upper()
    return RENAMES.get(t, t)


def post_tags():
    """slug -> [tag slugs], from the saved list_posts exports plus tags.json overrides."""
    out = {}
    for f in glob.glob(os.path.join(HERE, "posts_*.json")):
        for p in json.load(open(f)):
            if p.get("status") == "published":
                out[p["slug"]] = [t["slug"] for t in p.get("content_tags", [])]
    return out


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
        "date": meta("article:published_time")[:10],
        "title": meta("og:title"),
        "post": slug,
        "img": meta("og:image").replace("width=1200", "width=480"),
        "rt": int(rt.group(1)) if rt else None,
        "hook": hook,
    }


def main():
    tags = post_tags()
    by = {}
    for slug, tlist in tags.items():
        for tg in tlist:
            t = tag_ticker(tg)
            if not t:
                continue
            m = article_meta(slug)
            if m:
                by.setdefault(t, []).append(m)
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
    print(f"articles attached: {sum(len(v) for v in by.values())} across {len(by)} companies")


if __name__ == "__main__":
    main()
