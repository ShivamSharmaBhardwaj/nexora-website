"""Save a ready-made HTML copy of every public page, so Google (and WhatsApp/Facebook link previews)
see the full page text straight away, without having to run the website's JavaScript first.

Run it on your own computer after `npm run build`, then upload the whole frontend/dist folder:

    pip install playwright && python -m playwright install chromium
    cd backend && python app.py            # leave this running (http://127.0.0.1:8080)
    python ../scripts/prerender.py         # in a second window

It reads /sitemap.xml, opens each page in a hidden browser, and writes frontend/dist/prerender/*.html.
The server puts that copy inside <div id="root"> for the matching address; visitors' browsers then
replace it with the live page. Pages without a copy still get a short summary with links.
"""
import re
import sys
import urllib.request
from pathlib import Path

from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8080').rstrip('/')
OUT = Path(__file__).resolve().parent.parent / 'frontend' / 'dist' / 'prerender'


def name_for(path):
    return 'index' if path == '/' else path.strip('/').replace('/', '__')


def clean(html):
    html = re.sub(r'<script\b[^>]*>.*?</script>', '', html, flags=re.S | re.I)
    html = re.sub(r'\s(data-headlessui-state|aria-describedby)="[^"]*"', '', html)
    return html.strip()


def main():
    sitemap = urllib.request.urlopen(BASE + '/sitemap.xml', timeout=30).read().decode()
    paths = [re.sub(r'^https?://[^/]+', '', u) or '/' for u in re.findall(r'<loc>([^<]+)</loc>', sitemap)]
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob('*.html'):
        old.unlink()
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={'width': 1280, 'height': 900})
        # nothing outside this site (analytics, payment scripts) is needed for the page text
        page.route(re.compile(r'^https?://(?!127\.0\.0\.1|localhost).*'), lambda r: r.abort())
        for path in paths:
            page.goto(BASE + path, wait_until='networkidle')
            page.wait_for_timeout(800)
            html = page.evaluate("document.getElementById('root').innerHTML")
            if '<h1' not in html:
                print(f'  skipped {path}: the page did not finish loading')
                continue
            (OUT / f'{name_for(path)}.html').write_text(clean(html), encoding='utf-8')
            print(f'  saved {path}')
        browser.close()
    print(f'Done: {len(list(OUT.glob("*.html")))} pages in {OUT}')


if __name__ == '__main__':
    main()
