"""Criar a tabela inicial do usuário personalizado."""

# Gerado pelo Django 6.1.1 em 2026-11-13 20:28

from django.db import migrations, models


class Migration(migrations.Migration):
    """Criar o modelo inicial de usuário e os campos da conta."""

    initial = True

    dependencies = [
    ]

    operations = [
        migrations.CreateModel(
            name='Usuario',
            fields=[
                ('id', models.BigAutoField(primary_key=True, serialize=False)),
                ('nome', models.CharField(max_length=100, unique=True)),
                ('senha', models.CharField(max_length=120)),
                ('dark_mode', models.BooleanField(default=False)),
            ],
            options={
                'db_table': 'Usuario',
                'ordering': ['nome'],
            },
        ),
    ]
