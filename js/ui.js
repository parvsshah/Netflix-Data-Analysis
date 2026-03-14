/* ═══════════════════════════════════════════════════
   Netflix Content Analytics — ui.js
   Responsibility: KPI cards, insight callouts,
   monthly heatmap, duration stats, trend insights,
   rating insights, sidebar navigation & topbar.
═══════════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────────────────
   1. KPI METRIC CARDS
───────────────────────────────────────────────── */

/**
 * Render the 8 KPI cards at the top of the Overview section.
 * Each card has a colored top accent bar defined via --kpi-color.
 * @param {object} META - full analysis metadata
 */
function renderKPIs(META) {
  const o = META.overview;

  const cards = [
    {
      ico:   '🎬',
      val:    o.total.toLocaleString(),
      lbl:   'Total Titles',
      sub:   'Netflix catalog',
      color: 'var(--red)',
    },
    {
      ico:   '🎥',
      val:    o.movies.toLocaleString(),
      lbl:   'Movies',
      sub:   `${(o.movies / o.total * 100).toFixed(1)}% of catalog`,
      color: '#ff5561',
    },
    {
      ico:   '📺',
      val:    o.shows.toLocaleString(),
      lbl:   'TV Shows',
      sub:   `${(o.shows / o.total * 100).toFixed(1)}% of catalog`,
      color: 'var(--blue)',
    },
    {
      ico:   '🌍',
      val:    o.countries,
      lbl:   'Countries',
      sub:   'Producing nations',
      color: 'var(--teal)',
    },
    {
      ico:   '🎬',
      val:    o.directors.toLocaleString(),
      lbl:   'Directors',
      sub:   `${o.missing_director_pct}% titles missing`,
      color: 'var(--purple)',
    },
    {
      ico:   '⭐',
      val:    o.ratings_count,
      lbl:   'Rating Types',
      sub:   'Classifications',
      color: 'var(--gold)',
    },
    {
      ico:   '📅',
      val:    o.year_min,
      lbl:   'Earliest Year',
      sub:   'Oldest title in dataset',
      color: 'var(--t-3)',
    },
    {
      ico:   '🆕',
      val:    o.year_max,
      lbl:   'Latest Year',
      sub:   'Most recent additions',
      color: 'var(--green)',
    },
  ];

  document.getElementById('kpi-grid').innerHTML = cards.map(c => `
    <div class="kpi" style="--kpi-color:${c.color}">
      <div class="kpi-ico">${c.ico}</div>
      <div class="kpi-val">${c.val}</div>
      <div class="kpi-lbl">${c.lbl}</div>
      <div class="kpi-sub">${c.sub}</div>
    </div>
  `).join('');
}

/* ─────────────────────────────────────────────────
   2. OVERVIEW INSIGHT CALLOUTS
───────────────────────────────────────────────── */

/**
 * Render the four insight callout cards below the KPIs.
 * @param {object} META - full analysis metadata
 */
function renderInsightsOverview(META) {
  const o            = META.overview;
  const topCountry   = META.countries.top20.countries[0];
  const topCountryCt = META.countries.top20.counts[0];
  const topGenre     = META.genres.all.genres[0];
  const peakIdx      = META.yearly.total.indexOf(Math.max(...META.yearly.total));
  const peak         = META.yearly.years[peakIdx];

  document.getElementById('insights-overview').innerHTML = `
    <div class="insight">
      <div class="ins-ico">🎥</div>
      <div>
        <div class="ins-title">Movie-dominant catalog</div>
        <div class="ins-body">
          ${(o.movies / o.total * 100).toFixed(1)}% of Netflix's catalog are Movies
          (${o.movies.toLocaleString()} titles). TV Shows represent the remaining
          ${(o.shows / o.total * 100).toFixed(1)}%.
        </div>
      </div>
    </div>
    <div class="insight">
      <div class="ins-ico">🌎</div>
      <div>
        <div class="ins-title">${topCountry} leads production</div>
        <div class="ins-body">
          With ${topCountryCt.toLocaleString()} titles, the US accounts for
          ${(topCountryCt / o.total * 100).toFixed(1)}% of all content.
          India is a strong #2 with ${META.countries.top20.counts[1].toLocaleString()} titles.
        </div>
      </div>
    </div>
    <div class="insight">
      <div class="ins-ico">📈</div>
      <div>
        <div class="ins-title">Peak year: ${peak}</div>
        <div class="ins-body">
          Netflix added ${Math.max(...META.yearly.total).toLocaleString()} titles in ${peak}
          — its highest ever single-year content output.
        </div>
      </div>
    </div>
    <div class="insight">
      <div class="ins-ico">🎭</div>
      <div>
        <div class="ins-title">"${topGenre}" dominates</div>
        <div class="ins-body">
          The #1 genre tag with ${META.genres.all.counts[0].toLocaleString()} appearances,
          followed by ${META.genres.all.genres[1]} (${META.genres.all.counts[1].toLocaleString()})
          and ${META.genres.all.genres[2]} (${META.genres.all.counts[2].toLocaleString()}).
        </div>
      </div>
    </div>
  `;
}

