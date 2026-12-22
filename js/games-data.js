/**
 * PLAYZONE — Centralized Game Catalog & Categories
 *
 * Intentionally contains NO pre-added games.
 * Published games are loaded dynamically from the Cloud Firestore "games"
 * collection via js/firebase-games.js.
 */

export const INITIAL_GAMES = [];

export const CATEGORIES = [
  {
    id: 'all',
    name: 'All Games',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`
  },
  {
    id: 'Action',
    name: 'Action',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`
  },
  {
    id: 'Adventure',
    name: 'Adventure',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`
  },
  {
    id: 'Racing',
    name: 'Racing',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>`
  },
  {
    id: 'Sports',
    name: 'Sports',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`
  },
  {
    id: 'Puzzle',
    name: 'Puzzle',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.439 7.85c-.049.322.059.648.289.878l1.568 1.568c.47.47.706 1.087.706 1.704s-.235 1.233-.706 1.704l-1.611 1.611a.98.98 0 0 1-.837.276c-.47-.07-.802-.48-.968-.925a2.501 2.501 0 1 0-3.214 3.214c.446.166.855.497.925.968a.979.979 0 0 1-.276.837l-1.61 1.61a2.404 2.404 0 0 1-1.705.707 2.402 2.402 0 0 1-1.704-.706l-1.568-1.568a1.026 1.026 0 0 0-.877-.29c-.493.074-.84.504-1.02.968a2.5 2.5 0 1 1-3.237-3.237c.464-.18.894-.527.967-1.02a1.026 1.026 0 0 0-.289-.877l-1.568-1.568A2.402 2.402 0 0 1 1.998 12c0-.617.236-1.234.706-1.704L4.23 8.77c.24-.24.581-.353.917-.303.515.077.877.528 1.073 1.01a2.5 2.5 0 1 0 3.259-3.259c-.482-.196-.933-.558-1.01-1.073-.05-.336.062-.676.303-.917l1.525-1.525A2.402 2.402 0 0 1 12 1.998c.617 0 1.234.236 1.704.706l1.568 1.568c.23.23.556.338.877.29.493-.074.84-.504 1.02-.968a2.5 2.5 0 1 1 3.237 3.237c-.464.18-.894.527-.967 1.02Z"/></svg>`
  },
  {
    id: 'Arcade',
    name: 'Arcade',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="3"/></svg>`
  },
  {
    id: 'Strategy',
    name: 'Strategy',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`
  },
  {
    id: 'Multiplayer',
    name: 'Multiplayer',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`
  },
  {
    id: 'Simulation',
    name: 'Simulation',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`
  },
  {
    id: 'Casual',
    name: 'Casual',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>`
  },
  {
    id: 'Educational',
    name: 'Educational',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`
  }
];

/**
 * Safely escape user/database strings before inserting into HTML.
 */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Allow only relative paths or https/http URLs to prevent unsafe schemes.
 */
export function sanitizeUrl(raw) {
  const value = String(raw ?? '').trim();
  if (!value) return '';
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  if (value.startsWith('./') || value.startsWith('games/') || value.startsWith('assets/')) return value;
  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}

/**
 * Convert a Firestore timestamp, ISO string, or number to epoch milliseconds.
 */
function toEpochMs(value) {
  if (!value) return 0;
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (typeof value.seconds === 'number') return value.seconds * 1000;
  const parsed = Date.parse(String(value));
  return Number.isNaN(parsed) ? 0 : parsed;
}

/**
 * Normalize a document from the Firestore "games" collection.
 */
export function normalizeGame(id, data = {}) {
  const gameUrl = sanitizeUrl(data.gameUrl || data.embedUrl || '');
  const thumbnail = sanitizeUrl(data.thumbnail || data.thumbnailUrl || data.image || '');
  const rawType = String(data.gameType || data.type || 'html5').toLowerCase();
  const gameType = rawType === 'embed' ? 'embed' : 'html5';
  const playCount = Number.isFinite(Number(data.playCount)) ? Math.max(0, Number(data.playCount)) : 0;
  const ratingVal = data.rating !== undefined && data.rating !== null && data.rating !== ''
    ? Number(data.rating)
    : null;
  const rating = ratingVal !== null && Number.isFinite(ratingVal)
    ? Math.min(5, Math.max(0, ratingVal))
    : null;

  return {
    id: String(id || data.id || '').trim(),
    title: String(data.title || 'Untitled Game').trim(),
    description: String(data.description || '').trim(),
    category: String(data.category || 'Casual').trim(),
    thumbnail,
    gameType,
    gameUrl,
    featured: Boolean(data.featured),
    popular: Boolean(data.popular),
    isNew: Boolean(data.isNew),
    published: data.published !== false,
    playCount,
    rating,
    developer: String(data.developer || '').trim(),
    controls: String(data.controls || '').trim(),
    createdAtMs: toEpochMs(data.createdAt || data.addedAt)
  };
}

/**
 * Format play counts concisely with tabular-friendly numerals.
 */
export function formatPlays(count) {
  const n = Number(count) || 0;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M plays`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K plays`;
  return n === 1 ? '1 play' : `${n} plays`;
}

/**
 * Filter & sort games together.
 */
export function filterAndSortGames(games, { category = 'all', filter = 'all', search = '', sort = 'popular' } = {}) {
  const term = String(search).trim().toLowerCase();

  let list = games.filter((game) => {
    if (category && category !== 'all' && game.category.toLowerCase() !== category.toLowerCase()) {
      return false;
    }
    if (filter === 'popular' && !game.popular && game.playCount <= 0) {
      return false;
    }
    if (filter === 'new' && !game.isNew) {
      return false;
    }
    if (term) {
      const hay = `${game.title} ${game.category} ${game.description}`.toLowerCase();
      if (!hay.includes(term)) return false;
    }
    return true;
  });

  const sorted = [...list];
  switch (sort) {
    case 'newest':
      sorted.sort((a, b) => (b.createdAtMs - a.createdAtMs) || (Number(b.isNew) - Number(a.isNew)) || a.title.localeCompare(b.title));
      break;
    case 'az':
      sorted.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case 'za':
      sorted.sort((a, b) => b.title.localeCompare(a.title));
      break;
    case 'popular':
    default:
      sorted.sort((a, b) => (b.playCount - a.playCount) || (Number(b.popular) - Number(a.popular)) || a.title.localeCompare(b.title));
      break;
  }

  return sorted;
}

export function getRelatedGames(games, currentGame, max = 5) {
  if (!currentGame) return [];
  const sameCategory = games.filter(
    (g) => g.id !== currentGame.id && g.category.toLowerCase() === currentGame.category.toLowerCase()
  );
  const others = games.filter(
    (g) => g.id !== currentGame.id && g.category.toLowerCase() !== currentGame.category.toLowerCase()
  );
  return [...sameCategory, ...others].slice(0, max);
}
