import '@testing-library/jest-dom';

// Node 25 exposes a native localStorage that lacks .clear()/.getItem()/.setItem().
// Vitest's jsdom environment doesn't override it because 'localStorage' isn't in
// vitest's KEYS list. Polyfill with a proper in-memory implementation so tests work.
if (typeof localStorage === 'undefined' || typeof localStorage.clear !== 'function') {
  let store = {};
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; },
      clear: () => { store = {}; },
      key: (i) => Object.keys(store)[i] ?? null,
      get length() { return Object.keys(store).length; },
    },
  });
}
