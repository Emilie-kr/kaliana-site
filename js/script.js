// Nav sticky border on scroll
const nav = document.querySelector('.nav');
if (nav) {
  const onScroll = () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// Reveal on scroll
const reveals = document.querySelectorAll('.reveal');
if (reveals.length) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  reveals.forEach((el) => io.observe(el));
}

// Marquee duplication (pour boucle infinie sans saut)
const tracks = document.querySelectorAll('.marquee__track');
tracks.forEach((track) => {
  track.innerHTML += track.innerHTML;
});

// Filtres page Réalisations
const filters = document.querySelectorAll('.filter');
const cards = document.querySelectorAll('[data-tags]');
filters.forEach((btn) => {
  btn.addEventListener('click', () => {
    filters.forEach(f => f.classList.remove('is-active'));
    btn.classList.add('is-active');
    const tag = btn.dataset.filter;
    cards.forEach((card) => {
      const tags = card.dataset.tags.split(' ');
      card.style.display = (tag === 'all' || tags.includes(tag)) ? '' : 'none';
    });
  });
});

// Menu overlay (home)
const menuToggle = document.querySelector('.menu-toggle');
const menuOverlay = document.querySelector('.menu-overlay');
const menuClose = document.querySelector('.menu-overlay__close');
if (menuToggle && menuOverlay) {
  menuToggle.addEventListener('click', () => {
    menuOverlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  });
}
if (menuClose && menuOverlay) {
  menuClose.addEventListener('click', () => {
    menuOverlay.classList.remove('is-open');
    document.body.style.overflow = '';
  });
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menuOverlay?.classList.contains('is-open')) {
    menuOverlay.classList.remove('is-open');
    document.body.style.overflow = '';
  }
});

// Hide fixed-nav when footer is visible
const fixedNav = document.querySelector('.fixed-nav');
const footer = document.querySelector('.footer');
if (fixedNav && footer) {
  const footerObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      fixedNav.classList.toggle('is-hidden', e.isIntersecting);
    });
  }, { threshold: 0.05 });
  footerObs.observe(footer);
}

// Service menu toggle (pages penser/creer/diffuser)
document.querySelectorAll('.svc-layout').forEach((layout) => {
  const items = layout.querySelectorAll('.svc-menu__item');
  const descs = layout.querySelectorAll('.svc-desc');
  items.forEach((item) => {
    item.addEventListener('click', () => {
      const idx = item.dataset.index;
      items.forEach(i => i.classList.remove('is-active'));
      item.classList.add('is-active');
      descs.forEach(d => d.classList.remove('is-visible'));
      layout.querySelector('.svc-desc[data-index="' + idx + '"]').classList.add('is-visible');
    });
  });
});

// Carousel auto-scroll + effet arc de cercle
// Les cartes scrollent horizontalement, et chaque carte se positionne sur un arc
// (rotation et offset Y calculés en fonction de la distance au centre du viewport)
const autoCarousel = document.querySelector('[data-carousel-autoscroll]');
if (autoCarousel) {
  // Duplique une fois : 3 cartes -> 6 cartes, loop seamless avec translateX(-50%)
  if (!autoCarousel.dataset.duplicated) {
    autoCarousel.innerHTML += autoCarousel.innerHTML;
    autoCarousel.dataset.duplicated = 'true';
  }

  const cards = autoCarousel.querySelectorAll('.carousel-card');

  function updateArc() {
    const vw = window.innerWidth;
    const cx = vw / 2;
    const maxDist = vw * 0.55;
    const maxRotation = 16;   // degrés max aux extrémités
    const maxYOffset = 90;    // px : les cartes des bords descendent (arc bas)

    cards.forEach((card) => {
      const r = card.getBoundingClientRect();
      // ignore les cartes complètement hors viewport (perf)
      if (r.right < -200 || r.left > vw + 200) {
        card.style.visibility = 'hidden';
        return;
      }
      card.style.visibility = 'visible';

      const cardCx = r.left + r.width / 2;
      const dist = Math.max(-1, Math.min(1, (cardCx - cx) / maxDist));
      const rot = dist * maxRotation;
      // courbe parabolique : centre haut, bords bas (arc)
      const yOff = Math.pow(dist, 2) * maxYOffset;

      card.style.transform = `rotate(${rot}deg) translateY(${yOff}px)`;
    });

    requestAnimationFrame(updateArc);
  }

  // Démarre une fois que le layout est calculé
  requestAnimationFrame(updateArc);
}
