(() => {
  'use strict';


  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;


  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];


  /* minuscules + sans accents + espaces simples ("pâtisserie" = "patisserie") */
  const norm = s => (s || '').toString()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/\s+/g, ' ').trim();


  /* crée un élément ; le texte passe par textContent (pas d'injection HTML) */
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };


  const goTo = node => node.scrollIntoView({
    behavior: reduced ? 'auto' : 'smooth',
    block: 'start'
  });


  /* ==========================================================
     1. Éléments communs à la commande et au formulaire
     ========================================================== */
  const input     = $('#orderSearch');
  const clearBtn  = $('#orderSearchClear');
  const browse    = $('#orderBrowse');
  const chips     = $('#orderChips');
  const results   = $('#orderResults');
  const status    = $('#orderStatus');
  const itemsUl   = $('#orderItems');
  const emptyMsg  = $('#orderEmpty');
  const countEl   = $('#orderCount');
  const sendBtn   = $('#orderSend');
  const clearAll  = $('#orderClear');


  // Panneau des choix d'un article (shampooing, savon…)
  const panel     = $('#orderOptions');
  const ooTitle   = $('#ooTitle');
  const ooCat     = $('#ooCat');
  const ooGrid    = $('#ooGrid');
  const ooBack    = $('#ooBack');
  const ooCustom  = $('#ooCustom');
  const ooInput   = $('#ooCustomInput');


  const form      = $('#contactForm');
  const subject   = $('#sujet');
  const msg       = $('#message-text');
  const msgCount  = $('#msgCount');
  const cmdField  = $('#commandeField');
  const notice    = $('#orderNotice');
  const noticeTxt = $('#orderNoticeText');


  const STORE   = 'cs-order-list';
  const MAX_QTY = 99;


  /* ==========================================================
     2. Liste de commande (sauvegardée dans le navigateur)
     ========================================================== */
  const clamp = n => Math.max(1, Math.min(MAX_QTY, Math.round(Number(n)) || 1));


  const loadList = () => {
    try {
      const data = JSON.parse(localStorage.getItem(STORE) || '[]');
      return Array.isArray(data)
        ? data.filter(i => i && typeof i.name === 'string' && i.name.trim())
              .map(i => ({ name: i.name.slice(0, 80), qty: clamp(i.qty) }))
        : [];
    } catch { return []; }
  };


  const saveList = () => {
    try { localStorage.setItem(STORE, JSON.stringify(list)); } catch { /* stockage indisponible */ }
  };


  let list = loadList();
  let lastAuto = null;                               // dernier message généré automatiquement


  const findItem  = name => list.find(i => norm(i.name) === norm(name));
  const orderText = () => list.map(i => `• ${i.qty} × ${i.name}`).join('\n');


  const buildAuto = () =>
    'Bonjour, je souhaite commander :\n' + orderText() +
    '\n\nMerci de me confirmer la disponibilité et le prix.';


  const announce = text => { if (status) status.textContent = text; };


  const updateCounter = () => {
    if (msg && msgCount) {
      const max = Number(msg.getAttribute('maxlength')) || 2000;
      msgCount.textContent = `${msg.value.length} / ${max}`;
    }
  };


  /* Garde le message du formulaire à jour tant que l'utilisateur ne l'a pas modifié */
  const syncMessage = () => {
    if (!msg || lastAuto === null || msg.value !== lastAuto) return;
    if (list.length) {
      lastAuto = buildAuto();
      msg.value = lastAuto;
    } else {
      msg.value = '';
      lastAuto = null;
    }
    updateCounter();
  };


  const renderList = highlight => {
    if (!itemsUl) return;
    itemsUl.replaceChildren();


    const mkBtn = (txt, label, fn, extra) => {
      const b = el('button', 'ol-btn' + (extra ? ' ' + extra : ''), txt);
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.addEventListener('click', fn);
      return b;
    };


    list.forEach((it, i) => {
      const li = el('li', 'ol-item');
      if (highlight && norm(highlight) === norm(it.name)) li.classList.add('just-added');


      const step = el('div', 'ol-step');
      step.append(
        mkBtn('−', `Diminuer la quantité : ${it.name}`, () => changeQty(i, -1)),
        el('span', 'ol-qty', String(it.qty)),
        mkBtn('+', `Augmenter la quantité : ${it.name}`, () => changeQty(i, +1))
      );


      li.append(
        el('span', 'ol-name', it.name),
        step,
        mkBtn('×', `Retirer ${it.name}`, () => removeAt(i), 'ol-del')
      );
      itemsUl.append(li);
    });


    const n = list.length;
    if (countEl)  countEl.textContent = n;
    if (emptyMsg) emptyMsg.hidden = n > 0;
    if (sendBtn)  sendBtn.disabled = n === 0;
    if (clearAll) clearAll.hidden = n === 0;


    if (cmdField) {
      cmdField.value = orderText();
      cmdField.disabled = n === 0;                   // champ non envoyé si la liste est vide
    }


    if (notice) {
      notice.hidden = n === 0;
      if (n && noticeTxt) noticeTxt.textContent =
        `${n} produit${n > 1 ? 's' : ''} de votre liste ${n > 1 ? 'seront joints' : 'sera joint'} à ce message.`;
    }


    syncMessage();
    refreshAdded();                                  // état "ajouté" des résultats et des choix
  };


  const addItem = rawName => {
    const name = rawName.replace(/\s+/g, ' ').trim().slice(0, 80);
    if (!name) return;


    const found = findItem(name);
    if (found) found.qty = clamp(found.qty + 1);
    else list.push({ name, qty: 1 });


    saveList();
    renderList(name);
    announce(`${name} ajouté à votre liste.`);
  };


  const changeQty = (i, delta) => {
    list[i].qty = clamp(list[i].qty + delta);
    saveList();
    renderList();
  };


  const removeAt = i => {
    const [gone] = list.splice(i, 1);
    saveList();
    renderList();
    announce(`${gone.name} retiré de votre liste.`);
  };


  const clearList = () => {
    list = [];
    saveList();
    renderList();
  };


  /* ==========================================================
     3. Catalogue
        a) window.CS_DATA (défini dans nav-search.js) : marche partout
        b) sinon lecture de services.html (serveur uniquement)
        Les choix par article viennent de window.CS_OPTIONS
        (fichier js/order-options.js).
     ========================================================== */
  let catalog = [];       // articles : { name, cat, img, key } + choix : { opt:true, parent, … }
  let activeCat = '';


  // Choix par article, indexés par nom normalisé
  const optionsMap = {};
  const rawOpts = window.CS_OPTIONS || {};
  Object.keys(rawOpts).forEach(k => {
    if (!Array.isArray(rawOpts[k])) return;
    optionsMap[norm(k)] = rawOpts[k]
      .map(o => Array.isArray(o)
        ? { name: String(o[0] || ''), kw: String(o[1] || '') }
        : { name: String(o || ''),    kw: '' })
      .filter(o => o.name.trim());
  });


  /* Rattache les choix aux articles et ajoute chaque choix à l'index de recherche */
  const attachOptions = () => {
    const extra = [];
    catalog.forEach(p => {
      const opts = optionsMap[norm(p.name)];
      if (!opts || !opts.length) return;
      p.opts = opts;
      opts.forEach(o => extra.push({
        name: o.name,
        cat: p.cat,
        parent: p.name,
        img: p.img,
        opt: true,
        key: norm(o.name + ' ' + o.kw + ' ' + p.name)
      }));
    });
    catalog = catalog.concat(extra);
  };


  const fromGlobal = () => {
    const D = window.CS_DATA;
    if (!Array.isArray(D)) return [];


    const out  = [];
    const seen = new Set();


    D.forEach(c => {
      if (!Array.isArray(c)) return;
      const title = String(c[1] || '');
      const kw    = Array.isArray(c[3]) ? c[3].join(' ') : String(c[3] || '');
      (Array.isArray(c[4]) ? c[4] : []).forEach(a => {
        if (!Array.isArray(a) || !a[0]) return;
        const name = String(a[0]);
        const k = norm(name) + '|' + norm(title);
        if (seen.has(k)) return;
        seen.add(k);
        out.push({
          name,
          cat: title,
          img: a[1] ? String(a[1]) : '',
          key: norm(name + ' ' + title + ' ' + kw)
        });
      });
    });
    return out;
  };


  const loadFromServices = async () => {
    try {
      const res = await fetch('services.html', { credentials: 'same-origin' });
      if (!res.ok) throw new Error('catalogue introuvable');


      const doc  = new DOMParser().parseFromString(await res.text(), 'text/html');
      const seen = new Set();
      const out  = [];


      $$('.p-card', doc).forEach(card => {
        const img    = $('img', card);
        const nameEl = $('h3, h4, h5, h6, [class*="name"], [class*="title"]', card);
        const name   = ((nameEl && nameEl.textContent) || (img && img.getAttribute('alt')) || '')
                         .replace(/\s+/g, ' ').trim();
        if (!name || seen.has(norm(name))) return;
        seen.add(norm(name));


        const sec   = card.closest('section');
        const catEl = sec && $('h2, [class*="cat-title"], [class*="section-title"]', sec);
        const cat   = catEl ? catEl.textContent.replace(/\s+/g, ' ').trim() : '';


        out.push({
          name,
          cat,
          img: img ? (img.getAttribute('data-src') || img.getAttribute('src') || '') : '',
          key: norm(name + ' ' + cat)
        });
      });
      return out;
    } catch { return []; }
  };


  const renderChips = () => {
    if (!chips || !browse) return;
    const cats = [...new Set(catalog.map(p => p.cat).filter(Boolean))];
    if (cats.length < 2) return;


    chips.replaceChildren();
    cats.forEach(c => {
      const b = el('button', 'oc-chip', c);
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => {
        activeCat = activeCat === c ? '' : c;        // re-cliquer désélectionne
        $$('.oc-chip', chips).forEach(x => {
          const on = x.textContent === activeCat;
          x.classList.toggle('is-active', on);
          x.setAttribute('aria-pressed', String(on));
        });
        renderResults();
      });
      chips.append(b);
    });
    browse.hidden = false;
  };


  /* Met à jour l'état "ajouté" sans reconstruire les listes (le focus clavier reste en place) */
  function refreshAdded() {
    if (results) {
      $$('.or-item[data-name]', results).forEach(b => {
        const on = !!findItem(b.dataset.name);
        b.classList.toggle('is-added', on);
        $('.or-add', b).textContent = on ? '✓ Ajouté · +1' : '+ Ajouter';
      });
    }


    if (ooGrid) {
      $$('.opt-chip', ooGrid).forEach(b => {
        const it = findItem(b.dataset.name);
        b.classList.toggle('is-added', !!it);
        $('.opt-plus', b).textContent = it ? '✓' : '+';
        $('.opt-qty', b).textContent = it && it.qty > 1 ? '×' + it.qty : '';
      });
    }
  }


  /* ---------- Panneau des choix d'un article ---------- */
  const hideOptions = () => { if (panel) panel.hidden = true; };


  const showOptions = p => {
    ooTitle.textContent = p.name;
    ooCat.textContent   = p.cat;
    ooInput.value = '';
    ooGrid.replaceChildren();


    p.opts.forEach(o => {
      const b = el('button', 'opt-chip');
      b.type = 'button';
      b.dataset.name = o.name;
      b.append(el('span', 'opt-plus', '+'), el('span', 'opt-name', o.name), el('span', 'opt-qty'));
      b.addEventListener('click', () => addItem(o.name));
      ooGrid.append(b);
    });


    results.hidden = true;
    panel.hidden = false;
    refreshAdded();
    announce(`${p.opts.length} produits disponibles pour ${p.name}.`);


    const first = $('.opt-chip', ooGrid);
    if (first) first.focus({ preventScroll: true });
  };


  const makeRow = opts => {
    const li = el('li');
    const b  = el('button', 'or-item' + (opts.custom ? ' is-custom' : ''));
    b.type = 'button';
    if (opts.name) b.dataset.name = opts.name;       // seules ces lignes passent en "✓ Ajouté"


    const thumb = el('span', 'or-thumb');
    thumb.setAttribute('aria-hidden', 'true');
    if (opts.img) {
      const im = new Image();
      im.alt = '';
      im.loading = 'lazy';
      im.src = opts.img;
      im.addEventListener('error', () => { im.remove(); thumb.textContent = '🛒'; }, { once: true });
      thumb.append(im);
    } else {
      thumb.textContent = opts.custom ? '➕' : '🛒';
    }


    const body = el('span', 'or-body');
    body.append(el('span', 'or-name', opts.title), el('span', 'or-cat', opts.sub));


    b.append(thumb, body, el('span', 'or-add' + (opts.choose ? ' or-choose' : ''), opts.choose ? 'Choisir ›' : '+ Ajouter'));
    b.addEventListener('click', opts.onClick);
    li.append(b);
    return li;
  };


  function renderResults() {
    if (!results || !input) return;
    hideOptions();
    results.replaceChildren();


    const raw    = input.value.replace(/\s+/g, ' ').trim();
    const q      = norm(raw);
    const tokens = q.split(' ').filter(Boolean);


    let matches = [];
    if (tokens.length || activeCat) {
      matches = catalog.filter(p =>
        (!activeCat || p.cat === activeCat) &&
        (tokens.length ? tokens.every(t => p.key.includes(t)) : !p.opt));   // sans saisie : les articles de la catégorie


      if (tokens.length) {                           // noms qui commencent par la saisie d'abord, articles avant produits
        const rank = p => {
          const n = norm(p.name);
          return (n.startsWith(q) ? 0 : n.includes(q) ? 1 : 2) * 2 + (p.opt ? 1 : 0);
        };
        matches.sort((a, b) => rank(a) - rank(b));
      }
      matches = matches.slice(0, tokens.length ? 10 : 12);
    }


    matches.forEach(p => {
      if (p.opt) {                                   // un produit précis (ex. Shampooing)
        results.append(makeRow({
          name: p.name,
          title: p.name,
          sub: `${p.parent} · ${p.cat}`,
          img: p.img,
          onClick: () => addItem(p.name)
        }));
      } else if (p.opts && panel) {                  // un article avec des choix (ex. Soins visage & corps)
        results.append(makeRow({
          choose: true,
          title: p.name,
          sub: `${p.cat} · ${p.opts.length} choix`,
          img: p.img,
          onClick: () => showOptions(p)
        }));
      } else {                                       // un article sans choix : ajout direct
        results.append(makeRow({
          name: p.name,
          title: p.name,
          sub: p.cat || 'Produit du catalogue',
          img: p.img,
          onClick: () => addItem(p.name)
        }));
      }
    });


    // Produit non listé : on propose de l'ajouter tel quel
    if (raw && !catalog.some(p => norm(p.name) === q)) {
      results.append(makeRow({
        custom: true,
        title: `Ajouter « ${raw} »`,
        sub: 'Produit non listé : nous le chercherons pour vous',
        onClick: () => {
          addItem(raw);
          input.value = '';
          clearBtn.hidden = true;
          renderResults();
          input.focus();
        }
      }));
    }


    results.hidden = results.children.length === 0;
    refreshAdded();


    const n = matches.length;
    announce(raw || activeCat
      ? `${n} résultat${n > 1 ? 's' : ''} dans le catalogue.`
      : '');
  }


  /* ==========================================================
     4. Branchement de la recherche, de la liste et du clavier
     ========================================================== */
  if (input && results && clearBtn) {
    input.addEventListener('input', () => {
      clearBtn.hidden = !input.value;
      renderResults();
    });


    clearBtn.addEventListener('click', () => {
      input.value = '';
      clearBtn.hidden = true;
      renderResults();
      input.focus();
    });


    input.addEventListener('keydown', e => {
      const first = $('.or-item', results);
      if (e.key === 'ArrowDown' && first) { e.preventDefault(); first.focus(); }
      else if (e.key === 'Enter') { e.preventDefault(); if (first) first.click(); }
      else if (e.key === 'Escape' && input.value) {
        input.value = '';
        clearBtn.hidden = true;
        renderResults();
      }
    });


    results.addEventListener('keydown', e => {
      const rows = $$('.or-item', results);
      const i = rows.indexOf(document.activeElement);
      if (i < 0) return;


      if (e.key === 'ArrowDown')      { e.preventDefault(); rows[Math.min(i + 1, rows.length - 1)].focus(); }
      else if (e.key === 'ArrowUp')   { e.preventDefault(); (i ? rows[i - 1] : input).focus(); }
      else if (e.key === 'Escape')    { input.focus(); }
    });


    /* Panneau des choix : retour, produit libre, Échap */
    if (panel) {
      const back = () => {
        renderResults();
        const first = $('.or-item', results);
        if (first) first.focus({ preventScroll: true });
      };


      ooBack.addEventListener('click', back);


      panel.addEventListener('keydown', e => {
        if (e.key === 'Escape') { e.preventDefault(); back(); }
      });


      ooCustom.addEventListener('submit', e => {
        e.preventDefault();
        const v = ooInput.value.replace(/\s+/g, ' ').trim();
        if (!v) return;
        addItem(v);
        ooInput.value = '';
        ooInput.focus();
      });
    }


    if (clearAll) clearAll.addEventListener('click', clearList);


    /* « Envoyer ma demande » : prépare le formulaire puis y amène le client */
    if (sendBtn) sendBtn.addEventListener('click', () => {
      if (!list.length || !form) return;


      if (subject) {
        const opt = [...subject.options].find(o => norm(o.textContent) === 'commande speciale');
        if (opt) subject.value = opt.value;
      }


      if (msg && (!msg.value.trim() || msg.value === lastAuto)) {
        lastAuto = buildAuto();
        msg.value = lastAuto;
        updateCounter();
      }


      const target = $('#message');
      if (target) goTo(target);
      const firstEmpty = $$('input[required], select[required]', form).find(f => !f.value);
      setTimeout(() => (firstEmpty || msg).focus({ preventScroll: true }), reduced ? 0 : 600);
    });


    // Lien depuis une autre page : contact.html?produit=Riz#commande
    const wanted = new URLSearchParams(location.search).get('produit');
    if (wanted) {
      addItem(wanted);
      setTimeout(() => { const t = $('#commande'); if (t) goTo(t); }, 150);
    }


    renderList();


    // Catalogue : données partagées d'abord, lecture de services.html en secours
    catalog = fromGlobal();
    if (catalog.length) {
      attachOptions();
      renderChips();
      renderResults();
    } else {
      loadFromServices().then(found => {
        catalog = found;
        if (catalog.length) {
          attachOptions();
          renderChips();
        }
        renderResults();
      });
    }
  }


  /* ==========================================================
     5. Formulaire : compteur, validation, envoi sans rechargement
     ========================================================== */
  if (form) {
    const submitBtn = $('#submitBtn');
    const okBox     = $('#formSuccess');
    const errBox    = $('#formError');
    const again     = $('#formAgain');


    if (msg) {
      msg.addEventListener('input', updateCounter);
      updateCounter();
    }


    form.addEventListener('submit', async e => {
      e.preventDefault();
      errBox.hidden = true;
      form.classList.add('was-validated');


      if (!form.checkValidity()) {
        const bad = $(':invalid', form);
        if (bad) bad.focus();
        return;
      }


      const trap = $('[name="_gotcha"]', form);
      if (trap && trap.value) return;                // robot : on ignore silencieusement


      submitBtn.classList.add('is-busy');
      submitBtn.disabled = true;


      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' }
        });
        if (!res.ok) throw new Error('envoi refusé');


        form.hidden = true;
        okBox.hidden = false;
        okBox.focus();
        clearList();                                 // la demande est partie : on vide la liste
      } catch {
        errBox.hidden = false;
        errBox.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      } finally {
        submitBtn.classList.remove('is-busy');
        submitBtn.disabled = false;
      }
    });


    if (again) again.addEventListener('click', () => {
      form.reset();
      form.classList.remove('was-validated');
      lastAuto = null;
      updateCounter();
      okBox.hidden = true;
      form.hidden = false;
      $('#nom').focus();
    });
  }


  /* ==========================================================
     6. Animations 
     ========================================================== */
  try {
    if (typeof reveal === 'function') {
      reveal('.order-card');
      reveal('.order-list-card');
      reveal('.contact-info');
      reveal('.contact-card');
      reveal('.map-card');
    }
  } catch (err) { console.warn('reveal() a échoué :', err); }


  const mapFrame  = $('[data-map]');
  const mapIframe = mapFrame && $('iframe', mapFrame);


  if (mapIframe) {
    // Le CSS masque le squelette uniquement avec la classe « is-loaded »
    const ready = () => mapFrame.classList.add('is-loaded');
    mapIframe.addEventListener('load', ready, { once: true });

    // Sécurité : si l'événement « load » n'arrive jamais, on retire quand même
    // le squelette. Le délai ne démarre que lorsque la carte est visible
    // (l'iframe est en loading="lazy", elle ne charge pas avant).
    const startSafety = () => setTimeout(ready, 8000);

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (!entries.some(e => e.isIntersecting)) return;
        io.disconnect();
        startSafety();
      }, { rootMargin: '200px' });
      io.observe(mapFrame);
    } else {
      startSafety();
    }
  }
})();