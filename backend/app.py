"""Krynova Technologies website: JSON API plus the built React site from frontend/dist."""
import json
import logging
import mimetypes
from html import escape

from flask import Flask, Response, jsonify, redirect, request, send_from_directory
from werkzeug.exceptions import HTTPException

import config
from db import get_db, init_db
from routes import admin, auth, catalog, contact, payments, tools
from security import BadInput

logging.basicConfig(level=logging.INFO, format='%(levelname)s %(name)s: %(message)s')

for ext, kind in (('.webp', 'image/webp'), ('.woff2', 'font/woff2'), ('.js', 'text/javascript'), ('.ttf', 'font/ttf')):
    mimetypes.add_type(kind, ext)  # not known to every server

app = Flask(__name__, static_folder=None)
app.config['MAX_CONTENT_LENGTH'] = 1024 * 1024  # the API only receives small JSON; files never leave the browser
app.url_map.strict_slashes = False

for module in (auth, catalog, contact, payments, tools, admin):
    app.register_blueprint(module.bp)

init_db()

META = json.loads((config.BASE_DIR / 'site_meta.json').read_text(encoding='utf-8'))
PRIVATE = ('/admin', '/login', '/account', '/reset-password')

CSP = '; '.join([
    "default-src 'self'",
    "script-src 'self' 'wasm-unsafe-eval' https://checkout.razorpay.com https://www.googletagmanager.com",
    "style-src 'self' 'unsafe-inline'", "font-src 'self' data:", "img-src 'self' data: blob: https:",
    "connect-src 'self' blob: data: https://*.razorpay.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
    "frame-src https://*.razorpay.com https://www.youtube-nocookie.com", "worker-src 'self' blob:",
    "object-src 'none'", "base-uri 'self'", "form-action 'self' https://*.razorpay.com", "frame-ancestors 'none'"])


@app.after_request
def headers(response):
    response.headers.setdefault('Content-Security-Policy', CSP)
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['X-Frame-Options'] = 'DENY'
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
def page_meta(path):
    """(title, description, image) for a public page, or None if it does not exist."""
    if path in META:
        return META[path]['title'], META[path]['description'], None
    kind, _, slug = path.strip('/').partition('/')
    if kind in ('products', 'demos') and slug and '/' not in slug:
        with get_db() as db:
            p = db.execute('SELECT title, short_desc, image_url, demo_url FROM projects WHERE is_active=1 AND slug=?', (slug,)).fetchone()
        if p and (kind == 'products' or p['demo_url'] == path):
            label = 'software' if kind == 'products' else 'live demo'
            return f"{p['title']} {label} | Krynova Technologies", p['short_desc'] or '', p['image_url']
    return None


def render_page(path):
    index = config.DIST_DIR / 'index.html'
    if not index.exists():
        return 'The website files are missing. Upload the frontend/dist folder.', 503
    meta, private = page_meta(path), path in PRIVATE
    title, description, image = meta or ('Krynova Technologies' if private else 'Page not found | Krynova Technologies', '', None)
    url = config.SITE_URL + ('' if path == '/' else path)
    image = image if image and image.startswith('http') else config.SITE_URL + (image or '/og.jpg')
    tags = [f'<title>{escape(title)}</title>', f'<meta name="description" content="{escape(description)}">']
    if meta:
        tags += [f'<link rel="canonical" href="{escape(url or config.SITE_URL)}">', '<meta property="og:type" content="website">',
                 '<meta property="og:site_name" content="Krynova Technologies">',
                 f'<meta property="og:title" content="{escape(title)}">',
                 f'<meta property="og:description" content="{escape(description)}">',
                 f'<meta property="og:url" content="{escape(url)}">', f'<meta property="og:image" content="{escape(image)}">',
                 '<meta name="twitter:card" content="summary_large_image">']
    else:
        tags.append('<meta name="robots" content="noindex">')
    html = index.read_text(encoding='utf-8').replace('<!--PAGE_META-->', '\n    '.join(tags))
    response = Response(html, 200 if meta or private else 404, mimetype='text/html')
    response.headers['Cache-Control'] = 'no-cache'  # a new upload shows up immediately
    return response


@app.get('/sitemap.xml')
def sitemap():
    paths = list(META)
    with get_db() as db:
        for r in db.execute('SELECT slug, demo_url FROM projects WHERE is_active=1 ORDER BY priority DESC'):
            paths.append(f"/products/{r['slug']}")
            if r['demo_url'] == f"/demos/{r['slug']}":
                paths.append(r['demo_url'])
    urls = ''.join(f"<url><loc>{escape(config.SITE_URL + p)}</loc></url>" for p in paths)
    return Response(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>',
                    mimetype='application/xml')


@app.get('/robots.txt')
def robots():
    return Response(f'User-agent: *\nDisallow: /api/\nDisallow: /admin\nDisallow: /account\n\nSitemap: {config.SITE_URL}/sitemap.xml\n',
                    mimetype='text/plain')


@app.get('/', defaults={'path': ''})
@app.get('/<path:path>')
def site(path):
    if path.startswith('api/'):
        return jsonify(message='Not found.'), 404
    if path and path != 'index.html' and (config.DIST_DIR / path).is_file():
        response = send_from_directory(config.DIST_DIR, path)
        hashed = path.startswith('assets/')
        response.headers['Cache-Control'] = 'public, max-age=31536000, immutable' if hashed else 'public, max-age=86400'
        return response
    if path.startswith('assets/'):
        return 'Not found', 404
    if path.startswith('products/') and path[9:].isdigit():  # links from the previous site
        with get_db() as db:
            row = db.execute('SELECT slug FROM projects WHERE id=?', (int(path[9:]),)).fetchone()
        return redirect(f"/products/{row['slug']}" if row else '/products', 301)
    return render_page('/' + path.strip('/'))


application = app  # the name PythonAnywhere looks for

if __name__ == '__main__':
    app.run(port=8080, debug=False)
