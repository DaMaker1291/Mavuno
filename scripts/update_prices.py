#!/usr/bin/env python3
"""Refresh prices-snapshot.js from the WFP Kenya food price dataset on HDX.

Source: World Food Programme (WFP) VAM food prices for Kenya, published on the
Humanitarian Data Exchange (HDX). Licence: CC BY-IGO (CC BY 3.0 IGO).
Dataset page: https://data.humdata.org/dataset/wfp-food-prices-for-kenya

The script downloads the dataset metadata (to verify the licence and data date)
and the CSV. It keeps real monthly wholesale records for white dry maize
(90 kg bag) and tomatoes (64 kg crate) for the markets that report both crops
on the latest data date. It writes a compact JavaScript snapshot with the
source URL and licence, and prints the 3-month and 12-month trends.

Run: python3 scripts/update_prices.py [optional local csv path]
"""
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
CSV_URL = (
    "https://data.humdata.org/dataset/e0d3fba6-f9a2-45d7-b949-140c455197ff/"
    "resource/517ee1bf-2437-4f8c-aa1b-cb9925b9d437/download/wfp_food_prices_ken.csv"
)
DATASET_PAGE = "https://data.humdata.org/dataset/wfp-food-prices-for-kenya"
PACKAGE_API = "https://data.humdata.org/api/3/action/package_show?id=wfp-food-prices-for-kenya"
LICENCE = "CC BY-IGO"
LICENCE_NAME = "Creative Commons Attribution for Intergovernmental Organisations 3.0 IGO"
LICENCE_URL = "http://creativecommons.org/licenses/by/3.0/igo/legalcode"
SOURCE_NAME = "World Food Programme (WFP) VAM food prices, via the Humanitarian Data Exchange (HDX)"
SERIES_START = "2025-01-01"
WANTED = {
    "Maize (white, dry)": {
        "crop": "maize", "unit": "90 kg bag", "weightKg": 90, "rawUnit": "90 KG",
        "min": 1500, "max": 12000,
    },
    "Tomatoes": {
        "crop": "tomato", "unit": "64 kg crate", "weightKg": 64, "rawUnit": "64 KG",
        "min": 800, "max": 30000,
    },
}
MAX_MARKETS = 3


def fetch(url: str, timeout: int = 90) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "Mavuno-build/1.0"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def fetch_metadata() -> dict:
    meta = json.loads(fetch(PACKAGE_API, 45).decode("utf-8"))["result"]
    licence_id = (meta.get("license_id") or "").lower()
    licence_title = meta.get("license_title") or ""
    if "cc-by-igo" not in licence_id and "CC BY-IGO" not in licence_title:
        raise SystemExit("HDX metadata licence is not CC BY-IGO: %r / %r" % (licence_id, licence_title))
    resources = meta.get("resources") or []
    csv_res = [r for r in resources if (r.get("format") or "").upper() == "CSV"]
    if not csv_res:
        raise SystemExit("HDX metadata has no CSV resource")
    return {
        "title": meta.get("title") or "Kenya - Food Prices",
        "licenceTitle": licence_title,
        "licenceId": meta.get("license_id"),
        "licenceUrl": meta.get("license_url") or LICENCE_URL,
        "lastModified": meta.get("last_modified"),
        "datasetDate": meta.get("dataset_date"),
        "csvLastModified": csv_res[0].get("last_modified"),
    }


def fetch_csv() -> str:
    if len(sys.argv) > 1 and Path(sys.argv[1]).exists():
        raw = Path(sys.argv[1]).read_bytes()
    else:
        raw = fetch(CSV_URL, 120)
    if not raw.lstrip().lower().startswith(b"date,"):
        raise SystemExit("HDX download did not return the expected CSV")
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


