/* Armchair Analyst company-page header: "Name (ASX: CODE)", Armchair Pick badge,
 * Company Type · Sub Category, optional one-liner, and a live TradingView chart.
 * Loaded by nav-search.js on /t/ pages. Data: meta.json (from the Company Database
 * sheet) and c/<TICKER>.json (the Pulse Check database), both in this repo.
 */
(function () {
  if (window.__aaCompanyHeader) return;
  window.__aaCompanyHeader = true;

  var RAW = "https://raw.githubusercontent.com/TheArmchairAnalyst/armchair-pulse/main/";
  var CDN = "https://cdn.jsdelivr.net/gh/TheArmchairAnalyst/armchair-pulse@main/";
  var SLUG_TICKER = { "ebr-systems": "EBR" };

  function getJSON(path) {
    return fetch(RAW + path).then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .catch(function () { return fetch(CDN + path).then(function (r) { if (!r.ok) throw 0; return r.json(); }); })
      .catch(function () { return null; });
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); }

  var m = String(location.pathname).match(/\/t\/([^/?#]+)/);
  if (!m) return;
  var slug = decodeURIComponent(m[1]);
  var code = SLUG_TICKER[slug] || ((slug.match(/asx-+([a-z0-9]{2,4})-*$/i) || [])[1] || "").toUpperCase();
  var key = code || slug;

  // the tag's own display name, e.g. "Emyria (ASX: EMD)" -> "Emyria"
  var display = String(document.title).split(" | ")[0].trim();
  var name = display.replace(/\s*\(\s*ASX\s*:.*$/i, "").trim() || display;

  var CSS = "" +
    ".aa-ch{--p:#518394;--cream:#EDE6CE;--b:#BCD4D6;--t:#1A1A1A;--m:#1A1A1A99;width:100%;margin:0 0 36px;font-family:Inter,system-ui,-apple-system,'Segoe UI',sans-serif;color:var(--t);text-align:left}" +
    ".aa-ch *{box-sizing:border-box}" +
    ".aa-ch .ch-card{background:#fff;border:1px solid var(--b);border-radius:14px;padding:28px;display:grid;grid-template-columns:1.15fr 1fr;gap:32px;align-items:center;opacity:0;transform:translateY(12px);animation:aaChIn .6s ease forwards}" +
    ".aa-ch .ch-card.no-chart{grid-template-columns:1fr}" +
    "@keyframes aaChIn{to{opacity:1;transform:none}}" +
    ".aa-ch .ch-badges{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}" +
    ".aa-ch .ch-pick{background:var(--cream);font-weight:600;font-size:12px;letter-spacing:.04em;text-transform:uppercase;border-radius:5px;padding:5px 9px}" +
    ".aa-ch .ch-type{border:1px solid var(--p);color:var(--p);font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;border-radius:5px;padding:4px 9px}" +
    ".aa-ch h1{font-family:'PP Right Serif',Georgia,serif;font-weight:500;letter-spacing:-.03em;font-size:52px;line-height:1.05;margin:0}" +
    ".aa-ch h1 span{color:var(--p);white-space:nowrap}" +
    ".aa-ch .ch-sub{font-size:16px;color:var(--m);margin:12px 0 0}" +
    ".aa-ch .ch-one{font-size:17px;line-height:1.45;color:var(--m);margin:12px 0 0}" +
    ".aa-ch .ch-tv{border:1px solid var(--b);border-radius:10px;overflow:hidden;min-height:220px}" +
    ".aa-ch .ch-watch{background:#E6EEF0;color:var(--p);font-weight:600;font-size:12px;letter-spacing:.04em;text-transform:uppercase;border-radius:5px;padding:5px 9px}" +
    ".aa-ch .ch-memo{grid-column:1/-1;display:flex;gap:18px;align-items:center;border-top:1px solid var(--b);padding-top:22px}" +
    ".aa-ch .ch-memo img{flex:0 0 auto;width:96px;height:72px;object-fit:cover;object-position:top;border:1px solid var(--b);border-radius:6px;background:#F7F7F7}" +
    ".aa-ch .ch-memo-lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--m);margin:0 0 4px}" +
    ".aa-ch .ch-memo-name{font-family:'PP Right Serif',Georgia,serif;font-size:22px;letter-spacing:-.02em;line-height:1.2;margin:0 0 10px}" +
    ".aa-ch .ch-memo-btns{display:flex;flex-wrap:wrap;gap:10px}" +
    ".aa-ch .ch-btn{display:inline-block;font-size:14px;font-weight:600;text-decoration:none;border-radius:8px;padding:9px 14px;border:1px solid var(--p);color:var(--p);background:#fff}" +
    ".aa-ch .ch-btn.primary{background:var(--p);color:#fff}" +
    ".aa-ch .ch-btn:hover{opacity:.9}" +
    "@media(max-width:800px){.aa-ch .ch-card{grid-template-columns:1fr;padding:20px;gap:20px}.aa-ch h1{font-size:34px}.aa-ch .ch-tv{min-height:200px}.aa-ch .ch-memo{align-items:flex-start}.aa-ch .ch-memo img{width:72px;height:56px}.aa-ch .ch-memo-name{font-size:19px}}";

  function build(meta, data) {
    var items = (data && data.items) || [];
    var md = (meta && meta[key]) || {};
    var watch = md.list === "watch";
    var pick = md.list === "pick" || (!watch && items.some(function (i) { return /pick/i.test(i.disclosure || ""); }));
    var badges = (pick ? '<span class="ch-pick">\uD83E\uDE91 Armchair Pick</span>' : "") + (watch ? '<span class="ch-watch">\uD83D\uDC40 Watchlist</span>' : "") + (md.type ? '<span class="ch-type">' + esc(md.type) + "</span>" : "");
    var mm = md.memo, memo = "";
    if (mm && (mm.pdf || mm.article)) {
      var art = "https://thearmchairanalyst.com/p/" + mm.article;
      memo = '<div class="ch-memo">' + (mm.pdf && mm.thumb ? '<a href="' + esc(mm.pdf) + '" target="_blank" rel="noopener"><img src="' + esc(mm.thumb) + '" alt="" loading="lazy"></a>' : "") +
        '<div><p class="ch-memo-lbl">' + (mm.pdf ? "My investment memo" : (watch ? "Why it's on my watchlist" : "Why I picked it")) + "</p>" +
        '<p class="ch-memo-name">' + esc(mm.pdf ? (mm.name || "Investment Memo") : mm.title) + "</p>" +
        '<div class="ch-memo-btns">' + (mm.pdf ? '<a class="ch-btn primary" href="' + esc(mm.pdf) + '" target="_blank" rel="noopener">Download PDF \u2193</a>' : "") +
        '<a class="ch-btn' + (mm.pdf ? "" : " primary") + '" href="' + esc(art) + '">Read the full write-up \u2192</a></div></div></div>';
    }
    var el = document.createElement("div");
    el.className = "aa-ch";
    el.innerHTML = "<style>" + CSS + "</style>" +
      '<div class="ch-card' + (code ? "" : " no-chart") + '"><div>' +
      (badges ? '<div class="ch-badges">' + badges + "</div>" : "") +
      "<h1>" + esc(name) + (code ? ' <span>(ASX: ' + esc(code) + ")</span>" : "") + "</h1>" +
      (md.sub ? '<p class="ch-sub">' + esc(md.sub) + "</p>" : "") +
      (md.one ? '<p class="ch-one">' + esc(md.one) + "</p>" : "") +
      "</div>" +
      (code ? '<div class="ch-tv"><div class="tradingview-widget-container"><div class="tradingview-widget-container__widget"></div></div></div>' : "") +
      memo + "</div>";
    return el;
  }

  function chart(el) {
    var box = el.querySelector(".tradingview-widget-container");
    if (!box) return;
    var s = document.createElement("script");
    s.src = "https://s3.tradingview.com/external-embedding/embed-widget-mini-symbol-overview.js";
    s.async = true;
    s.text = JSON.stringify({ symbol: "ASX:" + code, width: "100%", height: 220, locale: "en", dateRange: "12M", colorTheme: "light", isTransparent: true, autosize: true, trendLineColor: "rgba(81,131,148,1)", underLineColor: "rgba(81,131,148,0.25)", underLineBottomColor: "rgba(81,131,148,0)" });
    box.appendChild(s);
  }

  // beehiiv's own tag title: the leaf element whose text is the tag's display name
  function nativeTitle() {
    var els = document.querySelectorAll("h1,h2,h3,h4,p,span,div");
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e.children.length === 0 && e.textContent.trim() === display && !e.closest(".aa-ch,nav,header,footer,title")) return e;
    }
    return null;
  }

  function mount(meta, data) {
    var root = document.querySelector("[data-aa-pc]");
    if (!root || document.querySelector(".aa-ch")) return !!root;
    var el = build(meta, data);
    root.parentNode.insertBefore(el, root);
    chart(el);
    // hide beehiiv's plain title block now that ours is in place
    var t = nativeTitle();
    if (t) {
      var box = t;
      while (box.parentElement && !box.parentElement.contains(el)) box = box.parentElement;
      if (box && !box.contains(el)) box.style.display = "none";
    }
    return true;
  }

  Promise.all([getJSON("meta.json"), getJSON("c/" + key + ".json")]).then(function (r) {
    var meta = r[0], data = r[1];
    if (!data) return; // no database entry: leave beehiiv's page as it is
    if (mount(meta, data)) return;
    var tries = 0;
    var obs = new MutationObserver(function () { if (mount(meta, data) || ++tries > 400) obs.disconnect(); });
    obs.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { obs.disconnect(); }, 15000);
  });
})();
