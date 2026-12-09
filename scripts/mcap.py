#!/usr/bin/env python3
"""Market caps for every company in the database, from the ASX's own data feed.
Writes mcap.json at the repo root: {"updated": "YYYY-MM-DD", "mc": {"CBL": 20677046, ...}}.
Companies with no market cap (suspended, in administration, no data) are left out,
so the site hides the chip for them."""
import json, os, time, urllib.request, datetime
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXCLUDE = {"RGS"}  # foreign exempt listings: the ASX figure covers only the CDIs quoted here
API = "https://asx.api.markitdigital.com/asx-research/1.0/companies/{}/header"
STATS = "https://asx.api.markitdigital.com/asx-research/1.0/companies/{}/key-statistics"

def tickers():
    t = {r[0] for r in json.load(open(os.path.join(R, "companies.json"))) if r and r[0]}
    t |= set(json.load(open(os.path.join(R, "meta.json"))))
    t |= {f[:-5] for f in os.listdir(os.path.join(R, "c")) if f.endswith(".json")}
    return sorted(x for x in t if x.isalnum() and x.upper() == x and 2 <= len(x) <= 4 and x not in EXCLUDE)

def get(url):
    for _ in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "armchair-pulse"})
            return json.load(urllib.request.urlopen(req, timeout=20)).get("data") or {}
        except Exception:
            time.sleep(2)
    return None

def fetch(code):
    """Market cap = shares on issue x last price. The feed's own marketCap field lags
    by days for many companies, so it is used only to spot suspended ones (0)."""
    h = get(API.format(code))
    if h is None:
        return None
    if not h.get("marketCap") or not h.get("priceLast"):
        return {}
    s = get(STATS.format(code)) or {}
    n = s.get("numOfShares")
    return {"marketCap": n * h["priceLast"] if n else h["marketCap"]}

def main():
    path = os.path.join(R, "mcap.json")
    old = json.load(open(path)).get("mc", {}) if os.path.exists(path) else {}
    mc, failed = {}, []
    for code in tickers():
        d = fetch(code)
        if d is None:
            failed.append(code)
            if code in old: mc[code] = old[code]   # keep yesterday's figure on a network blip
        elif d.get("marketCap"):
            mc[code] = int(d["marketCap"])
        time.sleep(0.2)
    out = {"updated": datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=10))).strftime("%Y-%m-%d"), "mc": mc}
    json.dump(out, open(path, "w"), indent=0, sort_keys=True)
    print(f"mcap.json: {len(mc)} companies, {len(failed)} failed {failed}")

if __name__ == "__main__":
    main()
