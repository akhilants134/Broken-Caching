// cacheService.js
// Simple in-memory cache with TTL and namespaced keys

class CacheService {
  constructor() {
    this.cache = new Map();
  }

  set(key, value, ttlMs = 60000) {
    if (value === null || value === undefined) return; // Don't cache null/undefined
    const expires = Date.now() + ttlMs;
    this.cache.set(key, { value, expires });
  }

  get(key) {
    const entry = this.cache.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expires) {
      this.cache.delete(key);
      return undefined;
    }
    return entry.value;
  }

  del(key) {
    this.cache.delete(key);
  }

  // Helper to clear all keys matching a prefix (e.g., 'task:')
  delPrefix(prefix) {
    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) {
        this.cache.delete(key);
      }
    }
  }
}

module.exports = new CacheService();
