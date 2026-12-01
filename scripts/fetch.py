"""Download every published post page from thearmchairanalyst.com into raw/."""
import re, os, sys, time, concurrent.futures as cf, urllib.request

BASE = "https://thearmchairanalyst.com"
RAW = os.path.join(os.path.dirname(__file__), "raw")
os.makedirs(RAW, exist_ok=True)

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 ArmchairPulseBot"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")

def main(force=False):
    sm = get(BASE + "/sitemap.xml")
    urls = [u for u in re.findall(r"<loc>([^<]+)</loc>", sm) if "/p/" in u]
    todo = []
    for u in urls:
        slug = u.rstrip("/").split("/p/")[-1]
        path = os.path.join(RAW, slug + ".html")
        if force or not os.path.exists(path):
            todo.append((u, path))
    def dl(item):
        u, path = item
        for attempt in range(3):
            try:
                html = get(u)
                open(path, "w").write(html)
                return u, None
            except Exception as e:
                err = e
                time.sleep(2)
        return u, str(err)
    with cf.ThreadPoolExecutor(6) as ex:
        errs = [r for r in ex.map(dl, todo) if r[1]]
    print(f"sitemap posts: {len(urls)}  downloaded: {len(todo) - len(errs)}  errors: {len(errs)}")
    for e in errs:
        print("ERR", e)

if __name__ == "__main__":
    main(force="--force" in sys.argv)
