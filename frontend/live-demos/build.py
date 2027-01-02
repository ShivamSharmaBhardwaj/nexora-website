"""Puts the built programs and their recorded sample data into frontend/public/live. Only needed when a demo is renewed.
   python build.py <folder with the built programs> <folder with the recordings>"""
import base64
import hashlib
import json
import re
import shutil
import sys
from pathlib import Path

SRC, REC = Path(sys.argv[1]), Path(sys.argv[2])
HERE = Path(__file__).resolve().parent
OUT = HERE.parent / 'public' / 'live'
NOW = '2027-01-02T13:40:00+05:30'
APPS = {  # folder on the website: (built program, people of the demo)
    'hrms': ('hrms/dist', ['meera', 'neha', 'suresh']), 'estate': ('estate/dist', ['demo']), 'billing': ('billing/dist', ['boss']),
    'complaints': ('complaints', ['admin', 'rakesh', 'imran']), 'stp': ('stp', ['admin']), 'tasks': ('tasks', []),
}


def phones(text):
    """Invented mobile numbers could belong to somebody, so they become numbers that cannot exist in India."""
    return re.sub(r'(?<![\d.])(?:\+?91[ -]?)?[6-9]\d{4} ?(\d{5})(?![\d.])', r'00000 \1', text)


# Names of real firms that the billing program knows as invoice layouts, and family names, do not belong on a public page.
SWAP = [(r'bajaj', 'layoutB'), (r'dhl', 'Second'), (r'cars24', 'layoutD'), (r'sbi', 'layoutE'), (r'trent', 'layoutF'), (r'my ?branch', 'layoutG'), (r'mrf', 'layoutH')]


def clean(value, app):
    if isinstance(value, dict):
        return value if '__file' in value else {clean(k, app): clean(v, app) for k, v in value.items()}
    if isinstance(value, list):
        return [clean(v, app) for v in value]
    if isinstance(value, str):
        value = re.sub(r'https?://(?:192\.0\.2\.2|localhost|127\.0\.0\.1)(?::\d+)?', 'https://your-address.example', value)
        value = re.sub(r'/(?:home/claude|tmp)/[\w./-]*', 'your folder', value)
        value = value.replace('AIPL', 'SMP').replace('Anil Kapoor', 'Anil General').replace('Anupam power backup', 'power backup').replace(' Jain', ' Arora')
        if app == 'billing':
            for a, b in SWAP:
                value = re.sub(rf'(?<![a-z]){a}(?! layout)', b, value, flags=re.I)
                value = re.sub(rf'{a} layout', b.replace('layout', 'layout '), value, flags=re.I)
    return value


if OUT.exists():
    shutil.rmtree(OUT)
OUT.mkdir(parents=True)
shutil.copy(HERE / 'demo.js', OUT / 'demo.js')
for app, (built, people) in APPS.items():
    d = OUT / app
    shutil.copytree(SRC / built, d, ignore=shutil.ignore_patterns('*.map', 'manifest*', 'sw.js', 'android-*', 'c.html', 'c.js'))
    users = {}
    for who in people:
        x = clean(json.loads(phones((REC / f'{app}.{who}.json').read_text(encoding='utf-8'))), app)
        users[who] = x.pop('user')
        (d / 'data').mkdir(exist_ok=True)
        for v in x['get'].values():  # larger files are loaded only when somebody opens them
            if isinstance(v, dict) and len(v.get('__file', ['', ''])[1]) > 4000:
                kind, raw = v.pop('__file')
                raw = base64.b64decode(raw)
                v['__at'] = [kind, hashlib.md5(raw).hexdigest()[:12] + '.bin']
                (d / 'data' / v['__at'][1]).write_bytes(raw)
        (d / 'data' / f'{who}.json').write_text(json.dumps(x, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    if app == 'billing':
        for f in (d / 'assets').glob('*.js'):
            t = f.read_text(encoding='utf-8')
            for a, b in SWAP:
                t = re.sub(rf'(?<![A-Za-z]){a}(?=[A-Z ,`\'"])', b, t, flags=re.I)
            f.write_text(t, encoding='utf-8')
    if app in ('complaints', 'stp'):  # these two use plain files with addresses from the top
        for f in [*d.rglob('*.js'), *d.rglob('*.html'), *d.rglob('*.css')]:
            t = f.read_text(encoding='utf-8')
            t = re.sub(r'''((?:from|import)\s*\(?\s*['"])/(lib|pages)/''', rf'\1/live/{app}/\2/', t)
            t = re.sub(r'((?:href|src)=")/(lib/|app\.|icon)', rf'\1/live/{app}/\2', t)
            f.write_text(t, encoding='utf-8')
    page = (d / 'index.html').read_text(encoding='utf-8')
    extra = f" data-users='{json.dumps(users, ensure_ascii=True).replace(chr(39), '&#39;')}'" if app == 'hrms' else ''
    tag = f'<script src="/live/demo.js" data-app="{app}" data-now="{NOW}" data-roles="{",".join(people)}"{extra}></script>'
    if 'name="robots"' not in page:
        tag = '<meta name="robots" content="noindex">' + tag
    page = re.sub(r'<meta name="claude:search"[^>]*>', '', page)
    i = page.index('<script')
    page = page[:i] + tag + page[i:] if i < page.index('<body') else page.replace('</head>', tag + '</head>', 1)
    (d / 'index.html').write_text(page, encoding='utf-8')
    print(app, sum(f.stat().st_size for f in d.rglob('*') if f.is_file()) // 1024, 'KB')
