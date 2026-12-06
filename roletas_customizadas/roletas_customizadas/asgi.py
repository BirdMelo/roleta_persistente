"""Disponibilizar a aplicação ASGI para servidores de implantação."""

import os

from django.core.asgi import get_asgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'roletas_customizadas.settings')

application = get_asgi_application()
