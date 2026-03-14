/* ═══════════════════════════════════════════════════
   Netflix Content Analytics — table.js
   Responsibility: Data table rendering, live search,
   column sorting, pagination, and CSV export.
═══════════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────────────────
   1. TABLE STATE
───────────────────────────────────────────────── */

/** Records currently shown in the table (after filter + search) */
let tableDisp = [];

/** Current search string (lower-cased) */
let tableSearch = '';

/** Column key currently used for sorting */
let sortKey = 'year';

/**
 * Sort direction:
 *  +1 = ascending  (A → Z, oldest → newest)
 *  -1 = descending (Z → A, newest → oldest)
 */
let sortDir = -1;

/** Current page number (1-based) */
let tablePage = 1;

/** Rows displayed per page */
const PAGE_SIZE = 25;

/* ─────────────────────────────────────────────────
   2. LIVE SEARCH
───────────────────────────────────────────────── */

/**
 * Handle the search box input event.
 * Filters tableDisp from the provided base set and re-renders.
 * @param {object[]} baseRecs - the sidebar-filtered records to search within
 */
function searchTable(baseRecs) {
  tableSearch = document.getElementById('t-search').value.toLowerCase();

  tableDisp = baseRecs.filter(r =>
    r.title.toLowerCase().includes(tableSearch)    ||
    r.director.toLowerCase().includes(tableSearch) ||
    r.country.toLowerCase().includes(tableSearch)  ||
    r.genres.toLowerCase().includes(tableSearch)
  );

  tablePage = 1;
  renderTable();
}

/**
 * Reset the search box and restore tableDisp from baseRecs.
 * @param {object[]} baseRecs
 */
function clearSearch(baseRecs) {
  document.getElementById('t-search').value = '';
  tableSearch = '';
  tableDisp   = [...baseRecs];
  tablePage   = 1;
  renderTable();
}

/* ─────────────────────────────────────────────────
   3. SET TABLE DATA (called after filter changes)
───────────────────────────────────────────────── */

/**
 * Replace tableDisp with a new set of records.
 * Clears search input and re-renders from page 1.
 * @param {object[]} recs - new record set from filter
 */
function setTableData(recs) {
  tableDisp   = [...recs];
  tableSearch = '';
  document.getElementById('t-search').value = '';
  tablePage   = 1;
  renderTable();
}

/* ─────────────────────────────────────────────────
   4. COLUMN SORT
───────────────────────────────────────────────── */

/**
 * Sort tableDisp by the given column key.
 * Clicking the same column again reverses the direction.
 * @param {string} key - record field name (title|category|country|year|rating|duration)
 */
function sortBy(key) {
  sortDir  = (sortKey === key) ? -sortDir : 1;
  sortKey  = key;
  tablePage = 1;
  renderTable();
}

/* ─────────────────────────────────────────────────
   5. PAGINATION
───────────────────────────────────────────────── */

/**
 * Jump to a specific page number.
 * Scrolls the table section into view after navigation.
 * @param {number} p - target page (1-based)
 */
