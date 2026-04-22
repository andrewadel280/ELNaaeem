(function () {
    'use strict';

    var header = document.querySelector('.site-header');
    var navToggle = document.getElementById('navToggle');
    var navMenu = document.getElementById('navMenu');
    var yearEl = document.getElementById('year');

    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }

    function setNavOpen(open) {
        if (!header || !navToggle) return;
        header.classList.toggle('nav-open', open);
        navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        document.body.style.overflow = open ? 'hidden' : '';
    }

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function () {
            setNavOpen(!header.classList.contains('nav-open'));
        });

        navMenu.querySelectorAll('a[href^="#"]').forEach(function (link) {
            link.addEventListener('click', function () {
                setNavOpen(false);
            });
        });
    }

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') setNavOpen(false);
    });

    var scrollThreshold = 12;
    function onScroll() {
        if (!header) return;
        header.classList.toggle('is-scrolled', window.scrollY > scrollThreshold);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    var heroSlider = document.getElementById('heroSlider');
    var heroSlides = heroSlider ? heroSlider.querySelectorAll('.hero-slide') : [];
    var heroDotsWrap = document.getElementById('heroDots');
    var heroPrev = document.getElementById('heroPrev');
    var heroNext = document.getElementById('heroNext');
    var heroIndex = 0;
    var heroAutoTimer = null;
    var heroAutoDelay = 4500;

    function goToHeroSlide(nextIndex) {
        if (!heroSlides.length) return;
        if (heroSlider) {
            heroSlider.classList.add('is-transitioning');
            window.setTimeout(function () {
                heroSlider.classList.remove('is-transitioning');
            }, 700);
        }
        heroIndex = (nextIndex + heroSlides.length) % heroSlides.length;
        heroSlides.forEach(function (slide, idx) {
            slide.classList.toggle('is-active', idx === heroIndex);
        });

        if (heroDotsWrap) {
            heroDotsWrap.querySelectorAll('.hero-slider-dot').forEach(function (dot, idx) {
                var active = idx === heroIndex;
                dot.classList.toggle('is-active', active);
                dot.setAttribute('aria-selected', active ? 'true' : 'false');
            });
        }
    }

    function startHeroAuto() {
        if (!heroSlides.length) return;
        stopHeroAuto();
        heroAutoTimer = window.setInterval(function () {
            goToHeroSlide(heroIndex + 1);
        }, heroAutoDelay);
    }

    function stopHeroAuto() {
        if (heroAutoTimer) {
            window.clearInterval(heroAutoTimer);
            heroAutoTimer = null;
        }
    }

    if (heroSlides.length && heroDotsWrap) {
        heroSlides.forEach(function (_slide, idx) {
            var dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'hero-slider-dot';
            dot.setAttribute('aria-label', 'عرض الصورة ' + (idx + 1));
            dot.setAttribute('role', 'tab');
            dot.addEventListener('click', function () {
                goToHeroSlide(idx);
                startHeroAuto();
            });
            heroDotsWrap.appendChild(dot);
        });
        heroDotsWrap.setAttribute('role', 'tablist');
    }

    if (heroPrev) {
        heroPrev.addEventListener('click', function () {
            goToHeroSlide(heroIndex - 1);
            startHeroAuto();
        });
    }

    if (heroNext) {
        heroNext.addEventListener('click', function () {
            goToHeroSlide(heroIndex + 1);
            startHeroAuto();
        });
    }

    if (heroSlider && heroSlides.length) {
        heroSlider.addEventListener('mouseenter', stopHeroAuto);
        heroSlider.addEventListener('mouseleave', startHeroAuto);
        heroSlider.addEventListener('focusin', stopHeroAuto);
        heroSlider.addEventListener('focusout', startHeroAuto);
        goToHeroSlide(0);
        startHeroAuto();
    }

    var statNumbers = document.querySelectorAll('.about-stats [data-count]');
    var statsAnimated = false;

    function animateCount(el, target, duration) {
        var start = 0;
        var startTime = null;

        function step(ts) {
            if (!startTime) startTime = ts;
            var progress = Math.min((ts - startTime) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            var current = Math.floor(eased * target);
            el.textContent = formatNumber(current);
            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = formatNumber(target);
            }
        }

        requestAnimationFrame(step);
    }

    function formatNumber(n) {
        return n.toLocaleString('ar-SA');
    }

    if (statNumbers.length && 'IntersectionObserver' in window) {
        var statsSection = document.querySelector('.about-stats');
        var io = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting || statsAnimated) return;
                    statsAnimated = true;
                    statNumbers.forEach(function (el) {
                        var target = parseInt(el.getAttribute('data-count'), 10);
                        if (!isNaN(target)) animateCount(el, target, 1400);
                    });
                    io.disconnect();
                });
            },
            { rootMargin: '0px 0px -10% 0px', threshold: 0.2 }
        );
        if (statsSection) io.observe(statsSection);
    } else if (statNumbers.length) {
        statNumbers.forEach(function (el) {
            var t = parseInt(el.getAttribute('data-count'), 10);
            if (!isNaN(t)) el.textContent = formatNumber(t);
        });
    }

    var revealEls = document.querySelectorAll('.reveal-on-scroll');
    var prefersReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function markRevealed(el) {
        el.classList.add('is-revealed');
    }

    if (prefersReduce) {
        revealEls.forEach(markRevealed);
    } else if (revealEls.length && 'IntersectionObserver' in window) {
        var revealIo = new IntersectionObserver(
            function (entries, obs) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    markRevealed(entry.target);
                    obs.unobserve(entry.target);
                });
            },
            { threshold: 0.08, rootMargin: '0px 0px -10% 0px' }
        );
        revealEls.forEach(function (el) {
            revealIo.observe(el);
        });
    } else {
        revealEls.forEach(markRevealed);
    }

    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        var cards = document.querySelectorAll('.feature-card');
        var cardIo = new IntersectionObserver(
            function (entries, obs) {
                entries.forEach(function (entry, i) {
                    if (!entry.isIntersecting) return;
                    var card = entry.target;
                    card.style.animationDelay = i * 0.08 + 's';
                    card.classList.add('reveal');
                    card.addEventListener(
                        'animationend',
                        function onEnd() {
                            card.removeEventListener('animationend', onEnd);
                            card.style.removeProperty('opacity');
                        },
                        { once: true }
                    );
                    obs.unobserve(card);
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        );
        cards.forEach(function (c) {
            c.style.opacity = '0';
            cardIo.observe(c);
        });
    }
})();
