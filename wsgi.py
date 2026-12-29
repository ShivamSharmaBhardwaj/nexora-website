import sys, os
project_home = '/home/Krynovatechnology/nexora-website'
venv_path = '/home/Krynovatechnology/nexora-website/venv/lib/python3.13/site-packages'
backend_path = '/home/Krynovatechnology/nexora-website/backend'
for path in (project_home, venv_path, backend_path):
    if path not in sys.path:
        sys.path.insert(0, path)
os.environ.setdefault('JWT_SECRET', 'krynova_super_secret_key_2026')
from backend.app import app as application
if __name__ == "__main__":
    application.run()
