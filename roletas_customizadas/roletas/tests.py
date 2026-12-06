"""Testes das páginas, formulários e sorteios ponderados de roleta."""

from unittest.mock import patch

from django.test import TestCase
from django.urls import reverse

from accounts.models import Usuario
from roletas.forms import ItemRoletaForm, RoletaForm
from roletas.models import ItemRoleta, Roleta


class WheelSpinTests(TestCase):
    """Verificar comportamentos importantes da configuração e do sorteio."""

    def setUp(self):
        """Criar um proprietário autenticado, uma roleta e dois itens de teste."""
        self.user = Usuario.objects.create_user(
            username='wheel-owner',
            password='test-password'
        )
        self.roleta = Roleta.objects.create(
            usuario=self.user,
            nome='Roleta de teste'
        )
        self.item_a = ItemRoleta.objects.create(
            roleta=self.roleta,
            texto='Opção A',
            peso=1,
            ordem=1
        )
        self.item_b = ItemRoleta.objects.create(
            roleta=self.roleta,
            texto='Opção B',
            peso=3,
            ordem=2
        )
        self.client.force_login(self.user)

    def test_wheel_page_renders_canvas_and_saved_items(self):
        """Exibir a área de desenho da roleta e seus itens salvos."""
        response = self.client.get(
            reverse('roletas:roleta', args=[self.roleta.pk])
        )

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'id="wheel-canvas"')
        self.assertContains(response, 'data-border-color=""')
        self.assertEqual(
            [item['texto'] for item in response.context['wheel_items']],
            ['Opção A', 'Opção B']
        )

    def test_wheel_page_uses_custom_border_color_when_enabled(self):
        """Disponibilizar na página a cor personalizada da borda da roleta."""
        self.roleta.cor_bg = '#123456'
        self.roleta.cor_bg_customizada = True
        self.roleta.save(update_fields=['cor_bg', 'cor_bg_customizada'])

        response = self.client.get(
            reverse('roletas:roleta', args=[self.roleta.pk])
        )

        self.assertContains(response, 'data-border-color="#123456"')

    def test_roleta_form_keeps_theme_default_unless_custom_color_is_selected(self):
        """Manter a cor de borda do tema quando o padrão for selecionado."""
        form = RoletaForm(data={
            'nome': 'Nova roleta',
            'cor_bg': '#123456',
            'usar_cor_padrao': 'on',
        })

        self.assertTrue(form.is_valid(), form.errors)
        roleta = form.save(commit=False)

        self.assertFalse(roleta.cor_bg_customizada)
        self.assertEqual(roleta.cor_bg, '#6C3CE9')

    def test_roleta_form_saves_a_custom_border_color(self):
        """Salvar uma cor de borda personalizada quando selecionada."""
        form = RoletaForm(data={
            'nome': 'Roleta personalizada',
            'cor_bg': '#123456',
        })

        self.assertTrue(form.is_valid(), form.errors)
        roleta = form.save(commit=False)

        self.assertTrue(roleta.cor_bg_customizada)
        self.assertEqual(roleta.cor_bg, '#123456')

    def test_item_form_uses_theme_default_when_no_custom_color_is_selected(self):
        """Manter a cor do item vazia quando a cor do tema for selecionada."""
        form = ItemRoletaForm(data={
            'texto': 'Nova opção',
            'cor_bg': '#123456',
            'usar_cor_padrao': 'on',
            'peso': '1',
        })

        self.assertTrue(form.is_valid(), form.errors)
        item = form.save(commit=False)

        self.assertIsNone(item.cor_bg)

    def test_item_form_saves_a_custom_slice_color(self):
        """Salvar uma cor personalizada para um item da roleta."""
        form = ItemRoletaForm(data={
            'texto': 'Opção personalizada',
            'cor_bg': '#123456',
            'peso': '1',
        })

        self.assertTrue(form.is_valid(), form.errors)
        item = form.save(commit=False)

        self.assertEqual(item.cor_bg, '#123456')

    @patch('roletas.views.random.choices')
    def test_spin_uses_item_weights(self, choices):
        """Enviar os pesos configurados dos itens para o sorteio aleatório."""
        choices.return_value = [self.item_b]

        response = self.client.post(
            reverse('roletas:sortear', args=[self.roleta.pk])
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['winner']['id'], self.item_b.pk)
        self.assertEqual(choices.call_args.kwargs['weights'], [1, 3])

    @patch('roletas.views.random.choices')
    def test_removed_item_is_session_only_and_can_be_reset(self, choices):
        """Remover ganhadores apenas da sessão e permitir restaurar a lista."""
        self.roleta.remover_fatia_sorteada = True
        self.roleta.save(update_fields=['remover_fatia_sorteada'])
        choices.return_value = [self.item_a]

        response = self.client.post(
            reverse('roletas:sortear', args=[self.roleta.pk])
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            [item['id'] for item in response.json()['remaining_items']],
            [self.item_b.pk]
        )
        self.assertTrue(ItemRoleta.objects.filter(pk=self.item_a.pk).exists())

        response = self.client.post(
            reverse('roletas:sortear', args=[self.roleta.pk])
        )
        self.assertEqual(response.status_code, 409)

        response = self.client.post(
            reverse('roletas:reiniciar', args=[self.roleta.pk])
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()['items']), 2)

    def test_user_cannot_spin_another_users_wheel(self):
        """Impedir que o usuário autenticado sorteie na roleta de outra pessoa."""
        other_user = Usuario.objects.create_user(
            username='other-owner',
            password='test-password'
        )
        other_roleta = Roleta.objects.create(
            usuario=other_user,
            nome='Outra roleta'
        )

        response = self.client.post(
            reverse('roletas:sortear', args=[other_roleta.pk])
        )

        self.assertEqual(response.status_code, 404)
