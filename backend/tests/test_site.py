"""Run from the backend folder:  python -m pytest"""
import gzip
import hashlib
import hmac
import json
import os
import sys
import tempfile
from pathlib import Path

import pytest

TMP = Path(tempfile.mkdtemp())
(TMP / 'dist' / 'assets').mkdir(parents=True)
(TMP / 'dist' / 'index.html').write_text('<html><head><!--PAGE_META--></head></html>')
(TMP / 'dist' / 'assets' / 'a.js').write_text('1')
SEED = [{k: v for k, v in p.items() if k != 'old_titles'} | {'is_upcoming': False}
        for p in json.loads((Path(__file__).resolve().parents[1] / 'seed_products.json').read_text(encoding='utf-8'))]
(TMP / 'dist' / 'index.html').write_text('<html><head><!--PAGE_META--></head><body><div id="root"></div></body></html>')
(TMP / 'dist' / 'pages.json').write_text(json.dumps({'products': SEED, 'pages': {
    p: {'title': f'T {p}', 'description': 'D', 'date': '2027-01-02', 'ld': [{'@type': 'X', 'url': f'%SITE%{p}', 'name': '</script>'}], 'html': f'<h1>Real text {p}</h1>'}
    for p in ('/', '/products', '/products/hrms', '/demos/hrms', '/guides/x', '/products/billing')}}))
(TMP / 'dist' / 'llms.txt').write_text('See %SITE%/faq')
(TMP / 'dist' / 'live' / 'hrms' / 'data').mkdir(parents=True)
(TMP / 'dist' / 'live' / 'hrms' / 'index.html').write_text('<p>demo</p>')
(TMP / 'dist' / 'live' / 'hrms' / 'data' / 'a.json').write_text('{}')
(TMP / 'dist' / 'live' / 'hrms' / 'data' / 'a.json.gz').write_bytes(gzip.compress(b'{}'))
(TMP / 'dist' / 'live' / 'demo.js').write_text('1')
os.environ.update(DB_PATH=str(TMP / 't.db'), DIST_DIR=str(TMP / 'dist'), SECRET_FILE=str(TMP / 'key'), JWT_SECRET='your_secret',
                  SECRET_KEY='', RAZORPAY_KEY_ID='rzp_test_x', RAZORPAY_KEY_SECRET='s3cret', RAZORPAY_WEBHOOK_SECRET='hook',
                  EMAIL_USER='', EMAIL_PASS='', FREE_DAILY_LIMIT='5')
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import mailer  # noqa: E402
from app import app  # noqa: E402
from db import get_db  # noqa: E402
from routes import payments  # noqa: E402
from security import hash_password, make_token  # noqa: E402

GOOD = {'name': 'Asha', 'email': 'asha@example.com', 'message': 'I need a website please'}


@pytest.fixture
def web():
    with get_db() as db:
        for t in ('rate_events', 'tool_usage', 'payments', 'contacts', 'testimonials', 'users'):
            db.execute(f'DELETE FROM {t}')
    return app.test_client()


def signup(web, email='u@example.com'):
    r = web.post('/api/auth/register', json={'name': 'User', 'email': email, 'password': 'longenough1', 'role': 'admin'})
    assert r.status_code == 201
    return {'Authorization': 'Bearer ' + r.json['token']}, r.json['user']


def admin(web):
    with get_db() as db:
        db.execute("INSERT INTO users (name,email,password,role) VALUES ('A','a@example.com',?,'admin')", (hash_password('adminpass1'),))
    return {'Authorization': 'Bearer ' + web.post('/api/auth/login', json={'email': 'a@example.com', 'password': 'adminpass1'}).json['token']}


def test_signup_never_gives_admin(web):
    head, user = signup(web)
    assert user['role'] == 'user'
    for path in ('/api/contact', '/api/testimonials/all', '/api/admin/overview', '/api/admin/customers', '/api/admin/payments', '/api/projects/all'):
        assert web.get(path).status_code == 401
        assert web.get(path, headers=head).status_code == 403
    assert web.delete('/api/projects/1', headers=head).status_code == 403


def test_default_admin_is_gone(web):
    assert web.post('/api/auth/login', json={'email': 'admin@nexora.com', 'password': 'admin123'}).status_code == 401


