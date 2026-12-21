#!/usr/bin/env python3
"""Refresh prices-snapshot.js from the WFP food price datasets on HDX.

Sources: World Food Programme (WFP) VAM food prices for Kenya, Ethiopia and
Malawi, published on the Humanitarian Data Exchange (HDX). Licence: CC BY-IGO.
Dataset pages:
  https://data.humdata.org/dataset/wfp-food-prices-for-kenya
  https://data.humdata.org/dataset/wfp-food-prices-for-ethiopia
  https://data.humdata.org/dataset/wfp-food-prices-for-malawi

For each country the script downloads the dataset metadata (to verify the
licence) and the CSV, keeps the real monthly records the app shows (white dry
maize and tomatoes for the three markets with the most months of data that
report both crops), and writes prices-snapshot.js with the three-country
PRICE_SNAPSHOTS object (keyed ke, et, mw) plus the PRICE_SNAPSHOT =
PRICE_SNAPSHOTS.ke alias the app uses. Every other country in the file is kept
when one country's source has not changed.

Run:
  python3 scripts/update_prices.py
  python3 scripts/update_prices.py /path/to/cache-folder
  python3 scripts/update_prices.py --retrieved 2026-12-20 --out /tmp/regen.js
  python3 scripts/update_prices.py /path/to/cache-folder --offline --out /tmp/regen.js
  python3 scripts/update_prices.py --check

A cache folder holds the three CSV files (wfp_food_prices_ken.csv,
wfp_food_prices_eth.csv, wfp_food_prices_mwi.csv) and, for --offline, the HDX
metadata for each dataset saved as <slug>.meta.json (for example
wfp-food-prices-for-kenya.meta.json, the package_show JSON or its "result").
"""
import argparse
import csv
import datetime as dt
import io
import json
import re
import sys
import urllib.request
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "prices-snapshot.js"
SOURCE_NAME = "World Food Programme (WFP) VAM food prices, via the Humanitarian Data Exchange (HDX)"
LICENCE = "CC BY-IGO"
LICENCE_NAME = "Creative Commons Attribution for Intergovernmental Organisations (CC BY-IGO)"
LICENCE_URL = "http://creativecommons.org/licenses/by/3.0/igo/legalcode"
DATASET_PAGE = "https://data.humdata.org/dataset/"
PACKAGE_API = "https://data.humdata.org/api/3/action/package_show?id="
SERIES_START = "2025-01-01"
MAX_MARKETS = 3
TREND = " Changes compare with the same month 3 or 12 months earlier."

# The three countries in the snapshot, in output order. Each country lists the
# two commodities the app shows and the exact source rows they come from
# (currency, price type, price flag, unit). "min"/"max" reject broken prices.
COUNTRIES = [
    {
        "code": "ke",
        "country": "Kenya",
        "slug": "wfp-food-prices-for-kenya",
        "csvFile": "wfp_food_prices_ken.csv",
        "currency": "KES",
        "priceType": "Wholesale",
        "priceFlag": "actual",
        "note": "Real monthly WFP wholesale market prices, not farmgate or today's local prices." + TREND,
        "commodities": [
            {"name": "Maize (white, dry)", "crop": "maize", "unit": "90 kg bag", "weightKg": 90, "rawUnit": "90 KG", "min": 1500, "max": 12000},
            {"name": "Tomatoes", "crop": "tomato", "unit": "64 kg crate", "weightKg": 64, "rawUnit": "64 KG", "min": 800, "max": 30000},
        ],
    },
    {
        "code": "et",
        "country": "Ethiopia",
        "slug": "wfp-food-prices-for-ethiopia",
        "csvFile": "wfp_food_prices_eth.csv",
        "currency": "ETB",
        "priceType": "Retail",
        "priceFlag": "actual",
        "note": "Real monthly WFP retail market prices, not farmgate or today's local prices." + TREND,
        "commodities": [
            {"name": "Maize (white)", "crop": "maize", "unit": "100 kg bag", "weightKg": 100, "rawUnit": "100 KG", "min": 1000, "max": 100000},
            {"name": "Tomatoes", "crop": "tomato", "unit": "1 kg", "weightKg": 1, "rawUnit": "KG", "min": 5, "max": 5000},
        ],
    },
    {
        "code": "mw",
        "country": "Malawi",
        "slug": "wfp-food-prices-for-malawi",
        "csvFile": "wfp_food_prices_mwi.csv",
        "currency": "MWK",
        "priceType": "Retail",
        "priceFlag": "aggregate",
        "note": "Real monthly WFP retail market average (aggregate) prices, not farmgate or today's local prices." + TREND,
        "commodities": [
            {"name": "Maize", "crop": "maize", "unit": "1 kg", "weightKg": 1, "rawUnit": "KG", "min": 100, "max": 50000},
            {"name": "Tomatoes", "crop": "tomato", "unit": "1 kg", "weightKg": 1, "rawUnit": "KG", "min": 100, "max": 50000},
        ],
    },
]


