/**
 * PLAYZONE — Dedicated Game Player Controller
 * Supports Type A (local HTML5 games) and Type B (officially embeddable URLs)
 * with sandboxed iframe controls, fullscreen, aspect ratio, loading & error states.
 */

import { escapeHtml, formatPlays, getRelatedGames, sanitizeUrl } from './games-data.js';
import { isFavorite, recordRecentlyPlayed } from './favorites.js';

export function createGamePlayer({
  onToggleFavorite,
  onShare,
  renderCardHtml,
  onOpenGame
}) {
  let loadTimer = null;
  let activeGame = null;

  function clearPlayerTimer() {
    if (loadTimer) {
      window.clearTimeout(loadTimer);
      loadTimer = null;
    }
  }

  function teardown() {
    clearPlayerTimer();
    const iframe = document.getElementById('player-iframe');
    if (iframe) {
      iframe.src = 'about:blank';
      iframe.hidden = true;
    }
    activeGame = null;
  }

  function renderGame(gameId, allGames) {
    const view = document.getElementById('view-game');
    if (!view) return;

    clearPlayerTimer();

    const game = allGames.find((g) => g.id === gameId);
    if (!game) {
      activeGame = null;
      view.innerHTML = `
        <div class="container">
          <div class="player-topbar">
            <a href="#/games" class="btn btn-secondary btn-sm">Back to Games</a>
          </div>
          <div class="empty-state">
            <div class="empty-icon" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            </div>
            <h1 class="empty-title">Game not available</h1>
            <p class="empty-text">This game could not be found in the published games library. It may not be published yet or the link may be outdated.</p>
            <div class="empty-actions">
              <a href="#/games" class="btn btn-primary btn-sm">Explore Games</a>
              <a href="#/home" class="btn btn-ghost btn-sm">Return Home</a>
            </div>
          </div>
        </div>
      `;
      return;
    }

    activeGame = game;
    recordRecentlyPlayed(game.id);

    const safeUrl = sanitizeUrl(game.gameUrl);
    const hasPlayableUrl = Boolean(safeUrl);
    const fav = isFavorite(game.id);
    const related = getRelatedGames(allGames, game, 5);
    const sandboxAttr = game.gameType === 'embed'
      ? 'allow-scripts allow-same-origin allow-pointer-lock allow-forms allow-popups'
      : 'allow-scripts allow-same-origin allow-pointer-lock allow-forms';

    view.innerHTML = `
      <div class="container">
        <div class="player-topbar">
          <a href="#/games" class="btn btn-secondary btn-sm">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
            Back to Games
          </a>
        </div>

        <div class="player-meta-head">
          <h1 class="player-title">${escapeHtml(game.title)}</h1>
          <div class="player-subline">
            <span>${escapeHtml(game.category)}</span>
            <span aria-hidden="true">·</span>
            <span>${game.gameType === 'embed' ? 'Officially Embeddable' : 'HTML5 Browser Game'}</span>
            <span aria-hidden="true">·</span>
            <span class="tabular-nums">${escapeHtml(formatPlays(game.playCount))}</span>
            ${game.rating !== null ? `<span aria-hidden="true">·</span><span class="tabular-nums">${escapeHtml(game.rating.toFixed(1))} / 5</span>` : ''}
          </div>
        </div>

        <div class="player-stage" id="player-stage">
          <div class="player-frame-wrap" id="player-frame-wrap" data-aspect="16:9">
            <iframe
              id="player-iframe"
              class="player-iframe"
              title="${escapeHtml(game.title)}"
              sandbox="${sandboxAttr}"
              allow="fullscreen; autoplay; gamepad"
              referrerpolicy="no-referrer"
              loading="eager"
              hidden
            ></iframe>

            <div class="player-overlay" id="player-loading" ${hasPlayableUrl ? '' : 'hidden'}>
              <div class="player-spinner" aria-hidden="true"></div>
              <h3>Loading ${escapeHtml(game.title)}</h3>
              <p>Preparing the game frame. Please wait a moment.</p>
            </div>

            <div class="player-overlay" id="player-error" ${hasPlayableUrl ? 'hidden' : ''}>
              <div class="empty-icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              </div>
              <h3>${hasPlayableUrl ? 'Unable to load this game' : 'Game not currently playable'}</h3>
              <p id="player-error-text">
                ${
                  hasPlayableUrl
                    ? 'The game source did not finish loading or may disallow iframe embedding. Try reloading or return to the game library.'
                    : 'No valid HTML5 path or authorized embed URL has been published for this entry yet.'
                }
              </p>
              <div class="empty-actions">
                ${hasPlayableUrl ? `<button type="button" class="btn btn-primary btn-sm" id="player-retry-btn">Reload Game</button>` : ''}
                <a href="#/games" class="btn btn-secondary btn-sm">Browse Games</a>
              </div>
            </div>
          </div>

          <div class="player-controls">
            <div class="player-control-group">
              <div class="aspect-switcher" role="group" aria-label="Game aspect ratio">
                <button type="button" class="aspect-btn is-active" data-aspect="16:9">16:9</button>
                <button type="button" class="aspect-btn" data-aspect="4:3">4:3</button>
                <button type="button" class="aspect-btn" data-aspect="tall">Wide</button>
              </div>
            </div>

            <div class="player-control-group">
              <button type="button" class="btn btn-ghost btn-sm" id="player-fav-btn" aria-pressed="${fav}">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="${fav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                <span>${fav ? 'Saved' : 'Favorite'}</span>
              </button>
              <button type="button" class="btn btn-ghost btn-sm" id="player-share-btn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                <span>Share</span>
              </button>
              <button type="button" class="btn btn-primary btn-sm" id="player-fullscreen-btn" ${hasPlayableUrl ? '' : 'disabled'}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
                <span>Fullscreen</span>
              </button>
            </div>
          </div>
        </div>

        <div class="player-details">
          <div class="player-description">
            <h2>About ${escapeHtml(game.title)}</h2>
            <p>${escapeHtml(game.description || 'No description has been published for this game yet.')}</p>
            ${game.controls ? `<p style="margin-top: 12px;"><strong>Controls:</strong> ${escapeHtml(game.controls)}</p>` : ''}
          </div>
          <div class="player-specs">
            <div class="spec-row">
              <span class="spec-label">Category</span>
              <span class="spec-value">${escapeHtml(game.category)}</span>
            </div>
            <div class="spec-row">
              <span class="spec-label">Game Type</span>
              <span class="spec-value">${game.gameType === 'embed' ? 'Embeddable URL' : 'HTML5 Local/Web'}</span>
            </div>
            <div class="spec-row">
              <span class="spec-label">Plays</span>
              <span class="spec-value">${escapeHtml(String(game.playCount.toLocaleString()))}</span>
            </div>
            ${
              game.developer
                ? `<div class="spec-row"><span class="spec-label">Developer</span><span class="spec-value">${escapeHtml(game.developer)}</span></div>`
                : ''
            }
          </div>
        </div>

        ${
          related.length > 0
            ? `
          <section class="related-section" aria-label="Related games">
            <div class="section-header">
              <div>
                <h2 class="section-title">Related Games</h2>
              </div>
              <a href="#/games?category=${encodeURIComponent(game.category)}" class="section-link">View category</a>
            </div>
            <div class="games-grid">
              ${related.map((item) => renderCardHtml(item)).join('')}
            </div>
          </section>
        `
            : ''
        }
      </div>
    `;

    // Wire player interactions
    const stage = document.getElementById('player-stage');
    const frameWrap = document.getElementById('player-frame-wrap');
    const iframe = document.getElementById('player-iframe');
    const loadingEl = document.getElementById('player-loading');
    const errorEl = document.getElementById('player-error');
    const retryBtn = document.getElementById('player-retry-btn');
    const favBtn = document.getElementById('player-fav-btn');
    const shareBtn = document.getElementById('player-share-btn');
    const fullscreenBtn = document.getElementById('player-fullscreen-btn');

    function startLoad() {
      if (!iframe || !hasPlayableUrl) return;
      clearPlayerTimer();
      loadingEl.hidden = false;
      errorEl.hidden = true;
      iframe.hidden = true;

      iframe.onload = () => {
        clearPlayerTimer();
        loadingEl.hidden = true;
        errorEl.hidden = true;
        iframe.hidden = false;
      };

      iframe.onerror = () => {
        clearPlayerTimer();
        loadingEl.hidden = true;
        iframe.hidden = true;
        errorEl.hidden = false;
      };

      iframe.src = safeUrl;

      loadTimer = window.setTimeout(() => {
        if (loadingEl && !loadingEl.hidden) {
          loadingEl.hidden = true;
          errorEl.hidden = false;
        }
      }, 12000);
    }

    if (hasPlayableUrl) {
      startLoad();
    }

    if (retryBtn) {
      retryBtn.addEventListener('click', startLoad);
    }

    view.querySelectorAll('.aspect-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const aspect = btn.getAttribute('data-aspect') || '16:9';
        if (frameWrap) frameWrap.setAttribute('data-aspect', aspect);
        view.querySelectorAll('.aspect-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    });

    if (favBtn) {
      favBtn.addEventListener('click', () => {
        const nowSaved = onToggleFavorite(game.id);
        favBtn.setAttribute('aria-pressed', String(nowSaved));
        const svg = favBtn.querySelector('svg');
        const label = favBtn.querySelector('span');
        if (svg) svg.setAttribute('fill', nowSaved ? 'currentColor' : 'none');
        if (label) label.textContent = nowSaved ? 'Saved' : 'Favorite';
      });
    }

    if (shareBtn) {
      shareBtn.addEventListener('click', () => onShare(game));
    }

    if (fullscreenBtn && stage) {
      fullscreenBtn.addEventListener('click', async () => {
        try {
          if (!document.fullscreenElement) {
            await stage.requestFullscreen();
          } else {
            await document.exitFullscreen();
          }
        } catch {
          onShare(game, 'Fullscreen is unavailable in this browser view.');
        }
      });
    }

    view.querySelectorAll('[data-open-game]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        onOpenGame(el.getAttribute('data-open-game'));
      });
    });
  }

  return {
    renderGame,
    teardown,
    getActiveGame: () => activeGame
  };
}
