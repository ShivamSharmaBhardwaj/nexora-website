from flask import Blueprint, jsonify

import mailer
from config import SITE_URL
from db import get_db
from security import (EMAIL_RE, BadInput, body, check_password, clean_email, current_user, hash_password, limited,
                      login_required, make_token, one_line, password_problem, public_user, read_token)

bp = Blueprint('auth', __name__, url_prefix='/api/auth')
TOO_MANY = 'Too many attempts. Please wait 15 minutes and try again.'


def _find(email):
    with get_db() as db:
        return db.execute('SELECT * FROM users WHERE lower(email)=? ORDER BY id LIMIT 1', (email,)).fetchone()


def _session(user, status=200):
    return jsonify(token=make_token(user), user=public_user(user)), status


@bp.post('/register')
def register():
    data = body()
    name, email, password = one_line(data, 'name', 80), clean_email(data), str(data.get('password') or '')
    errors = {}
    if len(name) < 2:
        errors['name'] = 'Enter your name'
    if not EMAIL_RE.match(email):
        errors['email'] = 'Enter a valid email address'
    if password_problem(password):
        errors['password'] = password_problem(password)
    if errors:
        raise BadInput(errors)
    if limited('register', 10, 3600):
        return jsonify(message=TOO_MANY), 429
    if _find(email):
        raise BadInput({'email': 'This email already has an account. Sign in, or use "Forgot password" to set a new password.'})
    with get_db() as db:
        # New accounts are always ordinary customers. Admins are made only with manage.py.
        db.execute("INSERT INTO users (name, email, password, role) VALUES (?,?,?,'user')",
                   (name, email, hash_password(password)))
    return _session(_find(email), 201)


@bp.post('/login')
def login():
    data = body()
    email, password = clean_email(data), str(data.get('password') or '')
    if limited('login', 8, 900, email, count=False) or limited('login-any', 40, 900, count=False):
        return jsonify(message=TOO_MANY), 429
    user = _find(email)
    if not user or not check_password(password, user['password']):
        limited('login', 8, 900, email)
        limited('login-any', 40, 900)
        return jsonify(message='Email or password is incorrect.'), 401
    return _session(user)


@bp.get('/me')
@login_required
def me():
    return jsonify(user=public_user(current_user()))


@bp.post('/change-password')
@login_required
def change_password():
    data, user = body(), current_user()
    if limited('change-password', 8, 900, str(user['id'])):
        return jsonify(message=TOO_MANY), 429
    if not check_password(str(data.get('old_password') or ''), user['password']):
        raise BadInput({'old_password': 'Current password is incorrect'})
    return _set_password(user, str(data.get('new_password') or ''), 'new_password')


@bp.post('/forgot-password')
def forgot_password():
    email = clean_email(body())
    if not EMAIL_RE.match(email):
        raise BadInput({'email': 'Enter a valid email address'})
    if not mailer.configured():
        return jsonify(message='Password emails are not available right now. Please contact us and we will help.'), 503
    if limited('forgot', 5, 3600):
        return jsonify(message=TOO_MANY), 429
    user = _find(email)
    if user:
        link = f"{SITE_URL}/reset-password#{make_token(user, 'reset')}"
        mailer.send(user['email'], 'Set a new Krynova password',
                    f"Hello {user['name']},\n\nUse this link to set a new password. It works once, for one hour:\n\n{link}\n\n"
                    "If you did not ask for this, ignore this email; nothing has changed.\n\nKrynova Technologies")
    return jsonify(message='If that email has an account, a link is on its way. Check spam too.')


@bp.post('/reset-password')
def reset_password():
    data = body()
    user = read_token(str(data.get('token') or ''), 'reset')
    if not user:
        return jsonify(message='This link has expired or was already used. Please request a new one.'), 400
    return _set_password(user, str(data.get('password') or ''), 'password')


def _set_password(user, password, field):
    problem = password_problem(password)
    if problem:
        raise BadInput({field: problem})
    with get_db() as db:
        db.execute('UPDATE users SET password=?, updated_at=CURRENT_TIMESTAMP WHERE id=?', (hash_password(password), user['id']))
        user = db.execute('SELECT * FROM users WHERE id=?', (user['id'],)).fetchone()
    return _session(user)
