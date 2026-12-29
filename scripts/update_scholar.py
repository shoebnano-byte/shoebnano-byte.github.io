#!/usr/bin/env python3
"""
Synchronize public Google Scholar metrics and publications via SerpApi.

Security guarantees:
- Reads API key strictly from environment variable SERPAPI_API_KEY
  (mapped from GitHub Actions repository secret WEBPAGE).
- Never prints, logs, or stores the API key or credential-bearing URLs.
- Validates responses before writing and uses atomic file replacement so
  failed or incomplete runs never overwrite valid data.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import sys
import tempfile
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

AUTHOR_ID = "ikAR72IAAAAJ"
PROFILE_URL = f"https://scholar.google.co.in/citations?hl=en&user={AUTHOR_ID}"
SERPAPI_ENDPOINT = "https://serpapi.com/search.json"
FREE_PLAN_ALLOWANCE = 250
MONTHLY_BUDGET_LIMIT = 200
MAX_PAGES_PER_RUN = 5
PAGE_SIZE = 100
REQUEST_TIMEOUT_SECONDS = 30

KST = dt.timezone(dt.timedelta(hours=9), name="KST")
ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT_DIR / "data"

METRICS_PATH = DATA_DIR / "scholar_metrics.json"
SCHOLAR_PUBS_PATH = DATA_DIR / "scholar_publications.json"
VERIFIED_PUBS_PATH = DATA_DIR / "publications.json"
HISTORY_PATH = DATA_DIR / "citation_history.json"
USAGE_PATH = DATA_DIR / "api_usage.json"


def now_utc() -> dt.datetime:
    return dt.datetime.now(dt.timezone.utc)


def format_utc(ts: dt.datetime) -> str:
    return ts.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def format_kst(ts: dt.datetime) -> str:
    return ts.astimezone(KST).strftime("%Y-%m-%d %H:%M KST")


def sanitize_message(msg: str, api_key: str) -> str:
    cleaned = str(msg)
    if api_key:
        cleaned = cleaned.replace(api_key, "[REDACTED]")
    cleaned = re.sub(r"api_key=[^&\s\"']+", "api_key=[REDACTED]", cleaned, flags=re.IGNORECASE)
    return cleaned[:400]


def normalize_title(title: str) -> str:
    return re.sub(r"[^a-z0-9]+", "", (title or "").lower())


def load_json(path: Path, default: Any) -> Any:
    if not path.exists():
        return default
    with path.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def atomic_write_json(path: Path, data: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(prefix=f".{path.name}.", suffix=".tmp", dir=str(path.parent))
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="\n") as fh:
            json.dump(data, fh, indent=2, ensure_ascii=False)
            fh.write("\n")
            fh.flush()
            os.fsync(fh.fileno())
        os.replace(tmp_name, path)
    except Exception:
        if os.path.exists(tmp_name):
            os.unlink(tmp_name)
        raise


def parse_int(value: Any) -> int | None:
    if isinstance(value, bool) or value is None:
        return None
    if isinstance(value, int):
        return value
    if isinstance(value, str):
        digits = re.sub(r"[^\d]", "", value)
        return int(digits) if digits else None
    return None


def fetch_serpapi_page(api_key: str, start: int = 0) -> dict[str, Any]:
    params = {
        "engine": "google_scholar_author",
        "author_id": AUTHOR_ID,
        "hl": "en",
        "sort": "pubdate",
        "start": str(start),
        "num": str(PAGE_SIZE),
        "api_key": api_key,
    }
    url = f"{SERPAPI_ENDPOINT}?{urllib.parse.urlencode(params)}"
    req = urllib.request.Request(url, headers={"Accept": "application/json", "User-Agent": "scholar-sync/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT_SECONDS) as resp:
            if resp.status != 200:
                raise RuntimeError(f"Unexpected HTTP status {resp.status} from SerpApi.")
            payload = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        raise RuntimeError(f"SerpApi HTTP error {exc.code}: {exc.reason}") from None
    except urllib.error.URLError as exc:
        raise RuntimeError(f"Network error contacting SerpApi: {sanitize_message(str(exc.reason), api_key)}") from None

    if "error" in payload and payload["error"]:
        raise RuntimeError(f"SerpApi returned error: {sanitize_message(str(payload['error']), api_key)}")

    return payload


def extract_metrics(payload: dict[str, Any]) -> dict[str, Any]:
    cited_by = payload.get("cited_by") or {}
    table = cited_by.get("table") or []

    total_citations = None
    recent_citations = None
    h_index = None
    recent_h_index = None
    i10_index = None
    recent_i10_index = None
    recent_label = None

    for row in table:
        if "citations" in row:
            block = row["citations"] or {}
            total_citations = parse_int(block.get("all"))
            for k, v in block.items():
                if k != "all":
                    recent_label = k
                    recent_citations = parse_int(v)
                    break
        elif "h_index" in row:
            block = row["h_index"] or {}
            h_index = parse_int(block.get("all"))
            for k, v in block.items():
                if k != "all":
                    recent_label = recent_label or k
                    recent_h_index = parse_int(v)
                    break
        elif "i10_index" in row:
            block = row["i10_index"] or {}
            i10_index = parse_int(block.get("all"))
            for k, v in block.items():
                if k != "all":
                    recent_label = recent_label or k
                    recent_i10_index = parse_int(v)
                    break

    graph = cited_by.get("graph") or []
    annual_citations = []
    for entry in graph:
        year = parse_int(entry.get("year"))
        citations = parse_int(entry.get("citations"))
        if year is not None and citations is not None:
            annual_citations.append({"year": year, "citations": citations})
    annual_citations.sort(key=lambda item: item["year"])

    return {
        "total_citations": total_citations,
        "h_index": h_index,
        "i10_index": i10_index,
        "recent_period_label": recent_label,
        "recent_citations": recent_citations,
        "recent_h_index": recent_h_index,
        "recent_i10_index": recent_i10_index,
        "annual_citations": annual_citations,
    }


def validate_metrics(extracted: dict[str, Any], previous_metrics: dict[str, Any]) -> None:
    total = extracted.get("total_citations")
    h_idx = extracted.get("h_index")
    i10_idx = extracted.get("i10_index")

    if total is None or h_idx is None or i10_idx is None:
        raise ValueError("Missing required Google Scholar metrics (citations, h-index, or i10-index).")

    prev = (previous_metrics or {}).get("metrics") or {}
    prev_total = prev.get("total_citations")
    prev_h = prev.get("h_index")

    if total <= 0 and (prev_total or 0) > 0:
        raise ValueError("Rejected suspicious zero total_citations response.")
    if prev_total and total < int(prev_total * 0.5):
        raise ValueError("Rejected suspicious >50% drop in total_citations.")
    if prev_h and h_idx == 0:
        raise ValueError("Rejected suspicious zero h_index response.")


def parse_article(raw: dict[str, Any]) -> dict[str, Any]:
    cited_by = raw.get("cited_by") or {}
    year = parse_int(raw.get("year"))
    return {
        "citation_id": raw.get("citation_id"),
        "title": (raw.get("title") or "").strip(),
        "authors": (raw.get("authors") or "").strip(),
        "publication": (raw.get("publication") or "").strip(),
        "year": year,
        "citations": parse_int(cited_by.get("value")) or 0,
        "link": raw.get("link") or None,
    }


def merge_publications(
    existing_articles: list[dict[str, Any]],
    fetched_articles: list[dict[str, Any]],
    verified_pubs: list[dict[str, Any]],
    timestamp_kst: str,
) -> tuple[list[dict[str, Any]], int]:
    """Merge Scholar records without deleting existing entries or overwriting verified CV fields."""
    verified_by_title = {normalize_title(p.get("title", "")): p for p in verified_pubs}

    by_key: dict[str, dict[str, Any]] = {}
    title_to_key: dict[str, str] = {}

    for art in existing_articles:
        cid = art.get("citation_id")
        nt = normalize_title(art.get("title", ""))
        key = cid or f"t:{nt}:{art.get('year') or ''}"
        by_key[key] = dict(art)
        if nt:
            title_to_key[nt] = key

    new_count = 0
    for raw in fetched_articles:
        if not raw.get("title"):
            continue
        cid = raw.get("citation_id")
        nt = normalize_title(raw["title"])
        key = cid if cid in by_key else title_to_key.get(nt) or cid or f"t:{nt}:{raw.get('year') or ''}"
        verified_match = verified_by_title.get(nt)

        if key in by_key:
            rec = by_key[key]
            # Preserve existing metadata if newly fetched field is empty
            rec["citation_id"] = rec.get("citation_id") or cid
            rec["title"] = rec.get("title") or raw["title"]
            rec["authors"] = raw["authors"] or rec.get("authors", "")
            rec["publication"] = raw["publication"] or rec.get("publication", "")
            rec["year"] = raw["year"] if raw["year"] is not None else rec.get("year")
            rec["citations"] = max(raw["citations"], 0)
            rec["link"] = raw["link"] or rec.get("link")
            rec["last_seen_kst"] = timestamp_kst
            if verified_match:
                rec["matched_verified_id"] = verified_match.get("id")
                rec["needs_verification"] = False
        else:
            new_count += 1
            by_key[key] = {
                "citation_id": cid,
                "title": raw["title"],
                "authors": raw["authors"],
                "publication": raw["publication"],
                "year": raw["year"],
                "citations": max(raw["citations"], 0),
                "link": raw["link"],
                "first_seen_kst": timestamp_kst,
                "last_seen_kst": timestamp_kst,
                "matched_verified_id": verified_match.get("id") if verified_match else None,
                "needs_verification": verified_match is None,
                "doi_verified": bool(verified_match and verified_match.get("doi_verified")),
                "quartile_verified": bool(verified_match and verified_match.get("quartile_verified")),
                "authorship_verified": bool(verified_match and verified_match.get("authorship_verified")),
            }
            if nt:
                title_to_key[nt] = key

    merged = list(by_key.values())
    merged.sort(key=lambda a: (a.get("year") or 0, a.get("citations") or 0, a.get("title") or ""), reverse=True)
    return merged, new_count


def update_usage_file(
    usage: dict[str, Any],
    month_str: str,
    requests_made: int,
    status: str,
    timestamp_kst: str,
    error_summary: str | None = None,
) -> dict[str, Any]:
    if usage.get("month") != month_str:
        usage["month"] = month_str
        usage["requests_used"] = 0
    usage["schema_version"] = 1
    usage["service"] = "SerpApi (Free Plan)"
    usage["free_plan_monthly_allowance"] = FREE_PLAN_ALLOWANCE
    usage["monthly_budget_limit"] = MONTHLY_BUDGET_LIMIT
    usage["requests_used"] = int(usage.get("requests_used") or 0) + requests_made
    usage["last_run_kst"] = timestamp_kst
    usage["last_run_requests"] = requests_made
    usage["last_run_status"] = status
    usage["last_error_summary"] = error_summary
    return usage


def update_history(
    history: dict[str, Any],
    date_kst: str,
    metrics: dict[str, Any],
    total_listed: int,
) -> dict[str, Any]:
    snapshots = list(history.get("snapshots") or [])
    entry = {
        "date_kst": date_kst,
        "total_citations": metrics["total_citations"],
        "h_index": metrics["h_index"],
        "i10_index": metrics["i10_index"],
        "recent_citations": metrics["recent_citations"],
        "recent_h_index": metrics["recent_h_index"],
        "recent_i10_index": metrics["recent_i10_index"],
        "total_listed_publications": total_listed,
    }
    replaced = False
    for i, existing in enumerate(snapshots):
        if existing.get("date_kst") == date_kst:
            snapshots[i] = entry
            replaced = True
            break
    if not replaced:
        snapshots.append(entry)
    snapshots.sort(key=lambda s: s.get("date_kst") or "")
    history["schema_version"] = 1
    history["description"] = (
        "Daily historical snapshots appended automatically after successful Google Scholar "
        "synchronizations. No historical values are fabricated."
    )
    history["snapshots"] = snapshots
    return history


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync Google Scholar metrics via SerpApi.")
    parser.add_argument("--full", action="store_true", help="Paginate through all publication pages.")
    parser.add_argument("--dry-run", action="store_true", help="Fetch and validate without writing JSON files.")
    parser.add_argument("--simulate-failure", action="store_true", help="Test fallback handling without calling SerpApi.")
    args = parser.parse_args()

    ts = now_utc()
    ts_utc = format_utc(ts)
    ts_kst = format_kst(ts)
    ts_date_kst = ts.astimezone(KST).strftime("%Y-%m-%d")
    month_str = ts.astimezone(KST).strftime("%Y-%m")
    is_sunday = ts.astimezone(KST).weekday() == 6
    do_full_sync = args.full or is_sunday or os.environ.get("FULL_SYNC", "").lower() in ("1", "true", "yes")

    previous_metrics = load_json(METRICS_PATH, {})
    previous_scholar_pubs = load_json(SCHOLAR_PUBS_PATH, {"articles": []})
    verified_pubs_doc = load_json(VERIFIED_PUBS_PATH, {"publications": []})
    history_doc = load_json(HISTORY_PATH, {"snapshots": []})
    usage_doc = load_json(USAGE_PATH, {"month": month_str, "requests_used": 0})

    # Budget check before making any network call
    used_this_month = int(usage_doc.get("requests_used") or 0) if usage_doc.get("month") == month_str else 0
    if not args.simulate_failure and used_this_month >= MONTHLY_BUDGET_LIMIT:
        msg = f"Monthly SerpApi budget limit ({MONTHLY_BUDGET_LIMIT}) reached; preserving existing data."
        print(f"SKIPPED: {msg}")
        if not args.dry_run:
            usage_doc = update_usage_file(usage_doc, month_str, 0, "budget_limit_reached", ts_kst, msg)
            atomic_write_json(USAGE_PATH, usage_doc)
        return 0

    api_key = os.environ.get("SERPAPI_API_KEY", "").strip()
    requests_made = 0

    try:
        if args.simulate_failure:
            raise RuntimeError("Simulated API failure for fallback verification.")
        if not api_key:
            raise RuntimeError("Environment variable SERPAPI_API_KEY is not set.")

        first_page = fetch_serpapi_page(api_key, start=0)
        requests_made += 1

        extracted = extract_metrics(first_page)
        validate_metrics(extracted, previous_metrics)

        fetched_articles = [parse_article(a) for a in (first_page.get("articles") or [])]
        pagination = first_page.get("serpapi_pagination") or {}
        has_more = bool(pagination.get("next"))

        pages_fetched = 1
        while do_full_sync and has_more and pages_fetched < MAX_PAGES_PER_RUN:
            if used_this_month + requests_made >= MONTHLY_BUDGET_LIMIT:
                print("Budget cap reached mid-pagination; stopping further page fetches safely.")
                break
            next_start = pages_fetched * PAGE_SIZE
            page = fetch_serpapi_page(api_key, start=next_start)
            requests_made += 1
            pages_fetched += 1
            page_articles = [parse_article(a) for a in (page.get("articles") or [])]
            if not page_articles:
                break
            fetched_articles.extend(page_articles)
            has_more = bool((page.get("serpapi_pagination") or {}).get("next"))

        merged_articles, new_count = merge_publications(
            previous_scholar_pubs.get("articles") or [],
            fetched_articles,
            verified_pubs_doc.get("publications") or [],
            ts_kst,
        )

        # Conservative total listed publication count:
        # Use exact retrieved count when full sync completed; otherwise max of previous total and current retrieved
        if do_full_sync and not has_more:
            total_listed = len(merged_articles)
        else:
            prev_total_listed = ((previous_metrics.get("metrics") or {}).get("total_listed_publications")) or 0
            total_listed = max(prev_total_listed, len(merged_articles))

        author_info = first_page.get("author") or {}
        new_metrics_doc = {
            "schema_version": 1,
            "author_id": AUTHOR_ID,
            "author_name": author_info.get("name") or "Mohd Shoeb",
            "profile_url": PROFILE_URL,
            "sync_status": "ok",
            "data_source": "google_scholar_serpapi",
            "last_successful_update_utc": ts_utc,
            "last_successful_update_kst": ts_kst,
            "last_attempt_utc": ts_utc,
            "last_attempt_status": "success",
            "metrics": {
                "total_citations": extracted["total_citations"],
                "h_index": extracted["h_index"],
                "i10_index": extracted["i10_index"],
                "recent_period_label": extracted["recent_period_label"],
                "recent_citations": extracted["recent_citations"],
                "recent_h_index": extracted["recent_h_index"],
                "recent_i10_index": extracted["recent_i10_index"],
                "total_listed_publications": total_listed,
            },
            "annual_citations": extracted["annual_citations"],
        }

        new_scholar_pubs_doc = {
            "schema_version": 1,
            "author_id": AUTHOR_ID,
            "last_successful_update_kst": ts_kst,
            "last_full_sync_kst": ts_kst if (do_full_sync and not has_more) else previous_scholar_pubs.get("last_full_sync_kst"),
            "total_stored": len(merged_articles),
            "newly_detected_last_run": new_count,
            "articles": merged_articles,
        }

        new_history_doc = update_history(history_doc, ts_date_kst, new_metrics_doc["metrics"], total_listed)
        new_usage_doc = update_usage_file(usage_doc, month_str, requests_made, "success", ts_kst, None)

        print(
            f"OK: citations={extracted['total_citations']}, h={extracted['h_index']}, "
            f"i10={extracted['i10_index']}, pubs_stored={len(merged_articles)}, "
            f"new_pubs={new_count}, requests={requests_made}, full_sync={do_full_sync}"
        )

        if not args.dry_run:
            atomic_write_json(METRICS_PATH, new_metrics_doc)
            atomic_write_json(SCHOLAR_PUBS_PATH, new_scholar_pubs_doc)
            atomic_write_json(HISTORY_PATH, new_history_doc)
            atomic_write_json(USAGE_PATH, new_usage_doc)
        return 0

    except Exception as exc:
        safe_err = sanitize_message(str(exc), api_key)
        print(f"ERROR (existing data preserved): {safe_err}", file=sys.stderr)
        if not args.dry_run and not args.simulate_failure:
            # Record failed attempt metadata ONLY in api_usage.json; never touch metrics/publications/history
            usage_doc = update_usage_file(usage_doc, month_str, requests_made, "failed", ts_kst, safe_err)
            atomic_write_json(USAGE_PATH, usage_doc)
        return 1 if not args.simulate_failure else 0


if __name__ == "__main__":
    raise SystemExit(main())
