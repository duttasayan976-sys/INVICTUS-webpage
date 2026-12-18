/* ==========================================================================
   Scroll-Reveal Entrance Animations
   ========================================================================== */

(function attachInvictusAnimations(global) {
  'use strict';

  function initAnimations() {
    const revealEls = document.querySelectorAll('.reveal');
    if (revealEls.length === 0) return;

    if (!('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  global.initAnimations = initAnimations;
})(window);
