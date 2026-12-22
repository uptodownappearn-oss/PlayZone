/**
 * PLAYZONE — Instant Search Overlay & Suggestions
 */

import { escapeHtml } from './games-data.js';

export function initSearch({ getGames, onSelectGame }) {
  const overlay = document.getElementById('search-overlay');
  const openBtn = document.getElementById('search-open-btn');
  const closeBtn = document.getElementById('search-close-btn');
  const clearBtn = document.getElementById('search-clear-btn');
  const input = document.getElementById('search-input');
  const resultsEl = document.getElementById('search-results');

  if (!overlay || !input || !resultsEl) {
    return { open: () => {}, close: () => {}, refresh: () => {} };
  }

  let focusedIndex = -1;
  let lastMatches = [];

  function renderResults(rawQuery = '') {
    const query = rawQuery.trim().toLowerCase();
    const games = getGames();
    if (clearBtn) {
      clearBtn.hidden = rawQuery.length === 0;
    }

    if (games.length === 0) {
      lastMatches = [];
      resultsEl.innerHTML = `
        <div class="search-empty">
          <strong>No games available to search yet</strong>
          Published games from the Firestore "games" collection will appear here automatically.
        </div>
      `;
      return;
    }

    const matches = query
      ? games.filter((g) => `${g.title} ${g.category} ${g.description}`.toLowerCase().includes(query))
      : games.slice(0, 6);

    lastMatches = matches.slice(0, 10);
    focusedIndex = -1;

    if (lastMatches.length === 0) {
      resultsEl.innerHTML = `
        <div class="search-empty">
          <strong>No games found for "${escapeHtml(rawQuery.trim())}"</strong>
          Try searching by a different game title or category.
        </div>
      `;
      return;
    }

    const heading = query ? `Matching Games (${matches.length})` : 'Quick Picks';
    resultsEl.innerHTML = `
      <div class="search-section-label">${escapeHtml(heading)}</div>
      ${lastMatches
        .map(
          (game, idx) => `
          <button type="button" class="search-result-item" data-game-id="${escapeHtml(game.id)}" data-index="${idx}">
            ${
              game.thumbnail
                ? `<img class="search-result-thumb" src="${escapeHtml(game.thumbnail)}" alt="${escapeHtml(game.title)}" loading="lazy" referrerpolicy="no-referrer" />`
                : `<div class="search-result-thumb" aria-hidden="true"></div>`
            }
            <div class="search-result-meta">
              <div class="search-result-title">${escapeHtml(game.title)}</div>
              <div class="search-result-sub">${escapeHtml(game.category)}${game.gameType === 'embed' ? ' · Embeddable' : ' · HTML5'}</div>
            </div>
          </button>
        `
        )
        .join('')}
    `;
  }

  function updateFocus() {
    const items = resultsEl.querySelectorAll('.search-result-item');
    items.forEach((el, idx) => {
      el.classList.toggle('is-focused', idx === focusedIndex);
    });
    if (focusedIndex >= 0 && items[focusedIndex]) {
      items[focusedIndex].scrollIntoView({ block: 'nearest' });
    }
  }

  function open() {
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    renderResults(input.value);
    window.setTimeout(() => input.focus(), 40);
  }

  function close() {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    focusedIndex = -1;
  }

  if (openBtn) openBtn.addEventListener('click', open);
  if (closeBtn) closeBtn.addEventListener('click', close);

  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) close();
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      input.value = '';
      renderResults('');
      input.focus();
    });
  }

  input.addEventListener('input', () => {
    renderResults(input.value);
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      close();
      return;
    }
    if (lastMatches.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusedIndex = (focusedIndex + 1) % lastMatches.length;
      updateFocus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusedIndex = focusedIndex <= 0 ? lastMatches.length - 1 : focusedIndex - 1;
      updateFocus();
    } else if (event.key === 'Enter' && focusedIndex >= 0 && lastMatches[focusedIndex]) {
      event.preventDefault();
      const target = lastMatches[focusedIndex];
      close();
      onSelectGame(target.id);
    }
  });

  resultsEl.addEventListener('click', (event) => {
    const btn = event.target.closest('.search-result-item');
    if (!btn) return;
    const gameId = btn.getAttribute('data-game-id');
    if (gameId) {
      close();
      onSelectGame(gameId);
    }
  });

  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (overlay.classList.contains('is-open')) close();
      else open();
    }
    if (event.key === 'Escape' && overlay.classList.contains('is-open')) {
      close();
    }
  });

  return {
    open,
    close,
    refresh: () => renderResults(input.value)
  };
}
