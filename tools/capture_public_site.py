#!/usr/bin/env python3
"""Capture public DayTradeDeal pages and first-party frontend assets.

This utility intentionally excludes authenticated and transactional routes.
It creates evidence snapshots and an inventory; it is not a backend mirror.
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import mimetypes
import re
from dataclasses import asdict, dataclass
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urljoin, urlparse, urlunparse
from urllib.request import Request, urlopen


ALLOWED_HOSTS = {"daytradedeal.com", "www.daytradedeal.com"}
BLOCKED_PREFIXES = ("/login", "/register", "/api", "/account", "/checkout", "/dashboard", "/storten")
PUBLIC_ROUTES = ("/", "/markten", "/terms", "/privacy", "/cookies")
ASSET_SUFFIXES = {
    ".css", ".js", ".mjs", ".svg", ".png", ".jpg", ".jpeg", ".webp", ".gif",
    ".ico", ".woff", ".woff2", ".ttf", ".otf", ".json", ".webmanifest",
}


def normalized_host(url: str) -> str:
    return (urlparse(url).hostname or "").lower()


def is_allowed_url(url: str) -> bool:
    parsed = urlparse(url)
    if parsed.scheme not in {"http", "https"} or normalized_host(url) not in ALLOWED_HOSTS:
        return False
    path = parsed.path or "/"
    return not any(path.startswith(prefix) for prefix in BLOCKED_PREFIXES)


def canonical_url(url: str) -> str:
    parsed = urlparse(url)
    return urlunparse(("https", parsed.netloc.lower(), parsed.path or "/", "", parsed.query, ""))


def local_name(url: str) -> str:
    parsed = urlparse(url)
    suffix = Path(parsed.path).suffix.lower()
    if suffix not in ASSET_SUFFIXES:
        suffix = ".html"
    digest = hashlib.sha256(canonical_url(url).encode("utf-8")).hexdigest()[:16]
    return f"{digest}{suffix}"


@dataclass(frozen=True)
class InventoryRow:
    source_url: str
    language: str
    content_type: str
    local_path: str
    status: str
    note: str = ""


class AssetExtractor(HTMLParser):
    ATTRS = {"src", "href", "poster", "content"}

    def __init__(self, base_url: str):
        super().__init__(convert_charrefs=True)
        self.base_url = base_url
        self.urls: set[str] = set()

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        for name, value in attrs:
            if name not in self.ATTRS or not value:
                continue
            if value.startswith(("data:", "mailto:", "tel:", "#", "javascript:")):
                continue
            absolute = canonical_url(urljoin(self.base_url, value))
            path = urlparse(absolute).path
            if Path(path).suffix.lower() in ASSET_SUFFIXES or "/_next/static/" in path:
                self.urls.add(absolute)


def headers_for(language: str) -> dict[str, str]:
    if language == "en":
        accept = "en-US,en;q=0.9"
    else:
        accept = "nl-NL,nl;q=0.9"
    return {
        "Accept-Language": accept,
        "Cookie": f"dtd_language={language}; dtd_lang={language}; NEXT_LOCALE={language}",
        "User-Agent": "ArcaneTechnology-PublicSiteCapture/1.0 (+authorized client archive)",
    }


def fetch(url: str, language: str, timeout: int = 20) -> tuple[bytes, str, str]:
    request = Request(url, headers=headers_for(language))
    with urlopen(request, timeout=timeout) as response:
        status = getattr(response, "status", 200)
        if not 200 <= status < 300:
            raise HTTPError(url, status, "non-2xx response", response.headers, None)
        content_type = response.headers.get_content_type()
        final_url = canonical_url(response.geturl())
        return response.read(), content_type, final_url


def safe_page_name(route: str) -> str:
    if route == "/":
        return "index.html"
    return re.sub(r"[^a-zA-Z0-9_-]+", "-", route.strip("/")) + ".html"


def write_inventory(rows: list[InventoryRow], path: Path) -> None:
    fields = ["source_url", "language", "content_type", "local_path", "status", "note"]
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        writer.writerows(asdict(row) for row in rows)


def capture(base_url: str, languages: list[str], output: Path) -> list[InventoryRow]:
    rows: list[InventoryRow] = []
    assets_seen: set[str] = set()
    output.mkdir(parents=True, exist_ok=True)
    asset_root = output / "assets"
    asset_root.mkdir(parents=True, exist_ok=True)

    for language in languages:
        lang_root = output / language
        pages_root = lang_root / "pages"
        pages_root.mkdir(parents=True, exist_ok=True)

        for route in PUBLIC_ROUTES:
            page_url = canonical_url(urljoin(base_url, route))
            target = lang_root / safe_page_name(route) if route == "/" else pages_root / safe_page_name(route)
            try:
                body, content_type, final_url = fetch(page_url, language)
                target.write_bytes(body)
                html_text = body.decode("utf-8", errors="replace")
                lang_match = re.search(r"<html[^>]+lang=[\"']([^\"']+)", html_text, flags=re.I)
                delivered_lang = lang_match.group(1).lower() if lang_match else "unknown"
                note = ""
                status = "downloaded"
                if language == "en" and not delivered_lang.startswith("en"):
                    status = "downloaded-source-default"
                    note = f"Servidor entregou lang={delivered_lang}; tradução inglesa é aplicada no cliente."
                rows.append(InventoryRow(final_url, language, content_type, str(target.relative_to(output.parent)), status, note))

                parser = AssetExtractor(final_url)
                parser.feed(html_text)
                assets_seen.update(parser.urls)
            except (HTTPError, URLError, TimeoutError, OSError) as exc:
                rows.append(InventoryRow(page_url, language, "unknown", str(target.relative_to(output.parent)), "failed", str(exc)))

    for asset_url in sorted(assets_seen):
        target = asset_root / local_name(asset_url)
        if not is_allowed_url(asset_url):
            rows.append(InventoryRow(asset_url, "shared", mimetypes.guess_type(asset_url)[0] or "unknown", "", "external-not-bundled", "Domínio externo."))
            continue
        try:
            body, content_type, final_url = fetch(asset_url, "nl")
            target.write_bytes(body)
            rows.append(InventoryRow(final_url, "shared", content_type, str(target.relative_to(output.parent)), "downloaded"))
        except (HTTPError, URLError, TimeoutError, OSError) as exc:
            rows.append(InventoryRow(asset_url, "shared", "unknown", str(target.relative_to(output.parent)), "failed", str(exc)))

    # Explicitly document excluded conversion routes without requesting them.
    for route in ("/login", "/register", "/checkout", "/account", "/api", "/dashboard", "/storten"):
        rows.append(InventoryRow(canonical_url(urljoin(base_url, route)), "all", "excluded", "", "excluded", "Rota autenticada, transacional ou privada."))

    write_inventory(rows, output / "inventario-de-conteudo.csv")
    return rows


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", required=True)
    parser.add_argument("--languages", nargs="+", choices=("nl", "en"), default=["nl", "en"])
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    rows = capture(args.base_url, args.languages, args.output)
    downloaded = sum(row.status.startswith("downloaded") for row in rows)
    failed = sum(row.status == "failed" for row in rows)
    print(f"capture: downloaded={downloaded} failed={failed} inventory={args.output / 'inventario-de-conteudo.csv'}")


if __name__ == "__main__":
    main()
