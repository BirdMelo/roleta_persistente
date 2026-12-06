"""Criar as tabelas iniciais de roletas e itens de roleta."""

# Gerado pelo Django 6.1.1 em 2026-11-16 10:03

import django.core.validators
import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    """Criar os modelos de roleta e suas restrições de propriedade."""

    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name='Roleta',
            fields=[
                ('id', models.BigAutoField(primary_key=True, serialize=False)),
                ('nome', models.CharField(max_length=100)),
                ('descricao', models.TextField(null=True)),
                ('som_giro_enabled', models.BooleanField(default=False)),
                ('efeito_enabled', models.BooleanField(default=False)),
                ('texto_botao_giro', models.CharField(default='Girar!', max_length=45)),
                ('cor_bg', models.CharField(default='#6C3CE9', max_length=7, validators=[django.core.validators.MinLengthValidator(7)])),
                ('remover_fatia_sorteada', models.BooleanField(default=False)),
                ('usuario', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='roletas', to=settings.AUTH_USER_MODEL)),
            ],
            options={
                'db_table': 'Roleta',
                'ordering': ['nome'],
            },
        ),
        migrations.CreateModel(
            name='ItemRoleta',
            fields=[
                ('id', models.BigAutoField(primary_key=True, serialize=False)),
                ('texto', models.CharField(max_length=45)),
                ('cor_bg', models.CharField(max_length=7, null=True, validators=[django.core.validators.MinLengthValidator(7)])),
                ('peso', models.FloatField(default=1, validators=[django.core.validators.MinValueValidator(1), django.core.validators.MaxValueValidator(10)])),
                ('ordem', models.PositiveIntegerField()),
                ('roleta', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='itens', to='roletas.roleta')),
            ],
            options={
                'ordering': ['ordem'],
            },
        ),
        migrations.AddConstraint(
            model_name='roleta',
            constraint=models.UniqueConstraint(fields=('usuario', 'nome'), name='uk_roleta_usuario_nome'),
        ),
        migrations.AddConstraint(
            model_name='itemroleta',
            constraint=models.UniqueConstraint(fields=('roleta', 'ordem'), name='uk_item_roleta_ordem'),
        ),
        migrations.AddConstraint(
            model_name='itemroleta',
            constraint=models.UniqueConstraint(fields=('roleta', 'texto'), name='uk_item_roleta_texto'),
        ),
    ]
