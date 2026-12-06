"""Adicionar e preencher o indicador de cor personalizada da borda."""

# Gerado pelo Django 6.1.1 em 2026-11-30 18:06

from django.db import migrations, models


def marcar_cores_personalizadas(apps, schema_editor):
    """Marcar roletas cuja borda é diferente da cor padrão do tema."""
    Roleta = apps.get_model('roletas', 'Roleta')
    Roleta.objects.exclude(cor_bg__iexact='#6C3CE9').update(
        cor_bg_customizada=True
    )


class Migration(migrations.Migration):
    """Adicionar o indicador de cor personalizada e migrar roletas existentes."""

    dependencies = [
        ('roletas', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='roleta',
            name='cor_bg_customizada',
            field=models.BooleanField(default=False, editable=False),
        ),
        migrations.RunPython(
            marcar_cores_personalizadas,
            migrations.RunPython.noop,
        ),
    ]