def test_login_limit_and_bad_input(web):
    signup(web)
    for _ in range(8):
        assert web.post('/api/auth/login', json={'email': 'u@example.com', 'password': 'no'}).status_code == 401
    assert web.post('/api/auth/login', json={'email': 'u@example.com', 'password': 'longenough1'}).status_code == 429
    assert web.post('/api/auth/login', data='nonsense').status_code == 400
    assert web.post('/api/contact', json={'name': {'a': 1}}).status_code == 400
    assert web.post('/api/payments/order', json=[]).status_code == 401


def test_password_change_and_reset(web, monkeypatch):
    head, user = signup(web)
    r = web.post('/api/auth/change-password', headers=head, json={'old_password': 'longenough1', 'new_password': 'another-one1'})
    assert r.status_code == 200
    assert web.get('/api/auth/me', headers=head).status_code == 401  # old session ended
    assert web.post('/api/auth/forgot-password', json={'email': 'u@example.com'}).status_code == 503
    sent = []
    monkeypatch.setattr(mailer, 'configured', lambda: True)
    monkeypatch.setattr(mailer, 'send', lambda *a, **k: sent.append(a) or True)
    assert web.post('/api/auth/forgot-password', json={'email': 'nobody@example.com'}).status_code == 200
    assert not sent
    web.post('/api/auth/forgot-password', json={'email': 'U@Example.com'})
    token = sent[0][2].split('#')[1].split()[0]
    assert web.post('/api/auth/reset-password', json={'token': token, 'password': 'third-pass1'}).status_code == 200
    assert web.post('/api/auth/reset-password', json={'token': token, 'password': 'fourth-pass1'}).status_code == 400
    assert web.get('/api/auth/me', headers={'Authorization': 'Bearer ' + token}).status_code == 401


def test_contact(web, monkeypatch):
    seen = []
    monkeypatch.setattr(mailer, 'send', lambda *a, **k: seen.append((a, k)) or False)
    assert web.post('/api/contact', json={**GOOD, 'name': 'आशा शर्मा', 'interest': 'x\r\nBcc: a@b.co'}).status_code == 201
    assert seen[0][1]['reply_to'] == GOOD['email']
    assert set(web.post('/api/contact', json={'preferred': 'Phone'}).json['errors']) == {'name', 'email', 'phone', 'message'}
    for _ in range(4):
        web.post('/api/contact', json=GOOD)
    assert web.post('/api/contact', json=GOOD).status_code == 429
    head = admin(web)
    rows = web.get('/api/contact', headers=head).json
    assert len(rows) == 5 and web.put(f"/api/contact/{rows[0]['id']}/read", headers=head, json={}).status_code == 200


def test_reviews_need_approval(web):
    r = {'client_name': 'Ravi', 'rating': 5, 'feedback': 'Delivered on time.'}
    assert web.post('/api/testimonials', json={**r, 'rating': 9}).status_code == 400
    web.post('/api/testimonials', json=r)
    assert web.get('/api/testimonials').json == []
    head = admin(web)
    rid = web.get('/api/testimonials/all', headers=head).json[0]['id']
    web.put(f'/api/testimonials/{rid}/approve', headers=head, json={})
    assert len(web.get('/api/testimonials').json) == 1


def test_products_admin(web):
    head = admin(web)
    p = {'title': 'School ERP', 'category': 'Education', 'description': 'Fees and attendance', 'features': ['Fees']}
    assert web.post('/api/projects', headers=head, json={**p, 'demo_url': 'javascript:alert(1)'}).status_code == 400
    made = web.post('/api/projects', headers=head, json=p).json
    assert made['slug'] == 'school-erp' and web.get('/products/school-erp').status_code == 200
    web.put(f"/api/projects/{made['id']}", headers=head, json={**p, 'is_active': False})
    assert web.get('/products/school-erp').status_code == 404
    assert web.delete(f"/api/projects/{made['id']}", headers=head).status_code == 200


def test_tool_limit(web):
    for left in (4, 3, 2, 1, 0):
        assert web.post('/api/tools/use', json={'tool': 'merge-pdf', 'is_premium': True}).json['remaining'] == left
    assert web.post('/api/tools/use', json={'tool': 'merge-pdf'}).status_code == 429
    assert web.post('/api/tools/use', json={'tool': 'nope'}).status_code == 400
    head, user = signup(web)
    with get_db() as db:
        db.execute("UPDATE users SET is_premium=1, premium_expiry='2020-01-01 00:00:00.123456'")
    assert web.post('/api/tools/use', json={'tool': 'merge-pdf'}, headers=head).json['premium'] is False


