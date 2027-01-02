"""Nipunantra website: JSON API plus the built React site from frontend/dist."""
import gzip
import json
import logging
import mimetypes
from html import escape

from flask import Flask, Response, jsonify, redirect, request, send_from_directory
from werkzeug.exceptions import HTTPException

import config
from db import get_db, init_db
from routes import admin, assistant, auth, catalog, contact, payments, tools
from security import BadInput

logging.basicConfig(level=logging.INFO, format='%(levelname)s %(name)s: %(message)s')

for ext, kind in (('.webp', 'image/webp'), ('.woff2', 'font/woff2'), ('.js', 'text/javascript'), ('.ttf', 'font/ttf')):
    mimetypes.add_type(kind, ext)  # not known to every server

app = Flask(__name__, static_folder=None)
app.config['MAX_CONTENT_LENGTH'] = 1024 * 1024  # the API only receives small JSON; files never leave the browser
app.url_map.strict_slashes = False

for module in (auth, catalog, contact, payments, tools, assistant, admin):
    app.register_blueprint(module.bp)

init_db()

META = json.loads((config.BASE_DIR / 'site_meta.json').read_text(encoding='utf-8'))
PRIVATE = ('/admin', '/login', '/account', '/reset-password')

CSP = '; '.join([
    "default-src 'self'",
    "script-src 'self' 'wasm-unsafe-eval' https://checkout.razorpay.com https://www.googletagmanager.com",
    "style-src 'self' 'unsafe-inline'", "font-src 'self' data:", "img-src 'self' data: blob: https:",
    "connect-src 'self' blob: data: https://*.razorpay.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
    "frame-src 'self' https://*.razorpay.com https://www.youtube-nocookie.com", "worker-src 'self' blob:",
    "object-src 'none'", "base-uri 'self'", "form-action 'self' https://*.razorpay.com", "frame-ancestors 'none'"])
# The full demos open inside a frame of this website, and talk to nobody.
LIVE_CSP = '; '.join(["default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "font-src 'self' data:",
                      "img-src 'self' data: blob: https:", "connect-src 'self' blob: data:", "frame-src 'self' blob:", "object-src 'self' blob:",
                      "base-uri 'self'", "form-action 'self'", "frame-ancestors 'self'"])


@app.after_request
def headers(response):
    live = request.path.startswith('/live/')
    response.headers.setdefault('Content-Security-Policy', LIVE_CSP if live else CSP)
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['X-Frame-Options'] = 'SAMEORIGIN' if live else 'DENY'
    if live:
        response.headers['X-Robots-Tag'] = 'noindex'  # the product pages are for search engines, not the sample company
    response.headers['Referrer-Policy'] = 'strict-origin-when-cross-origin'
    if request.path.startswith('/api/'):
        response.headers['Cache-Control'] = 'no-store'
    return response


# ---------- errors: details go to the log, not to the visitor ----------
@app.errorhandler(BadInput)
def bad_input(exc):
    return jsonify(message='Please check the highlighted fields.', errors=exc.errors), 400


@app.errorhandler(HTTPException)
def http_error(exc):
    if request.path.startswith('/api/'):
        return jsonify(message='Not found.' if exc.code == 404 else exc.description), exc.code
    return exc


@app.errorhandler(Exception)
def crash(exc):
    app.logger.exception('Error on %s %s', request.method, request.path)
    if request.path.startswith('/api/'):
        return jsonify(message='Something went wrong on our side. Please try again.'), 500
    return 'Something went wrong. Please try again.', 500


@app.get('/api/health')
def health():
    with get_db() as db:
        db.execute('SELECT 1 FROM projects LIMIT 1')
    return jsonify(status='ok')


# ---------- pages ----------
def built():
    """What "npm run build" wrote: every public page as finished HTML. Read again after a new upload."""
    path = config.DIST_DIR / 'pages.json'
    try:
        stamp = path.stat().st_mtime_ns
    except OSError:
        return {'products': [], 'pages': {}}
    if built.stamp != stamp:
        built.data, built.stamp = json.loads(path.read_text(encoding='utf-8')), stamp
    return built.data


built.stamp, built.data = None, None


def active_products():
    with get_db() as db:
        return [catalog.product(r) for r in db.execute('SELECT * FROM projects WHERE is_active=1 ORDER BY priority DESC, id')]


def same(mine, seed):
    return all(mine.get(k) == seed.get(k) for k in ('slug', 'title', 'short_desc', 'description', 'features', 'image_url', 'demo_url', 'is_upcoming')) \
        and not mine.get('video_url')


