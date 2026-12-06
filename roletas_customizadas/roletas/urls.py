"""Rotas para gerenciamento de roletas e ações de sorteio."""

from django.urls import path

from . import views


app_name = 'roletas'
urlpatterns = [
    path('dashboard/', views.dashboard, name='dashboard'),
    path('cadastro/', views.register, name='cadastro'),
    path('roleta/<int:pk>/editar/', views.register, name='editar'),
    path('roleta/<int:pk>/excluir/', views.excluir, name='excluir'),
    path('roleta/<int:pk>/sortear/', views.sortear, name='sortear'),
    path('roleta/<int:pk>/reiniciar/', views.reiniciar, name='reiniciar'),
    path('roleta/<int:id>', views.roleta, name='roleta'),
    # path('alterar/', views.alterar, name='alterar')
]