# Armchair Pulse

Data behind the company timelines on thearmchairanalyst.com company pages (`/t/...`).

- `c/<TICKER>.json`: one company's Pulse Check items (announcement, ASX link, the 🪑 take) and tagged articles.
- `index.json`: every company with counts and date range.
- `scripts/`: the pipeline that builds them from the published posts (`fetch.py` → `parse.py` → `articles.py`).

Served by GitHub Pages at `https://thearmchairanalyst.github.io/armchair-pulse/`.
