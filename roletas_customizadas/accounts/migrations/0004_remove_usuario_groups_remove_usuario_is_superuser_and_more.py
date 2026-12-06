"""Remover campos de grupo e superusuário não utilizados nas contas."""

# Gerado pelo Django 6.1.1 em 2026-11-14 16:40

from django.db import migrations, models


class Migration(migrations.Migration):
    """Remover campos de autorização não usados e ajustar nomes de usuário."""

    dependencies = [
        ('accounts', '0003_alter_usuario_options_alter_usuario_groups_and_more'),
    ]

    operations = [
        migrations.RemoveField(
            model_name='usuario',
            name='groups',
        ),
        migrations.RemoveField(
            model_name='usuario',
            name='is_superuser',
        ),
        migrations.RemoveField(
            model_name='usuario',
            name='user_permissions',
        ),
        migrations.AlterField(
            model_name='usuario',
            name='username',
            field=models.CharField(db_column='nome', max_length=37, unique=True),
        ),
    ]
