# Roletas Personalizadas

Aplicação web acadêmica para criar, personalizar e girar roletas. As roletas e seus itens são salvos por usuário, e cada pessoa autenticada acessa apenas os próprios dados.

| Informação | Detalhe |
| --- | --- |
| Instituição | Centro Universitário de Brasília (CEUB) |
| Curso | Análise e Desenvolvimento |
| Disciplina | Desenvolvimento Web |
| Professor | Felippe Pires Ferreira |
| Versão documentada | 1.0.6 |
| Situação | Aplicação em desenvolvimento |

## Funcionalidades

- Cadastro, login, edição de perfil e exclusão de conta.
- Criação, edição, listagem e exclusão de roletas.
- Cadastro e ordenação de itens, com cores opcionais e pesos de sorteio.
- Giro animado, reprodução opcional de som e configuração do texto do botão.
- Opção para remover o item sorteado durante a sessão e reiniciar a lista.
- Tema claro/escuro, com preferência salva para usuários autenticados.
- Persistência local em SQLite e suporte a PostgreSQL por configuração.

## Tecnologias

| Área | Tecnologia |
| --- | --- |
| Aplicação web | Python 3.13+, Django 6.1 |
| Interface | Templates Django, HTML, CSS e JavaScript |
| Banco local | SQLite |
| Banco configurável | PostgreSQL |
| Arquivos estáticos | WhiteNoise |
| Implantação | Configuração preparada para Render |

## Organização do projeto

```text
.
├── docs/                         # Documentos e diagramas do projeto
│   ├── manual-visual/
│   └── modelagem/
├── images/                       # Imagens usadas pela documentação
├── roletas_customizadas/
│   ├── accounts/                 # Cadastro, autenticação e perfil
│   ├── roletas/                  # Roletas, itens e fluxo de giro
│   ├── roletas_customizadas/     # Configurações e rotas centrais
│   ├── static/                   # CSS, imagens e JavaScript
│   ├── templates/                # Templates compartilhados
│   └── manage.py                 # Comandos de administração Django
├── src/roletas-custimizadas/     # Atalho para a documentação principal
├── pyproject.toml                # Metadados e comandos do projeto
└── requirements.txt              # Dependências Python
```

Os documentos complementares estão em [`docs/`](docs/):

- [Documento de visão](docs/DV.pdf)
- [Manual de identidade visual](docs/manual-visual/MIV.pdf)
- [Arquitetura](docs/modelagem/Arquitetura.pdf)
- [Especificação de casos de uso](docs/modelagem/casos-de-uso/especificacoes-casos-de-uso.pdf)
- [Diagrama de classes](docs/modelagem/classes/diagrama-de-classes.pdf)
- [Diagrama entidade-relacionamento](docs/modelagem/banco-de-dados/diagrama-er.pdf)
- [Modelo lógico do banco de dados](docs/modelagem/banco-de-dados/modelo-logico.pdf)

## Como executar localmente

Requisitos: Git e Python 3.13 ou superior.

Em um terminal PowerShell, clone o repositório e entre na pasta:

```powershell
git clone https://github.com/BirdMelo/roleta_persistente.git
Set-Location roleta_persistente
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

O Django exige `SECRET_KEY`. Para uma execução local de desenvolvimento, defina as variáveis no terminal:

```powershell
$env:SECRET_KEY = "chave-local-de-desenvolvimento"
$env:DEBUG = "True"
```

Em seguida, aplique as migrações e inicie o servidor:

```powershell
python roletas_customizadas\manage.py migrate
python roletas_customizadas\manage.py runserver
```

A aplicação estará disponível em <http://127.0.0.1:8000/>. O banco SQLite é usado quando `DATABASE_URL` não está definida.

## Configuração

As configurações podem ser fornecidas como variáveis de ambiente. Um arquivo `.env` na raiz também é carregado para desenvolvimento local; não inclua nele credenciais em commits.

| Variável | Obrigatória | Uso |
| --- | --- | --- |
| `SECRET_KEY` | Sim | Chave secreta do Django |
| `DEBUG` | Não | `True` ou `False`; o padrão é `False` |
| `ALLOWED_HOSTS` | Não localmente | Hosts permitidos separados por vírgula |
| `DATABASE_URL` | Não | URL de conexão PostgreSQL; se ausente, usa SQLite |

Para implantação, configure as variáveis no serviço de hospedagem. O projeto contém dependências e configurações para execução no Render; não use `runserver` como servidor de produção.

## Equipe

| Integrante | Responsabilidade |
| --- | --- |
| João Pedro de Melo Naves | Fullstack |
| Mauricio | Backend |

**Agradecimentos:** ao professor **Felippe Pires Ferreira**, pelas orientações e pelo apoio durante o desenvolvimento do projeto.

## Roadmap baseado no histórico de commits

Os marcos abaixo resumem entregas identificadas no histórico do repositório. As datas são as registradas nos commits.

| Período | Marco | Situação |
| --- | --- | --- |
| Ago–out/2026 | Criação do repositório, estrutura inicial e documentação do projeto | Implementado no repositório |
| 9–13 nov/2026 | Estrutura da aplicação, modelos, formulários, cadastro e login | Implementado no repositório |
| 14–19 nov/2026 | Perfil, edição de conta e persistência da preferência de tema | Implementado no repositório |
| 18–28 nov/2026 | Dashboard e operações de criação, edição e exclusão de roletas | Implementado no repositório |
| 30 nov–1 dez/2026 | Preparação do ambiente, tela de giro, som e ajustes da roleta | Implementado no repositório |
| 5 dez/2026 | Conexão com banco de dados e ajustes de configuração para Render | Implementado no repositório |

O histórico consultado não especifica novas funcionalidades futuras. Próximas etapas devem ser definidas pela equipe conforme a validação da implantação e os requisitos da disciplina.

## Histórico de versões

| Versão | Data | Descrição |
| --- | --- | --- |
| `1.0.6` | [2026-12-06] | fix: comentários dos arquivos .js e py em portugues |
| `1.0.5` | [2026-12-05] | atualização da documentação do projeto |
| `1.0.3` | [2026-12-05] | Ajustes de conexão com Render |
| `1.0.2` | [2026-12-05] | Correção da dependência PostgreSQL |
| `1.0.1` | [2026-12-05] | Ajustes iniciais de conexão com Render |
| `1.0.0` | [2026-12-05] | Conexão com banco de dados |
| `0.5.0` | [2026-12-01] | Implementação da roleta interativa |
| `0.4.0` | [2026-11-30] | Acesso ao perfil e preparação do ambiente |
| `0.3.0` | [2026-11-28] | Operações de criação, edição e exclusão de roletas |

## Uso de inteligência artificial

Houve uso de Gemini para revisão textual e consulta sobre estruturas técnicas fora do contexto da atividade. A responsabilidade pela implementação e pelas decisões do projeto permanece com a equipe.

## Licença

O `pyproject.toml` declara a licença MIT.
