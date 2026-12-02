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
        let lbIdx = 0;
        let lastFocus = null;
        let featCur = 1;

        const featImg = document.getElementById('featImg');
        const featTitle = document.getElementById('featTitle');
        const featDesc = document.getElementById('featDesc');
        const btnFeatViewAll = document.getElementById('btnFeatViewAll');

        const lbImg = document.getElementById('lbImg');
        const lbParallax = document.getElementById('lbParallax');
        const lbVideoWrap = document.getElementById('lbVideoWrap');
        const lbTitle = document.getElementById('lbTitle');
        const lbCat = document.getElementById('lbCat');
        const lbCapT = document.getElementById('lbCapT');
        const lbCapD = document.getElementById('lbCapD');
        const lbCount = document.getElementById('lbCount');
        const lbClose = document.getElementById('lbClose');
        const lbPrev = document.getElementById('lbPrev');
        const lbNext = document.getElementById('lbNext');

        function clearLbVideo() {
            if (!lbVideoWrap) return;
            lbVideoWrap.textContent = '';
            lbVideoWrap.hidden = true;
        }

        /* Parallax de profundidad SOLO para fotos no-software.
           Las capturas de software (nissan/contable/billar/pos) son
           imágenes planas y siempre usan el <img> normal. El mapa de
           profundidad es precompilado: assets/portfolio/*.depth.png
           (img-auto-parallax-build, modelo fastdepth). Sin WebGPU o
           sin mapa, el componente cae a <img> normal. */
        var PARALLAX_PROJECTS = { automatizacion: true, diseno: true };

        function depthSrc(src) {
            return String(src || '').replace(/\.(jpe?g|png)$/i, '.depth.png');
        }

        function isParallaxShot(key, shot) {
            return Boolean(PARALLAX_PROJECTS[key] && shot && !shot.youtubeId);
        }

        function renderLb() {
            if (!lbProj || !lbProj.shots || !lbProj.shots[lbIdx]) return;
            const s = lbProj.shots[lbIdx];
            if (s.youtubeId && lbVideoWrap) {
                if (lbImg) lbImg.hidden = true;
                if (lbParallax) lbParallax.hidden = true;
                lbVideoWrap.hidden = false;
                mountYouTubePlayer(lbVideoWrap, {
                    videoId: s.youtubeId,
                    title: s.t + ' — ' + lbProj.title,
                    autoPlay: true
                });
            } else if (isParallaxShot(lbKey, s) && lbParallax) {
                clearLbVideo();
                if (lbImg) lbImg.hidden = true;
                lbParallax.hidden = false;
                lbParallax.setAttribute('src', s.src);
                lbParallax.setAttribute('src-depth', depthSrc(s.src));
                lbParallax.setAttribute('alt', s.t + ' — ' + lbProj.title);
            } else {
                clearLbVideo();
                if (lbParallax) lbParallax.hidden = true;
                if (lbImg) {
                    lbImg.hidden = false;
                    lbImg.src = s.src;
                    lbImg.alt = s.t + ' — ' + lbProj.title;
                }
            }
            if (lbCapT) lbCapT.textContent = s.t;
            if (lbCapD) lbCapD.textContent = s.d;
            if (lbCount) lbCount.textContent = (lbIdx + 1) + ' / ' + lbProj.shots.length;
        }

        function openLb(key, idx) {
            if (!projects[key]) return;
            lbProj = projects[key];
            lbIdx = idx || 0;
            lastFocus = document.activeElement;

            if (lbTitle) lbTitle.textContent = lbProj.title;
            if (lbCat) lbCat.textContent = lbProj.cat;
            renderLb();

            if (lb) {
                lb.classList.add('open');
                document.body.style.overflow = 'hidden';
            }
            if (lbClose) lbClose.focus();
        }

        function closeLb() {
            clearLbVideo();
            if (lbParallax) lbParallax.hidden = true;
            if (lb) {
                lb.classList.remove('open');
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

        document.querySelectorAll('[data-open-proj]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                openLb(btn.getAttribute('data-open-proj'), 0);
            });
        });

        if (lbClose) lbClose.addEventListener('click', closeLb);
        if (lbPrev) lbPrev.addEventListener('click', function () { step(-1); });
        if (lbNext) lbNext.addEventListener('click', function () { step(1); });

        if (lb) {
            lb.addEventListener('click', function (e) {
                if (e.target === lb) closeLb();
            });
        }

        document.addEventListener('keydown', function (e) {
            if (!lb || !lb.classList.contains('open')) return;
            if (e.key === 'Escape') closeLb();
            if (e.key === 'ArrowLeft') step(-1);
            if (e.key === 'ArrowRight') step(1);
        });

        let touchStartX = null;
        if (lb) {
            lb.addEventListener(
                'touchstart',
                function (e) {
                    touchStartX = e.touches[0].clientX;
                },
                { passive: true }
            );

            lb.addEventListener(
                'touchend',
                function (e) {
                    if (touchStartX === null) return;
                    const dx = e.changedTouches[0].clientX - touchStartX;
                    if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
                    touchStartX = null;
                },
                { passive: true }
            );
        }

        setupFeatured(projects);
        VyE.data.loadPortfolioData().then(setupFeatured);
    }

    VyE.modules = VyE.modules || {};
    VyE.modules.portfolio = { init: init };
})(window);
