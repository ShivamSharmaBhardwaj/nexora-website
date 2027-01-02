"""SQLite access, table creation and safe upgrades of an existing nexora.db."""
import json
import sqlite3
from contextlib import contextmanager

import bcrypt

from config import BASE_DIR, DB_PATH

SCHEMA_VERSION = 3

TABLES = '''
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT,
    role TEXT DEFAULT 'user',
    is_premium INTEGER DEFAULT 0,
    premium_since TIMESTAMP,
    premium_expiry TIMESTAMP,
    payment_id TEXT,
    razorpay_order_id TEXT,
    plan_type TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    razorpay_order_id TEXT UNIQUE,
    razorpay_payment_id TEXT,
    amount INTEGER NOT NULL,
    currency TEXT DEFAULT 'INR',
    plan_type TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    payment_data TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT,
    description TEXT,
    short_desc TEXT,
    demo_url TEXT,
    video_url TEXT,
    image_url TEXT,
    icon TEXT,
    features TEXT,
    tech_stack TEXT DEFAULT '[]',
    github_url TEXT,
    status TEXT DEFAULT 'active',
    priority INTEGER DEFAULT 0,
    is_featured INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    is_upcoming INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS testimonials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_name TEXT NOT NULL,
    client_company TEXT,
    client_image TEXT,
    rating INTEGER DEFAULT 5,
    feedback TEXT NOT NULL,
    is_approved INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    subject TEXT,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'general',
    interest_type TEXT DEFAULT 'service',
    service_type TEXT,
    product_type TEXT,
    budget TEXT,
    timeline TEXT,
    requirements TEXT DEFAULT '[]',
    company_name TEXT,
    hear_about TEXT,
    preferred_contact TEXT DEFAULT 'email',
    industry TEXT,
    team_size TEXT,
    is_read INTEGER DEFAULT 0,
    ip_address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT, question TEXT NOT NULL, answered INTEGER DEFAULT 1, by_ai INTEGER DEFAULT 0,
    page TEXT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS rate_events (key TEXT NOT NULL, ts INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS idx_rate_events ON rate_events (key, ts);
CREATE TABLE IF NOT EXISTS tool_usage (
    who TEXT NOT NULL, tool TEXT NOT NULL, day TEXT NOT NULL, count INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (who, tool, day)
);
'''

# Columns that older copies of the database may be missing.
LATER_COLUMNS = {
    'users': {'is_premium': 'INTEGER DEFAULT 0', 'premium_since': 'TIMESTAMP', 'premium_expiry': 'TIMESTAMP',
              'payment_id': 'TEXT', 'razorpay_order_id': 'TEXT', 'plan_type': 'TEXT'},
    'projects': {'slug': 'TEXT', 'tech_stack': "TEXT DEFAULT '[]'", 'is_upcoming': 'INTEGER DEFAULT 0'},
    'contacts': {'service_type': 'TEXT', 'product_type': 'TEXT', 'budget': 'TEXT', 'timeline': 'TEXT',
                 'requirements': "TEXT DEFAULT '[]'", 'company_name': 'TEXT', 'hear_about': 'TEXT',
                 'preferred_contact': "TEXT DEFAULT 'email'", 'industry': 'TEXT', 'team_size': 'TEXT',
                 'interest_type': "TEXT DEFAULT 'service'"},
}

# Sample reviews the previous version inserted by itself. They are not from real people.
SAMPLE_REVIEWS = [('Rahul Sharma', 'TechSolutions Pvt Ltd'), ('Priya Patel', 'EstatePro Realty'),
                  ('Amit Kumar', 'StartupIndia'), ('Sneha Reddy', 'DigitalMinds')]


def connect():
    conn = sqlite3.connect(DB_PATH, timeout=20)
    conn.row_factory = sqlite3.Row
    conn.execute('PRAGMA foreign_keys=ON')
    return conn


@contextmanager
def get_db():
    """One transaction: commits on success, rolls back on any error, always closes."""
    conn = connect()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def seed_products():
    return json.loads((BASE_DIR / 'seed_products.json').read_text(encoding='utf-8'))


def insert_product(conn, p):
    conn.execute(
        '''INSERT INTO projects (slug, title, category, short_desc, description, features, tech_stack,
                                 image_url, demo_url, priority, is_featured, is_active, status)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,1,'active')''',
        (p['slug'], p['title'], p['category'], p['short_desc'], p['description'], json.dumps(p['features']),
         '[]', p['image_url'], p['demo_url'], p['priority'], int(p['is_featured'])))


