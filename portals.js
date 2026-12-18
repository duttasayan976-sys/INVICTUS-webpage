/* ==========================================================================
   Portal Rendering, Interactive Filtering & Display Modes
   ========================================================================== */

(function attachInvictusPortals(global) {
  'use strict';

  const ICON_SVGS = {
    users:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    star:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>',
    eye:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    target:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
    bulb:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a7 7 0 0 1 7 7c0 2.38-1.19 4.47-3 5.74V17a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-2.26C6.19 13.47 5 11.38 5 9a7 7 0 0 1 7-7Z"/><path d="M9 22h6"/></svg>'
  };

  const state = {
    activePortalId: 'team-members',
    viewMode: 'all', // 'all' | 'focus'
    memberFilter: 'all'
  };

  function createMemberItem(member) {
    const li = document.createElement('li');
    const isLeader = member.category === 'leadership';
    li.className = `member-item${isLeader ? ' member-item--leader' : ''}`;
    li.dataset.category = member.category;

    const left = document.createElement('div');
    left.className = 'member-item__left';

    const idx = document.createElement('span');
    idx.className = 'member-item__index';
    idx.textContent = String(member.order);

    const name = document.createElement('span');
    name.className = 'member-item__name';
    name.textContent = `${member.order}. ${member.name}`;

    left.appendChild(idx);
    left.appendChild(name);

    const badge = document.createElement('span');
    badge.className = `member-role-badge member-role-badge--${member.role}`;
    badge.textContent = member.badge;

    li.appendChild(left);
    li.appendChild(badge);
    return li;
  }

  function createMissionItem(text, index) {
    const li = document.createElement('li');
    li.className = 'mission-item';
    li.tabIndex = 0;
    li.setAttribute('role', 'button');
    li.setAttribute('aria-pressed', 'false');

    const num = document.createElement('span');
    num.className = 'mission-item__num';
    num.textContent = String(index + 1);

    const body = document.createElement('span');
    body.className = 'mission-item__text';
    body.textContent = `${index + 1}. ${text}`;

    li.appendChild(num);
    li.appendChild(body);

    const toggleAcknowledge = () => {
      const nextState = !li.classList.contains('is-acknowledged');
      li.classList.toggle('is-acknowledged', nextState);
      li.setAttribute('aria-pressed', String(nextState));
      updateMissionProgressLabel();
    };

    li.addEventListener('click', toggleAcknowledge);
    li.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggleAcknowledge();
      }
    });

    return li;
  }

  function updateMissionProgressLabel() {
    const label = document.getElementById('mission-progress-label');
    if (!label) return;
    const total = document.querySelectorAll('#mission-list .mission-item').length;
    const checked = document.querySelectorAll('#mission-list .mission-item.is-acknowledged').length;
    label.textContent =
      checked === 0
        ? 'Click any goal to highlight focus'
        : `${checked} of ${total} mission goals highlighted`;
  }

  function renderPortalHubCards(data) {
    const container = document.getElementById('portal-hub-cards');
    if (!container) return;
    container.innerHTML = '';

    data.portals.forEach((portal) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `portal-card${portal.id === state.activePortalId ? ' is-active' : ''}`;
      btn.dataset.portalTarget = portal.id;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(portal.id === state.activePortalId));
      btn.setAttribute('aria-controls', portal.id);

      btn.innerHTML = `
        <div class="portal-card__top">
          <span class="portal-card__icon">${ICON_SVGS[portal.icon] || ''}</span>
          <span class="portal-card__num">PORTAL ${portal.number}</span>
        </div>
        <span class="portal-card__title">${portal.navLabel}</span>
        <span class="portal-card__meta">${portal.meta}</span>
      `;

      btn.addEventListener('click', () => activatePortal(portal.id, { scroll: true }));
      container.appendChild(btn);
    });
  }

  function populatePortalContents(data) {
    const memberList = document.getElementById('member-list');
    if (memberList) {
      memberList.innerHTML = '';
      data.members.forEach((member) => memberList.appendChild(createMemberItem(member)));
    }

    const mottoEl = document.getElementById('motto-text');
    if (mottoEl) {
      mottoEl.textContent = `"${data.motto}"`;
    }

    const visionEl = document.getElementById('vision-text');
    if (visionEl) {
      visionEl.textContent = data.vision;
    }

    const missionList = document.getElementById('mission-list');
    if (missionList) {
      missionList.innerHTML = '';
      data.mission.forEach((point, idx) => missionList.appendChild(createMissionItem(point, idx)));
    }

    const mindsetEl = document.getElementById('mindset-text');
    if (mindsetEl) {
      mindsetEl.textContent = data.mindset;
    }
  }

  function applyMemberFilter(filter) {
    state.memberFilter = filter;
    const pills = document.querySelectorAll('[data-member-filter]');
    pills.forEach((pill) => {
      pill.classList.toggle('is-active', pill.dataset.memberFilter === filter);
    });

    const items = document.querySelectorAll('#member-list .member-item');
    let visibleCount = 0;

    items.forEach((item) => {
      const matches = filter === 'all' || item.dataset.category === filter;
      item.classList.toggle('is-hidden', !matches);
      if (matches) visibleCount += 1;
    });

    const status = document.getElementById('member-count-status');
    if (status) {
      const labelMap = {
        all: `Showing all ${visibleCount} INVICTUS members`,
        leadership: `Showing ${visibleCount} leadership members`,
        core: `Showing ${visibleCount} core team members`
      };
      status.textContent = labelMap[filter] || `Showing ${visibleCount} members`;
    }
  }

  function applyViewMode(mode) {
    state.viewMode = mode;
    document.querySelectorAll('[data-view-mode]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.viewMode === mode);
    });

    const sections = document.querySelectorAll('.portal-section');
    sections.forEach((section) => {
      const isTarget = section.dataset.portalId === state.activePortalId;
      const shouldHide = mode === 'focus' && !isTarget;
      section.classList.toggle('is-hidden-focus', shouldHide);

      if (!shouldHide) {
        section.classList.add('is-visible');
      }
    });
  }

  function activatePortal(portalId, options = { scroll: true }) {
    state.activePortalId = portalId;

    // Update Hub Cards
    document.querySelectorAll('#portal-hub-cards .portal-card').forEach((card) => {
      const isActive = card.dataset.portalTarget === portalId;
      card.classList.toggle('is-active', isActive);
      card.setAttribute('aria-selected', String(isActive));
    });

    // Update View Visibility & Highlight Pulse
    applyViewMode(state.viewMode);

    const targetSection = document.getElementById(portalId);
    document.querySelectorAll('.portal-section').forEach((sec) => {
      sec.classList.remove('is-highlighted', 'is-pulsing', 'is-entering');
    });

    if (targetSection) {
      targetSection.classList.add('is-highlighted', 'is-visible');
      void targetSection.offsetWidth; // Reflow to retrigger entrance/pulse animation cleanly
      targetSection.classList.add(state.viewMode === 'focus' ? 'is-entering' : 'is-pulsing');

      if (options.scroll) {
        targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    if (typeof global.setActiveNavLink === 'function') {
      global.setActiveNavLink(portalId);
    }
  }

  function bindPortalInteractions(data) {
    // Member role filters
    document.querySelectorAll('[data-member-filter]').forEach((btn) => {
      btn.addEventListener('click', () => applyMemberFilter(btn.dataset.memberFilter));
    });

    // View mode switcher (All vs Focus)
    document.querySelectorAll('[data-view-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyViewMode(btn.dataset.viewMode);
        if (typeof global.showToast === 'function') {
          global.showToast(
            btn.dataset.viewMode === 'focus'
              ? 'Focus Mode: viewing one portal at a time'
              : 'All Portals Mode: showing all five portals'
          );
        }
      });
    });

    // Quick jump buttons (Hero card + Prev/Next portal buttons)
    document.querySelectorAll('[data-jump-portal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activatePortal(btn.dataset.jumpPortal, { scroll: true });
      });
    });

    // Copy motto button
    const copyBtn = document.getElementById('copy-motto-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const textToCopy = `"${data.motto}" — Team INVICTUS`;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(textToCopy);
          } else {
            const temp = document.createElement('textarea');
            temp.value = textToCopy;
            temp.setAttribute('readonly', '');
            temp.style.position = 'absolute';
            temp.style.left = '-9999px';
            document.body.appendChild(temp);
            temp.select();
            document.execCommand('copy');
            document.body.removeChild(temp);
          }
          if (typeof global.showToast === 'function') {
            global.showToast('Motto copied: "Too Strong to Break"');
          }
        } catch {
          if (typeof global.showToast === 'function') {
            global.showToast('Motto: "Too Strong to Break"');
          }
        }
      });
    }

    // Footer Focus Mode shortcut
    const footerFocusBtn = document.getElementById('footer-focus-btn');
    if (footerFocusBtn) {
      footerFocusBtn.addEventListener('click', () => {
        const nextMode = state.viewMode === 'all' ? 'focus' : 'all';
        applyViewMode(nextMode);
        const hub = document.getElementById('portal-hub');
        if (hub) hub.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (typeof global.showToast === 'function') {
          global.showToast(
            nextMode === 'focus'
              ? 'Switched to Focus Portal view'
              : 'Switched to All Portals view'
          );
        }
      });
    }
  }

  function initPortals() {
    const data = global.INVICTUS_DATA;
    if (!data) return;

    renderPortalHubCards(data);
    populatePortalContents(data);
    bindPortalInteractions(data);
    applyMemberFilter('all');
    applyViewMode('all');
  }

  global.initPortals = initPortals;
  global.activatePortal = activatePortal;
})(window);
