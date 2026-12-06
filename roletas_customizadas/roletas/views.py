"""Exibir páginas de roleta e processar ações de usuários autenticados."""

import math
import random

from django.shortcuts import get_object_or_404, redirect, render
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.http import JsonResponse
from django.views.decorators.http import require_POST
from roletas.forms import RoletaForm, ItemRoletaForm, ItemRoletaFormSet
from roletas.models import Roleta
from django.db import transaction


def _wheel_session_key(roleta):
    """Montar a chave de sessão que identifica os itens ativos da roleta."""
    return f'roleta:{roleta.pk}:active_item_ids'


def _active_wheel_items(request, roleta):
    """Retornar os itens da roleta ainda ativos na sessão atual."""
    items = list(roleta.itens.all())
    session_key = _wheel_session_key(roleta)

    if not roleta.remover_fatia_sorteada:
        request.session.pop(session_key, None)
        return items

    active_ids = request.session.get(session_key)
    if active_ids is None:
        return items

    active_ids = set(active_ids)
    return [item for item in items if item.pk in active_ids]


def _wheel_item_data(items):
    """Converter os itens da roleta em dados usados pela interface."""
    return [
        {
            'id': item.pk,
            'texto': item.texto,
            'cor_bg': item.cor_bg,
            'peso': item.peso,
        }
        for item in items
    ]


@login_required(login_url='accounts:login')
def dashboard(request):
    """Exibir o painel de roletas do usuário autenticado."""
    roletas = request.user.roletas.all()
    return render(request, 'roletas/dashboard.html', {'roletas': roletas})


@login_required(login_url='accounts:login')
@require_POST
def excluir(request, pk):
    """Excluir uma das roletas do usuário autenticado."""
    roleta = get_object_or_404(request.user.roletas, pk=pk)
    roleta.delete()
    return redirect('roletas:dashboard')


@login_required(login_url='accounts:login')
def register(request, pk=None):
    """Criar ou editar uma roleta e seus itens com os formulários enviados."""
    roleta = None
    if pk is not None:
        roleta = get_object_or_404(request.user.roletas, pk=pk)

    if request.method == 'POST':
        roleta_form = RoletaForm(request.POST, instance=roleta)
        item_formset = ItemRoletaFormSet(request.POST, instance=roleta)

        if roleta_form.is_valid() and item_formset.is_valid():
            with transaction.atomic():
                roleta = roleta_form.save(commit=False)
                if roleta.pk is None:
                    roleta.usuario = request.user
                roleta.save()

                ordem = 1
                for item_form in item_formset.forms:
                    item = item_form.instance
                    if item_form.cleaned_data.get('DELETE'):
                        if item.pk is not None:
                            item.delete()
                        continue

                    item = item_form.save(commit=False)
                    item.roleta = roleta
                    item.ordem = ordem
                    item.save()
                    ordem += 1

            if pk is None:
                return redirect('roletas:dashboard')
            return redirect('roletas:roleta', id=roleta.id)
    else:
        roleta_form = RoletaForm(instance=roleta)
        item_formset = ItemRoletaFormSet(instance=roleta)

    return render(
        request,
        'roletas/cadastro.html',
        {
            'roleta_form': roleta_form,
            'item_formset': item_formset,
            'roleta': roleta,
            'is_editing': roleta is not None,
        }
    )
@login_required(login_url='accounts:login')
def roleta(request, id):
    """Exibir a página da roleta com os itens atualmente ativos."""
    dados_roleta = get_object_or_404(
        request.user.roletas.prefetch_related('itens'),
        pk=id
    )
    itens = _active_wheel_items(request, dados_roleta)
    return render(
        request,
        'roletas/roleta.html',
        {
            'roleta': dados_roleta,
            'wheel_items': _wheel_item_data(itens),
            'wheel_border_color': (
                dados_roleta.cor_bg if dados_roleta.cor_bg_customizada else ''
            ),
        }
    )


@login_required(login_url='accounts:login')
@require_POST
def sortear(request, pk):
    """Sortear um item ponderado e atualizar os itens ativos na sessão."""
    roleta = get_object_or_404(request.user.roletas, pk=pk)
    itens = _active_wheel_items(request, roleta)

    if len(itens) < 2:
        return JsonResponse(
            {
                'error': 'São necessários pelo menos 2 itens ativos para girar.',
                'can_reset': roleta.remover_fatia_sorteada,
                'items': _wheel_item_data(itens),
            },
            status=409
        )

    pesos = [item.peso for item in itens]
    if any(not math.isfinite(peso) or peso <= 0 for peso in pesos):
        return JsonResponse(
            {'error': 'A roleta contém um peso inválido.'},
            status=400
        )

    vencedor = random.choices(itens, weights=pesos, k=1)[0]
    itens_restantes = itens
    if roleta.remover_fatia_sorteada:
        itens_restantes = [
            item for item in itens
            if item.pk != vencedor.pk
        ]
        request.session[_wheel_session_key(roleta)] = [
            item.pk for item in itens_restantes
        ]

    return JsonResponse(
        {
            'items': _wheel_item_data(itens),
            'winner': _wheel_item_data([vencedor])[0],
            'remaining_items': _wheel_item_data(itens_restantes),
        }
    )


@login_required(login_url='accounts:login')
@require_POST
def reiniciar(request, pk):
    """Restaurar todos os itens da roleta na sessão atual."""
    roleta = get_object_or_404(request.user.roletas, pk=pk)
    request.session.pop(_wheel_session_key(roleta), None)
    itens = list(roleta.itens.all())

    return JsonResponse(
        {
            'items': _wheel_item_data(itens),
        }
    )