@pytest.fixture
def razor(monkeypatch):
    state = {'status': 'captured', 'amount': 9900, 'order': 'order_1', 'captures': 0}

    def fake(method, path, data=None):
        if path == '/orders':
            return {'id': state['order']}
        if path.endswith('/capture'):
            state['captures'] += 1
            state['status'] = 'captured'
        pay = {'id': 'pay_1', 'order_id': state['order'], 'amount': state['amount'], 'currency': 'INR', 'status': state['status']}
        return {'items': [pay]} if path.startswith('/orders/') else pay
    monkeypatch.setattr(payments, 'razorpay', fake)
    return state


def sign(order='order_1', pay='pay_1'):
    return {'order_id': order, 'payment_id': pay, 'signature': hmac.new(b's3cret', f'{order}|{pay}'.encode(), hashlib.sha256).hexdigest()}


def test_payment(web, razor):
    head, user = signup(web)
    assert web.post('/api/payments/order', json={'plan': 'monthly'}).status_code == 401
    assert web.post('/api/payments/order', json={'plan': 'monthly'}, headers=head).json['amount'] == 9900
    assert web.post('/api/payments/verify', json={**sign(), 'signature': 'é'}, headers=head).status_code == 400
    other, _ = signup(web, 'thief@example.com')
    assert web.post('/api/payments/verify', json=sign(), headers=other).status_code == 403
    razor['amount'] = 100
    assert web.post('/api/payments/verify', json=sign(), headers=head).status_code == 502
    razor.update(amount=9900, status='authorized')
    first = web.post('/api/payments/verify', json=sign(), headers=head).json['user']
    assert first['is_premium'] and razor['captures'] == 1
    again = web.post('/api/payments/verify', json=sign(), headers=head).json['user']
    assert again['premium_expiry'] == first['premium_expiry']  # no free extra days
    razor['order'] = 'order_2'
    web.post('/api/payments/order', json={'plan': 'monthly'}, headers=head)
    later = web.post('/api/payments/recheck', json={}, headers=head).json['user']
    assert later['premium_expiry'] > first['premium_expiry']
    assert len(web.get('/api/payments/mine', headers=head).json) == 2


def test_webhook(web, razor):
    head, _ = signup(web)
    web.post('/api/payments/order', json={'plan': 'yearly'}, headers=head)
    razor['amount'] = 99900
    raw = json.dumps({'event': 'payment.captured', 'payload': {'payment': {'entity': {'id': 'pay_1', 'order_id': 'order_1'}}}})
    assert web.post('/api/razorpay-webhook', data=raw, headers={'X-Razorpay-Signature': 'x'}).status_code == 400
    good = hmac.new(b'hook', raw.encode(), hashlib.sha256).hexdigest()
    assert web.post('/api/razorpay-webhook', data=raw, headers={'X-Razorpay-Signature': good}).status_code == 200
    assert web.get('/api/auth/me', headers=head).json['user']['is_premium']


def test_pages(web):
    home = web.get('/')
    assert b'canonical' in home.data and 'Content-Security-Policy' in home.headers
    assert b'/pricing"' in web.get('/pricing').data
    assert web.get('/products/hrms').status_code == web.get('/demos/hrms').status_code == 200
    assert web.get('/products/1').status_code == 301
    for path in ('/nope', '/../backend/.env', '/.env', '/products/none', '/api/nope', '/assets/none.js'):
        assert web.get(path).status_code == 404, path
    assert b'noindex' in web.get('/admin').data
    assert 'immutable' in web.get('/assets/a.js').headers['Cache-Control']
    assert b'/demos/hrms' in web.get('/sitemap.xml').data
    assert web.get('/api/health').json == {'status': 'ok'}


def test_assistant(web, monkeypatch):
    from routes import assistant
    assert web.post('/api/assistant', json={'question': 'What about SEO?', 'known': False}).json == {'reply': None}
    monkeypatch.setattr(assistant.config, 'GEMINI_API_KEY', 'k')
    (TMP / 'dist' / 'facts.json').write_text('{"price": "15000"}')
    seen = []
    monkeypatch.setattr(assistant, 'gemini', lambda s, q, **k: seen.append((s, q)) or 'From 15,000 rupees.')
    assert web.post('/api/assistant', json={'question': 'Price?', 'known': True}).json['reply'] == 'From 15,000 rupees.'
    assert '15000' in seen[0][0] and seen[0][1] == 'Price?'

    def broken(*a, **k):
        raise OSError('blocked')
    monkeypatch.setattr(assistant, 'gemini', broken)
    assert web.post('/api/assistant', json={'question': 'Price?', 'known': True}).json['reply'] is None
    assert web.get('/api/admin/questions').status_code == 401
    head = admin(web)
    assert [q['answered'] for q in web.get('/api/admin/questions', headers=head).json['items']][-1] == 0
    for _ in range(30):
        last = web.post('/api/assistant', json={'question': 'again'})
    assert last.json.get('limited')


