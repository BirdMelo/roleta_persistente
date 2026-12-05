/**
 * Synchronize custom color controls with the active interface theme.
 */
(() => {
    /**
     * Enable or disable custom color inputs and refresh their theme colors.
     * @returns {void}
     */
    function atualizarCores() {
        document.querySelectorAll('.theme-color-field').forEach((grupo) => {
            const campoCor = grupo.querySelector('input[type="color"]');
            const usarCorTema = grupo.querySelector(
                'input.theme-color-default'
            );

            if (!campoCor || !usarCorTema) {
                return;
            }

            campoCor.disabled = usarCorTema.checked;
            if (usarCorTema.checked) {
                const variavel = grupo.dataset.themeColor;
                const cor = getComputedStyle(document.documentElement)
                    .getPropertyValue(variavel)
                    .trim();
                if (/^#[0-9a-f]{6}$/i.test(cor)) {
                    campoCor.value = cor;
                }
            }
        });
    }

    document.addEventListener('change', (event) => {
        if (event.target.matches('.theme-color-default')) {
            atualizarCores();
        }
    });

    const observer = new MutationObserver(atualizarCores);
    observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
    });

    const form = document.querySelector('form');
    if (form) {
        observer.observe(form, { childList: true, subtree: true });
    }

    atualizarCores();
})();
