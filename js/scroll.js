(() => {
  'use strict';
  const progressBar = document.querySelector('.scroll-progress');
  const reducedMotion = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
  const heroDossier = document.querySelector('.hero-dossier');
  const heroSection = document.querySelector('.hero');

  // Scroll progress bar & subtle GPU dossier drift
  let ticking = false;
  const updateScroll = () => {
    ticking = false;
    const doc = document.documentElement;
    const maxScroll = doc.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio})`;
    }

    if (!reducedMotion && heroDossier && heroSection) {
      const rect = heroSection.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        const offset = Math.max(-16, Math.min(16, window.scrollY * 0.035));
        heroDossier.style.setProperty('--py', `${offset.toFixed(1)}px`);
      }
    }
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateScroll);
      ticking = true;
    }
  }, { passive: true });
  updateScroll();

  if ('IntersectionObserver' in window) {
    document.body.classList.add('js');

    // Choreographed editorial & curtain reveals
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('show');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -36px 0px' });

    document.querySelectorAll('.reveal, .curtain-frame').forEach((el) => revealObserver.observe(el));

    // Active section scroll-spy
    const navLinks = Array.from(document.querySelectorAll('.primary-nav a[href^="#"]'));
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);

    const spyObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            if (link.getAttribute('href') === id) {
              link.setAttribute('aria-current', 'true');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        }
      });
    }, { rootMargin: '-38% 0px -48% 0px' });

    sections.forEach((sec) => spyObserver.observe(sec));

    // Hide floating WhatsApp pill when contact section or footer is visible
    const floatCta = document.querySelector('.float-cta');
    const hideTargets = document.querySelectorAll('#contact, footer');
    if (floatCta && hideTargets.length) {
      const visibleSet = new Set();
      const dockObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visibleSet.add(entry.target);
          else visibleSet.delete(entry.target);
        });
        floatCta.classList.toggle('is-hidden', visibleSet.size > 0);
      }, { threshold: 0.05 });

      hideTargets.forEach((el) => dockObserver.observe(el));
    }
  }
})();
