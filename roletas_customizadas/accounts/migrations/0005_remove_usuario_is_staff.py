"""Remover o indicador de equipe não utilizado das contas personalizadas."""

# Gerado pelo Django 6.1.1 em 2026-11-14 16:40

from django.db import migrations


class Migration(migrations.Migration):
    """Remover o campo de equipe do modelo de usuário."""

    dependencies = [
        ('accounts', '0004_remove_usuario_groups_remove_usuario_is_superuser_and_more'),
    ]

    operations = [
        migrations.RemoveField(
            model_name='usuario',
            name='is_staff',
        ),
    ]
