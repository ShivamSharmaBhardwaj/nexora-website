"""Products and client reviews."""
import json

from flask import Blueprint, jsonify

from db import get_db, unique_slug
from security import BadInput, admin_required, body, limited, one_line, safe_url, text

bp = Blueprint('catalog', __name__, url_prefix='/api')


def product(row):
    p = {k: row[k] for k in ('id', 'slug', 'title', 'category', 'short_desc', 'description', 'image_url',
                             'demo_url', 'video_url', 'priority')}
    p.update({k: bool(row[k]) for k in ('is_featured', 'is_active', 'is_upcoming')})
    try:
        p['features'] = [str(x) for x in json.loads(row['features'] or '[]')]
    except (ValueError, TypeError):
        p['features'] = [x.strip() for x in (row['features'] or '').split(',') if x.strip()]
    return p


@bp.get('/projects')
def products():
    with get_db() as db:
        rows = db.execute('SELECT * FROM projects WHERE is_active=1 ORDER BY priority DESC, id').fetchall()
    return jsonify([product(r) for r in rows])


@bp.get('/projects/<slug>')
def one_product(slug):
    with get_db() as db:
        row = db.execute('SELECT * FROM projects WHERE is_active=1 AND slug=?', (slug,)).fetchone()
    return jsonify(product(row)) if row else (jsonify(message='Product not found.'), 404)


@bp.get('/projects/all')
@admin_required
def all_products():
    with get_db() as db:
        rows = db.execute('SELECT * FROM projects ORDER BY priority DESC, id').fetchall()
    return jsonify([product(r) for r in rows])


def _product_fields():
    data, errors = body(), {}
    f = {'title': one_line(data, 'title', 120), 'category': one_line(data, 'category', 60),
         'short_desc': one_line(data, 'short_desc', 200), 'description': text(data, 'description', 5000)}
    if len(f['title']) < 3:
        errors['title'] = 'At least 3 characters'
    if not f['category']:
        errors['category'] = 'Required'
    if len(f['description']) < 10:
        errors['description'] = 'At least 10 characters'
    for key in ('image_url', 'demo_url', 'video_url'):
        f[key] = safe_url(text(data, key, 500))
        if f[key] is None:
            errors[key] = 'Must start with https:// or /'
    features = data.get('features') or []
    if not isinstance(features, list):
        features = str(features).splitlines()
    f['features'] = json.dumps([str(x).strip()[:120] for x in features if str(x).strip()][:30])
    try:
        f['priority'] = max(0, min(100, int(data.get('priority') or 0)))
    except (TypeError, ValueError):
        errors['priority'] = 'Must be a number'
    for key in ('is_featured', 'is_active', 'is_upcoming'):
        f[key] = int(bool(data.get(key, key == 'is_active')))
    if errors:
        raise BadInput(errors)
    return f


@bp.post('/projects')
@admin_required
def add_product():
    f = _product_fields()
    with get_db() as db:
        f['slug'] = unique_slug(db, f['title'])
        cur = db.execute(f"INSERT INTO projects ({','.join(f)}) VALUES ({','.join('?' * len(f))})", list(f.values()))
        row = db.execute('SELECT * FROM projects WHERE id=?', (cur.lastrowid,)).fetchone()
    return jsonify(product(row)), 201


@bp.put('/projects/<int:pid>')
@admin_required
def edit_product(pid):
    f = _product_fields()
    with get_db() as db:
        cur = db.execute(f"UPDATE projects SET {','.join(k + '=?' for k in f)}, updated_at=CURRENT_TIMESTAMP WHERE id=?",
                         [*f.values(), pid])
        if not cur.rowcount:
            return jsonify(message='Product not found.'), 404
        row = db.execute('SELECT * FROM projects WHERE id=?', (pid,)).fetchone()
    return jsonify(product(row))


@bp.delete('/projects/<int:pid>')
@admin_required
def delete_product(pid):
    return _delete('projects', pid)


@bp.get('/testimonials')
def reviews():
    with get_db() as db:
        rows = db.execute('''SELECT id, client_name, client_company, rating, feedback, created_at
                             FROM testimonials WHERE is_approved=1 ORDER BY created_at DESC''').fetchall()
    return jsonify([dict(r) for r in rows])


@bp.get('/testimonials/all')
@admin_required
def all_reviews():
    with get_db() as db:
        rows = db.execute('SELECT * FROM testimonials ORDER BY is_approved, created_at DESC').fetchall()
    return jsonify([dict(r) for r in rows])


@bp.post('/testimonials')
def add_review():
    data, errors = body(), {}
    name, company, feedback = one_line(data, 'client_name', 80), one_line(data, 'client_company', 120), text(data, 'feedback', 2000)
    try:
        rating = int(data.get('rating') or 0)
    except (TypeError, ValueError):
        rating = 0
    if len(name) < 2:
        errors['client_name'] = 'Enter your name'
    if not 1 <= rating <= 5:
        errors['rating'] = 'Choose 1 to 5 stars'
    if len(feedback) < 10:
        errors['feedback'] = 'Write at least 10 characters'
    if errors:
        raise BadInput(errors)
    if data.get('website'):  # hidden field that only bots fill in
        return jsonify(message='Thank you.'), 201
    if limited('review', 3, 86400):
        return jsonify(message='You have already sent a few reviews today. Please try again tomorrow.'), 429
    with get_db() as db:
        db.execute('INSERT INTO testimonials (client_name, client_company, rating, feedback) VALUES (?,?,?,?)',
                   (name, company, rating, feedback))
    return jsonify(message='Thank you. Your review will appear once we have checked it.'), 201


@bp.put('/testimonials/<int:rid>/approve')
@admin_required
def approve_review(rid):
    approved = int(bool(body().get('approved', True)))
    with get_db() as db:
        cur = db.execute('UPDATE testimonials SET is_approved=? WHERE id=?', (approved, rid))
    return jsonify(ok=True) if cur.rowcount else (jsonify(message='Review not found.'), 404)


@bp.delete('/testimonials/<int:rid>')
@admin_required
def delete_review(rid):
    return _delete('testimonials', rid)


def _delete(table, row_id):
    with get_db() as db:
        cur = db.execute(f'DELETE FROM {table} WHERE id=?', (row_id,))
    return jsonify(ok=True) if cur.rowcount else (jsonify(message='Not found.'), 404)
