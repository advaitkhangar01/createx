(() => {
  'use strict';
  const STORAGE_KEY = 'cx_consent_v1';
  const MAX_AGE_MS = 180 * 24 * 60 * 60 * 1000;

  const banner = document.getElementById('consent-banner');
  const acceptBtn = document.getElementById('consent-accept');
  const essentialBtn = document.getElementById('consent-essential');
  const mapIframe = document.querySelector('.studio-map-frame iframe');
  const mapFallback = document.getElementById('map-consent-fallback');
  const enableMapBtn = document.getElementById('enable-map-btn');
  const openTriggers = document.querySelectorAll('[data-open-consent], #open-cookie-settings');

  const readConsent = () => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.ts !== 'number') return null;
      if (Date.now() - parsed.ts > MAX_AGE_MS) {
        window.localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      if (parsed.choice === 'all' || parsed.choice === 'essential') {
        return parsed.choice;
      }
      return null;
    } catch {
      return null;
    }
  };

  const writeConsent = (choice) => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ choice, ts: Date.now() })
      );
    } catch {}
  };

  const applyMapPreference = (choice) => {
    if (!mapIframe || !mapFallback) return;
    const isEssentialOnly = choice === 'essential';
    if (isEssentialOnly) {
      if (mapIframe.getAttribute('src')) {
        mapIframe.dataset.mapSrc = mapIframe.getAttribute('src');
        mapIframe.removeAttribute('src');
      }
      mapIframe.hidden = true;
      mapFallback.hidden = false;
    } else {
      const savedSrc = mapIframe.dataset.mapSrc;
      if (savedSrc && !mapIframe.getAttribute('src')) {
        mapIframe.setAttribute('src', savedSrc);
      }
      mapIframe.hidden = false;
      mapFallback.hidden = true;
    }
  };

  const hideBanner = () => {
    if (banner) banner.hidden = true;
  };

  const showBanner = () => {
    if (banner) banner.hidden = false;
  };

  const saved = readConsent();
  if (saved) {
    applyMapPreference(saved);
    hideBanner();
  } else {
    applyMapPreference('all');
    showBanner();
  }

  if (acceptBtn) {
    acceptBtn.addEventListener('click', () => {
      writeConsent('all');
      applyMapPreference('all');
      hideBanner();
    });
  }

  if (essentialBtn) {
    essentialBtn.addEventListener('click', () => {
      writeConsent('essential');
      applyMapPreference('essential');
      hideBanner();
    });
  }

  if (enableMapBtn) {
    enableMapBtn.addEventListener('click', () => {
      writeConsent('all');
      applyMapPreference('all');
      hideBanner();
    });
  }

  openTriggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      showBanner();
      if (acceptBtn) acceptBtn.focus();
    });
  });
})();
