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
    ".aa-ch{--p:#518394;--cream:#EDE6CE;--b:#BCD4D6;--t:#1A1A1A;--m:#1A1A1A99;width:100%;margin:0;font-family:Inter,system-ui,-apple-system,'Segoe UI',sans-serif;color:var(--t);text-align:left}" +
    ".aa-ch *{box-sizing:border-box}" +
    ".aa-ch .ch-card{background:#fff;border:1px solid var(--b);border-radius:14px;padding:28px;display:grid;grid-template-columns:1.15fr 1fr;gap:32px;align-items:center;opacity:0;transform:translateY(14px) scale(.99);transition:opacity .7s cubic-bezier(.22,.61,.36,1),transform .7s cubic-bezier(.22,.61,.36,1)}" +
    ".aa-ch .ch-card.is-in{opacity:1;transform:none}" +
    ".aa-ch{overflow:hidden;transition:height .6s cubic-bezier(.22,.61,.36,1)}" +
    ".aa-ch .ch-tv iframe{opacity:0;transition:opacity .6s ease}" +
    ".aa-ch .ch-tv.is-loaded iframe{opacity:1}" +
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
    ".aa-ch .ch-tags{margin:14px 0 0}" +
    ".aa-ch .ch-tag{border:1px solid var(--b);color:var(--t);background:#F7F7F7;font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;border-radius:5px;padding:4px 9px}" +
    ".aa-ch .ch-mc{border:1px solid var(--b);color:var(--t);background:#fff;font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;border-radius:5px;padding:4px 9px;white-space:nowrap}" +
    ".aa-ch .ch-mc b{font-weight:700;color:var(--p);letter-spacing:0;margin-left:4px}" +
    ".aa-ch .ch-watch{background:#E6EEF0;color:var(--p);font-weight:600;font-size:12px;letter-spacing:.04em;text-transform:uppercase;border-radius:5px;padding:5px 9px}" +
    ".aa-ch .ch-memo{grid-column:1/-1;display:flex;gap:18px;align-items:center;border-top:1px solid var(--b);padding-top:22px}" +
    ".aa-ch .ch-memo img{flex:0 0 auto;width:96px;height:72px;object-fit:cover;object-position:top;border:1px solid var(--b);border-radius:6px;background:#F7F7F7}" +
    ".aa-ch .ch-memo-lbl{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--m);margin:0 0 4px}" +
    ".aa-ch .ch-memo-name{font-family:'PP Right Serif',Georgia,serif;font-size:22px;letter-spacing:-.02em;line-height:1.2;margin:0 0 10px}" +
    ".aa-ch .ch-memo-btns{display:flex;flex-wrap:wrap;gap:10px;margin:20px 0 0}" +
    ".aa-ch .ch-btn{display:inline-block;font-size:14px;font-weight:600;text-decoration:none;border-radius:8px;padding:9px 14px;border:1px solid var(--p);color:var(--p);background:#fff}" +
    ".aa-ch .ch-btn.primary{background:var(--p);color:#fff}" +
    ".aa-ch .ch-btn:hover{opacity:.9}" +
    // Armchair Picks: white card with a cream ribbon across the top (replaces the small badge)
    ".aa-ch .ch-ribbon{grid-column:1/-1;margin:-28px -28px -8px;padding:11px 28px;background:#EDE6CE;border-radius:13px 13px 0 0;display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#1A1A1A}" +
    ".aa-ch.is-pick .ch-card{border-color:#E0D7BA}" +
    "@media(max-width:800px){.aa-ch .ch-ribbon{margin:-20px -20px -4px;padding:10px 20px}}" +
    ".aa-pc .pc-disc{display:none!important}" + // no Armchair Pick label in the timeline
    ".aa-pc .pc-ann-row{margin:8px 0 12px;font-size:13px}" + // ASX announcement link between the announcement text and My Take
    ".aa-pc .pc-ann{color:#6B6B6B;text-decoration:none;border-bottom:1px solid #DDD}" +
    ".aa-pc .pc-ann:hover{color:#518394;border-color:#518394}" +
    ".aa-pc .pc-item .pc-links:empty{display:none}" +
    "@media(max-width:800px){.aa-ch .ch-card{grid-template-columns:1fr;padding:20px;gap:20px}.aa-ch h1{font-size:34px}.aa-ch .ch-tv{min-height:200px}.aa-ch .ch-memo{align-items:flex-start}.aa-ch .ch-memo img{width:72px;height:56px}.aa-ch .ch-memo-name{font-size:19px}}";

  function fmtCap(v) { return v >= 1e9 ? "$" + (v / 1e9).toFixed(1) + "B" : "$" + (v / 1e6).toFixed(1) + "M"; }

  function build(meta, data, caps) {
    var items = (data && data.items) || [];
    var md = (meta && meta[key]) || {};
    var watch = md.list === "watch";
    var pick = md.list === "pick" || (!watch && items.some(function (i) { return /pick/i.test(i.disclosure || ""); }));
    var ribbon = pick ? '<div class="ch-ribbon"><span>\uD83E\uDE91 Armchair Pick</span></div>' : "";
    var badges = (watch ? '<span class="ch-watch">\uD83D\uDC40 Watchlist</span>' : "");
    var cap = caps && caps.mc && caps.mc[code];
    var tags = (md.type ? '<span class="ch-type">' + esc(md.type) + "</span>" : "") +
      (md.sub ? md.sub.split(",").map(function (x) { return x.trim() ? '<span class="ch-tag">' + esc(x.trim()) + "</span>" : ""; }).join("") : "") +
      (cap ? '<span class="ch-mc">Market cap<b>' + fmtCap(cap) + "</b></span>" : "");
    var mm = md.memo, memo = "";
    if (mm && (mm.pdf || mm.article)) {
      memo = '<div class="ch-memo-btns">' +
        (mm.pdf ? '<a class="ch-btn primary" href="' + esc(mm.pdf) + '" target="_blank" rel="noopener">Download Investment Memo</a>' : "") +
        (mm.article ? '<a class="ch-btn' + (mm.pdf ? "" : " primary") + '" href="https://thearmchairanalyst.com/p/' + esc(mm.article) + '">Launch Article</a>' : "") +
        "</div>";
    }
    var el = document.createElement("div");
    el.className = "aa-ch" + (pick ? " is-pick" : "");
    el.innerHTML = "<style>" + CSS + "</style>" +
      '<div class="ch-card' + (code ? "" : " no-chart") + '">' + ribbon + '<div>' +
      (badges ? '<div class="ch-badges">' + badges + "</div>" : "") +
      "<h1>" + esc(name) + (code ? ' <span>(ASX: ' + esc(code) + ")</span>" : "") + "</h1>" +
      (tags ? '<div class="ch-badges ch-tags">' + tags + "</div>" : "") +
      (md.one ? '<p class="ch-one">' + esc(md.one) + "</p>" : "") +
      memo + "</div>" +
      (code ? '<div class="ch-tv"><div class="tradingview-widget-container"><div class="tradingview-widget-container__widget"></div></div></div>' : "") +
      "</div>";
    return el;
  }

  function chart(el) {
    var box = el.querySelector(".tradingview-widget-container");
    if (!box) return;
    var s = document.createElement("script");
    s.src = "https://s3.tradingview.com/external-embedding/embed-widget-mini-symbol-overview.js";
    s.async = true;
    var dark = false; // dark chart only needed on a dark card
    s.text = JSON.stringify({ symbol: "ASX:" + code, width: "100%", height: 220, locale: "en", dateRange: "12M", colorTheme: dark ? "dark" : "light", isTransparent: true, autosize: true,
      trendLineColor: dark ? "rgba(188,212,214,1)" : "rgba(81,131,148,1)", underLineColor: dark ? "rgba(188,212,214,0.18)" : "rgba(81,131,148,0.25)", underLineBottomColor: dark ? "rgba(188,212,214,0)" : "rgba(81,131,148,0)" });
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

  function addHeading() {
    var root = document.querySelector("[data-aa-pc]");
    if (!root) return false;
    if (!root.querySelector(".ch-tl")) {
      var hd = document.createElement("h2");
      hd.className = "ch-tl";
      hd.textContent = "My Coverage";
      hd.style.cssText = "font-family:'PP Right Serif',Georgia,serif;font-weight:500;letter-spacing:-.03em;font-size:34px;line-height:1.1;margin:0 0 16px;color:#1A1A1A;text-align:left";
      root.insertBefore(hd, root.querySelector(".pc-head") || root.firstChild);
    }
    return true;
  }

  // where the card goes: in place of beehiiv's own title block (shown at once, no waiting for the timeline)
  function titleBox() {
    var t = nativeTitle();
    if (!t) return null;
    // the block that sits directly in the page section's column (beehiiv's tag header container)
    var box = t;
    while (box.parentElement && box.parentElement.parentElement && box.parentElement.parentElement.tagName !== "SECTION") box = box.parentElement;
    if (box.parentElement && box.parentElement.parentElement) return box;
    var stop = document.querySelector("[data-aa-pc]") || document.querySelector('iframe[srcdoc*="data-aa-pc"]');
    box = t;
    if (stop) { while (box.parentElement && !box.parentElement.contains(stop)) box = box.parentElement; }
    else { for (var i = 0; i < 3 && box.parentElement; i++) box = box.parentElement; }
    return box;
  }

  // if the timeline landed outside the page section (loader ran after beehiiv re-rendered), put it back under the header
  function placeTimeline() {
    var root = document.querySelector("[data-aa-pc]");
    if (!root || root.closest("section")) return;
    var ch = document.querySelector(".aa-ch");
    var box = ch ? ch.nextElementSibling : titleBox();
    if (box && box.parentNode) box.parentNode.insertBefore(root, box.nextSibling);
  }

  function reveal(el, startH) {
    var card = el.querySelector(".ch-card");
    // grow smoothly from the space beehiiv's title took to the card's full height, so the page below glides rather than jumps
    el.style.height = (startH || 0) + "px";
    var go = function () {
      if (go.done) return; go.done = true;
      requestAnimationFrame(function () {
        el.style.height = el.scrollHeight + "px";
        if (card) card.classList.add("is-in");
        setTimeout(function () { el.style.height = "auto"; el.style.overflow = "visible"; }, 700);
      });
    };
    // wait for the serif font so the name never swaps fonts in front of the reader
    try { Promise.race([document.fonts.load("500 52px 'PP Right Serif'"), new Promise(function (r) { setTimeout(r, 700); })]).then(go, go); } catch (e) { go(); }
    // fade the chart in once TradingView has drawn it
    var tv = el.querySelector(".ch-tv");
    if (tv) {
      var mark = function () { tv.classList.add("is-loaded"); };
      var hook = function (f) { f.addEventListener("load", function () { setTimeout(mark, 150); }); };
      var ob = new MutationObserver(function () { var f = tv.querySelector("iframe"); if (f) { hook(f); ob.disconnect(); } });
      ob.observe(tv, { childList: true, subtree: true });
      setTimeout(mark, 4000);
    }
  }

  function mount(meta, data, caps) {
    if (document.querySelector(".aa-ch")) return true;
    var box = titleBox();
    var root = document.querySelector("[data-aa-pc]");
    if (!box && !root) return false;
    var el = build(meta, data, caps);
    var startH = box ? box.offsetHeight : 0;
    if (box) { box.parentNode.insertBefore(el, box); box.style.display = "none"; }
    else root.parentNode.insertBefore(el, root);
    chart(el);
    reveal(el, startH);
    placeTimeline();
    return true;
  }

  // timeline: move each ASX announcement link to sit under the announcement text, above My Take
  function annByDate(root) {
    root.querySelectorAll(".pc-item:not([data-ann])").forEach(function (it) {
      it.setAttribute("data-ann", "1");
      var a = it.querySelector(".pc-links a"), txt = it.querySelector(".pc-text");
      if (!a || !txt) return;
      a.className = "pc-ann";
      var row = document.createElement("p");
      row.className = "pc-ann-row";
      row.appendChild(a);
      txt.parentNode.insertBefore(row, txt.nextSibling);
    });
  }
  (function watchTimeline() {
    var hooked = false;
    var tryHook = function () {
      var root = document.querySelector("[data-aa-pc]");
      if (!root || hooked) return !!root;
      hooked = true;
      placeTimeline();
      annByDate(root);
      new MutationObserver(function () { annByDate(root); }).observe(root, { childList: true, subtree: true });
      return true;
    };
    if (tryHook()) return;
    var ob = new MutationObserver(function () { if (tryHook()) ob.disconnect(); });
    ob.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(function () { ob.disconnect(); }, 20000);
  })();

  // Beehiiv sometimes re-renders the page after our pieces are in (slow phones especially),
  // which wipes the header card or the timeline. Keep both and put them back if they go missing.
  var keep = { ch: null, tl: null, html: null, t0: Date.now(), made: false };
  fetch(RAW + "widget.html").then(function (r) { if (!r.ok) throw 0; return r.text(); })
    .catch(function () { return fetch(CDN + "widget.html").then(function (r) { return r.text(); }); })
    .then(function (h) { keep.html = h; guard(); }).catch(function () {});
  function afterHeader(node) {
    var ch = document.querySelector(".aa-ch");
    if (ch && ch.parentNode) { ch.parentNode.insertBefore(node, ch.nextSibling); return true; }
    var box = titleBox();
    if (box && box.parentNode) { box.parentNode.insertBefore(node, box.nextSibling); return true; }
    return false;
  }
  function guard() {
    var ch = document.querySelector(".aa-ch");
    if (ch) keep.ch = ch;
    else if (keep.ch && !keep.ch.isConnected) {
      var box = titleBox(), tl0 = document.querySelector("[data-aa-pc]");
      if (box && box.parentNode) { box.parentNode.insertBefore(keep.ch, box); box.style.display = "none"; }
      else if (tl0 && tl0.parentNode) tl0.parentNode.insertBefore(keep.ch, tl0);
    }
    var tl = document.querySelector("[data-aa-pc]");
    if (tl) { keep.tl = tl; placeTimeline(); return; }
    if (keep.tl && !keep.tl.isConnected) { afterHeader(keep.tl); return; }
    // never arrived (loader ran against a node beehiiv then threw away): build it ourselves
    if (!keep.tl && !keep.made && keep.html && Date.now() - keep.t0 > 2500 && document.querySelector(".aa-ch")) {
      var t = document.createElement("div"); t.innerHTML = keep.html;
      var root = t.querySelector("[data-aa-pc]"); if (!root) return;
      var sc = root.querySelector("script"), code = sc ? sc.textContent : "";
      if (sc) sc.parentNode.removeChild(sc);
      if (!afterHeader(root)) return;
      keep.made = true; keep.tl = root;
      var s = document.createElement("script"); s.textContent = code; document.body.appendChild(s);
      addHeading();
    }
  }
  var gPending = 0;
  var gObs = new MutationObserver(function () {
    if (gPending) return; gPending = 1;
    requestAnimationFrame(function () { gPending = 0; guard(); });
  });
  gObs.observe(document.body, { childList: true, subtree: true });
  var gTick = setInterval(guard, 1000);
  setTimeout(function () { clearInterval(gTick); }, 30000);
  setTimeout(function () { gObs.disconnect(); }, 120000);

  Promise.all([getJSON("meta.json"), getJSON("c/" + key + ".json"), getJSON("mcap.json")]).then(function (r) {
    var meta = r[0], data = r[1], caps = r[2];
    if (!data) { var t = nativeTitle(); if (t) t.style.color = "#1A1A1A"; return; } // no database entry: leave beehiiv's page as it is
    var done = mount(meta, data, caps), head = addHeading();
    if (done && head) return;
    var obs = new MutationObserver(function () {
      if (!done) done = mount(meta, data, caps);
      if (!head) head = addHeading();
      if (done && head) obs.disconnect();
    });
    obs.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { obs.disconnect(); }, 15000);
  });
})();
