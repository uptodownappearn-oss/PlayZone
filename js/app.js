/**
 * PLAYZONE — Main Application Controller (Pure Vanilla JavaScript)
 * Coordinates Firestore game loading, views, cards, filtering, sorting,
 * search, favorites, recently played, and the game player.
 */

import {
  CATEGORIES,
  INITIAL_GAMES,
  escapeHtml,
  filterAndSortGames,
  formatPlays
} from './games-data.js';
import { fetchPublishedGames } from './firebase-games.js';
import {
  clearRecentlyPlayed,
  getFavoriteIds,
  getRecentIds,
  isFavorite,
  toggleFavorite
} from './favorites.js';
import { initNavigation, navigateTo } from './navigation.js';
import { initSearch } from './search.js';
import { createGamePlayer } from './game-player.js';

const state = {
  games: [...INITIAL_GAMES],
  dataStatus: 'loading', // 'loading' | 'unconfigured' | 'connected' | 'error'
  dataMessage: '',
  currentRoute: { page: 'home', param: '', query: {} },
  homeCategory: 'all',
  catalogCategory: 'all',
  catalogFilter: 'all',
  catalogSort: 'popular',
  catalogSearch: ''
};

let toastTimer = null;

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2600);
}

function updateFavBadge() {
  const badge = document.getElementById('fav-count-badge');
  if (!badge) return;
  const count = getFavoriteIds().length;
  badge.setAttribute('data-count', String(count));
  badge.textContent = count > 0 ? String(count) : '';
}

function renderCardHtml(game) {
  const saved = isFavorite(game.id);
  const flagText = game.isNew ? 'New' : game.popular ? 'Popular' : '';
  const hasThumb = Boolean(game.thumbnail);

  return `
    <article class="game-card" data-game-card="${escapeHtml(game.id)}">
      <div class="game-card-media">
        <a href="#/game/${encodeURIComponent(game.id)}" data-open-game="${escapeHtml(game.id)}" aria-label="Open ${escapeHtml(game.title)}">
          ${
            hasThumb
              ? `<img class="game-card-thumb" src="${escapeHtml(game.thumbnail)}" alt="${escapeHtml(game.title)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.hidden=true;this.nextElementSibling.hidden=false;" />
                 <div class="game-card-fallback" hidden>${escapeHtml(game.title)}</div>`
              : `<div class="game-card-fallback">${escapeHtml(game.title)}</div>`
          }
          <div class="game-card-scrim"></div>
        </a>
        <button
          type="button"
          class="game-fav-btn ${saved ? 'is-active' : ''}"
          data-fav-toggle="${escapeHtml(game.id)}"
          aria-pressed="${saved}"
          aria-label="${saved ? 'Remove from favorites' : 'Add to favorites'}"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="${saved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        </button>
      </div>
      <div class="game-card-body">
        <div class="game-card-meta">
          <span>${escapeHtml(game.category)}</span>
          ${flagText ? `<span aria-hidden="true">·</span><span class="game-card-flag">${escapeHtml(flagText)}</span>` : ''}
        </div>
        <h3 class="game-card-title">
          <a href="#/game/${encodeURIComponent(game.id)}" data-open-game="${escapeHtml(game.id)}">${escapeHtml(game.title)}</a>
        </h3>
        <div class="game-card-footer">
          <span class="game-card-stats">${escapeHtml(formatPlays(game.playCount))}</span>
          <a href="#/game/${encodeURIComponent(game.id)}" class="game-play-cta" data-open-game="${escapeHtml(game.id)}">Play Now</a>
        </div>
      </div>
    </article>
  `;
}

function renderEmptyLibraryState({ title, description, compact = false, showClear = false } = {}) {
  const defaultTitle = state.dataStatus === 'error'
    ? 'Could not load games'
    : state.dataStatus === 'unconfigured'
      ? 'Ready for your Playzone game library'
      : 'No published games yet';

  const defaultDesc = state.dataMessage ||
    'Add published documents to the Firestore "games" collection and they will appear here automatically.';

  return `
    <div class="empty-state ${compact ? 'empty-state-compact' : ''}">
      <div class="empty-icon" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="3"/></svg>
      </div>
      <h3 class="empty-title">${escapeHtml(title || defaultTitle)}</h3>
      <p class="empty-text">${escapeHtml(description || defaultDesc)}</p>
      <div class="empty-actions">
        ${showClear ? `<button type="button" class="btn btn-secondary btn-sm" data-reset-filters>Clear Filters</button>` : ''}
        <a href="#/about" class="btn btn-ghost btn-sm">Setup & Schema Guide</a>
      </div>
    </div>
  `;
}

