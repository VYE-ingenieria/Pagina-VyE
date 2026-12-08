/* ================================================================
   VyE INGENIERÍA — CONFIGURACIÓN CENTRALIZADA
   Fuente única de verdad para marca, contacto, navegación y cookies.
   ================================================================ */
(function (global) {
    'use strict';

    const VyE = (global.VyE = global.VyE || {});

    const WHATSAPP_NUMBER = '527718429946';

    const CORPORATE_LINKS = [
        { label: 'Inicio', href: 'index.html', key: 'home' },
        { label: 'Servicios', href: 'servicios.html', key: 'servicios' },
        { label: 'Precios', href: 'index.html#precios', key: 'precios' },
        { label: 'Portafolio', href: 'portafolio.html', key: 'portafolio' },
        { label: 'Nosotros', href: 'nosotros.html', key: 'nosotros' },
        { label: 'Contacto', href: 'contacto.html', key: 'contacto' }
    ];

    function buildCorpNav(activeKey) {
        return {
            logoHref: 'index.html',
            isBrandAnimated: false,
            links: CORPORATE_LINKS.map(function (item) {
                return {
                    label: item.label,
                    href: item.href,
                    active: item.key === activeKey
                };
            }),
            cta: { label: 'Cotizar proyecto', href: 'contacto.html', type: 'link' }
        };
    }

    VyE.config = {
        version: '2.1.4',
        brand: {
            name: 'VyE Ingeniería',
            shortName: 'VYE',
            sub: 'INGENIERÍA',
            tagline: 'Diseñamos eficiencia',
            year: 2026
        },
        contact: {
            whatsappNumber: WHATSAPP_NUMBER,
            whatsappDisplay: '771 842 9946',
            email: 'contacto@vyeingenieria.com',
            website: 'https://www.vyeingenieria.com',
            websiteDisplay: 'www.vyeingenieria.com',
            whatsappUrl: function (message) {
                const base = 'https://wa.me/' + WHATSAPP_NUMBER;
                return message ? base + '?text=' + encodeURIComponent(message) : base;
            }
        },
        navigation: {
            home: buildCorpNav('home'),
            servicios: buildCorpNav('servicios'),
            portafolio: buildCorpNav('portafolio'),
            nosotros: buildCorpNav('nosotros'),
            contacto: buildCorpNav('contacto'),
            legal: buildCorpNav('legal'),
            pos: {
                logoHref: 'index.html',
                isBrandAnimated: false,
                links: [
                    { label: 'VyE Corporativo', href: 'index.html' },
                    { label: 'Módulos', href: '#modulos-pos' },
                    { label: 'Ediciones', href: '#planes-pos' },
                    { label: 'Portafolio', href: 'portafolio.html' }
                ],
                cta: { label: 'Solicitar licencia', href: '#planes-pos', type: 'link' }
            },
            educore: {
                logoHref: 'index.html',
                isBrandAnimated: false,
                links: [
                    { label: 'VyE Corporativo', href: 'index.html' },
                    { label: 'Servicios', href: 'servicios.html' },
                    { label: 'EduCore', href: '#hero', active: true },
                    { label: 'Nosotros', href: 'nosotros.html' }
                ],
                cta: { label: 'Solicitar Demo', openModal: 'mDemo', type: 'button' }
            }
        },
        footer: {
            description: 'Automatización industrial, diseño mecatrónico CAD, desarrollo de software a medida y plataformas web corporativas.',
            quickLinks: [
                { label: 'Inicio', href: 'index.html' },
                { label: 'Servicios', href: 'servicios.html' },
                { label: 'Precios', href: 'index.html#precios' },
                { label: 'Portafolio', href: 'portafolio.html' },
                { label: 'Nosotros', href: 'nosotros.html' },
                { label: 'Contacto', href: 'contacto.html' },
                { label: 'Punto de Venta (SaaS)', href: 'pos.html' }
            ],
            phrases: ['Automatización industrial', 'Software a medida', 'Cotización por proyecto']
        },
        cookies: {
            consentCookieName: 'vye_cookie_consent',
            consentVersion: 1,
            expireDays: 180,
            categories: [
                {
                    id: 'necessary',
                    name: 'Esenciales',
                    required: true,
                    description: 'Necesarias para el funcionamiento básico del sitio, navegación fluida entre páginas y el guardado de tu elección sobre cookies.',
                    cookies: ['vye_cookie_consent', 'vye_visited']
                },
                {
                    id: 'preferences',
                    name: 'Preferencias',
                    required: false,
                    description: 'Permiten recordar selecciones de interfaz, como la pestaña activa en la sección Nosotros o la pantalla seleccionada en el visor del portafolio.',
                    cookies: ['vye_pref_carril', 'vye_pref_feat_shot']
                },
                {
                    id: 'analytics',
                    name: 'Analítica',
                    required: false,
                    description: 'Nos ayudan a medir de forma agregada qué secciones resultan más útiles para mejorar la claridad técnica del sitio.',
                    cookies: ['vye_analytics_sid', 'vye_pageview_count']
                },
                {
                    id: 'marketing',
                    name: 'Campaña y atribución',
                    required: false,
                    description: 'Registran parámetros de origen (UTM o referencia) cuando llegas desde una campaña para entender qué canal te trajo aquí.',
                    cookies: ['vye_attribution']
                }
            ]
        }
    };
})(window);
