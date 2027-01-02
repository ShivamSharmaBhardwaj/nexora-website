from flask import Blueprint, jsonify

import mailer
from db import get_db
from security import EMAIL_RE, BadInput, admin_required, body, clean_email, client_ip, limited, one_line, text

bp = Blueprint('contact', __name__, url_prefix='/api/contact')


@bp.post('')
def submit():
    data, errors = body(), {}
    d = {'name': one_line(data, 'name', 80), 'email': clean_email(data), 'phone': one_line(data, 'phone', 20),
         'company': one_line(data, 'company', 120), 'interest': one_line(data, 'interest', 80),
         'budget': one_line(data, 'budget', 40), 'timeline': one_line(data, 'timeline', 40),
         'preferred': one_line(data, 'preferred', 20), 'message': text(data, 'message', 5000)}
    if len(d['name']) < 2:
        errors['name'] = 'Enter your name'
    if not EMAIL_RE.match(d['email']):
        errors['email'] = 'Enter a valid email address'
    if d['phone'] and not 7 <= sum(c.isdigit() for c in d['phone']) <= 15:
        errors['phone'] = 'Enter a valid phone number'
    if d['preferred'] in ('Phone', 'WhatsApp') and not d['phone']:
        errors['phone'] = f"Add a number so we can reach you by {d['preferred']}"
    if len(d['message']) < 10:
        errors['message'] = 'Tell us a little more (at least 10 characters)'
    if errors:
        raise BadInput(errors)
    if data.get('website'):  # hidden field that only bots fill in
        return jsonify(message='Thank you.'), 201
    if limited('contact', 5, 3600):
        return jsonify(message='You have sent several messages already. Please wait an hour, or call us.'), 429
    with get_db() as db:
        cur = db.execute('''INSERT INTO contacts (name, email, phone, subject, message, type, company_name, service_type,
                                                  budget, timeline, preferred_contact, ip_address)
                            VALUES (?,?,?,?,?,'enquiry',?,?,?,?,?,?)''',
                         (d['name'], d['email'], d['phone'], d['interest'], d['message'], d['company'], d['interest'],
                          d['budget'], d['timeline'], d['preferred'], client_ip()))
        enquiry_id = cur.lastrowid
    mailer.notify_enquiry(enquiry_id, d)  # saved first, so a mail problem never loses it
    return jsonify(message='Message received.', id=enquiry_id), 201


@bp.get('')
@admin_required
def list_all():
    with get_db() as db:
        rows = db.execute('SELECT * FROM contacts ORDER BY id DESC').fetchall()
    from routes.assistant import rate
    return jsonify([{**dict(r), 'rating': rate(dict(r))} for r in rows])


@bp.put('/<int:cid>/read')
@admin_required
def mark_read(cid):
    with get_db() as db:
        cur = db.execute('UPDATE contacts SET is_read=? WHERE id=?', (int(bool(body().get('read', True))), cid))
    return jsonify(ok=True) if cur.rowcount else (jsonify(message='Not found.'), 404)


@bp.delete('/<int:cid>')
@admin_required
def delete(cid):
    with get_db() as db:
        cur = db.execute('DELETE FROM contacts WHERE id=?', (cid,))
    return jsonify(ok=True) if cur.rowcount else (jsonify(message='Not found.'), 404)
