"""Email through Gmail's SMTP server, which PythonAnywhere lets free accounts reach."""
import logging
import smtplib
from email.message import EmailMessage

from config import EMAIL_PASS, EMAIL_USER, NOTIFY_EMAIL

log = logging.getLogger(__name__)


def configured():
    return bool(EMAIL_USER and EMAIL_PASS)


def send(to, subject, text, reply_to=None):
    """Returns True if sent. Never raises: a mail problem must not lose an enquiry."""
    if not configured():
        log.warning('Email is not set up; skipped "%s"', subject)
        return False
    try:
        msg = EmailMessage()
        msg['Subject'] = ' '.join(subject.split())[:180]
        msg['From'] = f'Krynova Technologies <{EMAIL_USER}>'
        msg['To'] = to
        if reply_to:
            msg['Reply-To'] = reply_to
        msg.set_content(text)
        with smtplib.SMTP('smtp.gmail.com', 587, timeout=12) as server:
            server.starttls()
            server.login(EMAIL_USER, EMAIL_PASS)
            server.send_message(msg)
        return True
    except Exception as exc:
        log.error('Email not sent: %s: %s', type(exc).__name__, exc)
        return False


def notify_enquiry(enquiry_id, d):
    rows = [('Name', d['name']), ('Email', d['email']), ('Phone', d['phone']), ('Company', d['company']),
            ('Interested in', d['interest']), ('Budget', d['budget']), ('Timeline', d['timeline']),
            ('Prefers', d['preferred'])]
    lines = '\n'.join(f'{k}: {v}' for k, v in rows if v)
    return send(NOTIFY_EMAIL, f"New enquiry #{enquiry_id} from {d['name']}",
                f"{lines}\n\n{d['message']}\n\nReply to this email to answer them directly.", reply_to=d['email'])
