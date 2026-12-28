"""WSGI entry point. On PythonAnywhere, copy the snippet from DEPLOY.md into the WSGI file on the Web tab."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import application  # noqa: E402,F401
