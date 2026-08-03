export const VERSION = '7.2.0';
export const REPO = 'https://github.com/chaeulso/baileys';

export const NAV = [
  {
    group: 'Getting started',
    items: [
      { href: '/', label: 'Overview' },
      { href: '/install', label: 'Install' },
      { href: '/quick-start', label: 'Quick start' }
    ]
  },
  {
    group: 'Guides',
    items: [
      { href: '/sending', label: 'Sending messages' },
      { href: '/interactive', label: 'Interactive messages' },
      { href: '/wrappers', label: 'Wrapper flags' },
      { href: '/receiving', label: 'Receiving & events' },
      { href: '/store', label: 'Store & helpers' },
      { href: '/configuration', label: 'Configuration' }
    ]
  },
  {
    group: 'Build',
    items: [{ href: '/bot', label: 'Build a bot' }]
  },
  {
    group: 'Reference',
    items: [{ href: '/closing', label: 'Notes & closing' }]
  }
];

// ordered page list for prev/next navigation
export const PAGES = NAV.flatMap((g) => g.items);

export function neighbors(pathname) {
  const clean = pathname.replace(/\/$/, '') || '/';
  const idx = PAGES.findIndex((p) => p.href === clean);
  return {
    prev: idx > 0 ? PAGES[idx - 1] : null,
    next: idx >= 0 && idx < PAGES.length - 1 ? PAGES[idx + 1] : null
  };
}