function goPage(p) {
  const totalPages = Math.ceil(tableDisp.length / PAGE_SIZE);
  if (p < 1 || p > totalPages) return;
  tablePage = p;
  renderTable();
  document.getElementById('s-table').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ─────────────────────────────────────────────────
   6. CSV EXPORT
───────────────────────────────────────────────── */

/**
 * Export the current tableDisp (post-filter + post-search)
 * as a UTF-8 CSV file download.
 */
function exportCSV() {
  const headers = ['Title', 'Category', 'Country', 'Year', 'Rating', 'Duration', 'Genres', 'Director'];
  const rows    = tableDisp.map(r =>
    [r.title, r.category, r.country, r.year, r.rating, r.duration, r.genres, r.director]
      .map(v => `"${String(v).replace(/"/g, '""')}"`)
      .join(',')
  );

  const csv  = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(blob);
  a.download = `netflix_filtered_${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

/* ─────────────────────────────────────────────────
   7. MAIN TABLE RENDER
───────────────────────────────────────────────── */

/**
 * Escape HTML special characters to prevent XSS in table cells.
 * @param {*} s - any value
 * @returns {string}
 */
function escHtml(s) {
  return String(s)
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;');
}

/**
 * Full table render:
 *  1. Sort tableDisp
 *  2. Slice current page
 *  3. Write rows to tbody
 *  4. Update result count label
 *  5. Render pagination controls
 *  6. Highlight the sorted column header
 */
function renderTable() {
  // 1. Sort
  const sorted = [...tableDisp].sort((a, b) => {
    let av = a[sortKey] || '';
    let bv = b[sortKey] || '';
    // Numeric sort for year
    if (sortKey === 'year') { av = parseInt(av) || 0; bv = parseInt(bv) || 0; }
    if (av < bv) return -sortDir;
    if (av > bv) return  sortDir;
    return 0;
  });

  // 2. Paginate
  const total = sorted.length;
  const start = (tablePage - 1) * PAGE_SIZE;
  const slice = sorted.slice(start, start + PAGE_SIZE);

  // 3. Render rows
  document.getElementById('t-body').innerHTML = slice.map(r => `
    <tr>
      <td style="max-width:200px;font-weight:500">${escHtml(r.title)}</td>
      <td>
        <span class="badge ${r.category === 'Movie' ? 'b-movie' : 'b-show'}">
          ${escHtml(r.category)}
        </span>
      </td>
      <td>${escHtml(r.country)}</td>
      <td>${escHtml(r.year)}</td>
      <td><span class="badge b-rate">${escHtml(r.rating)}</span></td>
      <td style="white-space:nowrap">${escHtml(r.duration)}</td>
      <td style="max-width:230px;color:var(--t-2);font-size:11px">
        ${escHtml(r.genres.split(',').slice(0, 2).join(', '))}
      </td>
    </tr>
  `).join('');

  // 4. Result count
  document.getElementById('t-info').textContent = total.toLocaleString() + ' results';

  // 5. Pagination
  renderPager(total);

  // 6. Sort header highlight
  document.querySelectorAll('thead th').forEach(th => th.classList.remove('sorted'));
  const activeTh = document.getElementById('th-' + sortKey);
  if (activeTh) activeTh.classList.add('sorted');
}

/* ─────────────────────────────────────────────────
   8. PAGINATION CONTROLS
───────────────────────────────────────────────── */

/**
 * Render numbered pagination buttons with prev/next and ellipsis.
 * @param {number} total - total record count (after search)
 */
function renderPager(total) {
  const pages = Math.ceil(total / PAGE_SIZE);
  const wrap  = document.getElementById('pager');

  if (pages <= 1) { wrap.innerHTML = ''; return; }

  let h = `<button class="pg-btn" onclick="goPage(${tablePage - 1})" ${tablePage <= 1 ? 'disabled' : ''}>‹</button>`;

  const lo = Math.max(1, tablePage - 2);
  const hi = Math.min(pages, tablePage + 2);

  // Leading ellipsis
  if (lo > 1) {
    h += `<button class="pg-btn" onclick="goPage(1)">1</button>`;
    if (lo > 2) h += `<span class="pg-info">…</span>`;
  }

  // Page number buttons
  for (let i = lo; i <= hi; i++) {
    h += `<button class="pg-btn${i === tablePage ? ' on' : ''}" onclick="goPage(${i})">${i}</button>`;
  }

  // Trailing ellipsis
  if (hi < pages) {
    if (hi < pages - 1) h += `<span class="pg-info">…</span>`;
    h += `<button class="pg-btn" onclick="goPage(${pages})">${pages}</button>`;
  }

  h += `<button class="pg-btn" onclick="goPage(${tablePage + 1})" ${tablePage >= pages ? 'disabled' : ''}>›</button>`;
  h += `<span class="pg-info">Page ${tablePage} / ${pages}</span>`;

  wrap.innerHTML = h;
}
