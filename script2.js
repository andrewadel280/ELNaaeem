(function () {
    "use strict";

    var header = document.querySelector(".site-header");
    var navToggle = document.getElementById("navToggle");
    var navMenu = document.getElementById("navMenu");

    function setNavOpen(open) {
        if (!header || !navToggle) return;
        header.classList.toggle("nav-open", open);
        navToggle.setAttribute("aria-expanded", open ? "true" : "false");
        document.body.style.overflow = open ? "hidden" : "";
    }

    if (navToggle && navMenu) {
        navToggle.addEventListener("click", function () {
            setNavOpen(!header.classList.contains("nav-open"));
        });

        navMenu.querySelectorAll('a[href^="#"], a[href$=".html"]').forEach(function (link) {
            link.addEventListener("click", function () {
                setNavOpen(false);
            });
        });
    }

    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") setNavOpen(false);
    });

    function onScroll() {
        if (!header) return;
        header.classList.toggle("is-scrolled", window.scrollY > 12);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    var revealEls = document.querySelectorAll(".reveal-on-scroll");
    var prefersReduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function markRevealed(el) {
        el.classList.add("is-revealed");
    }

    if (prefersReduce) {
        revealEls.forEach(markRevealed);
    } else if (revealEls.length && "IntersectionObserver" in window) {
        var revealIo = new IntersectionObserver(
            function (entries, obs) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    markRevealed(entry.target);
                    obs.unobserve(entry.target);
                });
            },
            { threshold: 0.1, rootMargin: "0px 0px -8% 0px" }
        );

        revealEls.forEach(function (el) {
            revealIo.observe(el);
        });
    } else {
        revealEls.forEach(markRevealed);
    }

    var stats = document.querySelectorAll(".stat-item strong[data-count]");
    var statsAnimated = false;

    function formatNumber(n) {
        return n.toLocaleString("ar-SA");
    }

    function animateCount(el, target, duration) {
        var startTime = null;

        function step(ts) {
            if (!startTime) startTime = ts;
            var progress = Math.min((ts - startTime) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            var current = Math.floor(eased * target);
            el.textContent = "+" + formatNumber(current);

            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = "+" + formatNumber(target);
            }
        }

        requestAnimationFrame(step);
    }

    if (stats.length && "IntersectionObserver" in window) {
        var statsSection = document.querySelector(".stats-strip");
        var statsIo = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting || statsAnimated) return;
                    statsAnimated = true;
                    stats.forEach(function (el) {
                        var target = parseInt(el.getAttribute("data-count"), 10);
                        if (!isNaN(target)) animateCount(el, target, 1200);
                    });
                    statsIo.disconnect();
                });
            },
            { threshold: 0.25 }
        );

        if (statsSection) statsIo.observe(statsSection);
    }
})();
