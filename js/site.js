(function () {
  'use strict';

  var root = document.documentElement;
  var header = document.querySelector('.header');
  var nav = document.getElementById('nav');
  var menuToggle = document.querySelector('.menu-toggle');
  var toTop = document.querySelector('.to-top');

  /* Theme toggle (initial theme is set inline in <head> to avoid a flash) */
  document.querySelector('.theme-toggle').addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
  });

  /* Mobile menu */
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    header.classList.toggle('menu-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
  }
  menuToggle.addEventListener('click', function () {
    setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });

  /* Header state + back-to-top visibility */
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 10);
    toTop.classList.toggle('is-visible', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0 }); });

  document.getElementById('year').textContent = new Date().getFullYear();

  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
    document.querySelectorAll('.skill__bar span').forEach(function (bar) { bar.style.width = bar.dataset.value + '%'; });
  } else {
    /* Reveal on scroll + animate skill bars once */
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        entry.target.querySelectorAll('.skill__bar span').forEach(function (bar) {
          bar.style.width = bar.dataset.value + '%';
        });
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { revealObserver.observe(el); });

    /* Highlight the nav link of the section in view */
    var links = {};
    nav.querySelectorAll('a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting || !links[entry.target.id]) return;
        Object.keys(links).forEach(function (id) { links[id].classList.remove('is-active'); });
        links[entry.target.id].classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { sectionObserver.observe(s); });
  }

  /* Read more toggles for long descriptions */
  document.querySelectorAll('.clamp').forEach(function (text) {
    if (text.scrollHeight <= text.clientHeight + 2) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'read-more';
    btn.textContent = 'Read more';
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', function () {
      var open = text.classList.toggle('is-expanded');
      btn.textContent = open ? 'Show less' : 'Read more';
      btn.setAttribute('aria-expanded', String(open));
    });
    text.after(btn);
  });

  /* Portfolio filter */
  var filters = document.querySelectorAll('#portfolio .filter');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.dataset.filter;
      filters.forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      document.querySelectorAll('.work').forEach(function (item) {
        item.hidden = cat !== '*' && item.dataset.cat !== cat;
      });
    });
  });

  /* Activity calendar: one year at a time */
  var yearTabs = document.querySelectorAll('#activity .filter[data-year]');
  yearTabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      yearTabs.forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      document.querySelectorAll('.act-year').forEach(function (panel) {
        panel.hidden = panel.dataset.year !== btn.dataset.year;
      });
    });
  });

  /* Contact form: GitHub Pages is static, so hand the message to email or WhatsApp */
  var form = document.getElementById('contactForm');
  function composeMessage() {
    var d = new FormData(form);
    var lines = ['Hi Ilham,', '', d.get('message'), ''];
    [['Service', 'service'], ['Budget', 'budget'], ['Timeline', 'timeline']].forEach(function (f) {
      if (d.get(f[1])) lines.push(f[0] + ': ' + d.get(f[1]));
    });
    lines.push('', d.get('name') + ' (' + d.get('email') + ')');
    return { subject: d.get('service') || 'Project inquiry', body: lines.join('\n') };
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    var msg = composeMessage();
    if (e.submitter && e.submitter.value === 'whatsapp') {
      window.open('https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent(msg.body), '_blank', 'noopener');
    } else {
      window.location.href = 'mailto:' + form.dataset.to +
        '?subject=' + encodeURIComponent(msg.subject) + '&body=' + encodeURIComponent(msg.body);
    }
  });
})();
