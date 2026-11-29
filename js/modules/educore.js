/* ================================================================
   VyE INGENIERÍA — MÓDULO EDUCORE (indexSGE.html)
   Gestión segura sin handlers inline ni exposición global innecesaria.
   ================================================================ */
(function (global) {
    'use strict';

    const VyE = (global.VyE = global.VyE || {});

    function cleanInput(value, maxLen) {
        return String(value || '')
            .replace(/[\u0000-\u001F\u007F]/g, ' ')
            .trim()
            .slice(0, maxLen);
    }

    function openM(id) {
        if (!id) return;
        const modal = document.getElementById(id);
        if (!modal) return;
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
        const closeBtn = modal.querySelector('.modal-close');
        if (closeBtn) closeBtn.focus();
    }

    function closeM(id) {
        if (!id) return;
        const modal = document.getElementById(id);
        if (!modal) return;
        modal.classList.remove('open');
        document.body.style.overflow = '';
    }

    function toggleFaq(btn) {
        const item = btn && btn.parentElement;
        if (!item) return;
        const isActive = item.classList.contains('active');
        document.querySelectorAll('.faq-item').forEach(function (el) {
            el.classList.remove('active');
            const trigger = el.querySelector('.faq-question');
            if (trigger) trigger.setAttribute('aria-expanded', 'false');
        });
        if (!isActive) {
            item.classList.add('active');
            btn.setAttribute('aria-expanded', 'true');
        }
    }

    function handleDemoSubmit(e) {
        e.preventDefault();
        const form = e.target;
        const nombre = cleanInput(document.getElementById('demo-name')?.value, 100);
        const institucion = cleanInput(document.getElementById('demo-institution')?.value, 120);
        const plan = cleanInput(document.getElementById('demo-plan')?.value, 60);
        const correo = cleanInput(document.getElementById('demo-email')?.value, 120);
        const telefono = cleanInput(document.getElementById('demo-phone')?.value, 40);

        const msgLines = [
            'Hola VyE, solicito una demostración de EduCore.',
            nombre ? 'Nombre: ' + nombre : '',
            institucion ? 'Institución: ' + institucion : '',
            plan ? 'Paquete de interés: ' + plan : '',
            correo ? 'Correo: ' + correo : '',
            telefono ? 'Teléfono: ' + telefono : ''
        ].filter(Boolean);

        const waUrl = VyE.config.contact.whatsappUrl(msgLines.join('\n'));
        if (waUrl.indexOf('https://wa.me/') !== 0) return;

        let feedback = document.getElementById('demoFeedback');
        if (!feedback) {
            feedback = VyE.dom.createEl('div', { id: 'demoFeedback', className: 'demo-feedback' });
            form.parentElement.appendChild(feedback);
        }

        feedback.textContent = '';
        feedback.hidden = false;
        feedback.appendChild(
            VyE.dom.createEl('p', {
                text:
                    'Solicitud registrada para ' +
                    (institucion || 'tu institución') +
                    '. Puedes agilizar la agenda abriendo este resumen directo por WhatsApp:'
            })
        );
        feedback.appendChild(
            VyE.dom.createEl('a', {
                href: waUrl,
                target: '_blank',
                rel: 'noopener noreferrer',
                className: 'btn btn--whatsapp btn--sm',
                text: 'Continuar por WhatsApp →'
            })
        );

        form.reset();
    }

    function init() {
        if (!document.body.classList.contains('educore-page')) return;

        document.querySelectorAll('[data-open-modal]').forEach(function (trigger) {
            trigger.addEventListener('click', function (e) {
                const modalId = trigger.getAttribute('data-open-modal');
                if (!modalId) return;
                if (trigger.tagName === 'A') e.preventDefault();
                openM(modalId);
            });
            if (trigger.getAttribute('role') === 'button') {
                trigger.addEventListener('keydown', function (e) {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openM(trigger.getAttribute('data-open-modal'));
                    }
                });
            }
        });

        document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                closeM(btn.getAttribute('data-close-modal'));
            });
        });

        document.querySelectorAll('[data-faq-toggle]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                toggleFaq(btn);
            });
        });

        const demoForm = document.getElementById('demoForm');
        if (demoForm) {
            demoForm.addEventListener('submit', handleDemoSubmit);
        }

        document.querySelectorAll('.modal-overlay').forEach(function (overlay) {
            overlay.addEventListener('click', function (e) {
                if (e.target === overlay) {
                    overlay.classList.remove('open');
                    document.body.style.overflow = '';
                }
            });
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal-overlay.open').forEach(function (m) {
                    m.classList.remove('open');
                });
                document.body.style.overflow = '';
            }
        });

        const hamburgerBtn = document.getElementById('hamburgerBtn');
        const sidebar = document.getElementById('sidebar');
        const sidebarOverlay = document.getElementById('sidebarOverlay');

        function closeSidebar() {
            hamburgerBtn?.classList.remove('active');
            sidebar?.classList.remove('open');
            sidebarOverlay?.classList.remove('open');
        }

        hamburgerBtn?.addEventListener('click', function () {
            hamburgerBtn.classList.toggle('active');
            sidebar?.classList.toggle('open');
            sidebarOverlay?.classList.toggle('open');
        });
        sidebarOverlay?.addEventListener('click', closeSidebar);

        document.querySelectorAll('.sidebar-nav a').forEach(function (link) {
            link.addEventListener('click', closeSidebar);
        });

        const floatingCta = document.getElementById('floatingCta');
        const heroSection = document.getElementById('hero');
        if (floatingCta && heroSection && 'IntersectionObserver' in global) {
            const observer = new IntersectionObserver(
                function (entries) {
                    const entry = entries[0];
                    floatingCta.style.opacity = entry.isIntersecting ? '0' : '1';
                    floatingCta.style.pointerEvents = entry.isIntersecting ? 'none' : 'auto';
                },
                { threshold: 0.35 }
            );
            observer.observe(heroSection);
        }
    }

    VyE.modules = VyE.modules || {};
    VyE.modules.educore = {
        init: init,
        openModal: openM,
        closeModal: closeM
    };
})(window);
