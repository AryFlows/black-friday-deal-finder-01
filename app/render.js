// render.js — turns deal objects into HTML: grid cards, the "biggest
// savings" hero cards, the cross-store comparison strip, and the detail
// panel. Pure string building; no network, no DOM writes here. main.js
// owns the DOM.

(function (global) {
  "use strict";

  var SIGNAL_LABEL = {
    "new-low": "NEW LOW",
    strong: "STRONG PRICE",
    routine: "ROUTINE SALE",
    modest: "MODEST CUT"
  };

  // One original line-art glyph per category (simple geometric SVG).
  var ICONS = {
    "TVs": '<rect x="4" y="6" width="40" height="26" rx="3"/><line x1="18" y1="36" x2="30" y2="36"/><line x1="24" y1="32" x2="24" y2="36"/>',
    "Laptops": '<rect x="7" y="8" width="34" height="22" rx="2"/><line x1="3" y1="36" x2="45" y2="36"/><line x1="7" y1="30" x2="41" y2="30"/>',
    "Audio": '<path d="M10 30v-8a14 14 0 0 1 28 0v8"/><rect x="7" y="26" width="8" height="14" rx="3"/><rect x="33" y="26" width="8" height="14" rx="3"/>',
    "Wearables": '<rect x="17" y="14" width="14" height="20" rx="4"/><line x1="20" y1="8" x2="28" y2="8"/><line x1="20" y1="40" x2="28" y2="40"/><line x1="24" y1="22" x2="24" y2="27"/>',
    "Tablets & e-readers": '<rect x="11" y="5" width="26" height="38" rx="3"/><line x1="20" y1="38" x2="28" y2="38"/>',
    "Smart home": '<path d="M8 26 24 10l16 16"/><path d="M12 24v14h24V24"/><rect x="20" y="28" width="8" height="10"/>',
    "Gaming": '<rect x="5" y="14" width="38" height="20" rx="10"/><path d="M13 21h8M17 17v8"/><circle cx="31" cy="21" r="2"/><circle cx="36" cy="27" r="2"/>',
    "Home": '<path d="M24 6l14 12H10z"/><rect x="12" y="18" width="24" height="18" rx="2"/><circle cx="24" cy="27" r="4"/>',
    "Kitchen": '<path d="M10 16h28v6a10 10 0 0 1-10 10h-8a10 10 0 0 1-10-10z"/><line x1="18" y1="16" x2="18" y2="10"/><line x1="30" y1="16" x2="30" y2="10"/>',
    "PC parts": '<rect x="11" y="11" width="26" height="26" rx="2"/><rect x="19" y="19" width="10" height="10"/><path d="M17 11V5M24 11V5M31 11V5M17 43v-6M24 43v-6M31 43v-6M11 17H5M11 24H5M11 31H5M43 17h-6M43 24h-6M43 31h-6"/>',
    "Accessories": '<circle cx="24" cy="24" r="10"/><circle cx="24" cy="24" r="3"/><line x1="31" y1="31" x2="40" y2="40"/>',
    "Streaming": '<rect x="6" y="8" width="36" height="28" rx="4"/><path d="M20 16l12 8-12 8z"/>'
  };

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function money(n, unit) {
    var v = Number(n);
    var s = "$" + (v % 1 === 0 ? String(v) : v.toFixed(2));
    return unit ? s + unit : s;
  }

  function pctOff(deal) {
    return Math.round((1 - deal.sale / deal.was) * 100);
  }

  function saveAmount(deal) {
    return deal.was - deal.sale;
  }

  function checkedShort(deal) {
    // "2026-11-27T07:10:00Z" -> "27 Nov 2026, 07:10 UTC"
    var d = new Date(deal.checked);
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var hh = String(d.getUTCHours()).padStart(2, "0");
    var mm = String(d.getUTCMinutes()).padStart(2, "0");
    return d.getUTCDate() + " " + months[d.getUTCMonth()] + " " + d.getUTCFullYear() + ", " + hh + ":" + mm + " UTC";
  }

  function iconFor(category, size) {
    var body = ICONS[category] || ICONS["Accessories"];
    var px = size || 40;
    return '<svg viewBox="0 0 48 48" width="' + px + '" height="' + px + '" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + "</svg>";
  }

  function signalBadge(deal) {
    return '<span class="sig sig-' + deal.signal + '">' + SIGNAL_LABEL[deal.signal] + "</span>";
  }

  // Grid card. The art band now leads with the discount in huge type —
  // a shopper scanning the grid reads the deal before the product name.
  function cardHTML(deal) {
    var pct = pctOff(deal);
    return (
      '<article class="card" data-id="' + deal.id + '">' +
      '<div class="art art-' + deal.signal + '" role="img" aria-label="' + esc(deal.category) + ' deal, ' + pct + '% off">' +
      iconFor(deal.category, 40) + '<span class="pct">−' + pct + "%</span></div>" +
      '<div class="card-body">' +
      '<div class="chips"><span class="chip store">' + esc(deal.store) + '</span>' +
      '<span class="chip cat">' + esc(deal.category) + "</span>" +
      '<span class="chip off">−' + pct + "%</span></div>" +
      '<h3 class="title">' + esc(deal.name) + "</h3>" +
      '<p class="prices"><span class="sale">' + money(deal.sale, deal.unit) + '</span> ' +
      '<span class="was">' + money(deal.was, deal.unit) + "</span> " +
      '<span class="save">save ' + money(saveAmount(deal), deal.unit) + "</span></p>" +
      "<p>" + signalBadge(deal) + "</p>" +
      '<p class="evidence">' + esc(deal.evidence) + "</p>" +
      '<p class="checked">Checked ' + checkedShort(deal) + "<br>Source: " + esc(deal.source) + "</p>" +
      '<div class="card-actions">' +
      '<a class="btn store-link" href="' + esc(deal.url) + '" target="_blank" rel="noopener">View at ' + esc(deal.store) + " →</a>" +
      '<button class="btn ghost detail-btn" type="button" data-detail="' + deal.id + '">Details</button>' +
      "</div></div></article>"
    );
  }

  // Hero card for one of the biggest-saving deals. Rank is 1-based.
  function topDealHTML(deal, rank) {
    var pct = pctOff(deal);
    return (
      '<article class="top-card">' +
      '<span class="rank">#' + rank + " BEST SAVE</span>" +
      '<h3>' + esc(deal.name) + "</h3>" +
      '<div class="store-row"><span class="chip store">' + esc(deal.store) + '</span>' +
      '<span class="chip cat">' + esc(deal.category) + "</span>" +
      '<span class="chip off">−' + pct + "%</span></div>" +
      '<p class="prices"><span class="sale">' + money(deal.sale, deal.unit) + '</span> ' +
      '<span class="was">' + money(deal.was, deal.unit) + "</span></p>" +
      '<p class="save-line">Save ' + money(saveAmount(deal), deal.unit) + " · " + pct + "% off</p>" +
      "<p>" + signalBadge(deal) + "</p>" +
      '<a class="btn store-link" href="' + esc(deal.url) + '" target="_blank" rel="noopener">View at ' + esc(deal.store) + " →</a>" +
      "</article>"
    );
  }

  // One "same product, two stores" comparison card. `pair` carries the
  // product name and its listings sorted cheapest first.
  function beatHTML(pair) {
    var winner = pair.deals[0];
    var rows = pair.deals
      .map(function (d, i) {
        var tag = i === 0 ? ' <span class="win-tag">CHEAPEST</span>' : "";
        return (
          '<div class="beat-row' + (i === 0 ? " winner" : "") + '"><span>' + esc(d.store) + tag + "</span>" +
          '<span class="beat-price">' + money(d.sale, d.unit) + "</span></div>"
        );
      })
      .join("");
    var verdict = pair.deals.length > 1
      ? esc(winner.store) + " wins by " + money(pair.deals[1].sale - winner.sale, winner.unit) + " — same product, same specs."
      : esc(winner.store) + " has the only listing found.";
    return (
      '<article class="beat-card"><h3>' + esc(pair.name) + "</h3>" + rows +
      '<p class="beat-verdict">' + verdict + "</p></article>"
    );
  }

  function detailHTML(deal, others) {
    var pct = pctOff(deal);
    var rows = others
      .map(function (o) {
        var cheaper = o.sale < deal.sale;
        return (
          "<tr><td>" + esc(o.store) + "</td><td>" + money(o.sale, o.unit) + "</td>" +
          "<td>" + (cheaper ? "cheaper by " + money(deal.sale - o.sale, o.unit) : "more than this listing") + "</td>" +
          '<td><a href="' + esc(o.url) + '" target="_blank" rel="noopener">Open →</a></td></tr>'
        );
      })
      .join("");
    var compareBlock = others.length
      ? "<h4>Same product at another store</h4>" +
        '<table class="compare"><thead><tr><th>Store</th><th>Price</th><th>Vs this listing</th><th>Link</th></tr></thead><tbody>' + rows + "</tbody></table>"
      : "";
    // Name the cheapest listing outright so the reader never has to do
    // the subtraction themselves.
    var cheapest = deal;
    others.forEach(function (o) { if (o.sale < cheapest.sale) cheapest = o; });
    var cheapestLine = cheapest.id !== deal.id
      ? '<p class="evidence"><strong>Cheapest at ' + esc(cheapest.store) + " — " + money(cheapest.sale, cheapest.unit) + ".</strong></p>"
      : '<p class="evidence"><strong>This is the cheapest listing found.</strong></p>';
    return (
      "<h2>" + esc(deal.name) + "</h2>" +
      '<p class="detail-meta"><span class="chip store">' + esc(deal.store) + '</span> ' +
      '<span class="chip cat">' + esc(deal.category) + "</span> " + signalBadge(deal) + "</p>" +
      '<p class="prices big"><span class="sale">' + money(deal.sale, deal.unit) + '</span> ' +
      '<span class="was">' + money(deal.was, deal.unit) + "</span> " +
      '<span class="chip off">−' + pct + "% off</span> " +
      '<span class="save">you save ' + money(saveAmount(deal), deal.unit) + "</span></p>" +
      '<p class="evidence">' + esc(deal.evidence) + "</p>" +
      (others.length ? cheapestLine : "") +
      '<p class="checked">Price checked ' + checkedShort(deal) + ".<br>Where read: " + esc(deal.source) + ".</p>" +
      compareBlock +
      '<p class="note">Prices change through the day. Open the store listing and confirm the price before buying.</p>' +
      '<p><a class="btn store-link" href="' + esc(deal.url) + '" target="_blank" rel="noopener">View at ' + esc(deal.store) + " →</a> " +
      '<button class="btn ghost" type="button" id="detail-close">Close</button></p>'
    );
  }

  global.FROST_RENDER = {
    esc: esc,
    money: money,
    pctOff: pctOff,
    saveAmount: saveAmount,
    checkedShort: checkedShort,
    cardHTML: cardHTML,
    topDealHTML: topDealHTML,
    beatHTML: beatHTML,
    detailHTML: detailHTML
  };
})(window);
