/* ═══════════════════════════════════════════════════
   Netflix Content Analytics — app.js
   Responsibility: Application entry point.
   Orchestrates data loading, wires all modules
   together, and handles the boot sequence.

   Load order in index.html:
     1. chart.js   — Chart.js library (CDN)
     2. data.js    — Embedded JSON (META + ALL records)
     3. charts.js  — Chart builders
     4. filters.js — Sidebar filter logic
     5. table.js   — Data table + pagination
     6. ui.js      — KPIs, insights, heatmap, nav
     7. app.js     — This file (bootstraps everything)

   NO SERVER REQUIRED — open index.html directly.
═══════════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────────────────
   1. APPLICATION STATE
───────────────────────────────────────────────── */

/** Full pre-computed analysis data (from data.js) */
let META = null;

/** All 7,777 flat records (from data.js) */
let ALL = [];

/**
 * Currently active records after sidebar filters.
 * Initially equals ALL; updated on every applyFilters() call.
 */
let FILT = [];

/* ─────────────────────────────────────────────────
   2. LOADER PROGRESS HELPER
───────────────────────────────────────────────── */

/**
 * Update the loading screen progress bar and status text.
 * @param {number} pct - 0 to 100
 * @param {string} msg - status label
 */
function lp(pct, msg) {
  document.getElementById('lbar').style.width = pct + '%';
  document.getElementById('loader-msg').textContent = msg;
}

/* ─────────────────────────────────────────────────
   3. FILTER CALLBACK
───────────────────────────────────────────────── */

/**
 * Called after every filter operation.
 * Refreshes sidebar stats, topbar, table, and charts.
 * @param {object[]} filtered
 */
function onFilteredMain(filtered) {
  FILT = filtered;
  updateSbStats(FILT);
  updateTopbar(FILT);
  setTableData(FILT);
  updateFilteredCharts(FILT, ALL, META);
}

/* ─────────────────────────────────────────────────
   4. GLOBAL EVENT HANDLERS (called from HTML)
───────────────────────────────────────────────── */

function applyFiltersGlobal()    { applyFilters(ALL, onFilteredMain); }
function resetFiltersGlobal()    { resetFilters(ALL, onFilteredMain); renderAllCharts(META); }
function removeFilterGlobal(key) { removeFilter(key, ALL, onFilteredMain); }
function swDistGlobal(mode, btn) { swDist(mode, btn, META); }
function searchTableGlobal()     { searchTable(FILT); }
function exportCSVGlobal()       { exportCSV(); }

/* ─────────────────────────────────────────────────
   5. BOOT SEQUENCE
   Reads from EMBEDDED_META and EMBEDDED_RECORDS
   defined in data.js — no network fetch needed.
───────────────────────────────────────────────── */

function boot() {
  lp(20, 'Reading analysis data…');

  try {
    // ── Read embedded data injected by data.js
    if (typeof EMBEDDED_META === 'undefined' || typeof EMBEDDED_RECORDS === 'undefined') {
      throw new Error('data.js not loaded — make sure it is included before app.js');
    }

    META = EMBEDDED_META;
    ALL  = EMBEDDED_RECORDS;
    FILT = [...ALL];

    lp(50, 'Building charts…');

    // ── Sidebar filter dropdowns
    populateFilters(META);

    lp(65, 'Rendering overview…');

    // ── Overview section
    renderKPIs(META);
    renderInsightsOverview(META);

    lp(75, 'Drawing visualizations…');

    // ── All Chart.js charts
    renderAllCharts(META);

    // ── Heatmap table
    buildHeatmap(META);

    // ── Insight callouts
    renderTrendInsights(META);
    renderRatingInsights(META);
    renderDurStats(META);

    lp(90, 'Loading data table…');

    // ── Sidebar stats + topbar
    updateSbStats(FILT);
    updateTopbar(FILT);

    // ── Data table
    setTableData(FILT);

    // ── Date stamp
    document.getElementById('tb-date').textContent =
      new Date().toLocaleDateString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric',
      });

    // ── Scroll-sync nav
    initScrollNav();

    lp(100, 'Ready');
    setTimeout(() => {
      document.getElementById('loader').classList.add('out');
    }, 300);

  } catch (err) {
    document.getElementById('loader-msg').textContent = '⚠ ' + err.message;
    console.error('[Netflix Analytics]', err);
  }
}

/* ─────────────────────────────────────────────────
   6. START
───────────────────────────────────────────────── */
boot();
