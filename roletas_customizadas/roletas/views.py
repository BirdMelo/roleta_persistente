# view da application roletas, aqui são criadas as
# funções que chamam os templates em roletas/templates/roletas.
# Foi criado um arquivo mock_data.py para simular o dados das roletas
# para facilitar o desenvolvimento dos templates. Para sincronizar
# com o models.py é só subistituir os importes e trocar
# onde está escrito roletas por Roleta.objects.all()

from django.shortcuts import get_object_or_404, redirect, render
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.views.decorators.http import require_POST
from roletas.forms import RoletaForm, ItemRoletaForm, ItemRoletaFormSet
from roletas.models import *
from django.db import transaction

@login_required(login_url='accounts:login')
def dashboard(request):
    roletas = request.user.roletas.all()
    return render(request, 'roletas/dashboard.html', {'roletas': roletas})


@login_required(login_url='accounts:login')
@require_POST
def excluir(request, pk):
    roleta = get_object_or_404(request.user.roletas, pk=pk)
    roleta.delete()
    return redirect('roletas:dashboard')


@login_required(login_url='accounts:login')
def register(request, pk=None):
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
    try:
        dados_roleta = Roleta.objects.get(id = id)
    except:
        pass
    return render(request, 'roletas/roleta.html', {'roleta': dados_roleta})