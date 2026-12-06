/**
 * Desenhar e controlar a roleta interativa na página da roleta.
 */
(() => {
    const panel = document.querySelector('.wheel-panel');
    const canvas = document.querySelector('#wheel-canvas');
    const spinButton = document.querySelector('#wheel-spin-button');
    const resetButton = document.querySelector('#wheel-reset-button');
    const result = document.querySelector('#wheel-result');
    const remaining = document.querySelector('#wheel-remaining');
    const soundToggle = document.querySelector('input[name="sound"]');
    const spinSound = document.querySelector('#wheel-spin-sound');
    const csrfInput = document.querySelector(
        '#wheel-csrf-form [name="csrfmiddlewaretoken"]'
    );
    const itemsElement = document.querySelector('#wheel-items-data');

    if (!panel || !canvas || !spinButton || !resetButton || !itemsElement) {
        return;
    }

    const context = canvas.getContext('2d');
    if (!context) {
        result.textContent = 'Não foi possível desenhar a roleta neste navegador.';
        spinButton.disabled = true;
        return;
    }

    const removesWinner = panel.dataset.removeWinner === 'true';
    const spinUrl = panel.dataset.spinUrl;
    const resetUrl = panel.dataset.resetUrl;
    const borderColor = panel.dataset.borderColor;
    const csrfToken = csrfInput ? csrfInput.value : '';
    let items = JSON.parse(itemsElement.textContent);
    let rotation = 0;
    let spinning = false;
    let wheelAnimating = false;

    /**
     * Ajustar um ângulo para o intervalo de zero a uma volta completa.
     * @param {number} angle - Ângulo em radianos.
     * @returns {number} Ângulo normalizado em radianos.
     */
    function normalizeAngle(angle) {
        return ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    }

    /**
     * Obter como número o peso de sorteio configurado para um item.
     * @param {Object} item - Dados do item da roleta.
     * @returns {number} Peso do item.
     */
    function itemWeight(item) {
        return Number(item.peso);
    }

    /**
     * Obter uma cor do tema ou usar o valor alternativo se ela não existir.
     * @param {string} name - Nome da propriedade personalizada do CSS.
     * @param {string} fallback - Cor usada quando a propriedade está vazia.
     * @returns {string} Cor definida.
     */
    function cssColor(name, fallback) {
        return getComputedStyle(document.documentElement)
            .getPropertyValue(name)
            .trim() || fallback;
    }

    /**
     * Obter a cor do item ou usar a cor padrão do tema atual.
     * @param {Object} item - Dados do item da roleta.
     * @returns {string} Cor de preenchimento do item.
     */
    function itemColor(item) {
        return item.cor_bg || cssColor('--container-color', '#FFFFFF');
    }

    /**
     * Escolher uma cor de texto legível conforme o brilho da cor de fundo.
     * @param {string} hex - Cor de fundo em formato hexadecimal.
     * @returns {string} Cor de texto clara ou escura.
     */
    function textColor(hex) {
        const value = hex.replace('#', '');
        const red = parseInt(value.slice(0, 2), 16);
        const green = parseInt(value.slice(2, 4), 16);
        const blue = parseInt(value.slice(4, 6), 16);
        const brightness = (red * 299 + green * 587 + blue * 114) / 1000;
        return brightness > 160 ? '#1F1B2E' : '#FFF9F0';
    }

    /**
     * Iniciar ou parar o som opcional conforme os controles atuais.
     * @returns {void}
     */
    function updateSpinSound() {
        if (!spinSound) {
            return;
        }

        if (spinning && wheelAnimating && soundToggle && soundToggle.checked) {
            spinSound.loop = true;
            if (spinSound.paused) {
                spinSound.currentTime = 0;
                spinSound.play().catch((error) => {
                    if (error.name !== 'AbortError') {
                        console.error(
                            'Não foi possível reproduzir o som da roleta.',
                            error
                        );
                    }
                });
            }
            return;
        }

        spinSound.pause();
        spinSound.currentTime = 0;
    }

    /**
     * Desenhar as fatias ponderadas dos itens, o centro e a borda da roleta.
     * @returns {void}
     */
    function drawWheel() {
        const bounds = canvas.getBoundingClientRect();
        if (!bounds.width) {
            return;
        }

        const pixelRatio = window.devicePixelRatio || 1;
        canvas.width = Math.round(bounds.width * pixelRatio);
        canvas.height = Math.round(bounds.height * pixelRatio);
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

        const size = bounds.width;
        const center = size / 2;
        const ringWidth = Math.max(8, size * 0.026);
        const radius = center - ringWidth - 6;
        const totalWeight = items.reduce(
            (total, item) => total + itemWeight(item),
            0
        );

        context.clearRect(0, 0, size, size);
        if (!items.length || totalWeight <= 0) {
            return;
        }

        const dividerColor = cssColor('--text-2-color', '#4A4560');
        const hubOutlineColor = cssColor('--background-color', '#FFF9F0');
        const wheelBorderColor = borderColor
            || cssColor('--select-color', '#C3ABFC');
        const hubColor = cssColor('--select-color', '#C3ABFC');
        const centerDotColor = cssColor('--select-color', '#C3ABFC');
        const fontSize = Math.max(10, Math.min(16, 180 / items.length));
        let accumulatedWeight = 0;

        context.beginPath();
        context.arc(center, center, radius, 0, Math.PI * 2);
        context.fillStyle = dividerColor;
        context.fill();

        items.forEach((item, index) => {
            const weight = itemWeight(item);
            const start = -Math.PI / 2 + rotation
                + (accumulatedWeight / totalWeight) * Math.PI * 2;
            const end = start + (weight / totalWeight) * Math.PI * 2;
            const middle = (start + end) / 2;

            context.beginPath();
            context.moveTo(center, center);
            context.arc(center, center, radius, start, end);
            context.closePath();
            context.fillStyle = itemColor(item);
            context.fill();
            context.strokeStyle = dividerColor;
            context.lineWidth = 2;
            context.stroke();

            const labelRadius = radius * 0.9;
            const labelX = center + Math.cos(middle) * labelRadius;
            const labelY = center + Math.sin(middle) * labelRadius;
            const normalizedMiddle = normalizeAngle(middle);
            const isLeftSide = normalizedMiddle > Math.PI / 2
                && normalizedMiddle < Math.PI * 3 / 2;
            context.fillStyle = textColor(itemColor(item));
            context.font = `600 ${fontSize}px Nunito, sans-serif`;
            context.textBaseline = 'middle';
            context.save();
            context.translate(labelX, labelY);
            context.rotate(middle + (isLeftSide ? Math.PI : 0));
            context.textAlign = isLeftSide ? 'left' : 'right';
            context.fillText(
                item.texto,
                0,
                0,
                Math.max(24, radius * 0.72)
            );
            context.restore();
            accumulatedWeight += weight;
        });

        context.beginPath();
        context.arc(
            center,
            center,
            radius + ringWidth / 2,
            0,
            Math.PI * 2
        );
        context.strokeStyle = wheelBorderColor;
        context.lineWidth = ringWidth;
        context.stroke();

        context.beginPath();
        context.arc(center, center, radius * 0.17, 0, Math.PI * 2);
        context.fillStyle = hubColor;
        context.fill();
        context.strokeStyle = hubOutlineColor;
        context.lineWidth = Math.max(3, size * 0.012);
        context.stroke();

        context.beginPath();
        context.arc(center, center, radius * 0.055, 0, Math.PI * 2);
        context.fillStyle = centerDotColor;
        context.fill();
    }

    /**
     * Atualizar os botões, a quantidade de itens restantes e o status.
     * @returns {void}
     */
    function updateWheelState() {
        const canSpin = items.length >= 2 && !spinning;
        spinButton.disabled = !canSpin;
        resetButton.hidden = !removesWinner || items.length >= 2;
        remaining.textContent = `${items.length} ${
            items.length === 1 ? 'opção disponível' : 'opções disponíveis'
        }`;

        if (!result.textContent) {
            if (!items.length) {
                result.textContent = 'Esta roleta não tem opções disponíveis.';
            } else if (items.length < 2 && removesWinner) {
                result.textContent = 'Restou menos de 2 opções. Reinicie para girar novamente.';
            } else if (items.length < 2) {
                result.textContent = 'São necessárias pelo menos 2 opções para girar.';
            }
        }
    }

    /**
     * Calcular a rotação que posiciona o item sorteado sob o indicador.
     * @param {number|string} winnerId - Identificador do item sorteado.
     * @returns {number} Rotação de destino em radianos.
     */
    function rotationForWinner(winnerId) {
        const totalWeight = items.reduce(
            (total, item) => total + itemWeight(item),
            0
        );
        let accumulatedWeight = 0;

        for (const item of items) {
            const weight = itemWeight(item);
            if (item.id === winnerId) {
                const centerFraction =
                    (accumulatedWeight + weight / 2) / totalWeight;
                const targetRotation = normalizeAngle(
                    -centerFraction * Math.PI * 2
                );
                const currentRotation = normalizeAngle(rotation);
                const extraRotation = normalizeAngle(
                    targetRotation - currentRotation
                );
                return rotation + Math.PI * 2 * 5 + extraRotation;
            }
            accumulatedWeight += weight;
        }

        throw new Error('O item sorteado não está na roleta.');
    }

    /**
     * Animar a roleta da posição atual até a rotação de destino.
     * @param {number} endRotation - Rotação de destino em radianos.
     * @returns {Promise<void>} Resolvida ao término da animação.
     */
    function animateTo(endRotation) {
        wheelAnimating = true;
        updateSpinSound();
        return new Promise((resolve) => {
            const startRotation = rotation;
            const duration = 4800;
            let startTime;

            /**
             * Avançar um quadro da animação e redesenhar a roleta.
             * @param {number} timestamp - Horário do quadro atual da animação.
             * @returns {void}
             */
            function animate(timestamp) {
                if (startTime === undefined) {
                    startTime = timestamp;
                }

                const progress = Math.min((timestamp - startTime) / duration, 1);
                const easedProgress = 1 - Math.pow(1 - progress, 4);
                rotation = startRotation
                    + (endRotation - startRotation) * easedProgress;
                drawWheel();

                if (progress < 1) {
                    window.requestAnimationFrame(animate);
                    return;
                }

                rotation = normalizeAngle(rotation);
                drawWheel();
                wheelAnimating = false;
                updateSpinSound();
                resolve();
            }

            window.requestAnimationFrame(animate);
        });
    }

    /**
     * Enviar uma solicitação POST para a mesma origem e ler a resposta JSON.
     * @param {string} url - Endereço de destino.
     * @returns {Promise<Object>} Dados da resposta interpretados.
     */
    async function postJson(url) {
        const response = await fetch(url, {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Accept': 'application/json',
                'X-CSRFToken': csrfToken,
            },
        });

        let data;
        try {
            data = await response.json();
        } catch {
            throw new Error('O servidor retornou uma resposta inválida.');
        }

        if (!response.ok) {
            const error = new Error(
                data.error || 'Não foi possível concluir a operação.'
            );
            error.responseData = data;
            throw error;
        }

        return data;
    }

    spinButton.addEventListener('click', async () => {
        if (spinning || items.length < 2) {
            return;
        }

        spinning = true;
        updateWheelState();
        result.textContent = 'Sorteando...';

        try {
            const data = await postJson(spinUrl);
            items = data.items;
            drawWheel();
            await animateTo(rotationForWinner(data.winner.id));
            items = data.remaining_items;
            drawWheel();
            updateWheelState();
            result.textContent = `Resultado: ${data.winner.texto}`;
        } catch (error) {
            result.textContent = error.message;
            if (
                error.responseData
                && Array.isArray(error.responseData.items)
            ) {
                items = error.responseData.items;
                drawWheel();
            }
            if (
                error.responseData
                && error.responseData.can_reset
                && removesWinner
            ) {
                resetButton.hidden = false;
            }
        } finally {
            spinning = false;
            wheelAnimating = false;
            updateSpinSound();
            updateWheelState();
        }
    });

    resetButton.addEventListener('click', async () => {
        if (spinning) {
            return;
        }

        spinning = true;
        resetButton.disabled = true;
        updateWheelState();
        try {
            const data = await postJson(resetUrl);
            items = data.items;
            rotation = 0;
            drawWheel();
            updateWheelState();
            if (items.length >= 2) {
                result.textContent = 'Opções reiniciadas.';
            }
        } catch (error) {
            result.textContent = error.message;
        } finally {
            spinning = false;
            resetButton.disabled = false;
            updateWheelState();
        }
    });

    if (soundToggle) {
        soundToggle.addEventListener('change', updateSpinSound);
    }
    window.addEventListener('resize', drawWheel);
    const themeObserver = new MutationObserver(drawWheel);
    themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
    });
    drawWheel();
    updateWheelState();
})();
