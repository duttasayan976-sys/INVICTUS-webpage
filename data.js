/* ==========================================================================
   INVICTUS Structured Portal & Team Data
   ========================================================================== */

(function attachInvictusData(global) {
  'use strict';

  global.INVICTUS_DATA = {
    teamName: 'INVICTUS',
    portals: [
      {
        id: 'team-members',
        number: '01',
        navLabel: 'Team Members',
        heading: 'Team Member',
        meta: '8 Squad Members',
        icon: 'users'
      },
      {
        id: 'team-motto',
        number: '02',
        navLabel: "Team's Motto",
        heading: "Team's Motto",
        meta: 'Too Strong to Break',
        icon: 'star'
      },
      {
        id: 'team-vision',
        number: '03',
        navLabel: "Team's Vision",
        heading: "Team's Vision",
        meta: 'Future-Ready Growth',
        icon: 'eye'
      },
      {
        id: 'team-mission',
        number: '04',
        navLabel: "Team's Mission",
        heading: "Team's Mission",
        meta: '5 Action Pillars',
        icon: 'target'
      },
      {
        id: 'team-mindset',
        number: '05',
        navLabel: "Team's Mindset",
        heading: "Team's Mindset",
        meta: 'Growth Philosophy',
        icon: 'bulb'
      }
    ],
    members: [
      { order: 1, name: 'Jayanthi N (Captain)', role: 'captain', category: 'leadership', badge: 'Captain' },
      { order: 2, name: 'Sayan Dutta (Vice Captain)', role: 'vice', category: 'leadership', badge: 'Vice Captain' },
      { order: 3, name: 'Hemalatha', role: 'member', category: 'core', badge: 'Member' },
      { order: 4, name: 'Prajan', role: 'member', category: 'core', badge: 'Member' },
      { order: 5, name: 'Shalini Chauhan', role: 'member', category: 'core', badge: 'Member' },
      { order: 6, name: 'Pavan Kumar', role: 'member', category: 'core', badge: 'Member' },
      { order: 7, name: 'Brindha', role: 'member', category: 'core', badge: 'Member' },
      { order: 8, name: 'Charunya', role: 'member', category: 'core', badge: 'Member' }
    ],
    motto: 'Too Strong to Break',
    vision:
      'To become a team of confident, skilled, disciplined, and future-ready individuals who continuously learn, support one another, develop our professional abilities, and turn every opportunity into a step towards success. Together, we aspire to build a brighter future through knowledge, teamwork, dedication, and personal growth.',
    mission: [
      'Develop strong communication and listening skills.',
      'Understand customer needs and provide appropriate solutions.',
      'Build confidence in handling customer interactions.',
      'Learn professional call-handling techniques.',
      'Support each other and grow as a team.'
    ],
    mindset:
      "We believe in growing together, learning from mistakes, accepting challenges, and supporting one another. We don't compete against each other; we compete against our previous selves. Every challenge is an opportunity to improve, every failure is a lesson, and every achievement is a victory for the entire team. We stay disciplined, positive, confident, and focused on our goals."
  };
})(window);
