/* ==========================================================================
   Navigation Bar, Mobile Drawer, ScrollSpy & Back-to-Top
   ========================================================================== */

(function attachInvictusNavigation(global) {
  'use strict';

  function setActiveNavLink(targetId) {
    document.querySelectorAll('.nav-link[data-nav-target]').forEach((link) => {
      link.classList.toggle('is-active', link.dataset.navTarget === targetId);
    });
  }

  function initNavigation() {
    const navbar = document.getElementById('navbar');
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const backToTopBtn = document.getElementById('back-to-top');
    const footerTopBtn = document.getElementById('footer-top-btn');

    function closeMobileDrawer() {
      if (!mobileDrawer || !mobileBtn) return;
      mobileDrawer.classList.remove('is-open');
      mobileBtn.setAttribute('aria-expanded', 'false');
    }

    if (mobileBtn && mobileDrawer) {
      mobileBtn.addEventListener('click', () => {
        const isOpen = mobileDrawer.classList.toggle('is-open');
        mobileBtn.setAttribute('aria-expanded', String(isOpen));
      });

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeMobileDrawer();
      });
    }

    // Handle Portal Links in Navbar, Hero & Footer
    document.querySelectorAll('[data-portal-link]').forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        const portalId = link.dataset.portalLink;
        closeMobileDrawer();
        if (typeof global.activatePortal === 'function') {
          global.activatePortal(portalId, { scroll: true });
        }
      });
    });

    // Overview and Explore links close mobile drawer and scroll smoothly
    document.querySelectorAll('.nav-link[data-nav-target="home"], #mobile-explore-btn').forEach((link) => {
      link.addEventListener('click', () => {
        closeMobileDrawer();
        if (link.dataset.navTarget === 'home') {
          setActiveNavLink('home');
        }
      });
    });

    // Scroll State & Back-to-Top Visibility
    const onScroll = () => {
      const y = window.scrollY || window.pageYOffset;
      if (navbar) {
        navbar.classList.toggle('is-scrolled', y > 16);
      }
      if (backToTopBtn) {
        backToTopBtn.classList.toggle('is-visible', y > 360);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const scrollToTop = () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setActiveNavLink('home');
    };

    if (backToTopBtn) backToTopBtn.addEventListener('click', scrollToTop);
    if (footerTopBtn) footerTopBtn.addEventListener('click', scrollToTop);

    // ScrollSpy via IntersectionObserver
    const trackedIds = ['home', 'team-members', 'team-motto', 'team-vision', 'team-mission', 'team-mindset'];
    const trackedElements = trackedIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if ('IntersectionObserver' in window && trackedElements.length > 0) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveNavLink(entry.target.id);
            }
          });
        },
        {
          rootMargin: '-30% 0px -55% 0px',
          threshold: 0.01
        }
      );

      trackedElements.forEach((el) => observer.observe(el));
    }
  }

  global.setActiveNavLink = setActiveNavLink;
  global.initNavigation = initNavigation;
})(window);
