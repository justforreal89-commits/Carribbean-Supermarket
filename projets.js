/* ==========================================================
   CARIBBEAN SUPERMARKET – projets.js
   Dépend de js/base.js (fonction reveal) – chargé avant.
   ========================================================== */
(() => {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer  = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasIO = 'IntersectionObserver' in window;

  /* Observe chaque élément une seule fois */
  function onceVisible(els, callback, options) {
    if (!els.length) return;
    if (!hasIO) { els.forEach(callback); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        callback(entry.target);
      });
    }, options || { threshold: 0.3 });
    els.forEach((el) => io.observe(el));
  }

  /* ---------- 1. Apparitions au défilement (base.js) ---------- */
  try {
    if (typeof reveal === 'function') {
      [
        '.project-text',
        '.project-row .img-frame',
        '.donation-box',
        '.made-head',
        '.made-card',
        '.cta-band .container'
      ].forEach((sel) => reveal(sel));
    }
  } catch (err) {
    console.warn('reveal() indisponible :', err);
  }

  /* ---------- 2. Image introuvable → cadre de remplacement ---------- */
  $$('.img-frame').forEach((frame) => {
    const img = $('img', frame);
    if (!img) return;

    const fail = () => frame.classList.add('no-img');

    img.addEventListener('error', fail);
    img.addEventListener('load', () => frame.classList.remove('no-img'));

    // l'erreur a pu se produire avant que le script ne s'exécute
    if (img.complete && img.naturalWidth === 0) fail();
  });

  /* ---------- 3. Listes : apparition élément par élément ---------- */
  if (!reduceMotion) {
    const groups = $$('.project-list, .partner-chips');

    groups.forEach((group) => {
      $$(':scope > li', group).forEach((li, i) => li.style.setProperty('--i', i));
      group.classList.add('js-stagger');
    });

    onceVisible(groups, (g) => g.classList.add('in'), { threshold: 0.3 });
  }

  /* ---------- 4. Légère inclinaison 3D des grandes images ---------- */
  if (finePointer && !reduceMotion) {
    const MAX = 5; // degrés

    $$('.project-row .img-frame, .donation-box .img-frame').forEach((frame) => {
      const img = $('.img-slot', frame);
      if (!img) return;

      frame.addEventListener('pointermove', (e) => {
        const r = frame.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width  - 0.5;
        const y = (e.clientY - r.top)  / r.height - 0.5;
        img.style.setProperty('--ry', (x * MAX * 2).toFixed(2) + 'deg');
        img.style.setProperty('--rx', (-y * MAX * 2).toFixed(2) + 'deg');
      });

      frame.addEventListener('pointerleave', () => {
        img.style.setProperty('--rx', '0deg');
        img.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---------- 5. Agrandissement des images (lightbox) ---------- */
  if (typeof HTMLDialogElement === 'function') {
    const dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.setAttribute('aria-label', 'Image agrandie');
    dlg.innerHTML =
      '<figure class="lb-figure">' +
        '<img class="lb-img" alt="">' +
        '<figcaption class="lb-caption"></figcaption>' +
      '</figure>' +
      '<button class="lb-close" type="button" aria-label="Fermer">&times;</button>';
    document.body.appendChild(dlg);

    const lbImg = $('.lb-img', dlg);
    const lbCap = $('.lb-caption', dlg);
    const root  = document.documentElement;

    $$('.img-frame').forEach((frame) => {
      const img = $('img', frame);
      if (!img) return;

      frame.classList.add('is-zoomable');
      frame.tabIndex = 0;
      frame.setAttribute('role', 'button');
      frame.setAttribute('aria-label', 'Agrandir l\u2019image : ' + img.alt);

      const open = () => {
        if (frame.classList.contains('no-img')) return;
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt;
        lbCap.textContent = img.alt;
        root.classList.add('lb-open');
        dlg.showModal();
      };

      frame.addEventListener('click', open);
      frame.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });

    // clic sur le fond ou sur × : fermer (Échap est géré par le navigateur)
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg || e.target.closest('.lb-close')) dlg.close();
    });

    dlg.addEventListener('close', () => {
      root.classList.remove('lb-open');
      lbImg.removeAttribute('src');
    });
  }
})();