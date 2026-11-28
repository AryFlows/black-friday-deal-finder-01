// main.js — wires the page: hero panels, category pills, toolbar state,
// grid rendering, detail panel. Reads window.FROST_DEALS (deals.js),
// FROST_RENDER (render.js), FROST_FILTERS (filters.js). No network
// calls anywhere.

(function () {
  "use strict";

  var deals = window.FROST_DEALS || [];
  var render = window.FROST_RENDER;
  var filters = window.FROST_FILTERS;

  var state = {
    q: "",
    category: "all",
    store: "all",
    minOff: 0,
    signal: "all",
    sort: "best"
  };

  var grid = document.getElementById("grid");
  var countEl = document.getElementById("result-count");
  var detailEl = document.getElementById("detail");
  var detailBody = document.getElementById("detail-body");
  var pillsEl = document.getElementById("cat-pills");
  var topEl = document.getElementById("top-deals");
  var beatsEl = document.getElementById("beats");

  function fillSelect(el, values, label) {
    el.innerHTML = "";
    var all = document.createElement("option");
    all.value = "all";
    all.textContent = label;
    el.appendChild(all);
    values.forEach(function (v) {
      var o = document.createElement("option");
      o.value = v;
      o.textContent = v;
      el.appendChild(o);
    });
  }

  function wholeDollars(n) {
    return "$" + Math.round(n).toLocaleString("en-US");
  }

  // Hero: the four deals that save the most dollars, ranked.
  function renderTop() {
    if (!topEl) return;
    var top = filters.topSavings(deals, 4);
    topEl.innerHTML = top
      .map(function (d, i) { return render.topDealHTML(d, i + 1); })
      .join("");
  }

  // Cross-store strip: each product listed at two stores, cheapest first.
  function renderBeats() {
    if (!beatsEl) return;
    beatsEl.innerHTML = filters.comparePairs(deals)
      .map(function (pair) { return render.beatHTML(pair); })
      .join("");
  }

  // Category pills with counts. Clicking one filters the grid and keeps
  // the category <select> in sync, so the two controls never disagree.
  function renderPills() {
    if (!pillsEl) return;
    var counts = filters.categoryCounts(deals);
    var html = '<button class="pill" type="button" data-cat="all" aria-pressed="true">All <span class="n">' + deals.length + "</span></button>";
    html += counts
      .map(function (c) {
        return '<button class="pill" type="button" data-cat="' + render.esc(c.category) + '" aria-pressed="false">' +
          render.esc(c.category) + ' <span class="n">' + c.count + "</span></button>";
      })
      .join("");
    pillsEl.innerHTML = html;
  }

  function syncPills() {
    if (!pillsEl) return;
    var buttons = pillsEl.querySelectorAll(".pill");
    buttons.forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-cat") === state.category ? "true" : "false");
    });
  }

  function renderGrid() {
    var list = filters.applyFilters(deals, state);
    grid.innerHTML = list.map(render.cardHTML).join("");
    countEl.textContent =
      list.length + " of " + deals.length + " deals" +
      (list.length === 0 ? " — try clearing a filter" : "");
  }

  function openDetail(id) {
    var deal = null;
    deals.forEach(function (d) { if (d.id === id) deal = d; });
    if (!deal) return;
    var others = deal.compare
      ? deals.filter(function (d) { return d.compare === deal.compare && d.id !== deal.id; })
      : [];
    detailBody.innerHTML = render.detailHTML(deal, others);
    detailEl.hidden = false;
    detailEl.scrollIntoView({ behavior: "smooth", block: "start" });
    var close = document.getElementById("detail-close");
    if (close) close.addEventListener("click", closeDetail);
  }

  function closeDetail() {
    detailEl.hidden = true;
    detailBody.innerHTML = "";
  }

  function bind(id, event, fn) {
    var el = document.getElementById(id);
    if (el) el.addEventListener(event, fn);
  }

  function init() {
    // Toolbar options come from the data itself, so they can never drift.
    fillSelect(document.getElementById("f-category"), filters.categories(deals), "All categories");
    fillSelect(document.getElementById("f-store"), filters.stores(deals), "All stores");

    bind("f-search", "input", function (e) { state.q = e.target.value; renderGrid(); });
    bind("f-category", "change", function (e) { state.category = e.target.value; syncPills(); renderGrid(); });
    bind("f-store", "change", function (e) { state.store = e.target.value; renderGrid(); });
    bind("f-minoff", "change", function (e) { state.minOff = Number(e.target.value) || 0; renderGrid(); });
    bind("f-signal", "change", function (e) { state.signal = e.target.value; renderGrid(); });
    bind("f-sort", "change", function (e) { state.sort = e.target.value; renderGrid(); });
    bind("clear-filters", "click", function () {
      state.q = "";
      state.category = "all";
      state.store = "all";
      state.minOff = 0;
      state.signal = "all";
      state.sort = "best";
      document.getElementById("f-search").value = "";
      document.getElementById("f-category").value = "all";
      document.getElementById("f-store").value = "all";
      document.getElementById("f-minoff").value = "0";
      document.getElementById("f-signal").value = "all";
      document.getElementById("f-sort").value = "best";
      syncPills();
      renderGrid();
    });

    // One delegated click handler for every Details button in the grid.
    grid.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-detail]");
      if (btn) openDetail(btn.getAttribute("data-detail"));
    });

    // One delegated click handler for the category pills.
    if (pillsEl) {
      pillsEl.addEventListener("click", function (e) {
        var pill = e.target.closest("[data-cat]");
        if (!pill) return;
        state.category = pill.getAttribute("data-cat");
        document.getElementById("f-category").value = state.category;
        syncPills();
        renderGrid();
      });
    }

    // Press "/" anywhere (outside a text field) to jump to search.
    document.addEventListener("keydown", function (e) {
      var tag = (e.target && e.target.tagName) || "";
      if (e.key === "/" && tag !== "INPUT" && tag !== "SELECT" && tag !== "TEXTAREA") {
        e.preventDefault();
        document.getElementById("f-search").focus();
      }
    });

    // Deep link: #deal-d05 opens that deal's detail panel.
    if (location.hash.indexOf("#deal-") === 0) {
      openDetail(location.hash.slice(6));
    }

    renderTop();
    renderBeats();
    renderPills();
    renderGrid();

    // Header stats, computed from the same data the grid shows.
    var s = filters.stats(deals);
    var statsEl = document.getElementById("stats-line");
    if (statsEl) {
      statsEl.textContent =
        s.total + " deals · " + s.storeCount + " stores · " + s.categoryCount +
        " categories · " + wholeDollars(s.totalSavings) + " total savings · " +
        s.newLowCount + " new lows · deepest cut " + s.bestPct + "% off";
    }

    // Signal for screenshot tooling: the first render is complete.
    window.__shotReady = true;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
