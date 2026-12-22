/**
 * PLAYZONE — LocalStorage Persistence for Favorites & Recently Played
 */

const FAVORITES_KEY = 'playzone_favorites_v1';
const RECENT_KEY = 'playzone_recent_v1';
const MAX_RECENT = 24;

function readIdList(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id) => typeof id === 'string' && id.trim().length > 0);
  } catch {
    return [];
  }
}

function writeIdList(key, ids) {
  try {
    window.localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts.
  }
}

export function getFavoriteIds() {
  return readIdList(FAVORITES_KEY);
}

export function isFavorite(gameId) {
  if (!gameId) return false;
  return getFavoriteIds().includes(gameId);
}

export function toggleFavorite(gameId) {
  if (!gameId) return { saved: false, ids: getFavoriteIds() };
  const current = getFavoriteIds();
  const exists = current.includes(gameId);
  const next = exists
    ? current.filter((id) => id !== gameId)
    : [gameId, ...current];
  writeIdList(FAVORITES_KEY, next);
  return { saved: !exists, ids: next };
}

export function getRecentIds() {
  return readIdList(RECENT_KEY);
}

export function recordRecentlyPlayed(gameId) {
  if (!gameId) return getRecentIds();
  const current = getRecentIds().filter((id) => id !== gameId);
  const next = [gameId, ...current].slice(0, MAX_RECENT);
  writeIdList(RECENT_KEY, next);
  return next;
}

export function clearRecentlyPlayed() {
  writeIdList(RECENT_KEY, []);
  return [];
}