def product_body(p):
    """Plain text of a product the owner wrote or changed in /admin, until the page itself has loaded."""
    items = ''.join(f'<li>{escape(x)}</li>' for x in p['features'])
    return f"<main><h1>{escape(p['title'])}</h1><p>{escape(p['description'] or p['short_desc'] or '')}</p><ul>{items}</ul><p><a href=\"/products\">All products</a></p></main>"


def find_page(path):
    """title, description, image, structured data, finished HTML and "may be continued as it is" of a public page; None if there is none."""
    site, products = built(), active_products()
    page = site['pages'].get(path)
    kind, _, slug = path.strip('/').partition('/')
    if kind in ('products', 'demos') and slug:
        p = next((x for x in products if x['slug'] == slug), None)
        if '/' in slug or not p or (kind == 'demos' and p['demo_url'] != path):
            return None
        seed = next((x for x in site['products'] if x['slug'] == slug), None)
        if not page or not seed or not same(p, seed):
            label = 'software' if kind == 'products' else 'live demo'
            return {'title': f"{p['title']} {label} | {config.BRAND}", 'description': p['short_desc'] or '', 'image': p['image_url'], 'ld': [],
                    'html': product_body(p) if kind == 'products' else '', 'whole': False, 'products': products}
        return {**page, 'image': p['image_url'], 'whole': same_list(products, site['products']), 'products': products}
    if page:
        return {**page, 'image': None, 'whole': same_list(products, site['products']), 'products': products}
    if path in META:
        return {**META[path], 'image': None, 'ld': [], 'html': '', 'whole': False, 'products': products}
    return None


def same_list(products, seed):
    return len(products) == len(seed) and all(same(a, b) for a, b in zip(products, seed))


def for_script(value):
    return json.dumps(value, ensure_ascii=False).replace('<', '\\u003c')


def render_page(path):
    index = config.DIST_DIR / 'index.html'
    if not index.exists():
        return 'The website files are missing. Upload the frontend/dist folder.', 503
    page, private = find_page(path), path in PRIVATE
    html = index.read_text(encoding='utf-8')
    if page:
        url = config.SITE_URL + path
        image = page['image'] or '/og.jpg'
        image = image if image.startswith('http') else config.SITE_URL + image
        title, description = escape(page['title']), escape(page['description'])
        tags = [f'<title>{title}</title>', f'<meta name="description" content="{description}">', f'<link rel="canonical" href="{escape(url)}">',
                '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">',
                f'<meta property="og:type" content="{"article" if path.startswith("/guides/") else "website"}">', f'<meta property="og:site_name" content="{config.BRAND}">',
                '<meta property="og:locale" content="en_IN">', f'<meta property="og:title" content="{title}">', f'<meta property="og:description" content="{description}">',
                f'<meta property="og:url" content="{escape(url)}">', f'<meta property="og:image" content="{escape(image)}">', f'<meta property="og:image:alt" content="{title}">',
                '<meta name="twitter:card" content="summary_large_image">']
        if config.BING_CODE:
            tags.append(f'<meta name="msvalidate.01" content="{escape(config.BING_CODE)}">')
        data = page['ld'] or [{'@type': 'ProfessionalService', 'name': config.BRAND, 'url': '%SITE%/', 'telephone': config.PHONE, 'email': config.EMAIL}]
        tags.append('<script type="application/ld+json">' + for_script({'@context': 'https://schema.org', '@graph': data}) + '</script>')
        ready = ' data-ready="1"' if page['whole'] else ''
        html = html.replace('<div id="root"></div>', f'<div id="root"{ready}>{page["html"]}</div>'
                            f'<script type="application/json" id="products">{for_script(page["products"])}</script>')
    else:
        tags = [f'<title>{config.BRAND if private else "Page not found | " + config.BRAND}</title>', '<meta name="robots" content="noindex">']
    html = html.replace('<!--PAGE_META-->', '\n    '.join(tags)).replace('%SITE%', config.SITE_URL)
    response = Response(html, 200 if page or private else 404, mimetype='text/html')
    response.headers['Cache-Control'] = 'no-cache'  # a new upload shows up immediately
    return pack(response)


def pack(response):
    if 'gzip' in request.headers.get('Accept-Encoding', ''):
        response.set_data(gzip.compress(response.get_data(), 6))
        response.headers['Content-Encoding'] = 'gzip'
    response.headers['Vary'] = 'Accept-Encoding'
    return response