def main() -> None:
    meta = fetch_metadata()
    text = fetch_csv()
    rows = list(csv.DictReader(io.StringIO(text)))
    if not rows:
        raise SystemExit("CSV has no rows")
    today = dt.date.today().isoformat()
    valid_dates = sorted({r["date"] for r in rows if re.fullmatch(r"\d{4}-\d{2}-\d{2}", r["date"]) and r["date"] <= today})
    if not valid_dates:
        raise SystemExit("CSV has no valid dates")
    latest = valid_dates[-1]

    # Verified records only: KES, actual observations, wholesale, exact unit, sane price.
    cleaned = []
    for r in rows:
        spec = WANTED.get(r["commodity"])
        if not spec:
            continue
        if r["currency"] != "KES" or r["pricetype"] != "Wholesale" or r["priceflag"] != "actual":
            continue
        if r["unit"].strip().upper() != spec["rawUnit"]:
            continue
        try:
            price = float(r["price"])
        except (TypeError, ValueError):
            continue
        if not (spec["min"] <= price <= spec["max"]):
            continue
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", r["date"]) or r["date"] > today:
            continue
        cleaned.append({
            "date": r["date"], "market": r["market"], "region": r["admin1"],
            "commodity": r["commodity"], "crop": spec["crop"], "price": round(price, 2),
        })

    latest_by_crop = {
        spec["crop"]: {r["market"] for r in cleaned if r["crop"] == spec["crop"] and r["date"] == latest}
        for spec in WANTED.values()
    }
    common = sorted(set.intersection(*latest_by_crop.values()))
    if not common:
        raise SystemExit("No market has verified maize and tomato rows on the latest date %s" % latest)

    # Choose markets with the most monthly points in the recent window.
    counts = defaultdict(int)
    for r in cleaned:
        if r["market"] in common and r["date"] >= SERIES_START:
            counts[r["market"]] += 1
    markets = sorted(common, key=lambda m: (-counts[m], m))[:MAX_MARKETS]
    markets.sort()

    series = []
    summary = []
    total_points = 0
    for commodity, spec in WANTED.items():
        market_blocks = []
        for m in markets:
            pts = sorted(
                [r for r in cleaned if r["crop"] == spec["crop"] and r["market"] == m
                 and r["date"] >= SERIES_START and r["date"] <= latest],
                key=lambda r: r["date"],
            )
            # One verified row per market and date (duplicates are not expected).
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
            summary.append((spec["crop"], m, len(points), points[0][0], points[-1][0],
                            points[-1][1], t3, t12))
        if not any(blk["market"] == m for blk in market_blocks for m in markets):
            raise SystemExit("No verified rows for %s" % commodity)
        series.append({
            "crop": spec["crop"],
            "commodity": commodity,
            "priceType": "Wholesale",
            "currency": "KES",
            "unit": spec["unit"],
            "unitKg": spec["weightKg"],
            "source": DATASET_PAGE,
            "licence": LICENCE,
            "markets": market_blocks,
        })

    if len(series) != 2 or total_points < 24:
        raise SystemExit("Unexpected series shape: %d crops, %d points" % (len(series), total_points))
    longest = max(len(blk["points"]) for s in series for blk in s["markets"])
    if longest < 12:
        raise SystemExit("Longest market series is only %d points; expected at least 12" % longest)

    snapshot = {
        "dataset": meta["title"],
        "source": SOURCE_NAME,
        "datasetPage": DATASET_PAGE,
        "licence": LICENCE,
        "licenceName": meta.get("licenceTitle") or LICENCE_NAME,
        "licenceUrl": meta.get("licenceUrl") or LICENCE_URL,
        "retrieved": today,
        "dataDate": latest,
        "note": "Real monthly WFP wholesale market prices, not farmgate or today's local prices. Changes compare with the same month 3 or 12 months earlier.",
        "series": series,
    }
    js = (
        "/* Generated by scripts/update_prices.py. Do not edit by hand.\n"
        "   Source: %s\n   Dataset: %s\n   Licence: %s (%s)\n"
        "   Data date: %s; retrieved: %s */\n"
        "var PRICE_SNAPSHOT = %s;\n"
        % (SOURCE_NAME, DATASET_PAGE, LICENCE, snapshot["licenceName"], latest, today,
           json.dumps(snapshot, ensure_ascii=False, separators=(",", ":")))
    )
    OUT.write_text(js, encoding="utf-8")
    print("Wrote %s (%d bytes), data date %s, retrieved %s" % (OUT, OUT.stat().st_size, latest, today))
    print("HDX licence:", meta.get("licenceTitle"), "| last modified:", meta.get("lastModified"))
    for crop, m, n, first, last, price, t3, t12 in summary:
        fmt = lambda v: "n/a" if v is None else "%+.1f%%" % v
        print("  %-6s %-26s %2d points %s..%s latest %s 3m %s 12m %s" % (
            crop, m, n, first, last, price, fmt(t3), fmt(t12)))


if __name__ == "__main__":
    main()