function renderLoadingGrid(count = 5) {
  return `
    <div class="loading-grid" aria-label="Loading games">
      ${Array.from({ length: count }).map(() => `<div class="skeleton-card"></div>`).join('')}
    </div>
  `;
}

function bindCardEvents(container) {
  if (!container) return;
  container.querySelectorAll('[data-fav-toggle]').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      const id = btn.getAttribute('data-fav-toggle');
      const result = toggleFavorite(id);
      updateFavBadge();
      btn.classList.toggle('is-active', result.saved);
      btn.setAttribute('aria-pressed', String(result.saved));
      btn.setAttribute('aria-label', result.saved ? 'Remove from favorites' : 'Add to favorites');
      const svg = btn.querySelector('svg');
      if (svg) svg.setAttribute('fill', result.saved ? 'currentColor' : 'none');
      showToast(result.saved ? 'Added to favorites' : 'Removed from favorites');

      if (state.currentRoute.page === 'favorites') {
        renderFavoritesPage();
      }
    });
  });

  container.querySelectorAll('[data-open-game]').forEach((el) => {
    el.addEventListener('click', (event) => {
      event.preventDefault();
      const id = el.getAttribute('data-open-game');
      if (id) navigateTo(`game/${encodeURIComponent(id)}`);
    });
  });

  container.querySelectorAll('[data-reset-filters]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.homeCategory = 'all';
      state.catalogCategory = 'all';
      state.catalogFilter = 'all';
      state.catalogSort = 'popular';
      state.catalogSearch = '';
      renderCurrentView();
    });
  });
}

function renderSetupNote() {
  const note = document.getElementById('firebase-setup-note');
  if (!note) return;

  if (state.dataStatus === 'unconfigured') {
    note.hidden = false;
    note.innerHTML = `
      <div>
        <strong>Firestore connection pending.</strong>
        Add your Playzone Web App config to <code>.env</code> or <code>js/firebase-config.js</code> to read published games from the <code>games</code> collection.
      </div>
      <a href="#/about" class="btn btn-secondary btn-sm">View Schema</a>
    `;
  } else if (state.dataStatus === 'error') {
    note.hidden = false;
    note.innerHTML = `
      <div>
        <strong>Firestore read error.</strong> ${escapeHtml(state.dataMessage)}
      </div>
      <button type="button" class="btn btn-secondary btn-sm" id="retry-firestore-btn">Retry</button>
    `;
    const retry = document.getElementById('retry-firestore-btn');
    if (retry) retry.addEventListener('click', loadGamesFromFirestore);
  } else {
    note.hidden = true;
  }
}

