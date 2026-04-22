# Changes.md

## Issues Identified in Caching Implementation

1. **Global Cache Key**: Used a single cache key for all tasks, causing data collisions and stale data.
2. **No Cache Invalidation**: Cache was not cleared after creating or deleting tasks, leading to outdated responses.
3. **No TTL (Expiration)**: Cached data never expired, causing memory bloat and stale data.
4. **Async/Await Bugs**: Promises were sometimes cached instead of resolved data, causing unpredictable results.
5. **Caching Null/Invalid Data**: Null results were cached, so missing tasks would always return null.
6. **Wrong HTTP Status Codes**: Always returned 200, even for creation (should be 201) and deletion (should be 204).
7. **Error Handling**: Errors were only logged, not sent to the client, causing requests to hang.

## Improvements Implemented

- Refactored caching logic into a dedicated `cacheService` with TTL and namespaced keys.
- Used namespaced cache keys (e.g., `task:ID`, `tasks:list`) for clarity and isolation.
- Added TTL (default 1 minute) to all cache entries to prevent memory leaks and stale data.
- Invalidated relevant cache entries after creating or deleting tasks.
- Prevented caching of null or invalid responses.
- Fixed all async/await usage to ensure only resolved data is cached.
- Returned correct HTTP status codes for all endpoints (201 for create, 204 for delete, 404 for not found).
- Implemented a central error handler to return clean JSON error responses.

## Reasoning

These changes ensure the API is consistent, reliable, and memory-efficient. Caching now improves performance without breaking correctness, and the system is predictable for both users and developers.
