/**
 * Adicionar, remover e renumerar formulários de itens no editor de roletas.
 */
const itensFieldset = document.querySelector('.items-fieldset');
const template = document.querySelector('#item-form-template');
const totalForms = document.querySelector('input[name$="-TOTAL_FORMS"]');
const minimoItens = 2;

/**
 * Adicionar um novo formulário de item ao editor de roletas.
 * @returns {void}
 */
function adicionarItem() {
    const indice = Number(totalForms.value);
    const novoHtml = template.innerHTML
        .replaceAll('__prefix__', String(indice))
        .replace('__numero__', String(indice + 1));

    const wrapper = document.createElement('div');
    wrapper.innerHTML = novoHtml;

    const novoItem = wrapper.firstElementChild;
    itensFieldset.append(novoItem);
    totalForms.value = indice + 1;
    renumerarItens();

    novoItem.open = true;
    novoItem.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
    });
}

/**
 * Remover o último item visível, respeitando a quantidade mínima de itens.
 * @returns {void}
 */
function removerItem() {
    const itens = Array.from(itensFieldset.querySelectorAll('.item-form'))
        .filter((item) => !item.hidden);

    if (itens.length <= minimoItens) {
        return;
    }

    const item = itens[itens.length - 1];
    const idField = item.querySelector('input[name$="-id"]');

    if (idField && idField.value) {
        const deleteField = item.querySelector('input[name$="-DELETE"]');
        if (!deleteField) {
            console.error('O campo de exclusão do item não foi encontrado.');
            return;
        }

        deleteField.value = 'on';
        item.hidden = true;
    } else {
        item.remove();
        totalForms.value = Number(totalForms.value) - 1;
    }

    renumerarItens();
}

/**
 * Atualizar os títulos dos itens visíveis conforme a ordem atual.
 * @returns {void}
 */
function renumerarItens() {
    const itens = Array.from(itensFieldset.querySelectorAll('.item-form'))
        .filter((item) => !item.hidden);

    itens.forEach((item, indice) => {
        item.querySelector('summary').textContent = `Item ${indice + 1}`;
    });
}