function renderFeaturedCard() {
  const slot = document.getElementById('hero-featured-slot');
  if (!slot) return;

  const featured = state.games.find((g) => g.featured) || state.games[0] || null;

  if (!featured) {
    slot.innerHTML = `
      <div class="featured-media">
        <img
          src="/src/assets/images/featured_stage_art_1797924660457.jpg"
          alt="PlayZone featured showcase stage"
          loading="eager"
          referrerpolicy="no-referrer"
        />
        <div class="featured-media-scrim"></div>
      </div>
      <div class="featured-body">
        <div class="featured-meta">
          <span>Featured Spotlight</span>
          <span aria-hidden="true">·</span>
          <span>Cloud Firestore</span>
        </div>
        <h2 class="featured-title">Your Next Featured Game</h2>
        <p class="featured-desc">Mark a published game with featured: true in your Playzone "games" collection to highlight it right here.</p>
        <div class="featured-footer">
          <a href="#/games" class="btn btn-primary btn-sm">Open Library</a>
          <a href="#/about" class="section-link">Connection Guide</a>
        </div>
      </div>
    `;
    return;
  }

  slot.innerHTML = `
    <div class="featured-media">
      <img
        src="${escapeHtml(featured.thumbnail || '/src/assets/images/featured_stage_art_1797924660457.jpg')}"
        alt="${escapeHtml(featured.title)}"
        loading="eager"
        referrerpolicy="no-referrer"
      />
      <div class="featured-media-scrim"></div>
    </div>
    <div class="featured-body">
      <div class="featured-meta">
        <span>Featured</span>
        <span aria-hidden="true">·</span>
        <span>${escapeHtml(featured.category)}</span>
      </div>
      <h2 class="featured-title">${escapeHtml(featured.title)}</h2>
      <p class="featured-desc">${escapeHtml(featured.description || 'Play directly inside your browser.')}</p>
      <div class="featured-footer">
        <a href="#/game/${encodeURIComponent(featured.id)}" class="btn btn-primary btn-sm" data-open-game="${escapeHtml(featured.id)}">Play Now</a>
        <span class="game-card-stats">${escapeHtml(formatPlays(featured.playCount))}</span>
      </div>
    </div>
  `;
  bindCardEvents(slot);
}

function renderHomeCategories() {
  const strip = document.getElementById('home-category-strip');
  if (!strip) return;

  strip.innerHTML = CATEGORIES.map((cat) => `
    <button
      type="button"
      class="cat-btn ${state.homeCategory === cat.id ? 'is-active' : ''}"
      data-home-cat="${escapeHtml(cat.id)}"
      aria-pressed="${state.homeCategory === cat.id}"
    >
      ${cat.icon}
      <span>${escapeHtml(cat.name)}</span>
    </button>
  `).join('');

  strip.querySelectorAll('[data-home-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.homeCategory = btn.getAttribute('data-home-cat') || 'all';
      renderHomeCategories();
      renderHomeFilteredSection();
    });
  });
}

function renderHomeFilteredSection() {
  const container = document.getElementById('home-collection-grid');
  const titleEl = document.getElementById('home-collection-title');
  if (!container) return;

  const isAll = state.homeCategory === 'all';
  if (titleEl) {
    titleEl.textContent = isAll ? 'Game Collection' : `${state.homeCategory} Games`;
  }

  if (state.dataStatus === 'loading') {
    container.innerHTML = renderLoadingGrid(5);
    return;
  }

  const matched = filterAndSortGames(state.games, {
    category: state.homeCategory,
    sort: 'popular'
  }).slice(0, 10);

  if (matched.length === 0) {
    container.innerHTML = state.games.length === 0
      ? renderEmptyLibraryState()
      : renderEmptyLibraryState({
          title: `No ${state.homeCategory} games yet`,
          description: 'Select All Games to view the full published catalog.',
          compact: true,
          showClear: true
        });
    bindCardEvents(container);
    return;
  }

  container.innerHTML = `<div class="games-grid">${matched.map(renderCardHtml).join('')}</div>`;
  bindCardEvents(container);
}

