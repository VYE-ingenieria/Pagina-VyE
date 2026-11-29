/* ================================================================
   VyE INGENIERÍA — FONDO DINÁMICO TÉCNICO (HERO)
   Retícula CAD de precisión, señales vectoriales sutiles y respuesta
   suave al cursor. Pausa fuera del viewport y respeta reduced-motion.
   ================================================================ */
(function (global) {
    'use strict';

    const VyE = (global.VyE = global.VyE || {});

    function init() {
        const canvas = document.getElementById('heroTechCanvas');
        const hero = document.getElementById('hero');
        if (!canvas || !hero) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const reducedMotion =
            global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

        let width = 0;
        let height = 0;
        let dpr = 1;
        let rafId = null;
        let isVisible = true;
        let time = 0;

        const pointer = {
            x: -9999,
            y: -9999,
            targetX: -9999,
            targetY: -9999,
            active: false
        };

        const pulses = [
            { lane: 0.24, progress: 0.12, speed: 0.0018, len: 90 },
            { lane: 0.56, progress: 0.55, speed: 0.0014, len: 120 },
            { lane: 0.78, progress: 0.82, speed: 0.0021, len: 75 }
        ];

        function resize() {
            const rect = hero.getBoundingClientRect();
            dpr = Math.min(global.devicePixelRatio || 1, 2);
            width = Math.max(320, Math.floor(rect.width));
            height = Math.max(320, Math.floor(rect.height));
            canvas.width = Math.ceil(width * dpr);
            canvas.height = Math.ceil(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (reducedMotion) {
                drawFrame(0);
            }
        }

        function drawFrame(now) {
            ctx.clearRect(0, 0, width, height);

            if (!pointer.active) {
                // Barrido autónomo muy sutil cuando no hay cursor encima
                pointer.targetX = width * (0.64 + Math.sin(now * 0.00035) * 0.14);
                pointer.targetY = height * (0.48 + Math.cos(now * 0.00028) * 0.12);
            }

            if (pointer.x < -1000) {
                pointer.x = pointer.targetX;
                pointer.y = pointer.targetY;
            } else {
                pointer.x += (pointer.targetX - pointer.x) * 0.08;
                pointer.y += (pointer.targetY - pointer.y) * 0.08;
            }

            const step = width < 768 ? 44 : 52;
            const influenceRadius = width < 768 ? 190 : 280;

            // 1. Retícula ortogonal CAD tenue
            ctx.lineWidth = 1;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.032)';
            ctx.beginPath();
            for (let x = step; x < width; x += step) {
                ctx.moveTo(x + 0.5, 0);
                ctx.lineTo(x + 0.5, height);
            }
            for (let y = step; y < height; y += step) {
                ctx.moveTo(0, y + 0.5);
                ctx.lineTo(width, y + 0.5);
            }
            ctx.stroke();

            // 2. Halo radial técnico alrededor del punto de foco
            const glow = ctx.createRadialGradient(
                pointer.x,
                pointer.y,
                8,
                pointer.x,
                pointer.y,
                influenceRadius
            );
            glow.addColorStop(0, 'rgba(212, 175, 55, 0.11)');
            glow.addColorStop(0.5, 'rgba(212, 175, 55, 0.035)');
            glow.addColorStop(1, 'rgba(212, 175, 55, 0)');
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, width, height);

            // 3. Cruces de cota CAD en intersecciones cercanas al foco
            for (let x = step; x < width; x += step) {
                for (let y = step; y < height; y += step) {
                    const dx = x - pointer.x;
                    const dy = y - pointer.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < influenceRadius) {
                        const strength = 1 - dist / influenceRadius;
                        const alpha = 0.06 + strength * 0.34;
                        const arm = 2.5 + strength * 3;
                        ctx.strokeStyle = 'rgba(212, 175, 55, ' + alpha.toFixed(3) + ')';
                        ctx.beginPath();
                        ctx.moveTo(x - arm, y + 0.5);
                        ctx.lineTo(x + arm, y + 0.5);
                        ctx.moveTo(x + 0.5, y - arm);
                        ctx.lineTo(x + 0.5, y + arm);
                        ctx.stroke();
                    }
                }
            }

            // 4. Trazos de señal técnica en buses horizontales
            pulses.forEach(function (p, idx) {
                if (!reducedMotion) {
                    p.progress = (p.progress + p.speed) % 1.25;
                }
                const y = Math.round(height * p.lane) + 0.5;
                const headX = p.progress * (width + p.len * 2) - p.len;
                const tailX = headX - p.len;

                const grad = ctx.createLinearGradient(tailX, y, headX, y);
                grad.addColorStop(0, 'rgba(212, 175, 55, 0)');
                grad.addColorStop(0.7, 'rgba(212, 175, 55, 0.18)');
                grad.addColorStop(1, 'rgba(240, 201, 77, 0.42)');

                ctx.strokeStyle = grad;
                ctx.lineWidth = 1.25;
                ctx.beginPath();
                ctx.moveTo(tailX, y);
                ctx.lineTo(headX, y);
                ctx.stroke();

                if (headX >= 0 && headX <= width) {
                    ctx.fillStyle = idx === 1 ? 'rgba(240, 201, 77, 0.7)' : 'rgba(212, 175, 55, 0.55)';
                    ctx.beginPath();
                    ctx.arc(headX, y, 2, 0, Math.PI * 2);
                    ctx.fill();
                }
            });

            // 5. Ondas de telemetría de baja amplitud en la franja inferior
            ctx.strokeStyle = 'rgba(212, 175, 55, 0.10)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            const baseWaveY = height * 0.84;
            for (let x = 0; x <= width; x += 12) {
                const waveY =
                    baseWaveY +
                    Math.sin(x * 0.008 + time * 0.9) * 10 +
                    Math.cos(x * 0.017 - time * 0.5) * 4;
                if (x === 0) ctx.moveTo(x, waveY);
                else ctx.lineTo(x, waveY);
            }
            ctx.stroke();

            // 6. Viñeta protectora a la izquierda para máxima legibilidad tipográfica
            const mask = ctx.createLinearGradient(0, 0, width * 0.55, 0);
            mask.addColorStop(0, 'rgba(8, 8, 8, 0.72)');
            mask.addColorStop(0.65, 'rgba(8, 8, 8, 0.25)');
            mask.addColorStop(1, 'rgba(8, 8, 8, 0)');
            ctx.fillStyle = mask;
            ctx.fillRect(0, 0, width * 0.55, height);
        }

        function loop(now) {
            if (!isVisible || reducedMotion) return;
            time = now * 0.001;
            drawFrame(now);
            rafId = global.requestAnimationFrame(loop);
        }

        hero.addEventListener(
            'pointermove',
            function (e) {
                const rect = hero.getBoundingClientRect();
                pointer.targetX = e.clientX - rect.left;
                pointer.targetY = e.clientY - rect.top;
                pointer.active = true;
            },
            { passive: true }
        );

        hero.addEventListener('pointerleave', function () {
            pointer.active = false;
        });

        if ('IntersectionObserver' in global) {
            const observer = new IntersectionObserver(
                function (entries) {
                    const entry = entries[0];
                    isVisible = Boolean(entry && entry.isIntersecting);
                    if (isVisible && !reducedMotion && !rafId) {
                        rafId = global.requestAnimationFrame(loop);
                    } else if (!isVisible && rafId) {
                        global.cancelAnimationFrame(rafId);
                        rafId = null;
                    }
                },
                { threshold: 0.05 }
            );
            observer.observe(hero);
        }

        let resizeTimer;
        global.addEventListener(
            'resize',
            function () {
                clearTimeout(resizeTimer);
                resizeTimer = setTimeout(resize, 120);
            },
            { passive: true }
        );

        resize();
        if (!reducedMotion) {
            rafId = global.requestAnimationFrame(loop);
        }
    }

    VyE.modules = VyE.modules || {};
    VyE.modules.heroBg = { init: init };
})(window);