/* ─────────────────────────────────────────────────
   3. RELEASE TREND INSIGHTS
───────────────────────────────────────────────── */

/**
 * Render the three insight callouts in the Trends section.
 * @param {object} META - full analysis metadata
 */
function renderTrendInsights(META) {
  const t      = META.yearly;
  const peak   = t.years[t.total.indexOf(Math.max(...t.total))];
  const peakMv = t.years[t.movies.indexOf(Math.max(...t.movies))];
  const idx16  = t.years.indexOf(2016);
  const idx19  = t.years.indexOf(2019);
  const idx20  = t.years.indexOf(2020);
  const idx21  = t.years.indexOf(2021);
  const growth = (t.total[idx19] / t.total[idx16]).toFixed(1);

  document.getElementById('ins-trends').innerHTML = `
    <div class="insight">
      <div class="ins-ico">📈</div>
      <div>
        <div class="ins-title">2019 was peak Netflix</div>
        <div class="ins-body">
          Netflix added ${Math.max(...t.total).toLocaleString()} titles in ${peak}
          — a ${growth}x increase from 2016's ${t.total[idx16].toLocaleString()} titles.
        </div>
      </div>
    </div>
    <div class="insight">
      <div class="ins-ico">📉</div>
      <div>
        <div class="ins-title">2020–21 slowdown</div>
        <div class="ins-body">
          COVID-19 disrupted production. 2020 saw ${t.total[idx20].toLocaleString()} titles
          and 2021 dropped sharply to ${t.total[idx21].toLocaleString()}
          (dataset may be partial).
        </div>
      </div>
    </div>
    <div class="insight">
      <div class="ins-ico">🎥</div>
      <div>
        <div class="ins-title">Movies peaked in ${peakMv}</div>
        <div class="ins-body">
          Movie additions peaked at ${Math.max(...t.movies).toLocaleString()} in ${peakMv}.
          TV Show growth consistently outpaced movies post-2017.
        </div>
      </div>
    </div>
  `;
}

/* ─────────────────────────────────────────────────
   4. RATING INSIGHTS
───────────────────────────────────────────────── */

/**
 * Render the three insight callouts in the Ratings section.
 * @param {object} META - full analysis metadata
 */
function renderRatingInsights(META) {
  const r         = META.ratings;
  const maxCount  = Math.max(...r.all.counts);
  const topRating = r.all.ratings[r.all.counts.indexOf(maxCount)];
  const total     = r.all.counts.reduce((a, c) => a + c, 0);
  const adult     = r.segments.values[0];
  const family    = r.segments.values[2];

  document.getElementById('ins-ratings').innerHTML = `
    <div class="insight">
      <div class="ins-ico">🔞</div>
      <div>
        <div class="ins-title">${topRating} dominates</div>
        <div class="ins-body">
          ${topRating} is the most common rating with ${maxCount.toLocaleString()} titles
          (${(maxCount / total * 100).toFixed(1)}% of catalog).
          Netflix clearly targets adult audiences.
        </div>
      </div>
    </div>
    <div class="insight">
      <div class="ins-ico">👨‍👩‍👧</div>
      <div>
        <div class="ins-title">${(family / total * 100).toFixed(1)}% family content</div>
        <div class="ins-body">
          G, PG, TV-PG, TV-G, TV-Y and TV-Y7 rated titles total
          ${family.toLocaleString()} — a meaningful but minority share of the catalog.
        </div>
      </div>
    </div>
    <div class="insight">
      <div class="ins-ico">🎭</div>
      <div>
        <div class="ins-title">${(adult / total * 100).toFixed(1)}% adult-only</div>
        <div class="ins-body">
          TV-MA, R, and NC-17 combined total ${adult.toLocaleString()} titles
          — the largest single audience segment on Netflix.
        </div>
      </div>
    </div>
  `;
}

/* ─────────────────────────────────────────────────
   5. DURATION STAT CARDS
───────────────────────────────────────────────── */

