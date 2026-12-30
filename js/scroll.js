(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progressBar = document.querySelector('.scroll-progress');
  const heroGraphic = document.querySelector('.hero-graphic');
  const heroSection = document.querySelector('.hero');

  // Scroll progress bar & subtle hero graphic parallax
  let ticking = false;
  const updateScrollEffects = () => {
    ticking = false;
    const doc = document.documentElement;
    const maxScroll = doc.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio})`;
    }

    if (!reducedMotion && heroGraphic && heroSection) {
      const rect = heroSection.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        const offset = Math.max(-18, Math.min(18, window.scrollY * 0.04));
        heroGraphic.style.setProperty('--py', `${offset.toFixed(1)}px`);
      }
    }
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollEffects);
      ticking = true;
    }
  }, { passive: true });
  updateScrollEffects();

  // Ambient pointer aura for desktop fine pointers
  const cursorAura = document.querySelector('.cursor-aura');
  if (!reducedMotion && cursorAura && window.matchMedia('(pointer: fine)').matches) {
    let auraFrame = false;
    let mx = -500;
    let my = -500;

    window.addEventListener('pointermove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      cursorAura.classList.add('is-active');
      if (!auraFrame) {
        auraFrame = true;
        window.requestAnimationFrame(() => {
          cursorAura.style.setProperty('--cx', `${mx}px`);
          cursorAura.style.setProperty('--cy', `${my}px`);
          auraFrame = false;
        });
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      cursorAura.classList.remove('is-active');
    });
  }

  // Reveal animations
  if ('IntersectionObserver' in window) {
    document.body.classList.add('js');
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('show');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

    // Smooth count-up animation for strip metrics
    const countEls = Array.from(document.querySelectorAll('[data-count]'));
    if (!reducedMotion && countEls.length) {
      const countObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          countObserver.unobserve(el);
          const target = parseInt(el.dataset.count, 10);
          const suffix = el.dataset.suffix || '';
          const pad = parseInt(el.dataset.pad || '0', 10);
          const duration = 900;
          const start = performance.now();

          const step = (now) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            const val = Math.round(eased * target);
            const formatted = pad ? String(val).padStart(pad, '0') : String(val);
            el.textContent = formatted + suffix;
            if (p < 1) window.requestAnimationFrame(step);
          };
          window.requestAnimationFrame(step);
        });
      }, { threshold: 0.35 });

      countEls.forEach((el) => countObserver.observe(el));
    }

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
    }, { rootMargin: '-40% 0px -45% 0px' });

    sections.forEach((sec) => spyObserver.observe(sec));

    // Hide floating CTA when contact section or footer is visible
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

  // Dispersed Wave-Form Particle Field (#atmosphere background)
  const waveCanvas = document.querySelector('.wave-particles');
  const atmoSection = document.querySelector('#atmosphere');
  if (waveCanvas && atmoSection) {
    const ctx = waveCanvas.getContext('2d');
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let inView = false;
    let time = 0;
    let pointerX = -9999;
    let pointerY = -9999;

    const palette = [
      'rgba(240, 215, 156, ', // champagne gold highlight
      'rgba(214, 179, 107, ', // brand gold
      'rgba(214, 179, 107, ', // weighted brand gold
      'rgba(247, 241, 229, ', // warm ivory
      'rgba(110, 158, 208, '  // subtle sapphire dust
    ];

    const count = 920;
    const particles = Array.from({ length: count }, (_, i) => {
      const band = i % 3;
      const spreadSign = Math.random() < 0.5 ? -1 : 1;
      // Concentrated near wave crest, dispersed organically outward
      const dispersion = spreadSign * Math.pow(Math.random(), 1.85);
      return {
        nx: Math.random(),
        band,
        dispersion,
        radius: 0.75 + Math.random() * 1.65,
        alpha: 0.14 + Math.random() * 0.62,
        speed: 0.55 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)]
      };
    });

    const resize = () => {
      const rect = atmoSection.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      waveCanvas.width = Math.floor(width * dpr);
      waveCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (t) => {
      ctx.clearRect(0, 0, width, height);
      const baseY = height * 0.48;
      const maxSpread = Math.min(180, height * 0.28);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const x = p.nx * width;

        // Harmonic wave curves creating an organic dispersed ribbon
        const wave1 = Math.sin(p.nx * 5.2 - t * 0.55 + p.band * 1.15) * (height * 0.14);
        const wave2 = Math.cos(p.nx * 9.4 + t * 0.35 + p.band * 0.7) * (height * 0.055);
        const bandShift = (p.band - 1) * (height * 0.09);
        const drift = Math.sin(t * p.speed + p.phase) * 7;

        let y = baseY + bandShift + wave1 + wave2 + p.dispersion * maxSpread + drift;

        // Subtle interactive cursor wave ripple
        const dx = x - pointerX;
        const dy = y - pointerY;
        const distSq = dx * dx + dy * dy;
        if (distSq < 19600) {
          const dist = Math.sqrt(distSq);
          const force = (1 - dist / 140) * 18;
          y += (dy >= 0 ? 1 : -1) * force;
        }

        const shimmer = 0.78 + 0.22 * Math.sin(t * 1.4 + p.phase);
        const edgeFade = Math.sin(p.nx * Math.PI);
        const a = Math.max(0.03, p.alpha * shimmer * (0.35 + 0.65 * edgeFade));

        ctx.fillStyle = `${p.color}${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = () => {
      if (!inView) {
        rafId = 0;
        return;
      }
      time += 0.014;
      drawFrame(time);
      rafId = window.requestAnimationFrame(tick);
    };

    resize();
    drawFrame(0.6);

    if (!reducedMotion) {
      if (window.matchMedia('(pointer: fine)').matches) {
        atmoSection.addEventListener('pointermove', (e) => {
          const rect = atmoSection.getBoundingClientRect();
          pointerX = e.clientX - rect.left;
          pointerY = e.clientY - rect.top;
        }, { passive: true });
        atmoSection.addEventListener('pointerleave', () => {
          pointerX = -9999;
          pointerY = -9999;
        });
      }

      if ('IntersectionObserver' in window) {
        const waveObserver = new IntersectionObserver((entries) => {
          inView = entries[0].isIntersecting;
          if (inView && !rafId) rafId = window.requestAnimationFrame(tick);
        }, { threshold: 0.01 });
        waveObserver.observe(atmoSection);
      } else {
        inView = true;
        rafId = window.requestAnimationFrame(tick);
      }
    }

    window.addEventListener('resize', () => {
      resize();
      if (reducedMotion || !inView) drawFrame(time || 0.6);
    }, { passive: true });
  }
})();