function renderHomePage() {
  renderSetupNote();
  renderFeaturedCard();
  renderHomeCategories();
  renderHomeFilteredSection();

  // Recently played
  const recentSection = document.getElementById('home-recent-section');
  const recentContainer = document.getElementById('home-recent-grid');
  if (recentSection && recentContainer) {
    const recentGames = getRecentIds()
      .map((id) => state.games.find((g) => g.id === id))
      .filter(Boolean)
      .slice(0, 5);

    if (recentGames.length > 0) {
      recentSection.hidden = false;
      recentContainer.innerHTML = `<div class="games-grid">${recentGames.map(renderCardHtml).join('')}</div>`;
      bindCardEvents(recentContainer);
    } else {
      recentSection.hidden = true;
    }
  }

  // Popular
  const popularContainer = document.getElementById('home-popular-grid');
  if (popularContainer) {
    if (state.dataStatus === 'loading') {
      popularContainer.innerHTML = renderLoadingGrid(5);
    } else {
      const popular = filterAndSortGames(state.games, { sort: 'popular' }).slice(0, 5);
      popularContainer.innerHTML = popular.length > 0
        ? `<div class="games-grid">${popular.map(renderCardHtml).join('')}</div>`
        : renderEmptyLibraryState({
            title: 'No popular games ranked yet',
            description: 'Popular games are sorted automatically by play count once published to Firestore.',
            compact: true
          });
      bindCardEvents(popularContainer);
    }
  }

  // New
  const newContainer = document.getElementById('home-new-grid');
  if (newContainer) {
    if (state.dataStatus === 'loading') {
      newContainer.innerHTML = renderLoadingGrid(5);
    } else {
      const newest = filterAndSortGames(state.games, { sort: 'newest' })
        .filter((g) => g.isNew || g.createdAtMs > 0)
        .slice(0, 5);
      const list = newest.length > 0 ? newest : filterAndSortGames(state.games, { sort: 'newest' }).slice(0, 5);
      newContainer.innerHTML = list.length > 0
        ? `<div class="games-grid">${list.map(renderCardHtml).join('')}</div>`
        : renderEmptyLibraryState({
            title: 'No new games published yet',
            description: 'Newly added titles marked with isNew: true or a createdAt timestamp appear here.',
            compact: true
          });
      bindCardEvents(newContainer);
    }
  }
}

function renderCatalogPage(mode = 'games') {
  const viewId = mode === 'popular' ? 'view-popular' : mode === 'new' ? 'view-new' : 'view-games';
  const view = document.getElementById(viewId);
  if (!view) return;

  const heading = mode === 'popular'
    ? 'Popular Games'
    : mode === 'new'
      ? 'New Games'
      : 'All Games';
  const desc = mode === 'popular'
    ? 'Published games ordered by play count and popularity.'
    : mode === 'new'
      ? 'Recently added games published to the PlayZone library.'
      : 'Browse, filter, and sort every published game in your collection.';

  const effectiveFilter = mode === 'popular' ? 'popular' : mode === 'new' ? 'new' : state.catalogFilter;
  const effectiveSort = mode === 'new' && state.catalogSort === 'popular' ? 'newest' : state.catalogSort;

  const filtered = filterAndSortGames(state.games, {
    category: state.catalogCategory,
    filter: effectiveFilter,
    search: state.catalogSearch,
    sort: effectiveSort
  });

  view.innerHTML = `
    <div class="container">
      <div class="page-intro">
        <h1 class="page-title">${escapeHtml(heading)}</h1>
        <p class="page-description">${escapeHtml(desc)}</p>
      </div>

      <div class="category-strip" style="margin-bottom: 16px;">
        ${CATEGORIES.map((cat) => `
          <button
            type="button"
            class="cat-btn ${state.catalogCategory === cat.id ? 'is-active' : ''}"
            data-cat-select="${escapeHtml(cat.id)}"
          >
            ${cat.icon}
            <span>${escapeHtml(cat.name)}</span>
          </button>
        `).join('')}
      </div>

      <div class="toolbar">
        <div class="filter-tabs" role="tablist" aria-label="Filter games">
          <button type="button" class="filter-tab ${effectiveFilter === 'all' ? 'is-active' : ''}" data-filter-tab="all">All Games</button>
          <button type="button" class="filter-tab ${effectiveFilter === 'popular' ? 'is-active' : ''}" data-filter-tab="popular">Popular</button>
          <button type="button" class="filter-tab ${effectiveFilter === 'new' ? 'is-active' : ''}" data-filter-tab="new">Newest</button>
        </div>

        <div class="toolbar-right">
          <label class="toolbar-search">
            <span class="sr-only">Filter games by keyword</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input type="search" id="${viewId}-search" placeholder="Filter by title..." value="${escapeHtml(state.catalogSearch)}" />
          </label>
          <label>
            <span class="sr-only">Sort games</span>
            <select class="select-control" id="${viewId}-sort">
              <option value="popular" ${effectiveSort === 'popular' ? 'selected' : ''}>Most Popular</option>
              <option value="newest" ${effectiveSort === 'newest' ? 'selected' : ''}>Recently Added</option>
              <option value="az" ${effectiveSort === 'az' ? 'selected' : ''}>A–Z</option>
              <option value="za" ${effectiveSort === 'za' ? 'selected' : ''}>Z–A</option>
            </select>
          </label>
        </div>
      </div>

      <div class="results-summary">${filtered.length} ${filtered.length === 1 ? 'game' : 'games'} shown</div>

      ${
        state.dataStatus === 'loading'
          ? renderLoadingGrid(10)
          : filtered.length > 0
            ? `<div class="games-grid">${filtered.map(renderCardHtml).join('')}</div>`
            : renderEmptyLibraryState({
                showClear: state.games.length > 0
              })
      }
    </div>
  `;

  view.querySelectorAll('[data-cat-select]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.catalogCategory = btn.getAttribute('data-cat-select') || 'all';
      renderCatalogPage(mode);
    });
  });

  view.querySelectorAll('[data-filter-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-filter-tab') || 'all';
      state.catalogFilter = next;
      if (mode !== 'games' && next !== mode) {
        navigateTo(next === 'all' ? 'games' : next);
        return;
      }
      renderCatalogPage(mode);
    });
  });

  const searchInput = document.getElementById(`${viewId}-search`);
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      state.catalogSearch = searchInput.value;
      const pos = searchInput.selectionStart || searchInput.value.length;
      renderCatalogPage(mode);
      const refocused = document.getElementById(`${viewId}-search`);
      if (refocused) {
        refocused.focus();
        refocused.setSelectionRange(pos, pos);
      }
    });
  }

  const sortSelect = document.getElementById(`${viewId}-sort`);
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      state.catalogSort = sortSelect.value;
      renderCatalogPage(mode);
    });
  }

  bindCardEvents(view);
}

