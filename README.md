# PLAYZONE — Your World of Free Online Games

A modern, responsive browser gaming platform built with **HTML5**, **CSS3**, and **Vanilla JavaScript** (no frontend framework), prepared to read published games from your existing **Playzone** Firebase project's Cloud Firestore `games` collection.

## Project Structure

```
├── index.html            # Main HTML5 entry point with all 12 views
├── css/
│   ├── style.css         # Brand design system, header, hero, cards, footer
│   ├── game.css          # Dedicated Game Player, aspect ratio & fullscreen
│   └── responsive.css    # Responsive rules (1920px → 375px)
├── js/
│   ├── app.js            # Main application controller
│   ├── firebase-config.js # Firebase Web SDK config loader
│   ├── firebase-games.js # Firestore reader for published "games" docs
│   ├── games-data.js     # Categories, normalizer, URL sanitizer, filter/sort
│   ├── favorites.js      # LocalStorage Favorites & Recently Played
│   ├── search.js         # Instant search overlay & keyboard navigation
│   ├── navigation.js     # Hash-based router & mobile menu drawer
│   └── game-player.js    # Sandboxed HTML5 / embeddable game player
├── assets/logo/
│   └── playzone-logo.svg # Brand controller emblem
├── firebase.json         # Firebase Hosting configuration (public: dist)
└── .env.example          # Firebase environment variable placeholders
```

## Connected Firebase Project

This site is connected to the existing **Playzone** Firebase project (`playzone-1e403`) in `js/firebase-config.js` and reads published games from the Cloud Firestore `games` collection (`database ID: "default"`, with automatic fallback to `"(default)"` if the built-in default database ID uses parentheses).

No new Firebase project or Firestore database was created.

You can optionally override config values via `.env` (`VITE_FIREBASE_*`) or `window.__PLAYZONE_FIREBASE_CONFIG__`.

## Firestore `games` Collection Schema

No pre-made games are included. Add documents to the `games` collection with `published: true`:

```json
{
  "title": "Your Game Title",
  "description": "Short summary of gameplay.",
  "category": "Action",
  "thumbnail": "https://example.com/thumb.jpg",
  "gameType": "html5",
  "gameUrl": "games/your-game/index.html",
  "published": true,
  "featured": false,
  "popular": false,
  "isNew": true,
  "playCount": 0,
  "rating": 4.5,
  "developer": "Creator Name",
  "controls": "Keyboard / Mouse"
}
```

### Recommended Read Rule for Published Games

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /games/{gameId} {
      allow read: if resource.data.published == true;
      allow write: if false; // Manage games via Firebase Console or Admin role
    }
  }
}
```
