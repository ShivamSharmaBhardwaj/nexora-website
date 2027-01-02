#!/bin/bash
# Run once in a PythonAnywhere Bash console after every upload:  bash ~/nexora-business/setup.sh
# To use a particular Python version:                            bash ~/nexora-business/setup.sh 3.12
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"
VENV="$HOME/.virtualenvs/krynova"
cd "$ROOT/backend"

if [ -f nexora.db ]; then
  python3 -c "import sqlite3,sys; a=sqlite3.connect('nexora.db'); b=sqlite3.connect(sys.argv[1]); a.backup(b); b.close()" "$HOME/nexora-backup-$(date +%Y%m%d-%H%M%S).db"
  echo "Backed up your data to your home folder."
fi

if [ ! -f .env ]; then
  cp .env.new .env
  echo "Created backend/.env. Write your Gmail app password and Razorpay secret into it, or copy your old .env here."
fi
chmod 600 .env
rm -f .env.new

if [ -n "$1" ] || [ ! -x "$VENV/bin/python" ]; then
  for v in ${1:-3.13 3.12 3.11 3.10}; do
    if command -v "python$v" > /dev/null; then rm -rf "$VENV"; "python$v" -m venv "$VENV"; break; fi
  done
fi
[ -x "$VENV/bin/python" ] || { echo "No suitable Python (3.10 to 3.13) was found."; exit 1; }
"$VENV/bin/pip" install --quiet --no-cache-dir --disable-pip-version-check -r requirements.txt
"$VENV/bin/python" -c "from db import init_db; init_db()"

if [ "$("$VENV/bin/python" -c "from db import connect; print(connect().execute(\"SELECT COUNT(*) FROM users WHERE role='admin'\").fetchone()[0])")" = 0 ]; then
  echo; echo "Create your admin login:"
  "$VENV/bin/python" manage.py create-admin
fi
echo; echo "Checking everything:"
"$VENV/bin/python" manage.py check || true

VERSION="$("$VENV/bin/python" -c 'import sys; print("%d.%d" % sys.version_info[:2])')"
cat <<EOF

----------------------------------------------------------------
On the PythonAnywhere "Web" tab:
  1. Python version:  $VERSION
  2. Virtualenv:      $VENV
  3. WSGI configuration file: delete everything in it and paste

import sys
sys.path.insert(0, '$ROOT/backend')
from app import application

  4. Static files:    URL /assets/    Directory $ROOT/frontend/dist/assets
  5. Turn on "Force HTTPS", then press the green Reload button.
----------------------------------------------------------------
EOF
