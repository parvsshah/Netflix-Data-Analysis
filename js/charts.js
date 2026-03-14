/* ═══════════════════════════════════════════════════
   Netflix Content Analytics — charts.js
   Responsibility: All Chart.js chart definitions,
   chart rendering helpers, and chart update logic.
═══════════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────────────────
   1. COLOR CONSTANTS
───────────────────────────────────────────────── */
const C = {
  red:    '#E50914',
  blue:   '#3d9eff',
  teal:   '#00d4bc',
  gold:   '#f0c040',
  purple: '#9f6eff',
  green:  '#3ddc84',
  orange: '#ff8c42',
  pink:   '#f472b6',
};

/** 20-color palette cycling for genre charts */
const GENRE_PALETTE = [
  '#E50914', '#ff8c42', '#f0c040', '#3ddc84', '#00d4bc',
  '#3d9eff', '#9f6eff', '#f472b6', '#ff5561', '#fbbf24',
  '#34d399', '#60a5fa', '#a78bfa', '#fb7185', '#fb923c',
  '#facc15', '#4ade80', '#22d3ee', '#818cf8', '#e879f9',
];

/** 20-color palette for country charts */
const COUNTRY_PALETTE = [
  '#E50914', '#3d9eff', '#00d4bc', '#f0c040', '#9f6eff',
  '#3ddc84', '#ff8c42', '#f472b6', '#60a5fa', '#fbbf24',
  '#34d399', '#a78bfa', '#fb7185', '#facc15', '#22d3ee',
  '#818cf8', '#e879f9', '#4ade80', '#fb923c', '#e5e7eb',
];

/* ─────────────────────────────────────────────────
   2. SHARED CHART.JS OPTIONS
───────────────────────────────────────────────── */
const BASE_OPTS = {
  plugins: {
    legend: {
      labels: {
        color: '#888',
        font: { family: 'Inter', size: 11 },
        padding: 14,
        boxWidth: 11,
        boxHeight: 11,
      },
    },
    tooltip: {
      backgroundColor:  '#1f1f30',
      borderColor:      'rgba(229, 9, 20, 0.25)',
      borderWidth:      1,
      titleColor:       '#f2f2f5',
      bodyColor:        '#9999b0',
      padding:          10,
      cornerRadius:     8,
      titleFont: { family: 'Inter', weight: '600', size: 12 },
      bodyFont:  { family: 'Inter', size: 11 },
    },
  },
  scales: {
    x: {
      ticks: { color: '#5a5a72', font: { family: 'Inter', size: 10 } },
      grid:  { color: 'rgba(255,255,255,.04)' },
    },
    y: {
      ticks: { color: '#5a5a72', font: { family: 'Inter', size: 10 } },
      grid:  { color: 'rgba(255,255,255,.055)' },
    },
  },
};

/* ─────────────────────────────────────────────────
   3. CHART REGISTRY — destroy before recreating
───────────────────────────────────────────────── */
const CHARTS = {};

/**
 * Destroy an existing chart instance by canvas id
 * @param {string} id - canvas element id
 */
function kill(id) {
  if (CHARTS[id]) {
    CHARTS[id].destroy();
    delete CHARTS[id];
  }
}

/**
 * Create a new Chart.js chart on a canvas element.
 * Automatically destroys any existing chart on that canvas.
 * @param {string} id  - canvas element id
 * @param {object} cfg - Chart.js config object
 */
function mk(id, cfg) {
  kill(id);
  const el = document.getElementById(id);
  if (!el) return;
  CHARTS[id] = new Chart(el, cfg);
}

/* ─────────────────────────────────────────────────
   4. REUSABLE CHART FACTORY FUNCTIONS
───────────────────────────────────────────────── */

/**
 * Horizontal bar chart (indexAxis: 'y')
 * @param {string}        id         - canvas id
 * @param {string[]}      labels     - category labels
 * @param {number[]}      data       - values
 * @param {string|array}  colors     - single color or array of colors
 * @param {object}        extraOpts  - optional Chart.js options override
 */
