/* ============================================================
   NICANOR MULTIESPACIO — main.js
   IIFE, classic script. No modules, no imports.
   ============================================================ */
(function () {
  "use strict";

  var DATA = window.__NICANOR__ || {};
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DESKTOP = matchMedia("(hover: hover) and (pointer: fine)").matches;

  function $(sel, scope) { return (scope || document).querySelector(sel); }
  function $$(sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); }
  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[" + name + "]", e); } }

  document.documentElement.classList.add("js");

  /* ---------------- Lenis smooth scroll (desktop only) ---------------- */
  var lenis = null;
  function initLenis() {
    if (!DESKTOP || !window.Lenis) return;
    lenis = new Lenis({ lerp: reduced ? 0.2 : 0.08, smoothWheel: true, wheelMultiplier: 1 });
    function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    if (window.ScrollTrigger) lenis.on("scroll", ScrollTrigger.update);
    document.documentElement.style.scrollBehavior = "auto";
  }

  /* ---------------- Anchor scrolling ---------------- */
  function initAnchors() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      closeMenu();
      var top = el.getBoundingClientRect().top + window.scrollY - 88;
      if (lenis) lenis.scrollTo(top, { duration: 1.2 });
      else window.scrollTo({ top: top, behavior: reduced ? "auto" : "smooth" });
    });
  }

  /* ---------------- Nav ---------------- */
  var menuOpen = false;
  function closeMenu() {
    var menu = $("#mobile-menu"), burger = $("#burger");
    if (!menu || !menuOpen) return;
    menuOpen = false;
    menu.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    setTimeout(function () { menu.hidden = true; }, 480);
  }
  function initNav() {
    var nav = $("#nav"), burger = $("#burger"), menu = $("#mobile-menu");
    var onScroll = function () {
      nav.classList.toggle("is-scrolled", window.scrollY > 40);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    if (burger && menu) {
      $$("nav a", menu).forEach(function (a, i) { a.style.setProperty("--mi", i); });
      burger.addEventListener("click", function () {
        if (menuOpen) { closeMenu(); return; }
        menuOpen = true;
        menu.hidden = false;
        requestAnimationFrame(function () { menu.classList.add("is-open"); });
        burger.setAttribute("aria-expanded", "true");
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeMenu();
      });
    }
  }

  /* ---------------- Hero entrance ---------------- */
  function initHero() {
    var inner = $("#hero-inner");
    if (!inner) return;
    var kids = $$(":scope > *", inner);
    var show = function () { inner.classList.add("is-in"); };
    if (window.gsap && !reduced) {
      show();
      gsap.fromTo(kids,
        { opacity: 0, y: 50, scale: 0.98, filter: "blur(8px)" },
        { opacity: 1, y: 0, scale: 1, filter: "blur(0px)",
          duration: 0.9, ease: "power3.out", stagger: 0.15, delay: 0.15,
          clearProps: "filter,transform" });
    } else {
      show();
      kids.forEach(function (k) { k.style.opacity = "1"; });
    }
    setTimeout(function () {
      show();
      kids.forEach(function (k) { k.style.opacity = "1"; });
    }, 3000);
  }

  /* ---------------- Hero video (drop-in assets/video/hero.mp4) ------- */
  function initVideo() {
    var v = $("#hero-video");
    if (!v) return;
    v.addEventListener("canplay", function () { v.classList.add("is-playing"); });
    v.addEventListener("error", function () { if (v.parentNode) v.parentNode.removeChild(v); }, true);
    var src = v.querySelector("source");
    if (src) src.addEventListener("error", function () { if (v.parentNode) v.parentNode.removeChild(v); });
  }

  /* ---------------- Bokeh canvas (ambient, gated) ---------------- */
  function initBokeh() {
    var canvas = $("#bokeh");
    if (!canvas || reduced) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, parts = [], running = true, last = 0;
    var COLORS = ["232,195,106", "240,120,90", "185,140,232", "245,241,232"];
    function size() {
      var r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make() {
      parts = [];
      var n = Math.round(Math.min(34, Math.max(16, W / 46)));
      for (var i = 0; i < n; i++) {
        parts.push({
          x: Math.random() * W, y: Math.random() * H,
          r: 2 + Math.random() * 26,
          a: 0.03 + Math.random() * 0.12,
          vx: (Math.random() - 0.5) * 0.18,
          vy: -0.04 - Math.random() * 0.16,
          c: COLORS[(Math.random() * COLORS.length) | 0],
          p: Math.random() * Math.PI * 2
        });
      }
    }
    function tick(t) {
      requestAnimationFrame(tick);
      if (!running || document.hidden) return;
      if (t - last < 33) return; /* ~30fps */
      last = t;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.x += p.vx; p.y += p.vy; p.p += 0.008;
        if (p.y < -40) { p.y = H + 40; p.x = Math.random() * W; }
        if (p.x < -40) p.x = W + 40;
        if (p.x > W + 40) p.x = -40;
        var glow = p.a * (0.7 + 0.3 * Math.sin(p.p));
        var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, "rgba(" + p.c + "," + glow + ")");
        g.addColorStop(1, "rgba(" + p.c + ",0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    size(); make();
    window.addEventListener("resize", function () { size(); make(); }, { passive: true });
    try {
      new IntersectionObserver(function (en) {
        running = en[0].isIntersecting;
      }, { threshold: 0 }).observe(canvas);
    } catch (_) {}
    requestAnimationFrame(tick);
  }

  /* ---------------- Reveal on scroll — cinematic spec ----------------
     opacity/translateY(50)/scale(.98)/blur(8) → 0.9s easeOutQuart,
     stagger 0.15s inside each [data-stagger] group, plays once.
     Scroll-check based (IO only as bonus) + safety net.            */
  function initReveal() {
    var groups = $$("[data-stagger]");
    if (!groups.length) return;
    var items = [];
    groups.forEach(function (g) {
      $$(":scope > *", g).forEach(function (el) {
        el.classList.add("pre");
        items.push(el);
      });
    });
    var pending = items.slice();
    function settle(el) {
      setTimeout(function () {
        el.classList.remove("pre", "is-in");
        el.style.transitionDelay = "";
      }, 1500);
    }
    function reveal(el, idx) {
      el.style.transitionDelay = Math.min(idx * 0.15, 0.9).toFixed(2) + "s";
      el.classList.add("is-in");
      settle(el);
    }
    var ticking = false;
    function check() {
      ticking = false;
      if (!pending.length) return;
      var vh = window.innerHeight || 800;
      var batch = 0;
      pending = pending.filter(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < vh * 0.92 && r.bottom > 0) {
          reveal(el, batch++);
          return false;
        }
        return true;
      });
    }
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(check);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("load", onScroll);
    check();
    try {
      var io = new IntersectionObserver(function () { onScroll(); },
        { threshold: 0.01, rootMargin: "0px 0px -4% 0px" });
      groups.forEach(function (g) { io.observe(g); });
    } catch (_) {}
    /* Robustness — NOT a blanket reveal. Re-run check() on a slow tick so
       anything genuinely IN VIEW is never stuck, while below-the-fold
       content stays hidden until the user actually scrolls to it. */
    var ticks = 0;
    var poll = setInterval(function () {
      check();
      if (!pending.length || ++ticks > 240) clearInterval(poll);
    }, 500);
  }

  /* ---------------- Subtle hero parallax ---------------- */
  function initParallax() {
    if (!window.gsap || !window.ScrollTrigger || reduced || !DESKTOP) return;
    gsap.to("#hero-inner", {
      y: 70, opacity: 0.35, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.6 }
    });
    gsap.to(".hero__mesh", {
      y: -60, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.6 }
    });
  }

  /* ---------------- Magnetic buttons (desktop) ---------------- */
  function initMagnetic() {
    if (!DESKTOP) return;
    $$("[data-magnetic]").forEach(function (btn) {
      var str = 0.25;
      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * str;
        var y = (e.clientY - r.top - r.height / 2) * str;
        btn.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      });
      btn.addEventListener("mouseleave", function () {
        btn.style.transform = "";
      });
    });
  }

  /* ---------------- Animated counters ---------------- */
  function initCounters() {
    var els = $$("[data-count]");
    if (!els.length) return;
    var done = {};
    function run(el) {
      var id = el.getAttribute("data-count");
      if (done[id + el.textContent]) return;
      done[id + el.textContent] = true;
      var target = parseFloat(el.getAttribute("data-count")) || 0;
      var suffix = el.getAttribute("data-suffix") || "";
      var t0 = null, DUR = 1600;
      function step(t) {
        if (!t0) t0 = t;
        var k = Math.min((t - t0) / DUR, 1);
        k = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(target * k) + suffix;
        if (k < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    function checkAll() {
      var vh = window.innerHeight || 800;
      els.forEach(function (el) {
        if (el.getBoundingClientRect().top < vh * 0.95) run(el);
      });
    }
    window.addEventListener("scroll", checkAll, { passive: true });
    checkAll();
    setTimeout(function () { els.forEach(run); }, 8000);
  }

  /* ---------------- Cumples marquee (seamless) ---------------- */
  function initMarquee() {
    var track = $("#cumples-track");
    if (!track || track.getAttribute("data-cloned")) return;
    track.setAttribute("data-cloned", "1");
    var cards = $$(".ccard", track);
    cards.forEach(function (c) {
      var clone = c.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      $$("img", clone).forEach(function (img) { img.loading = "lazy"; });
      track.appendChild(clone);
    });
    track.style.animationDuration = Math.max(36, cards.length * 8) + "s";
  }

  /* ---------------- Galería 3D ring (drag + speeds up on scroll) --- */
  function initGalleryRing() {
    var stage = $("#gallery-ring");
    if (!stage) return;
    var ring = $(".ring", stage);
    if (!ring) return;
    var originals = $$(".gallery-card", ring);
    if (originals.length < 2) return;

    /* Re-layout cleanly when crossing the mobile/desktop breakpoint (the ring
       density and card size differ, so a fresh build reads best). */
    var mqNarrow = window.matchMedia("(max-width: 719px)");
    if (mqNarrow.addEventListener) {
      mqNarrow.addEventListener("change", function () { location.reload(); });
    }

    /* densify the ring so there's always something up front — but on phones keep
       fewer cards so they stay spaced out on the narrow ring (no overlap) */
    if (!ring.getAttribute("data-built")) {
      ring.setAttribute("data-built", "1");
      var targetN = mqNarrow.matches
        ? originals.length
        : (originals.length < 12 ? originals.length * 2 : originals.length);
      var i = 0;
      while ($$(".gallery-card", ring).length < targetN) {
        var clone = originals[i % originals.length].cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        ring.appendChild(clone);
        i++;
      }
    }
    /* eager-load every ring image: 3D-transformed cards fool lazy-loading */
    $$(".gallery-card img", ring).forEach(function (im) {
      im.loading = "eager";
      if (!im.complete && im.getAttribute("src")) im.src = im.getAttribute("src");
    });

    var cards = $$(".gallery-card", ring);
    var N = cards.length;
    var step = 360 / N;
    var radius = 500;
    var rot = 0, vel = 0;
    var BASE = reduced ? 0 : 0.025;  /* gentle idle spin, deg/frame */
    var narrow = mqNarrow.matches;   /* phones: coverflow — hide the back cards */
    var GAP = narrow ? 70 : 42;      /* px of breathing room between cards */
    var dragging = false, lastX = 0, dragVel = 0, lastScroll = window.scrollY;

    function layout() {
      var cw = cards[0].getBoundingClientRect().width || 220;
      radius = Math.round(((cw + GAP) / 2) / Math.tan(Math.PI / N));
      cards.forEach(function (c, k) {
        c.style.transform = "rotateY(" + (k * step) + "deg) translateZ(" + radius + "px)";
      });
    }

    function render() {
      ring.style.transform = "translateZ(" + (-radius) + "px) rotateY(" + rot.toFixed(2) + "deg)";
      var frontIdx = 0, frontCos = -2;
      for (var k = 0; k < N; k++) {
        var ang = (k * step + rot) * Math.PI / 180;
        var c = Math.cos(ang);              /* 1 = front, -1 = back */
        if (narrow) {
          /* only the front card + its immediate neighbours; the back cards are
             hidden so they don't pile up on the narrow screen */
          cards[k].style.opacity = c > 0.30 ? (c * 0.5 + 0.5).toFixed(3) : "0";
          cards[k].style.filter = "none";
        } else {
          cards[k].style.opacity = (0.28 + 0.72 * (c * 0.5 + 0.5)).toFixed(3);
          cards[k].style.filter = c < -0.1 ? "blur(1.5px)" : "none";
        }
        cards[k].style.zIndex = String(Math.round((c + 1) * 100));
        if (c > frontCos) { frontCos = c; frontIdx = k; }
      }
      for (var j = 0; j < N; j++) cards[j].classList.toggle("is-front", j === frontIdx && frontCos > 0.86);
    }

    function tick() {
      requestAnimationFrame(tick);
      if (document.hidden) return;
      if (!dragging) {
        vel += (BASE - vel) * 0.035;        /* ease momentum back to gentle idle */
        rot += vel;
      }
      render();
    }

    /* scrolling (up or down) gently turns the ring — subtle, follows direction */
    window.addEventListener("scroll", function () {
      if (reduced) return;
      var y = window.scrollY;
      var d = y - lastScroll;               /* signed: down = +, up = − */
      lastScroll = y;
      rot += d * 0.03;                       /* subtle direct turn with the scroll */
      vel += d * 0.004;                      /* touch of momentum, eases back to idle */
      if (vel > 0.6) vel = 0.6; if (vel < -0.6) vel = -0.6;
    }, { passive: true });

    /* pointer drag to rotate */
    stage.addEventListener("pointerdown", function (e) {
      dragging = true; lastX = e.clientX; dragVel = 0;
      stage.classList.add("is-drag");
      try { stage.setPointerCapture(e.pointerId); } catch (_) {}
    });
    stage.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastX;
      lastX = e.clientX;
      rot += dx * 0.28;
      dragVel = dx * 0.28;
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove("is-drag");
      vel = Math.max(-3, Math.min(3, dragVel));
    }
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);
    stage.addEventListener("pointerleave", endDrag);

    var rt;
    window.addEventListener("resize", function () {
      clearTimeout(rt); rt = setTimeout(layout, 150);
    }, { passive: true });

    stage.classList.add("is-ready");
    layout();
    render();
    requestAnimationFrame(tick);
  }

  /* ---------------- Testimonials carousel ---------------- */
  function initTesti() {
    var stage = $("#testi-stage");
    if (!stage) return;
    var quotes = $$(".testi__q", stage);
    var dotsBox = $("#testi-dots");
    if (quotes.length < 2) return;
    var idx = 0, timer = null;
    var dots = quotes.map(function (_, i) {
      var b = document.createElement("button");
      b.setAttribute("role", "tab");
      b.setAttribute("aria-label", "Testimonio " + (i + 1));
      b.addEventListener("click", function () { go(i, true); });
      dotsBox.appendChild(b);
      return b;
    });
    function paint() {
      quotes.forEach(function (q, i) { q.classList.toggle("is-active", i === idx); });
      dots.forEach(function (d, i) { d.classList.toggle("is-on", i === idx); });
    }
    function go(i, manual) {
      idx = (i + quotes.length) % quotes.length;
      paint();
      if (manual) restart();
    }
    function restart() {
      clearInterval(timer);
      timer = setInterval(function () { go(idx + 1); }, 6500);
    }
    $("#testi-prev").addEventListener("click", function () { go(idx - 1, true); });
    $("#testi-next").addEventListener("click", function () { go(idx + 1, true); });
    stage.addEventListener("mouseover", function () { clearInterval(timer); });
    stage.addEventListener("mouseout", function (e) {
      if (!stage.contains(e.relatedTarget)) restart();
    });
    paint();
    restart();
  }

  /* ---------------- FAQ accordion (GSAP height, native fallback) ----- */
  function initFaq() {
    var list = $("#faq-list");
    if (!list || !window.gsap) return; /* without GSAP: native <details> */
    $$(".fitem", list).forEach(function (d) {
      var summary = $("summary", d);
      var body = $(".fitem__body", d);
      if (!summary || !body) return;
      summary.addEventListener("click", function (e) {
        e.preventDefault();
        if (d.hasAttribute("open")) {
          gsap.to(body, {
            height: 0, opacity: 0, duration: 0.5, ease: "power3.inOut",
            onComplete: function () {
              d.removeAttribute("open");
              body.style.height = ""; body.style.opacity = "";
            }
          });
        } else {
          d.setAttribute("open", "");
          gsap.fromTo(body, { height: 0, opacity: 0 },
            { height: "auto", opacity: 1, duration: 0.6, ease: "power3.inOut",
              onComplete: function () { body.style.height = ""; } });
        }
      });
    });
  }

  /* ---------------- Reservation form → WhatsApp ---------------- */
  function initForm() {
    var form = $("#reserva-form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var v = function (id) { return ($(id) && $(id).value || "").trim(); };
      var lines = [
        "Hola Nicanor! Quiero consultar por una fecha ✨",
        "",
        "• Nombre: " + v("#f-nombre"),
        "• Evento: " + v("#f-evento"),
        v("#f-fecha") ? "• Fecha tentativa: " + v("#f-fecha") : "",
        v("#f-invitados") ? "• Invitados aprox.: " + v("#f-invitados") : "",
        v("#f-nota") ? "• Nota: " + v("#f-nota") : ""
      ].filter(Boolean);
      var phone = (DATA.contact && DATA.contact.whatsapp) || "5493512466429";
      var url = "https://wa.me/" + phone + "?text=" + encodeURIComponent(lines.join("\n"));
      window.open(url, "_blank", "noopener");
    });
  }

  /* ---------------- Theme toggle (day / night) ---------------- */
  function initTheme() {
    var btn = $("#themebtn");
    if (!btn) return;
    var root = document.documentElement;
    function isLight() { return root.getAttribute("data-theme") === "light"; }
    function sync() { btn.setAttribute("aria-pressed", isLight() ? "true" : "false"); }
    sync();
    btn.addEventListener("click", function () {
      var toLight = !isLight();
      if (toLight) root.setAttribute("data-theme", "light");
      else root.removeAttribute("data-theme");
      try { localStorage.setItem("nicanor-theme", toLight ? "light" : "dark"); } catch (e) {}
      sync();
    });
  }

  /* ---------------- Year ---------------- */
  function initYear() {
    var y = $("#year");
    if (y) y.textContent = String(new Date().getFullYear());
  }

  /* ---------------- Boot ---------------- */
  function boot() {
    if (window.gsap && window.ScrollTrigger) {
      try { gsap.registerPlugin(ScrollTrigger); } catch (_) {}
    }
    safe(initLenis, "lenis");
    safe(initAnchors, "anchors");
    safe(initNav, "nav");
    safe(initHero, "hero");
    safe(initVideo, "video");
    safe(initBokeh, "bokeh");
    safe(initReveal, "reveal");
    safe(initParallax, "parallax");
    safe(initMagnetic, "magnetic");
    safe(initCounters, "counters");
    safe(initMarquee, "marquee");
    safe(initGalleryRing, "galleryRing");
    safe(initTesti, "testi");
    safe(initFaq, "faq");
    safe(initForm, "form");
    safe(initTheme, "theme");
    safe(initYear, "year");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
