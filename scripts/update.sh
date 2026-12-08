#!/usr/bin/env bash
# Rebuild the Pulse Check database from the live site and publish it.
# Usage: scripts/update.sh   (run from anywhere; commits and pushes only if data changed)
set -euo pipefail
S="$(cd "$(dirname "$0")" && pwd)"; R="$(dirname "$S")"
python3 -m pip install -q --break-system-packages beautifulsoup4 lxml >/dev/null 2>&1 || true
python3 "$S/fetch.py"            # downloads only posts not already cached in scripts/raw
python3 "$S/parse.py"            # Pulse Check items -> scripts/data/c/*.json + index.json
python3 "$S/macro.py"            # Macro News -> scripts/data/macro.json, company mentions -> data/c/*.json
python3 "$S/articles.py"         # tagged articles from the company pages
python3 "$S/mcap.py"             # market caps from the ASX feed -> mcap.json
rm -rf "$R/c" && cp -r "$S/data/c" "$R/c" && cp "$S/data/index.json" "$R/index.json" && cp "$S/data/companies.json" "$R/companies.json" && cp "$S/data/macro.json" "$R/macro.json"
cd "$R"
if git status --porcelain -- c index.json companies.json macro.json mcap.json | grep -q .; then
  git add c index.json companies.json macro.json mcap.json
  git -c user.name="Armchair Pulse Bot" -c user.email="noreply@anthropic.com" commit -qm "Update Pulse Check database $(date -u +%Y-%m-%d)"
  git -c push.negotiate=true push -q origin HEAD:main
  echo "UPDATED: $(python3 -c "import json;d=json.load(open('index.json'));print(d['items'],'items,',len(d['companies']),'companies, latest',d['updated'])")"
else
  echo "NO CHANGES"
fi