function hBar(id, labels, data, colors, extraOpts = {}) {
  mk(id, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: Array.isArray(colors) ? colors : colors,
        borderRadius: 3,
        borderSkipped: false,
      }],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: { ...BASE_OPTS.plugins, legend: { display: false } },
      scales: {
        x: { ...BASE_OPTS.scales.x, beginAtZero: true },
        y: { ...BASE_OPTS.scales.y, grid: { display: false } },
      },
      ...extraOpts,
    },
  });
}

/**
 * Vertical bar chart
 * @param {string}        id         - canvas id
 * @param {string[]}      labels     - category labels
 * @param {number[]}      data       - values
 * @param {string|array}  colors     - single color or array of colors
 * @param {object}        extraOpts  - optional Chart.js options override
 */
function vBar(id, labels, data, colors, extraOpts = {}) {
  mk(id, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: Array.isArray(colors) ? colors : colors,
        borderRadius: 4,
        borderSkipped: false,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { ...BASE_OPTS.plugins, legend: { display: false } },
      scales: {
        x: { ...BASE_OPTS.scales.x, grid: { display: false } },
        y: { ...BASE_OPTS.scales.y, beginAtZero: true },
      },
      ...extraOpts,
    },
  });
}

/* ─────────────────────────────────────────────────
   5. CONTENT MIX CHARTS
───────────────────────────────────────────────── */

/** Tracks which mode the distribution chart is in: 'bar' | 'doughnut' */
let distMode = 'bar';

/**
 * Render distribution chart.
 * Mode is controlled by distMode variable and the toggle buttons in the UI.
 * @param {object} META - full analysis metadata object
 */
