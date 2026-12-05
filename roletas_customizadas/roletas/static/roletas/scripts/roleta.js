/**
 * Draw and control the interactive roulette wheel on the roulette page.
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
     * Normalize an angle to the range from zero to one full turn.
     * @param {number} angle - Angle in radians.
     * @returns {number} Normalized angle in radians.
     */
    function normalizeAngle(angle) {
        return ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    }

    /**
     * Read an item's configured drawing weight as a number.
     * @param {Object} item - Roulette item data.
     * @returns {number} Item weight.
     */
    function itemWeight(item) {
        return Number(item.peso);
    }

    /**
     * Read a theme color, falling back when the CSS value is unavailable.
     * @param {string} name - CSS custom-property name.
     * @param {string} fallback - Color to use if the property is empty.
     * @returns {string} Resolved color.
     */
    function cssColor(name, fallback) {
        return getComputedStyle(document.documentElement)
            .getPropertyValue(name)
            .trim() || fallback;
    }

    /**
     * Resolve an item's color or use the current theme's default.
     * @param {Object} item - Roulette item data.
     * @returns {string} Item fill color.
     */
    function itemColor(item) {
        return item.cor_bg || cssColor('--container-color', '#FFFFFF');
    }

    /**
     * Choose readable text based on the brightness of a hexadecimal color.
     * @param {string} hex - Background color in hexadecimal notation.
     * @returns {string} Dark or light text color.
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
     * Start or stop the optional wheel sound based on current controls.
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
     * Render all weighted item slices and the wheel's center and border.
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
     * Update button availability, remaining-item count, and status text.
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
     * Calculate a rotation that places the selected item under the pointer.
     * @param {number|string} winnerId - Identifier of the selected item.
     * @returns {number} Target rotation in radians.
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
     * Animate the wheel from its current rotation to the target rotation.
     * @param {number} endRotation - Target rotation in radians.
     * @returns {Promise<void>} Resolves when the animation finishes.
     */
    function animateTo(endRotation) {
        wheelAnimating = true;
        updateSpinSound();
        return new Promise((resolve) => {
            const startRotation = rotation;
            const duration = 4800;
            let startTime;

            /**
             * Advance one animation frame and redraw the wheel.
             * @param {number} timestamp - Current animation-frame timestamp.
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
     * Send a same-origin POST request and parse its JSON response.
     * @param {string} url - Destination URL.
     * @returns {Promise<Object>} Parsed response data.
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
