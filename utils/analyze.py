"""
Netflix Data Analysis Engine — Real Dataset
Cleans, processes, and analyzes the Netflix Dataset CSV.
Outputs analysis_meta.json + records.json for the dashboard.
"""
import pandas as pd
import numpy as np
import json
import os
import re
from collections import Counter

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CSV_PATH  = os.path.join(BASE, 'data', 'Netflix_Dataset.csv')
META_OUT  = os.path.join(BASE, 'data', 'analysis_meta.json')
REC_OUT   = os.path.join(BASE, 'data', 'records.json')

# ──────────────────────────────────────────────────────────
# 1. LOAD & CLEAN
# ──────────────────────────────────────────────────────────
def load_and_clean(path: str) -> pd.DataFrame:
    df = pd.read_csv(path)

    # Drop exact duplicates
    before = len(df)
    df.drop_duplicates(inplace=True)
    print(f"  Dropped {before - len(df)} duplicate rows")

    # Strip whitespace on all string columns
    str_cols = df.select_dtypes(include='object').columns
    for col in str_cols:
        df[col] = df[col].str.strip()

    # Standardize Category
    df['Category'] = df['Category'].str.title().replace({
        'Movies': 'Movie', 'Tv Show': 'TV Show', 'Tv Shows': 'TV Show'
    })

    # Fill missing values
    df['Director'] = df['Director'].fillna('Unknown')
    df['Cast']     = df['Cast'].fillna('Unknown')
    df['Country']  = df['Country'].fillna('Unknown')
    df['Rating']   = df['Rating'].fillna('NR')

    # Parse Release_Date → datetime, extract year & month
    df['Release_Date']  = pd.to_datetime(df['Release_Date'], errors='coerce')
    df['Release_Year']  = df['Release_Date'].dt.year
    df['Release_Month'] = df['Release_Date'].dt.month

    # Drop rows where year is unparseable (only 10 rows)
    df = df.dropna(subset=['Release_Year'])
    df['Release_Year']  = df['Release_Year'].astype(int)
    df['Release_Month'] = df['Release_Month'].astype(int)

    # Primary country (first listed)
    df['Primary_Country'] = df['Country'].apply(
        lambda x: x.split(',')[0].strip() if x != 'Unknown' else 'Unknown'
    )

    # Decade
    df['Decade'] = (df['Release_Year'] // 10 * 10).astype(str) + 's'

    # Numeric duration
    df['Duration_Mins'] = df.apply(
        lambda r: int(re.search(r'\d+', str(r['Duration'])).group())
                  if r['Category'] == 'Movie' and re.search(r'\d+', str(r['Duration'])) else None,
        axis=1
    )
    df['Season_Count'] = df.apply(
        lambda r: int(re.search(r'\d+', str(r['Duration'])).group())
                  if r['Category'] == 'TV Show' and re.search(r'\d+', str(r['Duration'])) else None,
        axis=1
    )

    print(f"  Final shape: {df.shape[0]:,} rows × {df.shape[1]} columns")
    return df


# ──────────────────────────────────────────────────────────
# 2. ANALYSIS FUNCTIONS
# ──────────────────────────────────────────────────────────
def overview(df):
    mv = df[df['Category'] == 'Movie']
    tv = df[df['Category'] == 'TV Show']
    return {
        'total':          int(len(df)),
        'movies':         int(len(mv)),
        'shows':          int(len(tv)),
        'countries':      int(df[df['Primary_Country'] != 'Unknown']['Primary_Country'].nunique()),
        'directors':      int(df[df['Director'] != 'Unknown']['Director'].nunique()),
        'year_min':       int(df['Release_Year'].min()),
        'year_max':       int(df['Release_Year'].max()),
        'ratings_count':  int(df['Rating'].nunique()),
        'missing_director_pct': round(df['Director'].eq('Unknown').sum() / len(df) * 100, 1),
    }


def category_dist(df):
    c = df['Category'].value_counts()
    return {'labels': list(c.index), 'values': [int(v) for v in c.values]}


def genre_analysis(df):
    def explode_genres(sub):
        genres = []
        for v in sub['Type'].dropna():
            genres.extend([g.strip() for g in str(v).split(',')])
        return Counter(genres)

    overall = explode_genres(df)
    movie_g  = explode_genres(df[df['Category'] == 'Movie'])
    show_g   = explode_genres(df[df['Category'] == 'TV Show'])

    top_all = overall.most_common(20)
    top_mv  = movie_g.most_common(15)
    top_tv  = show_g.most_common(15)

    return {
        'all':   {'genres': [g for g,_ in top_all], 'counts': [int(c) for _,c in top_all]},
        'movie': {'genres': [g for g,_ in top_mv],  'counts': [int(c) for _,c in top_mv]},
        'show':  {'genres': [g for g,_ in top_tv],  'counts': [int(c) for _,c in top_tv]},
    }


def country_analysis(df):
    known = df[df['Primary_Country'] != 'Unknown']
    top20 = known['Primary_Country'].value_counts().head(20)
    mv    = known[known['Category'] == 'Movie']['Primary_Country'].value_counts().head(15)
    tv    = known[known['Category'] == 'TV Show']['Primary_Country'].value_counts().head(15)

    # Top 10 countries: stacked movie+show breakdown
    top10 = top20.head(10).index.tolist()
    stacked = {}
    for country in top10:
        sub = known[known['Primary_Country'] == country]
        stacked[country] = {
            'Movie':   int((sub['Category'] == 'Movie').sum()),
            'TV Show': int((sub['Category'] == 'TV Show').sum()),
        }

    return {
        'top20':   {'countries': list(top20.index),  'counts': [int(v) for v in top20.values]},
        'movie':   {'countries': list(mv.index),     'counts': [int(v) for v in mv.values]},
        'show':    {'countries': list(tv.index),     'counts': [int(v) for v in tv.values]},
        'stacked': stacked,
    }


def yearly_trends(df):
    # 2008–2021 where we have real data
    sub = df[(df['Release_Year'] >= 2008) & (df['Release_Year'] <= 2021)]
    total = sub.groupby('Release_Year').size()
    movies = sub[sub['Category'] == 'Movie'].groupby('Release_Year').size()
    shows  = sub[sub['Category'] == 'TV Show'].groupby('Release_Year').size()

    years = list(range(2008, 2022))
    return {
        'years':  years,
        'total':  [int(total.get(y, 0)) for y in years],
        'movies': [int(movies.get(y, 0)) for y in years],
        'shows':  [int(shows.get(y, 0))  for y in years],
    }


def monthly_heatmap(df):
    """Release counts by [year, month] for 2015–2021."""
    sub = df[(df['Release_Year'] >= 2015) & (df['Release_Year'] <= 2021)]
    pivot = sub.groupby(['Release_Year', 'Release_Month']).size().unstack(fill_value=0)
    months = list(range(1, 13))
    month_names = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
    years = sorted(pivot.index.tolist())
    data = {}
    for y in years:
        data[str(y)] = [int(pivot.loc[y, m]) if m in pivot.columns else 0 for m in months]
    return {'years': years, 'months': month_names, 'data': data}


def rating_analysis(df):
    order = ['G','TV-G','TV-Y','TV-Y7','TV-Y7-FV','PG','TV-PG','PG-13','TV-14','R','TV-MA','NR','UR','NC-17']
    counts = df['Rating'].value_counts()
    sorted_r = [r for r in order if r in counts.index]
    # append any not in order list
    for r in counts.index:
        if r not in sorted_r:
            sorted_r.append(r)

    mv = df[df['Category'] == 'Movie']['Rating'].value_counts()
    tv = df[df['Category'] == 'TV Show']['Rating'].value_counts()

    # Audience segments
    adult   = int(sum(counts.get(r,0) for r in ['TV-MA','R','NC-17']))
    teen    = int(sum(counts.get(r,0) for r in ['TV-14','PG-13']))
    family  = int(sum(counts.get(r,0) for r in ['G','TV-G','TV-Y','TV-Y7','TV-Y7-FV','PG','TV-PG']))
    unrated = int(sum(counts.get(r,0) for r in ['NR','UR']))

    return {
        'all':      {'ratings': sorted_r, 'counts': [int(counts.get(r,0)) for r in sorted_r]},
        'movie':    {'ratings': list(mv.index[:10]),  'counts': [int(v) for v in mv.values[:10]]},
        'show':     {'ratings': list(tv.index[:10]),  'counts': [int(v) for v in tv.values[:10]]},
        'segments': {
            'labels': ['Adult (TV-MA/R)', 'Teen (TV-14/PG-13)', 'Family (G/PG/TV-G…)', 'Unrated (NR/UR)'],
            'values': [adult, teen, family, unrated],
        }
    }


def duration_analysis(df):
    dur = df[df['Category'] == 'Movie']['Duration_Mins'].dropna()
    seasons = df[df['Category'] == 'TV Show']['Season_Count'].dropna()

    # Histogram with 15-min bins, 60–180+
    bins = list(range(60, 195, 15)) + [320]
    labels = [f'{b}–{b+15}' for b in bins[:-2]] + ['180+']
    hist_counts = []
    for i in range(len(bins) - 1):
        count = int(((dur >= bins[i]) & (dur < bins[i+1])).sum())
        hist_counts.append(count)

    # Season distribution
    sc = seasons.value_counts().sort_index()

    return {
        'avg_mins':   round(float(dur.mean()), 1),
        'median_mins':round(float(dur.median()), 1),
        'min_mins':   int(dur.min()),
        'max_mins':   int(dur.max()),
        'p25':        int(dur.quantile(0.25)),
        'p75':        int(dur.quantile(0.75)),
        'hist_labels':labels,
        'hist_counts':hist_counts,
        'season_labels':[int(k) for k in sc.index],
        'season_counts':[int(v) for v in sc.values],
    }


def decade_analysis(df):
    grp = df.groupby(['Decade', 'Category']).size().unstack(fill_value=0)
    decades = sorted(grp.index.tolist())
    return {
        'decades': decades,
        'movies':  [int(grp.loc[d].get('Movie',  0)) for d in decades],
        'shows':   [int(grp.loc[d].get('TV Show', 0)) for d in decades],
    }


def director_analysis(df):
    top = df[df['Director'] != 'Unknown']['Director'].value_counts().head(20)
    # split dual-name directors
    return {'directors': list(top.index), 'counts': [int(v) for v in top.values]}


def cast_analysis(df):
    all_cast = []
    for v in df[df['Cast'] != 'Unknown']['Cast'].dropna():
        all_cast.extend([c.strip() for c in str(v).split(',')])
    ctr = Counter(all_cast)
    top = ctr.most_common(20)
    return {'actors': [a for a,_ in top], 'counts': [int(c) for _,c in top]}


def genre_year_trend(df):
    """Top 8 genres by year (2015–2021)."""
    top8 = []
    all_genres = []
    for v in df['Type'].dropna():
        all_genres.extend([g.strip() for g in str(v).split(',')])
    top8 = [g for g,_ in Counter(all_genres).most_common(8)]

    sub = df[(df['Release_Year'] >= 2015) & (df['Release_Year'] <= 2021)].copy()
    years = list(range(2015, 2022))
    result = {}
    for genre in top8:
        sub['has_genre'] = sub['Type'].str.contains(re.escape(genre), na=False)
        yr_counts = sub[sub['has_genre']].groupby('Release_Year').size()
        result[genre] = [int(yr_counts.get(y, 0)) for y in years]
    return {'years': years, 'genres': result}


def country_year_trend(df):
    """Top 5 countries content per year 2015–2021."""
    top5 = df[df['Primary_Country'] != 'Unknown']['Primary_Country'].value_counts().head(5).index.tolist()
    sub = df[(df['Release_Year'] >= 2015) & (df['Release_Year'] <= 2021)]
    years = list(range(2015, 2022))
    result = {}
    for c in top5:
        yr = sub[sub['Primary_Country'] == c].groupby('Release_Year').size()
        result[c] = [int(yr.get(y, 0)) for y in years]
    return {'years': years, 'countries': result}


def filter_options(df):
    known_countries = sorted(df[df['Primary_Country'] != 'Unknown']['Primary_Country'].unique().tolist())
    all_genres = sorted(set(
        g.strip() for v in df['Type'].dropna() for g in str(v).split(',')
    ))
    all_ratings = sorted(df['Rating'].dropna().unique().tolist())
    years = sorted(df['Release_Year'].unique().tolist())
    return {
        'categories': ['Movie', 'TV Show'],
        'countries':  known_countries,
        'ratings':    all_ratings,
        'genres':     all_genres,
        'year_min':   int(min(years)),
        'year_max':   int(max(years)),
    }


def flat_records(df):
    cols = ['Title','Category','Primary_Country','Release_Year','Rating','Duration','Type','Director']
    sub = df[cols].copy()
    sub.columns = ['title','category','country','year','rating','duration','genres','director']
    sub['year'] = sub['year'].astype(str)
    return sub.fillna('').to_dict(orient='records')


# ──────────────────────────────────────────────────────────
# 3. MAIN
# ──────────────────────────────────────────────────────────
if __name__ == '__main__':
    print(f"Loading: {CSV_PATH}")
    df = load_and_clean(CSV_PATH)

    print("Running all analyses…")
    meta = {
        'overview':        overview(df),
        'category_dist':   category_dist(df),
        'genres':          genre_analysis(df),
        'countries':       country_analysis(df),
        'yearly':          yearly_trends(df),
        'monthly_heatmap': monthly_heatmap(df),
        'ratings':         rating_analysis(df),
        'duration':        duration_analysis(df),
        'decade':          decade_analysis(df),
        'directors':       director_analysis(df),
        'cast':            cast_analysis(df),
        'genre_year':      genre_year_trend(df),
        'country_year':    country_year_trend(df),
        'filters':         filter_options(df),
    }

    with open(META_OUT, 'w', encoding='utf-8') as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)
    print(f"  → Wrote {META_OUT} ({os.path.getsize(META_OUT)//1024} KB)")

    records = flat_records(df)
    with open(REC_OUT, 'w', encoding='utf-8') as f:
        json.dump(records, f, ensure_ascii=False)
    print(f"  → Wrote {REC_OUT} ({os.path.getsize(REC_OUT)//1024} KB)")
    print(f"  → {len(records):,} records exported")
    print()
    print("Overview:", meta['overview'])
