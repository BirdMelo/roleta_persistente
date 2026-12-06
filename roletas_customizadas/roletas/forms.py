"""Formulários para configurações da roleta e conjunto de itens."""

from django import forms
from .models import DEFAULT_ROULETTE_BORDER_COLOR, Roleta, ItemRoleta
from django.core.validators import MinLengthValidator
from django.forms import inlineformset_factory

class RoletaForm(forms.ModelForm):
    """Validar as configurações da roleta e a preferência de cor da borda."""

    nome = forms.CharField(
        label='*Nome',
        max_length=100,
        required=True,
        widget=forms.TextInput(attrs={
            'placeholder': 'Digite o nome da roleta',
            'class': 'inputs',
            'id': 'roleta_name'
        })
    )
    descricao = forms.CharField(
        label='Descrição',
        required=False,
        widget=forms.Textarea(attrs={
            'rows': 4,
            'placeholder':'Digite uma descrição para a roleta',
            'class': 'inputs',
            'id': 'roleta_description'
        })
    )
    texto_botao_giro = forms.CharField(
        label='Texto do botão',
        max_length=45,
        required=False,
        widget=forms.TextInput(attrs={
            'placeholder': 'Girar!',
            'class': 'inputs',
            'id': 'roleta_text_button'
        })
    )
    cor_bg = forms.CharField(
        label='Cor da borda da roleta',
        max_length=7,
        validators=[MinLengthValidator(7)],
        required=False,
        widget=forms.TextInput(attrs={
            'type': 'color',
            'class': 'select_color',
            'id': 'roleta_select_color',
        }),
    )
    usar_cor_padrao = forms.BooleanField(
        label='Usar cor do tema',
        required=False,
        initial=True,
        widget=forms.CheckboxInput(attrs={
            'class': 'theme-color-default'
        })
    )
    remover_fatia_sorteada = forms.BooleanField(
        label='Remover fatia sorteada',
        required=False,
        widget=forms.CheckboxInput(attrs={
            'class': 'toggle',
            'id': 'roleta_is_removable_slice'
        })
    )

    class Meta:
        model = Roleta
        fields = [
            'nome',
            'descricao',
            'texto_botao_giro',
            'cor_bg',
            'remover_fatia_sorteada'
        ]

    def __init__(self, *args, **kwargs):
        """Definir a preferência de cor com base na roleta existente."""
        super().__init__(*args, **kwargs)
        if self.instance.pk:
            self.fields['usar_cor_padrao'].initial = (
                not self.instance.cor_bg_customizada
            )

    def clean(self):
        """Aplicar a cor de borda padrão do tema quando selecionada."""
        cleaned_data = super().clean()
        if cleaned_data.get('usar_cor_padrao'):
            cleaned_data['cor_bg'] = DEFAULT_ROULETTE_BORDER_COLOR
        return cleaned_data

    def save(self, commit=True):
        """Salvar a roleta e indicar se a cor de sua borda é personalizada."""
        instance = super().save(commit=False)
        instance.cor_bg_customizada = not self.cleaned_data.get(
            'usar_cor_padrao',
            False
        )
        if commit:
            instance.save()
            self.save_m2m()
        return instance

    def clean_texto_botao_giro(self):
        """Usar o texto padrão quando o rótulo do botão estiver vazio."""
        texto = self.cleaned_data.get('texto_botao_giro')
        return texto.strip() if texto and texto.strip() else 'Girar!'


class ItemRoletaForm(forms.ModelForm):
    """Validar o texto, a cor e o peso de sorteio do item da roleta."""

    texto = forms.CharField(
        label='*Item',
        max_length=22,
        required=True,
        widget=forms.TextInput(attrs={
            'placeholder': 'Texto para aparecer na roleta',
            'class': 'inputs',
            'id': 'item_texto'
        })
    )
    cor_bg = forms.CharField(
        label='Cor da fatia',
        max_length=7,
        validators=[MinLengthValidator(7)],
        required=False,
        widget=forms.TextInput(attrs={
            'type': 'color',
            'class': 'select_color',
            'id': 'item_select_color'
        })
    )
    usar_cor_padrao = forms.BooleanField(
        label='Usar cor do tema',
        required=False,
        initial=True,
        widget=forms.CheckboxInput(attrs={
            'class': 'theme-color-default'
        })
    )
    peso = forms.FloatField(
        label='Peso',
        required=False,
        initial=1,
        min_value=1,
        max_value=10,
        widget=forms.NumberInput(attrs={
            'class': 'inputs',
            'id': 'item_peso',
            'type': 'number',
            'min': '1',
            'max': '10',
            'step': '0.1',
            'placeholder': 'Ex: 1.5'
        })
    )

    def clean_peso(self):
        """Usar peso igual a um quando nenhum peso for informado."""
        peso = self.cleaned_data.get('peso')
        return peso if peso is not None else 1

    def __init__(self, *args, **kwargs):
        """Definir a preferência de cor do item com base no valor atual."""
        super().__init__(*args, **kwargs)
        self.fields['usar_cor_padrao'].initial = self.instance.cor_bg is None

    def clean(self):
        """Limpar a cor personalizada quando a cor do tema for selecionada."""
        cleaned_data = super().clean()
        if cleaned_data.get('usar_cor_padrao'):
            cleaned_data['cor_bg'] = None
        return cleaned_data

    class Meta:
        model = ItemRoleta
        fields = ['texto', 'cor_bg', 'peso']

ItemRoletaFormSet = inlineformset_factory(
    Roleta,
    ItemRoleta,
    form=ItemRoletaForm,
    extra=0,
    min_num=2,
    validate_min=True,
    can_delete=True
)
