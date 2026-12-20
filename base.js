(() => {
  'use strict';

  const nav = document.querySelector('.site-nav');

  /* 1. Real navbar height -> CSS variable --nav-h (fixes sticky offsets) */
  const setNavHeight = () => {
    if (nav) document.documentElement.style.setProperty('--nav-h', nav.offsetHeight + 'px');
  };
  setNavHeight();
  window.addEventListener('load', setNavHeight);
  window.addEventListener('resize', setNavHeight);

  /* 2. Active link detected from the URL */
  let current = location.pathname.split('/').pop().toLowerCase();
  if (current === '') current = 'index.html';              // site opened at "/"
  if (!current.endsWith('.html')) current += '.html';      // hosts that hide ".html"

  document.querySelectorAll('.site-nav .nav-link').forEach(link => {
    const target = link.getAttribute('href').split('#')[0].toLowerCase();
    const isCurrent = target === current;
    link.classList.toggle('active', isCurrent);
    if (isCurrent) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  /* 3. Back-to-top button + navbar shadow */
  const topBtn = document.createElement('button');
  topBtn.className = 'back-to-top';
  topBtn.type = 'button';
  topBtn.setAttribute('aria-label', 'Retour en haut');
  topBtn.textContent = '↑';
  document.body.appendChild(topBtn);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  topBtn.addEventListener('click', scrollToTop);

  const footerTop = document.querySelector('.footer-top-link');
  if (footerTop) {
    footerTop.addEventListener('click', e => { e.preventDefault(); scrollToTop(); });
  }

  const onScroll = () => {
    topBtn.classList.toggle('show', window.scrollY > 500);
    if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 10);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 4. Reveal on scroll: reveal('.selector') in any page file */
  window.reveal = (selector, { stagger = 90 } = {}) => {
    const els = document.querySelectorAll(selector);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!els.length || reduced || !('IntersectionObserver' in window)) return;

    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('is-visible');
        obs.unobserve(el);
        // cleanup so hover effects (transform) work normally afterwards
        setTimeout(() => {
          el.classList.remove('reveal', 'is-visible');
          el.style.transitionDelay = '';
        }, 1200);
      });
    }, { threshold: 0.12 });

    els.forEach((el, i) => {
      el.classList.add('reveal');
      el.style.transitionDelay = (i % 3) * stagger + 'ms';
      io.observe(el);
    });
  };

  /* 5. Desktop menu button: retract / expand the navigation links */
  const collapse = document.getElementById('mainNav');
  const links = collapse && collapse.querySelector('.navbar-nav');

  if (nav && collapse && links) {
    links.id = links.id || 'navLinks';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-menu-btn';
    btn.setAttribute('aria-controls', links.id);
    collapse.appendChild(btn);                 // far right of the navbar

    const store = {
      get: () => { try { return localStorage.getItem('navRetracted') === '1'; } catch { return false; } },
      set: v => { try { localStorage.setItem('navRetracted', v ? '1' : '0'); } catch { /* ignore */ } }
    };

    const setRetracted = (retracted, save = true) => {
      nav.classList.toggle('nav-retracted', retracted);
      btn.textContent = retracted ? '☰' : '✕';
      btn.setAttribute('aria-expanded', String(!retracted));
      btn.setAttribute('aria-label', retracted ? 'Afficher le menu' : 'Masquer le menu');
      if (save) store.set(retracted);
    };

    setRetracted(store.get(), false);
    btn.addEventListener('click', () => setRetracted(!nav.classList.contains('nav-retracted')));
  }
})();