def send_built(path):
    """A file of the build, in its small copy when the browser can read it."""
    small = config.DIST_DIR / f'{path}.gz'
    if 'gzip' in request.headers.get('Accept-Encoding', '') and small.is_file():
        response = send_from_directory(config.DIST_DIR, f'{path}.gz', mimetype=mimetypes.guess_type(path)[0] or 'application/octet-stream')
        response.headers['Content-Encoding'] = 'gzip'
    else:
        response = send_from_directory(config.DIST_DIR, path)
    response.headers['Vary'] = 'Accept-Encoding'
    return response


@app.get('/sitemap.xml')
def sitemap():
    site, paths = built()['pages'], [p for p in META]
    paths += [p for p in site if p not in META and not p.startswith(('/products/', '/demos/'))]
    for p in active_products():
        paths.append(f"/products/{p['slug']}")
        if p['demo_url'] == f"/demos/{p['slug']}":
            paths.append(p['demo_url'])
    day = lambda p: f"<lastmod>{site[p]['date']}</lastmod>" if p in site else ''  # noqa: E731
    urls = ''.join(f'<url><loc>{escape(config.SITE_URL + p)}</loc>{day(p)}</url>' for p in paths)
    return Response(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>',
                    mimetype='application/xml')


@app.get('/robots.txt')
def robots():
    """Open to every search engine and AI reader. /live stays readable, so that its "noindex" is seen."""
    return Response(f'User-agent: *\nDisallow: /api/\nDisallow: /admin\nDisallow: /account\n\nSitemap: {config.SITE_URL}/sitemap.xml\n',
                    mimetype='text/plain')


@app.get('/llms.txt')
@app.get('/llms-full.txt')
def for_ai():
    path = config.DIST_DIR / request.path.strip('/')
    if not path.is_file():
        return 'Not found', 404
    return Response(path.read_text(encoding='utf-8').replace('%SITE%', config.SITE_URL), mimetype='text/plain')


@app.get('/<key>.txt')
def index_key(key):
    """IndexNow asks for a file with the key in it, to see that the website is yours."""
    return Response(key, mimetype='text/plain') if key == config.INDEXNOW_KEY else ('Not found', 404)


@app.get('/live/<name>/', defaults={'path': ''})
@app.get('/live/<name>/<path:path>')
def live(name, path):
    """A full demo: its files, and its first page for every address inside the program."""
    folder = config.DIST_DIR / 'live' / name
    if name == 'demo.js' and folder.is_file():
        response = send_built('live/demo.js')
        response.headers['Cache-Control'] = 'no-cache'
        return response
    if not path and not request.path.endswith('/'):
        return redirect(f'/live/{name}/', 301)
    if not name.isalnum() or '..' in path or not (folder / 'index.html').is_file():
        return 'Not found', 404
    if path and (folder / path).is_file():
        response = send_built(f'live/{name}/{path}')
        response.headers['Cache-Control'] = 'public, max-age=3600'
        return response
    if path.startswith(('api/', 'assets/', 'data/', 'a/', 'lib/', 'pages/')):
        return 'Not found', 404
    response = send_from_directory(folder, 'index.html')
    response.headers['Cache-Control'] = 'no-cache'
    return response


@app.get('/', defaults={'path': ''})
@app.get('/<path:path>')
def site(path):
    if path.startswith('api/'):
        return jsonify(message='Not found.'), 404
    if path in ('pages.json', 'index.html'):
        return redirect('/', 301)
    if path and (config.DIST_DIR / path).is_file():
        response = send_built(path)
        hashed = path.startswith('assets/')
        response.headers['Cache-Control'] = 'public, max-age=31536000, immutable' if hashed else 'public, max-age=86400'
        return response
    if path.startswith('assets/'):
        return 'Not found', 404
    if path.startswith('products/') and path[9:].isdigit():  # links from the previous site
        with get_db() as db:
            row = db.execute('SELECT slug FROM projects WHERE id=?', (int(path[9:]),)).fetchone()
        return redirect(f"/products/{row['slug']}" if row else '/products', 301)
    if request.path != '/' and request.path.endswith('/'):  # one address for each page
        return redirect('/' + path.strip('/'), 301)
    return render_page('/' + path.strip('/'))


application = app  # the name PythonAnywhere looks for

if __name__ == '__main__':
    app.run(port=8080, debug=False)
