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

  // Interactive Philosophy Arch Switcher
  const pillarRows = Array.from(document.querySelectorAll('.pillar-row'));
  const archSlides = Array.from(document.querySelectorAll('.arch-slide'));

  const activatePillar = (index) => {
    pillarRows.forEach((row) => {
      const match = row.dataset.pillarTrigger === String(index);
      row.classList.toggle('is-active', match);
      row.setAttribute('aria-pressed', String(match));
    });
    archSlides.forEach((slide) => {
      slide.classList.toggle('is-active', slide.dataset.pillar === String(index));
    });
  };

  pillarRows.forEach((row) => {
    const idx = row.dataset.pillarTrigger;
    row.addEventListener('click', () => activatePillar(idx));
    row.addEventListener('mouseenter', () => activatePillar(idx));
    row.addEventListener('focus', () => activatePillar(idx));
  });

  // Interactive Five Worlds discipline switcher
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

  document.querySelectorAll('[data-world-target]').forEach((card) => {
    card.addEventListener('click', () => {
      const tab = document.getElementById(card.dataset.worldTarget);
      if (tab) activateTab(tab, true);
    });
  });

  // Interactive Process Phase Stepper
  const processTrack = document.querySelector('.process-track');
  const processSteps = Array.from(document.querySelectorAll('.process-track .step'));
  const processPanels = Array.from(document.querySelectorAll('[data-step-panel]'));

  const activateStep = (stepNum) => {
    if (processTrack) processTrack.dataset.activeStep = String(stepNum);
    processSteps.forEach((btn) => {
      const active = btn.dataset.step === String(stepNum);
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    processPanels.forEach((panel) => {
      panel.classList.toggle('is-active', panel.dataset.stepPanel === String(stepNum));
    });
  };

  processSteps.forEach((btn) => {
    const num = btn.dataset.step;
    btn.addEventListener('click', () => activateStep(num));
    btn.addEventListener('mouseenter', () => activateStep(num));
    btn.addEventListener('focus', () => activateStep(num));
  });

  // Tactile pill radio groups & quick-copy contact controls
  const form = document.querySelector('#brief');
  const typeInput = document.querySelector('#brief-type');
  const subjectInput = document.querySelector('#brief-subject');
  const submitBtn = document.querySelector('#submit-brief');
  const statusEl = document.querySelector('#status');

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

  if (form) {
    const allowedTypes = new Set([
      'Luxury weddings',
      'Corporate & brand events',
      'Concerts & live shows',
      'Government events',
      'Festivals & cultural experiences',
    ]);
    const allowedBudgets = new Set([
      'To be discussed',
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
      return [
        ['Name', f.name],
        ['Phone', f.phone],
        ['Experience', f.type],
        ['Budget', f.budget],
        ['Date', f.date],
        ['Location', f.city],
        ['Vision', f.vision],
      ]
        .map(([label, value]) => `${label}: ${value || '—'}`)
        .join('\n');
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
      if (fields.honey) return; // Honeypot filled

      isSubmitting = true;
      const origLabel = submitBtn ? submitBtn.textContent : 'Send enquiry ↗';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }
      setStatus('Submitting your enquiry to business@createxconcepts.com...');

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
            Experience: fields.type,
            Budget: fields.budget,
            Date: fields.date || 'Not specified',
            Location: fields.city || 'Not specified',
            Vision: fields.vision || '—',
          }),
        });

        const payload = await res.json().catch(() => null);
        if (res.ok && payload && (payload.success === true || payload.success === 'true')) {
          setStatus('Thank you — your enquiry has been delivered to business@createxconcepts.com.', 'status-success');
          form.reset();
          if (typeGroup) selectPillValue(typeGroup, 'Luxury weddings');
          if (budgetGroup) selectPillValue(budgetGroup, 'To be discussed');
        } else {
          throw new Error((payload && payload.message) || 'FormSubmit rejected request');
        }
      } catch {
        if (window.location.protocol === 'file:') {
          setStatus('FormSubmit requires a hosted HTTP/HTTPS domain. Please use WhatsApp or Copy while previewing locally.', 'status-error');
        } else {
          // Fallback to native HTML POST submission
          form.submit();
        }
      } finally {
        isSubmitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = origLabel;
        }
      }
    });

    const waBtn = document.querySelector('#wa-brief');
    if (waBtn) {
      waBtn.addEventListener('click', () => {
        if (!form.reportValidity()) return;
        const message = 'Hello Createx Concepts,\n\n' + buildSummary();
        window.open('https://wa.me/918788501508?text=' + encodeURIComponent(message), '_blank', 'noopener,noreferrer');
      });
    }

    const copyBtn = document.querySelector('#copy-brief');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        if (!form.reportValidity()) return;
        try {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            await navigator.clipboard.writeText(buildSummary());
            setStatus('Enquiry details copied to clipboard.', 'status-success');
            return;
          }
          throw new Error('Clipboard API unavailable');
        } catch {
          setStatus('Clipboard unavailable — please submit the form or use WhatsApp.', 'status-error');
        }
      });
    }
  }
})();
