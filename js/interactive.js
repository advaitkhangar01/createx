(() => {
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

  const activateTab = (tab) => {
    const targetId = tab.getAttribute('aria-controls');
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
    panels.forEach((p) => {
      p.classList.toggle('is-active', p.id === targetId);
    });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        const next = tabs[(index + 1) % tabs.length];
        next.focus();
        activateTab(next);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = tabs[(index - 1 + tabs.length) % tabs.length];
        prev.focus();
        activateTab(prev);
      }
    });
  });

  document.querySelectorAll('[data-world-target]').forEach((card) => {
    card.addEventListener('click', () => {
      const tab = document.getElementById(card.dataset.worldTarget);
      if (tab) activateTab(tab);
    });
  });

  // Pre-fill consultation event type when clicking from a discipline
  const form = document.querySelector('#brief');
  const typeSelect = form ? form.querySelector('select[name="type"]') : null;
  const statusEl = document.querySelector('#status');

  document.querySelectorAll('[data-event-type]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (typeSelect) typeSelect.value = trigger.dataset.eventType;
    });
  });

  if (form) {
    const buildSummary = () => {
      const data = new FormData(form);
      const labels = {
        name: 'Name',
        phone: 'Phone',
        type: 'Experience',
        budget: 'Budget',
        date: 'Date',
        city: 'Location',
        vision: 'Vision',
      };
      return Array.from(data.entries())
        .map(([key, value]) => `${labels[key] || key}: ${value || '—'}`)
        .join('\n');
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const body = buildSummary();
      const eventType = (typeSelect && typeSelect.value) || 'General';
      window.location.href =
        'mailto:business@createxconcepts.com?subject=' +
        encodeURIComponent('Createx enquiry — ' + eventType) +
        '&body=' +
        encodeURIComponent(body);
      if (statusEl) {
        statusEl.textContent = 'Email draft ready. You can also send via WhatsApp or copy the details below.';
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
          await navigator.clipboard.writeText(buildSummary());
          if (statusEl) statusEl.textContent = 'Enquiry details copied to clipboard.';
        } catch {
          if (statusEl) statusEl.textContent = 'Clipboard unavailable — please use Email or WhatsApp.';
        }
      });
    }
  }
})();
