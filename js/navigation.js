/**
 * PLAYZONE — Hash-Based Navigation Router & Mobile Menu
 */

const VALID_PAGES = new Set([
  'home',
  'games',
  'categories',
  'popular',
  'new',
  'game',
  'favorites',
  'recent',
  'about',
  'contact',
  'privacy',
  'terms'
]);

export function parseHashRoute(hashString = window.location.hash) {
  const cleaned = String(hashString || '').replace(/^#\/?/, '').trim();
  if (!cleaned) {
    return { page: 'home', param: '', query: {} };
  }

  const [pathPart, queryPart = ''] = cleaned.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const rawPage = (segments[0] || 'home').toLowerCase();
  const param = segments[1] ? decodeURIComponent(segments[1]) : '';
  const query = {};

  if (queryPart) {
    const params = new URLSearchParams(queryPart);
    params.forEach((value, key) => {
      query[key] = value;
    });
  }

  if (!VALID_PAGES.has(rawPage)) {
    return { page: 'home', param: '', query: {} };
  }

  return { page: rawPage, param, query };
}

export function navigateTo(route) {
  const target = route.startsWith('#') ? route : `#/${route.replace(/^\/+/, '')}`;
  if (window.location.hash === target) {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    window.location.hash = target;
  }
}

export function initNavigation({ onRouteChange }) {
  const menuBtn = document.getElementById('menu-toggle-btn');
  const drawer = document.getElementById('mobile-drawer');
  const navLinks = document.querySelectorAll('[data-nav]');
  const favHeaderBtn = document.getElementById('favorites-open-btn');

  function closeMobileMenu() {
    if (!drawer || !menuBtn) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open navigation menu');
  }

  function toggleMobileMenu() {
    if (!drawer || !menuBtn) return;
    const isOpen = drawer.classList.toggle('is-open');
    drawer.setAttribute('aria-hidden', String(!isOpen));
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    menuBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  }

  function syncActiveLinks(page) {
    navLinks.forEach((link) => {
      const target = link.getAttribute('data-nav');
      const active = target === page || (page === 'game' && target === 'games');
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    if (favHeaderBtn) {
      favHeaderBtn.classList.toggle('is-active', page === 'favorites');
    }
  }

  function handleRoute() {
    const route = parseHashRoute();
    closeMobileMenu();
    syncActiveLinks(route.page);
    onRouteChange(route);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  if (menuBtn) {
    menuBtn.addEventListener('click', toggleMobileMenu);
  }

  if (drawer) {
    drawer.addEventListener('click', (event) => {
      if (event.target.closest('a')) {
        closeMobileMenu();
      }
    });
  }

  window.addEventListener('hashchange', handleRoute);
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1024) closeMobileMenu();
  });

  handleRoute();

  return {
    navigateTo,
    closeMobileMenu,
    syncActiveLinks
  };
}
