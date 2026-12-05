/* Armchair Analyst company search for the site's top bar.
 * Replaces beehiiv's built-in "Search" item (desktop bar + mobile menu) with a
 * company / ASX-code autosuggest. Company list: companies.json in this repo,
 * rebuilt daily by scripts/update.sh. Loaded by a small embed on each page template.
 */
(function () {
  if (window.__aaNavSearch) return;
  window.__aaNavSearch = true;

  var LIST_URLS = [
    "https://raw.githubusercontent.com/TheArmchairAnalyst/armchair-pulse/main/companies.json",
    "https://cdn.jsdelivr.net/gh/TheArmchairAnalyst/armchair-pulse@main/companies.json"
  ];
  var BASE = "https://thearmchairanalyst.com", MAX = 8;
  var PICKS = ["RHT", "CBL", "EMD", "TTX"];
  var companies = [];

  function norm(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); }
  function build(rows) {
    var seen = {}, out = [];
    rows.forEach(function (r) {
      var code = r[0] ? String(r[0]).toUpperCase() : "", key = code || r[2];
      if (seen[key]) return; seen[key] = 1;
      out.push({ code: code, name: r[1], url: BASE + "/t/" + r[2], count: r[3] || 0, n: norm(r[1]), alias: norm(r[4] || "") });
    });
    return out;
  }
  function score(c, q, qc) {
    if (c.code && c.code.toLowerCase() === qc) return 100;
    if (c.n === q) return 95;
    if (qc.length && c.code && c.code.toLowerCase().indexOf(qc) === 0) return 90 - c.code.length;
    if (c.n.indexOf(q) === 0) return 80;
    if ((" " + c.n).indexOf(" " + q) > -1) return 70;
    if (c.alias && c.alias.indexOf(q) > -1) return 65;
    if (c.n.replace(/ /g, "").indexOf(q.replace(/ /g, "")) > -1) return 60;
    return 0;
  }
  function highlight(name, q) {
    if (!q) return esc(name);
    var i = name.toLowerCase().indexOf(q);
    if (i < 0) return esc(name);
    return esc(name.slice(0, i)) + "<mark>" + esc(name.slice(i, i + q.length)) + "</mark>" + esc(name.slice(i + q.length));
  }
  function load(i) {
    i = i || 0;
    if (i >= LIST_URLS.length) return;
    fetch(LIST_URLS[i]).then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (rows) { companies = build(rows); linkTickers(); })
      .catch(function () { load(i + 1); });
  }

  var CSS = "" +
    /* Cream highlight in headings: size the box to the text (Beehiiv puts the font size inside the mark) */
    ":is(h1,h2,h3,h4) mark[data-color=\"#EDE6CE\"]{background:none!important;padding:0!important}" +
    ":is(h1,h2,h3,h4) mark[data-color=\"#EDE6CE\"]>span{background:#EDE6CE;border-radius:6px;padding:0 8px;-webkit-box-decoration-break:clone;box-decoration-break:clone}" +
    "a.aa-tk{color:inherit!important;text-decoration:underline!important;text-decoration-color:#518394!important;text-decoration-thickness:1.5px!important;text-underline-offset:3px}" +
    "a.aa-tk:hover{color:#518394!important}" +
    ".aa-ns{position:relative;width:100%;max-width:520px;margin:0 auto;font-family:Inter,system-ui,-apple-system,'Segoe UI',sans-serif;text-align:left}" +
    ".aa-ns *{box-sizing:border-box}" +
    ".aa-ns-field{display:flex;align-items:center;gap:8px;height:42px;padding:0 12px;background:#fff;border:1px solid #BCD4D6;border-radius:8px;transition:border-color .15s,box-shadow .15s}" +
    ".aa-ns-field:focus-within{border-color:#518394;box-shadow:0 0 0 3px rgba(81,131,148,.18)}" +
    ".aa-ns-field svg{flex:0 0 18px;width:18px;height:18px;color:#518394}" +
    ".aa-ns-input{flex:1;min-width:0;height:100%;border:0;outline:0;background:transparent;font:inherit;font-size:15px;color:#1A1A1A;padding:0}" +
    ".aa-ns-input::placeholder{color:#1A1A1A80}" +
    ".aa-ns-list{display:none;margin:0;padding:6px;list-style:none;background:#fff;border:1px solid #BCD4D6;border-radius:8px;box-shadow:0 12px 32px rgba(26,26,26,.14);max-height:380px;overflow-y:auto;font-family:Inter,system-ui,-apple-system,'Segoe UI',sans-serif;text-align:left}" +
    ".aa-ns-list.is-open{display:block}" +
    ".aa-ns-list.is-float{position:fixed;z-index:2147483000}" +
    ".aa-ns-list.is-flow{position:static;margin-top:6px}" +
    ".aa-ns-head{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#1A1A1A99;padding:8px 10px 6px}" +
    ".aa-ns-opt{display:flex;align-items:center;gap:12px;padding:9px 10px;border-radius:6px;text-decoration:none;color:#1A1A1A}" +
    ".aa-ns-opt.is-active,.aa-ns-opt:hover{background:#EDE6CE}" +
    ".aa-ns-code{flex:0 0 auto;min-width:48px;text-align:center;font-weight:700;font-size:13px;letter-spacing:.03em;color:#fff;background:#518394;border-radius:4px;padding:3px 6px}" +
    ".aa-ns-code.is-pvt{background:#BCD4D6;color:#1A1A1A;font-size:10px;padding:5px 6px}" +
    ".aa-ns-name{flex:1;min-width:0;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".aa-ns-name mark{background:transparent;color:inherit;font-weight:700}" +
    ".aa-ns-meta{flex:0 0 auto;font-size:12px;color:#1A1A1A99}" +
    ".aa-ns-empty{padding:12px 10px;font-size:14px;color:#1A1A1A99}" +
    ".aa-ns-mobile{max-width:none;margin:0 0 4px}" +
    ".aa-ns-mobile .aa-ns-field{height:48px}" +
    ".aa-ns-mobile .aa-ns-input{font-size:16px}" +
    ".aa-ns-mobile .aa-ns-meta{display:none}" +
    ".aa-ns-hide{display:none!important}" +
    ".aa-ns-btn{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;margin-right:4px;border:0;border-radius:8px;background:transparent;color:#1A1A1A;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
    ".aa-ns-btn svg{width:22px;height:22px}" +
    ".aa-ns-btn[aria-expanded=true]{background:#EDE6CE}" +
    ".aa-ns-panel{position:fixed;left:0;right:0;z-index:2147482000;background:#F7F7F7;border-bottom:1px solid #BCD4D6;box-shadow:0 10px 24px rgba(26,26,26,.12);padding:10px 16px 12px;display:none}" +
    ".aa-ns-panel.is-open{display:block;animation:aaNsIn .18s ease-out}" +
    ".aa-ns-panel .aa-ns-list{max-height:60vh}" +
    "@keyframes aaNsIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}";

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>';
  var uid = 0;

  function makeBox(mode) {
    var id = "aa-ns-" + (++uid);
    var box = document.createElement("div");
    box.className = "aa-ns" + (mode === "mobile" ? " aa-ns-mobile" : "");
    box.innerHTML = '<div class="aa-ns-field">' + ICON + '<input class="aa-ns-input" type="text" autocomplete="off" spellcheck="false" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="' + id + '" aria-label="Search by company or ASX code" placeholder="Search healthcare company or ASX code"></div>';
    var list = document.createElement("ul");
    list.className = "aa-ns-list " + (mode === "mobile" ? "is-flow" : "is-float");
    list.id = id; list.setAttribute("role", "listbox");
    if (mode === "mobile") box.appendChild(list); else document.body.appendChild(list);
    wire(box, list, mode);
    return box;
  }

  function wire(box, list, mode) {
    var input = box.querySelector(".aa-ns-input"), results = [], active = -1;
    function place() {
      if (mode === "mobile") return;
      var r = box.getBoundingClientRect();
      list.style.left = r.left + "px"; list.style.top = (r.bottom + 6) + "px"; list.style.width = r.width + "px";
    }
    function close() { list.classList.remove("is-open"); input.setAttribute("aria-expanded", "false"); active = -1; }
    function go(c) { if (c) window.location.href = c.url; }
    function setActive(i) {
      var opts = list.querySelectorAll(".aa-ns-opt");
      if (!opts.length) return;
      active = (i + opts.length) % opts.length;
      opts.forEach(function (o, k) { o.classList.toggle("is-active", k === active); });
      opts[active].scrollIntoView({ block: "nearest" });
    }
    function render() {
      var raw = input.value, q = norm(raw), qc = raw.replace(/^\s*asx\s*:?\s*/i, "").replace(/[^a-z0-9]/gi, "").toLowerCase(), head;
      if (!q) {
        results = PICKS.map(function (k) { return companies.filter(function (c) { return c.code === k; })[0]; }).filter(Boolean);
        head = "Armchair Picks";
      } else {
        results = companies.map(function (c) { return { c: c, s: score(c, q, qc) }; }).filter(function (x) { return x.s > 0; })
          .sort(function (a, b) { return b.s - a.s || b.c.count - a.c.count || a.c.name.localeCompare(b.c.name); })
          .slice(0, MAX).map(function (x) { return x.c; });
        head = "Companies";
      }
      if (!results.length) {
        list.innerHTML = q ? '<li class="aa-ns-empty">No company matches "' + esc(raw) + '". Try the ASX code.</li>' : "";
        if (!q) { close(); return; }
      } else {
        list.innerHTML = '<li class="aa-ns-head" role="presentation">' + head + "</li>" + results.map(function (c, i) {
          var meta = c.count ? c.count + (c.count === 1 ? " article" : " articles") : "";
          return '<li role="option"><a class="aa-ns-opt" href="' + esc(c.url) + '" data-i="' + i + '"><span class="aa-ns-code' + (c.code ? "" : " is-pvt") + '">' + esc(c.code || "Unlisted") + '</span><span class="aa-ns-name">' + highlight(c.name, q) + '</span><span class="aa-ns-meta">' + meta + "</span></a></li>";
        }).join("");
      }
      place();
      list.classList.add("is-open"); input.setAttribute("aria-expanded", "true"); active = -1;
      if (q && results.length) setActive(0);
    }
    list.addEventListener("mousedown", function (e) { e.preventDefault(); });
    list.addEventListener("mousemove", function (e) { var a = e.target.closest(".aa-ns-opt"); if (a) setActive(+a.getAttribute("data-i")); });
    input.addEventListener("input", render);
    input.addEventListener("focus", render);
    input.addEventListener("blur", function () { setTimeout(close, 150); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); if (!list.classList.contains("is-open")) render(); setActive(active + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
      else if (e.key === "Enter") { e.preventDefault(); go(results[active > -1 ? active : 0]); }
      else if (e.key === "Escape") { close(); input.blur(); }
    });
    if (mode !== "mobile") {
      window.addEventListener("resize", function () { if (list.classList.contains("is-open")) place(); });
      window.addEventListener("scroll", function () { if (list.classList.contains("is-open")) place(); }, { passive: true });
    }
  }

  // beehiiv's own search item: a role=presentation element whose label is "Search"
  function nativeSearch(scope, screen) {
    var els = scope.querySelectorAll('[screen="' + screen + '"][role="presentation"]');
    for (var i = 0; i < els.length; i++) {
      var s = els[i].querySelector("span");
      if (s && s.textContent.trim() === "Search") return els[i];
    }
    return null;
  }

  function mountDesktop() {
    var nav = document.querySelector('nav[screen="desktop"]');
    if (!nav || nav.querySelector(".aa-ns")) return !!nav;
    var mid = nav.querySelector(".justify-center");
    if (!mid) return false;
    var nat = nativeSearch(nav, "desktop");
    if (nat) (nat.parentElement || nat).classList.add("aa-ns-hide");
    mid.style.overflow = "visible";
    mid.style.minWidth = "280px";
    mid.appendChild(makeBox("desktop"));
    return true;
  }

  function mountMobile() {
    // the burger menu renders its items only while open, so check whenever the DOM changes
    var nat = nativeSearch(document, "mobile");
    if (!nat || nat.closest("nav")) return;
    var holder = nat.parentElement || nat;
    if (holder.previousElementSibling && holder.previousElementSibling.classList.contains("aa-ns")) return;
    holder.classList.add("aa-ns-hide");
    var box = makeBox("mobile");
    holder.parentNode.insertBefore(box, holder);
    box.style.width = "100%";
  }

  // mobile: a search icon in the top bar (next to the menu), opening the company search under the bar
  var panel = null;
  function mountMobileIcon() {
    var nav = document.querySelector('nav[screen="mobile"]');
    if (!nav || nav.querySelector(".aa-ns-btn")) return !!nav;
    var burger = nav.querySelector('button[aria-label="Menu"]');
    if (!burger) return false;
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "aa-ns-btn"; btn.setAttribute("aria-label", "Search companies"); btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = ICON;
    var wrap = burger.parentElement;
    wrap.style.display = "flex"; wrap.style.alignItems = "center"; wrap.style.justifyContent = "flex-end";
    wrap.insertBefore(btn, burger);
    if (!panel) {
      panel = document.createElement("div");
      panel.className = "aa-ns-panel";
      panel.appendChild(makeBox("mobile"));
      document.body.appendChild(panel);
      document.addEventListener("click", function (e) {
        if (panel.classList.contains("is-open") && !panel.contains(e.target) && !e.target.closest(".aa-ns-btn")) toggle(false);
      });
      panel.querySelector(".aa-ns-input").addEventListener("keydown", function (e) { if (e.key === "Escape") toggle(false); });
    }
    function toggle(open) {
      var n = document.querySelector('nav[screen="mobile"]');
      if (open) panel.style.top = Math.max(0, n ? n.getBoundingClientRect().bottom : 0) + "px";
      panel.classList.toggle("is-open", open);
      document.querySelectorAll(".aa-ns-btn").forEach(function (b) { b.setAttribute("aria-expanded", open ? "true" : "false"); });
      if (open) panel.querySelector(".aa-ns-input").focus();
    }
    btn.addEventListener("click", function () { toggle(!panel.classList.contains("is-open")); });
    window.addEventListener("scroll", function () {
      if (!panel.classList.contains("is-open")) return;
      var n = document.querySelector('nav[screen="mobile"]');
      if (n) panel.style.top = Math.max(0, n.getBoundingClientRect().bottom) + "px";
    }, { passive: true });
    return true;
  }

  // post pages: link the first "(ASX: CODE)" mention of each company to its company page
  function linkTickers() {
    if (!/^\/p\//.test(location.pathname)) return;
    var root = document.getElementById("content-blocks");
    if (!root) { if ((linkTickers.n = (linkTickers.n || 0) + 1) < 40) setTimeout(linkTickers, 250); return; }
    var byCode = {};
    companies.forEach(function (c) { if (c.code) byCode[c.code] = c; });
    var done = {}, re = /ASX:\s*([A-Z0-9]{2,4})\b/g, nodes = [];
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { return /ASX:/.test(n.nodeValue) && !n.parentElement.closest("a,script,style") ? 1 : 3; }
    });
    while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(function (n) {
      var text = n.nodeValue, frag = document.createDocumentFragment(), last = 0, m, hit = false;
      re.lastIndex = 0;
      while ((m = re.exec(text))) {
        var c = byCode[m[1]];
        if (!c || done[m[1]]) continue;
        done[m[1]] = hit = true;
        frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        var a = document.createElement("a");
        a.href = c.url; a.className = "aa-tk"; a.textContent = m[0]; a.title = c.name + " on The Armchair Analyst";
        frag.appendChild(a);
        last = m.index + m[0].length;
      }
      if (!hit) return;
      frag.appendChild(document.createTextNode(text.slice(last)));
      n.parentNode.replaceChild(frag, n);
    });
  }

  // company pages also get the header (company-header.js in this repo)
  function loadCompanyHeader() {
    if (!/^\/t\/[^/]+/.test(location.pathname) || window.__aaHeaderLoad) return;
    window.__aaHeaderLoad = 1;
    var U = "https://raw.githubusercontent.com/TheArmchairAnalyst/armchair-pulse/main/company-header.js";
    var B = "https://cdn.jsdelivr.net/gh/TheArmchairAnalyst/armchair-pulse@main/company-header.js";
    fetch(U).then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (t) { var s = document.createElement("script"); s.textContent = t; document.head.appendChild(s); })
      .catch(function () { var s = document.createElement("script"); s.src = B; document.head.appendChild(s); });
  }

  function start() {
    loadCompanyHeader();
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    load();
    var tries = 0;
    (function retry() { if (!mountDesktop() && ++tries < 40) setTimeout(retry, 250); })();
    mountMobile(); mountMobileIcon();
    new MutationObserver(function () { mountMobile(); mountDesktop(); mountMobileIcon(); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
