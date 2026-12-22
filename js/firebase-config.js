/**
 * PLAYZONE — Firebase Web SDK Configuration
 *
 * Connected to the existing Firebase project "playzone-1e403" (Playzone)
 * and its existing Cloud Firestore database.
 */

const env = import.meta.env || {};
const runtime = typeof window !== 'undefined' && window.__PLAYZONE_FIREBASE_CONFIG__
  ? window.__PLAYZONE_FIREBASE_CONFIG__
  : {};

export const FIREBASE_CONFIG = {
  apiKey: runtime.apiKey || env.VITE_FIREBASE_API_KEY || 'AIzaSyAUsmirm7jrwWX6SOnWUlE5NHOaJNdfyqA',
  authDomain: runtime.authDomain || env.VITE_FIREBASE_AUTH_DOMAIN || 'playzone-1e403.firebaseapp.com',
  databaseURL: runtime.databaseURL || env.VITE_FIREBASE_DATABASE_URL || 'https://playzone-1e403-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: runtime.projectId || env.VITE_FIREBASE_PROJECT_ID || 'playzone-1e403',
  storageBucket: runtime.storageBucket || env.VITE_FIREBASE_STORAGE_BUCKET || 'playzone-1e403.firebasestorage.app',
  messagingSenderId: runtime.messagingSenderId || env.VITE_FIREBASE_MESSAGING_SENDER_ID || '745161923470',
  appId: runtime.appId || env.VITE_FIREBASE_APP_ID || '1:745161923470:web:60d68741f18797c22962df',
  measurementId: runtime.measurementId || env.VITE_FIREBASE_MEASUREMENT_ID || 'G-HWHXCE33GL'
};

/**
 * Existing Cloud Firestore database ID requested by the user.
 */
export const FIRESTORE_DATABASE_ID = runtime.databaseId || env.VITE_FIREBASE_DATABASE_ID || 'default';

/**
 * Returns true when minimum required Firebase Web SDK fields are present.
 */
export function isFirebaseConfigured() {
  return Boolean(
    FIREBASE_CONFIG.apiKey &&
    FIREBASE_CONFIG.projectId &&
    FIREBASE_CONFIG.appId
  );
}
