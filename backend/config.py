"""Settings. Secrets come from backend/.env - never write them in code."""
import os
import secrets
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / '.env')

DB_PATH = os.environ.get('DB_PATH') or str(BASE_DIR / 'nexora.db')
DIST_DIR = Path(os.environ.get('DIST_DIR') or BASE_DIR.parent / 'frontend' / 'dist')
# On PythonAnywhere the address comes from the account name, so it needs no setting.
_HOME = BASE_DIR.parts[2] if len(BASE_DIR.parts) > 2 and BASE_DIR.parts[1] == 'home' else 'nipunantra'
SITE_URL = (os.environ.get('SITE_URL') or f'https://{_HOME}.pythonanywhere.com').rstrip('/')
BRAND = 'Nipunantra'
PHONE, EMAIL = '+918630519082', 'princeb744@gmail.com'


def _load_secret():
    """Signing key: from .env if it is a real one, otherwise generated once and kept on disk."""
    value = (os.environ.get('SECRET_KEY') or os.environ.get('JWT_SECRET') or '').strip()
    if len(value) >= 32 and not value.lower().startswith('your'):
        return value
    path = Path(os.environ.get('SECRET_FILE') or BASE_DIR / '.secret_key')
    if path.exists() and path.read_text().strip():
        return path.read_text().strip()
    value = secrets.token_hex(32)
    path.write_text(value)
    try:
        path.chmod(0o600)
    except OSError:
        pass
    return value


SECRET_KEY = _load_secret()

RAZORPAY_KEY_ID = os.environ.get('RAZORPAY_KEY_ID', '').strip()
RAZORPAY_KEY_SECRET = os.environ.get('RAZORPAY_KEY_SECRET', '').strip()
RAZORPAY_WEBHOOK_SECRET = os.environ.get('RAZORPAY_WEBHOOK_SECRET', '').strip()

EMAIL_USER = os.environ.get('EMAIL_USER', '').strip()
EMAIL_PASS = os.environ.get('EMAIL_PASS', '').replace(' ', '').strip()
NOTIFY_EMAIL = os.environ.get('NOTIFY_EMAIL', '').strip() or EMAIL_USER

# Free visitors: runs per tool per day. Premium has no limit.
# Optional: a Gemini key makes the website assistant answer freely. Without it the built-in one answers.
GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY', '').strip()
GEMINI_MODEL = os.environ.get('GEMINI_MODEL', '').strip() or 'gemini-3.8-flash'

FREE_DAILY_LIMIT = int(os.environ.get('FREE_DAILY_LIMIT') or 5)

# Amounts are in paise. Prices live here only; the website reads them from the API.
PLANS = {
    'monthly': {'name': 'Monthly', 'amount': 9900, 'days': 30},
    'yearly': {'name': 'Yearly', 'amount': 99900, 'days': 365},
}

TOOLS = {
    'resume-builder', 'cover-letter', 'qr-generator', 'pdf-to-image', 'pdf-to-word',
    'pdf-to-excel', 'image-to-pdf', 'pdf-compressor', 'merge-pdf', 'split-pdf',
    'image-resizer', 'text-to-pdf',
}

# For search engines. Bing: the code of its "meta tag" check. IndexNow: any 32 letters and digits; then run "python manage.py tell-bing".
BING_CODE = os.environ.get('BING_CODE', '').strip()
INDEXNOW_KEY = os.environ.get('INDEXNOW_KEY', '').strip()
