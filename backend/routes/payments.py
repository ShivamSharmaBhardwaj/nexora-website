"""Razorpay payments. Talks to the REST API directly, so no extra SDK is needed."""
import hashlib
import hmac
import json
import logging
import time
from datetime import timedelta

import requests
from flask import Blueprint, jsonify, request

import config
from db import get_db
from security import body, current_user, limited, login_required, parse_time, public_user, utcnow

bp = Blueprint('payments', __name__, url_prefix='/api')
log = logging.getLogger(__name__)
API = 'https://api.razorpay.com/v1'


class PaymentError(Exception):
    pass


def enabled():
    return bool(config.RAZORPAY_KEY_ID and config.RAZORPAY_KEY_SECRET)


def razorpay(method, path, data=None):
    try:
        r = requests.request(method, API + path, json=data, timeout=20,
                             auth=(config.RAZORPAY_KEY_ID, config.RAZORPAY_KEY_SECRET))
    except requests.RequestException as exc:
        log.error('Razorpay unreachable: %s', type(exc).__name__)
        raise PaymentError('The payment service could not be reached. Please try again in a minute.')
    if not r.ok:
        log.error('Razorpay %s %s -> %s %s', method, path, r.status_code, r.text[:300])
        raise PaymentError('The payment service rejected the request. You have not been charged by this step.')
    return r.json()


@bp.errorhandler(PaymentError)
def payment_error(exc):
    return jsonify(message=str(exc)), 502


@bp.get('/plans')
def plans():
    return jsonify(enabled=enabled(), free_daily_limit=config.FREE_DAILY_LIMIT,
                   plans=[{'id': k, **v} for k, v in config.PLANS.items()])


@bp.post('/payments/order')
@login_required
def create_order():
    plan_id, user = body().get('plan'), current_user()
    plan = config.PLANS.get(plan_id) if isinstance(plan_id, str) else None
    if not plan:
        return jsonify(message='Please choose a plan.'), 400
    if not enabled():
        return jsonify(message='Online payment is not available right now. Please contact us to upgrade.'), 503
    if limited('order', 15, 3600, str(user['id'])):
        return jsonify(message='Too many payment attempts. Please wait a while.'), 429
    order = razorpay('POST', '/orders', {
        'amount': plan['amount'], 'currency': 'INR', 'receipt': f"u{user['id']}-{int(time.time())}",
        'notes': {'user_id': str(user['id']), 'plan': plan_id}})
    with get_db() as db:
        db.execute("INSERT INTO payments (user_id, razorpay_order_id, amount, plan_type, status) VALUES (?,?,?,?,'pending')",
                   (user['id'], order['id'], plan['amount'], plan_id))
    return jsonify(order_id=order['id'], key_id=config.RAZORPAY_KEY_ID, amount=plan['amount'], currency='INR',
                   plan_name=plan['name'])


def settle(order_id, payment_id):
    """Confirm a payment with Razorpay and switch Premium on. Safe to call more than once."""
    payment = razorpay('GET', f'/payments/{payment_id}')
    with get_db() as db:
        row = db.execute('SELECT * FROM payments WHERE razorpay_order_id=?', (order_id,)).fetchone()
    if not row or payment.get('order_id') != order_id or payment.get('amount') != row['amount'] or payment.get('currency') != 'INR':
        log.error('Payment %s does not match order %s', payment_id, order_id)
        raise PaymentError('This payment does not match your order. Please contact us with your payment ID.')
    if row['status'] == 'completed':
        return row['user_id']
    if payment.get('status') == 'authorized':  # account set to manual capture
        payment = razorpay('POST', f'/payments/{payment_id}/capture', {'amount': row['amount'], 'currency': 'INR'})
    if payment.get('status') != 'captured':
        raise PaymentError('The payment has not gone through yet. If money was deducted, use "Check my payment" on your account page.')
    with get_db() as db:
        done = db.execute('''UPDATE payments SET status='completed', razorpay_payment_id=?, updated_at=CURRENT_TIMESTAMP
                             WHERE id=? AND status!='completed' ''', (payment_id, row['id']))
        if done.rowcount:  # only one caller gets to add the days
            user = db.execute('SELECT * FROM users WHERE id=?', (row['user_id'],)).fetchone()
            start = utcnow()
            current = parse_time(user['premium_expiry']) if user['is_premium'] and user['premium_expiry'] else None
            if current and current > start:
                start = current  # renewing early adds on, never cuts short
            days = config.PLANS.get(row['plan_type'], config.PLANS['monthly'])['days']
            db.execute('''UPDATE users SET is_premium=1, premium_since=COALESCE(premium_since, CURRENT_TIMESTAMP),
                          premium_expiry=?, payment_id=?, razorpay_order_id=?, plan_type=? WHERE id=?''',
                       (str(start + timedelta(days=days)), payment_id, order_id, row['plan_type'], row['user_id']))
    return row['user_id']


