/* The Armchair Analyst: home page extras.
 * Loaded by the "Home extras (loader)" embed on the home page.
 * - Hero: fills the first screen, adds the "My Stock Picks" scroll cue.
 * - Armchair Picks: cards built from meta.json (list "pick", ordered by pick_no),
 *   rendered where the loader embed sits. New picks appear automatically.
 * - Latest articles: lays out the first post feed as a wide lead card.
 */
(function () {
  var w = window, d = document;
  if (w.__aaHome) return; w.__aaHome = 1;
  var RAW = "https://raw.githubusercontent.com/TheArmchairAnalyst/armchair-pulse/main/";
  var CDN = "https://cdn.jsdelivr.net/gh/TheArmchairAnalyst/armchair-pulse@main/";
  var SERIF = "'PP Right Serif',Georgia,serif";

  function getJSON(f) {
    return w.fetch(RAW + f).then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .catch(function () { return w.fetch(CDN + f).then(function (r) { return r.json(); }); });
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var css =
    "html{scroll-behavior:smooth}" +
    ".aa-hero{position:relative;box-sizing:border-box;display:flex!important;flex-direction:column;justify-content:center}" +
    ".aa-hero mark{background:none!important;padding:0!important;white-space:nowrap}" +
    ".aa-hero mark>span{background:#EDE6CE;border-radius:6px;padding:0 10px;-webkit-box-decoration-break:clone;box-decoration-break:clone}" +
    ".aa-nw{white-space:nowrap}" +
    ".aa-cue{position:absolute;left:50%;bottom:24px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:4px;font:13px/1.2 Inter,system-ui,sans-serif;color:#1A1A1A99!important;text-decoration:none!important;z-index:2}" +
    ".aa-cue:hover{color:#1A1A1A!important}" +
    ".aa-cue svg{animation:aaBob 1.8s ease-in-out infinite}@keyframes aaBob{50%{transform:translateY(5px)}}" +
    "@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.aa-cue svg{animation:none}}" +
    "#picks{scroll-margin-top:var(--aa-nav,72px)}" +
    ".aa-picks{width:100%;text-align:left;font-family:Inter,system-ui,sans-serif;color:#1A1A1A}" +
    ".aa-picks .pk-head{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin:0 0 20px}" +
    ".aa-picks h2{margin:0;font-family:" + SERIF + ";font-weight:500;font-size:44px;line-height:1.05;letter-spacing:-0.03em;color:#1A1A1A}" +
    ".aa-picks .pk-sub{margin:6px 0 0;font-size:16px;line-height:1.45;color:#1A1A1AB3}" +
    ".aa-picks .pk-more{font-size:14px;color:#1A1A1A99;display:none}.aa-picks.is-over .pk-more{display:inline}" +
    ".aa-picks .pk-row{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;padding:0 0 12px;-webkit-overflow-scrolling:touch}" +
    ".aa-picks .pk-card{flex:1 0 260px;max-width:340px;scroll-snap-align:start;display:flex;flex-direction:column;gap:10px;background:#F7F7F7;border:1px solid #E0D7BA;border-radius:12px;padding:16px 18px;color:#1A1A1A!important;text-decoration:none!important;transition:border-color .15s,box-shadow .15s}" +
    ".aa-picks .pk-card:hover{border-color:#518394;box-shadow:0 6px 18px rgba(26,26,26,.08)}" +
    ".aa-picks .pk-top{display:flex;align-items:center;justify-content:space-between;gap:8px}" +
    ".aa-picks .pk-code{font-size:13px;font-weight:700;color:#fff;background:#518394;border-radius:4px;padding:3px 8px}" +
    ".aa-picks .pk-tag{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;background:#EDE6CE;border-radius:4px;padding:4px 8px}" +
    ".aa-picks .pk-name{font-family:" + SERIF + ";font-weight:500;font-size:28px;line-height:1.05;letter-spacing:-0.02em}" +
    ".aa-picks .pk-one{font-size:14px;line-height:1.45;color:#1A1A1AB3;flex:1}" +
    ".aa-picks .pk-cta{font-size:14px;font-weight:600;color:#518394}" +
    /* Lead article card */
    ".aa-lead .embla__slide>a>div{display:grid!important;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);grid-template-rows:1fr auto auto 1fr;column-gap:36px;row-gap:14px;background:#fff!important;border:1px solid #BCD4D6;border-radius:14px;overflow:hidden;padding:0!important}" +
    ".aa-lead .embla__slide>a>div>:first-child{grid-column:1;grid-row:1/-1;align-self:stretch}" +
    ".aa-lead .embla__slide>a>div>:first-child img{height:100%;object-fit:cover}" +
    ".aa-lead .embla__slide>a>div>:nth-child(2){grid-column:2;grid-row:2;padding-right:36px}" +
    ".aa-lead .embla__slide>a>div>:nth-child(n+3){grid-column:2;grid-row:3;padding-right:36px}" +
    ".aa-lead h3{font-size:44px!important;line-height:1.05!important}" +
    "@media (max-width:767px){" +
    ".aa-hero mark>span{padding:0 6px}" +
    ".aa-picks h2{font-size:34px}" +
    ".aa-lead .embla__slide>a>div{display:flex!important;flex-direction:column;gap:12px}" +
    ".aa-lead .embla__slide>a>div>:nth-child(n+2){padding:0 20px}.aa-lead .embla__slide>a>div>:last-child{padding-bottom:20px}" +
    ".aa-lead h3{font-size:32px!important}" +
    "}";

  function addCSS() {
    if (d.getElementById("aa-home-css")) return;
    var s = d.createElement("style"); s.id = "aa-home-css"; s.textContent = css; d.head.appendChild(s);
  }

  function navH() {
    var n = d.querySelector("nav") || d.querySelector("header");
    var h = n ? Math.round(n.getBoundingClientRect().height) : 72;
    return h > 0 && h < 200 ? h : 72;
  }

  /* Hero */
  function hero() {
    var form = d.getElementById("135642fe-e629-42e7-a125-83517216494c") || d.querySelector('form[action="/create"]');
    var sec = form && form.closest("section");
    if (!sec || sec.classList.contains("aa-hero")) return !!sec;
    sec.classList.add("aa-hero");
    // Keep "ASX-listed" on one line.
    var h1 = sec.querySelector("h1");
    if (h1) {
      var tw = d.createTreeWalker(h1, NodeFilter.SHOW_TEXT), t, hits = [];
      while ((t = tw.nextNode())) if (t.nodeValue.indexOf("ASX-listed") > -1) hits.push(t);
      hits.forEach(function (n) {
        var i = n.nodeValue.indexOf("ASX-listed"), after = n.splitText(i), rest = after.splitText(10);
        var sp = d.createElement("span"); sp.className = "aa-nw"; sp.textContent = after.nodeValue;
        after.parentNode.replaceChild(sp, after);
      });
    }
    var top = Math.max(0, Math.round(sec.getBoundingClientRect().top + w.scrollY));
    sec.style.minHeight = "calc(100svh - " + top + "px)";
    if (!d.querySelector(".aa-cue")) {
      var a = d.createElement("a");
      a.className = "aa-cue"; a.href = "#picks";
      a.innerHTML = 'My Stock Picks<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>';
      sec.appendChild(a);
    }
    return true;
  }

  /* Armchair Picks */
  function picks(frame) {
    if (d.querySelector(".aa-picks")) return;
    var host = d.createElement("div");
    host.className = "aa-picks";
    host.innerHTML = '<div class="pk-head"><div><h2>Armchair Picks</h2><p class="pk-sub">My highest-conviction ideas, each with an investment memo.</p></div><span class="pk-more">Scroll for more →</span></div><div class="pk-row" role="list"></div>';
    var anchor = frame;
    // Insert at the embed's position in the page.
    var box = anchor; while (box.parentElement && box.parentElement.children.length === 1 && box.parentElement.tagName !== "SECTION") box = box.parentElement;
    box.parentElement.insertBefore(host, box);
    var sec = host.closest("section"); if (sec && !d.getElementById("picks")) sec.id = "picks";

    Promise.all([getJSON("meta.json"), getJSON("companies.json")]).then(function (r) {
      var meta = r[0], rows = r[1], by = {};
      rows.forEach(function (x) { by[x[0]] = x; });
      var list = Object.keys(meta).filter(function (k) { return meta[k].list === "pick"; })
        .sort(function (a, b) { return (meta[a].pick_no || 99) - (meta[b].pick_no || 99); });
      host.querySelector(".pk-row").innerHTML = list.map(function (k) {
        var m = meta[k], c = by[k] || [];
        var name = m.name || c[1] || k, url = c[2] ? "/t/" + c[2] : (m.memo && m.memo.article ? "/p/" + m.memo.article : "#");
        return '<a class="pk-card" role="listitem" href="' + esc(url) + '"><span class="pk-top"><span class="pk-code">' + esc(k) +
          '</span><span class="pk-tag">🪑 Armchair Pick</span></span><span class="pk-name">' + esc(name) +
          '</span><span class="pk-one">' + esc(m.one || "") + '</span><span class="pk-cta">Memo + coverage →</span></a>';
      }).join("");
      over();
    }).catch(function () { host.style.display = "none"; });

    function over() {
      var row = host.querySelector(".pk-row");
      host.classList.toggle("is-over", row.scrollWidth > row.clientWidth + 4);
    }
    w.addEventListener("resize", over);
  }

  /* Lead article */
  function lead() {
    var feeds = d.querySelectorAll(".post-root-element");
    if (!feeds.length) return false;
    var f = feeds[0];
    if (f.classList.contains("aa-lead")) return true;
    if (f.querySelectorAll(".embla__slide").length !== 1) return true; // only style a single-post feed
    f.classList.add("aa-lead");
    return true;
  }

  function run(frame) {
    addCSS();
    d.documentElement.style.setProperty("--aa-nav", navH() + "px");
    if (frame) picks(frame);
    var n = 0;
    (function tick() {
      var ok = hero() & lead();
      if (!ok && n++ < 40) setTimeout(tick, 150);
    })();
  }

  run(w.__aaHomeFrame || null);
})();
