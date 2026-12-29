# Dr. Mohd Shoeb — Academic Website

A responsive, single-page academic portfolio hosted on **GitHub Pages** (`https://shoebnano-byte.github.io/`), featuring an automatically synchronized **Research Impact Dashboard** connected to Google Scholar via **SerpApi (Free Plan)** and **GitHub Actions**.

## Google Scholar Integration Architecture

- **Author ID:** `ikAR72IAAAAJ`
- **Google Scholar profile:** https://scholar.google.co.in/citations?hl=en&user=ikAR72IAAAAJ
- **Retrieval service:** SerpApi Google Scholar Author API (`engine=google_scholar_author`, `sort=pubdate`, `num=100`)
- **GitHub Actions repository secret:** `WEBPAGE` (never hardcoded or exposed in client-side code)
- **Environment variable in workflow & Python script:** `SERPAPI_API_KEY` (`${{ secrets.WEBPAGE }}`)
- **Target operating cost:** **$0 / month** (Free Plan allowance: 250 searches/month; script enforces a conservative hard budget of **200 searches/month**)
- **Synchronization schedule:** Every **24 hours** (`cron: '17 18 * * *'`, approx. **3:17 AM KST** daily) plus manual execution via `workflow_dispatch`

### Estimated Monthly API Usage
| Task | Frequency | Est. Requests / Month |
|---|---|---:|
| Metrics + annual citations + latest 100 papers | Daily | ~31 |
| Full paginated publication sweep (if >100 papers) | Weekly (Sundays) | ~4–8 |
| Manual runs & occasional retries | On demand | ~10–15 |
| **Total estimated** | | **~45–54 / 250** |

## Centralized Data Files (`data/`)

| File | Maintained By | Purpose |
|---|---|---|
| `data/scholar_metrics.json` | GitHub Actions (auto) | Live total citations, h-index, i10-index, recent-period metrics, annual citation counts, last sync timestamp (KST) |
| `data/scholar_publications.json` | GitHub Actions (auto) | Synchronized Google Scholar publications with citation counts and verification flags |
| `data/citation_history.json` | GitHub Actions (auto) | One snapshot appended per successful daily sync (never fabricated) |
| `data/api_usage.json` | GitHub Actions (auto) | Monthly SerpApi request counter & sanitized run status |
| `data/publications.json` | Manually verified | Verified academic publication database (82 CV SCI-indexed papers) |
| `data/publication_classification.json` | Manually verified | SCI/SCIE count (`82`), Q1 percentage (`80%`), JCR classifications, authorship counts, and CV fallbacks |

## Manual Workflow Execution
1. Open the repository on GitHub → **Actions** tab.
2. Select **Update Google Scholar Metrics**.
3. Click **Run workflow** (optionally check **Run full paginated publication sync** to retrieve pages beyond the latest 100 records).

## Updating SCI/SCIE Counts & Q1 Percentages Manually
1. Edit [`data/publication_classification.json`](data/publication_classification.json):
   - Update `sci_scie_indexed_publications`
   - Update `q1_journal_percentage` and `jcr_quartile_distribution`
   - Update `last_manually_verified`
2. Edit [`data/publications.json`](data/publications.json) when verifying newly detected Google Scholar papers (set `doi`, `doi_verified`, `quartile`, `quartile_verified`, `sci_indexed`, `role`, and `authorship_verified`).
3. Commit and push to `main`. Authorship summary counts and publication charts recalculate automatically.

## Publication Verification Procedure
Newly discovered papers from Google Scholar appear in `data/scholar_publications.json` with `needs_verification: true` and are highlighted below the main Publications list. They never overwrite verified records in `data/publications.json` and are never automatically counted as SCI/SCIE-indexed until manually reviewed and added.

## Error Handling & Security
- Browser JavaScript fetches **only** public static JSON files under `data/`. It never calls SerpApi directly.
- `scripts/update_scholar.py` reads `SERPAPI_API_KEY` solely from environment variables, strips credentials from any error message, validates responses (rejects empty/zero/corrupt payloads), writes files atomically, and retains previously valid data if an API call fails.
- Run a local fallback check anytime with:
  ```bash
  python3 scripts/update_scholar.py --simulate-failure
  ```

## Troubleshooting
- **Workflow says secret `WEBPAGE` is not accessible:** Confirm **Settings → Secrets and variables → Actions → Repository secrets** contains `WEBPAGE` (and that the run isn't triggered from an untrusted fork).
- **Dashboard shows "Pending initial synchronization":** Trigger **Update Google Scholar Metrics** manually once after merging to `main`.
- **Budget limit reached:** Inspect `data/api_usage.json`; existing data remains safe and syncing resumes automatically the next month.
- **GitHub Pages didn't update after an automated commit:** Legacy Pages ignores pushes made by `GITHUB_TOKEN`, so the workflow explicitly calls `POST /repos/{owner}/{repo}/pages/builds` on `main`. Check the **Trigger GitHub Pages rebuild** step in Actions logs.

## GitHub Pages Deployment
- Repository: `shoebnano-byte/shoebnano-byte.github.io`
- Source: `main` branch, `/ (root)`
- Live URL: `https://shoebnano-byte.github.io/`
