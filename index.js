/* ----- Scroll animations (reveal() comes from main.js) ----- */
reveal('.product-card');
reveal('.section-title');
reveal('.reviews-carousel');

/* ----- Clients satisfaits ----- */
reveal('.happy-media');
reveal('.happy-text');

(() => {
  const img = document.querySelector('.happy-media img');
  if (!img) return;
  const missing = () => img.parentElement.classList.add('no-img');
  img.addEventListener('error', missing);
  if (img.complete && !img.naturalWidth) missing();   // erreur avant le chargement du script
})();

/* ----- Reviews carousel ----- */
(() => {
  'use strict';

  // ⚠️ Placeholder reviews: replace them with REAL customer reviews
 const reviews = [
  {
    name: 'Marie-Claire J.',          // first name + initial
    service: 'Produits alimentaires',             // service the customer used
    rating: 5,                        // number of stars, from 1 to 5
    text: "J'adore acheter a Caribbean, mes produits sont toujours frais."
  },
  {
    name: 'Jean Pierre ',
    service: 'Pâtisserie',
    rating: 4,
    text: "La meilleure patisserie que j'ai jamais goute."
  },
  {
    name: 'Georginio',
    service: "Articles pour les fetes", 
    rating: 5,
    text: "Venez a Caribbean je vous jure que ce sera le meilleur choix de votre vie."
  }
  ,
  {
    name: 'Hans',
    rating: 4.5,
    service: "Varietes de produits", 
    text: "One of Haiti's leading supermarkets, offering a wide selection of food and household products, both locally made and imported. Customers enjoy ample on-site parking and a secure environment, with guards patrolling the grounds at all times.."
  }
  ,
  {
    name: 'Paolo',
    service: "Customer service/bakery/parking", 
    rating: 5,
    text: "Best Establishment in Haiti, great costumer service. the most assorted Market in the Caribbean. The bakery is top quality. Parking is safe and space for everyone."
  }
  ,
  {
    name: 'Andrew',
    service: "Bakery/fast food", 
    rating: 5,
    text: "Really like this grocery store. You can find pretty much whatever you're looking for at reasonable prices for Haiti. Don't miss out on the bakery items which include sandwiches, pizza, pastries and more - all are delicious and not badly priced.."
  },
  {
    name: 'Jeanette',
    service: "Restaurant", 
    rating: 5,
    text: "A little crowded and noisy but I visited on Saturday. The food was good."
  },
  {
    name: 'Nathan JB',
    service: "Parking", 
    rating: 5,
    text: "Well-equipped supermarket with ample parking."
  },
  {
    name: 'Kyara',
    service: "Produits laitiers/Customer service", 
    rating: 5,
    text: "Wide variety of imported products including dairy, wines, and beers. It’s very clean, and the employees assist you with a smile.."
  }
];

  const track   = document.getElementById('reviewsTrack');
  const dotsBox = document.getElementById('reviewsDots');
  const summary = document.getElementById('reviewsSummary');
  if (!track || !dotsBox) return;

  const viewport = track.parentElement;
  const carousel = viewport.parentElement;
  const prev = carousel.querySelector('.reviews-prev');
  const next = carousel.querySelector('.reviews-next');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);

  /* Build the slides */
  track.innerHTML = reviews.map(r => `
    <div class="review-slide">
      <figure class="review-card">
        <div class="review-stars" role="img" aria-label="${r.rating} étoiles sur 5">${stars(r.rating)}</div>
        <blockquote class="review-text">${r.text}</blockquote>
        <figcaption class="review-author">
          <span class="review-avatar" aria-hidden="true">${r.name.charAt(0)}</span>
          <span>
            <span class="review-name">${r.name}</span>
            <span class="review-service">${r.service}</span>
          </span>
        </figcaption>
      </figure>
    </div>`).join('');

  /* Average rating, computed from the data above */
  if (summary) {
    const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    summary.innerHTML =
      `<span class="stars">${stars(Math.round(avg))}</span>` +
      `${avg.toFixed(1).replace('.', ',')} / 5 · ${reviews.length} avis`;
  }

  /* State */
  let index = 0;
  let perView = 1;
  let timer = null;

  const maxIndex = () => Math.max(0, reviews.length - perView);

  const update = () => {
    track.style.transform = `translateX(${(-index * 100) / perView}%)`;
    [...dotsBox.children].forEach((dot, i) => {
      const on = i === index;
      dot.classList.toggle('active', on);
      if (on) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  };

  const goTo = i => {
    const max = maxIndex();
    index = i > max ? 0 : i < 0 ? max : i;     // loops around
    update();
  };

  /* Autoplay (paused on hover/focus, disabled if reduced motion) */
  const stop  = () => clearInterval(timer);
  const start = () => {
    stop();
    if (!reduced) timer = setInterval(() => goTo(index + 1), 6000);
  };

  const buildDots = () => {
    dotsBox.innerHTML = '';
    for (let i = 0; i <= maxIndex(); i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', `Aller à l'avis ${i + 1}`);
      dot.addEventListener('click', () => { goTo(i); start(); });
      dotsBox.appendChild(dot);
    }
  };

  /* Cards per screen: set in CSS (--per-view), read here */
  const readPerView = () => {
    const v = parseInt(getComputedStyle(track).getPropertyValue('--per-view'), 10) || 1;
    if (v === perView && dotsBox.children.length) return;
    perView = v;
    index = Math.min(index, maxIndex());
    buildDots();
    update();
  };

  prev.addEventListener('click', () => { goTo(index - 1); start(); });
  next.addEventListener('click', () => { goTo(index + 1); start(); });

  carousel.addEventListener('mouseenter', stop);
  carousel.addEventListener('mouseleave', start);
  carousel.addEventListener('focusin', stop);
  carousel.addEventListener('focusout', start);

  /* Swipe on touch screens */
  let startX = null;
  viewport.addEventListener('pointerdown', e => { startX = e.clientX; });
  viewport.addEventListener('pointercancel', () => { startX = null; });
  viewport.addEventListener('pointerup', e => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) { goTo(index + (dx < 0 ? 1 : -1)); start(); }
  });

  window.addEventListener('resize', readPerView);
  readPerView();
  start();
})();