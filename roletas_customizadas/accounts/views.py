"""Handle account registration, authentication, profile, and theme views."""

from django.contrib.auth import authenticate, login as auth_login, logout
from django.shortcuts import redirect, render
from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from django.views.decorators.http import require_POST
from accounts.forms import LoginForm, UsuarioForm
from .models import Usuario
from django.contrib import messages
import json


def register(request):
    """Create a user account and redirect to the login page."""
    if request.method == 'POST':
        form = UsuarioForm(request.POST)

        if form.is_valid():
            form.save()
            return redirect('accounts:login')
    else:
        form = UsuarioForm()

    return render(request, 'accounts/cadastro.html', {'form': form})


def login_view(request):
    """Authenticate a submitted username and password."""
    if request.method == 'POST':
        form = LoginForm(request.POST)

        if form.is_valid():
            username = form.cleaned_data['username']
            password = form.cleaned_data['password']
            usuario = authenticate(
                request,
                username=username,
                password=password
            )

            if usuario is not None:
                auth_login(request, usuario)
                return redirect('roletas:dashboard') #substituir accounst:login para roletas:dashboard

            form.add_error(None, 'Usuário ou senha inválidos.')
    else:
        form = LoginForm()

    return render(request, 'accounts/login.html', {'form': form})

@login_required(login_url='accounts:login')
def perfil_view(request):
    """Render the authenticated user's profile page."""
    return render(request, 'accounts/perfil.html')


@login_required(login_url='accounts:login')
def alterar_usuario(request):
    """Validate and save profile changes for the authenticated user."""
    usuario = request.user
    
    if request.method == 'POST':
        form = UsuarioForm(request.POST, instance=usuario)
        
        if form.is_valid():
            form.save()
            messages.success(request, 'Alteração de conta feita.')
            return redirect('accounts:perfil')
        
        messages.error(request, 'Erro no preenchimento do formulário.')
        return render(request, 'accounts/alterar.html', {'form': form})
    
    form = UsuarioForm(instance=usuario)
    return render(request, 'accounts/alterar.html', {'form': form})

@login_required(login_url='accounts:login')
def excluir_usuario(request):
    """Log out and delete the authenticated user's account on confirmation."""
    usuario = request.user
    
    if request.method == 'POST':
        logout(request)
        usuario.delete()
        messages.success(request, 'Usuário deletado com sucesso')
        return redirect('accounts:login')
    return render(request, 'accounts/perfil.html', {'user': usuario})

@login_required(login_url='accounts:login')
@require_POST
def atualizar_tema(request):
    """Save the authenticated user's dark-mode preference."""
    dados = json.loads(request.body)
    usuario = request.user
    usuario.dark_mode = dados.get('dark_mode', False)
    usuario.save(update_fields=['dark_mode'])

    return JsonResponse({'dark_mode': usuario.dark_mode})