/**
 * PLAYZONE — Cloud Firestore Reader for the "games" Collection
 *
 * Uses the Firebase Web Modular SDK to connect to the existing Playzone
 * project ("playzone-1e403") and read published games from the "games" collection.
 */

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAnalytics, isSupported as isAnalyticsSupported } from 'firebase/analytics';
import {
  getFirestore,
  collection,
  query,
  where,
  limit,
  getDocs
} from 'firebase/firestore';
import {
  FIREBASE_CONFIG,
  FIRESTORE_DATABASE_ID,
  isFirebaseConfigured
} from './firebase-config.js';
import { normalizeGame } from './games-data.js';

let appInstance = null;
let analyticsInitialized = false;
const firestoreInstances = new Map();

function getFirebaseApp() {
  if (appInstance) return appInstance;
  appInstance = getApps().length ? getApp() : initializeApp(FIREBASE_CONFIG);

  if (!analyticsInitialized && typeof window !== 'undefined' && FIREBASE_CONFIG.measurementId) {
    analyticsInitialized = true;
    isAnalyticsSupported()
      .then((supported) => {
        if (supported) getAnalytics(appInstance);
      })
      .catch(() => {
        // Ignore analytics initialization errors in restricted environments.
      });
  }

  return appInstance;
}

function getDb(databaseId = FIRESTORE_DATABASE_ID) {
  if (firestoreInstances.has(databaseId)) {
    return firestoreInstances.get(databaseId);
  }
  const db = getFirestore(getFirebaseApp(), databaseId);
  firestoreInstances.set(databaseId, db);
  return db;
}

async function queryPublishedFromDb(databaseId) {
  const db = getDb(databaseId);
  const gamesRef = collection(db, 'games');
  const publishedQuery = query(
    gamesRef,
    where('published', '==', true),
    limit(200)
  );

  const snapshot = await getDocs(publishedQuery);
  return snapshot.docs
    .map((docSnap) => normalizeGame(docSnap.id, docSnap.data()))
    .filter((game) => game.id && game.published);
}

function isDatabaseNotFoundError(error) {
  const msg = String(error?.message || error || '').toLowerCase();
  const code = String(error?.code || '').toLowerCase();
  return (
    code === 'not-found' ||
    (msg.includes('database') && (msg.includes('does not exist') || msg.includes('not found')))
  );
}

/**
 * Fetch published games from the Firestore "games" collection.
 * Returns { status: 'unconfigured' | 'connected' | 'error', games: [], message: string }
 */
export async function fetchPublishedGames() {
  if (!isFirebaseConfigured()) {
    return {
      status: 'unconfigured',
      games: [],
      message: 'Connect your Playzone Firebase Web App config to load published games from the "games" collection.'
    };
  }

  try {
    const games = await queryPublishedFromDb(FIRESTORE_DATABASE_ID);
    return {
      status: 'connected',
      games,
      message: games.length === 0
        ? 'Connected to Playzone Firestore. No published games are in the "games" collection yet.'
        : ''
    };
  } catch (error) {
    // If the user meant Firebase's built-in "(default)" database ID instead of a named "default" DB, try it.
    if (FIRESTORE_DATABASE_ID === 'default' && isDatabaseNotFoundError(error)) {
      try {
        const games = await queryPublishedFromDb('(default)');
        return {
          status: 'connected',
          games,
          message: games.length === 0
            ? 'Connected to Playzone Firestore. No published games are in the "games" collection yet.'
            : ''
        };
      } catch (fallbackError) {
        console.error('PLAYZONE Firestore read failed:', fallbackError);
        const fallbackMsg = fallbackError instanceof Error ? fallbackError.message : String(fallbackError);
        return {
          status: 'error',
          games: [],
          message: `Unable to load games from Firestore: ${fallbackMsg}`
        };
      }
    }

    console.error('PLAYZONE Firestore read failed:', error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      status: 'error',
      games: [],
      message: `Unable to load games from Firestore ("${FIRESTORE_DATABASE_ID}"): ${errorMessage}`
    };
  }
}
