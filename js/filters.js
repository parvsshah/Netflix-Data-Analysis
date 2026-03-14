/* ═══════════════════════════════════════════════════
   Netflix Content Analytics — filters.js
   Responsibility: Sidebar filter state management,
   apply/reset logic, filter chip rendering,
   and sidebar live stats.
═══════════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────────────────
   1. ACTIVE FILTER STATE
   Tracks the currently applied sidebar filter values.
───────────────────────────────────────────────── */
let activeF = {
  cat:     '',   // Category  (Movie | TV Show | '')
  country: '',   // Country   (e.g. 'United States')
  rating:  '',   // Rating    (e.g. 'TV-MA')
  genre:   '',   // Genre tag (e.g. 'Dramas')
  yrFrom:  '',   // Year from (e.g. '2015')
  yrTo:    '',   // Year to   (e.g. '2020')
};

/** Human-readable label for each filter key — used in chips */
const FILTER_LABELS = {
  cat:    'Type',
  country:'Country',
  rating: 'Rating',
  genre:  'Genre',
  yrFrom: 'From',
  yrTo:   'To',
};

/** DOM ids that correspond to each filter key */
const FILTER_INPUT_IDS = {
  cat:    'f-cat',
  country:'f-country',
  rating: 'f-rating',
  genre:  'f-genre',
  yrFrom: 'f-yr-from',
  yrTo:   'f-yr-to',
};

/* ─────────────────────────────────────────────────
   2. POPULATE DROPDOWNS FROM REAL DATASET VALUES
───────────────────────────────────────────────── */

/**
 * Populate country, rating, and genre dropdowns
 * using the unique values from analysis_meta.json.
 * Also sets min/max/placeholder on year inputs.
 * @param {object} META - full analysis metadata
 */
function populateFilters(META) {
  const f = META.filters;

  ['country', 'rating', 'genre'].forEach(k => {
    const el  = document.getElementById('f-' + k);
    const arr = k === 'country' ? f.countries
              : k === 'rating'  ? f.ratings
              : f.genres;

    arr.forEach(v => {
      const o = document.createElement('option');
      o.value = o.textContent = v;
      el.appendChild(o);
    });
  });

  // Year range inputs
  const fromEl = document.getElementById('f-yr-from');
  const toEl   = document.getElementById('f-yr-to');
  fromEl.min         = f.year_min;
  fromEl.max         = f.year_max;
  fromEl.placeholder = f.year_min;
  toEl.min           = f.year_min;
  toEl.max           = f.year_max;
  toEl.placeholder   = f.year_max;
}

/* ─────────────────────────────────────────────────
   3. APPLY FILTERS
───────────────────────────────────────────────── */

/**
 * Read current dropdown/input values, filter ALL records,
 * then trigger table + chart updates.
 *
 * @param {object[]} ALL              - full records array
 * @param {Function} onFiltered       - callback(filteredRecords)
 */
function applyFilters(ALL, onFiltered) {
  // Read DOM values into state
  activeF.cat     = document.getElementById('f-cat').value;
  activeF.country = document.getElementById('f-country').value;
  activeF.rating  = document.getElementById('f-rating').value;
  activeF.genre   = document.getElementById('f-genre').value;
  activeF.yrFrom  = document.getElementById('f-yr-from').value;
  activeF.yrTo    = document.getElementById('f-yr-to').value;

  // Filter records
  const filtered = ALL.filter(r => {
    if (activeF.cat     && r.category !== activeF.cat)                      return false;
    if (activeF.country && r.country  !== activeF.country)                  return false;
    if (activeF.rating  && r.rating   !== activeF.rating)                   return false;
    if (activeF.genre   && !r.genres.includes(activeF.genre))               return false;
    if (activeF.yrFrom  && parseInt(r.year) < parseInt(activeF.yrFrom))     return false;
    if (activeF.yrTo    && parseInt(r.year) > parseInt(activeF.yrTo))       return false;
    return true;
  });

  renderChips();
  onFiltered(filtered);
}

/* ─────────────────────────────────────────────────
   4. RESET FILTERS
───────────────────────────────────────────────── */

/**
 * Clear all sidebar filter inputs and reset state to empty.
 * @param {object[]} ALL        - full records array
 * @param {Function} onFiltered - callback(allRecords)
 */
function resetFilters(ALL, onFiltered) {
  // Clear DOM
  Object.values(FILTER_INPUT_IDS).forEach(id => {
    document.getElementById(id).value = '';
  });

  // Reset state
  Object.keys(activeF).forEach(k => (activeF[k] = ''));

  renderChips();
  onFiltered(ALL);
}

/* ─────────────────────────────────────────────────
   5. REMOVE A SINGLE FILTER (from chip ✕ click)
───────────────────────────────────────────────── */

/**
 * Remove one active filter, clear its DOM input, re-apply.
 * @param {string}   key        - filter key (e.g. 'country')
 * @param {object[]} ALL        - full records array
 * @param {Function} onFiltered - callback(filteredRecords)
 */
function removeFilter(key, ALL, onFiltered) {
  activeF[key] = '';
  document.getElementById(FILTER_INPUT_IDS[key]).value = '';
  applyFilters(ALL, onFiltered);
}

/* ─────────────────────────────────────────────────
   6. RENDER ACTIVE FILTER CHIPS
───────────────────────────────────────────────── */

/**
 * Render pill-shaped chips for every active filter
 * into the #chips container. Each chip has an ✕ to remove it.
 */
function renderChips() {
  const wrap = document.getElementById('chips');
  wrap.innerHTML = '';

  Object.entries(activeF).forEach(([k, v]) => {
    if (!v) return;

    const chip = document.createElement('div');
    chip.className = 'chip';
    chip.innerHTML =
      `${FILTER_LABELS[k]}: <b style="margin-left:3px">${v}</b>` +
      `<span class="chip-x" onclick="removeFilter('${k}', ALL, onFilteredMain)">✕</span>`;
    wrap.appendChild(chip);
  });
}

/* ─────────────────────────────────────────────────
   7. SIDEBAR LIVE STATS
───────────────────────────────────────────────── */

/**
 * Update the four stats displayed at the bottom of the sidebar
 * to reflect the currently filtered record set.
 * @param {object[]} recs - filtered records
 */
function updateSbStats(recs) {
  const mv = recs.filter(r => r.category === 'Movie').length;
  const tv = recs.filter(r => r.category === 'TV Show').length;
  const co = new Set(recs.map(r => r.country)).size;

  document.getElementById('sb-total').textContent = recs.length.toLocaleString();
  document.getElementById('sb-mv').textContent    = mv.toLocaleString();
  document.getElementById('sb-tv').textContent    = tv.toLocaleString();
  document.getElementById('sb-co').textContent    = co.toLocaleString();
}

/* ─────────────────────────────────────────────────
   8. TOPBAR TITLE COUNT
───────────────────────────────────────────────── */

/**
 * Update the topbar pill count with the filtered record count.
 * @param {object[]} recs - filtered records
 */
function updateTopbar(recs) {
  document.getElementById('tb-count').textContent =
    recs.length.toLocaleString() + ' titles';
}
