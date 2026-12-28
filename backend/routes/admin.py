from datetime import timedelta

from flask import Blueprint, jsonify

from config import EMAIL_PASS, EMAIL_USER, RAZORPAY_KEY_ID, RAZORPAY_WEBHOOK_SECRET
from db import get_db
from security import admin_required, body, is_premium, public_user, utcnow

bp = Blueprint('admin', __name__, url_prefix='/api/admin')


@bp.get('/overview')
@admin_required
def overview():
    with get_db() as db:
        def one(sql):
            return db.execute(sql).fetchone()[0] or 0
        users = db.execute('SELECT * FROM users').fetchall()
        tools = db.execute('''SELECT tool, SUM(count) AS runs FROM tool_usage WHERE day >= date('now','-30 days')
                              GROUP BY tool ORDER BY runs DESC''').fetchall()
        data = {
            'unread': one('SELECT COUNT(*) FROM contacts WHERE is_read=0'),
            'enquiries_30d': one("SELECT COUNT(*) FROM contacts WHERE created_at > datetime('now','-30 days')"),
            'pending_reviews': one('SELECT COUNT(*) FROM testimonials WHERE is_approved=0'),
            'customers': sum(u['role'] != 'admin' for u in users),
            'premium': sum(u['role'] != 'admin' and is_premium(u) for u in users),
            'revenue_30d': one("SELECT SUM(amount) FROM payments WHERE status='completed' AND updated_at > datetime('now','-30 days')"),
            'tools': [dict(t) for t in tools],
        }
    data['setup'] = {'email': bool(EMAIL_USER and EMAIL_PASS), 'webhook': bool(RAZORPAY_WEBHOOK_SECRET),
                     'payments': 'live' if RAZORPAY_KEY_ID.startswith('rzp_live') else 'test' if RAZORPAY_KEY_ID else 'off'}
    return jsonify(data)


@bp.get('/customers')
@admin_required
def customers():
    with get_db() as db:
        rows = db.execute("SELECT * FROM users WHERE role!='admin' ORDER BY id DESC").fetchall()
    return jsonify([{**public_user(r), 'created_at': r['created_at']} for r in rows])


@bp.put('/customers/<int:uid>/premium')
@admin_required
def set_premium(uid):
    """For customers who paid by UPI or cash. days=0 switches Premium off."""
    try:
        days = max(0, min(3650, int(body().get('days', 30))))
    except (TypeError, ValueError):
        return jsonify(message='Enter a number of days.'), 400
    with get_db() as db:
        cur = db.execute("UPDATE users SET is_premium=?, premium_expiry=?, plan_type=? WHERE id=? AND role!='admin'",
                         (int(days > 0), str(utcnow() + timedelta(days=days)) if days else None, 'manual' if days else None, uid))
    return jsonify(ok=True) if cur.rowcount else (jsonify(message='Customer not found.'), 404)


@bp.get('/payments')
@admin_required
def payments():
    with get_db() as db:
        rows = db.execute('''SELECT p.id, u.name, u.email, p.plan_type, p.amount, p.status, p.razorpay_order_id,
                                    p.razorpay_payment_id, p.created_at
                             FROM payments p LEFT JOIN users u ON u.id=p.user_id ORDER BY p.id DESC LIMIT 500''').fetchall()
    return jsonify([dict(r) for r in rows])