def init_db():
    conn = connect()
    try:
        # WAL needs shared memory, which network-backed disks do not provide reliably.
        conn.execute('PRAGMA journal_mode=DELETE')
        conn.executescript(TABLES)
        for table, columns in LATER_COLUMNS.items():
            have = {r['name'] for r in conn.execute(f'PRAGMA table_info({table})')}
            for name, kind in columns.items():
                if name not in have:
                    conn.execute(f'ALTER TABLE {table} ADD COLUMN {name} {kind}')
        if conn.execute('PRAGMA user_version').fetchone()[0] < 1:
            upgrade_to_v1(conn)
        if conn.execute('PRAGMA user_version').fetchone()[0] < 2:
            upgrade_to_v2(conn)
        if conn.execute('PRAGMA user_version').fetchone()[0] < 3:
            upgrade_to_v3(conn)
        conn.execute(f'PRAGMA user_version={SCHEMA_VERSION}')
        conn.commit()
    finally:
        conn.close()


def upgrade_to_v2(conn):
    """New wording for the task software, only where the owner has not changed it."""
    p = next(x for x in seed_products() if x['slug'] == 'task-management')
    conn.execute('UPDATE projects SET short_desc=?, description=?, features=? WHERE slug=? AND short_desc=?',
                 (p['short_desc'], p['description'], json.dumps(p['features']), p['slug'], 'Who is doing what, and by when.'))


# The short lines of the version before. A product that still has its line was not changed by the owner.
BEFORE_V3 = {'hrms': 'Attendance, leave and payroll in one place.', 'billing': 'GST invoices with CGST, SGST and IGST worked out for you.',
             'complaint-management': 'Every complaint logged, assigned and closed.', 'task-management': 'Say it once. It gets done, checked and followed up.',
             'property-management': 'Units, tenants, rent and dues without the spreadsheet.', 'whatsapp-bot': 'Answers common questions and captures leads on WhatsApp.'}


def upgrade_to_v3(conn):
    """New products, and new wording where the owner has not written an own one."""
    for p in seed_products():
        row = conn.execute('SELECT id, short_desc FROM projects WHERE slug=?', (p['slug'],)).fetchone()
        if not row:
            if p['slug'] not in BEFORE_V3 or not conn.execute('SELECT 1 FROM projects LIMIT 1').fetchone():
                insert_product(conn, p)  # one of the older products that is missing was deleted on purpose
        elif row['short_desc'] == BEFORE_V3.get(p['slug']):
            conn.execute('UPDATE projects SET title=?, category=?, short_desc=?, description=?, features=?, priority=?, updated_at=CURRENT_TIMESTAMP WHERE id=?',
                         (p['title'], p['category'], p['short_desc'], p['description'], json.dumps(p['features']), p['priority'], row['id']))


def upgrade_to_v1(conn):
    # The old /register gave ANYONE an admin account, so no existing admin can be trusted.
    # The owner makes a fresh one with: python manage.py create-admin
    conn.execute("UPDATE users SET role='user' WHERE role='admin'")
    row = conn.execute("SELECT id, password FROM users WHERE email='admin@nexora.com'").fetchone()
    if row and row['password'] and bcrypt.checkpw(b'admin123', row['password'].encode()):
        conn.execute('UPDATE users SET password=NULL, is_premium=0 WHERE id=?', (row['id'],))

    for name, company in SAMPLE_REVIEWS:
        conn.execute('UPDATE testimonials SET is_approved=0 WHERE client_name=? AND client_company=?', (name, company))

    # Bring sample products up to date; leave products the owner added alone.
    for p in seed_products():
        marks = ','.join('?' * len(p['old_titles']))
        old = conn.execute(f'SELECT id FROM projects WHERE title IN ({marks}) ORDER BY id LIMIT 1', p['old_titles']).fetchone()
        if old:
            conn.execute(
                '''UPDATE projects SET slug=?, title=?, category=?, short_desc=?, description=?, features=?,
                   tech_stack='[]', image_url=?, demo_url=?, video_url='', github_url='', priority=?,
                   is_featured=?, is_upcoming=0, status='active', updated_at=CURRENT_TIMESTAMP WHERE id=?''',
                (p['slug'], p['title'], p['category'], p['short_desc'], p['description'], json.dumps(p['features']),
                 p['image_url'], p['demo_url'], p['priority'], int(p['is_featured']), old['id']))
        else:
            insert_product(conn, p)
    for r in conn.execute("SELECT id, title FROM projects WHERE slug IS NULL OR slug=''").fetchall():
        conn.execute('UPDATE projects SET slug=? WHERE id=?', (unique_slug(conn, r['title'], r['id']), r['id']))


def unique_slug(conn, title, own_id=None):
    base = ''.join(c if c.isascii() and c.isalnum() else '-' for c in title.lower())
    base = '-'.join(x for x in base.split('-') if x)[:60] or 'product'
    slug, n = base, 2
    while conn.execute('SELECT 1 FROM projects WHERE slug=? AND id IS NOT ?', (slug, own_id)).fetchone():
        slug, n = f'{base}-{n}', n + 1
    return slug
