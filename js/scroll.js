(() => {
  'use strict';
  const reducedMotion = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
  const finePointer = typeof window.matchMedia === 'function'
    ? window.matchMedia('(pointer: fine)').matches
    : false;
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
  if (!reducedMotion && cursorAura && finePointer) {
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

    // Horizontal spotlight sweep on precision .strip
    const stripBand = document.querySelector('.strip');
    if (!reducedMotion && stripBand && finePointer) {
      stripBand.addEventListener('pointermove', (e) => {
        const rect = stripBand.getBoundingClientRect();
        stripBand.style.setProperty('--strip-x', `${(e.clientX - rect.left).toFixed(1)}px`);
      }, { passive: true });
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

  // Stagnant Diffusion-Waves Particle Artwork (#atmosphere background)
  const waveCanvas = document.querySelector('.wave-particles');
  const atmoSection = document.querySelector('#atmosphere');
  if (waveCanvas && atmoSection && typeof waveCanvas.getContext === 'function') {
    const ctx = waveCanvas.getContext('2d');
    if (ctx) {
      let lastW = 0;
      let lastH = 0;
      let resizeTimer = 0;

      // Deterministic PRNG (Mulberry32) so diffusion pattern stays fixed & sharp
      const createRng = (seed) => {
        let s = seed >>> 0;
        return () => {
          s = (s + 0x6D2B79F5) >>> 0;
          let t = Math.imul(s ^ (s >>> 15), 1 | s);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      };

      // Box-Muller Gaussian normal sample clamped for controlled diffusion
      const sampleGaussian = (rng) => {
        const u1 = Math.max(1e-6, rng());
        const u2 = rng();
        const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
        return Math.max(-3.2, Math.min(3.2, z));
      };

      const renderDiffusionWaves = () => {
        const rect = atmoSection.getBoundingClientRect();
        const width = Math.round(rect.width);
        const height = Math.round(rect.height);
        if (!Number.isFinite(width) || !Number.isFinite(height) || width < 10 || height < 10) return;
        if (width === lastW && height === lastH) return;
        lastW = width;
        lastH = height;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        waveCanvas.width = Math.floor(width * dpr);
        waveCanvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        const waves = [
          { base: 0.24, amp1: 0.085, freq1: 4.1, phase1: 0.4,  amp2: 0.032, freq2: 8.6, phase2: 1.2, sigma: 38, stroke: 'rgba(214, 179, 107, 0.09)' },
          { base: 0.41, amp1: 0.115, freq1: 3.4, phase1: 1.85, amp2: 0.042, freq2: 7.2, phase2: 0.5, sigma: 54, stroke: 'rgba(109, 184, 255, 0.07)' },
          { base: 0.59, amp1: 0.095, freq1: 4.8, phase1: 3.1,  amp2: 0.036, freq2: 9.4, phase2: 2.3, sigma: 48, stroke: 'rgba(240, 215, 156, 0.08)' },
          { base: 0.77, amp1: 0.075, freq1: 3.9, phase1: 4.4,  amp2: 0.025, freq2: 6.8, phase2: 1.7, sigma: 40, stroke: 'rgba(240, 118, 151, 0.06)' }
        ];

        const waveY = (w, nx) => {
          const y0 = height * w.base;
          const h1 = Math.sin(nx * w.freq1 + w.phase1) * (height * w.amp1);
          const h2 = Math.cos(nx * w.freq2 + w.phase2) * (height * w.amp2);
          return y0 + h1 + h2;
        };

        // 1. Subtle architectural iso-contour wave filaments beneath particles
        for (let wIdx = 0; wIdx < waves.length; wIdx++) {
          const w = waves[wIdx];
          ctx.beginPath();
          const steps = 140;
          for (let s = 0; s <= steps; s++) {
            const nx = s / steps;
            const x = nx * width;
            const y = waveY(w, nx);
            if (s === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = w.stroke;
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }

        // 2. Stagnant diffused particle field seeded deterministically
        const rng = createRng(0x43525831);
        const total = width < 640 ? 950 : 1650;

        for (let i = 0; i < total; i++) {
          const w = waves[i % waves.length];
          const nx = rng();
          const x = nx * width;

          // Diffusion swells widen cleanly at crests and focus tightly at inflection nodes
          const crestMod = 0.45 + 0.85 * Math.abs(Math.sin(nx * w.freq1 + w.phase1));
          const z = sampleGaussian(rng);
          const absZ = Math.abs(z);
          const y = waveY(w, nx) + z * w.sigma * crestMod;

          if (y < -4 || y > height + 4) continue;

          // Horizontal edge vignette so particles dissolve seamlessly at viewport edges
          const edgeFade = Math.pow(Math.sin(nx * Math.PI), 0.55);
          let rgb = '214, 179, 107';
          let radius = 0.7;
          let alpha = 0.25;

          if (absZ < 0.45) {
            rgb = rng() < 0.45 ? '247, 241, 229' : '240, 215, 156';
            radius = 1.25 + rng() * 1.15;
            alpha = 0.45 + rng() * 0.4;
          } else if (absZ < 1.35) {
            rgb = rng() < 0.3 ? '109, 184, 255' : '214, 179, 107';
            radius = 0.85 + rng() * 0.85;
            alpha = 0.22 + rng() * 0.32;
          } else {
            rgb = rng() < 0.38 ? '240, 118, 151' : '184, 194, 204';
            radius = 0.5 + rng() * 0.55;
            alpha = 0.08 + rng() * 0.16;
          }

          const finalAlpha = Math.max(0.02, alpha * edgeFade);
          ctx.fillStyle = `rgba(${rgb}, ${finalAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      };

      renderDiffusionWaves();

      const scheduleRender = () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(renderDiffusionWaves, 120);
      };

      if ('ResizeObserver' in window) {
        try {
          const ro = new ResizeObserver(scheduleRender);
          ro.observe(atmoSection);
        } catch {
          window.addEventListener('resize', scheduleRender, { passive: true });
        }
      } else {
        window.addEventListener('resize', scheduleRender, { passive: true });
      }
    }
  }
})();
