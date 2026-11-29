/* ================================================================
   VyE INGENIERÍA — MÓDULO FORMULARIO DE CONTACTO / COTIZACIÓN
   Soporta cotización por proyecto (con selector de área) y prellenado seguro.
   ================================================================ */
(function (global) {
    'use strict';

    const VyE = (global.VyE = global.VyE || {});

    function cleanField(value, maxLen) {
        return String(value || '')
            .replace(/[\u0000-\u001F\u007F]/g, ' ')
            .trim()
            .slice(0, maxLen);
    }

    function applyQueryServicePrefill(selectEl) {
        if (!selectEl || !global.location || !global.location.search) return;
        const params = new URLSearchParams(global.location.search);
        const requested = cleanField(params.get('servicio'), 40).toLowerCase();
        if (!requested) return;
        const options = Array.prototype.slice.call(selectEl.options);
        const match = options.find(function (opt) {
            return opt.value === requested;
        });
        if (match) {
            selectEl.value = requested;
        }
    }

    function init() {
        const contactForm = document.getElementById('contactForm');
        if (!contactForm) return;

        const servicioSelect = document.getElementById('c-servicio');
        applyQueryServicePrefill(servicioSelect);

        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const nombre = cleanField(document.getElementById('c-nombre')?.value, 100);
            const empresa = cleanField(document.getElementById('c-empresa')?.value, 120);
            const servicioOption = servicioSelect && servicioSelect.selectedOptions
                ? servicioSelect.selectedOptions[0]
                : null;
            const servicio = servicioOption && servicioOption.value
                ? cleanField(servicioOption.textContent, 120)
                : '';
            const mensaje = cleanField(document.getElementById('c-mensaje')?.value, 800);

            const lines = ['Hola VyE, me gustaría solicitar una cotización de proyecto.'];
            if (nombre) {
                lines.push('Nombre / Cargo: ' + nombre + (empresa ? ' (' + empresa + ')' : '') + '.');
            } else if (empresa) {
                lines.push('Empresa / Contacto: ' + empresa + '.');
            }
            if (servicio) {
                lines.push('Área de interés: ' + servicio + '.');
            }
            if (mensaje) {
                lines.push('Requerimientos técnicos: ' + mensaje);
            }

            const url = VyE.config.contact.whatsappUrl(lines.join('\n'));
            if (url.indexOf('https://wa.me/') !== 0) return;
            global.open(url, '_blank', 'noopener,noreferrer');
        });
    }

    VyE.modules = VyE.modules || {};
    VyE.modules.contact = { init: init };
})(window);
