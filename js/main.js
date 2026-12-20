/* ============================================================
   MSSP-MEC DESIGNER & ENGINEER-INDIA — main.js
   Preloader / Scroll progress / Navbar / Hero slider + particle
   canvas / Staggered reveal / Counters / Parallax / 3D tilt /
   Marquee (CSS) / Form / Back-to-top
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Preloader ---------------- */
  var pre = document.getElementById('preloader');
  if (pre) {
    document.body.classList.add('preloading');
    var hidePre = function () {
      if (pre.classList.contains('done')) return;
      pre.classList.add('done');
      document.body.classList.remove('preloading');
      document.body.classList.add('loaded');
      setTimeout(function () { if (pre.parentNode) pre.parentNode.removeChild(pre); }, 800);
    };
    window.addEventListener('load', function () { setTimeout(hidePre, 950); });
    setTimeout(hidePre, 4000); /* safety net */
  }

  /* ---------------- Scroll progress + sticky nav + back-to-top ---------------- */
  var navwrap = document.querySelector('.navwrap');
  var toTop = document.getElementById('toTop');
  var progress = document.getElementById('scrollProgress');
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (navwrap) navwrap.classList.toggle('scrolled', y > 40);
    if (toTop) toTop.classList.toggle('show', y > 500);
    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? Math.min(y / h, 1) * 100 : 0) + '%';
    }
    floatTick(y);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------------- Mobile menu ---------------- */
  var hamburger = document.querySelector('.hamburger');
  var menu = document.getElementById('navMenu');
  var overlay = document.querySelector('.nav-overlay');

  function closeMenu() {
    if (!menu) return;
    menu.classList.remove('open');
    if (hamburger) hamburger.classList.remove('open');
    if (overlay) overlay.classList.remove('show');
    document.body.style.overflow = '';
  }

  if (hamburger && menu) {
    hamburger.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      hamburger.classList.toggle('open', open);
      if (overlay) overlay.classList.toggle('show', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    if (overlay) overlay.addEventListener('click', closeMenu);
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeMenu);
    });
  }

  /* ---------------- Hero slider ---------------- */
  var slides = document.querySelectorAll('.hero-slide');
  var dotsWrap = document.querySelector('.hero-dots');
  var prevBtn = document.querySelector('.hero-arrow.prev');
  var nextBtn = document.querySelector('.hero-arrow.next');
  var current = 0, timer = null;
  var AUTOPLAY = 6500;

  if (slides.length) {
    slides.forEach(function (_, i) {
      var b = document.createElement('button');
      b.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      if (i === 0) b.classList.add('active');
      b.addEventListener('click', function () { go(i, true); });
      if (dotsWrap) dotsWrap.appendChild(b);
    });

    function go(n, manual) {
      slides[current].classList.remove('active');
      var dots = dotsWrap ? dotsWrap.children : [];
      if (dots[current]) dots[current].classList.remove('active');
      current = (n + slides.length) % slides.length;
      slides[current].classList.add('active');
      if (dots[current]) dots[current].classList.add('active');
      if (manual) restart();
    }
    function next() { go(current + 1); }
    function prev() { go(current - 1); }
    function restart() {
      clearInterval(timer);
      timer = setInterval(next, AUTOPLAY);
    }

    if (nextBtn) nextBtn.addEventListener('click', function () { go(current + 1, true); });
    if (prevBtn) prevBtn.addEventListener('click', function () { go(current - 1, true); });

    var hero = document.querySelector('.hero');
    var startX = null;
    if (hero) {
      hero.addEventListener('mouseenter', function () { clearInterval(timer); });
      hero.addEventListener('mouseleave', restart);
      hero.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
      hero.addEventListener('touchend', function (e) {
        if (startX === null) return;
        var dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 55) { dx < 0 ? go(current + 1, true) : go(current - 1, true); }
        startX = null;
      }, { passive: true });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') go(current + 1, true);
      if (e.key === 'ArrowLeft') go(current - 1, true);
    });

    restart();
  }

  /* ---------------- Reveal on scroll (+ auto stagger) ---------------- */
  /* grids get an automatic staggered cascade */
  var STAGGER_PARENTS = '.cards-grid, .values-grid, .highlight-grid, .stats-grid, .mv-grid, .info-cards, .job-list';
  document.querySelectorAll(STAGGER_PARENTS).forEach(function (parent) {
    var kids = parent.querySelectorAll('.reveal');
    kids.forEach(function (el, i) {
      if (!el.hasAttribute('data-delay')) el.style.transitionDelay = Math.min(i * 90, 540) + 'ms';
    });
  });

  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------------- Animated counters ---------------- */
  var counters = document.querySelectorAll('[data-count]');
  function animateCounter(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var decimals = (el.getAttribute('data-count').split('.')[1] || '').length;
    var dur = 1800, t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.firstChild.nodeValue = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(step);
    }
    el.firstChild.nodeValue = (0).toFixed(decimals);
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          animateCounter(en.target);
          cio.unobserve(en.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  /* ---------------- Parallax floating deco ---------------- */
  var floaters = [];
  if (!reduceMotion) {
    document.querySelectorAll('[data-float]').forEach(function (el) {
      floaters.push({ el: el, speed: parseFloat(el.getAttribute('data-float')) || 0.08 });
      el.classList.add('will-float');
    });
  }
  function floatTick(y) {
    if (!floaters || !floaters.length) return;
    for (var i = 0; i < floaters.length; i++) {
      var f = floaters[i];
      var rect = f.el.getBoundingClientRect();
      var mid = rect.top + rect.height / 2 - window.innerHeight / 2;
      f.el.style.transform = 'translateY(' + (-mid * f.speed).toFixed(1) + 'px)';
    }
  }

  /* ---------------- 3D tilt on cards (desktop only) ---------------- */
  (function () {
    if (reduceMotion) return;
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var cards = document.querySelectorAll('.p-card, .hl-card, .mv-card, .info-card');
    cards.forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var rx = ((e.clientY - r.top) / r.height - 0.5) * -6;
        var ry = ((e.clientX - r.left) / r.width - 0.5) * 6;
        card.style.transform = 'translateY(-6px) perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
      });
      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
      });
    });
  })();

  /* ---------------- Hero particle canvas (electric sparks) ---------------- */
  (function () {
    var canvas = document.getElementById('heroFx');
    if (!canvas || reduceMotion) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var hero = canvas.closest('.hero') || canvas.parentElement;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    var W = 0, H = 0, parts = [], running = true, raf = null;

    function resize() {
      W = hero.offsetWidth; H = hero.offsetHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function seed() {
      parts = [];
      var n = Math.max(26, Math.min(70, Math.floor(W / 18)));
      for (var i = 0; i < n; i++) {
        parts.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          r: 0.8 + Math.random() * 1.6,
          a: 0.25 + Math.random() * 0.55,
          spark: Math.random() < 0.12,           /* blinking bright particle */
          tw: Math.random() * Math.PI * 2
        });
      }
    }

    function draw() {
      if (!running) { raf = null; return; }
      ctx.clearRect(0, 0, W, H);
      var i, j, p, q, dx, dy, dist;

      for (i = 0; i < parts.length; i++) {
        p = parts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10;
        if (p.y < -10) p.y = H + 10; if (p.y > H + 10) p.y = -10;
        p.tw += 0.03;
      }

      /* connecting lines */
      ctx.lineWidth = 1;
      for (i = 0; i < parts.length; i++) {
        for (j = i + 1; j < parts.length; j++) {
          p = parts[i]; q = parts[j];
          dx = p.x - q.x; dy = p.y - q.y;
          dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.strokeStyle = 'rgba(13, 27, 46, ' + (0.09 * (1 - dist / 120)).toFixed(3) + ')';
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
      }

      /* dots */
      for (i = 0; i < parts.length; i++) {
        p = parts[i];
        var alpha = p.spark ? p.a * (0.45 + 0.55 * Math.abs(Math.sin(p.tw * 2))) : p.a * 0.75;
        ctx.fillStyle = p.spark ? 'rgba(255, 149, 0, ' + alpha.toFixed(3) + ')'
                                : 'rgba(13, 27, 46, ' + alpha.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    }

    function start() { if (!raf && running) raf = requestAnimationFrame(draw); }

    window.addEventListener('resize', resize);
    resize();

    /* only animate while the hero is on screen */
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        running = entries[0].isIntersecting && !document.hidden;
        if (running) start(); else if (raf) { cancelAnimationFrame(raf); raf = null; }
      }, { threshold: 0.05 }).observe(hero);
    }
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running) start(); else if (raf) { cancelAnimationFrame(raf); raf = null; }
    });

    start();
  })();

  /* ---------------- Contact / enquiry form ---------------- */
  var form = document.getElementById('enquiryForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;

      form.querySelectorAll('[required]').forEach(function (field) {
        var group = field.closest('.form-group');
        var ok = field.value.trim() !== '';
        if (ok && field.type === 'email') ok = /^\S+@\S+\.\S+$/.test(field.value.trim());
        if (ok && field.type === 'tel') ok = /^[0-9+\-\s()]{7,16}$/.test(field.value.trim());
        if (group) group.classList.toggle('invalid', !ok);
        if (!ok) valid = false;
      });

      if (!valid) return;

      var d = function (id) { var el = form.querySelector('#' + id); return el ? el.value.trim() : ''; };
      var subject = encodeURIComponent('Website Enquiry — ' + (d('subject') || 'General'));
      var body = encodeURIComponent(
        'Name: ' + d('name') + '\n' +
        'Email: ' + d('email') + '\n' +
        'Phone: ' + d('phone') + '\n\n' +
        'Message:\n' + d('message') + '\n'
      );
      var success = document.getElementById('formSuccess');
      if (success) success.classList.add('show');

      window.location.href = 'mailto:msspmecindia@gmail.com?subject=' + subject + '&body=' + body;
      form.reset();
      setTimeout(function () {
        if (success) success.classList.remove('show');
      }, 9000);
    });

    form.querySelectorAll('input, textarea, select').forEach(function (f) {
      f.addEventListener('input', function () {
        var g = f.closest('.form-group');
        if (g) g.classList.remove('invalid');
      });
    });
  }

  /* ---------------- Active nav link (auto) ---------------- */
  (function () {
    var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    document.querySelectorAll('.nav-menu a[href]').forEach(function (a) {
      var href = (a.getAttribute('href') || '').toLowerCase();
      if (href === page || (page === '' && href === 'index.html')) a.classList.add('active');
    });
  })();

})();
