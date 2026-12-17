#!/usr/bin/env python3
"""Build the self-contained adoption report HTML from the template and screenshots."""
import base64
import html
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE = ROOT / "scripts" / "report-template.html"
OUT = ROOT / "reports" / "adoption-report.html"
SHOTS = ROOT / "reports" / "playtests" / "shots"

IMAGES = {
    "{{IMG_BEFORE}}": "r1-older-farmer-01-kiswahili-top.png",
    "{{IMG_AFTER_SW}}": "r2-older-farmer-01-first-screen-kiswahili.png",
    "{{IMG_SHARED}}": "r2-charity-worker-01-arrival.png",
    "{{IMG_CHANGE}}": "r2-young-farmer-04-price-change-history.png",
    "{{IMG_R6_HOME}}": "r6-home-320-en.png",
    "{{IMG_R6_HOME_SW}}": "r6-home-360-sw.png",
    "{{IMG_R6_PRICES}}": "r6-prices-reference-360-sw.png",
    "{{IMG_R6_ENTRY}}": "r6-price-entry-360-sw.png",
    "{{IMG_R6_HISTORY}}": "r6-price-history-360-sw.png",
    "{{IMG_R6_ABOUT}}": "r6-about-360-ki.png",
    "{{IMG_R6_MODAL}}": "r6-language-modal-360-en.png",
}

def main() -> None:
    live_url = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3000/"
    if not (live_url.startswith("https://") or live_url.startswith("http://")):
        raise SystemExit("Live URL must start with https:// or http://")
    page = TEMPLATE.read_text(encoding="utf-8")
    for token, name in IMAGES.items():
        data = base64.b64encode((SHOTS / name).read_bytes()).decode("ascii")
        page = page.replace(token, f"data:image/png;base64,{data}")
    page = page.replace("{{LIVE_URL}}", html.escape(live_url, quote=True))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(page, encoding="utf-8")
    print(f"Wrote {OUT} ({OUT.stat().st_size} bytes) for {live_url}")

if __name__ == "__main__":
    main()