def fetch(url: str, timeout: int = 90) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "Mavuno-build/1.0"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def fetch_metadata(country: dict, cache_dir, offline: bool = False):
    """HDX dataset metadata, from the cache folder when present, else the HDX API."""
    cached = (Path(cache_dir) / (country["slug"] + ".meta.json")) if cache_dir is not None else None
    if cached is not None and cached.exists():
        meta = json.loads(cached.read_text(encoding="utf-8"))
        return meta.get("result", meta)
    if offline:
        raise SystemExit("%s: cached metadata %s.meta.json is required with --offline" % (country["code"], country["slug"]))
    meta = json.loads(fetch(PACKAGE_API + country["slug"], 45).decode("utf-8"))["result"]
    licence_id = (meta.get("license_id") or "").lower()
    licence_title = meta.get("license_title") or ""
    if "cc-by-igo" not in licence_id and "CC BY-IGO" not in licence_title:
        raise SystemExit("%s: HDX metadata licence is not CC BY-IGO: %r / %r" % (country["slug"], licence_id, licence_title))
    return meta


def fetch_csv(country: dict, csv_url: str, cache_dir) -> str:
    if cache_dir is not None:
        cached = Path(cache_dir) / country["csvFile"]
        if cached.exists():
            raw = cached.read_bytes()
        else:
            raise SystemExit("%s: cached CSV %s not found in %s" % (country["code"], country["csvFile"], cache_dir))
    else:
        raw = fetch(csv_url, 120)
    if not raw.lstrip().lower().startswith(b"date,"):
        raise SystemExit("%s: HDX download did not return the expected CSV" % country["code"])
    return raw.decode("utf-8-sig")


def months_back(date_iso: str, months: int) -> str:
    d = dt.date.fromisoformat(date_iso)
    y = d.year
    m = d.month - months
    while m <= 0:
        m += 12
        y -= 1
    try:
        return dt.date(y, m, d.day).isoformat()
    except ValueError:
        return dt.date(y, m, 28).isoformat()


def trend(points, latest_date: str, months: int):
    by_date = {p[0]: p[1] for p in points}
    old_key = months_back(latest_date, months)
    latest = by_date.get(latest_date)
    old = by_date.get(old_key)
    if old is None or latest is None or old <= 0:
        return None
    return (latest - old) / old * 100.0


