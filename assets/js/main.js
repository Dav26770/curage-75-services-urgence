/* =====================================================================
   Curage 75 Services Urgence — main.js (vanilla, sans dependance)
   Menu mobile, header scroll, scroll-reveal, parallax hero, compteurs,
   micro-interactions + effet signature : titre lettre par lettre.
   Respecte prefers-reduced-motion.
   ===================================================================== */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- MENU MOBILE ---------- */
  (function menu() {
    var toggle = $(".nav-toggle");
    var nav = $("#mobile-nav");
    if (!toggle || !nav) return;

    function setState(open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("open", open);
      document.body.classList.toggle("menu-open", open);
    }
    toggle.addEventListener("click", function () {
      setState(toggle.getAttribute("aria-expanded") !== "true");
    });
    $$("a", nav).forEach(function (a) {
      a.addEventListener("click", function () { setState(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setState(false); toggle.focus();
      }
    });
  })();

  /* ---------- HEADER SCROLL + CALLBAR STICKY ---------- */
  (function scrollUI() {
    var header = $(".site-header");
    var callbar = $(".callbar");
    var lastShown = false;
    function onScroll() {
      var y = window.pageYOffset || document.documentElement.scrollTop;
      if (header) header.classList.toggle("is-scrolled", y > 8);
      if (callbar) {
        var show = y > 420;
        if (show !== lastShown) { callbar.classList.toggle("show", show); lastShown = show; }
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  })();

  /* ---------- SCROLL REVEAL (IntersectionObserver) ---------- */
  (function reveal() {
    var els = $$(".reveal, .reveal-stagger, .gold-trace");
    if (!els.length) return;
    if (reduced || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("in-view"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in-view"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- PARALLAX HERO (rAF) ---------- */
  (function parallax() {
    if (reduced) return;
    var media = $(".hero__media img");
    if (!media) return;
    var ticking = false;
    function update() {
      var y = window.pageYOffset || 0;
      var offset = Math.min(y * 0.18, 120);
      media.style.transform = "scale(1.08) translate3d(0," + offset + "px,0)";
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  })();

  /* ---------- COMPTEURS ANIMES ---------- */
  (function counters() {
    var nums = $$("[data-count]");
    if (!nums.length) return;
    function run(el) {
      var target = parseFloat(el.getAttribute("data-count"));
      var dur = 1500, start = null;
      var decimals = (el.getAttribute("data-decimals")) ? parseInt(el.getAttribute("data-decimals"), 10) : 0;
      function step(ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        var val = target * eased;
        el.textContent = decimals ? val.toFixed(decimals) : Math.round(val).toLocaleString("fr-FR");
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = decimals ? target.toFixed(decimals) : Math.round(target).toLocaleString("fr-FR");
      }
      requestAnimationFrame(step);
    }
    if (reduced || !("IntersectionObserver" in window)) {
      nums.forEach(function (el) { el.textContent = el.getAttribute("data-count"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    nums.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- EFFET SIGNATURE : TITRE LETTRE PAR LETTRE ---------- */
  (function letterReveal() {
    var targets = $$("[data-words]");
    if (!targets.length) return;

    if (reduced) { return; } // texte deja visible via CSS fallback ci-dessous geree par classe

    targets.forEach(function (el) {
      var html = el.innerHTML;
      // on traite chaque .h-line independamment si present, sinon le noeud entier
      var lines = el.querySelectorAll(".h-line");
      var scopes = lines.length ? Array.prototype.slice.call(lines) : [el];
      scopes.forEach(function (scope) {
        var text = scope.textContent;
        scope.setAttribute("aria-label", text);
        scope.innerHTML = "";
        var wrap = document.createElement("span");
        wrap.className = "word-anim";
        wrap.setAttribute("aria-hidden", "true");
        text.split("").forEach(function (ch) {
          var s = document.createElement("span");
          s.className = "char";
          s.textContent = ch === " " ? " " : ch;
          wrap.appendChild(s);
        });
        scope.appendChild(wrap);
      });
    });

    function animate(el) {
      var chars = el.querySelectorAll(".char");
      chars.forEach(function (c, i) {
        c.style.animation = "charIn .6s cubic-bezier(.16,1,.3,1) forwards";
        c.style.animationDelay = (i * 0.022) + "s";
      });
    }
    if (!("IntersectionObserver" in window)) {
      targets.forEach(animate); return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animate(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.2 });
    targets.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- MICRO-INTERACTIONS : tilt leger sur cartes ---------- */
  (function tilt() {
    if (reduced || window.matchMedia("(hover: none)").matches) return;
    $$("[data-tilt]").forEach(function (el) {
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var rx = ((e.clientY - r.top) / r.height - 0.5) * -4;
        var ry = ((e.clientX - r.left) / r.width - 0.5) * 4;
        el.style.transform = "perspective(700px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) translateY(-6px)";
      });
      el.addEventListener("mouseleave", function () { el.style.transform = ""; });
    });
  })();

  /* ---------- ANCRES DOUCES + annee dynamique ---------- */
  (function misc() {
    $$('[data-year]').forEach(function (el) { el.textContent = "2026"; });
  })();
})();
