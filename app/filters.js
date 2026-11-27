// filters.js — pure filter and sort logic for the deal list.
// No DOM access: main.js passes state in and gets a sorted array back.

(function (global) {
  "use strict";

  function pctOff(deal) {
    return 1 - deal.sale / deal.was;
  }

  var SIGNAL_RANK = { "new-low": 0, strong: 1, modest: 2, routine: 3 };

  function applyFilters(deals, state) {
    var q = (state.q || "").trim().toLowerCase();
    var out = deals.filter(function (d) {
      if (state.category && state.category !== "all" && d.category !== state.category) return false;
      if (state.store && state.store !== "all" && d.store !== state.store) return false;
      if (state.minOff && pctOff(d) * 100 < state.minOff) return false;
      if (state.signal && state.signal !== "all" && d.signal !== state.signal) return false;
      if (q) {
        // Multi-word search: every word must appear somewhere in the
        // name, store or category, in any order ("pro airpods" works).
        var words = q.split(/\s+/);
        var hay = (d.name + " " + d.store + " " + d.category).toLowerCase();
        for (var i = 0; i < words.length; i++) {
          if (hay.indexOf(words[i]) === -1) return false;
        }
      }
      return true;
    });
    return sortDeals(out, state.sort || "best");
  }

  function sortDeals(list, sort) {
    var arr = list.slice();
    if (sort === "discount") {
      arr.sort(function (a, b) { return pctOff(b) - pctOff(a) || a.sale - b.sale; });
    } else if (sort === "price-asc") {
      arr.sort(function (a, b) { return a.sale - b.sale || pctOff(b) - pctOff(a); });
    } else if (sort === "price-desc") {
      arr.sort(function (a, b) { return b.sale - a.sale || pctOff(b) - pctOff(a); });
    } else if (sort === "savings") {
      arr.sort(function (a, b) { return (b.was - b.sale) - (a.was - a.sale); });
    } else {
      // "best": best-deal signal first, then biggest discount, then lowest price.
      arr.sort(function (a, b) {
        var r = SIGNAL_RANK[a.signal] - SIGNAL_RANK[b.signal];
        if (r !== 0) return r;
        var p = pctOff(b) - pctOff(a);
        if (p !== 0) return p;
        return a.sale - b.sale;
      });
    }
    return arr;
  }

  function categories(deals) {
    var seen = {};
    var out = [];
    deals.forEach(function (d) {
      if (!seen[d.category]) { seen[d.category] = true; out.push(d.category); }
    });
    return out.sort();
  }

  function stores(deals) {
    var seen = {};
    var out = [];
    deals.forEach(function (d) {
      if (!seen[d.store]) { seen[d.store] = true; out.push(d.store); }
    });
    return out.sort();
  }

  function stats(deals) {
    var total = deals.length;
    var storesSeen = {};
    var catsSeen = {};
    var best = null;
    deals.forEach(function (d) {
      storesSeen[d.store] = true;
      catsSeen[d.category] = true;
      if (!best || pctOff(d) > pctOff(best)) best = d;
    });
    return {
      total: total,
      storeCount: Object.keys(storesSeen).length,
      categoryCount: Object.keys(catsSeen).length,
      bestPct: best ? Math.round(pctOff(best) * 100) : 0
    };
  }

  global.FROST_FILTERS = {
    applyFilters: applyFilters,
    sortDeals: sortDeals,
    categories: categories,
    stores: stores,
    stats: stats
  };
})(window);
