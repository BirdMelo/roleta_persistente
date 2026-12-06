/**
 * Alternar o tema da interface e salvá-lo para o usuário atual.
 */
const btn = document.getElementById('btn-dark-mode');
const html = document.documentElement;
const img = btn.querySelector('img');
const logo = document.getElementsByClassName('logo')[0]

const temaUsuario = html.dataset.theme;
const temaArmazenado = localStorage.getItem('theme');

if (html.dataset.authenticated === 'true') {
    localStorage.setItem('theme', temaUsuario);
} else if (temaArmazenado === 'dark' || temaArmazenado === 'light') {
    html.dataset.theme = temaArmazenado;
}

/**
 * Atualizar os ícones de tema e logotipo conforme o tema ativo.
 * @returns {void}
 */
function atualizarIcone() {
    if (html.dataset.theme === 'dark') {
        img.src = img.dataset.light;
        img.alt = 'modo claro';
        logo.src = logo.dataset.light;
    } else {
        img.src = img.dataset.dark;
        img.alt = 'modo escuro';
        logo.src = logo.dataset.dark
    }
}

/**
 * Ler o valor de um cookie pelo nome no documento atual.
 * @param {string} nome - Nome do cookie a ser consultado.
 * @returns {string} Valor decodificado do cookie ou texto vazio se ausente.
 */
function obterCookie(nome) {
    const cookie = document.cookie
        .split('; ')
        .find((item) => item.startsWith(`${nome}=`));

    return cookie ? decodeURIComponent(cookie.split('=')[1]) : '';
}

atualizarIcone();

btn.addEventListener('click', () => {
    const novoTema = html.dataset.theme === 'dark' ? 'light' : 'dark';

    html.dataset.theme = novoTema;
    localStorage.setItem('theme', novoTema);
    atualizarIcone();

    if (html.dataset.authenticated === 'true') {
        fetch('/accounts/tema/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': obterCookie('csrftoken'),
            },
            body: JSON.stringify({
                dark_mode: novoTema === 'dark',
            }),
        });
    }
});