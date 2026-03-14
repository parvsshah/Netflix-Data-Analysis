# 🎬 Netflix Content Analytics Dashboard

<div align="center">

![Netflix Analytics](https://img.shields.io/badge/Netflix-Analytics-E50914?style=for-the-badge&logo=netflix&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Pandas](https://img.shields.io/badge/Pandas-Data%20Analysis-150458?style=for-the-badge&logo=pandas&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-Visualizations-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)
![Jupyter](https://img.shields.io/badge/Jupyter-EDA%20Notebook-F37626?style=for-the-badge&logo=jupyter&logoColor=white)

**An end-to-end data analytics project on 7,777 real Netflix titles (2008–2021)**
*Interactive HTML/JS Dashboard · Python Analysis Engine · Jupyter EDA Notebook*

</div>

---

## 📁 Project Structure

```
Netflix-Data-Analysis-App/
│
├── 📄 index.html                    ← Interactive analytics dashboard (open in browser)
├── 📄 README.md                     ← You are here
├── 📄 requirements.txt              ← Python dependencies
│
├── 📂 data/
│   ├── 📊 Netflix_Dataset.csv       ← Raw dataset  (7,787 rows · 11 columns)
│   ├── 📦 analysis_meta.json        ← Pre-computed chart data  (16 KB)
│   └── 📦 records.json              ← Flat records for table & search  (1.6 MB)
│
├── 📂 utils/
│   └── 🐍 analyze.py               ← Data cleaning + full analysis engine
│
└── 📂 notebooks/
    └── 📓 Netflix_EDA.ipynb         ← Full EDA notebook  (13 charts · dark theme)
```

---

## 🗂️ File Descriptions

| File | Role | Size |
|---|---|---|
| `index.html` | Self-contained interactive dashboard. No build step needed — open in any browser after serving. | 65 KB |
| `utils/analyze.py` | Reads the CSV, cleans data, runs all 13 analysis functions, writes the two JSON output files. Re-run any time you update the dataset. | 12 KB |
| `notebooks/Netflix_EDA.ipynb` | Deep-dive Jupyter notebook with static matplotlib/seaborn charts, section-by-section observations, and a summary findings table. | 28 KB |
| `data/Netflix_Dataset.csv` | Original dataset — 7,787 raw rows, 2 duplicates removed by the engine at runtime. | 2.9 MB |
| `data/analysis_meta.json` | All pre-aggregated analysis results (overviews, genre counts, country stats, yearly trends, monthly heatmap data, etc.) consumed by the dashboard charts. | 16 KB |
| `data/records.json` | All 7,777 records as a flat JSON array, powering the searchable / sortable / filterable data table and live sidebar filter stats. | 1.6 MB |
| `requirements.txt` | `pandas · numpy · matplotlib · seaborn · jupyter` | — |

---

## 🚀 Getting Started

### Prerequisites
- Python 3.8 or higher
- A modern browser (Chrome, Firefox, Edge, Safari)

---

### Step 1 — Install Python dependencies

```bash
pip install -r requirements.txt
```

---

### Step 2 — Run the analysis engine

```bash
python utils/analyze.py
```

This will:
- Load and clean `data/Netflix_Dataset.csv`
- Drop 2 duplicate rows automatically
- Parse all release dates and extract year / month
- Engineer derived columns (Primary Country, Decade, Duration in mins, Season Count)
- Run 13 modular analysis functions
- Write `data/analysis_meta.json` and `data/records.json`

**Expected terminal output:**
```
Loading: data/Netflix_Dataset.csv
  Dropped 2 duplicate rows
  Final shape: 7,777 rows × 17 columns
Running all analyses…
  → Wrote data/analysis_meta.json  (15 KB)
  → Wrote data/records.json        (1614 KB)
  → 7,777 records exported

Overview: {'total': 7777, 'movies': 5377, 'shows': 2400,
           'countries': 81, 'directors': 4050, ...}
```

---

### Step 3 — Launch the dashboard

```bash
# Serve locally (required so the browser can fetch the JSON files)
python -m http.server 8080
```

Open your browser at: **http://localhost:8080**

> ⚠️ Do **not** open `index.html` by double-clicking it directly — browsers block local `fetch()` calls for security. Always use the local server.

---

### Step 4 — Explore the Jupyter Notebook *(optional)*

```bash
jupyter notebook notebooks/Netflix_EDA.ipynb
```

Run all cells top to bottom. Charts are automatically saved as PNG files inside the `notebooks/` folder.

---

## 📊 Dataset Overview

| Column | Type | Description | Missing |
|---|---|---|---|
| `Show_Id` | String | Unique identifier (s1, s2 …) | 0 |
| `Category` | String | `Movie` or `TV Show` | 0 |
| `Title` | String | Title of the content | 0 |
| `Director` | String | Director name(s) | **2,388 (30.6%)** |
| `Cast` | String | Comma-separated cast members | 718 (9.2%) |
| `Country` | String | Country / countries of production | 507 (6.5%) |
| `Release_Date` | String → DateTime | Original release date | 10 |
| `Rating` | String | Age/content rating (TV-MA, PG-13 …) | 7 |
| `Duration` | String | `X min` for Movies · `X Season(s)` for TV Shows | 0 |
| `Type` | String | Comma-separated genre tags | 0 |
| `Description` | String | Short synopsis | 0 |

---

## 🖥️ Dashboard Features

### 10 Analysis Sections

| # | Section | Charts Included |
|---|---|---|
| 1 | **Overview** | 8 KPI metric cards + 4 insight callout panels |
| 2 | **Content Mix** | Bar / Donut toggle + Decade stacked bar chart |
| 3 | **Genre Analysis** | Top 20 all · Movies only · TV Shows only · Genre trend line (2015–2021) |
| 4 | **Country Analysis** | Top 20 overall · Movies · TV Shows · Country growth trend (top 5) |
| 5 | **Release Trends** | Combined area line chart · Movie bar · TV Show bar |
| 6 | **Monthly Heatmap** | Color-coded release calendar matrix (2015–2021) |
| 7 | **Ratings** | Distribution bar · Audience segment donut · Movie vs TV split |
| 8 | **Duration** | Runtime histogram · Season count bar · 4 stat highlight cards |
| 9 | **Directors & Cast** | Top 20 directors by title count · Top 20 actors by appearances |
| 10 | **Data Table** | Live search · Column sort · Pagination · CSV export |

---

### Sidebar Filters

All 10 dashboard sections update in real time when filters are applied:

| Filter | Options |
|---|---|
| Category | Movie / TV Show |
| Country | All 81 producing nations |
| Rating | All 14 rating classifications |
| Genre | All 42 genre tags |
| Year Range | 2008 – 2021 (custom from / to) |

**Additional UX features:** active filter chips with one-click removal · sidebar live stats (filtered count, movies, TV shows, countries) · reset all button · CSV export of any filtered/searched view.

---

## 📈 Key Findings

| # | Finding | Data Evidence |
|---|---|---|
| 1 | **Netflix is movie-heavy** | 5,377 Movies (69.1%) vs 2,400 TV Shows (30.9%) |
| 2 | **United States dominates** | 2,884 US titles = 37.1% of the entire catalog |
| 3 | **India is a strong #2** | 956 titles, outpacing UK (577) by a wide margin |
| 4 | **2019 was peak content year** | 2,153 titles added — the highest single-year output |
| 5 | **4.9× growth from 2016 to 2019** | 443 titles in 2016 → 2,153 titles in 2019 |
| 6 | **"International Movies" is #1 genre** | 2,437 appearances — reflects a strong global content push |
| 7 | **TV-MA dominates ratings** | 2,861 titles = 36.8% — Netflix clearly targets adult audiences |
| 8 | **Average movie runtime = 99 minutes** | IQR: 86–114 min · Full range: 3–312 min |
| 9 | **67% of TV shows have only 1 season** | 1,608 of 2,400 shows ended after their first season |
| 10 | **30.6% of titles lack a director** | 2,388 missing — common for stand-up specials & documentaries |

---

## 🛠️ Tech Stack

### Data / Backend

| Tool | Version | Purpose |
|---|---|---|
| Python | 3.8+ | Analysis engine runtime |
| Pandas | ≥ 1.5.0 | Data loading, cleaning, aggregation |
| NumPy | ≥ 1.23.0 | Numerical operations |
| Matplotlib | ≥ 3.6.0 | Notebook static charts |
| Seaborn | ≥ 0.12.0 | Heatmap and statistical charts |
| Jupyter | ≥ 1.0.0 | Interactive notebook environment |

### Frontend / Dashboard

| Tool | Version | Purpose |
|---|---|---|
| HTML5 / CSS3 | — | Layout, typography, theme |
| Vanilla JavaScript | ES2020 | Filtering, sorting, pagination, chart updates |
| Chart.js | 4.4.0 (CDN) | All 15+ interactive visualizations |
| Google Fonts (CDN) | — | Syne (display headers) · Inter (body text) |

> **Zero frontend build tools required.** The dashboard is a single self-contained `index.html` file — no npm, no webpack, no React.

---

## 🧠 Analysis Engine — `utils/analyze.py`

The engine runs 14 modular, well-documented functions:

```
load_and_clean()         → dedup, fill nulls, parse dates, engineer columns
overview()               → 9 headline catalog metrics
category_dist()          → Movie vs TV Show counts
genre_analysis()         → top 20 overall + top 15 per category
country_analysis()       → top 20 + per-category + stacked breakdown top 10
yearly_trends()          → per-year release counts 2008–2021
monthly_heatmap()        → year × month matrix 2015–2021
rating_analysis()        → ordered rating counts + audience segment grouping
duration_analysis()      → histogram bins + season distribution + stat summary
decade_analysis()        → per-decade Movie/TV breakdown
director_analysis()      → top 20 directors by title count
cast_analysis()          → top 20 actors by title appearances
genre_year_trend()       → top 8 genres × year 2015–2021
country_year_trend()     → top 5 countries × year 2015–2021
filter_options()         → all unique values for sidebar dropdown filters
flat_records()           → all 7,777 rows as flat dicts for the data table
```

To regenerate data after updating `Netflix_Dataset.csv`:
```bash
python utils/analyze.py
```

---

## 📓 Jupyter Notebook — `notebooks/Netflix_EDA.ipynb`

12 analysis sections · 13 publication-quality charts · full dark Netflix-branded matplotlib theme.

| Section | Content |
|---|---|
| 01 | Data Loading & Schema Review |
| 02 | Data Cleaning & Feature Engineering |
| 03 | Univariate Exploration |
| 04 | Content Mix → bar chart + donut |
| 05 | Genre Analysis → top 20 + by category + trend line |
| 06 | Country-wise Production → top 20 + category split |
| 07 | Release Year Trends → area line + peak annotation |
| 08 | Monthly Release Patterns → seaborn heatmap |
| 09 | Rating Analysis → bar chart + audience segment donut |
| 10 | Duration Analysis → histogram + season distribution bar |
| 11 | Director & Cast Analysis → top 20 each |
| 12 | Key Findings Summary → 6-panel summary figure + findings table |

All figures are saved automatically as PNG to `notebooks/fig_XX_*.png`.

---

## ⚡ Performance Notes

- `analysis_meta.json` (16 KB) loads first — charts render before the large records file finishes
- `records.json` (1.6 MB) loads independently for the data table
- All 7,777 records are filtered entirely client-side with no server round-trips
- Chart instances are properly destroyed on update to prevent memory leaks
- Intersection Observer keeps sidebar navigation in sync while scrolling

---

## 🤝 Contributing

1. Fork this repository
2. Create a feature branch: `git checkout -b feature/new-analysis`
3. Add a new analysis function to `utils/analyze.py`
4. Add the corresponding chart section to `index.html`
5. Regenerate JSON: `python utils/analyze.py`
6. Open a Pull Request with a clear description of the new insight

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<div align="center">

Built as a data analyst portfolio project · Python · Pandas · Chart.js · HTML/CSS/JS

⭐ **Star this repo if you found it useful**

</div>
