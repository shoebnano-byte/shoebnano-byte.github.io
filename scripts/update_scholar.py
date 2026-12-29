#!/usr/bin/env python3
"""
Synchronize public Google Scholar metrics and publications via SerpApi,
with automatic Crossref / OpenAlex bibliographic enrichment for new papers.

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
import difflib
import html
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
CROSSREF_ENDPOINT = "https://api.crossref.org/works"
OPENALEX_ENDPOINT = "https://api.openalex.org/works"
POLITE_EMAIL = "mshoeb@yu.ac.kr"

FREE_PLAN_ALLOWANCE = 250
MONTHLY_BUDGET_LIMIT = 200
MAX_PAGES_PER_RUN = 5
MAX_ENRICH_PER_RUN = 15
PAGE_SIZE = 100
REQUEST_TIMEOUT_SECONDS = 25

KST = dt.timezone(dt.timedelta(hours=9), name="KST")
ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT_DIR / "data"

METRICS_PATH = DATA_DIR / "scholar_metrics.json"
SCHOLAR_PUBS_PATH = DATA_DIR / "scholar_publications.json"
VERIFIED_PUBS_PATH = DATA_DIR / "publications.json"
HISTORY_PATH = DATA_DIR / "citation_history.json"
USAGE_PATH = DATA_DIR / "api_usage.json"

STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "based", "by", "for", "from", "in",
    "into", "of", "on", "or", "the", "their", "to", "using", "via", "with",
}

SHOEB_NAME_PATTERNS = (
    re.compile(r"\bmohd\.?\s+shoeb\b", re.IGNORECASE),
    re.compile(r"\bm\.?\s+shoeb\b", re.IGNORECASE),
    re.compile(r"\bshoeb\.?\s+mohd\b", re.IGNORECASE),
)

# Map common HTML sub/sup digits & tags only when stripping Crossref XML markup
SUB_MAP = str.maketrans("0123456789+-=()xy", "₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₓᵧ")
SUP_MAP = str.maketrans("0123456789+-=()", "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾")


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
    """Fold Unicode subscripts/superscripts and punctuation for duplicate detection only."""
    t = (title or "").lower()
    # Fold Unicode subscripts/superscripts back to ASCII for comparison only
    fold = str.maketrans("₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹₊₋ᵧ", "01234567890123456789+-y")
    t = t.translate(fold)
    t = re.sub(r"\s+", " ", t).strip()
    t = re.sub(r"[^a-z0-9]+", "", t)
    return t


def title_tokens(title: str) -> set[str]:
    t = (title or "").lower().translate(str.maketrans("₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹", "01234567890123456789"))
    words = re.findall(r"[a-z0-9]{2,}", t)
    return {w for w in words if w not in STOPWORDS}


def titles_match(a: str, b: str) -> float:
    """Return similarity score in [0, 1]; >= 0.85 indicates the same publication."""
    na, nb = normalize_title(a), normalize_title(b)
    if not na or not nb:
        return 0.0
    if na == nb:
        return 1.0
    # Handle trailing Google Scholar ellipsis truncation
    short_len = min(len(na), len(nb))
    if short_len >= 42 and (na.startswith(nb[:short_len]) or nb.startswith(na[:short_len])):
        return 0.94
    seq = difflib.SequenceMatcher(None, na, nb).ratio()
    if seq >= 0.86:
        return seq
    ta, tb = title_tokens(a), title_tokens(b)
    if ta and tb:
        overlap = len(ta & tb) / min(len(ta), len(tb))
        jaccard = len(ta & tb) / len(ta | tb)
        if jaccard >= 0.78 or (overlap >= 0.90 and len(ta & tb) >= 6):
            return max(seq, overlap * 0.95)
    return seq


def find_verified_match(title: str, year: int | None, verified_pubs: list[dict[str, Any]]) -> dict[str, Any] | None:
    best: dict[str, Any] | None = None
    best_score = 0.0
    for vp in verified_pubs:
        vp_year = vp.get("year")
        # Allow +/- 1 year difference for online-first vs print publication dates
        if year is not None and vp_year is not None and abs(int(year) - int(vp_year)) > 1:
            continue
        score = titles_match(title, vp.get("title", ""))
        if score >= 0.85 and score > best_score:
            best_score = score
            best = vp
    return best


def clean_journal_name(raw_pub: str) -> str:
    """Strip trailing volume/issue/page/year fragments from Scholar publication strings."""
    if not raw_pub:
        return ""
    s = raw_pub.strip()
    # Cut at first comma followed by digits/article numbers or trailing year
    s = re.sub(r"\s+\d+\s*(\([^)]*\))?\s*,.*$", "", s)
    s = re.sub(r",\s*(?:\d+|e\d+).*$", "", s)
    s = re.sub(r"\s+(?:19|20)\d{2}\s*$", "", s)
    return s.strip(" ,.;-")


def classify_topic(title: str, journal: str = "") -> str:
    text = f"{title} {journal}".lower()
    if re.search(r"\breview\b|coordination chemistry reviews|advances in colloid|state-of-the-art|perspective|critical review", text):
        # Keep PFAS reviews discoverable under pfas if specifically PFAS-focused
        if re.search(r"\bpfas\b|\bpfoa\b|forever chemical", text):
            return "pfas"
        if re.search(r"\bsupercapacitor", text):
            return "supercap"
        return "review"
    if re.search(r"\bpfas\b|\bpfoa\b|perfluoro|forever chemical|electrochemical sens|detection of|imprinted.*sens|\bsensor\b", text):
        return "pfas"
    if re.search(r"supercapacitor|capacitor|vartm|charge storage|zn2\+ storage|energy storage|batteries|nanogenerator", text):
        return "supercap"
    if re.search(r"adsorption|remediation|wastewater|desulfurization|dye removal|water purification|waste[- ]to[- ](?:energy|wealth)|heavy metal|antimony|cadmium|nickel removal|lead removal|photocataly", text):
        return "remediation"
    return "other"


def is_shoeb_name(name: str) -> bool:
    return any(pat.search(name or "") for pat in SHOEB_NAME_PATTERNS)


def strip_markup_preserve_sci(text: str) -> str:
    """Convert simple Crossref sub/sup XML tags into clean Unicode while preserving scientific notation."""
    if not text:
        return ""
    s = html.unescape(text)
    s = re.sub(r"<sub>(.*?)</sub>", lambda m: m.group(1).translate(SUB_MAP), s, flags=re.IGNORECASE | re.DOTALL)
    s = re.sub(r"<sup>(.*?)</sup>", lambda m: m.group(1).translate(SUP_MAP), s, flags=re.IGNORECASE | re.DOTALL)
    s = re.sub(r"<[^>]+>", "", s)
    return re.sub(r"\s+", " ", s).strip()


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


def http_get_json(url: str, timeout: int = REQUEST_TIMEOUT_SECONDS) -> dict[str, Any]:
    req = urllib.request.Request(
        url,
        headers={
            "Accept": "application/json",
            "User-Agent": f"MohdShoebWebsiteSync/1.1 (mailto:{POLITE_EMAIL})",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        if resp.status != 200:
            raise RuntimeError(f"Unexpected HTTP status {resp.status}.")
        return json.loads(resp.read().decode("utf-8"))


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
    try:
        payload = http_get_json(url)
    except urllib.error.HTTPError as exc:
        raise RuntimeError(f"SerpApi HTTP error {exc.code}: {exc.reason}") from None
    except urllib.error.URLError as exc:
        raise RuntimeError(f"Network error contacting SerpApi: {sanitize_message(str(exc.reason), api_key)}") from None

    if "error" in payload and payload["error"]:
        raise RuntimeError(f"SerpApi returned error: {sanitize_message(str(payload['error']), api_key)}")
    return payload


def extract_crossref_date(item: dict[str, Any]) -> tuple[int | None, str | None, bool]:
    """Return (year, MM/YYYY or None, date_verified)."""
    for field in ("published-online", "published-print", "issued", "published"):
        parts = ((item.get(field) or {}).get("date-parts") or [[]])[0]
        if parts and len(parts) >= 2 and isinstance(parts[0], int) and isinstance(parts[1], int):
            return parts[0], f"{parts[1]:02d}/{parts[0]}", True
    for field in ("published-online", "published-print", "issued", "published"):
        parts = ((item.get(field) or {}).get("date-parts") or [[]])[0]
        if parts and len(parts) >= 1 and isinstance(parts[0], int):
            return parts[0], None, False
    return None, None, False


def enrich_via_crossref(title: str, year: int | None) -> dict[str, Any] | None:
    try:
        query = urllib.parse.urlencode({
            "query.title": title[:160],
            "rows": "3",
            "mailto": POLITE_EMAIL,
        })
        data = http_get_json(f"{CROSSREF_ENDPOINT}?{query}", timeout=15)
        items = ((data.get("message") or {}).get("items")) or []
        best = None
        best_score = 0.0
        for item in items:
            cr_title = strip_markup_preserve_sci((item.get("title") or [""])[0])
            score = titles_match(title, cr_title)
            if score >= 0.88 and score > best_score:
                best_score = score
                best = item
        if not best:
            return None

        authors_raw = best.get("author") or []
        author_names = []
        for a in authors_raw:
            given = (a.get("given") or "").strip()
            family = (a.get("family") or "").strip()
            full = f"{given} {family}".strip() or a.get("name", "").strip()
            if full:
                author_names.append(full)

        # Verify author list actually includes Mohd Shoeb to prevent false namesake matches
        if author_names and not any(is_shoeb_name(n) for n in author_names):
            return None

        cr_year, cr_date, date_verified = extract_crossref_date(best)
        journal = strip_markup_preserve_sci((best.get("container-title") or [""])[0])
        clean_title = strip_markup_preserve_sci((best.get("title") or [""])[0])
        doi = (best.get("DOI") or "").strip() or None

        role = "coauthor"
        role_verified = False
        if author_names:
            if is_shoeb_name(author_names[0]):
                role = "first"
                role_verified = True
            else:
                role = "coauthor"
                role_verified = False  # Cannot infer corresponding / equal from Crossref alone

        return {
            "source": "crossref",
            "title": clean_title or None,
            "authors": ", ".join(author_names) if author_names else None,
            "journal": journal or None,
            "doi": doi,
            "doi_verified": bool(doi),
            "year": cr_year or year,
            "date": cr_date,
            "date_verified": date_verified,
            "role": role,
            "role_verified": role_verified,
        }
    except Exception:
        return None


def enrich_via_openalex(title: str, year: int | None) -> dict[str, Any] | None:
    try:
        query = urllib.parse.urlencode({
            "search": title[:160],
            "per-page": "3",
            "mailto": POLITE_EMAIL,
        })
        data = http_get_json(f"{OPENALEX_ENDPOINT}?{query}", timeout=15)
        results = data.get("results") or []
        best = None
        best_score = 0.0
        for item in results:
            oa_title = strip_markup_preserve_sci(item.get("display_name") or item.get("title") or "")
            score = titles_match(title, oa_title)
            if score >= 0.88 and score > best_score:
                best_score = score
                best = item
        if not best:
            return None

        authorships = best.get("authorships") or []
        author_names = [
            ((a.get("author") or {}).get("display_name") or "").strip()
            for a in authorships
            if ((a.get("author") or {}).get("display_name") or "").strip()
        ]
        if author_names and not any(is_shoeb_name(n) for n in author_names):
            return None

        pub_date = (best.get("publication_date") or "").strip()
        oa_year = parse_int(best.get("publication_year")) or year
        oa_mm_yyyy = None
        date_verified = False
        if re.match(r"^\d{4}-\d{2}-\d{2}$", pub_date):
            oa_year = int(pub_date[:4])
            oa_mm_yyyy = f"{pub_date[5:7]}/{pub_date[:4]}"
            date_verified = True

        doi_raw = (best.get("doi") or "").strip()
        doi = re.sub(r"^https?://doi\.org/", "", doi_raw, flags=re.IGNORECASE) or None
        journal = strip_markup_preserve_sci((((best.get("primary_location") or {}).get("source")) or {}).get("display_name") or "")

        role = "coauthor"
        role_verified = False
        if author_names and is_shoeb_name(author_names[0]):
            role = "first"
            role_verified = True

        return {
            "source": "openalex",
            "title": strip_markup_preserve_sci(best.get("display_name") or "") or None,
            "authors": ", ".join(author_names) if author_names else None,
            "journal": journal or None,
            "doi": doi,
            "doi_verified": bool(doi),
            "year": oa_year,
            "date": oa_mm_yyyy,
            "date_verified": date_verified,
            "role": role,
            "role_verified": role_verified,
        }
    except Exception:
        return None


def enrich_article(rec: dict[str, Any]) -> bool:
    """Enrich an unmatched Scholar record via Crossref, falling back to OpenAlex."""
    title = rec.get("title") or ""
    year = rec.get("year")
    if not title:
        return False

    info = enrich_via_crossref(title, year) or enrich_via_openalex(title, year)
    rec["enriched_checked"] = True
    if not info:
        rec["journal"] = rec.get("journal") or clean_journal_name(rec.get("publication", ""))
        rec["topic"] = rec.get("topic") or classify_topic(title, rec["journal"])
        return False

    # Preserve original Unicode scientific notation if Scholar title is complete
    if info.get("title") and (len(info["title"]) > len(title) or title.endswith("...")):
        rec["title"] = info["title"]
    if info.get("authors"):
        rec["authors"] = info["authors"]
    rec["journal"] = info.get("journal") or clean_journal_name(rec.get("publication", ""))
    if info.get("doi"):
        rec["doi"] = info["doi"]
        rec["doi_verified"] = True
    if info.get("date"):
        rec["date"] = info["date"]
        rec["date_verified"] = True
    if info.get("year"):
        rec["year"] = info["year"]
    if info.get("role"):
        rec["role"] = info["role"]
        rec["authorship_verified"] = bool(info.get("role_verified"))
    rec["topic"] = rec.get("topic") or classify_topic(rec["title"], rec["journal"])
    rec["metadata_source"] = info["source"]
    return True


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


def is_conference_proceeding(rec: dict[str, Any]) -> bool:
    pub = (rec.get("journal") or rec.get("publication") or "").lower()
    return "aip conference proceedings" in pub or "conference proceedings" in pub


def merge_publications(
    existing_articles: list[dict[str, Any]],
    fetched_articles: list[dict[str, Any]],
    verified_pubs: list[dict[str, Any]],
    timestamp_kst: str,
    enrich_limit: int = MAX_ENRICH_PER_RUN,
) -> tuple[list[dict[str, Any]], int, int]:
    """Merge Scholar records without deleting existing entries or overwriting verified CV fields."""
    by_key: dict[str, dict[str, Any]] = {}
    title_to_key: dict[str, str] = {}

    for art in existing_articles:
        cid = art.get("citation_id")
        nt = normalize_title(art.get("title", ""))
        key = cid or f"t:{nt}:{art.get('year') or ''}"
        rec = dict(art)
        # Re-evaluate fuzzy match against verified CV database
        verified_match = find_verified_match(rec.get("title", ""), rec.get("year"), verified_pubs)
        if verified_match:
            rec["matched_verified_id"] = verified_match.get("id")
            rec["needs_verification"] = False
        else:
            rec["matched_verified_id"] = rec.get("matched_verified_id") or None
            rec["needs_verification"] = True
            rec["journal"] = rec.get("journal") or clean_journal_name(rec.get("publication", ""))
            rec["topic"] = rec.get("topic") or classify_topic(rec.get("title", ""), rec["journal"])
        by_key[key] = rec
        if nt:
            title_to_key[nt] = key

    new_count = 0
    for raw in fetched_articles:
        if not raw.get("title"):
            continue
        cid = raw.get("citation_id")
        nt = normalize_title(raw["title"])
        key = cid if cid in by_key else title_to_key.get(nt) or cid or f"t:{nt}:{raw.get('year') or ''}"
        verified_match = find_verified_match(raw["title"], raw.get("year"), verified_pubs)

        if key in by_key:
            rec = by_key[key]
            rec["citation_id"] = rec.get("citation_id") or cid
            rec["title"] = rec.get("title") or raw["title"]
            # Preserve enriched full author list / journal if already retrieved
            if not rec.get("metadata_source"):
                rec["authors"] = raw["authors"] or rec.get("authors", "")
                rec["journal"] = rec.get("journal") or clean_journal_name(raw["publication"])
            rec["publication"] = raw["publication"] or rec.get("publication", "")
            if not rec.get("date_verified") and raw["year"] is not None:
                rec["year"] = raw["year"]
            rec["citations"] = max(raw["citations"], 0)
            rec["link"] = raw["link"] or rec.get("link")
            rec["last_seen_kst"] = timestamp_kst
            if verified_match:
                rec["matched_verified_id"] = verified_match.get("id")
                rec["needs_verification"] = False
            else:
                rec["topic"] = rec.get("topic") or classify_topic(rec["title"], rec.get("journal", ""))
        else:
            new_count += 1
            journal_clean = clean_journal_name(raw["publication"])
            by_key[key] = {
                "citation_id": cid,
                "title": raw["title"],
                "authors": raw["authors"],
                "publication": raw["publication"],
                "journal": journal_clean,
                "year": raw["year"],
                "date": None,
                "date_verified": False,
                "citations": max(raw["citations"], 0),
                "link": raw["link"],
                "doi": None,
                "doi_verified": False,
                "topic": classify_topic(raw["title"], journal_clean),
                "role": "coauthor",
                "sci_indexed": False,
                "first_seen_kst": timestamp_kst,
                "last_seen_kst": timestamp_kst,
                "matched_verified_id": verified_match.get("id") if verified_match else None,
                "needs_verification": verified_match is None,
                "quartile_verified": bool(verified_match and verified_match.get("quartile_verified")),
                "authorship_verified": bool(verified_match and verified_match.get("authorship_verified")),
                "enriched_checked": False,
            }
            if nt:
                title_to_key[nt] = key

    # Enrich unmatched non-conference records via Crossref / OpenAlex (bounded per run)
    enriched_count = 0
    for rec in by_key.values():
        if enriched_count >= enrich_limit:
            break
        if rec.get("needs_verification") and not rec.get("enriched_checked") and not is_conference_proceeding(rec):
            if enrich_article(rec):
                enriched_count += 1
            elif rec.get("enriched_checked"):
                enriched_count += 1  # Count attempt toward per-run cap

    merged = list(by_key.values())
    def sort_key(a: dict[str, Any]) -> tuple[int, int, int, str]:
        yr = a.get("year") or 0
        mo = 0
        if a.get("date") and "/" in str(a["date"]):
            try:
                mo = int(str(a["date"]).split("/")[0])
            except ValueError:
                mo = 0
        return (yr, mo, a.get("citations") or 0, a.get("title") or "")

    merged.sort(key=sort_key, reverse=True)
    return merged, new_count, enriched_count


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
    parser.add_argument("--enrich-only", action="store_true", help="Run deduplication + Crossref/OpenAlex enrichment without calling SerpApi.")
    parser.add_argument("--enrich-limit", type=int, default=MAX_ENRICH_PER_RUN, help="Max Crossref/OpenAlex lookups per run.")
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

    if args.enrich_only:
        merged_articles, new_count, enriched_count = merge_publications(
            previous_scholar_pubs.get("articles") or [],
            [],
            verified_pubs_doc.get("publications") or [],
            ts_kst,
            enrich_limit=args.enrich_limit,
        )
        matched_cnt = sum(1 for a in merged_articles if not a.get("needs_verification"))
        unmatched_cnt = sum(1 for a in merged_articles if a.get("needs_verification"))
        print(f"ENRICH-ONLY: total={len(merged_articles)}, matched_cv={matched_cnt}, unmatched_new={unmatched_cnt}, enriched={enriched_count}")
        if not args.dry_run:
            previous_scholar_pubs["articles"] = merged_articles
            previous_scholar_pubs["total_stored"] = len(merged_articles)
            atomic_write_json(SCHOLAR_PUBS_PATH, previous_scholar_pubs)
        return 0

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

        merged_articles, new_count, enriched_count = merge_publications(
            previous_scholar_pubs.get("articles") or [],
            fetched_articles,
            verified_pubs_doc.get("publications") or [],
            ts_kst,
            enrich_limit=args.enrich_limit,
        )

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
            "enriched_last_run": enriched_count,
            "articles": merged_articles,
        }

        new_history_doc = update_history(history_doc, ts_date_kst, new_metrics_doc["metrics"], total_listed)
        new_usage_doc = update_usage_file(usage_doc, month_str, requests_made, "success", ts_kst, None)

        print(
            f"OK: citations={extracted['total_citations']}, h={extracted['h_index']}, "
            f"i10={extracted['i10_index']}, pubs_stored={len(merged_articles)}, "
            f"new_pubs={new_count}, enriched={enriched_count}, requests={requests_made}, full_sync={do_full_sync}"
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
            usage_doc = update_usage_file(usage_doc, month_str, requests_made, "failed", ts_kst, safe_err)
            atomic_write_json(USAGE_PATH, usage_doc)
        return 1 if not args.simulate_failure else 0


if __name__ == "__main__":
    raise SystemExit(main())
