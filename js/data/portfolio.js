/* ================================================================
   VyE INGENIERÍA — DATOS DE PORTAFOLIO
   Carga portfolio-data.json vía HTTP/HTTPS con validación de esquema
   y mantiene respaldo local para funcionamiento offline / protocolo file://.
   ================================================================ */
(function (global) {
    'use strict';

    const VyE = (global.VyE = global.VyE || {});

    const SAFE_ASSET_RE = /^assets\/portfolio\/[a-zA-Z0-9_-]+\.(png|jpe?g|webp)$/;
    const SAFE_YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
    const FORBIDDEN_KEYS = { __proto__: true, constructor: true, prototype: true };

    const PORTFOLIO_FALLBACK = {
        automatizacion: {
            title: 'Automatización Industrial, PLC y HMI',
            cat: 'Mecatrónica IPN · Control y Tableros',
            shots: [
                {
                    src: 'assets/portfolio/auto_0.jpg',
                    t: 'Banda transportadora con clasificación neumática',
                    d: 'Sistema físico con motorreductor eléctrico, unidad neumática FRL con manómetro, electroválvulas, sensores de detección 24 VCD y tolvas clasificadoras.'
                },
                {
                    src: 'assets/portfolio/auto_2.jpg',
                    t: 'Tablero con PLC Siemens S7-1200 y SIMATIC HMI',
                    d: 'Estación de control programable equipada con PLC Siemens SIMATIC S7-1200, pantalla táctil SIMATIC HMI, entradas/salidas digitales a 24 VCD, temporizador y sensores.'
                },
                {
                    src: 'assets/portfolio/auto_1.jpg',
                    t: 'Diagnóstico previo: tablero sin canalización',
                    d: 'Estado inicial antes de la intervención: cableado suelto sin canaletas, variador de frecuencia CHLIRI 1.5 kW, fuente 24V y teclado matricial provisional.'
                },
                {
                    src: 'assets/portfolio/auto_3.jpg',
                    t: 'Gabinete industrial armado con HMI Delta',
                    d: 'Vista frontal del tablero eléctrico metálico cerrado con cerradura de seguridad y pantalla táctil HMI Delta empotrada en puerta.'
                },
                {
                    src: 'assets/portfolio/auto_4.jpg',
                    t: 'Montaje interno IP-66 de HMI Delta DOP-107BV',
                    d: 'Vista interior de la puerta con grado de protección IP-66, empaque perimetral, fijación mecánica y conectividad 24V DC, COM, USB y LAN de la HMI.'
                },
                {
                    type: 'video',
                    youtubeId: 'GPGo_zwm7fA',
                    src: 'assets/portfolio/auto_3.jpg',
                    t: 'Video en operación: HMI Delta DOP-107BV',
                    d: 'Demostración funcional de acceso Control Maestro, parametrización de tamaño de etiqueta, velocidad de trabajo y secuencia de operación en planta.'
                }
            ]
        },
        diseno: {
            title: 'Diseño Mecatrónico CAD & Motor BLDC',
            cat: 'SolidWorks · Cálculo Magnético · Manufactura 3D',
            shots: [
                {
                    src: 'assets/portfolio/diseno_0.jpg',
                    t: 'Estator BLDC bobinado con alambre de cobre',
                    d: 'Prototipo físico de estator de 12 ranuras fabricado en manufactura aditiva, con rodamiento 608 instalado y devanados de cobre esmaltado.'
                },
                {
                    src: 'assets/portfolio/diseno_1.png',
                    t: 'Ensamble 3D completo de motor Brushless',
                    d: 'Modelado CAD tridimensional en SolidWorks del ensamble rotor-estator-flecha con ranuras de ventilación en carcasa exterior.'
                },
                {
                    src: 'assets/portfolio/diseno_2.png',
                    t: 'Plano técnico A1 — Rotor BLDC',
                    d: 'Plano de fabricación acotado en milímetros (Ø95.00, Ø84.00, Ø82.00, Ø75.00, altura 35.00 mm) con geometría de alojamiento e isométrico 3D.'
                },
                {
                    src: 'assets/portfolio/diseno_3.png',
                    t: 'Plano técnico A1 — Estator de 12 ranuras',
                    d: 'Plano acotado en milímetros (Ø77.00, Ø67.00, Ø35.00, Ø22.00, ranura 16.09 mm, espesor 24.00 mm) con vistas ortogonales y tolerancias.'
                },
                {
                    src: 'assets/portfolio/diseno_4.jpg',
                    t: 'Croquis paramétrico y matriz circular en SolidWorks',
                    d: 'Construcción paramétrica del núcleo con matriz circular, restricciones geométricas y control dimensional de diámetros.'
                },
                {
                    src: 'assets/portfolio/diseno_5.jpg',
                    t: 'Detalle geométrico de ranuras y paso angular',
                    d: 'Dimensionamiento fino del paso polar (24.88°), ancho de diente (5.00 mm) y profundidad de ranura (16.09 mm) para alojamiento de bobinas.'
                },
                {
                    src: 'assets/portfolio/diseno_6.jpg',
                    t: 'Cálculo de campo y flujo magnético',
                    d: 'Análisis de densidad de flujo magnético (B = μ₀ · N · I / L) aplicado directamente sobre la sección transversal del estator.'
                },
                {
                    src: 'assets/portfolio/diseno_7.jpg',
                    t: 'Manufactura aditiva en impresora 3D Bambu Lab',
                    d: 'Impresión de prototipos funcionales de rotor y estator para validación física de tolerancias mecánicas y ensamble.'
                },
                {
                    src: 'assets/portfolio/diseno_8.jpg',
                    t: 'Prototipo físico de estator previo al bobinado',
                    d: 'Núcleo impreso de 12 polos con rodamiento central ajustado y cavidades listas para el proceso de devanado en cobre.'
                }
            ]
        },
        nissan: {
            title: 'ERP Nissan Universidad',
            cat: 'ERP · Concesionaria · En desarrollo',
            shots: [
                {
                    src: 'assets/portfolio/nissan_0.png',
                    t: 'Acceso al portal',
                    d: 'Inicio de sesión del equipo operativo de la concesionaria Nissan Universidad.'
                },
                {
                    src: 'assets/portfolio/nissan_1.png',
                    t: 'Dashboard de ventas y SLA',
                    d: 'Regla de los 5 días: 8.8% en meta, promedio de 3.2 días. Total facturado $73.78M con 99 unidades, según el tablero del sistema.'
                },
                {
                    src: 'assets/portfolio/nissan_2.png',
                    t: 'Daños y evidencia fotográfica',
                    d: 'Registro de afectaciones por vista del vehículo, con fotos del estado físico de recepción.'
                },
                {
                    src: 'assets/portfolio/nissan_3.png',
                    t: 'Almacén y estatus del vehículo',
                    d: '381 unidades en proceso, según el tablero. Cada vehículo con VIN, cliente, SLA y etapa: almacén, mantenimiento, PDI y entrega.'
                },
                {
                    src: 'assets/portfolio/nissan_4.png',
                    t: 'Pipeline de 5 etapas',
                    d: '202 unidades en agencia, según el tablero. El pipeline muestra en qué etapa se atora el proceso.'
                },
                {
                    src: 'assets/portfolio/nissan_5.png',
                    t: 'Correo de restablecimiento de contraseña',
                    d: 'Generación de correos para restablecer la contraseña del usuario operativo (rol ADPC).'
                },
                {
                    src: 'assets/portfolio/nissan_6.png',
                    t: 'Correo de verificación de usuario',
                    d: 'Generación de correos para crear y verificar el usuario operativo (rol ADPC).'
                }
            ]
        },
        contable: {
            title: 'Control Operativo y Contable',
            cat: 'Plataforma web · Finanzas',
            shots: [
                {
                    src: 'assets/portfolio/contable_0.jpg',
                    t: 'Gestión de proyectos',
                    d: 'Proyectos con hitos operativos y seguimiento en un solo panel.'
                },
                {
                    src: 'assets/portfolio/contable_1.jpg',
                    t: 'Contratos',
                    d: 'Control de vigencia y montos de cada contrato.'
                },
                {
                    src: 'assets/portfolio/contable_2.jpg',
                    t: 'Proyectos',
                    d: 'Vista general de proyectos activos de la empresa.'
                },
                {
                    src: 'assets/portfolio/contable_3.jpg',
                    t: 'Reportes automáticos',
                    d: 'Reportes financieros generados por el sistema, sin armarlos a mano.'
                },
                {
                    src: 'assets/portfolio/contable_4.jpg',
                    t: 'Módulo REPSE',
                    d: 'Documentación legal REPSE integrada a la operación.'
                }
            ]
        },
        billar: {
            title: 'POS Billar & Bar',
            cat: 'Punto de venta · Entretenimiento',
            shots: [
                {
                    src: 'assets/portfolio/billar_0.jpg',
                    t: 'Pantalla principal',
                    d: 'Acceso rápido a mesas, barra e inventario.'
                },
                {
                    src: 'assets/portfolio/billar_1.jpg',
                    t: 'Control de tarifas',
                    d: 'Mesas de billar cobradas automáticamente por tiempo.'
                },
                {
                    src: 'assets/portfolio/billar_2.jpg',
                    t: 'Venta en barra',
                    d: 'Comandas rápidas para barra sin filas.'
                },
                {
                    src: 'assets/portfolio/billar_3.jpg',
                    t: 'Inventario',
                    d: 'Existencias con alertas de reabastecimiento.'
                },
                {
                    src: 'assets/portfolio/billar_4.jpg',
                    t: 'Historial de cortes',
                    d: 'Cortes de caja por turno y por cajero.'
                },
                {
                    src: 'assets/portfolio/billar_5.jpg',
                    t: 'Dashboard',
                    d: 'Resumen de ventas y operación del negocio.'
                }
            ]
        },
        pos: {
            title: 'POS General Premium',
            cat: 'Punto de venta · Comercio',
            shots: [
                {
                    src: 'assets/portfolio/pos_0.jpg',
                    t: 'Pantalla principal',
                    d: 'Venta rápida pensada para el mostrador.'
                },
                {
                    src: 'assets/portfolio/pos_1.jpg',
                    t: 'Facturación CFDI 4.0',
                    d: 'Facturación electrónica integrada con el SAT.'
                },
                {
                    src: 'assets/portfolio/pos_2.jpg',
                    t: 'Inventario inteligente',
                    d: 'Alertas de stock para no quedarte sin producto.'
                },
                {
                    src: 'assets/portfolio/pos_3.jpg',
                    t: 'Historial de cortes',
                    d: 'Cortes de caja, devoluciones y arqueos.'
                },
                {
                    src: 'assets/portfolio/pos_4.jpg',
                    t: 'Configuración y licencias',
                    d: 'Ajustes del sistema y control de licencias.'
                },
                {
                    src: 'assets/portfolio/pos_5.jpg',
                    t: 'Usuarios y roles',
                    d: 'Usuarios con permisos según su rol en el negocio.'
                }
            ]
        }
    };

    function sanitizePortfolioData(raw) {
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
            return PORTFOLIO_FALLBACK;
        }
        const clean = Object.create(null);
        Object.keys(raw).forEach(function (key) {
            if (FORBIDDEN_KEYS[key]) return;
            const entry = raw[key];
            if (!entry || typeof entry !== 'object' || !Array.isArray(entry.shots)) return;
            const validShots = entry.shots
                .filter(function (shot) {
                    const hasValidSrc =
                        shot &&
                        typeof shot === 'object' &&
                        typeof shot.src === 'string' &&
                        SAFE_ASSET_RE.test(shot.src);
                    if (!hasValidSrc) return false;
                    if (shot.youtubeId !== undefined) {
                        return typeof shot.youtubeId === 'string' && SAFE_YOUTUBE_ID_RE.test(shot.youtubeId);
                    }
                    return true;
                })
                .map(function (shot) {
                    const normalized = {
                        src: shot.src,
                        t: typeof shot.t === 'string' ? shot.t.slice(0, 140) : '',
                        d: typeof shot.d === 'string' ? shot.d.slice(0, 400) : ''
                    };
                    if (shot.youtubeId) {
                        normalized.type = 'video';
                        normalized.youtubeId = shot.youtubeId;
                    }
                    return normalized;
                });
            if (!validShots.length) return;
            clean[key] = {
                title: typeof entry.title === 'string' ? entry.title.slice(0, 120) : key,
                cat: typeof entry.cat === 'string' ? entry.cat.slice(0, 120) : '',
                shots: validShots
            };
        });
        return Object.keys(clean).length ? clean : PORTFOLIO_FALLBACK;
    }

    function loadPortfolioData() {
        const canFetch =
            global.fetch &&
            global.location &&
            (global.location.protocol === 'http:' || global.location.protocol === 'https:');

        if (!canFetch) {
            return Promise.resolve(PORTFOLIO_FALLBACK);
        }

        return global
            .fetch('portfolio-data.json', { cache: 'no-cache', credentials: 'same-origin' })
            .then(function (res) {
                if (!res.ok) throw new Error('HTTP ' + res.status);
                return res.json();
            })
            .then(sanitizePortfolioData)
            .catch(function () {
                return PORTFOLIO_FALLBACK;
            });
    }

    VyE.data = VyE.data || {};
    VyE.data.loadPortfolioData = loadPortfolioData;
    VyE.data.PORTFOLIO_FALLBACK = PORTFOLIO_FALLBACK;
})(window);
