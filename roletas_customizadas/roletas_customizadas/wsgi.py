"""Expose the WSGI application entry point for deployment servers."""

import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'roletas_customizadas.settings')

application = get_wsgi_application()