def build_country(country: dict, meta: dict, text: str, today: str):
    """Return (snapshot_entry, summary_lines) for one country."""
    resources = meta.get("resources") or []
    csv_res = [r for r in resources if (r.get("format") or "").upper() == "CSV" and (r.get("url") or "").endswith("/" + country["csvFile"])]
    if not csv_res:
        csv_res = [r for r in resources if (r.get("format") or "").upper() == "CSV"]
    if not csv_res:
        raise SystemExit("%s: HDX metadata has no CSV resource" % country["slug"])
    csv_url = csv_res[0]["url"]

    rows = list(csv.DictReader(io.StringIO(text)))
    if not rows:
        raise SystemExit("%s: CSV has no rows" % country["code"])
    valid_dates = sorted({r["date"] for r in rows if re.fullmatch(r"\d{4}-\d{2}-\d{2}", r["date"] or "") and r["date"] <= today})
    if not valid_dates:
        raise SystemExit("%s: CSV has no valid dates" % country["code"])
    latest = valid_dates[-1]

    # Verified records only: this country's currency, price type and price flag,
    # the exact unit of the commodity, and a sane price.
    cleaned = []
    for spec in country["commodities"]:
        for r in rows:
            if r["commodity"] != spec["name"]:
                continue
            if r["currency"] != country["currency"] or r["pricetype"] != country["priceType"] or r["priceflag"] != country["priceFlag"]:
                continue
            if (r["unit"] or "").strip().upper() != spec["rawUnit"]:
                continue
            try:
                price = float(r["price"])
            except (TypeError, ValueError):
                continue
            if not (spec["min"] <= price <= spec["max"]):
                continue
            if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", r["date"] or "") or r["date"] > today:
                continue
            cleaned.append({
                "date": r["date"], "market": r["market"], "region": r["admin1"],
                "commodity": r["commodity"], "crop": spec["crop"], "price": round(price, 2),
            })

    latest_by_crop = {
        spec["crop"]: {r["market"] for r in cleaned if r["crop"] == spec["crop"] and r["date"] == latest}
        for spec in country["commodities"]
    }
    common = sorted(set.intersection(*latest_by_crop.values()))
    if not common:
        raise SystemExit("%s: no market has verified rows for both crops on the latest date %s" % (country["code"], latest))

    # Markets with the most monthly points in the recent window (ties by name).
    counts = defaultdict(int)
    for r in cleaned:
        if r["market"] in common and r["date"] >= SERIES_START:
            counts[r["market"]] += 1
    markets = sorted(common, key=lambda m: (-counts[m], m))[:MAX_MARKETS]
    markets.sort()

    series = []
    summary = []
    total_points = 0
    for spec in country["commodities"]:
        market_blocks = []
        for m in markets:
            pts = sorted(
                [r for r in cleaned if r["crop"] == spec["crop"] and r["market"] == m
                 and r["date"] >= SERIES_START and r["date"] <= latest],
                key=lambda r: r["date"],
            )
            by_date = {}
            for r in pts:
                by_date[r["date"]] = r["price"]
            points = [[d, p] for d, p in sorted(by_date.items())]
            if not points:
                continue
            total_points += len(points)
            region = next(r["region"] for r in pts if r["market"] == m)
            market_blocks.append({"market": m, "region": region, "points": points})
            t3 = trend(points, latest, 3)
            t12 = trend(points, latest, 12)
            summary.append((spec["crop"], m, len(points), points[0][0], points[-1][0], points[-1][1], t3, t12))
        if not market_blocks:
            raise SystemExit("%s: no verified rows for %s" % (country["code"], spec["name"]))
        series.append({
            "crop": spec["crop"],
            "commodity": spec["name"],
            "priceType": country["priceType"],
            "priceFlag": country["priceFlag"],
            "currency": country["currency"],
            "unit": spec["unit"],
            "unitKg": spec["weightKg"],
            "source": DATASET_PAGE + country["slug"],
            "licence": LICENCE,
            "markets": market_blocks,
        })

    if len(series) != 2 or total_points < 24:
        raise SystemExit("%s: unexpected series shape: %d crops, %d points" % (country["code"], len(series), total_points))
    longest = max(len(blk["points"]) for s in series for blk in s["markets"])
    if longest < 12:
        raise SystemExit("%s: longest market series is only %d points; expected at least 12" % (country["code"], longest))
    for s in series:
        for blk in s["markets"]:
            if blk["points"][-1][0] != latest:
                raise SystemExit("%s: market %s (%s) latest point %s is not on data date %s" % (country["code"], blk["market"], s["crop"], blk["points"][-1][0], latest))

    entry = {
        "country": country["country"],
        "regionCode": country["code"],
        "dataset": meta.get("title") or (country["country"] + " - Food Prices"),
        "source": SOURCE_NAME,
        "datasetPage": DATASET_PAGE + country["slug"],
        "csvUrl": csv_url,
        "licence": LICENCE,
        "licenceName": meta.get("license_title") or LICENCE_NAME,
        "licenceUrl": meta.get("license_url") or LICENCE_URL,
        "retrieved": today,
        "dataDate": latest,
        "hdxLastModified": meta.get("last_modified"),
        "note": country["note"],
        "series": series,
    }
    lines = []
    for crop, m, n, first, last, price, t3, t12 in summary:
        fmt = lambda v: "n/a" if v is None else "%+.1f%%" % v
        lines.append("  %-6s %-26s %2d points %s..%s latest %s 3m %s 12m %s" % (crop, m, n, first, last, price, fmt(t3), fmt(t12)))
    return entry, lines


