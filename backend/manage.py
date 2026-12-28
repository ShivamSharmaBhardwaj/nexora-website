"""Owner's commands. Run from the backend folder, e.g.  python manage.py create-admin"""
import argparse
import getpass
import sys

import config
from db import get_db, init_db
from security import EMAIL_RE, hash_password, password_problem


def ask_password():
    while True:
        password = getpass.getpass('New password (hidden while you type): ')
        problem = password_problem(password)
        if problem:
            print(problem)
        elif password != getpass.getpass('Type it again: '):
            print('They did not match.')
        else:
            return hash_password(password)


def set_user(email, role=None):
    email = email.strip().lower()
    if not EMAIL_RE.match(email):
        sys.exit('That is not a valid email address.')
    with get_db() as db:
        user = db.execute('SELECT id FROM users WHERE lower(email)=?', (email,)).fetchone()
    if not user and not role:
        sys.exit('No account has that email.')
    hashed = ask_password()
    with get_db() as db:
        if user:
            db.execute('UPDATE users SET password=?, role=COALESCE(?, role) WHERE id=?', (hashed, role, user['id']))
        else:
            db.execute('INSERT INTO users (name, email, password, role) VALUES (?,?,?,?)', ('Admin', email, hashed, role))
    print(f'Done. Sign in at {config.SITE_URL}/login')


def check():
    import mailer
    from routes.payments import PaymentError, razorpay
    ok = True

    def report(good, name, hint=''):
        nonlocal ok
        ok = ok and good
        print(('OK    ' if good else 'FIX   ') + name + ('' if good else f'  ->  {hint}'))
    report((config.DIST_DIR / 'index.html').exists(), 'Website files', f'upload {config.DIST_DIR}')
    with get_db() as db:
        admins = db.execute("SELECT COUNT(*) FROM users WHERE role='admin'").fetchone()[0]
    report(admins > 0, 'Admin account', 'python manage.py create-admin')
    report(mailer.configured() and mailer.send(config.NOTIFY_EMAIL, 'Krynova website test', 'Email from your website works.'),
           f'Email (test sent to {config.NOTIFY_EMAIL or "nobody"})', 'check EMAIL_USER and EMAIL_PASS in .env')
    try:
        if config.RAZORPAY_KEY_ID:
            razorpay('GET', '/orders?count=1')
        report(bool(config.RAZORPAY_KEY_ID), 'Razorpay keys', 'add them to .env')
    except PaymentError as exc:
        report(False, 'Razorpay keys', str(exc))
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    sub = parser.add_subparsers(dest='cmd', required=True)
    for name, text in (('create-admin', 'create an admin, or make an existing account one'), ('set-password', "reset any account's password")):
        sub.add_parser(name, help=text).add_argument('email', nargs='?')
    sub.add_parser('check', help='test website files, admin, email and Razorpay')
    args = parser.parse_args()
    init_db()
    if args.cmd == 'check':
        check()
    else:
        set_user(args.email or input('Email: '), 'admin' if args.cmd == 'create-admin' else None)
