"""Put the shared site header (/site-header.js) on a page, replacing any older header.

Run `python3 _agent/site_header.py` to apply it to every page. generate_article.py
calls apply_site_header() so new guides get it too. Running it twice changes nothing.
"""

from __future__ import annotations

import re
from pathlib import Path

SITE_ROOT = Path(__file__).resolve().parent.parent
TAG = '<script src="/site-header.js?v=2"></script>\n<site-header></site-header>'

# index.html has its own copy of the header; the others are not site pages.
SKIP = {"index.html", "oldindex.html", "route-footer.html", "hero-route.html", "EsmaeHooper.html"}

# Older headers. <header class="page-header"> is a page title block, so it stays.
OLD_HEADERS = (
    re.compile(r'[ \t]*(?:<!--\s*HEADER\s*-->\s*)?<header(?![^>]*page-header)[^>]*>.*?</header>[ \t]*\n?', re.S | re.I),
    re.compile(r'[ \t]*<nav class="top-nav">.*?</nav>[ \t]*\n?', re.S),
)
KEEP_LINKS = (("/routes.html", "Test routes"), ("/guides.html", "All guides"), ("/about.html", "About"))


def apply_site_header(html: str) -> str:
    if "<site-header" in html or not re.search(r"<body[^>]*>", html, re.I):
        return html
    removed = ""
    for pattern in OLD_HEADERS:
        found = pattern.search(html)
        content = re.search(r"<(main|article)\b", html, re.I)
        # A <header> inside the page content is the article's own title, so leave it.
        if found and not (content and found.start() > content.start()):
            removed += found.group(0)
            html = html[: found.start()] + html[found.end() :]
    html = re.sub(r"(<body[^>]*>)", lambda m: m.group(1) + "\n" + TAG, html, count=1, flags=re.I)

    # Don't lose internal links that only the old header had.
    body = html[html.lower().find("<body") :]
    lost = [
        f'<a href="{href}" style="color:inherit;margin:0 10px">{label}</a>'
        for href, label in KEEP_LINKS
        if f'href="{href}"' in removed and f'href="{href}"' not in body
    ]
    if lost:
        footer = '<footer style="text-align:center;padding:24px 16px 40px;font-size:14px;opacity:.8">' + "".join(lost) + "</footer>\n"
        head, tag, tail = html.rpartition("</body>")
        html = head + footer + tag + tail
    return html


def main() -> None:
    changed = 0
    for path in sorted(SITE_ROOT.rglob("*.html")):
        if path.name in SKIP and path.parent == SITE_ROOT or "node_modules" in path.parts:
            continue
        old = path.read_text(encoding="utf-8")
        new = apply_site_header(old)
        if new != old:
            path.write_text(new, encoding="utf-8")
            changed += 1
    print(f"Added the site header to {changed} pages")


if __name__ == "__main__":
    main()