def test_enquiry_rating_and_reply(web):
    web.post('/api/contact', json=GOOD)
    web.post('/api/contact', json={**GOOD, 'phone': '9000000001', 'budget': '₹1 lakh to ₹5 lakh', 'timeline': 'As soon as possible'})
    web.post('/api/contact', json={**GOOD, 'message': 'We offer SEO service and backlinks'})
    head = admin(web)
    rows = web.get('/api/contact', headers=head).json
    assert [r['rating']['score'] for r in rows] == [10, 85, 30]
    text = web.post(f"/api/admin/enquiries/{rows[1]['id']}/reply", headers=head, json={}).json['text']
    assert 'Asha' in text and web.post(f"/api/admin/enquiries/{rows[1]['id']}/reply", json={}).status_code == 401


def test_new_name(web):
    home = web.get('/').data.decode()
    assert 'Nipunantra' in home and 'ld+json' in home and 'rynova' not in home
    assert web.get('/plan').status_code == 200


def test_text_for_readers_without_javascript(web):
    """Search engines and AI readers get the real page; the browser may continue it as it is."""
    page = web.get('/products/hrms').data.decode()
    assert 'Real text /products/hrms' in page and 'data-ready="1"' in page and 'id="products"' in page
    assert '%SITE%' not in page and page.count('</script>') == 2  # text inside the data cannot end it
    assert web.get('/guides/x').status_code == 200 and web.get('/guides/none').status_code == 404
    assert '/guides/x</loc><lastmod>2027-01-02' in web.get('/sitemap.xml').data.decode()
    assert b'%SITE%' not in web.get('/llms.txt').data
    assert web.get('/pages.json').status_code == 301
    small = web.get('/', headers={'Accept-Encoding': 'gzip'})
    assert small.headers['Content-Encoding'] == 'gzip' and b'Real text' in gzip.decompress(small.data)


def test_changed_product_shows_the_owners_words(web):
    head = admin(web)
    row = next(p for p in web.get('/api/projects').json if p['slug'] == 'billing')
    web.put(f"/api/projects/{row['id']}", headers=head, json={**row, 'description': 'My own <b>words</b> here'})
    page = web.get('/products/billing').data.decode()
    assert 'My own &lt;b&gt;words' in page and 'data-ready' not in page and 'Real text' not in page
    web.put(f"/api/projects/{row['id']}", headers=head, json=row)


def test_live_demos(web):
    r = web.get('/live/hrms/hiring')
    assert b'demo' in r.data and "frame-ancestors 'self'" in r.headers['Content-Security-Policy'] and r.headers['X-Robots-Tag'] == 'noindex'
    assert web.get('/').headers['X-Frame-Options'] == 'DENY'
    assert web.get('/live/demo.js').data == b'1' and web.get('/live/hrms').status_code == 301
    assert web.get('/live/hrms/data/a.json', headers={'Accept-Encoding': 'gzip'}).headers['Content-Encoding'] == 'gzip'
    for path in ('/live/none/', '/live/hrms/data/b.json', '/live/hrms/api/x', '/live/../app.py', '/live/hrms/../../../backend/app.py'):
        assert web.get(path).status_code == 404, path


def test_upgrade_from_version_2(tmp_path, monkeypatch):
    import db
    monkeypatch.setattr(db, 'DB_PATH', str(tmp_path / 'old.db'))
    db.init_db()
    with db.get_db() as c:
        c.execute("DELETE FROM projects WHERE slug IN ('estate-registry', 'stp-solar', 'whatsapp-bot')")  # the last one was deleted by the owner
        c.execute("UPDATE projects SET title='HRMS', short_desc=? WHERE slug='hrms'", (db.BEFORE_V3['hrms'],))
        c.execute("UPDATE projects SET short_desc='My own line' WHERE slug='billing'")
        c.execute('PRAGMA user_version=2')
    db.init_db()
    with db.get_db() as c:
        rows = {r['slug']: r['short_desc'] for r in c.execute('SELECT slug, short_desc FROM projects')}
    assert {'estate-registry', 'stp-solar'} <= set(rows) and 'whatsapp-bot' not in rows
    assert rows['billing'] == 'My own line' and rows['hrms'] != db.BEFORE_V3['hrms']
