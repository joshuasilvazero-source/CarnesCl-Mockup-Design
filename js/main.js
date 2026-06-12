// Nav scroll shadow
const nav = document.getElementById('main-nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 20);
});

// ── MOBILE NAV ────────────────────────────────────────────────────
(function () {
  const hamburger = document.getElementById('nav-hamburger');
  const mobileMenu = document.getElementById('nav-mobile-menu');
  if (!hamburger || !mobileMenu) return;

  function openMenu() {
    mobileMenu.classList.add('open');
    hamburger.classList.add('active');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    mobileMenu.classList.contains('open') ? closeMenu() : openMenu();
  });

  // Close on link click
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

  // Close on Escape
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
})();

// ── DEALS CAROUSEL ────────────────────────────────────────────────
(function () {
  const track    = document.getElementById('deals-track');
  const dotsWrap = document.getElementById('deals-dots');
  const prevBtn  = document.getElementById('deals-prev');
  const nextBtn  = document.getElementById('deals-next');
  const outer    = document.querySelector('.deals-carousel-outer');

  if (!track) return;

  const cards = Array.from(track.querySelectorAll('.deal-card'));
  const total = cards.length;
  let current  = 0;
  let autoTimer = null;
  let VISIBLE  = getVisible();
  let maxIdx   = Math.max(0, total - VISIBLE);

  function getVisible() {
    if (window.innerWidth <= 480) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 4;
  }

  function buildDots() {
    dotsWrap.innerHTML = '';
    maxIdx = Math.max(0, total - VISIBLE);
    for (let i = 0; i <= maxIdx; i++) {
      const dot = document.createElement('button');
      dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Ir a oferta ' + (i + 1));
      dot.addEventListener('click', () => { goTo(i); resetAuto(); });
      dotsWrap.appendChild(dot);
    }
  }

  function goTo(idx) {
    maxIdx = Math.max(0, total - VISIBLE);
    current = Math.max(0, Math.min(idx, maxIdx));

    const cardW = cards[0].offsetWidth + 20;
    track.style.transform = 'translateX(-' + (current * cardW) + 'px)';

    const dots = Array.from(dotsWrap.querySelectorAll('.carousel-dot'));
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === maxIdx;
  }

  prevBtn.addEventListener('click', () => { goTo(current - 1); resetAuto(); });
  nextBtn.addEventListener('click', () => { goTo(current + 1); resetAuto(); });

  function startAuto() {
    autoTimer = setInterval(() => {
      maxIdx = Math.max(0, total - VISIBLE);
      goTo(current < maxIdx ? current + 1 : 0);
    }, 4500);
  }
  function resetAuto() {
    clearInterval(autoTimer);
    startAuto();
  }

  if (outer) {
    outer.addEventListener('mouseenter', () => clearInterval(autoTimer));
    outer.addEventListener('mouseleave', startAuto);
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const newVisible = getVisible();
      if (newVisible !== VISIBLE) {
        VISIBLE = newVisible;
        buildDots();
      }
      goTo(Math.min(current, Math.max(0, total - VISIBLE)));
    }, 120);
  });

  // Touch/swipe support
  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const delta = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 40) {
      delta > 0 ? goTo(current + 1) : goTo(current - 1);
      resetAuto();
    }
  }, { passive: true });

  buildDots();
  goTo(0);
  startAuto();
})();
