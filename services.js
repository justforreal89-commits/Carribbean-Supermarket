/* ==========================================================
   SERVICES : filtres, recherche, carrousel, animations
   + recherche dans la barre de navigation
   ========================================================== */
(() => {
  'use strict';


  const rail     = document.querySelector('.cat-rail');
  const chips    = [...document.querySelectorAll('.cat-chip')];
  const sections = [...document.querySelectorAll('.cat-section')];
  const cards    = [...document.querySelectorAll('.p-card')];
  const popEls   = [...document.querySelectorAll('[data-pop]')];
  const search   = document.getElementById('searchInput');
  const countEl  = document.getElementById('resultCount');
  const resetBtn = document.getElementById('resetBtn');
  const empty    = document.getElementById('noResult');
  const catalog  = document.getElementById('catalog');


  const state = { cat: 'all', q: '' };


  // Enlève les accents et les majuscules pour la recherche
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const plural = (n) => `${n} article${n > 1 ? 's' : ''}`;


  /* ---------- Texte de recherche de chaque carte ---------- */
  sections.forEach((sec) => {
    sec.querySelectorAll('.p-card').forEach((card) => {
      const parts = [
        card.querySelector('.p-title')?.textContent,
        card.querySelector('.p-meta')?.textContent,
        card.querySelector('.p-badge')?.textContent,
        sec.dataset.label
      ];
      card._txt = norm(parts.join(' '));
    });
  });


  /* ---------- Nombre d'articles dans chaque catégorie ---------- */
  chips.forEach((chip) => {
    const sec = sections.find((s) => s.id === chip.dataset.cat);
    const label = chip.querySelector('.chip-count');
    if (sec && label) label.textContent = plural(sec.querySelectorAll('.p-card').length);
  });


  /* ---------- Animations d'apparition au scroll ---------- */
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        let i = 0;
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.style.setProperty('--d', Math.min(i++, 6) * 80 + 'ms');
          e.target.classList.add('pop-in');
          io.unobserve(e.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
    : null;


  function observeAll() {
    popEls.forEach((el) => {
      el.classList.remove('pop-in');
      if (io) io.observe(el); else el.classList.add('pop-in');
    });
  }


  /* ---------- Filtre (catégorie + recherche) ---------- */
  function apply() {
    const q = norm(state.q);
    let total = 0;


    sections.forEach((sec) => {
      const inCat = state.cat === 'all' || sec.id === state.cat;
      let shown = 0;
      sec.querySelectorAll('.p-card').forEach((card) => {
        const ok = inCat && (!q || card._txt.includes(q));
        card.hidden = !ok;
        if (ok) shown++;
      });
      sec.hidden = shown === 0;
      total += shown;
    });


    countEl.textContent = plural(total);
    empty.hidden = total !== 0;
    resetBtn.hidden = state.cat === 'all' && !q;


    chips.forEach((c) => {
      const on = c.dataset.cat === state.cat;
      c.classList.toggle('active', on);
      c.setAttribute('aria-pressed', on);
    });
  }


  /* ---------- Clic sur une catégorie ---------- */
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      state.cat = state.cat === chip.dataset.cat ? 'all' : chip.dataset.cat;
      apply();
      observeAll();
      catalog.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });


  /* ---------- Recherche en direct (catalogue) ---------- */
  let timer;
  search.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { state.q = search.value; apply(); }, 120);
  });
  search.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { search.value = ''; state.q = ''; apply(); }
  });


  /* ---------- Bouton « Tout afficher » ---------- */
  resetBtn.addEventListener('click', () => {
    state.cat = 'all';
    state.q = '';
    search.value = '';
    if (navInput) navInput.value = '';
    apply();
    observeAll();
  });


  /* ---------- Carrousel : flèches ---------- */
  const wrap = rail.parentElement;
  function makeArrow(dir) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `rail-btn ${dir}`;
    b.setAttribute('aria-label', dir === 'prev' ? 'Catégories précédentes' : 'Catégories suivantes');
    b.textContent = dir === 'prev' ? '‹' : '›';
    b.addEventListener('click', () => {
      rail.scrollBy({ left: (dir === 'prev' ? -1 : 1) * rail.clientWidth * 0.8, behavior: 'smooth' });
    });
    wrap.appendChild(b);
    return b;
  }
  const prev = makeArrow('prev');
  const next = makeArrow('next');


  function updateArrows() {
    const max = rail.scrollWidth - rail.clientWidth;
    prev.classList.toggle('is-off', rail.scrollLeft < 4);
    next.classList.toggle('is-off', rail.scrollLeft > max - 4);
  }
  rail.addEventListener('scroll', updateArrows, { passive: true });
  window.addEventListener('resize', updateArrows);
  updateArrows();


  /* ---------- Carrousel : glisser à la souris ---------- */
  let down = false, moved = false, startX = 0, startLeft = 0;


  rail.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;   // au doigt, le scroll natif suffit
    down = true; moved = false;
    startX = e.clientX; startLeft = rail.scrollLeft;
  });
  window.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 5) { moved = true; rail.classList.add('dragging'); }
    if (moved) rail.scrollLeft = startLeft - dx;
  });
  window.addEventListener('pointerup', () => {
    down = false;
    rail.classList.remove('dragging');
  });
  // Évite de déclencher un clic quand on vient seulement de glisser
  rail.addEventListener('click', (e) => {
    if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; }
  }, true);


  /* ==========================================================
     Recherche dans la barre de navigation (haut à droite)
     ========================================================== */
  const navCollapse = document.getElementById('mainNav');
  let navInput = null;

  if (navCollapse) {
    // --- Création du formulaire ---
    const form = document.createElement('form');
    form.className = 'nav-search';
    form.action = 'services.html';          // utile si le même code est utilisé sur une autre page
    form.setAttribute('role', 'search');
    form.innerHTML = `
      <svg class="ns-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path>
      </svg>
      <input type="search" name="q" id="navSearch" placeholder="Article ou catégorie…"
             aria-label="Rechercher un article ou une catégorie" autocomplete="off"
             role="combobox" aria-expanded="false" aria-controls="navSuggest" aria-autocomplete="list">
      <ul class="ns-list" id="navSuggest" role="listbox" hidden></ul>
    `;
    navCollapse.appendChild(form);

    navInput = form.querySelector('input');
    const list = form.querySelector('.ns-list');

    // --- Index : catégories + articles ---
    const index = [];
    sections.forEach((sec) => {
      const title = sec.querySelector('.cat-title').textContent.trim();
      const kicker = sec.querySelector('.cat-kicker')?.textContent.trim() || '';
      const emoji = kicker.split(' ')[0];
      index.push({
        type: 'cat', sec, title, emoji,
        sub: plural(sec.querySelectorAll('.p-card').length),
        t: norm(title),
        txt: norm(title + ' ' + sec.dataset.label)
      });
      sec.querySelectorAll('.p-card').forEach((card) => {
        const name = card.querySelector('.p-title').textContent.trim();
        index.push({
          type: 'item', sec, card, title: name,
          sub: title,
          img: card.querySelector('img')?.getAttribute('src'),
          t: norm(name),
          txt: card._txt
        });
      });
    });

    // --- Recherche ---
    let results = [];
    let active = -1;

    function find(raw) {
      const full = norm(raw);
      const tokens = full.split(/\s+/).filter(Boolean);
      if (!tokens.length) return [];
      const hit   = (e) => tokens.every((t) => e.txt.includes(t));
      const score = (e) => (e.t.startsWith(full) ? 0 : e.t.includes(full) ? 1 : 2);
      const byScore = (a, b) => score(a) - score(b);

      const cats  = index.filter((e) => e.type === 'cat'  && hit(e)).sort(byScore);
      const items = index.filter((e) => e.type === 'item' && hit(e)).sort(byScore);

      const out = [...cats.slice(0, 3), ...items.slice(0, 6)];
      if (items.length > 6) out.push({ type: 'all', title: `Voir les ${items.length} résultats`, sub: `pour « ${raw.trim()} »` });
      return out;
    }

    // --- Affichage des suggestions ---
    function render() {
      list.innerHTML = '';
      let lastType = '';
      results.forEach((r, i) => {
        if (r.type !== lastType && r.type !== 'all') {
          const h = document.createElement('li');
          h.className = 'ns-head';
          h.setAttribute('role', 'presentation');
          h.textContent = r.type === 'cat' ? 'Catégories' : 'Articles';
          list.appendChild(h);
        }
        lastType = r.type;

        const li = document.createElement('li');
        li.className = 'ns-opt' + (r.type === 'all' ? ' ns-all' : '');
        li.id = 'ns-opt-' + i;
        li.dataset.i = i;
        li.setAttribute('role', 'option');

        const thumb = document.createElement('span');
        thumb.className = 'ns-thumb';
        if (r.type === 'item' && r.img) {
          const im = document.createElement('img');
          im.src = r.img; im.alt = ''; im.loading = 'lazy';
          thumb.appendChild(im);
        } else {
          thumb.textContent = r.type === 'cat' ? r.emoji : '🔍';
        }

        const txt = document.createElement('span');
        txt.className = 'ns-txt';
        const b = document.createElement('strong'); b.textContent = r.title;
        const s = document.createElement('small');  s.textContent = r.sub;
        txt.append(b, s);

        li.append(thumb, txt);
        list.appendChild(li);
      });
    }

    function setActive(i) {
      active = i;
      list.querySelectorAll('.ns-opt').forEach((el) => {
        const on = Number(el.dataset.i) === i;
        el.classList.toggle('is-active', on);
        el.setAttribute('aria-selected', on);
        if (on) {
          navInput.setAttribute('aria-activedescendant', el.id);
          el.scrollIntoView({ block: 'nearest' });
        }
      });
      if (i < 0) navInput.removeAttribute('aria-activedescendant');
    }

    function open() {
      const raw = navInput.value;
      if (!norm(raw)) return close();
      results = find(raw);
      active = -1;
      if (!results.length) {
        list.innerHTML = '';
        const li = document.createElement('li');
        li.className = 'ns-empty';
        li.setAttribute('role', 'presentation');
        li.textContent = `Aucun résultat pour « ${raw.trim()} »`;
        list.appendChild(li);
      } else {
        render();
      }
      list.hidden = false;
      navInput.setAttribute('aria-expanded', 'true');
    }

    function close() {
      list.hidden = true;
      navInput.setAttribute('aria-expanded', 'false');
      setActive(-1);
    }

    // --- Action quand on choisit un résultat ---
    function flash(card) {
      card.classList.add('flash');
      setTimeout(() => card.classList.remove('flash'), 2200);
    }

    function applyTextFilter(value) {
      state.cat = 'all';
      state.q = value;
      search.value = value;
      apply();
      observeAll();
      catalog.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function choose(r) {
      close();
      if (r.type === 'all') {
        applyTextFilter(navInput.value);
      } else {
        state.q = '';
        search.value = '';
        state.cat = r.sec.id;
        apply();
        observeAll();
        if (r.type === 'cat') {
          catalog.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          r.card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          flash(r.card);
        }
        navInput.value = r.title;
      }
      // Referme le menu burger sur mobile
      if (navCollapse.classList.contains('show') && window.bootstrap) {
        bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
      }
    }

    // --- Événements ---
    let navTimer;
    navInput.addEventListener('input', () => {
      clearTimeout(navTimer);
      navTimer = setTimeout(open, 100);
    });
    navInput.addEventListener('focus', open);

    navInput.addEventListener('keydown', (e) => {
      const opts = list.querySelectorAll('.ns-opt');
      if (e.key === 'ArrowDown' && opts.length) {
        e.preventDefault();
        if (list.hidden) open();
        setActive((active + 1) % opts.length);
      } else if (e.key === 'ArrowUp' && opts.length) {
        e.preventDefault();
        setActive((active - 1 + opts.length) % opts.length);
      } else if (e.key === 'Escape') {
        if (!list.hidden) close();
        else { navInput.value = ''; }
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (active >= 0 && results[active]) return choose(results[active]);
      const v = navInput.value.trim();
      close();
      if (v) applyTextFilter(v);
    });

    // Clic sur une suggestion (mousedown pour éviter de perdre le focus avant)
    list.addEventListener('mousedown', (e) => {
      const li = e.target.closest('.ns-opt');
      if (!li) return;
      e.preventDefault();
      choose(results[Number(li.dataset.i)]);
    });

    // Clic en dehors = fermer
    document.addEventListener('click', (e) => {
      if (!form.contains(e.target)) close();
    });
  }


  const qParam = new URLSearchParams(location.search).get('q');
  if (qParam) {
    state.q = qParam;
    search.value = qParam;
    if (navInput) navInput.value = qParam;
  }

  apply();
  observeAll();

  if (fromHash || qParam) setTimeout(() => catalog.scrollIntoView({ behavior: 'smooth' }), 150);
})();