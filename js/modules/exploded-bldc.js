/* ================================================================
   VyE INGENIERÍA — VISTA EXPLOTADA MOTOR BLDC
   Visor interactivo Canvas 2D (sin librerías externas, compatible
   con CSP script-src 'self'). Modelo esquemático a escala según
   las cotas Ø de los planos A1 del repo (portfolio-data.json).
   ================================================================ */
(function (global) {
    'use strict';

    var VyE = (global.VyE = global.VyE || {});

    /* ---------- Especificaciones técnicas del conjunto ---------- */
    var PARTS = [
        {
            id: 'carcasa', num: 1, name: 'Carcasa exterior',
            dims: 'Carcasa con ranuras de ventilación periféricas',
            note: 'Representación esquemática de envolvente exterior.',
            explode: 96, ghost: true,
            color: { side: [138, 138, 150], top: [188, 188, 202] }
        },
        {
            id: 'rotor', num: 2, name: 'Rotor',
            dims: 'Ø95.00 · Ø84.00 · Ø82.00 · Ø75.00 · altura 35.00 mm',
            note: 'Perfil escalonado según plano de fabricación A1.',
            explode: 56, ghost: false,
            color: { side: [172, 180, 192], top: [212, 220, 232] }
        },
        {
            id: 'bobinas', num: 3, name: 'Devanados de cobre (12 polos)',
            dims: '12 bobinas esmaltadas · paso polar 24.88°',
            note: 'Alojamiento sobre cada diente del núcleo estator.',
            explode: 30, ghost: false,
            color: { side: [216, 146, 64], top: [244, 182, 100] }
        },
        {
            id: 'estator', num: 4, name: 'Estator de 12 ranuras',
            dims: 'Ø77.00 · Ø67.00 · Ø35.00 · Ø22.00 · espesor 24.00 mm',
            note: 'Núcleo con matriz circular de 12 dientes.',
            explode: 0, ghost: false,
            color: { side: [116, 124, 138], top: [168, 178, 192] }
        },
        {
            id: 'rodamiento', num: 5, name: 'Rodamiento 608',
            dims: 'Ø22.00 × Ø8.00 × 7.00 mm (estándar 608)',
            note: 'Alojado en el centro del estator.',
            explode: -34, ghost: false,
            color: { side: [156, 164, 176], top: [206, 214, 226] }
        },
        {
            id: 'eje', num: 6, name: 'Flecha de transmisión',
            dims: 'Ajuste concéntrico Ø8.00 mm (alojamiento 608)',
            note: 'Acoplamiento entre rotor y rodamiento.',
            explode: -66, ghost: false,
            color: { side: [170, 178, 190], top: [220, 228, 240] }
        }
    ];

    var TECH_DATA = [
        { k: 'Paso polar', v: '24.88°' },
        { k: 'Ancho de diente', v: '5.00 mm' },
        { k: 'Profundidad de ranura', v: '16.09 mm' },
        { k: 'Ranuras de estator', v: '12 polos' },
        { k: 'Documentación', v: 'Planos técnicos A1' },
        { k: 'Validación física', v: 'Prototipado funcional 3D' }
    ];

    /* ---------- Utilidades 3D ---------- */
    function v3(x, y, z) { return [x, y, z]; }

    function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }

    function cross(a, b) {
        return [
            a[1] * b[2] - a[2] * b[1],
            a[2] * b[0] - a[0] * b[2],
            a[0] * b[1] - a[1] * b[0]
        ];
    }

    function norm(a) {
        var l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1;
        return [a[0] / l, a[1] / l, a[2] / l];
    }

    function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

    function shade(rgb, f) {
        var r = Math.max(0, Math.min(255, Math.round(rgb[0] * f)));
        var g = Math.max(0, Math.min(255, Math.round(rgb[1] * f)));
        var b = Math.max(0, Math.min(255, Math.round(rgb[2] * f)));
        return 'rgb(' + r + ',' + g + ',' + b + ')';
    }

    /* ---------- Constructores de malla ---------- */
    function addFace(faces, partId, pts, color, ghost) {
        faces.push({ part: partId, pts: pts, color: color, ghost: !!ghost });
    }

    /* Cilindro macizo: pared lateral + tapas (discos). */
    function addCyl(faces, partId, r, y0, y1, seg, cSide, cTop, cBottom, ghost) {
        var i, a0, a1, p00, p01, p10, p11;
        for (i = 0; i < seg; i++) {
            a0 = (i / seg) * Math.PI * 2;
            a1 = ((i + 1) / seg) * Math.PI * 2;
            p00 = v3(Math.sin(a0) * r, y0, Math.cos(a0) * r);
            p01 = v3(Math.sin(a0) * r, y1, Math.cos(a0) * r);
            p10 = v3(Math.sin(a1) * r, y0, Math.cos(a1) * r);
            p11 = v3(Math.sin(a1) * r, y1, Math.cos(a1) * r);
            addFace(faces, partId, [p00, p10, p11, p01], cSide, ghost);
        }
        var top = [], bot = [];
        for (i = 0; i < seg; i++) {
            var a = (i / seg) * Math.PI * 2;
            top.push(v3(Math.sin(a) * r, y1, Math.cos(a) * r));
            bot.push(v3(Math.sin(a) * r, y0, Math.cos(a) * r));
        }
        addFace(faces, partId, top, cTop, ghost);
        addFace(faces, partId, bot.slice().reverse(), cBottom, ghost);
    }

    /* Tubo (cilindro hueco): pared exterior, pared interior, coronas. */
    function addTube(faces, partId, rOut, rIn, y0, y1, seg, cSide, cTop, cDark, ghost) {
        var i, a0, a1;
        for (i = 0; i < seg; i++) {
            a0 = (i / seg) * Math.PI * 2;
            a1 = ((i + 1) / seg) * Math.PI * 2;
            addFace(faces, partId, [
                v3(Math.sin(a0) * rOut, y0, Math.cos(a0) * rOut),
                v3(Math.sin(a1) * rOut, y0, Math.cos(a1) * rOut),
                v3(Math.sin(a1) * rOut, y1, Math.cos(a1) * rOut),
                v3(Math.sin(a0) * rOut, y1, Math.cos(a0) * rOut)
            ], cSide, ghost);
            /* Pared interior (normales hacia adentro, color oscuro). */
            addFace(faces, partId, [
                v3(Math.sin(a0) * rIn, y0, Math.cos(a0) * rIn),
                v3(Math.sin(a0) * rIn, y1, Math.cos(a0) * rIn),
                v3(Math.sin(a1) * rIn, y1, Math.cos(a1) * rIn),
                v3(Math.sin(a1) * rIn, y0, Math.cos(a1) * rIn)
            ], cDark, ghost);
            /* Coronas superior e inferior. */
            addFace(faces, partId, [
                v3(Math.sin(a0) * rOut, y1, Math.cos(a0) * rOut),
                v3(Math.sin(a1) * rOut, y1, Math.cos(a1) * rOut),
                v3(Math.sin(a1) * rIn, y1, Math.cos(a1) * rIn),
                v3(Math.sin(a0) * rIn, y1, Math.cos(a0) * rIn)
            ], cTop, ghost);
            addFace(faces, partId, [
                v3(Math.sin(a0) * rOut, y0, Math.cos(a0) * rOut),
                v3(Math.sin(a0) * rIn, y0, Math.cos(a0) * rIn),
                v3(Math.sin(a1) * rIn, y0, Math.cos(a1) * rIn),
                v3(Math.sin(a1) * rOut, y0, Math.cos(a1) * rOut)
            ], cDark, ghost);
        }
    }

    /* Caja orientada alrededor del eje Y (rotY en radianes). */
    function addBox(faces, partId, cx, cy, cz, w, h, d, rotY, color, ghost) {
        var hw = w / 2, hh = h / 2, hd = d / 2;
        var c = Math.cos(rotY), s = Math.sin(rotY);
        function P(x, y, z) {
            return v3(cx + x * c + z * s, cy + y, cz - x * s + z * c);
        }
        var v = [
            P(-hw, -hh, -hd), P(hw, -hh, -hd), P(hw, hh, -hd), P(-hw, hh, -hd),
            P(-hw, -hh, hd), P(hw, -hh, hd), P(hw, hh, hd), P(-hw, hh, hd)
        ];
        var quads = [
            [0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1],
            [2, 6, 7, 3], [1, 5, 6, 2], [0, 3, 7, 4]
        ];
        quads.forEach(function (q) {
            addFace(faces, partId, [v[q[0]], v[q[1]], v[q[2]], v[q[3]]], color, ghost);
        });
    }

    /* ---------- Geometría del motor (mm, eje Y vertical) ---------- */
    function buildFaces() {
        var faces = [];
        var i, a;

        /* 1 · Carcasa exterior (fantasma): tubo Ø108 con 8 ranuras de ventilación. */
        addTube(faces, 'carcasa', 54, 51, -16, 30, 28,
            [74, 74, 82], [104, 104, 114], [40, 40, 46], true);
        for (i = 0; i < 8; i++) {
            a = (i / 8) * Math.PI * 2 + Math.PI / 8;
            addBox(faces, 'carcasa',
                Math.sin(a) * 52.6, 5, Math.cos(a) * 52.6,
                7, 26, 2.5, a, [28, 28, 34], true);
        }

        /* 2 · Rotor: perfil escalonado Ø95 / Ø84 / Ø82 / Ø75, altura 35 mm. */
        addCyl(faces, 'rotor', 47.5, -12, -4, 28, [122, 128, 138], [168, 175, 186], [70, 74, 82], false);
        addCyl(faces, 'rotor', 42, -4, 8, 28, [112, 118, 128], [158, 165, 176], [70, 74, 82], false);
        addCyl(faces, 'rotor', 41, 8, 16, 28, [112, 118, 128], [158, 165, 176], [70, 74, 82], false);
        addCyl(faces, 'rotor', 37.5, 16, 23, 28, [102, 108, 118], [150, 157, 168], [70, 74, 82], false);

        /* 3 · Bobinas de cobre: 12 devanados, uno por diente. */
        for (i = 0; i < 12; i++) {
            a = (i / 12) * Math.PI * 2;
            addBox(faces, 'bobinas',
                Math.sin(a) * 37.5, 0, Math.cos(a) * 37.5,
                6.5, 20, 7.5, a, [176, 116, 52], false);
        }

        /* 4 · Estator: núcleo Ø67 con ánima Ø22 + 12 dientes (ancho 5 mm) hasta Ø77. */
        addTube(faces, 'estator', 33.5, 11, -12, 12, 28,
            [63, 68, 75], [96, 102, 112], [30, 32, 38], false);
        for (i = 0; i < 12; i++) {
            a = (i / 12) * Math.PI * 2;
            addBox(faces, 'estator',
                Math.sin(a) * 36, 0, Math.cos(a) * 36,
                5, 24, 5, a, [84, 90, 100], false);
        }

        /* 5 · Rodamiento 608: tubo Ø22 / Ø8, ancho 7 mm. */
        addTube(faces, 'rodamiento', 11, 4, -15, -8, 20,
            [90, 96, 106], [140, 147, 158], [45, 48, 55], false);

        /* 6 · Eje / flecha: Ø8, de la base al rotor. */
        addCyl(faces, 'eje', 4, -42, 23, 16, [110, 116, 126], [160, 167, 178], [60, 64, 72], false);

        return faces;
    }

    var FACES = buildFaces();

    var PART_BY_ID = {};
    PARTS.forEach(function (p) { PART_BY_ID[p.id] = p; });

    /* Puntos de anclaje de las etiquetas (espacio del modelo). */
    var ANCHORS = {
        carcasa: [Math.sin(0.7) * 54, 26, Math.cos(0.7) * 54],
        rotor: [Math.sin(2.4) * 47.5, 18, Math.cos(2.4) * 47.5],
        bobinas: [Math.sin(-0.9) * 41, 2, Math.cos(-0.9) * 41],
        estator: [Math.sin(0.9) * 38.5, -8, Math.cos(0.9) * 38.5],
        rodamiento: [Math.sin(2.4) * 11, -12, Math.cos(2.4) * 11],
        eje: [0, -42, 0]
    };

    var LIGHT = norm([0.45, 0.8, 0.5]);

    /* ---------- Visor ---------- */
    function Viewer(mount) {
        this.mount = mount;
        this.variant = mount.getAttribute('data-variant') || 'full';
        this.yaw = -0.55;
        this.tilt = 0.42;
        this.zoom = 1;
        this.explode = 0.65;
        this.solo = null;
        this.auto = true;
        this.dragging = false;
        this.lastX = 0;
        this.lastY = 0;
        this.lastInteract = 0;
        this.animTo = null;
        this.dirty = true;
        this.raf = 0;
        this.buildDom();
        this.bind();
        this.resize();
        this.loop();
    }

    Viewer.prototype.buildDom = function () {
        var self = this;
        var m = this.mount;
        m.textContent = '';

        var head = document.createElement('div');
        head.className = 'exb__head';
        var ht = document.createElement('h3');
        ht.className = 'exb__title';
        ht.textContent = 'Despiece técnico 3D · Conjunto electromecánico';
        var hs = document.createElement('p');
        hs.className = 'exb__sub';
        hs.textContent = 'Rotor Ø95.00 mm · Estator 12 ranuras Ø77.00 mm · SolidWorks · Planos A1';
        head.appendChild(ht);
        head.appendChild(hs);

        var stage = document.createElement('div');
        stage.className = 'exb__stage';
        var canvas = document.createElement('canvas');
        canvas.className = 'exb__canvas';
        canvas.setAttribute('tabindex', '0');
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', 'Vista explotada interactiva del motor BLDC: arrastra para girar, usa el deslizador para explotar o ensamblar');
        stage.appendChild(canvas);
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');

        var hint = document.createElement('p');
        hint.className = 'exb__hint';
        hint.textContent = 'Arrastra para girar · Rueda o botones para zoom · Toca una pieza en la lista para aislarla';
        stage.appendChild(hint);

        var controls = document.createElement('div');
        controls.className = 'exb__controls';

        var sliderWrap = document.createElement('label');
        sliderWrap.className = 'exb__slider-wrap';
        var sliderLabel = document.createElement('span');
        sliderLabel.className = 'exb__slider-label';
        sliderLabel.textContent = 'Explosión';
        var slider = document.createElement('input');
        slider.type = 'range';
        slider.min = '0';
        slider.max = '100';
        slider.value = String(Math.round(this.explode * 100));
        slider.className = 'exb__slider';
        slider.setAttribute('aria-label', 'Nivel de explosión del ensamble');
        var sliderVal = document.createElement('output');
        sliderVal.className = 'exb__slider-val';
        sliderVal.textContent = slider.value + '%';
        sliderWrap.appendChild(sliderLabel);
        sliderWrap.appendChild(slider);
        sliderWrap.appendChild(sliderVal);
        controls.appendChild(sliderWrap);
        this.slider = slider;
        this.sliderVal = sliderVal;

        function btn(text, cls, title) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'exb__btn ' + cls;
            b.textContent = text;
            if (title) b.title = title;
            controls.appendChild(b);
            return b;
        }
        this.btnAssemble = btn('Ensamblar', 'exb__btn--ghost', 'Volver al ensamble completo');
        this.btnExplode = btn('Explotar', 'exb__btn--gold', 'Separar todas las piezas');
        this.btnRotate = btn('⟳ Girar: sí', 'exb__btn--ghost', 'Activar o pausar la rotación automática');
        this.btnZoomOut = btn('−', 'exb__btn--zoom', 'Alejar');
        this.btnZoomIn = btn('+', 'exb__btn--zoom', 'Acercar');
        this.btnReset = btn('Restablecer', 'exb__btn--ghost', 'Restablecer vista, zoom y explosión');

        var body = document.createElement('div');
        body.className = 'exb__body';

        var partsTitle = document.createElement('h4');
        partsTitle.className = 'exb__parts-title';
        partsTitle.textContent = 'Lista de partes · Toca para aislar';
        var list = document.createElement('ol');
        list.className = 'exb__parts';
        this.partItems = {};
        PARTS.forEach(function (p) {
            var li = document.createElement('li');
            li.className = 'exb__part';
            li.setAttribute('data-part', p.id);
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'exb__part-btn';
            b.setAttribute('aria-pressed', 'false');
            var num = document.createElement('span');
            num.className = 'exb__part-num';
            num.textContent = String(p.num);
            var tx = document.createElement('span');
            tx.className = 'exb__part-text';
            var nm = document.createElement('strong');
            nm.textContent = p.name;
            var dm = document.createElement('span');
            dm.className = 'exb__part-dims';
            dm.textContent = p.dims;
            tx.appendChild(nm);
            tx.appendChild(dm);
            b.appendChild(num);
            b.appendChild(tx);
            li.appendChild(b);
            list.appendChild(li);
            self.partItems[p.id] = li;
            b.addEventListener('click', function () { self.toggleSolo(p.id); });
        });

        var dataBox = document.createElement('aside');
        dataBox.className = 'exb__data';
        var dataTitle = document.createElement('h4');
        dataTitle.className = 'exb__data-title';
        dataTitle.textContent = 'Datos del diseño';
        dataBox.appendChild(dataTitle);
        var dl = document.createElement('dl');
        dl.className = 'exb__data-list';
        TECH_DATA.forEach(function (d) {
            var dt = document.createElement('dt');
            dt.textContent = d.k;
            var dd = document.createElement('dd');
            dd.textContent = d.v;
            dl.appendChild(dt);
            dl.appendChild(dd);
        });
        dataBox.appendChild(dl);
        var note = document.createElement('p');
        note.className = 'exb__note';
        note.textContent = 'Modelo interactivo a escala basado en cotas reales de los planos de fabricación A1 en SolidWorks.';
        dataBox.appendChild(note);
        var link;
        if (this.variant === 'compact') {
            link = document.createElement('a');
            link.className = 'exb__link';
            link.href = 'portafolio.html?proyecto=diseno&vista=explotada';
            link.textContent = 'Abrir vista completa y planos en Portafolio →';
        } else if (this.variant === 'modal') {
            link = document.createElement('button');
            link.type = 'button';
            link.className = 'exb__link';
            link.textContent = 'Explorar planos A1 y evidencias CAD →';
            link.setAttribute('data-lb-switch', 'gallery');
        } else {
            /* Botón (no enlace): abre la galería del proyecto sin navegar. */
            link = document.createElement('button');
            link.type = 'button';
            link.className = 'exb__link';
            link.textContent = 'Explorar planos A1 y evidencias CAD →';
            link.setAttribute('data-open-proj', 'diseno');
        }
        dataBox.appendChild(link);

        body.appendChild(partsTitle);
        body.appendChild(list);
        body.appendChild(dataBox);

        m.appendChild(head);
        m.appendChild(stage);
        m.appendChild(controls);
        m.appendChild(body);
    };

    Viewer.prototype.projectPoint = function (pt, partId, explodeF) {
        var p = PART_BY_ID[partId];
        var y = pt[1] + (p ? p.explode * explodeF : 0);
        var cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
        var x1 = pt[0] * cy + pt[2] * sy;
        var z1 = -pt[0] * sy + pt[2] * cy;
        var cp = Math.cos(this.tilt), sp = Math.sin(this.tilt);
        var y2 = y * cp - z1 * sp;
        var z2 = y * sp + z1 * cp;
        return {
            x: this.cx + x1 * this.scale,
            y: this.cy - (y2 - 9) * this.scale,
            z: z2
        };
    };

    Viewer.prototype.resize = function () {
        var stage = this.canvas.parentNode;
        var w = stage.clientWidth;
        if (!w) return;
        var isSmall = global.innerWidth && global.innerWidth < 640;
        var h;
        if (this.variant === 'modal') {
            var vh = global.innerHeight || 800;
            var isDesktop = !global.innerWidth || global.innerWidth >= 960;
            if (isSmall) {
                h = 290;
            } else if (isDesktop) {
                h = Math.max(380, Math.min(540, Math.round(vh * 0.58)));
            } else {
                h = Math.max(320, Math.min(440, Math.round(vh * 0.48)));
            }
        } else if (this.variant === 'compact') {
            h = isSmall ? 300 : 340;
        } else {
            h = isSmall ? 320 : 440;
        }
        var dpr = Math.min(global.devicePixelRatio || 1, 2);
        this.canvas.style.height = h + 'px';
        this.canvas.width = Math.round(w * dpr);
        this.canvas.height = Math.round(h * dpr);
        this.cw = w;
        this.ch = h;
        this.dpr = dpr;
        this.cx = w / 2;
        this.cy = h / 2;
        this.scale = Math.min(w / 185, h / 275) * this.zoom;
        this.dirty = true;
    };

    Viewer.prototype.render = function () {
        var ctx = this.ctx;
        if (!ctx) return;
        var dpr = this.dpr || 1;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, this.cw, this.ch);

        /* Fondo: rejilla técnica tenue. */
        ctx.strokeStyle = 'rgba(255,255,255,0.05)';
        ctx.lineWidth = 1;
        var gx;
        for (gx = 0; gx <= this.cw; gx += 44) {
            ctx.beginPath();
            ctx.moveTo(gx + 0.5, 0);
            ctx.lineTo(gx + 0.5, this.ch);
            ctx.stroke();
        }
        var gy;
        for (gy = 0; gy <= this.ch; gy += 44) {
            ctx.beginPath();
            ctx.moveTo(0, gy + 0.5);
            ctx.lineTo(this.cw, gy + 0.5);
            ctx.stroke();
        }

        var ef = this.explode;
        var self = this;
        var drawn = [];

        FACES.forEach(function (f) {
            var p = PART_BY_ID[f.part];
            var off = p.explode * ef;
            var pts = f.pts.map(function (pt) {
                var y = pt[1] + off;
                var cy = Math.cos(self.yaw), sy = Math.sin(self.yaw);
                var x1 = pt[0] * cy + pt[2] * sy;
                var z1 = -pt[0] * sy + pt[2] * cy;
                var cp = Math.cos(self.tilt), sp = Math.sin(self.tilt);
                var y2 = y * cp - z1 * sp;
                var z2 = y * sp + z1 * cp;
                return { x: self.cx + x1 * self.scale, y: self.cy - (y2 - 9) * self.scale, z: z2, my: y };
            });
            var zAvg = pts.reduce(function (a, q) { return a + q.z; }, 0) / pts.length;
            var n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
            var light = 0.88 + 0.32 * Math.max(0, dot(n, LIGHT));
            drawn.push({ part: f.part, pts: pts, color: f.color, ghost: f.ghost, z: zAvg, light: light });
        });

        drawn.sort(function (a, b) { return a.z - b.z; });

        function drawFace(d, alpha) {
            var ctx2 = self.ctx;
            ctx2.globalAlpha = alpha;
            ctx2.beginPath();
            ctx2.moveTo(d.pts[0].x, d.pts[0].y);
            for (var i = 1; i < d.pts.length; i++) ctx2.lineTo(d.pts[i].x, d.pts[i].y);
            ctx2.closePath();
            ctx2.fillStyle = shade(d.color, d.light);
            ctx2.fill();
            if (!d.ghost) {
                ctx2.strokeStyle = 'rgba(255,255,255,0.45)';
                ctx2.lineWidth = 1;
                ctx2.stroke();
            } else {
                ctx2.strokeStyle = 'rgba(255,255,255,0.28)';
                ctx2.lineWidth = 1;
                ctx2.stroke();
            }
            ctx2.globalAlpha = 1;
        }

        /* Caras opacas primero (de atrás hacia adelante), carcasa fantasma al final. */
        drawn.forEach(function (d) {
            if (d.ghost) return;
            var alpha = 1;
            if (self.solo && d.part !== self.solo) alpha = 0.10;
            drawFace(d, alpha);
        });
        drawn.forEach(function (d) {
            if (!d.ghost) return;
            var alpha = 0.55;
            if (self.solo && d.part !== self.solo) alpha = 0.06;
            drawFace(d, alpha);
        });

        /* Etiquetas numeradas con líneas de llamada. */
        PARTS.forEach(function (p) {
            if (self.solo && p.id !== self.solo) return;
            var a = self.projectPoint(ANCHORS[p.id], p.id, ef);
            var dx = a.x - self.cx, dy = a.y - self.cy;
            var len = Math.sqrt(dx * dx + dy * dy) || 1;
            var ux = dx / len, uy = dy / len;
            var bx = a.x + ux * 34, by = a.y + uy * 34;
            bx = Math.max(18, Math.min(self.cw - 18, bx));
            by = Math.max(18, Math.min(self.ch - 38, by));
            ctx.strokeStyle = 'rgba(212,175,55,0.85)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(bx, by);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(a.x, a.y, 2.5, 0, Math.PI * 2);
            ctx.fillStyle = '#D4AF37';
            ctx.fill();
            ctx.beginPath();
            ctx.arc(bx, by, 11, 0, Math.PI * 2);
            ctx.fillStyle = '#D4AF37';
            ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.45)';
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.fillStyle = '#111111';
            ctx.font = 'bold 11px Inter, system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(p.num), bx, by + 0.5);
        });

        this.dirty = false;
    };

    Viewer.prototype.loop = function () {
        var self = this;
        function frame(ts) {
            if (self.canvas.offsetParent === null) {
                self.raf = global.requestAnimationFrame(frame);
                return;
            }
            var now = Date.now();
            if (self.animTo !== null) {
                var diff = self.animTo - self.explode;
                self.explode += diff * 0.18;
                if (Math.abs(diff) < 0.002) {
                    self.explode = self.animTo;
                    self.animTo = null;
                }
                self.syncSlider();
                self.dirty = true;
            }
            if (self.auto && !self.dragging && now - self.lastInteract > 2500) {
                self.yaw += 0.0035;
                self.dirty = true;
            }
            if (self.dirty) self.render();
            self.raf = global.requestAnimationFrame(frame);
        }
        this.raf = global.requestAnimationFrame(frame);
    };

    Viewer.prototype.syncSlider = function () {
        var v = Math.round(this.explode * 100);
        if (this.slider && this.slider.value !== String(v)) this.slider.value = String(v);
        if (this.sliderVal) this.sliderVal.textContent = v + '%';
    };

    Viewer.prototype.toggleSolo = function (id) {
        this.solo = (this.solo === id) ? null : id;
        var self = this;
        Object.keys(this.partItems).forEach(function (key) {
            var li = self.partItems[key];
            var on = self.solo === key;
            li.classList.toggle('is-solo', on);
            var b = li.querySelector('button');
            if (b) b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        this.dirty = true;
    };

    Viewer.prototype.bind = function () {
        var self = this;
        var canvas = this.canvas;

        this.slider.addEventListener('input', function () {
            self.animTo = null;
            self.explode = parseInt(self.slider.value, 10) / 100;
            self.syncSlider();
            self.dirty = true;
            self.lastInteract = Date.now();
        });

        this.btnAssemble.addEventListener('click', function () {
            self.animTo = 0;
            self.lastInteract = Date.now();
        });
        this.btnExplode.addEventListener('click', function () {
            self.animTo = 1;
            self.lastInteract = Date.now();
        });
        this.btnRotate.addEventListener('click', function () {
            self.auto = !self.auto;
            self.btnRotate.textContent = self.auto ? '⟳ Girar: sí' : '⟳ Girar: no';
            self.lastInteract = Date.now();
        });
        this.btnZoomIn.addEventListener('click', function () {
            self.zoom = Math.min(2.2, self.zoom + 0.2);
            self.resize();
            self.lastInteract = Date.now();
        });
        this.btnZoomOut.addEventListener('click', function () {
            self.zoom = Math.max(0.6, self.zoom - 0.2);
            self.resize();
            self.lastInteract = Date.now();
        });
        this.btnReset.addEventListener('click', function () {
            self.yaw = -0.55;
            self.tilt = 0.42;
            self.zoom = 1;
            self.animTo = 0.65;
            self.solo = null;
            Object.keys(self.partItems).forEach(function (key) {
                var li = self.partItems[key];
                li.classList.remove('is-solo');
                var b = li.querySelector('button');
                if (b) b.setAttribute('aria-pressed', 'false');
            });
            self.resize();
            self.lastInteract = Date.now();
        });

        canvas.addEventListener('pointerdown', function (e) {
            self.dragging = true;
            self.lastX = e.clientX;
            self.lastY = e.clientY;
            canvas.setPointerCapture(e.pointerId);
            self.lastInteract = Date.now();
        });
        canvas.addEventListener('pointermove', function (e) {
            if (!self.dragging) return;
            var dx = e.clientX - self.lastX;
            var dy = e.clientY - self.lastY;
            self.lastX = e.clientX;
            self.lastY = e.clientY;
            self.yaw += dx * 0.008;
            self.tilt = Math.max(0.15, Math.min(1.1, self.tilt + dy * 0.004));
            self.dirty = true;
            self.lastInteract = Date.now();
        });
        function endDrag() {
            self.dragging = false;
            self.lastInteract = Date.now();
        }
        canvas.addEventListener('pointerup', endDrag);
        canvas.addEventListener('pointercancel', endDrag);

        canvas.addEventListener('wheel', function (e) {
            e.preventDefault();
            self.zoom = Math.max(0.6, Math.min(2.2, self.zoom * (e.deltaY < 0 ? 1.08 : 0.92)));
            self.resize();
            self.lastInteract = Date.now();
        }, { passive: false });

        canvas.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowLeft') { self.yaw -= 0.12; self.dirty = true; e.preventDefault(); }
            if (e.key === 'ArrowRight') { self.yaw += 0.12; self.dirty = true; e.preventDefault(); }
            if (e.key === 'ArrowUp') {
                self.animTo = null;
                self.explode = Math.min(1, self.explode + 0.1);
                self.syncSlider();
                self.dirty = true;
                e.preventDefault();
            }
            if (e.key === 'ArrowDown') {
                self.animTo = null;
                self.explode = Math.max(0, self.explode - 0.1);
                self.syncSlider();
                self.dirty = true;
                e.preventDefault();
            }
            self.lastInteract = Date.now();
        });

        if (global.ResizeObserver) {
            var ro = new global.ResizeObserver(function () { self.resize(); });
            ro.observe(canvas.parentNode);
        } else if (global.addEventListener) {
            global.addEventListener('resize', function () { self.resize(); });
        }
    };

    function init() {
        var mounts = document.querySelectorAll('[data-exploded-bldc]');
        if (!mounts || !mounts.length) return;
        Array.prototype.forEach.call(mounts, function (mount) {
            if (mount.getAttribute('data-exb-ready')) return;
            mount.setAttribute('data-exb-ready', '1');
            try {
                mount._exbViewer = new Viewer(mount);
            } catch (err) {
                mount.textContent = 'La vista explotada no pudo cargarse en este navegador. Consulta los planos y evidencias técnicas en la galería del proyecto.';
            }
        });
    }

    function resize(target) {
        var mounts = target ? [target] : document.querySelectorAll('[data-exploded-bldc]');
        Array.prototype.forEach.call(mounts, function (mount) {
            if (mount && mount._exbViewer) {
                mount._exbViewer.resize();
            }
        });
    }

    VyE.modules = VyE.modules || {};
    VyE.modules.explodedBldc = { init: init, resize: resize };
})(window);
