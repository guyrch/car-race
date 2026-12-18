import { ISiteContent } from '../models/ISiteContent';

/** Route paths of the site, used as hash routes (#/terminal-1). */
export const ROUTES = {
  home: '/',
  terminal1: '/terminal-1',
  foundational: '/foundational-flight-paths',
  roleSpecific: '/role-specific-flight-paths',
  podcasts: '/cruising-altitude-podcasts',
  progress: '/download-and-track-your-progress'
};

/** Text and links of the site, as on the existing server site. */
export const DEFAULT_CONTENT: ISiteContent = {
  siteTitle: 'Controls & Internal Audit',
  pages: [
    { path: ROUTES.home, label: 'Home' },
    { path: ROUTES.terminal1, label: 'Terminal 1' },
    { path: ROUTES.foundational, label: 'Foundational Flight Paths' },
    { path: ROUTES.roleSpecific, label: 'Role-Specific Flight Paths' },
    { path: ROUTES.podcasts, label: 'Cruising Altitude Podcasts' },
    { path: ROUTES.progress, label: 'Download and Track Your Progress' }
  ],
  welcomeTitle: 'Welcome to your Controls & Internal Audit first-year learning journey',
  welcomeText:
    'This site is your guide to navigating your first year as a campus hire in Controls & Internal Audit. ' +
    'Start with Terminal 1, then progress through the Foundational Flight Paths, return to the Role-Specific ' +
    'Flight Paths as they become relevant to your role, project work, and development. Use this site throughout ' +
    'the year to stay on track, build core skills, and know where to go next in your Controls & Internal Audit journey.',
  kiosks: [
    { path: ROUTES.terminal1, title: 'Terminal 1', icon: 'luggage' },
    { path: ROUTES.foundational, title: 'Foundational\nFlight Paths', icon: 'ticket' },
    { path: ROUTES.roleSpecific, title: 'Role-Specific\nFlight Paths', icon: 'airplane' }
  ],
  resourcesTitle: 'Additional Audit & Assurance Learning Resources',
  resources: [
    // External links, added later (web part settings). An empty url shows the button without a link.
    { label: 'A&A Onboarding', url: '' },
    { label: 'A&A Learning Page', url: '' }
  ],
  footerParagraphs: [
    'Deloitte refers to one or more of Deloitte Touche Tohmatsu Limited ("DTTL"), its global network of member ' +
      'firms, and their related entities (collectively, the "Deloitte organization"). DTTL (also referred to as ' +
      '"Deloitte Global") and each of its member firms and related entities are legally separate and independent ' +
      'entities, which cannot obligate or bind each other in respect of third parties. DTTL and each DTTL member ' +
      'firm and related entity is liable only for its own acts and omissions, and not those of each other. DTTL ' +
      'does not provide services to clients. Please see {link} to learn more.',
    'This communication and any attachment to it is for internal distribution among personnel of Deloitte Touche ' +
      'Tohmatsu Limited ("DTTL"), its global network of member firms and their related entities (collectively, the ' +
      '"Deloitte organization"). It may contain confidential information and is intended solely for the use of the ' +
      'individual or entity to whom it is addressed. If you are not the intended recipient, please notify us ' +
      'immediately, do not use this communication in any way and then delete it and all copies of it on your system.',
    'None of DTTL, its member firms, related entities, employees or agents shall be responsible for any loss or ' +
      'damage whatsoever arising directly or indirectly in connection with any person relying on this communication.'
  ],
  footerLink: { label: 'www.deloitte.com/about', url: 'https://www.deloitte.com/about' },
  copyright: 'Copyright © 2026 Deloitte Development LLC. All rights reserved.'
};
