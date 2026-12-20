(() => {
  'use strict';


  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;


  /* ==========================================================
     1. Apparition au scroll (reveal() vient de base.js)
        On anime les colonnes, pas les cartes : les cartes ont
        leurs propres transitions (survol).
     ========================================================== */
  if (typeof reveal === 'function') {
    reveal('.text-block');
    reveal('.about-visual');
    reveal('.stats-row > div');
    reveal('.cards-row > div');
    reveal('.team-table-wrap');
  }


  /* ==========================================================
     2. Numéros automatiques (01, 02, 03…) sur les cartes
     ========================================================== */
  const numberCards = selector => {
    document.querySelectorAll(selector).forEach((card, i) => {
      card.dataset.num = String(i + 1).padStart(2, '0');
    });
  };
  numberCards('.highlight');
  numberCards('.value-card');


  /* Trait vert animé en haut des cartes de valeurs */
  document.querySelectorAll('.value-card').forEach(card => {
    const line = document.createElement('span');
    line.className = 'value-line';
    line.setAttribute('aria-hidden', 'true');
    card.prepend(line);
  });


  /* ==========================================================
     3. Effet de lumière + légère inclinaison 3D (souris seulement)
     ========================================================== */
  const MAX_TILT = 7;   // degrés


  document.querySelectorAll('.highlight, .value-card').forEach(card => {
    card.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;


      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;


      card.style.setProperty('--mx', x + 'px');
      card.style.setProperty('--my', y + 'px');


      if (!reduced) {
        card.style.setProperty('--ry', ((x / r.width) - 0.5) * MAX_TILT * 2 + 'deg');
        card.style.setProperty('--rx', ((y / r.height) - 0.5) * -MAX_TILT * 2 + 'deg');
      }
    });


    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });


  /* ==========================================================
     4. Compteurs animés
        data-count="1995"  -> compte jusqu'à 1995
        data-since="1995"  -> compte jusqu'au nombre d'années écoulées
        data-suffix="+"    -> texte ajouté après le nombre
     ========================================================== */
  const counters = document.querySelectorAll('[data-count], [data-since]');


  const targetOf = el => el.dataset.since
    ? new Date().getFullYear() - Number(el.dataset.since)
    : Number(el.dataset.count);


  const write = (el, value) => {
    el.textContent = value + (el.dataset.suffix || '');
  };


  const animate = el => {
    const target = targetOf(el);
    const duration = 1800;
    const t0 = performance.now();


    const tick = now => {
      const p = Math.min((now - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);          // ralentit à la fin
      write(el, Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };


  if (counters.length) {
    // Valeur finale tout de suite (si l'animation est désactivée ou non supportée)
    counters.forEach(el => write(el, targetOf(el)));


    if (!reduced && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          animate(entry.target);
          obs.unobserve(entry.target);
        });
      }, { threshold: 0.6 });


      counters.forEach(el => { write(el, 0); io.observe(el); });
    }
  }


  /* ==========================================================
     5. Tableau de la direction
        Les lignes apparaissent une par une quand le tableau
        entre dans l'écran (sans JS ou avec "moins de mouvement",
        le tableau reste simplement visible).
     ========================================================== */
  const teamTable = document.querySelector('.team-table');


  if (teamTable) {
    teamTable.querySelectorAll('tbody tr').forEach((row, i) => {
      row.style.setProperty('--i', i);                 // délai d'apparition
    });


    if (!reduced && 'IntersectionObserver' in window) {
      teamTable.classList.add('js-rows');


      const io = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          obs.unobserve(entry.target);
        });
      }, { threshold: 0.15 });


      io.observe(teamTable);
    }
  }
})();