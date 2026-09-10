/* =========================================================
   Leonardo Zizza — Portfolio
   Interazioni: preloader, cursore custom, reveal,
   filtro progetti, tilt 3D, magnetic buttons, tema chiaro/scuro
   ========================================================= */

(function () {
  'use strict';

  function mq(query) {
    return typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
  }
  var reduced = mq('(prefers-reduced-motion: reduce)');
  var isTouch = mq('(hover: none)');

  /* ---------------- TEMA CHIARO / SCURO ----------------
     La preferenza vive su <html data-theme>. Se l'utente non ha mai scelto,
     si segue l'impostazione di sistema. La scelta viene ricordata,
     ma in localStorage negato (Safari privato, iframe) il sito funziona uguale. */
  var THEME_KEY = 'lz-theme';

  function readTheme() {
    try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; }
  }
  function saveTheme(v) {
    try { localStorage.setItem(THEME_KEY, v); } catch (e) { /* ignorato */ }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var btn = document.getElementById('themeToggle');
    if (!btn) return;
    var toLight = theme === 'dark';
    btn.setAttribute('aria-label', toLight ? 'Passa alla modalità chiara' : 'Passa alla modalità scura');
    btn.setAttribute('title', toLight ? 'Modalità chiara' : 'Modalità scura');
    btn.setAttribute('aria-pressed', String(!toLight));
  }

  function theme() {
    var saved = readTheme();
    var initial = saved || (mq('(prefers-color-scheme: light)') ? 'light' : 'dark');
    applyTheme(initial);

    var btn = document.getElementById('themeToggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
      saveTheme(next);
    });
  }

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
      wake();
    });

    /* Il loop si ferma quando l'anello ha raggiunto il puntatore e riparte
       al primo movimento: prima girava a 60fps anche a mouse fermo. */
    var running = false;
    function loop() {
      var dx = mx - rx, dy = my - ry;
      rx += dx * 0.16;
      ry += dy * 0.16;
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';

      if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1) { running = false; return; }
      requestAnimationFrame(loop);
    }
    function wake() {
      if (running) return;
      running = true;
      requestAnimationFrame(loop);
    }
    wake();

    document.querySelectorAll('[data-cursor]').forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        var type = el.getAttribute('data-cursor');
        if (type === 'view') { ring.classList.add('is-label'); label.textContent = 'View'; }
        else if (type === 'blocked') { ring.classList.add('is-blocked'); }
        else { ring.classList.add('is-active'); }
      });
      el.addEventListener('mouseleave', function () {
        ring.classList.remove('is-active', 'is-label', 'is-blocked');
        label.textContent = '';
      });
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

  /* ---------------- RENDER PROGETTI ----------------
     Costruisce card e filtri leggendo window.PROJECTS da projects.js.
     Deve girare prima di reveal/tilt/cursor, che agganciano il DOM generato. */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* category accetta una stringa o un array: un progetto può stare
     in più categorie e comparire sotto più filtri. */
  function catsOf(p) {
    if (!p.category) return [];
    return Array.isArray(p.category) ? p.category : [p.category];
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
        catsOf(p).forEach(function (cat) {
          if (used.indexOf(cat) === -1) used.push(cat);
        });
      });
      var fhtml = '<span class="filters__thumb" aria-hidden="true"></span>' +
        '<button class="filter is-active" data-filter="all" data-cursor="link">Tutti</button>';
      used.forEach(function (c) {
        fhtml += '<button class="filter" data-filter="' + esc(c) + '" data-cursor="link">' +
          esc(cats[c] || c) + '</button>';
      });
      bar.innerHTML = used.length > 1 ? fhtml : '';
    }

    /* card */
    var tones = ['deep', 'teal', 'aqua', 'dark'];
    grid.innerHTML = data.map(function (p, i) {
      var tag = p.link ? 'a' : 'article';
      var attrs = p.link ? ' href="' + esc(p.link) + '" target="_blank" rel="noopener"' : '';

      /* zoom facoltativo per immagine: passa da una variabile CSS così
         l'ingrandimento al passaggio del mouse continua a funzionare sopra. */
      var zoom = p.zoom ? ' style="--zoom:' + (parseFloat(p.zoom) || 1) + '"' : '';

      var media = p.image
        ? '<div class="project__media"' + zoom + '><img src="' + esc(p.image) + '" alt="' + esc(p.title) + '" loading="lazy"></div>'
        : '<div class="ph ph--4x3 ph--' + tones[i % tones.length] + '"><span>Immagine progetto</span></div>';

      var meta = [p.client, p.year].filter(Boolean).join(' — ');
      var text = (meta ? esc(meta) + '. ' : '') + esc(p.description || '');

      var list = catsOf(p);
      var badges = list.map(function (cat) {
        return '<span class="project__cat">' + esc(cats[cat] || cat) + '</span>';
      }).join('');

      return '<' + tag + ' class="project reveal tilt" style="--i:' + i + '" data-cat="' + esc(list.join(' ')) +
        '" data-cursor="' + (p.wip ? 'blocked' : 'view') + '"' + attrs + '>' +
        media +
        '<div class="project__body">' +
        (badges ? '<div class="project__cats">' + badges + '</div>' : '') +
        '<h3>' + esc(p.title) + '</h3>' +
        (text ? '<p>' + text + '</p>' : '') +
        '</div>' +
        /* la freccia ha senso solo se la card porta da qualche parte */
        (p.link ? '<span class="project__arrow">↗</span>' : '') +
        (p.wip ? '<span class="project__wip" title="Work in progress" aria-label="Work in progress">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true">' +
              /* clessidra: profilo a due triangoli + sabbia già scesa in basso */
              '<path class="glass" d="M7 3h10M7 21h10M8 3v3.2c0 1.6 1.1 2.6 2.6 4.1.9.9.9 1.5 0 2.4C9.1 14.2 8 15.2 8 16.8V21M16 3v3.2c0 1.6-1.1 2.6-2.6 4.1-.9.9-.9 1.5 0 2.4 1.5 1.5 2.6 2.5 2.6 4.1V21"/>' +
              '<path class="sand" d="M9.6 19.4c0-1.3 1-2 2.4-2s2.4.7 2.4 2z"/>' +
            '</svg>' +
            '<em>Work in progress</em>' +
          '</span>' : '') +
        '</' + tag + '>';
    }).join('');
  }

  /* ---------------- ORDINAMENTO ----------------
     La lista in projects.js è dal più vecchio al più nuovo. L'ordine a schermo
     si ribalta via CSS (proprietà order) invece che ricostruendo le card,
     così restano attivi tilt, reveal e cursore già agganciati. */
  function sorting() {
    var grid = document.getElementById('projects');
    var btn = document.getElementById('sortToggle');
    var label = document.getElementById('sortLabel');
    if (!grid || !btn) return;

    function apply(desc) {
      grid.classList.toggle('is-desc', desc);
      btn.classList.toggle('is-asc', !desc);
      if (label) label.textContent = desc ? 'Più recenti' : 'Meno recenti';
    }

    apply(true);   // di default si parte dai lavori più recenti
    btn.addEventListener('click', function () {
      apply(!grid.classList.contains('is-desc'));
    });
  }

  /* ---------------- FILTRO PROGETTI ---------------- */
  function filters() {
    var bar = document.getElementById('filters');
    var grid = document.getElementById('projects');
    if (!bar || !grid) return;
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.project'));

    /* l'indicatore si sposta sotto la voce attiva: va misurato dal layout,
       perché ogni etichetta ha una larghezza diversa */
    var thumb = bar.querySelector('.filters__thumb');
    function moveThumb() {
      var active = bar.querySelector('.filter.is-active');
      if (!thumb || !active) return;
      thumb.style.width = active.offsetWidth + 'px';
      thumb.style.transform = 'translateX(' + active.offsetLeft + 'px)';
    }
    moveThumb();
    /* al primo giro il layout può non essere ancora calcolato: si rimisura
       al frame successivo e quando i font sono pronti, perché la larghezza
       dell'indicatore dipende da quella del testo */
    requestAnimationFrame(moveThumb);
    window.addEventListener('resize', moveThumb);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveThumb);

    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter');
      if (!btn) return;

      bar.querySelectorAll('.filter').forEach(function (b) { b.classList.remove('is-active'); });
      btn.classList.add('is-active');
      moveThumb();

      var f = btn.getAttribute('data-filter');
      cards.forEach(function (card) {
        var own = (card.getAttribute('data-cat') || '').split(' ');
        var match = f === 'all' || own.indexOf(f) !== -1;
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

      el.addEventListener('mouseenter', function () { el.style.willChange = 'transform'; });

      el.addEventListener('mouseleave', function () {
        if (raf) cancelAnimationFrame(raf);
        el.style.transform = '';
        el.style.willChange = '';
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
    theme();            // per primo: evita il lampo di tema sbagliato
    preloader();
    renderProjects();   // prima di tutto il resto: genera il DOM dei progetti
    cursor();
    navScroll();
    reveal();
    filters();
    sorting();
    tilt();
    magnetic();
    anchors();
    mailLinks();
    year();
  });
})();
