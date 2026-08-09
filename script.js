/* =========================================================
   Leonardo Zizza — Portfolio
   Interazioni: preloader, cursore custom, menu, reveal,
   contatori, filtro progetti, tilt 3D, magnetic buttons, nav auto-hide
   ========================================================= */

(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isTouch = window.matchMedia('(hover: none)').matches;

  /* ---------------- PRELOADER ---------------- */
  function preloader() {
    var el = document.getElementById('preloader');
    var count = document.getElementById('preCount');
    var bar = document.getElementById('preBar');
    if (!el) return;

    document.body.classList.add('is-locked');

    if (reduced) { finish(); return; }

    var n = 0;
    var timer = setInterval(function () {
      n += Math.random() * 9 + 3;
      if (n >= 100) { n = 100; clearInterval(timer); setTimeout(finish, 350); }
      count.textContent = Math.floor(n);
      bar.style.width = n + '%';
    }, 90);

    function finish() {
      el.classList.add('is-done');
      document.body.classList.remove('is-locked');
      document.body.classList.add('is-loaded');
      setTimeout(function () { el.style.display = 'none'; }, 1000);
    }
  }

  /* ---------------- CURSORE CUSTOM ---------------- */
  function cursor() {
    if (isTouch) return;
    var ring = document.getElementById('cursor');
    var dot = document.getElementById('cursorDot');
    var label = document.getElementById('cursorLabel');
    if (!ring || !dot) return;

    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var rx = mx, ry = my;

    document.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
    });

    (function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
      requestAnimationFrame(loop);
    })();

    document.querySelectorAll('[data-cursor]').forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        var type = el.getAttribute('data-cursor');
        if (type === 'view') { ring.classList.add('is-label'); label.textContent = 'View'; }
        else if (type === 'mail') { ring.classList.add('is-label'); label.textContent = 'Scrivimi'; }
        else { ring.classList.add('is-active'); }
      });
      el.addEventListener('mouseleave', function () {
        ring.classList.remove('is-active', 'is-label');
        label.textContent = '';
      });
    });
  }

  /* ---------------- MENU MOBILE ---------------- */
  function menu() {
    var burger = document.getElementById('burger');
    var panel = document.getElementById('menu');
    if (!burger || !panel) return;

    function close() {
      burger.classList.remove('is-open');
      panel.classList.remove('is-open');
      document.body.classList.remove('is-locked');
    }

    burger.addEventListener('click', function () {
      var open = panel.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      document.body.classList.toggle('is-locked', open);
    });

    panel.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', close);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
  }

  /* ---------------- NAV (sempre ancorata) ---------------- */
  function navScroll() {
    var nav = document.getElementById('nav');
    if (!nav) return;
    // la navbar resta sempre visibile: si compatta appena si scrolla
    window.addEventListener('scroll', function () {
      nav.classList.toggle('is-scrolled', window.scrollY > 40);
    }, { passive: true });
  }

  /* ---------------- SCROLL REVEAL ---------------- */
  function reveal() {
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || reduced) {
      items.forEach(function (i) { i.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    items.forEach(function (i, idx) {
      i.style.transitionDelay = (idx % 4) * 0.07 + 's';
      io.observe(i);
    });
  }

  /* ---------------- CONTATORI ---------------- */
  function counters() {
    var els = document.querySelectorAll('.counter');
    if (!els.length) return;

    function run(el) {
      var target = parseFloat(el.getAttribute('data-target')) || 0;
      var suffix = el.getAttribute('data-suffix') || '';
      var dur = 1400, start = performance.now();
      function step(now) {
        var p = Math.min((now - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + (p === 1 ? suffix : '');
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    if (!('IntersectionObserver' in window) || reduced) {
      els.forEach(function (el) {
        el.textContent = el.getAttribute('data-target') + (el.getAttribute('data-suffix') || '');
      });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        run(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.5 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- FILTRO PROGETTI ---------------- */
  function filters() {
    var bar = document.getElementById('filters');
    var grid = document.getElementById('projects');
    if (!bar || !grid) return;
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.project'));

    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter');
      if (!btn) return;

      bar.querySelectorAll('.filter').forEach(function (b) { b.classList.remove('is-active'); });
      btn.classList.add('is-active');

      var f = btn.getAttribute('data-filter');
      cards.forEach(function (card) {
        var match = f === 'all' || card.getAttribute('data-cat') === f;
        card.style.opacity = '0';
        card.style.transform = 'scale(.96)';
        setTimeout(function () {
          card.classList.toggle('is-hidden', !match);
          if (match) {
            requestAnimationFrame(function () {
              card.style.opacity = '1';
              card.style.transform = 'none';
            });
          }
        }, 180);
      });
    });
  }

  /* ---------------- TILT 3D ---------------- */
  function tilt() {
    if (isTouch || reduced) return;
    document.querySelectorAll('.tilt').forEach(function (el) {
      var raf = null;

      el.addEventListener('mousemove', function (e) {
        // non muovere la card finché non è entrata in scena
        if (el.classList.contains('reveal') && !el.classList.contains('in')) return;

        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function () {
          el.style.transform =
            'perspective(900px) rotateX(' + (-py * 6).toFixed(2) + 'deg) rotateY(' +
            (px * 6).toFixed(2) + 'deg) translateY(-4px)';
        });
      });

      el.addEventListener('mouseleave', function () {
        if (raf) cancelAnimationFrame(raf);
        el.style.transform = '';
      });
    });
  }

  /* ---------------- MAGNETIC BUTTONS ---------------- */
  function magnetic() {
    if (isTouch || reduced) return;
    document.querySelectorAll('.magnetic').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        el.style.transform = 'translate(' + x * 0.25 + 'px,' + y * 0.35 + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------------- SMOOTH SCROLL (offset nav) ---------------- */
  function anchors() {
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id.length < 2) return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        var top = target.getBoundingClientRect().top + window.scrollY - 90;
        window.scrollTo({ top: top, behavior: reduced ? 'auto' : 'smooth' });
      });
    });
  }

  /* ---------------- ANNO FOOTER ---------------- */
  function year() {
    var el = document.getElementById('year');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ---------------- INIT ---------------- */
  document.addEventListener('DOMContentLoaded', function () {
    preloader();
    cursor();
    menu();
    navScroll();
    reveal();
    counters();
    filters();
    tilt();
    magnetic();
    anchors();
    year();
  });
})();