def render(snapshots: dict, verified_on: str) -> str:
    countries = ", ".join(c["country"] for c in COUNTRIES)
    return (
        "/* Generated by scripts/update_prices.py. Do not edit by hand.\n"
        "   Sources: World Food Programme (WFP) VAM food prices via HDX.\n"
        "   Licence: %s. Countries: %s.\n"
        "   Verified against HDX metadata and CSV on %s. */\n"
        "var PRICE_SNAPSHOTS = %s;\n"
        "var PRICE_SNAPSHOT = PRICE_SNAPSHOTS.ke;\n"
        % (LICENCE, countries, verified_on, json.dumps(snapshots, ensure_ascii=False, separators=(",", ":")))
    )


def recorded_retrieved(path: Path):
    """The retrieved date already written in an existing snapshot file, if readable."""
    if not path.exists():
        return None
    text = path.read_text(encoding="utf-8")
    m = re.search(r'"retrieved"\s*:\s*"(\d{4}-\d{2}-\d{2})"', text)
    return m.group(1) if m else None


def main() -> None:
    ap = argparse.ArgumentParser(description="Refresh prices-snapshot.js from the WFP HDX datasets for Kenya, Ethiopia and Malawi.")
    ap.add_argument("cache_dir", nargs="?", help="folder with cached CSVs (wfp_food_prices_ken.csv, _eth.csv, _mwi.csv) and optional <slug>.meta.json files")
    ap.add_argument("--out", default=str(OUT), help="file to write (default: prices-snapshot.js in the project root)")
    ap.add_argument("--retrieved", help="date to record as the retrieval date, YYYY-MM-DD (default: today; with --check, the date already in the file)")
    ap.add_argument("--offline", action="store_true", help="never use the network; requires cache_dir with the CSVs and <slug>.meta.json files")
    ap.add_argument("--check", action="store_true", help="write nothing; exit 1 if the generated file differs from --out")
    args = ap.parse_args()

    out_path = Path(args.out)
    cache_dir = Path(args.cache_dir) if args.cache_dir else None
    if args.offline and cache_dir is None:
        raise SystemExit("--offline needs a cache folder: python3 scripts/update_prices.py /path/to/folder --offline")
    today = dt.date.today().isoformat()
    if args.retrieved:
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", args.retrieved):
            raise SystemExit("--retrieved must be YYYY-MM-DD")
        retrieved = args.retrieved
    elif args.check:
        retrieved = recorded_retrieved(out_path) or today
    else:
        retrieved = today

    snapshots = {}
    for country in COUNTRIES:
        meta = fetch_metadata(country, cache_dir, offline=args.offline)
        csv_url = ""
        if cache_dir is None:
            found = [r["url"] for r in (meta.get("resources") or [])
                     if (r.get("format") or "").upper() == "CSV" and (r.get("url") or "").endswith("/" + country["csvFile"])]
            if not found:
                raise SystemExit("%s: HDX metadata has no CSV resource named %s" % (country["slug"], country["csvFile"]))
            csv_url = found[0]
        text = fetch_csv(country, csv_url, cache_dir)
        entry, lines = build_country(country, meta, text, today=retrieved)
        snapshots[country["code"]] = entry
        print("%s (%s): data date %s, retrieved %s, HDX last modified %s, licence %s" % (
            country["country"], country["code"], entry["dataDate"], entry["retrieved"], entry["hdxLastModified"], meta.get("license_title")))
        for line in lines:
            print(line)

    # Every country must be present: a run must never drop a country from the file.
    missing = [c["code"] for c in COUNTRIES if c["code"] not in snapshots]
    if missing or list(snapshots.keys()) != [c["code"] for c in COUNTRIES]:
        raise SystemExit("Snapshot is missing countries: %s" % ", ".join(missing or ["order mismatch"]))

    js = render(snapshots, retrieved)
    if args.check:
        existing = out_path.read_text(encoding="utf-8") if out_path.exists() else ""
        if existing == js:
            print("OK: %s matches what the script generates from the source (retrieved %s)." % (out_path, retrieved))
            return
        pos = next((i for i, (a, b) in enumerate(zip(existing, js)) if a != b), min(len(existing), len(js)))
        raise SystemExit("DIFFERS: %s does not match the generated snapshot (first difference at byte %d; recorded %d bytes, generated %d bytes; retrieved %s)." % (
            out_path, pos, len(existing.encode("utf-8")), len(js.encode("utf-8")), retrieved))
    out_path.write_text(js, encoding="utf-8")
    print("Wrote %s (%d bytes), countries %s, data date %s, retrieved %s" % (
        out_path, out_path.stat().st_size, ",".join(snapshots.keys()), snapshots["ke"]["dataDate"], retrieved))


if __name__ == "__main__":
    main()
