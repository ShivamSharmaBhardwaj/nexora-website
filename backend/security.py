"""Sign-in tokens, access checks, rate limits and input cleaning."""
import hashlib
import hmac
import re
import time
from datetime import datetime, timedelta, timezone
from functools import wraps

import bcrypt
from flask import abort, g, jsonify, request
from itsdangerous import BadSignature, URLSafeTimedSerializer

from config import SECRET_KEY
from db import get_db

SESSION_SECONDS = 7 * 24 * 3600
RESET_SECONDS = 3600
EMAIL_RE = re.compile(r'^[^@\s<>"\',;]+@[^@\s<>"\',;]+\.[A-Za-z]{2,}$')
_signer = URLSafeTimedSerializer(SECRET_KEY)


class BadInput(Exception):
    """Raised with {field: message}; app.py turns it into a 400 response."""
    def __init__(self, errors):
        self.errors = errors if isinstance(errors, dict) else {'form': errors}
        super().__init__(str(self.errors))


# ---------- passwords and tokens ----------
def hash_password(password):
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def check_password(password, hashed):
    raw = password.encode()
    if not hashed or len(raw) > 72:
        return False
    try:
        return bcrypt.checkpw(raw, hashed.encode())
    except ValueError:
        return False


def password_problem(password):
    if len(password) < 8:
        return 'Use at least 8 characters'
    if len(password.encode()) > 72:
        return 'Use 72 characters or fewer'
    return None


def _fingerprint(user):
    # Tied to the password hash: changing the password signs out every device
    # and makes a reset link work only once.
    return hmac.new(SECRET_KEY.encode(), f"{user['id']}:{user['password']}".encode(), hashlib.sha256).hexdigest()[:16]


def make_token(user, purpose='session'):
    return _signer.dumps({'id': user['id'], 'fp': _fingerprint(user)}, salt=purpose)


def read_token(token, purpose='session'):
    age = SESSION_SECONDS if purpose == 'session' else RESET_SECONDS
    try:
        data = _signer.loads(token, salt=purpose, max_age=age)
    except BadSignature:
        return None
    with get_db() as db:
        user = db.execute('SELECT * FROM users WHERE id=?', (data.get('id'),)).fetchone()
    if user and hmac.compare_digest(_fingerprint(user), data.get('fp', '')):
        return user
    return None


def current_user():
    if 'user' not in g:
        kind, _, token = request.headers.get('Authorization', '').partition(' ')
        g.user = read_token(token.strip()) if kind == 'Bearer' and token else None
    return g.user


def login_required(f):
    @wraps(f)
    def inner(*args, **kwargs):
        if not current_user():
            return jsonify(message='Please sign in to continue.'), 401
        return f(*args, **kwargs)
    return inner


def admin_required(f):
    @wraps(f)
    @login_required
    def inner(*args, **kwargs):
        if current_user()['role'] != 'admin':
            return jsonify(message='Admin access required.'), 403
        return f(*args, **kwargs)
    return inner


# ---------- premium ----------
def utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None, microsecond=0)


def parse_time(value):
    try:
        return datetime.fromisoformat(str(value)[:19].replace('T', ' '))
    except ValueError:
        return None


def is_premium(user):
    if not user or not user['is_premium']:
        return False
    if not user['premium_expiry']:
        return True
    expiry = parse_time(user['premium_expiry'])
    return bool(expiry and expiry > utcnow())


def public_user(user):
    active = is_premium(user)
    return {'id': user['id'], 'name': user['name'], 'email': user['email'], 'role': user['role'],
            'is_premium': active, 'plan': user['plan_type'] if active else None,
            'premium_expiry': str(user['premium_expiry'])[:10] if active and user['premium_expiry'] else None}


# ---------- visitors and limits ----------
def client_ip():
    # PythonAnywhere's proxy sets X-Real-IP. X-Forwarded-For can be faked by the caller, except its last entry.
    forwarded = request.headers.get('X-Forwarded-For', '').split(',')[-1].strip()
    return request.headers.get('X-Real-IP') or forwarded or request.remote_addr or 'unknown'


def visitor_key():
    """A one-way code, so visitors' IP addresses are not stored for tool limits."""
    return hmac.new(SECRET_KEY.encode(), client_ip().encode(), hashlib.sha256).hexdigest()[:24]


def limited(name, limit, seconds, extra='', count=True):
    """True when this visitor did `name` more than `limit` times in `seconds`."""
    key, now = f'{name}:{visitor_key()}:{extra}', int(time.time())
    with get_db() as db:
        db.execute('DELETE FROM rate_events WHERE ts < ?', (now - 86400,))
        used = db.execute('SELECT COUNT(*) FROM rate_events WHERE key=? AND ts>?', (key, now - seconds)).fetchone()[0]
        if used >= limit:
            return True
        if count:
            db.execute('INSERT INTO rate_events VALUES (?,?)', (key, now))
    return False


def india_today():
    return (datetime.now(timezone.utc) + timedelta(hours=5, minutes=30)).strftime('%Y-%m-%d')


# ---------- input ----------
def body():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        abort(400, 'The request was not understood.')
    return data


def text(data, key, limit=200):
    value = data.get(key)
    if value is None:
        return ''
    if not isinstance(value, (str, int, float)):
        raise BadInput({key: 'Invalid value'})
    return str(value).replace('\x00', '').strip()[:limit]


def one_line(data, key, limit=200):
    return ' '.join(text(data, key, limit).split())


def clean_email(data, key='email'):
    return text(data, key, 254).lower()


def safe_url(value):
    """Only http(s) or site-relative links; blocks javascript: and similar."""
    return value if not value or re.match(r'^(https?://|/(?!/))', value) else None
