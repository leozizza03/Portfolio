/* =========================================================
   Leonardo Zizza — Portfolio
   Interazioni: preloader, cursore custom, menu, reveal,
   contatori, filtro progetti, tilt 3D, magnetic buttons, nav auto-hide
   ========================================================= */

(function () {
  'use strict';

  function mq(query) {
    return typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
  }
  var reduced = mq('(prefers-reduced-motion: reduce)');
  var isTouch = mq('(hover: none)');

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

  /* ---------------- RENDER PROGETTI ----------------
     Costruisce card e filtri leggendo window.PROJECTS da projects.js.
     Deve girare prima di reveal/tilt/cursor, che agganciano il DOM generato. */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderProjects() {
    var grid = document.getElementById('projects');
    var bar = document.getElementById('filters');
    var data = window.PROJECTS || [];
    var cats = window.CATEGORIES || {};
    if (!grid) return;

    if (!data.length) {
      grid.innerHTML = '<p class="placeholder-note">Nessun progetto in projects.js.</p>';
      if (bar) bar.innerHTML = '';
      return;
    }

    /* filtri: solo le categorie effettivamente usate */
    if (bar) {
      var used = [];
      data.forEach(function (p) {
        if (p.category && used.indexOf(p.category) === -1) used.push(p.category);
      });
      var fhtml = '<button class="filter is-active" data-filter="all" data-cursor="link">Tutti</button>';
      used.forEach(function (c) {
        fhtml += '<button class="filter" data-filter="' + esc(c) + '" data-cursor="link">' +
          esc(cats[c] || c) + '</button>';
      });
      bar.innerHTML = used.length > 1 ? fhtml : '';
    }

    /* card */
    var tones = ['purple', 'red', 'lime', 'dark'];
    grid.innerHTML = data.map(function (p, i) {
      var tag = p.link ? 'a' : 'article';
      var attrs = p.link ? ' href="' + esc(p.link) + '" target="_blank" rel="noopener"' : '';

      var media = p.image
        ? '<div class="project__media"><img src="' + esc(p.image) + '" alt="' + esc(p.title) + '" loading="lazy"></div>'
        : '<div class="ph ph--4x3 ph--' + tones[i % tones.length] + '"><span>Immagine progetto</span></div>';

      var meta = [p.client, p.year].filter(Boolean).join(' — ');
      var text = (meta ? esc(meta) + '. ' : '') + esc(p.description || '');

      return '<' + tag + ' class="project reveal tilt" data-cat="' + esc(p.category || '') +
        '" data-cursor="view"' + attrs + '>' +
        media +
        '<div class="project__body">' +
        (p.category ? '<span class="project__cat">' + esc(cats[p.category] || p.category) + '</span>' : '') +
        '<h3>' + esc(p.title) + '</h3>' +
        (text ? '<p>' + text + '</p>' : '') +
        '</div>' +
        '<span class="project__arrow">↗</span>' +
        '</' + tag + '>';
    }).join('');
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

  /* ---------------- MAIL → GMAIL ----------------
     I link mailto: aprirebbero il client di posta di sistema (Outlook).
     Qui vengono riscritti sulla finestra di composizione di Gmail,
     che si apre in una nuova scheda. */
  function mailLinks() {
    document.querySelectorAll('a[href^="mailto:"]').forEach(function (a) {
      var raw = a.getAttribute('href').slice(7);      // via "mailto:"
      var to = raw.split('?')[0];
      if (!to) return;

      a.setAttribute('href',
        'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(to));
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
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
    renderProjects();   // prima di tutto il resto: genera il DOM dei progetti
    cursor();
    menu();
    navScroll();
    reveal();
    counters();
    filters();
    tilt();
    magnetic();
    anchors();
    mailLinks();
    year();
  });
})();
