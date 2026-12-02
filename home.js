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
    ".aa-picks{width:100%;max-width:1280px;margin:0 auto;text-align:left;font-family:Inter,system-ui,sans-serif;color:#1A1A1A}" +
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
    ".aa-lead-card{display:flex;flex-wrap:wrap;background:#fff;border:1px solid #BCD4D6;border-radius:14px;overflow:hidden;color:#1A1A1A!important;text-decoration:none!important;text-align:left;width:100%;transition:box-shadow .15s,border-color .15s}" +
    ".aa-lead-card:hover{border-color:#518394;box-shadow:0 6px 18px rgba(26,26,26,.08)}" +
    ".aa-lead-card img{flex:1 1 320px;min-width:0;width:100%;aspect-ratio:2/1;object-fit:cover;display:block}" +
    ".aa-lead-card .lc-body{flex:1 1 300px;padding:36px;display:flex;flex-direction:column;justify-content:center;gap:14px}" +
    ".aa-lead-card .lc-kicker{font:600 12px/1.3 Inter,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#518394}" +
    ".aa-lead-card .lc-title{font-family:" + SERIF + ";font-weight:500;font-size:44px;line-height:1.05;letter-spacing:-0.03em}" +
    ".aa-lead-card .lc-sub{font:17px/1.5 Inter,system-ui,sans-serif;color:#1A1A1AB3}" +
    ".aa-lead-card .lc-cta{font:600 16px/1.3 Inter,system-ui,sans-serif;color:#518394}" +
    "@media (max-width:767px){" +
    ".aa-hero mark>span{padding:0 6px}" +
    ".aa-picks h2{font-size:34px}" +
    ".aa-lead-card .lc-body{padding:20px}.aa-lead-card .lc-title{font-size:32px}.aa-lead-card .lc-sub{font-size:16px}" +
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
    if (!sec) return false;
    if (!sec.classList.contains("aa-hero")) sec.classList.add("aa-hero");
    if (!sec.style.minHeight) {
      var top = Math.max(0, Math.round(sec.getBoundingClientRect().top + w.scrollY));
      sec.style.minHeight = "calc(100svh - " + top + "px)";
    }
    // Keep "ASX-listed" on one line.
    var h1 = sec.querySelector("h1");
    if (h1 && !h1.querySelector(".aa-nw")) {
      var tw = d.createTreeWalker(h1, NodeFilter.SHOW_TEXT), t, hits = [];
      while ((t = tw.nextNode())) if (t.nodeValue.indexOf("ASX-listed") > -1) hits.push(t);
      hits.forEach(function (n) {
        var after = n.splitText(n.nodeValue.indexOf("ASX-listed")); after.splitText(10);
        var sp = d.createElement("span"); sp.className = "aa-nw"; sp.textContent = after.nodeValue;
        after.parentNode.replaceChild(sp, after);
      });
    }
    if (!sec.querySelector(".aa-cue")) {
      var a = d.createElement("a");
      a.className = "aa-cue"; a.href = "#picks";
      a.innerHTML = 'My Stock Picks<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>';
      sec.appendChild(a);
    }
    return true;
  }

  /* Armchair Picks */
  var pickData = null;
  function loaderFrame() {
    var f = w.__aaHomeFrame;
    if (f && f.isConnected) return f;
    var fr = d.querySelectorAll("iframe");
    for (var i = 0; i < fr.length; i++) if ((fr[i].srcdoc || "").indexOf("__aaHomeLoad") > -1) return fr[i];
    return null;
  }
  function picks() {
    if (d.querySelector(".aa-picks")) return true;
    var frame = loaderFrame(), box, parent;
    if (frame) {
      box = frame;
      while (box.parentElement && box.parentElement.children.length === 1 && box.parentElement.tagName !== "SECTION") box = box.parentElement;
      parent = box.parentElement;
    }
    if (!parent) return false;
    var host = d.createElement("div");
    host.className = "aa-picks";
    host.innerHTML = '<div class="pk-head"><div><h2>Armchair Picks</h2><p class="pk-sub">My highest-conviction ideas, each with an investment memo.</p></div><span class="pk-more">Scroll for more \u2192</span></div><div class="pk-row" role="list"></div>';
    parent.insertBefore(host, box);
    var sec = host.closest("section"); if (sec && !d.getElementById("picks")) sec.id = "picks";
    function over() {
      var row = host.querySelector(".pk-row");
      host.classList.toggle("is-over", row.scrollWidth > row.clientWidth + 4);
    }
    function fill(r) {
      var meta = r[0], rows = r[1], by = {};
      rows.forEach(function (x) { by[x[0]] = x; });
      var list = Object.keys(meta).filter(function (k) { return meta[k].list === "pick"; })
        .sort(function (a, b) { return (meta[a].pick_no || 99) - (meta[b].pick_no || 99); });
      host.querySelector(".pk-row").innerHTML = list.map(function (k) {
        var m = meta[k], c = by[k] || [];
        var name = m.name || c[1] || k, url = c[2] ? "/t/" + c[2] : (m.memo && m.memo.article ? "/p/" + m.memo.article : "#");
        return '<a class="pk-card" role="listitem" href="' + esc(url) + '"><span class="pk-top"><span class="pk-code">' + esc(k) +
          '</span><span class="pk-tag">\uD83E\uDE91 Armchair Pick</span></span><span class="pk-name">' + esc(name) +
          '</span><span class="pk-one">' + esc(m.one || "") + '</span><span class="pk-cta">Memo + coverage \u2192</span></a>';
      }).join("");
      over();
    }
    (pickData || (pickData = Promise.all([getJSON("meta.json"), getJSON("companies.json")])))
      .then(fill).catch(function () { host.style.display = "none"; });
    w.addEventListener("resize", over);
    return true;
  }

  /* Lead article card */
    ".aa-lead-card{display:flex;flex-wrap:wrap;background:#fff;border:1px solid #BCD4D6;border-radius:14px;overflow:hidden;color:#1A1A1A!important;text-decoration:none!important;text-align:left;width:100%;transition:box-shadow .15s,border-color .15s}" +
    ".aa-lead-card:hover{border-color:#518394;box-shadow:0 6px 18px rgba(26,26,26,.08)}" +
    ".aa-lead-card img{flex:1 1 320px;min-width:0;width:100%;aspect-ratio:2/1;object-fit:cover;display:block}" +
    ".aa-lead-card .lc-body{flex:1 1 300px;padding:36px;display:flex;flex-direction:column;justify-content:center;gap:14px}" +
    ".aa-lead-card .lc-kicker{font:600 12px/1.3 Inter,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#518394}" +
    ".aa-lead-card .lc-title{font-family:" + SERIF + ";font-weight:500;font-size:44px;line-height:1.05;letter-spacing:-0.03em}" +
    ".aa-lead-card .lc-sub{font:17px/1.5 Inter,system-ui,sans-serif;color:#1A1A1AB3}" +
    ".aa-lead-card .lc-cta{font:600 16px/1.3 Inter,system-ui,sans-serif;color:#518394}" +
    "@media (max-width:767px){" +
    ".aa-hero mark>span{padding:0 6px}" +
    ".aa-picks h2{font-size:34px}" +
    ".aa-lead-card .lc-body{padding:20px}.aa-lead-card .lc-title{font-size:32px}.aa-lead-card .lc-sub{font-size:16px}" +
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
    if (!sec) return false;
    if (!sec.classList.contains("aa-hero")) sec.classList.add("aa-hero");
    if (!sec.style.minHeight) {
      var top = Math.max(0, Math.round(sec.getBoundingClientRect().top + w.scrollY));
      sec.style.minHeight = "calc(100svh - " + top + "px)";
    }
    // Keep "ASX-listed" on one line.
    var h1 = sec.querySelector("h1");
    if (h1 && !h1.querySelector(".aa-nw")) {
      var tw = d.createTreeWalker(h1, NodeFilter.SHOW_TEXT), t, hits = [];
      while ((t = tw.nextNode())) if (t.nodeValue.indexOf("ASX-listed") > -1) hits.push(t);
      hits.forEach(function (n) {
        var after = n.splitText(n.nodeValue.indexOf("ASX-listed")); after.splitText(10);
        var sp = d.createElement("span"); sp.className = "aa-nw"; sp.textContent = after.nodeValue;
        after.parentNode.replaceChild(sp, after);
      });
    }
    if (!sec.querySelector(".aa-cue")) {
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

  /* Lead article: rebuild the single-post feed as a wide card */
  var MON = { Jan: 1, Feb: 1, Mar: 1, Apr: 1, May: 1, Jun: 1, Jul: 1, Aug: 1, Sep: 1, Oct: 1, Nov: 1, Dec: 1 };
  function auDate(t) { var m = /^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/.exec(t); return m && MON[m[1]] ? m[2] + " " + m[1] + " " + m[3] : t; }
  function lead() {
    var feeds = d.querySelectorAll(".post-root-element");
    if (!feeds.length) return false;
    var f = feeds[0];
    var have = d.querySelector(".aa-lead-card");
    if (have) {
      if (f.style.display !== "none" && f.querySelectorAll(".embla__slide").length === 1) { f.classList.add("aa-lead"); f.style.display = "none"; }
      return true;
    }
    var slides = f.querySelectorAll(".embla__slide");
    if (slides.length !== 1) return true; // only a single-post feed becomes the lead
    var a = slides[0].querySelector('a[href*="/p/"]'), img = slides[0].querySelector("img"), h = slides[0].querySelector("h1,h2,h3,h4");
    if (!a || !h) return false;
    var date = "", read = "", sub = "";
    [].forEach.call(slides[0].querySelectorAll("p"), function (p) {
      var t = (p.textContent || "").trim();
      if (!date && /^[A-Z][a-z]{2} \d{1,2}, \d{4}$/.test(t)) date = auDate(t);
      else if (!read && /min read$/i.test(t)) read = t;
    });
    var sp = h.parentElement && h.parentElement.querySelector("p");
    if (sp && sp !== h) sub = (sp.textContent || "").trim();
    f.classList.add("aa-lead");
    var card = d.createElement("a");
    card.className = "aa-lead-card"; card.href = a.getAttribute("href");
    card.innerHTML = (img ? '<img src="' + esc(img.currentSrc || img.src) + '" alt="">' : "") +
      '<span class="lc-body"><span class="lc-kicker">' + esc(["Latest", date, read].filter(Boolean).join(" \u00b7 ")) + '</span>' +
      '<span class="lc-title">' + esc(h.textContent.trim()) + "</span>" + (sub ? '<span class="lc-sub">' + esc(sub) + "</span>" : "") +
      '<span class="lc-cta">Read the article \u2192</span></span>';
    f.parentElement.insertBefore(card, f);
    f.style.display = "none";
    return true;
  }

  /* Section header rows: title left, link right */
  function heads() {
    [].forEach.call(d.querySelectorAll("h2"), function (h) {
      if (/^\s*Latest articles\s*$/i.test(h.textContent) && h.parentElement) h.parentElement.style.justifyContent = "space-between";
    });
  }

  function ensure() {
    [addCSS, heads, hero, picks, lead].forEach(function (fn) { try { fn(); } catch (e) {} });
  }

  d.documentElement.style.setProperty("--aa-nav", navH() + "px");
  ensure();
  // Beehiiv re-renders parts of the page after load; put our pieces back if they go missing.
  var pending = 0;
  new MutationObserver(function () {
    if (pending) return; pending = 1;
    (w.requestAnimationFrame || setTimeout)(function () { pending = 0; ensure(); });
  }).observe(d.body, { childList: true, subtree: true });
})();
