#!/usr/bin/env python3
"""Validate the root XML sitemap before deployment."""
from datetime import date, datetime
from pathlib import Path
from urllib.parse import urlparse
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SITEMAP = ROOT / "sitemap.xml"
NAMESPACE = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
CANONICAL_HOST = "mlinagroup.cc"


def fail(message: str) -> None:
    print(f"ERROR: {message}", file=sys.stderr)
    raise SystemExit(1)


try:
    tree = ET.parse(SITEMAP)
except (ET.ParseError, OSError) as exc:
    fail(f"sitemap.xml is not readable, well-formed XML: {exc}")

root = tree.getroot()
if root.tag != f"{NAMESPACE}urlset":
    fail("Unexpected sitemap root element or namespace.")

entries = root.findall(f"{NAMESPACE}url")
if not entries:
    fail("The sitemap contains no URL entries.")

seen = set()
for entry in entries:
    loc = entry.findtext(f"{NAMESPACE}loc")
    if not loc:
        fail("A sitemap entry is missing its <loc> value.")

    parsed = urlparse(loc)
    if parsed.scheme != "https" or parsed.netloc != CANONICAL_HOST:
        fail(f"URL must use the canonical HTTPS host {CANONICAL_HOST}: {loc}")
    if parsed.query or parsed.fragment:
        fail(f"Sitemap URL must not contain a query string or fragment: {loc}")
    if loc in seen:
        fail(f"Duplicate sitemap URL: {loc}")
    seen.add(loc)

    relative_path = parsed.path.lstrip("/") or "index.html"
    local_file = ROOT / relative_path
    if not local_file.is_file():
        fail(f"Sitemap URL has no matching published file: {loc}")

    lastmod = entry.findtext(f"{NAMESPACE}lastmod")
    if lastmod:
        try:
            # Sitemap lastmod accepts a W3C date or date-time.
            date.fromisoformat(lastmod) if len(lastmod) == 10 else datetime.fromisoformat(lastmod.replace("Z", "+00:00"))
        except ValueError:
            fail(f"Invalid lastmod date for {loc}: {lastmod}")

print(f"OK: validated {len(seen)} unique canonical URLs in sitemap.xml.")