def _user_json(user_id):
    with get_db() as db:
        return jsonify(user=public_user(db.execute('SELECT * FROM users WHERE id=?', (user_id,)).fetchone()))


@bp.post('/payments/verify')
@login_required
def verify():
    data, user = body(), current_user()
    order_id, payment_id, signature = (str(data.get(k) or '') for k in ('order_id', 'payment_id', 'signature'))
    expected = hmac.new(config.RAZORPAY_KEY_SECRET.encode(), f'{order_id}|{payment_id}'.encode(), hashlib.sha256).hexdigest()
    if not enabled() or not hmac.compare_digest(expected.encode(), signature.encode()):
        return jsonify(message='The payment could not be verified.'), 400
    with get_db() as db:
        own = db.execute('SELECT 1 FROM payments WHERE razorpay_order_id=? AND user_id=?', (order_id, user['id'])).fetchone()
    if not own:
        return jsonify(message='This order belongs to another account.'), 403
    return _user_json(settle(order_id, payment_id))


@bp.post('/payments/recheck')
@login_required
def recheck():
    """For someone who paid but closed the page: ask Razorpay about their recent orders."""
    user = current_user()
    if not enabled():
        return jsonify(message='Online payment is not available right now.'), 503
    if limited('recheck', 6, 3600, str(user['id'])):
        return jsonify(message='Please wait a while before checking again.'), 429
    with get_db() as db:
        rows = db.execute('''SELECT razorpay_order_id FROM payments WHERE user_id=? AND status='pending'
                             AND created_at > datetime('now','-7 days') ORDER BY id DESC LIMIT 5''', (user['id'],)).fetchall()
    for r in rows:
        for p in razorpay('GET', f"/orders/{r['razorpay_order_id']}/payments").get('items', []):
            if p.get('status') in ('captured', 'authorized'):
                settle(r['razorpay_order_id'], p['id'])
    return _user_json(user['id'])


@bp.get('/payments/mine')
@login_required
def mine():
    with get_db() as db:
        rows = db.execute('''SELECT plan_type, amount, razorpay_payment_id, updated_at FROM payments
                             WHERE user_id=? AND status='completed' ORDER BY id DESC''', (current_user()['id'],)).fetchall()
    return jsonify([dict(r) for r in rows])


@bp.post('/razorpay-webhook')
def webhook():
    secret = config.RAZORPAY_WEBHOOK_SECRET
    expected = hmac.new(secret.encode(), request.get_data(), hashlib.sha256).hexdigest()
    if not secret or not hmac.compare_digest(expected.encode(), request.headers.get('X-Razorpay-Signature', '').encode()):
        return jsonify(message='Invalid signature.'), 400
    event = json.loads(request.get_data())
    if event.get('event') in ('payment.captured', 'order.paid'):
        p = event.get('payload', {}).get('payment', {}).get('entity', {})
        with get_db() as db:
            known = db.execute('SELECT 1 FROM payments WHERE razorpay_order_id=?', (p.get('order_id'),)).fetchone()
        if known:
            settle(p['order_id'], p['id'])
    return jsonify(ok=True)
