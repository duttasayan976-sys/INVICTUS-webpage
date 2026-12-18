/* ==========================================================================
   INVICTUS Application Bootstrap, Theme Switcher & Toast Helper
   ========================================================================== */

(function bootstrapInvictus(global) {
  'use strict';

  let toastTimer = null;

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add('is-visible');

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2800);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const sunIcon = document.getElementById('theme-icon-sun');
    const moonIcon = document.getElementById('theme-icon-moon');

    if (sunIcon && moonIcon) {
      sunIcon.style.display = theme === 'dark' ? 'block' : 'none';
      moonIcon.style.display = theme === 'light' ? 'block' : 'none';
    }

    try {
      localStorage.setItem('invictus-theme', theme);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  function initTheme() {
    let savedTheme = 'dark';
    try {
      const stored = localStorage.getItem('invictus-theme');
      if (stored === 'light' || stored === 'dark') {
        savedTheme = stored;
      }
    } catch {
      savedTheme = 'dark';
    }
    applyTheme(savedTheme);

    const toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        showToast(next === 'light' ? 'Light theme enabled' : 'Dark theme enabled');
      });
    }
  }

  function setFooterYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  global.showToast = showToast;

  document.addEventListener('DOMContentLoaded', () => {
    setFooterYear();
    initTheme();

    if (typeof global.initPortals === 'function') {
      global.initPortals();
    }
    if (typeof global.initNavigation === 'function') {
      global.initNavigation();
    }
    if (typeof global.initAnimations === 'function') {
      global.initAnimations();
    }
  });
})(window);
