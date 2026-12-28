/* The Armchair Analyst: Events page.
 * Loaded by the "Events (loader)" embed on /events. Builds the list from events.json,
 * grouped by month, right where the embed sits. Past events drop off by themselves.
 * To add an event, add a line to events.json (start, end, name, org, city, type, url, blurb, key).
 */
(function () {
  var w = window, d = document;
  if (w.__aaEvents) return; w.__aaEvents = 1;
  var RAW = "https://raw.githubusercontent.com/TheArmchairAnalyst/armchair-pulse/main/";
  var CDN = "https://cdn.jsdelivr.net/gh/TheArmchairAnalyst/armchair-pulse@main/";
  var SERIF = "'PP Right Serif',Georgia,serif";
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function getJSON(f) {
    return w.fetch(RAW + f).then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .catch(function () { return w.fetch(CDN + f).then(function (r) { return r.json(); }); });
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function day(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }

  var css =
    ".aa-ev{width:100%;max-width:960px;margin:0 auto;text-align:left;font-family:Inter,system-ui,sans-serif;color:#1A1A1A}" +
    ".aa-ev h1{margin:0;font-family:" + SERIF + ";font-weight:500;font-size:52px;line-height:1.05;letter-spacing:-0.03em}" +
    ".aa-ev .ev-sub{margin:10px 0 0;font-size:17px;line-height:1.5;color:#1A1A1AB3;max-width:640px}" +
    ".aa-ev .ev-filters{display:flex;flex-wrap:wrap;gap:8px;margin:28px 0 8px}" +
    ".aa-ev .ev-f{border:1px solid #BCD4D6;background:#fff;color:#1A1A1A;border-radius:999px;padding:7px 14px;font:500 14px Inter,system-ui,sans-serif;cursor:pointer}" +
    ".aa-ev .ev-f.on{background:#518394;border-color:#518394;color:#fff}" +
    ".aa-ev h2{margin:36px 0 12px;font-family:" + SERIF + ";font-weight:500;font-size:30px;letter-spacing:-0.02em}" +
    ".aa-ev .ev-card{display:flex;gap:18px;align-items:flex-start;background:#fff;border:1px solid #BCD4D6;border-radius:12px;padding:16px 18px;margin:0 0 12px;color:#1A1A1A!important;text-decoration:none!important;transition:border-color .15s,box-shadow .15s}" +
    ".aa-ev .ev-card:hover{border-color:#518394;box-shadow:0 6px 18px rgba(26,26,26,.08)}" +
    ".aa-ev .ev-card.key{border-color:#E0D7BA;background:#FBF9F2}" +
    ".aa-ev .ev-date{flex:0 0 64px;text-align:center;border-right:1px solid #BCD4D6;padding-right:16px}" +
    ".aa-ev .ev-d{font-family:" + SERIF + ";font-size:30px;line-height:1;letter-spacing:-0.02em}" +
    ".aa-ev .ev-m{font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#518394;margin-top:4px}" +
    ".aa-ev .ev-body{flex:1;min-width:0}" +
    ".aa-ev .ev-top{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 6px}" +
    ".aa-ev .ev-type{border:1px solid #BCD4D6;color:#518394;font-size:11px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;border-radius:5px;padding:3px 8px}" +
    ".aa-ev .ev-key{background:#EDE6CE;color:#1A1A1A;font-size:11px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;border-radius:5px;padding:3px 8px}" +
    ".aa-ev .ev-name{font-family:" + SERIF + ";font-size:22px;line-height:1.2;letter-spacing:-0.01em}" +
    ".aa-ev .ev-meta{font-size:14px;color:#1A1A1A99;margin-top:4px}" +
    ".aa-ev .ev-blurb{font-size:15px;line-height:1.45;color:#1A1A1AB3;margin-top:6px}" +
    ".aa-ev .ev-go{font-size:14px;font-weight:600;color:#518394;margin-top:8px}" +
    ".aa-ev .ev-d.tbc{font-size:17px;letter-spacing:0.04em}.aa-ev div.ev-card{cursor:default}.aa-ev .ev-foot{margin:28px 0 0;font-size:14px;color:#1A1A1A99}" +
    "@media (max-width:640px){.aa-ev h1{font-size:40px}.aa-ev .ev-date{flex-basis:48px;padding-right:12px}.aa-ev .ev-d{font-size:24px}.aa-ev .ev-name{font-size:19px}}";

  function when(e) {
    var a = day(e.start), b = e.end ? day(e.end) : a;
    if (+a === +b) return a.getDate() + " " + MON[a.getMonth()];
    if (a.getMonth() === b.getMonth()) return a.getDate() + "–" + b.getDate() + " " + MON[a.getMonth()];
    return a.getDate() + " " + MON[a.getMonth()] + " – " + b.getDate() + " " + MON[b.getMonth()];
  }

  function card(e) {
    var a = day(e.start);
    var tag = e.url ? "a" : "div";
    return '<' + tag + ' class="ev-card' + (e.key ? " key" : "") + '" data-type="' + esc(e.type) + '"' + (e.url ? ' href="' + esc(e.url) + '" target="_blank" rel="noopener"' : "") + '>' +
      '<div class="ev-date"><div class="ev-d' + (e.tbc ? " tbc" : "") + '">' + (e.tbc ? "TBC" : a.getDate()) + '</div><div class="ev-m">' + MON[a.getMonth()] + "</div></div>" +
      '<div class="ev-body"><div class="ev-top">' + (e.key ? '<span class="ev-key">Don\'t miss</span>' : "") +
      '<span class="ev-type">' + esc(e.type) + "</span></div>" +
      '<div class="ev-name">' + esc(e.name) + "</div>" +
      '<div class="ev-meta">' + esc(e.tbc ? "Date TBC" + (e.last ? " (last held " + e.last + ")" : "") : when(e)) + " · " + esc(e.city) + (e.org ? " · " + esc(e.org) : "") + "</div>" +
      (e.blurb ? '<div class="ev-blurb">' + esc(e.blurb) + "</div>" : "") +
      (e.url ? '<div class="ev-go">Event details →</div>' : "") + "</div></" + tag + ">";
  }

  function render(list, box) {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var up = list.filter(function (e) { return day(e.end || e.start) >= today; })
      .sort(function (x, y) { return day(x.start) - day(y.start); });
    var types = [];
    up.forEach(function (e) { if (types.indexOf(e.type) < 0) types.push(e.type); });
    var html = '<h1>Events</h1><p class="ev-sub">The healthcare and biotech events worth your time in Australia and abroad, from investor forums to industry conferences.</p>' +
      '<div class="ev-filters"><button class="ev-f on" data-f="">All</button>' +
      types.map(function (t) { return '<button class="ev-f" data-f="' + esc(t) + '">' + esc(t) + "</button>"; }).join("") + "</div><div class=\"ev-list\">";
    var cur = "";
    up.forEach(function (e) {
      var a = day(e.start), k = a.getFullYear() + "-" + a.getMonth();
      if (k !== cur) { cur = k; html += '<h2 data-m="' + k + '">' + MONTH[a.getMonth()] + " " + a.getFullYear() + "</h2>"; }
      html += card(e);
    });
    html += '</div><p class="ev-foot">Know an event that should be here? Reply to any newsletter and let me know.</p>';
    box.innerHTML = html;
    box.querySelectorAll(".ev-f").forEach(function (b) {
      b.addEventListener("click", function () {
        var f = b.getAttribute("data-f");
        box.querySelectorAll(".ev-f").forEach(function (x) { x.classList.toggle("on", x === b); });
        box.querySelectorAll(".ev-card").forEach(function (c) { c.style.display = !f || c.getAttribute("data-type") === f ? "" : "none"; });
        box.querySelectorAll("h2[data-m]").forEach(function (h) {
          var n = h.nextElementSibling, show = false;
          while (n && n.tagName !== "H2") { if (n.style.display !== "none") show = true; n = n.nextElementSibling; }
          h.style.display = show ? "" : "none";
        });
      });
    });
  }

  function host() {
    var f = w.__aaEvFrame;
    if (!(f && f.isConnected)) {
      var fr = d.querySelectorAll("iframe"); f = null;
      for (var i = 0; i < fr.length; i++) if ((fr[i].srcdoc || "").indexOf("__aaEvLoad") > -1) { f = fr[i]; break; }
    }
    var box = d.createElement("div"); box.className = "aa-ev";
    if (f) {
      var b = f;
      while (b.parentElement && b.parentElement.children.length === 1 && b.parentElement.tagName !== "SECTION") b = b.parentElement;
      b.parentElement.insertBefore(box, b.nextSibling);
    } else {
      var m = d.getElementById("aa-events") || d.querySelector("main") || d.body;
      m.appendChild(box);
    }
    return box;
  }

  var st = d.createElement("style"); st.textContent = css; d.head.appendChild(st);
  getJSON("events.json").then(function (j) { render(j.events || [], host()); }).catch(function () {});
})();