/**
 * Render the four stat highlight cards in the Duration section.
 * @param {object} META - full analysis metadata
 */
function renderDurStats(META) {
  const d = META.duration;
  document.getElementById('dur-stats').innerHTML = `
    <div class="stat">
      <div class="stat-val">
        ${d.avg_mins}<span style="font-size:14px;color:var(--t-3)"> min</span>
      </div>
      <div class="stat-lbl">Avg Movie Runtime</div>
    </div>
    <div class="stat">
      <div class="stat-val">
        ${d.median_mins}<span style="font-size:14px;color:var(--t-3)"> min</span>
      </div>
      <div class="stat-lbl">Median Runtime</div>
    </div>
    <div class="stat">
      <div class="stat-val">
        ${d.p25}–${d.p75}<span style="font-size:14px;color:var(--t-3)"> min</span>
      </div>
      <div class="stat-lbl">IQR (25–75%)</div>
    </div>
    <div class="stat">
      <div class="stat-val">
        ${d.min_mins}–${d.max_mins}<span style="font-size:14px;color:var(--t-3)"> min</span>
      </div>
      <div class="stat-lbl">Min–Max Range</div>
    </div>
  `;
}

/* ─────────────────────────────────────────────────
   6. MONTHLY RELEASE HEATMAP
───────────────────────────────────────────────── */

/**
 * Build and inject the monthly release heatmap table.
 * Color intensity scales with sqrt(value / max) to
 * avoid very dark cells dominating the visual.
 * @param {object} META - full analysis metadata
 */
function buildHeatmap(META) {
  const hm      = META.monthly_heatmap;
  const allVals = hm.years.flatMap(y => hm.data[y]);
  const maxVal  = Math.max(...allVals);

  /**
   * Map a cell value to a background RGB color.
   * 0 → near-black, maxVal → deep red.
   * @param {number} v
   * @returns {string} CSS rgb() string
   */
  function heatColor(v) {
    if (v === 0) return '#13131f';
    const t = Math.sqrt(v / maxVal);
    const r = Math.round(10 + t * 219);
    const g = Math.round(10 + t * 20 * (1 - t));
    const b = Math.round(14 + (1 - t) * 80);
    return `rgb(${r},${g},${b})`;
  }

  // Build table header
  let html = '<table class="heatmap-table"><thead><tr><th></th>';
  hm.months.forEach(m => { html += `<th>${m}</th>`; });
  html += '</tr></thead><tbody>';

  // Build table rows
  hm.years.forEach(y => {
    html += `<tr><td class="row-label">${y}</td>`;
    hm.data[y].forEach((v, mi) => {
      const bg        = heatColor(v);
      const textColor = v > maxVal * 0.5 ? '#fff' : v > 0 ? '#ccc' : '#3a3a55';
      html += `<td
        style="background:${bg};color:${textColor}"
        title="${hm.months[mi]} ${y}: ${v} titles"
      >${v || ''}</td>`;
    });
    html += '</tr>';
  });

  html += '</tbody></table>';
  document.getElementById('heatmap-wrap').innerHTML = html;
}

/* ─────────────────────────────────────────────────
   7. SIDEBAR NAVIGATION
───────────────────────────────────────────────── */

/**
 * Handle a nav link click — mark it active and update topbar title.
 * @param {Element} el - the clicked .nav-link element
 */
function navClick(el) {
  document.querySelectorAll('.nav-link').forEach(n => n.classList.remove('on'));
  el.classList.add('on');
  document.getElementById('tb-sec').textContent = el.textContent.trim().toUpperCase();
}

/**
 * Toggle the sidebar open/closed on mobile.
 */
function toggleSb() {
  document.getElementById('sidebar').classList.toggle('open');
}

/* ─────────────────────────────────────────────────
   8. INTERSECTION OBSERVER — scroll-sync nav
───────────────────────────────────────────────── */

/**
 * Set up an IntersectionObserver that keeps the sidebar nav
 * item in sync with whichever section is currently visible
 * while the user scrolls the main content area.
 */
function initScrollNav() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const id   = e.target.id;
      const link = document.querySelector(`.nav-link[href="#${id}"]`);
      if (link) {
        document.querySelectorAll('.nav-link').forEach(n => n.classList.remove('on'));
        link.classList.add('on');
        document.getElementById('tb-sec').textContent =
          link.textContent.trim().toUpperCase();
      }
    });
  }, { threshold: 0.2, rootMargin: '-80px 0px -55% 0px' });

  document.querySelectorAll('.section[id]').forEach(s => obs.observe(s));
}
