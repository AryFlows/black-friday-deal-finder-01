// filters.js — pure filter, sort and aggregate logic for the deal list.
// No DOM access: main.js passes state in and gets sorted arrays and
// computed numbers back. Everything here derives from the deal data, so
// the hero panels can never drift from the list below.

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

  // Category counts for the browse pills, biggest first (ties: A–Z).
  function categoryCounts(deals) {
    var counts = {};
    deals.forEach(function (d) {
      counts[d.category] = (counts[d.category] || 0) + 1;
    });
    return Object.keys(counts)
      .map(function (c) { return { category: c, count: counts[c] }; })
      .sort(function (a, b) {
        return b.count - a.count || (a.category < b.category ? -1 : 1);
      });
  }

  // Headline numbers for the masthead stats line. Money totals skip the
  // per-month streaming deals (their savings are monthly, not one-off),
  // so the dollar figure is money a shopper actually keeps once.
  function stats(deals) {
    var total = deals.length;
    var storesSeen = {};
    var catsSeen = {};
    var best = null;
    var totalSavings = 0;
    var monthlySavings = 0;
    var newLowCount = 0;
    deals.forEach(function (d) {
      storesSeen[d.store] = true;
      catsSeen[d.category] = true;
      if (!best || pctOff(d) > pctOff(best)) best = d;
      if (d.unit) {
        monthlySavings += d.was - d.sale;
      } else {
        totalSavings += d.was - d.sale;
      }
      if (d.signal === "new-low") newLowCount++;
    });
    return {
      total: total,
      storeCount: Object.keys(storesSeen).length,
      categoryCount: Object.keys(catsSeen).length,
      bestPct: best ? Math.round(pctOff(best) * 100) : 0,
      totalSavings: Math.round(totalSavings * 100) / 100,
      monthlySavings: Math.round(monthlySavings * 100) / 100,
      newLowCount: newLowCount
    };
  }

  // The n deals that save the most dollars (one-off deals only — a
  // $350 vacuum beats a $8/mo subscription on this ranking).
  function topSavings(deals, n) {
    return deals
      .filter(function (d) { return !d.unit; })
      .slice()
      .sort(function (a, b) { return (b.was - b.sale) - (a.was - a.sale) || pctOff(b) - pctOff(a); })
      .slice(0, n);
  }

  // Products listed at two stores, each pair sorted cheapest first.
  // Feeds the "same product, cheaper somewhere else" strip.
  function comparePairs(deals) {
    var groups = {};
    var order = [];
    deals.forEach(function (d) {
      if (!d.compare) return;
      if (!groups[d.compare]) { groups[d.compare] = []; order.push(d.compare); }
      groups[d.compare].push(d);
    });
    return order.map(function (key) {
      var list = groups[key].slice().sort(function (a, b) { return a.sale - b.sale; });
      return { name: list[0].name, deals: list };
    });
  }

  global.FROST_FILTERS = {
    applyFilters: applyFilters,
    sortDeals: sortDeals,
    categories: categories,
    stores: stores,
    categoryCounts: categoryCounts,
    stats: stats,
    topSavings: topSavings,
    comparePairs: comparePairs
  };
})(window);
