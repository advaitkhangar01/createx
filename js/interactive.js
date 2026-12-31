(() => {
  'use strict';

  // Mobile navigation drawer
  const menuBtn = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.primary-nav');

  const closeMenu = () => {
    if (!nav || !menuBtn) return;
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  };

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        closeMenu();
        menuBtn.focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (nav.classList.contains('open') && !nav.contains(e.target) && !menuBtn.contains(e.target)) {
        closeMenu();
      }
    });
  }

  // Interactive Five Disciplines switcher
  const tabs = Array.from(document.querySelectorAll('.world-tab'));
  const panels = Array.from(document.querySelectorAll('.world-panel'));

  const activateTab = (tab, scrollCard = false) => {
    const targetId = tab.getAttribute('aria-controls');
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
    panels.forEach((p) => {
      const match = p.id === targetId;
      p.classList.toggle('is-active', match);
      if (match && scrollCard && window.innerWidth <= 960) {
        p.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
      }
    });
  };

  tabs.forEach((tab, index) => {
    const preloadDisciplineImg = () => {
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      const img = panel ? panel.querySelector('img.world-photo') : null;
      if (img && img.currentSrc) return;
      if (img && img.dataset.preloaded !== '1') {
        img.dataset.preloaded = '1';
        img.loading = 'eager';
      }
    };

    tab.addEventListener('pointerenter', preloadDisciplineImg, { passive: true });
    tab.addEventListener('focus', preloadDisciplineImg, { passive: true });
    tab.addEventListener('click', () => activateTab(tab, true));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        const next = tabs[(index + 1) % tabs.length];
        next.focus();
        activateTab(next, true);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = tabs[(index - 1 + tabs.length) % tabs.length];
        prev.focus();
        activateTab(prev, true);
      }
    });
  });

  // Bento gallery tiles jump to #expertise and activate the matching discipline
  document.querySelectorAll('[data-world-target]').forEach((tile) => {
    tile.addEventListener('click', () => {
      const targetTab = document.getElementById(tile.dataset.worldTarget);
      if (targetTab) activateTab(targetTab, true);
    });
  });

  // Interactive 2.5D Isometric Capabilities (inline benefit toggles & subtle pointer tilt)
  const capCards = Array.from(document.querySelectorAll('.diorama-card'));
  capCards.forEach((card) => {
    const moreBtn = card.querySelector('.diorama-more-btn');
    const note = moreBtn ? document.getElementById(moreBtn.getAttribute('aria-controls')) : null;
    if (moreBtn && note) {
      moreBtn.addEventListener('click', () => {
        const nextOpen = moreBtn.getAttribute('aria-expanded') !== 'true';
        moreBtn.setAttribute('aria-expanded', String(nextOpen));
        moreBtn.textContent = nextOpen ? 'Hide note ×' : 'What this saves you +';
        note.hidden = !nextOpen;
      });
    }
  });

  const canTilt = typeof window.matchMedia === 'function'
    && window.matchMedia('(pointer: fine)').matches
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (canTilt) {
    capCards.forEach((card) => {
      let rafId = 0;
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          card.style.setProperty('--rx', `${(-y * 4).toFixed(2)}deg`);
          card.style.setProperty('--ry', `${(x * 4).toFixed(2)}deg`);
        });
      });
      card.addEventListener('pointerleave', () => {
        if (rafId) cancelAnimationFrame(rafId);
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  // Interactive 4-Chapter Sleek Courtyard Storyboard
  const flowShell = document.querySelector('.flow-shell');
  const flowTabs = Array.from(document.querySelectorAll('.flow-tab'));
  const flowScenes = Array.from(document.querySelectorAll('.flow-scene'));
  const flowPanes = Array.from(document.querySelectorAll('.flow-dossier-pane'));
  const flowCounter = document.getElementById('flow-counter');
  const flowPrev = document.getElementById('flow-prev');
  const flowNext = document.getElementById('flow-next');
  const flowViewport = document.querySelector('.flow-viewport');
  let activeFlowStep = 1;

  const preloadFlowStep = (stepNum) => {
    const scene = flowScenes.find((s) => Number(s.dataset.stepPanel) === Number(stepNum));
    const img = scene ? scene.querySelector('img') : null;
    if (img && img.dataset.preloaded !== '1') {
      img.dataset.preloaded = '1';
      img.loading = 'eager';
    }
  };

  const activateStep = (stepNum) => {
    const total = flowTabs.length || 4;
    const normalized = ((Number(stepNum) - 1 + total) % total) + 1;
    activeFlowStep = normalized;
    if (flowShell) flowShell.dataset.activeStep = String(normalized);
    if (flowCounter) flowCounter.textContent = `Chapter 0${normalized} / 0${total}`;

    flowTabs.forEach((btn) => {
      const active = Number(btn.dataset.step) === normalized;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    flowScenes.forEach((scene) => {
      scene.classList.toggle('is-active', Number(scene.dataset.stepPanel) === normalized);
    });
    flowPanes.forEach((pane) => {
      pane.classList.toggle('is-active', Number(pane.dataset.stepDetail) === normalized);
    });

    preloadFlowStep(normalized);
    preloadFlowStep((normalized % total) + 1);
  };

  flowTabs.forEach((btn, idx) => {
    const num = Number(btn.dataset.step);
    btn.addEventListener('pointerenter', () => preloadFlowStep(num), { passive: true });
    btn.addEventListener('focus', () => preloadFlowStep(num), { passive: true });
    btn.addEventListener('click', () => activateStep(num));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        const nextBtn = flowTabs[(idx + 1) % flowTabs.length];
        nextBtn.focus();
        activateStep(nextBtn.dataset.step);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const prevBtn = flowTabs[(idx - 1 + flowTabs.length) % flowTabs.length];
        prevBtn.focus();
        activateStep(prevBtn.dataset.step);
      }
    });
  });

  if (flowPrev) {
    flowPrev.addEventListener('click', () => activateStep(activeFlowStep - 1));
  }
  if (flowNext) {
    flowNext.addEventListener('click', () => activateStep(activeFlowStep + 1));
  }

  // Touch swipe navigation on the courtyard diorama stage
  if (flowViewport) {
    let touchStartX = 0;
    flowViewport.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    flowViewport.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 42) {
        activateStep(dx < 0 ? activeFlowStep + 1 : activeFlowStep - 1);
      }
    }, { passive: true });
  }

  // Quick-copy contact controls
  document.querySelectorAll('.quick-copy').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.copy;
      if (!val) return;
      try {
        await navigator.clipboard.writeText(val);
        const orig = btn.textContent;
        btn.textContent = 'Copied ✓';
        setTimeout(() => { btn.textContent = orig; }, 1800);
      } catch {}
    });
  });

  // Consultation Brief Form & Instant WhatsApp Handoff
  const form = document.querySelector('#brief');
  const subjectInput = document.querySelector('#brief-subject');
  const submitBtn = document.querySelector('#submit-brief');
  const statusEl = document.querySelector('#status');
  const briefLiveTag = document.getElementById('brief-live-tag');

  const updateLiveTag = () => {
    if (!briefLiveTag) return;
    const activeType = document.querySelector('.pill-group[data-pill-target="brief-type"] .choice-pill.is-active');
    const activeBudget = document.querySelector('.pill-group[data-pill-target="brief-budget"] .choice-pill.is-active');
    const tLabel = activeType ? activeType.textContent.trim() : 'Weddings';
    const bLabel = activeBudget ? activeBudget.textContent.trim() : 'Discuss';
    briefLiveTag.textContent = `${tLabel} · ${bLabel}`;
  };

  const selectPillValue = (group, value) => {
    const targetInput = document.getElementById(group.dataset.pillTarget);
    if (targetInput) targetInput.value = value;
    if (group.dataset.pillTarget === 'brief-type' && subjectInput) {
      subjectInput.value = `Createx Concepts Enquiry — ${value}`;
    }
    group.querySelectorAll('.choice-pill').forEach((pill) => {
      const active = pill.dataset.value === value;
      pill.classList.toggle('is-active', active);
      pill.setAttribute('aria-checked', String(active));
    });
    updateLiveTag();
  };

  document.querySelectorAll('.pill-group').forEach((group) => {
    group.querySelectorAll('.choice-pill').forEach((pill) => {
      pill.addEventListener('click', () => selectPillValue(group, pill.dataset.value));
    });
  });

  const typeGroup = document.querySelector('.pill-group[data-pill-target="brief-type"]');
  const budgetGroup = document.querySelector('.pill-group[data-pill-target="brief-budget"]');

  document.querySelectorAll('[data-event-type]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (typeGroup) selectPillValue(typeGroup, trigger.dataset.eventType);
    });
  });

  if (form) {
    const allowedTypes = new Set([
      'Luxury weddings',
      'Corporate & brand events',
      'Concerts & live shows',
      'Government & civic events',
      'Festivals & cultural events',
    ]);
    const allowedBudgets = new Set([
      'To be discussed',
      'Under ₹5 lakh',
      '₹5–10 lakh',
      '₹10–25 lakh',
      '₹25–50 lakh',
      '₹50 lakh+',
    ]);
    let isSubmitting = false;

    const sanitizeText = (raw, maxLen, allowNewlines = false) => {
      const str = String(raw || '').trim();
      const cleaned = allowNewlines
        ? str.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '')
        : str.replace(/[\u0000-\u001F\u007F]/g, ' ');
      return cleaned.slice(0, maxLen);
    };

    const getSanitizedFields = () => {
      const data = new FormData(form);
      const rawType = sanitizeText(data.get('type'), 60);
      const rawBudget = sanitizeText(data.get('budget'), 40);
      return {
        name: sanitizeText(data.get('name'), 100),
        phone: sanitizeText(data.get('phone'), 24),
        email: sanitizeText(data.get('email'), 120),
        type: allowedTypes.has(rawType) ? rawType : 'Luxury weddings',
        budget: allowedBudgets.has(rawBudget) ? rawBudget : 'To be discussed',
        date: sanitizeText(data.get('date'), 20),
        city: sanitizeText(data.get('city'), 120),
        vision: sanitizeText(data.get('vision'), 1500, true),
        honey: sanitizeText(data.get('_honey'), 50),
      };
    };

    const buildSummary = () => {
      const f = getSanitizedFields();
      const rows = [
        ['Name', f.name],
        ['Phone', f.phone],
        ['Email / Org', f.email],
        ['Event Type', f.type],
        ['Indicative Budget', f.budget],
        ['Preferred Date', f.date],
        ['Venue / City', f.city],
        ['Requirements', f.vision],
      ].filter(([, value]) => Boolean(value));

      if (!rows.length) {
        return 'Hello Createx Concepts, I would like to discuss an upcoming event in Nagpur.';
      }

      return 'Hello Createx Concepts,\n\n' + rows.map(([label, value]) => `${label}: ${value}`).join('\n');
    };

    const setStatus = (msg, state = '') => {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.classList.remove('status-success', 'status-error');
      if (state) statusEl.classList.add(state);
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isSubmitting || !form.reportValidity()) return;

      const fields = getSanitizedFields();
      if (fields.honey) return;

      isSubmitting = true;
      const origLabel = submitBtn ? submitBtn.textContent : 'Request Consultation ↗';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }
      setStatus('Sending your enquiry to business@createxconcepts.com...');

      try {
        const res = await fetch('https://formsubmit.co/ajax/business@createxconcepts.com', {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            _subject: `Createx Concepts Enquiry — ${fields.type}`,
            _template: 'table',
            Name: fields.name,
            Phone: fields.phone,
            'Email / Organization': fields.email || 'Not provided',
            'Event Type': fields.type,
            'Indicative Budget': fields.budget,
            Date: fields.date || 'Not specified',
            'Venue / City': fields.city || 'Nagpur',
            Requirements: fields.vision || '—',
          }),
        });

        const payload = await res.json().catch(() => null);
        if (res.ok && payload && (payload.success === true || payload.success === 'true')) {
          setStatus('Thank you — your enquiry is with our Nagpur studio. For faster response, you can also ping us on WhatsApp.', 'status-success');
          form.reset();
          if (typeGroup) selectPillValue(typeGroup, 'Luxury weddings');
          if (budgetGroup) selectPillValue(budgetGroup, 'To be discussed');
        } else {
          throw new Error((payload && payload.message) || 'Submission unavailable');
        }
      } catch {
        setStatus('Direct email delivery could not complete right now. Please click "Send on WhatsApp" or call +91 87885 01508.', 'status-error');
      } finally {
        isSubmitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = origLabel;
        }
      }
    });

    // Never block WhatsApp outreach with required-field traps
    const waBtn = document.querySelector('#wa-brief');
    if (waBtn) {
      waBtn.addEventListener('click', () => {
        const message = buildSummary();
        window.open('https://wa.me/918788501508?text=' + encodeURIComponent(message), '_blank', 'noopener,noreferrer');
      });
    }

    const copyBtn = document.querySelector('#copy-brief');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        try {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            await navigator.clipboard.writeText(buildSummary());
            setStatus('Enquiry summary copied to clipboard.', 'status-success');
            return;
          }
          throw new Error('Clipboard unavailable');
        } catch {
          setStatus('Clipboard unavailable — please use Send on WhatsApp or call us directly.', 'status-error');
        }
      });
    }
  }
})();
