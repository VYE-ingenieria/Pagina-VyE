/* ================================================================
   VyE INGENIERÍA — MÓDULO PORTAFOLIO & LIGHTBOX
   ================================================================ */
(function (global) {
    'use strict';

    const VyE = (global.VyE = global.VyE || {});
    const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/;

    function isHttpOrigin() {
        return Boolean(
            global.location &&
            (global.location.protocol === 'http:' || global.location.protocol === 'https:')
        );
    }

    /** Construye el reproductor YouTube sin cookies, silenciado al iniciar y bloqueado contra salidas externas. */
    function createSandboxedYouTubeIframe(videoId, title, autoPlay) {
        if (!YOUTUBE_ID_RE.test(videoId || '')) return null;

        const params = [
            'autoplay=' + (autoPlay ? '1' : '0'),
            'mute=1',
            'controls=1',
            'rel=0',
            'iv_load_policy=3',
            'playsinline=1',
            'fs=0'
        ];

        const iframe = document.createElement('iframe');
        iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId) + '?' + params.join('&');
        iframe.title = title || 'Demostración técnica en video VyE Ingeniería';
        iframe.loading = 'lazy';
        iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
        // Sin allow-popups ni allow-top-navigation para impedir enlaces salientes hacia el canal externo.
        iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
        return iframe;
    }

    function mountYouTubePlayer(container, options) {
        if (!container || !options) return;
        container.textContent = '';

        if (!isHttpOrigin()) {
            const note = document.createElement('div');
            note.className = 'video-fallback';
            const heading = document.createElement('strong');
            heading.textContent = 'Reproducción disponible vía servidor HTTP/HTTPS';
            const copy = document.createElement('p');
            copy.textContent = 'Abre el sitio desde un servidor local (por ejemplo http://localhost:8000) o producción para cargar el video embebido de forma segura.';
            note.appendChild(heading);
            note.appendChild(copy);
            container.appendChild(note);
            return;
        }

        const iframe = createSandboxedYouTubeIframe(options.videoId, options.title, options.autoPlay !== false);
        if (iframe) {
            container.appendChild(iframe);
        }
    }

    function bindVideoFacades() {
        const facades = document.querySelectorAll('[data-yt-facade]');
        facades.forEach(function (btn) {
            btn.addEventListener('click', function () {
                const videoId = btn.getAttribute('data-yt-facade');
                const stage = btn.closest('.video-stage');
                if (!stage || !videoId) return;
                stage.classList.add('is-playing');
                mountYouTubePlayer(stage, {
                    videoId: videoId,
                    title: btn.getAttribute('data-yt-title') || 'Video demostrativo VyE Ingeniería',
                    autoPlay: true
                });
            });
        });
    }

    function init() {
        const thumbsBox = document.getElementById('featThumbs');
        const lb = document.getElementById('lb');
        const hasFacades = document.querySelector('[data-yt-facade]');
        if (!thumbsBox && !lb && !hasFacades) return;

        bindVideoFacades();

        let projects = VyE.data.PORTFOLIO_FALLBACK;
        let lbProj = null;
        let lbKey = null;
        let lbIdx = 0;
        let lbActiveTab = 'gallery';
        let lastFocus = null;
        let featCur = 1;
        let deepLinkHandled = false;

        const featImg = document.getElementById('featImg');
        const featTitle = document.getElementById('featTitle');
        const featDesc = document.getElementById('featDesc');
        const btnFeatViewAll = document.getElementById('btnFeatViewAll');

        const lbImg = document.getElementById('lbImg');
        const lbVideoWrap = document.getElementById('lbVideoWrap');
        const lbTitle = document.getElementById('lbTitle');
        const lbCat = document.getElementById('lbCat');
        const lbCapT = document.getElementById('lbCapT');
        const lbCapD = document.getElementById('lbCapD');
        const lbCount = document.getElementById('lbCount');
        const lbTabs = document.getElementById('lbTabs');
        const lbTabExploded = document.getElementById('lbTabExploded');
        const lbTabGallery = document.getElementById('lbTabGallery');
        const lbTabGalleryCount = document.getElementById('lbTabGalleryCount');
        const lbStage = document.getElementById('lbStage');
        const lbExplodedPanel = document.getElementById('lbExplodedPanel');
        const lbExplodedViewer = document.getElementById('lbExplodedViewer');
        const lbClose = document.getElementById('lbClose');
        const lbPrev = document.getElementById('lbPrev');
        const lbNext = document.getElementById('lbNext');

        function clearLbVideo() {
            if (!lbVideoWrap) return;
            lbVideoWrap.textContent = '';
            lbVideoWrap.hidden = true;
        }

        /* Zonas de facturación a tapar en las capturas de Nissan
           (porcentajes sobre la imagen 1366×649). Fallback visual:
           el blur irreversible en el PNG está pendiente porque el
           conector GitHub no permite subir archivos binarios. */
        var BLUR_ZONES = {
            'nissan_1.png': [
                [72.1, 24.3, 8.1, 8.3],
                [85.9, 48.4, 5.0, 24.3],
                [82.0, 94.0, 12.4, 5.5],
                [25.8, 8.0, 14.8, 6.5]
            ],
            'nissan_3.png': [
                [58.4, 60.7, 6.3, 4.0],
                [84.8, 60.4, 7.6, 4.0]
            ]
        };
        var lbBlurLayer = document.getElementById('lbBlurLayer');

        function renderBlur() {
            if (!lbBlurLayer || !lbImg) return;
            lbBlurLayer.textContent = '';
            if (!lbProj || !lbProj.shots || !lbProj.shots[lbIdx]) return;
            var src = lbProj.shots[lbIdx].src || '';
            var key = null;
            if (src.indexOf('nissan_1.png') !== -1) key = 'nissan_1.png';
            if (src.indexOf('nissan_3.png') !== -1) key = 'nissan_3.png';
            if (!key) return;

            function place() {
                if (!lbProj || !lbProj.shots || !lbProj.shots[lbIdx]) return;
                var cur = lbProj.shots[lbIdx].src || '';
                var curKey = null;
                if (cur.indexOf('nissan_1.png') !== -1) curKey = 'nissan_1.png';
                if (cur.indexOf('nissan_3.png') !== -1) curKey = 'nissan_3.png';
                if (!curKey) return;
                var iw = lbImg.naturalWidth || 1366;
                var ih = lbImg.naturalHeight || 649;
                var elW = lbImg.clientWidth;
                var elH = lbImg.clientHeight;
                if (!elW || !elH) return;
                var scale = Math.min(elW / iw, elH / ih);
                var dw = iw * scale;
                var dh = ih * scale;
                var ox = lbImg.offsetLeft + (elW - dw) / 2;
                var oy = lbImg.offsetTop + (elH - dh) / 2;
                lbBlurLayer.textContent = '';
                BLUR_ZONES[curKey].forEach(function (z) {
                    var chip = document.createElement('div');
                    chip.className = 'lb-blur-chip';
                    chip.style.left = (ox + dw * z[0] / 100) + 'px';
                    chip.style.top = (oy + dh * z[1] / 100) + 'px';
                    chip.style.width = (dw * z[2] / 100) + 'px';
                    chip.style.height = (dh * z[3] / 100) + 'px';
                    lbBlurLayer.appendChild(chip);
                });
            }

            if (lbImg.complete && lbImg.naturalWidth) {
                place();
            } else {
                lbImg.addEventListener('load', place, { once: true });
            }
        }

        function renderLb() {
            if (!lbProj || !lbProj.shots || !lbProj.shots[lbIdx]) return;
            const s = lbProj.shots[lbIdx];
            if (s.youtubeId && lbVideoWrap) {
                if (lbImg) lbImg.hidden = true;
                lbVideoWrap.hidden = false;
                mountYouTubePlayer(lbVideoWrap, {
                    videoId: s.youtubeId,
                    title: s.t + ' — ' + lbProj.title,
                    autoPlay: true
                });
            } else {
                clearLbVideo();
                if (lbImg) {
                    lbImg.hidden = false;
                    lbImg.src = s.src;
                    lbImg.alt = s.t + ' — ' + lbProj.title;
                }
            }
            if (lbCapT) lbCapT.textContent = s.t;
            if (lbCapD) lbCapD.textContent = s.d;
            if (lbCount) lbCount.textContent = (lbIdx + 1) + ' / ' + lbProj.shots.length;
            renderBlur();
        }

        function hasExplodedView(key, proj) {
            return Boolean((proj && proj.hasExplodedView) || key === 'diseno');
        }

        function setLbTab(tab) {
            const canExplode = Boolean(hasExplodedView(lbKey, lbProj) && lbExplodedPanel);
            const nextTab = (tab === 'exploded' && canExplode) ? 'exploded' : 'gallery';
            const isExploded = nextTab === 'exploded';
            lbActiveTab = nextTab;

            if (lbTabs) lbTabs.hidden = !canExplode;
            if (lbTabExploded) {
                lbTabExploded.classList.toggle('is-active', isExploded);
                lbTabExploded.setAttribute('aria-selected', isExploded ? 'true' : 'false');
            }
            if (lbTabGallery) {
                lbTabGallery.classList.toggle('is-active', !isExploded);
                lbTabGallery.setAttribute('aria-selected', !isExploded ? 'true' : 'false');
            }
            if (lb) lb.classList.toggle('lb--exploded', isExploded);
            if (lbStage) lbStage.hidden = isExploded;
            if (lbCount) lbCount.hidden = isExploded;
            if (lbExplodedPanel) lbExplodedPanel.hidden = !isExploded;

            if (isExploded) {
                clearLbVideo();
                if (lbBlurLayer) lbBlurLayer.textContent = '';
                if (VyE.modules && VyE.modules.explodedBldc) {
                    if (typeof VyE.modules.explodedBldc.init === 'function') {
                        VyE.modules.explodedBldc.init();
                    }
                    if (typeof VyE.modules.explodedBldc.resize === 'function') {
                        global.requestAnimationFrame(function () {
                            VyE.modules.explodedBldc.resize(lbExplodedViewer);
                        });
                    }
                }
            } else {
                renderLb();
            }
        }

        function openLb(key, idx, options) {
            if (!projects[key]) return;
            lbProj = projects[key];
            lbKey = key;
            lbIdx = idx || 0;
            lastFocus = document.activeElement;

            if (lbTitle) lbTitle.textContent = lbProj.title;
            if (lbCat) lbCat.textContent = lbProj.cat;
            if (lbTabGalleryCount && lbProj.shots) {
                lbTabGalleryCount.textContent = String(lbProj.shots.length);
            }

            if (lb) {
                lb.classList.add('open');
                document.body.style.overflow = 'hidden';
            }

            const wantExploded = hasExplodedView(key, lbProj) &&
                (!options || options.tab !== 'gallery') &&
                !(typeof idx === 'number' && idx > 0);
            setLbTab(wantExploded ? 'exploded' : 'gallery');

            if (lbClose) lbClose.focus();
        }

        function closeLb() {
            clearLbVideo();
            if (lbBlurLayer) lbBlurLayer.textContent = '';
            lbActiveTab = 'gallery';
            if (lbExplodedPanel) lbExplodedPanel.hidden = true;
            if (lbStage) lbStage.hidden = false;
            if (lbCount) lbCount.hidden = false;
            if (lb) {
                lb.classList.remove('open', 'lb--exploded');
                document.body.style.overflow = '';
            }
            if (lastFocus && typeof lastFocus.focus === 'function') {
                lastFocus.focus();
            }
        }

        function step(direction) {
            if (!lbProj || !lbProj.shots.length) return;
            lbIdx = (lbIdx + direction + lbProj.shots.length) % lbProj.shots.length;
            renderLb();
        }

        function setupFeatured(data) {
            projects = data;
            if (lb && lb.classList.contains('open') && lbKey && projects[lbKey]) {
                lbProj = projects[lbKey];
                if (lbTabGalleryCount && lbProj.shots) {
                    lbTabGalleryCount.textContent = String(lbProj.shots.length);
                }
            }
            if (!thumbsBox || !projects.nissan || !projects.nissan.shots) return;

            const nissanShots = projects.nissan.shots;
            const savedShot = VyE.cookies ? parseInt(VyE.cookies.getPreference('vye_pref_feat_shot') || '', 10) : NaN;
            if (!isNaN(savedShot) && savedShot >= 0 && savedShot < nissanShots.length) {
                featCur = savedShot;
            }

            function setFeat(i) {
                featCur = i;
                const s = nissanShots[i];
                if (featImg) {
                    featImg.src = s.src;
                    featImg.alt = s.t + ' — ERP Nissan Universidad';
                }
                if (featTitle) featTitle.textContent = s.t;
                if (featDesc) featDesc.textContent = s.d;

                Array.prototype.slice.call(thumbsBox.children).forEach(function (b, j) {
                    b.classList.toggle('on', j === i);
                });

                if (VyE.cookies) {
                    VyE.cookies.setPreference('vye_pref_feat_shot', String(i), 90);
                }
            }

            thumbsBox.textContent = '';
            nissanShots.forEach(function (s, i) {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.setAttribute('role', 'tab');
                btn.setAttribute('aria-label', s.t);
                if (i === featCur) btn.className = 'on';

                const im = document.createElement('img');
                im.src = s.src;
                im.alt = s.t;
                im.loading = 'lazy';
                btn.appendChild(im);
                btn.addEventListener('click', function () {
                    setFeat(i);
                });
                thumbsBox.appendChild(btn);
            });

            setFeat(featCur);
        }

        if (featImg) {
            featImg.addEventListener('click', function () {
                openLb('nissan', featCur);
            });
        }

        if (btnFeatViewAll) {
            btnFeatViewAll.addEventListener('click', function () {
                openLb('nissan', featCur);
            });
        }

        document.querySelectorAll('[data-proj]').forEach(function (card) {
            card.addEventListener('click', function () {
                openLb(card.getAttribute('data-proj'), 0);
            });
            card.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openLb(card.getAttribute('data-proj'), 0);
                }
            });
        });

        document.addEventListener('click', function (e) {
            const openBtn = e.target && e.target.closest ? e.target.closest('[data-open-proj]') : null;
            if (openBtn) {
                openLb(openBtn.getAttribute('data-open-proj'), 0, {
                    tab: openBtn.getAttribute('data-open-tab') || undefined
                });
                return;
            }
            const tabBtn = e.target && e.target.closest ? e.target.closest('[data-lb-tab]') : null;
            if (tabBtn && lb && lb.classList.contains('open')) {
                setLbTab(tabBtn.getAttribute('data-lb-tab'));
                return;
            }
            const switchBtn = e.target && e.target.closest ? e.target.closest('[data-lb-switch]') : null;
            if (switchBtn && lb && lb.classList.contains('open')) {
                setLbTab(switchBtn.getAttribute('data-lb-switch'));
            }
        });

        if (lbClose) lbClose.addEventListener('click', closeLb);
        if (global.addEventListener) {
            global.addEventListener('resize', function () {
                if (!lb || !lb.classList.contains('open')) return;
                if (lbActiveTab === 'gallery') {
                    renderBlur();
                } else if (VyE.modules && VyE.modules.explodedBldc && VyE.modules.explodedBldc.resize) {
                    VyE.modules.explodedBldc.resize(lbExplodedViewer);
                }
            });
        }
        if (lbPrev) lbPrev.addEventListener('click', function () { step(-1); });
        if (lbNext) lbNext.addEventListener('click', function () { step(1); });

        if (lb) {
            lb.addEventListener('click', function (e) {
                if (e.target === lb) closeLb();
            });
        }

        document.addEventListener('keydown', function (e) {
            if (!lb || !lb.classList.contains('open')) return;
            if (e.key === 'Escape') {
                closeLb();
                return;
            }
            if (lbActiveTab !== 'gallery') return;
            if (e.key === 'ArrowLeft') step(-1);
            if (e.key === 'ArrowRight') step(1);
        });

        let touchStartX = null;
        if (lb) {
            lb.addEventListener(
                'touchstart',
                function (e) {
                    if (lbActiveTab !== 'gallery') {
                        touchStartX = null;
                        return;
                    }
                    touchStartX = e.touches[0].clientX;
                },
                { passive: true }
            );

            lb.addEventListener(
                'touchend',
                function (e) {
                    if (lbActiveTab !== 'gallery' || touchStartX === null) {
                        touchStartX = null;
                        return;
                    }
                    const dx = e.changedTouches[0].clientX - touchStartX;
                    if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
                    touchStartX = null;
                },
                { passive: true }
            );
        }

        function handleDeepLink() {
            if (deepLinkHandled || !lb || !global.location) return;
            deepLinkHandled = true;
            let projKey = null;
            let tab = null;

            if (global.URLSearchParams && global.location.search) {
                const params = new global.URLSearchParams(global.location.search);
                projKey = params.get('proyecto') || params.get('proj');
                const vista = params.get('vista') || params.get('tab');
                if (vista === 'galeria' || vista === 'gallery') tab = 'gallery';
                if (vista === 'explotada' || vista === 'exploded') tab = 'exploded';
            }

            const hash = global.location.hash || '';
            if (!projKey && (hash === '#vista-explotada-bldc' || hash === '#diseno-vista-explotada')) {
                projKey = 'diseno';
                tab = 'exploded';
            }

            if (projKey && projects[projKey]) {
                openLb(projKey, 0, tab ? { tab: tab } : undefined);
            }
        }

        setupFeatured(projects);
        handleDeepLink();
        VyE.data.loadPortfolioData().then(setupFeatured);
    }

    VyE.modules = VyE.modules || {};
    VyE.modules.portfolio = { init: init };
})(window);