function renderCategoriesPage() {
  const view = document.getElementById('view-categories');
  if (!view) return;

  view.innerHTML = `
    <div class="container">
      <div class="page-intro">
        <h1 class="page-title">Game Categories</h1>
        <p class="page-description">Explore games by genre. Selecting a category filters the full library dynamically.</p>
      </div>

      <div class="category-grid">
        ${CATEGORIES.map((cat) => {
          const count = cat.id === 'all'
            ? state.games.length
            : state.games.filter((g) => g.category.toLowerCase() === cat.id.toLowerCase()).length;
          return `
            <button type="button" class="category-card" data-browse-cat="${escapeHtml(cat.id)}">
              <span class="category-card-icon">${cat.icon}</span>
              <div>
                <div class="category-card-name">${escapeHtml(cat.name)}</div>
                <div class="category-card-count">${count} ${count === 1 ? 'game' : 'games'}</div>
              </div>
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;

  view.querySelectorAll('[data-browse-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.catalogCategory = btn.getAttribute('data-browse-cat') || 'all';
      navigateTo(`games?category=${encodeURIComponent(state.catalogCategory)}`);
    });
  });
}

function renderFavoritesPage() {
  const view = document.getElementById('view-favorites');
  if (!view) return;

  const favIds = getFavoriteIds();
  const favGames = favIds
    .map((id) => state.games.find((g) => g.id === id))
    .filter(Boolean);

  view.innerHTML = `
    <div class="container">
      <div class="page-intro">
        <h1 class="page-title">Favorites</h1>
        <p class="page-description">Games you saved in this browser using LocalStorage persistence.</p>
      </div>

      ${
        favGames.length > 0
          ? `<div class="games-grid">${favGames.map(renderCardHtml).join('')}</div>`
          : `
            <div class="empty-state">
              <div class="empty-icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
              </div>
              <h2 class="empty-title">No favorite games yet</h2>
              <p class="empty-text">Click the heart button on any published game card or inside the game player to save it here for quick access.</p>
              <div class="empty-actions">
                <a href="#/games" class="btn btn-primary btn-sm">Explore Games</a>
              </div>
            </div>
          `
      }
    </div>
  `;
  bindCardEvents(view);
}