function chartDist(META) {
  const d = META.category_dist;
  if (distMode === 'bar') {
    vBar('c-dist', d.labels, d.values, [C.red, C.blue]);
  } else {
    mk('c-dist', {
      type: 'doughnut',
      data: {
        labels: d.labels,
        datasets: [{
          data:            d.values,
          backgroundColor: [C.red, C.blue],
          borderColor:     '#13131f',
          borderWidth:     3,
          hoverOffset:     10,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '60%',
        plugins: {
          ...BASE_OPTS.plugins,
          legend: {
            position: 'bottom',
            labels: { ...BASE_OPTS.plugins.legend.labels },
          },
        },
      },
    });
  }
}

/**
 * Toggle distribution chart between bar and doughnut.
 * Called by the UI toggle buttons.
 * @param {string} mode   - 'bar' or 'doughnut'
 * @param {Element} btn   - the clicked button element
 * @param {object} META   - full analysis metadata
 */
function swDist(mode, btn, META) {
  distMode = mode;
  document.querySelectorAll('.ctoggle .ct-btn').forEach(b => b.classList.remove('on'));
  btn.classList.add('on');
  chartDist(META);
}

/**
 * Stacked bar chart — content by decade
 * @param {object} META
 */
function chartDecade(META) {
  const d = META.decade;
  mk('c-decade', {
    type: 'bar',
    data: {
      labels: d.decades,
      datasets: [
        { label: 'Movies',   data: d.movies, backgroundColor: C.red  + 'bb', borderRadius: 4 },
        { label: 'TV Shows', data: d.shows,  backgroundColor: C.blue + 'bb', borderRadius: 4 },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: BASE_OPTS.plugins,
      scales: {
        x: { ...BASE_OPTS.scales.x, stacked: true, grid: { display: false } },
        y: { ...BASE_OPTS.scales.y, stacked: true, beginAtZero: true },
      },
    },
  });
}

/* ─────────────────────────────────────────────────
   6. GENRE CHARTS
───────────────────────────────────────────────── */

/**
 * Render all four genre charts:
 *  - Top 20 overall (horizontal bar, multi-color)
 *  - Movie genres    (horizontal bar, red)
 *  - TV Show genres  (horizontal bar, blue)
 *  - Genre trend line (multi-series line 2015–2021)
 * @param {object} META
 */
function chartGenres(META) {
  const g = META.genres;

  // Top 20 — all titles
  const colAll = g.all.genres.map((_, i) => GENRE_PALETTE[i % GENRE_PALETTE.length]);
  hBar('c-genres-all', g.all.genres, g.all.counts, colAll);

  // By category
  hBar('c-genres-mv', g.movie.genres, g.movie.counts, C.red  + 'cc');
  hBar('c-genres-tv', g.show.genres,  g.show.counts,  C.blue + 'cc');

  // Genre trend line
  const gt = META.genre_year;
  const genreColors = [C.red, C.blue, C.teal, C.gold, C.purple, C.green, C.orange, C.pink];
  mk('c-genre-trend', {
    type: 'line',
    data: {
      labels: gt.years,
      datasets: Object.entries(gt.genres).map(([name, vals], i) => ({
        label:           name,
        data:            vals,
        borderColor:     genreColors[i % genreColors.length],
        backgroundColor: 'transparent',
        borderWidth:     2,
        tension:         0.4,
        pointRadius:     3,
        pointHoverRadius:5,
      })),
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: BASE_OPTS.plugins,
      scales: {
        x: BASE_OPTS.scales.x,
        y: { ...BASE_OPTS.scales.y, beginAtZero: true },
      },
    },
  });
}

/* ─────────────────────────────────────────────────
   7. COUNTRY CHARTS
───────────────────────────────────────────────── */

/**
 * Render all four country charts:
 *  - Top 20 overall (horizontal bar, multi-color)
 *  - Movies by country (red)
 *  - TV Shows by country (blue)
 *  - Country growth trend line (top 5, 2015–2021)
 * @param {object} META
 */
function chartCountries(META) {
  const co = META.countries;
  const c20 = co.top20.countries.map((_, i) => COUNTRY_PALETTE[i % COUNTRY_PALETTE.length]);

  hBar('c-countries',  co.top20.countries, co.top20.counts, c20);
  hBar('c-country-mv', co.movie.countries, co.movie.counts, C.red  + 'cc');
  hBar('c-country-tv', co.show.countries,  co.show.counts,  C.blue + 'cc');

  // Country growth trend
  const cy = META.country_year;
  const cyColors = [C.red, C.blue, C.teal, C.gold, C.purple];
  mk('c-country-trend', {
    type: 'line',
    data: {
      labels: cy.years,
      datasets: Object.entries(cy.countries).map(([name, vals], i) => ({
        label:           name,
        data:            vals,
        borderColor:     cyColors[i],
        backgroundColor: 'transparent',
        borderWidth:     2.5,
        tension:         0.4,
        pointRadius:     4,
      })),
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: BASE_OPTS.plugins,
      scales: {
        x: BASE_OPTS.scales.x,
        y: { ...BASE_OPTS.scales.y, beginAtZero: true },
      },
    },
  });
}

/* ─────────────────────────────────────────────────
   8. YEARLY TREND CHARTS
───────────────────────────────────────────────── */

/**
 * Render three yearly trend charts:
 *  - Combined area line (Total + Movies + TV Shows)
 *  - Movies bar (peak bar highlighted red)
 *  - TV Shows bar (peak bar highlighted blue)
 * @param {object} META
 */
function chartYearly(META) {
  const t = META.yearly;

  // Combined line
  mk('c-yearly', {
    type: 'line',
    data: {
      labels: t.years,
      datasets: [
        {
          label:           'Total',
          data:            t.total,
          borderColor:     'rgba(255,255,255,.25)',
          borderWidth:     1.5,
          tension:         0.4,
          pointRadius:     0,
          fill:            false,
        },
        {
          label:           'Movies',
          data:            t.movies,
          borderColor:     C.red,
          backgroundColor: C.red + '28',
          borderWidth:     2.5,
          tension:         0.4,
          pointRadius:     3,
          fill:            true,
        },
        {
          label:           'TV Shows',
          data:            t.shows,
          borderColor:     C.blue,
          backgroundColor: C.blue + '28',
          borderWidth:     2.5,
          tension:         0.4,
          pointRadius:     3,
          fill:            true,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: BASE_OPTS.plugins,
      scales: {
        x: BASE_OPTS.scales.x,
        y: { ...BASE_OPTS.scales.y, beginAtZero: true },
      },
    },
  });

  // Movies — highlight peak bar
  const maxMovies = Math.max(...t.movies);
  mk('c-yr-mv', {
    type: 'bar',
    data: {
      labels: t.years,
      datasets: [{
        label:           'Movies',
        data:            t.movies,
        backgroundColor: t.movies.map(v => v === maxMovies ? C.red : C.red + '55'),
        borderRadius:    3,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { ...BASE_OPTS.plugins, legend: { display: false } },
      scales: {
        x: { ...BASE_OPTS.scales.x, grid: { display: false } },
        y: { ...BASE_OPTS.scales.y, beginAtZero: true },
      },
    },
  });

  // TV Shows — highlight peak bar
  const maxShows = Math.max(...t.shows);
  mk('c-yr-tv', {
    type: 'bar',
    data: {
      labels: t.years,
      datasets: [{
        label:           'TV Shows',
        data:            t.shows,
        backgroundColor: t.shows.map(v => v === maxShows ? C.blue : C.blue + '55'),
        borderRadius:    3,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { ...BASE_OPTS.plugins, legend: { display: false } },
      scales: {
        x: { ...BASE_OPTS.scales.x, grid: { display: false } },
        y: { ...BASE_OPTS.scales.y, beginAtZero: true },
      },
    },
  });
}

/* ─────────────────────────────────────────────────
   9. RATING CHARTS
───────────────────────────────────────────────── */

/** Maps each rating code to its semantic color */
const RATING_COLOR_MAP = {
  'TV-MA':    '#E50914',
  'R':        '#ff2b37',
  'NC-17':    '#cc0000',
  'TV-14':    '#ff7b00',
  'PG-13':    '#ff9a3c',
  'TV-PG':    '#f0c040',
  'PG':       '#ffd166',
  'G':        '#00d4bc',
  'TV-G':     '#00bba8',
  'TV-Y':     '#3ddc84',
  'TV-Y7':    '#22b864',
  'TV-Y7-FV': '#1a9e55',
  'NR':       '#5a5a72',
  'UR':       '#444460',
};

/**
 * Render four rating charts:
 *  - Full distribution bar (all titles, color-coded by rating severity)
 *  - Audience segment doughnut
 *  - Movie ratings horizontal bar
 *  - TV Show ratings horizontal bar
 * @param {object} META
 */
function chartRatings(META) {
  const r = META.ratings;

  // All ratings bar
  vBar('c-ratings', r.all.ratings, r.all.counts,
    r.all.ratings.map(rt => RATING_COLOR_MAP[rt] || '#888'));

  // Audience segment doughnut
  mk('c-segments', {
    type: 'doughnut',
    data: {
      labels: r.segments.labels,
      datasets: [{
        data:            r.segments.values,
        backgroundColor: [C.red, C.orange, C.teal, '#444460'],
        borderColor:     '#13131f',
        borderWidth:     3,
        hoverOffset:     8,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '55%',
      plugins: {
        ...BASE_OPTS.plugins,
        legend: {
          position: 'bottom',
          labels: { ...BASE_OPTS.plugins.legend.labels, padding: 10 },
        },
      },
    },
  });

  // Per-category
  hBar('c-rat-mv', r.movie.ratings, r.movie.counts, C.red  + 'bb');
  hBar('c-rat-tv', r.show.ratings,  r.show.counts,  C.blue + 'bb');
}

/* ─────────────────────────────────────────────────
   10. DURATION CHARTS
───────────────────────────────────────────────── */

/**
 * Render two duration charts:
 *  - Movie runtime histogram (heat-colored bars)
 *  - TV show season count bar
 * @param {object} META
 */
function chartDuration(META) {
  const d = META.duration;
  const histMax = Math.max(...d.hist_counts);

  // Histogram — bars get more intensely red as frequency increases
  vBar('c-dur-hist', d.hist_labels, d.hist_counts,
    d.hist_counts.map(v => {
      const t = v / histMax;
      return `rgba(229, ${Math.round(9 + t * 40)}, 20, ${0.35 + t * 0.65})`;
    })
  );

  // Seasons — cycling blue hue
  vBar(
    'c-seasons',
    d.season_labels.map(s => s + (s === 1 ? ' Season' : ' Seasons')),
    d.season_counts,
    d.season_counts.map((_, i) => `hsl(${210 + i * 18}, 70%, ${52 + i * 3}%)`)
  );
}

/* ─────────────────────────────────────────────────
   11. DIRECTORS & CAST CHARTS
───────────────────────────────────────────────── */

/**
 * Render director and cast horizontal bar charts.
 * @param {object} META
 */
function chartDirectors(META) {
  const dir  = META.directors;
  const cast = META.cast;

  const dColors = dir.directors.map((_, i) => `hsl(${(i * 19 + 12)  % 360}, 62%, 58%)`);
  const aColors = cast.actors.map  ((_, i) => `hsl(${(i * 17 + 200) % 360}, 62%, 58%)`);

  hBar('c-directors', dir.directors,  dir.counts,  dColors);
  hBar('c-cast',      cast.actors,    cast.counts, aColors);
}

/* ─────────────────────────────────────────────────
   12. RENDER ALL CHARTS (initial load)
───────────────────────────────────────────────── */

/**
 * Render every chart section using the full pre-computed META.
 * Called once on boot and again when filters are fully reset.
 * @param {object} META
 */
function renderAllCharts(META) {
  chartDist(META);
  chartDecade(META);
  chartGenres(META);
  chartCountries(META);
  chartYearly(META);
  chartRatings(META);
  chartDuration(META);
  chartDirectors(META);
}

/* ─────────────────────────────────────────────────
   13. LIVE FILTER UPDATE (partial recompute)
───────────────────────────────────────────────── */

/**
 * Update only the distribution and yearly trend charts
 * when sidebar filters are applied. Other charts (genres,
 * countries, ratings) remain based on the full dataset.
 *
 * @param {object[]} FILT   - currently filtered records
 * @param {object[]} ALL    - unfiltered records
 * @param {object}   META   - full analysis metadata
 */
function updateFilteredCharts(FILT, ALL, META) {
  // If nothing is filtered, just re-render everything from META
  if (FILT.length === ALL.length) {
    renderAllCharts(META);
    return;
  }

  // --- Distribution bar update ---
  const mv    = FILT.filter(r => r.category === 'Movie').length;
  const tv    = FILT.filter(r => r.category === 'TV Show').length;
  const distC = CHARTS['c-dist'];
  if (distC && distMode === 'bar') {
    distC.data.datasets[0].data = [mv, tv];
    distC.update();
  }

  // --- Yearly trend update ---
  const yrMap = {}, mvMap = {}, tvMap = {};
  FILT.forEach(r => {
    yrMap[r.year] = (yrMap[r.year] || 0) + 1;
    if (r.category === 'Movie') mvMap[r.year] = (mvMap[r.year] || 0) + 1;
    else                        tvMap[r.year] = (tvMap[r.year] || 0) + 1;
  });
  const yrs = META.yearly.years;
  const yc  = CHARTS['c-yearly'];
  if (yc) {
    yc.data.datasets[0].data = yrs.map(y => yrMap[y] || 0);
    yc.data.datasets[1].data = yrs.map(y => mvMap[y] || 0);
    yc.data.datasets[2].data = yrs.map(y => tvMap[y] || 0);
    yc.update();
  }
}