function renderRecentPage() {
  const view = document.getElementById('view-recent');
  if (!view) return;

  const recentGames = getRecentIds()
    .map((id) => state.games.find((g) => g.id === id))
    .filter(Boolean);

  view.innerHTML = `
    <div class="container">
      <div class="page-intro" style="display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:16px;">
        <div>
          <h1 class="page-title">Recently Played</h1>
          <p class="page-description">Your latest opened games, stored locally in your browser without duplicates.</p>
        </div>
        ${recentGames.length > 0 ? `<button type="button" class="btn btn-ghost btn-sm" id="clear-recent-btn">Clear History</button>` : ''}
      </div>

      ${
        recentGames.length > 0
          ? `<div class="games-grid">${recentGames.map(renderCardHtml).join('')}</div>`
          : `
            <div class="empty-state">
              <div class="empty-icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
              <h2 class="empty-title">No recently played games</h2>
              <p class="empty-text">Whenever you open a game page, it is automatically added to your history with the most recent title first.</p>
              <div class="empty-actions">
                <a href="#/games" class="btn btn-primary btn-sm">Browse Library</a>
              </div>
            </div>
          `
      }
    </div>
  `;

  const clearBtn = document.getElementById('clear-recent-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      clearRecentlyPlayed();
      renderRecentPage();
      showToast('Recently played history cleared');
    });
  }
  bindCardEvents(view);
}

const player = createGamePlayer({
  onToggleFavorite: (gameId) => {
    const result = toggleFavorite(gameId);
    updateFavBadge();
    showToast(result.saved ? 'Added to favorites' : 'Removed from favorites');
    return result.saved;
  },
  onShare: async (game, fallbackMsg) => {
    if (fallbackMsg) {
      showToast(fallbackMsg);
      return;
    }
    const shareUrl = `${window.location.origin}${window.location.pathname}#/game/${encodeURIComponent(game.id)}`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Game link copied to clipboard');
      } else {
        showToast('Share link ready in your address bar');
      }
    } catch {
      showToast('Share link ready in your address bar');
    }
  },
  renderCardHtml,
  onOpenGame: (id) => navigateTo(`game/${encodeURIComponent(id)}`)
});

function renderCurrentView() {
  const { page, param } = state.currentRoute;
  document.querySelectorAll('.page-view').forEach((section) => {
    const sectionPage = section.getAttribute('data-page');
    section.hidden = sectionPage !== page;
  });

  if (page !== 'game') {
    player.teardown();
  }

  switch (page) {
    case 'home':
      renderHomePage();
      break;
    case 'games':
      renderCatalogPage('games');
      break;
    case 'popular':
      renderCatalogPage('popular');
      break;
    case 'new':
      renderCatalogPage('new');
      break;
    case 'categories':
      renderCategoriesPage();
      break;
    case 'favorites':
      renderFavoritesPage();
      break;
    case 'recent':
      renderRecentPage();
      break;
    case 'game':
      player.renderGame(param, state.games);
      break;
    default:
      break;
  }
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('contact-feedback');
  if (!form || !feedback) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = form.querySelector('#contact-name').value.trim();
    const email = form.querySelector('#contact-email').value.trim();
    const message = form.querySelector('#contact-message').value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !emailRegex.test(email) || message.length < 10) {
      feedback.hidden = false;
      feedback.className = 'form-feedback is-error';
      feedback.textContent = 'Please provide your name, a valid email address, and a message of at least 10 characters.';
      return;
    }

    feedback.hidden = false;
    feedback.className = 'form-feedback is-success';
    feedback.textContent = 'Thanks for reaching out. Your message has been validated locally on this frontend build.';
    form.reset();
  });
}

let searchController = null;

async function loadGamesFromFirestore() {
  state.dataStatus = 'loading';
  renderCurrentView();

  const result = await fetchPublishedGames();
  state.dataStatus = result.status;
  state.games = result.games;
  state.dataMessage = result.message;

  if (searchController) searchController.refresh();
  renderCurrentView();
}

function boot() {
  updateFavBadge();
  initContactForm();

  searchController = initSearch({
    getGames: () => state.games,
    onSelectGame: (id) => navigateTo(`game/${encodeURIComponent(id)}`)
  });

  initNavigation({
    onRouteChange: (route) => {
      state.currentRoute = route;
      if (route.page === 'games' && route.query.category) {
        state.catalogCategory = route.query.category;
      }
      renderCurrentView();
    }
  });

  loadGamesFromFirestore();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
